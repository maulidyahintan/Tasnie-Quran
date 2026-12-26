/**
 * Menyusun data mushaf dari sumber mentah menjadi berkas ringkas per surah.
 *
 *   yarn data:build
 *
 * Prinsip:
 *  - Huruf dan harakat tidak pernah diketik atau diubah manual. Semuanya disalin
 *    dari Tanzil Uthmani v1.1, lalu dicocokkan kata per kata dengan rilis
 *    KFGQPC (Mujamma' Malik Fahd, Madinah). Satu saja beda => proses gagal.
 *  - Tanda waqaf berasal dari rilis KFGQPC yang sama.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import * as hb from 'harfbuzzjs';
import { loadSource } from './sources.mjs';

const ROOT = join(import.meta.dirname, '..');
const OUT = join(ROOT, 'src', 'data', 'quran');
const FONT = join(ROOT, 'node_modules/@expo-google-fonts/amiri-quran/400Regular/AmiriQuran_400Regular.ttf');
const TOTAL_AYAH = 6236;
const TOTAL_PAGES = 604;

/** Urutan ini adalah kontrak dengan src/domain/quran/tajweed.ts */
const TAJWEED_RULES = [
  'hamzat_wasl',
  'silent',
  'lam_shamsiyyah',
  'madd_2',
  'madd_246',
  'madd_muttasil',
  'madd_munfasil',
  'madd_6',
  'ghunnah',
  'ikhfa',
  'ikhfa_shafawi',
  'iqlab',
  'idghaam_ghunnah',
  'idghaam_no_ghunnah',
  'idghaam_shafawi',
  'idghaam_mutajanisayn',
  'idghaam_mutaqaribayn',
  'qalqalah',
];

const fail = (message) => {
  throw new Error(message);
};

// ---------------------------------------------------------------- pembacaan

function parseTanzilXml(xml) {
  const verses = [];
  let surah = 0;
  for (const m of xml.matchAll(/<sura index="(\d+)"|<aya index="(\d+)" text="([^"]*)"/g)) {
    if (m[1]) surah = Number(m[1]);
    else verses.push({ surah, ayah: Number(m[2]), text: dropSequentialTanween(m[3]) });
  }
  return verses;
}

/**
 * Tanzil menandai tanwin berurutan dengan mim kecil khusus untuk font me_quran.
 * Tanda itu dilepas; mim kecil iqlab (ًۢ ٌۢ ٍۭ) tetap dipertahankan.
 */
function dropSequentialTanween(text) {
  return text.replace(/([\u064B\u064C]\u0651?)\u06ED/g, '$1').replace(/(\u064D\u0651?)\u06E2/g, '$1');
}

function parseTanzilTxt(txt) {
  const verses = [];
  for (const line of txt.split(/\r?\n/)) {
    const m = /^(\d+)\|(\d+)\|(.+)$/.exec(line);
    if (!m) continue;
    const surah = Number(m[1]);
    const ayah = Number(m[2]);
    const hasBasmalah = ayah === 1 && surah !== 1 && surah !== 9;
    const prefix = hasBasmalah ? m[3].split(' ').slice(0, 4).join(' ').length + 1 : 0;
    verses.push({ surah, ayah, prefix, text: m[3].slice(prefix) });
  }
  return verses;
}

// ------------------------------------------------------- pencocokan antarmushaf

/** Menyamakan konvensi pengodean kedua sumber, tanpa menghilangkan huruf/harakat. */
function canonical(word) {
  return word
    .normalize('NFD')
    .replace(/\u0640/g, '') // tatwil
    .replace(/[\u06DF\u06E0]/g, '') // penanda huruf tidak dibaca (Tanzil)
    .replace(/\u06E1/g, '\u0652') // sukun kepala kha
    .replace(/[\u08F0\u0657]/g, '\u064B')
    .replace(/[\u08F1\u065E]/g, '\u064C')
    .replace(/[\u08F2\u0656]/g, '\u064D')
    .replace(/\u06CC/g, '\u064A')
    .replace(/\u0649/g, '\u064A');
}

