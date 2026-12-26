import { memo, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { resolveExample } from '../content/examples';
import type { Example } from '../content/types';
import { getAyah } from '../domain/quran/repository';
import { getSurah } from '../domain/quran/surahs';
import { wordAnnotations } from '../domain/quran/tajweed';
import { playAyah, playWord } from '../services/audio/cue';
import { useSettings } from '../stores/settings';
import { makeStyles, radius, space, usePalette } from '../theme';
import { AppText } from './AppText';
import { ArabicText } from './ArabicText';
import { Icon } from './Icon';

/** Contoh kata dari mushaf. Disentuh: kata (atau ayatnya) dibacakan. */
export const ExampleChip = memo(function ExampleChip({ example }: { example: Example }) {
  const styles = useStyles();
  const palette = usePalette();
  const reciterId = useSettings((s) => s.reciterId);
  const [playing, setPlaying] = useState(false);

  const { text, tajweed, resolved } = useMemo(() => {
    const found = resolveExample(example);
    const ayah = getAyah(example);
    const annotations: number[] = [];
    let offset = 0;
    for (let i = 0; i < found.wordCount; i++) {
      const word = found.wordIndex + i;
      const own = wordAnnotations(ayah.words, ayah.tajweed, word);
      for (let a = 0; a < own.length; a += 3)
        annotations.push(own[a], own[a + 1] + offset, own[a + 2] + offset);
      offset += ayah.words[word].length + 1;
    }
    return { text: found.text, tajweed: annotations, resolved: found };
  }, [example]);

  const play = async () => {
    setPlaying(true);
    // Hukum antarkata baru terdengar bila ayatnya dibaca utuh.
    if (resolved.wordCount === 1) await playWord(reciterId, example, resolved.wordIndex);
    else await playAyah(reciterId, example);
    setPlaying(false);
  };

  const place = `${getSurah(example.surah).name} ${example.ayah}`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Putar contoh dari ${place}`}
      onPress={play}
      style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
    >
      <ArabicText size={26} center tajweed={tajweed}>
        {text}
      </ArabicText>
      <View style={styles.meta}>
        {playing ? (
          <ActivityIndicator size="small" color={palette.nila} />
        ) : (
          <Icon name="volume-medium" size={16} color={palette.nila} />
        )}
        <AppText variant="small" tone="muted">
          {place}
        </AppText>
      </View>
      {example.note ? (
        <AppText variant="small" tone="kunyit" center>
          {example.note}
        </AppText>
      ) : null}
    </Pressable>
  );
});

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    chip: {
      minWidth: 104,
      paddingHorizontal: space.md,
      paddingBottom: space.sm,
      borderRadius: radius.md,
      backgroundColor: c.mushaf,
      borderWidth: 1,
      borderColor: c.line,
      alignItems: 'center',
    },
    pressed: { opacity: 0.6 },
    meta: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: 20, marginTop: space.sm },
  }),
);
