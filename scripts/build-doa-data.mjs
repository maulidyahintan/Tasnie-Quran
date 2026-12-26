/**
 * Menyalin lafaz doa dan dzikir dari matan haditsnya.
 *
 *   yarn data:doa
 *
 * Lafaz Arab tidak pernah diketik manual. Di sini hanya ditulis kata awal dan
 * akhirnya (tanpa harakat); teks berharakatnya disalin utuh dari kitab hadits.
 * Nomor di `source` adalah nomor urut pada himpunan fawazahmed0/hadith-api;
 * nomor yang ditampilkan ke pengguna ada di src/content/doa.ts.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const CACHE = join(ROOT, '.data-cache', 'hadith');
const BASE = 'https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions';
/** Mengunci hasil: bila sumber berubah satu harakat pun, proses berhenti. */
const EXPECTED = '3586611b1d3264a54ac8ab9f76ef8d729a6277503b107b134f2c5d46c22ef495';

/** [id, sumber, [kata awal, kata akhir], ...]. Lebih dari satu potongan disambung. */
const ITEMS = [
  ['malam', 'muslim/6908', ['امسينا وامسى الملك', 'لا شريك له'], ['له الملك وله الحمد', 'وعذاب في القبر']],
  ['bika-pagi', 'tirmidhi/3391', ['اللهم بك اصبحنا', 'واليك المصير']],
  ['bika-petang', 'tirmidhi/3391', ['اللهم بك امسينا', 'واليك النشور']],
  ['sayyidul-istighfar', 'bukhari/6306', ['اللهم انت ربي', 'لا يغفر الذنوب الا انت']],
  ['afiyah', 'abudawud/5074', ['اللهم اني اسالك العافية', 'استر عورتي'], ['وامن روعاتي', 'ان اغتال من تحتي']],
  ['fathir', 'abudawud/5067', ['اللهم فاطر السموات', 'وشر الشيطان وشركه']],
  ['bismillah-perlindungan', 'abudawud/5088', ['بسم الله الذي لا يضر', 'وهو السميع العليم']],
  ['tasbih-pagi', 'muslim/6913', ['سبحان الله وبحمده عدد خلقه', 'ومداد كلماته']],
  ['tasbih-seratus', 'muslim/6843', ['سبحان الله وبحمده', 'وبحمده']],
  ['tahlil-seratus', 'bukhari/3293', ['لا اله الا الله وحده', 'على كل شىء قدير']],
  ['kalimat-sempurna', 'muslim/6880', ['اعوذ بكلمات الله التامات', 'من شر ما خلق']],
  ['ilmu-bermanfaat', 'ibnmajah/925', ['اللهم اني اسالك علما', 'متقبلا']],
  ['istighfar', 'muslim/1334', ['استغفر الله', 'الله']],
  ['antas-salam', 'muslim/1334', ['اللهم انت السلام', 'والاكرام']],
  ['penutup-seratus', 'muslim/1352', ['لا اله الا الله وحده', 'على كل شىء قدير']],
  ['ainni', 'abudawud/1522', ['اللهم اعني', 'وحسن عبادتك']],
  ['tidur', 'bukhari/6312', ['باسمك اموت', 'واحيا']],
  ['bangun', 'bukhari/6312', ['الحمد لله الذي احيانا', 'النشور']],
  ['masuk-kamar-kecil', 'bukhari/142', ['اللهم اني اعوذ بك من الخبث', 'والخبائث']],
  ['keluar-kamar-kecil', 'abudawud/30', ['غفرانك', 'غفرانك']],
  ['setelah-wudhu', 'muslim/554', ['اشهد ان لا اله', 'عبده ورسوله']],
  ['keluar-rumah', 'abudawud/5095', ['بسم الله توكلت', 'الا بالله']],
  ['masuk-masjid', 'muslim/1652', ['اللهم افتح لي', 'ابواب رحمتك']],
  ['keluar-masjid', 'muslim/1652', ['اللهم اني اسالك من', 'فضلك']],
  ['setelah-adzan', 'bukhari/614', ['اللهم رب هذه الدعوة', 'الذي وعدته']],
  ['lupa-basmalah', 'abudawud/3767', ['بسم الله اوله', 'واخره']],
  ['sesudah-makan', 'tirmidhi/3458', ['الحمد لله الذي اطعمني', 'ولا قوة']],
  ['berbuka', 'abudawud/2357', ['ذهب الظما', 'ان شاء الله']],
  ['hujan', 'bukhari/1032', ['صيبا', 'نافعا']],
  ['bepergian', 'muslim/3275', ['سبحان الذي سخر', 'في المال والاهل']],
  ['penutup-majelis', 'tirmidhi/3433', ['سبحانك اللهم وبحمدك', 'واتوب اليك']],
  ['menjenguk-sakit', 'bukhari/5743', ['اللهم رب الناس', 'لا يغادر سقما']],
  ['gelisah', 'bukhari/6369', ['اللهم اني اعوذ بك من الهم', 'وغلبة الرجال']],
  ['sebelum-salam', 'muslim/1324', ['اللهم اني اعوذ بك من عذاب جهنم', 'المسيح الدجال']],
  ['ampunan-shalat', 'bukhari/6326', ['اللهم اني ظلمت', 'انت الغفور الرحيم']],
  ['qunut-witir', 'abudawud/1425', ['اللهم اهدني', 'ربنا وتعاليت']],
  ['lailatul-qadar', 'ibnmajah/3850', ['اللهم انك عفو', 'فاعف عني']],
  ['hidayah', 'muslim/6904', ['اللهم اني اسالك الهدى', 'والغنى']],
  ['kebaikan-dunia', 'bukhari/6389', ['ربنا اتنا في الدنيا', 'عذاب النار']],
];