/** Huruf dasar (rasm) tanpa hamzah; hamzah dikodekan berbeda oleh kedua sumber. */
const rasm = (word) =>
  canonical(word)
    .replace(/[^\u0627-\u064A\u0671]/g, '')
    .replace(/\u0671/g, '\u0627')
    .replace(/\u0621/g, '');

const RASM_WITHOUT_ALEF = (word) => rasm(word).replace(/\u0627/g, '');

/** Harakat pokok yang harus sama persis: fathah, kasrah, dhammah, tasydid. */
const vowels = (word) =>
  canonical(word)
    // KFGQPC menulis hamzah + fathah + alif sebagai أٓ (fathahnya tersirat).
    .replace(/\u0627\u0654\u0653/g, '\u064E')
    .replace(/[\u0653-\u0655]/g, '')
    // KFGQPC menulis tanwin iqlab sebagai harakat tunggal + mim kecil.
    .replace(/[\u064B\u064E](\u0651?)(?=\u06E2|\u0627\u06E2)/g, 'A$1')
    .replace(/[\u064C\u064F](\u0651?)(?=\u06E2)/g, 'U$1')
    .replace(/[\u064D\u0650](\u0651?)(?=[\u06E2\u06ED])/g, 'I$1')
    .replace(/\u064B/g, 'A')
    .replace(/\u064C/g, 'U')
    .replace(/\u064D/g, 'I')
    .replace(/[^AUI\u064E-\u0651]/g, '');

const sorted = (text) => [...text].sort().join('');

function verifyAgainstKfgqpc(verses, kfgqpcVerses) {
  const mismatches = [];
  verses.forEach((verse, i) => {
    const ours = verse.text.split(' ');
    const theirs = kfgqpcVerses[i].words;
    if (ours.length !== theirs.length) {
      const same =
        RASM_WITHOUT_ALEF(ours.join('')) === RASM_WITHOUT_ALEF(theirs.join('')) &&
        sorted(vowels(ours.join(''))) === sorted(vowels(theirs.join('')));
      if (!same) mismatches.push([verse.surah, verse.ayah, verse.text, theirs.join(' ')]);
      return;
    }
    ours.forEach((word, w) => {
      const same =
        RASM_WITHOUT_ALEF(word) === RASM_WITHOUT_ALEF(theirs[w]) &&
        sorted(vowels(word)) === sorted(vowels(theirs[w]));
      if (!same) mismatches.push([verse.surah, verse.ayah, word, theirs[w]]);
    });
  });
  return mismatches;
}

/**
 * Memetakan kata sumber A ke kata sumber B bila satu sumber memisah kata yang
 * ditulis sambung oleh sumber lain (contoh: بعد ما / بعدما).
 * Hasil: untuk setiap kata A, indeks kata B tempat kata itu dimulai.
 */
function mapWordStarts(wordsA, wordsB, normalize) {
  if (wordsA.length === wordsB.length) return wordsA.map((_, i) => i);
  const startsB = [];
  let offset = 0;
  for (const word of wordsB) {
    startsB.push(offset);
    offset += normalize(word).length;
  }
  const total = offset;
  offset = 0;
  return wordsA.map((word) => {
    let index = startsB.length - 1;
    while (index > 0 && startsB[index] > offset) index--;
    offset += normalize(word).length;
    if (offset > total) fail(`Panjang kata tidak cocok: ${wordsA.join(' ')}`);
    return index;
  });
}

// ----------------------------------------------------------- pemindahan tajwid

