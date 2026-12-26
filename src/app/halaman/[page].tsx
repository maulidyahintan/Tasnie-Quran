import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, StyleSheet, useWindowDimensions, View, type LayoutChangeEvent } from 'react-native';
import { Button, IconButton } from '../../components/Button';
import { Screen } from '../../components/Screen';
import { juzOf } from '../../domain/quran/juz';
import { pageOf, pageRange, TOTAL_PAGES } from '../../domain/quran/mushaf';
import { getAyah } from '../../domain/quran/repository';
import { getSurah } from '../../domain/quran/surahs';
import type { Ayah, AyahRef } from '../../domain/quran/types';
import { AyahSheet } from '../../features/ayah/AyahSheet';
import { DisplaySheet } from '../../features/reader/DisplaySheet';
import { MushafPage } from '../../features/reader/MushafPage';
import { PlayerBar } from '../../features/reader/PlayerBar';
import { useNumberParam } from '../../hooks/useNumberParam';
import { playPage } from '../../services/audio/playlist';
import { usePlayer } from '../../stores/player';
import { useReading } from '../../stores/reading';
import { useSettings } from '../../stores/settings';
import { space } from '../../theme';

const PAGES = Array.from({ length: TOTAL_PAGES }, (_, i) => i + 1);
const VIEWABILITY = { itemVisiblePercentThreshold: 60 };

export default function MushafScreen() {
  const initial = useNumberParam('page', 1, TOTAL_PAGES);
  const { width } = useWindowDimensions();
  const [height, setHeight] = useState(0);
  const [page, setPage] = useState(initial);
  const [display, setDisplay] = useState(false);
  const [opened, setOpened] = useState<Ayah | null>(null);
  const pageRef = useRef(initial);
  const khatam = useReading((s) => s.khatam);
  const finishPage = useReading((s) => s.finishPage);
  const list = useRef<FlatList<number>>(null);
  const showTajweed = useSettings((s) => s.showTajweed);
  const current = usePlayer((s) => s.current);

  const goTo = useCallback((target: number, animated = true) => {
    if (target < 1 || target > TOTAL_PAGES) return;
    list.current?.scrollToIndex({ index: target - 1, animated });
  }, []);

  // Halaman berpindah sendiri saat qori sampai di halaman berikutnya.
  const playingPage = current ? pageOf(current) : null;
  useEffect(() => {
    if (playingPage !== null && playingPage !== pageRef.current) goTo(playingPage);
  }, [goTo, playingPage]);

  useEffect(() => {
    return () => useReading.getState().setLastRead(pageRange(pageRef.current).from);
  }, []);

  const onViewable = useCallback(({ viewableItems }: { viewableItems: { item: number }[] }) => {
    const item = viewableItems[0]?.item;
    if (!item) return;
    pageRef.current = item;
    setPage(item);
  }, []);

  const openAyah = useCallback((ref: AyahRef) => setOpened(getAyah(ref)), []);

  const renderItem = useCallback(
    ({ item }: { item: number }) => (
      <MushafPage
        page={item}
        width={width}
        height={height}
        current={playingPage === item ? current : null}
        showTajweed={showTajweed}
        onPressAyah={openAyah}
      />
    ),
    [current, height, openAyah, playingPage, showTajweed, width],
  );

  const layout = useMemo(
    () => (_: unknown, index: number) => ({ length: width, offset: width * index, index }),
    [width],
  );
  const { from } = pageRange(page);

  return (
    <Screen
      title={`Halaman ${page}`}
      subtitle={`${getSurah(from.surah).name}, juz ${juzOf(from)}`}
      scroll={false}
      footer={
        <>
          {khatam && khatam.page < page && (
            <Button
              label={`Selesai sampai halaman ${page}`}
              icon="checkmark"
              kind="secondary"
              style={styles.finish}
              onPress={() => finishPage(page)}
            />
          )}
          <PlayerBar />
        </>
      }
      actions={
        <>
          <IconButton icon="play-outline" label="Putar halaman ini" onPress={() => playPage(from)} />
          <IconButton
            icon="list-outline"
            label="Tampilan per ayat"
            onPress={() =>
              router.replace({ pathname: '/surah/[id]', params: { id: from.surah, ayat: from.ayah } })
            }
          />
          <IconButton icon="text-outline" label="Atur tampilan" onPress={() => setDisplay(true)} />
        </>
      }
    >
      <View style={styles.fill} onLayout={(e: LayoutChangeEvent) => setHeight(e.nativeEvent.layout.height)}>
        {height > 0 && (
          <FlatList
            ref={list}
            // Dibalik karena mushaf dibuka dari kanan ke kiri.
            inverted
            horizontal
            pagingEnabled
            data={PAGES}
            keyExtractor={String}
            renderItem={renderItem}
            getItemLayout={layout}
            initialScrollIndex={initial - 1}
            initialNumToRender={1}
            maxToRenderPerBatch={1}
            windowSize={3}
            showsHorizontalScrollIndicator={false}
            onViewableItemsChanged={onViewable}
            viewabilityConfig={VIEWABILITY}
          />
        )}
      </View>
      <AyahSheet ayah={opened} onClose={() => setOpened(null)} onPlay={playPage} />
      <DisplaySheet visible={display} onClose={() => setDisplay(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  finish: { margin: space.sm, minHeight: 44, alignSelf: 'center' },
});
