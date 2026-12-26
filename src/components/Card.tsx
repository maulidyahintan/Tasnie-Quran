import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { makeStyles, radius, space } from '../theme';

/** Wadah isi yang mengelompokkan hal sejenis. */
export function Card({
  children,
  style,
  flush,
}: {
  children: ReactNode;
  style?: ViewStyle;
  flush?: boolean;
}) {
  const styles = useStyles();
  return <View style={[styles.card, !flush && styles.padded, style]}>{children}</View>;
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    card: {
      backgroundColor: c.surface,
      borderRadius: radius.lg,
      borderWidth: c.dark ? 1 : 0,
      borderColor: c.line,
      shadowColor: c.shadow,
      shadowOpacity: c.dark ? 0 : 0.07,
      shadowRadius: 14,
      shadowOffset: { width: 0, height: 4 },
      elevation: c.dark ? 0 : 2,
    },
    padded: { padding: space.lg, gap: space.sm },
  }),
);