/** Peta offset karakter lama -> baru lewat subsekuens bersama terpanjang. */
function buildOffsetMap(oldText, newText) {
  // Tanzil 1.1 mengganti ya kecil \u06E6 -> \u06E7 dan hamzah mandiri -> hamzah atas.
  const fold = (text) => text.replace(/\u06E7/g, '\u06E6').replace(/\u0654/g, '\u0621');
  const from = fold(oldText);
  const to = fold(newText);
  const n = from.length;
  const m = to.length;
  const table = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      table[i][j] = from[i] === to[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
    }
  }
  const map = new Array(n).fill(-1);
  for (let i = 0, j = 0; i < n && j < m;) {
    if (from[i] === to[j]) map[i++] = j++;
    else if (table[i + 1][j] >= table[i][j + 1]) i++;
    else j++;
  }
  return map;
}

function remapAnnotations(oldVerse, newText, annotations) {
  const map = buildOffsetMap(oldVerse.text, newText);
  const result = [];
  for (const { rule, start, end } of annotations) {
    const from = start - oldVerse.prefix;
    const to = end - oldVerse.prefix;
    if (from < 0) continue; // milik basmalah pembuka
    const mapped = [];
    for (let i = from; i < to; i++) if (map[i] >= 0) mapped.push(map[i]);
    if (mapped.length === 0) fail(`Tajwid hilang di ${oldVerse.surah}:${oldVerse.ayah} (${rule})`);
    const ruleIndex = TAJWEED_RULES.indexOf(rule);
    if (ruleIndex < 0) fail(`Aturan tajwid tak dikenal: ${rule}`);
    result.push([ruleIndex, mapped[0], mapped[mapped.length - 1] + 1]);
  }
  return result.sort((a, b) => a[1] - b[1] || a[2] - b[2]);
}

/** Menyisipkan tanda waqaf ke teks sekaligus menggeser offset tajwid. */
function insertMarks(text, annotations, marksByWord) {
  let output = '';
  const shift = new Array(text.length + 1);
  text.split(' ').reduce((cursor, word, index) => {
    const marks = marksByWord.get(index) ?? { before: '', after: '' };
    if (index > 0) {
      shift[cursor - 1] = output.length;
      output += ' ';
    }
    output += marks.before;
    for (let i = 0; i < word.length; i++) shift[cursor + i] = output.length + i;
    output += word;
    output += marks.after;
    return cursor + word.length + 1;
  }, 0);
  return {
    text: output,
    annotations: annotations.map(([rule, start, end]) => [rule, shift[start], shift[end - 1] + 1]),
  };
}

// ----------------------------------------------------------------- terjemahan

const tidy = (text) => text.replace(/\s+/g, ' ').trim();

/** Membuang nomor catatan kaki ("8)") beserta kurung buka yatim peninggalannya. */
function cleanTranslation(text) {
  const withoutNotes = text.replace(/\d+\)/g, '');
  const chars = [...withoutNotes];
  const open = [];
  const drop = new Set();
  chars.forEach((char, i) => {
    if (char === '(') open.push(i);
    if (char === ')' && open.pop() === undefined) drop.add(i);
  });
  open.forEach((i) => drop.add(i));
  return chars
    .filter((_, i) => !drop.has(i))
    .join('')
    .replace(/\s+/g, ' ')
    .replace(/ ([,.;:?!])/g, '$1')
    .trim();
}

// ------------------------------------------------------------- lebar baris mushaf

async function createMeasurer() {
  const blob = new hb.Blob(readFileSync(FONT));
  const face = new hb.Face(blob, 0);
  const font = new hb.Font(face);
  const upem = face.upem;
  return (text) => {
    const buffer = new hb.Buffer();
    buffer.addText(text);
    buffer.guessSegmentProperties();
    hb.shape(font, buffer);
    const infos = buffer.getGlyphInfosAndPositions();
    if (infos.some((g) => g.codepoint === 0)) fail(`Glif tidak tersedia untuk: ${text}`);
    return infos.reduce((sum, g) => sum + (g.xAdvance ?? 0), 0) / upem;
  };
}

// ---------------------------------------------------------------------- utama

