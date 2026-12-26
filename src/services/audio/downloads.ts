import { Directory, File, Paths } from 'expo-file-system';
import { surahRange } from '../../domain/quran/refs';
import type { AyahRef } from '../../domain/quran/types';
import { ayahFileName, ayahUrl } from './sources';

/** Murattal yang diunduh agar bisa didengar tanpa internet (Android & iOS). */
const CONCURRENCY = 4;

export const canDownload = true;

const folderOf = (reciterId: string) => new Directory(Paths.document, 'murattal', reciterId);

const fileOf = (reciterId: string, ref: AyahRef) => new File(folderOf(reciterId), ayahFileName(ref));

/** Alamat berkas lokal bila sudah diunduh, selain itu alamat internet. */
export function resolveAyahUri(reciterId: string, ref: AyahRef): string {
  const file = fileOf(reciterId, ref);
  return file.exists ? file.uri : ayahUrl(reciterId, ref);
}

export function isSurahDownloaded(reciterId: string, surah: number): boolean {
  return surahRange(surah).every((ref) => fileOf(reciterId, ref).exists);
}

export async function downloadSurah(
  reciterId: string,
  surah: number,
  onProgress: (done: number, total: number) => void,
  signal: AbortSignal,
): Promise<void> {
  folderOf(reciterId).create({ intermediates: true, idempotent: true });
  const refs = surahRange(surah);
  const queue = refs.filter((ref) => !fileOf(reciterId, ref).exists);
  let done = refs.length - queue.length;
  onProgress(done, refs.length);

  const worker = async () => {
    for (let ref = queue.shift(); ref && !signal.aborted; ref = queue.shift()) {
      await downloadAyah(reciterId, ref);
      done += 1;
      onProgress(done, refs.length);
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
}

/** Diunduh ke berkas sementara dulu supaya unduhan terputus tidak dianggap utuh. */
async function downloadAyah(reciterId: string, ref: AyahRef): Promise<void> {
  const partial = new File(folderOf(reciterId), `${ayahFileName(ref)}.part`);
  if (partial.exists) partial.delete();
  await File.downloadFileAsync(ayahUrl(reciterId, ref), partial);
  await partial.move(fileOf(reciterId, ref));
}

export function deleteSurah(reciterId: string, surah: number): void {
  for (const ref of surahRange(surah)) {
    const file = fileOf(reciterId, ref);
    if (file.exists) file.delete();
  }
}
