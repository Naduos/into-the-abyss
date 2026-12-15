/* ===== Achievements Nr. 1-61 (Agent A, 08.12.): General, Difficulty, Abyssal, Bosses, Elites =====
   Liste: tools/achievements_final_2026-12-08.md. Nur beobachtend: Huellen lesen den Spielzustand, aendern ihn nie, nutzen kein rng().
   Pro Kampf gibt es ein Beobachter-Objekt ACH.f (wird in startFight neu angelegt; nach dem Fortsetzen mitten im Kampf ist es null,
   dann vergeben "ohne X"-Achievements nichts, weil nicht sicher ist, dass X nicht schon passiert ist).
   Team-Bedingungen (Boss/Elite/Run) gelten fuer alle Teilnehmer, Helden-Bedingungen nur fuer eigene Helden (mine(id)).
   Eigene Ereignisse: fwx (Kampf gewonnen, data siehe achFightData), evEnter (Event betreten), fuse (Edelstein fusioniert), edie (Gegner nach killEnemy tot),
   ea (Gegneraktion, data.k = pre|post), hit (Treffer auf Gegner/Held, data.k = pre|post), vaStagger (Vaelor alle Aegis-Schichten gebrochen), deck (Deck geprueft). */

/* ---------- Dynamische Ziel-Listen und Namen (lesen die Spieldaten zur Laufzeit) ---------- */
const ACH_EVENT_ELITES = {blacksmith:{name:'Furious Blacksmith', art:'smith'}, demon:{name:'Hollow Crown Demon', art:'b_demon'}, giant:{name:'Crystal Giant', art:'b_crystalgiant'},
  masterhouse:{name:'The Master of the House', art:'masterhouse'}, conductor:{name:'The Conductor', art:'b_conductor'}, bellwarden:{name:'The Bell Warden', art:'b_bellwarden'}};
const ACH_EVENT_NAMES = {forge:'The Forge', arena:'The Arena', anomaly:'The Anomaly', campfire:'The Hidden Campfire', buddy:'The Wandering Companion'};
achListElites = function(){ try { return [...new Set(Object.values(BIOMES).flatMap(b => b.elites || []))].concat(Object.keys(ACH_EVENT_ELITES)); } catch(e){ return []; } };
function achListEvents(){ try { return [...new Set([...EVENT_TYPES, ...Object.values(BIOME_EVENTS).flat()])]; } catch(e){ return []; } }
function achListMods(){ try { return diffModList(); } catch(e){ return []; } }
function achSpecName(id){ try { for(const c of Object.values(SPECS)) for(const s of c) if(s.id === id) return s.name; } catch(e){} return id; }
function achBiomeName(k){ try { return BIOMES[k].name || k; } catch(e){ return k; } }
function achEliteName(k){ try { return ACH_EVENT_ELITES[k] ? ACH_EVENT_ELITES[k].name : (BIOME_ELITES[k].name || k); } catch(e){ return k; } }
function achBossName(k){ try { return BIOME_BOSSES[k].name || k; } catch(e){ return k; } }
function achEventName(k){ try { return (EV2[k] && EV2[k].name) || (EVENTS[k] && EVENTS[k].name) || ACH_EVENT_NAMES[k] || k; } catch(e){ return k; } }
function achModName(k){ try { return DIFF_MODS[k].name || k; } catch(e){ return k; } }
/* kleines Gegnerbild fuer die Detailansicht (Elite/Boss) */
function achEnemyArt(key){ try { const s = (typeof SVG !== 'undefined' && SVG[key]) || ''; return typeof svgUid === 'function' ? svgUid(s) : s; } catch(e){ return ''; } }
function achArtOf(b, k){ try { const c = [b && b.key, b && b.art, 'b_' + k, k]; ((b && b.parts) || []).forEach(p => c.push(p.key, p.art, 'b_' + p.key));
    for(const x of c) if(typeof x === 'string' && typeof SVG !== 'undefined' && SVG[x]) return achEnemyArt(x); } catch(e){} return ''; }
function achEliteArt(k){ try { if(ACH_EVENT_ELITES[k]) return achEnemyArt(ACH_EVENT_ELITES[k].art); return achArtOf(BIOME_ELITES[k], k); } catch(e){ return ''; } }
function achBossArt(k){ try { return achArtOf(BIOME_BOSSES[k], k); } catch(e){ return ''; } }

