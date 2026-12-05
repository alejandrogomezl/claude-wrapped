// Versión en castellano (edición Audidat) del Claude Wrapped.
// La usa wrapped.mjs con --lang es. También se puede lanzar sola tras generar el JSON:
//   node scripts/es/build.mjs [--year 2026] [--out ~/claude-wrapped] [--name Nombre]
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKILL = path.resolve(HERE, '..', '..');
const CLAUDE_DIR = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');

export function buildEs({ data: D, outDir, name }) {
const YEAR = D.year;
const run = f => { try { return JSON.parse(execFileSync(process.execPath, [path.join(HERE, f), String(YEAR)], { encoding: 'utf8', maxBuffer: 1 << 26 })); } catch { return null; } };
const ex = run('extra.mjs') || { C: {}, modules: 0, topModules: [], topCmd: [], ext: [] };
const es = run('receipts-es.mjs') || { prompts: 0, insultos: 0, words: [] };

// --- insultos agrupados ---
const norm = w => { w = w.normalize('NFD').replace(/[̀-ͯ]/g, ''); if (/^put/.test(w)) return 'puta'; if (/^mierda/.test(w)) return 'mierda'; if (/^cabron/.test(w)) return 'cabrón'; if (/^imbecil/.test(w)) return 'imbécil'; if (w === 'cono') return 'coño'; return w; };
const iw = {}; for (const [w, n] of es.words) iw[norm(w)] = (iw[norm(w)] || 0) + n;
const mcp = Object.fromEntries((D.mcp || []).map(m => [m.name, m.count]));
D.x = {
  odooModules: ex.modules, pyFiles: (ex.ext.find(e => e[0] === '.py') || [])[1] || 0, odooTests: ex.C.odooTests || 0, odooShell: ex.C.odooShell || 0,
  worktrees: (() => { try { return fs.readdirSync(path.join(CLAUDE_DIR, 'projects')).filter(d => /odoo-addons-/.test(d)).length; } catch { return 0; } })(),
  topModule: ex.topModules[0] || null, openspec: ex.C.openspec || 0, harrier: ex.C.harrier || 0, docker: (ex.topCmd.find(c => c[0] === 'docker') || [])[1] || ex.C.docker || 0,
  mcpProd: mcp.claude_ai_Audidat_Odoo || 0, mcpSandbox: mcp.claude_ai_Audidat_Sandbox || 0, mcpChrome: mcp['claude-in-chrome'] || 0, mcpGmail: mcp.claude_ai_Gmail || 0,
  mcpOdoo: (mcp.claude_ai_Audidat_Odoo || 0) + (mcp.claude_ai_Audidat_Sandbox || 0), mcpWrites: ex.C.odooWrite || 0,
  insults: { total: es.insultos, words: Object.entries(iw).sort((a, b) => b[1] - a[1]) },
  porFavor: es.porFavor, gracias: es.gracias, noFunciona: es.noFunciona, otraVez: es.otraVez, preguntas: es.preguntas, perfecto: es.perfecto, esPrompts: es.prompts,
};

// --- traducción de datos ---
{ const n = String(name || D.name || ''); D.name = n && n !== 'You' ? n.charAt(0).toUpperCase() + n.slice(1) : null; }
const UC = { 'Everything else': 'Todo lo demás', 'Automation & agents': 'Automatización y agentes', 'DevOps & setup': 'DevOps y entorno', 'Fixing bugs': 'Arreglar bugs',
  'Design & media': 'Diseño y vídeo', 'Building apps & sites': 'Apps y webs', 'Writing & content': 'Redacción', 'Data & analysis': 'Datos y análisis', 'Learning & questions': 'Aprender y preguntar' };
(D.useCases || []).forEach(u => u.name = UC[u.name] || u.name);
D.clock = D.clock || { hours: Array(24).fill(0), peakHour: 12 };
D.clock.label = { 'Night Owl': 'un búho nocturno', 'Early Bird': 'madrugador', 'Morning Builder': 'de mañanas', 'Afternoon Grinder': 'de tardes', 'Evening Shipper': 'de última hora' }[D.clock.label] || D.clock.label;
D.clock.peakLabel = `${D.clock.peakHour}:00`;
const PN = { architect: ['El Arquitecto', 'Viniste a construir, y construiste mucho.', 'Casi todo tu tiempo con Claude fue para crear: ficheros nuevos, cambios grandes, sistemas enteros. Tú haces los planos y Claude pone los ladrillos.'],
  owl: ['El Búho', 'Tus mejores ideas llegan de noche.', 'Gran parte de tus prompts llegaron después de las 21:00.'],
  lark: ['El Madrugador', 'Primero café, luego Claude.', 'Haces tu mejor trabajo antes de que la mayoría abra el portátil.'],
  delegator: ['El Delegador', '¿Para qué hacerlo solo si puedes dirigir un equipo?', 'Lanzas subagentes como un jefe con presupuesto ilimitado.'],
  shipper: ['El Shipper', 'Si no está en un commit, no ha pasado.', `Tus sesiones acaban en commits: ${D.totals.commits} este año, y ${D.totals.pushes} pushes. Tratas a Claude como a un compañero que tiene que sacar el trabajo por la puerta.`],
  toolsmith: ['El Herrero', 'Cada problema merece su herramienta.', 'Conectores, skills, MCP: montas tu propio taller.'],
  marathoner: ['El Maratoniano', 'Sesiones largas y profundas.', 'No sueltas un problema hasta resolverlo.'],
  speedrunner: ['El Speedrunner', 'Entrar, resolver, salir.', 'Sesiones cortas y certeras.'],
  wordsmith: ['El Escritor', 'Las palabras son tu código.', 'Usas Claude sobre todo para escribir.'],
  detective: ['El Detective', 'Ningún bug se te escapa.', 'Te encanta cazar errores con Claude.'],
  explorer: ['El Explorador', 'Siempre probando algo nuevo.', 'Tocas de todo.'],
  diplomat: ['El Diplomático', 'La educación ante todo.', 'Por favor y gracias en cada prompt.'] };
const p = D.personality || (D.personality = { legend: [], traits: [] });
[p.name, p.tagline, p.desc] = PN[p.key] || [p.name, p.tagline, p.desc];
const ru = Object.entries({ architect: 'The Architect', owl: 'The Night Owl', lark: 'The Early Bird', delegator: 'The Delegator', shipper: 'The Shipper', toolsmith: 'The Toolsmith', marathoner: 'The Marathoner', speedrunner: 'The Speedrunner', wordsmith: 'The Wordsmith', detective: 'The Detective', explorer: 'The Explorer', diplomat: 'The Diplomat' }).find(([, v]) => v === p.runnerUp);
if (ru) p.runnerUp = PN[ru[0]][0];
const LW = { Builder: 'Constructor', Reader: 'Lector', Delegator: 'Delegador', Solo: 'Solista', Lark: 'Madrugador', Owl: 'Búho', Marathon: 'Maratón', Sprint: 'Sprint', Sprinter: 'Sprinter' };
(p.legend || []).forEach(l => l.word = LW[l.word] || l.word);
const TL = { Builder: 'Constructor', 'Night owl': 'Nocturno', Delegator: 'Delegador', Marathoner: 'Maratón' };
(p.traits || []).forEach(t => t.label = TL[t.label] || t.label);

// --- plantilla ---
let tpl = fs.readFileSync(path.join(SKILL, 'assets', 'template.html'), 'utf8');
const a = tpl.indexOf('/* ============================== slides'), b = tpl.indexOf('/* ============================== share card');
tpl = tpl.slice(0, a) + fs.readFileSync(path.join(HERE, 'slides-es.js'), 'utf8') + tpl.slice(b);
const R = (from, to) => { if (!tpl.includes(from)) throw new Error('No encontrado: ' + from); tpl = tpl.split(from).join(to); };
R('<html lang="en">', '<html lang="es">');
R('<title>Claude Wrapped</title>', `<title>Claude Wrapped ${YEAR}${D.name ? ' · ' + D.name.replace(/[<&>]/g, '') : ''}</title>`);
R('<span>PAUSED</span>', '<span>EN PAUSA</span>');
R("toLocaleString('en-US')", "toLocaleString('es-ES', { useGrouping: 'always' })");
tpl = tpl.replace(/const short = n => \{[\s\S]*?return fmt\(n\); \};/, `const short = n => { n = n || 0; const a = Math.abs(n); const c = s => s.replace('.', ',');
  if (a >= 1e9) return c((n/1e9).toFixed(1).replace(/\\.0$/,''))+' mil M';
  if (a >= 1e6) return c((n/1e6).toFixed(1).replace(/\\.0$/,''))+' M';
  if (a >= 1e4) return (n/1e3).toFixed(0)+' mil';
  return fmt(n); };`);
R("const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];", "const MONTHS = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];");
R("const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];", "const DAYS = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];");
R("return `${MONTHS[d.getMonth()]} ${d.getDate()}`;", "return `${d.getDate()} de ${MONTHS[d.getMonth()].toLowerCase()}`;");
R("p >= 1 ? p.toFixed(1).replace(/\\.0$/,'')+'%'", "p >= 1 ? p.toFixed(1).replace(/\\.0$/,'').replace('.', ',')+'%'");
// tarjeta
R("const nm = firstName ? `${firstName}'s year` : 'My year'; x.font = F(800, 96); x.fillText(ell(nm, 720), 80, 230);", "const nm = firstName ? `El año de ${firstName}` : 'Mi año'; x.font = F(800, fit(nm, 640, 96, 56)); x.fillText(nm, 80, 230);");
R("x.fillText('with Claude', 80, 322)", "x.fillText('con Claude', 80, 322)");
R("'MY CLAUDE PERSONALITY'", "'MI PERSONALIDAD CLAUDE'");
R("'TOP MODELS'", "'MODELOS TOP'"); R("'TOP GENRES'", "'GÉNEROS TOP'"); R("'TOP SKILLS'", "'SKILLS TOP'"); R("'TOP TOOLS'", "'HERRAMIENTAS TOP'"); R("'TOP GENRE'", "'GÉNERO TOP'");
R("u.name !== 'Everything else'", "u.name !== 'Todo lo demás'");
R("timeU + ' with Claude'", "timeU + ' con Claude'"); R("'prompts sent'", "'prompts enviados'"); R("'days active'", "'días activos'"); R("'of Claude Code users'", "'usuarios Claude Code'");
R("'PRESENTED BY'", "'PRESENTADO POR'");
R("title: `My ${YEAR} Claude Wrapped`, text: `My ${YEAR} Claude Wrapped. Make yours with /claude-wrapped`", "title: `Mi Claude Wrapped ${YEAR}`, text: `Mi Claude Wrapped ${YEAR}. Haz el tuyo con /claude-wrapped`");

const b64 = f => fs.readFileSync(path.join(SKILL, 'assets', f)).toString('base64');
const html = tpl.replace('/*__WRAPPED_DATA__*/null', JSON.stringify(D).replace(/</g, '\\u003c'))
  .replaceAll('__AIS_LOGO_DARK__', 'data:image/png;base64,' + b64('ais-logo-on-dark.png'))
  .replaceAll('__AIS_LOGO_LIGHT__', 'data:image/png;base64,' + b64('ais-logo-on-light.png'));
fs.mkdirSync(outDir, { recursive: true });
const out = path.join(outDir, `claude-wrapped-${YEAR}-es.html`);
fs.writeFileSync(out, html); fs.writeFileSync(path.join(outDir, `claude-wrapped-${YEAR}-es.json`), JSON.stringify(D, null, 1));
return out;
}

// Uso directo desde la línea de comandos
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2); const arg = (k, d) => { const i = argv.indexOf('--' + k); return i === -1 ? d : argv[i + 1]; };
  const year = Number(arg('year', new Date().getFullYear()));
  const outDir = path.resolve(arg('out', path.join(os.homedir(), 'claude-wrapped')));
  const data = JSON.parse(fs.readFileSync(path.join(outDir, `claude-wrapped-${year}.json`), 'utf8'));
  console.log(buildEs({ data, outDir, name: arg('name') }));
}
