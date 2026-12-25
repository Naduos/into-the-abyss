/* === 01.12.: Cleanse-Vorschau – beim Ziehen (oder Auswählen) einer Karte, die Debuffs entfernt, zeigen die
   Debuff-Symbole der Helden, WELCHE Debuffs weggewaschen würden. Ermittelt per Vorschau-Simulation (wie die
   Schadensvorschau), daher gilt jede Regel (neueste, alle, Stapel, zufällig). Zufall = mehrere Seeds, alle
   Kandidaten leicht markiert + „random“ im Tooltip. Feste Mechaniken (Unremovable) werden nie markiert.
   Markierung nur über CSS-Klassen am Symbol (.status.s-<key>) – egal wo es steht (auch im „+N“-Überlauf). === */
let CP_STYLE = 'pulse';                                   // 'pulse' (Standard) | 'sweep' (Variante 2)
let CP_CAP = null, cpTok = 0, CP_RES = null, CP_FOCUS = null, CP_TICK = null, CP_CARD = null;
const cpUnits = () => [...heroList(), ...(S.enemies || [])];
function cpRemovable(u){ const o = {};                    // entfernbare Status einer Einheit (Held: Debuffs, Gegner: alles Entfernbare): key -> Wert. Gesperrte (Schloss, sbLocked) nie
  for(const k of Object.keys(u.status || {})){ const v = u.status[k];
    if(typeof v === 'number' && v > 0 && STATUS[k] && !STATUS[k].flag && (!u.hero || srClassify(k, u).deb) && !sbLocked(u, k)) o[k] = v; }
  return o; }
const CP_RX = /cleans|purif|remov[a-z ]{0,30}(debuff|buff)|debuffs? (are|is) removed|exorcis|remove all dream/i;
function cpIsCleanse(c){
  try { const s = stats(c);
    const hit = (x, d) => { if(!x || typeof x !== 'object' || d > 3) return false;
      for(const k in x){ const v = x[k]; if(!v || typeof v === 'function') continue;
        if(/cleans|purif/i.test(k)) return true; if(typeof v === 'object' && hit(v, d + 1)) return true; } return false; };
    if(hit(s, 0) || (s.kx && s.kx.removeBuff) || s.purge) return true;
    const t = String(cardDesc(c) || '').replace(/<[^>]*>/g, ' ');
    return CP_RX.test(t);
  } catch(e){ return false; } }
/* nach dem äußersten playCard in der Vorschau: Debuff-Stand der Helden festhalten */
{ const _pc = playCard; let dep = 0; playCard = async function(){
    if(!PREVIEW || !CP_CAP) return _pc.apply(this, arguments);
    dep++; let r;
    try { r = await _pc.apply(this, arguments); } finally { dep--; }
    if(dep === 0 && CP_CAP){ const o = {}; for(const u of cpUnits()) o[u.id] = u.dead ? null : {...(u.status || {})}; CP_CAP.out = o; }
    return r; }; }
const cpSleep = ms => new Promise(r => setTimeout(r, ms));
async function cpSim(h, c, tid, seed){                    // eine Simulation; null = nicht möglich
  for(let i = 0; PREVIEW && i < 200; i++) await cpSleep(10);
  if(PREVIEW || qRunning) return null;
  const cap = CP_CAP = {}; let out = null;
  try { const r = await simulatePlay(h.id, c.id, tid, seed); if(r && r._heal) out = cap.out || null; }
  finally { if(CP_CAP === cap) CP_CAP = null; }
  return out; }
