import { FlashList, type FlashListRef } from '@shopify/flash-list';
import { useKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { IconButton } from '../../components/Button';
import { Screen } from '../../components/Screen';
import { formatRange } from '../../domain/quran/refs';
import { getAyahs } from '../../domain/quran/repository';
import { getSurah } from '../../domain/quran/surahs';
import type { Ayah } from '../../domain/quran/types';
import { scoreByAyah, type TrackerState } from '../../domain/recitation/tracker';
import { MicBar } from '../../features/recite/MicBar';
import { MicConsent } from '../../features/recite/MicConsent';
import { ReciteAyah, STATUS_SEPARATOR } from '../../features/recite/ReciteAyah';
import { SessionResult } from '../../features/recite/SessionResult';
import { useRecitation, type Recitation } from '../../features/recite/useRecitation';
import { useNumberParam } from '../../hooks/useNumberParam';
import { useProgress } from '../../stores/progress';
import { useSettings } from '../../stores/settings';

export default function SessionScreen() {
  const surah = useNumberParam('surah', 1, 114, 1);
  const last = getSurah(surah).ayahCount;
  const from = useNumberParam('dari', 1, last, 1);
  const to = Math.max(from, useNumberParam('sampai', 1, last, last));
  const [attempt, setAttempt] = useState(0);
  const ayahs = useMemo(() => getAyahs(surah).slice(from - 1, to), [from, surah, to]);
  // Setiap percobaan adalah sesi baru yang bersih.
  return <Session key={attempt} ayahs={ayahs} onRepeat={() => setAttempt((n) => n + 1)} />;
}

function Session({ ayahs, onRepeat }: { ayahs: readonly Ayah[]; onRepeat: () => void }) {
  useKeepAwake();
  const recitation = useRecitation(ayahs);
  const { passage, state, complete, stop } = recitation;
  const recordSession = useProgress((s) => s.recordSession);
  const size = useSettings((s) => s.arabicSize);
  const [hideText, setHideText] = useState(true);
  const micConsent = useSettings((s) => s.micConsent);
  const updateSettings = useSettings((s) => s.update);
  const [asking, setAsking] = useState(false);
  const [finished, setFinished] = useState(false);
  const recorded = useRef(false);

  const finish = useCallback(() => {
    stop();
    if (!recorded.current) {
      recorded.current = true;
      recordSession(scoreByAyah(passage, state));
    }
    setFinished(true);
  }, [passage, recordSession, state, stop]);

  useEffect(() => {
    if (!complete) return;
    // Beri waktu sejenak agar kata terakhir terlihat berubah hijau.
    const timer = setTimeout(finish, 900);
    return () => clearTimeout(timer);
  }, [complete, finish]);

  const title = formatRange(ayahs[0], ayahs[ayahs.length - 1]);
  if (finished) {
    return (
      <Screen title={title}>
        <SessionResult
          passage={passage}
          state={state}
          onRepeat={onRepeat}
          onClose={() => router.dismissTo('/hafalan')}
        />
      </Screen>
    );
  }
  return (
    <Screen
      title={title}
      subtitle={hideText ? 'Kata terbuka saat dibaca benar' : 'Membaca dengan melihat teks'}
      scroll={false}
      actions={
        <IconButton
          icon={hideText ? 'eye-off-outline' : 'eye-outline'}
          label={hideText ? 'Tampilkan semua teks' : 'Tutup teks'}
          onPress={() => setHideText((value) => !value)}
        />
      }
      footer={
        <MicBar
          mic={recitation.mic}
          volume={recitation.volume}
          message={describe(recitation)}
          tone={recitation.error || recitation.mic === 'correcting' ? 'secang' : 'muted'}
          onToggle={micConsent ? recitation.toggle : () => setAsking(true)}
          onHint={recitation.hint}
          onFinish={finish}
        />
      }
    >
      <Passage ayahs={ayahs} state={state} hideText={hideText} size={size} />
      <MicConsent
        visible={asking}
        onClose={() => setAsking(false)}
        onAccept={() => {
          setAsking(false);
          updateSettings({ micConsent: true });
          recitation.toggle();
        }}
      />
    </Screen>
  );
}

interface PassageProps {
  ayahs: readonly Ayah[];
  state: TrackerState;
  hideText: boolean;
  size: number;
}

interface AyahView {
  ayah: Ayah;
  statuses: string;
  cursor: number;
}

/** Memotong status seluruh bacaan menjadi satu baris per ayat. */
function buildRows(ayahs: readonly Ayah[], { statuses, position }: TrackerState): AyahView[] {
  const rows: AyahView[] = [];
  let start = 0;
  for (const ayah of ayahs) {
    const end = start + ayah.words.length;
    rows.push({
      ayah,
      statuses: statuses.slice(start, end).join(STATUS_SEPARATOR),
      cursor: position >= start && position < end ? position - start : -1,
    });
    start = end;
  }
  return rows;
}

/** Diingat supaya gerak gelombang mikrofon tidak ikut menggambar ulang seluruh ayat. */
const Passage = memo(function Passage({ ayahs, state, hideText, size }: PassageProps) {
  const list = useRef<FlashListRef<AyahView>>(null);

  const rows = useMemo(() => buildRows(ayahs, state), [ayahs, state]);

  const activeRow = rows.findIndex((row) => row.cursor >= 0);
  useEffect(() => {
    if (activeRow > 0) {
      void list.current?.scrollToIndex({ index: activeRow, animated: true, viewPosition: 0.3 });
    }
  }, [activeRow]);

  return (
    <FlashList
      ref={list}
      data={rows}
      keyExtractor={(row) => String(row.ayah.ayah)}
      renderItem={({ item }) => (
        <ReciteAyah
          ayah={item.ayah.ayah}
          words={item.ayah.words}
          statuses={item.statuses}
          cursor={item.cursor}
          hideText={hideText}
          size={size}
        />
      )}
    />
  );
});

function describe({ error, mic, issue, state }: Recitation): string {
  if (error) return error;
  if (mic === 'correcting')
    return issue?.kind === 'missed'
      ? 'Ada kata yang terlewat. Dengarkan, lalu ulangi.'
      : 'Belum tepat. Dengarkan, lalu ulangi.';
  if (mic === 'starting') return 'Menyiapkan mikrofon';
  if (mic === 'listening')
    return issue ? 'Ulangi mulai dari kata yang ditandai' : 'Menyimak. Silakan membaca.';
  if (state.position === 0) return 'Tekan mikrofon, lalu mulai membaca';
  return 'Mikrofon berhenti. Tekan lagi untuk melanjutkan.';
}
