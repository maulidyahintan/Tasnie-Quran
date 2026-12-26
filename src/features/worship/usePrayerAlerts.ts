import { useState } from 'react';
import { askReminderPermission } from '../../services/reminders';
import { useSettings } from '../../stores/settings';

/** Menyalakan pengingat shalat sekaligus meminta izinnya. */
export function usePrayerAlerts() {
  const enabled = useSettings((s) => s.prayerAlerts);
  const update = useSettings((s) => s.update);
  const [denied, setDenied] = useState(false);

  const toggle = async (value: boolean) => {
    const allowed = !value || (await askReminderPermission());
    setDenied(!allowed);
    if (allowed) update({ prayerAlerts: value });
  };
  return { enabled, denied, toggle: (value: boolean) => void toggle(value) };
}
