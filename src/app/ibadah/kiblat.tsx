import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Screen } from '../../components/Screen';
import type { Place } from '../../domain/prayer/cities';
import { qiblaBearing } from '../../domain/prayer/times';
import { watchHeading } from '../../services/location';
import { useSettings } from '../../stores/settings';
import { fonts, space, usePalette } from '../../theme';

/** Selisih arah yang dianggap sudah menghadap kiblat. */
const TOLERANCE = 4;

export default function QiblaScreen() {
  const place = useSettings((s) => s.place);
  return (
    <Screen title="Arah kiblat" subtitle={place?.name}>
      {place ? (
        <Compass place={place} />
      ) : (
        <Card>
          <AppText variant="title">Di mana kamu sekarang?</AppText>
          <AppText tone="muted">Arah kiblat dihitung dari kota yang kamu pilih.</AppText>
          <Button label="Pilih kota" icon="location" onPress={() => router.push('/ibadah/lokasi')} />
        </Card>
      )}
    </Screen>
  );
}

function Compass({ place }: { place: Place }) {
  const bearing = qiblaBearing(place);
  const [heading, setHeading] = useState<number | null>(null);
  const [accurate, setAccurate] = useState(true);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    return watchHeading((degrees, precise) => {
      setHeading(Math.round(degrees));
      setAccurate(precise);
    });
  }, []);

  const turn = heading === null ? null : ((bearing - heading + 540) % 360) - 180;
  const facing = turn !== null && Math.abs(turn) <= TOLERANCE;
  return (
    <View style={styles.box}>
      <AppText variant="display" center tone={facing ? 'daun' : 'ink'} accessibilityLiveRegion="polite">
        {turn === null ? `Kiblat ${Math.round(bearing)}\u00B0` : instruction(turn, facing)}
      </AppText>
      <Dial heading={heading ?? 0} bearing={bearing} facing={facing} />
      <AppText center tone="muted">
        {describeBearing(bearing)}
      </AppText>
      {heading === null && (
        <AppText variant="small" center tone="muted">
          Kompas perangkat belum terbaca. Pakai angka di atas dengan kompas lain, atau ikuti arah mihrab
          masjid.
        </AppText>
      )}
      {heading !== null && !accurate && (
        <AppText variant="small" center tone="secang">
          Kompas kurang akurat. Jauhkan dari logam dan gerakkan ponsel membentuk angka 8.
        </AppText>
      )}
    </View>
  );
}

function instruction(turn: number, facing: boolean): string {
  if (facing) return 'Sudah menghadap kiblat';
  return turn > 0 ? 'Putar ke kanan' : 'Putar ke kiri';
}

/** Penjelasan yang bisa dipraktikkan tanpa membaca angka kompas. */
function describeBearing(bearing: number): string {
  const fromWest = Math.round(bearing - 270);
  if (fromWest < 0 || fromWest > 45) return `${Math.round(bearing)}\u00B0 dari utara, searah jarum jam.`;
  return `Hadap ke barat, lalu serong ${fromWest}\u00B0 ke kanan.`;
}

const POINTS = [
  { label: 'U', angle: 0 },
  { label: 'T', angle: 90 },
  { label: 'S', angle: 180 },
  { label: 'B', angle: 270 },
];

function Dial({ heading, bearing, facing }: { heading: number; bearing: number; facing: boolean }) {
  const c = usePalette();
  const accent = facing ? c.daun : c.nila;
  return (
    <View
      style={styles.dial}
      accessibilityRole="image"
      accessibilityLabel={`Kiblat ${Math.round(bearing)} derajat`}
    >
      <Svg viewBox="0 0 300 300" width="100%" height="100%">
        <Path d="M150 6L160 26H140Z" fill={accent} />
        <G rotation={-heading} origin="150, 150">
          <Circle cx={150} cy={150} r={118} fill={c.surface} stroke={c.line} strokeWidth={2} />
          {Array.from({ length: 36 }, (_, i) => (
            <Line
              key={i}
              x1={150}
              y1={36}
              x2={150}
              y2={i % 9 === 0 ? 50 : 43}
              stroke={c.muted}
              strokeWidth={i % 9 === 0 ? 2.5 : 1.2}
              rotation={i * 10}
              origin="150, 150"
            />
          ))}
          {POINTS.map(({ label, angle }) => (
            <SvgText
              key={label}
              x={150}
              y={72}
              fill={label === 'U' ? c.secang : c.muted}
              fontFamily={fonts.bold}
              fontSize={17}
              textAnchor="middle"
              rotation={angle}
              origin="150, 150"
            >
              {label}
            </SvgText>
          ))}
          <G rotation={bearing} origin="150, 150">
            <Path d="M150 150L141 104H159Z" fill={accent} />
            <Line x1={150} y1={150} x2={150} y2={186} stroke={accent} strokeWidth={5} strokeLinecap="round" />
            {/* Ka'bah disederhanakan: kubus dengan pita kiswah. */}
            <Rect x={136} y={76} width={28} height={28} rx={3} fill={c.ink} />
            <Rect x={136} y={83} width={28} height={4.5} fill={c.dark ? c.kunyit : '#DDB670'} />
          </G>
          <Circle cx={150} cy={150} r={7} fill={accent} />
        </G>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: space.lg, paddingTop: space.lg },
  dial: { width: '100%', maxWidth: 340, aspectRatio: 1, alignSelf: 'center' },
});
