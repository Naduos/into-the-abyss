/* ===== OMMATHRA_MEM (10.12., Endboss Paket 5): Kernmechanik "Memory" von Ommathra, It That Remembers =====
   Entwurf: tools/endboss_entwurf.md Abschnitt 3 (3.1-3.6), "Entschieden" 4, 8, 11-13, 16, Phase 3/4, Hard-Zusaetze.
   Geladen NACH ommathra.js (aeussere Huelle um dealDamage/loseHP; ommathra.js behaelt nur Unraveling) und ommathra_art.js (OMMA, ommaLearn ...).
   Zustand (alles am Boss e, koop-/speicherfest, kein Zeitstempel, keine Zufallszahl):
     e.mem = {seq, t:{phase:{heroId:{src:[Wert, seq]}}}, w:{heroId:{src:[Wert, seq]}} (Phase-4-Fenster), R:{heroId:{src:pct}}, L:[{h,src,ph,pct,n,f}], fix:{heroId:src}}
     e.omDmg {heroId:Schaden} = Schaden je Heldenrunde fuer Watched/Abyssal Gaze (jetzt aus derselben echten Zaehlung, inkl. DoT-Anteile, Thorns, Diener ...).
   Quellen (3.1): card:<Key> | dot:<Art> | thorns | servant:<Art> | cover | trap | fx:<Name wie in der Fight History>. Zuordnung ueber einen Kontext-Stapel:
     playCard (Karte), svHit (Diener), histBegin der Helden (Falle, Cover-Schuss, fx), S.dotTick/_dotSrc (DoT-Art), S._thornDmg (Thorns).
   Wirkung: Schaden x (1 - r), mind. 1, nur am Boss-Koerper (Kristalle nehmen vollen Schaden). Zaehlung: was der Boss wirklich verliert (inkl. Block/Aegis/Lock-Schild-Abzug).
   Anzeige: Status omMemory (Boss, Tooltip-Liste), omRemembered + omFixated (Helden), Augen-Siegel auf Handkarten, Kristall-Tooltip, Animationen ommaLearn/ommaForget/ommaWatch. */
