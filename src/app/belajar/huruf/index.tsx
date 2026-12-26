import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '../../../components/AppText';
import { ArabicText } from '../../../components/ArabicText';
import { Screen } from '../../../components/Screen';
import { LETTERS } from '../../../content/letters';
import { makeStyles, radius, space } from '../../../theme';

export default function LettersScreen() {
  const styles = useStyles();
  return (
    <Screen title="Huruf hijaiyah">
      <AppText tone="muted">
        Urut dari kanan ke kiri. Sentuh huruf untuk melihat makhraj, sifat, dan contohnya.
      </AppText>
      <View style={styles.grid}>
        {LETTERS.map((letter) => (
          <Pressable
            key={letter.id}
            accessibilityRole="button"
            accessibilityLabel={letter.name}
            onPress={() => router.push({ pathname: '/belajar/huruf/[id]', params: { id: letter.id } })}
            style={({ pressed }) => [styles.cell, pressed && styles.pressed]}
          >
            <ArabicText size={34} center>
              {letter.glyph}
            </ArabicText>
            <AppText variant="small" tone="muted">
              {letter.name}
            </AppText>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const useStyles = makeStyles((c) =>
  StyleSheet.create({
    grid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: space.sm, marginTop: space.lg },
    cell: {
      width: '22.8%',
      flexGrow: 1,
      maxWidth: '25%',
      alignItems: 'center',
      paddingBottom: space.sm,
      borderRadius: radius.sm,
      borderWidth: 1,
      borderColor: c.line,
      backgroundColor: c.mushaf,
    },
    pressed: { backgroundColor: c.nilaSoft },
  }),
);
