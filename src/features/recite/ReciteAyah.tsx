import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppText } from '../../components/AppText';
import type { WordStatus } from '../../domain/recitation/tracker';
import {
  arabicLineHeight,
  fonts,
  makeStyles,
  MAX_CONTENT,
  radius,
  space,
  usePalette,
  type Palette,
} from '../../theme';

interface Props {
  ayah: number;
  words: readonly string[];
  /** Status tiap kata; gabungan teks agar perbandingan memo murah. */
  statuses: string;
  /** Indeks kata yang sedang ditunggu, atau -1 bila bukan di ayat ini. */
  cursor: number;
  hideText: boolean;
  size: number;
}

export const STATUS_SEPARATOR = ',';

/** Satu ayat dalam sesi. Kata yang belum dibaca ditutup, lalu terbuka saat dibaca benar. */
export const ReciteAyah = memo(function ReciteAyah({ ayah, words, statuses, cursor, hideText, size }: Props) {
  const styles = useStyles();
  const palette = usePalette();
  const list = statuses.split(STATUS_SEPARATOR) as WordStatus[];
  return (
    <View style={styles.ayah}>
      <View style={styles.words}>
        {words.map((word, i) => {
          const status = list[i];
          const hidden = hideText && status === 'pending';
          return (
            <View
              key={i}
              style={[styles.word, i === cursor && styles.cursor, wordBox(palette, status, hidden)]}
            >
              <Text
                accessibilityLabel={hidden ? 'Kata tertutup' : undefined}
                style={{
                  fontFamily: fonts.arabic,
                  fontSize: size,
                  lineHeight: arabicLineHeight(size),
                  color: wordColor(palette, status),
                  opacity: hidden ? 0 : 1,
                  writingDirection: 'rtl',
                }}
              >
                {word}
              </Text>
            </View>
          );
        })}
        <View style={styles.number}>
          <AppText variant="small" tone="nila">
            {ayah}
          </AppText>
        </View>
      </View>
    </View>
  );
});

function wordColor(palette: Palette, status: WordStatus): string {
  if (status === 'correct') return palette.daun;
  if (status === 'wrong' || status === 'missed') return palette.secang;
  if (status === 'hinted') return palette.kunyit;
  return palette.ink;
}

function wordBox(palette: Palette, status: WordStatus, hidden: boolean) {
  if (hidden) return { backgroundColor: palette.line };
  if (status === 'wrong' || status === 'missed') return { backgroundColor: palette.secangSoft };
  if (status === 'hinted') return { backgroundColor: palette.kunyitSoft };
  return null;
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    ayah: {
      width: '100%',
      maxWidth: MAX_CONTENT,
      alignSelf: 'center',
      paddingHorizontal: space.lg,
      paddingVertical: space.sm,
    },
    words: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 6, alignItems: 'center' },
    word: { borderRadius: radius.sm, paddingHorizontal: 5, borderWidth: 1.5, borderColor: 'transparent' },
    cursor: { borderColor: c.nila },
    number: {
      minWidth: 30,
      height: 30,
      borderRadius: 15,
      borderWidth: 1,
      borderColor: c.nila,
      alignItems: 'center',
      justifyContent: 'center',
    },
  }),
);
