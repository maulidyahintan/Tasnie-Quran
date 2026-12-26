import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { ArabicText } from '../../components/ArabicText';
import { AyahBadge } from '../../components/AyahBadge';
import { IconButton } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { sameAyah, toIndex } from '../../domain/quran/refs';
import type { Ayah } from '../../domain/quran/types';
import { useReading } from '../../stores/reading';
import { makeStyles, MAX_CONTENT, radius, space, usePalette } from '../../theme';

export interface AyahDisplay {
  readonly arabicSize: number;
  readonly textSize: number;
  readonly showTranslation: boolean;
  readonly showLatin: boolean;
  readonly showTajweed: boolean;
}

interface Props {
  ayah: Ayah;
  active: boolean;
  display: AyahDisplay;
  onPlay: (ayah: Ayah) => void;
  onMore: (ayah: Ayah) => void;
}

export const AyahRow = memo(function AyahRow({ ayah, active, display, onPlay, onMore }: Props) {
  const styles = useStyles();
  const palette = usePalette();
  const index = toIndex(ayah);
  const bookmarked = useReading((s) => s.bookmarks.includes(index));
  const marked = useReading((s) => sameAyah(s.mark, ayah));
  const note = useReading((s) => s.notes[index]);
  const toggleBookmark = useReading((s) => s.toggleBookmark);
  const text = { fontSize: display.textSize, lineHeight: display.textSize * 1.6 };
  return (
    <View style={[styles.row, active && styles.active]}>
      <View style={styles.tools}>
        <AyahBadge number={ayah.ayah} filled={active} />
        <View style={styles.marks}>
          {marked && (
            <View style={styles.mark}>
              <Icon name="flag" size={14} color={palette.kunyit} />
              <AppText variant="small" tone="kunyit">
                Terakhir dibaca
              </AppText>
            </View>
          )}
        </View>
        <IconButton
          icon="play-outline"
          label={`Putar mulai ayat ${ayah.ayah}`}
          onPress={() => onPlay(ayah)}
        />
        <IconButton
          icon={bookmarked ? 'bookmark' : 'bookmark-outline'}
          color={bookmarked ? palette.secang : undefined}
          label={bookmarked ? `Hapus simpanan ayat ${ayah.ayah}` : `Simpan ayat ${ayah.ayah}`}
          onPress={() => toggleBookmark(ayah)}
        />
        <IconButton
          icon="ellipsis-horizontal"
          label={`Pilihan ayat ${ayah.ayah}: arti per kata, tafsir, bagikan`}
          onPress={() => onMore(ayah)}
        />
      </View>
      <Pressable onLongPress={() => onMore(ayah)} accessible={false}>
        <ArabicText size={display.arabicSize} tajweed={display.showTajweed ? ayah.tajweed : undefined}>
          {ayah.text}
        </ArabicText>
        {display.showLatin && (
          <AppText tone="nila" style={[styles.translation, text]}>
            {ayah.latin}
          </AppText>
        )}
        {display.showTranslation && (
          <AppText tone="muted" style={[styles.translation, text]}>
            {ayah.translation}
          </AppText>
        )}
      </Pressable>
      {note && (
        <Pressable accessibilityRole="button" onPress={() => onMore(ayah)} style={styles.note}>
          <Icon name="create-outline" size={16} color={palette.kunyit} />
          <AppText variant="small" style={styles.marks}>
            {note}
          </AppText>
        </Pressable>
      )}
    </View>
  );
});

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    row: {
      width: '100%',
      maxWidth: MAX_CONTENT,
      alignSelf: 'center',
      paddingHorizontal: space.lg,
      paddingTop: space.sm,
      paddingBottom: space.lg,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: c.line,
    },
    active: { backgroundColor: c.surface },
    tools: { flexDirection: 'row', alignItems: 'center' },
    marks: { flex: 1 },
    mark: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: 4,
      marginLeft: space.sm,
      paddingHorizontal: space.sm,
      paddingVertical: 3,
      borderRadius: radius.pill,
      backgroundColor: c.kunyitSoft,
    },
    note: {
      flexDirection: 'row',
      gap: space.sm,
      marginTop: space.md,
      padding: space.md,
      borderRadius: radius.md,
      backgroundColor: c.kunyitSoft,
    },
    translation: { marginTop: space.sm },
  }),
);
