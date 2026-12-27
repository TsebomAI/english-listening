const fs = require('fs');

const src = process.argv[2];
const dst = process.argv[3];

const text = fs.readFileSync(src, 'utf8');

function toSeconds(h, m, s) {
  return (+h) * 3600 + (+m) * 60 + parseFloat(s);
}

const lines = text.split(/\r?\n/).filter(l => l.trim());
const phrases = [];

for (const line of lines) {
  const m = line.match(
    /^\[(\d+):(\d+):(\d+\.\d+)\s*-->\s*(\d+):(\d+):(\d+\.\d+)\]\s*(.*?)\s*$/
  );
  if (!m) continue;

  const start = toSeconds(m[1], m[2], m[3]);
  const end = toSeconds(m[4], m[5], m[6]);

  // Split "Гарри: текст" / "О’Хара: текст", нормализуем имена к английскому варианту
  const c = m[7].match(/^(Гарри|Harry|О’Хара|О'Хара|O'Hara)\s*:\s*(.+)$/);
  let speaker = c ? c[1] : '';
  if (speaker === 'Гарри' || speaker === 'Harry') speaker = 'Harry';
  if (speaker === 'О’Хара' || speaker === "О'Хара" || speaker === "O'Hara") speaker = "O'Hara";
  const phrase = c ? c[2].trim() : m[7].trim();

  phrases.push({
    start: +start.toFixed(3),
    end: +end.toFixed(3),
    speaker,
    text: phrase,
  });
}

const out =
  '// Автогенерация: данные из расшифровки аудио (MobLand — How Harry Sniffs Out A Rat)\n' +
  'const PHRASES = ' + JSON.stringify(phrases, null, 2) + ';\n';

fs.writeFileSync(dst, out);
console.log(`OK: ${phrases.length} фраз -> ${dst}`);