import type { ErrorBoundaryProps } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { space, usePalette } from '../theme';
import { AppText } from './AppText';
import { Button } from './Button';

/** Penampung galat tak terduga, supaya aplikasi tidak berhenti total. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  const palette = usePalette();
  return (
    <View style={[styles.box, { backgroundColor: palette.paper }]}>
      <AppText variant="title">Halaman ini gagal dibuka</AppText>
      <AppText tone="muted" center>
        Catatan hafalanmu tetap aman. Coba buka lagi.
      </AppText>
      <Button label="Coba lagi" icon="refresh" onPress={() => void retry()} />
      <AppText variant="small" tone="muted" center>
        {error.message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md, padding: space.xl },
});
