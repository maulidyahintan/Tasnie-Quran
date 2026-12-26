import { FlashList } from '@shopify/flash-list';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Screen } from '../components/Screen';
import { SearchField } from '../components/SearchField';
import { highlight, MIN_QUERY, searchMeaning, type MeaningMatch } from '../domain/quran/meaningSearch';
import { getSurah } from '../domain/quran/surahs';
import { fonts, makeStyles, MAX_CONTENT, space } from '../theme';

const LIMIT = 200;
const DEBOUNCE_MS = 250;
const TOPICS = ['sabar', 'syukur', 'orang tua', 'rezeki', 'ampunan', 'surga', 'sedekah', 'tawakal', 'taubat'];

interface Result {
  query: string;
  matches: readonly MeaningMatch[];
  finished: boolean;
}

export default function SearchScreen() {
  const styles = useStyles();
  const { q } = useLocalSearchParams<{ q?: string }>();
  const [query, setQuery] = useState(q ?? '');
  const trimmed = query.trim();
  const result = useMeaningSearch(trimmed);

  return (
    <Screen title="Cari ayat" subtitle="Dari arti dalam bahasa Indonesia" scroll={false}>
      <View style={styles.controls}>
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="Misalnya sabar, orang tua, rezeki"
          autoFocus={!q}
        />
        {result && (
          <AppText variant="small" tone="muted" accessibilityLiveRegion="polite">
            {describe(result)}
          </AppText>
        )}
      </View>
      {result ? (
        <FlashList
          data={result.matches}
          keyExtractor={(item) => `${item.surah}:${item.ayah}`}
          renderItem={({ item }) => <Match match={item} query={trimmed} />}
          keyboardShouldPersistTaps="handled"
        />
      ) : (
        <View style={[styles.controls, styles.topics]}>
          {TOPICS.map((topic) => (
            <Button key={topic} label={topic} kind="secondary" onPress={() => setQuery(topic)} />
          ))}
        </View>
      )}
    </Screen>
  );
}

const describe = ({ matches, finished }: Result): string => {
  if (!finished) return `Mencari, ${matches.length} ayat ditemukan`;
  if (matches.length === 0) return 'Tidak ditemukan. Coba kata dasar atau kata lain yang semakna.';
  return matches.length >= LIMIT ? `${LIMIT} ayat pertama ditampilkan` : `${matches.length} ayat ditemukan`;
};

/** Menjalankan pencarian sedikit demi sedikit supaya papan ketik tetap lancar. */
function useMeaningSearch(query: string): Result | null {
  const [result, setResult] = useState<Result | null>(null);
  const active = query.length >= MIN_QUERY;
  useEffect(() => {
    if (!active) return;
    const steps = searchMeaning(query, LIMIT);
    let timer: ReturnType<typeof setTimeout>;
    const run = () => {
      const step = steps.next();
      if (step.done) {
        setResult((current) => current && { ...current, finished: true });
        return;
      }
      setResult({ query, matches: step.value, finished: false });
      timer = setTimeout(run, 0);
    };
    timer = setTimeout(run, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [active, query]);
  return active ? result : null;
}

function Match({ match, query }: { match: MeaningMatch; query: string }) {
  const styles = useStyles();
  return (
    <View style={styles.item}>
      <Pressable
        accessibilityRole="button"
        onPress={() =>
          router.push({ pathname: '/surah/[id]', params: { id: match.surah, ayat: match.ayah } })
        }
        style={({ pressed }) => pressed && styles.pressed}
      >
        <Card>
          <AppText variant="label" tone="nila">
            {getSurah(match.surah).name} ayat {match.ayah}
          </AppText>
          <AppText>
            {highlight(match.translation, query).map(([text, hit], i) =>
              hit ? (
                <AppText key={i} style={styles.hit}>
                  {text}
                </AppText>
              ) : (
                text
              ),
            )}
          </AppText>
        </Card>
      </Pressable>
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    controls: {
      width: '100%',
      maxWidth: MAX_CONTENT,
      alignSelf: 'center',
      paddingHorizontal: space.lg,
      paddingBottom: space.md,
      gap: space.sm,
    },
    topics: { flexDirection: 'row', flexWrap: 'wrap' },
    item: {
      width: '100%',
      maxWidth: MAX_CONTENT,
      alignSelf: 'center',
      paddingHorizontal: space.lg,
      paddingBottom: space.md,
    },
    pressed: { opacity: 0.6 },
    hit: { fontFamily: fonts.bold, color: c.kunyit, backgroundColor: c.kunyitSoft },
  }),
);
