import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { ArabicText } from '../../components/ArabicText';
import { ExampleChip } from '../../components/ExampleChip';
import type { Rule } from '../../content/types';
import { makeStyles, space } from '../../theme';

const ARABIC = /[\u0621-\u064A]/;

const isSign = (text: string): boolean => !ARABIC.test(text);

/** Tanda waqaf berukuran kecil dan menggantung tinggi, jadi diperbesar dan diturunkan agar terbaca. */
function WaqfSign({ sign }: { sign: string }) {
  const styles = useStyles();
  return (
    <View style={styles.sign}>
      <ArabicText size={46} center style={styles.signText}>{`\u00A0${sign}\u00A0`}</ArabicText>
    </View>
  );
}

export function RuleCard({ rule }: { rule: Rule }) {
  const styles = useStyles();
  const lettersAreArabic = rule.letters && ARABIC.test(rule.letters[0]);
  return (
    <View style={styles.rule}>
      <View style={styles.heading}>
        <AppText variant="title" style={styles.title}>
          {rule.title}
        </AppText>
        {rule.arabic &&
          (isSign(rule.arabic) ? (
            <WaqfSign sign={rule.arabic} />
          ) : (
            <ArabicText size={20}>{rule.arabic}</ArabicText>
          ))}
      </View>
      {rule.length && (
        <AppText variant="label" tone="kunyit">
          {rule.length}
        </AppText>
      )}
      <AppText>{rule.text}</AppText>
      {rule.letters &&
        (lettersAreArabic ? (
          <ArabicText size={24} center style={styles.letters}>
            {rule.letters}
          </ArabicText>
        ) : (
          <AppText variant="label">{rule.letters}</AppText>
        ))}
      {rule.examples.length > 0 && (
        <View style={styles.examples}>
          {rule.examples.map((example) => (
            <ExampleChip key={`${example.surah}:${example.ayah}:${example.find}`} example={example} />
          ))}
        </View>
      )}
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    rule: {
      paddingVertical: space.lg,
      gap: space.sm,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: c.line,
    },
    heading: { flexDirection: 'row', alignItems: 'center', gap: space.md },
    title: { flex: 1 },
    sign: { width: 84, height: 52, borderRadius: 6, backgroundColor: c.nilaSoft, overflow: 'hidden' },
    signText: { lineHeight: 100, marginTop: 14, color: c.nila },
    letters: {
      backgroundColor: c.nilaSoft,
      borderRadius: 6,
      color: c.nila,
      lineHeight: 46,
      paddingBottom: space.sm,
    },
    examples: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.xs },
  }),
);
