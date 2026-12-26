import { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { toIndex } from '../../domain/quran/refs';
import type { AyahRef } from '../../domain/quran/types';
import { useReading } from '../../stores/reading';
import { fonts, makeStyles, radius, space, usePalette } from '../../theme';

/** Catatan pribadi pada ayat. Tersimpan sendiri saat selesai mengetik. */
export function NoteEditor({ ayah }: { ayah: AyahRef }) {
  const styles = useStyles();
  const palette = usePalette();
  const setNote = useReading((s) => s.setNote);
  const [text, setText] = useState(() => useReading.getState().notes[toIndex(ayah)] ?? '');
  return (
    <TextInput
      value={text}
      onChangeText={(value) => {
        setText(value);
        setNote(ayah, value);
      }}
      multiline
      placeholder="Tulis pelajaran atau pengingat dari ayat ini"
      placeholderTextColor={palette.muted}
      accessibilityLabel="Catatan ayat"
      style={styles.input}
    />
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    input: {
      minHeight: 76,
      padding: space.md,
      borderRadius: radius.md,
      backgroundColor: c.kunyitSoft,
      color: c.ink,
      fontFamily: fonts.regular,
      fontSize: 15,
      lineHeight: 22,
      textAlignVertical: 'top',
    },
  }),
);