/* ---------- Hilfen ---------- */
const achMine = id => { try { return mine(id); } catch(e){ return true; } };
const achParty = () => { try { return heroList(); } catch(e){ return []; } };
const achOwn = () => achParty().filter(h => achMine(h.id));
const achFalls = () => { try { return Object.values(S.rs.h).reduce((a, o) => a + (o.falls || 0), 0); } catch(e){ return 0; } };
const achHard = () => { const d = S.difficulty || 'normal'; return d === 'hard' || d === 'nightmare'; };   // 15.12.: Nightmare zaehlt als Hard
const achSolo = () => achParty().length === 1;
/* elk -> Elite-Id (dynamisch aus BIOME_ELITES, auch Teil-Einheiten wie Grimhorn/Rider, Tick/Tock, Briarblade/Thornblade) */
const achElkMap = (() => { let m = null; return () => { if(m) return m; m = {}; try { for(const k in BIOME_ELITES){ const b = BIOME_ELITES[k]; if(b.elk) m[b.elk] = k; (b.parts || []).forEach(p => { if(p.elk) m[p.elk] = k; }); m[k] = m[k] || k; } } catch(e){} return m; }; })();
function achEliteId(e){
  if(!e || e.minion || e.mirage) return null;
  if(e.efk2 === 'master') return 'masterhouse';
  if(e.efk === 'smith') return 'blacksmith';
  if(e.efk === 'demon') return 'demon';
  if(e.efk === 'crystal') return 'giant';
  if(e.elk === 'conductor') return 'conductor';
  if(e.elk === 'bellwarden') return 'bellwarden';
  return e.elite && e.elk && achElkMap()[e.elk] || null;
}
function achFightData(){
  const boss = !!(S.special && S.special.boss), ids = [...new Set((S.enemies || []).map(achEliteId).filter(Boolean))];
  const F = ACH.f;
  return {boss, bossKey:boss ? ((BIOMES[S.biome] || {}).boss || null) : null, biome:S.biome, elites:boss ? [] : ids, F, falls:F ? achFalls() - F.falls0 : -1};
}
const achSeq = () => { const F = achF(); if(F) F.seq++; };

/* ---------- Beobachter pro Kampf (nie in Vorschau/Schnellvorlauf) ---------- */
const achF = () => (PREVIEW || FASTFWD) ? null : ACH.f;
function achNewF(){ return {falls0:achFalls(), seq:0, kills:{}, ringBurn:0, ringCut:0, ringPeak:0, bones:0, bridgeN:0}; }
{ const _sf = startFight; startFight = function(){ try { ACH.f = achOff() ? null : achNewF(); } catch(e){ ACH.f = null; } return _sf.apply(this, arguments); }; }
{ const _sr = startRun; startRun = function(){ ACH.f = null; return _sr.apply(this, arguments); }; }
{ const _as = applyStatus; applyStatus = function(u, key, n){ try { if(achF() && key === 'condemned' && n > 0 && u && u.hero) ACH.f.cond = true; } catch(e){} return _as.apply(this, arguments); }; }

