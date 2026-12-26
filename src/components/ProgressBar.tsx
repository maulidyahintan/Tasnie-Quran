import { StyleSheet, View } from 'react-native';
import { makeStyles, radius } from '../theme';

export function ProgressBar({ value, label }: { value: number; label: string }) {
  const styles = useStyles();
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <View
      style={styles.track}
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: percent }}
    >
      <View style={[styles.fill, { width: `${percent}%` }]} />
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    track: { height: 8, borderRadius: radius.pill, backgroundColor: c.nilaSoft, overflow: 'hidden' },
    fill: { height: '100%', borderRadius: radius.pill, backgroundColor: c.nila },
  }),
);
