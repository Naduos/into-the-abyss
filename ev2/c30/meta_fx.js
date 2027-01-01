/* ===== Metaprogression Phase B: Wirkungen der allgemeinen Knoten (20.12.) =====
   Plan: docs/entwuerfe/metaprogression_einbauplan.md (Abschnitt 3 + 5 "Hooks"). Geladen NACH meta.js.
   NICHT enthalten: die 4 Klassenknoten je Subklasse (VC/MCR/CCR/SCR), kommen spaeter.
   Regeln: alle Wirkungen lesen nur S.meta[hero.id] (metaHas/metaCount), nie localStorage. Zufall nur ueber rng()/pick() (Seed), in fester Reihenfolge,
   nur dort, wo alle Clients denselben Ablauf haben (Start-Aktion, execute-Aktionen). Tutorial/Echos: S.meta leer -> keine Wirkung. */
const META_FX = {a:null, any:null, anyKey:null};
const META_BRACE = {VB1:2, VB2:2, VB3:1};   // Runde 1: Block je Knoten
const META_MAXHP_NAMES = ['+1 Max HP'];
const mfxOn = () => { try { return !!(S && S.meta && Object.keys(S.meta).length); } catch(e){ return false; } };
const mfxHero = h => !!(h && h.hero && mfxOn());
function mfxState(){ S.mfx = S.mfx || {hb:-1, el:{}, rf:null, vf:-1, shopN:0}; return S.mfx; }

/* ---------- Statussymbole (gesperrt) ---------- */
{ const I = inner => `<svg width="18" height="18" viewBox="0 0 54 54">${inner}</svg>`;
  Object.assign(SVG, {
    mfxOverIcon: I(`<path d="M27 5 C35 16 41 23 41 31 A14 14 0 0 1 13 31 C13 23 19 16 27 5Z" fill="#4fd47a" stroke="#0e4a24" stroke-width="2.4" stroke-linejoin="round"/><path d="M12 44 H42 L38 50 H16Z" fill="#4f86e0" stroke="#10264e" stroke-width="2" stroke-linejoin="round"/><path d="M27 20 V33 M21 27 H33" stroke="#e8ffe8" stroke-width="3.4" stroke-linecap="round"/><path d="M19 17 Q21 13 25 10" stroke="#d6ffdc" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>`)});
  Object.assign(STATUS, {
    mfxSteady: {icon:'gBwkPermIcon', locked:true, tip:n => `Bulwark: at the start of your turn you keep up to ${n} Block.`},   // Anzeige laeuft ueber gBwkPerm (glad_bulwark.js)
    mfxOver:   {icon:'mfxOverIcon', locked:true, tip:n => `Overflow: healing beyond max HP becomes Block (up to ${n} per turn).`}});
  Object.assign(STATUS_LABEL, {mfxSteady:'Bulwark', mfxOver:'Overflow'});
  try { ['mfxSteady', 'mfxOver'].forEach(k => { LOCKED_BUFFS.add(k); RADIUS_NO_BUFF.add(k); SG_NOT_BUFF.add(k); }); } catch(e){}
  try { GLOSS_STATUS.push(['mfxOverIcon', 'Overflow', 'Talent: healing beyond max HP becomes Block, up to 5 per turn. A fixed talent effect, it cannot be removed or stolen.']); Object.assign(KW_TERMS, {'Overflow':[]}); KW_SCAN = null; } catch(e){}
}

/* Steadfast-Anzeige = alles, was Talente am Zugende behalten: Steadfast 5 + Klassentalent des Gladiators 2 (meta_cls.js) */
const mfxSteadyN = h => (metaHas(h, 'VBK') ? 5 : 0) + (h.spec === 'gladiator' && mcHas(h, 'VC') ? 2 : 0);

/* ---------- Quell-Hilfen ---------- */
const mfxCount = (h, name) => metaCount(h, name);
const mfxSum = (h, name, per) => mfxCount(h, name) * per;

/* ---------- Karten-Werte: Sharpen, Bulwark, Soothe (nach Gem-Regel: +1 je Treffer/Ziel, einzeln +2) ---------- */
function mfxCardNodes(){      // gecacht je S.meta
  try { if(META_FX.anyKey === S.meta) return META_FX.any; META_FX.anyKey = S.meta;
    META_FX.any = !!S.meta && Object.values(S.meta).some(l => l.includes('MNL') || l.includes('VBN2') || l.includes('SN2')); } catch(e){ META_FX.any = false; }
  return META_FX.any;
}
{ const _st = stats; stats = function(c){ const s = _st.apply(this, arguments);
  try { if(c && s && !c.rune && mfxCardNodes()){ const h = heroOfCard(c); if(h && h.hero){ const d = cardD(c);
    if(metaHas(h, 'MNL') && (s.dmg > 0 || s.dmgMax > 0)){   // 21.12.: alle Schadenskarten, nicht nur Attacks
 const v = gemMulti(s) ? 1 : 2; s.dmg += v; if(s.dmgMax){ s.dmgMin += v; s.dmgMax += v; } if(s.backstab) s.backstab = s.backstab.map(x => x + v); }
    if(d.type === 'block' && metaHas(h, 'VBN2')){ if(s.blockAll > 0) s.blockAll += 1; else if(s.block > 0) s.block += 2; }
    if(metaHas(h, 'SN2')){ if(s.heal > 0) s.heal += 2; if(s.healAll > 0) s.healAll += 1;
      /* Heilung ueber Zeit: jeder Tick +2 (Einzelziel) bzw. +1 (alle), wie Value-Gems; im Wrath (Radiant Burn) nicht */
      if(s.ax && !s.wrathConv){ const o = {}, v = d.allyTarget ? 2 : 1; for(const k of C3_VAL_HOT_AX) if(s.ax[k] > 0) o[k] = s.ax[k] + v; if(Object.keys(o).length) s.ax = {...s.ax, ...o}; } } } } } catch(e){ console.error(e); }
  return s; }; }
