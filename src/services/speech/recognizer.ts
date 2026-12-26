import type * as SpeechLibrary from 'expo-speech-recognition';
import { Platform } from 'react-native';
import { TranscriptBuffer, type TranscriptChunk } from '../../domain/recitation/transcript';

/**
 * Pembungkus pengenal suara bawaan perangkat (Google di Android, Siri di iOS,
 * Web Speech di peramban). Gratis dan tanpa server sendiri.
 *
 * Bagian lain aplikasi hanya mengenal antarmuka `RecognizerEvents`, sehingga
 * mesin lain (misalnya Whisper di perangkat) bisa dipasang tanpa mengubah layar.
 */
export interface RecognizerEvents {
  onChunk: (chunk: TranscriptChunk) => void;
  onListening: (listening: boolean) => void;
  /** 0-1, untuk gambar gelombang mikrofon. */
  onVolume: (level: number) => void;
  onError: (message: string) => void;
}

type SpeechModule = typeof SpeechLibrary.ExpoSpeechRecognitionModule;
type ErrorCode = SpeechLibrary.ExpoSpeechRecognitionErrorCode;

const LANGUAGE = 'ar-SA';
const RESTART_DELAY_MS = 250;
/** Batas mulai ulang beruntun tanpa hasil, agar tidak berputar terus saat mesin bermasalah. */
const MAX_IDLE_RESTARTS = 8;

const RECOVERABLE: readonly ErrorCode[] = ['no-speech', 'speech-timeout', 'aborted', 'busy', 'client'];

const MESSAGES: Partial<Record<ErrorCode, string>> = {
  'not-allowed': 'Izin mikrofon atau pengenalan suara belum diberikan. Aktifkan di pengaturan perangkat.',
  'service-not-allowed':
    'Pengenal suara tidak aktif. Di Android, pasang dan aktifkan aplikasi Google. Di iPhone, aktifkan Siri dan Dikte.',
  'language-not-supported':
    'Bahasa Arab belum tersedia di pengenal suara perangkat ini. Tambahkan bahasa Arab di pengaturan suara.',
  network: 'Pengenal suara butuh internet. Periksa koneksi, lalu coba lagi.',
  'audio-capture': 'Mikrofon sedang dipakai aplikasi lain.',
  interrupted: 'Mikrofon terhenti karena panggilan atau aplikasi lain.',
  'too-many-requests': 'Pengenal suara sedang sibuk. Tunggu sebentar, lalu coba lagi.',
};

/** Modul asli tidak ada di Expo Go, jadi dimuat dengan aman saat dibutuhkan. */
function loadModule(): SpeechModule | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return (require('expo-speech-recognition') as typeof SpeechLibrary).ExpoSpeechRecognitionModule;
  } catch {
    return null;
  }
}

let cached: SpeechModule | null | undefined;
const speech = (): SpeechModule | null => (cached === undefined ? (cached = loadModule()) : cached);

export function isRecognizerAvailable(): boolean {
  try {
    return speech()?.isRecognitionAvailable() ?? false;
  } catch {
    return false;
  }
}

export class Recognizer {
  private active = false;
  /** Naik setiap mulai atau berhenti, supaya izin yang terlambat dijawab tidak menyalakan mikrofon. */
  private request = 0;
  private buffer = new TranscriptBuffer();
  private subscriptions: { remove: () => void }[] = [];
  private restartTimer: ReturnType<typeof setTimeout> | null = null;
  private idleRestarts = 0;
  private hints: readonly string[] = [];

  constructor(private readonly events: RecognizerEvents) {}

  /** `hints` membantu mesin mengenali kosakata Al-Qur'an; kosongkan pada mode ketat. */
  async start(hints: readonly string[]): Promise<boolean> {
    const module = speech();
    if (!module) {
      this.events.onError('Fitur menyimak butuh versi aplikasi yang sudah di-build, bukan Expo Go.');
      return false;
    }
    if (this.active) return true;
    const request = ++this.request;
    const permission = await module.requestPermissionsAsync();
    // Sudah dihentikan atau diganti permintaan yang lebih baru; bukan kegagalan.
    if (request !== this.request) return true;
    if (!permission.granted) {
      this.events.onError(MESSAGES['not-allowed']!);
      return false;
    }
    this.active = true;
    this.hints = hints;
    this.idleRestarts = 0;
    this.buffer = new TranscriptBuffer();
    this.subscribe(module);
    this.begin(module);
    return true;
  }

  /** Berhenti seketika; ucapan yang belum diproses dibuang. */
  stop(): void {
    this.request += 1;
    if (!this.active) return;
    this.active = false;
    if (this.restartTimer) clearTimeout(this.restartTimer);
    this.restartTimer = null;
    for (const subscription of this.subscriptions) subscription.remove();
    this.subscriptions = [];
    speech()?.abort();
    this.events.onListening(false);
    this.events.onVolume(0);
  }

  private begin(module: SpeechModule): void {
    // Android 12 ke bawah tidak mendukung mode terus-menerus; ditutup dengan mulai ulang.
    const continuous = Platform.OS !== 'android' || Number(Platform.Version) >= 33;
    module.start({
      lang: LANGUAGE,
      interimResults: true,
      continuous,
      maxAlternatives: 1,
      addsPunctuation: false,
      contextualStrings: [...this.hints],
      volumeChangeEventOptions: { enabled: true, intervalMillis: 150 },
    });
  }

  private subscribe(module: SpeechModule): void {
    this.subscriptions = [
      module.addListener('start', () => this.events.onListening(true)),
      module.addListener('result', (event) => {
        this.idleRestarts = 0;
        const transcript = event.results[0]?.transcript ?? '';
        this.emit(this.buffer.push(transcript, event.isFinal));
      }),
      module.addListener('volumechange', ({ value }) =>
        this.events.onVolume(Math.min(1, Math.max(0, value / 10))),
      ),
      module.addListener('error', ({ error }) => this.onError(error)),
      module.addListener('end', () => this.onEnd(module)),
    ];
  }

  private emit(chunks: readonly TranscriptChunk[]): void {
    for (const chunk of chunks) {
      if (!this.active) return; // layar bisa menghentikan mikrofon di tengah pemrosesan
      this.events.onChunk(chunk);
    }
  }

  private onError(code: ErrorCode): void {
    if (!this.active || RECOVERABLE.includes(code)) return;
    this.stop();
    this.events.onError(MESSAGES[code] ?? 'Pengenal suara berhenti. Coba mulai lagi.');
  }

  private onEnd(module: SpeechModule): void {
    if (!this.active) return;
    const rest = this.buffer.flush();
    if (rest) this.emit([rest]);
    if (!this.active) return;
    this.idleRestarts += 1;
    if (this.idleRestarts > MAX_IDLE_RESTARTS) {
      this.stop();
      this.events.onError('Tidak ada suara terdengar. Tekan mikrofon untuk melanjutkan.');
      return;
    }
    this.restartTimer = setTimeout(() => {
      if (this.active) this.begin(module);
    }, RESTART_DELAY_MS);
  }
}
