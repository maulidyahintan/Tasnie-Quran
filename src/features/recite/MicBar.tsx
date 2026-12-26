import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { makeStyles, MAX_CONTENT, space, usePalette } from '../../theme';
import type { MicStatus } from './useRecitation';

interface Props {
  mic: MicStatus;
  volume: number;
  message: string;
  tone: 'muted' | 'secang';
  onToggle: () => void;
  onHint: () => void;
  onFinish: () => void;
}

export function MicBar({ mic, volume, message, tone, onToggle, onHint, onFinish }: Props) {
  const styles = useStyles();
  const palette = usePalette();
  const active = mic !== 'off';
  return (
    <View style={styles.bar}>
      <View style={styles.inner}>
        <AppText variant="small" tone={tone} center accessibilityLiveRegion="polite">
          {message}
        </AppText>
        <View style={styles.controls}>
          <Button label="Buka kata" icon="eye-outline" kind="quiet" style={styles.side} onPress={onHint} />
          <View style={styles.micArea}>
            <View style={[styles.wave, { transform: [{ scale: active ? 1 + volume * 0.45 : 0.9 }] }]} />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={active ? 'Hentikan mikrofon' : 'Mulai membaca'}
              onPress={onToggle}
              style={[styles.mic, active && styles.micActive]}
            >
              {mic === 'starting' ? (
                <ActivityIndicator color={palette.onNila} />
              ) : (
                <Icon
                  name={mic === 'correcting' ? 'volume-high' : active ? 'stop' : 'mic'}
                  size={30}
                  color={palette.onNila}
                />
              )}
            </Pressable>
          </View>
          <Button label="Selesai" icon="checkmark" kind="quiet" style={styles.side} onPress={onFinish} />
        </View>
      </View>
    </View>
  );
}

const MIC = 68;

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    bar: { backgroundColor: c.surface, borderTopWidth: 1, borderTopColor: c.line, paddingVertical: space.md },
    inner: {
      width: '100%',
      maxWidth: MAX_CONTENT,
      alignSelf: 'center',
      gap: space.sm,
      paddingHorizontal: space.sm,
    },
    controls: { flexDirection: 'row', alignItems: 'center' },
    side: { flex: 1, paddingHorizontal: space.xs },
    micArea: { width: 104, height: 92, alignItems: 'center', justifyContent: 'center' },
    wave: {
      position: 'absolute',
      width: MIC,
      height: MIC,
      borderRadius: MIC / 2,
      backgroundColor: c.nilaSoft,
    },
    mic: {
      width: MIC,
      height: MIC,
      borderRadius: MIC / 2,
      backgroundColor: c.nila,
      alignItems: 'center',
      justifyContent: 'center',
    },
    micActive: { backgroundColor: c.secang },
  }),
);