/* Executioner: Gegner unter 25 % HP, +1 Schaden je Treffer (Einzeltreffer +2); wie Edelstein-Schaden vor Crit/Prozent */
{ const _kh = krHit; krHit = function(h, s, t, K, amount){
  let add = 0;
  try { if(K && (K.atk || K.dmgc) && mfxHero(h) && metaHas(h, 'MN2') && t && !t.hero && krPct(t) < 25) add = gemMulti(s) ? 1 : 2; } catch(e){}
  if(!add) return _kh.apply(this, arguments);
  h.kxTurnDmg = (h.kxTurnDmg || 0) + add;
  try { return _kh.apply(this, arguments); } finally { h.kxTurnDmg -= add; } }; }

/* ---------- Kampf: Runde 1 (Brace, Ambush) + Statussymbole ---------- */
{ const _rs = evRoundStart; evRoundStart = function(h){ const r = _rs.apply(this, arguments);
  try { if(S.round === 1 && !PREVIEW && mfxHero(h) && !h.dead){
    let b = 0; for(const id of metaNodes(h)) if(META_BRACE[id]) b += META_BRACE[id];
    if(b > 0) gainBlock(h, b);
    if(metaHas(h, 'MK')){ h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + 2); h.mfxAmbush = 1; floatText(h, '+2 Energy', 'blk'); }   // Ambush: Runde 1 +2 Energie, +1 Karte (Zug im drawCards-Haken unten)
    updateUnit(h); }
    if(!PREVIEW && mfxHero(h)){ const sk = mfxSteadyN(h); if(sk) h.status.mfxSteady = sk; if(metaHas(h, 'SK')) h.status.mfxOver = 5; updateUnit(h); } } catch(e){ console.error(e); }
  return r; }; }
/* Ambush: +1 Karte beim Start-Zug von Runde 1 (openDraw gilt nur fuer die Starthand) */
{ const _dc = drawCards; drawCards = function(h, n){
  try { if(h && h.mfxAmbush){ delete h.mfxAmbush; if(h.openDraw && !PREVIEW && mfxHero(h) && metaHas(h, 'MK')) n = n + 1; } } catch(e){}
  return _dc.call(this, h, n); }; }
/* Steadfast: 5 Block bleiben zusaetzlich zu allem anderen Erhalt ueber die Runde (vorhandener Mechanismus gmBwkKeep) */
{ const _pl = plCounter; plCounter = function(h){ let b0 = 0;
  try { if(h && !h.dead && !PREVIEW && mfxHero(h) && metaHas(h, 'VBK')) b0 = h.block || 0; } catch(e){}
  const r = _pl.apply(this, arguments);
  try { if(b0 > 0) h.gmBwkKeep = Math.min(b0, (h.gmBwkKeep || 0) + 5); /* addiert sich zu Bulwark-Gem/Unbreachable/Klassen-Erhalt (Nutzer 20.12.), nie ueber den vorhandenen Block */ } catch(e){}
  return r; }; }
/* Overflow: Ueberheilung wird zu Block (hoechstens 5 pro Zug und Talent-Traeger); Traeger = der Heilende oder der Geheilte */
{ const _ko = krOverheal; krOverheal = function(t, amount){ let r = _ko.apply(this, arguments);
  try { if(!PREVIEW && mfxOn() && t && t.hero){
    const a = S.actor, own = a && a.hero && !a.dead && metaHas(a, 'SK') ? a : metaHas(t, 'SK') ? t : null;
    if(own){ const ex = amount - (t.maxHp - t.hp); if(ex > 0){ const q = own.mfxOv && own.mfxOv.r === S.round ? own.mfxOv : (own.mfxOv = {r:S.round, n:0});
      const give = Math.min(ex, 5 - q.n); if(give > 0){ q.n += give; r += give; } } } } } catch(e){ console.error(e); }
  return r; }; }
/* Lifebond: +2 Heilung, die der Held bekommt; Ueberheilung des Helden heilt den Mitstreiter mit den wenigsten HP (hoechstens 3 pro Zug, je Traeger).
   Reihenfolge: zuerst Lifebond, der Rest wird (bei Overflow) Block. */
{ const _hl = heal; heal = function(t, amount){
  try { if(t && t.hero && !t.dead && amount > 0 && mfxOn() && metaHas(t, 'JSV')) amount += 2; } catch(e){}
  return _hl.call(this, t, amount); }; }
