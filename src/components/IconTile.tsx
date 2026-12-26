import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { makeStyles, radius, space, usePalette } from '../theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

type Tint = 'nila' | 'kunyit' | 'secang' | 'daun';

/** Ikon dalam bidang berwarna lembut. */
export function IconBadge({
  icon,
  tint = 'nila',
  size = 44,
}: {
  icon: IconName;
  tint?: Tint;
  size?: number;
}) {
  const palette = usePalette();
  return (
    <View
      style={[
        base.badge,
        { width: size, height: size, borderRadius: size * 0.36, backgroundColor: palette[`${tint}Soft`] },
      ]}
    >
      <Icon name={icon} size={size * 0.5} color={palette[tint]} />
    </View>
  );
}

interface Props {
  icon: IconName;
  label: string;
  tint?: Tint;
  active?: boolean;
  onPress: () => void;
}

/** Tombol menu: ikon besar dengan nama di bawahnya. Empat sebaris. */
export const IconTile = memo(function IconTile({ icon, label, tint, active, onPress }: Props) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      onPress={onPress}
      style={({ pressed }) => [styles.tile, active && styles.active, pressed && styles.pressed]}
    >
      <IconBadge icon={icon} tint={tint} size={50} />
      <AppText variant="small" center style={styles.label} numberOfLines={2}>
        {label}
      </AppText>
    </Pressable>
  );
});

export function TileGrid({ children }: { children: React.ReactNode }) {
  return <View style={base.grid}>{children}</View>;
}

const base = StyleSheet.create({
  badge: { alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space.sm },
});

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    tile: { width: '25%', alignItems: 'center', gap: 6, paddingVertical: space.sm, borderRadius: radius.md },
    active: { backgroundColor: c.nilaSoft },
    pressed: { opacity: 0.55 },
    label: { paddingHorizontal: 2, lineHeight: 17 },
  }),
);
