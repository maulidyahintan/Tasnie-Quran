import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { IconButton } from '../../components/Button';
import { canDownload, downloadSurah, isSurahDownloaded } from '../../services/audio/downloads';
import { useSettings } from '../../stores/settings';
import { usePalette } from '../../theme';

type State = { kind: 'idle' | 'done' | 'failed' } | { kind: 'busy'; percent: number };

/** Mengunduh murattal satu surah untuk didengar tanpa internet. Tidak tampil di web. */
export function DownloadButton({ surah }: { surah: number }) {
  const reciterId = useSettings((s) => s.reciterId);
  if (!canDownload) return null;
  // Ganti qori berarti status unduhan yang berbeda, jadi komponennya dimulai baru.
  return <Downloader key={`${reciterId}-${surah}`} reciterId={reciterId} surah={surah} />;
}

function Downloader({ reciterId, surah }: { reciterId: string; surah: number }) {
  const palette = usePalette();
  const [state, setState] = useState<State>(() => ({
    kind: isSurahDownloaded(reciterId, surah) ? 'done' : 'idle',
  }));
  const abort = useRef<AbortController | null>(null);

  useEffect(() => () => abort.current?.abort(), []);

  const start = async () => {
    const controller = new AbortController();
    abort.current = controller;
    setState({ kind: 'busy', percent: 0 });
    try {
      await downloadSurah(
        reciterId,
        surah,
        (done, total) => {
          if (!controller.signal.aborted)
            setState({ kind: 'busy', percent: Math.floor((done / total) * 100) });
        },
        controller.signal,
      );
      if (!controller.signal.aborted) setState({ kind: 'done' });
    } catch {
      if (!controller.signal.aborted) setState({ kind: 'failed' });
    }
  };

  if (state.kind === 'busy') {
    return (
      <View style={styles.busy} accessibilityLabel={`Mengunduh ${state.percent} persen`}>
        <AppText variant="small" tone="nila">
          {state.percent}%
        </AppText>
      </View>
    );
  }
  const done = state.kind === 'done';
  return (
    <IconButton
      icon={done ? 'cloud-done' : state.kind === 'failed' ? 'refresh' : 'cloud-download-outline'}
      color={done ? palette.daun : state.kind === 'failed' ? palette.secang : palette.nila}
      label={
        done
          ? 'Murattal sudah diunduh'
          : state.kind === 'failed'
            ? 'Unduhan gagal, coba lagi'
            : 'Unduh murattal surah ini'
      }
      disabled={done}
      onPress={() => void start()}
    />
  );
}

const styles = StyleSheet.create({
  busy: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
});
