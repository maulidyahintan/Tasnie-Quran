import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Choice } from '../../components/Choice';
import type { IconName } from '../../components/Icon';
import { IconBadge } from '../../components/IconTile';
import { Row } from '../../components/Row';
import { RowGroup } from '../../components/RowGroup';
import { Screen } from '../../components/Screen';
import { Section } from '../../components/Section';
import { surahProgress } from '../../domain/memorization/summary';
import type { QuizKind } from '../../domain/quiz/generator';
import { getSurah, SURAHS } from '../../domain/quran/surahs';
import { PlayerBar } from '../../features/reader/PlayerBar';
import { useProgress } from '../../stores/progress';

const KINDS: readonly { kind: QuizKind; title: string; detail: string; icon: IconName }[] = [
  {
    kind: 'lanjutkan',
    title: 'Sambung ayat',
    detail: 'Pilih ayat sesudahnya',
    icon: 'arrow-forward-circle-outline',
  },
  {
    kind: 'simak',
    title: 'Dengar lalu sambung',
    detail: 'Qori membaca, kamu melanjutkan',
    icon: 'headset-outline',
  },
  {
    kind: 'sebelumnya',
    title: 'Ayat sebelumnya',
    detail: 'Lebih sulit, untuk hafalan yang kuat',
    icon: 'arrow-back-circle-outline',
  },
  {
    kind: 'lengkapi',
    title: 'Lengkapi kata',
    detail: 'Satu kata di tengah ayat dikosongkan',
    icon: 'create-outline',
  },
  { kind: 'surah', title: 'Tebak surah', detail: 'Dari surah mana ayat ini?', icon: 'search-outline' },
];

type Scope = 'pendek' | 'juz30' | 'juz29' | 'hafalan';

export default function QuizScreen() {
  const memory = useProgress((s) => s.memory);
  const best = useProgress((s) => s.quizBest);
  const [scope, setScope] = useState<Scope>('juz30');

  // Hanya surah yang seluruh ayatnya sudah dihafal, supaya soalnya adil.
  const memorized = useMemo(
    () =>
      surahProgress(memory)
        .filter((item) => item.ratio === 1 && item.surah.ayahCount >= 3)
        .map((item) => item.surah.number),
    [memory],
  );
  const items = [
    { value: 'pendek' as const, label: 'Surah pendek' },
    { value: 'juz30' as const, label: 'Juz 30' },
    { value: 'juz29' as const, label: 'Juz 29' },
    ...(memorized.length > 0 ? [{ value: 'hafalan' as const, label: 'Hafalanku' }] : []),
  ];

  const start = (jenis: string) =>
    router.push({ pathname: '/kuis/main', params: { jenis, surah: surahsOf(scope, memorized).join('-') } });

  return (
    <Screen title="Kuis hafalan" footer={<PlayerBar />}>
      <Choice scroll label="Cakupan soal" items={items} value={scope} onChange={setScope} />
      <Section title="Sepuluh soal campuran">
        <AppText tone="muted">
          {best > 0 ? `Nilai terbaikmu ${best}%.` : 'Semua jenis soal digabung dalam satu sesi.'}
        </AppText>
        <Button label="Mulai kuis campuran" icon="play" onPress={() => start('campuran')} />
      </Section>
      <Section title="Pilih satu jenis">
        <RowGroup>
          {KINDS.map(({ kind, title, detail, icon }) => (
            <Row
              key={kind}
              title={title}
              detail={detail}
              chevron
              left={<IconBadge icon={icon} />}
              onPress={() => start(kind)}
            />
          ))}
          <Row
            title="Sambung dengan suara"
            detail="Setorkan surah pendek, aplikasi yang menyimak"
            left={<IconBadge icon="mic-outline" tint="daun" />}
            chevron
            onPress={() => {
              const pool = surahsOf(scope, memorized).filter((n) => getSurah(n).ayahCount <= 60);
              const surah = pool[Math.floor(Math.random() * pool.length)] ?? 112;
              router.push({ pathname: '/hafalan/sesi', params: { surah } });
            }}
          />
        </RowGroup>
      </Section>
    </Screen>
  );
}

function surahsOf(scope: Scope, memorized: readonly number[]): number[] {
  const between = (from: number, to: number) => SURAHS.slice(from - 1, to).map((s) => s.number);
  if (scope === 'pendek') return between(93, 114);
  if (scope === 'juz30') return between(78, 114);
  if (scope === 'juz29') return between(67, 77);
  return [...memorized];
}
