import { getAyah, getAyahs } from '../repository';
import { SURAHS } from '../surahs';
import { rulesInWord, segmentText, TAJWEED_RULES } from '../tajweed';

const rulesOf = (surah: number, ayah: number, word: number) => {
  const a = getAyah({ surah, ayah });
  return rulesInWord(a.words, a.tajweed, word);
};

describe('pewarnaan tajwid', () => {
  it('tidak pernah mengubah teks ayat', () => {
    for (const surah of SURAHS) {
      for (const ayah of getAyahs(surah.number)) {
        const joined = segmentText(ayah.text, ayah.tajweed)
          .map((s) => s.text)
          .join('');
        expect(joined).toBe(ayah.text);
      }
    }
  });

  it('tidak memotong di tengah huruf berharakat', () => {
    const mark = /^[\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]/;
    for (const ayah of getAyahs(2)) {
      for (const segment of segmentText(ayah.text, ayah.tajweed)) {
        expect(segment.text).not.toMatch(mark);
      }
    }
  });

  it('qalqalah selalu pada huruf qaf, tha, ba, jim, dal', () => {
    const qalqalah = TAJWEED_RULES.indexOf('qalqalah');
    for (const surah of SURAHS) {
      for (const ayah of getAyahs(surah.number)) {
        for (let i = 0; i < ayah.tajweed.length; i += 3) {
          if (ayah.tajweed[i] !== qalqalah) continue;
          expect('قطبجد').toContain(ayah.text[ayah.tajweed[i + 1]]);
        }
      }
    }
  });

  it.each([
    ['iqlab pada مِنۢ بَعْدِ (2:27)', 2, 27, 5, 'iqlab'],
    ['mad lazim pada ٱلضَّآلِّينَ (1:7)', 1, 7, 8, 'madd_6'],
    ['mad wajib muttashil pada جَآءَ (110:1)', 110, 1, 1, 'madd_muttasil'],
    ['qalqalah pada أَحَدٌ... لَمْ يَلِدْ (112:3)', 112, 3, 1, 'qalqalah'],
    ['idgham bighunnah pada فَمَن يَعْمَلْ (99:7)', 99, 7, 0, 'idghaam_ghunnah'],
  ])('%s', (_, surah, ayah, word, rule) => {
    expect(rulesOf(surah, ayah, word)).toContain(rule);
  });

  it('saktah QS 75:27 dan 83:14 tidak ditandai idgham', () => {
    for (const [surah, ayah, word] of [
      [75, 27, 1],
      [83, 14, 1],
    ]) {
      expect(rulesOf(surah, ayah, word).filter((r) => r.startsWith('idghaam'))).toEqual([]);
    }
  });
});
