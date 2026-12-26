import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../../components/AppText';
import { IconButton } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Sky } from '../../components/Sky';
import type { Place } from '../../domain/prayer/cities';
import { formatHijri, toHijri } from '../../domain/prayer/hijri';
import {
  formatClock,
  formatCountdown,
  localDay,
  nextPrayer,
  prayersOn,
  skyPhase,
} from '../../domain/prayer/times';
import { useNow } from '../../hooks/useNow';
import { useSettings } from '../../stores/settings';
import { MAX_CONTENT, onSky, radius, space } from '../../theme';

const DATE = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });

/** Langit beranda: suasananya mengikuti waktu shalat setempat. */
export function SkyHeader() {
  const insets = useSafeAreaInsets();
  const now = useNow();
  const place = useSettings((s) => s.place);
  const shift = useSettings((s) => s.hijriShift);
  const offset = place?.offset ?? -now.getTimezoneOffset() / 60;
  const hijri = toHijri(localDay(now, offset), shift);

  return (
    <Sky phase={skyPhase(place, now)} style={[styles.sky, { paddingTop: insets.top + space.sm }]}>
      <View style={styles.column}>
        <View style={styles.top}>
          <View style={styles.dates}>
            <AppText variant="heading" tone="sky">
              {hijri ? formatHijri(hijri) : 'Tasnie Quran'}
            </AppText>
            <AppText variant="small" tone="skySoft">
              {DATE.format(now)}
            </AppText>
          </View>
          <IconButton
            icon="help-circle-outline"
            label="Panduan"
            color={onSky.text}
            onPress={() => router.push('/panduan')}
          />
          <IconButton
            icon="settings-outline"
            label="Pengaturan"
            color={onSky.text}
            onPress={() => router.push('/pengaturan')}
          />
        </View>
        {place ? <PrayerSummary place={place} now={now} /> : <Welcome />}
      </View>
    </Sky>
  );
}

function Welcome() {
  return (
    <View style={styles.summary}>
      <AppText variant="display" tone="sky">
        Assalamu&apos;alaikum
      </AppText>
      <AppText tone="skySoft" style={styles.narrow}>
        Pilih kotamu untuk melihat waktu shalat dan arah kiblat.
      </AppText>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/ibadah/lokasi')}
        style={({ pressed }) => [styles.pill, pressed && styles.pressed]}
      >
        <Icon name="location" size={18} color={onSky.goldInk} />
        <AppText variant="label" style={{ color: onSky.goldInk }}>
          Pilih kota
        </AppText>
      </Pressable>
    </View>
  );
}

function PrayerSummary({ place, now }: { place: Place; now: Date }) {
  const next = nextPrayer(place, now);
  const prayers = prayersOn(place, localDay(next.at, place.offset)).filter((item) => item.isPrayer);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${next.name} pukul ${formatClock(next.at, place.offset)}, ${formatCountdown(next.at, now)}. Buka jadwal shalat.`}
      onPress={() => router.push('/ibadah')}
    >
      <View style={styles.summary}>
        <AppText variant="heading" tone="skyGold">
          {next.name}
        </AppText>
        <AppText variant="hero" tone="sky" style={styles.clock}>
          {formatClock(next.at, place.offset)}
        </AppText>
        <AppText tone="sky">{formatCountdown(next.at, now)}</AppText>
        <View style={styles.place}>
          <Icon name="location-outline" size={15} color={onSky.soft} />
          <AppText variant="small" tone="skySoft" numberOfLines={1}>
            {place.name}
          </AppText>
        </View>
      </View>
      <View style={styles.strip}>
        {prayers.map((item) => (
          <View key={item.id} style={[styles.prayer, item.id === next.id && styles.current]}>
            <AppText variant="small" tone={item.id === next.id ? 'skyGold' : 'skySoft'} numberOfLines={1}>
              {item.name}
            </AppText>
            <AppText variant="label" tone="sky">
              {formatClock(item.at, place.offset)}
            </AppText>
          </View>
        ))}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  sky: { minHeight: 380, paddingBottom: 84 },
  column: { width: '100%', maxWidth: MAX_CONTENT, alignSelf: 'center', paddingHorizontal: space.lg },
  top: { flexDirection: 'row', alignItems: 'center' },
  dates: { flex: 1 },
  summary: { marginTop: space.xl, alignItems: 'flex-start' },
  narrow: { maxWidth: 240, marginTop: space.xs },
  clock: { fontSize: 54, lineHeight: 64 },
  place: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: space.xs },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: 46,
    marginTop: space.lg,
    paddingHorizontal: space.lg,
    borderRadius: radius.pill,
    backgroundColor: onSky.gold,
  },
  pressed: { opacity: 0.7 },
  strip: {
    flexDirection: 'row',
    marginTop: space.lg,
    padding: 4,
    borderRadius: radius.md,
    backgroundColor: 'rgba(27, 34, 63, 0.42)',
  },
  prayer: { flex: 1, alignItems: 'center', paddingVertical: 6, borderRadius: 11 },
  current: { backgroundColor: onSky.veil },
});