/* Ergebnis je Ziel: heroId -> key -> {v0, v1, rnd} (v1 = Wert danach, 0 = ganz weg) */
async function cpCompute(h, c, tok){
  const base = {}; let any = false;
  for(const u of cpUnits()){ if(u.dead) continue; base[u.id] = cpRemovable(u); if(Object.keys(base[u.id]).length) any = true; }
  if(!any) return null;
  const d = CARDS[c.key], s = stats(c);
  const heroT = !needsTarget(s) && heroTargetable(d) && living().length + (allyGolem() ? 1 : 0) > 1;
  const enT = !heroT && needsTarget(s) && !s.aoe;
  const tgts = heroT ? living().map(u => u.id) : enT ? alive().map(e => e.id) : [null];
  const seeds = Array.from({length:12}, (_, k) => (_seed + 7919 * (k + 1)) | 0);
  const per = {};
  for(const tid of tgts){
    const runs = [];
    for(const sd of seeds){ const o = await cpSim(h, c, tid, sd); if(tok !== cpTok) return null; if(o) runs.push(o); }
    if(!runs.length) continue;
    const res = {};
    for(const id in base) for(const k in base[id]){
      const v0 = base[id][k], vs = runs.map(o => o[id] === null ? v0 : o[id] ? (typeof o[id][k] === 'number' ? Math.max(0, o[id][k]) : 0) : v0);   // null = Einheit in der Simulation gestorben: nicht als Entfernen zaehlen
      const lo = Math.min(...vs); if(lo >= v0) continue;
      const rnd = vs.some(v => v !== vs[0]);
      (res[id] = res[id] || {})[k] = {v0, v1: rnd ? lo : vs[0], rnd};
    }
    per[tid == null ? '_' : tid] = res;
  }
  return {heroT, enT, tgtT:heroT || enT, per};
}
function cpMerged(){                                      // was gerade gezeigt wird: Fokus-Ziel oder alle Ziele zusammen
  if(!CP_RES) return {};
  const P = CP_RES.per, keys = CP_FOCUS && P[CP_FOCUS] ? [CP_FOCUS] : Object.keys(P), out = {};
  for(const t of keys) for(const id in P[t]) for(const k in P[t][id]){
    const x = P[t][id][k], o = (out[id] = out[id] || {}), y = o[k];
    o[k] = !y ? {...x} : {v0:x.v0, v1:Math.min(x.v1, y.v1), rnd:x.rnd || y.rnd};
  }
  return out; }
function cpIconsOf(u, k){                                 // alle sichtbaren Symbole dieses Debuffs (auch im Überlauf)
  const sel = `.status.s-${k}`, L = new Set();
  if(u.el) u.el.querySelectorAll(sel).forEach(x => L.add(x));
  document.querySelectorAll(`[data-hero="${u.id}"] ${sel}, [data-uid="${u.id}"] ${sel}, [data-owner="${u.id}"] ${sel}`).forEach(x => L.add(x));
  return [...L]; }
function cpUnmark(){
  document.querySelectorAll('.cp-mark').forEach(x => {
    x.classList.remove('cp-mark', 'cp-rnd', 'cp-gone', 'cp-less', 'cp-pulse', 'cp-sweep');
    const n = x.querySelector(':scope > .cp-num'); if(n) n.remove();
    if(x.dataset.cpTip != null){ x.dataset.tip = x.dataset.cpTip; delete x.dataset.cpTip; } if(x.dataset.cpTiph != null){ x.dataset.tiph = x.dataset.cpTiph; delete x.dataset.cpTiph; } delete x.dataset.cpSig; });
  document.querySelectorAll('.cp-host').forEach(x => x.classList.remove('cp-host'));
  document.querySelectorAll('.cp-chip').forEach(x => x.classList.remove('cp-chip'));
  const pn = document.getElementById('sbPanel'); if(pn) pn.querySelectorAll('.cp-mark').forEach(x => x.classList.remove(...CP_CLS)); }
