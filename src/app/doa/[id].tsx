import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { ArabicText } from '../../components/ArabicText';
import { IconButton } from '../../components/Button';
import { Card } from '../../components/Card';
import { Icon } from '../../components/Icon';
import { ProgressBar } from '../../components/ProgressBar';
import { Screen } from '../../components/Screen';
import { doaArabic, doaMeaning, getDoaCollection, type Doa } from '../../content/doa';
import { useToday } from '../../hooks/useToday';
import { copyText } from '../../services/share';
import { useSettings } from '../../stores/settings';
import { useWorship } from '../../stores/worship';
import { makeStyles, radius, space, usePalette } from '../../theme';

/** Kumpulan yang dibaca berurutan setiap hari, jadi hitungannya dicatat. */
const COUNTED = new Set(['pagi', 'petang', 'setelah-shalat']);

const keyOf = (collection: string, doa: Doa): string => `${collection}/${doa.id}`;

export default function DoaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const collection = getDoaCollection(id);
  const today = useToday();
  const counts = useWorship((s) => (s.dzikirDay === today ? s.dzikir : EMPTY));
  const resetDzikir = useWorship((s) => s.resetDzikir);
  if (!collection) return <Redirect href="/ibadah" />;

  const counted = COUNTED.has(collection.id);
  const finished = collection.items.filter(
    (doa) => (counts[keyOf(collection.id, doa)] ?? 0) >= (doa.count ?? 1),
  ).length;
  return (
    <Screen
      title={collection.title}
      subtitle={counted ? `${finished} dari ${collection.items.length} selesai hari ini` : collection.summary}
      actions={
        counted &&
        finished > 0 && (
          <IconButton
            icon="refresh"
            label="Mulai hitungan dari awal"
            onPress={() => resetDzikir(`${collection.id}/`)}
          />
        )
      }
    >
      {counted && <ProgressBar value={finished / collection.items.length} label="Kemajuan dzikir" />}
      <AppText tone="muted" style={styles.intro}>
        {collection.intro}
      </AppText>
      <View style={styles.list}>
        {collection.items.map((doa) => (
          <DoaCard
            key={doa.id}
            doa={doa}
            counterKey={counted ? keyOf(collection.id, doa) : null}
            today={today}
          />
        ))}
      </View>
    </Screen>
  );
}

const EMPTY: Readonly<Record<string, number>> = {};

function DoaCard({ doa, counterKey, today }: { doa: Doa; counterKey: string | null; today: number }) {
  const palette = usePalette();
  const arabicSize = useSettings((s) => s.arabicSize);
  const textSize = useSettings((s) => s.textSize);
  const arabic = useMemo(() => doaArabic(doa), [doa]);
  const meaning = doaMeaning(doa);
  const first = doa.ayahs?.[0];
  return (
    <Card>
      <View style={styles.head}>
        <AppText variant="title" style={styles.title}>
          {doa.title}
        </AppText>
        <IconButton
          icon="copy-outline"
          label={`Salin ${doa.title}`}
          size={20}
          color={palette.muted}
          onPress={() => void copyText([arabic, meaning, doa.source].filter(Boolean).join('\n\n'))}
        />
      </View>
      {arabic && <ArabicText size={Math.min(34, arabicSize)}>{arabic}</ArabicText>}
      <AppText style={{ fontSize: textSize, lineHeight: textSize * 1.55 }}>{meaning}</AppText>
      {doa.note && (
        <AppText variant="small" tone="kunyit">
          {doa.note}
        </AppText>
      )}
      <View style={styles.foot}>
        <Pressable
          disabled={!first}
          accessibilityRole={first ? 'link' : undefined}
          onPress={() =>
            first && router.push({ pathname: '/surah/[id]', params: { id: first.surah, ayat: first.ayah } })
          }
          style={styles.title}
        >
          <AppText variant="small" tone={first ? 'nila' : 'muted'}>
            {doa.source}
          </AppText>
        </Pressable>
        {counterKey && (
          <Counter counterKey={counterKey} goal={doa.count ?? 1} title={doa.title} today={today} />
        )}
      </View>
    </Card>
  );
}

interface CounterProps {
  counterKey: string;
  goal: number;
  title: string;
  today: number;
}

function Counter({ counterKey, goal, title, today }: CounterProps) {
  const counterStyles = useCounterStyles();
  const palette = usePalette();
  const value = useWorship((s) => (s.dzikirDay === today ? (s.dzikir[counterKey] ?? 0) : 0));
  const countDzikir = useWorship((s) => s.countDzikir);
  const done = value >= goal;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={done ? `${title} selesai` : `Hitung ${title}, ${value} dari ${goal}`}
      disabled={done}
      onPress={() => countDzikir(counterKey, goal, today)}
      style={({ pressed }) => [
        counterStyles.button,
        done && counterStyles.done,
        pressed && counterStyles.pressed,
      ]}
    >
      {done ? (
        <Icon name="checkmark" size={26} color={palette.daun} />
      ) : (
        <AppText variant="label" tone="onNila">
          {goal === 1 ? 'Selesai' : `${value} / ${goal}`}
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  intro: { marginVertical: space.md },
  list: { gap: space.md },
  head: { flexDirection: 'row', alignItems: 'center' },
  title: { flex: 1 },
  foot: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.xs },
});

const useCounterStyles = makeStyles((c) =>
  StyleSheet.create({
    button: {
      minWidth: 92,
      height: 52,
      paddingHorizontal: space.md,
      borderRadius: radius.pill,
      backgroundColor: c.nila,
      alignItems: 'center',
      justifyContent: 'center',
    },
    done: { backgroundColor: c.daunSoft },
    pressed: { opacity: 0.6 },
  }),
);
