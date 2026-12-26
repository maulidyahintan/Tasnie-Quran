import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Choice } from '../components/Choice';
import { IconBadge } from '../components/IconTile';
import { Row } from '../components/Row';
import { RowGroup } from '../components/RowGroup';
import { Screen } from '../components/Screen';
import { Section } from '../components/Section';
import { SwitchRow } from '../components/SwitchRow';
import { ReciterList } from '../features/reader/ReciterList';
import { CORRECTION_ITEMS, STRICTNESS_ITEMS, strictnessHelp } from '../features/recite/options';
import { usePrayerAlerts } from '../features/worship/usePrayerAlerts';
import { canBackup, exportBackup, importBackup } from '../services/backup';
import { askReminderPermission, canRemind } from '../services/reminders';
import { DAILY_TARGETS, useSettings, type ThemeMode } from '../stores/settings';

const THEMES: readonly { value: ThemeMode; label: string }[] = [
  { value: 'system', label: 'Ikut perangkat' },
  { value: 'light', label: 'Terang' },
  { value: 'dark', label: 'Malam' },
  { value: 'black', label: 'Hitam pekat' },
];
const TARGETS = DAILY_TARGETS.map((value) => ({ value: value as number, label: `${value} ayat` }));
const HOURS = [-1, 5, 8, 16, 18, 20].map((value) => ({
  value,
  label: value < 0 ? 'Mati' : `${String(value).padStart(2, '0')}.00`,
}));
const SHIFTS = [-1, 0, 1].map((value) => ({
  value,
  label: value === 0 ? 'Sesuai hisab' : value > 0 ? 'Maju 1 hari' : 'Mundur 1 hari',
}));

export default function SettingsScreen() {
  const { theme, dailyTarget, correction, strictness, place, hijriShift, update } = useSettings();
  return (
    <Screen title="Pengaturan">
      <Section title="Tema">
        <Choice
          scroll
          label="Tema"
          items={THEMES}
          value={theme}
          onChange={(value) => update({ theme: value })}
        />
      </Section>
      <Section title="Ibadah harian">
        <RowGroup>
          <Row
            title={place ? place.name : 'Pilih kota'}
            detail="Untuk waktu shalat dan kiblat"
            left={<IconBadge icon="location" />}
            chevron
            onPress={() => router.push('/ibadah/lokasi')}
          />
        </RowGroup>
        {canRemind && <Reminders hasPlace={place !== null} />}
        <AppText variant="heading">Tanggal Hijriah</AppText>
        <Choice
          scroll
          label="Koreksi tanggal Hijriah"
          items={SHIFTS}
          value={hijriShift}
          onChange={(value) => update({ hijriShift: value })}
        />
      </Section>
      <Section title="Hafalan">
        <AppText variant="heading">Target harian</AppText>
        <Choice
          scroll
          label="Target harian"
          items={TARGETS}
          value={dailyTarget}
          onChange={(value) => update({ dailyTarget: value })}
        />
        <AppText variant="heading">Saat ada kesalahan</AppText>
        <Choice
          label="Saat ada kesalahan"
          items={CORRECTION_ITEMS}
          value={correction}
          onChange={(value) => update({ correction: value })}
        />
        <AppText variant="heading">Ketelitian menyimak</AppText>
        <Choice
          label="Ketelitian"
          items={STRICTNESS_ITEMS}
          value={strictness}
          onChange={(value) => update({ strictness: value })}
        />
        <AppText variant="small" tone="muted">
          {strictnessHelp(strictness)}
        </AppText>
      </Section>
      <Section title="Qori">
        <ReciterList />
      </Section>
      {canBackup && (
        <Section title="Cadangan data">
          <Backup />
        </Section>
      )}
      <Section title="Tentang">
        <RowGroup>
          <Row
            title="Panduan"
            detail="Semua fitur dan cara memakainya"
            left={<IconBadge icon="help-buoy" />}
            chevron
            onPress={() => router.push('/panduan')}
          />
          <Row
            title="Sumber dan rujukan"
            detail="Asal teks, terjemahan, hadits, audio, dan materi tajwid"
            left={<IconBadge icon="library" tint="kunyit" />}
            chevron
            onPress={() => router.push('/sumber')}
          />
          <Row
            title="Kebijakan privasi"
            detail="Data apa yang dipakai dan ke mana perginya"
            left={<IconBadge icon="shield-checkmark" tint="daun" />}
            chevron
            onPress={() => router.push('/privasi')}
          />
        </RowGroup>
        <AppText variant="small" tone="muted">
          Tasnie Quran {Constants.expoConfig?.version}, bagian dari Tasnie Channel dan Tasnie Journey. Gratis,
          tanpa iklan. Hafalan, catatan, dan lokasimu tidak pernah dikirim ke kami.
        </AppText>
      </Section>
    </Screen>
  );
}

function Reminders({ hasPlace }: { hasPlace: boolean }) {
  const reminderHour = useSettings((s) => s.reminderHour);
  const update = useSettings((s) => s.update);
  const alerts = usePrayerAlerts();
  const [denied, setDenied] = useState(false);

  const setHour = async (value: number) => {
    const allowed = value < 0 || (await askReminderPermission());
    setDenied(!allowed);
    if (allowed) update({ reminderHour: value < 0 ? null : value });
  };

  return (
    <>
      {hasPlace && (
        <RowGroup>
          <SwitchRow title="Ingatkan waktu shalat" value={alerts.enabled} onChange={alerts.toggle} />
        </RowGroup>
      )}
      <AppText variant="heading">Pengingat murojaah</AppText>
      <Choice
        scroll
        label="Pengingat murojaah"
        items={HOURS}
        value={reminderHour ?? -1}
        onChange={(value) => void setHour(value)}
      />
      {(denied || alerts.denied) && (
        <AppText variant="small" tone="secang">
          Izin pemberitahuan ditolak. Nyalakan lewat pengaturan perangkat untuk Tasnie Quran.
        </AppText>
      )}
    </>
  );
}

const RESTORE_MESSAGES = {
  pulih: 'Data berhasil dipulihkan.',
  gagal: 'Berkas itu bukan cadangan Tasnie Quran. Data di perangkat tidak berubah.',
  batal: null,
};

function Backup() {
  const [message, setMessage] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  return (
    <Card>
      <AppText tone="muted">
        Simpan hafalan, catatan, dan ayat tersimpan ke satu berkas. Berguna saat ganti ponsel.
      </AppText>
      <Button
        label="Simpan cadangan"
        icon="cloud-upload-outline"
        kind="secondary"
        onPress={() =>
          void exportBackup().catch(() => setMessage('Cadangan gagal dibuat. Periksa ruang penyimpanan.'))
        }
      />
      {confirming ? (
        <>
          <AppText variant="small">Data di perangkat ini akan diganti dengan isi berkas cadangan.</AppText>
          <Button
            label="Pilih berkas dan ganti"
            onPress={() => {
              setConfirming(false);
              void importBackup().then((result) => setMessage(RESTORE_MESSAGES[result]));
            }}
          />
          <Button label="Tidak jadi" kind="quiet" onPress={() => setConfirming(false)} />
        </>
      ) : (
        <Button label="Pulihkan dari berkas" kind="quiet" onPress={() => setConfirming(true)} />
      )}
      {message && (
        <AppText variant="small" tone="muted" accessibilityLiveRegion="polite">
          {message}
        </AppText>
      )}
    </Card>
  );
}
