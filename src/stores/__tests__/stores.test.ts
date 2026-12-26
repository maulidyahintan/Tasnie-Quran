import AsyncStorage from '@react-native-async-storage/async-storage';
import { dayNumber } from '../../domain/memorization/schedule';
import { toIndex } from '../../domain/quran/refs';
import { useProgress } from '../progress';
import { useReading } from '../reading';
import { useSettings } from '../settings';

const now = new Date(2026, 11, 23, 9);
const today = dayNumber(now);
const score = (ayah: number, mistakes = 0, finished = true) => ({
  ref: { surah: 112, ayah },
  total: 4,
  mistakes,
  hints: 0,
  finished,
});

describe('catatan hafalan', () => {
  beforeEach(() => useProgress.setState({ memory: {}, log: {}, lessons: [], quizBest: 0 }));

  it('sesi menjadwalkan hanya ayat yang selesai dibaca', () => {
    useProgress.getState().recordSession([score(1), score(2, 1), score(3, 0, false)], now);
    const { memory, log } = useProgress.getState();
    expect(memory[toIndex({ surah: 112, ayah: 1 })]).toMatchObject({ level: 1, due: today + 2 });
    expect(memory[toIndex({ surah: 112, ayah: 2 })]).toMatchObject({ level: 0, due: today + 1, lapses: 1 });
    expect(memory[toIndex({ surah: 112, ayah: 3 })]).toBeUndefined();
    expect(log[today]).toBe(2);
  });

  it('sesi kosong tidak mengubah apa pun', () => {
    const before = useProgress.getState();
    before.recordSession([score(1, 0, false)], now);
    expect(useProgress.getState().memory).toBe(before.memory);
  });

  it('nilai kuis terbaik tidak turun dan pelajaran tidak tercatat ganda', () => {
    const { recordQuiz, completeLesson } = useProgress.getState();
    recordQuiz(80);
    recordQuiz(40);
    completeLesson('mad');
    completeLesson('mad');
    expect(useProgress.getState()).toMatchObject({ quizBest: 80, lessons: ['mad'] });
  });
});

it('penanda bisa ditambah dan dihapus', () => {
  const ref = { surah: 2, ayah: 255 };
  useReading.getState().toggleBookmark(ref);
  expect(useReading.getState().bookmarks).toEqual([toIndex(ref)]);
  useReading.getState().toggleBookmark(ref);
  expect(useReading.getState().bookmarks).toEqual([]);
});

it('ulangan tanpa batas tetap tersimpan setelah aplikasi ditutup', async () => {
  useSettings.getState().update({ repeatAyah: Infinity });
  await new Promise((resolve) => setImmediate(resolve));
  expect(await AsyncStorage.getItem('tasnie-settings')).toContain('"repeatAyah":"Infinity"');
  useSettings.setState({ repeatAyah: 1 });
  await AsyncStorage.setItem(
    'tasnie-settings',
    JSON.stringify({ state: { repeatAyah: 'Infinity' }, version: 1 }),
  );
  await useSettings.persist.rehydrate();
  expect(useSettings.getState().repeatAyah).toBe(Infinity);
});
