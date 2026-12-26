import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { Button, IconButton } from '../../components/Button';
import { Card } from '../../components/Card';
import { Row } from '../../components/Row';
import { RowGroup } from '../../components/RowGroup';
import { surahProgress } from '../../domain/memorization/summary';
import { getSurah } from '../../domain/quran/surahs';
import { createSpan, formatSpan, spansOf, surahsIn, type SurahSpan } from '../../domain/reading/memorized';
import { usePrayerReading } from '../../stores/prayerReading';
import { useProgress } from '../../stores/progress';
import { space } from '../../theme';
import { SurahPicker } from '../SurahPicker';

/** Pilihan cepat untuk hafalan yang paling umum. */
const PRESETS: readonly { label: string; span: SurahSpan }[] = [
  { label: 'Ad-Duha sampai An-Nas', span: createSpan(93, 114) },
  { label: 'Seluruh juz 30', span: createSpan(78, 114) },
  { label: 'Seluruh juz 29', span: createSpan(67, 77) },
];

/** Tempat menulis hafalan: dari surah apa sampai surah apa. Boleh lebih dari satu rentang. */
export function MemorizedEditor() {
  const { spans, addSpans, removeSpan } = usePrayerReading();
  const memory = useProgress((s) => s.memory);
  const [from, setFrom] = useState(114);
  const [to, setTo] = useState(93);
  const [picking, setPicking] = useState<'from' | 'to' | null>(null);

  const known = useMemo(() => new Set(surahsIn(spans)), [spans]);
  /** Surah yang sudah tuntas disetorkan di aplikasi tetapi belum ditulis di sini. */
  const recorded = useMemo(
    () =>
      surahProgress(memory)
        .filter(({ ratio, surah }) => ratio === 1 && !known.has(surah.number))
        .map(({ surah }) => surah.number),
    [known, memory],
  );
  const presets = PRESETS.filter(({ span }) => surahsIn([span]).some((surah) => !known.has(surah)));

  const pick = (surah: number) => {
    if (picking === 'from') setFrom(surah);
    else setTo(surah);
    setPicking(null);
  };

  return (
    <View style={styles.box}>
      {spans.length > 0 && (
        <RowGroup>
          {spans.map((span) => (
            <Row
              key={span.from}
              title={formatSpan(span)}
              detail={`${span.to - span.from + 1} surah`}
              right={
                <IconButton
                  icon="trash-outline"
                  label={`Hapus ${formatSpan(span)}`}
                  onPress={() => removeSpan(span)}
                />
              }
            />
          ))}
        </RowGroup>
      )}
      <Card>
        <AppText variant="heading">Tambah hafalan</AppText>
        <Row title={getSurah(from).name} detail="Dari surah" chevron onPress={() => setPicking('from')} />
        <Row title={getSurah(to).name} detail="Sampai surah" chevron onPress={() => setPicking('to')} />
        <Button
          label={`Simpan ${Math.abs(from - to) + 1} surah`}
          icon="checkmark"
          onPress={() => addSpans([createSpan(from, to)])}
        />
      </Card>
      {(presets.length > 0 || recorded.length > 0) && (
        <View style={styles.presets}>
          {recorded.length > 0 && (
            <Button
              label={`Dari setoranku, ${recorded.length} surah`}
              icon="mic"
              kind="secondary"
              onPress={() => addSpans(spansOf(recorded))}
            />
          )}
          {presets.map(({ label, span }) => (
            <Button key={label} label={label} icon="add" kind="secondary" onPress={() => addSpans([span])} />
          ))}
        </View>
      )}
      <SurahPicker
        title={picking === 'from' ? 'Dari surah' : 'Sampai surah'}
        visible={picking !== null}
        onClose={() => setPicking(null)}
        onPick={pick}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: space.md },
  presets: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
