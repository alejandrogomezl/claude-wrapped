/* ============================== slides (castellano, edición Audidat) ============================== */
const S = [];
const add = (o) => S.push(Object.assign({ dur: 7500, energy: 2 }, o));
const firstName = D.name && D.name !== 'You' ? D.name : null;
const topModel = (D.models || [])[0];
const CH = D.chat || null;
const X = D.x || {};
const hours = T.activeHours || 0;
const timeN = hours, timeU = 'horas';
const sum = a => a.reduce((s, v) => s + (v || 0), 0);

// 1. Portada
add({ id: 'cover', theme: 'cream', dur: 0, energy: 0, html: () => `
  <svg class="ring" viewBox="0 0 200 200"><defs><path id="cp" d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0"/></defs>
  <text fill="${P.cream.ac}"><textPath href="#cp">claude wrapped ${YEAR} &#183; tu año con claude &#183; claude wrapped ${YEAR} &#183; tu año &#183;</textPath></text></svg>
  ${shapes([{k:'flower',x:-18,y:68,w:56,c:P.cream.ac,t:18},{k:'circle',x:72,y:3,w:32,c:'#6C4BFF',t:12}])}
  <div class="content">
    <div class="kicker a" style="--d:.1s">${firstName ? esc(firstName) + ', esto es' : 'Esto es'}</div>
    <div class="h1 a mt1" style="--d:.2s;font-size:19cqw">Tu ${YEAR}<br>Claude<br>Wrapped</div>
    <div class="body a mt2" style="--d:.45s;max-width:72cqw">Cada sesión, cada prompt, cada worktree y cada <i>docker restart</i>, en una sola historia.</div>
    <div class="spacer"></div>
    <div class="a" style="--d:.7s"><button class="start" id="startBtn"><svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg>Vamos</button></div>
    <div class="small a mt2" style="--d:.9s">Sube el volumen. Hecho con tu historial de Claude en este ordenador. Nada sale de él.</div>
  </div>` });

// 2. Intro
add({ id: 'intro', theme: 'orange', dur: 6000, energy: 1, html: () => `
  ${shapes([{k:'circle',x:58,y:-6,w:70,c:'#FF8E5E',t:16},{k:'star',x:-10,y:70,w:46,c:'#161412',t:20,r:60},{k:'stripes',x:68,y:74,w:34,c:'#FFF6EA',o:.5}])}
  <div class="content" style="justify-content:center">
    <div class="h1 a" style="--d:.15s">${YEAR} fue un año muy grande para ti y Claude.</div>
    <div class="h3 a mt3" style="--d:1.4s">Tú pedías. Claude construía.<br>Vamos a repasarlo todo.</div>
  </div>` });

// 3. Primer prompt
if (D.firstPrompt) {
  const fp = D.firstPrompt;
  add({ id: 'first', theme: 'ink', dur: 8000, energy: 1, html: () => `
    ${shapes([{k:'grid',x:62,y:6,w:36,c:'#C8F43A',o:.5},{k:'half',x:-8,y:80,w:56,c:'#E2653A',t:15}])}
    <div class="content">
      <div class="kicker a" style="--d:.1s">Donde empezó todo</div>
      <div class="h2 a mt1" style="--d:.2s">${dateLong(fp.date)}. Tu primer prompt${D.coverage && D.coverage.partial ? ' (hasta donde llega tu historial)' : ' de ' + YEAR}:</div>
      <div class="term a mt3" style="--d:.6s"><div class="top"><i></i><i></i><i></i></div><pre><span style="color:#E2653A">&gt; </span><span id="typed"></span><span class="cur"></span></pre></div>
      <div class="spacer"></div>
      <div class="body a" style="--d:1.2s">${(() => { const m = Math.max(1, Math.round((dt(D.coverage.lastDay) - dt(fp.date)) / 2.63e9)); const bits = [T.commits ? fmt(T.commits) + ' commits' : '', X.odooModules ? fmt(X.odooModules) + ' módulos de Odoo' : '', T.tokens ? short(T.tokens) + ' tokens' : ''].filter(Boolean); return (m > 1 ? m + ' meses después: ' : 'Después: ') + (bits.length ? bits.join(', ').replace(/, ([^,]*)$/, ' y $1') + '. ' : '') + 'Todo empezó con esa línea.'; })()}</div>
    </div>`,
    enter(el) { const s = fp.text.length > 150 ? fp.text.slice(0, 147) + '...' : fp.text; const out = el.querySelector('#typed'); out.textContent = ''; let i = 0; clearInterval(this._t);
      setTimeout(() => { this._t = setInterval(() => { out.textContent = s.slice(0, ++i); if (i >= s.length) clearInterval(this._t); }, Math.max(18, Math.min(70, 1800 / s.length))); }, 900); } });
}

