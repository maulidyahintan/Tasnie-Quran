import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Icon, type IconName } from '../../components/Icon';
import { IconBadge } from '../../components/IconTile';
import { Row } from '../../components/Row';
import { RowGroup } from '../../components/RowGroup';
import { Screen } from '../../components/Screen';
import { Section } from '../../components/Section';
import { SwitchRow } from '../../components/SwitchRow';
import { DOA_COLLECTIONS } from '../../content/doa';
import { zoneName, type Place } from '../../domain/prayer/cities';
import { formatHijri, toHijri } from '../../domain/prayer/hijri';
import { formatClock, formatCountdown, localDay, nextPrayer, prayersOn } from '../../domain/prayer/times';
import { PlayerBar } from '../../features/reader/PlayerBar';
import { NextReading } from '../../features/worship/NextReading';
import { usePrayerAlerts } from '../../features/worship/usePrayerAlerts';
import { useNow } from '../../hooks/useNow';
import { canRemind } from '../../services/reminders';
import { useSettings } from '../../stores/settings';
import { makeStyles, radius, space, usePalette } from '../../theme';

const DOA_ICONS: Record<string, { icon: IconName; tint?: 'kunyit' | 'secang' | 'daun' }> = {
  pagi: { icon: 'sunny', tint: 'kunyit' },
  petang: { icon: 'moon' },
  'setelah-shalat': { icon: 'checkmark-done', tint: 'daun' },
  quran: { icon: 'book' },
  harian: { icon: 'home', tint: 'secang' },
  pilihan: { icon: 'star', tint: 'kunyit' },
};

export default function WorshipScreen() {
  const now = useNow();
  const place = useSettings((s) => s.place);
  return (
    <Screen root title="Ibadah" footer={<PlayerBar />}>
      {place ? <Schedule place={place} now={now} /> : <ChoosePlace />}
      <View style={styles.links}>
        <Button
          label="Arah kiblat"
          icon="compass"
          kind="secondary"
          style={styles.grow}
          onPress={() => router.push('/ibadah/kiblat')}
        />
        <Button
          label="Tasbih"
          icon="finger-print"
          kind="secondary"
          style={styles.grow}
          onPress={() => router.push('/ibadah/tasbih')}
        />
      </View>
      <NextReading fallback />
      <Section title="Doa dan dzikir">
        <RowGroup>
          {DOA_COLLECTIONS.map(({ id, title, summary }) => (
            <Row
              key={id}
              title={title}
              detail={summary}
              left={<IconBadge {...DOA_ICONS[id]} />}
              chevron
              onPress={() => router.push({ pathname: '/doa/[id]', params: { id } })}
            />
          ))}
        </RowGroup>
      </Section>
    </Screen>
  );
}

function ChoosePlace() {
  return (
    <Card>
      <AppText variant="title">Waktu shalat di kotamu</AppText>
      <AppText tone="muted">
        Dihitung langsung di perangkat dengan hisab Kementerian Agama, tanpa internet.
      </AppText>
      <Button label="Pilih kota" icon="location" onPress={() => router.push('/ibadah/lokasi')} />
    </Card>
  );
}

function Schedule({ place, now }: { place: Place; now: Date }) {
  const tone = useStyles();
  const palette = usePalette();
  const shift = useSettings((s) => s.hijriShift);
  const alerts = usePrayerAlerts();
  const today = localDay(now, place.offset);
  const next = nextPrayer(place, now);
  const hijri = toHijri(today, shift);
  return (
    <Card>
      <View style={styles.head}>
        <View style={styles.grow}>
          <AppText variant="title">
            {next.name} {formatCountdown(next.at, now)}
          </AppText>
          {hijri && (
            <AppText variant="small" tone="muted">
              {formatHijri(hijri)}
            </AppText>
          )}
        </View>
      </View>
      <View>
        {prayersOn(place, today).map((item) => {
          const active = item.at.getTime() === next.at.getTime();
          return (
            <View key={item.id} style={[styles.time, active && tone.active]}>
              <AppText
                variant={item.isPrayer ? 'heading' : 'body'}
                tone={item.isPrayer ? 'ink' : 'muted'}
                style={styles.grow}
              >
                {item.name}
              </AppText>
              <AppText variant={item.isPrayer ? 'title' : 'body'} tone={item.isPrayer ? 'ink' : 'muted'}>
                {formatClock(item.at, place.offset)}
              </AppText>
            </View>
          );
        })}
      </View>
      {canRemind && (
        <SwitchRow title="Ingatkan saat masuk waktu" value={alerts.enabled} onChange={alerts.toggle} />
      )}
      {alerts.denied && (
        <AppText variant="small" tone="secang">
          Izin pemberitahuan ditolak. Nyalakan lewat pengaturan perangkat untuk Tasnie Quran.
        </AppText>
      )}
      <Button
        label={`${place.name}, ${zoneName(place.offset)}`}
        icon="location-outline"
        kind="quiet"
        onPress={() => router.push('/ibadah/lokasi')}
      />
      <View style={styles.note}>
        <Icon name="information-circle-outline" size={16} color={palette.muted} />
        <AppText variant="small" tone="muted" style={styles.grow}>
          Hisab untuk titik tengah kota, bisa selisih 1 sampai 2 menit. Utamakan adzan masjid setempat.
        </AppText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center' },
  grow: { flex: 1 },
  links: { flexDirection: 'row', gap: space.sm, marginTop: space.md },
  time: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 46,
    paddingHorizontal: space.md,
    borderRadius: radius.md,
  },
  note: { flexDirection: 'row', gap: 6 },
});

const useStyles = makeStyles((c) => StyleSheet.create({ active: { backgroundColor: c.kunyitSoft } }));
