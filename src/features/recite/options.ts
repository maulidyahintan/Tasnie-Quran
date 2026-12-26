import type { Strictness } from '../../domain/recitation/arabic';
import type { CorrectionMode } from '../../stores/settings';

export const CORRECTION_ITEMS: readonly { value: CorrectionMode; label: string }[] = [
  { value: 'tegur', label: 'Langsung ingatkan' },
  { value: 'catat', label: 'Nilai di akhir' },
];

export const STRICTNESS_ITEMS: readonly { value: Strictness; label: string }[] = [
  { value: 'santai', label: 'Santai' },
  { value: 'normal', label: 'Normal' },
  { value: 'ketat', label: 'Ketat' },
];

export function strictnessHelp(level: Strictness): string {
  if (level === 'santai') return 'Huruf yang mirip bunyinya diterima. Cocok untuk anak dan pemula.';
  if (level === 'ketat')
    return 'Kata harus terdengar hampir persis. Bisa lebih sering menegur di tempat bising.';
  return 'Kata yang jelas berbeda ditegur, selisih kecil dimaklumi.';
}