// 4. Días: calendarios
{
  const firstM = D.coverage && D.coverage.partial ? dt(D.coverage.firstDay).getMonth() : 0;
  const workdays = (() => { let n = 0; const d = dt(D.coverage.firstDay), e = dt(D.coverage.lastDay); while (d <= e) { const w = d.getDay(); if (w && w < 6) n++; d.setDate(d.getDate() + 1); } return n; })();
  add({ id: 'days', theme: 'lime', dur: 8500, energy: 2, html: () => {
    const vals = Object.values(D.heat || {}).sort((a, b) => a - b); const q = p => vals[Math.floor(p * (vals.length - 1))] || 1;
    const q1 = q(.25), q2 = q(.5), q3 = q(.8);
    const col = v => !v ? 'rgba(22,20,18,.09)' : v <= q1 ? 'rgba(108,75,255,.35)' : v <= q2 ? 'rgba(108,75,255,.62)' : v <= q3 ? '#6C4BFF' : '#161412';
    const months = MONTHS.slice(firstM).map((mn, mm) => { const m = mm + firstM; const first = new Date(YEAR, m, 1), days = new Date(YEAR, m + 1, 0).getDate(); const cells = [];
      for (let i = 0; i < (first.getDay() + 6) % 7; i++) cells.push('<i style="visibility:hidden"></i>');
      for (let d = 1; d <= days; d++) { const k = `${YEAR}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`; cells.push(`<i style="background:${col((D.heat || {})[k] || 0)};--d:${(0.5 + mm*0.12 + d*0.005).toFixed(3)}s"></i>`); }
      return `<div class="mon"><div class="mn">${mn.slice(0,3)}</div><div class="cal">${cells.join('')}</div></div>`; }).join('');
    return `<div class="content">
      <div class="kicker a" style="--d:.1s">Siempre ahí</div>
      <div class="h1 a mt1" style="--d:.2s">Abriste Claude <span style="color:#6C4BFF">${fmt(T.activeDays)}</span> días.</div>
      <div class="h3 a mt2" style="--d:.6s">De ${workdays} días laborables posibles. Un ${pct(Math.min(1, T.activeDays / Math.max(1, workdays)))} de asistencia.</div>
      <div class="months mt3" style="grid-template-columns:repeat(3,1fr)">${months}</div>
      <div class="spacer"></div>
      ${T.longestStreak > 1 ? `<div class="body a" style="--d:2.2s">Racha más larga: <b>${T.longestStreak} días seguidos</b>, y sigue viva a fecha de ${dateLong(T.streakEnd)}.</div>` : ''}
    </div>`; } });
}

// 5. Quiz
{
  const actual = hours;
  let opts = [actual, Math.round(actual * 0.4), Math.round(actual * 2.5)];
  opts = opts.map(v => ({ v, right: v === actual })).sort(() => Math.random() - .5);
  add({ id: 'quiz', theme: 'violet', dur: 0, energy: 2, quiz: true, html: () => `
    ${shapes([{k:'star',x:72,y:38,w:30,c:'#C8F43A',t:22,r:90},{k:'ring',x:-22,y:34,w:36,c:'#FF7AB8'}])}
    <div class="content">
      <div class="kicker a" style="--d:.1s">Juego rápido</div>
      <div class="h2 a mt1" style="--d:.2s">¿Cuántas horas crees que has pasado con Claude?</div>
      <div class="spacer"></div>
      <div class="opts">${opts.map((o, i) => `<button class="opt a" style="--d:${.5 + i*.15}s" data-right="${o.right}"><span>${fmt(o.v)} h</span><span class="mark"></span></button>`).join('')}</div>
      <div class="h3 mt2" id="quizMsg" style="min-height:8cqw"></div>
    </div>`,
    enter(el) { el.querySelectorAll('.opt').forEach(b => { b.classList.remove('right', 'wrong'); b.disabled = false; b.querySelector('.mark').textContent = ''; b.onclick = (e) => {
      e.stopPropagation(); if (el.dataset.done) return; el.dataset.done = 1; const ok = b.dataset.right === 'true';
      el.querySelectorAll('.opt').forEach(x => { if (x.dataset.right === 'true') { x.classList.add('right'); x.querySelector('.mark').textContent = '✓'; } else x.classList.add('wrong'); });
      el.querySelector('#quizMsg').textContent = ok ? 'Clavado. Te conoces bien.' : 'Casi. Esta es la cifra real.';
      ok ? Music.sparkle() : Music.tap(); Player.resumeAfter(2400); }; }); delete el.dataset.done; el.querySelector('#quizMsg').textContent = ''; } });
}

// 6. Horas
add({ id: 'hours', theme: 'pink', dur: 8500, energy: 3, cue: 'impact', html: () => `
  ${shapes([{k:'circle',x:30,y:26,w:100,c:'#FF9ECB',t:16},{k:'star',x:74,y:13,w:20,c:'#161412',r:90}])}
  <div class="content">
    <div class="kicker a" style="--d:.1s">Tiempo bien invertido</div>
    <div class="spacer"></div>
    <div class="h2 a" style="--d:.2s">Pasaste</div>
    <div class="big a" style="--d:.35s;font-size:${bigSize(fmt(timeN))}cqw" data-count="${timeN}">0</div>
    <div class="h2 a" style="--d:.5s">horas con Claude.</div>
    <div class="spacer"></div>
    <div class="h3 a" style="--d:1.6s">Son ${Math.round(hours / 8)} jornadas completas.</div>
    ${T.claudeHours > hours * 1.15 ? `<div class="body a mt2" style="--d:2.2s">Y como tenías varias sesiones en paralelo, Claude trabajó <b>${fmt(T.claudeHours)} horas</b> para ti. Un ${Math.round((T.claudeHours / hours - 1) * 100)}% extra sin mover un dedo.</div>` : ''}
  </div>` });

// 7. NUEVO: jornada intensiva
{
  const H = D.clock?.hours || []; const tot = sum(H) || 1; const core = sum(H.slice(8, 15)); const after = sum(H.slice(15, 24)) + sum(H.slice(0, 8));
  const wd = D.weekdays || []; const wk = (wd[0] || 0) + (wd[6] || 0);
  const mx = Math.max(1, ...H);
  add({ id: 'intensiva', theme: 'sun', dur: 9000, energy: 3, html: () => `
    ${shapes([{k:'circle',x:66,y:-8,w:44,c:'#FFFFFF',o:.5,t:18}])}
    <div class="content">
      <div class="kicker a" style="--d:.1s">Jornada intensiva</div>
      <div class="big a" style="--d:.25s;font-size:30cqw;margin-top:3cqw">${pct(core / tot)}</div>
      <div class="h2 a" style="--d:.45s">de tus prompts, entre las 8:00 y las 15:00.</div>
      <div class="a mt3" style="--d:.8s;display:flex;align-items:flex-end;gap:.8cqw;height:28cqw">${H.map((v, h) => `<div style="flex:1;height:${Math.max(2, v / mx * 100)}%;border-radius:1cqw 1cqw 0 0;background:${h >= 8 && h < 15 ? '#161412' : 'rgba(22,20,18,.25)'}"></div>`).join('')}</div>
      <div class="small a" style="--d:.9s;display:flex;justify-content:space-between;opacity:1"><span>0h</span><span>8h</span><span>15h</span><span>23h</span></div>
      <div class="spacer"></div>
      <div class="h3 a" style="--d:1.6s">${H[15] < H[14] * 0.5 ? `A las 15:00, caída en picado: de ${fmt(H[14])} prompts a ${fmt(H[15])}.` : `Y después de las 15:00, otros ${fmt(after)} prompts. La jornada se te queda corta.`}</div>
      <div class="body a mt2" style="--d:2.2s">¿Fines de semana? <b>${fmt(wk)}</b> prompts en todo el año. ${wk / Math.max(1, sum(wd)) < 0.02 ? 'Sábados y domingos, sagrados.' : 'El sábado también se curra.'}</div>
    </div>` });
}

