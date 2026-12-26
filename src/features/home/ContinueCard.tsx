import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { ArabicText } from '../../components/ArabicText';
import { Card } from '../../components/Card';
import { Icon } from '../../components/Icon';
import { IconBadge } from '../../components/IconTile';
import { ProgressBar } from '../../components/ProgressBar';
import { pageOf } from '../../domain/quran/mushaf';
import { sameAyah } from '../../domain/quran/refs';
import { getSurah } from '../../domain/quran/surahs';
import type { AyahRef } from '../../domain/quran/types';
import { useReading } from '../../stores/reading';
import { space, usePalette } from '../../theme';

const open = (ref: AyahRef) =>
  router.push({ pathname: '/surah/[id]', params: { id: ref.surah, ayat: ref.ayah } });

/** Melanjutkan bacaan: yang ditandai sendiri didahulukan, lalu yang tercatat otomatis. */
export function ContinueCard() {
  const palette = usePalette();
  const mark = useReading((s) => s.mark);
  const lastRead = useReading((s) => s.lastRead);
  const ref = mark ?? lastRead ?? { surah: 1, ayah: 1 };
  const started = mark !== null || lastRead !== null;
  const surah = getSurah(ref.surah);
  return (
    <Card>
      <Pressable
        accessibilityRole="button"
        onPress={() => open(ref)}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      >
        <IconBadge icon={mark ? 'flag' : 'book'} tint="kunyit" size={48} />
        <View style={styles.text}>
          <AppText variant="small" tone="muted">
            {mark ? 'Tanda terakhir dibaca' : started ? 'Terakhir dibuka' : 'Mulai membaca'}
          </AppText>
          <AppText variant="title">{surah.name}</AppText>
          <AppText variant="small" tone="muted">
            Ayat {ref.ayah}, halaman {pageOf(ref)}
          </AppText>
        </View>
        <ArabicText size={24} color={palette.nila}>
          {surah.arabic}
        </ArabicText>
        <Icon name="chevron-forward" size={18} color={palette.muted} />
      </Pressable>
      <ProgressBar value={ref.ayah / surah.ayahCount} label={`Kemajuan surah ${surah.name}`} />
      {mark && lastRead && !sameAyah(mark, lastRead) && (
        <Pressable accessibilityRole="button" onPress={() => open(lastRead)} style={styles.second}>
          <AppText variant="small" tone="nila">
            Terakhir dibuka: {getSurah(lastRead.surah).name} ayat {lastRead.ayah}
          </AppText>
        </Pressable>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  pressed: { opacity: 0.6 },
  text: { flex: 1 },
  second: { minHeight: 36, justifyContent: 'center' },
});
