import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { makeStyles, radius, space, TOUCH } from '../theme';
import { AppText } from './AppText';

export interface ChoiceItem<T> {
  value: T;
  label: string;
}

interface Props<T> {
  items: readonly ChoiceItem<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Nama kelompok untuk pembaca layar. */
  label: string;
  /** Digulir mendatar bila pilihannya banyak. */
  scroll?: boolean;
}

/** Pilihan tunggal berbentuk deretan tombol. */
export function Choice<T extends string | number>({ items, value, onChange, label, scroll }: Props<T>) {
  const styles = useStyles();
  const buttons = items.map((item) => {
    const selected = item.value === value;
    return (
      <Pressable
        key={String(item.value)}
        accessibilityRole="radio"
        accessibilityState={{ checked: selected }}
        onPress={() => onChange(item.value)}
        style={[styles.item, !scroll && styles.grow, selected && styles.selected]}
      >
        <AppText variant="label" tone={selected ? 'onNila' : 'ink'} numberOfLines={1}>
          {item.label}
        </AppText>
      </Pressable>
    );
  });
  if (scroll) {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.bleed}
        contentContainerStyle={[styles.list, styles.bleedContent]}
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
      >
        {buttons}
      </ScrollView>
    );
  }
  return (
    <View style={styles.list} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {buttons}
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    list: { flexDirection: 'row', gap: space.sm },
    /** Deretan yang bisa digeser menembus tepi, supaya jelas masih ada lanjutannya. */
    bleed: { marginHorizontal: -space.lg, flexGrow: 0 },
    bleedContent: { paddingHorizontal: space.lg },
    item: {
      minHeight: TOUCH,
      paddingHorizontal: space.lg,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: c.line,
      backgroundColor: c.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    grow: { flex: 1, paddingHorizontal: space.xs },
    selected: { backgroundColor: c.nila, borderColor: c.nila },
  }),
);
