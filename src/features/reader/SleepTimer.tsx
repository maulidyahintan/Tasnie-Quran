import { AppText } from '../../components/AppText';
import { Choice } from '../../components/Choice';
import { murattal } from '../../services/audio/murattal';
import { usePlayer } from '../../stores/player';

const ITEMS = [
  { value: 0, label: 'Mati' },
  { value: 15, label: '15 menit' },
  { value: 30, label: '30 menit' },
  { value: 60, label: '1 jam' },
];

/** Pengatur waktu tidur: murattal berhenti sendiri di akhir ayat. */
export function SleepTimer() {
  const minutes = usePlayer((s) => s.sleepMinutes);
  return (
    <>
      <AppText variant="heading">Berhenti otomatis</AppText>
      <Choice
        scroll
        label="Berhenti otomatis"
        items={ITEMS}
        value={minutes ?? 0}
        onChange={(value) => murattal.setSleep(value === 0 ? null : value)}
      />
    </>
  );
}
