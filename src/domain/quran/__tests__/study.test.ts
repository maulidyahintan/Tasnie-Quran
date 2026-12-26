import { rulesInAyah } from '../ayahRules';
import { highlight, matcher, searchMeaning } from '../meaningSearch';
import { getAyah, getAyahs, getTafsir } from '../repository';
import { SURAHS } from '../surahs';

const search = (query: string, limit = 500) => [...searchMeaning(query, limit)].at(-1)!;

describe('cari dari arti', () => {
  it('menemukan kata berimbuhan tetapi tidak salah pada kata pendek', () => {
    expect(matcher('sabar')('Maka bersabarlah engkau')).toBe(true);
    expect(matcher('api')('tetapi mereka')).toBe(false);
    expect(matcher('orang tua')('kepada kedua orang tuanya')).toBe(true);
  });

  it('mencari di seluruh mushaf dan menghormati batas', () => {
    expect(search('ayat kursi singgasana')).toEqual([]);
    expect(search('sabar').some((m) => m.surah === 2 && m.ayah === 153)).toBe(true);
    expect(search('allah', 50)).toHaveLength(50);
  });

  it('penebalan tidak mengubah teks', () => {
    const text = 'Maka, bersabarlah dengan sabar yang baik.';
    const parts = highlight(text, 'sabar');
    expect(parts.map(([part]) => part).join('')).toBe(text);
    expect(parts.filter(([, hit]) => hit).map(([part]) => part)).toEqual(['bersabarlah', 'sabar']);
  });
});

it('setiap ayat punya terjemahan, Latin, dan tafsir', () => {
  for (const { number } of SURAHS) {
    for (const ayah of getAyahs(number)) {
      expect(ayah.translation && ayah.latin && getTafsir(ayah)).toBeTruthy();
      expect(ayah.translation).not.toMatch(/\d\)/);
    }
  }
});

it('hukum tajwid pada ayat', () => {
  const rules = rulesInAyah(getAyah({ surah: 112, ayah: 1 }));
  expect(rules.map((item) => item.rule)).toContain('qalqalah');
  expect(rules.every((item) => item.rule !== 'madd_2')).toBe(true);
});
