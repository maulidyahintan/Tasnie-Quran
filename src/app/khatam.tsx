import { useState } from 'react';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Choice } from '../components/Choice';
import { Screen } from '../components/Screen';
import { Section } from '../components/Section';
import { KHATAM_DAYS, pagesPerDay } from '../domain/khatam/plan';
import { TOTAL_PAGES } from '../domain/quran/mushaf';
import { KhatamCard } from '../features/khatam/KhatamCard';
import { useToday } from '../hooks/useToday';
import { useReading } from '../stores/reading';

const LABELS: Record<number, string> = {
  7: '1 pekan',
  15: '15 hari',
  30: '1 bulan',
  60: '2 bulan',
  90: '3 bulan',
  180: '6 bulan',
  365: '1 tahun',
};
const ITEMS = KHATAM_DAYS.map((value) => ({ value: value as number, label: LABELS[value] }));

export default function KhatamScreen() {
  const today = useToday();
  const { khatam, khatamCount, startKhatam, stopKhatam } = useReading();
  const [days, setDays] = useState(30);
  const [stopping, setStopping] = useState(false);
  const active = khatam !== null && khatam.page < TOTAL_PAGES;
  return (
    <Screen
      title="Khatam Al-Qur'an"
      subtitle={khatamCount > 0 ? `Sudah khatam ${khatamCount} kali` : undefined}
    >
      {khatam && <KhatamCard plan={khatam} today={today} />}
      {!active && (
        <Section title="Mau selesai dalam berapa lama?">
          <Choice scroll label="Lama khatam" items={ITEMS} value={days} onChange={setDays} />
          <Card>
            <AppText variant="title">{pagesPerDay(days)} halaman sehari</AppText>
            <AppText tone="muted">
              Bisa dicicil setiap selesai shalat. Kalau tertinggal, sisanya dibagi rata otomatis.
            </AppText>
            <Button label="Mulai khatam" icon="ribbon" onPress={() => startKhatam(days, today)} />
          </Card>
        </Section>
      )}
      {active && (
        <Section title="Ubah rencana">
          {stopping ? (
            <Card>
              <AppText>Rencana ini dihentikan dan kemajuannya dihapus?</AppText>
              <Button
                label="Ya, hentikan"
                kind="secondary"
                onPress={() => {
                  stopKhatam();
                  setStopping(false);
                }}
              />
              <Button label="Tidak jadi" kind="quiet" onPress={() => setStopping(false)} />
            </Card>
          ) : (
            <Button label="Hentikan rencana ini" kind="secondary" onPress={() => setStopping(true)} />
          )}
        </Section>
      )}
    </Screen>
  );
}
