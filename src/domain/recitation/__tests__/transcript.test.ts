import { TranscriptBuffer } from '../transcript';

const final = (chunks: ReturnType<TranscriptBuffer['push']>) =>
  chunks.map((c) => [c.tokens.join(' '), c.final]);

describe('TranscriptBuffer', () => {
  it('meneruskan hasil sementara lalu hasil akhir', () => {
    const buffer = new TranscriptBuffer();
    expect(final(buffer.push('قل هو', false))).toEqual([['قل هو', false]]);
    expect(final(buffer.push('قل هو الله', true))).toEqual([['قل هو الله', true]]);
    expect(buffer.flush()).toBeNull();
  });

  it('menyelamatkan transkrip yang mendadak dikosongkan (perilaku iOS 18)', () => {
    const buffer = new TranscriptBuffer();
    buffer.push('قل هو الله احد', false);
    expect(final(buffer.push('الله', false))).toEqual([
      ['قل هو الله احد', true],
      ['الله', false],
    ]);
  });

  it('revisi kecil tidak dianggap pengosongan', () => {
    const buffer = new TranscriptBuffer();
    buffer.push('قل هو الله احد', false);
    expect(final(buffer.push('قل هو الله', false))).toEqual([['قل هو الله', false]]);
  });

  it('flush mengembalikan sisa saat mikrofon berhenti', () => {
    const buffer = new TranscriptBuffer();
    buffer.push('قل هو', false);
    expect(buffer.flush()).toEqual({ tokens: ['قل', 'هو'], final: true });
    expect(buffer.flush()).toBeNull();
  });
});
