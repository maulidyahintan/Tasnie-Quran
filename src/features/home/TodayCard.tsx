import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { IconBadge } from '../../components/IconTile';
import { ProgressBar } from '../../components/ProgressBar';
import { dueRanges, type DueRange } from '../../domain/memorization/schedule';
import { currentStreak } from '../../domain/memorization/streak';
import { formatRange } from '../../domain/quran/refs';
import { useProgress } from '../../stores/progress';
import { useSettings } from '../../stores/settings';
import { space } from '../../theme';

/** Satu ajakan hafalan untuk hari ini beserta target hariannya. */
export function TodayCard({ today }: { today: number }) {
  const memory = useProgress((s) => s.memory);
  const log = useProgress((s) => s.log);
  const target = useSettings((s) => s.dailyTarget);
  const due = useMemo(() => dueRanges(memory, today), [memory, today]);
  const hasMemory = useMemo(() => Object.keys(memory).length > 0, [memory]);
  const plan = choose(due, hasMemory);
  const done = log[today] ?? 0;
  const streak = currentStreak(log, today);
  return (
    <Card>
      <View style={styles.row}>
        <IconBadge icon="mic" size={48} />
        <View style={styles.text}>
          <AppText variant="heading">{plan.title}</AppText>
          <AppText variant="small" tone="muted">
            {plan.detail}
          </AppText>
        </View>
      </View>
      <Button label={plan.action} icon="mic" onPress={plan.open} style={styles.button} />
      <ProgressBar value={done / target} label="Target harian" />
      <View style={styles.target}>
        <AppText variant="small" tone="muted">
          {done >= target ? 'Target hari ini tercapai' : `${done} dari ${target} ayat hari ini`}
        </AppText>
        {streak > 0 && (
          <AppText variant="small" tone="kunyit">
            {streak} hari berturut-turut
          </AppText>
        )}
      </View>
    </Card>
  );
}

function choose(due: readonly DueRange[], hasMemory: boolean) {
  if (due.length > 0) {
    const [{ from, to }] = due;
    const total = due.reduce((sum, range) => sum + range.count, 0);
    return {
      title: `${total} ayat menunggu murojaah`,
      detail: `Mulai dari ${formatRange(from, to)}`,
      action: 'Mulai murojaah',
      open: () =>
        router.push({
          pathname: '/hafalan/sesi',
          params: { surah: from.surah, dari: from.ayah, sampai: to.ayah },
        }),
    };
  }
  if (!hasMemory) {
    return {
      title: 'Hafalan pertamamu',
      detail: 'Al-Ikhlas, empat ayat. Dengarkan, tirukan, lalu setorkan.',
      action: 'Mulai menghafal',
      open: () => router.push({ pathname: '/hafalan/atur', params: { surah: 112 } }),
    };
  }
  return {
    title: 'Murojaah hari ini tuntas',
    detail: 'Alhamdulillah. Kalau masih kuat, tambah beberapa ayat baru.',
    action: 'Tambah hafalan',
    open: () => router.push('/hafalan/atur'),
  };
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  text: { flex: 1, gap: 2 },
  button: { marginVertical: space.sm },
  target: { flexDirection: 'row', justifyContent: 'space-between' },
});
