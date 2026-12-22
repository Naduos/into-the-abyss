/* ===== CITADEL (06.12.) Phase 4: Event-Elite "The Conductor" (nur ueber die Steam Tram) =====
   Entwurf: tools/biome_citadel.md 7.8. Figur + Effekte: c30/eart/elite/citadel_conductor.js (EBA_ART.conductor, CONDUCTOR_FX, TRAM_FLOOR_CSS).
   Zustand in e.elv (tt = Timetable, bridge = Brueckenrunde) und e.status.timetable / h.status.lowBridge; alles ueber S.round -> koop-deterministisch.
   Zyklus (4 Runden, an die Bruecke gekoppelt): Ticket Punch, Brake Lever, Mind your Heads!, All Aboard! (Brueckenrunde = Heldenrunde 4, 8, ...). */
(() => {
if(typeof P3 === 'undefined' || typeof EBA_ART === 'undefined' || !EBA_ART.conductor) return;
const {sc, p3Sfx, defST, ico, O, gfx} = P3;
const NH = () => Math.max(1, (S.party || []).length);
const EV = e => e.elv || (e.elv = {});
const isCd = e => !!e && e.elk === 'conductor';
const cond = () => (S.enemies || []).find(o => o.elk === 'conductor' && !o.dead);
const BRIDGE_X = e => sc(e, hardOn() ? 7 : 5, true);                                    // Schaden pro Attack-Karte in der Brueckenrunde

/* ---------- Symbole, Status ---------- */
for(let k = 0; k <= 3; k++) SVG['cit_timetable' + k] = CONDUCTOR_FX.timetable(k);
SVG.cit_lowBridge = CONDUCTOR_FX.lowBridge();
const cdE = () => cond() || (S.enemies || []).find(o => o.elk === 'conductor');
defST('timetable', 'cit_timetable3', n => { const e = cdE(), x = e ? BRIDGE_X(e) : 5; return `Timetable ${n}: the tram passes under a low bridge in ${n} round${n == 1 ? '' : 's'}. In that round, every Attack card a hero plays strikes that hero for ${x} damage, ignoring Block. Unremovable.`; },
  {label:'Timetable', iconFor:u => 'cit_timetable' + Math.max(0, Math.min(3, (u && u.elv && u.elv.tt != null) ? u.elv.tt : 3)), show:(n, u) => (u && u.elv && u.elv.tt != null) ? u.elv.tt : n});
defST('lowBridge', 'cit_lowBridge', () => { const e = cdE(), x = e ? BRIDGE_X(e) : 5; return `Low Bridge: every Attack card you play this round strikes you for ${x} damage. Ignores Block. Skills, Block and Power cards are safe. Unremovable.`; }, {flag:true, label:'Low Bridge'});
GLOSS_STATUS.push(['cit_timetable3', 'Timetable', 'The Conductor keeps the timetable. When it reaches 0, the tram passes under a low bridge: Low Bridge for one round. Unremovable.'],
  ['cit_lowBridge', 'Low Bridge', 'For one round, every Attack card a hero plays strikes that hero, ignoring Block. Skills, Block and Power cards are safe. Unremovable.']);
try { LOCKED_BUFFS.add('lowBridge'); LOCKED_BUFFS.add('timetable'); } catch(x){}

/* ---------- Vorlage ---------- */
const CDD = 'A brass conductor on the roof of a racing tram. He keeps the timetable: every fourth round the tram passes under a low bridge, and any hero who fights standing up gets hurt. Attack in the other rounds, and keep your head down on the bridge.';
const cdAI = e => { const c = Math.max(0, S.round || 0) % 4;
  return [{atk:'normal', dmg:11, vulnerable:1, elx:'punch', name:'Ticket Punch'}, {atk:'front', dmg:16, elx:'brake', name:'Brake Lever'},
    {block:16, elx:'duck', name:'Mind your Heads!'}, {atk:'aoe', dmg:10, elx:'aboard', name:'All Aboard!'}][c]; };
SVG.b_conductor = EBA_ART.conductor();
BE.conductor = {id:'conductor', key:'b_conductor', name:'The Conductor', hp:90, passive:{}, desc:CDD, ai:cdAI, elk:'conductor', flyer:false};
window.citCdAI = cdAI;   // Koop (06.12.): BE ist keine Schnappschuss-Tabelle, als window-Funktion registriert (sonst fehlt e.ai nach Resync/Rejoin/Laden)
{ const _me = makeEnemy;
  makeEnemy = function(t){ const e = _me.apply(this, arguments);
    if(t && t.elk === 'conductor'){ e.elk = 'conductor'; const ev = EV(e); ev.tt = 3; ev.bridge = false; e.status.timetable = 3; }
    return e; }; }

/* ---------- Absicht: Ziele von Ticket Punch, Brueckenhinweis ---------- */
{ const _ri = rollIntent;
  rollIntent = function(e){
    const r = _ri.apply(this, arguments);
    try { if(isCd(e) && e.intent && !PREVIEW){ const it = e.intent;
      if(it.elx === 'punch'){ const L = formationLiving().slice().sort((a, b) => b.hp - a.hp || formationLiving().indexOf(a) - formationLiving().indexOf(b)); const n = NH() >= 3 ? 2 : 1;
        it.tg = L.slice(0, n).map(h => h.id); if(it.tg[0]) it.tgt = it.tg[0]; }
      if(it.elx === 'duck') it.bridgeNext = 1; } } catch(x){ console.error('cd roll', x); }
    return r; }; }
{ const _at = atkTargets;
  atkTargets = function(e, it){ let r = _at.apply(this, arguments);
    try { if(isCd(e) && it && it.elx === 'punch' && it.tg){ const L = it.tg.map(id => S.heroes[id]).filter(h => h && !h.dead); if(L.length && !(tauntHero && tauntHero())) r = L.map(h => [h, 1]); } } catch(x){}
    return r; }; }
{ const _ih = intentHTML;
  intentHTML = function(e){ const r = _ih.apply(this, arguments);
    try { const it = e && e.intent; if(!it || !isCd(e) || e.frozen || e.mindStun) return r;
      const add = (pill, icon, text) => { if(pill) r.html += pill; r.tip += (r.tip.endsWith(': ') ? '' : ', ') + text.replace(/<[^>]+>/g, ''); r.tipHtml += `<div class="tl"><span class="ti">${icon}</span><span>${text}</span></div>`; };
      if(it.elx === 'duck') add(`<span class="ip deb">${SVG.cit_lowBridge}</span>`, SVG.cit_lowBridge, `The next round is the <b>low bridge</b>: every Attack card a hero plays strikes that hero for <b>${BRIDGE_X(e)}</b>, ignoring Block`);
      if(it.elx === 'punch' && it.tg && it.tg.length > 1) r.tipHtml += `<div class="tl"><span class="ti"></span><span>Punches the <b>${it.tg.length}</b> heroes with the most HP</span></div>`;
    } catch(x){}
    return r; }; }

/* ---------- Timetable, Brueckenrunde ---------- */
let bridgeT0 = 0, bridgeOn = false, bridgeRaf = 0, bridgeFade = 0;
function bridgeDraw(){
  const g = document.getElementById('cdBridge'); if(!g){ bridgeRaf = 0; return; }
  const now = performance.now() / 1000;
  let en = bridgeOn ? Math.min(1, (now - bridgeT0) / .8) : Math.max(0, 1 - (now - bridgeFade) / .8);
  if(!bridgeOn && en <= 0){ g.innerHTML = ''; bridgeRaf = 0; return; }
  g.innerHTML = CONDUCTOR_FX.bridgeBand(now - bridgeT0, en); bridgeRaf = requestAnimationFrame(bridgeDraw); }
function bridgeSet(on){
  if(PREVIEW || !gfx()){ return; }
  const w = document.querySelector('#wall svg.abg'); if(!w) return;
  let g = document.getElementById('cdBridge'); if(!g){ g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.id = 'cdBridge'; w.appendChild(g); }
  if(on === bridgeOn && (bridgeRaf || !on)) return;   // 08.12.: "aus" ohne vorherige Bruecke startete die Ausfahrt (Bruecke voll sichtbar, faehrt hoch) -> Decke in JEDER Runde
  if(on){ bridgeT0 = performance.now() / 1000; } else bridgeFade = performance.now() / 1000;
  bridgeOn = on; if(!bridgeRaf) bridgeRaf = requestAnimationFrame(bridgeDraw); }
const clearBridge = () => { bridgeOn = false; const g = document.getElementById('cdBridge'); if(g) g.innerHTML = ''; };
{ const _sr = startRound;
  startRound = async function(){
    const e = cond();
    if(e && !PREVIEW){
      const r = (S.round || 0) + 1, tt = 3 - ((r - 1) % 4), ev = EV(e); ev.tt = tt; ev.bridge = tt === 0; e.status.timetable = tt > 0 ? tt : '0';
      for(const h of heroList()) delete h.status.lowBridge;
      if(tt === 0){ for(const h of living()) h.status.lowBridge = 1; living().forEach(updateUnit); updateUnit(e);
        if(gfx()){ bridgeSet(true); p3Sfx('alarm'); try { await banner('Low Bridge!', 'Do not attack this round.', 1100); } catch(x){} } }
      else { updateUnit(e); if(gfx()) bridgeSet(false); }
      try { renderHand(); } catch(x){}
    }
    return _sr.apply(this, arguments); }; }
{ const _et = enemyTurn;
  enemyTurn = async function(){
    try { const e = cond(); if(e && !PREVIEW){ EV(e).bridge = false; for(const h of heroList()) if(h.status.lowBridge){ delete h.status.lowBridge; updateUnit(h); } if(gfx()) bridgeSet(false); renderHand(); } } catch(x){}
    return _et.apply(this, arguments); }; }
/* Attack-Karte in der Brueckenrunde trifft den Helden selbst (ignoriert Block) */
{ const _pc = playCard;
  playCard = async function(h, i){
    const c = h && h.hand ? h.hand[i] : null;
    const bridge = !PREVIEW && c && h.status && h.status.lowBridge && cardD(c).type === 'attack' && cond();
    const r = await _pc.apply(this, arguments);
    try { if(bridge && S.phase === 'hero' && !h.dead && !h.hand.includes(c)){
      const e = cond() || cdE(), x = BRIDGE_X(e);
      if(gfx()){ try { const b = EATK_LIB.box(h); if(b) EATK_LIB.fx(900, p => CONDUCTOR_FX.bridgeHit(p, b.cx, b.y + b.h * .12)); } catch(y){} p3Sfx('klonk'); try { EATK_LIB.shake(4, 260); } catch(y){} await sleep(380); }
      S.actor = null; const hbr = histBegin(e || h, 'Low Bridge', true); try { loseHP(h, x, 'dmg'); } finally { histEnd(hbr); } checkHeroDeaths(); updateUnit(h);   // 08.12.: Fight History: "Conductor - Low Bridge"
      if(allHeroesDead()){ await sleep(400); return defeat(); } } } catch(x){ console.error('cd bridge', x); }
    return r; }; }
/* Karten in der Brueckenrunde markieren */
{ const _rh = renderHand;
  renderHand = function(){ const r = _rh.apply(this, arguments);
    try { const hand = document.getElementById('hand'), h = hand && (S.phase === 'hero') && (typeof peekHero === 'function' ? (peekHero() || activeHero()) : activeHero());
      if(hand) for(const el of hand.children){ const c = el._card, on = !!(c && h && h.status && h.status.lowBridge && cardD(c).type === 'attack'); el.classList.toggle('cd-bridge-card', on);
        const bb = el.querySelector(':scope>.cd-bb'); if(on && !bb){ const i = document.createElement('i'); i.className = 'cd-bb'; i.innerHTML = SVG.cit_lowBridge || ''; el.appendChild(i); } else if(!on && bb) bb.remove();   /* 18.12.: echtes Abzeichen statt ::after (das ::after der Karte ist die Hover-Flaeche) */
        if(on && !el._cdHov){ el._cdHov = true; el.addEventListener('mouseenter', () => cdSelfPrev(el._card)); el.addEventListener('mouseleave', () => { if(!DRAG.active) cdSelfPrevClear(); }); } } } catch(x){}
    return r; }; }

/* ---------- Figur: Zustand folgt dem Kampf ---------- */
function cdState(u){ const st = {}, ev = EV(u), it = u.intent;
  if(u.hp < u.maxHp * .5) st.hurt = 1;
  if(ev.bridge) st.bridge = 1; else if(it && it.elx === 'duck' && !u.intentDone) st.duck = 1;
  if(ev.whistle) st.whistle = 1; if(ev.punch) st.punch = 1;
  return st; }
function cdApply(u){
  if(PREVIEW || !u || !u.el || u.dead) return;
  const sp = u.el.querySelector('.sprite'); if(!sp) return;
  const st = cdState(u), sig = 'cd' + JSON.stringify(st), cur = sp.querySelector(':scope > svg');
  if(cur && cur.dataset.eaSig === sig) return;
  const t = document.createElement('div'); t.innerHTML = EBA_ART.conductor(st); const nu = t.firstElementChild; if(!nu) return;
  nu.dataset.eaSig = sig; if(cur) cur.replaceWith(nu); else sp.prepend(nu); }
{ const _uu = updateUnit; updateUnit = function(u){ const r = _uu.apply(this, arguments); try { if(isCd(u)) cdApply(u); } catch(x){} return r; }; }

/* ---------- Hintergrund: Tram-Dach ---------- */
BIOME_BG.citram = () => CONDUCTOR_FX.tramBg(); BIOME_FLOOR.citram = 'bf-tram';
{ const st = document.createElement('style'); st.textContent = TRAM_FLOOR_CSS; document.head.appendChild(st); }
{ const _sb = setBiomeBg;
  setBiomeBg = function(key){ try { if(S.phase === 'fight' && S.evFight && S.evFight.ev === 'tram') key = 'citram'; } catch(x){} return _sb.call(this, key); }; }

/* ---------- Angriffs-Animationen ---------- */
(() => { const A = window.EATK, L = window.EATK_LIB; if(!A || !L) return;
  const BR = ['#c8a050', '#8a6a30', '#f4e0a0'], PAP = ['#f4ecd8', '#e8d098', '#fff'], ST = ['#e8ecf0', '#c8ccd8', '#a8acb8'];
  const m = (o) => Object.assign({t:'melee', up:60, down:-35, lunge:44, lean:7, snd:'atk:hammer', trail:'#e0c060'}, o);
  A.conductor = {moves:{
    single:m({imp:{cols:BR, shape:['spark', 'shard'], n:8, spd:44, size:4, slash:'#f4e0a0'}}),
    multi:m({alt:'back', imp:{cols:BR, shape:'spark', n:7, spd:40, size:3.6}}),
    area:{t:'slam', up:60, down:-30, shake:5, wave:{n:10, shape:'puff', cols:ST, size:6, h:30}},
    block:{t:'guard', up:30, shell:{kind:'hex', col:'#e0a845', n:10}, snd:'block'},
    buff:{t:'power', col:'#e0a845', cols:BR, snd:'warcry'},
  }};
  Object.assign(A.conductor.moves, {
    punch:m({lunge:52, lean:9, snd:'atk:dagger', trail:'#f4ecd8', imp:{cols:PAP, shape:'chip', n:12, spd:50, size:3, slash:'#f4ecd8'}}),
    brake:m({up:80, down:-45, lunge:50, lean:10, snd:'atk:maul', trail:'#ff6a5a', imp:{cols:['#d83a3a', '#ffd860', '#fff'], shape:['spark', 'shard'], n:10, spd:52, size:4.4, shake:4}}),
    aboard:{t:'slam', up:50, down:-20, shake:6, wave:{n:12, shape:'puff', cols:ST, size:7, h:40}},
    duck:A.conductor.moves.block});
})();
{ const _ea = enemyAction;
  enemyAction = async function(e){
    const it = e && e.intent;
    if(!isCd(e) || !it || PREVIEW) return _ea.apply(this, arguments);
    const ev = EV(e), hs = formationLiving(), g = gfx();
    try {
      if(it.elx === 'punch'){ ev.punch = 1; updateUnit(e);
        if(g){ const T = (it.tg || []).map(id => S.heroes[id]).filter(Boolean); T.forEach(h => { try { const b = EATK_LIB.box(h); if(b) EATK_LIB.fx(900, p => `<g>${CONDUCTOR_FX.confetti(p, b.cx, b.y + b.h * .3, 1.8)}</g>`, 140); } catch(x){} }); p3Sfx('snap'); } }
      if(it.elx === 'aboard'){ ev.whistle = 1; updateUnit(e);
        if(g){ p3Sfx('hiss'); try { const bs = hs.map(h => EATK_LIB.box(h)).filter(Boolean), lens = e.el.querySelector('.ebaAnc[data-k=lens]'), lr = lens && lens.getBoundingClientRect();
            if(bs.length && lr) EATK_LIB.fx(1500, p => CONDUCTOR_FX.steamBlast(p, Math.min(...bs.map(b => b.x)), lr.x - 30, bs[0].y + bs[0].h * .45), 120); } catch(x){} try { citSfx('steam'); } catch(x){} } }
    } catch(x){ console.error('cd act', x); }
    const r = await _ea.apply(this, arguments);
    try { ev.punch = 0; ev.whistle = 0; if(!e.dead) updateUnit(e); } catch(x){}
    return r; }; }

/* ---------- Tod: Fahrtwind reisst ihn vom Dach, Muetze fliegt davon ---------- */
{ const _ke = killEnemy;
  killEnemy = function(e){
    const was = e && e.dead, r = _ke.apply(this, arguments);
    try { if(!PREVIEW && e && !was && isCd(e) && gfx() && e.el){
      const sp = e.el.querySelector('.sprite'), svg = sp && sp.querySelector(':scope > svg'); p3Sfx('dieTw');
      if(svg){ const rc = svg.getBoundingClientRect(), lens = svg.querySelector('.ebaAnc[data-k=lens]'), a = lens && lens.getBoundingClientRect();
        const capEl = document.createElement('div'); capEl.style.cssText = 'position:fixed;z-index:9990;pointer-events:none;transform-origin:50% 100%'; capEl.innerHTML = CONDUCTOR_FX.capSvg();
        const x0 = a ? a.x - 28 : rc.x + rc.width * .3, y0 = a ? a.y - 55 : rc.y; capEl.style.left = x0 + 'px'; capEl.style.top = y0 + 'px'; document.body.appendChild(capEl);
        capEl.animate([{transform:'translate(0,0) rotate(0)', opacity:1}, {transform:'translate(380px,-130px) rotate(300deg)', opacity:1, offset:.6}, {transform:'translate(760px,-60px) rotate(540deg)', opacity:0}], {duration:1500 / (OPT.speed || 1), easing:'ease-in', fill:'forwards'}).finished.then(() => capEl.remove()).catch(() => capEl.remove());
        const nu = document.createElement('div'); nu.innerHTML = EBA_ART.conductor({nocap:1, nohatch:1, hurt:1, anim:0}); const ns = nu.firstElementChild;
        if(ns){ ns.dataset.eaSig = 'dead'; svg.replaceWith(ns);
          const hatch = document.createElement('div'); hatch.style.cssText = `position:fixed;z-index:3;pointer-events:none;left:${rc.x}px;top:${rc.y}px`; hatch.innerHTML = EBA_ART.conductor({hatchOnly:1}); document.body.appendChild(hatch); setTimeout(() => hatch.remove(), 2600 / (OPT.speed || 1));
          ns.style.transformOrigin = '50% 100%'; ns.animate([{transform:'none', opacity:1}, {transform:'translate(180px,-40px) rotate(30deg)', opacity:1, offset:.5}, {transform:'translate(520px,30px) rotate(70deg)', opacity:0}], {duration:1500 / (OPT.speed || 1), easing:'ease-in', fill:'forwards'}); } } } } catch(x){ console.error('cd die', x); }
    return r; }; }
{ for(const n of ['victory', 'defeat']){ const f = window[n]; window[n] = function(){ try { clearBridge(); const g = document.getElementById('cdBridge'); if(g) g.remove(); bridgeRaf = 0; } catch(x){} return f.apply(this, arguments); }; } }
})();

