import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import type { IconName } from '../../components/Icon';
import { IconTile, TileGrid } from '../../components/IconTile';
import { Screen } from '../../components/Screen';
import { Section } from '../../components/Section';
import { AyahOfDay } from '../../features/home/AyahOfDay';
import { ContinueCard } from '../../features/home/ContinueCard';
import { SkyHeader } from '../../features/home/SkyHeader';
import { TodayCard } from '../../features/home/TodayCard';
import { KhatamCard } from '../../features/khatam/KhatamCard';
import { PlayerBar } from '../../features/reader/PlayerBar';
import { NextReading } from '../../features/worship/NextReading';
import { useToday } from '../../hooks/useToday';
import { useReading } from '../../stores/reading';
import { space } from '../../theme';

const MENU: readonly {
  label: string;
  icon: IconName;
  tint?: 'kunyit' | 'secang' | 'daun';
  href: Href;
}[] = [
  { label: 'Cari ayat', icon: 'search', href: '/cari' },
  { label: 'Simpanan', icon: 'bookmark', tint: 'secang', href: '/simpanan' },
  { label: 'Khatam', icon: 'ribbon', tint: 'kunyit', href: '/khatam' },
  { label: 'Kuis', icon: 'extension-puzzle', tint: 'daun', href: '/kuis' },
  { label: 'Dzikir pagi', icon: 'sunny', tint: 'kunyit', href: '/doa/pagi' },
  { label: 'Dzikir petang', icon: 'moon', href: '/doa/petang' },
  { label: 'Bacaan shalat', icon: 'list', tint: 'daun', href: '/ibadah/bacaan' },
  { label: 'Kiblat', icon: 'compass', tint: 'secang', href: '/ibadah/kiblat' },
];

export default function HomeScreen() {
  const today = useToday();
  const khatam = useReading((s) => s.khatam);
  return (
    <Screen root hero={<SkyHeader />} footer={<PlayerBar />}>
      <View style={styles.lift}>
        <ContinueCard />
      </View>
      <View style={styles.menu}>
        <TileGrid>
          {MENU.map(({ label, icon, tint, href }) => (
            <IconTile key={label} label={label} icon={icon} tint={tint} onPress={() => router.push(href)} />
          ))}
        </TileGrid>
      </View>
      <NextReading />
      <Section title="Hafalan hari ini">
        <TodayCard today={today} />
      </Section>
      {khatam && (
        <Section title="Khatam">
          <KhatamCard plan={khatam} today={today} />
        </Section>
      )}
      <Section title="Ayat hari ini">
        <AyahOfDay today={today} />
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  lift: { marginTop: -52 },
  menu: { marginTop: space.lg },
});
