/**
 * Awal bulan Hijriah menurut kriteria MABIMS yang dipakai Kementerian Agama:
 * saat matahari terbenam, tinggi hilal minimal 3 derajat dan elongasi 6,4 derajat.
 * Hasilnya perkiraan astronomi; penetapan resmi tetap lewat sidang isbat.
 *
 *   yarn data:hijriah
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import * as A from 'astronomy-engine';

const OUT = join(import.meta.dirname, '..', 'src', 'data', 'hijri.json');
/** Aceh, Jakarta, Pelabuhan Ratu, Merauke. Indonesia dihitung sebagai satu wilayah hukum. */
const OBSERVERS = [
  [5.9, 95.3],
  [-6.2, 106.8],
  [-7, 106.5],
  [-8.5, 140.4],
].map(([lat, lng]) => new A.Observer(lat, lng, 0));
const WIB = 7 * 3_600_000;
const DAY = 86_400_000;
const FIRST_YEAR = 1447;
const YEARS = 16;
/** 1 Muharram 1447 = 27 Juni 2025 (Kalender Hijriah Indonesia, Kemenag). */
const FIRST_DAY = Date.UTC(2025, 5, 27) / DAY;

/** Tinggi dan elongasi hilal saat matahari terbenam pada hari `day` (tanggal 29). */
function moonAt(day, observer) {
  const noon = new Date(day * DAY + 12 * 3_600_000 - WIB);
  const sunset = A.SearchRiseSet(A.Body.Sun, observer, -1, noon, 1).date;
  const { ra, dec } = A.Equator(A.Body.Moon, sunset, observer, true, true);
  return {
    altitude: A.Horizon(sunset, observer, ra, dec, 'normal').altitude,
    elongation: A.MoonPhase(sunset) < 180 ? A.AngleFromSun(A.Body.Moon, sunset) : 0,
  };
}

function visible(day) {
  const moons = OBSERVERS.map((observer) => moonAt(day, observer));
  return (
    Math.max(...moons.map((moon) => moon.altitude)) >= 3 &&
    Math.max(...moons.map((moon) => moon.elongation)) >= 6.4
  );
}

const starts = [FIRST_DAY];
for (let month = 0; month < YEARS * 12; month++) {
  const start = starts[month];
  starts.push(start + (visible(start + 28) ? 29 : 30));
}
writeFileSync(OUT, `${JSON.stringify({ firstYear: FIRST_YEAR, starts })}\n`);

/** Pembanding: tanggal pada Kalender Hijriah Indonesia terbitan Kemenag. */
const KNOWN = {
  6: '2025-12-21',
  8: '2026-02-19',
  9: '2026-03-21',
  12: '2026-06-16',
  17: '2026-11-11',
  18: '2026-12-10',
};
for (const [month, expected] of Object.entries(KNOWN)) {
  const actual = new Date(starts[month] * DAY).toISOString().slice(0, 10);
  if (actual !== expected) throw new Error(`Bulan ke-${month}: ${actual}, Kemenag ${expected}`);
}
console.log(`OK: ${YEARS} tahun Hijriah mulai ${FIRST_YEAR}`);