/* 18.12.: Selbstschaden der Brueckenrunde in der eigenen Schadensvorschau (Hover und Ziehen) */
function cdBridgeHero(c){ try { const h = (typeof peekHero === 'function' && peekHero()) || activeHero(); if(!h || !(h.hand || []).includes(c)) return null; return h.status && h.status.lowBridge && cardD(c).type === 'attack' && S.phase === 'hero' ? h : null; } catch(x){ return null; } }
function cdSelfPrevClear(){ document.querySelectorAll('.cdselfprev').forEach(x => x.remove()); document.querySelectorAll('.selfhurt[data-cd0]').forEach(x => { x.innerHTML = x.dataset.cd0; x.dataset.tip = x.dataset.cdt0; delete x.dataset.cd0; x.classList.toggle('lethal', x.dataset.cdl0 === '1'); }); }
function cdSelfPrev(c){
  try { cdSelfPrevClear(); const h = cdBridgeHero(c); if(!h || !h.el) return; const e = (S.enemies || []).find(o => o.elk === 'conductor'); let x = 5; try { x = e ? BRIDGE_X(e) : (hardOn() ? 7 : 5); } catch(y){} const tipB = `Low Bridge: this Attack strikes you for ${x} damage, ignoring Block`;
    const ex = h.el.querySelector('.selfhurt:not(.cdselfprev)');
    if(ex){ ex.dataset.cd0 = ex.innerHTML; ex.dataset.cdt0 = ex.dataset.tip || ''; ex.dataset.cdl0 = ex.classList.contains('lethal') ? '1' : '0';
      let mx = 0; ex.innerHTML = ex.innerHTML.replace(/\d+/g, m => { const v = +m + x; mx = Math.max(mx, v); return v; }); ex.dataset.tip = (ex.dataset.tip || '') + '. ' + tipB; if(mx >= h.hp) ex.classList.add('lethal'); return; }
    const el = document.createElement('div'); el.className = 'incoming dmgprev selfhurt cdselfprev' + (x >= h.hp ? ' lethal' : ''); el.innerHTML = `<b>−${x}</b>`; el.dataset.tip = tipB;
    const st = h.el.querySelector('.hudstack'); if(st) st.prepend(el); else h.el.appendChild(el); } catch(x){} }
{ const _dps = dmgPreviewStart; dmgPreviewStart = async function(h, c){ const r = await _dps.apply(this, arguments);
    try { if(DRAG.active && c && cdBridgeHero(c)) cdSelfPrev(c); } catch(x){} return r; }; }
{ const _dc = dmgPreviewClear; dmgPreviewClear = function(){ const r = _dc.apply(this, arguments); try { cdSelfPrevClear(); } catch(x){} return r; }; }
