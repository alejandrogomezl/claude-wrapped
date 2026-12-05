// Métricas extra (Odoo, MCP, comandos) de los transcripts de Claude Code.
// Uso: node extra.mjs [año]   (respeta CLAUDE_CONFIG_DIR)
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import readline from 'node:readline';
const YEAR = String(process.argv[2] || new Date().getFullYear());
const root = path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'projects');
if (!fs.existsSync(root)) { console.log(JSON.stringify({ C: {}, modules: 0, topModules: [], topCmd: [], topMcp: [], ext: [] })); process.exit(0); }
const files = []; (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? walk(p) : e.name.endsWith('.jsonl') && files.push(p); } })(root);
const seen = new Set(); const cmd = {}; const modules = new Set(); const modEdits = {}; const mcpTools = {}; const ext = {};
const C = { ffmpeg: 0, playwright: 0, harrier: 0, odooShell: 0, worktreeAdd: 0, gitCommit: 0, openspec: 0, pytest: 0, odooTests: 0, docker: 0, tts: 0, ghPr: 0, artifactsPub: 0, xmlViews: 0, pyModels: 0, manifests: 0, mp4: 0, docx: 0, sql: 0, odooRead: 0, odooWrite: 0, chromeShots: 0, gmailSent: 0, migrations: 0, ps1: 0 };
const worktrees = new Set(); const mp4s = new Set();
for (const f of files) {
  const rl = readline.createInterface({ input: fs.createReadStream(f), crlfDelay: Infinity });
  for await (const line of rl) {
    if (!line.includes('"tool_use"')) continue; let j; try { j = JSON.parse(line); } catch { continue; }
    const ts = j.timestamp; if (ts && !ts.startsWith(YEAR)) continue;
    for (const b of j.message?.content || []) {
      if (b.type !== 'tool_use' || seen.has(b.id)) continue; seen.add(b.id);
      const n = b.name, inp = b.input || {};
      if (n === 'Bash' || n === 'PowerShell') {
        const c = String(inp.command || '');
        for (const seg of c.split(/&&|\|\||;|\|/)) { const w = seg.trim().replace(/^(cd\s+\S+\s*)/, '').split(/\s+/)[0]; if (w && /^[\w.-]+$/.test(w)) cmd[w] = (cmd[w] || 0) + 1; }
        if (/ffmpeg/.test(c)) C.ffmpeg++; if (/playwright/i.test(c)) C.playwright++; if (/harrier/.test(c)) C.harrier++;
        if (/odoo-bin\s+shell|odoo shell|harrier.*shell/.test(c)) C.odooShell++;
        const wt = c.match(/git\s+worktree\s+add\s+(?:-b\s+\S+\s+)?(\S+)/); if (wt) { C.worktreeAdd++; worktrees.add(wt[1]); }
        if (/git\s+commit/.test(c)) C.gitCommit++; if (/openspec/.test(c)) C.openspec++; if (/pytest/.test(c)) C.pytest++;
        if (/--test-enable|test-tags/.test(c)) C.odooTests++; if (/\bdocker\b/.test(c)) C.docker++; if (/gh\s+pr\s+create/.test(c)) C.ghPr++;
        if (/tts|elevenlabs|gemini.*speech/i.test(c)) C.tts++; if (/psql|\bSELECT\b/i.test(c)) C.sql++;
        for (const m of c.matchAll(/[\w\-\/\\.]+\.mp4/g)) mp4s.add(m[0].split(/[\/\\]/).pop());
      }
      const fp = inp.file_path || inp.path;
      if ((n === 'Edit' || n === 'Write' || n === 'MultiEdit') && fp) {
        const p = String(fp).replace(/\\/g, '/'); const e = path.extname(p).toLowerCase(); ext[e] = (ext[e] || 0) + 1;
        const m = p.match(/audidat[-_]odoo[-_]addons[^/]*\/(?:[^/]+\/)*?([a-z0-9_]+)\/(models|views|data|security|wizard|wizards|report|reports|static|controllers|i18n|tests|migrations|__manifest__\.py|__init__\.py)/);
        if (m) { modules.add(m[1]); modEdits[m[1]] = (modEdits[m[1]] || 0) + 1; }
        if (/\/views\/.*\.xml$/.test(p)) C.xmlViews++; if (/\/models\/.*\.py$/.test(p)) C.pyModels++; if (/__manifest__\.py$/.test(p)) C.manifests++;
        if (/\/migrations\//.test(p)) C.migrations++; if (e === '.ps1') C.ps1++;
      }
      if (n.startsWith('mcp__')) { const t = n.split('__').slice(1).join('__'); mcpTools[t] = (mcpTools[t] || 0) + 1;
        if (/Odoo|odoo18|Sandbox/.test(n)) { if (/search|read|get|name_search|list|aggregate/.test(t)) C.odooRead++; if (/write|create|execute|unlink/.test(t)) C.odooWrite++; }
        if (/computer|screenshot/.test(t)) C.chromeShots++; if (/Gmail__(send|create_draft|reply)/.test(n)) C.gmailSent++;
        if (/claude-artifacts__publish/.test(n)) C.artifactsPub++; }
    }
  }
}
const top = (o, k = 15) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, k);
console.log(JSON.stringify({ C, worktrees: worktrees.size, mp4s: mp4s.size, modules: modules.size, topModules: top(modEdits, 10), topCmd: top(cmd, 25), topMcp: top(mcpTools, 15), ext: top(ext, 12) }, null, 1));
