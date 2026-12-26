import { getAyah, getAyahs } from '../../quran/repository';
import { tokenize } from '../arabic';
import { RecitationSession, type SessionMode } from '../session';
import { buildPassage } from '../tracker';

const passage = buildPassage([1, 2, 3, 4].map((ayah) => getAyah({ surah: 112, ayah })));
const create = (mode: SessionMode) => new RecitationSession(passage, { mode, level: 'normal' });
const chunk = (text: string, final = true) => ({ tokens: tokenize(text), final });

describe('mode tegur', () => {
  it('berhenti di kata yang salah lalu menerima perbaikannya', () => {
    const session = create('tegur');
    const wrong = session.accept(chunk('قل هو الله الصمد'));
    expect(wrong.issue).toMatchObject({ index: 3, kind: 'wrong', heard: 'الصمد' });
    expect(wrong.state.position).toBe(3);
    expect(wrong.state.statuses[3]).toBe('wrong');
    expect(wrong.state.statuses[4]).toBe('pending');

    const fixed = session.accept(chunk('أحد الله الصمد لم يلد ولم يولد ولم يكن له كفوا أحد'));
    expect(fixed.issue).toBeNull();
    expect(fixed.complete).toBe(true);
    expect(fixed.state.statuses.filter((s) => s !== 'correct')).toEqual(['wrong']);
  });

  it('pembaca boleh mengulang dari awal ayat setelah ditegur', () => {
    const session = create('tegur');
    session.accept(chunk('قل هو الله الصمد'));
    expect(session.accept(chunk('قل هو الله أحد الله الصمد')).state.position).toBe(6);
  });
});

describe('mode catat', () => {
  it('mencatat kesalahan tanpa menghentikan bacaan', () => {
    const session = create('catat');
    const result = session.accept(chunk('قل هو الله الصمد لم يلد ولم يولد ولم يكن له كفوا أحد'));
    expect(result.complete).toBe(true);
    expect(result.issue).not.toBeNull();
    expect(result.state.statuses.slice(3, 5)).toEqual(['missed', 'missed']);
  });

  it('melewati kata setelah dua kali macet agar sesi tidak buntu', () => {
    const session = create('catat');
    session.accept(chunk('قل هو الله'));
    expect(session.accept(chunk('كبير')).state.position).toBe(3);
    expect(session.accept(chunk('كبير')).state.position).toBe(4);
    expect(session.state.statuses[3]).toBe('wrong');
  });

  it('kesalahan yang sama tidak dilaporkan dua kali', () => {
    const session = create('catat');
    const live = chunk('قل هو الله الصمد لم يلد', false);
    expect(session.accept(live).issue).not.toBeNull();
    expect(session.accept(live).issue).toBeNull();
  });
});

describe('hasil sementara dan bantuan', () => {
  it('revisi transkrip tidak menumpuk', () => {
    const session = create('catat');
    session.accept(chunk('قل هو', false));
    session.accept(chunk('قل هو الله', false));
    expect(session.accept(chunk('قل هو الله احد', false)).state.position).toBe(4);
    expect(session.accept(chunk('قل هو الله احد')).state.position).toBe(4);
  });

  it('bantuan membuka satu kata lalu bacaan berlanjut dari sana', () => {
    const session = create('tegur');
    session.accept(chunk('قل هو'));
    expect(session.hint().state).toMatchObject({ position: 3 });
    expect(session.accept(chunk('احد')).state.position).toBe(4);
  });

  it('bantuan di tengah ucapan panjang tidak membuat kata lama dinilai ulang', () => {
    const long = buildPassage(getAyahs(67).slice(0, 4));
    const session = new RecitationSession(long, { mode: 'tegur', level: 'normal' });
    const words = long.map((w) => w.spoken.forms[0]);
    session.accept({ tokens: words.slice(0, 30), final: false });
    session.hint();
    const next = session.accept({ tokens: [...words.slice(0, 30), ...words.slice(31, 36)], final: false });
    expect(next.issue).toBeNull();
    expect(next.state.position).toBe(36);
  });

  it('menjeda mikrofon tidak menghilangkan kemajuan', () => {
    const session = create('tegur');
    session.accept(chunk('قل هو الله احد', false));
    session.pause();
    const next = session.accept(chunk('الله الصمد', false));
    expect(next.issue).toBeNull();
    expect(next.state.position).toBe(6);
  });
});
