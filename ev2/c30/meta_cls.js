/* ===== Metaprogression Phase C: die 4 Klassenknoten je Subklasse (VC, MCR, CCR, SCR) fuer alle 24 Subklassen (20.12.) =====
   Plan: docs/entwuerfe/metaprogression_einbauplan.md Abschnitt 4. Geladen NACH meta_fx.js. Texte: META_CLASS_TXT (meta.js).
   Regeln wie meta_fx.js: Wirkungen lesen nur S.meta[hero.id] (metaHas), kein Zufall ausser Seed-RNG, Tutorial/Echos (S.meta leer) ohne Wirkung.
   Melody VC (Lament 5 statt 4 Block) liegt in melody.js (sgLamBlk). */
const mcOn = h => !!(h && h.hero && mfxOn() && metaNodes(h).length);
const mcHas = (h, id, spec) => mcOn(h) && (!spec || h.spec === spec) && metaHas(h, id);
const mcFind = (spec, id) => { try { return heroList().find(h => !h.dead && h.spec === spec && mcHas(h, id)) || null; } catch(e){ return null; } };
const mcFight = () => S.fight | 0;
let MC_ANY = null, MC_ANYKEY = null;
function mcAnyCls(){ try { if(MC_ANYKEY === S.meta) return MC_ANY; MC_ANYKEY = S.meta;
  MC_ANY = !!S.meta && Object.values(S.meta).some(l => l.some(i => i === 'VC' || i === 'MCR' || i === 'SCR' || i === 'CCR')); } catch(e){ MC_ANY = false; } return MC_ANY; }
const mcLowest = () => { const L = living().filter(u => !u.dead); return L.slice().sort((a, b) => a.hp - b.hp)[0] || null; };

/* ---------- Kartenwerte (Text und Wirkung gleich): stats ---------- */
function mcStats(h, c, s){
  const sp = h.spec, d = cardD(c), k = c.key, has = id => metaHas(h, id);
  if(sp === 'barbarian' && has('SCR') && d.type === 'skill' && s.heal > 0) s.heal += krLo(h, 25) ? 3 : krLo(h, 50) ? 2 : 1;
  if(sp === 'deadeye' && has('VC') && s.ax && (s.ax.cov || s.ax.covSelf || s.ax.covAll)){ const a = {...s.ax}; for(const q of ['cov', 'covSelf', 'covAll']) if(a[q]) a[q] += 1; s.ax = a; }
  if(sp === 'deadeye' && has('VC')){ if(s.ax && s.ax.glCov) s.ax = {...s.ax, glCov:s.ax.glCov + 1}; if(s.ax && s.ax.fdCov) s.ax = {...s.ax, fdFlat:(s.ax.fdFlat || 0) + 1}; if(k === 'de_firingline' && s.buff) s.buff = {...s.buff, n:s.buff.n + 1}; }   // Glancing Round, Fire Discipline, Firing Line
  if(sp === 'rift' && c.rune){ if(has('VC') && d.type === 'block'){ if(s.blockAll > 0) s.blockAll += 1; else if(s.block > 0) s.block += 1; }
    if(has('MCR') && (s.dmg > 0 || s.dmgMax > 0)){ s.dmg += 1; if(s.dmgMax){ s.dmgMin += 1; s.dmgMax += 1; } } }
  if(sp === 'stormweaver' && has('MCR') && k === 'sparkarrow' && s.dmg > 0) s.dmg += 1;
  if(sp === 'knockout' && has('MCR') && d.punchCard && s.punchDmg > 0) s.punchDmg += 3;
  if(sp === 'deathbringer' && has('MCR')){ if(s.poison > 0) s.poison += 1; if(s.poisonAll > 0) s.poisonAll += 1; if(s.ax && s.ax.dbInf > 0) s.ax = {...s.ax, dbInf:s.ax.dbInf + 1};
    if(s.ax){ const x = s.ax, a = {}; for(const q of ['pPoison', 'spread']) if(x[q] > 0) a[q] = x[q] + 1; if(x.sfV > 0 && (k === 'sf_g_feveredtithe' || k === 'sf_g_miasmamantle')) a.sfV = x.sfV + 1; if(x.dbLancet || x.dbSeptic) a.mcVir = 1; if(Object.keys(a).length) s.ax = {...x, ...a}; } }
  if(sp === 'nightfighter' && has('MCR') && s.consumePayback > 0 && s.dmg > 0) s.dmg += 4;
  if(sp === 'elemental' && d.el === 'fire' && has('MCR')){ if(s.burnAll) s.burnAll += 1; else if(s.burn) s.burn += 1; if(s.ax && s.ax.armBurn) s.ax = {...s.ax, armBurn:s.ax.armBurn + 1}; }
  if(sp === 'elemental' && d.el === 'light' && has('MCR') && (s.dmg > 0 || s.dmgMax > 0)){ s.dmg += 1; if(s.dmgMax){ s.dmgMin += 1; s.dmgMax += 1; } }
  if(sp === 'elemental' && d.el === 'ice' && has('SCR')){ if(s.iceAll) s.iceAll += 1; else if(s.ice) s.ice += 1; if(s.ax && s.ax.armIce) s.ax = {...s.ax, armIce:s.ax.armIce + 1}; }
  if(sp === 'druid' && has('MCR') && k === 'sp_spider' && s.poison > 0) s.poison += 1;
}
{ const _st = stats; stats = function(c){ const s = _st.apply(this, arguments);
  try { if(c && c.sfGift && s && s.dmg > 0 && CARDS[c.key] && CARDS[c.key].sfGift === 'off' && mfxOn() && mcFind('soulforger', 'MCR')){ s.dmg += 2; if(s.dmgMax){ s.dmgMin += 2; s.dmgMax += 2; } } } catch(e){}
  try { if(c && s && mfxOn() && mcAnyCls()){ const h = heroOfCard(c); if(h && h.hero && metaNodes(h).length) mcStats(h, c, s); } } catch(e){ console.error(e); }
  return s; }; }

