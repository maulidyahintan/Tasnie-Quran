import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { ArabicText } from '../../components/ArabicText';
import { Screen } from '../../components/Screen';
import { Section } from '../../components/Section';
import { getSifat, lettersOf, PAIRS, UNPAIRED, type SifatId } from '../../content/sifat';
import { makeStyles, space } from '../../theme';

export default function SifatScreen() {
  const styles = useStyles();
  return (
    <Screen title="Sifat huruf">
      <AppText>
        Sifat adalah cara huruf keluar dari makhrajnya. Huruf yang semakhraj dibedakan oleh sifatnya, misalnya
        ta (tipis) dan tha (tebal). Setiap huruf memiliki satu sifat dari tiap pasangan berikut.
      </AppText>
      {PAIRS.map((pair) => (
        <Section key={pair[0]} title={pairTitle(pair)}>
          {pair.map((id) => (
            <SifatItem key={id} id={id} />
          ))}
        </Section>
      ))}
      <Section title="Sifat tanpa lawan">
        {UNPAIRED.map((id) => (
          <SifatItem key={id} id={id} />
        ))}
      </Section>
      <AppText variant="small" tone="muted" style={styles.note}>
        Sebagian ulama menambahkan khafa&apos; (samar) dan ghunnah sebagai sifat tanpa lawan.
      </AppText>
    </Screen>
  );
}

/** "Hams dan jahr", "Syiddah, tawassuth, dan rakhawah". */
function pairTitle(pair: readonly SifatId[]): string {
  const [first, ...rest] = pair.map((id, i) =>
    i === 0 ? getSifat(id).name : getSifat(id).name.toLowerCase(),
  );
  const last = rest.pop();
  return rest.length > 0 ? `${first}, ${rest.join(', ')}, dan ${last}` : `${first} dan ${last}`;
}

function SifatItem({ id }: { id: SifatId }) {
  const styles = useStyles();
  const sifat = getSifat(id);
  return (
    <View style={styles.item}>
      <AppText variant="heading">{`${sifat.name} (${sifat.meaning.toLowerCase()})`}</AppText>
      <AppText tone="muted">{sifat.text}</AppText>
      <ArabicText size={23} center>
        {lettersOf(id).join(' ')}
      </ArabicText>
      {sifat.mnemonic && (
        <View style={styles.mnemonic}>
          <AppText variant="small" tone="kunyit">
            Untaian hafalan
          </AppText>
          <ArabicText size={21}>{sifat.mnemonic}</ArabicText>
        </View>
      )}
    </View>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    item: {
      paddingVertical: space.md,
      gap: space.xs,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: c.line,
    },
    mnemonic: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    note: { marginTop: space.lg },
  }),
);
