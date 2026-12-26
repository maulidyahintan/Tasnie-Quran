import { FlashList } from '@shopify/flash-list';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../components/AppText';
import { ArabicText } from '../components/ArabicText';
import { AyahBadge } from '../components/AyahBadge';
import { Row } from '../components/Row';
import { SearchField } from '../components/SearchField';
import { Sheet } from '../components/Sheet';
import { searchSurahs } from '../domain/quran/search';
import { SURAHS } from '../domain/quran/surahs';
import type { Surah } from '../domain/quran/types';
import { makeStyles, space, usePalette } from '../theme';

interface Props {
  title: string;
  visible: boolean;
  onClose: () => void;
  onPick: (surah: number) => void;
}

/** Dari An-Nas ke atas, karena kebanyakan hafalan dimulai dari surah pendek. */
const FROM_LAST: readonly Surah[] = [...SURAHS].reverse();

export function SurahPicker({ title, visible, onClose, onPick }: Props) {
  return (
    <Sheet title={title} visible={visible} onClose={onClose} scroll={false}>
      <Picker onPick={onPick} />
    </Sheet>
  );
}

/** Terpisah supaya pencarian kembali kosong setiap kali dibuka. */
function Picker({ onPick }: { onPick: (surah: number) => void }) {
  const styles = useStyles();
  const palette = usePalette();
  const [query, setQuery] = useState('');
  const surahs = useMemo(() => (query.trim() === '' ? FROM_LAST : searchSurahs(query)), [query]);
  return (
    <>
      <View style={styles.search}>
        <SearchField value={query} onChange={setQuery} placeholder="Cari surah" />
      </View>
      <FlashList
        data={surahs}
        keyExtractor={(item) => String(item.number)}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Row
              title={item.name}
              detail={`${item.ayahCount} ayat`}
              left={<AyahBadge number={item.number} />}
              right={
                <ArabicText size={21} color={palette.nila}>
                  {item.arabic}
                </ArabicText>
              }
              onPress={() => onPick(item.number)}
            />
          </View>
        )}
        ListEmptyComponent={
          <AppText tone="muted" center style={styles.empty}>
            Tidak ada surah dengan nama itu.
          </AppText>
        }
      />
    </>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    search: { paddingHorizontal: space.lg, paddingBottom: space.sm },
    item: {
      paddingHorizontal: space.lg,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: c.line,
    },
    empty: { padding: space.xl },
  }),
);