/* Nightblade MCR: playCardInner loescht Invisible vor den Treffern, deshalb den Stand davor merken */
{ const _pi = playCardInner; playCardInner = async function(h){ const nb = h && h.spec === 'assassin'; if(nb) h._mcInv = !!h.status.invis;
    try { return await _pi.apply(this, arguments); } finally { if(nb) delete h._mcInv; } }; }

/* ---------- Schaden pro Treffer: krHit ---------- */
{ const _kh = krHit; krHit = function(h, s, t, K, amount){
  try { if(K && (K.atk || K.dmgc) && mcOn(h) && mcAnyCls()){ const sp = h.spec;
    if(sp === 'druid' && metaHas(h, 'MCR') && h.m2 && h.m2.spirit === 'wolf' && t && t.status && t.status.weak) amount += 1;
    if(sp === 'assassin' && metaHas(h, 'MCR') && (h.status.invis || h._mcInv)) amount += 3;   // pro Treffer (Nutzer 22.12.)
    if(sp === 'acolyte' && metaHas(h, 'MCR')) amount += (h.corruption || 0) >= 100 ? 2 : (h.corruption || 0) >= 50 ? 1 : 0;
    if(sp === 'drunkmaster' && t && !t.hero){
      if(metaHas(h, 'MCR')){ t.mcHit = t.mcHit || {}; if(t.mcHit[h.id] === S.round || t.mcHitR === S.round) amount += 1; t.mcHit[h.id] = S.round; }
      if(!PREVIEW && (metaHas(h, 'VC') || metaHas(h, 'SCR'))){ if(h.mcHn && h.mcHn.r === S.round && h.mcHn.f === S.fight) h.mcHn.n++; else h.mcHn = {f:S.fight, r:S.round, n:1};
        if(h.mcHn.n % 5 === 0){ if(metaHas(h, 'VC')) gainBlock(h, 2, true); if(metaHas(h, 'SCR')){ const l = mcLowest(); if(l) gainBlock(l, 2, true); } } } } } } catch(e){ console.error(e); }
  const gc = !PREVIEW && h && h.spec === 'gladiator' && K && !K.gcUsed ? h.status.gcounter || 0 : 0;
  let out = _kh.apply(this, [h, s, t, K, amount]);
  try { if(gc >= 10 && K.gcUsed && mcHas(h, 'SCR')) for(const u of living()) if(u !== h) gainBlock(u, Math.floor(gc / 10)); } catch(e){ console.error(e); }   // Gladiator SCR (31.12. Nutzer): 1 Block je 10 Counterstrike
  try { if(K && (K.atk || K.dmgc) && h && h.spec === 'barbarian' && mcOn(h) && metaHas(h, 'MCR')) out += krLo(h, 25) ? 2 : krLo(h, 50) ? 1 : 0; } catch(e){}   // nach dem Crit: genau +1 / +2
  return out; }; }

/* ---------- Reduktionen (Deadeye SCR, Dreamweaver SCR, Plaguedoctor VC/SCR): gleiche Zahl in Kampf und Vorschau ---------- */
let MC_INC_E = null;
function mcRed(e){ let n = 0;
  try { if(e && e.status && !e.hero && mfxOn() && mcAnyCls()){ if((e.status.mark || 0) >= 10 && mcFind('deadeye', 'SCR')) n++; if((e.status.dream || 0) >= 4 && mcFind('dreamweaver', 'SCR')) n++; } } catch(x){}
  return n; }
