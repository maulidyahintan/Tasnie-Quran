import { useLocalSearchParams } from 'expo-router';

/** Parameter angka dari alamat, dijepit ke rentang yang sah agar tautan rusak tidak membuat galat. */
export function useNumberParam(name: string, min: number, max: number, fallback = min): number {
  const params = useLocalSearchParams<Record<string, string>>();
  const value = Math.trunc(Number(params[name]));
  if (!params[name] || Number.isNaN(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}
