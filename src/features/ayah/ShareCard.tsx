import { useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { ArabicText } from '../../components/ArabicText';
import { Button } from '../../components/Button';
import { Choice } from '../../components/Choice';
import { Sheet } from '../../components/Sheet';
import { MoonMark, Sky } from '../../components/Sky';
import type { SkyPhase } from '../../domain/prayer/times';
import { getSurah } from '../../domain/quran/surahs';
import type { Ayah } from '../../domain/quran/types';
import { shareImage } from '../../services/share';
import { onSky, radius, space } from '../../theme';

const PHASES: readonly { value: SkyPhase; label: string }[] = [
  { value: 'malam', label: 'Malam' },
  { value: 'fajar', label: 'Fajar' },
  { value: 'siang', label: 'Siang' },
  { value: 'senja', label: 'Senja' },
];

/** Ayat panjang dikecilkan supaya kartunya tidak terlalu tinggi; teksnya tidak pernah dipotong. */
function sizesFor(length: number) {
  if (length < 90) return { arabic: 30, latin: 16 };
  if (length < 260) return { arabic: 24, latin: 14 };
  return { arabic: 18, latin: 12 };
}

/** Kartu gambar ayat bergaya langit Tasnie untuk dibagikan ke status atau grup. */
export function ShareImageSheet({
  ayah,
  visible,
  onClose,
}: {
  ayah: Ayah;
  visible: boolean;
  onClose: () => void;
}) {
  const card = useRef<ComponentRef<typeof View>>(null);
  const [phase, setPhase] = useState<SkyPhase>('fajar');
  const [state, setState] = useState<'siap' | 'proses' | 'gagal'>('siap');
  const size = sizesFor(ayah.text.length);

  const share = async () => {
    setState('proses');
    try {
      await shareImage(card);
      setState('siap');
    } catch {
      setState('gagal');
    }
  };

  return (
    <Sheet title="Bagikan gambar" visible={visible} onClose={onClose}>
      <View ref={card} collapsable={false}>
        <Sky phase={phase} celestial={false} style={styles.card}>
          <View style={styles.moon}>
            <MoonMark />
          </View>
          <ArabicText size={size.arabic} center color={onSky.text}>
            {ayah.text}
          </ArabicText>
          <AppText center tone="sky" style={{ fontSize: size.latin, lineHeight: size.latin * 1.55 }}>
            {ayah.translation}
          </AppText>
          <AppText variant="label" center tone="skyGold">
            QS. {getSurah(ayah.surah).name}: {ayah.ayah}
          </AppText>
          <AppText variant="small" center tone="sky" style={styles.brand}>
            Tasnie Quran
          </AppText>
        </Sky>
      </View>
      <Choice label="Suasana langit" items={PHASES} value={phase} onChange={setPhase} />
      <Button label="Bagikan" icon="share-social" busy={state === 'proses'} onPress={() => void share()} />
      {state === 'gagal' && (
        <AppText variant="small" tone="secang" center>
          Gambar gagal dibuat. Coba lagi, atau bagikan sebagai teks.
        </AppText>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    paddingHorizontal: space.xl,
    paddingTop: space.xl,
    // Tulisan tidak menyentuh cakrawala yang terang.
    paddingBottom: 96,
    gap: space.lg,
    minHeight: 360,
  },
  moon: { alignItems: 'center' },
  brand: { marginTop: space.xs },
});
