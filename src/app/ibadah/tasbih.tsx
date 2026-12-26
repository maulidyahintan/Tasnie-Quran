import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { AppText } from '../../components/AppText';
import { IconButton } from '../../components/Button';
import { Choice } from '../../components/Choice';
import { Screen } from '../../components/Screen';
import { TASBIH_TARGETS, useWorship } from '../../stores/worship';
import { makeStyles, space, usePalette } from '../../theme';

const ITEMS = TASBIH_TARGETS.map((value) => ({
  value: value as number,
  label: value === Infinity ? 'Bebas' : String(value),
}));
const RADIUS = 134;
const LENGTH = 2 * Math.PI * RADIUS;

/** Seluruh lingkaran bisa disentuh, supaya bisa dipakai tanpa melihat layar. */
export default function TasbihScreen() {
  const styles = useStyles();
  const palette = usePalette();
  const { tasbih, tasbihTarget, tap, resetTasbih, setTarget } = useWorship();
  const endless = tasbihTarget === Infinity;
  const rounds = endless ? 0 : Math.floor(tasbih / tasbihTarget);
  const inRound = endless ? tasbih : tasbih - rounds * tasbihTarget;
  const shown = !endless && tasbih > 0 && inRound === 0 ? tasbihTarget : inRound;

  const press = () => {
    tap();
    const complete = !endless && (tasbih + 1) % tasbihTarget === 0;
    void (
      complete
        ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        : Haptics.selectionAsync()
    ).catch(() => undefined);
  };

  return (
    <Screen
      title="Tasbih"
      actions={<IconButton icon="refresh" label="Mulai dari nol" onPress={resetTasbih} />}
    >
      <Choice label="Target hitungan" items={ITEMS} value={tasbihTarget} onChange={setTarget} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Hitung. Sekarang ${shown}`}
        onPress={press}
        style={({ pressed }) => [styles.circle, pressed && styles.pressed]}
      >
        <Svg viewBox="0 0 300 300" style={StyleSheet.absoluteFill}>
          <Circle
            cx={150}
            cy={150}
            r={RADIUS}
            fill={palette.surface}
            stroke={palette.nilaSoft}
            strokeWidth={14}
          />
          <Circle
            cx={150}
            cy={150}
            r={RADIUS}
            fill="none"
            stroke={palette.nila}
            strokeWidth={14}
            strokeLinecap="round"
            strokeDasharray={`${LENGTH}`}
            strokeDashoffset={LENGTH * (1 - (endless ? 0 : shown / tasbihTarget))}
            rotation={-90}
            origin="150, 150"
          />
        </Svg>
        <AppText variant="hero" style={styles.number}>
          {shown}
        </AppText>
        <AppText tone="muted">{endless ? 'Sentuh untuk menghitung' : `dari ${tasbihTarget}`}</AppText>
      </Pressable>
      <View style={styles.foot}>
        <AppText center tone="muted">
          {rounds > 0 ? `${rounds} putaran, jumlah ${tasbih}` : 'Sentuh di mana saja di dalam lingkaran.'}
        </AppText>
      </View>
    </Screen>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    circle: {
      width: '100%',
      maxWidth: 340,
      aspectRatio: 1,
      alignSelf: 'center',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: space.xl,
    },
    pressed: { transform: [{ scale: 0.98 }] },
    number: { fontSize: 76, lineHeight: 92 },
    foot: { marginTop: space.lg },
  }),
);