function cpApply(){                                       // idempotent: setzt Markierungen (auch nach Neuaufbau der Statusleiste)
  if(!CP_RES) return;
  const M = cpMerged(), want = new Set();
  for(const id in M){ const u = S.heroes[id] || cpUnits().find(x => x.id === id); if(!u || u.dead) continue;
    for(const k in M[id]){ const x = M[id][k];
      for(const el of cpIconsOf(u, k)){ want.add(el);
        const cls = ['cp-mark', CP_STYLE === 'sweep' ? 'cp-sweep' : 'cp-pulse', x.rnd ? 'cp-rnd' : (x.v1 > 0 ? 'cp-less' : 'cp-gone')];
        const sig = cls.join(' ') + '|' + x.v0 + '>' + x.v1;
        if(el.dataset.cpSig === sig && el.classList.contains('cp-mark')) continue;
        el.classList.remove('cp-rnd', 'cp-gone', 'cp-less', 'cp-pulse', 'cp-sweep'); el.classList.add(...cls); el.dataset.cpSig = sig;
        let n = el.querySelector(':scope > .cp-num');
        if(!x.rnd && x.v1 > 0 && x.v0 > 1){ if(!n){ n = document.createElement('i'); n.className = 'cp-num'; el.appendChild(n); } n.innerHTML = `${x.v0}<em>→</em>${x.v1}`; }
        else if(n) n.remove();
        if(el.dataset.cpTip == null){ el.dataset.cpTip = el.dataset.tip || ''; if(el.dataset.tiph) el.dataset.cpTiph = el.dataset.tiph; }
        const add = x.rnd ? `This card may remove ${x.v0 > 1 ? 'stacks of it' : 'it'} (random).`
          : x.v1 > 0 ? `This card removes ${x.v0 - x.v1} ${x.v0 - x.v1 > 1 ? 'stacks' : 'stack'} (${x.v0} to ${x.v1}).` : `This card removes it.`;
        el.dataset.tip = el.dataset.cpTip + ' ' + add;
        if(el.dataset.cpTiph != null) el.dataset.tiph = encodeURIComponent(decodeURIComponent(el.dataset.cpTiph) + `<div class="tpsub cp-tipadd">${add}</div>`);
        const host = el.closest('.st-deb'); if(host) host.classList.add('cp-host');
      } } }
  document.querySelectorAll('.cp-mark').forEach(x => { if(!want.has(x)){ x.classList.remove('cp-mark', 'cp-rnd', 'cp-gone', 'cp-less', 'cp-pulse', 'cp-sweep'); delete x.dataset.cpSig;
    const n = x.querySelector(':scope > .cp-num'); if(n) n.remove(); if(x.dataset.cpTip != null){ x.dataset.tip = x.dataset.cpTip; delete x.dataset.cpTip; } if(x.dataset.cpTiph != null){ x.dataset.tiph = x.dataset.cpTiph; delete x.dataset.cpTiph; } delete x.dataset.cpSig; } });  cpOverflow();
}
const CP_CLS = ['cp-mark', 'cp-rnd', 'cp-gone', 'cp-less', 'cp-pulse', 'cp-sweep'];
function cpOverflow(){                                    // „+N“-Überlauf: Chip schimmert, wenn darin ein markierter Debuff steckt; offenes Panel zeigt dieselbe Markierung
  document.querySelectorAll('.sb-chip').forEach(ch => { const sb = ch.parentNode;
    ch.classList.toggle('cp-chip', !!(sb && sb.querySelector('.status.sb-hid.cp-mark'))); });
  const pn = document.getElementById('sbPanel');
  if(pn && pn.classList.contains('show') && typeof sbChip !== 'undefined' && sbChip && sbChip.parentNode){
    const src = [...sbChip.parentNode.querySelectorAll('.status')], ics = [...pn.querySelectorAll('.sbp-row > .status')];
    ics.forEach((ic, j) => { const el = src[j]; ic.classList.remove(...CP_CLS); if(el && el.classList.contains('cp-mark')) ic.classList.add(...CP_CLS.filter(c => el.classList.contains(c))); });
  } }