/* Treffer: vorher/nachher-Vergleich an Elite-Zustaenden (elv/efv), nur wenn ein Beobachter laeuft und das Ziel relevant ist */
function achHitPre(t, cls){
  const F = achF(); if(!F || !t) return null;
  const ev = t.elv || {};
  if(t.hero){ if(t.status && t.status.bloodroot){ const q = (S.enemies || []).find(o => o.elk === 'bloodbloom' && !o.dead); if(q) return {q, qhp:q.hp, hp:t.hp}; } return null; }
  switch(t.elk){
    case 'thornwood': return {ring:ev.ring | 0};
    case 'granitetitan': return {plates:ev.plates | 0};
    case 'bramblegolem': return {grip:!!ev.grip};
    case 'lichking': return {hp:t.hp};
    case 'phantomduel': return t.efk2 ? null : {cnt:Object.keys(ev.cnt || {}).length};
    case 'greatclock': return {h:ev.h | 0};
    case 'miragedjinn': return {first:true};
    case 'cactuswarlord': return {};
  }
  return null;
}
function achHitPost(t, pre, cls){
  const F = achF(); if(!F || !pre) return; const ev = t.elv || {};
  if(t.hero){ if(pre.q && pre.q.hp > pre.qhp && t.hp < pre.hp) F.rootHeal = true; return; }
  switch(t.elk){
    case 'thornwood': { const r = ev.ring | 0; F.ringPeak = Math.max(F.ringPeak, pre.ring, r);
      if(r < pre.ring){ if(cls === 'burn-f') F.ringBurn += pre.ring - r; else F.ringCut += pre.ring - r;
        if(r === 0 && cls === 'burn-f' && F.ringBurn >= 3 && F.ringCut === 0) achEmit('hit', {k:'ringsBurned'}); } break; }
    case 'granitetitan': if(pre.plates > 0 && !(ev.plates | 0)) achEmit('hit', {k:'platesBroken'}); break;
    case 'bramblegolem': if(pre.grip && !ev.grip && !t.dead && t.status && t.status.vulnerable) achEmit('hit', {k:'gripBroken'}); break;
    case 'lichking': if(t.hp < pre.hp) F.lichHit = true; break;
    case 'phantomduel': if(Object.keys(ev.cnt || {}).length > pre.cnt) F.duelEG = true; break;
    case 'greatclock': if(pre.h === 0 && (ev.h | 0) > 0 && ev.back === S.round) { F.tollBack = (F.tollBack | 0) + 1; if(F.tollBack >= 2) achEmit('hit', {k:'tollBack2'}); } break;
    case 'cactuswarlord': if(t.passive && t.passive.thorns > 3) F.thorns4 = true; break;
  }
}
/* Fehltreffer-Schutz: zaehlt nur echte Heldentreffer auf Mirage-Gruppe (Flaechenkarten und DoTs zaehlen nicht) */
function achMirageHit(t){
  const F = achF(); if(!F || !F.mirShim || !t || t.elk !== 'miragedjinn') return;
  const A = S.actor; if(!(A && A.hero) || S.dotTick) return; const cx = S._elCtx; if(cx && (cx.aoe || cx.rnd)) return;
  F.mirShim = false; if(t.mirage) F.mirFail = true; else F.mirHits = (F.mirHits | 0) + 1;
}
{ const _dd = dealDamage; dealDamage = function(t, amount){
    let pre = null; try { if(achF() && t){ pre = achHitPre(t); achMirageHit(t); } } catch(e){}
    const r = _dd.apply(this, arguments); try { if(pre) achHitPost(t, pre, 'hit'); } catch(e){} return r; }; }
{ const _lh = loseHP; loseHP = function(t, amount, cls){
    let pre = null; try { if(achF() && t){ pre = achHitPre(t, cls); if(t.elk === 'miragedjinn' && cls !== 'burn-f' && !S.dotTick) achMirageHit(t); } } catch(e){}
    const r = _lh.apply(this, arguments); try { if(pre) achHitPost(t, pre, cls); } catch(e){} return r; }; }
{ const _ba = bsAegisHit; bsAegisHit = function(t){
    const n0 = t && t.aegisL ? t.aegisL.length : 0;
    const r = _ba.apply(this, arguments); try { if(n0 > 0 && t.aegisL && t.aegisL.length === 0 && t.staggered) achEmit('vaStagger', {}); } catch(e){} return r; }; }

