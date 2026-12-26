/* ===== OMMATHRA Phase 2 (10.12., Endboss Paket 7 + 8, Umbau "Weg A"): Echoes (Spiegelbilder) + Echo-Hover =====
   Entwurf: tools/endboss_entwurf.md (Phase 2, Nachtraege 14-22; Nachtrag 22 gilt vor aelteren). Alles hinter FIN_ON.
   Weg A (Spiegel-Proxy): Das Echo spielt die Karten seines Helden ueber die ECHTE Spiel-Logik (playCard/playCardInner, ax/kx/c3, Gems, Runen, Passiven).
   Waehrend einer Echo-Aktion ("Spiegelwelt") ist der Held ein Proxy P ueber dem Echo (Status/Block/HP/Diener = Echo, Hand/Stapel/Zaehler/Spec = e.echo.px),
   die echten Helden stehen als "Schatten" (Proxy mit hero:false) in S.enemies, S.heroes = {P}. An den Wirkungs-Grenzen (dealDamage, loseHP, applyStatus, killEnemy,
   UI) wird zurueckgetauscht: echte Welt, echter Held, S.actor = Echo (= "Gegner trifft Helden"). Dort wirken Faktor 0,7, aktiver Deckel (gleichmaessig ueber f),
   DoT-20/Ice-8-Budget; Block/Heilung des Echos x 0,75 (Hard x 1). Zuerst laeuft derselbe Zug in einer Sandbox (geklontes S, PREVIEW, wie simulatePlay):
   liefert Vorschau (Absichtszahlen, incExtraHits, Hover-Werte) und den Deckel-Faktor; danach der echte Zug mit identischem Zustand/Seed -> Vorschau = Schaden.
   Ausnahmen (eigene kleine Handler): Ommathra-Anteil team-weiter Effekte (nur Block x 0,5), Thorns -> passive.thorns, Knockout-Fury bei Treffern aufs Echo,
   Plaguedoctor Poison 50 % aufs Echo + Contagion, reaktiver 50-%-Deckel, Invisible-Halbierung. Zustand koop-/speicherfest in S (e.echo.px JSON-sauber).
   Hooks in ommathra.js: omEnter2 -> OMECHO.enter, omEnter3 -> OMECHO.shatter, ommaPhase(echoes: OMECHO.els()). */
