import { pageOf } from '../../quran/mushaf';
import { toIndex } from '../../quran/refs';
import { createSpan, formatSpan, mergeSpans, removeSpan, spansOf, surahsIn } from '../memorized';
import { formatPassage, formatReading, hasAlternatives, PRAYERS, readingsOn, type Prayer } from '../plan';

const FRIDAY = Date.UTC(2026, 11, 25) / 86_400_000;
const MONDAY = FRIDAY + 3;
const juz30 = surahsIn([createSpan(114, 78)]);

const of = (surahs: readonly number[], day: number, prayer: Prayer) =>
  readingsOn(surahs, day).find((item) => item.prayer === prayer)!;
const numbers = (surahs: readonly number[], day: number, prayer: Prayer) =>
  of(surahs, day, prayer).rakaat.map((passage) => passage.from.surah);

describe('hafalan yang ditulis pengguna', () => {
  it('boleh ditulis dari An-Nas ke atas maupun sebaliknya', () => {
    expect(createSpan(114, 93)).toEqual({ from: 93, to: 114 });
    expect(formatSpan(createSpan(114, 93))).toBe('Ad-Duha sampai An-Nas');
    expect(formatSpan(createSpan(36, 36))).toBe('Yasin');
  });

  it('rentang yang bertumpuk atau bersambung digabung', () => {
    expect(mergeSpans([createSpan(93, 114), createSpan(78, 95), createSpan(67, 67)])).toEqual([
      { from: 67, to: 67 },
      { from: 78, to: 114 },
    ]);
    expect(spansOf([114, 112, 113, 36])).toEqual([
      { from: 36, to: 36 },
      { from: 112, to: 114 },
    ]);
    expect(removeSpan([createSpan(1, 2), createSpan(5, 6)], createSpan(6, 5))).toEqual([{ from: 1, to: 2 }]);
  });
});

describe('bacaan shalat', () => {
  it('kosong bila hafalannya belum ada atau baru Al-Fatihah', () => {
    expect(readingsOn([], MONDAY)).toEqual([]);
    expect(readingsOn([1], MONDAY)).toEqual([]);
  });

  it('hanya menyarankan yang dihafal, urut mushaf, untuk lima waktu', () => {
    for (let day = MONDAY; day < MONDAY + 60; day++) {
      const readings = readingsOn(juz30, day);
      expect(readings.map((item) => item.prayer)).toEqual(PRAYERS);
      for (const { rakaat } of readings) {
        const [first, second] = rakaat;
        expect(juz30).toEqual(expect.arrayContaining([first.from.surah, second.from.surah]));
        expect(toIndex(first.from)).toBeLessThan(toIndex(second.from));
      }
    }
  });

  it('Maghrib pendek, Isya sedang, Subuh panjang bila hafalannya cukup', () => {
    const surahs = surahsIn([createSpan(67, 114)]);
    for (let day = MONDAY; day < MONDAY + 30; day++) {
      if ((day + 4) % 7 === 5) continue;
      expect(Math.max(...numbers(surahs, day, 'subuh'))).toBeLessThan(78);
      expect(Math.min(...numbers(surahs, day, 'maghrib'))).toBeGreaterThanOrEqual(93);
      for (const surah of numbers(surahs, day, 'isya')) {
        expect(surah).toBeGreaterThanOrEqual(78);
        expect(surah).toBeLessThan(93);
      }
    }
  });

  it.each([
    ['Juz 30', juz30, 15],
    ['Ad-Dhuha sampai An-Nas', surahsIn([createSpan(93, 114)]), 7],
    ['tiga surah', [112, 113, 114], 3],
  ])('seluruh hafalan %s mendapat giliran', (_, surahs, days) => {
    const seen = new Set<number>();
    for (let day = MONDAY; day < MONDAY + days; day++) {
      for (const prayer of PRAYERS) numbers(surahs, day, prayer).forEach((surah) => seen.add(surah));
    }
    expect(seen.size).toBe(surahs.length);
  });

  it('Subuh hari Jumat: As-Sajdah dan Al-Insan bila dihafal', () => {
    const surahs = [32, 76, ...juz30];
    expect(of(surahs, FRIDAY, 'subuh')).toMatchObject({ sunnah: true });
    expect(numbers(surahs, FRIDAY, 'subuh')).toEqual([32, 76]);
    expect(of(surahs, FRIDAY + 1, 'subuh').sunnah).toBe(false);
    expect(of(juz30, FRIDAY, 'subuh').sunnah).toBe(false);
  });

  it('surah panjang dibagi per halaman, tidak pernah utuh sekaligus', () => {
    for (let day = MONDAY; day < MONDAY + 30; day++) {
      for (const { rakaat } of readingsOn([2], day)) {
        for (const { from, to } of rakaat) expect(pageOf(from)).toBe(pageOf(to));
      }
    }
    expect(formatPassage({ from: { surah: 2, ayah: 6 }, to: { surah: 2, ayah: 16 } })).toBe(
      'Al-Baqarah ayat 6\u201316',
    );
  });

  it('satu surah dibaca di kedua rakaat dan tidak menawarkan ganti', () => {
    expect(formatReading(of([112], MONDAY, 'isya'))).toBe('Al-Ikhlas di kedua rakaat');
    expect(hasAlternatives([112], 'isya')).toBe(false);
    expect(hasAlternatives(juz30, 'isya')).toBe(true);
  });

  it('permintaan ganti hanya mengubah shalat itu', () => {
    const before = readingsOn(juz30, MONDAY);
    const after = readingsOn(juz30, MONDAY, { maghrib: 1 });
    before.forEach((item, i) => {
      if (item.prayer === 'maghrib') expect(after[i].rakaat).not.toEqual(item.rakaat);
      else expect(after[i]).toEqual(item);
    });
  });
});
