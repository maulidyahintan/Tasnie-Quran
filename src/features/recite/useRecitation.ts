import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Ayah } from '../../domain/quran/types';
import { RecitationSession, type SessionUpdate } from '../../domain/recitation/session';
import {
  buildPassage,
  type Issue,
  type PassageWord,
  type TrackerState,
} from '../../domain/recitation/tracker';
import { playWord, stopCue } from '../../services/audio/cue';
import { murattal } from '../../services/audio/murattal';
import { Recognizer } from '../../services/speech/recognizer';
import { useSettings } from '../../stores/settings';

export type MicStatus = 'off' | 'starting' | 'listening' | 'correcting';

export interface Recitation {
  readonly passage: readonly PassageWord[];
  readonly state: TrackerState;
  readonly mic: MicStatus;
  readonly volume: number;
  readonly issue: Issue | null;
  readonly error: string | null;
  readonly complete: boolean;
  readonly toggle: () => void;
  readonly hint: () => void;
  readonly stop: () => void;
}

/**
 * Menghubungkan mikrofon, pelacak bacaan, dan suara pembetulan untuk satu sesi.
 * Hafalan yang dipilih tidak boleh berubah selama sesi; ganti `key` untuk mulai baru.
 */
export function useRecitation(ayahs: readonly Ayah[]): Recitation {
  const passage = useMemo(() => buildPassage(ayahs), [ayahs]);
  const [session] = useState(() => {
    const { correction, strictness } = useSettings.getState();
    return new RecitationSession(passage, { mode: correction, level: strictness });
  });

  const [state, setState] = useState(session.state);
  const [mic, setMic] = useState<MicStatus>('off');
  const [volume, setVolume] = useState(0);
  const [issue, setIssue] = useState<Issue | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [complete, setComplete] = useState(false);

  const recognizer = useRef<Recognizer | null>(null);
  /** true selama pengguna menginginkan mikrofon menyala, termasuk saat jeda pembetulan. */
  const wanted = useRef(false);

  const stop = useCallback(() => {
    wanted.current = false;
    recognizer.current?.stop();
    session.pause();
    stopCue();
    setMic('off');
  }, [session]);

  const listen = useCallback(async () => {
    setMic('starting');
    const { strictness } = useSettings.getState();
    const started = await recognizer.current!.start(
      strictness === 'ketat' ? [] : vocabulary(passage, session.state.position),
    );
    // Pengguna bisa menekan berhenti saat dialog izin masih terbuka.
    if (!wanted.current) recognizer.current?.stop();
    else if (!started) stop();
  }, [passage, session, stop]);

  /** Seperti guru talaqqi: hentikan, bacakan kata yang benar, lalu dengarkan lagi. */
  const correct = useCallback(
    async (found: Issue) => {
      recognizer.current?.stop();
      setMic('correcting');
      const word = passage[found.index];
      await playWord(useSettings.getState().reciterId, word.ref, word.wordInAyah);
      if (wanted.current) await listen();
    },
    [listen, passage],
  );

  const apply = useCallback(
    (update: SessionUpdate) => {
      setState(update.state);
      if (update.issue) {
        setIssue(update.issue);
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
        if (useSettings.getState().correction === 'tegur') void correct(update.issue);
      }
      if (update.complete) {
        setComplete(true);
        stop();
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
      }
    },
    [correct, stop],
  );

  // Pengenal suara dibuat sekali, tetapi selalu memanggil `apply` yang terbaru.
  const latestApply = useRef(apply);
  useEffect(() => {
    latestApply.current = apply;
  }, [apply]);

  useEffect(() => {
    recognizer.current = new Recognizer({
      onChunk: (chunk) => latestApply.current(session.accept(chunk)),
      onListening: (listening) => {
        if (listening) setMic('listening');
      },
      onVolume: setVolume,
      onError: (message) => {
        wanted.current = false;
        session.pause();
        setError(message);
        setMic('off');
      },
    });
    return () => {
      wanted.current = false;
      recognizer.current?.stop();
      stopCue();
    };
  }, [session]);

  const toggle = useCallback(() => {
    if (wanted.current) {
      stop();
      return;
    }
    wanted.current = true;
    setError(null);
    murattal.stop();
    void listen();
  }, [listen, stop]);

  const hint = useCallback(() => {
    setIssue(null);
    apply(session.hint());
  }, [apply, session]);

  return { passage, state, mic, volume, issue, error, complete, toggle, hint, stop };
}

/** Kata-kata mendatang sebagai petunjuk kosakata bagi mesin suara. */
function vocabulary(passage: readonly PassageWord[], position: number): string[] {
  const upcoming = passage.slice(position, position + 80).map((word) => word.spoken.forms[0]);
  return [...new Set(upcoming)];
}
