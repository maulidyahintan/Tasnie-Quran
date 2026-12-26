import { getAyah } from '../../domain/quran/repository';
import { rulesInWord, TAJWEED_RULES, wordAnnotations, type TajweedRule } from '../../domain/quran/tajweed';
import { normalizeWord } from '../../domain/recitation/arabic';
import { resolveExample } from '../examples';
import { LETTERS } from '../letters';
import { MAKHRAJ, REGIONS } from '../makhraj';
import { RECITERS } from '../reciters';
import { getSifat, lettersOf, PAIRS, sifatOf, UNPAIRED } from '../sifat';
import { FATIHAH_NOTES, TAHSIN_STEPS } from '../tahsin';
import { TAJWID_LESSONS } from '../tajwid';
import type { Example } from '../types';

const rules = TAJWID_LESSONS.flatMap((lesson) => lesson.rules);

const annotationsOf = (example: Example): TajweedRule[] => {
  const ayah = getAyah(example);
  const { wordIndex, wordCount } = resolveExample(example);
  return Array.from({ length: wordCount }, (_, i) =>
    rulesInWord(ayah.words, ayah.tajweed, wordIndex + i),
  ).flat();
};

describe('contoh pada materi', () => {
  it('semua contoh benar-benar ada di ayat yang disebut', () => {
    const missing: string[] = [];
    const examples = [
      ...rules.flatMap((rule) => rule.examples),
      ...LETTERS.map((letter) => letter.example),
      ...TAHSIN_STEPS.flatMap((step) => step.words),
      ...FATIHAH_NOTES.map((note) => ({ surah: 1, ayah: note.ayah, find: note.find })),
    ];
    for (const example of examples) {
      try {
        resolveExample(example);
      } catch (error) {
        missing.push((error as Error).message);
      }
    }
    expect(missing).toEqual([]);
  });

  /** Contoh pelajaran dicocokkan dengan anotasi tajwid mushaf yang disusun terpisah. */
  const EXPECTED: Record<string, TajweedRule> = {
    'idgham-bighunnah': 'idghaam_ghunnah',
    'idgham-bilaghunnah': 'idghaam_no_ghunnah',
    iqlab: 'iqlab',
    ikhfa: 'ikhfa',
    'ikhfa-syafawi': 'ikhfa_shafawi',
    'idgham-mitslain': 'idghaam_shafawi',
    'ghunnah-nun': 'ghunnah',
    'ghunnah-mim': 'ghunnah',
    mutajanisain: 'idghaam_mutajanisayn',
    mutaqaribain: 'idghaam_mutaqaribayn',
    syamsiyah: 'lam_shamsiyyah',
    sughra: 'qalqalah',
    muttashil: 'madd_muttasil',
    munfashil: 'madd_munfasil',
    'shilah-thawilah': 'madd_munfasil',
    'shilah-qashirah': 'madd_2',
    'lazim-kilmi': 'madd_6',
    'lazim-harfi': 'madd_6',
    aridh: 'madd_246',
    lin: 'madd_246',
  };

  it.each(Object.entries(EXPECTED))('contoh %s cocok dengan anotasi %s', (id, expected) => {
    const rule = rules.find((item) => item.id === id)!;
    for (const example of rule.examples) {
      expect({ find: example.find, has: annotationsOf(example).includes(expected) }).toEqual({
        find: example.find,
        has: true,
      });
    }
  });

  const FORBIDDEN = ['ikhfa', 'iqlab', 'idghaam_ghunnah', 'idghaam_no_ghunnah'];
  it.each(['izhar', 'izhar-muthlaq'])('contoh %s tidak mengandung idgham, iqlab, atau ikhfa', (id) => {
    const rule = rules.find((item) => item.id === id)!;
    for (const example of rule.examples) {
      const ayah = getAyah(example);
      const { wordIndex } = resolveExample(example);
      const word = ayah.words[wordIndex];
      const found = wordAnnotations(ayah.words, ayah.tajweed, wordIndex);
      // Hanya nun sukunnya yang diperiksa; tanwin di akhir kata punya hukum sendiri.
      const nun = word.indexOf('\u0646\u0652');
      for (let i = 0; i < found.length; i += 3) {
        const covers = nun >= 0 && found[i + 1] <= nun && nun < found[i + 2];
        expect(covers && FORBIDDEN.includes(TAJWEED_RULES[found[i]])).toBe(false);
      }
    }
  });

  it('contoh tanda waqaf memuat tandanya', () => {
    const waqaf = TAJWID_LESSONS.find((lesson) => lesson.id === 'waqaf')!;
    for (const rule of waqaf.rules) {
      for (const example of rule.examples) {
        expect(resolveExample(example).text).toContain(rule.arabic![0]);
      }
    }
  });

  it('contoh saktah memuat tanda sin kecil atau tepat di empat tempat', () => {
    const saktah = rules.find((rule) => rule.id === 'saktah')!;
    expect(saktah.examples.map((e) => `${e.surah}:${e.ayah}`)).toEqual(['18:1', '36:52', '75:27', '83:14']);
    for (const example of saktah.examples) expect(getAyah(example).text).toContain('\u06DC');
  });
});

