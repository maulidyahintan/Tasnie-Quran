import { createAudioPlayer, preload, type AudioPlayer, type AudioStatus } from 'expo-audio';
import { getReciter } from '../../content/reciters';
import { advance, jump, START, type PlaybackCursor, type PlaybackPlan } from '../../domain/playback/queue';
import { getSurah } from '../../domain/quran/surahs';
import type { AyahRef } from '../../domain/quran/types';
import { IDLE_PLAYER, usePlayer } from '../../stores/player';
import { useSettings } from '../../stores/settings';
import { resolveAyahUri } from './downloads';
import { enablePlaybackMode } from './mode';

export interface PlaybackSource {
  readonly ayahs: readonly AyahRef[];
  readonly title: string;
}

/** Rentang sesudahnya, dihitung hanya bila yang sekarang sudah tuntas. */
export type NextSource = () => (PlaybackSource & { readonly next?: NextSource }) | null;

/** Peristiwa "selesai" dari ayat sebelumnya bisa datang terlambat sesaat setelah ganti ayat. */
const STALE_FINISH_MS = 200;
/** Status pemutar butuh waktu menyusul perintah kita; selama itu belum dipercaya. */
const SETTLE_MS = 1_000;

/**
 * Pemutar murattal tunggal untuk seluruh aplikasi. Urutan dan ulangan dihitung
 * oleh modul antrean yang murni; kelas ini hanya menghubungkannya ke pemutar.
 */
class Murattal {
  private player: AudioPlayer | null = null;
  private plan: PlaybackPlan | null = null;
  private cursor: PlaybackCursor = START;
  private next: NextSource | null = null;
  private loadedAt = 0;
  private finishHandled = false;
  private commandAt = 0;
  /** Indeks ayat yang berkasnya sudah dipasang ke pemutar. */
  private loadedIndex = -1;

  async play(
    ayahs: readonly AyahRef[],
    title: string,
    startAt = 0,
    next: NextSource | null = null,
  ): Promise<void> {
    if (ayahs.length === 0) return;
    this.next = next;
    const { repeatAyah, repeatRange } = useSettings.getState();
    this.plan = { ayahs, repeatAyah, repeatRange };
    this.loadedIndex = -1;
    this.cursor = { ...START, index: startAt };
    usePlayer.setState({ title });
    this.publish('loading');
    await enablePlaybackMode();
    // Bisa jadi sudah dihentikan atau dijeda selama menunggu.
    if (this.plan && usePlayer.getState().status === 'loading') this.load();
  }

  /** Mengubah ulangan saat sedang memutar; ayat yang berjalan tidak terputus. */
  setRepeat(repeatAyah: number, repeatRange: number): void {
    useSettings.getState().update({ repeatAyah, repeatRange });
    if (this.plan) this.plan = { ...this.plan, repeatAyah, repeatRange };
  }

  /** Berhenti sendiri setelah sekian menit, selalu di akhir ayat agar tidak terpotong. */
  setSleep(minutes: number | null): void {
    usePlayer.setState({
      sleepMinutes: minutes,
      sleepAt: minutes === null ? null : Date.now() + minutes * 60_000,
    });
  }

  setRate(playbackRate: number): void {
    useSettings.getState().update({ playbackRate });
    this.player?.setPlaybackRate(playbackRate, 'high');
  }

  toggle(): void {
    const { status } = usePlayer.getState();
    if (status === 'playing' || status === 'loading') this.pause();
    else if (status === 'paused') void this.resume();
    else if (status === 'error') this.load();
  }

  pause(): void {
    if (usePlayer.getState().status === 'idle') return;
    this.commandAt = Date.now();
    this.player?.pause();
    this.publish('paused');
  }

  private async resume(): Promise<void> {
    await enablePlaybackMode();
    if (!this.plan) return;
    // Dijeda sebelum sempat dimuat: berkasnya belum ada di pemutar.
    if (this.loadedIndex !== this.cursor.index) {
      this.load();
      return;
    }
    this.commandAt = Date.now();
    this.player?.play();
    this.publish('playing');
  }

