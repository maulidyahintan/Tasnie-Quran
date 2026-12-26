import { router } from 'expo-router';
import { memo, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View, type GestureResponderEvent } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { AppText } from '../../components/AppText';
import { MAP_CELLS, MAP_COLUMNS, MAP_ROWS, pageAt, pageStrengths } from '../../domain/memorization/pageMap';
import { useProgress } from '../../stores/progress';
import { space, usePalette } from '../../theme';

const LEVEL_LABELS = ['Belum', 'Baru', 'Mulai kuat', 'Kuat', 'Sangat kuat'];

/**
 * Peta hafalan seperti kain tenun: 30 lajur juz dari kanan ke kiri. Digambar
 * sebagai lima jalur SVG (satu per tingkat), bukan 604 komponen, supaya ringan.
 */
export const PageMap = memo(function PageMap() {
  const palette = usePalette();
  const memory = useProgress((s) => s.memory);
  const [width, setWidth] = useState(0);
  const strengths = useMemo(() => pageStrengths(memory), [memory]);
  const step = width / MAP_COLUMNS;
  const height = step * MAP_ROWS;

  const paths = useMemo(() => {
    const result = ['', '', '', '', ''];
    if (step === 0) return result;
    const size = step - Math.max(1.5, step * 0.16);
    for (const { page, column, row } of MAP_CELLS) {
      const x = width - (column + 1) * step;
      result[strengths[page - 1]] +=
        `M${x.toFixed(1)} ${(row * step).toFixed(1)}h${size.toFixed(1)}v${size.toFixed(1)}h-${size.toFixed(1)}z`;
    }
    return result;
  }, [step, strengths, width]);

  const open = (event: GestureResponderEvent) => {
    const { locationX, locationY } = event.nativeEvent;
    const page = pageAt(Math.floor((width - locationX) / step), Math.floor(locationY / step));
    if (page) router.push({ pathname: '/halaman/[page]', params: { page } });
  };

  const started = strengths.filter((level) => level > 0).length;
  return (
    <View style={styles.box}>
      <Pressable
        accessibilityRole="image"
        accessibilityLabel={`Peta hafalan. ${started} dari 604 halaman sudah mulai dihafal.`}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        onPress={open}
      >
        {width > 0 && (
          <Svg width={width} height={height} pointerEvents="none">
            {paths.map((d, level) => d !== '' && <Path key={level} d={d} fill={palette.strength[level]} />)}
          </Svg>
        )}
      </Pressable>
      <View style={styles.axis}>
        <AppText variant="small" tone="muted">
          Juz 30
        </AppText>
        <AppText variant="small" tone="muted">
          Juz 1
        </AppText>
      </View>
      <View style={styles.legend}>
        {LEVEL_LABELS.map((label, level) => (
          <View key={label} style={styles.legendItem}>
            <View style={[styles.swatch, { backgroundColor: palette.strength[level] }]} />
            <AppText variant="small" tone="muted">
              {label}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  box: { gap: space.sm },
  axis: { flexDirection: 'row', justifyContent: 'space-between' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.md, rowGap: space.xs },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 11, height: 11 },
});