const mcPrevRed = (h, v) => { try { return v > 0 ? Math.max(0, v - mcRed(MC_INC_E)) : v; } catch(e){ return v; } };
function mcPoisonTick(t, v){ try { if(t && t.hero && v > 0 && mfxOn() && mcAnyCls()){
  if(t.spec === 'deathbringer' && mcHas(t, 'VC')) return Math.max(0, v - 1);
  if(t.spec !== 'deathbringer' && mcFind('deathbringer', 'SCR')) return Math.max(1, v - 1); } } catch(e){} return v; }

/* ---------- dealDamage: voll geblockt (Thornwarden), Barbar unter 25 %, Pop Idol Cheer ---------- */
{ const _dd = dealDamage; dealDamage = function(t, amount){
  let ctx = null;
  try { const a = S.actor; if(t && t.hero && a && !a.hero && !S.dotTick && !S._thornHit && amount > 0 && mfxOn() && mcAnyCls()) amount = Math.max(0, amount - mcRed(a)); } catch(e){}
  try { const a = S.actor; if(t && t.hero && !PREVIEW && a && !a.hero && !S.dotTick && !S._thornHit && amount > 0 && mfxOn() && mcAnyCls() && metaNodes(t).length){
    ctx = {b0:t.block, hp0:t.hp, ch0:t.spec === 'popidol' && t.sg ? t.sg.cheer : 0}; } } catch(e){}
  const r = _dd.call(this, t, amount);
  try { if(!PREVIEW && t && !t.hero && S.actor && S.actor.hero && amount > 0 && !S.dotTick) t.mcHitR = S.round; } catch(e){}   // Drunk Master MCR: von irgendeinem Helden getroffen
  try { if(ctx && !t.dead){
    if(t.spec === 'templar' && metaHas(t, 'VC') && r === 0 && t.block < ctx.b0) heal(t, 1);
    if(t.spec === 'barbarian' && metaHas(t, 'VC') && t.hp > 0 && ctx.hp0 * 4 >= t.maxHp && t.hp * 4 < t.maxHp && t.mcVc !== mcFight()){ t.mcVc = mcFight(); floatText(t, 'Bloodied!', 'blk'); gainBlock(t, 5); }
    if(t.spec === 'popidol' && metaHas(t, 'VC') && r > 0 && t.sg && t.sg.cheer < ctx.ch0 && !(t.status.sgShowGo) && !sgInSpotMain(t)){ t.sg.cheer = Math.max(t.sg.cheer, ctx.ch0 - 3); updateUnit(t); } } } catch(e){ console.error(e); }
  return r; }; }

/* ---------- Kill: Nightblade ---------- */
{ const _ke = killEnemy; killEnemy = function(e){ const was = !!(e && e.dead), r = _ke.apply(this, arguments);
  try { const a = S.actor || (e && e.mcBlKill && S.heroes[e.mcBlKill]); if(e) delete e.mcBlKill; if(!PREVIEW && e && e.dead && !was && !e.minionFlee && a && a.hero && !a.dead && a.spec === 'assassin' && mcOn(a)){
    if(metaHas(a, 'VC')) heal(a, 5);
    if(metaHas(a, 'SCR')){ const L = living().filter(u => !u.dead), mn = Math.min(...L.map(u => u.hand.length)), T = L.filter(u => u.hand.length === mn); const w = T.length > 1 ? pick(T) : T[0]; if(w) drawCards(w, 1); } } } catch(x){ console.error(x); }
  return r; }; }

/* Bleed gehoert dem Helden mit den meisten aufgetragenen Stapeln (31.12.: Kill durch den eigenen Bleed zaehlt fuer die Nightblade-Talente) */
{ const _as = applyStatus; applyStatus = function(u, key, n){ const r = _as.apply(this, arguments);
  try { if(key === 'bleed' && n > 0 && u && !u.hero && S.actor && S.actor.hero && mfxOn()){ u.mcBl = u.mcBl || {}; u.mcBl[S.actor.id] = (u.mcBl[S.actor.id] || 0) + n; } } catch(e){} return r; }; }
{ const _bt = krBleedTick; krBleedTick = function(u){ const r = _bt.apply(this, arguments);
  try { if(u && !u.hero && u.mcBl){ if(r && u.hp <= 0){ const L = Object.entries(u.mcBl).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)); if(L[0]) u.mcBlKill = L[0][0]; } if(!(u.status && u.status.bleed)) delete u.mcBl; } } catch(e){} return r; }; }

/* ---------- Runde / Zug ---------- */
{ const _rs = evRoundStart; evRoundStart = function(h){ const r = _rs.apply(this, arguments);
  try { if(S.round === 1 && !PREVIEW && mcOn(h) && !h.dead){
    if(h.spec === 'thief' && metaHas(h, 'VC')){ const b = Math.min(5, Math.floor((h.gold || 0) / 50)); if(b > 0) gainBlock(h, b); }
    if(h.spec === 'soulforger' && metaHas(h, 'VC')){ gainBlock(h, 10); sfPrepare(h.id, {block:5}); }   // 01.01.2027 Nutzer: 10 Block in Runde 1, 5 vorbereiteter Block fuer Runde 2 (vorher: eigenes Passiv auf sich selbst +2)
    } } catch(e){ console.error(e); }
  return r; }; }
