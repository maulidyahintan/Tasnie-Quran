import { FlashList, type FlashListRef } from '@shopify/flash-list';
import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { AppText } from '../../components/AppText';
import { ArabicText } from '../../components/ArabicText';
import { Button, IconButton } from '../../components/Button';
import { Screen } from '../../components/Screen';
import { Sky } from '../../components/Sky';
import { skyPhase } from '../../domain/prayer/times';
import { juzOf } from '../../domain/quran/juz';
import { pageOf } from '../../domain/quran/mushaf';
import { BASMALAH, getAyahs, hasOpeningBasmalah } from '../../domain/quran/repository';
import { getSurah } from '../../domain/quran/surahs';
import type { Ayah, AyahRef } from '../../domain/quran/types';
import { AyahSheet } from '../../features/ayah/AyahSheet';
import { AyahRow } from '../../features/reader/AyahRow';
import { DisplaySheet } from '../../features/reader/DisplaySheet';
import { DownloadButton } from '../../features/reader/DownloadButton';
import { PlayerBar } from '../../features/reader/PlayerBar';
import { useNumberParam } from '../../hooks/useNumberParam';
import { playSurah } from '../../services/audio/playlist';
import { usePlayer } from '../../stores/player';
import { useReading } from '../../stores/reading';
import { useSettings } from '../../stores/settings';
import { onSky, radius, space } from '../../theme';

export default function SurahScreen() {
  const number = useNumberParam('id', 1, 114);
  const start = useNumberParam('ayat', 1, getSurah(number).ayahCount);
  // `key` memastikan daftar, posisi gulir, dan catatan baca dimulai baru untuk tiap surah.
  return <SurahReader key={`${number}-${start}`} number={number} start={start} />;
}

function SurahReader({ number, start }: { number: number; start: number }) {
  const surah = getSurah(number);
  const ayahs = useMemo(() => getAyahs(number), [number]);
  const list = useRef<FlashListRef<Ayah>>(null);
  const visibleAyah = useRef(start);
  const [display, setDisplay] = useState(false);

  const [opened, setOpened] = useState<Ayah | null>(null);
  const settings = useSettings(
    useShallow((s) => ({
      arabicSize: s.arabicSize,
      textSize: s.textSize,
      showTranslation: s.showTranslation,
      showLatin: s.showLatin,
      showTajweed: s.showTajweed,
    })),
  );
  const activeAyah = usePlayer((s) => (s.current?.surah === number ? s.current.ayah : null));

  const play = useCallback((ayah: AyahRef) => playSurah(ayah.surah, ayah.ayah), []);

  // Daftar mengikuti ayat yang sedang dibaca qori.
  useEffect(() => {
    if (activeAyah === null) return;
    void list.current?.scrollToIndex({ index: activeAyah - 1, animated: true, viewPosition: 0.2 });
  }, [activeAyah]);

  // Posisi baca disimpan saat meninggalkan layar, bukan di setiap guliran.
  useEffect(() => {
    return () => useReading.getState().setLastRead({ surah: number, ayah: visibleAyah.current });
  }, [number]);

  const onViewable = useCallback(({ viewableItems }: { viewableItems: { item: Ayah }[] }) => {
    if (viewableItems.length > 0) visibleAyah.current = viewableItems[0].item.ayah;
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: Ayah }) => (
      <AyahRow
        ayah={item}
        active={item.ayah === activeAyah}
        display={settings}
        onPlay={play}
        onMore={setOpened}
      />
    ),
    [activeAyah, play, settings],
  );

  return (
    <Screen
      title={surah.name}
      subtitle={`Juz ${juzOf({ surah: number, ayah: start })}`}
      scroll={false}
      footer={<PlayerBar />}
      actions={
        <>
          <IconButton
            icon="reader-outline"
            label="Tampilan halaman mushaf"
            onPress={() =>
              router.replace({
                pathname: '/halaman/[page]',
                params: { page: pageOf({ surah: number, ayah: visibleAyah.current }) },
              })
            }
          />
          <IconButton icon="text-outline" label="Atur tampilan" onPress={() => setDisplay(true)} />
        </>
      }
    >
      <FlashList
        ref={list}
        data={ayahs}
        extraData={renderItem}
        renderItem={renderItem}
        keyExtractor={(item) => String(item.ayah)}
        initialScrollIndex={start > 1 ? start - 1 : undefined}
        onViewableItemsChanged={onViewable}
        ListHeaderComponent={<Header surah={number} />}
        ListFooterComponent={<Footer surah={number} />}
      />
      <AyahSheet ayah={opened} onClose={() => setOpened(null)} onPlay={play} />
      <DisplaySheet visible={display} onClose={() => setDisplay(false)} />
    </Screen>
  );
}

function Header({ surah }: { surah: number }) {
  const { arabic, meaning, ayahCount, revelation } = getSurah(surah);
  const place = useSettings((s) => s.place);
  const [phase] = useState(() => skyPhase(place, new Date()));
  return (
    <View style={styles.header}>
      <Sky phase={phase} scenery={false} style={styles.banner}>
        <ArabicText size={38} center color={onSky.text}>
          {arabic}
        </ArabicText>
        <AppText variant="heading" tone="skyGold" center>
          {meaning}
        </AppText>
        <AppText variant="small" tone="skySoft" center>
          {ayahCount} ayat, turun di {revelation === 'Makkiyah' ? 'Makkah' : 'Madinah'}
        </AppText>
      </Sky>
      <View style={styles.actions}>
        <Button label="Dengarkan" icon="play" style={styles.grow} onPress={() => playSurah(surah)} />
        <Button
          label="Hafalkan"
          icon="mic"
          kind="secondary"
          style={styles.grow}
          onPress={() => router.push({ pathname: '/hafalan/atur', params: { surah } })}
        />
        <DownloadButton surah={surah} />
      </View>
      {hasOpeningBasmalah(surah) && (
        <ArabicText center size={28}>
          {BASMALAH()}
        </ArabicText>
      )}
    </View>
  );
}

function Footer({ surah }: { surah: number }) {
  if (surah === 114) {
    return (
      <AppText tone="muted" center style={styles.footer}>
        Akhir mushaf. Semoga Allah menerima bacaan kita.
      </AppText>
    );
  }
  return (
    <View style={styles.footer}>
      <Button
        kind="secondary"
        label={`Lanjut ke ${getSurah(surah + 1).name}`}
        onPress={() => router.replace({ pathname: '/surah/[id]', params: { id: surah + 1 } })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: space.lg, gap: space.sm, width: '100%', maxWidth: 720, alignSelf: 'center' },
  banner: { borderRadius: radius.lg, paddingVertical: space.lg, paddingHorizontal: space.lg },
  actions: { flexDirection: 'row', gap: space.sm },
  grow: { flex: 1 },
  footer: { padding: space.xl },
});
