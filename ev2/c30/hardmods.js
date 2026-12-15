/* ===== 07.12. Hard-Modifier (Wirkung): 9 Affixe, nur aktiv bei S.difficulty==='hard' und id in S.diffMods (Array, vom Start gesetzt).
   Alles deterministisch ueber S (Koop/Replay/Speicherstand = Aktions-Log). Normal/Easy bleiben unveraendert (dmOn() ist dort immer false).
   Punkte: Faktoren stehen in DIFF_MODS[id].f, lbScore/diffScoreMult rechnet sie ein (hier NICHT nochmal anwenden). */
function dmOn(id){
  try {
    if((S.difficulty !== 'hard' && S.difficulty !== 'nightmare') || !S.runActive || !Array.isArray(S.diffMods) || !S.diffMods.includes(id)) return false;
    if(id === 'loneWolves' && (S.party || []).length < 2) return false;   // Solo: nie aktiv
    return true;
  } catch(e){ return false; }
}
window.dmOn = dmOn;
{ const M = {
  tightPockets:{name:'Tight Pockets', f:1.05, desc:'You can hold at most 1 Reroll Token.'},
  dimDoses:{name:'Diminishing Doses', f:1.10, desc:'Damage over time effects on enemies are capped at 50 stacks.'},
  eliteEscort:{name:'Elite Escort', f:1.05, desc:'Every elite and boss fight adds 1 extra normal enemy.'},
  inflation:{name:'Inflation', f:1.05, desc:'Shop prices and card removal cost 50% more.'},
  fragileGems:{name:'Fragile Gems', f:1.05, desc:'Removed gems are destroyed.'},
  abyssCurse:{name:'Curse of the Abyss', f:1.10, desc:'Every hero starts with 1 Hex in the deck.'},
  shortFuse:{name:'Short Fuse', f:1.10, desc:'Unspent Energy is lost at the end of every turn.'},
  loneWolves:{name:'Lone Wolves', f:1.10, solo:false, desc:'Healing and Block you give to other heroes are 25% weaker.'},
  fogOfWar:{name:'Fog of War', f:1.10, desc:'Enemy intents hide their numbers.'}
}; for(const id in M) DIFF_MODS[id] = Object.assign({}, M[id], {icon:id}); }

/* 1) Tight Pockets: hoechstens 1 Reroll-Token */
{ const _ex = execute; execute = async function(a){ const r = await _ex.apply(this, arguments);
    try { if(dmOn('tightPockets')) heroList().forEach(h => { if(h.rerolls > 1) h.rerolls = 1; }); } catch(e){} return r; }; }
{ const _sr = showReward; showReward = function(h, p){ const r = _sr.apply(this, arguments);
    try { if(dmOn('tightPockets') && h.rerolls >= 1){ const s = document.querySelector('#ovBtn small'); if(s) s.textContent = 'Reroll Tokens are capped at 1'; } } catch(e){} return r; }; }

/* 2) Dim Doses: DoT-Stapel auf Gegnern <= 50 (Poison, Burn, Bleed, Radiant Burn der Celestial-Wrath) */
const DM_DOT_CAP = 50;
{ const _as = applyStatus; applyStatus = function(u, key, n){
    if(u && !u.hero && n > 0 && (key === 'poison' || key === 'burn' || key === 'bleed') && dmOn('dimDoses')){
      n = Math.min(n, DM_DOT_CAP - ((u.status && u.status[key]) || 0)); if(n <= 0) return; }
    return _as.call(this, u, key, n); }; }
{ const _uu = updateUnit; updateUnit = function(u){
    try { if(u && !u.hero && u.status && dmOn('dimDoses')) for(const k of ['poison', 'burn', 'bleed']) if(u.status[k] > DM_DOT_CAP) u.status[k] = DM_DOT_CAP; } catch(e){}
    return _uu.apply(this, arguments); }; }
{ const _md = m2DotStatus; m2DotStatus = function(e){
    try { if(e && !e.hero && dmOn('dimDoses') && (e.m2dot || []).length){
      let tot = e.m2dot.reduce((a, q) => a + (q.n || 0), 0);
      for(let i = e.m2dot.length - 1; i >= 0 && tot > DM_DOT_CAP; i--){ const q = e.m2dot[i], cut = Math.min(q.n, tot - DM_DOT_CAP); q.n -= cut; tot -= cut; }
      e.m2dot = e.m2dot.filter(q => q.n > 0); } } catch(x){}
    return _md.apply(this, arguments); }; }

