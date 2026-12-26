import * as Audio from 'expo-audio';
import { surahRange } from '../../domain/quran/refs';
import { usePlayer } from '../../stores/player';
import { DEFAULT_SETTINGS, useSettings } from '../../stores/settings';
import { playWord, stopCue } from '../audio/cue';
import { murattal } from '../audio/murattal';
import { playSurah } from '../audio/playlist';

interface FakePlayer {
  source: string;
  play: jest.Mock;
  pause: jest.Mock;
  replace: jest.Mock;
  seekTo: jest.Mock;
  emit: (status: object) => void;
}

const { players } = Audio as unknown as { players: FakePlayer[] };
const player = () => players[0];
const flush = () => new Promise((resolve) => setImmediate(resolve));

/** Mensimulasikan satu ayat selesai diputar. */
async function finishAyah() {
  jest.spyOn(Date, 'now').mockReturnValue(Date.now() + 5_000);
  player().emit({ didJustFinish: true });
  await flush();
}

beforeEach(async () => {
  murattal.stop();
  jest.restoreAllMocks();
  useSettings.setState(DEFAULT_SETTINGS);
});

describe('pemutar murattal', () => {
  it('memutar ayat berurutan lalu berhenti sendiri', async () => {
    await murattal.play(surahRange(112), 'Al-Ikhlas');
    const played = [player().source];
    for (let i = 0; i < 3; i++) {
      await finishAyah();
      played.push(player().source);
    }
    expect(played.map((uri) => uri.slice(-10))).toEqual([
      '112001.mp3',
      '112002.mp3',
      '112003.mp3',
      '112004.mp3',
    ]);
    await finishAyah();
    expect(usePlayer.getState().status).toBe('idle');
  });

  it('mengulang ayat tanpa mengunduh ulang berkas', async () => {
    useSettings.setState({ repeatAyah: 3 });
    await murattal.play(surahRange(112), 'Al-Ikhlas');
    player().replace.mockClear();
    await finishAyah();
    await finishAyah();
    expect(player().replace).not.toHaveBeenCalled();
    expect(player().seekTo).toHaveBeenCalledWith(0);
    expect(usePlayer.getState()).toMatchObject({ current: { surah: 112, ayah: 1 }, ayahPass: 3 });
    await finishAyah();
    expect(usePlayer.getState()).toMatchObject({ current: { surah: 112, ayah: 2 }, ayahPass: 1 });
  });

  it('peristiwa selesai yang datang dua kali tidak melompati ayat', async () => {
    await murattal.play(surahRange(112), 'Al-Ikhlas');
    jest.spyOn(Date, 'now').mockReturnValue(Date.now() + 5_000);
    player().emit({ didJustFinish: true });
    player().emit({ didJustFinish: true });
    await flush();
    expect(usePlayer.getState().current?.ayah).toBe(2);
  });

  it('mengganti ulangan saat memutar langsung berlaku', async () => {
    useSettings.setState({ repeatAyah: Infinity });
    await murattal.play(surahRange(112), 'Al-Ikhlas');
    await finishAyah();
    murattal.setRepeat(1, 1);
    await finishAyah();
    expect(usePlayer.getState().current?.ayah).toBe(2);
  });

  it('kegagalan jaringan ditampilkan dan bisa dicoba lagi', async () => {
    await murattal.play(surahRange(112), 'Al-Ikhlas');
    player().emit({ error: 'offline' });
    expect(usePlayer.getState().status).toBe('error');
    player().replace.mockClear();
    murattal.toggle();
    expect(player().replace).toHaveBeenCalledTimes(1);
    expect(usePlayer.getState().status).toBe('loading');
  });

  it('lanjut ke surah berikutnya, dan berhenti setelah An-Nas', async () => {
    playSurah(113, 5);
    await flush();
    await finishAyah();
    expect(usePlayer.getState()).toMatchObject({ current: { surah: 114, ayah: 1 }, title: 'An-Nas' });
    for (let i = 0; i < 6; i++) await finishAyah();
    expect(usePlayer.getState().status).toBe('idle');
  });

  it('tidak lanjut bila pengaturannya dimatikan', async () => {
    useSettings.setState({ autoNext: false });
    playSurah(113, 5);
    await flush();
    await finishAyah();
    expect(usePlayer.getState().status).toBe('idle');
  });

  it('pengatur waktu tidur menghentikan di akhir ayat', async () => {
    await murattal.play(surahRange(2), 'Al-Baqarah');
    murattal.setSleep(15);
    await finishAyah();
    expect(usePlayer.getState().current?.ayah).toBe(2);
    jest.spyOn(Date, 'now').mockReturnValue(Date.now() + 16 * 60_000);
    player().emit({ didJustFinish: true });
    await flush();
    expect(usePlayer.getState()).toMatchObject({ status: 'idle', sleepAt: null });
  });

  it('jeda dari layar kunci atau headset ikut tampil', async () => {
    await murattal.play(surahRange(112), 'Al-Ikhlas');
    player().emit({ playing: true });
    expect(usePlayer.getState().status).toBe('playing');
    jest.spyOn(Date, 'now').mockReturnValue(Date.now() + 3_000);
    player().emit({ playing: false, isBuffering: true });
    expect(usePlayer.getState().status).toBe('playing');
    player().emit({ playing: false, isBuffering: false });
    expect(usePlayer.getState().status).toBe('paused');
    player().emit({ playing: true });
    expect(usePlayer.getState().status).toBe('playing');
  });

  it('dihentikan saat masih menyiapkan audio berarti tidak jadi berbunyi', async () => {
    await murattal.play(surahRange(112), 'Al-Ikhlas');
    murattal.stop();
    player().play.mockClear();
    const starting = murattal.play(surahRange(113), 'Al-Falaq');
    murattal.stop();
    await starting;
    expect(player().play).not.toHaveBeenCalled();
    expect(usePlayer.getState().status).toBe('idle');
  });
});

describe('suara contoh dan pembetulan', () => {
  const latest = () => players[players.length - 1];

  it('dihentikan pengguna tidak berubah menjadi memutar satu ayat', async () => {
    const done = playWord('afasy', { surah: 112, ayah: 1 }, 0);
    await flush();
    const count = players.length;
    stopCue();
    await done;
    expect(players).toHaveLength(count);
  });

  it('kata yang gagal dimuat diganti dengan ayatnya', async () => {
    const done = playWord('afasy', { surah: 112, ayah: 1 }, 0);
    await flush();
    latest().emit({ error: 'tidak ada' });
    await flush();
    expect(latest().source).toContain('112001.mp3');
    latest().emit({ didJustFinish: true });
    await done;
  });

  it('berhenti begitu murattal diputar', async () => {
    const done = playWord('afasy', { surah: 112, ayah: 1 }, 0);
    await flush();
    await murattal.play(surahRange(112), 'Al-Ikhlas');
    await expect(done).resolves.toBeUndefined();
  });
});