let CP_HOV = null;                                        // Karte, ueber der die Maus steht (Hand): Vorschau haelt bis zum Verlassen
function cpClear(){ cpTok++; CP_RES = null; CP_FOCUS = null; CP_CARD = null; if(CP_TICK){ clearInterval(CP_TICK); CP_TICK = null; } cpUnmark(); }
async function cpStart(h, c){
  cpClear(); if(!h || !c || !inCombat() || S.phase !== 'hero' || !cpIsCleanse(c)) return;
  const tok = cpTok; CP_CARD = c.id;
  let r = null; try { r = await cpCompute(h, c, tok); } catch(e){ console.warn('cleanse preview', e); }
  if(tok !== cpTok || !r) return;
  CP_RES = r; CP_CARD = c.id; cpApply();
  CP_TICK = setInterval(() => { if(PREVIEW) return; if(!CP_RES) return; cpApply(); }, 180);
}
function cpFocus(u){                                      // über einem Helden: nur dessen Vorschau (Karten mit einem Helden als Ziel)
  const id = u && CP_RES && CP_RES.tgtT && (CP_RES.heroT ? u.hero : !u.hero) ? u.id : null;
  if(id === CP_FOCUS) return; CP_FOCUS = id; if(CP_RES) cpApply(); }
/* Einhängen: Ziehen (Start/Neuberechnung/Ende), Ziel unter dem Mauszeiger, Auswahl per Klick */
{ const _dps = dmgPreviewStart; dmgPreviewStart = async function(h, c){
    const r = await _dps.apply(this, arguments);
    if(DRAG.active && !PREVIEW) await cpStart(h, c);
    if(DRAG.over) cpFocus(DRAG.over);
    return r; }; }
{ const _dc = dmgPreviewClear; dmgPreviewClear = function(){ const r = _dc.apply(this, arguments); if(!PREVIEW && !(S.selected != null && S.selKind && !DRAG.active) && CP_CARD !== CP_HOV) cpClear(); return r; }; }
{ const _dh = dragHighlight; dragHighlight = function(u){ const r = _dh.apply(this, arguments); if(!PREVIEW && CP_RES) cpFocus(u); return r; }; }
{ const _rh = renderHand; renderHand = function(){ const r = _rh.apply(this, arguments);
    if(!PREVIEW && !DRAG.active){ const h = activeHero(), c = h && S.selected != null ? h.hand[S.selected] : null;
      if(c && (S.selKind === 'hero' || S.selKind === 'enemy')){ if(CP_CARD !== c.id) cpStart(h, c); }
      else if(CP_CARD != null && CP_CARD !== CP_HOV) cpClear(); }
    return r; }; }
document.addEventListener('mouseover', ev => {             // Klick-Auswahl bzw. Hover: Einheit unter dem Mauszeiger
  if(!CP_RES || DRAG.active || PREVIEW) return;
  const uEl = ev.target && ev.target.closest && ev.target.closest('.unit');
  cpFocus(uEl ? cpUnits().find(x => x.el === uEl && !x.dead) || null : null); }, true);
/* Hover ueber einer Handkarte: Entfernen-Vorschau sofort zeigen (ohne Ziehen/Klick) */
document.addEventListener('mouseover', ev => {
  if(PREVIEW || DRAG.active) return;
  const el = ev.target && ev.target.closest && ev.target.closest('#hand .card'); if(!el || !el._card || el.classList.contains('spectate')) return;
  const c = el._card; if(CP_HOV === c.id) return; CP_HOV = c.id;
  const h = heroList().find(x => x.hand && x.hand.includes(c)); if(!h || !mine(h.id) || h.dead) return;
  if(CP_CARD !== c.id) cpStart(h, c); });
document.addEventListener('mouseout', ev => {
  const el = ev.target && ev.target.closest && ev.target.closest('#hand .card'); if(!el || !el._card || CP_HOV !== el._card.id) return;
  const to = ev.relatedTarget && ev.relatedTarget.closest && ev.relatedTarget.closest('#hand .card'); if(to === el) return;
  CP_HOV = null; if(!DRAG.active && !(S.selected != null && S.selKind)) cpClear(); });
