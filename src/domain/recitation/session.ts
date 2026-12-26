import type { Strictness } from './arabic';
import {
  createTracker,
  feed,
  hint,
  isComplete,
  markWrong,
  rewindTo,
  type Issue,
  type PassageWord,
  type TrackerState,
} from './tracker';
import type { TranscriptChunk } from './transcript';

export type SessionMode = 'tegur' | 'catat';

export interface SessionUpdate {
  readonly state: TrackerState;
  /** Kesalahan yang baru ditemukan pada pembaruan ini. */
  readonly issue: Issue | null;
  readonly complete: boolean;
}

/** Berapa kali macet di kata yang sama sebelum mode catat melewatinya. */
const STUCK_LIMIT = 2;

/**
 * Menyimpan keadaan satu sesi menyimak.
 *
 * `base` adalah hasil yang sudah pasti. Hasil sementara dari mesin suara selalu
 * dihitung ulang dari `base`, sehingga revisi transkrip tidak menumpuk salah.
 */
export class RecitationSession {
  private base: TrackerState;
  private view: TrackerState;
  private reported = new Set<number>();
  private stuckCount = 0;
  /** Jumlah kata ucapan berjalan yang sudah diperhitungkan ke dalam `base`. */
  private consumed = 0;
  private heard = 0;

  constructor(
    private readonly passage: readonly PassageWord[],
    private readonly options: { readonly mode: SessionMode; readonly level: Strictness },
  ) {
    this.base = createTracker(passage);
    this.view = this.base;
  }

  get state(): TrackerState {
    return this.view;
  }

  accept(chunk: TranscriptChunk): SessionUpdate {
    if (isComplete(this.view)) return this.update(null);
    const tokens = chunk.tokens.slice(this.consumed);
    this.heard = chunk.final ? 0 : chunk.tokens.length;
    if (chunk.final) this.consumed = 0;
    const result = feed(this.passage, this.base, tokens, {
      final: chunk.final,
      level: this.options.level,
    });

    if (this.options.mode === 'tegur' && result.issues.length > 0) {
      return this.interrupt(result.state, result.issues[0]);
    }

    let state = result.state;
    for (const issue of result.issues) {
      state = markWrong(state, issue.index);
      if (issue.index === state.position && chunk.final) state = this.passWhenStuck(state);
    }
    this.view = state;
    if (chunk.final) this.base = state;

    const fresh = result.issues.find((issue) => !this.reported.has(issue.index)) ?? null;
    for (const issue of result.issues) this.reported.add(issue.index);
    return this.update(fresh);
  }

  /** Mode tegur: berhenti di kata yang salah dan menunggu kata itu dibaca ulang. */
  private interrupt(state: TrackerState, issue: Issue): SessionUpdate {
    this.commit(rewindTo(markWrong(state, issue.index), issue.index));
    this.resetUtterance(); // mikrofon dimulai ulang setelah pembetulan
    this.reported.add(issue.index);
    return this.update(issue);
  }

  private passWhenStuck(state: TrackerState): TrackerState {
    this.stuckCount += 1;
    if (this.stuckCount < STUCK_LIMIT) return state;
    this.stuckCount = 0;
    return { ...state, position: state.position + 1 };
  }

  /** Membuka satu kata ketika pembaca lupa. */
  hint(): SessionUpdate {
    this.commit(hint(this.view));
    // Transkrip yang sedang berjalan masih memuat kata-kata sebelum bantuan ini.
    this.consumed = this.heard;
    return this.update(null);
  }

  /** Mikrofon dimatikan: kemajuan yang sudah terlihat dipertahankan. */
  pause(): void {
    this.commit(this.view);
    this.resetUtterance();
  }

  private resetUtterance(): void {
    this.consumed = 0;
    this.heard = 0;
  }

  private commit(state: TrackerState): void {
    this.base = state;
    this.view = state;
  }

  private update(issue: Issue | null): SessionUpdate {
    return { state: this.view, issue, complete: isComplete(this.view) };
  }
}