// 8. Palabras: un Quijote
{
  const QUIJOTE = 381000;
  const q = (T.claudeWords || 0) / QUIJOTE;
  const lever = Math.round((T.claudeWords || 0) / Math.max(1, T.promptWords || 1));
  add({ id: 'words', theme: 'sky', dur: 9000, energy: 3, html: () => `
    ${shapes([{k:'circle',x:-14,y:42,w:30,c:'#FFF6EA',o:.55}])}
    <div class="content">
      <div class="kicker a" style="--d:.1s">La conversación</div>
      <div class="h1 a mt1" style="--d:.2s">Enviaste <span data-count="${T.prompts}">0</span> prompts.</div>
      <div class="h2 a mt2" style="--d:1.2s">Claude te respondió con ${fmt(T.claudeWords)} palabras.</div>
      <div class="spacer"></div>
      <div class="books" style="grid-template-columns:repeat(2,1fr);gap:2cqw 4cqw;width:44cqw">${[0,1].map(i => `<i style="height:${i ? 30 : 34}cqw;background:${i ? '#E2653A' : '#161412'};--d:${(1.8 + i*0.15).toFixed(2)}s"></i>`).join('')}</div>
      <div class="h3 a mt2" style="--d:2.4s">Eso es ${q >= 0.95 ? 'un <i>Quijote</i> entero' : pct(q) + ' del <i>Quijote</i>'} (las dos partes) escrito solo para ti.</div>
      <div class="body a mt2" style="--d:3s">Por cada palabra tuya, Claude escribió <b>${lever}</b>.</div>
    </div>` });
}

// 9-10. Modelo top
if (topModel) {
  add({ id: 'model-tease', theme: 'night', dur: 3800, energy: 2, cue: 'riser', html: () => `
    ${shapes([{k:'ring',x:10,y:30,w:80,c:'#FF7AB8',t:8,o:.6},{k:'ring',x:24,y:38,w:52,c:'#6C4BFF',t:10,o:.8}])}
    <div class="content" style="justify-content:center;text-align:center">
      <div class="h2 a" style="--d:.1s">De los ${D.models.length} modelos que usaste,</div>
      <div class="h2 a mt2" style="--d:1.2s;color:#FF7AB8">uno fue tu favorito.</div>
    </div>` });
  const others = D.models.slice(1, 5);
  const maxShare = D.models[0].share || 1;
  add({ id: 'model', theme: 'sun', dur: 9000, energy: 4, cue: 'impact', html: () => `
    ${shapes([{k:'star',x:46,y:4,w:66,c:'#FFFFFF',t:26,r:120,o:.55},{k:'circle',x:-16,y:44,w:34,c:'#6C4BFF'}])}
    <div class="content">
      <div class="kicker a" style="--d:.1s">Tu modelo top</div>
      <div class="big pop" style="--d:.25s;font-size:${bigSize(topModel.name.split(' ').reduce((a, w) => w.length > a.length ? w : a, ''), 40)}cqw;margin-top:4cqw;line-height:.86">${topModel.name.split(' ').map(esc).join('<br>')}</div>
      <div class="h3 a mt2" style="--d:.8s">El ${pct(topModel.share)} de todo lo que Claude hizo por ti corrió en ${esc(topModel.name)}: ${fmt(topModel.msgs)} respuestas.</div>
      <div class="spacer"></div>
      ${others.length ? `<div class="kicker a" style="--d:1.4s">El resto de la alineación</div>
      <div class="rank mt1">${others.map((m, i) => `<div class="barrow a" style="--d:${1.5 + i*.15}s"><span class="lab">${i+2}. ${esc(m.name)}</span><span class="track" style="background:rgba(22,20,18,.1)"><span class="fill" data-w="${Math.max(4, m.share / maxShare * 100)}" style="background:#161412"></span></span><span class="val">${pct(m.share)}</span></div>`).join('')}</div>` : ''}
    </div>` });
}