/* Pop Idol SCR: erst nach krTurnStart, dort bekommt der vorderste Verbuendete das Spotlight (31.12.: in evRoundStart war es noch leer) */
{ const _ks = krTurnStart; krTurnStart = function(h){ const r = _ks.apply(this, arguments);
  try { if(S.round === 1 && !PREVIEW && h && h.spec === 'popidol' && !h.dead && mcHas(h, 'SCR') && h.mcSpot !== mcFight()){ h.mcSpot = mcFight(); for(const u of sgSpotAll()) if(u !== h && !u.dead) gainBlock(u, 3); } } catch(e){ console.error(e); }
  return r; }; }
{ const _pt = plTurnStart; plTurnStart = function(h){ const r = _pt.apply(this, arguments);
  try { if(!PREVIEW && h && h.spec === 'templar' && !h.dead && mcHas(h, 'MCR')) applyStatus(h, 'thorns', 1); } catch(e){} return r; }; }
{ const _pl = plCounter; plCounter = function(h){ let b0 = 0;
  try { if(h && h.spec === 'gladiator' && !h.dead && !PREVIEW && mcHas(h, 'VC')) b0 = h.block || 0; } catch(e){}
  const r = _pl.apply(this, arguments);
  try { if(b0 > 0) h.gmBwkKeep = Math.min(b0, (h.gmBwkKeep || 0) + 2);   // addiert sich mit Steadfast
  } catch(e){}
  return r; }; }
{ const _fs = krFightStart; krFightStart = function(h){ const r = _fs.apply(this, arguments);
  try { if(h && h.spec === 'popidol' && mcHas(h, 'MCR') && !PREVIEW) sgIdolCheer(h, 2); } catch(e){} return r; }; }

/* ---------- Block durch Karten: Thornwarden SCR (jeder Held, auch er selbst) ---------- */
{ const _gb = gainBlock; gainBlock = function(u, amount, fromCard){
  let heal1 = false;
  try { const a = S.actor; if(fromCard && amount > 0 && u && u.hero && a && a.hero && mfxOn() && mcAnyCls()){
    if(a.spec === 'templar' && mcHas(a, 'SCR') && !PREVIEW) heal1 = true; } } catch(e){}
  const r = _gb.apply(this, arguments);
  try { if(heal1 && !u.dead) heal(u, 1); } catch(e){}
  return r; }; }

/* ---------- Heilung: Celestial (VC, SCR), Druid Deer (SCR) ---------- */
{ const _mh = m2Heal; m2Heal = function(h, t, n){
  try { if(h && t && t.hero && n > 0 && mfxOn() && mcAnyCls()){
    if(h.spec === 'celestial' && mcHas(h, 'SCR')){ const p = t.hp / t.maxHp; n += p < 0.25 ? 2 : p < 0.5 ? 1 : 0; }
    if(h.spec === 'druid' && mcHas(h, 'SCR') && h.m2 && h.m2.spirit === 'deer' && t.hp < t.maxHp / 2) n += 1; } } catch(e){}
  const r = _mh.call(this, h, t, n);
  try { if(h && t === h && h.spec === 'celestial' && !PREVIEW && !h.dead && mcHas(h, 'VC')){
    const k = HERO_DEBUFF_KEYS.find(x => (h.status[x] || 0) > 0); if(k){ h.status[k]--; if(!h.status[k]) delete h.status[k]; floatText(h, 'Cleansed', 'heal-f'); updateUnit(h); } } } catch(e){}
  return r; }; }
/* Druid Bear SCR: 4 statt 3 Schaden pro Runde ignorieren */
{ const _bl = m2BearLeft; m2BearLeft = function(t){ let r = _bl.apply(this, arguments);
  try { if(t && t.hero && mfxOn() && living().some(x => x.spec === 'druid' && x.m2 && x.m2.spirit === 'bear' && mcHas(x, 'SCR'))) r = Math.max(0, 4 - (t.m2bearUsed || 0)); } catch(e){}
  return r; }; }
/* Druid VC: Spirit wechseln gibt 2 Block */
{ const _ss = m2SetSpirit; m2SetSpirit = function(h, k){ const was = h && h.m2 ? h.m2.spirit : null, r = _ss.apply(this, arguments);
  try { if(!PREVIEW && h && h.spec === 'druid' && h.m2 && was && h.m2.spirit !== was && inCombat() && mcHas(h, 'VC')) gainBlock(h, 2); } catch(e){} return r; }; }
