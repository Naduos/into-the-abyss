/* ===== Online-Leaderboard (02.12.): Upload am Run-Ende, Fenster mit Tabs je Spielerzahl =====
   Nur Seiteneffekt ausserhalb des Spielzustands (kein stateHash-Einfluss): liest S.rs/S.party, schreibt nur in LB/localStorage.
   Die Punkteformel steht in lbscore.js (identisch im Worker, cloudflare/leaderboard-worker.js). Backend: cloudflare/README.md. */
const LB_URL = 'https://into-the-abyss-leaderboard.into-the-abyss.workers.dev';   // Worker-URL, z. B. 'https://into-the-abyss-leaderboard.<name>.workers.dev' (leer = noch nicht verbunden)
const LB = {tab:1, diff:'normal', rows:null, state:'idle', err:'', pending:null, last:null, mock:false, sentRs:null, req:0};
const LB_KEY = {name:'abyss-lb-name', mine:'abyss-lb-mine', pend:'abyss-lb-pending'};
const lbGet = k => { try { return localStorage.getItem(k) || ''; } catch(e){ return ''; } };
const lbSet = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch(e){} };
const lbEsc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const lbMyName = () => (typeof myName === 'function' && myName()) || cleanName(lbGet(LB_KEY.name));
const LB_TROPHY = '<svg viewBox="0 0 20 20" width="1em" height="1em" class="lb-tro"><path d="M5 2 H15 V8 C15 11 12.5 13 10 13 C7.5 13 5 11 5 8 Z" fill="#ffd24a" stroke="#6a4208" stroke-width="1.2" stroke-linejoin="round"/><path d="M5 4 H2.5 C2.5 8 3.8 9.5 5.6 9.8 M15 4 H17.5 C17.5 8 16.2 9.5 14.4 9.8" fill="none" stroke="#c99422" stroke-width="1.5" stroke-linecap="round"/><path d="M10 13 V16 M6.5 18 H13.5 M7.5 16 H12.5 V18 H7.5 Z" stroke="#6a4208" stroke-width="1.2" fill="#c99422" stroke-linejoin="round"/><path d="M7 4 V8" stroke="#fff3b0" stroke-width="1" stroke-linecap="round" opacity=".7"/></svg>';

/* ---------- Run einsammeln und hochladen ---------- */
function lbBuild(won){
  const rs = S.rs; if(!rs) return null;
  const party = (S.party || []).filter(id => S.heroes[id]);
  if(!party.length) return null;
  const names = []; let needName = false;
  for(const id of party){ const sl = (S.roles || {})[id] || 'host'; let n = sl === 'host' ? lbMyName() : pName(sl);
    if(sl === 'host' && !n){ needName = true; n = '?'; } if(!names.includes(n)) names.push(n); }
  const classes = party.map(id => { const h = S.heroes[id], sp = h.spec && typeof specOf === 'function' && specOf(h.id, h.spec); return (sp && sp.name) || h.name || id; });
  let deaths = 0; for(const id in rs.h) deaths += rs.h[id].falls || 0;
  const rid = Array.from({length:16}, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]).join('');
  const run = {players:party.length, names:names.slice(0, 4), classes, difficulty:'normal', fl:(rs.fl || []).map(f => f.slice()), ol:(rs.ol || []).slice(), deaths, won:won ? 1 : 0,
    version:(window.GAME_VER && window.GAME_VER.label) || 'dev', run_id:rid};
  run.score = lbScore(run);   // nur zur Anzeige, der Server rechnet selbst
  return {run, needName};
}
async function lbPost(run){
  const r = await fetch(LB_URL.replace(/\/+$/, '') + '/submit', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(run)});
  let j = null; try { j = await r.json(); } catch(e){}
  if(!r.ok || !j || !j.ok) throw new Error((j && j.error) || ('HTTP ' + r.status));
  return j;
}
async function lbUploadPending(){
  const p = LB.pending; if(!p || p.needName || p.busy || !LB_URL) return;
  p.busy = true;
  try { const j = await lbPost(p.run); LB.last = {run_id:p.run.run_id, score:j.score, rank:j.rank, players:p.run.players}; lbSet(LB_KEY.mine, p.run.run_id); LB.pending = null; lbSet(LB_KEY.pend, null); }
  catch(e){ p.busy = false; p.fail = String(e && e.message || e); }
  const w = document.getElementById('lbWin'); if(w) lbDraw();
}
function lbRunEnd(won){   // nur Host/Solo, einmal pro Run
  try {
    if(S.mode === 'guest' || !S.rs || LB.sentRs === S.rs || PREVIEW || FASTFWD) return;
    LB.sentRs = S.rs;
    const b = lbBuild(won); if(!b) return;
    LB.pending = {run:b.run, needName:b.needName}; lbSet(LB_KEY.pend, JSON.stringify(LB.pending));
    LB.lastScore = b.run.score;
    lbUploadPending();
  } catch(e){}
}
function lbSetName(raw){
  const n = cleanName(raw); if(!n) return false; lbSet(LB_KEY.name, n);
  const p = LB.pending; if(p && p.needName){ const i = p.run.names.indexOf('?'); if(i >= 0){ if(p.run.names.includes(n)) p.run.names.splice(i, 1); else p.run.names[i] = n; } p.needName = false; lbSet(LB_KEY.pend, JSON.stringify(p)); lbUploadPending(); }
  return true;
}

