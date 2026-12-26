import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { ArabicText } from '../../components/ArabicText';
import { Button } from '../../components/Button';
import { Section } from '../../components/Section';
import { getSurah } from '../../domain/quran/surahs';
import {
  accuracyOf,
  scoreByAyah,
  type PassageWord,
  type TrackerState,
} from '../../domain/recitation/tracker';
import { playAyah } from '../../services/audio/cue';
import { useSettings } from '../../stores/settings';
import { makeStyles, radius, space } from '../../theme';

interface Props {
  passage: readonly PassageWord[];
  state: TrackerState;
  onRepeat: () => void;
  onClose: () => void;
}

export function SessionResult({ passage, state, onRepeat, onClose }: Props) {
  const styles = useStyles();
  const reciterId = useSettings((s) => s.reciterId);
  const scores = scoreByAyah(passage, state).filter((score) => score.finished);
  const mistakes = passage.flatMap((word, i) =>
    state.statuses[i] === 'wrong' || state.statuses[i] === 'missed'
      ? [{ word, missed: state.statuses[i] === 'missed' }]
      : [],
  );
  const hints = state.statuses.filter((status) => status === 'hinted').length;
  const accuracy = accuracyOf(state);

  return (
    <View>
      <AppText variant="display">{headline(accuracy, scores.length)}</AppText>
      <AppText tone="muted" style={styles.summary}>
        {summary(scores.length, accuracy, mistakes.length, hints)}
      </AppText>

      {mistakes.length > 0 && (
        <Section title="Kata yang perlu diulang">
          <View style={styles.words}>
            {mistakes.map(({ word, missed }) => (
              <View key={`${word.ref.surah}:${word.ref.ayah}:${word.wordInAyah}`} style={styles.word}>
                <ArabicText size={26} center>
                  {word.text}
                </ArabicText>
                <AppText variant="small" tone="muted" center>
                  {getSurah(word.ref.surah).name} {word.ref.ayah}
                </AppText>
                <AppText variant="small" tone="secang" center>
                  {missed ? 'Terlewat' : 'Keliru'}
                </AppText>
                <Button
                  kind="quiet"
                  icon="volume-medium"
                  label="Dengar ayat"
                  onPress={() => void playAyah(reciterId, word.ref)}
                />
              </View>
            ))}
          </View>
        </Section>
      )}

      <View style={styles.actions}>
        <Button label="Ulangi hafalan ini" icon="refresh" onPress={onRepeat} />
        <Button label="Kembali ke hafalan" kind="secondary" onPress={onClose} />
      </View>
      <AppText variant="small" tone="muted">
        Penilaian ini memeriksa kata, bukan makhraj dan panjang pendeknya. Untuk itu, setorkan juga bacaanmu
        kepada guru.
      </AppText>
    </View>
  );
}

function headline(accuracy: number, ayahs: number): string {
  if (ayahs === 0) return 'Belum ada ayat yang selesai';
  if (accuracy === 100) return 'Masyaallah, lancar semua';
  if (accuracy >= 90) return 'Alhamdulillah, hampir sempurna';
  return 'Ulangi pelan-pelan';
}

function summary(ayahs: number, accuracy: number, mistakes: number, hints: number): string {
  if (ayahs === 0) return 'Selesaikan setidaknya satu ayat agar masuk ke jadwal murojaah.';
  const parts = [`${ayahs} ayat selesai, ${accuracy}% kata tepat.`];
  if (mistakes > 0) parts.push(`${mistakes} kata keliru atau terlewat; ayatnya dijadwalkan lagi besok.`);
  if (hints > 0) parts.push(`${hints} kata dibuka dengan bantuan.`);
  if (mistakes === 0 && hints === 0) parts.push('Jarak murojaah berikutnya diperpanjang.');
  return parts.join(' ');
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    summary: { marginTop: space.sm },
    words: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
    word: {
      minWidth: 140,
      flexGrow: 1,
      paddingTop: space.sm,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: c.line,
      backgroundColor: c.mushaf,
    },
    actions: { gap: space.sm, marginVertical: space.xl },
  }),
);