function mfxLifeLeft(t, ex){          // ex = Ueberheilung auf t; gibt den nicht weitergegebenen Rest zurueck (wird sonst Block bei Overflow)
  const q = t.mfxLb && t.mfxLb.r === S.round ? t.mfxLb : (t.mfxLb = {r:S.round, n:0});
  const give = Math.min(ex, 3 - q.n); if(give <= 0) return ex;
  const o = living().filter(u => u !== t && !u.dead && u.hp < u.maxHp).sort((a, b) => a.hp - b.hp)[0];
  if(!o) return ex;
  const heal0 = Math.min(give, o.maxHp - o.hp); q.n += heal0; o.hp += heal0;
  if(!PREVIEW){ floatText(o, `+${heal0}`, 'heal-f'); updateUnit(o); }
  return ex - heal0; }
{ const _ko2 = krOverheal; krOverheal = function(t, amount){
  try { if(!PREVIEW && mfxOn() && t && t.hero && !t.dead && metaHas(t, 'JSV')){ const ex = amount - (t.maxHp - t.hp);
    if(ex > 0) amount = amount - (ex - mfxLifeLeft(t, ex)); } } catch(e){ console.error(e); }
  return _ko2.call(this, t, amount); }; }
/* Kill: Bloodletting (1 HP), Vanguard (5 Block, Nutzer 22.12.) */
{ const _ke = killEnemy; killEnemy = function(e){ const was = !!(e && e.dead), r = _ke.apply(this, arguments);
  try { const a = S.actor; if(!PREVIEW && e && e.dead && !was && !e.minionFlee && a && a.hero && !a.dead && mfxOn()){
    if(metaHas(a, 'M1')) heal(a, 1);
    if(metaHas(a, 'JVM')) gainBlock(a, 5); } } catch(x){ console.error(x); }
  return r; }; }