/* Optik: sanftes Ausblenden (Puls zwischen voll und ~35 %) mit weiß-blauem Spül-Schimmer; Variante 2: schmaler diagonaler Lichtstreif */
{ const st = document.createElement('style'); st.textContent = `
.status.cp-mark{z-index:3}
.sb-chip.cp-chip{animation:cpGlow 1.25s ease-in-out infinite}
.status.cp-pulse.cp-gone{animation:cpGlow 1.25s ease-in-out infinite}
.status.cp-pulse.cp-gone>svg,.status.cp-pulse.cp-gone>span,.status.cp-pulse.cp-gone>.st-t{animation:cpFade 1.25s ease-in-out infinite}
.status.cp-pulse.cp-less{animation:cpGlow 1.25s ease-in-out infinite}
.status.cp-pulse.cp-less>svg{animation:cpFade 1.25s ease-in-out infinite}
.status.cp-rnd{animation:cpGlowR 1.6s ease-in-out infinite}
.status.cp-rnd>svg{animation:cpFadeR 1.6s ease-in-out infinite}
.status.cp-rnd::before{content:'?';position:absolute;left:-5px;top:-7px;width:11px;height:11px;border-radius:50%;background:#16263a;border:1px solid #9fd4ff;color:#dff1ff;font:800 8px/10px sans-serif;text-align:center;z-index:2;pointer-events:none}
.status.cp-less>span{visibility:hidden}
.status .cp-num{position:absolute;right:-7px;bottom:-6px;padding:0 3px;border-radius:6px;background:#10202e;border:1px solid #8fd0ff;color:#fff;font:800 10px/11px sans-serif;font-style:normal;white-space:nowrap;z-index:2;pointer-events:none;box-shadow:0 0 5px rgba(140,205,255,.55)}
.status .cp-num em{font-style:normal;color:#8fd0ff;margin:0 1px}
.status.cp-sweep{overflow:visible}
.status.cp-sweep.cp-gone>svg,.status.cp-sweep.cp-gone>span,.status.cp-sweep.cp-less>svg{opacity:.6;transition:opacity .25s}
.status.cp-sweep.cp-gone,.status.cp-sweep.cp-less{border-color:#cfeaff;box-shadow:0 0 0 1px rgba(200,235,255,.85),0 0 8px 1px rgba(120,200,255,.6)}
.status.cp-sweep.cp-gone::after,.status.cp-sweep.cp-less::after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;
  background:linear-gradient(115deg,transparent 0 38%,rgba(255,255,255,.0) 40%,rgba(225,245,255,.85) 50%,rgba(255,255,255,0) 60%,transparent 62%) no-repeat;
  background-size:250% 100%;animation:cpSweep 1.4s ease-in-out infinite}
@keyframes cpFade{0%,100%{opacity:1}50%{opacity:.35}}
@keyframes cpFadeR{0%,100%{opacity:1}50%{opacity:.7}}
@keyframes cpGlow{0%,100%{border-color:#7fb8e8;box-shadow:0 0 0 1px rgba(170,220,255,.45),0 0 4px rgba(120,200,255,.35)}50%{border-color:#d8f0ff;box-shadow:0 0 0 1.5px rgba(215,240,255,.95),0 0 11px 2px rgba(110,195,255,.8),inset 0 0 7px rgba(200,238,255,.55)}}
@keyframes cpGlowR{0%,100%{border-color:#7fa6c8;box-shadow:0 0 0 1px rgba(170,220,255,.25)}50%{border-color:#b8dcf5;box-shadow:0 0 0 1px rgba(190,230,255,.7),0 0 6px rgba(120,200,255,.45)}}
@keyframes cpSweep{0%{background-position:120% 0}70%,100%{background-position:-60% 0}}
`; document.head.appendChild(st); }
