import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { ArabicText } from '../../../components/ArabicText';
import { Button } from '../../../components/Button';
import { ExampleChip } from '../../../components/ExampleChip';
import { Row } from '../../../components/Row';
import { Screen } from '../../../components/Screen';
import { Section } from '../../../components/Section';
import { LETTERS } from '../../../content/letters';
import { getMakhraj } from '../../../content/makhraj';
import { sifatOf } from '../../../content/sifat';
import { MouthDiagram } from '../../../features/learn/MouthDiagram';
import { useStopCueOnLeave } from '../../../hooks/useStopCueOnLeave';
import { space } from '../../../theme';

export default function LetterScreen() {
  useStopCueOnLeave();
  const { id } = useLocalSearchParams<{ id: string }>();
  const index = LETTERS.findIndex((item) => item.id === id);
  if (index < 0) return <Redirect href="/belajar/huruf" />;
  const letter = LETTERS[index];
  const makhraj = getMakhraj(letter.makhraj);
  const open = (target: number) =>
    router.replace({ pathname: '/belajar/huruf/[id]', params: { id: LETTERS[target].id } });

  return (
    <Screen title={letter.name}>
      <View style={styles.top}>
        <ArabicText size={84} center style={styles.glyph}>
          {letter.glyph}
        </ArabicText>
        <ExampleChip example={letter.example} />
      </View>
      <AppText>{letter.tip}</AppText>

      <Section title={`Makhraj: ${makhraj.title.toLowerCase()}`}>
        <AppText tone="muted">{makhraj.text}</AppText>
        <MouthDiagram active={makhraj.id} />
      </Section>

      <Section title="Sifat">
        <View>
          {sifatOf(letter.glyph).map((sifat) => (
            <Row
              key={sifat.id}
              title={`${sifat.name} (${sifat.meaning.toLowerCase()})`}
              detail={sifat.text}
            />
          ))}
        </View>
      </Section>

      <View style={styles.nav}>
        <Button
          label="Sebelumnya"
          kind="secondary"
          style={styles.grow}
          disabled={index === 0}
          onPress={() => open(index - 1)}
        />
        <Button
          label="Berikutnya"
          style={styles.grow}
          disabled={index === LETTERS.length - 1}
          onPress={() => open(index + 1)}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly', marginBottom: space.md },
  glyph: { minWidth: 120, lineHeight: 150 },
  nav: { flexDirection: 'row', gap: space.sm, marginTop: space.xl },
  grow: { flex: 1 },
});