/* ---------- Run-Start: Max HP, Gold, Rerolls, Upgrades, Reforge ---------- */
{ const _sr = startRun; startRun = function(a){ META_FX.a = a; return _sr.apply(this, arguments); }; }
function mfxSetMeta(){
  const o = {}; try { const m = (META_FX.a && META_FX.a.meta) || {}; for(const id of (S.party || [])){ const l = metaSanitize(m[id]); if(l.length) o[id] = l; } } catch(e){}
  S.meta = o; return o;
}
function mfxStartFlat(){     // ohne Zufall
  for(const id of S.party){ const h = S.heroes[id]; if(!h || !metaNodes(h).length) continue;
    const hp = mfxCount(h, '+1 Max HP') + (metaHas(h, 'VHN') ? 4 : 0) + (metaHas(h, 'JSV') ? 2 : 0);
    if(hp){ h.maxHp += hp; h.hp = h.maxHp; }
    h.gold = (h.gold || 0) + mfxCount(h, '+10 Gold') * 10 + mfxCount(h, '+5 Gold') * 5;
    h.rerolls = (h.rerolls || 0) + mfxCount(h, '+1 Reroll');
    updateUnit(h); }
}
function mfxStartRng(){      // zufaellige Aufwertungen im Startdeck (Seed-RNG, feste Reihenfolge)
  for(const id of S.party){ const h = S.heroes[id]; if(!h || !metaNodes(h).length) continue;
    for(const [node, type] of [['MM3', 'attack'], ['VBN', 'block'], ['SM3', 'skill']]){ if(!metaHas(h, node)) continue;
      const L = h.deck.filter(c => !c.upgraded && canUpgrade(c) && cardD(c).type === type);
      if(L.length) pick(L).upgraded = true; }
    updateUnit(h); }
}
const mfxReforgeN = h => (metaHas(h, 'CM3') ? 1 : 0) + (metaHas(h, 'CN2') ? 2 : 0);
{ const _as = afterSpecs; META_FX.dflt = () => { try { mfxStartRng(); } catch(e){ console.error(e); } return _as(); };   // wer waehrend des Reforge beitritt, hat afterSpecs nie ausgefuehrt
  afterSpecs = function(){
  try { mfxSetMeta(); mfxStartFlat(); } catch(e){ console.error(e); }
  S.mfx = {hb:-1, el:{}, rf:null, vf:-1, shopN:0};
  const rf = {}; let any = false;
  try { for(const id of S.party){ const h = S.heroes[id], n = h ? mfxReforgeN(h) : 0; if(n > 0){ rf[id] = {left:n, step:0, old:null, opt:[], done:false}; any = true; } } } catch(e){}
  META_FX.after = () => { try { mfxStartRng(); } catch(e){ console.error(e); } return _as.apply(this, arguments); };
  if(!any){ const f = META_FX.after; META_FX.after = null; return f(); }
  S.mfx.rf = rf; S.phase = 'idle'; mfxRfRender(); };
}
const mfxRfNo = c => { const d = cardD(c); return !!(c.key === 'ko_entrance' || d.noRemove || d.punchCard || d.type === 'curse' || d.unplayable); };   // Fluch-Karten (z. B. Hex aus Curse of the Abyss) und die Stilwahl des Knockout (Ring Entrance) nie waehlbar
function mfxRfOptions(h, c){
  const own = cardD(c).name, pool = cardPool(h.id, h.spec).filter(k => ['common', 'uncommon'].includes(CARDS[k].rarity) && CARDS[k].name !== own && !CARDS[k].noPool);
  const out = []; let guard = 0;
  while(out.length < 3 && guard++ < 100 && pool.length){ const k = pick(pool); if(!out.includes(k) && !out.some(x => CARDS[x].name === CARDS[k].name)) out.push(k); }
  return out;
}
function mfxRfAction(a){
  const st = S.mfx && S.mfx.rf, h = a.h ? S.heroes[a.h] : null, q = st && h ? st[h.id] : null;
  if(!q || q.done) return;
  if(a.k === 'rfskip'){ q.done = true; }
  else if(a.k === 'rfsel' && q.step === 0){ const c = h.deck.find(x => x.id === a.card); if(!c || mfxRfNo(c)) return; const o = mfxRfOptions(h, c); if(!o.length){ q.done = true; } else { q.old = c.id; q.opt = o; q.step = 1; } }
  else if(a.k === 'rfopt' && q.step === 1){ const key = q.opt[a.i | 0]; if(!key) return; const i = h.deck.findIndex(x => x.id === q.old); if(i < 0) return;
    h.deck[i] = newCard(key); q.left--; q.step = 0; q.old = null; q.opt = []; if(q.left <= 0) q.done = true; }
  else return;
  if(Object.values(st).every(x => x.done)){ S.mfx.rf = null; try { hideOverlay(); } catch(e){} const f = META_FX.after || META_FX.dflt; META_FX.after = null; if(f){ f(); try { refreshUI(); } catch(e){} } }
  else mfxRfRender();
}
function mfxRfRender(){
  try { if(PREVIEW) return; const st = S.mfx && S.mfx.rf; if(!st) return;
    const id = S.party.find(x => st[x] && !st[x].done && mine(x));
    if(!id){ const w = S.party.filter(x => st[x] && !st[x].done); return showOverlay(`<h1>Reforge</h1><p>${waitNames(w)} ${waitVerb()} still reforging.</p><div class="spinner"></div>`, null); }
    const h = S.heroes[id], q = st[id];
    if(q.step === 0){
      showOverlay(`<div class="herohead">${h.name}</div><h1>Reforge</h1><p>Choose a starting card to <b>transform</b>${q.left > 1 ? ` <small>(${q.left} left)</small>` : ''}.</p><div class="mfx-rf" id="mfxRf"></div>
        <div class="mrow rewardbtns"><button class="skip" id="ovBtn">Keep my deck<small>skip the Reforge</small></button></div>`, () => dispatch({t:'mfx', k:'rfskip', h:id}), true);
      const box = $('#mfxRf'), L = sortCards(h.deck).filter(c => !mfxRfNo(c)); box.classList.toggle('many', L.length > 10);   // ueber 10 Karten: 6 je Reihe, damit der Knopf darunter im Bild bleibt
      L.forEach(c => { const el = makeCard(c); el.classList.add('pickable'); el.onclick = () => dispatch({t:'mfx', k:'rfsel', h:id, card:c.id}); box.appendChild(el); });
    } else {
      const old = h.deck.find(x => x.id === q.old);
      showOverlay(`<div class="herohead">${h.name}</div><h1>Reforge</h1><p>Choose the new card${old ? ` for <b>${cardName(old)}</b>` : ''}. <small>Common or Uncommon</small></p><div class="reward mfx-rf2" id="mfxRf"></div>`, null, true);
      const box = $('#mfxRf'); q.opt.forEach((key, i) => { const el = makeCard({key, gems:[]}); el.classList.add('pickable'); el.onclick = () => dispatch({t:'mfx', k:'rfopt', h:id, i}); const w = document.createElement('div'); w.className = 'mfx-new'; w.appendChild(el); box.appendChild(w); });   // eigene Huelle wie bei Belohnungen, sonst zieht die Reihe die Karte breit
    }
  } catch(e){ console.error(e); }
}
setInterval(() => { try { const st = S && S.mfx && S.mfx.rf; if(st && S.runActive && !document.querySelector('#overlay.show')) mfxRfRender(); } catch(e){} }, 700);

/* ---------- Biom-Start: Hardy (ueber startFight, einmal je Biom) ---------- */
{ const _sf = startFight; startFight = function(){
  try { if(!PREVIEW && mfxOn()){ const m = mfxState(); if(m.hb !== S.biomeIdx){ m.hb = S.biomeIdx;
    for(const h of heroList()) if(metaHas(h, 'VHK')){ h.maxHp += 3; h.hp = Math.min(h.maxHp, h.hp + 3); updateUnit(h); } } } } catch(e){ console.error(e); }
  return _sf.apply(this, arguments); }; }

/* ---------- Sieg: Bounty, Plunder, Spoils of War ---------- */
{ const _av = evAfterVictory; evAfterVictory = function(){ const r = _av.apply(this, arguments);
  try { if(!PREVIEW && mfxOn() && S.phase === 'post'){ const m = mfxState(); if(m.vf !== S.fight){ m.vf = S.fight;
    const kinds = heroList().map(h => S.post[h.id]).filter(Boolean);
    const elite = kinds.some(p => p.cardKind === 'eliteCard') && !kinds.some(p => p.arena);
    if(elite){ const first = m.el[S.biomeIdx] === undefined; if(first) m.el[S.biomeIdx] = S.fight;
      for(const h of heroList()){ const p = S.post[h.id]; if(!p || p.fell) continue;
        const g = (metaHas(h, 'F2R') ? 5 : 0) + (metaHas(h, 'JMF') ? 15 : 0); if(g){ h.gold += g; p.gold += g; }
        if(first && metaHas(h, 'FK')){ const gem = rollGem('spoilGem', h); h.gems.push(gem); (p.bonus = p.bonus || []).push(gemTitle(gem)); } } } } } } catch(e){ console.error(e); }
  return r; }; }

