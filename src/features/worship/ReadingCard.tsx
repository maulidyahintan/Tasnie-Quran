import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { ArabicText } from '../../components/ArabicText';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Icon } from '../../components/Icon';
import { getSurah } from '../../domain/quran/surahs';
import { formatPassage, type Passage, type PrayerReading } from '../../domain/reading/plan';
import { makeStyles, radius, space, usePalette } from '../../theme';

const openPassage = ({ from }: Passage) =>
  router.push({ pathname: '/surah/[id]', params: { id: from.surah, ayat: from.ayah } });

interface Props {
  reading: PrayerReading;
  title: string;
  /** Jam shalatnya, bila kota sudah dipilih. */
  clock?: string;
  next?: boolean;
  /** Tidak diberikan bila hafalannya belum cukup untuk diganti. */
  onSwap?: () => void;
}

/** Bacaan rakaat pertama dan kedua untuk satu shalat. */
export function ReadingCard({ reading, title, clock, next, onSwap }: Props) {
  const styles = useStyles();
  return (
    <Card style={next ? styles.next : undefined}>
      <View style={styles.head}>
        <AppText variant="title" style={styles.grow}>
          {title}
        </AppText>
        {next && (
          <AppText variant="small" tone="kunyit">
            Berikutnya
          </AppText>
        )}
        {clock && <AppText variant="title">{clock}</AppText>}
      </View>
      {reading.rakaat.map((passage, i) => (
        <PassageRow key={i} rakaat={i + 1} passage={passage} />
      ))}
      {reading.sunnah && (
        <AppText variant="small" tone="kunyit">
          Dibaca Nabi pada Subuh hari Jumat (HR. Al-Bukhari no. 891, Muslim no. 879).
        </AppText>
      )}
      {onSwap && <Button label="Ganti bacaan" icon="shuffle" kind="quiet" onPress={onSwap} />}
    </Card>
  );
}

function PassageRow({ rakaat, passage }: { rakaat: number; passage: Passage }) {
  const styles = useStyles();
  const palette = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Rakaat ${rakaat}, ${formatPassage(passage)}. Buka ayatnya.`}
      onPress={() => openPassage(passage)}
      style={({ pressed }) => [styles.passage, pressed && styles.pressed]}
    >
      <View style={styles.grow}>
        <AppText variant="small" tone="muted">
          Rakaat {rakaat}
        </AppText>
        <AppText variant="heading">{formatPassage(passage)}</AppText>
      </View>
      <ArabicText size={22} color={palette.nila}>
        {getSurah(passage.from.surah).arabic}
      </ArabicText>
      <Icon name="chevron-forward" size={18} color={palette.muted} />
    </Pressable>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    next: { borderWidth: 2, borderColor: c.kunyit },
    head: { flexDirection: 'row', alignItems: 'center', gap: space.md },
    grow: { flex: 1 },
    passage: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.md,
      paddingHorizontal: space.md,
      paddingVertical: space.sm,
      borderRadius: radius.md,
      backgroundColor: c.nilaSoft,
    },
    pressed: { opacity: 0.6 },
  }),
);
