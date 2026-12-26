import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../components/AppText';
import { ArabicText } from '../components/ArabicText';
import { IconButton } from '../components/Button';
import { Card } from '../components/Card';
import { Choice } from '../components/Choice';
import { Icon } from '../components/Icon';
import { Screen } from '../components/Screen';
import { fromIndex } from '../domain/quran/refs';
import { getAyah } from '../domain/quran/repository';
import { getSurah } from '../domain/quran/surahs';
import { useReading } from '../stores/reading';
import { makeStyles, MAX_CONTENT, radius, space, usePalette } from '../theme';

type Tab = 'ayat' | 'catatan';

const TABS = [
  { value: 'ayat', label: 'Ayat tersimpan' },
  { value: 'catatan', label: 'Catatan' },
] as const;

/** Semua ayat yang disimpan dan diberi catatan. */
export default function SavedScreen() {
  const styles = useStyles();
  const [tab, setTab] = useState<Tab>('ayat');
  const bookmarks = useReading((s) => s.bookmarks);
  const notes = useReading((s) => s.notes);
  const noted = useMemo(
    () =>
      Object.keys(notes)
        .map(Number)
        .sort((a, b) => a - b),
    [notes],
  );
  return (
    <Screen title="Simpanan" scroll={false}>
      <View style={styles.controls}>
        <Choice<Tab> label="Jenis simpanan" items={TABS} value={tab} onChange={setTab} />
      </View>
      <FlashList
        data={tab === 'ayat' ? bookmarks : noted}
        keyExtractor={String}
        renderItem={({ item }) => <SavedAyah index={item} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <AppText variant="title" center>
              {tab === 'ayat' ? 'Belum ada ayat tersimpan' : 'Belum ada catatan'}
            </AppText>
            <AppText tone="muted" center>
              {tab === 'ayat'
                ? 'Sentuh ikon pita di samping ayat mana pun untuk menyimpannya di sini.'
                : 'Sentuh titik tiga di samping ayat, pilih Catatan, lalu tulis pelajaran darinya.'}
            </AppText>
          </View>
        }
      />
    </Screen>
  );
}

function SavedAyah({ index }: { index: number }) {
  const styles = useStyles();
  const palette = usePalette();
  const ayah = getAyah(fromIndex(index));
  const note = useReading((s) => s.notes[index]);
  const bookmarked = useReading((s) => s.bookmarks.includes(index));
  const toggleBookmark = useReading((s) => s.toggleBookmark);
  return (
    <View style={styles.item}>
      <Card>
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            router.push({ pathname: '/surah/[id]', params: { id: ayah.surah, ayat: ayah.ayah } })
          }
          style={({ pressed }) => [styles.body, pressed && styles.pressed]}
        >
          <View style={styles.head}>
            <AppText variant="heading" tone="nila" style={styles.title}>
              {getSurah(ayah.surah).name} ayat {ayah.ayah}
            </AppText>
            <IconButton
              icon={bookmarked ? 'bookmark' : 'bookmark-outline'}
              label={bookmarked ? 'Hapus dari simpanan' : 'Simpan ayat'}
              color={palette.secang}
              onPress={() => toggleBookmark(ayah)}
            />
          </View>
          <ArabicText size={23} numberOfLines={2}>
            {ayah.text}
          </ArabicText>
          <AppText tone="muted" numberOfLines={3}>
            {ayah.translation}
          </AppText>
        </Pressable>
        {note && (
          <View style={styles.note}>
            <Icon name="create-outline" size={16} color={palette.kunyit} />
            <AppText style={styles.title}>{note}</AppText>
          </View>
        )}
      </Card>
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
    },
    item: {
      width: '100%',
      maxWidth: MAX_CONTENT,
      alignSelf: 'center',
      paddingHorizontal: space.lg,
      paddingBottom: space.md,
    },
    body: { gap: space.xs },
    pressed: { opacity: 0.6 },
    head: { flexDirection: 'row', alignItems: 'center', marginTop: -space.sm },
    title: { flex: 1 },
    note: {
      flexDirection: 'row',
      gap: space.sm,
      padding: space.md,
      borderRadius: radius.md,
      backgroundColor: c.kunyitSoft,
    },
    empty: { padding: space.xl, gap: space.sm },
  }),
);
