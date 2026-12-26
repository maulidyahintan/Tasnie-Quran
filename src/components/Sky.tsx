import { memo, useId, useMemo, type ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { SkyPhase } from '../domain/prayer/times';
import { onSky, SKIES } from '../theme';
import { createRandom } from '../utils/random';

const WIDTH = 400;
const HEIGHT = 400;
const STARS: Record<SkyPhase, number> = { malam: 80, fajar: 34, siang: 0, senja: 18 };

/** Bagian kiri tempat tulisan, dibiarkan tanpa bintang agar mudah dibaca. */
const TEXT_AREA = { x: 230, y: 24 };

/** Bintang empat sudut khas Tasnie Journey. */
export const sparkle = (x: number, y: number, r: number): string => {
  const k = r * 0.16;
  return `M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z`;
};

/** Garis bukit digambar seperti goresan tangan, dua lapis di dekat cakrawala. */
const HILL_FAR =
  'M0 352C40 338 70 330 104 340C140 350 162 322 206 326C250 330 272 352 312 344C346 337 372 326 400 332V400H0Z';
const HILL_NEAR = 'M0 380C52 362 96 372 140 378C190 384 226 360 280 366C326 371 362 384 400 374V400H0Z';

interface Props {
  phase: SkyPhase;
  /** Benda langit dan bukit; dimatikan untuk bilah yang pendek. */
  scenery?: boolean;
  /** Bulan, matahari, dan bintang; dimatikan bila tulisan memenuhi seluruh gambar. */
  celestial?: boolean;
  style?: ViewStyle | ViewStyle[];
  children?: ReactNode;
}

/** Latar langit Tasnie dengan isi di atasnya. */
export function Sky({ phase, scenery = true, celestial = true, style, children }: Props) {
  return (
    <View style={[{ backgroundColor: SKIES[phase][1] }, styles.box, style]}>
      <Scene phase={phase} scenery={scenery} celestial={celestial} />
      {children}
    </View>
  );
}

/** Gambarnya statis: hanya dibuat ulang saat suasana berganti, bukan setiap jam berdetak. */
const Scene = memo(function Scene({
  phase,
  scenery,
  celestial,
}: Required<Pick<Props, 'phase' | 'scenery' | 'celestial'>>) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const colors = SKIES[phase];
  const stars = useMemo(() => {
    const random = createRandom(7);
    return Array.from({ length: STARS[phase] }, () => ({
      x: random() * WIDTH,
      y: random() * HEIGHT * 0.72,
      r: 0.5 + random() * 0.9,
      o: 0.35 + random() * 0.55,
    })).filter(({ x, y }) => x > TEXT_AREA.x || y < TEXT_AREA.y);
  }, [phase]);
  return (
    <>
      <Svg
        style={StyleSheet.absoluteFill}
        width="100%"
        height="100%"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        pointerEvents="none"
      >
        <Defs>
          <LinearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors[0]} />
            <Stop offset="0.36" stopColor={colors[1]} />
            <Stop offset="0.72" stopColor={colors[2]} />
            <Stop offset="1" stopColor={scenery ? colors[3] : colors[2]} />
          </LinearGradient>
        </Defs>
        <Rect width={WIDTH} height={HEIGHT} fill={`url(#g${id})`} />
      </Svg>
      {scenery && (
        <>
          {celestial && (
            <Svg style={styles.stars} width={WIDTH} height={HEIGHT} pointerEvents="none">
              <Defs>
                <RadialGradient id={`h${id}`}>
                  <Stop offset="0" stopColor={onSky.gold} stopOpacity="0.5" />
                  <Stop offset="1" stopColor={onSky.gold} stopOpacity="0" />
                </RadialGradient>
              </Defs>
              {stars.map(({ x, y, r, o }, i) => (
                <Circle key={i} cx={x} cy={y} r={r} fill={onSky.text} opacity={o} />
              ))}
              <CelestialBody phase={phase} glow={`url(#h${id})`} />
            </Svg>
          )}
          <Svg
            style={styles.hills}
            width="100%"
            height={80}
            viewBox="0 320 400 80"
            preserveAspectRatio="none"
            pointerEvents="none"
          >
            <Path d={HILL_FAR} fill={colors[1]} opacity={0.45} />
            <Path d={HILL_NEAR} fill={colors[0]} opacity={0.6} />
          </Svg>
        </>
      )}
    </>
  );
});

function CelestialBody({ phase, glow }: { phase: SkyPhase; glow: string }) {
  if (phase === 'malam' || phase === 'fajar') {
    return (
      <>
        <Circle cx={322} cy={112} r={62} fill={glow} />
        <Path d="M334 88A27 27 0 1 0 346 130A22 22 0 1 1 334 88Z" fill={onSky.gold} />
        <Path d={sparkle(284, 66, 8)} fill={onSky.gold} />
        <Path d={sparkle(364, 172, 6)} fill={onSky.gold} opacity={0.85} />
        <Path d={sparkle(288, 168, 4.5)} fill={onSky.gold} opacity={0.7} />
      </>
    );
  }
  const y = phase === 'siang' ? 116 : 158;
  return (
    <>
      <Circle cx={318} cy={y} r={84} fill={glow} />
      <Circle cx={318} cy={y} r={25} fill={onSky.gold} opacity={0.95} />
    </>
  );
}

/** Bulan sabit dan bintang kecil sebagai hiasan di atas tulisan. */
export function MoonMark() {
  return (
    <Svg width={76} height={52} viewBox="0 0 76 52">
      <Path d="M34 6A21 21 0 1 0 43 39A17 17 0 1 1 34 6Z" fill={onSky.gold} />
      <Path d={sparkle(48, 20, 8)} fill={onSky.gold} />
      <Path d={sparkle(66, 9, 4.5)} fill={onSky.gold} opacity={0.8} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  box: { overflow: 'hidden' },
  stars: { position: 'absolute', top: 0, right: 0 },
  hills: { position: 'absolute', bottom: 0, left: 0, right: 0 },
});
