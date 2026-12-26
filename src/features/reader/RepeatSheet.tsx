import { AppText } from '../../components/AppText';
import { Choice } from '../../components/Choice';
import { RowGroup } from '../../components/RowGroup';
import { Sheet } from '../../components/Sheet';
import { SwitchRow } from '../../components/SwitchRow';
import { formatRepeat, REPEAT_OPTIONS } from '../../domain/playback/queue';
import { murattal } from '../../services/audio/murattal';
import { PLAYBACK_RATES, useSettings } from '../../stores/settings';
import { ReciterList } from './ReciterList';
import { SleepTimer } from './SleepTimer';

const REPEAT_ITEMS = REPEAT_OPTIONS.map((value) => ({ value, label: formatRepeat(value) }));
const RATE_ITEMS = PLAYBACK_RATES.map((value) => ({
  value,
  label: `${String(value).replace('.', ',')}\u00D7`,
}));

export function RepeatSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { repeatAyah, repeatRange, playbackRate, autoNext, update } = useSettings();
  return (
    <Sheet title="Atur pemutaran" visible={visible} onClose={onClose}>
      <AppText variant="heading">Ulangi tiap ayat</AppText>
      <Choice
        scroll
        label="Ulangi tiap ayat"
        items={REPEAT_ITEMS}
        value={repeatAyah}
        onChange={(value) => murattal.setRepeat(value, repeatRange)}
      />
      <AppText variant="heading">Ulangi seluruh surah atau halaman</AppText>
      <Choice
        scroll
        label="Ulangi seluruh rentang"
        items={REPEAT_ITEMS}
        value={repeatRange}
        onChange={(value) => murattal.setRepeat(repeatAyah, value)}
      />
      <RowGroup>
        <SwitchRow
          title="Lanjut otomatis"
          detail="Teruskan ke surah atau halaman berikutnya"
          value={autoNext}
          onChange={(value) => update({ autoNext: value })}
        />
      </RowGroup>
      <SleepTimer />
      <AppText variant="heading">Kecepatan</AppText>
      <Choice
        label="Kecepatan"
        items={RATE_ITEMS}
        value={playbackRate}
        onChange={(value) => murattal.setRate(value)}
      />
      <AppText variant="heading">Qori</AppText>
      <ReciterList />
    </Sheet>
  );
}
