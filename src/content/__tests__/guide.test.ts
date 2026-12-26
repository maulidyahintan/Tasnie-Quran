import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { getDoaCollection } from '../doa';
import { GUIDE } from '../guide';
import { PRIVACY, PRIVACY_UPDATED } from '../privacy';
import { SUNNAH_READINGS } from '../sunnahReadings';

const ROOT = join(__dirname, '..', '..', '..');
const TOPICS = GUIDE.flatMap(({ topics }) => topics);

/** Berkas layar untuk satu alamat. */
const candidates = (href: string) =>
  [`${href}.tsx`, `${href}/index.tsx`, `/(tab)${href}.tsx`].map((path) => join(ROOT, 'src', 'app', path));

describe('panduan', () => {
  it('PANDUAN.md sama dengan isi di aplikasi (jalankan `yarn docs`)', () => {
    const file = readFileSync(join(ROOT, 'PANDUAN.md'), 'utf8');
    for (const { title, use, steps } of TOPICS) {
      for (const text of [title, use, ...steps]) expect(file).toContain(text);
    }
    expect(file.match(/^### /gm)).toHaveLength(TOPICS.length);
  });

  it('judul tidak kembar dan semua tombolnya menuju layar yang ada', () => {
    expect(new Set(TOPICS.map(({ title }) => title)).size).toBe(TOPICS.length);
    for (const { href } of TOPICS) {
      if (!href) continue;
      const doa = href.startsWith('/doa/') ? getDoaCollection(href.slice(5)) : null;
      expect(doa ?? candidates(href).some(existsSync)).toBeTruthy();
    }
  });
});

it('halaman web kebijakan privasi sama dengan isi di aplikasi', () => {
  const page = readFileSync(join(ROOT, 'rilis', 'privasi', 'index.html'), 'utf8');
  expect(page).toContain(PRIVACY_UPDATED);
  for (const { title, body } of PRIVACY) for (const text of [title, ...body]) expect(page).toContain(text);
});

it('bacaan sunnah berujukan dan surahnya sah', () => {
  for (const { surahs, source } of SUNNAH_READINGS) {
    expect(source).toMatch(/^HR\./);
    expect(surahs.every((surah) => surah > 1 && surah <= 114)).toBe(true);
  }
});