/* Celestial SCR im Wrath: der Heilbonus wird zu Schaden (Regel 10a), Bedingung am Gegner: unter 50 % HP +1, unter 25 % +2 (Stufen, nicht addiert) */
const mcCelBon = (h, t) => { try { if(h && h.spec === 'celestial' && t && !t.hero && mfxOn() && mcAnyCls() && mcHas(h, 'SCR')){ const p = t.hp / t.maxHp; return p < 0.25 ? 2 : p < 0.5 ? 1 : 0; } } catch(e){} return 0; };
{ const _p = m2Pre; m2Pre = function(h, c, s, d, target, recipient){
    const MX = _p.apply(this, arguments);
    try { if(d.cel && s.wrathConv && s.dmg > 0 && !s.aoe){ const b = mcCelBon(h, target); if(b){ s.dmg += b; CEL_BON = (CEL_BON || 0) + b; } } } catch(e){}
    return MX; }; }
/* Area (Wrath): Bonus pro getroffenem Gegner nach dessen HP (vor dem Wrath-Aufschlag, gleicher Pfad fuer Vorschau und Treffer) */
{ const _hp = m2HitPct; m2HitPct = function(h, s, t, MX, k, amount){ let r = _hp.apply(this, arguments);
    try { if(s && s.wrathConv && s.aoe && s.dmg > 0 && amount > 0){ const d = CARDS[(s.key || '')]; r += mcCelBon(h, t); } } catch(e){}
    return r; }; }
{ const _pp = m2Post; m2Post = async function(h, c, s, d, MX, target, recipient){
    const tg = target && !target.hero ? target : null, n0 = tg ? (tg.m2dot || []).length : 0, b = s && s.wrathConv ? mcCelBon(h, tg) : 0;
    const r = await _pp.apply(this, arguments);
    try { if(b && tg) { for(const q of (tg.m2dot || []).slice(n0)) if(q.by === h.id) q.n += b; m2DotStatus(tg); } } catch(e){}
    return r; }; }
/* Celestial MCR: Wrath +60 % statt +50 % */
{ const _w = celWrathMul; celWrathMul = function(h, v){ const r = _w.apply(this, arguments);
  try { if(h && h.hero && h.spec === 'celestial' && v > 0 && mcHas(h, 'MCR') && r !== v){ const M = 1.6, bon = typeof CEL_BON !== 'undefined' ? CEL_BON : 0;
    return bon > 0 && v > bon ? Math.round((v - bon) * M) + Math.round(bon * M) : Math.round(v * M); } } catch(e){}
  return r; }; }

/* ---------- Thief: Gold nach Kampf, Block klauen ---------- */
{ const _av = evAfterVictory; evAfterVictory = function(){ const r = _av.apply(this, arguments);
  try { if(!PREVIEW && mfxOn() && S.phase === 'post') for(const h of heroList()){ const p = S.post[h.id];
    if(h.spec === 'thief' && p && !p.fell && mcHas(h, 'MCR') && h.mcGold !== S.fight){ h.mcGold = S.fight; h.gold += 5; p.gold = (p.gold || 0) + 5; } } } catch(e){ console.error(e); }
  return r; }; }
{ const _sb = c3StealBuff; c3StealBuff = function(h, t, maxN){ const bl = t && t.block || 0, r = _sb.apply(this, arguments);
  try { if(r && h && h.spec === 'thief' && !PREVIEW && mcHas(h, 'SCR') && bl > 0 && t && !t.hero){ const v = Math.min(5, t.block || 0); if(v > 0){ t.block -= v; if(t.block < 0) t.block = 0; updateUnit(t); gainBlock(h, v); } } } catch(e){}
  return r; }; }

/* ---------- Plaguedoctor: Gift auf Helden ---------- */
{ const _lh = loseHP; loseHP = function(t, amount, cls){ if(cls === 'poison-f') amount = mcPoisonTick(t, amount); return _lh.call(this, t, amount, cls); }; }

/* Stormweaver: jede gespielte Karte, auch Spark Arrows aus Arc Flood (swPlaySparks in storm.js, laeuft nicht ueber playCard) */
window.mcSwPlayed = (h, c) => { if(PREVIEW || !h || h.dead || !mcOn(h)) return;
  if(c.key === 'sparkarrow'){ if(metaHas(h, 'VC')) gainBlock(h, 1); if(metaHas(h, 'MCR')) swCloudAdd(h, 1); }
  if(metaHas(h, 'SCR')){ if(h.mcCt && h.mcCt.r === S.round) h.mcCt.n++; else h.mcCt = {r:S.round, n:1};
    if(h.mcCt.n % 3 === 0){ const l = mcLowest(); if(l) gainBlock(l, 1); } } };