const verses = parseTanzilXml(await loadSource('tanzil'));
const oldVerses = parseTanzilTxt(await loadSource('tanzilOld'));
const tajweed = JSON.parse(await loadSource('tajweed'));
const kfgqpc = JSON.parse(await loadSource('kfgqpc'));
const simple = JSON.parse(await loadSource('tanzilSimple'));
const lineSource = JSON.parse(await loadSource('lines'));
const kemenag = JSON.parse(await loadSource('kemenag')).flatMap((surah) =>
  Object.keys(surah.translations.id).map((ayah) => ({
    chapter: surah.number,
    verse: Number(ayah),
    text: surah.translations.id[ayah],
    latin: surah.latins[ayah],
    tafsir: surah.tafsirs.id.kemenag[ayah],
  })),
);

for (const [name, list] of Object.entries({ verses, oldVerses, tajweed, kemenag, simple })) {
  if (list.length !== TOTAL_AYAH) fail(`${name}: ${list.length} ayat, seharusnya ${TOTAL_AYAH}`);
}

const kfStarts = [...kfgqpc.ayah_starts, kfgqpc.words.length];
const kfgqpcVerses = verses.map((_, i) => ({
  words: kfgqpc.words.slice(kfStarts[i], kfStarts[i + 1]),
  imlai: kfgqpc.rasm_imlai.slice(kfStarts[i], kfStarts[i + 1]),
  marks: new Map(),
}));

const mismatches = verifyAgainstKfgqpc(verses, kfgqpcVerses);
if (mismatches.length > 0) {
  console.error(
    mismatches
      .slice(0, 40)
      .map((m) => m.join('  '))
      .join('\n'),
  );
  fail(`${mismatches.length} kata berbeda antara Tanzil dan KFGQPC`);
}

// Tanda waqaf, sajdah (۩), dan rubu' (۞) dari KFGQPC.
{
  let verse = 0;
  for (const [position, type] of kfgqpc.marks) {
    const { sign, side, kind } = kfgqpc.mark_types[type];
    if (kind === 'sajdah_line') continue;
    while (kfStarts[verse + 1] <= position) verse++;
    const word = position - kfStarts[verse];
    const target = kfgqpcVerses[verse].marks;
    const entry = target.get(word) ?? { before: '', after: '' };
    if (side === 'before') entry.before = sign + entry.before;
    else entry.after += kind === 'sajdah' ? `\u00A0${sign}` : sign;
    target.set(word, entry);
  }
}

/**
 * Rilis KFGQPC tidak memuat bentuk imla'i untuk beberapa kata. Untuk ayat itu
 * dipakai teks imla'i Tanzil; "ها أنتم" ditulis sambung dalam rasm Utsmani.
 */
kfgqpcVerses.forEach((verse, i) => {
  if (verse.imlai.every((word) => word !== null)) return;
  const words = simple[i]
    .split(' ')
    .filter((word) => /[\u0621-\u064A]/.test(word))
    .map((word) => word.replace(/[^\u0621-\u063A\u0641-\u064A]/g, ''));
  const joined = words
    .join(' ')
    .replace(/^ها أنتم/, 'هاأنتم')
    .split(' ');
  if (joined.length !== verse.words.length) fail(`Imla'i ${i} tidak sejajar: ${joined.join(' ')}`);
  verse.imlai = joined;
});

const surahs = Array.from({ length: 114 }, () => ({ t: [], i: [], l: [], k: [], j: [] }));
const tafsirs = Array.from({ length: 114 }, () => []);
const wordCounts = [];
const splitWordMaps = [];

