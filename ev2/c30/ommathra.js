/* ===== OMMATHRA (10.12., Endboss Paket 4): Boss "Ommathra, It That Remembers" – Grundgeruest =====
   Entwurf: tools/endboss_entwurf.md (Abschnitt 3-5, "Entschieden" 1-22, Abschnitt 12 Paket 4). Grafik/Animationen: ommathra_art.js (Paket 9).
   Enthalten: Boss-Eintrag (HP 180 x mult 2,2, Locks 75/50/25 mit 5 % Shield ueber mech.js c3BossThr/c3BossShield), 4 Phasen mit Hooks,
   Absichten Phase 1 (Gaze/Watched), 3 (Shard Storm, Undertow, Recall + Kristalle) und 4 (Singularity, Abyssal Gaze, Unraveling),
   Hard-Zusaetze, Intro, Phasenwechsel mit Banner, Tod -> ommaFinale -> Blackout -> Run-Zusammenfassung, Hintergrund "The Deep".
   Ersetzt den Endkampf-Platzhalter von finvote.js (finStartBoss startet jetzt Ommathra; FIN_ON bleibt im Build AUS).
   PLATZHALTER (kommen in spaeteren Paketen):
   - Phase 2: Echoes fehlen (Paket 7). Der Boss fuehrt nur Mirror Lance / Shatterglass / Reflect (Reflect = Block 18 + Strength 1, belebt nichts).
   - Phase 3: Kristalle sind einfache Gegner (ein Kristall je Held, Memory-Logik fehlt, Paket 5); Zerstoeren vergisst noch nichts.
   - Memory (Lernen, Resistenzen, Fixation) fehlt (Paket 5). Watched/Gaze nutzt einen eigenen kleinen Schadenszaehler e.omDmg (je Heldenrunde).
   Zustand: e.omDmg {heldId:Schaden}, e.omSing (Nutzungen Singularity), hero.status.omWatched, e.status.omGaze/omUnraveling/omRecollect;
   alles in e/S -> koop-/speicherfest. KI-Funktionen sind in BIOME_BOSSES.ommathra registriert (Schnappschuss, c3SnapReg). */