/* ---------- playCard: Elemental VC, Stormweaver, Rift Architect ---------- */
{ const _pc = playCard; playCard = async function(h, i, target){
  let c = null, pre = null;
  try { if(!PREVIEW && mcOn(h) && mcAnyCls()){ c = h.hand[i]; pre = {dbl:h.m2 ? h.m2.dbl : 0}; } } catch(e){}
  const r = await _pc.apply(this, arguments);
  try { if(pre && c && !h.dead && !h.hand.includes(c)){
    if(h.spec === 'elemental' && metaHas(h, 'VC') && !pre.dbl && h.m2 && h.m2.dbl) gainBlock(h, 3);
    if(h.spec === 'stormweaver') mcSwPlayed(h, c);
    if(h.spec === 'rift' && c.key === 'ra_runeforge' && metaHas(h, 'SCR')) for(const u of living()) heal(u, 1); } } catch(e){ console.error(e); }
  return r; }; }

/* ---------- Knockout Champion ---------- */
{ const _kp = knockoutPunch; knockoutPunch = async function(h){
  const on = h && h.spec === 'knockout' && mcHas(h, 'VC'), p0 = PUNCH_HEAL; if(on) PUNCH_HEAL = 0.15;
  try { await _kp.apply(this, arguments); } finally { PUNCH_HEAL = p0; }
  try { if(!PREVIEW && h && h.spec === 'knockout' && !h.dead && mcHas(h, 'SCR')) for(const u of living()) if(u !== h) gainBlock(u, 3); } catch(e){} }; }
{ const _pp = koPunchPlan; koPunchPlan = function(h, hi){ const on = h && h.spec === 'knockout' && mfxOn() && mcHas(h, 'VC'), p0 = PUNCH_HEAL; if(on) PUNCH_HEAL = 0.15;
  try { return _pp.apply(this, arguments); } finally { PUNCH_HEAL = p0; } }; }

/* ---------- Street Fighter ---------- */
window.mcPayback = (h, n) => { try { if(n > 0 && !PREVIEW && h && h.spec === 'nightfighter' && !h.dead && mcHas(h, 'VC')) gainBlock(h, Math.min(5, n)); } catch(e){} };   // Payback durch Karten und Edelsteine
{ const _as = applyStatus; applyStatus = function(u, key, n){ const r = _as.apply(this, arguments); if(key === 'payback' && u && u.hero) mcPayback(u, n); return r; }; }
{ const _co = cashOwed; cashOwed = function(h, t){ const n = _co.apply(this, arguments);
  try { if(n > 0 && !PREVIEW && mfxOn()){
    const vc = heroList().filter(x => x.spec === 'nightfighter' && !x.dead && mcHas(x, 'VC'));
    for(const x of vc) gainBlock(x, Math.min(5, n));
    if(mcFind('nightfighter', 'SCR')){ const extra = Math.floor(n * 0.6) - Math.floor(n / 2); if(extra > 0) for(const x of living()) gainBlock(x, extra); } } } catch(e){ console.error(e); }
  return n; }; }

/* ---------- Soulbinder ---------- */
{ const _cc = cwOnComplete; cwOnComplete = function(e, h, c){ const r = _cc.apply(this, arguments);
  try { const by = e && S.heroes[e.by]; if(!PREVIEW && by && !by.dead && by.spec === 'chainweaver' && mcOn(by)){ if(metaHas(by, 'VC')) gainBlock(by, 2); if(metaHas(by, 'MCR')) applyStatus(by, 'strength', 1); } } catch(x){ console.error(x); }
  return r; }; }
{ const _mh = window.cwMendHeal; if(typeof _mh === 'function') window.cwMendHeal = function(h){ let v = _mh.apply(this, arguments); try { if(h && h.spec === 'chainweaver' && mcHas(h, 'SCR')) v += 1; } catch(e){} return v; }; }
/* Bonus je Imprint genau einmal (r.mcb[t] = wirklich addierter Wert). rbRaw(i) = Wert ohne Bonus, fuer Karten, die ein Imprint uebertragen */
window.rbRaw = i => i ? i.v - ((i.mcb && i.mcb[i.t]) || 0) : 0;
{ const _rg = rbGive; rbGive = function(c, t, o){ let cur = null, b0 = 0;
  try { const m = c && S.rbImp && S.rbImp[c.id], x = m && RBI[t] && m[RBI[t].slot]; if(x && x.t === t && x.mcb && x.mcb[t]){ cur = x; b0 = x.mcb[t]; x.v -= b0; delete x.mcb; } } catch(e){}
  const r = _rg.apply(this, arguments); if(!r && cur){ cur.v += b0; cur.mcb = {[t]:b0}; }
  try { if(r && mfxOn()){ const by = o && o.by != null && S.heroes[o.by] ? S.heroes[o.by] : heroList().find(x => x.spec === 'runebinder'), id = {fortify:'VC', edge:'MCR', mending:'SCR'}[t];
    if(id && by && by.spec === 'runebinder' && mcHas(by, id) && !(r.mcb && r.mcb[t])){ const v = Math.min(RBI[t].max || 99, r.v + 1); if(v > r.v) r.mcb = {[t]:v - r.v}; r.v = v; } } } catch(e){ console.error(e); }
  return r; }; }
{ const _pp = window.sfPassivePost; window.sfPassivePost = function(s, t, m){ if(typeof _pp === 'function') _pp.apply(this, arguments);
  try { if(!PREVIEW && s && mcOn(s) && s.spec === 'soulforger'){ if(m && m.inDanger && metaHas(s, 'SCR')){ const pa = S.actor; S.actor = s; try { gainBlock(t, 1); } finally { S.actor = pa; } } } } catch(e){ console.error(e); } }; }

