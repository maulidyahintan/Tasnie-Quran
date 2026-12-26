import rows from '../../data/cities.json';

export interface Place {
  readonly name: string;
  readonly detail: string;
  readonly lat: number;
  readonly lng: number;
  /** Selisih jam dari UTC: 7 WIB, 8 WITA, 9 WIT. */
  readonly offset: number;
}

type Row = readonly [name: string, province: string, lat: number, lng: number, offset: number];

export const CITIES: readonly Place[] = (rows as unknown as Row[]).map(
  ([name, detail, lat, lng, offset]) => ({
    name,
    detail,
    lat,
    lng,
    offset,
  }),
);

export function searchCities(query: string): readonly Place[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return CITIES;
  return CITIES.filter((city) => {
    const text = `${city.name} ${city.detail}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

const RADIAN = Math.PI / 180;

/** Kota terdekat hanya untuk memberi nama; hitungan shalat memakai koordinat aslinya. */
export function nearestCity(lat: number, lng: number): { city: Place; km: number } {
  let best = CITIES[0];
  let bestKm = Infinity;
  for (const city of CITIES) {
    const km = distanceKm(lat, lng, city.lat, city.lng);
    if (km < bestKm) {
      best = city;
      bestKm = km;
    }
  }
  return { city: best, km: bestKm };
}

function distanceKm(latA: number, lngA: number, latB: number, lngB: number): number {
  const a =
    Math.sin(((latB - latA) * RADIAN) / 2) ** 2 +
    Math.cos(latA * RADIAN) * Math.cos(latB * RADIAN) * Math.sin(((lngB - lngA) * RADIAN) / 2) ** 2;
  return 12_742 * Math.asin(Math.sqrt(a));
}

const ZONES: Record<number, string> = { 7: 'WIB', 8: 'WITA', 9: 'WIT' };

export const zoneName = (offset: number): string => ZONES[offset] ?? `UTC${offset >= 0 ? '+' : ''}${offset}`;