async function load(source) {
  const file = join(CACHE, `${source.replace('/', '-')}.json`);
  if (!existsSync(file)) {
    mkdirSync(CACHE, { recursive: true });
    const response = await fetch(`${BASE}/ara-${source}.json`);
    if (!response.ok) throw new Error(`Gagal mengunduh ${source}: HTTP ${response.status}`);
    writeFileSync(file, await response.text());
  }
  return JSON.parse(readFileSync(file, 'utf8')).hadiths[0].text;
}

/** Huruf polos beserta letaknya di teks asli. */
function plain(text) {
  let letters = '';
  const position = [];
  [...text].forEach((char, i) => {
    const base = char.replace(/[أإآٱ]/, 'ا');
    if (/[\u0621-\u063A\u0641-\u064A]/.test(base)) letters += base;
    else if (/\s/.test(char) && !letters.endsWith(' ')) letters += ' ';
    else return;
    position.push(i);
  });
  return { letters, position };
}

/** Menyalin dari `from` sampai `to`, termasuk harakat huruf terakhir. */
function copy(text, [from, to], label) {
  const chars = [...text];
  const { letters, position } = plain(text);
  const start = letters.indexOf(from);
  const end = letters.indexOf(to, start);
  if (start < 0 || end < 0) throw new Error(`${label}: potongan "${from} ... ${to}" tidak ditemukan`);
  let last = position[end + to.length - 1] + 1;
  while (/[\u064B-\u0652\u0670]/.test(chars[last] ?? '')) last++;
  return chars.slice(position[start], last).join('');
}

const result = {};
for (const [id, source, ...parts] of ITEMS) {
  const text = await load(source);
  result[id] = parts
    .map((part) => copy(text, part, id))
    .join(' ')
    .replace(/[\u200E\u200F"]/g, '')
    .replace(/\s+([.،])/g, '$1')
    .replace(/[،.](?=[،.])/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
if (JSON.stringify(result).includes('\uFFFD')) throw new Error('Ada karakter rusak pada sumber');
const output = `${JSON.stringify(result, null, 2)}\n`;
const digest = createHash('sha256').update(output).digest('hex');
if (digest !== EXPECTED) {
  if (process.argv.includes('--tinjau')) console.log(output);
  throw new Error(`Isi doa berubah. Tinjau dengan --tinjau.\n  harus: ${EXPECTED}\n  dapat: ${digest}`);
}
writeFileSync(join(ROOT, 'src', 'data', 'doa.json'), output);
console.log(`OK: ${ITEMS.length} doa dan dzikir`);