/* 3) Elite Escort: Elite-/Boss-Kampf (auch Event-Elites) +1 normaler Biom-Gegner (Platzgrenze 5, 1 Platz frei fuer Beschwoerer/Bosse) */
{ const _se = spawnEnemies; spawnEnemies = function(kind){
    const r = _se.apply(this, arguments);
    try {
      if(dmOn('eliteEscort') && r && r.list && kind !== 'normal' && S.biome && r.list.some(e => e.elite || e.boss)){
        const sum = r.list.some(e => e.boss || e.ecls === 'summoner' || e.cls === 'summoner');
        if(r.list.length < MAX_ENEMIES - (sum ? 1 : 0)) r.list.unshift(...biomeExtras(S.room, 1, 1));
      }
    } catch(e){ console.warn('eliteEscort', e); }
    return r; }; }

/* 4) Inflation: Shop-Preise, Black Market, Karawanen-Laden (nutzt makeShop), Shop-Neuwurf, Card-Removal (R() in c30.py), Faehrmann-Muenzen */
const DM_INF = 1.5;
{ const _ms = makeShop; makeShop = function(h){ const s = _ms.apply(this, arguments);
    try { if(dmOn('inflation')) for(const o of [...s.cards, ...s.gems]){ o.price = Math.round(o.price * DM_INF); if(o.full) o.full = Math.round(o.full * DM_INF); } } catch(e){}
    return s; }; }
{ const _bm = openBlackMarket; openBlackMarket = function(h){ const r = _bm.apply(this, arguments);
    try { if(dmOn('inflation') && h.bmShop && !h.bmShop._inf){ h.bmShop._inf = 1; h.bmShop.offers.forEach(o => { o.price = Math.round(o.price * DM_INF); }); } } catch(e){}
    return r; }; }
for(const k in FERRY){ const C = FERRY[k], b = C.price; Object.defineProperty(C, 'price', {enumerable:true, configurable:true, get(){ return dmOn('inflation') ? Math.round(b * DM_INF) : b; }}); }
const dmPriceMul = () => dmOn('inflation') ? DM_INF : 1;
window.dmPriceMul = dmPriceMul;

/* 5) Fragile Gems: Gems entfernter/verlorener Karten gehen verloren (Event-Pfade ueber evGemsBack, Shop-Remove verliert Gems ohnehin) */
function dmGemsLost(h, c){
  const lost = [...(c.gems || [])]; if(c.rune) lost.push(c.rune);
  if(!lost.length || PREVIEW) return;
  try { if(!mine(h.id)) return; } catch(e){}
  const box = document.getElementById('toasts'); if(!box) return;
  const t = document.createElement('div'); t.className = 'toast rwgem';
  t.textContent = `Gems lost: ${lost.map(g => g.rune ? RUNE_TYPES[g.type].name : gemTitle(g)).join(', ')}`;
  box.appendChild(t); setTimeout(() => t.remove(), 3800);
}
window.dmGemsLost = dmGemsLost;
{ const RX = [[/Its gems (?:return|go back) to your bag/g, 'Its gems are lost'], [/its gems return to your bag/g, 'its gems are lost']];
  const fix = n => { if(!dmOn('fragileGems')) return;
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); let t;
    while((t = w.nextNode())){ let v = t.nodeValue; if(!/gems/i.test(v)) continue; for(const [a, b] of RX) v = v.replace(a, b); if(v !== t.nodeValue) t.nodeValue = v; } };
  new MutationObserver(ms => { if(!dmOn('fragileGems')) return; for(const m of ms){ if(m.type === 'characterData') fix(m.target.parentNode || document.body); else m.addedNodes.forEach(n => { if(n.nodeType === 1) fix(n); else if(n.nodeType === 3 && n.parentNode) fix(n.parentNode); }); } })
    .observe(document.body, {childList:true, subtree:true, characterData:true}); }

