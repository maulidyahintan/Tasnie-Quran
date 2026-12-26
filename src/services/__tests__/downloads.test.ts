import { File } from 'expo-file-system';
import { deleteSurah, downloadSurah, isSurahDownloaded, resolveAyahUri } from '../audio/downloads';
import { ayahUrl, wordUrl } from '../audio/sources';

const ref = { surah: 112, ayah: 1 };
const download = File.downloadFileAsync as unknown as jest.Mock;

afterEach(() => {
  deleteSurah('alafasy', 112);
  download.mockClear();
});

it('alamat audio mengikuti pola EveryAyah dan Quran.com', () => {
  expect(ayahUrl('alafasy', { surah: 2, ayah: 255 })).toBe(
    'https://everyayah.com/data/Alafasy_128kbps/002255.mp3',
  );
  expect(wordUrl({ surah: 1, ayah: 1 }, 0)).toBe('https://audio.qurancdn.com/wbw/001_001_001.mp3');
  expect(wordUrl({ surah: 8, ayah: 6 }, 0)).toBeNull();
});

it('memakai berkas lokal setelah surah diunduh', async () => {
  expect(resolveAyahUri('alafasy', ref)).toMatch(/^https/);
  const progress: number[] = [];
  await downloadSurah('alafasy', 112, (done) => progress.push(done), new AbortController().signal);
  expect(progress).toEqual([0, 1, 2, 3, 4]);
  expect(isSurahDownloaded('alafasy', 112)).toBe(true);
  expect(resolveAyahUri('alafasy', ref)).toMatch(/^file/);
});

it('unduhan yang gagal di tengah tidak dianggap lengkap dan bisa dilanjutkan', async () => {
  const signal = new AbortController().signal;
  download.mockRejectedValueOnce(new Error('putus'));
  await expect(downloadSurah('alafasy', 112, jest.fn(), signal)).rejects.toThrow('putus');
  expect(isSurahDownloaded('alafasy', 112)).toBe(false);
  await downloadSurah('alafasy', 112, jest.fn(), signal);
  expect(isSurahDownloaded('alafasy', 112)).toBe(true);
});
