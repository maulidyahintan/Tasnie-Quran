import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { ArabicText } from '../../../components/ArabicText';
import { ExampleChip } from '../../../components/ExampleChip';
import { Screen } from '../../../components/Screen';
import { Section } from '../../../components/Section';
import { LETTERS } from '../../../content/letters';
import { getTahsinStep, TAHSIN_STEPS } from '../../../content/tahsin';
import { LessonDone } from '../../../features/learn/LessonDone';
import { useStopCueOnLeave } from '../../../hooks/useStopCueOnLeave';
import { makeStyles, radius, space } from '../../../theme';

/** Tanwin fathah ditulis dengan alif, kecuali pada hamzah. */
const FATHATAIN = '\u064B';
const syllable = (glyph: string, mark: string): string =>
  mark === FATHATAIN && glyph !== 'ء' ? `${glyph}${mark}ا` : `${glyph}${mark}`;

export default function TahsinStepScreen() {
  useStopCueOnLeave();
  const styles = useStyles();
  const { id } = useLocalSearchParams<{ id: string }>();
  const step = getTahsinStep(id);
  if (!step) return <Redirect href="/belajar" />;
  const next = TAHSIN_STEPS[TAHSIN_STEPS.indexOf(step) + 1];

  return (
    <Screen title={step.title} subtitle={step.summary}>
      <AppText>{step.text}</AppText>

      {step.drill && (
        <Section title="Baca dari kanan ke kiri">
          <View style={styles.grid}>
            {LETTERS.map((letter) => (
              <View key={letter.id} style={styles.cell} accessibilityLabel={`Latihan huruf ${letter.name}`}>
                <ArabicText size={27} center>
                  {step.drill!.map((mark) => syllable(letter.glyph, mark)).join(' ')}
                </ArabicText>
              </View>
            ))}
          </View>
        </Section>
      )}

      {step.contrast && (
        <Section title="Bedakan bunyinya">
          <View style={styles.grid}>
            {step.contrast.map((pair) => (
              <View key={pair} style={[styles.cell, styles.wide]}>
                <ArabicText size={30} center>
                  {pair}
                </ArabicText>
              </View>
            ))}
          </View>
        </Section>
      )}

      <Section title="Contoh dari Al-Qur'an">
        <View style={styles.examples}>
          {step.words.map((example) => (
            <ExampleChip key={`${example.surah}:${example.ayah}:${example.find}`} example={example} />
          ))}
        </View>
      </Section>

      <Section title="Perhatikan">
        {step.tips.map((tip) => (
          <AppText key={tip}>{tip}</AppText>
        ))}
      </Section>

      <LessonDone
        id={`tahsin-${step.id}`}
        nextLabel={next ? `Selesai, lanjut ke ${next.title}` : 'Selesai, lanjut ke Al-Fatihah'}
        onNext={() =>
          next
            ? router.replace({ pathname: '/belajar/tahsin/[id]', params: { id: next.id } })
            : router.replace('/belajar/fatihah')
        }
      />
    </Screen>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    grid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: space.sm },
    cell: {
      flexGrow: 1,
      minWidth: 104,
      borderRadius: radius.sm,
      borderWidth: 1,
      borderColor: c.line,
      backgroundColor: c.mushaf,
      paddingHorizontal: space.sm,
    },
    wide: { minWidth: 140 },
    examples: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  }),
);
