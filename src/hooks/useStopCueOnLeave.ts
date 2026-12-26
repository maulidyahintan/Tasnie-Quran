import { useEffect } from 'react';
import { stopCue } from '../services/audio/cue';

/** Contoh yang sedang diputar berhenti saat layar ditinggalkan. */
export function useStopCueOnLeave(): void {
  useEffect(() => stopCue, []);
}