  skip(step: number): void {
    if (!this.plan) return;
    this.cursor = jump(this.plan, this.cursor, step);
    this.load();
  }

  stop(): void {
    this.plan = null;
    this.next = null;
    if (this.player) {
      this.player.pause();
      this.player.clearLockScreenControls();
    }
    usePlayer.setState(IDLE_PLAYER);
  }

  private get current(): AyahRef | null {
    return this.plan?.ayahs[this.cursor.index] ?? null;
  }

  private load(): void {
    const ref = this.current;
    if (!ref || !this.plan) return;
    const { reciterId, playbackRate } = useSettings.getState();
    const player = this.ensurePlayer();
    this.markStarted();
    player.replace(resolveAyahUri(reciterId, ref));
    player.setPlaybackRate(playbackRate, 'high');
    player.play();
    player.setActiveForLockScreen(true, {
      title: `${getSurah(ref.surah).name} ayat ${ref.ayah}`,
      artist: getReciter(reciterId).name,
      albumTitle: 'Tasnie Quran',
    });
    this.publish('loading');
    this.preloadNext(reciterId);
  }

  /** Mengulang ayat yang sama tanpa memuat ulang berkas, agar tanpa jeda dan hemat kuota. */
  private async replay(): Promise<void> {
    this.markStarted();
    await this.player?.seekTo(0);
    this.player?.play();
    this.publish('playing');
  }

  private preloadNext(reciterId: string): void {
    const next = this.plan?.ayahs[this.cursor.index + 1];
    if (next) void warmUp(resolveAyahUri(reciterId, next));
  }

  private markStarted(): void {
    this.loadedAt = Date.now();
    this.commandAt = this.loadedAt;
    this.loadedIndex = this.cursor.index;
    this.finishHandled = false;
  }

  private ensurePlayer(): AudioPlayer {
    if (!this.player) {
      this.player = createAudioPlayer(null, { updateInterval: 500 });
      this.player.addListener('playbackStatusUpdate', this.onStatus);
    }
    return this.player;
  }

  private onStatus = (status: AudioStatus): void => {
    if (!this.plan) return;
    if (status.error) {
      this.publish('error');
      return;
    }
    if (status.didJustFinish) {
      this.onFinish();
      return;
    }
    this.follow(status);
  };

  /** Mengikuti jeda dan lanjut dari layar kunci, headset, atau panggilan telepon. */
  private follow({ playing, isBuffering }: AudioStatus): void {
    const { status } = usePlayer.getState();
    if (playing && status === 'loading') {
      this.publish('playing');
      return;
    }
    if (isBuffering || Date.now() - this.commandAt < SETTLE_MS) return;
    if (playing && status === 'paused') this.publish('playing');
    else if (!playing && status === 'playing') this.publish('paused');
  }

  private onFinish(): void {
    if (this.finishHandled || Date.now() - this.loadedAt < STALE_FINISH_MS || !this.plan) return;
    this.finishHandled = true;
    const { sleepAt } = usePlayer.getState();
    if (sleepAt !== null && Date.now() >= sleepAt) {
      this.stop();
      return;
    }
    const next = advance(this.plan, this.cursor);
    if (!next) {
      this.continueOrStop();
      return;
    }
    const sameAyah = next.index === this.cursor.index;
    this.cursor = next;
    if (sameAyah) void this.replay();
    else this.load();
  }

  private continueOrStop(): void {
    const source = useSettings.getState().autoNext ? this.next?.() : null;
    if (source) void this.play(source.ayahs, source.title, 0, source.next ?? null);
    else this.stop();
  }

  private publish(status: PlayerStatusValue): void {
    usePlayer.setState({
      status,
      current: this.current,
      ayahPass: this.cursor.ayahPass,
      rangePass: this.cursor.rangePass,
    });
  }
}

/** Memuat ayat berikutnya lebih awal. Gagal di sini tidak masalah: nanti dimuat biasa. */
async function warmUp(uri: string): Promise<void> {
  try {
    await preload(uri);
  } catch {
    // Diabaikan dengan sengaja.
  }
}

type PlayerStatusValue = ReturnType<typeof usePlayer.getState>['status'];

export const murattal = new Murattal();
