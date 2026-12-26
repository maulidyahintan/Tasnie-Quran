import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { ArabicText } from '../../components/ArabicText';
import { makeStyles, space } from '../../theme';

/** Tanda waqaf pada mushaf Madinah, sama dengan pelajaran "Waqaf" di menu Belajar. */
const SIGNS: readonly { sign: string; name: string; how: string }[] = [
  { sign: '\u06D8', name: 'Waqaf lazim', how: 'Harus berhenti' },
  { sign: '\u06D7', name: 'Lebih baik berhenti', how: 'Boleh diteruskan' },
  { sign: '\u06DA', name: 'Waqaf jaiz', how: 'Boleh berhenti atau terus' },
  { sign: '\u06D6', name: 'Lebih baik terus', how: 'Boleh berhenti' },
  { sign: '\u06DB', name: "Mu'anaqah", how: 'Berhenti di salah satu tanda saja' },
];

export function WaqfLegend() {
  const styles = useStyles();
  return (
    <View style={styles.list}>
      {SIGNS.map(({ sign, name, how }) => (
        <View key={name} style={styles.item}>
          <View style={styles.box}>
            <ArabicText size={36} center style={styles.sign}>{`\u00A0${sign}\u00A0`}</ArabicText>
          </View>
          <AppText variant="label" style={styles.name}>
            {name}
          </AppText>
          <AppText variant="small" tone="muted" style={styles.name}>
            {how}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    list: { gap: space.sm },
    item: { flexDirection: 'row', alignItems: 'center', gap: space.md },
    box: { width: 44, height: 36, borderRadius: 10, backgroundColor: c.nilaSoft, overflow: 'hidden' },
    sign: { lineHeight: 78, marginTop: 8, color: c.nila },
    name: { flex: 1 },
  }),
);
