import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { ArabicText } from '../../components/ArabicText';
import { Choice } from '../../components/Choice';
import { RowGroup } from '../../components/RowGroup';
import { Sheet } from '../../components/Sheet';
import { SwitchRow } from '../../components/SwitchRow';
import { getAyah } from '../../domain/quran/repository';
import { ARABIC_SIZES, TEXT_SIZES, useSettings } from '../../stores/settings';
import { space } from '../../theme';
import { TajweedLegend } from './TajweedLegend';
import { WaqfLegend } from './WaqfLegend';

const SIZE_LABELS = ['Kecil', 'Sedang', 'Besar', 'Lebih besar', 'Sangat besar', 'Terbesar'];
const TEXT_LABELS = ['Kecil', 'Sedang', 'Besar', 'Terbesar'];
const TEXT_ITEMS = TEXT_SIZES.map((value, i) => ({ value: value as number, label: TEXT_LABELS[i] }));
const SIZE_ITEMS = ARABIC_SIZES.map((value, i) => ({ value: value as number, label: SIZE_LABELS[i] }));

export function DisplaySheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { arabicSize, textSize, showTranslation, showLatin, showTajweed, update } = useSettings();
  const sample = getAyah({ surah: 1, ayah: 2 });
  return (
    <Sheet title="Tampilan" visible={visible} onClose={onClose}>
      <ArabicText size={arabicSize} center tajweed={showTajweed ? sample.tajweed : undefined}>
        {sample.text}
      </ArabicText>
      <AppText variant="heading">Ukuran huruf Arab</AppText>
      <Choice
        scroll
        label="Ukuran huruf Arab"
        items={SIZE_ITEMS}
        value={arabicSize}
        onChange={(value) => update({ arabicSize: value })}
      />
      <AppText variant="heading">Ukuran arti dan Latin</AppText>
      <Choice
        scroll
        label="Ukuran arti dan Latin"
        items={TEXT_ITEMS}
        value={textSize}
        onChange={(value) => update({ textSize: value })}
      />
      <AppText tone="muted" style={{ fontSize: textSize, lineHeight: textSize * 1.6 }}>
        {sample.translation}
      </AppText>
      <RowGroup>
        <SwitchRow
          title="Terjemahan"
          value={showTranslation}
          onChange={(value) => update({ showTranslation: value })}
        />
        <SwitchRow
          title="Cara baca Latin"
          detail="Untuk bantuan awal. Utamakan huruf Arabnya."
          value={showLatin}
          onChange={(value) => update({ showLatin: value })}
        />
        <SwitchRow
          title="Warna tajwid"
          value={showTajweed}
          onChange={(value) => update({ showTajweed: value })}
        />
      </RowGroup>
      {showTajweed && (
        <View style={styles.legend}>
          <AppText variant="heading">Arti warna</AppText>
          <TajweedLegend />
        </View>
      )}
      <View style={styles.legend}>
        <AppText variant="heading">Tanda waqaf (berhenti)</AppText>
        <WaqfLegend />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({ legend: { gap: space.md } });