/* Gegneraktionen: vor und nach der Ausfuehrung */
{ const _ea = enemyAction; enemyAction = async function(e){
    const F = achF(), it = e && e.intent; let pre = null;
    try { if(F && e && it && !e.mirage){ F.seq++; const ev = e.elv || {}, ef = e.efv || {};
      pre = {c:ev.chal | 0, hp:e.hp, light:ef.light | 0};
      if(e.elk === 'runeshaman' && it.elx === 'storm') F.storm = true;
      if(e.elk === 'khepri' || e.key === 'b_khepri'){ if(/Devour the Sun/.test(it.name || '')) F.devour = true; }
      if(e.efk === 'crystal' && it.efx === 'refract' && pre.light > 0) F.refract = true;
      if(e.elk === 'juggernaut' && it.elx === 'fs' && Math.max(0, 3 - ((e.status && e.status.ice) | 0) - (ev.ventCut | 0)) === 0) achEmit('ea', {k:'dreadFS', e});   // wie pressureOf (elites2.js): Full Steam ist Zug 4 des Zyklus
      if(e.elk === 'marionettist' && it.elx === 'curtain' && !heroList().some(h => !h.dead && h.status && h.status.strings > 0)) achEmit('ea', {k:'noStrings', e}); } } catch(x){}
    const r = await _ea.apply(this, arguments);
    try { if(F && pre){
      if(e.elk === 'vampirelord' && it.elx === 'drink' && pre.c > 0 && e.hp > pre.hp) F.vampDrank = true;
      if(e.elk === 'colossalworm' && it.elx === 'devour' && e.status && e.status.choking) achEmit('ea', {k:'choke', e});
      if(e.elk === 'egg' && e.dead) F.egg = true;
      if(e.elk === 'miragedjinn' && it.elx === 'shimmer' && !e.dead){ F.mirShim = true; }
      if(e.elk === 'cactuswarlord' && e.passive && e.passive.thorns > 3) F.thorns4 = true; } } catch(x){}
    return r; }; }
{ const _et = enemyTurn; enemyTurn = async function(){
    try { if(achF()){ const c = (S.enemies || []).find(o => o.elk === 'conductor' && !o.dead); if(c && c.elv && c.elv.bridge) achF().bridgeN++; } } catch(e){}
    return _et.apply(this, arguments); }; }
{ const _pc = playCard; playCard = function(h, i){
    try { const F = achF(); if(F){ F.seq++; const c = h && h.hand && h.hand[i]; if(c && h.status && h.status.lowBridge && cardD(c).type === 'attack' && (S.enemies || []).some(o => o.elk === 'conductor' && !o.dead)) F.bridgeAtk = true; } } catch(e){}
    return _pc.apply(this, arguments); }; }

/* Tod: Zustand vor dem Tod lesen (Thane-Wall, Reiter), danach Ereignis */
{ const _ke = killEnemy; killEnemy = function(e){
    let pre = null; const F = achF();
    try { if(F && e && !e.dead){ pre = {};
      if(e.elk === 'dwarfthane') pre.wall = (S.enemies || []).some(o => !o.dead && o.summoner === e.id && o.minion && o.ecls === 'tank' && S.enemies.indexOf(o) < S.enemies.indexOf(e));
      if(e.elk === 'grimhorn') pre.rider = (S.enemies || []).some(o => o.elk === 'grimrider' && !o.dead);
      if(e.elk === 'thebell') pre.warden = (S.enemies || []).some(o => o.elk === 'bellwarden' && !o.dead);
      if(e.efk === 'candle') pre.master = (S.enemies || []).some(o => o.efk2 === 'master' && !o.dead);
      if(e.efk === 'demon') pre.hunger = (e.efv && e.efv.hunger) | 0; } } catch(x){}
    const r = _ke.apply(this, arguments);
    try { if(F && pre && e.dead) achEmit('edie', {e, pre, F}); } catch(x){}
    return r; }; }

/* Events, Edelsteine */
{ const _er = enterRoom; enterRoom = function(type){
    const n0 = (S.eventsSeen || []).length; const r = _er.apply(this, arguments);
    const chk = () => { try { if(type === 'event' && (S.eventsSeen || []).length > n0) achEmit('evEnter', {type:S.eventsSeen[S.eventsSeen.length - 1]}); } catch(e){} };
    chk(); try { Promise.resolve(r).then(chk, () => {}); } catch(e){} return r; }; }
{ const _ex = execute; execute = async function(a){
    const r = await _ex.apply(this, arguments);
    try { if(a && a.t === 'fuse' && a.h && !achOff()){ const p = S.post && S.post[a.h], h = S.heroes && S.heroes[a.h], g = p && h && h.gems.find(x => x.id === p.lastFused);
      if(g && !g.rune) achEmit('fuse', {tier:g.tier, mine:achMine(a.h)}); } } catch(e){}
    return r; }; }
