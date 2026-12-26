/**
 * Daftar sumber data yang dipakai aplikasi, dikunci dengan SHA-256.
 * Bila isi sumber berubah satu huruf pun, `yarn data:build` berhenti.
 */
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';

const CACHE = join(import.meta.dirname, '..', '.data-cache');

export const SOURCES = {
  tanzil: {
    url: 'https://raw.githubusercontent.com/obadx/quran-transcript/main/quran-script/quran-uthmani-without-pause-sajda-hizb-marks.xml',
    file: 'tanzil-uthmani-1.1.xml',
    sha256: 'dc4e68cb5a6645c5d938517ceb4c3d2c0373adb84cc514874f30d7bc22cb3f07',
  },
  tanzilOld: {
    url: 'https://raw.githubusercontent.com/cchartm16/quran/master/quran-uthmani.txt',
    file: 'tanzil-uthmani-1.0.2.txt',
    sha256: 'abe6447a5d29bb126383ba9120628060cf96dc9ef5b402a506fc251f6ed0b9a2',
  },
  tanzilSimple: {
    url: 'https://registry.npmjs.org/ar.tanzil.quran-simple.txt/-/ar.tanzil.quran-simple.txt-1.0.0.tgz',
    entry: 'package/content.json',
    file: 'tanzil-simple.json',
    sha256: 'b0072fbb35ea7ad71959759530d75a2644a09d6e5085c4785a3a4ca7cbc46bd7',
  },
  tajweed: {
    url: 'https://raw.githubusercontent.com/cpfair/quran-tajweed/master/output/tajweed.hafs.uthmani-pause-sajdah.json',
    file: 'tajweed.json',
    sha256: '151d616ad37a4cc21a80f20d5e1104c5b408375107ddd4d71247dea4c05ebf67',
  },
  kfgqpc: {
    url: 'https://registry.npmjs.org/@quran.ws/text/-/text-0.1.0.tgz',
    entry: 'package/data/hafs.json',
    file: 'kfgqpc-hafs.json',
    sha256: '31186b3ac554ea8d5db1dbc1f67ac5a6d3bd99a62091d04ff73f39be18bf2568',
  },
  lines: {
    url: 'https://registry.npmjs.org/@kmaslesa/holy-quran-word-by-word-min/-/holy-quran-word-by-word-min-1.0.4.tgz',
    entry: 'package/data.json',
    file: 'madinah-lines.json',
    sha256: '36101d21d53fbd3f1de65b39dd3cfffd49593c3c68632b6a4f779c38522c6f3b',
  },
  /** Terjemahan edisi penyempurnaan, transliterasi Latin, dan tafsir ringkas Kemenag. */
  kemenag: {
    url: 'https://registry.npmjs.org/quran-pack/-/quran-pack-1.0.0.tgz',
    entries: Array.from({ length: 114 }, (_, i) => `package/dist/surah/source/${i + 1}.json`),
    file: 'kemenag.json',
    sha256: '6277ae6b0b0d8881982202fe0ddb39803f48bd07f50bc192b482d1c6baa722c1',
  },
  regions: {
    url: 'https://registry.npmjs.org/geografis/-/geografis-1.3.2.tgz',
    entry: 'package/data/json/data.json',
    file: 'geografis.json',
    sha256: 'bf6f5625a6bae98315019e42ce8650c7edcd4b14f353163b19e3259a8cfc643e',
  },
};

export async function loadSource(name) {
  const source = SOURCES[name];
  const target = join(CACHE, source.file);
  if (!existsSync(target)) {
    mkdirSync(CACHE, { recursive: true });
    const response = await fetch(source.url);
    if (!response.ok) throw new Error(`Gagal mengunduh ${source.url}: HTTP ${response.status}`);
    const body = Buffer.from(await response.arrayBuffer());
    writeFileSync(target, unpack(source, body));
  }
  const content = readFileSync(target);
  const digest = createHash('sha256').update(content).digest('hex');
  if (digest !== source.sha256) {
    throw new Error(`Checksum ${name} tidak cocok.\n  harus: ${source.sha256}\n  dapat: ${digest}`);
  }
  return content.toString('utf8');
}

function unpack(source, body) {
  if (source.entry) return extractEntry(gunzipSync(body), source.entry);
  if (!source.entries) return body;
  const archive = gunzipSync(body);
  return `[${source.entries.map((entry) => extractEntry(archive, entry).toString('utf8')).join(',')}]`;
}

/** Mengambil satu berkas dari arsip npm (.tgz): blok 512 bita, judul lalu isi. */
function extractEntry(data, entry) {
  const field = (start, length) => data.toString('utf8', start, start + length).split('\0')[0];
  let offset = 0;
  while (offset + 512 <= data.length && data[offset] !== 0) {
    const size = parseInt(field(offset + 124, 12), 8);
    const name = field(offset, 100);
    const body = offset + 512;
    if (name === entry) return data.subarray(body, body + size);
    offset = body + Math.ceil(size / 512) * 512;
  }
  throw new Error(`${entry} tidak ada di dalam arsip`);
}
