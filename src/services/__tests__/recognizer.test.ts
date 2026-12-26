import { ExpoSpeechRecognitionModule } from 'expo-speech-recognition';
import { Recognizer } from '../speech/recognizer';

const speech = ExpoSpeechRecognitionModule as unknown as {
  granted: boolean;
  start: jest.Mock;
  abort: jest.Mock;
  emit: (event: string, payload: unknown) => void;
};

const say = (transcript: string, isFinal: boolean) =>
  speech.emit('result', { isFinal, results: [{ transcript }] });

function setup() {
  const events = { onChunk: jest.fn(), onListening: jest.fn(), onVolume: jest.fn(), onError: jest.fn() };
  return { events, recognizer: new Recognizer(events) };
}

beforeEach(() => {
  jest.useFakeTimers();
  speech.granted = true;
  speech.start.mockClear();
  speech.abort.mockClear();
});
afterEach(() => jest.useRealTimers());

describe('pengenal suara', () => {
  it('meminta bahasa Arab dan meneruskan ucapan', async () => {
    const { events, recognizer } = setup();
    await recognizer.start(['قل']);
    expect(speech.start).toHaveBeenCalledWith(
      expect.objectContaining({ lang: 'ar-SA', interimResults: true, contextualStrings: ['قل'] }),
    );
    say('قل هو', false);
    expect(events.onChunk).toHaveBeenCalledWith({ tokens: ['قل', 'هو'], final: false });
    recognizer.stop();
  });

  it('menyala lagi sendiri ketika mesin berhenti karena jeda napas', async () => {
    const { events, recognizer } = setup();
    await recognizer.start([]);
    say('قل هو', false);
    speech.emit('end', null);
    expect(events.onChunk).toHaveBeenLastCalledWith({ tokens: ['قل', 'هو'], final: true });
    jest.runOnlyPendingTimers();
    expect(speech.start).toHaveBeenCalledTimes(2);
    recognizer.stop();
  });

  it('tidak menyala lagi setelah dihentikan pengguna', async () => {
    const { events, recognizer } = setup();
    await recognizer.start([]);
    recognizer.stop();
    speech.emit('end', null);
    jest.runAllTimers();
    say('قل', true);
    expect(speech.start).toHaveBeenCalledTimes(1);
    expect(events.onChunk).not.toHaveBeenCalled();
  });

  it('berhenti dengan pesan jelas bila mesin terus gagal', async () => {
    const { events, recognizer } = setup();
    await recognizer.start([]);
    for (let i = 0; i < 12; i++) {
      speech.emit('end', null);
      jest.runOnlyPendingTimers();
    }
    expect(speech.start.mock.calls.length).toBeLessThan(12);
    expect(events.onError).toHaveBeenCalledTimes(1);
  });

  it('izin ditolak dan galat jaringan menjelaskan langkah berikutnya', async () => {
    const denied = setup();
    speech.granted = false;
    expect(await denied.recognizer.start([])).toBe(false);
    expect(denied.events.onError.mock.calls[0][0]).toContain('Izin mikrofon');

    speech.granted = true;
    const offline = setup();
    await offline.recognizer.start([]);
    speech.emit('error', { error: 'no-speech' });
    expect(offline.events.onError).not.toHaveBeenCalled();
    speech.emit('error', { error: 'network' });
    expect(offline.events.onError.mock.calls[0][0]).toContain('internet');
  });

  it('tidak menyala bila dihentikan saat dialog izin masih terbuka', async () => {
    const { recognizer } = setup();
    const starting = recognizer.start([]);
    recognizer.stop();
    await starting;
    expect(speech.start).not.toHaveBeenCalled();
  });

  it('dua permintaan cepat hanya menyalakan satu mikrofon', async () => {
    const { recognizer } = setup();
    await Promise.all([recognizer.start([]), recognizer.start([])]);
    expect(speech.start).toHaveBeenCalledTimes(1);
    recognizer.stop();
  });
});
