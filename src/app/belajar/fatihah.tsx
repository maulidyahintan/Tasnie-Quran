import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { ArabicText } from '../../components/ArabicText';
import { Button } from '../../components/Button';
import { ExampleChip } from '../../components/ExampleChip';
import { Screen } from '../../components/Screen';
import { FATIHAH_NOTES } from '../../content/tahsin';
import { ex } from '../../content/types';
import { getAyahs } from '../../domain/quran/repository';
import { LessonDone } from '../../features/learn/LessonDone';
import { useStopCueOnLeave } from '../../hooks/useStopCueOnLeave';
import { playAyah } from '../../services/audio/cue';
import { useSettings } from '../../stores/settings';
import { makeStyles, space } from '../../theme';

const NOTES = FATIHAH_NOTES.map((note) => ({ ...note, example: ex(1, note.ayah, note.find) }));

export default function FatihahScreen() {
  useStopCueOnLeave();
  const styles = useStyles();
  const reciterId = useSettings((s) => s.reciterId);
  return (
    <Screen title="Memperbaiki Al-Fatihah">
      <AppText>
        Al-Fatihah dibaca di setiap rakaat, jadi perbaikilah lebih dulu. Dengarkan satu ayat, tirukan, lalu
        periksa kata-kata di bawahnya.
      </AppText>
      {getAyahs(1).map((ayah) => (
        <View key={ayah.ayah} style={styles.ayah}>
          <ArabicText size={28} tajweed={ayah.tajweed}>
            {ayah.text}
          </ArabicText>
          <Button
            kind="secondary"
            icon="volume-medium"
            label={`Dengar ayat ${ayah.ayah}`}
            onPress={() => void playAyah(reciterId, ayah)}
          />
          {NOTES.filter((note) => note.ayah === ayah.ayah).map((note) => (
            <View key={note.find} style={styles.note}>
              <AppText style={styles.text}>{note.text}</AppText>
              <ExampleChip example={note.example} />
            </View>
          ))}
        </View>
      ))}
      <Button
        label="Baca Al-Fatihah, disimak aplikasi"
        icon="mic"
        kind="secondary"
        style={{ marginTop: space.xl }}
        onPress={() => router.push({ pathname: '/hafalan/sesi', params: { surah: 1, dari: 1, sampai: 7 } })}
      />
      <LessonDone id="fatihah" nextLabel="Selesai" onNext={() => router.dismissTo('/belajar')} />
    </Screen>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    ayah: { paddingVertical: space.lg, gap: space.md, borderBottomWidth: 1, borderBottomColor: c.line },
    note: { flexDirection: 'row', alignItems: 'center', gap: space.md },
    text: { flex: 1 },
  }),
);
