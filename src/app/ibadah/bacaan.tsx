import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Row } from '../../components/Row';
import { RowGroup } from '../../components/RowGroup';
import { Screen } from '../../components/Screen';
import { Section } from '../../components/Section';
import { SwitchRow } from '../../components/SwitchRow';
import { SUNNAH_READINGS } from '../../content/sunnahReadings';
import type { Place } from '../../domain/prayer/cities';
import { formatClock, localDay, nextPrayer, prayersOn } from '../../domain/prayer/times';
import { getSurah } from '../../domain/quran/surahs';
import { surahsIn } from '../../domain/reading/memorized';
import { hasAlternatives, type Prayer } from '../../domain/reading/plan';
import { MemorizedEditor } from '../../features/worship/MemorizedEditor';
import { ReadingCard } from '../../features/worship/ReadingCard';
import { usePrayerAlerts } from '../../features/worship/usePrayerAlerts';
import { usePrayerReadings } from '../../features/worship/usePrayerReadings';
import { useNow } from '../../hooks/useNow';
import { canRemind } from '../../services/reminders';
import { usePrayerReading } from '../../stores/prayerReading';
import { useSettings } from '../../stores/settings';
import { space, usePalette } from '../../theme';

const NAMES: Record<Prayer, string> = {
  subuh: 'Subuh',
  dzuhur: 'Dzuhur',
  ashar: 'Ashar',
  maghrib: 'Maghrib',
  isya: 'Isya',
};

/** Jadwal bacaan shalat yang disusun dari hafalan pengguna sendiri. */
export default function PrayerReadingScreen() {
  const now = useNow();
  const place = useSettings((s) => s.place);
  // Setelah Isya, yang ditampilkan sudah bacaan untuk besok.
  const next = place ? nextPrayer(place, now) : null;
  const day = localDay(next?.at ?? now, place?.offset ?? -now.getTimezoneOffset() / 60);
  const readings = usePrayerReadings(day);
  const spans = usePrayerReading((s) => s.spans);
  const swap = usePrayerReading((s) => s.swap);
  const surahs = surahsIn(spans);
  const clocks = place ? clocksOn(place, day) : {};

  if (readings.length === 0) {
    return (
      <Screen title="Bacaan shalat">
        <AppText>
          Tulis surah yang sudah kamu hafal. Setiap waktu shalat, kamu akan mendapat saran bacaan untuk rakaat
          pertama dan kedua, bergantian supaya seluruh hafalanmu terulang.
        </AppText>
        <Section title="Hafalanku">
          <MemorizedEditor />
        </Section>
      </Screen>
    );
  }

  return (
    <Screen title="Bacaan shalat" subtitle={`${surahs.length} surah dalam hafalanmu`}>
      <Reminder hasPlace={place !== null} />
      <View style={styles.list}>
        {readings.map((reading) => (
          <ReadingCard
            key={reading.prayer}
            reading={reading}
            title={NAMES[reading.prayer]}
            clock={clocks[reading.prayer]}
            next={next?.id === reading.prayer}
            onSwap={
              reading.sunnah || hasAlternatives(surahs, reading.prayer)
                ? () => swap(reading.prayer, day)
                : undefined
            }
          />
        ))}
      </View>
      <Basis />
      <Section title="Bacaan sunnah yang dicontohkan">
        <RowGroup>
          {SUNNAH_READINGS.map(({ title, surahs: list, source }) => {
            const missing = list.filter((surah) => !surahs.includes(surah));
            return (
              <Row
                key={title}
                title={title}
                detail={`${list.map((surah) => getSurah(surah).name).join(', ')}. ${source}${
                  missing.length > 0
                    ? `. Belum dihafal: ${missing.map((s) => getSurah(s).name).join(', ')}`
                    : ''
                }`}
                chevron
                onPress={() =>
                  missing.length > 0
                    ? router.push({ pathname: '/hafalan/atur', params: { surah: missing[0] } })
                    : router.push({ pathname: '/surah/[id]', params: { id: list[0] } })
                }
              />
            );
          })}
        </RowGroup>
      </Section>
      <Section title="Hafalanku">
        <MemorizedEditor />
      </Section>
    </Screen>
  );
}

const clocksOn = (place: Place, day: number): Partial<Record<string, string>> =>
  Object.fromEntries(prayersOn(place, day).map(({ id, at }) => [id, formatClock(at, place.offset)]));

function Reminder({ hasPlace }: { hasPlace: boolean }) {
  const alerts = usePrayerAlerts();
  if (!hasPlace) {
    return (
      <Button
        label="Pilih kota untuk jam dan pengingat"
        icon="location"
        kind="secondary"
        onPress={() => router.push('/ibadah/lokasi')}
      />
    );
  }
  if (!canRemind) return null;
  return (
    <RowGroup>
      <SwitchRow
        title="Ingatkan bacaan tiap waktu shalat"
        detail="Pemberitahuan berisi surah untuk kedua rakaat"
        value={alerts.enabled}
        onChange={alerts.toggle}
      />
      {alerts.denied && (
        <AppText variant="small" tone="secang" style={styles.denied}>
          Izin pemberitahuan ditolak. Nyalakan lewat pengaturan perangkat untuk Tasnie Quran.
        </AppText>
      )}
    </RowGroup>
  );
}

/** Dasar pemilihan, supaya pengguna tahu ini saran dan bukan kewajiban. */
function Basis() {
  const palette = usePalette();
  return (
    <View style={styles.basis}>
      <Icon name="information-circle-outline" size={18} color={palette.muted} />
      <AppText variant="small" tone="muted" style={styles.basisText}>
        Panjangnya mengikuti HR. An-Nasa&apos;i no. 982, shahih: Subuh dengan surah panjang, Isya sedang,
        Maghrib pendek. Ini saran untuk shalat sendiri atau saat menjadi imam. Bacalah yang mudah bagimu (HR.
        Al-Bukhari no. 757).
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.md, marginTop: space.md },
  denied: { paddingVertical: space.sm },
  basis: { flexDirection: 'row', gap: space.sm, marginTop: space.lg },
  basisText: { flex: 1 },
});
