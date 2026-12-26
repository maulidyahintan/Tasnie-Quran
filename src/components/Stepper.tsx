import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { makeStyles, radius, space, type } from '../theme';
import { AppText } from './AppText';
import { IconButton } from './Button';

interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

/** Angka dengan tombol tambah dan kurang; bisa juga diketik untuk surah yang panjang. */
export function Stepper({ label, value, min, max, onChange }: Props) {
  const styles = useStyles();
  /** Ketikan yang belum selesai, atau null bila tidak sedang mengetik. */
  const [draft, setDraft] = useState<string | null>(null);

  /** Memakai angka yang sedang diketik bila ada, lalu menggesernya sebanyak `step`. */
  const commit = (step = 0) => {
    const typed = Number.parseInt(draft ?? '', 10);
    const next = Math.min(max, Math.max(min, (Number.isNaN(typed) ? value : typed) + step));
    setDraft(null);
    if (next !== value) onChange(next);
  };

  return (
    <View style={styles.box}>
      <AppText variant="small" tone="muted">
        {label}
      </AppText>
      <View style={styles.controls}>
        <IconButton
          icon="remove"
          label={`Kurangi ${label}`}
          disabled={value <= min}
          onPress={() => commit(-1)}
        />
        <TextInput
          value={draft ?? String(value)}
          onChangeText={(text) => setDraft(text.replace(/\D/g, ''))}
          onBlur={() => commit()}
          onSubmitEditing={() => commit()}
          keyboardType="number-pad"
          returnKeyType="done"
          selectTextOnFocus
          maxLength={3}
          accessibilityLabel={`${label}, ${value}`}
          style={styles.input}
        />
        <IconButton icon="add" label={`Tambah ${label}`} disabled={value >= max} onPress={() => commit(1)} />
      </View>
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    box: {
      flex: 1,
      alignItems: 'center',
      paddingTop: space.sm,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: c.line,
      backgroundColor: c.surface,
    },
    controls: { flexDirection: 'row', alignItems: 'center', width: '100%' },
    input: {
      ...type.title,
      flex: 1,
      minWidth: 0,
      minHeight: 44,
      padding: 0,
      textAlign: 'center',
      color: c.ink,
    },
  }),
);
