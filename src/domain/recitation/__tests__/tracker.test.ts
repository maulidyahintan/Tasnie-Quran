import { getAyah, getAyahs } from '../../quran/repository';
import { SURAHS } from '../../quran/surahs';
import { tokenize } from '../arabic';
import {
  accuracyOf,
  buildPassage,
  createTracker,
  feed,
  hint,
  isComplete,
  rewindTo,
  scoreByAyah,
  type FeedOptions,
  type PassageWord,
  type TrackerState,
} from '../tracker';

const FINAL: FeedOptions = { final: true, level: 'normal' };
const LIVE: FeedOptions = { final: false, level: 'normal' };

const passageOf = (surah: number, ...ayahs: number[]) =>
  buildPassage(ayahs.map((ayah) => getAyah({ surah, ayah })));

const say = (passage: PassageWord[], text: string, options = FINAL, state = createTracker(passage)) =>
  feed(passage, state, tokenize(text), options);

const issuesOf = (result: ReturnType<typeof feed>) => result.issues.map((i) => [i.index, i.kind]);

describe('bacaan benar', () => {
  it("setiap ayat dalam Al-Qur'an diterima saat dibaca tepat", () => {
    const rejected: string[] = [];
    for (const surah of SURAHS) {
      for (const ayah of getAyahs(surah.number)) {
        const passage = buildPassage([ayah]);
        const { state, issues } = feed(passage, createTracker(passage), tokenize(ayah.imlai.join(' ')), {
          final: true,
          level: 'ketat',
        });
        if (issues.length > 0 || !isComplete(state)) rejected.push(`${ayah.surah}:${ayah.ayah}`);
      }
    }
    expect(rejected).toEqual([]);
  });

  it("menerima ta'awudz dan basmalah sebelum surah", () => {
    const passage = passageOf(112, 1, 2);
    const result = say(
      passage,
      'أعوذ بالله من الشيطان الرجيم بسم الله الرحمن الرحيم قل هو الله أحد الله الصمد',
    );
    expect(result.issues).toEqual([]);
    expect(isComplete(result.state)).toBe(true);
  });

  it('basmalah sebelum Ar-Rahman tidak dihitung sebagai ayat pertama', () => {
    const passage = passageOf(55, 1, 2);
    const partial = say(passage, 'بسم الله الرحمن الرحيم');
    expect(partial.state.position).toBe(0);
    expect(partial.issues).toEqual([]);
    expect(isComplete(say(passage, 'الرحمن علم القرآن', FINAL, partial.state).state)).toBe(true);
  });

  it("huruf muqaththa'ah diterima baik ditulis maupun dieja", () => {
    for (const text of ['الم', 'ألف لام ميم', 'الف لام ميم ذلك الكتاب']) {
      const passage = passageOf(2, 1, 2);
      const { state, issues } = say(passage, text);
      expect(issues).toEqual([]);
      expect(state.statuses[0]).toBe('correct');
    }
    const kahf = passageOf(19, 1);
    expect(isComplete(say(kahf, 'كاف ها يا عين صاد').state)).toBe(true);
  });

  it('mengulang bacaan karena napas bukan kesalahan', () => {
    const passage = passageOf(1, 2, 3, 4);
    const result = say(
      passage,
      'الحمد لله رب العالمين الرحمن الرحيم رب العالمين الرحمن الرحيم مالك يوم الدين',
    );
    expect(result.issues).toEqual([]);
    expect(isComplete(result.state)).toBe(true);
  });

  it('langsung membetulkan diri sendiri bukan kesalahan', () => {
    const passage = passageOf(114, 1);
    const result = say(passage, 'قل أعوذ برب الفلق برب الناس');
    expect(result.issues).toEqual([]);
    expect(isComplete(result.state)).toBe(true);
  });

  it('kata yang terdengar menyatu tetap dikenali', () => {
    const passage = passageOf(109, 1);
    expect(isComplete(say(passage, 'قل ياأيها الكافرون').state)).toBe(true);
  });
});