/* ---------- Belohnungen: Keen Eye, Gem Sense, Prospector (Wirkung neu 01.01.2027, Animation in tierup.js) ---------- */
/* Gem Sense: 10 % je erhaltenem Gem, Ergebnis hoechstens Legendary. Prospector: der naechste erhaltene Gem je Biom, sicher (verbraucht sich nur, wenn der Gem steigen kann).
   Gilt fuer gefundene und geschenkte Gems, nicht fuer gekaufte, fusionierte oder zurueckgegebene. g.mup = [Knoten, neue Stufe] merkt die Verwandlung fuer die Anzeige. */
DROP.spoilGem = DROP.eliteGem.map(w => [0, 0, w[0] + w[1] + w[2], w[3], w[4]]);   // Spoils of War: wie ein Elite-Gem des Bioms, Common und Uncommon zaehlen als Rare
const MFX_GEM_P = .1, MFX_EYE_P = .05;
/* Nie ein toter Gem (Nutzer 01.01.2027): jeder gefundene oder geschenkte Gem passt in mindestens eine Karte des Decks, die noch Platz hat. Passt der gewuerfelte Typ nicht, kommt ein anderer derselben Stufe.
   Deck ganz voll: dann zaehlt, ob der Typ ohne die vorhandenen Gems passen wuerde. Nur so viele Pruefungen wie noetig (erster Treffer reicht), Zufall ueber rng() -> Koop gleich. */
