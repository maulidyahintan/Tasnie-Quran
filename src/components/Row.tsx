import { memo, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { space, usePalette } from '../theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

interface Props {
  title: string;
  detail?: string;
  left?: ReactNode;
  right?: ReactNode;
  onPress?: () => void;
  /** Menampilkan panah kecil sebagai tanda baris membuka layar lain. */
  chevron?: boolean;
}

export const Row = memo(function Row({ title, detail, left, right, onPress, chevron }: Props) {
  const palette = usePalette();
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {left}
      <View style={styles.text}>
        <AppText variant="heading">{title}</AppText>
        {detail ? (
          <AppText variant="small" tone="muted">
            {detail}
          </AppText>
        ) : null}
      </View>
      {right}
      {chevron && <Icon name="chevron-forward" size={18} color={palette.muted} />}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 64,
    paddingVertical: space.md,
  },
  pressed: { opacity: 0.6 },
  text: { flex: 1, gap: 2 },
});
