import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { getMakhraj, type MakhrajId } from '../../content/makhraj';
import { usePalette } from '../../theme';

/**
 * Penampang samping rongga mulut, menghadap ke kiri. Digambar sederhana:
 * rongga hidung, langit-langit, gigi, lidah, bibir, dan tenggorokan.
 */
const VIEW = '0 0 320 270';

const HEAD =
  'M118 8 C92 14 70 34 64 62 C60 78 52 88 40 100 C36 105 40 110 50 111 C54 112 54 118 50 122 C42 126 40 134 50 138 L54 141 C44 145 42 154 50 159 C56 164 56 172 58 182 C62 200 84 208 112 210 C134 212 146 226 146 266 L262 266 C258 220 262 170 268 120 C274 60 236 6 170 4 C150 3 132 4 118 8 Z';
const NASAL =
  'M66 92 C80 70 110 58 150 58 C188 58 214 70 222 92 C214 96 204 98 196 98 C160 92 110 90 74 104 C66 104 62 100 66 92 Z';
/** Rongga mulut menyambung ke tenggorokan. */
const CAVITY =
  'M62 122 L82 122 C96 110 128 106 156 108 C178 110 194 118 200 130 C204 120 210 108 222 96 C236 104 240 130 236 160 C232 190 226 226 226 266 L186 266 C188 240 184 220 172 206 C150 196 100 198 80 178 C74 168 72 150 62 142 Z';
const TONGUE =
  'M86 146 C100 134 128 128 154 130 C180 132 198 148 198 176 C198 196 190 208 176 208 C150 200 112 200 96 184 C88 174 80 156 86 146 Z';
const UPPER_TOOTH = 'M72 118 L84 118 L80 138 L75 138 Z';
const LOWER_TOOTH = 'M73 164 L77 146 L82 146 L86 166 Z';

type Mark = readonly { x: number; y: number }[];

const MARKS: Record<MakhrajId, Mark> = {
  jauf: [
    { x: 140, y: 120 },
    { x: 206, y: 150 },
    { x: 212, y: 200 },
  ],
  'aqsal-halq': [{ x: 206, y: 244 }],
  'wasathal-halq': [{ x: 212, y: 206 }],
  'adnal-halq': [{ x: 214, y: 166 }],
  qaf: [{ x: 195, y: 130 }],
  kaf: [{ x: 178, y: 117 }],
  syajr: [{ x: 144, y: 113 }],
  hafah: [{ x: 134, y: 150 }],
  lam: [{ x: 98, y: 121 }],
  nun: [{ x: 93, y: 119 }],
  ra: [{ x: 102, y: 116 }],
  nith: [{ x: 86, y: 124 }],
  asal: [{ x: 84, y: 146 }],
  litsah: [{ x: 80, y: 139 }],
  fa: [{ x: 71, y: 140 }],
  syafatain: [{ x: 50, y: 139 }],
  khaisyum: [{ x: 146, y: 76 }],
};

export function MouthDiagram({ active }: { active: MakhrajId }) {
  const c = usePalette();
  const makhraj = getMakhraj(active);
  return (
    <View
      style={[styles.box, { backgroundColor: c.mushaf, borderColor: c.line }]}
      accessibilityRole="image"
      accessibilityLabel={`Gambar penampang mulut. Titik merah menunjukkan ${makhraj.title.toLowerCase()}.`}
    >
      <Svg viewBox={VIEW} width="100%" height="100%">
        <Path d={HEAD} fill={c.nilaSoft} stroke={c.nila} strokeWidth={2} strokeLinejoin="round" />
        <Path d={NASAL} fill={c.surface} stroke={c.nila} strokeWidth={1.4} />
        <Path d={CAVITY} fill={c.surface} stroke={c.nila} strokeWidth={1.4} strokeLinejoin="round" />
        <Path d={TONGUE} fill={c.secangSoft} stroke={c.secang} strokeWidth={1.4} />
        <Path d={UPPER_TOOTH} fill={c.mushaf} stroke={c.ink} strokeWidth={1.2} />
        <Path d={LOWER_TOOTH} fill={c.mushaf} stroke={c.ink} strokeWidth={1.2} />
        {MARKS[active].map(({ x, y }) => (
          <Circle key={`${x}-${y}`} cx={x} cy={y} r={12} fill={c.secang} opacity={0.22} />
        ))}
        {MARKS[active].map(({ x, y }) => (
          <Circle key={`${x}-${y}-dot`} cx={x} cy={y} r={5} fill={c.secang} />
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: '100%',
    maxWidth: 420,
    aspectRatio: 320 / 270,
    alignSelf: 'center',
    borderRadius: 12,
    borderWidth: 1,
  },
});
