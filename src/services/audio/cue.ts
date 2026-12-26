import { createAudioPlayer, type AudioStatus } from 'expo-audio';
import type { AyahRef } from '../../domain/quran/types';
import { usePlayer } from '../../stores/player';
import { resolveAyahUri } from './downloads';
import { enablePlaybackMode } from './mode';
import { murattal } from './murattal';
import { wordUrl } from './sources';

/** Suara sekali putar: contoh pada materi, dan pembetulan saat menyimak. */
const TIMEOUT_MS = 60_000;

type CueResult = 'selesai' | 'gagal' | 'dihentikan';

let stopCurrent: (() => void) | null = null;

function playUri(uri: string): Promise<CueResult> {
  stopCue();
  murattal.pause();
  return new Promise((resolve) => {
    const player = createAudioPlayer(uri);
    let settled = false;
    const finish = (result: CueResult) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      subscription.remove();
      player.remove();
      if (stopCurrent === stop) stopCurrent = null;
      resolve(result);
    };
    const stop = () => finish('dihentikan');
    const timer = setTimeout(() => finish('gagal'), TIMEOUT_MS);
    const subscription = player.addListener('playbackStatusUpdate', (status: AudioStatus) => {
      if (status.error) finish('gagal');
      else if (status.didJustFinish) finish('selesai');
    });
    stopCurrent = stop;
    void enablePlaybackMode().then(() => {
      if (!settled) player.play();
    });
  });
}

export function stopCue(): void {
  stopCurrent?.();
}

// Murattal yang mulai diputar menghentikan contoh, supaya tidak ada dua suara bersamaan.
usePlayer.subscribe(({ status }) => {
  if (status === 'loading' || status === 'playing') stopCue();
});

export async function playAyah(reciterId: string, ref: AyahRef): Promise<void> {
  await playUri(resolveAyahUri(reciterId, ref));
}

/** Memutar satu kata; bila rekamannya tidak ada, memutar ayatnya. */
export async function playWord(reciterId: string, ref: AyahRef, word: number): Promise<void> {
  const url = wordUrl(ref, word);
  // Hanya kegagalan yang diganti dengan ayat; yang dihentikan pengguna tetap diam.
  if (!url || (await playUri(url)) === 'gagal') await playAyah(reciterId, ref);
}
