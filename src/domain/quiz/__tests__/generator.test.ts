import { createRandom } from '../../../utils/random';
import { getAyah } from '../../quran/repository';
import { createQuiz, stripMarks, type QuizKind } from '../generator';

const JUZ_30 = Array.from({ length: 37 }, (_, i) => 78 + i);
const KINDS: QuizKind[] = ['lanjutkan', 'sebelumnya', 'lengkapi', 'surah', 'simak'];
const many = (kind: QuizKind, scope = JUZ_30) =>
  Array.from({ length: 30 }, (_, seed) => createQuiz([kind], scope, 10, createRandom(seed))).flat();

describe('kuis hafalan', () => {
  it.each(KINDS)('%s: empat pilihan berbeda dan tepat satu jawaban', (kind) => {
    const questions = many(kind);
    expect(questions.length).toBeGreaterThan(200);
    for (const q of questions) {
      expect(new Set(q.options.map((o) => o.label)).size).toBe(4);
      expect(q.options.filter((o) => o.id === q.answerId)).toHaveLength(1);
    }
  });

  it('jawaban "lanjutkan" benar-benar ayat sesudahnya', () => {
    for (const q of many('lanjutkan')) {
      const next = getAyah({ surah: q.ayah.surah, ayah: q.ayah.ayah + 1 });
      expect(q.options.find((o) => o.id === q.answerId)?.label).toBe(next.text);
    }
  });

  it('jawaban "sebelumnya" benar-benar ayat sebelumnya', () => {
    for (const q of many('sebelumnya')) {
      const previous = getAyah({ surah: q.ayah.surah, ayah: q.ayah.ayah - 1 });
      expect(q.options.find((o) => o.id === q.answerId)?.label).toBe(previous.text);
    }
  });

  it('kata yang dikosongkan sesuai mushaf', () => {
    for (const q of many('lengkapi')) {
      expect(q.answerId).toBe(stripMarks(getAyah(q.ayah).words[q.blank!]));
    }
  });

  it('ayat berulang di Ar-Rahman tidak dijadikan soal', () => {
    const refrain = getAyah({ surah: 55, ayah: 13 }).imlai.join(' ');
    for (const q of many('lanjutkan', [55])) {
      expect(getAyah(q.ayah).imlai.join(' ')).not.toBe(refrain);
    }
  });

  it('benih yang sama menghasilkan soal yang sama', () => {
    const make = () => createQuiz(KINDS, JUZ_30, 10, createRandom(7));
    expect(make()).toEqual(make());
  });

  it('cakupan terlalu sempit tidak membuat aplikasi macet', () => {
    // Al-Kautsar hanya punya dua ayat yang memiliki ayat sebelumnya.
    expect(createQuiz(['sebelumnya'], [108], 10, createRandom(1))).toHaveLength(2);
  });
});