/* 6) Abyss Curse: jeder Held startet mit 1 Hex im Deck (einmal pro Run, S.dmCurse) */
function dmCurseGive(){ try { if(!S.dmCurse && dmOn('abyssCurse') && heroList().length){ S.dmCurse = 1; heroList().forEach(h => { h.deck.push(newCard('hex')); }); } } catch(e){} }
{ const _sr = startRun; startRun = function(a){ const r = _sr.apply(this, arguments); dmCurseGive(); return r; }; }
{ const _sf = startFight; startFight = function(){ dmCurseGive(); return _sf.apply(this, arguments); }; }

/* 7) Short Fuse: nicht verbrauchte Energie verfaellt beim Zugende (vor dem Gegnerzug); Melody nutzt Cheer, bleibt unberuehrt */
{ const _et = enemyTurn; enemyTurn = function(){
    try { if(dmOn('shortFuse')) heroList().forEach(h => { if(h.spec !== 'melody' && h.energy > 0){ h.energy = 0; updateUnit(h); } }); } catch(e){}
    return _et.apply(this, arguments); }; }
{ const _sr2 = startRound; startRound = function(){
    try { if(dmOn('shortFuse') && !S.round) heroList().forEach(h => { if(h.spec !== 'melody') h.energy = 0; }); } catch(e){}
    return _sr2.apply(this, arguments); }; }

/* 8) Lone Wolves: Heilung/Block, die ein Held (S.actor) auf ANDERE Helden gibt, -25 % (mind. 1) */
const dmLone = (t, amount) => amount > 0 && t && t.hero && S.actor && S.actor.hero && S.actor !== t && !S.dotTick && dmOn('loneWolves') ? Math.max(1, Math.round(amount * 0.75)) : amount;
{ const _h = heal; heal = function(t, amount){ return _h.call(this, t, dmLone(t, amount)); }; }
{ const _gb = gainBlock; gainBlock = function(u, amount, fromCard){ const a = Array.from(arguments); a[1] = dmLone(u, amount); return _gb.apply(this, a); }; }

/* 9) Fog of War: Intents zeigen "?" statt Zahlen (Symbol bleibt), Ziel-Anzeigen nur wer getroffen wird */
const dmFogTxt = t => t.replace(/[+\-−]?\d+(?:[.,]\d+)?(?:\s*[–-]\s*\d+)?%?/g, '?');
const dmFogHtml = h => typeof h === 'string' ? ('>' + h + '<').replace(/>([^<]*)</g, (m, t) => '>' + dmFogTxt(t) + '<').slice(1, -1) : h;
{ const _ih = intentHTML; intentHTML = function(e){ const r = _ih.apply(this, arguments);
    try { if(r && dmOn('fogOfWar')) return {...r, html:dmFogHtml(r.html), tip:typeof r.tip === 'string' ? dmFogTxt(r.tip) : r.tip, tipHtml:dmFogHtml(r.tipHtml)}; } catch(x){}
    return r; }; }
{ const _ui = updateIncoming; updateIncoming = function(){ const r = _ui.apply(this, arguments);
    try { if(!PREVIEW && dmOn('fogOfWar')) for(const h of [...heroList(), ...(allyGolem() ? [allyGolem()] : [])]){
      const box = h.el && h.el.querySelector('.hudstack > .incoming:not(.dmgprev)'); if(!box || !box.innerHTML) continue;
      box.className = 'incoming hit fog'; box.innerHTML = INC_ICON.hit; box.dataset.tip = 'Targeted by an enemy attack this round.'; } } catch(x){}
    return r; }; }
{ const _ar = showAtkArrows; showAtkArrows = function(e){ const r = _ar.apply(this, arguments);
    try { if(dmOn('fogOfWar')){ const a = document.getElementById('atkArrows'); if(a) a.querySelectorAll('text').forEach(t => t.remove()); } } catch(x){}
    return r; }; }
