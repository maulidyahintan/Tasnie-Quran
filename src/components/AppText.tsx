import { memo } from 'react';
import { Text, type TextProps } from 'react-native';
import { onSky, type, usePalette, type Palette, type TypeVariant } from '../theme';

type PaletteTone = 'ink' | 'muted' | 'nila' | 'onNila' | 'kunyit' | 'secang' | 'daun';
/** Warna khusus di atas gambar langit. */
type SkyTone = 'sky' | 'skySoft' | 'skyGold';

const SKY_TONES: Record<SkyTone, string> = {
  sky: onSky.text,
  skySoft: onSky.soft,
  skyGold: onSky.gold,
};

const colorOf = (palette: Palette, tone: PaletteTone | SkyTone): string =>
  tone in SKY_TONES ? SKY_TONES[tone as SkyTone] : palette[tone as PaletteTone];

interface Props extends TextProps {
  variant?: TypeVariant;
  tone?: PaletteTone | SkyTone;
  center?: boolean;
}

export const AppText = memo(function AppText({
  variant = 'body',
  tone = 'ink',
  center,
  style,
  ...rest
}: Props) {
  const palette = usePalette();
  return (
    <Text
      {...rest}
      style={[type[variant], { color: colorOf(palette, tone) }, center && { textAlign: 'center' }, style]}
    />
  );
});
