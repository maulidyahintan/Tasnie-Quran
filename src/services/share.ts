import * as Clipboard from 'expo-clipboard';
import type { ComponentRef, RefObject } from 'react';
import { Platform, Share, type View } from 'react-native';
import { getSurah } from '../domain/quran/surahs';
import type { Ayah } from '../domain/quran/types';

/** Gambar hanya bisa dibagikan dari ponsel. */
export const canShareImage = Platform.OS !== 'web';

export const ayahAsText = (ayah: Ayah): string =>
  [
    ayah.text,
    ayah.translation,
    `QS. ${getSurah(ayah.surah).name}: ${ayah.ayah} (terjemahan Kementerian Agama RI)`,
  ].join('\n\n');

export async function copyText(text: string): Promise<void> {
  await Clipboard.setStringAsync(text);
}

/** Lembar berbagi bawaan perangkat; di browser tanpa fitur itu, teksnya disalin. */
export async function shareText(text: string): Promise<'shared' | 'copied'> {
  if (Platform.OS === 'web' && typeof navigator.share !== 'function') {
    await copyText(text);
    return 'copied';
  }
  await Share.share({ message: text });
  return 'shared';
}

/** Modul gambar dimuat saat dipakai saja, supaya aplikasi tetap cepat dibuka. */
export async function shareImage(view: RefObject<ComponentRef<typeof View> | null>): Promise<void> {
  const [{ captureRef }, Sharing] = await Promise.all([
    import('react-native-view-shot'),
    import('expo-sharing'),
  ]);
  const uri = await captureRef(view, { format: 'png', quality: 1, result: 'tmpfile' });
  await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Bagikan ayat' });
}
