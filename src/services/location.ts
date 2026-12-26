import * as Location from 'expo-location';
import { nearestCity, type Place } from '../domain/prayer/cities';

export type LocateResult = { ok: true; place: Place } | { ok: false; reason: 'ditolak' | 'gagal' };

/** Lebih jauh dari ini berarti di luar Indonesia, jadi nama kota tidak dipinjam. */
const NEAR_KM = 120;

/** Lokasi dipakai sekali di perangkat untuk menghitung jadwal; tidak dikirim ke mana pun. */
export async function locate(): Promise<LocateResult> {
  try {
    const { granted } = await Location.requestForegroundPermissionsAsync();
    if (!granted) return { ok: false, reason: 'ditolak' };
    const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    const { city, km } = nearestCity(coords.latitude, coords.longitude);
    const near = km <= NEAR_KM;
    return {
      ok: true,
      place: {
        name: near ? city.name : 'Lokasi saat ini',
        detail: 'Lokasi perangkat',
        lat: coords.latitude,
        lng: coords.longitude,
        offset: near ? city.offset : -new Date().getTimezoneOffset() / 60,
      },
    };
  } catch {
    return { ok: false, reason: 'gagal' };
  }
}

/** Arah hadap ponsel dalam derajat dari utara sejati. Mengembalikan fungsi penghenti. */
export function watchHeading(onChange: (degrees: number, accurate: boolean) => void): () => void {
  let stopped = false;
  let remove = () => {};
  void Location.watchHeadingAsync(({ trueHeading, magHeading, accuracy }) => {
    // Bernilai -1 bila lokasi belum tersedia; selisih dengan utara magnet di Indonesia di bawah 5 derajat.
    onChange(trueHeading >= 0 ? trueHeading : magHeading, accuracy >= 2);
  })
    .then((subscription) => {
      remove = () => subscription.remove();
      if (stopped) remove();
    })
    .catch(() => undefined);
  return () => {
    stopped = true;
    remove();
  };
}