/* Deck-Pruefung (Foil): nach Kampf und bei Kampfbeginn, nur eigene Helden */
{ const _sf2 = startFight; startFight = function(){ try { achEmit('deck', {}); } catch(e){} return _sf2.apply(this, arguments); }; }
{ const _v = victory; victory = function(){
    try { if(!achOff() && achHas('fwx')){ achEmit('fwx', achFightData()); achEmit('deck', {}); } } catch(e){}
    return _v.apply(this, arguments); }; }

/* ---------- Definitionen ---------- */
const achAdd = (cat, id, name, desc, o) => ACH_DEFS.push(Object.assign({id, cat, name, desc}, o));
const specsOf = list => list.map(h => h.spec).filter(Boolean);
const wonRun = (evt, d) => evt === 'runEnd' && d.won;
const ownSpecs = () => [...new Set(specsOf(achOwn()))];

/* --- General --- */
achAdd('general', 'gen_firstwin', 'First Steps', 'Win your first fight.', {on:['fwx'], check:() => true});
achAdd('general', 'gen_runwin', 'Out of the Abyss', 'Win a run.', {on:['runEnd'], check:(e, d) => d.won});
achAdd('general', 'gen_10runs', 'Seasoned', 'Win 10 runs.', {goal:10, on:['runEnd'], check:(e, d) => d.won ? {add:1} : null});
achAdd('general', 'gen_allbiomes', 'Tour Guide', 'Clear every biome at least once.', {list:achListBiomes, label:achBiomeName, on:['fwx'], check:(e, d) => d.boss && d.biome ? {collect:d.biome} : null});
achAdd('general', 'gen_allbosses', 'Boss Hunter', 'Defeat every biome boss at least once.', {list:achListBiomeBosses, label:achBossName, art:achBossArt, on:['fwx'], check:(e, d) => d.boss && d.bossKey ? {collect:d.bossKey} : null});
achAdd('general', 'gen_allelites', 'Elite Slayer', 'Defeat every elite at least once.', {list:achListElites, label:achEliteName, art:achEliteArt, on:['fwx'], check:(e, d, c) => { d.elites.forEach(k => c.collect(k)); } });
achAdd('general', 'gen_1000cards', 'Card Shark', 'Play 1,000 cards.', {goal:1000, on:['cardPlayed'], check:(e, d) => d.mine ? {add:1} : null});
achAdd('general', 'gen_legfuse', 'Jeweler', 'Fuse a Legendary gem.', {on:['fuse'], check:(e, d) => d.mine && d.tier === 5});
achAdd('general', 'gen_prismatic', 'Prismatic', 'Create a Prismatic gem.', {on:['fuse'], check:(e, d) => d.mine && d.tier >= 6});
achAdd('general', 'gen_5foil', 'Shiny Collection', 'Have 5 Foil cards in one deck.', {on:['deck'], check:() => achOwn().some(h => (h.deck || []).filter(c => { try { return isFoil(c); } catch(x){ return false; } }).length >= 5)});
achAdd('general', 'gen_lean', 'Lean Machine', 'Win a run with 12 cards or fewer in your deck.', {on:['runEnd'], check:(e, d) => d.won && achOwn().some(h => h.deck.length <= 12)});
achAdd('general', 'gen_hoarder', 'Hoarder', 'Win a run with 40 cards or more in your deck.', {on:['runEnd'], check:(e, d) => d.won && achOwn().some(h => h.deck.length >= 40)});
achAdd('general', 'gen_allevents', 'Explorer', 'Visit every event at least once.', {list:achListEvents, label:achEventName, on:['evEnter'], check:(e, d) => ({collect:d.type})});
achAdd('general', 'gen_fullhouse', 'Full House', 'Win a run with 4 heroes.', {on:['runEnd'], check:(e, d) => d.won && achParty().length === 4});
achAdd('general', 'gen_solo', 'Lone Wolf', 'Win a solo run.', {on:['runEnd'], check:(e, d) => d.won && achSolo()});
achAdd('general', 'gen_nofall', 'Nobody Left Behind', 'Win a co-op run without any hero falling.', {on:['runEnd'], check:(e, d) => d.won && achParty().length >= 2 && achFalls() === 0});

