import { CITIES, nearestCity, searchCities, zoneName } from '../cities';
import { formatHijri, toHijri } from '../hijri';
import {
  formatClock,
  formatCountdown,
  localDay,
  nextPrayer,
  prayersOn,
  qiblaBearing,
  skyPhase,
} from '../times';

const DAY = 86_400_000;
const epochDay = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / DAY;
const city = (name: string) => CITIES.find((item) => item.name === name)!;
const clock = (name: string, iso: string) =>
  Object.fromEntries(
    prayersOn(city(name), epochDay(iso)).map(({ id, at }) => [id, formatClock(at, city(name).offset)]),
  );

describe('jadwal shalat', () => {
  // Pembanding: @chalidade/jadwal-sholat 0.1.0, hisab Kemenag, koordinat yang sama.
  it.each(FIXTURES())(
    '%s pada %s sama dengan hisab pembanding, selisih paling banyak 1 menit',
    (name, iso, expected) => {
      const actual = clock(name, iso);
      for (const [id, minutes] of Object.entries(expected)) {
        const [hour, minute] = actual[id].split('.').map(Number);
        expect(Math.abs(hour * 60 + minute - minutes)).toBeLessThanOrEqual(1);
      }
    },
  );

  it('urut dari imsak sampai isya di semua kota', () => {
    for (const place of CITIES) {
      const times = prayersOn(place, epochDay('2026-12-23')).map((item) => item.at.getTime());
      expect([...times].sort((a, b) => a - b)).toEqual(times);
    }
  });

  it('shalat berikutnya setelah isya adalah subuh besok', () => {
    const place = city('Kota Bekasi');
    const late = new Date(epochDay('2026-12-23') * DAY + 23 * 3_600_000 - 7 * 3_600_000);
    const next = nextPrayer(place, late);
    expect(next.id).toBe('subuh');
    expect(localDay(next.at, 7)).toBe(epochDay('2026-12-24'));
  });

  it('hitung mundur mudah dibaca', () => {
    const now = new Date(0);
    expect(formatCountdown(new Date(72 * 60_000), now)).toBe('1 jam 12 menit lagi');
    expect(formatCountdown(new Date(120 * 60_000), now)).toBe('2 jam lagi');
    expect(formatCountdown(new Date(5 * 60_000), now)).toBe('5 menit lagi');
  });

  it('langit mengikuti waktu setempat', () => {
    const place = city('Kota Jayapura');
    const at = (hour: number) => new Date(epochDay('2026-12-23') * DAY + (hour - 9) * 3_600_000);
    expect([2, 5, 12, 18, 21].map((hour) => skyPhase(place, at(hour)))).toEqual([
      'malam',
      'fajar',
      'siang',
      'senja',
      'malam',
    ]);
  });
});

describe('kiblat', () => {
  it('Indonesia menghadap barat laut, sekitar 290 sampai 296 derajat', () => {
    for (const place of CITIES) {
      expect(qiblaBearing(place)).toBeGreaterThan(289);
      expect(qiblaBearing(place)).toBeLessThan(297);
    }
    expect(qiblaBearing(city('Kota Jakarta Pusat'))).toBeCloseTo(295.1, 0);
  });
});

describe('kota', () => {
  it('memuat 514 kabupaten/kota dengan zona waktu yang benar', () => {
    expect(CITIES).toHaveLength(514);
    expect(
      [city('Kota Bekasi'), city('Kota Denpasar'), city('Kota Jayapura')].map((c) => zoneName(c.offset)),
    ).toEqual(['WIB', 'WITA', 'WIT']);
    expect(city('Kota Pontianak').offset).toBe(7);
    expect(city('Kota Banjarmasin').offset).toBe(8);
  });

  it('dapat dicari dan ditebak dari koordinat', () => {
    expect(searchCities('bekasi').map((c) => c.name)).toEqual(['Kab. Bekasi', 'Kota Bekasi']);
    expect(nearestCity(-6.3, 107.0).city.name).toBe('Kota Bekasi');
  });
});

describe('kalender Hijriah', () => {
  it.each([
    ['2025-12-21', '1 Rajab 1447 H'],
    ['2026-02-19', '1 Ramadan 1447 H'],
    ['2026-03-21', '1 Syawal 1447 H'],
    ['2026-06-16', '1 Muharram 1448 H'],
    ['2026-12-10', '1 Rajab 1448 H'],
    ['2026-12-23', '14 Rajab 1448 H'],
  ])('%s = %s (kalender Kemenag)', (iso, expected) => {
    expect(formatHijri(toHijri(epochDay(iso))!)).toBe(expected);
  });

  it('dapat dikoreksi dan jujur bila di luar tabel', () => {
    expect(toHijri(epochDay('2026-12-10'), -1)).toMatchObject({ month: 6, day: 29 });
    expect(toHijri(epochDay('2001-01-01'))).toBeNull();
  });
});

function FIXTURES(): [string, string, Record<string, number>][] {
  return [
    [
      'Kota Bekasi',
      '2026-12-23',
      { imsak: 243, subuh: 253, terbit: 334, dzuhur: 713, ashar: 920, maghrib: 1088, isya: 1164 },
    ],
    [
      'Kota Bekasi',
      '2027-03-21',
      { imsak: 271, subuh: 281, terbit: 354, dzuhur: 721, ashar: 912, maghrib: 1085, isya: 1154 },
    ],
    [
      'Kota Bekasi',
      '2027-06-21',
      { imsak: 269, subuh: 279, terbit: 359, dzuhur: 716, ashar: 918, maghrib: 1069, isya: 1144 },
    ],
    [
      'Kota Banda Aceh',
      '2026-12-23',
      { imsak: 312, subuh: 322, terbit: 402, dzuhur: 760, ashar: 962, maghrib: 1114, isya: 1189 },
    ],
    [
      'Kota Banda Aceh',
      '2027-03-21',
      { imsak: 318, subuh: 328, terbit: 401, dzuhur: 768, ashar: 957, maghrib: 1131, isya: 1200 },
    ],
    [
      'Kota Banda Aceh',
      '2027-06-21',
      { imsak: 294, subuh: 304, terbit: 385, dzuhur: 762, ashar: 970, maghrib: 1136, isya: 1212 },
    ],
    [
      'Kota Denpasar',
      '2026-12-23',
      { imsak: 265, subuh: 275, terbit: 357, dzuhur: 740, ashar: 947, maghrib: 1119, isya: 1196 },
    ],
    [
      'Kota Denpasar',
      '2027-03-21',
      { imsak: 298, subuh: 308, terbit: 381, dzuhur: 748, ashar: 942, maghrib: 1112, isya: 1181 },
    ],
    [
      'Kota Denpasar',
      '2027-06-21',
      { imsak: 300, subuh: 310, terbit: 390, dzuhur: 743, ashar: 943, maghrib: 1091, isya: 1167 },
    ],
    [
      'Kota Jayapura',
      '2026-12-23',
      { imsak: 236, subuh: 246, terbit: 326, dzuhur: 698, ashar: 905, maghrib: 1066, isya: 1142 },
    ],
    [
      'Kota Jayapura',
      '2027-03-21',
      { imsak: 256, subuh: 266, terbit: 339, dzuhur: 707, ashar: 892, maghrib: 1070, isya: 1139 },
    ],
    [
      'Kota Jayapura',
      '2027-06-21',
      { imsak: 248, subuh: 258, terbit: 338, dzuhur: 701, ashar: 905, maghrib: 1060, isya: 1135 },
    ],
  ];
}
