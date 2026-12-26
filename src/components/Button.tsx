import { memo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, type ViewStyle } from 'react-native';
import { makeStyles, radius, space, TOUCH, usePalette } from '../theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

interface ButtonProps {
  label: string;
  onPress: () => void;
  icon?: IconName;
  kind?: 'primary' | 'secondary' | 'quiet';
  disabled?: boolean;
  busy?: boolean;
  style?: ViewStyle;
  /** Hanya untuk tombol di atas latar berwarna khusus. */
  labelColor?: string;
}

export const Button = memo(function Button({
  label,
  onPress,
  icon,
  kind = 'primary',
  disabled,
  busy,
  style,
  labelColor,
}: ButtonProps) {
  const styles = useStyles();
  const palette = usePalette();
  const color = labelColor ?? (kind === 'primary' ? palette.onNila : palette.nila);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled, busy: !!busy }}
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => [styles.button, styles[kind], (pressed || disabled) && styles.dim, style]}
    >
      {busy ? <ActivityIndicator color={color} /> : icon && <Icon name={icon} size={20} color={color} />}
      <AppText variant="label" style={{ color }}>
        {label}
      </AppText>
    </Pressable>
  );
});

interface IconButtonProps {
  icon: IconName;
  /** Dibacakan oleh pembaca layar. */
  label: string;
  onPress: () => void;
  color?: string;
  size?: number;
  disabled?: boolean;
  active?: boolean;
}

export const IconButton = memo(function IconButton({
  icon,
  label,
  onPress,
  color,
  size = 22,
  disabled,
  active,
}: IconButtonProps) {
  const styles = useStyles();
  const palette = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled, selected: !!active }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [styles.icon, (pressed || disabled) && styles.dim]}
    >
      <Icon name={icon} size={size} color={color ?? (active ? palette.kunyit : palette.ink)} />
    </Pressable>
  );
});

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    button: {
      minHeight: 50,
      paddingHorizontal: space.lg,
      borderRadius: radius.pill,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: space.sm,
    },
    primary: { backgroundColor: c.nila },
    secondary: { backgroundColor: c.nilaSoft },
    quiet: { backgroundColor: 'transparent' },
    dim: { opacity: 0.55 },
    icon: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
  }),
);
