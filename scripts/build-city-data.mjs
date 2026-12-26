/**
 * Titik tengah 514 kabupaten/kota untuk menghitung jadwal shalat tanpa internet.
 * Diambil dari median koordinat desa/kelurahan, supaya jatuh di wilayah berpenduduk.
 *
 *   yarn data:kota
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadSource } from './sources.mjs';

const OUT = join(import.meta.dirname, '..', 'src', 'data');

const WIT = /^(Maluku|Papua)/;
const WITA = /^(Bali|Nusa Tenggara|Sulawesi|Gorontalo|Kalimantan (Selatan|Timur|Utara))/;
const offsetOf = (province) => (WIT.test(province) ? 9 : WITA.test(province) ? 8 : 7);

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  return Number(sorted[Math.floor(sorted.length / 2)].toFixed(3));
};

const groups = new Map();
for (const { province, city, latitude, longitude } of JSON.parse(await loadSource('regions'))) {
  const key = `${province}|${city}`;
  if (!groups.has(key)) groups.set(key, []);
  if (Number.isFinite(latitude) && Number.isFinite(longitude)) groups.get(key).push([latitude, longitude]);
}
if (groups.size !== 514) throw new Error(`${groups.size} kabupaten/kota, seharusnya 514`);

const cities = [...groups].map(([key, points]) => {
  const [province, city] = key.split('|');
  const lat = median(points.map(([value]) => value));
  const lng = median(points.map(([, value]) => value));
  if (lat < -11.5 || lat > 6.5 || lng < 94.5 || lng > 141.5) throw new Error(`Di luar Indonesia: ${key}`);
  return [
    city.replace('Administrasi ', '').replace(/^Kabupaten /, 'Kab. '),
    province,
    lat,
    lng,
    offsetOf(province),
  ];
});
cities.sort((a, b) =>
  a[0].replace(/^(Kab\.|Kota) /, '').localeCompare(b[0].replace(/^(Kab\.|Kota) /, ''), 'id'),
);

mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, 'cities.json'), `[\n${cities.map((city) => JSON.stringify(city)).join(',\n')}\n]\n`);
console.log(`OK: ${cities.length} kabupaten/kota`);
