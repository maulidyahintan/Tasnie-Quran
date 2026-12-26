import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import type { TajweedGroup } from '../../domain/quran/tajweed';
import { space, usePalette } from '../../theme';

const LEGEND: readonly { group: TajweedGroup; name: string; how: string }[] = [
  { group: 'ghunnah', name: 'Ghunnah', how: 'Dengung 2 harakat' },
  { group: 'ikhfa', name: 'Ikhfa', how: 'Samar dengan dengung' },
  { group: 'iqlab', name: 'Iqlab', how: 'Nun menjadi mim samar' },
  { group: 'idgham', name: 'Idgham', how: 'Dileburkan ke huruf berikutnya' },
  { group: 'qalqalah', name: 'Qalqalah', how: 'Dipantulkan' },
  { group: 'madd2', name: 'Mad pada huruf kecil', how: '2 harakat' },
  { group: 'madd246', name: 'Mad saat berhenti', how: '2, 4, atau 6 harakat' },
  { group: 'madd45', name: 'Mad bertemu hamzah', how: '4 atau 5 harakat' },
  { group: 'madd6', name: 'Mad lazim', how: '6 harakat' },
  { group: 'silent', name: 'Tidak dibaca', how: 'Hamzah washal, lam syamsiyah, alif diam' },
];

export function TajweedLegend() {
  const palette = usePalette();
  return (
    <View style={styles.list}>
      {LEGEND.map(({ group, name, how }) => (
        <View key={group} style={styles.item}>
          <View style={[styles.swatch, { backgroundColor: palette.tajweed[group] }]} />
          <AppText variant="label" style={styles.name}>
            {name}
          </AppText>
          <AppText variant="small" tone="muted" style={styles.how}>
            {how}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.sm },
  item: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  swatch: { width: 16, height: 16, borderRadius: 4 },
  name: { flex: 1 },
  how: { flex: 1.2 },
});
