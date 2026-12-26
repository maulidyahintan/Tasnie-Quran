import type { NotificationResponse } from 'expo-notifications';
import { Platform } from 'react-native';
import type { Place } from '../domain/prayer/cities';
import { formatClock, localDay, prayersOn } from '../domain/prayer/times';
import { surahsIn, type SurahSpan } from '../domain/reading/memorized';
import { formatReading, readingsOn, type Swaps } from '../domain/reading/plan';
import { usePrayerReading } from '../stores/prayerReading';
import { useSettings, type Settings } from '../stores/settings';
import { loadNotifications } from './notifications';

/** Pengingat lokal; tidak memakai server. Belum tersedia di browser. */
export const canRemind = Platform.OS !== 'web';

/** iOS membatasi 64 pemberitahuan terjadwal: 12 hari x 5 waktu + 1 murojaah = 61. */
const DAYS_AHEAD = 12;
const CHANNEL = 'pengingat';

export interface Reminder {
  readonly title: string;
  readonly body: string;
  /** Layar yang dibuka saat pemberitahuan disentuh. */
  readonly href: '/hafalan' | '/ibadah' | '/ibadah/bacaan';
  /** Sekali pada waktu ini, atau setiap hari pada jam ini. */
  readonly when: { readonly at: Date } | { readonly hour: number };
}

export interface ReminderSource extends Pick<Settings, 'place' | 'prayerAlerts' | 'reminderHour'> {
  readonly spans: readonly SurahSpan[];
  readonly swapDay: number;
  readonly swaps: Swaps;
}

/** Menyusun seluruh pengingat dari pengaturan. Murni, supaya mudah diuji. */
export function buildReminders(source: ReminderSource, now: Date): Reminder[] {
  const { place, prayerAlerts, reminderHour } = source;
  const reminders: Reminder[] = [];
  if (reminderHour !== null) {
    reminders.push({
      title: 'Waktunya murojaah',
      body: 'Beberapa menit saja, supaya hafalanmu tetap terjaga.',
      href: '/hafalan',
      when: { hour: reminderHour },
    });
  }
  if (prayerAlerts && place) reminders.push(...prayerReminders(place, source, now));
  return reminders;
}

function prayerReminders(place: Place, source: ReminderSource, now: Date): Reminder[] {
  const today = localDay(now, place.offset);
  const surahs = surahsIn(source.spans);
  return Array.from({ length: DAYS_AHEAD }, (_, i) => today + i).flatMap((day) => {
    const readings = readingsOn(surahs, day, day === source.swapDay ? source.swaps : {});
    return prayersOn(place, day)
      .filter((item) => item.isPrayer && item.at > now)
      .map((item): Reminder => {
        const reading = readings.find(({ prayer }) => prayer === item.id);
        return {
          title: `Waktu ${item.name}, ${formatClock(item.at, place.offset)}`,
          body: reading
            ? `Bacaan dari hafalanmu: ${formatReading(reading)}.`
            : `Untuk ${place.name} dan sekitarnya.`,
          href: reading ? '/ibadah/bacaan' : '/ibadah',
          when: { at: item.at },
        };
      });
  });
}

const currentSource = (): ReminderSource => {
  const { place, prayerAlerts, reminderHour } = useSettings.getState();
  const { spans, swapDay, swaps } = usePrayerReading.getState();
  return { place, prayerAlerts, reminderHour, spans, swapDay, swaps };
};

export async function askReminderPermission(): Promise<boolean> {
  if (!canRemind) return false;
  const Notifications = await loadNotifications();
  const { granted } = await Notifications.requestPermissionsAsync();
  return granted;
}

let queue: Promise<void> = Promise.resolve();
let lastSynced = '';

/**
 * Mengganti semua jadwal lama. Dipanggil saat aplikasi dibuka dan saat datanya
 * berubah; bila isinya sama dengan jadwal terakhir, tidak ada yang dikerjakan.
 */
export function syncReminders(): Promise<void> {
  if (!canRemind) return Promise.resolve();
  // Berurutan, supaya dua perubahan cepat tidak menghasilkan jadwal ganda.
  queue = queue.then(async () => {
    const reminders = buildReminders(currentSource(), new Date());
    const signature = JSON.stringify(reminders);
    if (signature === lastSynced) return;
    try {
      await replaceAll(reminders);
      lastSynced = signature;
    } catch {
      lastSynced = ''; // dicoba lagi saat aplikasi dibuka berikutnya
    }
  });
  return queue;
}

/** Menjaga jadwal tetap sesuai data. Mengembalikan fungsi penghenti. */
export function watchReminders(): () => void {
  if (!canRemind) return () => {};
  const sync = () => void syncReminders();
  sync();
  const stops = [
    useSettings.subscribe((now, before) => {
      const changed = (['place', 'prayerAlerts', 'reminderHour'] as const).some(
        (key) => now[key] !== before[key],
      );
      if (changed) sync();
    }),
    usePrayerReading.subscribe(sync),
  ];
  return () => stops.forEach((stop) => stop());
}

/** Memanggil `open` saat pengguna menyentuh pemberitahuan, termasuk yang membuka aplikasi. */
export function onReminderOpened(open: (href: Reminder['href']) => void): () => void {
  if (!canRemind) return () => {};
  let stopped = false;
  let remove = () => {};
  void loadNotifications().then((Notifications) => {
    if (stopped) return;
    const handle = (response: NotificationResponse | null) => {
      const href = response?.notification.request.content.data?.href;
      if (href === '/hafalan' || href === '/ibadah' || href === '/ibadah/bacaan') open(href);
    };
    handle(Notifications.getLastNotificationResponse());
    Notifications.clearLastNotificationResponse();
    const subscription = Notifications.addNotificationResponseReceivedListener(handle);
    remove = () => subscription.remove();
  });
  return () => {
    stopped = true;
    remove();
  };
}

async function replaceAll(reminders: readonly Reminder[]): Promise<void> {
  const Notifications = await loadNotifications();
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (reminders.length === 0) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: 'Pengingat shalat dan murojaah',
    importance: Notifications.AndroidImportance.HIGH,
  });
  const { SchedulableTriggerInputTypes: Type } = Notifications;
  for (const { title, body, href, when } of reminders) {
    await Notifications.scheduleNotificationAsync({
      content: { title, body, sound: true, data: { href } },
      trigger:
        'at' in when
          ? { type: Type.DATE, date: when.at, channelId: CHANNEL }
          : { type: Type.DAILY, hour: when.hour, minute: 0, channelId: CHANNEL },
    });
  }
}
