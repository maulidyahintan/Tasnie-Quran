import { setAudioModeAsync } from 'expo-audio';

/**
 * Pengenal suara mengubah sesi audio iOS menjadi mode rekam, yang membuat suara
 * pelan. Karena itu mode putar dipasang ulang setiap kali akan memutar.
 */
export async function enablePlaybackMode(): Promise<void> {
  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
      allowsRecording: false,
    });
  } catch {
    // Pemutaran tetap berjalan dengan mode bawaan perangkat.
  }
}
