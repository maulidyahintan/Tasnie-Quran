import { AppText } from '../../components/AppText';
import { Button } from '../../components/Button';
import { Sheet } from '../../components/Sheet';

interface Props {
  visible: boolean;
  onAccept: () => void;
  onClose: () => void;
}

/** Penjelasan yang wajib tampil sebelum izin mikrofon diminta (kebijakan Data Pengguna Google Play). */
export function MicConsent({ visible, onAccept, onClose }: Props) {
  return (
    <Sheet title="Sebelum mikrofon dinyalakan" visible={visible} onClose={onClose}>
      <AppText>
        Supaya bacaanmu bisa disimak, suaramu diteruskan ke pengenal suara di perangkat ini, misalnya milik
        Google atau Apple, untuk diubah menjadi teks. Prosesnya bisa memakai internet.
      </AppText>
      <AppText>Tasnie Quran tidak menyimpan rekaman suaramu.</AppText>
      <Button label="Setuju dan mulai" icon="mic" onPress={onAccept} />
      <Button label="Nanti saja" kind="quiet" onPress={onClose} />
    </Sheet>
  );
}