/* ---------- Daten laden ---------- */
const LB_NAMES = ['Kaelen', 'Mirabel', 'Dorn', 'Sylvie', 'Tobbo', 'Aria', 'Fenwick', 'Lunara', 'Grimsby', 'Ottilie', 'Rook', 'Zephyr', 'Brindle', 'Cassia', 'Hob', 'Ivy', 'Magnus', 'Nell', 'Pip', 'Quill', 'Rowan', 'Sable', 'Thane', 'Una'];
const lbAllSpecs = () => { const o = []; try { for(const h of CLASS_ORDER) for(const s of SPECS[h]) o.push(s); } catch(e){} return o; };
const LB_OLD_CLS = {'Fire Mage':'Elemental Mage', 'Ice Mage':'Elemental Mage'};   // Namen aus alten Eintraegen
function lbMockRows(players){   // Testdaten fuer Screenshots (nur ueber lbTestMock)
  let sd = players * 7919; const rnd = () => (sd = (sd * 16807 + 11) % 2147483647) / 2147483647;
  const rows = [];
  for(let i = 0; i < (players === 1 ? 16 : 11); i++){
    const full = i < 4 ? 1 : rnd() < .25, rooms = full ? 40 : 10 + Math.floor(rnd() * 28), fl = [], ol = [];
    for(let r = 1; r <= rooms; r++){ if(r % 10 === 0) fl.push([r, 'b', Math.round(LB_AVG_TURNS.b[lbAct(r) - 1] * (.7 + rnd() * .7))]);
      else if(r % 5 === 0 || rnd() < .15) fl.push([r, 'e', Math.round(LB_AVG_TURNS.e[lbAct(r) - 1] * (.7 + rnd() * .7))]);
      else if(rnd() < .27) ol.push(r); else fl.push([r, 'n', Math.max(1, Math.round(LB_AVG_TURNS.n[lbAct(r) - 1] * (.6 + rnd() * .9)))]); }
    const won = full || rooms >= 20 && rnd() < .3 ? 1 : 0, deaths = Math.floor(rnd() * (full ? 3 : 6));
    const ns = [], cs = []; for(let k = 0; k < players; k++){ ns.push(LB_NAMES[Math.floor(rnd() * LB_NAMES.length)]); { const all = lbAllSpecs(); cs.push(all[Math.floor(rnd() * all.length)].name); }; }
    const run = {fl, ol, deaths, won, difficulty:'normal'};
    rows.push({names:[...new Set(ns)], classes:cs, difficulty:'normal', score:lbScore(run), won, act:lbAct(rooms), run_id:'mock-' + players + '-' + i, date:'2026-12-0' + (1 + i % 2)});
  }
  rows.sort((a, b) => b.score - a.score); rows.forEach((r, i) => r.rank = i + 1);
  if(rows[4]) rows[4].run_id = 'mock-mine';
  return rows;
}
async function lbLoad(){
  const my = ++LB.req; LB.rows = null; LB.err = '';
  if(LB.mock){ LB.state = 'ok'; LB.rows = lbMockRows(LB.tab); return lbDraw(); }
  if(!LB_URL){ LB.state = 'offline'; return lbDraw(); }
  LB.state = 'loading'; lbDraw();
  try {
    const r = await fetch(`${LB_URL.replace(/\/+$/, '')}/top?players=${LB.tab}&difficulty=${LB.diff}&limit=50`);
    const j = await r.json(); if(my !== LB.req) return;
    if(!r.ok || !j.ok) throw new Error(j && j.error || 'HTTP ' + r.status);
    LB.rows = j.rows || []; LB.state = 'ok';
  } catch(e){ if(my !== LB.req) return; LB.state = 'error'; LB.err = String(e && e.message || e); }
  lbDraw();
}

