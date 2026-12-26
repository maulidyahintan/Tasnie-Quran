import { getAyah } from '../../domain/quran/repository';
import { ayahOfDay } from '../dailyAyah';
import { DOA_COLLECTIONS, doaArabic, doaMeaning } from '../doa';
import { RULE_INFO } from '../ruleInfo';
import { getTajwidLesson } from '../tajwid';

const ALL = DOA_COLLECTIONS.flatMap((collection) => collection.items);

describe('doa dan dzikir', () => {
  it.each(ALL.map((doa) => [doa.title, doa] as const))('%s lengkap dan berujukan', (_, doa) => {
    expect(doaMeaning(doa).length).toBeGreaterThan(10);
    expect(doa.source).toMatch(/^(HR\.|QS\.)/);
    const arabic = doaArabic(doa);
    if (doa.id !== 'tasbih-shalat') expect(arabic).toMatch(/[\u064B-\u0652]/);
    expect(arabic ?? '').not.toMatch(/[A-Za-z\uFFFD]/);
  });

  it('id tidak kembar di dalam satu kumpulan', () => {
    for (const { items } of DOA_COLLECTIONS) {
      expect(new Set(items.map((item) => item.id)).size).toBe(items.length);
    }
  });

  it("doa Al-Qur'an dimulai dari lafaz doanya, bukan dari kisahnya", () => {
    const doa = ALL.find((item) => item.id === 'q-2-201')!;
    expect(getAyah({ surah: 2, ayah: 201 }).text.endsWith(doaArabic(doa)!)).toBe(true);
    expect(
      doaArabic(doa)!
        .replace(/[^\u0621-\u064A ]/g, '')
        .replace(/[\u064B-\u0652]/g, '')
        .startsWith('ربنا'),
    ).toBe(true);
  });
});

it('ayat harian selalu ada dan setiap hukum tajwid punya pelajaran', () => {
  for (let day = 0; day < 40; day++) expect(getAyah(ayahOfDay(day)).translation).not.toBe('');
  for (const info of Object.values(RULE_INFO)) expect(getTajwidLesson(info.lesson)).toBeDefined();
});
