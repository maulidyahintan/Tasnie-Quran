import { toIndex } from '../../quran/refs';
import {
  dayNumber,
  dueRanges,
  gradeFor,
  INTERVALS,
  MAX_LEVEL,
  review,
  strengthOf,
  type MemoryBook,
} from '../schedule';
import { addToLog, currentStreak } from '../streak';

const TODAY = 20_000;

describe('jadwal murojaah', () => {
  it('jarak ulangan makin renggang selama lancar', () => {
    let record = review(undefined, 'lancar', TODAY);
    const gaps = [record.due - TODAY];
    for (let i = 0; i < 6; i++) {
      const day = record.due;
      record = review(record, 'lancar', day);
      gaps.push(record.due - day);
    }
    expect(gaps).toEqual([2, 4, 7, 14, 30, 60, 60]);
    expect(record.level).toBe(MAX_LEVEL);
  });

  it('ayat yang salah diulang besok dan turun dua tingkat', () => {
    const strong = { level: 5, due: TODAY, lastDay: TODAY - 30, lapses: 0 };
    expect(review(strong, 'salah', TODAY)).toEqual({ level: 3, due: TODAY + 1, lastDay: TODAY, lapses: 1 });
  });

  it('ayat yang dibantu tidak naik tingkat', () => {
    const record = { level: 3, due: TODAY, lastDay: TODAY - 7, lapses: 0 };
    expect(review(record, 'ragu', TODAY)).toMatchObject({ level: 3, due: TODAY + INTERVALS[2] });
  });

  it('mengulang di hari yang sama tidak menaikkan tingkat berkali-kali', () => {
    const once = review(undefined, 'lancar', TODAY);
    expect(review(once, 'lancar', TODAY).level).toBe(once.level);
  });

  it('menentukan nilai dari kesalahan dan bantuan', () => {
    expect([gradeFor(0, 0), gradeFor(0, 2), gradeFor(1, 0)]).toEqual(['lancar', 'ragu', 'salah']);
  });

  it('menggabungkan ayat berurutan dan memisah antarsurah', () => {
    const book: Record<number, MemoryBook[number]> = {};
    const add = (surah: number, ayah: number, due = TODAY) => {
      book[toIndex({ surah, ayah })] = { level: 1, due, lastDay: TODAY - 1, lapses: 0 };
    };
    [1, 2, 3, 5].forEach((a) => add(113, a));
    add(114, 1);
    add(114, 2, TODAY + 3);
    expect(dueRanges(book, TODAY).map((r) => `${r.from.surah}:${r.from.ayah}-${r.to.ayah}`)).toEqual([
      '113:1-3',
      '113:5-5',
      '114:1-1',
    ]);
  });

  it('kekuatan halaman bernilai 0 bila belum dihafal dan 4 bila sangat kuat', () => {
    const from = { surah: 112, ayah: 1 };
    const to = { surah: 112, ayah: 4 };
    expect(strengthOf({}, from, to)).toBe(0);
    const book = Object.fromEntries(
      [1, 2, 3, 4].map((ayah) => [
        toIndex({ surah: 112, ayah }),
        { level: MAX_LEVEL, due: 0, lastDay: 0, lapses: 0 },
      ]),
    );
    expect(strengthOf(book, from, to)).toBe(4);
  });
});

describe('catatan harian', () => {
  it('hari kalender tidak bergantung pada jam', () => {
    expect(dayNumber(new Date(2026, 11, 23, 0, 5))).toBe(dayNumber(new Date(2026, 11, 23, 23, 55)));
    expect(dayNumber(new Date(2026, 11, 24)) - dayNumber(new Date(2026, 11, 23))).toBe(1);
  });

  it('rangkaian hari tidak putus sebelum hari ini berakhir', () => {
    expect(currentStreak({ [TODAY - 1]: 3, [TODAY - 2]: 1 }, TODAY)).toBe(2);
    expect(currentStreak({ [TODAY]: 1, [TODAY - 1]: 3 }, TODAY)).toBe(2);
    expect(currentStreak({ [TODAY - 2]: 3 }, TODAY)).toBe(0);
  });

  it('membuang catatan lama', () => {
    expect(addToLog({ 1: 5, [TODAY]: 2 }, TODAY, 3)).toEqual({ [TODAY]: 5 });
  });
});