/* ---------- Fenster ---------- */
function lbClassIcon(name){
  const sp = lbAllSpecs().find(s => s.name === name) || lbAllSpecs().find(s => s.name === LB_OLD_CLS[name]) || null;
  const a = sp && SVG[sp.icon], ic = typeof a === 'function' ? a(1) : (a || ''), c = sp && sp.color || '#cbbfd8';
  return `<span class="lb-ci" style="--c:${c}" title="${lbEsc(name)}">${ic ? ic : `<b>${lbEsc(name.slice(0, 1))}</b>`}</span>`;
}
const lbFmt = n => (n || 0).toLocaleString('en-US');
function lbDraw(){
  const w = document.getElementById('lbWin'); if(!w) return;
  const body = w.querySelector('.lb-body'), mine = LB.mock ? 'mock-mine' : (LB.last && LB.last.run_id) || lbGet(LB_KEY.mine);
  w.querySelectorAll('.lb-tab').forEach(b => b.classList.toggle('on', +b.dataset.p === LB.tab));
  let h = '';
  if(LB.state === 'offline') h = '<div class="lb-msg"><div class="lb-big">' + LB_TROPHY + '</div><b>Leaderboard not connected yet</b><span>The online ranking is coming soon. Your runs will be listed here once it is live.</span></div>';
  else if(LB.state === 'loading') h = '<div class="lb-msg"><div class="lb-spin"></div><span>Loading…</span></div>';
  else if(LB.state === 'error') h = `<div class="lb-msg"><b>Could not load the leaderboard</b><span>Check your connection and try again.</span><button class="mbtn lb-retry" id="lbRetry">Retry</button></div>`;
  else if(LB.state === 'ok' && !(LB.rows || []).length) h = '<div class="lb-msg"><div class="lb-big">' + LB_TROPHY + '</div><b>No runs yet</b><span>Finish a run with this party size to take the first place.</span></div>';
  else if(LB.state === 'ok') h = '<div class="lb-head"><span>Rank</span><span>Heroes</span><span>Mode</span><span>Score</span></div>' + LB.rows.map(r => `<div class="lb-row${r.rank <= 3 ? ' top' + r.rank : ''}${r.run_id && r.run_id === mine ? ' mine' : ''}">
      <span class="lb-rk"><i>${r.rank}</i></span>
      <span class="lb-who"><span class="lb-cis">${(r.classes || []).map(lbClassIcon).join('')}</span><span class="lb-nm">${(r.names || []).map(lbEsc).join(', ')}${r.run_id && r.run_id === mine ? '<em>you</em>' : ''}</span></span>
      <span class="lb-df">${lbEsc((LB_DIFFS[r.difficulty] || LB_DIFFS.normal).name)}${r.won ? '' : '<small>fell in act ' + (r.act || 1) + '</small>'}</span>
      <span class="lb-sc">${lbFmt(r.score)}</span></div>`).join('');
  body.innerHTML = h;
  const rt = document.getElementById('lbRetry'); if(rt) rt.onclick = lbLoad;
  const ft = w.querySelector('.lb-foot'), p = LB.pending, L = LB.last;
  let f = '';
  if(p && p.needName) f = `<label class="lb-name">Your name<input id="lbName" maxlength="16" placeholder="Your name" autocomplete="off" spellcheck="false"><button class="mbtn" id="lbNameGo">Save</button></label><span class="lb-note">Your last run (${lbFmt(p.run.score)} points) is uploaded as soon as you enter a name.</span>`;
  else if(p && LB_URL) f = `<span class="lb-note">${p.fail ? `Upload failed (${lbEsc(p.fail)}), <a id="lbRetryUp">try again</a>` : 'Uploading your last run…'}</span>`;
  else if(L) f = `<span class="lb-note">Your last run: <b>${lbFmt(L.score)}</b> points${L.rank ? `, rank ${L.rank} of ${L.players === 1 ? 'the solo' : L.players + '-player'} board` : ''}</span>`;
  else if(LB.mock) f = '<span class="lb-note">Your last run: <b>9,415</b> points, rank 5</span>';
  ft.innerHTML = f;
  const ng = document.getElementById('lbNameGo'), ni = document.getElementById('lbName');
  if(ng){ ng.onclick = () => { if(lbSetName(ni.value)) lbDraw(); }; ni.addEventListener('keydown', ev => { ev.stopPropagation(); if(ev.key === 'Enter') ng.click(); }); }
  const ru = document.getElementById('lbRetryUp'); if(ru) ru.onclick = () => { if(LB.pending){ LB.pending.fail = ''; lbUploadPending(); lbDraw(); } };
}
function lbClose(){ const w = document.getElementById('lbWin'); if(w) w.remove(); removeEventListener('keydown', lbKey, true); LB.req++; }
function lbKey(e){ if(e.key === 'Escape'){ e.stopPropagation(); e.preventDefault(); lbClose(); } }
function lbOpen(){
  lbClose();
  try { if(!LB.pending){ const q = JSON.parse(lbGet(LB_KEY.pend) || 'null'); if(q && q.run && LB_URL) LB.pending = q; } } catch(e){}
  const stage = document.getElementById('stage') || document.body, w = document.createElement('div'); w.id = 'lbWin';
  const dis = Object.entries(LB_DIFFS).map(([k, d]) => `<button class="lb-df-b b-no${d.on ? ' on' : ''}" ${d.on ? '' : 'disabled title="Coming soon"'} data-d="${k}">${d.name}${d.on ? '' : '<small>coming soon</small>'}</button>`).join('');
  w.innerHTML = `<div class="lb-box"><div class="lb-top"><h1>${LB_TROPHY}<span>Leaderboard</span></h1><button class="lb-x b-no" id="lbX" title="Close (Esc)">&times;</button></div>
    <div class="lb-tabs">${[1, 2, 3, 4].map(n => `<button class="lb-tab b-no" data-p="${n}">${n} Player${n > 1 ? 's' : ''}</button>`).join('')}</div>
    <div class="lb-diffs">${dis}</div><div class="lb-body"></div><div class="lb-foot"></div>
    <button class="mbtn b-pri lb-close" id="lbClose">Close</button></div>`;
  stage.appendChild(w);
  w.addEventListener('pointerdown', e => e.stopPropagation()); w.addEventListener('click', e => { if(e.target === w) lbClose(); });
  w.querySelector('#lbX').onclick = w.querySelector('#lbClose').onclick = lbClose;
  w.querySelectorAll('.lb-tab').forEach(b => b.onclick = () => { LB.tab = +b.dataset.p; lbLoad(); });
  addEventListener('keydown', lbKey, true);
  if(LB.pending && !LB.pending.needName) lbUploadPending();
  lbLoad();
}
/* Testfunktion fuer Screenshots: Beispieleintraege, NICHT im echten Spiel aktiv */
function lbTestMock(on = true, tab = 1){ LB.mock = !!on; LB.tab = tab; if(on && !LB.last) LB.last = null; }