(() => {
if(typeof FIN_ON === 'undefined' || !FIN_ON) return;
const KEY = 'b_ommathra', EKEY = 'b_echo_';
const F = .7, EHP = 54 * 3, ENERGY = 5;   // 13.12.: Echo-HP verdreifacht (vorher 54, ohne Skalierung)
const isB = e => !!(e && !e.hero && e.key === KEY);
const isE = e => !!(e && !e.hero && e.echo);
const bossOf = () => (S.enemies || []).find(isB);
const echoes = () => (S.enemies || []).filter(e => isE(e) && !e.dead);
const solo = () => (S.party || []).length < 2;
const fast = () => { try { return gxOff() || FASTFWD; } catch(x){ return true; } };
const hardM = () => { try { return hardOn(); } catch(x){ return false; } };
const capFrac = () => hardM() ? 1 : .75;        // Nachtrag 22: aktiver Deckel Normal 75 %, Hard 100 % der max HP
const bf = () => hardM() ? 1 : .75;             // Block/Heilung der Echoes: Normal x 0,75, Hard x 1
const R = Math.round;
const hName = h => h.name || h.spec;
let CN = 0; const mkId = () => -(++CN);         // lokale negative Karten-IDs (verbrauchen keinen uid)
const DOTK = {poison:1, burn:1, bleed:1};

/* ================================================================ Spiegelwelt (Weg A) */
const REAL = Symbol('omReal'), PXS = new WeakSet();
const isSh = v => !!(v && typeof v === 'object' && PXS.has(v) && v[REAL] && v[REAL].hero);   // Schatten eines Helden
const unwrap = v => (v && typeof v === 'object' && PXS.has(v)) ? v[REAL] : v;
let MX = null;                                   // aktive Sitzung
window.omBackTaunt = AL => { const f = MX && MX.e && AL[0]; return f && f.status && (f.status.taunt | 0) > 0 && !(f.status.invis) ? f : null; };   // 13.12.: Back Attack des Echos trifft den Taunt-Helden (vorne)
/* 24.12.: Object.create(P) (z. B. cpPlan, Counter Punch) schreibt in die Ableitung, nie ins Echo: sonst kam die verbrauchte Fury sofort zurueck -> Endlosschleife, Spiel steht */
const own = (r, k, v) => Reflect.defineProperty(r, k, {value:v, writable:true, enumerable:true, configurable:true});
function shadow(h){
  const p = new Proxy(h, {
    get(t, k){ if(k === REAL) return t; if(k === 'hero') return false;
      if(k === 'passive') return Object.assign({}, t.passive || {}, {thorns:(t.status && t.status.thorns) | 0});   // Helden-Thorns schlagen das Echo wie Gegner-Thorns
      if(k === 'intent') return t.intent || null;
      return t[k]; },
    set(t, k, v, r){ if(r !== p) return own(r, k, v); t[k] = unwrap(v); return true; } });
  PXS.add(p); return p; }
const OWN_E = new Set(['hp', 'maxHp', 'block', 'status', 'dead', 'el', 'servants', 'frozen', 'freezeCD', 'ccImmune', 'mindStun', 'name', '_miss', 'passive', 'intent', 'echo', 'mult', 'key', 'summoner', 'intentDone']);
function heroProxy(e){
  const px = e.echo.px;
  const p = new Proxy(e, {
    get(t, k){ if(k === REAL) return t; if(k === 'hero') return true; if(k === 'key' || k === 'id') return px[k];
      if(typeof k === 'string' && Object.prototype.hasOwnProperty.call(px, k)) return px[k]; return t[k]; },
    set(t, k, v, r){ if(r !== p) return own(r, k, v); v = unwrap(v);
      if(k === 'key' || k === 'id') return true;
      if(typeof k === 'string' && (Object.prototype.hasOwnProperty.call(px, k) || !(OWN_E.has(k) || Object.prototype.hasOwnProperty.call(t, k)))) px[k] = v; else t[k] = v; return true; },
    has(t, k){ return (typeof k === 'string' && k in px) || k in t; },
    deleteProperty(t, k){ if(typeof k === 'string' && Object.prototype.hasOwnProperty.call(px, k)) delete px[k]; else delete t[k]; return true; } });
  PXS.add(p); return p; }
/* Welt-Felder, die getauscht werden */
const WF = ['enemies', 'heroes', 'party', 'formation', 'actor', 'stats', 'rs', 'history', 'histStack'];
/* 24.12.: Kampf-Felder an S, die Karten setzen (Nachwirkungen, Rundenmarken, Soulbind-/Runen-Register, Spotlight, Zaehler). Jedes Echo hat seinen eigenen Satz in
   e.echo.sw (JSON-sauber, geht mit Spielstand und Koop-Abgleich mit). Vorher schrieb das Echo in die Felder der echten Partie: Phase Barrier heilte den Helden,
   Ghillie Suit gab ihm Energie, Chainweaver-Karten gaben ihm Essence. Setzt eine Karte ein neues Feld an S: hier eintragen (tests/echo_nachwirkung_t.py meldet es). */
const IF = ['pendingFx', 'c3life', 'c3sealed', 'c3grove', 'piShare', 'dmParty', 'rb', 'rbImp', 'sb', 'sbTok', 'sbCtx', 'sfSnap', 'sfSeq', 'sfResR', 'nmCount', 'gmWdUsed', 'anyFade', 'dbSporeBy',
  'c3pcN', 'c3pcg', 'c3heat', 'c3tight', 'sgBlind', 'sgRequiem', 'sgSpot', 'sgT2', 'playOpt', 'playPick', 'playReplace'], AF = WF.concat(IF);
const grab = () => { const o = {}; for(const k of AF) if(k in S) o[k] = S[k]; return o; };
const put = o => { for(const k of AF) if(k in o) S[k] = o[k]; else if(k in S) delete S[k]; };
const swOpen = (e, ui) => { const w = e.echo.sw || {}, o = {}; for(const k of IF) if(w[k] != null) o[k] = ui ? pvClone(w[k], new Map()) : w[k]; return o; };   // Hover arbeitet auf einer Kopie
function swClose(e){ const w = {}; for(const k of IF) if(S[k] != null) w[k] = unwrap(S[k]);
  delete w.rbImp; delete w.sbTok; delete w.sbCtx; if(w.rb) w.rb.play = {}; if(w.sb){ w.sb.edges = {}; w.sb.manual = {}; }   // haengen an Karten-IDs des Spiegelstapels, die nur eine Karte lang gelten
  delete w.c3grove; delete w.c3sealed;   // wirken nur ueber Regeln fuer echte Helden/Gegner -> verfallen
  e.echo.sw = w; }
/* Grenz-Funktionen: Schatten -> echter Held, P -> Echo, Aufruf in der echten Welt */
function inReal(fn){
  if(!MX || MX.depth) return fn();
  const mir = grab(); put(MX.real); S.actor = MX.e; MX.depth++;
  const ff = FASTFWD; FASTFWD = MX.ff0; const sl = window.SIM_LITE; window.SIM_LITE = MX.sl0;
  try { return fn(); } finally { MX.depth--; FASTFWD = ff; window.SIM_LITE = sl; const a = S.actor; MX.real = grab(); MX.real.actor = MX.real0actor; put(mir); } }
const mapArgs = a => a.map(x => isSh(x) ? x[REAL] : (MX && x === MX.P) ? MX.e : unwrap(x));
/* Rundenbudget DoT/Ice (alle Echoes zusammen, pro Held und Runde) */
function bud(){ if(!S.omEB || S.omEB.r !== S.round) S.omEB = {r:S.round, dot:{}, ice:{}}; return S.omEB; }
const g07 = v => Math.max(1, R(v * F));
const gCap = v => Math.max(1, Math.floor(g07(v) * (MX ? MX.f : 1)));
function rec(kind, a, b, c){ if(!MX || !MX.rec) return; const r = MX.rec, ci = MX.ci, C = r.cards[ci] = r.cards[ci] || {hits:[], sts:[], blk:0, heal:0, ob:0};
  if(kind === 'hit'){ C.hits.push([a, b]); (r.hits[a] = r.hits[a] || []).push(b); r.total += b; }
  else if(kind === 'raw') r.raw += a;
  else if(kind === 'st') C.sts.push([a, b, c]);
  else if(kind === 'blk') C.blk += a; else if(kind === 'heal') C.heal += a; else if(kind === 'ob') C.ob += a; }
/* Spiegelwelt-Ersetzungen (werden nur waehrend einer Sitzung eingesetzt, aeusserste Huelle) */
const NOOP = () => {}, NOOPA = async () => {};
const STUBS = {renderHand:NOOP, refreshUI:NOOP, renderHeroSwitch:NOOP, updateCounters:NOOP, arrangePlayerSide:NOOP, victory:NOOPA, defeat:NOOPA, checkTeamDone:NOOPA,
  enemyTurn:NOOPA, enemyAct:NOOPA, checkBossPhase:NOOPA, banner:NOOPA, toast:NOOP, checkMindBreak:NOOPA, hideKeywords:NOOP, showAtkArrows:NOOP, hideAtkArrows:NOOP,
  checkHeroDeaths:NOOP, histBegin:() => null, queueIncoming:NOOP, updateIncoming:NOOP, m2OpenPick:NOOP, achUnlock:() => false, achProgress:() => 0, achEmit:NOOP, statAdd:NOOP};
function bnd(orig, name){
  return function(){
    if(!MX || MX.depth) return orig.apply(this, arguments);
    /* 20.12.: Leistung – reine Anzeige-Funktionen (UIMAP) zeichnen in der Vorschau-Simulation (PREVIEW) nichts; vorher je Karte ~90x
       Zustandstausch (inReal) + alle updateUnit-Huellen fuer nichts. Vergleich: window.OM_UIFULL = true schaltet den alten Weg ein. */
    if(PREVIEW && UIMAP.has(name) && !window.OM_UIFULL) return;
    const a = Array.prototype.slice.call(arguments), sh = a.some(isSh), hasP = a.some(x => x === MX.P);
    const t = a[0];
    if(name === 'killEnemy' && isSh(t)) return;                     // Helden sterben ueber checkHeroDeaths (nach der Aktion)
    if((name === 'dealDamage' || name === 'loseHP') && isSh(t)){
      const h = t[REAL]; let v = a[1] | 0; if(h.dead || v <= 0) return orig.apply(this, mapArgs(a));
      if(!MX.turn && MX.react){ if(!MX.noScale) v = g07(v); if(MX.react === 'cap') v = capReact(MX.e, v); }
      if(MX.turn){ rec('raw', g07(v)); v = gCap(v); rec('hit', h.id, v);
        // Invisible Helden: wie gegen Gegner-Angriffe (Ausweichen, allein halber Schaden); dieselbe Regel nutzt incomingFor fuer die Vorschau
        if(h.status && h.status.invis){ const others = (MX.real.party || []).map(id => MX.real.heroes[id]).some(o => o && o !== h && !o.dead); v = others ? 0 : Math.floor(v * .5); if(!v){ inReal(() => floatText(h, 'Evaded', 'blk')); return 0; } } }
      a[1] = v;
      const hb0 = (h.hp | 0) + (h.block | 0);
      const r = inReal(() => { const x = orig.apply(this, mapArgs(a)); if(MX.turn && MX.rec){ const d = Math.max(0, hb0 - (h.hp | 0) - (h.block | 0)); MX.rec.eff[h.id] = (MX.rec.eff[h.id] | 0) + d; if(globalThis.OMECHO && OMECHO.dbg) OMECHO.dbg.push([PREVIEW ? 'pv' : 'live', h.id, v, d, x, JSON.stringify(h.status)]); } try { if(h.spec === 'knockout' && x > 0 && typeof gainFury === 'function') gainFury(h, 1, 'hit'); } catch(q){} return x; });
      return r; }
    if(name === 'applyStatus' && isSh(t)){
      const h = t[REAL], k = a[1]; let n = a[2];
      if(n > 0 && DEBUFF_SET.has(k) || (n > 0 && DOTK[k])){
        if(!MX.noScale) n = g07(n);
        if(MX.turn && (DOTK[k] || k === 'ice')){ const B = bud(), M = k === 'ice' ? B.ice : B.dot, lim = k === 'ice' ? 8 : 20, left = lim - (M[h.id] | 0); n = Math.min(n, Math.max(0, left)); if(n <= 0) return; M[h.id] = (M[h.id] | 0) + n; }
        rec('st', h.id, k, n); a[2] = n; }
      return inReal(() => orig.apply(this, mapArgs(a))); }
    if((name === 'gainBlock' || name === 'heal') && t === MX.P && !MX.inBH){
      let v = a[1] | 0; if(v > 0){ v = Math.max(1, R(v * bf())); a[1] = v; rec(name === 'heal' ? 'heal' : 'blk', v); }
      MX.inBH = true; try { return orig.apply(this, a); } finally { MX.inBH = false; } }
    if(sh || (hasP && UIMAP.has(name))) return inReal(() => orig.apply(this, mapArgs(a)));
    return orig.apply(this, arguments); }; }
const UIMAP = new Set(['updateUnit', 'floatText', 'slashFx', 'servantHud', 'retrigger', 'gxBlockFx', 'nightmareSkull', 'acoMindFx', 'm2Hud', 'syncRage']);
/* Getter/Setter der globalen Bindungen (dynamisch einsetzen = garantiert aeusserste Huelle) */
const GL = {
  dealDamage:[() => dealDamage, f => dealDamage = f], loseHP:[() => loseHP, f => loseHP = f], applyStatus:[() => applyStatus, f => applyStatus = f],
  gainBlock:[() => gainBlock, f => gainBlock = f], heal:[() => heal, f => heal = f], killEnemy:[() => killEnemy, f => killEnemy = f],
  updateUnit:[() => updateUnit, f => updateUnit = f], floatText:[() => floatText, f => floatText = f], slashFx:[() => slashFx, f => slashFx = f],
  servantHud:[() => servantHud, f => servantHud = f], histBegin:[() => histBegin, f => histBegin = f], retrigger:[() => retrigger, f => retrigger = f],
  renderHand:[() => renderHand, f => renderHand = f], refreshUI:[() => refreshUI, f => refreshUI = f], renderHeroSwitch:[() => renderHeroSwitch, f => renderHeroSwitch = f],
  updateCounters:[() => updateCounters, f => updateCounters = f], arrangePlayerSide:[() => arrangePlayerSide, f => arrangePlayerSide = f],
  victory:[() => victory, f => victory = f], defeat:[() => defeat, f => defeat = f], checkTeamDone:[() => checkTeamDone, f => checkTeamDone = f],
  enemyTurn:[() => enemyTurn, f => enemyTurn = f], enemyAct:[() => enemyAct, f => enemyAct = f], checkBossPhase:[() => checkBossPhase, f => checkBossPhase = f],
  banner:[() => banner, f => banner = f], toast:[() => toast, f => toast = f], checkMindBreak:[() => checkMindBreak, f => checkMindBreak = f],
  hideKeywords:[() => hideKeywords, f => hideKeywords = f], showAtkArrows:[() => showAtkArrows, f => showAtkArrows = f], hideAtkArrows:[() => hideAtkArrows, f => hideAtkArrows = f],
  checkHeroDeaths:[() => checkHeroDeaths, f => checkHeroDeaths = f], queueIncoming:[() => queueIncoming, f => queueIncoming = f], updateIncoming:[() => updateIncoming, f => updateIncoming = f],
  m2OpenPick:[() => m2OpenPick, f => m2OpenPick = f], achUnlock:[() => achUnlock, f => achUnlock = f], achProgress:[() => achProgress, f => achProgress = f],
  achEmit:[() => achEmit, f => achEmit = f], statAdd:[() => statAdd, f => statAdd = f],
  c3SetTrap:[() => c3SetTrap, f => c3SetTrap = f], sgShutdown:[() => sgShutdown, f => sgShutdown = f], sgOvation:[() => sgOvation, f => sgOvation = f] };
/* Spiegel-Sonderfaelle (nur in der Spiegelwelt, sonst Original) */
const MIRRORED = {
  // Falle des Echos liegt unter dem Helden; Werte vorab x 0,7 (Schaden n, Mark), Ausloesung: Held spielt eine Attack-Karte (playCard-Huelle unten)
  c3SetTrap:g => function(h, t, key, v){
    if(!(MX && !MX.depth && h === MX.P && isSh(t))) return g.apply(this, arguments);
    const hero = t[REAL], w = {...(v || {})};
    if(w.n && key !== 'decoy') w.n = g07(w.n); if(w.m && (key === 'bellwire')) w.m = g07(w.m);
    const r = g.call(this, h, t, key, w);
    const tr = (hero.c3traps || []).find(x => x.k === key); if(tr){ tr.by = '__echo'; tr.omE = MX.e.id; }
    if(!PREVIEW) try { trapTips(hero); } catch(x){}
    return r; },
  // Shutdown gespiegelt: alle Helden 3 Weak (x 0,7) und Shutdown (Buffs schweigen, herodebuffs.js)
  sgShutdown:g => async function(h){
    if(!(MX && !MX.depth && h === MX.P)) return g.apply(this, arguments);
    sgS(h).last = {k:'shutdown'}; try { sgCurtArm(h); } catch(x){}
    try { sgSnd('sgshutdown'); sgFx(() => sgShutdownFx(h)); } catch(x){} sgFloat(h, 'Shutdown!', 'crit-f');
    for(const t of alive()){ applyStatus(t, 'weak', 3); applyStatus(t, 'hShut', 1); } },
  // Ovation gespiegelt: Echo wie beim Helden, Ommathra Block 30 % der fehlenden HP x 0,5 und +50 % Schaden bis zum naechsten Echo-Zug
  sgOvation:g => async function(h){
    const r = await g.apply(this, arguments);
    if(MX && !MX.depth && h === MX.P){ const b = MX.real.enemies.find(isB);
      if(b && !b.dead){ const v = Math.round((b.maxHp - b.hp) * .3 * .5 * bf()); inReal(() => { if(v > 0) gainBlock(b, v, true); b.status.sgOvation = 1; b.omOvBy = MX.e.id; if(!PREVIEW) updateUnit(b); }); if(v > 0) rec('ob', v); } }
    return r; } };
const BNDN = ['dealDamage', 'loseHP', 'applyStatus', 'gainBlock', 'heal', 'killEnemy', 'updateUnit', 'floatText', 'slashFx', 'servantHud', 'retrigger'];
function install(){ const keep = {}; for(const n in GL){ let g; try { g = GL[n][0](); } catch(x){ continue; } if(typeof g !== 'function') continue;
    try { if(MIRRORED[n]) GL[n][1](MIRRORED[n](g));
      else if(BNDN.includes(n)) GL[n][1](bnd(g, n));
      else if(STUBS[n]){ const st = STUBS[n]; GL[n][1](function(){ if(MX && MX.depth) return g.apply(this, mapArgs(Array.prototype.slice.call(arguments))); return st.apply(this, arguments); }); }
      else continue;
      keep[n] = g; } catch(x){} }
  return keep; }
function uninstall(keep){ for(const n in keep) try { GL[n][1](keep[n]); } catch(x){} }
/* Sitzung oeffnen/schliessen (synchron; alles dazwischen laeuft in Mikrotasks: FASTFWD -> sleep() sofort) */
function heroSnap(){ return heroList().map(h => ({h, gold:h.gold, energy:h.energy, hand:h.hand.length, draw:(h.draw || []).length, discard:(h.discard || []).length, deck:(h.deck || []).length, corr:h.corruption})); }
function mxOpen(e, o = {}){
  if(MX) throw new Error('echo: nested mirror');
  const P = heroProxy(e), real = grab();
  const order = (() => { const f = formationLiving().map(h => h); for(const h of heroList()) if(!f.includes(h)) f.push(h); return f; })();
  const sh = order.map(shadow);
  MX = {ui:!!o.ui, react:o.react || null, noScale:!!o.noScale, e, P, real, real0actor:real.actor, depth:0, f:o.f || 1, rec:o.rec || null, ci:o.ci == null ? -1 : o.ci, turn:!!o.turn, single:false, ff0:FASTFWD, sl0:window.SIM_LITE, snap:heroSnap(), keep:null, sh};
  MX.keep = install();
  put({enemies:sh, heroes:{[e.echo.px.id]:P}, party:[e.echo.px.id], formation:[e.echo.px.id], actor:P, stats:null, rs:null, history:null, histStack:[], ...swOpen(e, MX.ui)});
  FASTFWD = true; window.SIM_LITE = true;
  return MX; }
function mxClose(){
  if(!MX) return; const M = MX;
  if(!M.ui) swClose(M.e);
  try { put(M.real); S.actor = M.real0actor; FASTFWD = M.ff0; window.SIM_LITE = M.sl0; uninstall(M.keep); }
  finally { MX = null; }
  // keine Seiteneffekte auf die echten Helden: Gold/Energie/Stapel unveraendert
  for(const x of M.snap){ const h = x.h; h.gold = x.gold; h.energy = x.energy; h.corruption = x.corr; }
  // Lecks aufraeumen (Proxys in Zustandsfeldern)
  const clean = o => { if(!o || typeof o !== 'object') return; for(const k of Object.keys(o)){ const v = o[k]; if(v && typeof v === 'object' && PXS.has(v)) o[k] = v[REAL]; } };
  for(const h of heroList()){ clean(h); delete h.status.c3sealed; } clean(M.e); clean(M.e.echo.sw); delete M.e.status.c3grove; clean(M.e.echo.px); clean(M.e.status);
  sanitizePx(M.e);
  const e = M.e;
  if(e.status && (e.status.taunt | 0) > 0 && !e.dead){                 // Taunt gespiegelt: die Helden muessen mit Einzelziel-Angriffen dieses Echo treffen (Gegner-Taunt, vorne)
    e.echo.taunt = Math.max(e.echo.taunt | 0, e.status.taunt | 0); delete e.status.taunt; e.status.etaunt = 1; tauntFront(e); }
  if(e.status){ if((e.status.thorns | 0) > STK) e.status.thorns = STK; if((e.status.deCover | 0) > STK) e.status.deCover = STK; }   // Nachtrag 23: Thorns/Cover am Echo max. 30 Stapel
  e.passive = e.passive || {}; e.passive.thorns = (e.status && e.status.thorns) | 0; if(!e.passive.thorns) delete e.passive.thorns;
  if(!PREVIEW && !M.ui){ try { checkHeroDeaths(); } catch(x){} if(e.hp <= 0 && !e.dead){ try { killEnemy(e); } catch(x){} } } }
const STK = 30;
function tauntFront(e){
  const A = (S.enemies || []).filter(x => !x.dead); if(!A.length || A[0] === e) return;
  S.enemies.splice(S.enemies.indexOf(e), 1); S.enemies.splice(S.enemies.indexOf(A[0]), 0, e);
  if(!PREVIEW && e.el && A[0].el){ try { krFlip(() => A[0].el.before(e.el)); } catch(x){ try { A[0].el.before(e.el); } catch(q){} } } }
/* reaktive Obergrenze je Echo und Runde: 50 % der max HP seines Helden (Fallen und andere Rueckschlaege; nicht Thorns/Cover) */
function capReact(e, v){
  if(!(v > 0)) return v;
  const h = (MX ? MX.real.heroes : S.heroes)[e.echo.hid], cap = Math.max(1, Math.floor((h ? h.maxHp : 80) * .5));
  if(!S.omRB || S.omRB.r !== S.round) S.omRB = {r:S.round, m:{}};
  const used = S.omRB.m[e.id] | 0, x = Math.max(1, Math.min(v, cap - used)); S.omRB.m[e.id] = used + x; return x; }
function sanitizePx(e){ const px = e.echo.px;
  for(const k of Object.keys(px)){ const v = px[k]; if(v && typeof v === 'object' && (v.nodeType || (v.status && 'hp' in v && v !== px))) px[k] = null; }
  px.hand = []; px.draw = []; px.discard = []; px.c3lim = []; }
async function mxRun(e, o, fn){
  mxOpen(e, o); let r;
  try { r = await fn(MX.P); } catch(x){ console.warn('echo mirror', x); }
  finally { mxClose(); }
  return r; }

/* ================================================================ Karten: Spiegelstapel */
const dataOf = c => ({k:c.key, u:c.upgraded ? 1 : 0, f:c.foil ? 1 : 0, g:(c.gems || []).map(g => ({...g})), r:c.rune ? JSON.parse(JSON.stringify(c.rune)) : null});
const cardOf = d => { const c = {id:mkId(), key:d.k, gems:(d.g || []).map(g => ({...g}))}; if(d.u) c.upgraded = true; if(d.f) c.foil = true; if(d.r) c.rune = JSON.parse(JSON.stringify(d.r)); return c; };
function withProxy(h, st, fn){                  // stats()/cardDesc() des Helden mit neutralem Zustand (nur Planung/Schaetzung)
  const keep = {status:h.status, servants:h.servants, m2:h.m2, block:h.block, hand:h.hand, energy:h.energy};
  h.status = {...(st.status || {})}; h.servants = st.servants || []; h.block = st.block || 0; h.energy = 3; if(st.m2) h.m2 = {...(h.m2 || {}), ...st.m2}; h.hand = st.hand || [];
  try { return fn(); } finally { Object.assign(h, keep); } }
/* Nicht spiegelbar: Fluch/Status/unspielbar, Kosten > 5, reine Zieh-/Energie-/Hand-Karten, Taunt-only */
function badOf(c, d, s){
  if(!d || !s || d.unplayable || d.curse || d.status || d.type === 'curse' || d.type === 'status' || d.spirit) return 'x';
  const cost = s.cost; if(cost !== 'X' && typeof cost !== 'number') return 'cost';
  if(typeof cost === 'number' && cost > ENERGY) return 'cost>5';
  return ''; }
function snapDeck(h){
  const out = [];
  withProxy(h, {}, () => { for(const c of (h.deck || [])){ let ok = false; try { const d = CARDS[c.key], s = stats(c); h.hand = [c]; ok = !badOf(c, d, s); } catch(x){ ok = false; } if(ok) out.push(dataOf(c)); } });
  while(out.length < 3) out.push({k:'__mirror', u:0, f:0, g:[], r:null});  // Mirror Strike (Angriff 6)
  return out; }
try { if(!CARDS.om_mirrorstrike) CARDS.om_mirrorstrike = {name:'Mirror Strike', rarity:'common', cost:1, type:'attack', dmg:6, up:{dmg:3}, upText:'9 damage', char:'knight', noPool:true, art:() => (CARD_ART.pholystrike ? (typeof CARD_ART.pholystrike === 'function' ? CARD_ART.pholystrike() : CARD_ART.pholystrike) : '')}; } catch(x){}
const realKey = k => k === '__mirror' ? 'om_mirrorstrike' : k;

/* ================================================================ Einheit */
const ET = spec => ({key:EKEY + spec, name:'Echo of ' + specName(spec), hp:EHP, passive:{}, ai:echoAI, desc:'', flyer:false});
function specName(spec){ for(const c in SPECS) for(const s of SPECS[c]) if(s.id === spec) return s.name; return spec; }
const echoAI = () => ({name:'Mirror'});
try { BIOME_BOSSES.ommathra.partAI = Object.assign(BIOME_BOSSES.ommathra.partAI || {}, {echo:echoAI}); } catch(x){}
const sv = (spec) => { try { const k = EKEY + spec; if(!SVG[k]) SVG[k] = OMMA.echoSvg(spec); } catch(x){ console.warn('echo svg', x); } };
/* 19.12.: Echo-Bild auch anlegen, wenn das Echo nicht per spawnOne kommt (Raum-Snapshot, Gast-Abgleich c3SnapGuestApply) – sonst stand "undefined" statt der Figur */
{ const _bu = buildUnit; buildUnit = function(u, isHero){ try { if(!isHero && u && typeof u.key === 'string' && u.key.startsWith(EKEY) && !SVG[u.key]) sv(u.key.slice(EKEY.length)); } catch(x){} return _bu.apply(this, arguments); }; }
Object.assign(STATUS.omReflection || (STATUS.omReflection = {}), {locked:true, tip:(n, u) => { const h = u && u.echo && S.heroes[u.echo.hid], nm = h ? hName(h) : 'its hero'; return `Reflection of ${nm}: ${solo() ? '' : `immune to ${nm}'s damage. `}While it stands, Ommathra takes 75% less damage from ${nm}. Unremovable.`; }});
try { if(LOCKED_BUFFS.add) LOCKED_BUFFS.add('omReflection'); } catch(x){}
const echoOfHero = hid => echoes().find(e => e.echo.hid === hid);
/* Helden-Zustand des Echos (px): Kopie der Helden-Felder ohne Einheiten-/Kampfzustand, dann Kampfstart wie beim Helden */
const PX_DROP = new Set(['el', 'hp', 'maxHp', 'block', 'status', 'dead', 'servants', 'frozen', 'freezeCD', 'ccImmune', 'mindStun', 'name', '_miss', '_incRaw', '_incHits', 'hand', 'draw', 'discard', 'c3lim', 'vanished', 'exhaust', 'hero', '_gxCard', '_gxAtkType', '_dq']);
function mkPx(h, pool){
  const px = {};
  for(const k of Object.keys(h)){ if(PX_DROP.has(k)) continue; const v = h[k]; if(typeof v === 'function') continue;
    try { px[k] = v === undefined ? v : JSON.parse(JSON.stringify(v, (kk, vv) => (vv && typeof vv === 'object' && (vv.nodeType || (vv !== v && vv.status && 'hp' in vv))) ? undefined : vv)); } catch(x){} }
  px.id = h.id; px.key = h.key; px.spec = h.spec; px.gold = h.gold | 0; px.corruption = h.corruption | 0;
  px.deck = (h.deck || []).map(c => cardOf(dataOf(c)));   // ganzes Deck (Punch-Karte, Deckzaehler); gespielt wird nur der Spiegelstapel
  px.hand = []; px.draw = []; px.discard = []; px.vanished = []; px.c3lim = []; px.energy = 0; px.gems = [];
  return px; }
function fightStartP(P){
  try { clearSoulState(P); } catch(x){}
  try { krFightStart(P); } catch(x){ console.warn('echo krFightStart', x); }
  Object.assign(P, {stockGot:0, mutAtk:0, mutDouble:false, selfPois:0, heartCnt:0, investDmg:0, catP:0, mutThr:10, noDraw:false, keepPayback:0, guardLock:false, blizzardFx:null});
  if(clsOf(P.id) === 'eldritch') P.sanity = SANITY_MAX;
  if(P.spec === 'tidecaller') P.status.depth = 3;
  try { m2FightStart(P); } catch(x){ console.warn('echo m2FightStart', x); } }

/* ================================================================ Plan (rollIntent, synchron, nur rng()) */
const rngI = n => Math.floor(rng() * n);
function shuffle(a){ for(let i = a.length - 1; i > 0; i--){ const j = rngI(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function refill(E){ const gone = new Set(E.gone); E.pile = shuffle(E.pool.filter(d => !gone.has(d.uid))); }
function estOf(e, h, d){                        // Schaetzung fuer Energie/Budget (Werte kommen spaeter aus dem echten Lauf)
  const c = cardOf({...d, k:realKey(d.k)}); let s = null;
  withProxy(h, {hand:[c], status:{strength:e.status.strength | 0}}, () => { s = stats(c); });
  const cd = CARDS[c.key]; if(!s || badOf(c, cd, s)) return null;
  const n = s.aoe ? Math.max(1, living().length) : 1, hits = s.hitsMax || s.hits || 1, dm = (s.dmgMax || s.dmg || 0);
  return {cost:s.cost === 'X' ? 'X' : (s.cost | 0), dmg:dm ? g07(dm + ((e.status.strength | 0))) * hits * n : 0, power:cd.type === 'buff', removes:!!(s.exhaust || s.banish || s.vanish || cd.type === 'buff')}; }
function planEcho(e){
  const E = e.echo, h = S.heroes[E.hid];
  const cards = [];
  let energy = ENERGY, zero = 0, tries = 0, capLeft = Math.max(1, Math.floor((h ? h.maxHp : 80) * capFrac()));
  if(!E.pile.length) refill(E);
  while(cards.length < 5 && energy >= 0 && tries < 5){
    if(!E.pile.length){ refill(E); if(!E.pile.length) break; }
    const d = E.pile.shift(); let x = null; try { x = estOf(e, h, d); } catch(q){ x = null; }
    if(!x){ E.gone.push(d.uid); continue; }
    const cost = x.cost === 'X' ? energy : x.cost;
    if(x.cost === 'X' && energy <= 0){ E.pile.push(d); tries++; continue; }
    if(cost > energy || (cost === 0 && zero >= 2)){ E.pile.push(d); tries++; continue; }
    if(x.dmg > 0 && capLeft < x.dmg * .5 && cards.length > 0){ E.pile.push(d); tries++; continue; }   // Budget-Planung: Karte faellt unter 50 % -> naechste
    energy -= cost; if(cost === 0) zero++; capLeft = Math.max(0, capLeft - x.dmg);
    cards.push({k:d.k, u:d.u, f:d.f, g:d.g, r:d.r, cost, x:x.cost === 'X' ? 1 : 0, ci:cards.length, pw:x.power ? 1 : 0, uid:d.uid});
    if(x.removes) E.gone.push(d.uid);
    if(x.cost === 'X') break; }
  E.pr = S.round;
  return {omEcho:1, name:'Mirror', cards, hid:E.hid}; }

/* ================================================================ Zug des Echos (Sandbox und echt identisch) */
function tgtFor(P, s, d, c){
  const L = alive(); if(!L.length) return null;
  const own = L.find(x => x[REAL] && x[REAL].id === P.echo.hid) || L[0];
  if(heroTargetable(d, c)) return P;
  if(needsTarget(s) || s.dmg || s.dmgMax || d.type === 'attack') return own;
  return own; }
async function playOne(e, k, o){
  const P = MX.P, c = cardOf({...k, k:realKey(k.k)}), d = CARDS[c.key];
  P.hand = [c]; P.draw = []; P.discard = [];
  let s = null; try { s = stats(c); } catch(x){}
  if(!s) return;
  P.energy = k.x ? Math.max(0, k.cost) : Math.max(0, s.cost === 'X' ? 0 : (s.cost | 0));
  MX.single = !(s.aoe || s.random || ['aoe', 'splash', 'pierce'].includes(s.atkType));
  const t = tgtFor(P, s, d, c);
  const fp0 = MX.rec ? fpOf() : null;
  try { await playCard(P, 0, t === P ? P : t); } catch(x){ console.warn('echo card', c.key, x && x.stack ? x.stack.split('\n').slice(0, 3).join(' | ') : x); }
  // Team-weite Effekte: Ommathra bekommt Block x 0,5 (keine Heilung, Buffs nicht gespiegelt)
  if(s.blockAll){ const b = MX.real.enemies.find(isB); if(b && !b.dead){ const v = Math.max(1, R(s.blockAll * bf() * .5)); rec('ob', v); inReal(() => gainBlock(b, v)); } }
  // durch die Karte/Passive erzeugte Karten mit Kosten 0 (Spark Arrow u. a.) werden gleich mitgespielt
  let n = 0;
  while(n < 3){ const g = (P.hand || []).find(x => x !== c); if(!g) break;
    let gs = null; try { gs = stats(g); } catch(x){}
    if(!gs || gs.cost !== 0 || badOf(g, CARDS[g.key], gs)){ P.hand = P.hand.filter(x => x !== g); continue; }
    n++; if(MX.rec) (MX.rec.extra[MX.ci] = MX.rec.extra[MX.ci] || []).push(g.key);
    MX.single = !(gs.aoe || gs.random || ['aoe', 'splash', 'pierce'].includes(gs.atkType));
    const i = P.hand.indexOf(g); P.energy = 0; await playCard(P, i, tgtFor(P, gs, CARDS[g.key], g)); }
  P.hand = [];
  if(fp0 != null && fpOf() !== fp0){ const C = MX.rec.cards[MX.ci] = MX.rec.cards[MX.ci] || {hits:[], sts:[], blk:0, heal:0, ob:0}; C.eff = 1; } }
/* Wirkung = irgendein Kampfzustand von Echo, Helden oder Ommathra hat sich geaendert (Gold/Energie/Karten zaehlen nicht) */
function fpOf(){ const M = MX, u = [M.e, ...((M.real.party || []).map(id => M.real.heroes[id])), ...(M.real.enemies || []).filter(isB)];
  return JSON.stringify(u.map(x => x ? [x.hp, x.block, x.dead ? 1 : 0, x.status, (x.servants || []).length, x.m2dot, x.m2hot, x.m2later] : 0)) + JSON.stringify(M.e.echo.px.m2 || 0) + (M.e.echo.px.sanity | 0); }
/* Nachwirkungen aus dem letzten Zug des Echos (S.pendingFx der Spiegelwelt): Heilung/Block aufs Echo, Debuffs auf den Helden, mit denselben Faktoren und in der
   Vorschau enthalten. Alles andere (Energie, Diener, verzoegerter Schaden) verfaellt. */
async function lateFx(P){
  const due = (S.pendingFx || []).filter(f => f.round <= S.round); S.pendingFx = (S.pendingFx || []).filter(f => f.round > S.round);
  for(const f of due){
    if(f.kind === 'heal') heal(P, f.n);
    else if(f.kind === 'c3raphase') await C3H.raphase.delayed(P, f);
    else if(f.kind === 'blockEcho'){ for(const [id, n] of f.amounts) if(id === P.id) gainBlock(P, n, true); }
    else if(f.kind === 'premon'){ const t = alive().find(x => x.id === f.t); if(t){ if(f.dream) addDream(t, f.dream); if(f.vuln && !t.dead) applyStatus(t, 'vulnerable', f.vuln); } } } }
async function turnStart(P){
  P.turnDone = false;
  if(S.sb) S.sb = {seq:0, edges:{}, manual:{}, essence:{}, done:0};   // Essence gilt einen Zug, wie beim Helden (m2TeamTurnStart)
  S.dmParty = null; delete P.status.dmparty;
  { const e = MX.e; if((e.echo.taunt | 0) > 0){ e.echo.taunt--; if(!e.echo.taunt) delete e.status.etaunt; }
    delete e.status.deCover; delete e.status.deSafeguard; e.deCovBy = {};
    const b = MX.real.enemies.find(isB); if(b && b.omOvBy === e.id){ delete b.status.sgOvation; delete b.omOvBy; } }
  try { await lateFx(P); } catch(x){ console.warn('echo lateFx', x); }
  try { krTurnStart(P); } catch(x){ console.warn('echo krTurnStart', x); }
  Object.assign(P, {cardsTurn:0, atkTurn:0, manaTurn:0, noDraw:false, killGemTurn:false, killGemDraw:0, killBonus:false, lastType:null, turnPlays:0, kinshipGot:0, forcedEnd:false, turnPlayed:{}, runeTurn:0});
  try { plTurnStart(P); } catch(x){}
  for(const k of ['flameArmor', 'frostArmor', 'staticArmor']) delete P.status[k];
  if(P.spec === 'melody'){ try { sgMelRefill(P); } catch(x){} }
  if(P.status.fortify) gainBlock(P, P.status.fortify);
  if(P.status.toughen) applyStatus(P, 'guard', P.status.toughen);
  if(clsOf(P.id) === 'eldritch' && eldritchTurnStart(P)) return true;   // Corrupted Mind: setzt den Zug aus
  for(const g of (P.servants || []).filter(x => x.key === 'guardian')){ gainBlock(P, g.blk || 6, true); const b = MX.real.enemies.find(isB); if(b && !b.dead){ const v = Math.max(1, R((g.blkO || 2) * bf() * .5)); rec('ob', v); inReal(() => gainBlock(b, v, true)); } }
  if(P.spec === 'knockout'){ try { await checkPunch(P); } catch(x){ console.warn('echo punch', x); } }
  return false; }
async function turnEnd(P){
  S.dmParty = null; delete P.status.dmparty;
  if((P.servants || []).length && !P.dead){ try { await servantsAct(P); } catch(x){ console.warn('echo servants', x); } } }
/* ganzer Zug; o = {f, rec, live}; live: echte Ausfuehrung mit Bildern zwischen den Karten */
/* eigener Zufallsstrom je Echo und Runde: Vorschau (Sandbox) und echter Zug ziehen dieselben Zahlen, egal was andere Einheiten vorher wuerfeln */
const eSeed = e => { let x = 2166136261; for(const ch of String(e.id) + ':' + (S.fight | 0) + ':' + (S.round | 0)) x = Math.imul(x ^ ch.charCodeAt(0), 16777619); return (x >>> 0) % 2147483646 + 1; };
async function echoTurn(e, o){
  const s0 = _seed; _seed = eSeed(e);
  try { await echoTurn0(e, o); } finally { _seed = s0; } }
async function echoTurn0(e, o){
  const it = e.intent; if(!it || !it.omEcho) return;
  if(o.vet){ e.hp = Math.max(1, Math.ceil(e.maxHp / 2)); e.status.weak = 2; e.status.vulnerable = 2; }   // Pruefung (nur Sandbox): Heilung/Reinigung sollen eine Wirkung zeigen
  let skip = false;
  if(!o.vet) await mxRun(e, {...o, turn:true, ci:-1}, async P => { skip = await turnStart(P); });
  if(skip || e.dead) return;
  for(const k of it.cards){
    if(e.dead || !living().length) break;
    if(o.live) await flyCard(e, k);
    await mxRun(e, {...o, turn:true, ci:k.ci}, P => playOne(e, k, o));
    if(o.live && !fast()) await sleep(120); }
  if(!e.dead && living().length && !o.vet) await mxRun(e, {...o, turn:true, ci:-2}, P => turnEnd(P)); }
/* Beim Erscheinen: jede Spiegelkarte einmal in der Sandbox spielen; Karten ganz ohne Wirkung (reines Ziehen/Energie/Gold) fliegen raus */
async function vetPool(g){
  const E = g.echo, it0 = g.intent, seen = new Map();
  for(const d of E.pool){ const key = d.k + '|' + d.u + '|' + d.f; if(!seen.has(key)) seen.set(key, d); }
  const list = [...seen.values()];
  g.intent = {omEcho:1, name:'Mirror', cards:list.map((d, i) => ({k:d.k, u:d.u, f:d.f, g:d.g, r:d.r, cost:3, x:0, ci:i}))};
  let r = null; try { r = await sandbox(g.id, {f:1, vet:true}); } catch(x){ r = null; } finally { g.intent = it0; }
  if(!r) return;
  const bad = new Set(list.filter((d, i) => !(r.cards[i] && (r.cards[i].eff || r.cards[i].hits.length || r.cards[i].sts.length || r.cards[i].blk || r.cards[i].heal))).map(d => d.k + '|' + d.u + '|' + d.f));
  E.pool = E.pool.filter(d => !bad.has(d.k + '|' + d.u + '|' + d.f));
  E.vetOut = [...bad];
  if(E.pool.length < 3){ let i = 0; while(E.pool.length < 3) E.pool.push({k:'__mirror', u:0, f:0, g:[], r:null, uid:E.hid + ':m' + (i++)}); }
  }

/* ================================================================ Sandbox (geklontes S, PREVIEW) wie simulatePlay */
let SBX = false;
/* mehrere Echoes nacheinander in EINEM geklonten Zustand (Reihenfolge wie im Gegnerzug): spaetere Echoes sehen die Debuffs der frueheren */
async function sandboxMany(ids, fm){
  if(PREVIEW || MX || SBX) return null;
  const real = {...S}, sSeed = _seed, sUid = uid, sfx = AUDIO.sfx, sCN = CN;
  const snap = pvClone(real, new Map());
  SBX = true; PREVIEW = true; AUDIO.sfx = () => {};
  const out = {};
  try { for(const k of Object.keys(S)) delete S[k]; Object.assign(S, snap);
    for(const id of ids){ const e = S.enemies.find(x => x.id === id); if(!e || e.dead || e.frozen || e.mindStun || !living().length) continue;
      const r = {cards:{}, hits:{}, total:0, raw:0, extra:{}, eff:{}};
      try { await echoTurn(e, {f:fm[id] || 1, rec:r, live:false}); } catch(x){ console.warn('echo sandbox', x); }
      out[id] = r; } }
  finally { for(const k of Object.keys(S)) delete S[k]; Object.assign(S, real); _seed = sSeed; uid = sUid; AUDIO.sfx = sfx; CN = sCN; PREVIEW = false; SBX = false; }
  return out; }
async function measureAll(L){
  const ids = L.map(e => e.id), r1 = await sandboxMany(ids, {}); if(!r1) return null;
  const fm = {}; let any = false;
  for(const e of L){ const r = r1[e.id]; if(!r) continue; const cap = capOf(e); fm[e.id] = r.raw > cap ? cap / r.raw : 1; if(fm[e.id] < 1) any = true; }
  const r2 = any ? await sandboxMany(ids, fm) : r1; if(!r2) return null;
  return {fm, r:r2}; }
async function sandbox(eid, o){
  if(PREVIEW || MX || SBX) return null;
  const real = {...S}, sSeed = _seed, sUid = uid, sfx = AUDIO.sfx, sCN = CN;
  const snap = pvClone(real, new Map());
  SBX = true; PREVIEW = true; AUDIO.sfx = () => {};
  let out = null;
  try { for(const k of Object.keys(S)) delete S[k]; Object.assign(S, snap);
    const e = S.enemies.find(x => x.id === eid); if(!e || e.dead) return null;
    const r = {cards:{}, hits:{}, total:0, raw:0, extra:{}, eff:{}};
    await echoTurn(e, {...o, rec:r, live:false});
    out = r; }
  catch(x){ console.warn('echo sandbox', x); }
  finally { for(const k of Object.keys(S)) delete S[k]; Object.assign(S, real); _seed = sSeed; uid = sUid; AUDIO.sfx = sfx; CN = sCN; PREVIEW = false; SBX = false; }
  return out; }
function capOf0(){}
const capOf = e => { const h = S.heroes[e.echo.hid]; return Math.max(1, Math.floor((h ? h.maxHp : 80) * capFrac())); };
async function measure(e){                       // Pass 1 (Faktor 1) -> f; Pass 2 mit f = Vorschau
  const r1 = await sandbox(e.id, {f:1}); if(!r1) return null;
  const cap = capOf(e), f = r1.raw > cap ? cap / r1.raw : 1;
  if(f === 1) return {f, r:r1};
  const r2 = await sandbox(e.id, {f}); return r2 ? {f, r:r2} : null; }
/* Vorschau-Cache (ausserhalb von S: kein Einfluss auf stateHash/Speicher) */
const PV = new Map(), PVT = new Map();
function pvKey(e){ try { return [S.round, e.hp, e.block, JSON.stringify(e.status), JSON.stringify(e.intent && e.intent.cards.map(k => k.k + k.ci)), JSON.stringify(e.echo.px && {m2:e.echo.px.m2}),
  heroList().map(h => [h.id, h.hp, h.block, h.dead ? 1 : 0, JSON.stringify(h.status)].join(':')).join('|'), (S.enemies || []).filter(x => !x.dead).length, JSON.stringify(S.omEB || null)].join('#'); } catch(x){ return 'err#' + S.round + '#' + e.id + '#' + e.hp; } }   /* kein Zufallswert: der loeste dieselbe Endlosschleife aus */
let pvBusy = false, pvAgain = false;
async function pvRefresh(){
  if(pvBusy){ pvAgain = true; return; }
  if(PREVIEW || MX || qRunning || !inCombat() || S.phase !== 'hero') return;   /* 19.12.: keine Echo-Vorschau in der Gegnerphase (Lag/Freeze) */
  pvBusy = true; let changed = false;
  try { const L = echoes().filter(e => e.intent && e.intent.omEcho && !e.intentDone), key = pvKeyAll();
    /* 19.12.: PVT merkt sich den gemessenen Stand auch fuer Echos ohne Ergebnis (Mind Stun/Frozen werden in sandboxMany uebersprungen);
       vorher blieb deren Eintrag leer -> Messen + updateUnit + queueIncoming -> pvRefresh ohne Ende (Freeze nach Sleep Paralysis auf ein Echo) */
    if(L.length && !L.every(e => PVT.get(e.id) === key)){
      const m = await measureAll(L);
      if(m){ for(const e of L){ PVT.set(e.id, key); if(m.r[e.id]) PV.set(e.id, {key, f:m.fm[e.id] || 1, r:m.r[e.id]}); else PV.delete(e.id); } changed = true; } } }
  finally { pvBusy = false; }
  if(changed){ for(const e of echoes()) try { updateUnit(e); } catch(x){} try { updateIncoming(); } catch(x){} }
  if(pvAgain){ pvAgain = false; setTimeout(pvRefresh, 0); } }
const pvKeyAll = () => echoes().map(pvKey).join('&');
const pvOf = e => PV.get(e.id) || null;
{ const _qi = queueIncoming; queueIncoming = function(){ const r = _qi.apply(this, arguments); try { if(!PREVIEW && !MX && echoes().length) setTimeout(pvRefresh, 0); } catch(x){} return r; }; }

/* ================================================================ Spawn / Shatter / Revive */
async function spawnOne(boss, h, k, o = {}){
  const spec = h.spec; sv(spec);
  const t = ET(spec), g = makeEnemy(t, 1);
  g.hp = g.maxHp = EHP; g.mult = 1; g.minion = false; g.summoner = boss.id; g.name = 'Echo of ' + specName(spec); g.ai = echoAI; g.status = g.status || {}; g.status.omReflection = 1;
  const pool = snapDeck(h).map((d, i) => ({...d, uid:E_UID(h, i)}));
  g.echo = {hid:h.id, spec, pool, pile:[], gone:[], pr:-1, snap:{gold:h.gold | 0, corr:h.corruption | 0}, lives:1, px:mkPx(h, pool)};
  if(o.revive) g.echo.lives = 0;
  const i = S.enemies.indexOf(boss);
  S.enemies.splice(i, 0, g);
  if(!PREVIEW){ const el = buildUnit(g, false); el.classList.add('summoned', 'om-echo-unit'); boss.el.before(el);
    if(spec === 'tidecaller'){ const box = document.createElement('div'); box.className = 'servants omE-sv'; el.prepend(box); } }
  mxOpen(g, {}); try { fightStartP(MX.P); } finally { mxClose(); }
  await vetPool(g);
  refill(g.echo); rollIntent(g); updateUnit(g);
  if(!fast()){ try { ommaEchoIn(g.el, {reform:!!o.revive}); } catch(x){} await sleep(220); }
  return g; }
const E_UID = (h, i) => h.id + ':' + i;
async function enter(boss){
  let k = 0;
  for(const h of living()){
    if(echoOfHero(h.id)) continue;
    if(S.enemies.filter(o => !o.dead).length >= (typeof MAX_ENEMIES !== 'undefined' ? MAX_ENEMIES : 5)){ const esc = S.enemies.find(o => !o.dead && o.escort); if(esc){ esc.dead = true; try { killEnemy(esc); } catch(x){} } else break; }
    await spawnOne(boss, h, k++); }
  try { for(const u of living()) updateUnit(u); queueIncoming(); } catch(x){} }
function killEcho(e){ if(e.dead) return; e.dead = true; e.hp = 0; e.intentDone = true; e.servants = []; if(!PREVIEW){ try { servantHud(e, e.el); } catch(x){} } }
function shatter(){
  try { dropTraps(null); } catch(x){}
  const L0 = echoes();
  for(const e of L0){ killEcho(e); if(!PREVIEW){ try { updateUnit(e); e.el.classList.add('fled'); } catch(x){} } }
  PV.clear(); PVT.clear(); try { queueIncoming(); } catch(x){}
  if(!PREVIEW){ try { hoverClose(); } catch(x){}
    setTimeout(() => { for(const e of L0){ if(!e.el) continue; try { e.el.querySelectorAll('.omE-ip').forEach(n => n.remove()); e.el.remove(); } catch(x){} } try { document.querySelectorAll('.om-echo-unit.fled, .om-echo-unit .omE-ip').forEach(n => { if(n.classList.contains('omE-ip')){ if(n.closest('.fled')) n.remove(); } else n.remove(); }); } catch(x){} }, 1400); } }
const elsOf = () => echoes().map(e => e.el).filter(Boolean);
async function revive(boss){
  const fallen = (S.enemies || []).filter(e => isE(e) && e.dead && e.echo.lives > 0 && !e.echo.gone2);
  if(!fallen.length) return false;
  const L = living().filter(h => fallen.some(e => e.echo.hid === h.id)); if(!L.length) return false;
  const old = fallen.slice().sort((a, b) => (b.echo.dmgTaken | 0) - (a.echo.dmgTaken | 0)).find(e => L.some(h => h.id === e.echo.hid)), h = S.heroes[old.echo.hid]; old.echo.gone2 = 1;
  try { old.el && old.el.remove(); } catch(x){}
  S.enemies.splice(S.enemies.indexOf(old), 1);
  await spawnOne(boss, h, 0, {revive:true});
  const g = echoOfHero(h.id); if(g) g.echo.lives = 0;
  return true; }

/* ================================================================ Immunitaet, 75 % weniger Schaden, Invisible, Fury, Poison 50 % (echte Welt, auch PREVIEW) */
function actHero(){ const a = S.actor; return a && a.hero && !(MX && a === MX.P) ? a : null; }
const OM = {last:null, lastT:null, react:null};
const ow = fn => function(t, amount){
  const a = actHero(), args = Array.prototype.slice.call(arguments);
  if(!t || !a || MX) return fn.apply(this, args);
  if(!t.hero) OM.lastT = t;
  if(!t.hero && a._omAtkMul != null && amount > 0 && !S.dotTick){ args[1] = Math.max(0, Math.round(amount * a._omAtkMul)); amount = args[1]; }
  if(isE(t) && !t.dead){
    if(!solo() && t.echo.hid === a.id){ if(!PREVIEW) try { floatText(t, 'Immune', 'blk'); } catch(x){} return 0; }
    OM.last = t; if(!PREVIEW) t.echo.dmgTaken = (t.echo.dmgTaken | 0) + Math.max(0, amount | 0);
    if(t.status && t.status.invis && amount > 0 && !S.dotTick){ const c = a._gxCard; const single = c && !c.aoe && !c.random && !['aoe', 'splash', 'pierce'].includes(c.atk || c.atkType); if(single) args[1] = Math.max(1, Math.floor(amount * .5)); } }
  else if(isB(t) && amount > 0 && t.phase === 2 && echoOfHero(a.id)) args[1] = Math.max(1, R(amount * .25));   // nur in Phase 2 (Echoes leben nur dort)
  const r = fn.apply(this, args);
  try { if(isE(t) && t.echo.spec === 'knockout' && r > 0 && !t.dead){ t.status.fury = (t.status.fury | 0) + 1; } } catch(x){}   // Knockout-Echo: +1 Fury je Treffer
  return r; };
dealDamage = ow(dealDamage); loseHP = ow(loseHP);
{ const _as = applyStatus; applyStatus = function(u, key, n){ if(!MX && isE(u) && u.echo.spec === 'deathbringer' && key === 'poison' && n > 0) n = Math.max(1, Math.ceil(n * .5)); return _as.call(this, u, key, n); }; }
/* reaktive Obergrenze: alle Rueckschlaege eines Echos ausserhalb seines Zugs (Thorns, Gegenschlaege) je Runde max. 50 % der max HP seines Helden */
function reactCap(t, amount){
  if(MX || !t || !t.hero || !(amount > 0)) return amount;
  if(S._thornHit && isE(OM.lastT) && !OM.react) return g07(amount);   // Echo-Thorns: Faktor 0,7, Stapel max. 30 statt Rundendeckel (Nachtrag 23)
  const src = OM.react;
  if(!src || !isE(src)) return amount;
  const h = S.heroes[src.echo.hid], cap = Math.max(1, Math.floor((h ? h.maxHp : 80) * .5));
  if(!S.omRB || S.omRB.r !== S.round) S.omRB = {r:S.round, m:{}}; const used = S.omRB.m[src.id] | 0; const v = Math.max(1, Math.min(amount, cap - used)); S.omRB.m[src.id] = used + v; return v; }
{ const _dd = dealDamage; dealDamage = function(t, amount){ const a = Array.prototype.slice.call(arguments); a[1] = reactCap(t, amount); return _dd.apply(this, a); }; }
{ const _lh = loseHP; loseHP = function(t, amount){ const a = Array.prototype.slice.call(arguments); a[1] = reactCap(t, amount); return _lh.apply(this, a); }; }
{ const _td = c3ThornDmg; c3ThornDmg = function(h, e){ const p = OM.react; if(isE(h)) OM.react = h; try { return _td.apply(this, arguments); } finally { OM.react = p; } }; }
/* Echo faellt: Diener weg, Contagion (Plaguedoctor: Poison springt auf den naechsten Helden), Vorschau neu */
{ const _ke = killEnemy;
  killEnemy = function(e){ const pois = isE(e) && e.echo.spec === 'deathbringer' && !PREVIEW && !MX ? (e.status.poison | 0) : 0;
    const r = _ke.apply(this, arguments);
    try { if(isE(e)){ e.servants = []; dropTraps(e.id); if(pois){ const t = formationLiving()[0]; if(t){ const B = bud(), left = 20 - (B.dot[t.id] | 0), n = Math.min(pois, Math.max(0, left)); if(n > 0){ B.dot[t.id] = (B.dot[t.id] | 0) + n; const pa = S.actor; S.actor = e; try { applyStatus(t, 'poison', n); } finally { S.actor = pa; } } } }
        if(!PREVIEW){ try { servantHud(e, e.el); } catch(x){} PV.delete(e.id); PVT.delete(e.id); queueIncoming(); } } } catch(x){} return r; }; }

/* Ovation eines Diss-Rapper-Echos: Ommathra +50 % Schaden bis zum naechsten Zug dieses Echos */
{ const _gm = c3GuardMul; c3GuardMul = function(e, h){ const m = _gm.apply(this, arguments); try { if(isB(e) && e.status && e.status.sgOvation && h && h.hero) return m * 1.5; } catch(x){} return m; }; }   // Vorschau und Treffer nutzen beide c3GuardMul
/* Fallen und Cover der Echoes: ausloesen, bevor ein Held eine Attack-Karte spielt (gespiegelt: "Gegner greift an") */
const TRAP_TXT = [[/When this enemy makes a single-target attack/g, 'When this hero plays a single-target Attack'], [/When this enemy attacks/g, 'When this hero plays an Attack'],
  [/the attack is cancelled, you gain Gold equal to the damage prevented \(max \d+\)/g, 'that Attack is cancelled'], [/\bit takes\b/g, 'the hero takes'], [/\bit gets\b/g, 'the hero gets'], [/and gets/g, 'and gets'],
  [/\bits attack deals\b/g, 'that Attack deals'], [/the attack deals/g, 'that Attack deals'], [/apply 1 Weak \(already affects that attack\)/g, 'the hero gets 1 Weak'], [/\bsteal (\d+) Gold and /g, ''],
  [/, you steal \d+ Gold and/g, ' and'], [/\. If that kills it: \+\d+ Gold\./g, '.'], [/\(Crit if it has 20\+ Marks\)/g, '(Crit with 20+ Marks)'], [/\bYou gain (\d+) Momentum/g, 'The Echo gains $1 Momentum'], [/\byou gain (\d+) Momentum/g, 'the Echo gains $1 Momentum']];
function trapTips(h){
  if(!h || !h.el) return; c3TrapRender(h);
  for(const el of h.el.querySelectorAll('.c3traps .c3trap')){ const t = (h.c3traps || []).find(x => x.k === el.dataset.k && x.omE); if(!t) continue; const D = C3_TRAPS[t.k];
    let tip = D.tip(t); for(const [a, b] of TRAP_TXT) tip = tip.replace(a, b); el.dataset.tip = `${D.name} (Trap of ${(((MX ? MX.real.enemies : S.enemies) || []).find(e => e.id === t.omE) || {}).name || 'an Echo'}): ${tip}`; el.classList.add('omE-trap'); } }
const coverOf = e => (e && !e.dead && isE(e) && (e.status.deCover | 0) > 0) ? e : null;
async function echoReact(h, c, target){
  const d = cardD(c), s = stats(c); if(d.type !== 'attack') return;
  const single = !(s.aoe || s.random || ['aoe', 'splash', 'pierce'].includes(s.atkType));
  // 1) Fallen unter diesem Helden
  const L = (h.c3traps || []).filter(t => t.omE);
  if(L.length){ h.c3traps = (h.c3traps || []).filter(t => !t.omE);
    for(const t of L){ const E = echoes().find(e => e.id === t.omE); if(!E || h.dead) continue; const D = C3_TRAPS[t.k]; if(!D) continue;
      if(t.k === 'decoy'){ if(single){ h._omAtkMul = 0; if(!PREVIEW) floatText(h, 'Attack cancelled!', 'crit-f'); } else (h.c3traps = h.c3traps || []).push(t); continue; }
      if(!PREVIEW && !fast()){ try { c3TrapFireFx(h, t.k); } catch(x){} await sleep(260); }
      await mxRun(E, {react:'cap', noScale:true}, async P => { const sh = MX.sh.find(x => x[REAL] === h); if(sh) await D.fire(P, sh, t, {it:{atk:single ? 'normal' : 'aoe', dmg:1, hits:1}, single}); });
      if(h.c3atkMul != null){ h._omAtkMul = (h._omAtkMul ?? 1) * h.c3atkMul; delete h.c3atkMul; } }
    if(!PREVIEW) try { trapTips(h); } catch(x){} }
  // 2) Cover: greift der Held Ommathra oder ein Echo mit Cover an, schiesst jedes Echo mit Cover zuerst auf ihn (x 0,7, Stapel max. 30, kein Rundendeckel)
  const tgt = target && !target.hero ? target : null, hitsCovered = !single || (tgt && (isB(tgt) || coverOf(tgt)));
  if(hitsCovered) for(const E of echoes().filter(coverOf)){ if(h.dead) break;
    await mxRun(E, {react:'cover'}, async P => { const sh = MX.sh.find(x => x[REAL] === h); if(!sh) return;
      const K = typeof deShotsOf === 'function' ? Math.max(1, deShotsOf(P)) : 1;
      for(let k = 0; k < K && !sh.dead && (P.status.deCover | 0) > 0; k++){ const {v} = deShotDmg(P, P.status.deCover, sh);
        if(!PREVIEW) inReal(() => { retrigger(E.el, 'lunge'); floatText(E, 'Cover shot', 'status-f'); });
        dealDamage(sh, v); } });
    if(!PREVIEW && !fast()) await sleep(220); } }
{ const _pc = playCard;
  playCard = async function(h, i, target){
    if(MX || SBX || !h || !h.hero || !h.hand || !h.hand[i] || !echoes().length) return _pc.apply(this, arguments);
    try { await echoReact(h, h.hand[i], target); } catch(x){ console.warn('echo react', x); }
    if(h.dead) return;
    try { return await _pc.apply(this, arguments); } finally { delete h._omAtkMul; } }; }
/* Fallen eines Echos verschwinden mit ihm; zu Kampfbeginn keine Echo-Fallen */
function dropTraps(eid){ for(const h of heroList()) if((h.c3traps || []).some(t => t.omE && (eid == null || t.omE === eid))){ h.c3traps = h.c3traps.filter(t => !(t.omE && (eid == null || t.omE === eid))); if(!PREVIEW) try { c3TrapRender(h, null, true); } catch(x){} } }
{ const _sf = startFight; startFight = function(){ try { dropTraps(null); } catch(x){} return _sf.apply(this, arguments); }; }

/* Street Fighter: eingeloestes "Deserves a Beating" auf Helden gibt dem Street-Fighter-Echo ebenso viel Payback (Block fuer Echo + Ommathra macht herodebuffs.js) */
try { HDB.owedHooks.push((by, t, n) => { for(const e of echoes()) if(e.echo.spec === 'nightfighter' && n > 0){ e.status.payback = (e.status.payback | 0) + n; if(!PREVIEW && !MX) updateUnit(e); } }); } catch(x){}

/* ================================================================ Vorschau: Schaden auf die Helden (bestehende "incoming"-Zahl) */
let INC_OFF = false;
function hitsFor(e, h){
  if(INC_OFF) return [];
  if(!isE(e) || !e.intent || !e.intent.omEcho || e.intentDone || e.frozen || e.mindStun || e.dead) return [];
  const p = pvOf(e); if(!p) return [];
  return (p.r.hits[h.id] || []).slice(); }
{ const _ix = window.incExtraHits;
  window.incExtraHits = (e, h) => { const r = typeof _ix === 'function' ? _ix(e, h) : []; try { const v = hitsFor(e, h); if(v.length) return [...r, ...v.map(x => (h.status && h.status.invis) ? x : x)]; } catch(x){} return r; }; }

/* Vorschau-Summe: Echo-Anteil = tatsaechlicher Verlust (HP + Block) aus dem Sandbox-Zug, also inkl. Mark/Bleed/Vulnerable, die das Echo im selben Zug legt */
{ const _inc = incomingFor;
  incomingFor = function(h){
    if(!h || !h.hero || h.dead || PREVIEW || MX || !echoes().length) return _inc.apply(this, arguments);
    const L = echoes().filter(e => e.intent && e.intent.omEcho && !e.intentDone && !e.frozen && !e.mindStun && pvOf(e));
    if(!L.length) return _inc.apply(this, arguments);
    INC_OFF = true; let base; try { base = _inc.apply(this, arguments); } finally { INC_OFF = false; }
    let add = 0; for(const e of L){ const p = pvOf(e); add += (p.r.eff && p.r.eff[h.id]) | 0; }
    if(add) h._incHits = [...(h._incHits || []), add];
    return base + add; }; }

/* ================================================================ Absicht (Planung) einhaengen */
{ const _ri = rollIntent;
  rollIntent = function(e){
    if(!isE(e) || PREVIEW || MX) return _ri.apply(this, arguments);
    const E = e.echo;
    if(E.pr === S.round && e.intent && e.intent.omEcho && !e.intentDone) return;
    const r = _ri.apply(this, arguments);
    try { e.intent = planEcho(e); e.intentDone = false; } catch(x){ console.error('echo plan', x); e.intent = {omEcho:1, name:'Mirror', cards:[]}; }
    PV.delete(e.id); PVT.delete(e.id); updateUnit(e); try { queueIncoming(); } catch(x){}
    return r; }; }

/* ================================================================ Ausfuehrung */
const flyCard = async (e, c) => {
  if(fast() || !e.el) return;
  try { const el = document.createElement('div'); el.className = 'omE-fly'; const d = CARDS[realKey(c.k)], a = d && d.art ? (typeof d.art === 'function' ? d.art() : d.art) : '';
    el.innerHTML = `<div class="omE-flyc ${d ? d.type : 'skill'}"><svg width="46" height="46" viewBox="0 0 54 54">${svgUid(a).replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')}</svg></div>`;
    const r = e.el.getBoundingClientRect(); el.style.left = (r.left + r.width / 2 - 28) + 'px'; el.style.top = (r.top + 10) + 'px'; document.body.appendChild(el);
    if(!(window.OMEA && OMEA.wind(e, {...c, k:realKey(c.k)}))) retrigger(e.el, 'lunge');      // Angriffskarten: Figur holt selbst aus (enemy_atk/ommathra_echo_atk.js)
    await sleep(520); el.remove(); } catch(x){} };
{ const _ea = enemyAction;
  enemyAction = async function(e){
    const it = e && e.intent;
    if(!isE(e) || !it || !it.omEcho || PREVIEW || MX) return _ea.apply(this, arguments);
    if(e.dead) return;
    try { const m = await measure(e); const f = m ? m.f : 1;
      const rr = {cards:{}, hits:{}, total:0, raw:0, extra:{}, eff:{}};
      await echoTurn(e, {f, live:true, rec:rr});
      (OMECHO.runs = OMECHO.runs || {})[e.id] = OMECHO.lastRun = {id:e.id, spec:e.echo.spec, round:S.round, f, pv:m ? m.r.hits : null, real:rr.hits, pvEff:m ? m.r.eff : null, realEff:rr.eff, pvSt:m ? Object.values(m.r.cards).map(c => c.sts) : null, realSt:Object.values(rr.cards).map(c => c.sts)}; }
    catch(x){ console.error('echo run', x); }
    PV.delete(e.id); PVT.delete(e.id);
    try { for(const h of heroList()) updateUnit(h); checkHeroDeaths(); updateUnit(e); queueIncoming(); } catch(x){} }; }
/* Boss: Reflect belebt ein gefallenes Echo (nur einmal je Echo) */
{ const _ea2 = enemyAction;
  enemyAction = async function(e){
    const it = e && e.intent; const r = await _ea2.apply(this, arguments);
    try { if(isB(e) && it && it.omx === 'reflect' && e.phase === 2 && !e.dead && !PREVIEW && !MX){ await revive(e); } } catch(x){ console.error('echo revive', x); }
    return r; }; }

/* ================================================================ Absichts-Anzeige (Faecher + Zahlen) */
const TCOL = {attack:['#e0524a', '#7a1a1a'], skill:['#a86ae0', '#4a1a7a'], block:['#4a8ae8', '#1a3a7a'], buff:['#f0c040', '#7a5a10']};
function mini(k, i, n){ const d = CARDS[realKey(k.k)] || {}, col = TCOL[d.type] || TCOL.skill; let a = d.art ? (typeof d.art === 'function' ? d.art() : d.art) : '';
  const inner = a ? `<svg width="18" height="18" viewBox="0 0 54 54">${svgUid(a).replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')}</svg>` : '';
  const rot = (i - (n - 1) / 2) * 9, dy = Math.abs(i - (n - 1) / 2) * 2;
  return `<span class="omE-mini" style="margin-left:${i ? -5 : 0}px;transform:translateY(${dy}px) rotate(${rot}deg);background:linear-gradient(160deg,${col[0]},${col[1]})"><span class="omE-mi">${inner}</span><span class="omE-mc">${k.x ? 'X' : k.cost}</span></span>`; }
function summary(e){
  const p = pvOf(e), per = {}, sts = {}; let blk = 0, heal = 0, ob = 0;
  if(p){ for(const id in p.r.hits) per[id] = p.r.hits[id].reduce((a, b) => a + b, 0);
    for(const ci in p.r.cards){ const C = p.r.cards[ci]; blk += C.blk; heal += C.heal; ob += C.ob; for(const [, k, n] of C.sts) sts[k] = (sts[k] | 0) + n; } }
  return {per, blk, heal, ob, sts, ready:!!p}; }
{ const _ih = intentHTML;
  intentHTML = function(e){
    const it = e && e.intent;
    if(!isE(e) || !it || !it.omEcho || e.mindStun || e.frozen) return _ih.apply(this, arguments);
    try { const S2 = summary(e), vals = Object.values(S2.per).filter(v => v > 0), lo = vals.length ? Math.min(...vals) : 0, hi = vals.length ? Math.max(...vals) : 0;
      const cs = it.cards.length > 5 ? it.cards.slice(0, 4) : it.cards, more = it.cards.length - cs.length;
      const fan = `<span class="omE-fan">${cs.map((k, i) => mini(k, i, cs.length)).join('')}${more ? `<span class="omE-more">+${more}</span>` : ''}</span>`;
      let nums = '';
      if(hi) nums += `<span class="omE-n atk">${SVG.intentAtk ? SVG.intentAtk : ''}${lo === hi ? hi : lo + '-' + hi}</span>`;
      if(S2.blk) nums += `<span class="omE-n blk">${SVG.shield ? SVG.shield(.5) : ''}${S2.blk}</span>`;
      if(S2.heal) nums += `<span class="omE-n heal">${SVG.roleHealIcon || ''}${S2.heal}</span>`;
      for(const k in S2.sts) nums += `<span class="omE-n deb">${SVG[k + 'Icon'] || SVG.debuffIcon || ''}${S2.sts[k]}</span>`;
      const html = `<span class="ip omE-ip">${fan}${nums ? `<span class="omE-nums">${nums}</span>` : ''}</span>`;
      const line = (icon, text) => `<div class="tl"><span class="ti">${icon}</span><span>${text}</span></div>`;
      const tip = `<b>${e.name}</b>` + line('', 'Plays its hero\'s cards against the party. <b>Hover</b> to see the cards.');
      return {html, tip:'Mirror: plays its hero\'s cards against the party.', tipHtml:tip}; } catch(x){ console.error('echo intent', x); return _ih.apply(this, arguments); } }; }

/* ================================================================ Hover: die Karten dieses Zuges als echte Karten (Text im Spiegel, Werte aus dem Sandbox-Lauf) */
const NAMEOF = id => { const H = MX ? MX.real.heroes : S.heroes, h = H && H[id]; return h ? hName(h) : 'a hero'; };
function fxOf(C, nHeroes){                       // Aufzeichnung einer Karte -> Ziel-/Wertliste fuer den Text
  const by = {}; for(const [id, v] of (C ? C.hits : [])) (by[id] = by[id] || []).push(v);
  const ids = Object.keys(by), all = nHeroes > 1 && ids.length >= nHeroes;
  const vs = ids.length ? by[ids[0]] : [];
  const st = {}; for(const [id, k, n] of (C ? C.sts : [])){ const x = st[k] = st[k] || {n:0, ids:new Set()}; x.n = Math.max(x.n, n); x.ids.add(id); }
  return {by, ids, all, vs, st, nH:nHeroes, blk:C ? C.blk : 0, heal:C ? C.heal : 0, ob:C ? C.ob : 0}; }
function mirrorText(html, fx){
  let h = html.replace(/<b class="(?:up|down|crit)">/g, m => m.includes('crit') ? m : '<b>');
  const B = n => `<b>${n}</b>`;
  const nH = fx.nH || 1;
  const who = fx.all ? ' to ALL heroes' : fx.ids.length === 1 ? ` to ${NAMEOF(fx.ids[0])}` : fx.ids.length > 1 ? ' to random heroes' : '';
  h = h.replace(/<span class="tgt">[^<]*<\/span>/g, '');
  h = h.replace(/(?:<br>)?\s*Draw <b>\d+<\/b> cards?[^.<]*\.?/g, '').replace(/(?:<br>)?\s*Gain <b>\d+<\/b> <span class="kwy">Energy<\/span>\.?/g, '').replace(/(?:<br>)?\s*The hero draws <b>\d+<\/b> cards?\.?/g, '');
  h = h.replace(/(?:<br>)?\s*<span class="kwy">Retain<\/span>\.?(<br>)?/g, '');
  if(fx.vs.length){ const vs = fx.vs, vt = vs.every(x => x === vs[0]) ? vs[0] : `${Math.min(...vs)}–${Math.max(...vs)}`;
    h = h.replace(/Deal <b>[^<]+<\/b> damage(?: to (?:a random enemy|ALL enemies|the [a-z]+ enemy|an enemy))?(?: twice| <b>\d+<\/b> times)?/, () => { const n = vs.length, rep = n === 2 ? ' twice' : n > 2 ? ` ${B(n)} times` : ''; return `Deal ${B(vt)} damage${who}${rep}`; }); }
  const SN = {Poison:'poison', Burn:'burn', Weak:'weak', Vulnerable:'vulnerable', Ice:'ice', Bleed:'bleed', Mark:'mark', Dream:'dream'};
  h = h.replace(/Apply <b>(\d+)<\/b> <span class="kwy">(Poison|Burn|Weak|Vulnerable|Ice|Bleed|Mark|Dream)<\/span>( to ALL enemies)?( per hit)?/g, (m, n, k, all, ph) => {
    const x = fx.st[SN[k]]; const nn = x ? x.n : 0; const tg = all || (x && x.ids.size > 1 && x.ids.size >= nH) ? ' to ALL heroes' : x && x.ids.size === 1 ? ` to ${NAMEOF([...x.ids][0])}` : '';
    return `Apply ${B(nn)} <span class="kwy">${k}</span>${tg}${ph || ''}`; });
  if(fx.blk) h = h.replace(/(ALL heroes gain|Gain) <b>\d+<\/b> <span class="kwy">Block<\/span>/, (m, w) => `Gain ${B(fx.blk)} <span class="kwy">Block</span>${fx.ob ? `, Ommathra ${B(fx.ob)}` : ''}`);
  if(fx.heal) h = h.replace(/Heal ALL heroes <b>\d+<\/b> HP/, `Heal ${B(fx.heal)} HP`).replace(/Heal <b>\d+<\/b> HP( twice| <b>\d+<\/b> times)?/, (m, r) => `Heal ${B(fx.heal)} HP`);
  h = h.replace(/\b(an|the|each|every|a random|ALL) enem(y|ies)\b/g, (m, a, p) => `${a} hero${p === 'ies' ? 'es' : ''}`).replace(/\benemies\b/g, 'heroes').replace(/\benemy\b/g, 'hero')
       .replace(/\ball heroes\b/g, 'the Echo').replace(/\bAny hero\b/g, 'the Echo');
  h = h.replace(/At the end of your turn/g, 'At the end of the Echo\u2019s turn').replace(/\bIf you have\b/g, 'If the Echo has')
       .replace(/\bto your hand\b/g, 'to its hand').replace(/\byour Spirit\b/g, 'its Spirit').replace(/\bYou lose\b/g, 'The Echo loses');
  h = h.replace(/^(?:\s|<br>)+/, '').replace(/(?:<br>\s*){2,}/g, '<br>').replace(/(?:<br>\s*)+$/, '');
  return h; }
function echoCards(e){
  const it = e.intent; if(!it || !it.omEcho || MX || PREVIEW) return [];
  const p = pvOf(e), out = [], nH = living().length;
  for(const k of it.cards){
    const c = cardOf({...k, k:realKey(k.k)}), fx = fxOf(p && p.r.cards[k.ci], nH);
    let el = null;
    mxOpen(e, {ui:true}); try { MX.P.hand = [c];
      let area = false; try { const sc = stats(c), d0 = cardD(c); area = !!(sc.aoe || d0.aoe || sc.healAll || d0.healAll || sc.dmgAll || sc.hitAll); } catch(x){}   /* 19.12.: Flaechenkarten zeigen immer 'ALL heroes' */
      const fxA = area ? {...fx, all:true} : fx;
      const _cd = cardDesc; cardDesc = function(cc){ const r = _cd.apply(this, arguments); return cc === c ? mirrorText(r, fxA) : r; };
      try { el = makeCard(c); } finally { cardDesc = _cd; } } catch(x){ console.warn('echo card', x); } finally { mxClose(); }
    if(el) out.push([el, k]);
    for(const gk of ((p && p.r.extra[k.ci]) || [])){ let el2 = null; const g = cardOf({k:gk}); mxOpen(e, {ui:true}); try { MX.P.hand = [g]; const _cd = cardDesc; cardDesc = function(cc){ const r = _cd.apply(this, arguments); return cc === g ? mirrorText(r, fxOf(null, nH)) : r; }; try { el2 = makeCard(g); } finally { cardDesc = _cd; } } catch(x){} finally { mxClose(); } if(el2) out.push([el2, {k:gk, cost:0, ci:k.ci, extra:1}]); } }
  return out; }
let HV = null, HVT = 0;
function hoverOpen(e){
  hoverClose(); if(!isE(e) || e.dead || !e.intent || !e.intent.omEcho || !e.el) return;
  const st = document.getElementById('stage'); if(!st) return;
  const list = echoCards(e); if(!list.length) return;
  const sprite = e.el.querySelector('.sprite') || e.el, s0 = st.getBoundingClientRect(), kk = 1280 / s0.width, r = sprite.getBoundingClientRect();
  const box = document.createElement('div'); box.id = 'omEHover'; box.className = 'omE-hover'; box.style.pointerEvents = 'none';   /* 19.12.: Box ueber dem Echo loeste mouseleave aus -> auf/zu in Schleife */
  box.innerHTML = `<div class="omE-hd">${e.name} plays this turn</div><div class="omE-row"></div>`;
  const row = box.querySelector('.omE-row');
  list.forEach(([el, k], i) => { const w = document.createElement('div'); w.className = 'omE-cw'; w.appendChild(el); const n = document.createElement('div'); n.className = 'omE-n1'; n.textContent = i + 1; w.appendChild(n); row.appendChild(w); });
  st.appendChild(box);
  row.querySelectorAll('.card').forEach(el => {                      // Titel nie unter die Kosten-Kugel, Beschreibung wie im normalen Renderer einpassen
    const n = el.querySelector('.cname'); if(n){ n.style.paddingLeft = '29px'; n.style.paddingRight = '8px'; n.style.boxSizing = 'border-box'; n.style.whiteSpace = 'nowrap'; let fs = parseFloat(getComputedStyle(n).fontSize) || 12, g = 0; while(n.scrollWidth > n.clientWidth + 1 && fs > 7 && g++ < 20){ fs -= 0.5; n.style.fontSize = fs + 'px'; } }
    try { fitCardDesc(el); } catch(x){} });
  const bw = box.getBoundingClientRect().width * kk;
  const cx = (r.left - s0.left + r.width / 2) * kk;
  const x0 = Math.max(8, Math.min(1280 - bw - 8, cx - bw / 2)), y = 44;
  box.style.top = y + 'px'; box.style.left = x0 + 'px';
  /* Hindernisse: Absicht/HP/Banner der Nicht-Echo-Gegner, Run-Leiste, Buttons, Helden-Leisten. Nie verdecken: Position nach links/rechts verschieben */
  const obs = []; const addO = el => { if(!el || box.contains(el)) return; const q = el.getBoundingClientRect(); if(q.width > 2 && q.height > 2) obs.push(q); };
  for(const u of (S.enemies || [])){ if(u.dead || !u.el || isE(u)) continue; u.el.querySelectorAll('.intent, .bars, .hpbar, [class*="name"], [class*="boss"], [class*="tag"], [class*="block"], [class*="shield"], [class*="blk"], .status, .statuses, [class*="stat"]').forEach(n => { if(!n.closest('.sprite')) addO(n); }); }
  for(const u of heroList()){ if(u.el) u.el.querySelectorAll('.bars, .hpbar, .hudstack').forEach(addO); }
  document.querySelectorAll('#runbar, .runbar, [class*="runmap"], [class*="rhomb"], #topbar button, .topbar button, #endTurn, .endturn').forEach(addO);
  [...document.querySelectorAll('button')].filter(b => /End Turn|Inventory|Menu|Stats/.test(b.textContent)).forEach(addO);
  const hit = bx => obs.reduce((a, q) => a + Math.max(0, Math.min(bx.right, q.right) - Math.max(bx.left, q.left)) * Math.max(0, Math.min(bx.bottom, q.bottom) - Math.max(bx.top, q.top)), 0);
  let bestX = x0, bestA = Infinity;
  const cands = [x0]; for(let d = 16; d <= 1280; d += 16){ cands.push(x0 - d, x0 + d); }
  for(const cxn of cands){ const xx = Math.max(8, Math.min(1280 - bw - 8, cxn)); box.style.left = xx + 'px'; const a = hit(box.getBoundingClientRect()); if(a < bestA - 1){ bestA = a; bestX = xx; } if(a === 0) break; }
  box.style.left = bestX + 'px';
  e.el.classList.add('hovered'); HV = {e, box}; }
function hoverClose(){ document.querySelectorAll('#omEHover').forEach(x => x.remove()); if(HV && HV.e && HV.e.el) HV.e.el.classList.remove('hovered'); HV = null; }
function bindHover(e){
  if(!e.el || e.el._omE) return; e.el._omE = 1;
  const on = () => { clearTimeout(HVT); hoverOpen(e); }, off = () => { clearTimeout(HVT); HVT = setTimeout(hoverClose, 120); };
  e.el.addEventListener('mouseenter', on); e.el.addEventListener('mouseleave', off);
  e.el.addEventListener('click', () => { if(HV && HV.e === e) hoverClose(); else hoverOpen(e); }); }
/* Zaehler des Echos ueber die echten Helden-Anzeigen (Momentum/Chain, Greed, Halo/Elemente/Spirit, Cheer/Boo, Payback, Sanity) */
const RCLS = new Set(['deadeye', 'stormweaver', 'rift']);
function echoHud(u){
  const bars = u.el.querySelector('.bars'); if(!bars) return;
  let hs = bars.querySelector('.omE-hud');
  if(!hs){ hs = document.createElement('div'); hs.className = 'hudstack omE-hud';
    hs.innerHTML = `${RCLS.has(u.echo.spec) ? '<div class="rhud"></div>' : ''}<div class="ghud"></div><div class="m2hud"></div><div class="sghud"></div>`; bars.prepend(hs);
    if(u.echo.spec === 'acolyte') bars.insertAdjacentHTML('beforeend', '<div class="sanity omE-san"><div class="sanfill"></div><span></span></div>'); }   // wie beim Helden direkt unter der Lebensleiste
  if(u.dead){ hs.innerHTML = ''; bars.querySelector('.omE-san')?.remove(); return; }
  mxOpen(u, {ui:true}); try { const P = MX.P;
    for(const f of [() => greedHud(P), () => m2Hud(P), () => sgHud(P), () => sfPmHud(P)]) try { f(); } catch(x){}
    const rh = hs.querySelector('.rhud');
    if(rh){ const lt = P.lastType, kind = lt === 'attack' ? 'atk' : lt === 'block' ? 'blk' : lt === 'buff' ? 'pwr' : lt ? 'skl' : 'none';
      const icon = {atk:SVG.sword(.3), blk:SVG.shield(.3), skl:RHUD_MAGIC, pwr:RHUD_POWER, none:''}[kind];
      let html = `<div class="rh-type rh-${kind}">${icon}</div>`; if(P.spec === 'stormweaver') try { html += swChainHud(P); } catch(x){} rh.innerHTML = html; }
    const sb = bars.querySelector('.omE-san'); if(sb) sanBar(sb, P.sanity ?? SANITY_MAX, Math.floor((P.corruption || 0) / 10)); }
  finally { mxClose(); } }
{ const _uu = updateUnit;
  updateUnit = function(u){ const r = _uu.apply(this, arguments);
    try { if(isE(u) && u.el && !PREVIEW && !MX){ try { echoHud(u); } catch(x){ console.warn('echo hud', x); } bindHover(u); if(u.dead) hoverClose(); if((u.servants || []).length || u.echo.spec === 'tidecaller') servantHud(u, u.el);
        const ic = u.el.querySelector('.intent'); if(ic && u.intent && u.intent.omEcho) ic.classList.remove('hidden'); } } catch(x){}
    return r; }; }
/* Absichtsboxen nebeneinander nie ueberlappen: Breite bis zum Nachbarn, Faecher staucht zuerst, Zahlen brechen in eine zweite Zeile um */
function fitIntents(){
  if(PREVIEW || MX) return;
  const L = (S.enemies || []).filter(u => !u.dead && u.el && u.el.isConnected);
  const cen = u => { const sp = u.el.querySelector('.sprite') || u.el, r = sp.getBoundingClientRect(); return r.left + r.width / 2; };
  for(const e of L){ if(!isE(e)) continue;
    const box = e.el.querySelector('.omE-ip'); if(!box) continue;
    const fan = box.querySelector('.omE-fan'), nums = box.querySelector('.omE-nums');
    const sc = (box.getBoundingClientRect().width / (box.offsetWidth || 1)) || 1, cx = cen(e), GAP = 8 * sc;
    let half = 1e9;
    for(const o of L){ if(o === e) continue; const ox = cen(o), d = Math.abs(ox - cx); if(d < 1) continue;
      let lim = d / 2;                                               // Nachbar-Echo: jede Box bleibt in ihrer Haelfte
      if(!isE(o)){ const ob = o.el.querySelector('.intent .ip, .intent'); if(ob && !ob.classList.contains('hidden')){ const r = ob.getBoundingClientRect(); if(r.width) lim = ox > cx ? r.left - cx : cx - r.right; } }
      half = Math.min(half, lim); }
    const W = Math.max(60, (half === 1e9 ? 600 : (2 * half - GAP)) / sc);
    box.style.maxWidth = W + 'px'; box.style.flexWrap = 'wrap'; box.style.justifyContent = 'center';
    const minis = fan ? [...fan.querySelectorAll('.omE-mini')] : [];
    const n = minis.length + (fan && fan.querySelector('.omE-more') ? 1 : 0);
    let ml = -5; const pad = 18;
    if(n > 1){ const need = 22 + (n - 1) * (22 + ml); if(need > W - pad) ml = Math.max(-17, Math.floor((W - pad - 22) / (n - 1) - 22)); }
    minis.forEach((m, i) => { m.style.marginLeft = (i ? ml : 0) + 'px'; });
    const mo = fan && fan.querySelector('.omE-more'); if(mo) mo.style.marginLeft = (minis.length ? ml : 0) + 'px';
    if(nums){ nums.style.flexBasis = ''; const fw = fan ? fan.offsetWidth : 0, nw = nums.scrollWidth; if(fw + 6 + nw + pad > W) nums.style.flexBasis = '100%'; } } }
let FIT = 0; const fitSoon = () => { if(FIT) return; FIT = requestAnimationFrame(() => { FIT = 0; try { fitIntents(); } catch(x){} }); };
addEventListener('resize', fitSoon);
{ const _uu2 = updateUnit; updateUnit = function(u){ const r = _uu2.apply(this, arguments); try { if(!PREVIEW && !MX && u && !u.hero && echoes().length) fitSoon(); } catch(x){} return r; }; }
document.addEventListener('click', ev => { if(HV && !ev.target.closest('.om-echo-unit') && !ev.target.closest('#omEHover')) hoverClose(); });

globalThis.OMECHO = {fitIntents, enter, shatter, els:elsOf, revive, isEcho:isE, echoes, planEcho, hoverOpen, hoverClose, echoCards, snapDeck, badOf, hitsFor, measure, sandbox, pvRefresh, PV, PVT, echoTurn, mxOpen, mxClose, MXget:() => MX, lastRun:null};
})();