describe('bacaan salah', () => {
  it('menandai kata yang terlewat', () => {
    const passage = passageOf(1, 7);
    const result = say(passage, 'صراط الذين عليهم غير المغضوب عليهم ولا الضالين');
    expect(issuesOf(result)).toEqual([[2, 'missed']]);
    expect(isComplete(result.state)).toBe(true);
  });

  it('menandai kata yang diganti kata lain', () => {
    const passage = passageOf(2, 7);
    const result = say(passage, 'ختم الله على قلوبهم وعلى سمعهم وعلى أبصارهم غشاوة ولهم عذاب أليم');
    expect(issuesOf(result)).toEqual([[11, 'wrong']]);
    expect(result.issues[0].heard).toBe('اليم');
  });

  it('menegur saat bacaan berhenti di kata yang salah', () => {
    const passage = passageOf(113, 1);
    const result = say(passage, 'قل أعوذ برب الناس');
    expect(issuesOf(result)).toEqual([[3, 'wrong']]);
    expect(result.state.position).toBe(3);
  });

  it('satu kata dibuang dari ayat mana pun pasti terdeteksi', () => {
    const undetected: string[] = [];
    for (const surah of SURAHS.slice(77)) {
      for (const ayah of getAyahs(surah.number)) {
        if (ayah.words.length < 6) continue;
        const drop = Math.floor(ayah.words.length / 2);
        const spoken = ayah.imlai.filter((_, i) => i !== drop);
        const passage = buildPassage([ayah]);
        const { state, issues } = feed(passage, createTracker(passage), tokenize(spoken.join(' ')), FINAL);
        if (issues.length === 0 && isComplete(state)) undetected.push(`${ayah.surah}:${ayah.ayah}`);
      }
    }
    expect(undetected).toEqual([]);
  });
});

describe('hasil sementara', () => {
  it('tidak menegur kata terakhir yang belum selesai diucapkan', () => {
    const passage = passageOf(1, 2);
    const result = say(passage, 'الحمد لله ر', LIVE);
    expect(result.issues).toEqual([]);
    expect(result.state.position).toBe(2);
  });

  it('menunggu kepastian sebelum menyatakan ada kata terlewat', () => {
    const passage = passageOf(1, 2);
    expect(say(passage, 'الحمد رب', LIVE).issues).toEqual([]);
    expect(issuesOf(say(passage, 'الحمد رب العالمين', LIVE))).toEqual([[1, 'missed']]);
  });

  it('hasil sementara yang bertambah menuju keadaan sama dengan hasil akhir', () => {
    const passage = passageOf(67, 1, 2);
    const words = passage.map((w) => w.spoken.forms[0]);
    const base = createTracker(passage);
    let live = base;
    for (let n = 1; n <= words.length; n++) {
      const result = feed(passage, base, words.slice(0, n), LIVE);
      expect(result.issues).toEqual([]);
      expect(result.state.position).toBeGreaterThanOrEqual(live.position);
      live = result.state;
    }
    expect(isComplete(live)).toBe(true);
  });

  it('menegur saat pembaca jelas tersesat', () => {
    const passage = passageOf(112, 1, 2, 3);
    const result = say(passage, 'قل هو الله أحد إنا أعطيناك الكوثر فصل', LIVE);
    expect(issuesOf(result)).toEqual([[4, 'wrong']]);
  });
});

describe('tingkat ketelitian', () => {
  it('beda huruf mirip ditoleransi pada mode santai, ditolak pada mode ketat', () => {
    const passage = passageOf(1, 6);
    const text = 'اهدنا السراط المستقيم';
    expect(say(passage, text, { final: true, level: 'santai' }).issues).toEqual([]);
    expect(say(passage, text, { final: true, level: 'ketat' }).issues).toHaveLength(1);
  });

  it('kata pendek yang berbeda makna tidak pernah disamakan', () => {
    const passage = passageOf(105, 4); // تَرْمِيهِم بِحِجَارَةٍ مِّن سِجِّيلٍ
    expect(say(passage, 'ترميهم بحجارة عن سجيل').issues).toHaveLength(1);
  });
});

describe('bantuan dan penilaian', () => {
  const passage = passageOf(112, 1, 2);

  it('kata yang dibuka dicatat sebagai dibantu, bukan benar', () => {
    let state: TrackerState = say(passage, 'قل هو').state;
    state = hint(state);
    state = say(passage, 'أحد الله الصمد', FINAL, state).state;
    expect(state.statuses[2]).toBe('hinted');
    expect(isComplete(state)).toBe(true);
    expect(accuracyOf(state)).toBe(83);
    expect(scoreByAyah(passage, state)).toEqual([
      { ref: { surah: 112, ayah: 1 }, total: 4, mistakes: 0, hints: 1, finished: true },
      { ref: { surah: 112, ayah: 2 }, total: 2, mistakes: 0, hints: 0, finished: true },
    ]);
  });

  it('mengulang setelah ditegur tetap mencatat kesalahan pertama', () => {
    const first = say(passage, 'قل هو الله الصمد');
    const index = first.issues[0].index;
    const statuses = [...first.state.statuses];
    statuses[index] = 'wrong';
    const retry = rewindTo({ ...first.state, statuses }, index);
    const done = say(passage, 'أحد الله الصمد', FINAL, retry).state;
    expect(isComplete(done)).toBe(true);
    expect(done.statuses[index]).toBe('wrong');
  });

  it('bacaan yang belum selesai ditandai belum tuntas', () => {
    const { state } = say(passage, 'قل هو الله أحد الله');
    expect(scoreByAyah(passage, state).map((s) => s.finished)).toEqual([true, false]);
  });
});
