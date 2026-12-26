/**
 * Menulis PANDUAN.md dari src/content/guide.ts dan halaman kebijakan privasi
 * (rilis/privasi/index.html) dari src/content/privacy.ts.
 *
 *   yarn docs
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { GUIDE } from '../src/content/guide.ts';
import { PRIVACY, PRIVACY_UPDATED } from '../src/content/privacy.ts';

const topic = ({ title, use, steps, note }) =>
  [
    `### ${title}`,
    use,
    steps.map((step, i) => `${i + 1}. ${step}`).join('\n'),
    ...(note ? [`> ${note}`] : []),
  ].join('\n\n');

const chapters = GUIDE.map(({ title, topics }) => [`## ${title}`, ...topics.map(topic)].join('\n\n'));

const text = [
  '# Panduan Tasnie Quran',
  'Semua fitur dan cara memakainya. Panduan yang sama ada di dalam aplikasi: Pengaturan, lalu Panduan.',
  ...chapters,
].join('\n\n');

const root = join(import.meta.dirname, '..');
writeFileSync(join(root, 'PANDUAN.md'), `${text}\n`);

const page = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Kebijakan Privasi Tasnie Quran</title>
<style>
:root { color-scheme: light dark; --kertas: #f6f3f8; --tinta: #2a2344; --nila: #453a72; }
@media (prefers-color-scheme: dark) { :root { --kertas: #1b1a2e; --tinta: #ece6f2; --nila: #f0cfa0; } }
body { margin: 0; background: var(--kertas); color: var(--tinta); font: 17px/1.65 system-ui, sans-serif; }
main { max-width: 38rem; margin: 0 auto; padding: 3rem 1.25rem 4rem; }
h1, h2 { font-family: Georgia, serif; line-height: 1.25; color: var(--nila); }
h2 { margin: 2.25rem 0 0.5rem; font-size: 1.3rem; }
</style>
</head>
<body>
<main>
<h1>Kebijakan Privasi Tasnie Quran</h1>
<p>Diperbarui ${PRIVACY_UPDATED}</p>
${PRIVACY.map(({ title, body }) => [`<h2>${title}</h2>`, ...body.map((item) => `<p>${item}</p>`)].join('\n')).join('\n')}
</main>
</body>
</html>
`;
mkdirSync(join(root, 'rilis', 'privasi'), { recursive: true });
writeFileSync(join(root, 'rilis', 'privasi', 'index.html'), page);

console.log(`OK: ${GUIDE.reduce((sum, { topics }) => sum + topics.length, 0)} topik`);