verses.forEach((verse, index) => {
  const old = oldVerses[index];
  const rules = tajweed[index];
  if (rules.surah !== verse.surah || rules.ayah !== verse.ayah) fail('Urutan data tajwid bergeser');
  if (kemenag[index].chapter !== verse.surah || kemenag[index].verse !== verse.ayah) {
    fail('Urutan data Kemenag bergeser');
  }
  const words = verse.text.split(' ');
  const kf = kfgqpcVerses[index];
  const kfToOurs = mapWordStarts(kf.words, words, RASM_WITHOUT_ALEF);

  // Kata imla'i menjadi kunci pencocokan suara.
  const imlai = words.map(() => '');
  kf.imlai.forEach((word, i) => {
    imlai[kfToOurs[i]] = imlai[kfToOurs[i]] + word.replace(/\s+/g, '');
  });
  if (verse.surah === 15 && verse.ayah === 7) imlai.splice(0, 2, 'لو', 'ما');
  if (imlai.some((word) => word === '')) fail(`Kunci kosong di ${verse.surah}:${verse.ayah}`);

  const marks = new Map();
  for (const [word, mark] of kf.marks) {
    const ours = kfToOurs[word + 1] !== undefined ? kfToOurs[word + 1] - 1 : words.length - 1;
    marks.set(mark.before ? kfToOurs[word] : ours, mark);
  }

  const remapped = remapAnnotations(old, verse.text, rules.annotations);
  const final = insertMarks(verse.text, remapped, marks);

  const chunk = surahs[verse.surah - 1];
  chunk.t.push(final.text);
  const { text, latin, tafsir } = kemenag[index];
  if (!text || !latin || !tafsir) fail(`Data Kemenag kosong di ${verse.surah}:${verse.ayah}`);
  chunk.i.push(cleanTranslation(text));
  chunk.l.push(tidy(latin));
  tafsirs[verse.surah - 1].push(tidy(tafsir));
  chunk.k.push(imlai.join(' '));
  chunk.j.push(final.annotations.flat());
  wordCounts.push(words.length);

  const oldWords = old.text.split(' ');
  if (oldWords.length !== words.length) {
    splitWordMaps[index] = mapWordStarts(oldWords, words, RASM_WITHOUT_ALEF);
  }
});

// ------------------------------------------------------------- tata letak 15 baris

const verseIndex = new Map(verses.map((v, i) => [`${v.surah}:${v.ayah}`, i]));
const globalStart = [0];
wordCounts.forEach((count, i) => globalStart.push(globalStart[i] + count));

const measure = await createMeasurer();
const toArabicDigits = (n) => String(n).replace(/\d/g, (d) => String.fromCharCode(0x0660 + Number(d)));

const displayTokens = verses.flatMap((verse) => {
  const words = surahs[verse.surah - 1].t[verse.ayah - 1].split(' ');
  return words.map((word, i) => ({
    text: word,
    end: i === words.length - 1 ? `\u06DD${toArabicDigits(verse.ayah)}` : '',
  }));
});

const pages = [];
const pageStarts = [];
let currentSurah = 0;
const seenWords = new Map(); // jumlah kata tiap ayat yang sudah dilewati
for (const page of lineSource) {
  const lines = [];
  let first = null;
  for (const line of page.ayahs) {
    const type = line.metaData.lineType;
    if (type === 'start_sura') {
      lines.push(['s', ++currentSurah]);
      continue;
    }
    if (type === 'besmellah') {
      lines.push(['b']);
      continue;
    }
    const word = line.words.find((w) => w.charType === 'word');
    if (!word) fail(`Baris tanpa kata di halaman ${page.page}`);
    const index = verseIndex.get(word.ayahKey);
    first ??= word.ayahKey;
    const number = seenWords.get(word.ayahKey) ?? 0;
    const local = splitWordMaps[index]?.[number] ?? number;
    lines.push(['w', globalStart[index] + local]);
    for (const w of line.words) {
      if (w.charType === 'word') seenWords.set(w.ayahKey, (seenWords.get(w.ayahKey) ?? 0) + 1);
    }
  }
  pages.push(lines);
  pageStarts.push(first.split(':').map(Number));
}
for (const [i, verse] of verses.entries()) {
  const expected = splitWordMaps[i]?.length ?? wordCounts[i];
  const seen = seenWords.get(`${verse.surah}:${verse.ayah}`);
  // 37:130 ditulis "إِلْ يَاسِينَ" sebagai satu kata oleh sumber tata letak.
  const tolerated = verse.surah === 37 && verse.ayah === 130 ? 1 : 0;
  if (seen !== expected - tolerated)
    fail(`Kata tata letak ${verse.surah}:${verse.ayah}: ${seen}/${expected}`);
}
if (pages.length !== TOTAL_PAGES || currentSurah !== 114) fail('Jumlah halaman/surah tidak sesuai');

