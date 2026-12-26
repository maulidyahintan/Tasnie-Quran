import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Choice } from '../../components/Choice';
import { IconTile, TileGrid } from '../../components/IconTile';
import { Sheet } from '../../components/Sheet';
import { sameAyah, toIndex } from '../../domain/quran/refs';
import { getSurah } from '../../domain/quran/surahs';
import type { Ayah } from '../../domain/quran/types';
import { ayahAsText, canShareImage, copyText, shareText } from '../../services/share';
import { useReading } from '../../stores/reading';
import { space } from '../../theme';
import { TafsirView, TajweedView, WordsView } from './AyahStudy';
import { NoteEditor } from './NoteEditor';
import { ShareImageSheet } from './ShareCard';

type Tab = 'kata' | 'tafsir' | 'tajwid';

const TABS = [
  { value: 'kata', label: 'Per kata' },
  { value: 'tafsir', label: 'Tafsir' },
  { value: 'tajwid', label: 'Tajwid' },
] as const;

interface Props {
  ayah: Ayah | null;
  onClose: () => void;
  onPlay: (ayah: Ayah) => void;
}

/** Semua yang bisa dilakukan pada satu ayat, dalam satu tempat. */
export function AyahSheet({ ayah, onClose, onPlay }: Props) {
  if (!ayah) return null;
  return <Content key={`${ayah.surah}:${ayah.ayah}`} ayah={ayah} onClose={onClose} onPlay={onPlay} />;
}

function Content({ ayah, onClose, onPlay }: Props & { ayah: Ayah }) {
  const [tab, setTab] = useState<Tab>('kata');
  const [notice, setNotice] = useState<string | null>(null);
  const [image, setImage] = useState(false);
  const [editing, setEditing] = useState(false);
  const bookmarked = useReading((s) => s.bookmarks.includes(toIndex(ayah)));
  const marked = useReading((s) => sameAyah(s.mark, ayah));
  const note = useReading((s) => s.notes[toIndex(ayah)]);
  const { toggleBookmark, toggleMark } = useReading.getState();

  const share = async () => {
    try {
      if ((await shareText(ayahAsText(ayah))) === 'copied') setNotice('Ayat disalin, tinggal ditempel');
    } catch {
      // Pengguna menutup lembar berbagi.
    }
  };

  return (
    <Sheet title={`${getSurah(ayah.surah).name} ayat ${ayah.ayah}`} visible onClose={onClose}>
      <TileGrid>
        <IconTile
          icon="play"
          label="Putar"
          onPress={() => {
            onPlay(ayah);
            onClose();
          }}
        />
        <IconTile
          icon={marked ? 'flag' : 'flag-outline'}
          tint="kunyit"
          active={marked}
          label="Terakhir dibaca"
          onPress={() => {
            toggleMark(ayah);
            setNotice(marked ? 'Tanda dilepas' : 'Ditandai. Buka lagi dari Beranda.');
          }}
        />
        <IconTile
          icon={bookmarked ? 'bookmark' : 'bookmark-outline'}
          tint="secang"
          active={bookmarked}
          label="Simpan"
          onPress={() => {
            toggleBookmark(ayah);
            setNotice(bookmarked ? 'Dihapus dari simpanan' : "Tersimpan di Al-Qur'an, bagian Simpanan");
          }}
        />
        <IconTile
          icon="mic"
          tint="daun"
          label="Hafalkan"
          onPress={() => {
            onClose();
            router.push({ pathname: '/hafalan/atur', params: { surah: ayah.surah, dari: ayah.ayah } });
          }}
        />
        <IconTile
          icon="copy-outline"
          label="Salin"
          onPress={() => void copyText(ayahAsText(ayah)).then(() => setNotice('Ayat dan artinya disalin'))}
        />
        <IconTile icon="share-social-outline" label="Bagikan teks" onPress={() => void share()} />
        {canShareImage && (
          <IconTile
            icon="image-outline"
            tint="kunyit"
            label="Bagikan gambar"
            onPress={() => setImage(true)}
          />
        )}
        <IconTile
          icon={note ? 'document-text' : 'create-outline'}
          tint="daun"
          active={editing}
          label="Catatan"
          onPress={() => setEditing((value) => !value)}
        />
      </TileGrid>
      {notice && (
        <AppText variant="small" tone="daun" center accessibilityLiveRegion="polite">
          {notice}
        </AppText>
      )}
      {(editing || note) && <NoteEditor ayah={ayah} />}
      <Choice<Tab> label="Pelajari ayat" items={TABS} value={tab} onChange={setTab} />
      <View style={styles.study}>
        {tab === 'kata' && <WordsView ayah={ayah} />}
        {tab === 'tafsir' && <TafsirView ayah={ayah} />}
        {tab === 'tajwid' && <TajweedView ayah={ayah} onLeave={onClose} />}
      </View>
      {canShareImage && <ShareImageSheet ayah={ayah} visible={image} onClose={() => setImage(false)} />}
    </Sheet>
  );
}

const styles = StyleSheet.create({ study: { minHeight: 180, paddingBottom: space.md } });
