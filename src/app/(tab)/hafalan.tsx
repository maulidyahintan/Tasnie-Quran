import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { ArabicText } from '../../components/ArabicText';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ProgressBar } from '../../components/ProgressBar';
import { Row } from '../../components/Row';
import { RowGroup } from '../../components/RowGroup';
import { Screen } from '../../components/Screen';
import { Section } from '../../components/Section';
import { dalilOfDay } from '../../content/dalil';
import { dueRanges, type DueRange } from '../../domain/memorization/schedule';
import { surahProgress } from '../../domain/memorization/summary';
import { formatRange } from '../../domain/quran/refs';
import { PageMap } from '../../features/home/PageMap';
import { PlayerBar } from '../../features/reader/PlayerBar';
import { useToday } from '../../hooks/useToday';
import { useProgress } from '../../stores/progress';
import { space } from '../../theme';

const MAX_DUE_ROWS = 8;

const openSession = ({ from, to }: DueRange) =>
  router.push({ pathname: '/hafalan/sesi', params: { surah: from.surah, dari: from.ayah, sampai: to.ayah } });

export default function MemorizeScreen() {
  const today = useToday();
  const memory = useProgress((s) => s.memory);
  const due = useMemo(() => dueRanges(memory, today), [memory, today]);
  const surahs = useMemo(() => surahProgress(memory), [memory]);

  const dalil = dalilOfDay(today);

  return (
    <Screen root title="Hafalan" footer={<PlayerBar />}>
      <Button label="Tambah hafalan baru" icon="add" onPress={() => router.push('/hafalan/atur')} />
      <View style={styles.links}>
        <Button
          label="Kuis"
          icon="extension-puzzle"
          kind="secondary"
          style={styles.grow}
          onPress={() => router.push('/kuis')}
        />
        <Button
          label="Baca Al-Fatihah"
          icon="mic"
          kind="secondary"
          style={styles.grow}
          onPress={() => router.push({ pathname: '/hafalan/sesi', params: { surah: 1 } })}
        />
      </View>

      <Section title="Murojaah hari ini">
        {due.length === 0 ? (
          <Card>
            <AppText tone="muted">
              {surahs.length === 0
                ? 'Ayat yang sudah kamu setorkan akan muncul di sini pada hari yang tepat untuk diulang.'
                : 'Tidak ada yang jatuh tempo. Kembali lagi besok, atau tambah hafalan baru.'}
            </AppText>
          </Card>
        ) : (
          <View>
            <RowGroup>
              {due.slice(0, MAX_DUE_ROWS).map((range) => (
                <Row
                  key={`${range.from.surah}:${range.from.ayah}`}
                  title={formatRange(range.from, range.to)}
                  detail={`${range.count} ayat`}
                  chevron
                  onPress={() => openSession(range)}
                />
              ))}
            </RowGroup>
            {due.length > MAX_DUE_ROWS && (
              <AppText variant="small" tone="muted" style={styles.more}>
                {due.length - MAX_DUE_ROWS} bagian lagi muncul setelah ini selesai.
              </AppText>
            )}
          </View>
        )}
      </Section>

      {surahs.length > 0 && (
        <Section title="Surah yang dihafal">
          <RowGroup>
            {surahs.map(({ surah, memorized, ratio, nextDue }) => (
              <View key={surah.number} style={styles.surah}>
                <Row
                  title={surah.name}
                  detail={`${memorized} dari ${surah.ayahCount} ayat, ${describeDue(nextDue - today)}`}
                  chevron
                  onPress={() => router.push({ pathname: '/hafalan/atur', params: { surah: surah.number } })}
                />
                <ProgressBar value={ratio} label={`Hafalan ${surah.name}`} />
              </View>
            ))}
          </RowGroup>
        </Section>
      )}

      <Section title="Peta hafalan">
        <Card>
          <AppText variant="small" tone="muted">
            {surahs.length === 0
              ? 'Setiap kotak adalah satu halaman mushaf. Kotaknya terisi seiring hafalanmu.'
              : 'Sentuh kotak untuk membuka halamannya.'}
          </AppText>
          <PageMap />
        </Card>
      </Section>

      <View style={styles.dalil}>
        <ArabicText size={21} center>
          {dalil.arabic}
        </ArabicText>
        <AppText center>{dalil.text}</AppText>
        <AppText variant="small" tone="muted" center>
          {dalil.source}
        </AppText>
      </View>
    </Screen>
  );
}

function describeDue(days: number): string {
  if (days <= 0) return 'murojaah hari ini';
  if (days === 1) return 'murojaah besok';
  return `murojaah ${days} hari lagi`;
}

const styles = StyleSheet.create({
  links: { flexDirection: 'row', gap: space.sm, marginTop: space.sm },
  grow: { flex: 1 },
  more: { marginTop: space.md },
  surah: { paddingBottom: space.md },
  dalil: { marginTop: space.xxl, gap: space.sm },
});