/* ---------- Eldritch ---------- */
{ const _cm = corruptMind; corruptMind = function(h){ const r = _cm.apply(this, arguments); try { if(!PREVIEW && h && h.spec === 'acolyte' && mcHas(h, 'VC')) gainBlock(h, 5); } catch(e){} return r; }; }
{ const _td = transformDraw; transformDraw = function(h, before){ const n = h && h.spec === 'acolyte' && !h.dead && inCombat() && corruptStage(h) !== before, r = _td.apply(this, arguments);
  try { if(n && !PREVIEW && mcHas(h, 'SCR')) heal(h, 5); } catch(e){} return r; }; }
{ const _nm = nightmare; nightmare = function(e){
  const live = !!(e && !e.dead);
  try { if(live && mfxOn() && mcFind('dreamweaver', 'MCR') && typeof NIGHTMARE_PCT !== 'undefined'){
    const base = e.maxHp * (e.boss ? NIGHTMARE_BOSS_PCT : NIGHTMARE_PCT) * c3DEMult() * (e.nmBoost || 1); if(base > 0) e.nmBoost = (e.nmBoost || 1) * (base + 3) / base; } } catch(x){}
  const r = _nm.apply(this, arguments);
  try { if(live && !PREVIEW && mfxOn()){ const d = mcFind('dreamweaver', 'VC'); if(d) gainBlock(d, 4); } } catch(x){}
  return r; }; }
{ const _sv = summonServant; summonServant = function(h, key, o){ const n = _sv.apply(this, arguments);
  try { if(n && h && h.spec === 'tidecaller' && mcOn(h)){ if(key === 'guardian' && metaHas(h, 'VC') && n.blk) n.blk += 2; if(key === 'healer' && metaHas(h, 'SCR')) n.atk += 1; } } catch(e){}
  return n; }; }
{ const _tx = svTextPv; svTextPv = function(key){ const t = _tx.apply(this, arguments), n = key === 'guardian' ? 2 : key === 'healer' ? 1 : 0;   // Kartentext zeigt dieselbe Zahl
  try { if(n && mfxOn() && mcFind('tidecaller', key === 'guardian' ? 'VC' : 'SCR')) return t.replace(/<b[^>]*>(\d+)<\/b>/, (m, v) => `<b class="up">${+v + n}</b>`); } catch(e){} return t; }; }
{ const _ff = m2FightStart; m2FightStart = function(h){ const r = _ff.apply(this, arguments);
  try { if(h && h.spec === 'tidecaller' && !PREVIEW && mcHas(h, 'MCR')){ h.status.depth = Math.max(h.status.depth || 0, 4); updateUnit(h); } } catch(e){} return r; }; }

/* ---------- Singer ---------- */
{ const _kp = krPost; krPost = async function(h, c, s, d, K){
  let r = null;
  try { if(!PREVIEW && h && h.spec === 'melody' && mcHas(h, 'MCR') && s && s.ax && s.ax.sgCue){ const tgt = K && K.sgTarget, rec = tgt && tgt.hero && !tgt.dead ? tgt : h; r = rec;
    if(!r || r === h || r.spec === 'melody'){ const L = living().filter(u => u !== h && u.spec !== 'melody').sort((a, b) => a.energy - b.energy); r = L[0] || null; } } } catch(e){}
  const out = await _kp.apply(this, arguments);
  try { if(r && !r.dead) applyStatus(r, 'strength', 1); } catch(e){}
  return out; }; }
{ const _sd = sgShutdown; sgShutdown = async function(h){ await _sd.apply(this, arguments); try { if(!PREVIEW && h && h.spec === 'dissrapper' && !h.dead && mcHas(h, 'VC')) gainBlock(h, 5); } catch(e){} }; }
{ const _tu = sgTumult; sgTumult = async function(h){ const on = h && h.spec === 'dissrapper' && mcHas(h, 'MCR'); if(on) h.mcTum = 1; try { return await _tu.apply(this, arguments); } finally { if(on) delete h.mcTum; } }; }
{ const _sk = sgStrike; sgStrike = function(a, e, amount, o){ try { if(o && o.credit && o.credit.mcTum && o.buffs) amount += 1; } catch(x){} return _sk.call(this, a, e, amount, o); }; }
{ const _ov = sgOvation; sgOvation = async function(h){ await _ov.apply(this, arguments);
  try { if(!PREVIEW && h && h.spec === 'dissrapper' && mcHas(h, 'SCR')) for(const x of living()){ const x2 = Math.round((x.maxHp - x.hp) * 0.35) - Math.round((x.maxHp - x.hp) * 0.3); if(x2 > 0) gainBlock(x, x2, true); } } catch(e){} }; }

