import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { ArabicText } from '../../components/ArabicText';
import { Button } from '../../components/Button';
import { Choice } from '../../components/Choice';
import { Row } from '../../components/Row';
import { RowGroup } from '../../components/RowGroup';
import { Screen } from '../../components/Screen';
import { Section } from '../../components/Section';
import { Stepper } from '../../components/Stepper';
import { formatRepeat } from '../../domain/playback/queue';
import { formatRange, rangeOf } from '../../domain/quran/refs';
import { getAyah } from '../../domain/quran/repository';
import { getSurah } from '../../domain/quran/surahs';
import { PlayerBar } from '../../features/reader/PlayerBar';
import { CORRECTION_ITEMS, STRICTNESS_ITEMS, strictnessHelp } from '../../features/recite/options';
import { SurahPicker } from '../../features/SurahPicker';
import { useNumberParam } from '../../hooks/useNumberParam';
import { murattal } from '../../services/audio/murattal';
import { useSettings } from '../../stores/settings';
import { space } from '../../theme';

/** Sekali setor paling banyak 60 ayat, agar sesi tetap ringan dan realistis. */
const MAX_AYAHS = 60;
const DEFAULT_AYAHS = 5;
const REPEATS = [1, 3, 5, 10, 20, 40, Infinity].map((value) => ({ value, label: formatRepeat(value) }));

export default function SetupScreen() {
  const initialSurah = useNumberParam('surah', 1, 114, 114);
  const initialFrom = useNumberParam('dari', 1, getSurah(initialSurah).ayahCount, 1);
  const [surah, setSurah] = useState(initialSurah);
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(() => defaultEnd(initialSurah, initialFrom));
  const [picking, setPicking] = useState(false);
  const { correction, strictness, repeatAyah, update } = useSettings();
  const meta = getSurah(surah);
  const range = { from: { surah, ayah: from }, to: { surah, ayah: to } };

  const choose = (number: number) => {
    setSurah(number);
    setFrom(1);
    setTo(defaultEnd(number, 1));
    setPicking(false);
  };
  const changeFrom = (value: number) => {
    setFrom(value);
    setTo(Math.min(Math.max(to, value), value + MAX_AYAHS - 1));
  };

  return (
    <Screen title="Atur hafalan" footer={<PlayerBar />}>
      <RowGroup>
        <Row
          title={meta.name}
          detail={`${meta.ayahCount} ayat. Sentuh untuk mengganti surah.`}
          right={<ArabicText size={22}>{meta.arabic}</ArabicText>}
          chevron
          onPress={() => setPicking(true)}
        />
      </RowGroup>
      <View style={styles.range}>
        <Stepper label="Dari ayat" value={from} min={1} max={meta.ayahCount} onChange={changeFrom} />
        <Stepper
          label="Sampai ayat"
          value={to}
          min={from}
          max={Math.min(meta.ayahCount, from + MAX_AYAHS - 1)}
          onChange={setTo}
        />
      </View>
      <ArabicText size={24} numberOfLines={2} style={styles.preview}>
        {getAyah(range.from).text}
      </ArabicText>

      <Section title="1. Dengarkan berulang">
        <AppText tone="muted">Simak qori sambil menirukan sampai lisan terbiasa.</AppText>
        <Choice
          scroll
          label="Ulangi tiap ayat"
          items={REPEATS}
          value={repeatAyah}
          onChange={(value) => murattal.setRepeat(value, 1)}
        />
        <Button
          label={`Putar tiap ayat ${repeatAyah === Infinity ? 'terus-menerus' : formatRepeat(repeatAyah)}`}
          icon="play"
          kind="secondary"
          onPress={() => void murattal.play(rangeOf(range.from, range.to), meta.name)}
        />
      </Section>

      <Section title="2. Setorkan hafalan">
        <AppText tone="muted">Teks ditutup dan terbuka saat kamu membacanya dengan benar.</AppText>
        <Choice
          label="Saat ada kesalahan"
          items={CORRECTION_ITEMS}
          value={correction}
          onChange={(value) => update({ correction: value })}
        />
        <AppText variant="heading" style={styles.strictness}>
          Ketelitian
        </AppText>
        <Choice
          label="Ketelitian"
          items={STRICTNESS_ITEMS}
          value={strictness}
          onChange={(value) => update({ strictness: value })}
        />
        <AppText variant="small" tone="muted">
          {strictnessHelp(strictness)}
        </AppText>
        <Button
          label={`Mulai, ${formatRange(range.from, range.to)}`}
          icon="mic"
          onPress={() => {
            murattal.stop();
            router.push({ pathname: '/hafalan/sesi', params: { surah, dari: from, sampai: to } });
          }}
        />
      </Section>

      <SurahPicker title="Pilih surah" visible={picking} onClose={() => setPicking(false)} onPick={choose} />
    </Screen>
  );
}

const defaultEnd = (surah: number, from: number): number => {
  const { ayahCount } = getSurah(surah);
  // Surah pendek langsung utuh; surah panjang dicicil.
  return ayahCount <= 10 ? ayahCount : Math.min(ayahCount, from + DEFAULT_AYAHS - 1);
};

const styles = StyleSheet.create({
  range: { flexDirection: 'row', gap: space.sm, marginTop: space.md },
  preview: { marginTop: space.md },
  strictness: { marginTop: space.sm },
});
