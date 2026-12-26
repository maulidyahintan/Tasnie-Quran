import AsyncStorage from '@react-native-async-storage/async-storage';
import { ayahKey } from '../domain/quran/refs';
import { getAyah } from '../domain/quran/repository';
import type { AyahRef } from '../domain/quran/types';

/**
 * Arti per kata dari Quran.com. Datanya tidak dibundel; diambil saat dibutuhkan
 * lalu disimpan, jadi ayat yang pernah dibuka tetap tampil tanpa internet.
 */
const ENDPOINT = 'https://api.quran.com/api/v4/verses/by_key';
const TIMEOUT_MS = 12_000;

interface ApiWord {
  char_type_name: string;
  translation?: { text?: string | null; language_name?: string };
}

export type WordMeanings =
  { kind: 'ready'; words: readonly string[] } | { kind: 'unavailable' } | { kind: 'offline' };

/** Dipakai hanya bila jumlah katanya sama dengan mushaf kita, supaya arti tidak tertukar. */
export function parseMeanings(words: readonly ApiWord[], expected: number): readonly string[] | null {
  const result = words.filter((word) => word.char_type_name === 'word').map((word) => word.translation);
  const valid =
    result.length === expected &&
    result.every((item) => item?.language_name === 'indonesian' && !!item.text?.trim());
  return valid ? result.map((item) => item!.text!.trim()) : null;
}

export async function loadWordMeanings(ref: AyahRef, signal?: AbortSignal): Promise<WordMeanings> {
  const key = `tasnie-kata:${ayahKey(ref)}`;
  const saved = await AsyncStorage.getItem(key);
  if (saved) return { kind: 'ready', words: JSON.parse(saved) as string[] };

  const controller = new AbortController();
  const abort = () => controller.abort();
  signal?.addEventListener('abort', abort);
  const timer = setTimeout(abort, TIMEOUT_MS);
  try {
    const response = await fetch(
      `${ENDPOINT}/${ayahKey(ref)}?words=true&word_translation_language=id&language=id`,
      { signal: controller.signal },
    );
    if (!response.ok) return { kind: 'offline' };
    const body = (await response.json()) as { verse: { words: ApiWord[] } };
    const words = parseMeanings(body.verse.words, getAyah(ref).words.length);
    if (!words) return { kind: 'unavailable' };
    await AsyncStorage.setItem(key, JSON.stringify(words));
    return { kind: 'ready', words };
  } catch {
    return { kind: 'offline' };
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }
}
