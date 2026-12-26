import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { IconButton } from '../../components/Button';
import { getReciter } from '../../content/reciters';
import { formatRepeat } from '../../domain/playback/queue';
import { getSurah } from '../../domain/quran/surahs';
import { murattal } from '../../services/audio/murattal';
import { usePlayer } from '../../stores/player';
import { useSettings } from '../../stores/settings';
import { makeStyles, MAX_CONTENT, space, usePalette } from '../../theme';
import { RepeatSheet } from './RepeatSheet';

/** Bilah pemutar. Tidak tampil saat tidak ada yang diputar. */
export function PlayerBar() {
  const styles = useStyles();
  const palette = usePalette();
  const { status, current, ayahPass } = usePlayer();
  const repeatAyah = useSettings((s) => s.repeatAyah);
  const reciterId = useSettings((s) => s.reciterId);
  const [sheet, setSheet] = useState(false);

  if (status === 'idle' || !current) return null;
  const playing = status === 'playing' || status === 'loading';
  return (
    <View style={styles.bar}>
      <View style={styles.inner}>
        <View style={styles.text}>
          <AppText variant="label" numberOfLines={1}>
            {getSurah(current.surah).name} ayat {current.ayah}
          </AppText>
          <AppText variant="small" tone={status === 'error' ? 'secang' : 'muted'} numberOfLines={1}>
            {describe(status, getReciter(reciterId).name, ayahPass, repeatAyah)}
          </AppText>
        </View>
        <IconButton
          icon="repeat"
          label="Atur ulangan dan qori"
          active={repeatAyah > 1}
          onPress={() => setSheet(true)}
        />
        <IconButton icon="play-skip-back" label="Ayat sebelumnya" onPress={() => murattal.skip(-1)} />
        <IconButton
          icon={status === 'error' ? 'refresh-circle' : playing ? 'pause-circle' : 'play-circle'}
          size={44}
          color={palette.nila}
          label={status === 'error' ? 'Coba lagi' : playing ? 'Jeda' : 'Lanjutkan'}
          onPress={() => murattal.toggle()}
        />
        <IconButton icon="play-skip-forward" label="Ayat berikutnya" onPress={() => murattal.skip(1)} />
        <IconButton icon="close" label="Hentikan" onPress={() => murattal.stop()} />
      </View>
      <RepeatSheet visible={sheet} onClose={() => setSheet(false)} />
    </View>
  );
}

function describe(status: string, reciter: string, pass: number, repeat: number): string {
  if (status === 'error') return 'Audio gagal dimuat. Periksa internet.';
  if (repeat === 1) return reciter;
  if (repeat === Infinity) return `Ulangan ke-${pass}, terus diulang`;
  return `Ulangan ${pass} dari ${formatRepeat(repeat).replace('\u00D7', '')}`;
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    bar: { backgroundColor: c.surface, borderTopWidth: 1, borderTopColor: c.line, paddingVertical: 4 },
    inner: {
      width: '100%',
      maxWidth: MAX_CONTENT,
      alignSelf: 'center',
      flexDirection: 'row',
      alignItems: 'center',
      paddingLeft: space.lg,
      paddingVertical: space.xs,
    },
    text: { flex: 1 },
  }),
);