describe('huruf', () => {
  it('28 huruf hijaiyah dengan contoh yang diawali huruf itu', () => {
    expect(LETTERS).toHaveLength(28);
    expect(new Set(LETTERS.map((l) => l.id)).size).toBe(28);
    for (const letter of LETTERS) {
      const expected = letter.glyph === 'ء' ? 'ا' : letter.glyph;
      expect(normalizeWord(letter.example.find)[0]).toBe(expected);
    }
  });
});

describe('makhraj', () => {
  it('17 makhraj dalam 5 tempat: 1, 3, 10, 2, 1', () => {
    expect(MAKHRAJ).toHaveLength(17);
    expect(REGIONS.map((r) => MAKHRAJ.filter((m) => m.region === r.id).length)).toEqual([1, 3, 10, 2, 1]);
  });

  it('setiap huruf menunjuk makhraj yang memuat huruf itu', () => {
    for (const letter of LETTERS) {
      const makhraj = MAKHRAJ.find((m) => m.id === letter.makhraj)!;
      expect(makhraj.letters.split(' ')).toContain(letter.glyph);
    }
  });

  it('makhraj lidah memuat 18 huruf', () => {
    const letters = MAKHRAJ.filter((m) => m.region === 'lisan').flatMap((m) => m.letters.split(' '));
    expect(new Set(letters).size).toBe(18);
  });
});

describe('sifat huruf', () => {
  it('jumlah huruf tiap sifat sesuai matan Al-Jazariyyah', () => {
    const count = Object.fromEntries([...PAIRS.flat(), ...UNPAIRED].map((id) => [id, lettersOf(id).length]));
    expect(count).toEqual({
      hams: 10,
      jahr: 18,
      syiddah: 8,
      tawassuth: 5,
      rakhawah: 15,
      istila: 7,
      istifal: 21,
      ithbaq: 4,
      infitah: 24,
      idzlaq: 6,
      ishmat: 22,
      shafir: 3,
      qalqalah: 5,
      lin: 2,
      inhiraf: 2,
      takrir: 1,
      tafasysyi: 1,
      istithalah: 1,
    });
  });

  it('setiap huruf punya tepat satu sifat dari tiap pasangan', () => {
    for (const letter of LETTERS) {
      for (const pair of PAIRS) {
        expect(pair.filter((id) => lettersOf(id).includes(letter.glyph))).toHaveLength(1);
      }
    }
  });

  it('untaian hafalan memuat tepat huruf-hurufnya', () => {
    for (const id of [...PAIRS.flat(), ...UNPAIRED]) {
      const { mnemonic, letters } = getSifat(id);
      if (!mnemonic || !letters) continue;
      const inMnemonic = new Set(mnemonic.replace(/أ/g, 'ء').replace(/[^\u0621-\u064A]/g, ''));
      expect([...inMnemonic].sort()).toEqual([...new Set(letters)].sort());
    }
  });

  it.each([
    ['ط', ['jahr', 'syiddah', 'istila', 'ithbaq', 'ishmat', 'qalqalah']],
    ['ر', ['jahr', 'tawassuth', 'istifal', 'infitah', 'idzlaq', 'inhiraf', 'takrir']],
    ['ض', ['jahr', 'rakhawah', 'istila', 'ithbaq', 'ishmat', 'istithalah']],
    ['ه', ['hams', 'rakhawah', 'istifal', 'infitah', 'ishmat']],
    ['ب', ['jahr', 'syiddah', 'istifal', 'infitah', 'idzlaq', 'qalqalah']],
  ])('sifat huruf %s', (glyph, expected) => {
    expect(sifatOf(glyph).map((s) => s.id)).toEqual(expected);
  });
});

it('qori punya id dan folder yang unik', () => {
  expect(new Set(RECITERS.map((r) => r.id)).size).toBe(RECITERS.length);
  expect(new Set(RECITERS.map((r) => r.folder)).size).toBe(RECITERS.length);
});
