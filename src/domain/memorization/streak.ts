/** Catatan jumlah ayat yang diulang per hari: nomor hari -> jumlah. */
export type DailyLog = Readonly<Record<number, number>>;

/** Hari berturut-turut. Hari ini yang belum terisi tidak memutus rangkaian. */
export function currentStreak(log: DailyLog, today: number): number {
  let day = log[today] ? today : today - 1;
  let streak = 0;
  while (log[day]) {
    streak += 1;
    day -= 1;
  }
  return streak;
}

/** Menyimpan 120 hari terakhir saja agar penyimpanan tetap kecil. */
export function addToLog(log: DailyLog, today: number, amount: number, keep = 120): DailyLog {
  const next: Record<number, number> = {};
  for (const [day, count] of Object.entries(log)) {
    if (Number(day) > today - keep) next[Number(day)] = count;
  }
  next[today] = (next[today] ?? 0) + amount;
  return next;
}
