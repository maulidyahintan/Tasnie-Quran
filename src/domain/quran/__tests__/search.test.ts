import { findPlace, searchSurahs } from '../search';

const names = (query: string) => searchSurahs(query).map((s) => s.name);

describe('pencarian surah', () => {
  it.each([
    ['yasin', 'Yasin'],
    ['Yaasiin', 'Yasin'],
    ['kahf', 'Al-Kahf'],
    ['alkahfi', 'Al-Kahf'],
    ['Al Kahfi', 'Al-Kahf'],
    ['ar rahman', 'Ar-Rahman'],
    ['waqiah', "Al-Waqi'ah"],
    ['mulk', 'Al-Mulk'],
    ['ikhlas', 'Al-Ikhlas'],
    ['shaf', 'As-Saff'],
    ['dhuha', 'Ad-Duha'],
    ['kautsar', 'Al-Kausar'],
    ['taubah', 'At-Taubah'],
    ['sapi', 'Al-Baqarah'],
    ['insyirah', 'Asy-Syarh'],
    ['lahab', 'Al-Masad'],
  ])('"%s" menemukan %s', (query, expected) => {
    expect(names(query)).toContain(expected);
  });

  it('nomor surah dan pencarian kosong', () => {
    expect(names('112')).toEqual(['Al-Ikhlas']);
    expect(names('  ')).toHaveLength(114);
    expect(names('xqxq')).toEqual([]);
  });
});

describe('lompat ke ayat atau halaman', () => {
  it('mengenali ayat dan halaman yang sah', () => {
    expect(findPlace('2:255')).toEqual({ type: 'ayah', ref: { surah: 2, ayah: 255 } });
    expect(findPlace('18 10')).toEqual({ type: 'ayah', ref: { surah: 18, ayah: 10 } });
    expect(findPlace('hal 50')).toEqual({ type: 'page', page: 50 });
  });

  it('menolak yang tidak ada', () => {
    for (const query of ['1:8', '115:1', '2:0', 'hal 605', 'hal 0', 'yasin'])
      expect(findPlace(query)).toBeNull();
  });
});