const gemFitsDeck = (h, g, empty) => (h.deck || []).some(c => { if(!c) return false; try { return canSocket(empty && (c.gems || []).length ? {...c, gems:[]} : c, g) === ''; } catch(e){ return false; } });
function gemForDeck(h, g){
  try { if(!g || g.rune || !h || PREVIEW || !(h.deck || []).length || gemFitsDeck(h, g)) return g;
    const W = {poison:'deathbringer', burn:'elemental', ice:'elemental', lightning:'elemental'}, t0 = g.type, f0 = g.fleeting, mix = L => L.map(t => [Math.pow(rng(), 1 / (W[t] ? h.spec === W[t] ? 3 : .5 : 1)), t]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
    const gen = g.tier >= 6 ? prismPool() : GEM_ORDER.filter(t => t !== 'foilgem' && gemFits(t, g.tier)), own = g.tier >= 6 ? [] : (SPEC_GEMS[h.spec] || []).filter(t => gemFits(t, g.tier));
    const L = (GEM_TYPES[t0] && GEM_TYPES[t0].spec ? [...mix(own), ...mix(gen)] : [...mix(gen), ...mix(own)]).filter(t => t !== t0);
    const set = t => { const T = GEM_TYPES[t]; g.type = t; g.fleeting = !!(T.onlyFleet || (f0 && !T.noFleet)); };
    for(const t of L){ set(t); if(gemFitsDeck(h, g)) return g; }
    set(t0); g.fleeting = f0; if(gemFitsDeck(h, g, true)) return g;
    for(const t of L){ set(t); if(gemFitsDeck(h, g, true)) return g; }
    set(t0); g.fleeting = f0; } catch(e){ console.error(e); }
  return g; }
function mfxGemUp(h, g){
  gemForDeck(h, g);
  try { if(!g || g.rune || !h || PREVIEW || !mfxHero(h)) return g;
    const can = g.tier < 6 && gemFits(g.type, g.tier + 1) && (gemFitsDeck(h, {...g, tier:g.tier + 1}) || !gemFitsDeck(h, g)); let by = null;
    if(can && metaHas(h, 'FNL') && h.mfxProsp !== S.biomeIdx){ h.mfxProsp = S.biomeIdx; by = 'FNL'; }
    else if(metaHas(h, 'FCR') && rng() < MFX_GEM_P && can && g.tier < 5) by = 'FCR';
    if(by){ g.tier += 1; g.mup = [by, g.tier]; TIERUP.gem(h, g); } } catch(e){ console.error(e); }
  return g; }
const evGemH = (h, tier) => mfxGemUp(h, evGem(tier));
{ const _rg = rollGem; rollGem = function(kind, h){ const g = _rg.apply(this, arguments); return h ? mfxGemUp(h, g) : g; }; }
/* Keen Eye: 5 % je Kartenbelohnung (auch nach Reroll), eine zufaellige Karte wird zu einer Karte der naechsten Seltenheit. h.mfxKE = {i, from, to} fuer die Anzeige. */
{ const _rc = rewardChoices; rewardChoices = function(heroId, n, minRarity, kind, exclude = []){ const r = _rc.apply(this, arguments);
  try { const h = S.heroes[heroId]; if(PREVIEW || !h || !mfxHero(h) || !metaHas(h, 'FM3')) return r;
    h.mfxKE = null; if(!(rng() < MFX_EYE_P)) return r;
    const nm = new Set([...r, ...exclude].map(k => CARDS[k] && CARDS[k].name)), pool = cardPool(heroId, h.spec), L = [];
    r.forEach((k, i) => { const q = RARITY_ORDER[RARITY_ORDER.indexOf(CARDS[k].rarity) + 1], o = q ? pool.filter(x => CARDS[x].rarity === q && !nm.has(CARDS[x].name)) : []; if(o.length) L.push([i, o]); });
    if(!L.length) return r;
    const [i, o] = pick(L), to = pick(o), out = r.slice(); h.mfxKE = {i, from:r[i], to}; out[i] = to; return out; } catch(e){ console.error(e); }
  return r; }; }

/* ---------- Shop: Haggler, Layaway ---------- */
const mfxLayMatch = (e, kind, it) => e.kind === kind && (kind === 'card' ? e.item.key === it.key : e.item.gem.id === it.gem.id);
const mfxLayFind = (h, kind, it, now) => (h.lay || []).find(e => mfxLayMatch(e, kind, it) && (!now || e.at === mfxVisit()));
const mfxVisit = () => `${S.biomeIdx}:${S.room}:${S.fight}`;
{ const _ms = makeShop; makeShop = function(h){ const s = _ms.apply(this, arguments);
  try { if(h && mfxHero(h) && !PREVIEW){
    if(h.lay && h.lay.length){ const key = mfxVisit(), keep = [];
      for(const e of h.lay){
        if(e.at === key){ keep.push(e); continue; }                // gleicher Besuch: Original-Shop bleibt
        if(e.inShop === undefined || e.inShop === key){ e.inShop = key; keep.push(e); const it = JSON.parse(JSON.stringify(e.item)); it.sold = false; it.lay = 1; (e.kind === 'card' ? s.cards : s.gems).push(it); } }
      h.lay = keep.length ? keep : null; }
    if(metaHas(h, 'FN2')) for(const o of [...s.cards, ...s.gems]){ if(o.lay) continue; o.price = Math.max(1, Math.round(o.price * 0.8)); if(o.full) o.full = Math.round(o.full * 0.8); } } } catch(e){ console.error(e); }
  return s; }; }
(function(){ try { const st = document.createElement('style'); st.textContent = '.shop-item{position:relative}.mfx-lay{position:absolute;top:-6px;right:-6px;width:30px;height:30px;border-radius:50%;border:2px solid #1a3a5e;background:linear-gradient(#3b86d8,#1f5aa8);color:#fff;cursor:pointer;display:grid;place-items:center;padding:0;z-index:5;opacity:.85;transition:transform .15s,opacity .15s}.mfx-lay:hover{opacity:1;transform:scale(1.12)}.mfx-lay svg{width:22px;height:22px}.mfx-lay.on{background:#4fb8ff;border-color:#e8f6ff;box-shadow:0 0 10px #4fb8ff;opacity:1}.shop-item.mfx-frozen .card,.shop-item.mfx-frozen .gemtile{outline:2px solid #7fd0ff;outline-offset:3px}.mfx-rf{display:flex;flex-wrap:wrap;gap:14px;justify-content:center;max-width:664px;margin:6px auto 4px;padding:4px}.mfx-rf .card{zoom:.85}.mfx-rf.many{max-width:760px;gap:10px}.mfx-rf.many .card{zoom:.76}.mfx-rf2{gap:34px}.mfx-rf2 .card{zoom:1}.campopt.mfx-cf .ci svg{width:56px;height:56px}'; document.head.appendChild(st); } catch(e){} })();
const MFX_SNOW = '<svg viewBox="0 0 24 24"><g stroke="#0c2a52" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"><path id="mfxA" d="M12 2.5V21.5M12 6.2L9.2 3.6M12 6.2L14.8 3.6M12 17.8L9.2 20.4M12 17.8L14.8 20.4"/><path d="M3.8 7.25L20.2 16.75M3.8 7.25L4.2 11M3.8 7.25L7.4 6.2M20.2 16.75L19.8 13M20.2 16.75L16.6 17.8"/><path d="M3.8 16.75L20.2 7.25M3.8 16.75L7.4 17.8M3.8 16.75L4.2 13M20.2 7.25L16.6 6.2M20.2 7.25L19.8 11"/></g><g stroke="#dff4ff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M12 2.5V21.5M12 6.2L9.2 3.6M12 6.2L14.8 3.6M12 17.8L9.2 20.4M12 17.8L14.8 20.4"/><path d="M3.8 7.25L20.2 16.75M3.8 7.25L4.2 11M3.8 7.25L7.4 6.2M20.2 16.75L19.8 13M20.2 16.75L16.6 17.8"/><path d="M3.8 16.75L20.2 7.25M3.8 16.75L7.4 17.8M3.8 16.75L4.2 13M20.2 7.25L16.6 6.2M20.2 7.25L19.8 11"/></g><circle cx="12" cy="12" r="2.3" fill="#7fd0ff" stroke="#0c2a52" stroke-width="1.2"/></svg>';
/* Texte (Nutzer 20.12.): Layaway beliebig viele, Cleansing Fire ersetzt die Lagerfeuer-Aktion */
try { META_TXT.JFC.desc = META_TREE.JFC.desc = 'In shops, freeze any number of cards or gems. They return in the next shop.';
  META_TXT.CCF.desc = META_TREE.CCF.desc = 'Campfires offer Remove a card for free, instead of Rest, Upgrade or Unsocket.'; } catch(e){}
{ const _sh = showShop; showShop = function(h, p){ const r = _sh.apply(this, arguments);
  try { if(h && mfxHero(h) && metaHas(h, 'JFC')){
    const add = (sel, kind, list) => { document.querySelectorAll(sel + ' .shop-item').forEach((w, i) => { const it = list[i]; if(!it || it.sold || w.querySelector('.mfx-lay')) return;
      const on = !!mfxLayFind(h, kind, it, true);
      if(it.lay) w.dataset.tip = 'Layaway: this offer was frozen in your last shop.';
      const b = document.createElement('button'); b.className = 'mfx-lay' + (on ? ' on' : ''); b.innerHTML = MFX_SNOW;
      b.dataset.tip = on ? 'Layaway: frozen. This offer returns in your next shop. Click to unfreeze.' : 'Layaway: freeze this offer. It returns in your next shop.';
      b.onclick = ev => { ev.stopPropagation(); dispatch({t:'mfx', k:'lay', h:h.id, kind, idx:i}); }; w.appendChild(b); if(on) w.classList.add('mfx-frozen'); }); };
    add('#shopCards', 'card', p.shop.cards); add('#shopGems', 'gem', p.shop.gems); } } catch(e){ console.error(e); }
  return r; }; }

/* ---------- Lagerfeuer: Vigor, Cleansing Fire; Remove: Cheap Remove, Thrift, Purge ---------- */
{ const _ch = campHeal; campHeal = function(h){ let v = _ch.apply(this, arguments); try { if(h && h.hero && mfxOn() && metaHas(h, 'VHN2')) v += 0.1; } catch(e){} return v; }; }
const mfxPurge = h => !!(h && h.hero && mfxOn() && metaHas(h, 'CK') && h.mfxPurge !== S.biomeIdx);
{ const _rc = removeCost; removeCost = function(h){
  try { if(h && h.hero && mfxOn()){
    if(mfxPurge(h)) return 0;
    if(metaHas(h, 'CNL') || mfxCount(h, 'Cheap Remove')){ const mul = typeof dmPriceMul === 'function' ? dmPriceMul() : 1;
      return Math.round(Math.max(0, REMOVE_COST + (metaHas(h, 'CNL') ? 15 : 25) * (h.removals || 0) - 5 * mfxCount(h, 'Cheap Remove')) * mul); } } } catch(e){}
  return _rc.apply(this, arguments); }; }
{ const _cc = showCamp; showCamp = function(h, p){ const r = _cc.apply(this, arguments);
  try { if(h && mfxHero(h) && metaHas(h, 'CCF')){
    const row = roomScreen.querySelector('.camp'); if(row && !row.querySelector('#campCF')){
      const chosen = p.restDone || p.unsocketDone || p.upgradeDone, ok = !chosen && !p.cfDone && c3Cut(h);
      const b = document.createElement('button'); b.className = 'campopt mfx-cf'; b.id = 'campCF'; if(!ok) b.disabled = true;
      b.innerHTML = `<div class="ci"><svg viewBox="0 0 56 56"><path d="M28 4C36 16 44 22 44 34A16 16 0 0 1 12 34C12 28 15 24 18 20C19 26 22 28 24 28C22 20 24 12 28 4Z" fill="#ff8a2a" stroke="#6a2808" stroke-width="2.4" stroke-linejoin="round"/><path d="M28 24C32 30 35 33 35 38A7 7 0 0 1 21 38C21 34 24 32 25 29C26 31 27 32 28 32C27 29 27 27 28 24Z" fill="#ffd45a" stroke="#8a4a08" stroke-width="1.6" stroke-linejoin="round"/><rect x="14" y="48" width="28" height="5" rx="2" fill="#7a4a24" stroke="#3a2210" stroke-width="1.6"/></svg></div><b>Cleansing Fire</b><span>Burn one card from your deck<br><em>${p.cfDone ? 'Done' : chosen ? `You chose ${p.restDone ? 'Rest' : p.unsocketDone ? 'Unsocket' : 'Upgrade'}` : !c3Cut(h) ? `The deck needs more than ${MIN_DECK} cards` : 'Free'}</em></span>`;
      b.onclick = () => { if(ok) mfxCfPick(h, p); }; row.appendChild(b);
      if(p.cfDone) for(const id of ['campRest', 'campGem', 'campUp']){ const x = $('#' + id); if(x){ x.disabled = true; const em = x.querySelector('em'); if(em) em.textContent = 'You chose Remove'; } } } } } catch(e){ console.error(e); }
  return r; }; }
/* 26.12. (Nutzer: Cleansing Fire verbrennt nichts): das Bestaetigungsfenster #confirm liegt im Inventar (#gemScreen) und war ausserhalb davon unsichtbar.
   Ist das Inventar zu, haengt es fuer diese Frage direkt an der Buehne ueber dem Raum. */
{ const _oc = openConfirm; openConfirm = function(){ const c = document.getElementById('confirm'), G = document.getElementById('gemScreen');
    if(c && G){ const to = G.classList.contains('show') ? G : (document.getElementById('stage') || document.body); if(c.parentNode !== to) to.appendChild(c); c.style.zIndex = to === G ? '' : 60; }
    return _oc.apply(this, arguments); }; }
function mfxCfPick(h, p){
  hideOverlay();
  roomScreen.className = 'show event';
  roomScreen.innerHTML = `<div class="rs-head"><div><div class="herohead">${h.name}</div><h1>Cleansing Fire</h1></div><button class="mbtn" id="cfBack">Back</button></div>
    <p class="ev-desc">Click a card to burn it for free. Its gems are lost.</p><div class="cgrid" id="cfGrid"></div>`;
  $('#cfBack').onclick = () => { roomScreen.classList.remove('show'); showCamp(h, p); };
  const grid = $('#cfGrid');
  sortCards(h.deck).filter(c => !cardD(c).punchCard && !cardD(c).noRemove && c3Cut(h, c)).forEach(c => { const w = document.createElement('div'); w.className = 'ev-card'; const el = makeCard(c); el.classList.add('pickable'); w.appendChild(el);
    el.onclick = () => openConfirm('Burn this card?', 'The card and its gems are gone for this run. Free.', 'Burn', makeCard(c), null, () => { roomScreen.classList.remove('show'); dispatch({t:'mfx', k:'cf', h:h.id, card:c.id}); });
    el.oncontextmenu = ev => { ev.preventDefault(); ev.stopPropagation(); showCardDetail(c); }; grid.appendChild(w); });
}

/* ---------- Aktionen (execute): mfx, Purge-Buchung, Campfire Tales, Second Wind, Layaway-Kauf ---------- */
{ const _ex = execute; execute = async function(a){
  const h = a && a.h ? S.heroes[a.h] : null, p = h && S.post ? S.post[h.id] : null;
  if(a && a.t === 'mfx'){
    if(!h || !mfxHero(h)) return;
    if(typeof a.k === 'string' && a.k.startsWith('rf')) return mfxRfAction(a);
    if(a.k === 'lay'){ if(!p || p.kind !== 'shop' || !metaHas(h, 'JFC')) return; const it = (a.kind === 'card' ? p.shop.cards : p.shop.gems)[a.idx]; if(!it || it.sold) return;
      const e = mfxLayFind(h, a.kind, it, true);
      if(e){ h.lay = h.lay.filter(x => x !== e); if(!h.lay.length) h.lay = null; }
      else { const n = {kind:a.kind, item:JSON.parse(JSON.stringify(it)), at:mfxVisit()}; delete n.item.lay; h.lay = (h.lay || []).filter(x => !mfxLayMatch(x, a.kind, it)).concat([n]); } return; }
    if(a.k === 'cf'){ if(!p || p.kind !== 'camp' || !metaHas(h, 'CCF') || p.cfDone || p.restDone || p.unsocketDone || p.upgradeDone || p.campDone) return;
      const c = h.deck.find(x => x.id === a.card); if(!c || cardD(c).punchCard || cardD(c).noRemove || !c3Cut(h, c)) return;
      h.deck = h.deck.filter(x => x !== c); p.cfDone = true; return; }
    return; }
  if(p && p.kind === 'camp' && p.cfDone && (a.t === 'rest' || a.t === 'unsocket' || a.t === 'campup')) return;
  const pre = {rem:h ? h.removals || 0 : 0, free:a && a.t === 'remove' && mfxPurge(h), rest:p && p.restDone, up:p && p.upgradeDone, it:null};
  if(a && a.t === 'buy' && h && p && p.kind === 'shop') pre.it = (a.kind === 'card' ? p.shop.cards : p.shop.gems)[a.idx];
  const r = await _ex.apply(this, arguments);
  try { if(h && mfxHero(h)){
    if(a.t === 'remove' && pre.free && (h.removals || 0) > pre.rem){ h.removals = pre.rem; h.mfxPurge = S.biomeIdx; }
    if(a.t === 'rest' && p && p.restDone && !pre.rest && metaHas(h, 'SNL')) for(const x of heroList()) if(x !== h && !x.dead) heal(x, Math.max(1, Math.round(x.maxHp * 0.1)));
    if(a.t === 'campup' && p && p.upgradeDone && !pre.up && metaHas(h, 'JCS')) heal(h, 8);
    if(a.t === 'buy' && pre.it && pre.it.sold && h.lay){ h.lay = h.lay.filter(e => !mfxLayMatch(e, a.kind, pre.it)); if(!h.lay.length) h.lay = null; } } } catch(e){ console.error(e); }
  return r; }; }

/* Purge: solange ein kostenloses Remove offen ist, steht statt Preis "Free" (Tab + Hinweis) */
{ const _rg = renderGemScreen; renderGemScreen = function(){ const r = _rg.apply(this, arguments);
  try { const h = S.heroes[gsHero], p = S.post[gsHero];
    if(h && p && mfxPurge(h) && $('#gemScreen').classList.contains('show')){
      const sm = document.querySelector('#gsTabs .gxtab[data-m="remove"] small'); if(sm) sm.innerHTML = '<span class="mfx-free">Free</span>';
      const hint = $('#gsHint'); if(hint) hint.innerHTML = hint.innerHTML.replace(/for <b>\d+ Gold<\/b>/, 'for <b class="mfx-free">free</b>'); } } catch(e){ console.error(e); }
  return r; }; }
(function(){ try { const st = document.createElement('style'); st.textContent = '.mfx-free{color:#7fe08a;font-weight:800;letter-spacing:.5px}'; document.head.appendChild(st); } catch(e){} })();
