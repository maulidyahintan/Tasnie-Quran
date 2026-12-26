import { CalculationParameters, Coordinates, PrayerTimes, Qibla } from 'adhan';
import type { Place } from './cities';

export type PrayerId = 'imsak' | 'subuh' | 'terbit' | 'dzuhur' | 'ashar' | 'maghrib' | 'isya';

export interface PrayerMoment {
  readonly id: PrayerId;
  readonly name: string;
  readonly at: Date;
  /** Imsak dan terbit bukan waktu shalat. */
  readonly isPrayer: boolean;
}

/** Hisab Kementerian Agama RI: Subuh 20 derajat, Isya 18 derajat, Ashar Syafi'i. */
const FAJR_ANGLE = 20;
const ISHA_ANGLE = 18;
/** Ihtiyat (pengaman) dua menit pada setiap waktu. */
const IHTIYAT = 2;
const IMSAK_BEFORE = 10 * 60_000;
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

function parameters(): CalculationParameters {
  const params = new CalculationParameters('Other', FAJR_ANGLE, ISHA_ANGLE);
  params.methodAdjustments = {
    fajr: IHTIYAT,
    sunrise: -IHTIYAT,
    dhuhr: IHTIYAT,
    asr: IHTIYAT,
    maghrib: IHTIYAT,
    isha: IHTIYAT,
  };
  return params;
}

/** Hari kalender (epoch) di tempat itu, bukan di zona waktu perangkat. */
export const localDay = (now: Date, offset: number): number =>
  Math.floor((now.getTime() + offset * HOUR) / DAY);

export function prayersOn(place: Place, epochDay: number): readonly PrayerMoment[] {
  const calendar = new Date(epochDay * DAY);
  const date = new Date(calendar.getUTCFullYear(), calendar.getUTCMonth(), calendar.getUTCDate());
  const times = new PrayerTimes(new Coordinates(place.lat, place.lng), date, parameters());
  return [
    { id: 'imsak', name: 'Imsak', at: new Date(times.fajr.getTime() - IMSAK_BEFORE), isPrayer: false },
    { id: 'subuh', name: 'Subuh', at: times.fajr, isPrayer: true },
    { id: 'terbit', name: 'Terbit', at: times.sunrise, isPrayer: false },
    { id: 'dzuhur', name: 'Dzuhur', at: times.dhuhr, isPrayer: true },
    { id: 'ashar', name: 'Ashar', at: times.asr, isPrayer: true },
    { id: 'maghrib', name: 'Maghrib', at: times.maghrib, isPrayer: true },
    { id: 'isya', name: 'Isya', at: times.isha, isPrayer: true },
  ];
}

/** Shalat berikutnya; setelah Isya berarti Subuh besok. */
export function nextPrayer(place: Place, now: Date): PrayerMoment {
  const today = localDay(now, place.offset);
  for (const day of [today, today + 1]) {
    const found = prayersOn(place, day).find((item) => item.isPrayer && item.at > now);
    if (found) return found;
  }
  throw new Error('Waktu shalat tidak dapat dihitung');
}

/** "04.17" menurut jam setempat. */
export function formatClock(at: Date, offset: number): string {
  const minutes = Math.floor((at.getTime() + offset * HOUR) / 60_000) % 1440;
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}.${String(minutes % 60).padStart(2, '0')}`;
}

/** "1 jam 12 menit lagi" */
export function formatCountdown(at: Date, now: Date): string {
  const minutes = Math.max(0, Math.ceil((at.getTime() - now.getTime()) / 60_000));
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} menit lagi`;
  return rest === 0 ? `${hours} jam lagi` : `${hours} jam ${rest} menit lagi`;
}

/** Arah kiblat dalam derajat dari utara sejati, searah jarum jam. */
export const qiblaBearing = ({ lat, lng }: Pick<Place, 'lat' | 'lng'>): number =>
  Qibla(new Coordinates(lat, lng));

export type SkyPhase = 'malam' | 'fajar' | 'siang' | 'senja';

/** Suasana langit pada layar beranda, mengikuti waktu shalat setempat. */
export function skyPhase(place: Place | null, now: Date): SkyPhase {
  if (!place) return phaseByHour(now.getHours());
  const times = Object.fromEntries(
    prayersOn(place, localDay(now, place.offset)).map((item) => [item.id, item.at.getTime()]),
  ) as Record<PrayerId, number>;
  const time = now.getTime();
  if (time < times.subuh || time >= times.isya) return 'malam';
  if (time < times.terbit + HOUR) return 'fajar';
  return time < times.ashar + HOUR ? 'siang' : 'senja';
}

function phaseByHour(hour: number): SkyPhase {
  if (hour < 4 || hour >= 19) return 'malam';
  if (hour < 7) return 'fajar';
  return hour < 16 ? 'siang' : 'senja';
}