(() => {
const KEY = 'b_ommathra', SKEY = 'b_omshard', MULT = 2.2, MV = 1.45;
const isB = e => !!(e && !e.hero && e.key === KEY);
const isS = e => !!(e && !e.hero && e.key === SKEY);
const bossOf = () => (S.enemies || []).find(o => o.key === KEY);
const shardsOf = () => (S.enemies || []).filter(o => o.key === SKEY && !o.dead);
const solo = () => (S.party || []).length < 2;
const fast = () => { try { return gxOff() || FASTFWD; } catch(x){ return true; } };
const PH_TXT = {
  2:{name:'Reflections', desc:'Every hero faces a reflection that fights with their own cards.'},
  3:{name:'Shattered Memories', desc:'What it learned turns to crystal. Break it, and it forgets.'},
  4:{name:'The Abyss Stares Back', desc:'It learns as it watches now. Never repeat yourself.'}};

/* ---------------------------------------------------------------- Status (Texte, Glossar) */
try { ommaStatusReg(); } catch(x){ console.error('ommaStatusReg', x); }
Object.assign(STATUS.omUnraveling || (STATUS.omUnraveling = {}), {tip:n => `Unraveling ${n}: Ommathra takes ${n * 6}% more damage. Grows by 1 every turn (max 6). Unremovable.`});
STATUS.omGaze.tip = () => 'Gaze: Ommathra turns its eye on the Watched hero, the one who hurt it most. Its single-target attacks hit that hero. Unremovable.';
STATUS.omWatched.tip = () => 'Watched: dealt the most damage to Ommathra in the last round. Its single-target attacks target this hero (Taunt still redirects them). Unremovable.';
STATUS.omRecollect = {icon:'omShardIcon', tip:(n, u) => `Recollection ${n}: at the end of its turn, Ommathra gains Block for every living Memory Shard (${n}). Unremovable.`, locked:true};
try { STATUS_LABEL.omRecollect = 'Recollection'; if(LOCKED_BUFFS.add) LOCKED_BUFFS.add('omRecollect'); } catch(x){}
try { GLOSS_STATUS.push(
  ['omGazeIcon', 'Gaze', 'The final foe turns its eye on the Watched hero. Its single-target attacks hit that hero. Unremovable.'],
  ['omWatchedIcon', 'Watched', 'You dealt the most damage to the final foe in the last round. Its single-target attacks target you. Unremovable.'],
  ['omUnravelingIcon', 'Unraveling', 'The final foe takes 6% more damage per stack. Grows every turn, up to 6. Unremovable.']); KW_SCAN = null; } catch(x){}

/* ---------------------------------------------------------------- Vorlagen */
const BDESC = 'The heart of the abyss is an eye, and it has watched you the whole way down. It turns its gaze on whoever hurts it most.';
const SDESC = 'Holds everything the final foe remembers about one hero.';
const omAI = e => {
  const t = Math.max(1, e.turn || 1), hd = hardOn(), ph = e.phase || 1;
  if(ph === 1){ const i = (t - 1) % 3;
    if(i === 0) return {atk:'normal', dmg:15, name:'Piercing Stare', omx:'stare', ...(hd ? {weak:1} : {})};
    if(i === 1) return {atk:'aoe', dmg:9, name:'Grasping Dark', omx:'grasp'};
    return {block:16, name:'Slow Blink', omx:'blink', ...(solo() ? {} : {vulnerable:1})}; }
  if(ph === 2){ const i = (t - 1) % 3;                                    // PLATZHALTER (Paket 7): ohne Echoes
    if(i === 0) return {atk:'pierce', dmg:10, name:'Mirror Lance', omx:'lance'};
    if(i === 1) return {atk:'aoe', dmg:6, name:'Shatterglass', omx:'glass', omBleed:2};
    return {block:18, strength:1, name:'Reflect', omx:'reflect'}; }
  if(ph === 3){ const i = (t - 1) % 3, n = shardsOf().length;
    if(i === 0) return {atk:'front', dmg:15, brittle:1, name:'Undertow', omx:'under'};
    if(i === 1) return {atk:'aoe', dmg:5 + n, hits:2, name:'Shard Storm', omx:'storm', omN:n};
    return {atk:'aoe', block:14, weak:1, name:'Recall', omx:'recall'}; }
  const i = (t - 1) % 2;
  if(i === 0) return {atk:'aoe', dmg:7 + (e.omSing || 0) * (hd ? 2 : 1), name:'Singularity', omx:'sing'};
  return {atk:'normal', dmg:15, name:'Abyssal Gaze', omx:'abyssal'};
};
const shardAI = () => ({name:'Resonance', omx:'idle'});
const OM_T = {id:'ommathra', key:KEY, name:'Ommathra, It That Remembers', nick:'Ommathra', hp:180, boss:true, phased:true, passive:{}, ai:omAI, desc:BDESC, flyer:false};
const SH_T = {key:SKEY, name:'Memory Shard', hp:22, passive:{}, ai:shardAI, desc:SDESC, flyer:false};
try { SVG[KEY] = OMMA.svg(1, {}); SVG[SKEY] = OMMA.shardSvg([], ''); } catch(x){ console.error('ommathra svg', x); }
BIOME_BOSSES.ommathra = {id:'ommathra', key:KEY, name:OM_T.name, hp:180, boss:true, phased:true, desc:BDESC, ai:omAI};
BIOME_BOSSES.ommathra.partAI = {shard:shardAI};              // registriert fuer c3SnapEnc/Dec (Closures nur ueber Tabellen aufloesbar)
BOSS_PHASES[KEY] = {
  2:{name:PH_TXT[2].name, desc:PH_TXT[2].desc, enter:async e => omEnter2(e)},
  3:{name:PH_TXT[3].name, desc:PH_TXT[3].desc, enter:async e => omEnter3(e)},
  4:{name:PH_TXT[4].name, desc:PH_TXT[4].desc, enter:async e => omEnter4(e)}};

/* ---------------------------------------------------------------- Locks 75/50/25, Shield 5 % (mech.js liest e.bsShield / C3_BOSS_THR) */
try { C3_BOSS_THR[KEY] = [75, 50, 25]; } catch(x){ console.error('C3_BOSS_THR fehlt (mech.js)', x); }

/* ---------------------------------------------------------------- Spawn, Einheiten */
{ const _sb = spawnBiome;
  spawnBiome = function(kind){
    if(kind === 'boss' && S.fin && S.fin.st === 'boss') return {list:[(() => { const b = makeEnemy(OM_T, MULT); b.maxHp = Math.round(b.maxHp * 1.6); b.hp = b.maxHp; return b; })()], special:OM_T};   // 13.12.: Ommathra +60 % HP (nach allen Skalierungen)
    return _sb.apply(this, arguments); }; }
{ const _me = makeEnemy;
  makeEnemy = function(t){ const e = _me.apply(this, arguments);
    try { if(t && t.key === KEY){ e.omma = true; e.bsShield = .05; e.omDmg = {}; e.omSing = 0; e.status.omGaze = 1; }
      if(t && t.key === SKEY){ e.omPart = true; e.elite = false; e.status.omShard = 1; } } catch(x){}
    return e; }; }
{ const _sf = setBiomeBg;                                          // Endkampf immer in "The Deep"
  setBiomeBg = function(key){
    const f = S.fin && S.fin.st === 'boss';
    const r = _sf.call(this, f ? 'deep' : key);
    try { if(f){ const b = bossOf(); if(b) ommaBgPhase(b.phase || 1); } } catch(x){}
    return r; }; }
{ const _gi = gxBossIntro;
  gxBossIntro = async function(sp, list){
    if(sp && sp.key === KEY && !fast()){ const b = (list || []).find(isB); if(b){ try { await ommaIntro(b); } catch(x){ console.warn(x); } return; } }
    return _gi.apply(this, arguments); }; }
function finStartBoss(){                                           // ersetzt den Platzhalter aus finvote.js
  S.fin.st = 'boss'; S.fin.ready = {}; S.affix = null;             // kein Biom-Affix in der Tiefe
  return startFight('boss'); }
globalThis.finStartBoss = finStartBoss;

/* ---------------------------------------------------------------- Gaze / Watched: Schaden je Heldenrunde zaehlen */
const ow = fn => function(t, amount){
  if(!t || t.hero || t.key !== KEY) return fn.apply(this, arguments);
  const args = Array.prototype.slice.call(arguments), u = (t.status && t.status.omUnraveling) | 0;
  if(u > 0 && amount > 0) args[1] = Math.max(1, Math.round(amount * (1 + .06 * u)));       // Unraveling: N x 6 % mehr Schaden
  return fn.apply(this, args); };                                  // Zaehlung + Resistenzen: ommathra_mem.js
dealDamage = ow(dealDamage); loseHP = ow(loseHP);
const omTop = e => { const m = e.omDmg || {}; let best = null, bv = 0; for(const h of living()) if((m[h.id] || 0) > bv){ best = h; bv = m[h.id]; } return best; };
function omPickWatched(e){
  const L = living(); if(!L.length) return null; const m = e.omDmg || {}, cur = L.find(h => h.status && h.status.omWatched);
  let bv = 0; for(const h of L) bv = Math.max(bv, m[h.id] || 0);
  if(bv <= 0) return cur || formationLiving()[0] || L[0];
  if(cur && (m[cur.id] || 0) === bv) return cur;                   // Gleichstand: bisheriges Ziel bleibt, sonst Sitzreihenfolge
  return L.find(h => (m[h.id] || 0) === bv); }
function omSetWatched(w){ for(const h of heroList()) if(h !== w && h.status && h.status.omWatched){ delete h.status.omWatched; if(!PREVIEW) updateUnit(h); }
  if(w && !w.dead && !(w.status.omWatched)){ w.status.omWatched = 1; if(!PREVIEW) updateUnit(w); } }
/* 10.12. (Nutzer): Watched wechselt SOFORT waehrend der Heldenrunde auf den Helden mit dem meisten Schaden (omDmg, Gleichstand: bisheriger bleibt);
   Absicht (Ziel/Vorschau) zieht mit. Aufruf aus ommathra_mem.js count(). Rein zustandsbasiert (kein rng) -> Koop-deterministisch. */
globalThis.omLiveWatch = function(e){
  if(PREVIEW || !e || e.dead || e.phase !== 1 || S.phase !== 'hero') return;
  const w = omPickWatched(e), cur = living().find(h => h.status && h.status.omWatched);
  if(!w || w === cur) return;
  omSetWatched(w);
  const it = e.intent; if(it && (it.omx === 'stare' || it.omx === 'blink')){ it.tgt = w.id; updateUnit(e); }
  if(!fast()){ try { const p = ommaWatch(e, w, 'watched'); if(p && p.catch) p.catch(() => {}); } catch(x){} } };
function omClearWatch(e){ delete e.status.omGaze; omSetWatched(null); }

/* ---------------------------------------------------------------- Absicht: Ziele und Zaehler */
{ const _ri = rollIntent;
  rollIntent = function(e){ const r = _ri.apply(this, arguments);
    try { if(isB(e) && e.intent && !PREVIEW){ const it = e.intent;
        if(e.phase === 1){ if(!living().some(h => h.status && h.status.omWatched)) omSetWatched(formationLiving()[0] || living()[0]);
          const w = living().find(h => h.status && h.status.omWatched); if(w && (it.omx === 'stare' || it.omx === 'blink')) it.tgt = w.id; }
        if(it.omx === 'abyssal'){ const t = omTop(e) || formationLiving()[0]; if(t) it.tgt = t.id; }
        updateUnit(e); } } catch(x){ console.error('omma rollIntent', x); }
    return r; }; }

/* ---------------------------------------------------------------- Aktionen: Animation + Wirkung */
{ const _ea = enemyAction;
  enemyAction = async function(e){
    const it = e && e.intent;
    if(!isB(e) || !it || !it.omx || PREVIEW) return _ea.apply(this, arguments);
    const self = this, args = arguments; let run = null; const go = () => { if(!run) run = _ea.apply(self, args); return run; };
    if(e.phase === 1){                                              // Gaze: der Held mit dem meisten Schaden in der letzten Heldenrunde wird Watched
      const w = omPickWatched(e), cur = living().find(h => h.status && h.status.omWatched);
      e.omDmg = {};
      if(w && w !== cur){ omSetWatched(w); if(!fast()){ try { await ommaWatch(e, w, 'watched'); } catch(x){} } }
      if(w && (it.omx === 'stare' || it.omx === 'blink')) it.tgt = w.id; }
    if(it.omx === 'abyssal'){ const t = omTop(e) || formationLiving()[0]; if(t) it.tgt = t.id; e.omDmg = {}; }
    if(it.omx === 'storm'){ const n = shardsOf().length; it.omN = n; it.dmg = Math.max(1, Math.round((5 + n) * e.mult * MV * easyF())); }
    const T = () => { try { return atkTargets(e, it).map(x => x[0]).filter(h => h && !h.dead); } catch(x){ return []; } };
    const blink = async () => { const p = ommaBlink(e); await sleep(500); go(); return p; };
    const A = {
      stare:() => ommaStare(e, T()[0], {onHit:go}), abyssal:() => ommaStare(e, T()[0], {onHit:go}),
      grasp:() => ommaGrasp(e, living(), {onHit:go}), under:() => ommaGrasp(e, T(), {onHit:go}),
      sing:async () => { await ommaCharge(e); return ommaGrasp(e, living(), {onHit:go}); },
      lance:() => ommaLance(e, T(), {onHit:go}), glass:() => ommaShardStorm(e, living(), {onHit:go}), storm:() => ommaShardStorm(e, living(), {onHit:go}),
      blink, reflect:blink, recall:blink};
    const hp0 = new Map(living().map(h => [h, h.hp + (h.block || 0)]));
    if(!fast() && A[it.omx]){ try { await A[it.omx](); } catch(x){ console.warn('omma fx', x); } }
    const r = await go();
    try { if(!e.dead){
        if(it.omBleed) for(const h of living()){ const o = hp0.get(h); if(o != null && h.hp + (h.block || 0) < o) applyStatus(h, 'bleed', it.omBleed); }   // Shatterglass: Bleed nur auf Helden, die getroffen wurden
        if(e.phase === 3){ const n = shardsOf().length, b = Math.max(1, Math.round((hardOn() ? 6 : 5) * n * e.mult * MV));        // Recollection
          if(n){ gainBlock(e, b); } }
        if(e.phase === 4){ if(it.omx === 'sing') e.omSing = (e.omSing || 0) + 1;                             // Singularity waechst, Unraveling +1 je Boss-Zug
          e.status.omUnraveling = Math.min(6, (e.status.omUnraveling || 0) + 1); }
        updateUnit(e); } } catch(x){ console.error('omma post', x); }
    return r; }; }

/* ---------------------------------------------------------------- Phasen */
/* Phasenwechsel-Reinigung: gemeinsame Funktion c3BossCleanse (mech.js), gilt fuer alle Bosse; om*-Mechaniken sind gesperrt und bleiben. */
function omCleanse(e){ c3BossCleanse(e); e.frozen = false; e.freezeCD = false; e.ccImmune = false; updateUnit(e); }
async function omEnter2(e){ omClearWatch(e); if(globalThis.OMECHO) await OMECHO.enter(e); }                      // PLATZHALTER Echoes (Paket 7): hier spaeter je Held ein Echo beschwoeren
async function omEnter3(e){ if(globalThis.OMECHO) OMECHO.shatter();
                                          // PLATZHALTER Memory (Paket 5): ein Kristall je lebendem Held, noch ohne Gedaechtnis
  const hd = hardOn(), hp = 4 * Math.max(1, Math.round(22 * MULT * ENEMY_HP_MULT * (solo() ? .6 : 1) * (hd ? 1.25 : 1)));   // 13.12.: Shard-HP vervierfacht
  const L = OMMEM.shardHeroes(); let k = 0;
  for(const h of L){ if(S.enemies.filter(o => !o.dead).length >= MAX_ENEMIES) break;
    const g = makeEnemy(SH_T, MULT); g.hp = g.maxHp = hp; g.omHero = h.id; g.summoner = e.id; g.name = 'Memory Shard';
    const i = S.enemies.indexOf(e), before = k % 2 === 0; k++;
    S.enemies.splice(before ? i : i + 1, 0, g);
    if(!PREVIEW){ const el = buildUnit(g, false); el.classList.add('summoned'); if(before) e.el.before(el); else e.el.after(el); }
    rollIntent(g); g.intentDone = true; updateUnit(g);
    if(!fast()){ try { ommaEchoIn(g.el, {}); } catch(x){} await sleep(180); } }
  omRecollect(e); }
async function omEnter4(e){
  for(const s of shardsOf()){ s.dead = true; s.hp = 0; s.intentDone = true; updateUnit(s); try { s.el.classList.add('fled'); } catch(x){} }
  delete e.status.omRecollect; e.omSing = 0; e.status.omUnraveling = 0; delete e.status.omUnraveling; updateUnit(e); }
function omRecollect(e){ const n = shardsOf().length; if(n) e.status.omRecollect = n; else delete e.status.omRecollect; if(!PREVIEW) updateUnit(e); }
{ const _ke = killEnemy;
  killEnemy = function(e){ try { if(isS(e) && !PREVIEW) OMMEM.onShardDeath(e); } catch(x){ console.error(x); }
    const r = _ke.apply(this, arguments);
    try { if(isS(e)){ const b = bossOf(); if(b && !b.dead){ omRecollect(b); if(b.intent && b.intent.omx === 'storm'){ b.intent.omN = shardsOf().length; b.intent.dmg = Math.max(1, Math.round((5 + b.intent.omN) * b.mult * MV * easyF())); updateUnit(b); } } } } catch(x){}
    return r; }; }
{ const _cb = checkBossPhase;
  checkBossPhase = async function(e){
    if(!isB(e)) return _cb.apply(this, arguments);
    if(PREVIEW || e.dead) return; const ph0 = e.phase;
    const LK = C3_BOSS_THR[KEY], want = 1 + LK.filter(x => e.hp <= Math.floor(e.maxHp * x / 100)).length;
    while(e.phase < want && !e.dead){
      const to = ++e.phase, ph = BOSS_PHASES[KEY][to], sh = shardsOf().map(s => s.el).filter(Boolean);
      if(!fast()){ try { await ommaPhase(e, to, {echoes:to === 3 && globalThis.OMECHO ? OMECHO.els() : [], shards:to === 4 ? sh : []}); } catch(x){ console.warn(x); } }
      e.el.classList.remove('phase2', 'phase3', 'phase4'); e.el.classList.add(to >= 3 ? 'phase3' : 'phase2', 'phase' + to);
      omCleanse(e);
      e.frozen = false; e.freezeCD = false; e.ccImmune = false; updateUnit(e);
      if(!fast()){ try { await banner(`Phase ${to}: ${ph.name}`, ph.desc, 1400); } catch(x){} }
      let learned = []; try { learned = to <= 3 ? OMMEM.learnAtLock(e, to - 1) : (OMMEM.phase4Start(e), []); OMMEM.sync(e); } catch(x){ console.error('omma learn', x); }
      if(learned.length && !fast()){ try { await ommaLearn(e, learned); } catch(x){ console.warn(x); } }
      await ph.enter(e);
      e.turn = 0;
      rollIntent(e); e.intentDone = false; updateUnit(e); }
    if(OM_ET && !e.dead && e.phase > ph0){ e.omFresh = 1; e.intentDone = true; } }; }
/* Phasenwechsel durch DoT im Gegnerzug: die neue Absicht wird erst gezeigt und im naechsten Zug ausgefuehrt (kein ungezeigter Angriff, kein uebersprungener erster Zug) */
let OM_ET = false;
{ const _et = enemyTurn; enemyTurn = async function(){ if(PREVIEW) return _et.apply(this, arguments); OM_ET = true; try { return await _et.apply(this, arguments); } finally { OM_ET = false; } }; }
{ const _sr = startRound; startRound = async function(){ OM_ET = false; return _sr.apply(this, arguments); }; }
{ const _ri = rollIntent; rollIntent = function(e){ if(e && e.omFresh && !PREVIEW){ delete e.omFresh; e.intentDone = false; updateUnit(e); return; } return _ri.apply(this, arguments); }; }

/* ---------------------------------------------------------------- Absichts-Anzeige (Zusaetze) */
{ const _ih = intentHTML;
  intentHTML = function(e){ const r = _ih.apply(this, arguments), it = e && e.intent;
    if(!it || !isB(e) || !it.omx || e.mindStun || e.frozen) return r;
    try { const line = (icon, text) => `<div class="tl"><span class="ti">${icon}</span><span>${text}</span></div>`;
      const add = (pill, icon, text) => { if(pill) r.html += pill; r.tipHtml += line(icon, text); r.tip += `, ${text.replace(/<[^>]+>/g, '')}`; };
      if(it.omx === 'stare' || it.omx === 'blink') add('', OMMA.IC.watched, 'Targets the <b>Watched</b> hero (Taunt redirects it).');
      if(it.omx === 'abyssal') add('', OMMA.IC.fixated, 'Targets the hero who dealt the <b>most damage</b> in the last round (Taunt redirects it).');
      if(it.omBleed) add(`<span class="ip deb">${SVG.bleedIcon || SVG.debuffIcon}</span>`, SVG.bleedIcon || SVG.debuffIcon, `<b>${it.omBleed}</b> Bleed on every hero it hurts.`);
      if(it.omx === 'storm') add('', OMMA.IC.shard, `Hits twice. <b>+1</b> damage per hit for each living Memory Shard (${it.omN | 0}).`);
      if(it.omx === 'sing') add('', OMMA.IC.unraveling, `Grows by <b>${hardOn() ? 2 : 1}</b> with every use (used ${e.omSing | 0} times).`);
    } catch(x){}
    return r; }; }

/* ---------------------------------------------------------------- Kristall-Bild je Held, Boss-Tod */
{ const _uu = updateUnit;
  updateUnit = function(u){ const r = _uu.apply(this, arguments);
    try { if(isS(u) && u.el && !PREVIEW){ const sp = u.el.querySelector('.sprite'), cur = sp && sp.querySelector(':scope > svg');
        if(cur && cur.dataset.omS !== u.omHero + ':' + OMMEM.sig(u.omHero)){ const h = S.heroes[u.omHero], t = document.createElement('div'); t.innerHTML = OMMA.shardSvg(OMMEM.srcsFor(u.omHero), h ? h.spec : ''); const nu = t.firstElementChild;
          if(nu){ nu.dataset.omS = u.omHero + ':' + OMMEM.sig(u.omHero); cur.replaceWith(nu); } } } } catch(x){}
    return r; }; }
{ const _fe = finEndRun;
  finEndRun = async function(){
    const b = (S.enemies || []).find(isB);
    if(!b || PREVIEW || fast()) return _fe.apply(this, arguments);
    if(S.fin && S.fin.st === 'boss') S.fin.st = 'won';
    try { await ommaFinale(b, async () => { runWon(); await sleep(1700); }); } catch(x){ console.warn(x); try { runWon(); } catch(y){} } }; }
{ const st = document.createElement('style'); st.id = 'omCss';
  st.textContent = '.unit.om-unit.boss.dead{opacity:1;transform:none;filter:none}';   // der Tod laeuft ueber ommaDeath (Opazitaet inline), nicht ueber die dead-Klasse
  document.head.appendChild(st); }
})();