/* ---------- Crafting (CCR): 1 Startkarte bekommt einen passenden Uncommon-Gem (Tier 2), der auf ihr wirkt (Regel 13) ---------- */
const mcSig = c => { try { const s = stats(c); return JSON.stringify(s, (k, v) => typeof v === 'function' ? undefined : v); } catch(e){ return ''; } };
function mcCraftGem(h){
  const pre = c => !c.tmp && !cardD(c).punchCard && !cardD(c).noRemove;
  const spec = (SPEC_GEMS[h.spec] || []).filter(k => GEM_TYPES[k] && gemFits(k, 2));
  const gen = GEM_ORDER.filter(k => gemFits(k, 2) && !spec.includes(k));
  const pairs = [[], []];
  for(const c of h.deck){ if(!pre(c)) continue; c.gems = c.gems || []; const base = mcSig(c);
    [spec, gen].forEach((L, ix) => { for(const t of L){ const g = {id:-1, type:t, tier:2, fleeting:false};
      let ok = false; try { ok = canSocket(c, g) === ''; } catch(e){}
      if(!ok) continue; c.gems.push(g); const sig = mcSig(c); c.gems.pop(); if(sig && sig !== base) pairs[ix].push([c, t]); } }); }
  const L = pairs[0].length ? pairs[0] : pairs[1]; if(!L.length) return null;
  const [c, t] = pick(L); const g = {id:uid++, type:t, tier:2, fleeting:false}; c.gems.push(g); return {card:c, gem:g};
}
{ const _rn = mfxStartRng; mfxStartRng = function(){ const r = _rn.apply(this, arguments);
  try { for(const id of S.party){ const h = S.heroes[id]; if(h && mcOn(h) && metaHas(h, 'CCR')){ mcCraftGem(h); updateUnit(h); } } } catch(e){ console.error(e); }
  return r; }; }

/* ---------- Tooltip am Klassenknoten: gelbe Hover-Begriffe ---------- */
(function(){ try { const st = document.createElement('style'); st.textContent = '.tipBub .kwy,.mu-tip .kwy{color:#ffe08a;font-weight:700}'; document.head.appendChild(st); } catch(e){} })();
if(typeof muTipHtml === 'function'){ const _mt = muTipHtml; muTipHtml = function(spec, id){ let h = _mt.apply(this, arguments);
  try { const n = META_TREE[id]; if(n && n.kind === 'c'){ const t = metaText(spec, id); if(t && t.desc){ const e = muEsc(t.desc); h = h.replace('<div>' + e + '</div>', '<div>' + hsPassiveColor(e) + '</div>'); } } } catch(e){}
  return h; }; }

/* ---------- 31.12.: Gaze into the Abyss: die Rueckverwandlung ist auch eine Verwandlung (Acolyte SCR) ---------- */
{ const _rg = restoreGaze; restoreGaze = function(h){ const on = h && h.spec === 'acolyte' && h.corrRestore != null && !h.dead && !PREVIEW && mcHas(h, 'SCR'), v = on ? corruptStage(h) : 0, r = _rg.apply(this, arguments);
  try { if(on && corruptStage(h) !== v) heal(h, 5); } catch(e){} return r; }; }
/* ---------- Glossar: Zahlen folgen den Talenten (Mark 40 statt 30, Counterstrike 40 % statt 33 %) ---------- */
try { const live = (g, fn) => { if(!g) return; let t = g[2]; Object.defineProperty(g, 2, {configurable:true, enumerable:true, get:() => { try { return fn(t); } catch(e){ return t; } }, set:v => { t = v; }}); };
  for(const g of GLOSS_STATUS){ if(g[1] === 'Detonate' || g[1] === 'Mark (Archer)') live(g, t => MARK_CAP === 30 ? t : t.replace(/\b30\b/g, MARK_CAP)); if(g[1] === 'Counterstrike (Gladiator)') live(g, t => mfxOn() && mcFind('gladiator', 'MCR') ? t.replace('33%', '40%') : t); } } catch(e){ console.warn('mc gloss', e); }
