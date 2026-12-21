/* ===== Achievements Nr. 62-110 (08.12.): Klassen (Subklassen-Mechaniken) + Geheime, Agent B =====
   Nur beobachtend: Huellen rufen das Original immer unveraendert auf, lesen nur, schreiben nur in ACHB (eigener Speicher, je Kampf/Run zurueckgesetzt),
   nutzen nie rng(), laufen nie in PREVIEW/FASTFWD/Bot-Sims (achOff). Koop: Helden-Bedingungen zaehlen nur eigene Helden (mine).
   Eigene Ereignisse (achEmit): bSweep (Zustands-Pruefung, gebuendelt nach Aktionen/Rundenbeginn/UI-Refresh), bTemplar, bGlad, bSpirit, bCull, bNightmare, bDice, bDiss,
   bSummon, bDjinn, bJam. Basis-Ereignisse: cardPlayed, damageDealt, enemyKilled, fightWon, bossWon, runEnd, cardSeen, runStart, fightStart.
   Abweichungen von den Spielbegriffen siehe Bericht (Gladiator ohne "Crowd" -> Counterstrike; Acolyte ohne "Void" -> Corruption; Storm: 5 verschiedene Gegner;
   Melody: alle 3 Melodien; Drunk: Poison + Burn). Kein `reward` (Belohnungen kommen spaeter). */
{ // eigener Block: keine globalen Namen
const ACHB = {fid:0, round:-1, hb:{}, el:{}, sp:{}, sc:{}, cw:{}, wr:new Set(), sd:{}, bs:{}, trap:{}, lr:{}, dr:{}, nm:{}, mel:{}, diss:{}, spot:{}, spotSeen:new Set(),
  atk:false, playing:{}, corr:{}, dice:{}, dirty:false, nextT:0, seeded:false};
const bOn = () => { try { return ACH_DEFS.length > 0 && !achOff(); } catch(e){ return false; } };
const mineH = h => { try { return mine(h.id); } catch(e){ return true; } };
const bKey = () => ACHB.fid + ':' + ((typeof S !== 'undefined' && S.round) | 0);
/* Zaehler je Held und Runde (ein Objekt je Held, wird beim Rundenwechsel frisch angelegt, also nie wachsend) */
function bRnd(map, id){ const k = bKey(); let o = map[id]; if(!o || o.k !== k) o = map[id] = {k, n:0, heal:0, block:0, set:null}; return o; }
function bSnap(){ const by = {}, all = [];
  for(const h of heroList()){ all.push(h); if(h.dead || !mineH(h)) continue; (by[h.spec] = by[h.spec] || []).push(h); }
  return {by, all, en:alive()}; }
function bSweepNow(){ try { if(bOn() && S.runActive !== false) achEmit('bSweep', bSnap()); } catch(e){} }
function bDirty(){ if(ACHB.dirty) return; ACHB.dirty = true; setTimeout(() => { ACHB.dirty = false; bSweepNow(); }, 0); }
function bReset(){ ACHB.fid++; ACHB.hb = {}; ACHB.el = {}; ACHB.sp = {}; ACHB.sc = {}; ACHB.cw = {}; ACHB.wr = new Set(); ACHB.sd = {}; ACHB.bs = {}; ACHB.trap = {}; ACHB.lr = {}; ACHB.dr = {};
  ACHB.nm = {}; ACHB.mel = {}; ACHB.diss = {}; ACHB.spot = {}; ACHB.spotSeen = new Set(); ACHB.atk = false; ACHB.playing = {}; }
const bPlaying = h => { const L = h && ACHB.playing[h.id]; return L && L.length ? L[L.length - 1] : null; };
const bIsDot = () => { try { return !!(S.dotTick || S._thornHit); } catch(e){ return false; } };
/* Karten-Liste fuer "Seen It All": alle normalen Karten spielbarer Klassen (mit Seltenheit, ohne Token/noPool/crafted/tmp/custom, ohne Fluch, ohne gesperrte Klassen/Subklassen) */
let bCardsCache = null;
function bCardList(){
  if(bCardsCache) return bCardsCache;
  try { const locked = new Set(), lockedCls = new Set();
    for(const c in SPECS){ const L = SPECS[c]; if(L.length && L.every(s => s.locked)) lockedCls.add(c); for(const s of L) if(s.locked) locked.add(s.id); }
    bCardsCache = achListCards().filter(k => { const d = CARDS[k]; return d && d.type !== 'curse' && !locked.has(d.spec) && !lockedCls.has(d.char); });
  } catch(e){ bCardsCache = []; }
  return bCardsCache;
}

/* ---------- Hilfs-Huellen (beobachtend) ---------- */
{ const _sf = startFight; startFight = function(){ try { if(bOn()) bReset(); } catch(e){} return _sf.apply(this, arguments); }; }
{ const _sr = startRun; startRun = function(){ try { ACHB.corr = {}; ACHB.dice = {}; } catch(e){} return _sr.apply(this, arguments); }; }
{ const _ex = execute; execute = async function(){ try { return await _ex.apply(this, arguments); } finally { try { if(ACH_DEFS.length) bDirty(); } catch(e){} } }; }
{ const _tt = startTeamTurn; startTeamTurn = async function(){ const r = await _tt.apply(this, arguments); try { if(ACH_DEFS.length) bDirty(); } catch(e){} return r; }; }
{ const _ru = refreshUI; refreshUI = function(){ const r = _ru.apply(this, arguments);
    try { if(ACH_DEFS.length){ const t = performance.now(); if(t >= ACHB.nextT){ ACHB.nextT = t + 400; bSweepNow(); } } } catch(e){} return r; }; }
{ const _em = enterMap; enterMap = function(){ const r = _em.apply(this, arguments); try { if(ACH_DEFS.length) bDirty(); } catch(e){} return r; }; }
const B_WATCH = new Set(['ice', 'thorns', 'poison', 'burn', 'dbVir', 'swCloud', 'raPortal', 'payback', 'paybackNext', 'corruption']);
{ const _as = applyStatus; applyStatus = function(u, key){ const r = _as.apply(this, arguments); try { if(B_WATCH.has(key) && ACH_DEFS.length) bDirty(); } catch(e){} return r; }; }
/* Karte wird gespielt: Schluessel merken (Blink Strike, Watcher's Verdict, Last Resort) */
{ const _pc = playCard; playCard = async function(h, i){
    let key = null, tracked = false;
    try { if(bOn() && h && h.hand && h.hand[i]){ key = h.hand[i].key; (ACHB.playing[h.id] = ACHB.playing[h.id] || []).push(key); tracked = true; } } catch(e){}
    try { return await _pc.apply(this, arguments); }
    finally { try { if(tracked){ const L = ACHB.playing[h.id]; if(L) L.pop();
        if(key === 'ko_lastresort' && h.spec === 'knockout' && !h.dead && h.koLast) h.koLR1 = h.hp === 1;   // Last Resort: HP direkt danach genau 1?
      } } catch(e){} } }; }
/* Knockout: Last Resort laesst die HP bei hoechstens 1; der naechste Counter Punch (mit Last-Resort-Bonus, h.koLast) misst den Erfolg. Kampf gewonnen steht im Check von sp_ko_2 */
{ const _kp = knockoutPunch; knockoutPunch = async function(h){
    const mark = !!(h && h.spec === 'knockout' && h.koLast && h.koLR1);
    const r = await _kp.apply(this, arguments);
    try { if(mark){ h.koLR1 = false; if(!h.dead && bOn() && mineH(h)) ACHB.lr[h.id] = ACHB.fid; } } catch(e){}
    return r; }; }
/* Thornwarden: Heilung + Block pro Runde */
{ const _hl = heal; heal = function(t){ let hp0 = -1;
    try { if(t && t.hero && t.spec === 'templar' && !t.dead && bOn() && mineH(t)) hp0 = t.hp; } catch(e){}
    const r = _hl.apply(this, arguments);
    try { if(hp0 >= 0 && t.hp > hp0){ const o = bRnd(ACHB.hb, t.id); o.heal += t.hp - hp0; if(o.heal >= 30 && o.block >= 30) achEmit('bTemplar', {}); } } catch(e){}
    return r; }; }
{ const _gb = gainBlock; gainBlock = function(u){ let b0 = -1;
    try { if(u && u.hero && u.spec === 'templar' && !u.dead && bOn() && mineH(u)) b0 = u.block; } catch(e){}
    const r = _gb.apply(this, arguments);
    try { if(b0 >= 0 && u.block > b0){ const o = bRnd(ACHB.hb, u.id); o.block += u.block - b0; if(o.heal >= 30 && o.block >= 30) achEmit('bTemplar', {}); } } catch(e){}
    return r; }; }
/* Gladiator: Counterstrike-Bonus (Zugende, plCounterEnd) */
{ const _pl = plCounterEnd; plCounterEnd = function(h){ const r = _pl.apply(this, arguments);
    try { if(h && h.spec === 'gladiator' && !h.dead && (h.status.gcounter || 0) >= 30 && bOn() && mineH(h)) achEmit('bGlad', {}); } catch(e){} return r; }; }
/* Druid: Geister im Kampf */
{ const _ss = m2SetSpirit; m2SetSpirit = function(h){ let pre = null;
    try { if(h && h.spec === 'druid' && h.m2 && bOn() && mineH(h)) pre = h.m2.spirit; } catch(e){}
    const r = _ss.apply(this, arguments);
    try { if(h && h.spec === 'druid' && h.m2 && bOn() && mineH(h)){ const s = ACHB.sp[h.id] = ACHB.sp[h.id] || new Set(); if(pre) s.add(pre); if(h.m2.spirit) s.add(h.m2.spirit); if(s.size >= 5) achEmit('bSpirit', {}); } } catch(e){}
    return r; }; }
/* Celestial: Wrath betreten */
{ const _ew = m2EnterWrath; m2EnterWrath = function(h){ const r = _ew.apply(this, arguments); try { if(h && h.spec === 'celestial' && bOn()) ACHB.wr.add(h.id); } catch(e){} return r; }; }
/* Thief: Wuerfel, 6er in Folge */
{ const _ta = thRollApply; thRollApply = async function(h){ const r = await _ta.apply(this, arguments);
    try { if(h && h.spec === 'thief' && !h.dead && r && bOn() && mineH(h)){ ACHB.dice[h.id] = r.jackpot ? (ACHB.dice[h.id] || 0) + 1 : 0; if(ACHB.dice[h.id] >= 3) achEmit('bDice', {}); } } catch(e){}
    return r; }; }
/* Nightblade: Execute (Cull) */
{ const _ck = cullKill; cullKill = async function(h){ const r = await _ck.apply(this, arguments);
    try { if(r === true && h && h.spec === 'assassin' && bOn() && mineH(h)) achEmit('bCull', {}); } catch(e){} return r; }; }
/* Deadeye: Fallen ausloesen */
{ const _tf = c3TrapsFire; c3TrapsFire = async function(e){ let L = null;
    try { if(bOn()) L = c3TrapPending(e).slice(); } catch(x){}
    const r = await _tf.apply(this, arguments);
    try { if(L && L.length){ let n = 0; for(const t of L){ const h = S.heroes[t.by]; if(h && h.spec === 'deadeye' && mineH(h)) n++; }
        if(n){ ACHB.trap.n = (ACHB.trap.n || 0) + n; if(ACHB.trap.n >= 5) achEmit('bTrap', {}); } } } catch(x){}
    return r; }; }
/* Dreamweaver: Nightmare */
{ const _nm = nightmare; nightmare = function(e){ const was = !!(e && !e.dead); const r = _nm.apply(this, arguments);
    try { if(was && bOn()){ const dw = heroList().some(h => h.spec === 'dreamweaver' && !h.dead && mineH(h)); if(dw){ const o = bRnd(ACHB.nm, 'n'); o.n++; if(o.n >= 3) achEmit('bNightmare', {}); } } } catch(x){}
    return r; }; }
/* Street Fighter: Schuld eintreiben */
{ const _co = cashOwed; cashOwed = function(h){ const n = _co.apply(this, arguments);
    try { if(n >= 30 && bOn() && heroList().some(x => x.spec === 'nightfighter' && !x.dead && mineH(x))) achEmit('bCash', {n}); if(n > 0) bDirty(); } catch(e){}
    return n; }; }
/* Diss Rapper: Ovation, Shutdown, Tumult */
const bDissHit = async (h, k) => { try { if(h && h.spec === 'dissrapper' && bOn() && mineH(h)){ const o = ACHB.diss[h.id] = ACHB.diss[h.id] || {ov:0, sd:0, tu:0}; o[k]++; achEmit('bDiss', {h, o}); } } catch(e){} };
{ const _f = sgOvation; sgOvation = async function(h){ const r = await _f.apply(this, arguments); bDissHit(h, 'ov'); return r; }; }
{ const _f = sgShutdown; sgShutdown = async function(h){ const r = await _f.apply(this, arguments); bDissHit(h, 'sd'); return r; }; }
{ const _f = sgTumult; sgTumult = async function(h){ const r = await _f.apply(this, arguments); bDissHit(h, 'tu'); return r; }; }
/* Tidecaller: Diener beschwoeren */
{ const _sv = summonServant; summonServant = function(){ const r = _sv.apply(this, arguments); try { if(ACH_DEFS.length) bDirty(); } catch(e){} return r; }; }
/* Event Djinn: ohne Wunsch beleidigt weggeschickt */
try { const _dj = EV3_RESOLVE.djinn; if(typeof _dj === 'function') EV3_RESOLVE.djinn = async function(ev, v){ const pre = !!(ev && v === 'stop' && !(ev.made || []).length);
    const r = await _dj.apply(this, arguments); try { if(pre && bOn()) achEmit('bDjinn', {}); } catch(e){} return r; }; } catch(e){}
/* Event Replicator: Overclocked copy klemmt (Original verschwindet) */
try { const _rp = EV3_ACT.replicator; if(typeof _rp === 'function') EV3_ACT.replicator = async function(ev, a, h){ let c = null, over = false;
    try { if(bOn() && a && a.op === 'repCard' && h && h.deck){ const q = ev.pend && ev.pend[h.id] && ev.pend[h.id][0]; over = !!(q && q.kind === 'citRepO'); if(over) c = h.deck.find(x => x.id === a.card) || null; } } catch(e){}
    try { return await _rp.apply(this, arguments); }
    finally { try { if(over && c && !h.deck.includes(c) && mineH(h)) achEmit('bJam', {}); } catch(e){} } }; } catch(e){}

/* ---------- Definitionen ---------- */
const bHero = (d, spec) => d.by[spec] || [];
const bAny = (d, spec, f) => bHero(d, spec).some(f);
const B = (id, name, desc, o) => ACH_DEFS.push(Object.assign({id, cat:'subclasses', name, desc}, o));
const bMyHeroes = (ctx, spec) => ctx.myHeroes().filter(h => h.spec === spec && !h.dead);
/* Corruption liegt am Helden (h.corruption, 0 bis 100), nicht in h.status. Zeitweise Werte durch Gaze/Verwandlung (h.corrRestore = Originalwert) zaehlen nicht. */
const bCor = h => { try { return (h.corrRestore != null ? h.corrRestore : h.corruption) | 0; } catch(e){ return 0; } };

/* Thornwarden (templar) */
B('sp_templar_1', 'Bramble Wall', 'Thornwarden: have 100 Thorns at once.', {on:['bSweep'], check:(e, d) => bAny(d, 'templar', h => (h.status.thorns || 0) >= 100)});
B('sp_templar_2', 'Living Bulwark', 'Thornwarden: heal 30 HP and gain 30 Block in the same turn.', {on:['bTemplar'], check:() => true});
/* Barbarian */
B('sp_barbarian_1', 'On the Edge', 'Barbarian: win a fight with 3 HP or less.', {on:['fightWon'], check:(e, d, ctx) => bMyHeroes(ctx, 'barbarian').some(h => h.hp >= 1 && h.hp <= 3)});
B('sp_barbarian_2', 'Skullsplitter', 'Barbarian: deal 150 damage in a single hit.', {on:['damageDealt'], check:(e, d) => !!(d.mine && d.h && d.h.spec === 'barbarian' && d.amount >= 150 && !bIsDot())});
/* Gladiator: kein "Crowd" im Spiel, Passiv heisst Counterstrike */
B('sp_gladiator_1', 'Crowd Pleaser', 'Gladiator: carry 30 or more Counterstrike damage into a turn.', {on:['bGlad'], check:() => true});
B('sp_gladiator_2', 'Champion of the Arena', 'Gladiator: win the Hard fight in the Arena.', {on:['fightWon'], check:(e, d, ctx) => !!(S.event && S.event.type === 'arena' && S.arena === 'hard' && bMyHeroes(ctx, 'gladiator').length)});
/* Elemental Mage */
B('sp_elemental_1', 'In the Flow', 'Elemental Mage: trigger Elemental Instability 3 turns in a row.', {on:['bSweep'], check:(e, d) => {
  for(const h of bHero(d, 'elemental')){ if(!(h.m2 && h.m2.dblUsed)) continue;
    const o = ACHB.el[h.id] = ACHB.el[h.id] || {f:-1, r:-9, n:0}; if(o.f === ACHB.fid && o.r === S.round) continue;
    o.n = (o.f === ACHB.fid && o.r === S.round - 1) ? o.n + 1 : 1; o.f = ACHB.fid; o.r = S.round; if(o.n >= 3) return true; }
  return false; }});
B('sp_elemental_2', 'Deep Freeze', 'Elemental Mage: freeze 3 enemies at the same time.', {on:['bSweep'], check:(e, d) => bHero(d, 'elemental').length > 0 && d.en.filter(x => x.frozen).length >= 3});
/* Druid */
B('sp_druid_1', 'Call of the Wild', 'Druid: have all 5 spirits in the same fight.', {on:['bSpirit'], check:() => true});
B('sp_druid_2', 'Stampede', 'Druid: play 6 Spirit cards in one turn.', {on:['cardPlayed'], check:(e, d) => { if(!(d.mine && d.h && d.h.spec === 'druid' && CARDS[d.key] && CARDS[d.key].spirit)) return false; return bRnd(ACHB.sc, d.h.id).n++ >= 5; }});
/* Celestial Mage */
B('sp_celestial_1', 'Wrath of Heaven', 'Celestial Mage: deal 100 damage in one turn while in Wrath.', {on:['damageDealt'], check:(e, d) => { const h = d.h; if(!(d.mine && h && h.spec === 'celestial' && h.m2 && h.m2.wrath) || bIsDot()) return false; const o = bRnd(ACHB.cw, h.id); o.n += d.amount; return o.n >= 100; }});
B('sp_celestial_2', 'Grounded Grace', 'Celestial Mage: win a boss fight without entering Wrath.', {on:['bossWon'], check:(e, d, ctx) => bMyHeroes(ctx, 'celestial').some(h => !ACHB.wr.has(h.id))});
/* Thief */
B('sp_thief_1', 'Filthy Rich', 'Thief: hold 500 gold at once.', {on:['bSweep'], check:(e, d) => bAny(d, 'thief', h => h.gold >= 500)});
B('sp_thief_2', 'Loaded Dice', 'Thief: roll a 6 three times in a row.', {on:['bDice'], check:() => true});
/* Nightblade (assassin) */
B('sp_assassin_1', 'Blink and Gone', 'Nightblade: kill 3 enemies in one turn with Blink Strike and its copies.', {on:['enemyKilled'], check:(e, d) => { const h = d.h;
  if(!(d.byMine && h && h.spec === 'assassin' && bPlaying(h) === 'blinkstrike')) return false; return ++bRnd(ACHB.bs, h.id).n >= 3; }});
B('sp_assassin_2', 'Nightblade', 'Nightblade: execute 20 enemies in total.', {goal:20, on:['bCull'], check:() => ({add:1})});
/* Plaguedoctor (deathbringer) */
B('sp_plague_1', 'Pandemic', 'Plaguedoctor: have 10 Poison on 5 enemies at once.', {on:['bSweep'], check:(e, d) => bHero(d, 'deathbringer').length > 0 && d.en.filter(x => (x.status.poison || 0) >= 10).length >= 5});
B('sp_plague_2', 'Plague Incarnate', 'Plaguedoctor: reach 100 Virulence on an enemy.', {on:['bSweep'], check:(e, d) => bHero(d, 'deathbringer').length > 0 && d.en.some(x => (x.status.dbVir || 0) >= 100)});
/* Deadeye */
B('sp_deadeye_1', "Watcher's Judgment", "Deadeye: deal 150 damage with one Watcher's Verdict.", {on:['damageDealt'], check:(e, d) => !!(d.mine && d.h && d.h.spec === 'deadeye' && bPlaying(d.h) === 'de_verdict' && d.amount >= 150 && !bIsDot())});
B('sp_deadeye_2', 'Trapper', 'Deadeye: trigger 5 traps in one fight.', {on:['bTrap'], check:() => true});
/* Stormweaver: "Chain Lightning" ist im Spiel das Spark-Arrow-Passiv; hier: 5 verschiedene Gegner in einem Zug getroffen */
B('sp_storm_1', 'Live Wire', 'Stormweaver: hit 5 different enemies in one turn.', {on:['damageDealt'], check:(e, d) => { const h = d.h; if(!(d.mine && h && h.spec === 'stormweaver' && d.t && !d.t.hero) || bIsDot()) return false;
  const o = bRnd(ACHB.sd, h.id); (o.set = o.set || new Set()).add(d.t.id); return o.set.size >= 5; }});
B('sp_storm_2', 'Gathering Storm', 'Stormweaver: have 50 Thundercloud at once.', {on:['bSweep'], check:(e, d) => bAny(d, 'stormweaver', h => (h.status.swCloud || 0) >= 50)});
/* Rift Architect */
B('sp_rift_1', 'Portal Master', 'Rift Architect: have 5 Portal at once.', {on:['bSweep'], check:(e, d) => bHero(d, 'rift').length > 0 && d.all.some(h => !h.dead && (h.status.raPortal || 0) >= 5)});
B('sp_rift_2', 'Runelord', 'Rift Architect: own a Legendary rune.', {on:['bSweep'], check:(e, d) => bAny(d, 'rift', h => {
  try { return (h.gems || []).some(g => g && g.rune && rfLv(g) >= 4) || (h.deck || []).some(c => (c.rune && rfLv(c.rune) >= 4) || (c.gems || []).some(g => g && g.rune && rfLv(g) >= 4)); } catch(x){ return false; } })});
/* Knockout Champion */
B('sp_ko_1', 'Undisputed', 'Knockout Champion: gain the full +3 Max HP from Counter Punch in one fight.', {on:['bSweep', 'fightWon'], check:(e, d, ctx) => ctx.myHeroes().some(h => h.spec === 'knockout' && !h.dead && h.koHpG && h.koHpG.f === S.fight && h.koHpG.n >= KO_HP_CAP)});
B('sp_ko_2', 'Last Resort', 'Knockout Champion: drop to exactly 1 HP with Last Resort, land the boosted Counter Punch and win the fight.', {on:['fightWon'], check:(e, d, ctx) => bMyHeroes(ctx, 'knockout').some(h => ACHB.lr[h.id] === ACHB.fid)});
/* Drunk Kung Fu Master: "drunk cards" = Karten der Subklasse, "Fire" = Poison */
B('sp_drunk_1', 'One More Round', 'Drunk Kung Fu Master: play 6 of her cards in one turn.', {on:['cardPlayed'], check:(e, d) => { if(!(d.mine && d.h && d.h.spec === 'drunkmaster' && CARDS[d.key] && CARDS[d.key].spec === 'drunkmaster')) return false; return bRnd(ACHB.dr, d.h.id).n++ >= 5; }});
B('sp_drunk_2', 'Firewater', 'Drunk Kung Fu Master: have Poison and Burn on 5 enemies at once.', {on:['bSweep'], check:(e, d) => bHero(d, 'drunkmaster').length > 0 && d.en.filter(x => (x.status.poison || 0) > 0 && (x.status.burn || 0) > 0).length >= 5});
/* Street Fighter at Night (nightfighter) */
B('sp_street_1', 'Debt Collector', 'Street Fighter at Night: collect a debt of 30 or more.', {on:['bCash'], check:() => true});
B('sp_street_2', 'Payback Time', 'Street Fighter at Night: have 50 Payback at once.', {on:['bSweep'], check:(e, d) => bAny(d, 'nightfighter', h => (h.status.payback || 0) + (h.status.paybackNext || 0) >= 50)});
/* Cthulhu: Acolyte (Corruption, kein Void im Spiel), Dreamweaver, Tidecaller */
B('sp_acolyte_1', 'Embrace the Void', "Cthulhu's Acolyte: reach 100 Corruption.", {on:['bSweep'], check:(e, d) => bAny(d, 'acolyte', h => bCor(h) >= 100)});
B('sp_acolyte_2', 'Sound Mind', "Cthulhu's Acolyte: win a run without ever reaching 50 Corruption.", {on:['bSweep', 'runEnd'], check:(e, d, ctx) => {
  const L = e === 'runEnd' ? ctx.myHeroes().filter(h => h.spec === 'acolyte') : (d.by.acolyte || []);
  for(const h of L) ACHB.corr[h.id] = Math.max(ACHB.corr[h.id] || 0, bCor(h));
  if(e !== 'runEnd' || !d.won) return false;
  return L.length > 0 && L.every(h => (ACHB.corr[h.id] || 0) < 50); }});
B('sp_dream_1', 'Night Terrors', "Cthulhu's Dreamweaver: trigger 3 Nightmares in one turn.", {on:['bNightmare'], check:() => true});
B('sp_dream_2', 'Lucid Dreamer', "Cthulhu's Dreamweaver: reach 10 Lucidity.", {on:['bSweep'], check:(e, d) => bHero(d, 'dreamweaver').length > 0 && d.all.some(h => (h.dwLucid || 0) >= 10)});
B('sp_tide_1', 'Leviathan', "Cthulhu's Tidecaller: have a summon with 100 attack.", {on:['bSweep'], check:(e, d) => bAny(d, 'tidecaller', h => servantsOf(h).some(sv => sv.atk >= 100))});
B('sp_tide_2', 'Deep Slumber', "Cthulhu's Tidecaller: have 5 Sleeping Ones summoned at once.", {on:['bSweep'], check:(e, d) => bAny(d, 'tidecaller', h => servantsOf(h).filter(sv => sv.key === 'sleeper').length >= 5)});
/* Melody: Melodien sind im Spiel Melancholy/Drive/Lament; hier: alle drei in einem Kampf gespielt */
B('sp_melody_1', 'Perfect Pitch', 'Melody: perform all 3 Melodies in one fight.', {on:['bSweep'], check:(e, d) => { for(const h of bHero(d, 'melody')){ const s = ACHB.mel[h.id] = ACHB.mel[h.id] || new Set(); for(const m of (h.sgMel || [])) s.add(m); if(s.size >= 3) return true; } return false; }});
B('sp_melody_2', 'Tuned Out', 'Melody: win a boss fight with Headphones active.', {on:['bossWon'], check:(e, d, ctx) => bMyHeroes(ctx, 'melody').some(h => h.sgRun && h.sgRun.head)});
/* Diss Rapper */
B('sp_diss_1', 'Love and Hate', 'Diss Rapper: trigger Ovation and Shutdown in the same fight.', {on:['bDiss'], check:(e, d) => d.o.ov > 0 && d.o.sd > 0});
B('sp_diss_2', 'Riot', 'Diss Rapper: trigger Tumult 3 times in one fight.', {on:['bDiss'], check:(e, d) => d.o.tu >= 3});
/* Pop Idol */
B('sp_pop_1', 'Limelight', 'Pop Idol: keep a Timed Spotlight on a hero for 5 turns.', {on:['bSweep'], check:(e, d) => { if(!bHero(d, 'popidol').length) return false;
  for(const u of d.all){ if(u.dead || !((u.status.sgSpotT || 0) > 0)) continue; const o = ACHB.spot[u.id] = ACHB.spot[u.id] || {r:-9, n:0}; if(o.r === S.round) { if(o.n >= 5) return true; continue; }
    o.n = o.r === S.round - 1 ? o.n + 1 : 1; o.r = S.round; if(o.n >= 5) return true; }
  return false; }});
B('sp_pop_2', 'Guest Star', 'Pop Idol: win a fight with 4 heroes where every hero was in the Spotlight.', {on:['bSweep', 'fightWon'], check:(e, d, ctx) => {
  const mineIdol = ctx.myHeroes().some(h => h.spec === 'popidol' && !h.dead); if(!mineIdol) return false;
  const all = heroList(); if(all.length < 4) return false;   // 08.12. Nutzer: nur ab 4 Helden
  for(const u of all) if(sgInSpot(u)) ACHB.spotSeen.add(u.id);
  return e === 'fightWon' && all.every(u => ACHB.spotSeen.has(u.id)); }});

/* ---------- Geheime ---------- */
const BS = (id, name, desc, o) => ACH_DEFS.push(Object.assign({id, cat:'secret', name, desc, hidden:true}, o));
/* Seen It All: alle Karten aus bCardList() (siehe oben); bereits gesehene Karten (SEEN) werden einmal uebernommen */
BS('sec_allcards', 'Seen It All', 'See every card in the game.', {list:bCardList, on:['cardSeen', 'runStart', 'fightStart'], check:(e, d, ctx) => {
  if(!ACHB.seeded){ ACHB.seeded = true; try { for(const k of bCardList()) if(SEEN.has(k)) ctx.collect(k); } catch(x){} }
  if(e === 'cardSeen' && d && d.key && bCardList().includes(d.key)) return {collect:d.key};
  return false; }});
BS('sec_overkill', 'Overkill', 'Deal 200 damage or more with a single hit.', {on:['damageDealt'], check:(e, d) => !!(d.mine && d.amount >= 200 && !bIsDot())});
BS('sec_thread', 'By a Thread', 'Win a fight with exactly 1 HP.', {on:['fightWon'], check:(e, d, ctx) => ctx.myHeroes().some(h => !h.dead && h.hp === 1)});
BS('sec_pacifist', 'Pacifist', 'Win a fight without playing an Attack.', {on:['cardPlayed', 'fightWon'], check:(e, d) => { if(e === 'cardPlayed'){ if(d.type === 'attack') ACHB.atk = true; return false; } return !ACHB.atk && ACHB.fid > 0; }});
BS('sec_nothing', 'Wish for Nothing', 'Make the Djinn leave insulted.', {on:['bDjinn'], check:() => true});
BS('sec_jammed', 'Jammed', 'Make the Replicator jam 3 times.', {goal:3, on:['bJam'], check:() => ({add:1})});
BS('sec_broke', 'Broke and Proud', 'Defeat a boss as the Thief with 0 gold.', {on:['bossWon'], check:(e, d, ctx) => bMyHeroes(ctx, 'thief').some(h => (h.gold | 0) === 0)});
}
