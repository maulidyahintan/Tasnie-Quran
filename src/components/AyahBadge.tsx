import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { usePalette } from '../theme';
import { AppText } from './AppText';

/** Rub el hizb: dua persegi bertumpuk, penanda nomor yang lazim pada mushaf. */
const STAR = 'M20 1.5L25.4 7H33V14.6L38.5 20L33 25.4V33H25.4L20 38.5L14.6 33H7V25.4L1.5 20L7 14.6V7H14.6Z';

export const AyahBadge = memo(function AyahBadge({ number, filled }: { number: number; filled?: boolean }) {
  const palette = usePalette();
  return (
    <View style={styles.box}>
      <Svg width={42} height={42} viewBox="0 0 40 40" style={StyleSheet.absoluteFill}>
        <Path
          d={STAR}
          fill={filled ? palette.nila : palette.nilaSoft}
          stroke={palette.nila}
          strokeOpacity={0.35}
          strokeWidth={1}
          strokeLinejoin="round"
        />
      </Svg>
      <AppText
        variant="label"
        tone={filled ? 'onNila' : 'nila'}
        style={number > 99 ? styles.small : undefined}
      >
        {number}
      </AppText>
    </View>
  );
});

const styles = StyleSheet.create({
  box: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  small: { fontSize: 12 },
});
