import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import { memo, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { ArabicText } from '../../components/ArabicText';
import { AyahBadge } from '../../components/AyahBadge';
import { IconButton } from '../../components/Button';
import { Choice } from '../../components/Choice';
import { IconBadge } from '../../components/IconTile';
import { Row } from '../../components/Row';
import { RowGroup } from '../../components/RowGroup';
import { Screen } from '../../components/Screen';
import { SearchField } from '../../components/SearchField';
import { JUZ_STARTS, juzOf } from '../../domain/quran/juz';
import { MIN_QUERY } from '../../domain/quran/meaningSearch';
import { pageOf, pageRange, TOTAL_PAGES } from '../../domain/quran/mushaf';
import { findPlace, searchSurahs, type Place } from '../../domain/quran/search';
import { getSurah } from '../../domain/quran/surahs';
import type { AyahRef, Surah } from '../../domain/quran/types';
import { PlayerBar } from '../../features/reader/PlayerBar';
import { makeStyles, MAX_CONTENT, space, usePalette } from '../../theme';

type Tab = 'surah' | 'juz' | 'halaman';

const PAGES = Array.from({ length: TOTAL_PAGES }, (_, i) => i + 1);

const TABS = [
  { value: 'surah', label: 'Surah' },
  { value: 'juz', label: 'Juz' },
  { value: 'halaman', label: 'Halaman' },
] as const;

const openAyah = ({ surah, ayah }: AyahRef) =>
  router.push({ pathname: '/surah/[id]', params: { id: surah, ayat: ayah } });

export default function QuranScreen() {
  const styles = useStyles();
  const [tab, setTab] = useState<Tab>('surah');
  const [query, setQuery] = useState('');
  const surahs = useMemo(() => searchSurahs(query), [query]);
  const place = useMemo(() => findPlace(query), [query]);

  const openMeaning = () => router.push({ pathname: '/cari', params: { q: query.trim() } });

  return (
    <Screen
      root
      title="Al-Qur'an"
      scroll={false}
      footer={<PlayerBar />}
      actions={
        <IconButton icon="bookmark-outline" label="Simpanan" onPress={() => router.push('/simpanan')} />
      }
    >
      <View style={styles.controls}>
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="Cari surah, 2:255, atau hal 50"
          onSubmit={() => (place ? openPlace(place) : openMeaning())}
        />
        <Choice<Tab> label="Tampilan daftar" items={TABS} value={tab} onChange={setTab} />
        {place && (
          <RowGroup>
            <Row
              title={describePlace(place)}
              left={<IconBadge icon="navigate" tint="daun" />}
              chevron
              onPress={() => openPlace(place)}
            />
          </RowGroup>
        )}
        {!place && query.trim().length >= MIN_QUERY && (
          <RowGroup>
            <Row
              title={`Cari "${query.trim()}" di arti ayat`}
              left={<IconBadge icon="search" tint="kunyit" />}
              chevron
              onPress={openMeaning}
            />
          </RowGroup>
        )}
      </View>
      {tab === 'surah' && (
        <FlashList
          data={surahs}
          keyExtractor={(item) => String(item.number)}
          renderItem={({ item }) => <SurahRow surah={item} />}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            place ? null : (
              <AppText tone="muted" center style={styles.empty}>
                Tidak ada surah dengan nama itu. Coba ejaan lain, misalnya &quot;yasin&quot;.
              </AppText>
            )
          }
        />
      )}
      {tab === 'juz' && (
        <FlashList
          data={JUZ_STARTS}
          renderItem={({ item, index }) => <JuzRow start={item} juz={index + 1} />}
        />
      )}
      {tab === 'halaman' && (
        <FlashList data={PAGES} keyExtractor={String} renderItem={({ item }) => <PageRow page={item} />} />
      )}
    </Screen>
  );
}

function openPlace(place: Place) {
  if (place.type === 'page') router.push({ pathname: '/halaman/[page]', params: { page: place.page } });
  else openAyah(place.ref);
}

const describePlace = (place: Place): string =>
  place.type === 'page'
    ? `Buka halaman ${place.page}`
    : `Buka ${getSurah(place.ref.surah).name} ayat ${place.ref.ayah}`;

const SurahRow = memo(function SurahRow({ surah }: { surah: Surah }) {
  const styles = useStyles();
  const palette = usePalette();
  return (
    <View style={styles.item}>
      <Row
        title={surah.name}
        detail={`${surah.meaning}, ${surah.ayahCount} ayat, ${surah.revelation}`}
        left={<AyahBadge number={surah.number} />}
        right={
          <ArabicText size={23} color={palette.nila}>
            {surah.arabic}
          </ArabicText>
        }
        onPress={() => openAyah({ surah: surah.number, ayah: 1 })}
      />
    </View>
  );
});

function JuzRow({ start, juz }: { start: AyahRef; juz: number }) {
  const styles = useStyles();
  return (
    <View style={styles.item}>
      <Row
        title={`Juz ${juz}`}
        left={<AyahBadge number={juz} />}
        detail={`${getSurah(start.surah).name} ayat ${start.ayah}, halaman ${pageOf(start)}`}
        chevron
        onPress={() => router.push({ pathname: '/halaman/[page]', params: { page: pageOf(start) } })}
      />
    </View>
  );
}

function PageRow({ page }: { page: number }) {
  const styles = useStyles();
  const { from } = pageRange(page);
  return (
    <View style={styles.item}>
      <Row
        title={`Halaman ${page}`}
        detail={`${getSurah(from.surah).name} ayat ${from.ayah}, juz ${juzOf(from)}`}
        left={<AyahBadge number={page} />}
        chevron
        onPress={() => router.push({ pathname: '/halaman/[page]', params: { page } })}
      />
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
      paddingBottom: space.sm,
      gap: space.sm,
    },
    item: {
      width: '100%',
      maxWidth: MAX_CONTENT,
      alignSelf: 'center',
      paddingHorizontal: space.lg,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: c.line,
    },
    empty: { padding: space.xl },
  }),
);