/* --- Difficulty (Normal/Hard heissen "oder hoeher") --- */
achAdd('difficulty', 'diff_normal', 'Initiate', 'Win a run on Normal or higher.', {on:['runEnd'], check:(e, d) => d.won && (S.difficulty === 'normal' || S.difficulty === 'hard' || S.difficulty === 'nightmare')});
achAdd('difficulty', 'diff_hard', 'No Mercy', 'Win a run on Hard.', {on:['runEnd'], check:(e, d) => d.won && achHard()});
achAdd('difficulty', 'diff_hard3', 'Twisted Fate', 'Win a run on Hard with at least 3 modifiers.', {on:['runEnd'], check:(e, d) => d.won && achHard() && (S.diffMods || []).length >= 3});
achAdd('difficulty', 'diff_everymod', 'Every Twist', 'Win a run with each Hard modifier active at least once.', {list:achListMods, label:achModName, on:['runEnd'], check:(e, d, c) => { if(d.won && achHard()) (S.diffMods || []).forEach(m => c.collect(m)); }});
achAdd('difficulty', 'diff_5specs', 'Hardened Roster', 'Win a run on Hard with 5 different subclasses.', {goal:5, on:['runEnd'], check:(e, d, c) => {
  if(!(d.won && achHard())) return; const st = c.stash(); st.s = st.s || []; ownSpecs().forEach(s => { if(!st.s.includes(s)) st.s.push(s); }); return {set:st.s.length}; }});
achAdd('difficulty', 'diff_allmods', 'All Twisted', 'Win a run with every Hard modifier active at once.', {on:['runEnd'], check:(e, d) => { const all = achListMods(); return d.won && achHard() && all.length > 0 && all.every(m => (S.diffMods || []).includes(m)); }});
achAdd('difficulty', 'diff_bossnofall', 'Unshaken', 'Defeat a biome boss on Hard without any hero falling.', {on:['fwx'], check:(e, d) => d.boss && achHard() && d.F && d.falls === 0});

/* --- Abyssal (Score-Faktor 2.5 oder hoeher) --- */
achAdd('abyssal', 'aby_win', 'Into the Deep', 'Win a run at ×2.5 or higher.', {on:['runEnd'], check:(e, d, c) => d.won && c.abyssal});
achAdd('abyssal', 'aby_bosses', 'Abyssal Champion', 'Defeat every biome boss at ×2.5 or higher.', {list:achListBiomeBosses, label:achBossName, art:achBossArt, on:['fwx'], check:(e, d, c) => d.boss && d.bossKey && c.abyssal ? {collect:d.bossKey} : null});
achAdd('abyssal', 'aby_solo', 'Lone Abyss', 'Win a solo run at ×2.5 or higher.', {on:['runEnd'], check:(e, d, c) => d.won && c.abyssal && achSolo()});
achAdd('abyssal', 'aby_nofall', 'Flawless Descent', 'Win a run at ×2.5 or higher without any hero falling.', {on:['runEnd'], check:(e, d, c) => d.won && c.abyssal && achFalls() === 0});
achAdd('abyssal', 'aby_10elites', 'Abyssal Elite', 'Defeat 10 elites at ×2.5 or higher.', {goal:10, on:['fwx'], check:(e, d, c) => d.elites.length && c.abyssal ? {add:1} : null});
achAdd('abyssal', 'aby_four', 'Abyssal Fellowship', 'Win a 4-hero run at ×2.5 or higher.', {on:['runEnd'], check:(e, d, c) => d.won && c.abyssal && achParty().length === 4});
achAdd('abyssal', 'aby_allspecs', 'Master of the Abyss', 'Win a run at ×2.5 or higher with every subclass.', {list:achListSubclasses, label:achSpecName, on:['runEnd'], check:(e, d, c) => { if(d.won && c.abyssal) ownSpecs().forEach(s => c.collect(s)); }});

/* --- Bosses --- */
/* S.totems wird im Spiel beim neuen Run nicht geleert (alte Totems bleiben stehen): eigene Zaehlung der Totems DIESES Runs (Schluessel = Run-Start, ueberlebt Speichern/Laden) */
const achTotemsRun = () => { try { const st = achLoad().seen, t0 = achLoad().runT0 || 0, o = st.boss_morrgan; if(!o || o.t0 !== t0) return (st.boss_morrgan = {t0, t:[]}); return o; } catch(e){ return {t0:0, t:[]}; } };
{ const _eav = evAfterVictory; evAfterVictory = function(){ let sp = null; try { const f = S.evFight; if(f && f.ev === 'hunt' && f.spirit && !achOff()) sp = f.spirit; } catch(e){}
    const r = _eav.apply(this, arguments); try { if(sp){ const o = achTotemsRun(); if(!o.t.includes(sp)){ o.t.push(sp); achSave(); } } } catch(e){} return r; }; }