// 11. Proyectos
if ((D.projects || []).length > 1) {
  const [p1, ...rest] = D.projects;
  add({ id: 'projects', theme: 'cream', dur: 8500, energy: 3, html: () => `
    ${shapes([{k:'flower',x:66,y:-6,w:44,c:'#E2653A',t:20}])}
    <div class="content">
      <div class="kicker a" style="--d:.1s">Tus proyectos top</div>
      <div class="h2 a mt1" style="--d:.2s">${fmt(T.projects)} proyectos. Estos son a los que siempre volvías.</div>
      <div class="hero1 a mt3" style="--d:.5s;background:#161412;color:#F3EEE3">
        <div class="disc" style="background:#E2653A;color:#161412">1</div>
        <div style="min-width:0"><div class="h2" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p1.name)}</div><div class="small" style="opacity:.8">${fmt(p1.hours)} horas &#183; ${plural(p1.sessions, 'sesión', 'sesiones')}</div></div>
      </div>
      <div class="rank">${rest.map((p, i) => `<div class="row slideL" style="--d:${.9 + i*.15}s"><span class="n">${i+2}</span><span class="t"><b>${esc(p.name.replace(/^audidat-odoo-addons-/, '↳ '))}</b><small>${fmt(p.hours)} horas &#183; ${plural(p.prompts, 'prompt')}</small></span></div>`).join('')}</div>
    </div>` });
}

// 12. NUEVO: la fábrica de Odoo (solo si hay módulos de Odoo tocados)
if (X.odooModules > 0) add({ id: 'odoo', theme: 'violet', dur: 10000, energy: 3, cue: 'impact', html: () => `
  ${shapes([{k:'grid',x:64,y:4,w:34,c:'#C8F43A',o:.45},{k:'circle',x:-18,y:78,w:44,c:'#FF7AB8',o:.5,t:16}])}
  <div class="content">
    <div class="kicker a" style="--d:.1s">Tu fábrica de Odoo</div>
    <div class="h2 a mt1" style="--d:.2s">Tocaste</div>
    <div class="big a" style="--d:.35s;color:#C8F43A;font-size:30cqw" data-count="${X.odooModules}">0</div>
    <div class="h2 a" style="--d:.5s">módulos de Odoo distintos.</div>
    <div class="tiles mt3">
      <div class="tile pop" style="--d:.9s;background:#161412;color:#C8F43A;min-height:24cqw"><b data-count="${X.pyFiles}">0</b><span>ediciones en ficheros Python</span></div>
      <div class="tile pop" style="--d:1.05s;background:#FFF6EA;color:#161412;min-height:24cqw"><b data-count="${X.odooTests}">0</b><span>ejecuciones de tests de Odoo</span></div>
      <div class="tile pop" style="--d:1.2s;background:#FFF6EA;color:#161412;min-height:24cqw"><b>${fmt(X.worktrees)}</b><span>worktrees, uno por tarea</span></div>
      <div class="tile pop" style="--d:1.35s;background:#161412;color:#C8F43A;min-height:24cqw"><b data-count="${X.odooShell}">0</b><span>scripts en <i>odoo shell</i></span></div>
    </div>
    <div class="spacer"></div>
    ${X.topModule ? `<div class="body a" style="--d:2s">El rey: <b>${esc(X.topModule[0])}</b>, con ${fmt(X.topModule[1])} ediciones.</div>` : ''}
  </div>` });

// 13. NUEVO: en vivo contra Odoo (solo si usó los MCP de Odoo)
if (X.mcpOdoo > 0) add({ id: 'prod', theme: 'ink', dur: 9000, energy: 3, html: () => `
  ${shapes([{k:'half',x:66,y:-10,w:46,c:'#E2653A',t:14,o:.8}])}
  <div class="content">
    <div class="kicker a" style="--d:.1s">Conectado a Odoo de verdad</div>
    <div class="h2 a mt1" style="--d:.2s">Claude consultó tu Odoo</div>
    <div class="big a" style="--d:.35s;color:#FFC53D;font-size:${bigSize(fmt(X.mcpOdoo), 34)}cqw" data-count="${X.mcpOdoo}">0</div>
    <div class="h2 a" style="--d:.5s">veces vía MCP.</div>
    <div class="kicker a mt3" style="--d:.9s">Tus conectores MCP</div><div class="rank mt1">${[['Odoo producción', X.mcpProd, '#FFC53D'], ['Odoo sandbox', X.mcpSandbox, '#F3EEE3'], ['Chrome', X.mcpChrome, '#F3EEE3'], ['Gmail', X.mcpGmail, '#F3EEE3']].filter(r => r[1] > 0).sort((a, b) => b[1] - a[1]).map(([l, v, c], i, a) => `<div class="barrow a" style="--d:${1 + i*.12}s"><span class="lab">${l}</span><span class="track" style="background:rgba(255,255,255,.08)"><span class="fill" data-w="${Math.max(3, v / a[0][1] * 100)}" style="background:${c}"></span></span><span class="val">${fmt(v)}</span></div>`).join('')}</div>
    <div class="spacer"></div>
    <div class="h3 a" style="--d:1.8s">Escrituras en producción: <span style="color:#C8F43A">${fmt(X.mcpWrites)}</span>. Solo lectura, como debe ser.</div>
    ${X.harrier || X.docker ? `<div class="body a mt2" style="--d:2.3s">En local, además: ${[X.harrier ? fmt(X.harrier) + ' comandos <i>harrier</i>' : '', X.docker ? fmt(X.docker) + ' de <i>docker</i>' : ''].filter(Boolean).join(' y ')}.</div>` : ''}
  </div>` });

// 14. Skills
{
  const list = (D.skills || []).length ? D.skills : (D.slash || []);
  if (list.length) {
    add({ id: 'skills', theme: 'forest', dur: 8500, energy: 3, html: () => `
      ${shapes([{k:'stripes',x:64,y:4,w:40,c:'#FFC53D',o:.7,r:-10},{k:'circle',x:-20,y:80,w:48,c:'#A3F0C4',o:.25}])}
      <div class="content">
        <div class="kicker a" style="--d:.1s">En bucle</div>
        <div class="h2 a mt1" style="--d:.2s">Tus skills más escuchadas.</div>
        <div class="rank mt3">${list.slice(0, 5).map((s, i) => `<div class="row slideL" style="--d:${.5 + i*.18}s"><span class="n" style="color:#FFC53D">${i+1}</span><span class="t"><b>/${esc(s.name)}</b><small>${plural(s.count, 'vez', 'veces')}</small></span></div>`).join('')}</div>
        <div class="spacer"></div>
        <div class="body a" style="--d:1.8s">/${esc(list[0].name)} fue tu canción del año.${X.openspec ? ` Y OpenSpec se coló ${fmt(X.openspec)} veces en tus comandos.` : ''}</div>
      </div>` });
  }
}

// 15. Herramientas
if ((D.tools || []).length) {
  const tl = D.tools.slice(0, 6); const max = tl[0].count || 1;
  const label = n => n === 'MCP' ? 'Conectores (MCP)' : n === 'Task' || n === 'Agent' ? 'Subagentes' : n;
  add({ id: 'tools', theme: 'ink', dur: 8000, energy: 3, html: () => `
    ${shapes([{k:'half',x:66,y:-10,w:46,c:'#6C4BFF',t:14,o:.8}])}
    <div class="content">
      <div class="kicker a" style="--d:.1s">La caja de herramientas</div>
      <div class="h2 a mt1" style="--d:.2s">Claude usó <span style="color:#C8F43A">${esc(label(tl[0].name))}</span> más que nada.</div>
      <div class="big a" style="--d:.5s;font-size:${bigSize(fmt(tl[0].count), 30)}cqw;margin-top:3cqw" data-count="${tl[0].count}">0</div>
      <div class="small a" style="--d:.6s">${tl[0].name === 'Bash' || tl[0].name === 'PowerShell' ? 'comandos de terminal' : 'veces'}, de ${fmt(T.toolCalls)} acciones en total</div>
      <div class="spacer"></div>
      <div class="rank">${tl.map((t, i) => `<div class="barrow a" style="--d:${1 + i*.12}s"><span class="lab">${esc(label(t.name))}</span><span class="track" style="background:rgba(255,255,255,.08)"><span class="fill" data-w="${Math.max(3, t.count / max * 100)}" style="background:${i ? '#F3EEE3' : '#C8F43A'}"></span></span><span class="val">${short(t.count)}</span></div>`).join('')}</div>
    </div>` });
}

// 16. NUEVO: efecto palanca
{
  const pages = Math.round((T.linesWritten || 0) / 50);
  const quijotesTok = Math.round((T.tokens || 0) * 0.75 / 381000);
  add({ id: 'lever', theme: 'lime', dur: 10000, energy: 4, html: () => `
    ${shapes([{k:'star',x:68,y:-6,w:36,c:'#6C4BFF',t:22,r:90}])}
    <div class="content">
      <div class="kicker a" style="--d:.1s">Efecto palanca</div>
      <div class="h2 a mt1" style="--d:.2s">Lo que Claude produjo por ti:</div>
      <div class="tiles mt3" style="flex:1;grid-auto-rows:1fr">
        <div class="tile pop" style="--d:.5s;background:#161412;color:#C8F43A;min-height:0"><b data-count="${T.linesWritten}" style="font-size:9cqw">0</b><span>líneas de código y texto</span><em>Unas ${fmt(pages)} páginas impresas</em></div>
        <div class="tile pop" style="--d:.7s;background:#6C4BFF;color:#FFF8EE;min-height:0"><b data-count="${T.filesTouched}">0</b><span>ficheros tocados</span><em>${fmt(T.filesTouched / T.activeDays)} al día</em></div>
        <div class="tile pop" style="--d:.9s;background:#FFF6EA;color:#161412;min-height:0"><b data-count="${T.commits}">0</b><span>commits y ${fmt(T.pushes)} pushes</span><em>Si no está en git, no existe</em></div>
        <div class="tile pop" style="--d:1.1s;background:#E2653A;color:#161412;min-height:0"><b data-count="${T.subagents}">0</b><span>subagentes trabajando para ti</span><em>Tu propio equipo</em></div>
      </div>
      <div class="h3 a mt2" style="--d:1.8s">${short(T.tokens)} tokens procesados: el equivalente a leer el <i>Quijote</i> ${fmt(quijotesTok)} veces.</div>
    </div>` });
}

// 17. Géneros
if ((D.useCases || []).length) {
  const uc = D.useCases.filter(u => u.name !== 'Todo lo demás').slice(0, 6);
  const top1 = uc[0] || D.useCases[0];
  const cols = ['#161412', '#6C4BFF', '#E2653A', '#FFF6EA', '#0F3B2D', '#55C6F5'];
  const fg = ['#FF7AB8', '#FFF8EE', '#161412', '#161412', '#A3F0C4', '#161412'];
  const W = 84, H = 92; let circles = [];
  const tot = uc.reduce((a, u) => a + u.share, 0) || 1;
  for (let scale = 1.0; scale > .3; scale -= .05) {
    circles = []; let ok = true;
    uc.forEach((u, i) => { if (!ok) return; const r = Math.max(8.5, Math.sqrt(u.share / tot) * 46 * scale); let best = null;
      for (let a = 0; a < 6000 && !best; a++) { const ang = a * .23, rad = a * .012; const x = W/2 + Math.cos(ang) * rad, y = H/2 + Math.sin(ang) * rad;
        if (x - r < 0 || x + r > W || y - r < 0 || y + r > H) continue;
        if (circles.every(c => Math.hypot(c.x - x, c.y - y) >= c.r + r + 1)) best = { x, y, r }; }
      if (best) circles.push({ ...best, u, i }); else ok = false; });
    if (ok) break; }
  add({ id: 'usecases', theme: 'pink', dur: 8500, energy: 3, html: () => `
    <div class="content">
      <div class="kicker a" style="--d:.1s">Tus géneros</div>
      <div class="h2 a mt1" style="--d:.2s">Usaste Claude para ${D.useCases.length} tipos de trabajo. Tu género top: ${esc(top1.name)}.</div>
      <div style="position:relative;width:${W}cqw;height:${H}cqw;margin-top:4cqw">${circles.map(c => `<div class="pop" style="--d:${.6 + c.i*.15}s;position:absolute;left:${c.x - c.r}cqw;top:${c.y - c.r}cqw;width:${2*c.r}cqw;height:${2*c.r}cqw;border-radius:50%;background:${cols[c.i]};color:${fg[c.i]};display:grid;place-items:center;text-align:center;padding:1.5cqw"><div><div style="font-weight:800;font-size:${Math.max(3, c.r/3.2)}cqw;line-height:1">${pct(c.u.share)}</div><div style="font-weight:700;font-size:${Math.max(2.4, c.r/7)}cqw;line-height:1.1;margin-top:.6cqw">${esc(c.u.name)}</div></div></div>`).join('')}</div>
    </div>` });
}

// 18. Lenguajes
if ((D.langs || []).length) {
  const L = D.langs.slice(0, 6); const lc = ['#E2653A','#6C4BFF','#161412','#FF7AB8','#0F3B2D','#FFC53D'];
  add({ id: 'langs', theme: 'sky', dur: 7500, energy: 2, html: () => `
    ${shapes([{k:'grid',x:66,y:70,w:34,c:'#161412',o:.5},{k:'star',x:-10,y:-4,w:34,c:'#FFF6EA',r:90}])}
    <div class="content">
      <div class="kicker a" style="--d:.1s">Lenguajes</div>
      <div class="h1 a mt1" style="--d:.2s">${L[1] && L[0].name === 'Python' && L[1].name === 'XML' ? 'Python + XML: ADN de Odoo puro.' : 'Tu lenguaje top fue ' + esc(L[0].name) + '.'}</div>
      <div class="a mt3" style="--d:.7s;display:flex;height:14cqw;border-radius:4cqw;overflow:hidden">${L.map((l, i) => `<div style="flex:${l.share};background:${lc[i]}"></div>`).join('')}</div>
      <div class="rank mt2">${L.map((l, i) => `<div class="row slideL" style="--d:${1 + i*.1}s"><span style="width:5cqw;height:5cqw;border-radius:50%;background:${lc[i]}"></span><span class="t"><b style="font-size:5cqw">${esc(l.name)}</b></span><span class="small" style="opacity:1">${pct(l.share)}</span></div>`).join('')}</div>
    </div>` });
}

// 19. Reloj
{
  const H = D.clock?.hours || []; const mx = Math.max(1, ...H); const ph = D.clock?.peakHour ?? 12;
  const wd = D.weekdays || []; const topDay = wd.length ? DAYS[wd.indexOf(Math.max(...wd))] : null;
  const bars = H.map((v, h) => { const a = (h / 24) * Math.PI * 2 - Math.PI / 2; const r0 = 22, r1 = 22 + (v / mx) * 24;
    return `<line x1="${50 + r0*Math.cos(a)}" y1="${50 + r0*Math.sin(a)}" x2="${50 + r1*Math.cos(a)}" y2="${50 + r1*Math.sin(a)}" stroke="${h === ph ? '#FF7AB8' : '#F3EEE3'}" stroke-width="3.4" stroke-linecap="round" class="pop" style="--d:${(.6 + h*.04).toFixed(2)}s;transform-origin:50px 50px"/>`; }).join('');
  add({ id: 'clock', theme: 'night', dur: 8000, energy: 2, html: () => `
    <div class="content">
      <div class="kicker a" style="--d:.1s">Tu reloj Claude</div>
      <div class="h1 a mt1" style="--d:.2s">Eres <span style="color:#FF7AB8">${esc(D.clock?.label || '')}</span>.</div>
      <svg viewBox="0 0 100 100" class="mt2" style="width:78cqw;align-self:center;overflow:visible">${bars}
        <text x="50" y="47" text-anchor="middle" fill="#F3EEE3" style="font:800 7px var(--display)">${esc(D.clock?.peakLabel || '')}</text>
        <text x="50" y="56" text-anchor="middle" fill="#F3EEE3" opacity=".7" style="font:500 3.2px var(--mono)">HORA PUNTA</text>
        ${[['0h',50,1.5],['6h',99,51],['12h',50,100],['18h',1,51]].map(([t,x,y]) => `<text x="${x}" y="${y}" text-anchor="middle" fill="#F3EEE3" opacity=".55" style="font:500 3px var(--mono)">${t}</text>`).join('')}
      </svg>
      <div class="spacer"></div>
      ${topDay ? `<div class="h3 a" style="--d:1.8s">Tu día fuerte: el ${topDay.toLowerCase()}, con ${fmt(Math.max(...wd))} prompts.</div>` : ''}
    </div>` });
}

// 20. Día más grande
if (D.biggestDay) {
  const b = D.biggestDay, ls = D.longestSession;
  const lsTxt = ls && ls.minutes >= 30 ? `${Math.floor(ls.minutes/60)} h ${ls.minutes % 60} min` : null;
  add({ id: 'bigday', theme: 'orange', dur: 8500, energy: 3, html: () => `
    ${shapes([{k:'circle',x:70,y:58,w:44,c:'#161412',t:20}])}
    <div class="content">
      <div class="kicker a" style="--d:.1s">Tu día más grande</div>
      <div class="h1 a mt1" style="--d:.2s">${dateLong(b.date)}. Menudo día.</div>
      <div class="tiles mt3">
        <div class="tile pop" style="--d:.7s;background:#161412;color:#FFF6EA"><b data-count="${b.prompts}">0</b><span>prompts en un solo día</span></div>
        <div class="tile pop" style="--d:.85s;background:#FFF6EA;color:#161412"><b>${(b.prompts / (T.prompts / T.activeDays)).toFixed(1).replace('.', ',')}×</b><span>tu media diaria</span></div>
        ${lsTxt ? `<div class="tile pop" style="--d:1s;background:#FFF6EA;color:#161412"><b>${Math.floor(ls.minutes/60)}h${String(ls.minutes % 60).padStart(2,'0')}</b><span>tu sesión más larga, el ${dateLong(ls.date)}</span></div>` : ''}
        <div class="tile pop" style="--d:1.15s;background:#161412;color:#FFF6EA"><b>${DAYS[dt(b.date).getDay()].slice(0,3)}</b><span>${DAYS[dt(b.date).getDay()]}, ${dateLong(b.date)}</span></div>
      </div>
      <div class="spacer"></div>
      ${lsTxt ? `<div class="h3 a" style="--d:1.8s">Esa sesión maratoniana duró ${lsTxt} en ${esc(ls.project)}. ${fmt(ls.prompts)} prompts sin soltar el teclado.</div>` : ''}
    </div>` });
}

// 21. NUEVO: insultos
if ((X.insults || {}).total === 0) {
  add({ id: 'insults', theme: 'forest', dur: 7000, energy: 3, html: () => `
    <div class="content" style="justify-content:center">
      <div class="kicker a" style="--d:.1s">Momentos de tensión</div>
      <div class="h2 a mt1" style="--d:.2s">Veces que insultaste a Claude:</div>
      <div class="big pop" style="--d:.4s;font-size:40cqw">0</div>
      <div class="h3 a mt2" style="--d:1s">Ni una palabrota en todo el año. Un santo.</div>
    </div>` });
} else {
  const I = X.insults || { total: 0, words: [] };
  const per = Math.round((X.esPrompts || T.prompts) / Math.max(1, I.total));
  const mask = w => w.length <= 3 ? w[0] + '*'.repeat(w.length - 1) : w[0] + w.slice(1, -1).replace(/[aeiouáéíóú]/g, '*') + w.slice(-1);
  const top = I.words.slice(0, 5); const mx = top[0] ? top[0][1] : 1;
  add({ id: 'insults', theme: 'ink', dur: 11000, energy: 4, cue: 'impact', bg: '#FF3D71', html: () => `
    ${shapes([{k:'star',x:60,y:-8,w:50,c:'#FF3D71',t:18,r:120,o:.85},{k:'circle',x:-16,y:76,w:36,c:'#FFC53D',o:.4}])}
    <div class="content">
      <div class="kicker a" style="--d:.1s">Momentos de tensión</div>
      <div class="h2 a mt1" style="--d:.2s">Insultaste a Claude</div>
      <div class="big pop" style="--d:.4s;color:#FF3D71;font-size:34cqw" data-count="${I.total}">0</div>
      <div class="h2 a" style="--d:.6s">veces.</div>
      <div class="kicker a mt3" style="--d:1.1s">Tu top de palabrotas</div>
      <div class="rank mt1">${top.map(([w, n], i) => `<div class="barrow a" style="--d:${1.2 + i*.14}s"><span class="lab">${i+1}. ${esc(mask(w))}</span><span class="track" style="background:rgba(255,255,255,.08)"><span class="fill" data-w="${Math.max(6, n / mx * 100)}" style="background:${i ? '#F3EEE3' : '#FF3D71'}"></span></span><span class="val">${n}</span></div>`).join('')}</div>
      <div class="spacer"></div>
      <div class="h3 a" style="--d:2.2s">Uno cada ${fmt(per)} prompts. Claude contestó a todos con educación.</div>
      <div class="body a mt1" style="--d:2.8s">Veces que le diste las gracias: <b style="color:#FFC53D">${fmt(X.gracias)}</b>. Habrá que trabajarlo.</div>
    </div>` });
}

// 22. Recibos
{
  const r = D.receipts || {};
  const tiles = [
    { v: X.porFavor, l: 'veces que dijiste «por favor»', q: X.porFavor > X.insults.total ? 'Más que insultos. Por poco.' : 'Menos que insultos. Ojo.' },
    { v: X.noFunciona, l: 'prompts con «no funciona», «falla» o «error»', q: 'Y Claude volvía a intentarlo.' },
    { v: r.interrupts, l: 'veces que pulsaste Esc a mitad de respuesta', q: 'Sabes lo que quieres.' },
    { v: X.preguntas, l: 'preguntas que le hiciste', q: 'Curiosidad infinita.' },
    { v: X.otraVez, l: 'veces que pediste «otra vez» o «de nuevo»', q: 'La paciencia es una virtud.' },
    { v: X.perfecto, l: 'veces que soltaste un «perfecto» o «genial»', q: 'Esos fueron días buenos.' },
  ];
  const tc = [['#161412','#C8F43A'],['#FFF6EA','#161412'],['#E2653A','#161412'],['#FF7AB8','#161412'],['#161412','#FFF6EA'],['#55C6F5','#161412']];
  add({ id: 'receipts', theme: 'violet', dur: 10500, energy: 3, html: () => `
    <div class="content">
      <div class="kicker a" style="--d:.1s">Los recibos</div>
      <div class="h2 a mt1" style="--d:.2s">También contamos los detalles.</div>
      <div class="tiles mt2" style="flex:1;grid-auto-rows:1fr">${tiles.map((t, i) => `<div class="tile pop" style="--d:${.5 + i*.22}s;background:${tc[i][0]};color:${tc[i][1]};min-height:0"><b data-count="${t.v || 0}" style="font-size:9.5cqw">0</b><span>${esc(t.l)}</span><em>${esc(t.q)}</em></div>`).join('')}</div>
    </div>` });
}

// 23. Valor
if ((D.value?.usd || 0) > 0) {
  const mult = (D.value.perActiveDay / 13).toFixed(1).replace('.', ',');
  add({ id: 'value', theme: 'ink', dur: 9500, energy: 4, cue: 'impact', html: () => `
    ${shapes([{k:'star',x:58,y:54,w:46,c:'#FFC53D',t:30,r:180,o:.9},{k:'circle',x:-14,y:60,w:30,c:'#E2653A'}])}
    <div class="content">
      <div class="kicker a" style="--d:.1s">La factura que no pagaste</div>
      <div class="h2 a mt1" style="--d:.2s">A precios de API, tu año con Claude valió</div>
      <div class="big a" style="--d:.5s;color:#FFC53D;font-size:23cqw;margin-top:3cqw"><span data-count="${D.value.usd}">0</span>&nbsp;$</div>
      <div class="h3 a mt2" style="--d:1.3s">${fmt(D.value.perActiveDay)} $ por cada día activo. <span style="color:#FFC53D">${mult} veces</span> lo que gasta un desarrollador medio.</div>
      <div class="body a mt2" style="--d:1.9s">El ${pct(T.cacheRead / T.tokens)} de tus tokens salió de la caché. Sin ella, la cifra sería muchísimo mayor.</div>
      <div class="spacer"></div>
      <div class="foot a" style="--d:2.2s">Estimación: tus tokens por los precios de lista de Anthropic para cada modelo. Si tienes suscripción, no es lo que has pagado.</div>
    </div>` });
}

// 24. Top %
if (D.value?.topPct != null) {
  const tp = D.value.topPct; const lit = Math.max(1, Math.round(tp * 10));
  add({ id: 'toppct', theme: 'violet', dur: 9000, energy: 4, html: () => `
    <div class="content">
      <div class="kicker a" style="--d:.1s">Cómo te comparas</div>
      <div class="h2 a mt1" style="--d:.2s">Estás en el</div>
      <div class="big pop" style="--d:.4s;color:#C8F43A;font-size:30cqw">top ${tp}%</div>
      <div class="h2 a" style="--d:.7s">de usuarios de Claude Code.</div>
      <div class="dots mt3 a" style="--d:1s">${Array.from({ length: 1000 }, (_, i) => `<i class="${i < lit ? 'me' : ''}"></i>`).reverse().join('')}</div>
      <div class="spacer"></div>
      <div class="foot a" style="--d:1.6s">Estimado con tu uso diario frente al dato publicado por Anthropic (unos 13 $ al día de media, menos de 30 $ para el 90% de usuarios). Cada punto es 1 de cada 1.000.</div>
    </div>` });
}

// 25-26. Personalidad
{
  const p = D.personality || {};
  add({ id: 'persona-tease', theme: 'night', dur: 4200, energy: 2, cue: 'riser', html: () => `
    ${shapes([{k:'flower',x:-20,y:56,w:80,c:'#6C4BFF',t:10,o:.7},{k:'flower',x:46,y:-10,w:70,c:'#FF7AB8',t:12,o:.6}])}
    <div class="content" style="justify-content:center">
      <div class="h2 a" style="--d:.1s">Una cosa más.</div>
      <div class="h1 a mt2" style="--d:1.1s">Hemos descubierto tu personalidad Claude.</div>
    </div>` });
  const c1 = p.colors?.[0] || '#6C4BFF', c2 = p.colors?.[1] || '#FF7AB8';
  add({ id: 'persona', theme: 'ink', dur: 11000, energy: 4, cue: 'impact', bg: c1, html: () => `
    <div class="aura"><i style="width:90cqw;height:90cqw;left:-20cqw;top:-10cqw;background:${c1}"></i><i style="width:80cqw;height:80cqw;right:-25cqw;top:40cqh;background:${c2};animation-delay:-3s"></i><i style="width:60cqw;height:60cqw;left:10cqw;bottom:-20cqw;background:#161412;opacity:.6;animation-delay:-6s"></i></div>
    <div class="content" style="color:#fff;text-shadow:0 .4cqw 2cqw rgba(0,0,0,.25)">
      <div class="kicker a" style="--d:.1s">Tu personalidad Claude</div>
      <div class="h1 pop mt1" style="--d:.3s;font-size:15cqw">${esc(p.name || '')}</div>
      <div class="h3 a mt2" style="--d:.8s">${esc(p.tagline || '')}</div>
      <div class="code mt3">${(p.legend || []).map((l, i) => `<div class="pop" style="--d:${1.2 + i*.15}s"><b>${l.letter}</b><small>${esc(l.word)}</small></div>`).join('')}</div>
      <div class="body a mt3" style="--d:1.9s">${esc(p.desc || '')}</div>
      <div class="spacer"></div>
      ${(p.traits || []).length ? `<div class="traits">${p.traits.slice(0, 4).map((t, i) => `<div class="trait a" style="--d:${2.1 + i*.15}s"><span>${esc(t.label)}</span><span class="tm"><i style="width:${Math.round(Math.max(.04, Math.min(1, t.value || 0)) * 100)}%"></i></span><span>${Math.round(Math.min(1, t.value || 0) * 100)}%</span></div>`).join('')}</div>` : ''}
      ${p.runnerUp ? `<div class="small a mt2" style="--d:2.8s;opacity:.9">Segunda opción: ${esc(p.runnerUp)}</div>` : ''}
    </div>` });
}

// 27. Tarjeta final
add({ id: 'summary', theme: 'ink', dur: 0, energy: 1, html: () => `
  <div class="content">
    <div class="kicker a" style="--d:.1s;text-align:center">Tu Claude Wrapped ${YEAR}</div>
    <img class="cardimg mt1 pop" style="--d:.2s" id="cardImg" alt="Tarjeta resumen de tu Claude Wrapped">
    <div class="swatches" id="swatches"></div>
    <div class="actions"><button id="saveBtn">Guardar imagen</button><button class="ghost" id="shareBtn">Compartir</button><button class="ghost" id="replayBtn">Repetir</button></div>
    ${D.coverage?.partial ? `<div class="foot" style="text-align:center;margin-top:2.4cqw">Tu historial empieza el ${dateLong(D.coverage.codeFirstDay || D.coverage.firstDay)}. Claude Code borra las sesiones de más de 30 días por defecto. Pon "cleanupPeriodDays": 400 en ~/.claude/settings.json para tener el año completo la próxima vez.</div>` : ''}
    <div class="presented">Presentado por <img src="${LOGO_DARK}" alt="AIS"></div>
    <div class="unofficial">Proyecto no oficial hecho por fans. Sin relación con Anthropic ni Spotify.</div>
  </div>`,
  enter(el) { Card.mount(el); } });

