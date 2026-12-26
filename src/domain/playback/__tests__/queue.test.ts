import { surahRange } from '../../quran/refs';
import { advance, jump, START, type PlaybackPlan } from '../queue';

const run = (plan: PlaybackPlan, limit = 1000) => {
  const played: number[] = [];
  let cursor: ReturnType<typeof advance> = START;
  while (cursor && played.length < limit) {
    played.push(plan.ayahs[cursor.index].ayah);
    cursor = advance(plan, cursor);
  }
  return { played, finished: cursor === null };
};

const ayahs = surahRange(112);

describe('antrean murattal', () => {
  it('memutar satu surah sekali lalu berhenti', () => {
    expect(run({ ayahs, repeatAyah: 1, repeatRange: 1 })).toEqual({ played: [1, 2, 3, 4], finished: true });
  });

  it('mengulang tiap ayat 20 kali', () => {
    const { played } = run({ ayahs, repeatAyah: 20, repeatRange: 1 });
    expect(played).toHaveLength(80);
    expect(played.slice(0, 20).every((a) => a === 1)).toBe(true);
    expect(played[20]).toBe(2);
  });

  it('mengulang seluruh rentang', () => {
    const { played } = run({ ayahs: ayahs.slice(0, 2), repeatAyah: 2, repeatRange: 2 });
    expect(played).toEqual([1, 1, 2, 2, 1, 1, 2, 2]);
  });

  it('mode terus tidak berhenti sendiri', () => {
    expect(run({ ayahs, repeatAyah: Infinity, repeatRange: 1 }, 500).finished).toBe(false);
    expect(run({ ayahs, repeatAyah: 1, repeatRange: Infinity }, 500).finished).toBe(false);
  });

  it('lompat ayat berhenti di ujung rentang dan memulai ulangan dari awal', () => {
    const plan = { ayahs, repeatAyah: 5, repeatRange: 1 };
    expect(jump(plan, { index: 1, ayahPass: 4, rangePass: 1 }, 1)).toEqual({
      index: 2,
      ayahPass: 1,
      rangePass: 1,
    });
    expect(jump(plan, START, -1).index).toBe(0);
    expect(jump(plan, { index: 3, ayahPass: 1, rangePass: 1 }, 1).index).toBe(3);
  });
});