achAdd('bosses', 'boss_morrgan', 'Spirit-Bound', 'Defeat Morrgan after taking 2 Spirit Hunt totems.', {on:['fwx'], check:(e, d) => d.boss && d.bossKey === 'morrgan' && achTotemsRun().t.length >= 2});
achAdd('bosses', 'boss_malgrath', 'Uncondemned', 'Defeat Malgrath without any hero ever gaining Condemned in the fight.', {on:['fwx'], check:(e, d) => d.boss && d.bossKey === 'malgrath' && d.F && !d.F.cond});
achAdd('bosses', 'boss_vaelor', 'Aegis Shattered', 'Break every Aegis layer before the Annihilation Beam fires.', {on:['vaStagger'], check:() => true});
achAdd('bosses', 'boss_khepri', 'Eclipse Averted', 'Defeat Khepri before Devour the Sun.', {on:['fwx'], check:(e, d) => d.boss && d.bossKey === 'khepri' && d.F && !d.F.devour});
achAdd('bosses', 'boss_gearheart', 'Disarmed', "Destroy all of Archimedes' arms before the Shield Dome phase ends.", {on:['edie'], check:(e, d) => {
  if(!/^arm(saw|cannon|grabber|repair)$/.test(d.e.elk || '')) return; const b = (S.enemies || []).find(o => o.elk === 'gearheart');
  return !!b && !b.dead && b.phase === 2 && ['saw', 'cannon', 'grabber', 'repair'].every(k => { const a = (S.enemies || []).find(o => o.elk === 'arm' + k); return !a || a.dead; }); }});

/* --- Elites (Team-Bedingungen, Pruefung beim Tod des genannten Gegners) --- */
const elDie = (id, name, desc, elk, test, o) => achAdd('elites', id, name, desc, Object.assign({on:['edie'], check:(e, d) => d.e.elk === elk && test(d.e, d.F, d.pre, d)}, o));
achAdd('elites', 'el_thornwood', 'Kindling', 'Strip 3 Growth Rings of the Elder Thornwood with Burn, without any hit cutting one.', {on:['hit'], check:(e, d) => d.k === 'ringsBurned'});
elDie('el_bloodbloom', 'Bloodless', 'Defeat the Bloodbloom Queen without Bloodroot ever healing her.', 'bloodbloom', (x, F) => !F.rootHeal);
achAdd('elites', 'el_briar', 'Cut Both Ways', 'Kill both Briarblade Twins in the same turn.', {on:['edie'], check:(e, d) => {
  if(d.e.elk !== 'briarblade' && d.e.elk !== 'thornblade') return; const K = d.F.kills; K[d.e.elk] = S.round;
  const o = (S.enemies || []).find(x => x !== d.e && (x.elk === 'briarblade' || x.elk === 'thornblade')); return !!o && o.dead && K[o.elk] === S.round; }});
