import { TOTAL_PAGES } from '../quran/mushaf';

/** Rencana khatam: berapa halaman per hari agar selesai pada waktunya. */
export interface KhatamPlan {
  readonly startDay: number;
  readonly days: number;
  /** Halaman terakhir yang sudah selesai dibaca, 0 bila belum mulai. */
  readonly page: number;
}

export interface KhatamToday {
  readonly from: number;
  readonly to: number;
  readonly daysLeft: number;
  /** Selisih halaman dari jadwal semula; negatif berarti tertinggal. */
  readonly ahead: number;
  readonly done: boolean;
}

export const KHATAM_DAYS = [7, 15, 30, 60, 90, 180, 365] as const;

/**
 * Sisa halaman dibagi rata ke sisa hari. Yang tertinggal tidak ditumpuk ke satu
 * hari, tetapi disebar, supaya target tetap ringan.
 */
export function khatamToday(plan: KhatamPlan, today: number): KhatamToday {
  const elapsed = Math.max(0, today - plan.startDay);
  const daysLeft = Math.max(1, plan.days - elapsed);
  const remaining = TOTAL_PAGES - plan.page;
  const scheduled = Math.min(TOTAL_PAGES, Math.round((TOTAL_PAGES * elapsed) / plan.days));
  const portion = Math.ceil(remaining / daysLeft);
  return {
    from: Math.min(TOTAL_PAGES, plan.page + 1),
    to: Math.min(TOTAL_PAGES, plan.page + portion),
    daysLeft,
    ahead: plan.page - scheduled,
    done: remaining === 0,
  };
}

export const pagesPerDay = (days: number): number => Math.ceil(TOTAL_PAGES / days);
