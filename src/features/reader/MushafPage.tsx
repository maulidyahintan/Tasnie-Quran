import { memo, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { ArabicText } from '../../components/ArabicText';
import { getPageLines, type MushafLine, type WordRef } from '../../domain/quran/mushaf';
import { sameAyah } from '../../domain/quran/refs';
import { BASMALAH, getAyah } from '../../domain/quran/repository';
import { getSurah } from '../../domain/quran/surahs';
import { segmentText, wordAnnotations } from '../../domain/quran/tajweed';
import type { AyahRef } from '../../domain/quran/types';
import { fonts, makeStyles, radius, space, usePalette, type Palette } from '../../theme';
import { toArabicDigits } from '../../utils/digits';

/** Lebar baris rata-rata terpanjang dalam em; menentukan ukuran huruf halaman. */
const EM_PER_LINE = 17.2;
/** Jarak minimum antarkata dalam em. */
const WORD_GAP = 0.16;
/** Baris yang lebih pendek dari ini ditengahkan, bukan direntangkan. */
const JUSTIFY_FROM = 0.72;
const LINES_PER_PAGE = 15;
/** Ruang di atas dan bawah agar harakat baris pertama dan terakhir tidak terpotong. */
const PAGE_MARGIN = 14;

interface Props {
  page: number;
  width: number;
  height: number;
  current: AyahRef | null;
  showTajweed: boolean;
  onPressAyah: (ref: AyahRef) => void;
}

/**
 * Satu halaman dengan susunan 15 baris mushaf Madinah. Lebar tiap baris sudah
 * diukur saat data dibangun, jadi tidak ada pengukuran ulang di perangkat.
 */
export const MushafPage = memo(function MushafPage({
  page,
  width,
  height,
  current,
  showTajweed,
  onPressAyah,
}: Props) {
  const styles = useStyles();
  const palette = usePalette();
  const lines = getPageLines(page);
  const inner = width - space.lg * 2;
  const usable = height - PAGE_MARGIN * 2;
  const fontSize = Math.min(inner / EM_PER_LINE, usable / (LINES_PER_PAGE * 1.9));
  const lineHeight = Math.min(usable / LINES_PER_PAGE, fontSize * 2.4);
  const block = Math.min(inner, fontSize * EM_PER_LINE);

  return (
    <View style={[styles.page, { width, height }]}>
      <View style={{ width: block }}>
        {lines.map((line, i) => (
          <Line
            key={i}
            line={line}
            width={block}
            fontSize={fontSize}
            lineHeight={lineHeight}
            current={current}
            showTajweed={showTajweed}
            palette={palette}
            // Dua halaman pembuka dalam mushaf cetak ditata di tengah bingkai.
            centered={page <= 2}
            onPressAyah={onPressAyah}
          />
        ))}
      </View>
    </View>
  );
});

interface LineProps extends Pick<Props, 'width' | 'current' | 'showTajweed' | 'onPressAyah'> {
  line: MushafLine;
  fontSize: number;
  lineHeight: number;
  palette: Palette;
  centered: boolean;
}

function Line({ line, width, fontSize, lineHeight, centered, ...rest }: LineProps) {
  const styles = useStyles();
  if (line.type === 'surah') {
    const surah = getSurah(line.surah);
    return (
      <View style={[styles.surah, { height: lineHeight - 4 }]}>
        <AppText variant="small" tone="nila">
          {surah.name}
        </AppText>
        <ArabicText size={fontSize * 0.95} style={{ lineHeight: lineHeight - 4 }} color={rest.palette.nila}>
          {surah.arabic}
        </ArabicText>
      </View>
    );
  }
  if (line.type === 'basmalah') {
    return (
      <ArabicText center size={fontSize} style={{ lineHeight, height: lineHeight }}>
        {BASMALAH()}
      </ArabicText>
    );
  }
  const needed = (line.width + (line.tokens - 1) * WORD_GAP) * fontSize;
  const size = needed > width ? (fontSize * width) / needed : fontSize;
  const justified = !centered && needed >= width * JUSTIFY_FROM;
  return (
    <View
      style={[
        styles.line,
        { height: lineHeight },
        justified ? styles.justified : { justifyContent: 'center', columnGap: size * 0.3 },
      ]}
    >
      {line.words.map((word) => (
        <Word
          key={`${word.ref.surah}:${word.ref.ayah}:${word.word}`}
          word={word}
          active={sameAyah(word.ref, rest.current)}
          size={size}
          lineHeight={lineHeight}
          showTajweed={rest.showTajweed}
          palette={rest.palette}
          onPressAyah={rest.onPressAyah}
        />
      ))}
    </View>
  );
}

interface WordProps {
  word: WordRef;
  active: boolean;
  size: number;
  lineHeight: number;
  showTajweed: boolean;
  palette: Palette;
  onPressAyah: (ref: AyahRef) => void;
}

const Word = memo(function Word({
  word,
  active,
  size,
  lineHeight,
  showTajweed,
  palette,
  onPressAyah,
}: WordProps) {
  const ayah = getAyah(word.ref);
  const text = ayah.words[word.word];
  const segments = useMemo(
    () =>
      showTajweed
        ? segmentText(text, wordAnnotations(ayah.words, ayah.tajweed, word.word))
        : [{ text, group: null }],
    [ayah, showTajweed, text, word.word],
  );
  return (
    <Text
      onPress={() => onPressAyah(word.ref)}
      suppressHighlighting
      style={{
        fontFamily: fonts.arabic,
        fontSize: size,
        lineHeight,
        color: palette.ink,
        writingDirection: 'rtl',
        backgroundColor: active ? palette.nilaSoft : undefined,
      }}
    >
      {segments.map((segment, i) =>
        segment.group ? (
          <Text key={i} style={{ color: palette.tajweed[segment.group] }}>
            {segment.text}
          </Text>
        ) : (
          segment.text
        ),
      )}
      {word.isLast && (
        <Text style={{ color: palette.nila }}>{`\u00A0\u06DD${toArabicDigits(word.ref.ayah)}`}</Text>
      )}
    </Text>
  );
});

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    page: { alignItems: 'center', justifyContent: 'center', backgroundColor: c.mushaf },
    line: { flexDirection: 'row-reverse', alignItems: 'center' },
    justified: { justifyContent: 'space-between' },
    surah: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: space.lg,
      marginVertical: 2,
      borderRadius: radius.sm,
      backgroundColor: c.nilaSoft,
    },
  }),
);