achAdd('elites', 'el_bramble', 'Slipped the Grip', 'Break free from Bramble Grip.', {on:['hit'], check:(e, d) => d.k === 'gripBroken'});
elDie('el_vampire', 'Empty Chalice', 'Defeat the Vampire Lord before Drink Deep heals him.', 'vampirelord', (x, F) => !F.vampDrank);
achAdd('elites', 'el_lich', 'Soul First', 'Break the Phylactery before damaging the Lich King.', {on:['edie'], check:(e, d) => d.e.elk === 'phylactery' && !d.F.lichHit && (S.enemies || []).some(o => o.elk === 'lichking' && !o.dead)});
achAdd('elites', 'el_necro', 'Bonebreaker', 'Kill 6 Raised Bones in a single fight.', {on:['edie'], check:(e, d) => d.e.key === 'bones' && (S.enemies || []).some(o => o.elk === 'necromancer') && ++d.F.bones >= 6});
elDie('el_duelist', 'Untouchable', 'Defeat the Phantom Duelist without triggering En Garde.', 'phantomduel', (x, F) => !x.efk2 && !F.duelEG);
achAdd('elites', 'el_grimhorn', 'Dismounted', 'Defeat Grimhorn, the mount, before its rider.', {on:['edie'], check:(e, d) => d.e.elk === 'grimhorn' && d.pre.rider});
achAdd('elites', 'el_titan', 'Bare Granite', "Break all of the Granite Titan's Stone Plates.", {on:['hit'], check:(e, d) => d.k === 'platesBroken'});
achAdd('elites', 'el_thane', 'Through the Wall', 'Defeat the Dwarf Thane while his Shield Wall stands.', {on:['edie'], check:(e, d) => d.e.elk === 'dwarfthane' && d.pre.wall});
elDie('el_runeshaman', 'Grounded', 'Defeat the Storm Rune-Shaman without Lightning Storm ever firing.', 'runeshaman', (x, F) => !F.storm);
achAdd('elites', 'el_sandworm', 'Choked', 'Make the Colossal Sandworm choke on a fully blocked bite.', {on:['ea'], check:(e, d) => d.k === 'choke'});
elDie('el_scarabq', 'Scrambled', 'Defeat the Scarab Queen before any egg hatches.', 'scarabqueen', (x, F) => !F.egg);
elDie('el_cactus', 'Trimmed', 'Defeat the Cactus Warlord while it never goes above 3 Thorns.', 'cactuswarlord', (x, F) => !F.thorns4);
elDie('el_mirage', 'Seen Through', 'Hit the real Mirage Djinn first every time it shimmers.', 'miragedjinn', (x, F) => !x.mirage && !F.mirFail && F.mirHits > 0);
achAdd('elites', 'el_dreadnought', 'Pressure Drop', "Freeze the Steam Dreadnought's pressure to 0 before Full Steam.", {on:['ea'], check:(e, d) => d.k === 'dreadFS'});
achAdd('elites', 'el_marionettist', 'Cut the Strings', 'No hero has Strings at a Curtain Call.', {on:['ea'], check:(e, d) => d.k === 'noStrings'});
achAdd('elites', 'el_twins', 'In Perfect Time', 'Kill Tick and Tock at the same time.', {on:['edie'], check:(e, d) => {
  if(d.e.elk !== 'tick' && d.e.elk !== 'tock') return; const K = d.F.kills; K[d.e.elk] = d.F.seq;
  const o = (S.enemies || []).find(x => x !== d.e && (x.elk === 'tick' || x.elk === 'tock')); return !!o && o.dead && K[o.elk] === d.F.seq; }});
achAdd('elites', 'el_clock', 'Not Yet, Midnight', 'Turn the Great Clock back twice while it is about to toll.', {on:['hit'], check:(e, d) => d.k === 'tollBack2'});
achAdd('elites', 'el_blacksmith', 'Hammer Down', 'Defeat the Furious Blacksmith.', {on:['edie'], check:(e, d) => d.e.efk === 'smith'});
achAdd('elites', 'el_demon', 'Starved', 'Defeat the Hollow Crown Demon with its Hunger at 0.', {on:['edie'], check:(e, d) => d.e.efk === 'demon' && d.pre.hunger === 0});
achAdd('elites', 'el_giant', 'No Light Stored', 'Defeat the Crystal Giant without Refract dealing bonus damage.', {on:['edie'], check:(e, d) => d.e.efk === 'crystal' && !d.F.refract});
achAdd('elites', 'el_conductor', 'Mind the Gap', 'Defeat the Conductor without playing an Attack in a bridge round.', {on:['edie'], check:(e, d) => d.e.elk === 'conductor' && !d.F.bridgeAtk && d.F.bridgeN > 0});
achAdd('elites', 'el_bellwarden', 'Silence the Bell', 'Destroy the Bell before the Bell Warden.', {on:['edie'], check:(e, d) => d.e.elk === 'thebell' && d.pre.warden});
achAdd('elites', 'el_masterhouse', 'Lights Out', 'Snuff out both Candle Imps before the Master of the House.', {on:['edie'], check:(e, d) => d.e.efk === 'candle' && d.pre.master && !(S.enemies || []).some(o => o.efk === 'candle' && !o.dead)});
