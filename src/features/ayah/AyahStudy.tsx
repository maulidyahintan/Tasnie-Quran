import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { ArabicText } from '../../components/ArabicText';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { RULE_INFO } from '../../content/ruleInfo';
import { rulesInAyah } from '../../domain/quran/ayahRules';
import { getTafsir } from '../../domain/quran/repository';
import { RULE_GROUP, wordAnnotations } from '../../domain/quran/tajweed';
import type { Ayah } from '../../domain/quran/types';
import { playWord } from '../../services/audio/cue';
import { loadWordMeanings, type WordMeanings } from '../../services/wordMeaning';
import { useSettings } from '../../stores/settings';
import { makeStyles, radius, space, usePalette } from '../../theme';

/** Kata demi kata beserta artinya. Disentuh: katanya dibacakan. */
export function WordsView({ ayah }: { ayah: Ayah }) {
  const styles = useStyles();
  const palette = usePalette();
  const reciterId = useSettings((s) => s.reciterId);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<WordMeanings | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void loadWordMeanings(ayah, controller.signal).then((value) => {
      if (!controller.signal.aborted) setResult(value);
    });
    return () => controller.abort();
  }, [attempt, ayah]);

  return (
    <View style={styles.stack}>
      <View style={styles.words}>
        {ayah.words.map((word, i) => (
          <Pressable
            key={i}
            accessibilityRole="button"
            accessibilityLabel={`Dengar kata ke-${i + 1}`}
            onPress={() => void playWord(reciterId, ayah, i)}
            style={({ pressed }) => [styles.word, pressed && styles.pressed]}
          >
            <ArabicText size={24} center tajweed={wordAnnotations(ayah.words, ayah.tajweed, i)}>
              {word}
            </ArabicText>
            {result?.kind === 'ready' && (
              <AppText variant="small" tone="muted" center>
                {result.words[i]}
              </AppText>
            )}
          </Pressable>
        ))}
      </View>
      {result === null && <ActivityIndicator color={palette.nila} />}
      {result?.kind === 'offline' && (
        <View style={styles.stack}>
          <AppText variant="small" tone="muted" center>
            Arti per kata belum terunduh. Sambungkan internet sekali, lalu tersimpan di perangkat.
          </AppText>
          <Button
            label="Muat lagi"
            icon="refresh"
            kind="quiet"
            onPress={() => {
              setResult(null);
              setAttempt((n) => n + 1);
            }}
          />
        </View>
      )}
      {result?.kind === 'unavailable' && (
        <AppText variant="small" tone="muted" center>
          Arti per kata untuk ayat ini belum tersedia. Lihat terjemahan lengkap atau tafsirnya.
        </AppText>
      )}
    </View>
  );
}

export function TafsirView({ ayah }: { ayah: Ayah }) {
  const styles = useStyles();
  const size = useSettings((s) => s.textSize);
  return (
    <View style={styles.stack}>
      <AppText style={{ fontSize: size, lineHeight: size * 1.65 }}>{getTafsir(ayah)}</AppText>
      <AppText variant="small" tone="muted">
        Tafsir Ringkas Kementerian Agama RI
      </AppText>
    </View>
  );
}

/** Hukum tajwid yang ada pada ayat ini, dengan tautan ke pelajarannya. */
export function TajweedView({ ayah, onLeave }: { ayah: Ayah; onLeave: () => void }) {
  const styles = useStyles();
  const palette = usePalette();
  const rules = useMemo(() => rulesInAyah(ayah), [ayah]);
  if (rules.length === 0) {
    return (
      <AppText tone="muted" center>
        Ayat ini tidak memuat hukum khusus. Cukup jaga makhraj dan mad 2 harakat.
      </AppText>
    );
  }
  return (
    <View style={styles.stack}>
      {rules.map(({ rule, words }) => {
        const info = RULE_INFO[rule];
        return (
          <Pressable
            key={rule}
            accessibilityRole="button"
            accessibilityHint="Membuka pelajarannya"
            onPress={() => {
              onLeave();
              router.push({ pathname: '/belajar/tajwid/[id]', params: { id: info.lesson } });
            }}
            style={({ pressed }) => [styles.rule, pressed && styles.pressed]}
          >
            <View style={[styles.swatch, { backgroundColor: palette.tajweed[RULE_GROUP[rule]] }]} />
            <View style={styles.ruleText}>
              <AppText variant="heading">{info.name}</AppText>
              <AppText variant="small" tone="muted">
                {info.how}
              </AppText>
              <View style={styles.samples}>
                {words.slice(0, 4).map((i) => (
                  <ArabicText key={i} size={23} tajweed={wordAnnotations(ayah.words, ayah.tajweed, i)}>
                    {ayah.words[i]}
                  </ArabicText>
                ))}
              </View>
            </View>
            <Icon name="chevron-forward" size={18} color={palette.muted} />
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    stack: { gap: space.md },
    words: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: space.sm },
    word: {
      minWidth: 72,
      maxWidth: 150,
      paddingHorizontal: space.md,
      paddingBottom: space.sm,
      borderRadius: radius.md,
      backgroundColor: c.surface,
      alignItems: 'center',
    },
    pressed: { opacity: 0.6 },
    rule: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.md,
      padding: space.md,
      borderRadius: radius.md,
      backgroundColor: c.surface,
    },
    swatch: { width: 6, alignSelf: 'stretch', borderRadius: 3 },
    ruleText: { flex: 1, gap: 2 },
    samples: { flexDirection: 'row-reverse', flexWrap: 'wrap', columnGap: space.lg },
  }),
);
