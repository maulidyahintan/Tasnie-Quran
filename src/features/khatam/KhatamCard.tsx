import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ProgressBar } from '../../components/ProgressBar';
import { khatamToday, type KhatamPlan } from '../../domain/khatam/plan';
import { TOTAL_PAGES } from '../../domain/quran/mushaf';
import { useReading } from '../../stores/reading';
import { space } from '../../theme';

/** Porsi khatam hari ini: buka halamannya, lalu tandai bila sudah selesai. */
export function KhatamCard({ plan, today }: { plan: KhatamPlan; today: number }) {
  const finishPage = useReading((s) => s.finishPage);
  const { from, to, daysLeft, ahead, done } = khatamToday(plan, today);
  if (done) {
    return (
      <Card>
        <AppText variant="title">Alhamdulillah, khatam</AppText>
        <AppText tone="muted">Semoga Allah menerima bacaanmu. Mulai lagi kapan pun kamu siap.</AppText>
        <Button label="Khatam berikutnya" kind="secondary" onPress={() => router.push('/khatam')} />
      </Card>
    );
  }
  return (
    <Card>
      <AppText variant="title">{from === to ? `Halaman ${from}` : `Halaman ${from}\u2013${to}`}</AppText>
      <AppText variant="small" tone="muted">
        {describe(ahead)} Sisa {daysLeft} hari.
      </AppText>
      <ProgressBar value={plan.page / TOTAL_PAGES} label="Kemajuan khatam" />
      <AppText variant="small" tone="muted">
        {plan.page} dari {TOTAL_PAGES} halaman, {Math.floor((plan.page / TOTAL_PAGES) * 100)}%
      </AppText>
      <View style={styles.actions}>
        <Button
          label="Baca"
          icon="book"
          style={styles.grow}
          onPress={() => router.push({ pathname: '/halaman/[page]', params: { page: from } })}
        />
        <Button
          label="Sudah dibaca"
          icon="checkmark"
          kind="secondary"
          style={styles.grow}
          onPress={() => finishPage(to)}
        />
      </View>
    </Card>
  );
}

function describe(ahead: number): string {
  if (ahead > 0) return `Lebih cepat ${ahead} halaman dari jadwal.`;
  if (ahead < 0) return `Tertinggal ${-ahead} halaman, sudah dibagi rata ke sisa hari.`;
  return 'Sesuai jadwal.';
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: space.sm, marginTop: space.sm },
  grow: { flex: 1 },
});