/* ---------- Einhaengen: Hauptmenue, Run-Statistik, Run-Ende ---------- */
{ const _st = showTitle; showTitle = function(){ const r = _st.apply(this, arguments);
    try { const t = document.getElementById('titleScreen'); if(t && !t.querySelector('#tiLb')){ const b = document.createElement('button'); b.id = 'tiLb'; b.className = 'ti-lb b-no'; b.title = 'Leaderboard'; b.innerHTML = LB_TROPHY; b.onclick = ev => { ev.stopPropagation(); lbOpen(); }; t.appendChild(b); } } catch(e){}
    return r; }; }
{ const _rs = rsShow; rsShow = function(won){ const r = _rs.apply(this, arguments);
    try { lbRunEnd(won);
      const go = document.getElementById('rsGo'); if(go && !document.getElementById('rsLb')){ const row = document.createElement('div'); row.className = 'lb-rsrow'; go.parentNode.insertBefore(row, go);
        const b = document.createElement('button'); b.id = 'rsLb'; b.className = 'mbtn b-sec rs-lb'; b.innerHTML = LB_TROPHY + '<span>Leaderboard</span>'; b.onclick = ev => { ev.stopPropagation(); lbOpen(); };
        row.appendChild(b); row.appendChild(go);
        if(LB.lastScore != null && S.mode !== 'guest'){ const sc = document.createElement('div'); sc.className = 'lb-rsscore'; sc.innerHTML = `Run score <b>${lbFmt(LB.lastScore)}</b>`; row.parentNode.insertBefore(sc, row); }
        const bx = document.querySelector('#rsScreen .rs-box'); if(bx){ bx.style.transform = ''; const k = Math.min(1, 704 / bx.offsetHeight); if(k < 1) bx.style.transform = `scale(${k.toFixed(3)})`; } } } catch(e){}
    return r; }; }
