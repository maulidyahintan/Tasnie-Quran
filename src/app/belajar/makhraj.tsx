import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { ArabicText } from '../../components/ArabicText';
import { Choice } from '../../components/Choice';
import { Row } from '../../components/Row';
import { RowGroup } from '../../components/RowGroup';
import { Screen } from '../../components/Screen';
import { Section } from '../../components/Section';
import { MAKHRAJ, REGIONS, type MakhrajId, type RegionId } from '../../content/makhraj';
import { MouthDiagram } from '../../features/learn/MouthDiagram';
import { space, usePalette } from '../../theme';

const REGION_ITEMS = REGIONS.map((region) => ({ value: region.id, label: region.name }));

export default function MakhrajScreen() {
  const palette = usePalette();
  const [region, setRegion] = useState<RegionId>('halq');
  const items = MAKHRAJ.filter((item) => item.region === region);
  const [selected, setSelected] = useState<MakhrajId>('aqsal-halq');
  const meta = REGIONS.find((item) => item.id === region)!;

  const chooseRegion = (value: RegionId) => {
    setRegion(value);
    setSelected(MAKHRAJ.find((item) => item.region === value)!.id);
  };

  return (
    <Screen title="Makharijul huruf">
      <AppText>
        Makhraj adalah tempat keluarnya huruf. Menurut Imam Ibnul Jazari ada 17 makhraj di lima tempat. Cara
        mengenalinya: beri hamzah di depan, lalu sukunkan hurufnya, misalnya &quot;ab&quot;. Tempat suara
        berhenti itulah makhrajnya.
      </AppText>
      <View style={styles.diagram}>
        <MouthDiagram active={selected} />
      </View>
      <Choice
        scroll
        label="Tempat keluar huruf"
        items={REGION_ITEMS}
        value={region}
        onChange={chooseRegion}
      />
      <Section title={meta.meaning}>
        <RowGroup>
          {items.map((item) => (
            <Row
              key={item.id}
              title={item.title}
              detail={item.text}
              onPress={() => setSelected(item.id)}
              right={
                <ArabicText size={24} color={item.id === selected ? palette.secang : palette.ink}>
                  {item.letters}
                </ArabicText>
              }
            />
          ))}
        </RowGroup>
      </Section>
      <AppText variant="small" tone="muted">
        Gambar ini disederhanakan untuk membantu membayangkan posisi. Ketepatannya tetap perlu dicontohkan
        guru.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({ diagram: { marginVertical: space.lg } });
