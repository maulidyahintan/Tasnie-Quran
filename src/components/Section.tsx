import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { space } from '../theme';
import { AppText } from './AppText';

interface Props {
  title: string;
  /** Tombol kecil di kanan judul. */
  action?: ReactNode;
  children: ReactNode;
}

export function Section({ title, action, children }: Props) {
  return (
    <View style={styles.section}>
      <View style={styles.head}>
        <AppText variant="title" accessibilityRole="header" style={styles.title}>
          {title}
        </AppText>
        {action}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: space.xl, gap: space.md },
  head: { flexDirection: 'row', alignItems: 'center' },
  title: { flex: 1 },
});