const wordLines = pages.flat().filter((line) => line[0] === 'w');
wordLines.forEach((line, i) => {
  const from = line[1];
  const to = wordLines[i + 1]?.[1] ?? displayTokens.length;
  if (to <= from) fail(`Urutan baris mundur pada kata ${from}`);
  const tokens = displayTokens.slice(from, to).flatMap((t) => (t.end ? [t.text, t.end] : [t.text]));
  const width = tokens.reduce((sum, token) => sum + measure(token), 0);
  line.push(Number(width.toFixed(2)), tokens.length);
});

// ------------------------------------------------------------------ penulisan

mkdirSync(join(OUT, 'surah'), { recursive: true });
mkdirSync(join(OUT, 'tafsir'), { recursive: true });
const pad = (n) => String(n).padStart(3, '0');
surahs.forEach((chunk, i) => {
  writeFileSync(join(OUT, 'surah', `${pad(i + 1)}.json`), JSON.stringify(chunk));
  writeFileSync(join(OUT, 'tafsir', `${pad(i + 1)}.json`), JSON.stringify(tafsirs[i]));
});

// Ayat yang teksnya muncul lebih dari sekali: tidak dipakai sebagai soal kuis
// karena jawabannya bisa lebih dari satu.
const byText = new Map();
surahs.forEach((chunk, s) =>
  chunk.k.forEach((text, a) => {
    const list = byText.get(text) ?? [];
    list.push(verseIndex.get(`${s + 1}:${a + 1}`));
    byText.set(text, list);
  }),
);
const repeated = [...byText.values()]
  .filter((list) => list.length > 1)
  .flat()
  .sort((a, b) => a - b);
writeFileSync(join(OUT, 'repeated.json'), JSON.stringify(repeated));

const juzStarts = kfgqpc.juz_starts; // hanya untuk laporan; batas resmi ada di juz.ts
writeFileSync(join(OUT, 'mushaf.json'), JSON.stringify({ pageStarts, wordCounts, pages }));

const loader = `// Dibuat otomatis oleh scripts/build-quran-data.mjs. Jangan disunting manual.
import type { SurahChunk } from '../../domain/quran/types';

/** \`require\` di dalam fungsi: surah baru dimuat ke memori saat pertama dibuka. */
export const SURAH_LOADERS: readonly (() => SurahChunk)[] = [
${surahs.map((_, i) => `  () => require('./surah/${pad(i + 1)}.json') as SurahChunk,`).join('\n')}
];

/** Tafsir ringkas dipisah karena besar dan jarang dibuka. */
export const TAFSIR_LOADERS: readonly (() => readonly string[])[] = [
${surahs.map((_, i) => `  () => require('./tafsir/${pad(i + 1)}.json') as string[],`).join('\n')}
];
`;
writeFileSync(join(OUT, 'loaders.ts'), loader);

const widths = wordLines.map((l) => l[2]).sort((a, b) => a - b);
const q = (p) => widths[Math.floor((widths.length - 1) * p)];
console.log(
  `OK: ${verses.length} ayat, ${displayTokens.length} kata, ${pages.length} halaman, ${wordLines.length} baris, ${juzStarts.length} juz`,
);
console.log(
  `Lebar baris (em): min ${q(0)} p5 ${q(0.05)} p50 ${q(0.5)} p95 ${q(0.95)} p99 ${q(0.99)} maks ${q(1)}`,
);