(() => {
const KEY = 'b_ommathra', SKEY = 'b_omshard';
const isB = e => !!(e && !e.hero && e.key === KEY);
const isS = e => !!(e && !e.hero && e.key === SKEY);
const bossOf = () => (S.enemies || []).find(o => o.key === KEY);
const fast = () => { try { return gxOff() || FASTFWD; } catch(x){ return true; } };
const seat = id => heroList().findIndex(h => h.id === id);
const hname = id => { try { return heroLabel(id); } catch(x){ return String(id); } };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const tot = t => t.hp + (t.block || 0) + ((t.status && t.status.aegis) || 0);

/* ---------------------------------------------------------------- Zustand */
const mem = e => e.mem || (e.mem = {seq:0, t:{}, w:{}, R:{}, L:[], fix:{}});
const minPct = () => hardOn() ? 2 : (S.runActive && S.difficulty === 'easy' ? 5 : 3);
const rOf = (e, hid, src) => (e.mem && e.mem.R && e.mem.R[hid] && e.mem.R[hid][src]) || 0;
const srcsOf = (e, hid) => Object.entries((e && e.mem && e.mem.R && e.mem.R[hid]) || {}).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
const hasSrc = hid => { const e = bossOf(); return !!(e && srcsOf(e, hid).length); };

/* ---------------------------------------------------------------- Namen und Symbole der Quellen */
const DOT_NAME = {poison:'Poison', burn:'Burn', bleed:'Bleed', radiant:'Radiant Burn', benediction:'Benediction Burn', outbreak:'Outbreak'};
const DOT_STATUS = {poison:'poison', burn:'burn', bleed:'bleed', radiant:'radiance'};
function srcName(s){
  const k = s.slice(s.indexOf(':') + 1);
  if(s.startsWith('card:')){ let n = null; try { const d = CARDS[k]; n = d && (typeof d.name === 'function' ? d.name() : d.name); } catch(x){} return n || k; }
  if(s.startsWith('dot:')) return DOT_NAME[k] || (k.charAt(0).toUpperCase() + k.slice(1).replace(/_/g, ' '));
  if(s === 'thorns') return 'Thorns'; if(s === 'cover') return 'Cover shots'; if(s === 'trap') return 'Traps';
  if(s.startsWith('servant:')){ try { return SERVANTS[k].name; } catch(x){ return k; } }
  return k; }
function srcSpec(s){                                                  // fuer ommaLearn / Kristall / Augen-Siegel
  const k = s.slice(s.indexOf(':') + 1);
  if(s.startsWith('card:')) return {card:k};
  const st = s.startsWith('dot:') ? DOT_STATUS[k] : s === 'thorns' ? 'thorns' : s === 'cover' ? 'deCover' : s === 'trap' ? 'c3trapped' : null;
  return st && STATUS[st] ? {status:st} : {}; }

/* ---------------------------------------------------------------- Kontext-Stapel: wer verursacht gerade Schaden? */
const CTX = [];
const ctxPop = o => { const k = CTX.lastIndexOf(o); if(k >= 0) CTX.splice(k, 1); };
{ const _pc = playCard;
  playCard = async function(h, i){
    const c = h && h.hero && h.hand ? h.hand[i] : null, o = c ? {t:'card', key:'card:' + c.key, h:h.id} : null;
    if(o) CTX.push(o);
    try { return await _pc.apply(this, arguments); } finally { if(o) ctxPop(o); } }; }
{ const _sv = svHit;
  svHit = function(h, sv){ const o = {t:'servant', key:'servant:' + (sv && sv.key), h:h && h.id}; CTX.push(o);
    try { return _sv.apply(this, arguments); } finally { ctxPop(o); } }; }
{ const _hb = histBegin, _he = histEnd;
  histBegin = function(actor, what){
    const r = _hb.apply(this, arguments);
    try { if(r && actor && actor.hero){ const c = CTX[CTX.length - 1];
        if(c && c.t === 'card' && !c.hb && c.h === actor.id) c.hb = r;                          // der Eintrag der Karte selbst
        else { const w = String(what || '').replace(/<[^>]+>/g, '').trim();
          const o = /^Trap/.test(w) ? {t:'trap', key:'trap'} : /^Cover shot/.test(w) ? {t:'cover', key:'cover'} : w === 'Servants' ? null : {t:'fx', key:'fx:' + w};
          if(o){ o.h = actor.id; o.hb = r; CTX.push(o); } } } } catch(x){}
    return r; };
  histEnd = function(e){ try { const k = CTX.map(c => c.hb).lastIndexOf(e); if(k >= 0 && CTX[k].t !== 'card') CTX.splice(k, 1); } catch(x){} return _he.apply(this, arguments); }; }
{ const _sr = startRound; startRound = async function(){ CTX.length = 0; return _sr.apply(this, arguments); }; }

/* ---------------------------------------------------------------- Klassifizieren: {src, sh:[[heroId, Anteil], ...]} */
function classify(t, cls){
  const a = S.actor, ah = a && a.hero ? a.id : null;
  if(S.dotTick){
    let nm = {'poison-f':'poison', 'burn-f':'burn', 'bleed-f':'bleed', 'dbvir-f':'outbreak'}[cls];
    if(!nm){ const ds = S._dotSrc; nm = ds ? (/radiant/i.test(ds) ? 'radiant' : ds.toLowerCase().replace(/ burn$/, '').replace(/\W+/g, '_')) : cls === 'crit-f' ? 'radiant' : String(cls || 'other').replace(/-f$/, ''); }
    let sh = null; const m = t.dotBy && t.dotBy[nm];
    if(m && typeof m === 'object'){ sh = Object.entries(m).filter(([id, n]) => n > 0 && S.heroes[id]).map(([id, n]) => [id, n]).sort((p, q) => seat(p[0]) - seat(q[0])); if(!sh.length) sh = null; }
    if(!sh && ah) sh = [[ah, 1]];
    return sh ? {src:'dot:' + nm, sh} : null; }
  if(S._thornDmg) return ah ? {src:'thorns', sh:[[ah, 1]]} : null;
  const c = CTX[CTX.length - 1];
  if(c && c.h && S.heroes[c.h]) return {src:c.key, sh:[[c.h, 1]]};
  return ah ? {src:'fx:Effect', sh:[[ah, 1]]} : null; }
function resMult(e, c){ if(!e.mem || !e.mem.R) return 1; let s = 0, w = 0; for(const [h, x] of c.sh){ s += x * (1 - rOf(e, h, c.src) / 100); w += x; } return w ? s / w : 1; }

/* ---------------------------------------------------------------- Zaehlung */
function split(lost, sh){
  if(sh.length === 1) return [[sh[0][0], lost]];
  const W = sh.reduce((a, x) => a + x[1], 0), out = sh.map(([h, x]) => [h, Math.floor(lost * x / W), x]); let rest = lost - out.reduce((a, x) => a + x[1], 0);
  if(rest > 0){ const big = out.slice().sort((p, q) => q[2] - p[2] || seat(p[0]) - seat(q[0]))[0]; big[1] += rest; }
  return out.map(x => [x[0], x[1]]).filter(x => x[1] > 0); }
function count(e, c, lost){
  if(lost <= 0) return; const M = mem(e), ph = e.phase || 1;
  for(const [h, v] of split(lost, c.sh)){ if(!S.heroes[h]) continue; M.seq++;
    const slot = (o, a, b) => { const x = (o[a] = o[a] || {}); const y = (x[b] = x[b] || [0, 0]); y[0] += v; y[1] = M.seq; };
    const T = (M.t[ph] = M.t[ph] || {}); slot(T, h, c.src);
    if(ph === 4) slot(M.w, h, c.src);
    e.omDmg = e.omDmg || {}; e.omDmg[h] = (e.omDmg[h] || 0) + v; }
  try { if(ph === 1 && globalThis.omLiveWatch) globalThis.omLiveWatch(e); } catch(x){ console.error('omma live watch', x); } }
let depth = 0, shAcc = 0;
{ const _sh = c3BossShield; c3BossShield = function(t){ const b = t && t.block || 0; const r = _sh.apply(this, arguments); try { if(t && t.key === KEY) shAcc += (t.block || 0) - b; } catch(x){} return r; }; }
const wrap = fn => function(t, amount, cls){
  if(!t || t.hero || t.key !== KEY) return fn.apply(this, arguments);
  const args = Array.prototype.slice.call(arguments); let c = null;
  try { c = classify(t, cls); if(c && amount > 0){ const m = resMult(t, c); if(m < 1) args[1] = Math.max(1, Math.round(amount * m)); } } catch(x){ console.error('omma mem classify', x); }
  const outer = depth === 0; let b0 = 0; if(outer){ shAcc = 0; b0 = tot(t); } depth++;
  let r; try { r = fn.apply(this, args); } finally { depth--; }
  try { if(outer && !PREVIEW && c) count(t, c, Math.max(0, b0 - tot(t) + shAcc)); } catch(x){ console.error('omma mem count', x); }
  return r; };
dealDamage = wrap(dealDamage); loseHP = wrap(loseHP);

/* ---------------------------------------------------------------- Lernen (3.3) */
function cands(e, ph, hid, src, any){   // any: jede Quelle mit Schaden > 0 (Lernen am Lock, Nutzer 13.12.: jeder Held, der ueberhaupt Schaden gemacht hat)                                     // ungelernte Quellen ueber dem Mindestwert, beste zuerst (Gleichstand: zuletzt Schaden, dann Key)
  const T = (src || (e.mem && e.mem.t && e.mem.t[ph]) || {})[hid] || {}, min = e.maxHp * minPct() / 100;
  return Object.entries(T).filter(([s, x]) => (any ? x[0] > 0 : x[0] >= min) && !rOf(e, hid, s)).sort((a, b) => b[1][0] - a[1][0] || b[1][1] - a[1][1] || (a[0] < b[0] ? -1 : 1)); }
function freeNotch(e){ const used = new Set((e.mem.L || []).filter(x => !x.f && x.n != null && rOf(e, x.h, x.src)).map(x => x.n)); for(let i = 0; i < 8; i++) if(!used.has(i)) return i; return null; }
function learnAtLock(e, old){                                          // old = beendete Phase (1 oder 2); Lock 25 % lernt nichts
  const M = mem(e), out = [];
  if(old <= 2) for(const h of heroList()){ const c = cands(e, old, h.id, null, true)[0]; if(!c) continue;
    const R = (M.R[h.id] = M.R[h.id] || {}), n = freeNotch(e); R[c[0]] = 50; M.L.push({h:h.id, src:c[0], ph:old, pct:50, n});
    out.push({hero:h, ...srcSpec(c[0]), notch:n == null ? 0 : n, level:2, src:c[0]}); }
  delete M.t[old]; M.w = {}; M.fix = {};
  return out; }
function sync(e){
  if(PREVIEW) return; const M = mem(e); let n = 0;
  for(const h of heroList()){ const k = srcsOf(e, h.id).length; n += k;
    const had = !!h.status.omRemembered, hf = !!h.status.omFixated;
    if(k && e && !e.dead) h.status.omRemembered = k; else delete h.status.omRemembered;
    if(M.fix[h.id] && !h.dead) h.status.omFixated = 1; else delete h.status.omFixated;
    if(had !== !!h.status.omRemembered || hf !== !!h.status.omFixated || k) updateUnit(h); }
  if(n) e.status.omMemory = n; else delete e.status.omMemory;
  updateUnit(e); try { renderHand(); } catch(x){} }

/* ---------------------------------------------------------------- Phase 3: Kristalle und Vergessen */
function shardHeroes(){ return living().filter(h => hasSrc(h.id)).slice(0, 4); }
function onShardDeath(s){
  const e = bossOf(); if(!e || PREVIEW || s.omDone) return; s.omDone = 1;
  const M = mem(e), hid = s.omHero, notches = (M.L || []).filter(x => x.h === hid && !x.f && x.n != null && rOf(e, x.h, x.src)).map(x => x.n);
  if(M.R[hid]) M.R[hid] = {};
  for(const x of M.L) if(x.h === hid) x.f = 1;
  const hero = S.heroes[hid]; sync(e);
  if(!fast() && hero){ try { ommaForget(s, hero, notches, e); } catch(x){} } }

/* ---------------------------------------------------------------- Phase 4: Fixation und Live-Lernen (3.3b) */
function phase4Start(e){ const M = mem(e); M.t = {}; M.w = {}; M.fix = {}; sync(e); }
async function eval4(){
  const e = bossOf(); if(!e || e.dead || e.phase !== 4 || PREVIEW) return;
  const M = mem(e), learned = [], fixed = [], min = e.maxHp * .01;
  for(const h of heroList()){ if(h.dead){ delete M.fix[h.id]; continue; }
    const w = M.w[h.id] || {}, R = (M.R[h.id] = M.R[h.id] || {});
    const L = Object.entries(w).filter(([s]) => (R[s] || 0) < 75).sort((a, b) => b[1][0] - a[1][0] || b[1][1] - a[1][1] || (a[0] < b[0] ? -1 : 1)), top = L[0];
    if(!top || top[1][0] < min){ delete M.fix[h.id]; continue; }
    const s = top[0];
    if(M.fix[h.id] === s){ R[s] = Math.min(75, (R[s] || 0) + 25); delete M.fix[h.id]; M.L.push({h:h.id, src:s, ph:4, pct:R[s]}); learned.push({hero:h, ...srcSpec(s), notch:0, level:Math.round(R[s] / 25), src:s}); }
    else { M.fix[h.id] = s; fixed.push({hero:h, src:s}); } }
  M.w = {}; sync(e);
  if(fast()) return;
  try { if(learned.length) await ommaLearn(e, learned); } catch(x){ console.warn(x); }
  try { for(const f of fixed.slice(0, 2)) await ommaWatch(e, f.hero, 'fixated'); } catch(x){ console.warn(x); } }
{ const _st = startTeamTurn; startTeamTurn = async function(){ const r = await _st.apply(this, arguments); try { await eval4(); } catch(x){ console.error('omma eval4', x); } return r; }; }

/* ---------------------------------------------------------------- Boss-Bild (Kerben), Zustand im Hash */
function notchLevels(e){ const lv = Array(8).fill(0); for(const x of (e.mem && e.mem.L) || []) if(!x.f && x.n != null){ const r = rOf(e, x.h, x.src); if(r) lv[x.n] = Math.max(1, Math.min(3, Math.round(r / 25))); } return lv; }
{ const _uu = updateUnit;
  updateUnit = function(u){ try { if(isB(u) && u.mem && !PREVIEW) u.omArt = {phase:u.phase || 1, mem:notchLevels(u), unr:(u.status && u.status.omUnraveling) || 0}; } catch(x){}
    return _uu.apply(this, arguments); }; }
{ const _ss = stateStr; stateStr = function(){ let t = _ss.apply(this, arguments);
    try { const e = bossOf(); if(e && e.mem){ const R = e.mem.R; t += '|om' + Object.keys(R).sort().map(h => h + ':' + Object.keys(R[h]).sort().map(s => s + '=' + R[h][s]).join(',')).join(';') + '|' + Object.keys(e.mem.fix).sort().map(h => h + '=' + e.mem.fix[h]).join(','); } } catch(x){}
    return t; }; }

/* ---------------------------------------------------------------- Tooltips (Boss, Held, Kristall) */
const pctList = (e, hid) => srcsOf(e, hid).map(([s, p]) => `${esc(srcName(s))} ${p}%`);
function nowList(e){                                                   // "Learning now": Kandidat je Held nach den Regeln
  const ph = e.phase || 1, M = mem(e);
  if(ph === 3) return ['Nothing. It is breaking apart.'];
  const out = [];
  for(const h of heroList()){ if(h.dead) continue;
    if(ph === 4){ const w = M.w[h.id] || {}, top = Object.entries(w).filter(([s]) => rOf(e, h.id, s) < 75).sort((a, b) => b[1][0] - a[1][0] || b[1][1] - a[1][1])[0];
      const fx = M.fix[h.id]; if(fx || top) out.push(`${esc(hname(h.id))} ${fx ? 'fixated on ' + esc(srcName(fx)) : ''}${fx && top ? ', ' : ''}${top ? 'leading: ' + esc(srcName(top[0])) + ' (' + top[1][0] + ')' : ''}`);
    } else { const c = cands(e, ph, h.id)[0]; if(c) out.push(`${esc(hname(h.id))} ${esc(srcName(c[0]))} (${c[1][0]})`); } }
  return out; }
const row = (icon, txt) => `<div class="tl"><span class="ti">${icon || ''}</span><span>${txt}</span></div>`;
STATUS.omMemory.tip = n => `Memory ${n}: Ommathra takes less damage from sources it remembers. Unremovable.`;
STATUS.omMemory.tipHtml = (n, u) => { let h = `<b>Memory ${n}</b><div class="tpsub">Ommathra takes less damage from sources it remembers. Unremovable.</div>`;
  try { for(const x of heroList()){ const l = pctList(u, x.id); if(l.length) h += row('', `<b>${esc(hname(x.id))}</b>: ${l.join(', ')}`); }
    const nl = nowList(u); if(nl.length) h += `<div class="tpsub">${(u.phase || 1) === 3 ? '' : 'Learning now: '}${nl.join('; ')}</div>`; } catch(x){}
  return h; };
STATUS.omRemembered.tip = (n, u) => { try { const e = bossOf(), l = e ? srcsOf(e, u.id).map(([s, p]) => `${p}% less from your ${srcName(s)}`) : []; return l.length ? `Remembered: Ommathra takes ${l.join(' and ')}. Unremovable.` : 'Remembered: Ommathra takes less damage from your sources.'; } catch(x){ return 'Remembered'; } };
STATUS.omFixated.tip = (n, u) => { try { const e = bossOf(), s = e && e.mem && e.mem.fix[u.id]; return s ? `Fixated: ${srcName(s)}. If ${srcName(s)} is again your top damage source this round, Ommathra remembers it better. Unremovable.` : 'Fixated.'; } catch(x){ return 'Fixated'; } };
STATUS.omFixated.iconFor = u => { try { const e = bossOf(), s = e && e.mem && e.mem.fix[u.id]; if(!s) return 'omFixatedIcon'; const k = 'omFix:' + s;
    if(!SVG[k]){ const sp = srcSpec(s), ic = Object.keys(sp).length ? OMMA.srcIcon(sp, 11) : '';
      SVG[k] = ic ? SVG.omFixatedIcon.replace(/<\/svg>\s*$/, `<g transform="translate(13.2 12.4)"><circle r="6.6" fill="#0e0414" stroke="#0e0414" stroke-width="1.6"/>${ic}</g></svg>`) : SVG.omFixatedIcon; }
    return k; } catch(x){ return 'omFixatedIcon'; } };
STATUS.omShard.tip = (n, u) => { try { const e = bossOf(), l = u && e ? pctList(e, u.omHero) : []; return `Memory Shard: holds everything Ommathra remembers about ${hname(u.omHero)}${l.length ? ' (' + l.join(', ') + ')' : ''}. Destroy it to make Ommathra forget all of it. It takes full damage from everything. Unremovable.`; } catch(x){ return 'Memory Shard'; } };

/* ---------------------------------------------------------------- Augen-Siegel auf Handkarten */
{ const st = document.createElement('style'); st.id = 'omMemCss';
  st.textContent = '.card .omseal{position:absolute;top:3px;right:3px;width:26px;height:25px;z-index:6;filter:drop-shadow(0 1px 2px #000);pointer-events:auto}.card .omseal svg{width:100%;height:100%;display:block}';
  document.head.appendChild(st); }
function seals(){
  try { document.querySelectorAll('#hand .omseal').forEach(x => x.remove());
    const e = bossOf(); if(!e || e.dead || !e.mem || PREVIEW || S.phase !== 'hero') return;
    const h = peekHero() || activeHero(); if(!h) return;
    document.querySelectorAll('#hand .card').forEach(el => { const c = el._card; if(!c) return; const p = rOf(e, h.id, 'card:' + c.key); if(!p) return;
      const s = document.createElement('span'); s.className = 'omseal'; s.dataset.tip = `Ommathra remembers this card (${p}%).`; s.innerHTML = SVG['omRes' + p + 'Icon'] || ''; el.appendChild(s); }); } catch(x){} }
{ const _rh = renderHand; renderHand = function(){ const r = _rh.apply(this, arguments); seals(); return r; }; }

/* ---------------------------------------------------------------- Schnittstelle fuer ommathra.js und Tests */
globalThis.OMMEM = {classify, count, cands, learnAtLock, sync, shardHeroes, onShardDeath, phase4Start, eval4, srcsOf, srcName, srcSpec, hasSrc, notchLevels, nowList, mem, minPct,
  srcsFor: hid => { const e = bossOf(); return e ? srcsOf(e, hid).map(x => srcSpec(x[0])).filter(s => Object.keys(s).length) : []; },
  sig: hid => { const e = bossOf(); return e ? srcsOf(e, hid).map(x => x[0] + x[1]).join('|') : ''; }};
})();
