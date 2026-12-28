/* Генератор phrases.js из расшифровки с таймкодами.
 *
 * Использование:
 *   node scripts/parse-transcript.js <расшифровка.txt> <выход.js> ['{"Говорящий":"Имя"}']
 *
 * Строки формата: [00:00:16.720 --> 00:00:17.980] Говорящий: текст
 * Третий аргумент — необязательная JSON-карта замены имён говорящих.
 */
const fs = require('fs');

const src = process.argv[2];
const dst = process.argv[3];
const speakerMap = process.argv[4] ? JSON.parse(process.argv[4]) : {};

if (!src || !dst) {
  console.error('Использование: node parse-transcript.js <in.txt> <out.js> [map.json]');
  process.exit(1);
}

const text = fs.readFileSync(src, 'utf8');

function toSeconds(h, m, s) {
  return (+h) * 3600 + (+m) * 60 + parseFloat(s);
}

const lines = text.split(/\r?\n/).filter((l) => l.trim());
const phrases = [];

for (const line of lines) {
  const m = line.match(
    /^\[(\d+):(\d+):(\d+\.\d+)\s*-->\s*(\d+):(\d+):(\d+\.\d+)\]\s*(.*)$/
  );
  if (!m) continue;

  const start = toSeconds(m[1], m[2], m[3]);
  const end = toSeconds(m[4], m[5], m[6]);

  // Отделяем имя говорящего: всё до первой двоеточия (короткое), остальное — реплика
  const rest = m[7].trim();
  const ci = rest.indexOf(':');
  let speaker = '';
  let phrase = rest;
  if (ci > 0 && ci <= 30) {
    speaker = rest.slice(0, ci).trim();
    phrase = rest.slice(ci + 1).trim();
  }
  speaker = speakerMap[speaker] || speaker;

  phrases.push({
    start: +start.toFixed(3),
    end: +end.toFixed(3),
    speaker,
    text: phrase,
  });
}

const header = '// Автогенерация: скрипт scripts/parse-transcript.js из расшифровки аудио\n';
fs.writeFileSync(dst, header + 'const PHRASES = ' + JSON.stringify(phrases, null, 2) + ';\n');
console.log(`OK: ${phrases.length} фраз -> ${dst}`);