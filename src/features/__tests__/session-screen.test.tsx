import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import * as Audio from 'expo-audio';
import { ExpoSpeechRecognitionModule } from 'expo-speech-recognition';
import SessionScreen from '../../app/hafalan/sesi';
import { toIndex } from '../../domain/quran/refs';
import { useProgress } from '../../stores/progress';
import { DEFAULT_SETTINGS, useSettings } from '../../stores/settings';

jest.mock('expo-router', () => ({
  router: {
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    dismissTo: jest.fn(),
    canGoBack: () => true,
  },
  useLocalSearchParams: () => ({ surah: '112' }),
}));

/** Daftar virtual butuh ukuran layar nyata; di tes cukup dirender semua. */

const speech = ExpoSpeechRecognitionModule as unknown as {
  emit: (event: string, payload: unknown) => void;
  start: jest.Mock;
};
const { players } = Audio as unknown as { players: { source: string; emit: (status: object) => void }[] };

const say = (transcript: string, isFinal = true) =>
  act(async () => speech.emit('result', { isFinal, results: [{ transcript }] }));

async function openSession() {
  await render(<SessionScreen />);
  await fireEvent.press(screen.getByLabelText('Mulai membaca'));
  await waitFor(() => expect(screen.getByText('Menyimak. Silakan membaca.')).toBeTruthy());
}

beforeEach(() => {
  useSettings.setState({ ...DEFAULT_SETTINGS, micConsent: true });
  useProgress.setState({ memory: {}, log: {} });
  speech.start.mockClear();
  players.length = 0;
});

describe('layar menyimak', () => {
  it('kata tertutup sampai dibaca benar', async () => {
    await openSession();
    expect(screen.getAllByLabelText('Kata tertutup')).toHaveLength(15);
    await say('قل هو الله احد', false);
    expect(screen.getAllByLabelText('Kata tertutup')).toHaveLength(11);
  });

  it('salah baca: memutar kata yang benar, lalu menyimak lagi', async () => {
    await openSession();
    await say('قل هو الله الصمد');
    expect(screen.getByText(/Belum tepat/)).toBeTruthy();
    expect(players[0].source).toContain('112_001_004.mp3');

    await act(async () => players[0].emit({ didJustFinish: true }));
    await waitFor(() => expect(speech.start).toHaveBeenCalledTimes(2));
    expect(screen.getByText('Ulangi mulai dari kata yang ditandai')).toBeTruthy();
  });

  it('menampilkan hasil dan menjadwalkan murojaah setelah selesai', async () => {
    await openSession();
    await say('قل هو الله احد الله الصمد لم يلد ولم يولد ولم يكن له كفوا احد');
    await waitFor(() => expect(screen.getByText('Masyaallah, lancar semua')).toBeTruthy(), { timeout: 3000 });
    const { memory } = useProgress.getState();
    expect(Object.keys(memory)).toHaveLength(4);
    expect(memory[toIndex({ surah: 112, ayah: 1 })].level).toBe(1);
  });

  it('izin mikrofon ditolak dijelaskan kepada pengguna', async () => {
    (ExpoSpeechRecognitionModule as unknown as { granted: boolean }).granted = false;
    await render(<SessionScreen />);
    await fireEvent.press(screen.getByLabelText('Mulai membaca'));
    await waitFor(() => expect(screen.getByText(/Izin mikrofon/)).toBeTruthy());
    (ExpoSpeechRecognitionModule as unknown as { granted: boolean }).granted = true;
  });

  it('pertama kali: menjelaskan pemakaian suara sebelum mikrofon menyala', async () => {
    useSettings.setState({ micConsent: false });
    await render(<SessionScreen />);
    await fireEvent.press(screen.getByLabelText('Mulai membaca'));
    expect(screen.getByText('Tasnie Quran tidak menyimpan rekaman suaramu.')).toBeTruthy();
    expect(speech.start).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByText('Setuju dan mulai'));
    await waitFor(() => expect(speech.start).toHaveBeenCalledTimes(1));
    expect(useSettings.getState().micConsent).toBe(true);
  });

  it('tetap bisa dipakai tanpa mikrofon lewat "Buka kata"', async () => {
    await render(<SessionScreen />);
    await fireEvent.press(screen.getByText('Buka kata'));
    expect(screen.getAllByLabelText('Kata tertutup')).toHaveLength(14);
  });
});
