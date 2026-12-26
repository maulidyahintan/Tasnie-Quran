import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { usePrayerReading } from '../stores/prayerReading';
import { useProgress } from '../stores/progress';
import { useReading } from '../stores/reading';
import { useSettings } from '../stores/settings';
import { useWorship } from '../stores/worship';

/** Cadangan berupa satu berkas JSON yang disimpan sendiri oleh pengguna. */
export const canBackup = Platform.OS !== 'web';

const FORMAT = 'tasnie-quran-cadangan';
const STORES = {
  'tasnie-progress': useProgress,
  'tasnie-reading': useReading,
  'tasnie-settings': useSettings,
  'tasnie-worship': useWorship,
  'tasnie-bacaan-shalat': usePrayerReading,
} as const;

type StoreKey = keyof typeof STORES;

interface BackupFile {
  format: typeof FORMAT;
  createdAt: string;
  stores: Partial<Record<StoreKey, { state: object; version: number }>>;
}

export async function createBackup(now = new Date()): Promise<string> {
  const stores: BackupFile['stores'] = {};
  for (const key of Object.keys(STORES) as StoreKey[]) {
    const saved = await AsyncStorage.getItem(key);
    if (saved) stores[key] = JSON.parse(saved);
  }
  return JSON.stringify({ format: FORMAT, createdAt: now.toISOString(), stores } satisfies BackupFile);
}

/** Mengembalikan data dari cadangan. Berkas yang tidak dikenal ditolak tanpa mengubah apa pun. */
export async function restoreBackup(text: string): Promise<boolean> {
  const stores = readStores(text);
  if (!stores) return false;
  for (const [key, value] of stores) {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    await STORES[key].persist.rehydrate();
  }
  return true;
}

function readStores(text: string): [StoreKey, { state: object; version: number }][] | null {
  let file: Partial<BackupFile>;
  try {
    file = JSON.parse(text) as Partial<BackupFile>;
  } catch {
    return null;
  }
  if (file?.format !== FORMAT || typeof file.stores !== 'object' || file.stores === null) return null;
  const entries = (Object.keys(STORES) as StoreKey[]).flatMap((key) => {
    const value = file.stores![key];
    return value === undefined ? [] : [[key, value] as [StoreKey, typeof value]];
  });
  const valid = entries.every(([, value]) => typeof value?.state === 'object' && value.state !== null);
  return valid && entries.length > 0 ? entries : null;
}

export async function exportBackup(): Promise<void> {
  const [{ File, Paths }, Sharing] = await Promise.all([import('expo-file-system'), import('expo-sharing')]);
  const file = new File(Paths.cache, `tasnie-quran-${new Date().toISOString().slice(0, 10)}.json`);
  if (file.exists) file.delete();
  file.create();
  await file.write(await createBackup());
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Simpan cadangan' });
}

export async function importBackup(): Promise<'pulih' | 'batal' | 'gagal'> {
  const [{ File }, { getDocumentAsync }] = await Promise.all([
    import('expo-file-system'),
    import('expo-document-picker'),
  ]);
  const picked = await getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true });
  if (picked.canceled) return 'batal';
  try {
    return (await restoreBackup(await new File(picked.assets[0].uri).text())) ? 'pulih' : 'gagal';
  } catch {
    return 'gagal';
  }
}
