import AsyncStorage from '@react-native-async-storage/async-storage';
import { CITIES } from '../../domain/prayer/cities';
import { localDay } from '../../domain/prayer/times';
import { toIndex } from '../../domain/quran/refs';
import { getAyah } from '../../domain/quran/repository';
import { createSpan, surahsIn } from '../../domain/reading/memorized';
import { formatReading, readingsOn } from '../../domain/reading/plan';
import { usePrayerReading } from '../../stores/prayerReading';
import { useReading } from '../../stores/reading';
import { useSettings } from '../../stores/settings';
import { useWorship } from '../../stores/worship';
import { createBackup, restoreBackup } from '../backup';
import { buildReminders, syncReminders } from '../reminders';
import { ayahAsText } from '../share';
import { loadWordMeanings, parseMeanings } from '../wordMeaning';

const { scheduleNotificationAsync: schedule, cancelAllScheduledNotificationsAsync: cancel } =
  jest.requireMock<{ Notifications: Record<string, jest.Mock> }>('../notifications').Notifications;

const flush = () => new Promise((resolve) => setImmediate(resolve));

describe('arti per kata', () => {
  const word = (text: string, language_name = 'indonesian') => ({
    char_type_name: 'word',
    translation: { text, language_name },
  });
  const words = ['katakanlah', 'Dia', 'Allah', 'Maha Esa'].map((text) => word(text));

  it('ditolak bila jumlah kata atau bahasanya tidak sesuai', () => {
    expect(parseMeanings(words, 4)).toHaveLength(4);
    expect(parseMeanings(words, 5)).toBeNull();
    expect(parseMeanings([...words.slice(1), word('say', 'english')], 4)).toBeNull();
  });

  it('diunduh sekali, sesudahnya tampil tanpa internet', async () => {
    const fetchMock = jest.fn(async () => ({ ok: true, json: async () => ({ verse: { words } }) }));
    global.fetch = fetchMock as unknown as typeof fetch;
    const ref = { surah: 112, ayah: 1 };
    expect((await loadWordMeanings(ref)).kind).toBe('ready');
    fetchMock.mockRejectedValue(new Error('offline'));
    expect((await loadWordMeanings(ref)).kind).toBe('ready');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect((await loadWordMeanings({ surah: 112, ayah: 2 })).kind).toBe('offline');
  });
});

describe('pengingat', () => {
  const place = CITIES.find((city) => city.name === 'Kota Bekasi')!;
  const now = new Date('2026-12-23T10:00:00Z');
  const base = { place, prayerAlerts: true, reminderHour: null, spans: [], swapDay: 0, swaps: {} };

  it('hanya shalat yang akan datang dan di bawah batas iOS', () => {
    const list = buildReminders({ ...base, reminderHour: 18 }, now);
    expect(list.length).toBeLessThanOrEqual(64);
    expect(list[0].when).toEqual({ hour: 18 });
    expect(list[1].title).toBe('Waktu Maghrib, 18.08');
    expect(list.slice(1).every(({ when }) => 'at' in when && when.at > now)).toBe(true);
  });

  it('memuat bacaan dari hafalan, sama dengan yang tampil di layar', () => {
    const today = localDay(now, 7);
    const spans = [createSpan(114, 93)];
    const swaps = { maghrib: 1 };
    const [first] = buildReminders({ ...base, spans, swapDay: today, swaps }, now);
    const reading = readingsOn(surahsIn(spans), today, swaps).find((item) => item.prayer === 'maghrib')!;
    expect(first.body).toBe(`Bacaan dari hafalanmu: ${formatReading(reading)}.`);
    expect(first.href).toBe('/ibadah/bacaan');
    // Permintaan ganti hanya untuk hari itu.
    const tomorrow = buildReminders({ ...base, spans, swapDay: today, swaps }, now).find((item) =>
      item.title.startsWith('Waktu Subuh'),
    )!;
    const plain = readingsOn(surahsIn(spans), today + 1).find((item) => item.prayer === 'subuh')!;
    expect(tomorrow.body).toContain(formatReading(plain));
  });

  it('kosong bila semuanya dimatikan atau kota belum dipilih', () => {
    expect(buildReminders({ ...base, prayerAlerts: false }, now)).toEqual([]);
    expect(buildReminders({ ...base, place: null }, now)).toEqual([]);
  });
});

describe('pemberitahuan terjadwal', () => {
  const place = CITIES.find((city) => city.name === 'Kota Bekasi')!;

  it('dijadwalkan ulang hanya bila isinya berubah', async () => {
    useSettings.setState({ place, prayerAlerts: true, reminderHour: 18 });
    await syncReminders();
    const count = schedule.mock.calls.length;
    expect(count).toBeGreaterThan(50);
    expect(count).toBeLessThanOrEqual(64);
    await syncReminders();
    expect(schedule).toHaveBeenCalledTimes(count);
    usePrayerReading.getState().addSpans([createSpan(112, 114)]);
    await syncReminders();
    expect(schedule.mock.calls.length).toBeGreaterThan(count);
    expect(cancel).toHaveBeenCalledTimes(2);
    expect(schedule.mock.lastCall![0].content.data).toEqual({ href: '/ibadah/bacaan' });
  });
});

describe('cadangan', () => {
  const ref = { surah: 18, ayah: 10 };

  it('mengembalikan penanda, catatan, dan khatam', async () => {
    const { toggleBookmark, toggleMark, setNote, startKhatam, finishPage } = useReading.getState();
    toggleBookmark(ref);
    toggleMark(ref);
    setNote(ref, '  hafalkan  ');
    startKhatam(30, 100);
    finishPage(21);
    await flush();
    const backup = await createBackup();
    useReading.setState({ bookmarks: [], mark: null, notes: {}, khatam: null });
    await flush();
    expect(await restoreBackup(backup)).toBe(true);
    expect(useReading.getState()).toMatchObject({
      bookmarks: [toIndex(ref)],
      mark: ref,
      notes: { [toIndex(ref)]: 'hafalkan' },
      khatam: { page: 21 },
    });
  });

  it.each(['bukan json', '{}', '{"format":"tasnie-quran-cadangan","stores":{}}', 'null'])(
    'berkas asing ditolak: %s',
    async (text) => {
      const before = await AsyncStorage.getItem('tasnie-reading');
      expect(await restoreBackup(text)).toBe(false);
      expect(await AsyncStorage.getItem('tasnie-reading')).toBe(before);
    },
  );
});

it('hitungan dzikir berhenti di target dan mulai baru esok hari', () => {
  const { countDzikir } = useWorship.getState();
  for (let i = 0; i < 5; i++) countDzikir('pagi/tiga-qul', 3, 10);
  expect(useWorship.getState().dzikir['pagi/tiga-qul']).toBe(3);
  countDzikir('pagi/tiga-qul', 3, 11);
  expect(useWorship.getState().dzikir['pagi/tiga-qul']).toBe(1);
});

it('khatam dihitung sekali saat halaman terakhir selesai', () => {
  useReading.setState({ khatamCount: 0 });
  useReading.getState().startKhatam(7, 1);
  useReading.getState().finishPage(604);
  useReading.getState().finishPage(604);
  expect(useReading.getState().khatamCount).toBe(1);
});

it('teks yang dibagikan memuat ayat, arti, dan rujukan', () => {
  const text = ayahAsText(getAyah({ surah: 94, ayah: 5 }));
  expect(text).toContain(getAyah({ surah: 94, ayah: 5 }).text);
  expect(text).toContain('QS. ');
});
