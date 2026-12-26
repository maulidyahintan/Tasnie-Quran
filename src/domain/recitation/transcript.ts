import { tokenize } from './arabic';

/**
 * Menjembatani perbedaan perilaku mesin suara:
 *  - Android/Web mengirim hasil akhir tiap jeda, lalu mulai dari kosong lagi.
 *  - iOS mengirim transkrip kumulatif, dan iOS 18 kadang mengosongkannya tanpa
 *    hasil akhir. Pengosongan mendadak itu diperlakukan sebagai hasil akhir.
 */
export interface TranscriptChunk {
  readonly tokens: readonly string[];
  readonly final: boolean;
}

export class TranscriptBuffer {
  private last: readonly string[] = [];

  push(transcript: string, final: boolean): TranscriptChunk[] {
    const tokens = tokenize(transcript);
    const chunks: TranscriptChunk[] = [];
    if (this.wasReset(tokens)) chunks.push({ tokens: this.last, final: true });
    if (tokens.length === 0 && !final) return chunks;
    chunks.push({ tokens, final });
    this.last = final ? [] : tokens;
    return chunks;
  }

  /** Dipanggil saat mesin berhenti; mengembalikan sisa yang belum diputuskan. */
  flush(): TranscriptChunk | null {
    if (this.last.length === 0) return null;
    const chunk = { tokens: this.last, final: true };
    this.last = [];
    return chunk;
  }

  private wasReset(tokens: readonly string[]): boolean {
    return this.last.length >= 3 && tokens.length <= this.last.length / 2 && tokens[0] !== this.last[0];
  }
}
