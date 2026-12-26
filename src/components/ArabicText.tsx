import { memo, useMemo } from 'react';
import { Text, type TextProps } from 'react-native';
import { segmentText } from '../domain/quran/tajweed';
import { arabicLineHeight, fonts, usePalette } from '../theme';

interface Props extends TextProps {
  children: string;
  size?: number;
  color?: string;
  center?: boolean;
  /** Anotasi tajwid; bila kosong teks tampil satu warna. */
  tajweed?: readonly number[];
}

/** Teks Al-Qur'an. Selalu kanan-ke-kiri, dengan pewarnaan tajwid bila diminta. */
export const ArabicText = memo(function ArabicText({
  children,
  size = 28,
  color,
  center,
  tajweed,
  style,
  ...rest
}: Props) {
  const palette = usePalette();
  const segments = useMemo(
    () => (tajweed && tajweed.length > 0 ? segmentText(children, tajweed) : null),
    [children, tajweed],
  );
  return (
    <Text
      accessibilityLanguage="ar"
      {...rest}
      style={[
        {
          fontFamily: fonts.arabic,
          fontSize: size,
          lineHeight: arabicLineHeight(size),
          color: color ?? palette.ink,
          textAlign: center ? 'center' : 'right',
          writingDirection: 'rtl',
        },
        style,
      ]}
    >
      {segments
        ? segments.map((segment, i) =>
            segment.group ? (
              <Text key={i} style={{ color: palette.tajweed[segment.group] }}>
                {segment.text}
              </Text>
            ) : (
              segment.text
            ),
          )
        : children}
    </Text>
  );
});
