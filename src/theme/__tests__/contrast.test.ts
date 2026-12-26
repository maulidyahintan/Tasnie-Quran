import { black, dark, light, onSky, SKIES } from '../palette';

const luminance = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const value = parseInt(hex.slice(i, i + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string): number => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
};

/** Ambang WCAG AA untuk teks biasa. Hasilnya daftar pasangan yang belum memenuhi. */
const failures = (pairs: [name: string, text: string, base: string][]) =>
  pairs
    .filter(([, text, base]) => contrast(text, base) < 4.5)
    .map(([name, text, base]) => `${name} ${contrast(text, base).toFixed(2)}`);

describe.each([
  ['terang', light],
  ['malam', dark],
  ['hitam', black],
])('tema %s mudah dibaca', (_, c) => {
  it('tulisan', () => {
    const bases = ['paper', 'surface', 'mushaf'] as const;
    const texts = ['ink', 'muted', 'nila', 'kunyit', 'secang', 'daun'] as const;
    expect(
      failures([
        ...bases.flatMap((base) =>
          texts.map((text): [string, string, string] => [`${text}/${base}`, c[text], c[base]]),
        ),
        ['onNila', c.onNila, c.nila],
        ['nilaSoft', c.nila, c.nilaSoft],
        ['kunyitSoft', c.kunyit, c.kunyitSoft],
        ['secangSoft', c.secang, c.secangSoft],
        ['daunSoft', c.daun, c.daunSoft],
        ['ink/kunyitSoft', c.ink, c.kunyitSoft],
      ]),
    ).toEqual([]);
  });

  it('warna tajwid', () => {
    expect(failures(Object.entries(c.tajweed).map(([name, color]) => [name, color, c.mushaf]))).toEqual([]);
  });
});

it('tulisan di atas langit', () => {
  expect(
    failures([
      ...Object.entries(SKIES).flatMap(([name, sky]) =>
        sky.slice(0, 3).map((color, i): [string, string, string] => [`${name}${i}`, onSky.text, color]),
      ),
      ['tombol emas', onSky.goldInk, onSky.gold],
    ]),
  ).toEqual([]);
});
