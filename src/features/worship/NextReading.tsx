import { router } from 'expo-router';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Section } from '../../components/Section';
import type { Place } from '../../domain/prayer/cities';
import { formatClock, localDay, nextPrayer } from '../../domain/prayer/times';
import { useNow } from '../../hooks/useNow';
import { useSettings } from '../../stores/settings';
import { ReadingCard } from './ReadingCard';
import { usePrayerReadings } from './usePrayerReadings';

const openSchedule = () => router.push('/ibadah/bacaan');

/** Bacaan untuk shalat berikutnya. `fallback` menampilkan ajakan bila belum diatur. */
export function NextReading({ fallback }: { fallback?: boolean }) {
  const place = useSettings((s) => s.place);
  return place ? <Upcoming place={place} fallback={fallback} /> : fallback ? <Invite /> : null;
}

function Upcoming({ place, fallback }: { place: Place; fallback?: boolean }) {
  const now = useNow();
  const next = nextPrayer(place, now);
  const readings = usePrayerReadings(localDay(next.at, place.offset));
  const reading = readings.find(({ prayer }) => prayer === next.id);
  if (!reading) return fallback ? <Invite /> : null;
  return (
    <Section
      title="Bacaan shalat berikutnya"
      action={<Button label="Semua" kind="quiet" onPress={openSchedule} />}
    >
      <ReadingCard reading={reading} title={next.name} clock={formatClock(next.at, place.offset)} />
    </Section>
  );
}

function Invite() {
  return (
    <Section title="Bacaan shalat">
      <Card>
        <AppText variant="heading">Mau baca surah apa nanti?</AppText>
        <AppText tone="muted">
          Tulis hafalanmu, lalu dapatkan saran surah untuk tiap waktu shalat supaya hafalan ikut terulang.
        </AppText>
        <Button label="Atur bacaan shalat" icon="list" onPress={openSchedule} />
      </Card>
    </Section>
  );
}
