// Recibos en castellano (insultos, por favor, gracias...) de history.jsonl.
// Uso: node receipts-es.mjs [año]   (respeta CLAUDE_CONFIG_DIR)
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
const YEAR = Number(process.argv[2] || new Date().getFullYear());
const hist = path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'history.jsonl');
const lines = fs.existsSync(hist) ? fs.readFileSync(hist, 'utf8').split('\n') : [];
const R = { insultos: 0, porFavor: 0, gracias: 0, perfecto: 0, noFunciona: 0, otraVez: 0, preguntas: 0, mayus: 0 };
const words = {}; const seen = new Set(); let n = 0;
const INS = /\b(joder|jod[eií]\w*|mierda\w*|co[ñn]o|hostia\w*|ostia\w*|gilipoll\w*|idiota\w*|imb[eé]cil\w*|in[uú]til\w*|tont[oa]\w*|est[uú]pid\w*|cabr[oó]n\w*|put[oa]s?|putada|capull\w*|subnormal\w*|retrasad\w*|mongol\w*|burr[oa]|me cago|cagad[ao]|cag[aá]ndola|la has liado|wtf|fuck\w*|shit\w*|bruh|pesad[oa]|leches)\b/gi;
for (const l of lines) {
  if (!l.trim()) continue; let j; try { j = JSON.parse(l); } catch { continue; }
  const d = new Date(j.timestamp); if (d.getFullYear() !== YEAR) continue;
  const t = String(j.display || ''); if (!t || t.startsWith('/')) continue;
  const k = t + '|' + Math.floor(j.timestamp / 60000); if (seen.has(k)) continue; seen.add(k); n++;
  const low = t.toLowerCase();
  const m = low.match(INS); if (m) { R.insultos++; for (const w of m) words[w] = (words[w] || 0) + 1; }
  if (/por favor|porfa|\bpls\b|please/.test(low)) R.porFavor++;
  if (/\bgracias\b|thank/.test(low)) R.gracias++;
  if (/\b(perfecto|genial|brutal|crack|incre[ií]ble|top)\b/.test(low)) R.perfecto++;
  if (/no funciona|sigue sin|est[aá] mal|no va\b|falla|error/.test(low)) R.noFunciona++;
  if (/otra vez|de nuevo|vuelve a/.test(low)) R.otraVez++;
  if (/\?/.test(t)) R.preguntas++;
  if (t.length > 8 && t === t.toUpperCase() && /[A-Z]{4}/.test(t)) R.mayus++;
}
console.log(JSON.stringify({ prompts: n, ...R, words: Object.entries(words).sort((a, b) => b[1] - a[1]) }));
