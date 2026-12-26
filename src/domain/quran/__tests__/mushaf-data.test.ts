import { JUZ_STARTS, juzOf } from '../juz';
import { getPageLines, pageOf, pageRange, TOTAL_PAGES } from '../mushaf';
import { fromIndex, rangeOf, toIndex } from '../refs';
import { getAyah, getAyahs } from '../repository';
import { SURAHS, TOTAL_AYAHS } from '../surahs';

describe('kelengkapan mushaf', () => {
  it('memuat 114 surah dan 6236 ayat', () => {
    expect(SURAHS).toHaveLength(114);
    expect(SURAHS.reduce((sum, s) => sum + s.ayahCount, 0)).toBe(TOTAL_AYAHS);
    for (const surah of SURAHS) expect(getAyahs(surah.number)).toHaveLength(surah.ayahCount);
  });

  it('setiap ayat punya teks, terjemahan, dan kunci kata yang sejajar', () => {
    for (const surah of SURAHS) {
      for (const ayah of getAyahs(surah.number)) {
        expect(ayah.text).toBe(ayah.text.trim());
        expect(ayah.words.every((word) => word.length > 0)).toBe(true);
        expect(ayah.words).toHaveLength(ayah.imlai.length);
        expect(ayah.translation.length).toBeGreaterThan(0);
      }
    }
  });

  it('hanya memuat aksara Arab, spasi, dan tanda mushaf', () => {
    const allowed = /^[\u0621-\u063A\u0640-\u0655\u0670\u0671\u06D6-\u06ED \u00A0]+$/;
    for (const surah of SURAHS) {
      for (const ayah of getAyahs(surah.number)) expect(ayah.text).toMatch(allowed);
    }
  });

  it('basmalah tidak menempel pada ayat pertama selain Al-Fatihah', () => {
    const basmalah = getAyah({ surah: 1, ayah: 1 }).text;
    for (const surah of SURAHS.slice(1)) {
      expect(getAyah({ surah: surah.number, ayah: 1 }).text.startsWith(basmalah)).toBe(false);
    }
  });

  it('memiliki 15 ayat sajdah pada tempatnya', () => {
    const found = SURAHS.flatMap((s) =>
      getAyahs(s.number)
        .filter((a) => a.text.includes('\u06E9'))
        .map((a) => `${a.surah}:${a.ayah}`),
    );
    expect(found).toEqual([
      '7:206',
      '13:15',
      '16:50',
      '17:109',
      '19:58',
      '22:18',
      '22:77',
      '25:60',
      '27:26',
      '32:15',
      '38:24',
      '41:38',
      '53:62',
      '84:21',
      '96:19',
    ]);
  });

  it('rasm QS 12:39 mengikuti mushaf Madinah (tanpa ya tambahan)', () => {
    expect(getAyah({ surah: 12, ayah: 39 }).words[0]).not.toContain('\u0649\u0670');
  });
});

describe('halaman dan juz', () => {
  it('604 halaman menyambung tanpa celah dan tanpa tumpang tindih', () => {
    let expected = 0;
    for (let page = 1; page <= TOTAL_PAGES; page++) {
      const { from, to } = pageRange(page);
      expect(toIndex(from)).toBe(expected);
      expected = toIndex(to) + 1;
    }
    expect(expected).toBe(TOTAL_AYAHS);
  });

  it('baris-baris halaman memuat setiap kata tepat satu kali dan berurutan', () => {
    const seen: string[] = [];
    for (let page = 1; page <= TOTAL_PAGES; page++) {
      for (const line of getPageLines(page)) {
        if (line.type === 'words') {
          for (const w of line.words) seen.push(`${w.ref.surah}:${w.ref.ayah}:${w.word}`);
        }
      }
    }
    const all = SURAHS.flatMap((s) =>
      getAyahs(s.number).flatMap((a) => a.words.map((_, i) => `${a.surah}:${a.ayah}:${i}`)),
    );
    expect(seen).toEqual(all);
  });

  it('114 judul surah dan 112 basmalah ada pada tata letak', () => {
    const lines = Array.from({ length: TOTAL_PAGES }, (_, i) => getPageLines(i + 1)).flat();
    expect(lines.filter((l) => l.type === 'surah')).toHaveLength(114);
    expect(lines.filter((l) => l.type === 'basmalah')).toHaveLength(112);
  });

  it.each([
    [{ surah: 1, ayah: 1 }, 1, 1],
    [{ surah: 2, ayah: 255 }, 42, 3],
    [{ surah: 18, ayah: 1 }, 293, 15],
    [{ surah: 36, ayah: 1 }, 440, 22],
    [{ surah: 67, ayah: 1 }, 562, 29],
    [{ surah: 78, ayah: 1 }, 582, 30],
    [{ surah: 114, ayah: 6 }, 604, 30],
  ])('%j ada di halaman %i juz %i', (ref, page, juz) => {
    expect(pageOf(ref)).toBe(page);
    expect(juzOf(ref)).toBe(juz);
  });

  it('memiliki 30 awal juz yang naik', () => {
    const indexes = JUZ_STARTS.map(toIndex);
    expect(indexes).toHaveLength(30);
    expect([...indexes].sort((a, b) => a - b)).toEqual(indexes);
  });
});

describe('rujukan ayat', () => {
  it('toIndex dan fromIndex saling membalik', () => {
    for (let i = 0; i < TOTAL_AYAHS; i++) expect(toIndex(fromIndex(i))).toBe(i);
  });

  it('menolak ayat yang tidak ada', () => {
    expect(() => toIndex({ surah: 1, ayah: 8 })).toThrow(RangeError);
    expect(() => toIndex({ surah: 115, ayah: 1 })).toThrow(RangeError);
    expect(() => fromIndex(TOTAL_AYAHS)).toThrow(RangeError);
  });

  it('rangeOf bisa melintasi surah', () => {
    const range = rangeOf({ surah: 113, ayah: 4 }, { surah: 114, ayah: 2 });
    expect(range.map((r) => `${r.surah}:${r.ayah}`)).toEqual(['113:4', '113:5', '114:1', '114:2']);
  });
});
