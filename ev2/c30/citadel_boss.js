/* ===== CITADEL (06.12.) Phase 3: Boss Archimedes Gearheart, the Clockwork King =====
   Entwurf: tools/biome_citadel.md Abschnitt 5. Koerper + 4 Arme (Saw, Grabber, Cannon, Repair) sind eigene Ziele, in P3 ersetzt der Reactor Core den Repair Arm.
   Zustand: body.elv = {rb:{kind:Runden}, rbase, md, cyc ...}, arm.elv = {mk2, kind}, core.elv = {cool, cr, cooled}; Statusspiegel in e.status.
   Arm-Plan haengt nur an der Runde (rollRound) und der Phase: deterministisch, koop-sicher. Hilfen (Klaenge, Symbole) aus P3 (citadel_p3.js). */
(() => {
const {NH, sc, EV, p3Sfx, defST, ico, G, O, gfx} = P3;
const ARMK = ['saw', 'grabber', 'cannon', 'repair'], ARMN = {saw:'Saw Arm', grabber:'Grabber Arm', cannon:'Cannon Arm', repair:'Repair Arm'}, ARMHP = {saw:24, cannon:22, grabber:22, repair:18};
const AF = 1.45 / .85;                                              // Arme sind weder Boss noch Elite: Aktionsstaerke wie beim Boss
const DF = .9;                                                      // Nutzer 06.12.: alle Schadenszahlen von Archimedes -10 % (rollIntent rundet, mind. 1)
const body = () => (S.enemies || []).find(o => o.elk === 'gearheart');
const arm = k => (S.enemies || []).find(o => o.elk === 'arm' + k);
const core = () => (S.enemies || []).find(o => o.elk === 'gearcore' && !o.dead);
const rollRound = () => S.phase === 'hero' ? S.round : S.round + 1;

/* ---------- Symbole ---------- */
SVG.cit_dome = ico(`<path d="M4 38Q4 8 20 6Q36 8 36 38Z" fill="#9ae8f0" fill-opacity=".55" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M4 38H36" stroke="${O}" stroke-width="4" stroke-linecap="round"/><path d="M22 7L18 17L24 22L19 34" stroke="${O}" stroke-width="2.4" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M10 28Q10 16 17 11" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".6"/>`);
SVG.cit_overclocked = ico(`${G(20, 25, 14, 11, 4.2, '#e0a845')}<path d="M24 5L13 24H20L16 42L29 20H22Z" fill="#ffe060" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`);
SVG.cit_meltdown = ico(`<circle cx="20" cy="23" r="17" fill="#3a0e0a" stroke="${O}" stroke-width="3"/><ellipse cx="20" cy="23" rx="14" ry="5.5" fill="none" stroke="#ff5a2a" stroke-width="2.6"/><ellipse cx="20" cy="23" rx="14" ry="5.5" fill="none" stroke="#ff5a2a" stroke-width="2.6" transform="rotate(60 20 23)"/><ellipse cx="20" cy="23" rx="14" ry="5.5" fill="none" stroke="#ff5a2a" stroke-width="2.6" transform="rotate(-60 20 23)"/><circle cx="20" cy="23" r="4.6" fill="#ffd060" stroke="${O}" stroke-width="1.6"/>`);
SVG.cit_coolant = ico(`<circle cx="20" cy="23" r="16" fill="#ff7a2a" stroke="${O}" stroke-width="3"/><circle cx="20" cy="23" r="9" fill="#ffd060"/><path d="M20 3V12M20 34V43M3 23H12M28 23H37M8 11L14 17M32 11L26 17M8 35L14 29M32 35L26 29" stroke="#bfefff" stroke-width="3" stroke-linecap="round"/>`);
SVG.cit_mk2 = ico(`<path d="M8 40L8 8L14 8L20 26L26 8L32 8L32 40" fill="none" stroke="${O}" stroke-width="7" stroke-linejoin="round"/><path d="M8 40L8 8L14 8L20 26L26 8L32 8L32 40" fill="none" stroke="#7ae0ff" stroke-width="3.2" stroke-linejoin="round"/><circle cx="8" cy="12" r="2" fill="#ffe060"/><circle cx="32" cy="12" r="2" fill="#ffe060"/>`);
const wrench = c => ico(`<g transform="rotate(35 20 23)"><path d="M16 6H24L26 14L22 18V40H18V18L14 14Z" fill="${c}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/></g>${G(30, 12, 7, 8, 2.6, '#e0a845')}`);
for(const k of ARMK){ SVG['cit_rebuild' + k] = wrench({saw:'#e0584a', cannon:'#8a8e9a', grabber:'#ffd040', repair:'#5ab86a'}[k]); }
for(const k of ARMK){ defST('rebuild' + k, 'cit_rebuild' + k, n => `Rebuilding the ${ARMN[k]}: it returns as a stronger Mk II in ${n} turn${n > 1 ? 's' : ''}. The Repair Arm speeds this up. Unremovable.`, {label:'Rebuild'}); }
defST('dome', 'cit_dome', n => `Shield Dome ${n}%: Gearheart takes ${n}% less damage. It is powered by his arms: damage to the arms weakens it. Unremovable.`, {show:n => n + '%', label:'Shield Dome'});
defST('overclocked', 'cit_overclocked', 'Overclocked: this arm deals +2 damage with every attack. Unremovable.', {flag:true, label:'Overclocked'});
defST('meltdown', 'cit_meltdown', n => `Meltdown ${n}: the reactor explodes in ${n} turn${n > 1 ? 's' : ''}. Cool the Reactor Core with Ice to delay it. Unremovable.`, {label:'Meltdown'});
defST('coolant', 'cit_coolant', 'Reactor Core: immune to damage. Only hit by targeted attacks, splash and area damage. Every 4 Ice cools it and delays the Meltdown by 1 turn. Unremovable.', {show:(n, u) => ((u && u.elv && u.elv.cool) | 0) + '/4', label:'Coolant'});
defST('mk2', 'cit_mk2', 'Mk II: rebuilt stronger with +30% max HP and a better attack. Unremovable.', {flag:true, label:'Mk II'});
defST('hauled', 'cit_hauled', 'Hauled: dragged to the front by the Grabber Arm.', {flag:true, locked:false, label:'Hauled'});
DEBUFF_SET.add('hauled'); DBF_COL.hauled = '#ffd040';
DBF_FX.hauled = (u, c, d) => { try { AX.icon(u, `<svg viewBox="-24 -90 48 110" width="48" height="110"><path d="M0 -90V-34" stroke="#140d0a" stroke-width="7" stroke-linecap="round"/><path d="M0 -90V-34" stroke="#9aa2b2" stroke-width="3.4" stroke-linecap="round"/><path d="M0 -34Q-20 -30 -16 -10Q-10 8 6 4Q18 0 14 -10" fill="none" stroke="#140d0a" stroke-width="9" stroke-linecap="round"/><path d="M0 -34Q-20 -30 -16 -10Q-10 8 6 4Q18 0 14 -10" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/></svg>`,
    [{transform:'translate(0,-50px)', opacity:0}, {transform:'translate(0,0)', opacity:1, offset:.3}, {transform:'translate(-14px,0)', opacity:1, offset:.7}, {transform:'translate(-30px,0)', opacity:0}], 640, {delay:d, z:27, at:'top', dy:40}); AX.sparks(u, [c, '#fff2b0'], 6, {dist:30, sz:3.4, shape:'shard', delay:d + 220, dur:460}); } catch(x){} };
{ const _sfx = AUDIO.sfx; AUDIO.sfx = function(n, o){ try { if(n === 'dbf' && o && o.k === 'hauled'){ p3Sfx('grab'); return; } } catch(x){} return _sfx.apply(this, arguments); }; }
GLOSS_STATUS.push(['cit_dome', 'Shield Dome', "Archimedes Gearheart takes less damage while his arms live: 90% times the share of arm HP left. Damage to the arms weakens it, the Repair Arm strengthens it. Unremovable."],
  ['cit_overclocked', 'Overclocked', 'The arms deal +2 damage with every attack. Unremovable.'],
  ['cit_meltdown', 'Meltdown', 'The reactor explodes when the counter runs out: Area attack, Burn, and damage to Gearheart himself. Cooling the Reactor Core with Ice delays it. Unremovable.'],
  ['cit_coolant', 'Reactor Core', 'Immune to damage. Only hit by targeted attacks, splash and area damage. Every 4 Ice cools it and delays the Meltdown by 1 turn.'],
  ['cit_mk2', 'Mk II', 'A rebuilt arm: +30% max HP and a better attack. Unremovable.'],
  ['cit_hauled', 'Hauled', 'Dragged to the front of the formation by the Grabber Arm.']);

/* ---------- Vorlagen ---------- */
const BDESC = 'The smallest mind in the city built all of it. Now he wants to see you take it apart. Four arms attack in pairs. Destroy them before they are rebuilt, or his dome and reactor will crush you.';
const ROT = [['saw', 'grabber'], ['grabber', 'saw'], ['cannon', 'repair'], ['grabber', 'cannon']];
ROT[0] = ['saw', 'cannon'];
const alive1 = k => { const a = arm(k); return !!a && !a.dead; };
function plan(b){ const ev = EV(b), i = Math.max(0, rollRound() - (ev.rbase | 0));
  if(b.phase >= 3){ const o = ['saw', 'cannon', 'grabber'].filter(alive1); return o.length ? [o[i % o.length]] : []; }
  if(b.phase === 2){ const P = []; for(let j = 0; j < 4 && P.length < 2; j++) for(const k of ROT[(i + j) % 4]) if(P.length < 2 && alive1(k) && !P.includes(k)) P.push(k); return P; }   // 07.12.: Entwurf P2 "fehlende uebersprungen" (vorher: tote Arme geplant, Koerper "2 arms" im Leerlauf)
  return ROT[i % 4]; }
const missing = (b, k) => !alive1(k);
const armAct = (e, k) => { const mk = EV(e).mk2, nh = NH(), f = AF;
  const R = n => Math.max(1, Math.round(n * DF * f));
  if(k === 'saw') return {atk:'front', dmg:R(mk ? 15 : 12), elx:'buzzsaw', name:'Buzzsaw'};
  if(k === 'cannon') return {atk:'back', dmg:R(mk ? 13 : 10), elx:'shell', name:'Back-Row Shell'};
  if(k === 'grabber') return {atk:'back', dmg:R(6), elx:'haul', name:'Haul In'};
  return {elx:'patch', name:'Patch Up', healA:Math.round((mk ? 14 : 10) * 1), block:R(6)}; };
const armAI = k => e => { const b = body(); if(!b || b.dead || EV(e).rbd) return {name:'Standby', elx:'idle'};
  return plan(b).includes(k) ? armAct(e, k) : {name:'Standby', elx:'idle'}; };
const bodyAI = e => { const ev = EV(e), b = e, i = Math.max(0, rollRound() - (ev.rbase | 0));
  if(e.phase >= 3){ if((ev.md | 0) === 1) return {atk:'aoe', dmg:24 * DF, elx:'meltdown', name:'Meltdown'};
    return i % 2 === 0 ? {atk:'aoe', dmg:6 * DF, elx:'spark', name:'Spark Spray', ...(hardOn() ? {strength:1} : {})} : {atk:'front', dmg:14 * DF, elx:'flail', name:'Flail'}; }
  const P = plan(e);
  if(e.phase === 1 && P.some(k => missing(e, k))) return {atk:'normal', dmg:8 * DF, elx:'jet', name:'Steam Jet'};
  if(e.phase === 2 && i % 3 === 2) return {atk:'aoe', dmg:6 * DF, elx:'pulse', name:'Dome Pulse', ...(hardOn() ? {rust:1} : {})};
  if(e.phase === 2 && P.length < 2) return {atk:'normal', dmg:8 * DF, elx:'jet', name:'Steam Jet'};   // weniger als 2 Arme: Ersatz Steam Jet (Entwurf)
  return {name:'Directing', elx:'direct'}; };
/* Koop (06.12.): Schnappschuss (Resync, Rejoin, Laden) speichert Gegner-KI nur als Verweis auf registrierte Funktionen (C3_SNAP_TABLES).
   armAI(k) und die Core-KI sind Closures: ohne Eintrag in BIOME_BOSSES fehlten sie nach dem Uebernehmen (e.ai null, Gast-Desync jede Runde). */
const ARM_AI = {}; for(const k of ARMK) ARM_AI[k] = armAI(k);
const CORE_AI = () => ({name:'Reactor', elx:'idle'});
const tmpl = (k) => ({key:'b_arm' + k, name:ARMN[k], hp:ARMHP[k], passive:{}, ai:ARM_AI[k], elk:'arm' + k, desc:'An arm of the Clockwork King. Destroy it, and he rebuilds it as a stronger Mk II.', flyer:false});
const BOSS_T = {id:'gearheart', key:'b_gearheart', name:'Archimedes Gearheart', hp:150, boss:true, phased:true, passive:{}, ai:bodyAI, elk:'gearheart', desc:BDESC, flyer:false};
const CORE_T = {key:'b_gearcore', name:'Reactor Core', hp:60, passive:{}, ai:CORE_AI, elk:'gearcore', desc:'The exposed reactor. Immune to damage, only Ice can cool it. Only hit by targeted attacks, splash and area damage.', flyer:false};
SVG.b_gearheart = EBA_ART.gearheart({phase:1}); SVG.b_gearcore = EBA_ART.reactorcore();
for(const k of ARMK) SVG['b_arm' + k] = EBA_ART.gearArm({kind:k});
const FULL = Object.assign({}, BOSS_T, {name:'Archimedes Gearheart, the Clockwork King'});
BIOME_BOSSES.gearheart = {id:'gearheart', key:'b_gearheart', name:'Archimedes Gearheart, the Clockwork King', hp:150, boss:true, phased:true, desc:BDESC, ai:bodyAI};
BIOME_BOSSES.gearheart.partAI = Object.assign({core:CORE_AI}, ARM_AI);   // registriert fuer c3SnapEnc/Dec (siehe oben)
BIOME_BOSS_T.gearheart = Object.assign({}, BOSS_T, {name:'Archimedes Gearheart, the Clockwork King', nick:'Archimedes Gearheart'});
BOSS_PHASES.b_gearheart = {
  2:{name:'The Upgrade', desc:'The surviving arms are welded to the throne and Overclocked. A Shield Dome, powered by the arms, protects Archimedes.', enter:async e => p2(e)},
  3:{name:'Self-Destruct', desc:'The dome shatters, the Repair Arm is torn off and the Reactor Core is exposed. Cool it with Ice or the Meltdown hits everyone.', enter:async e => p3(e)}};
BOSS_PHASES.b_gearheart[2].name = 'The Upgrade';

/* ---------- Spawn: Koerper + 4 Arme ---------- */
{ const _sb = spawnBiome;
  spawnBiome = function(kind){ const r = _sb.apply(this, arguments);
    try { if(kind === 'boss' && BIOMES[S.biome] && BIOMES[S.biome].boss === 'gearheart'){ const mult = r.list[r.list.length - 1].mult || roomMult(S.room, 'boss');
        const T = BIOME_BOSS_T.gearheart, b = makeEnemy(T, mult); b.name = 'Archimedes Gearheart';
        const A = {}; for(const k of ARMK) A[k] = makeEnemy(tmpl(k), mult);
        r.list = [A.saw, A.grabber, b, A.cannon, A.repair]; r.special = T; } } catch(x){ console.error('gearheart spawn', x); }
    return r; }; }
{ const _me = makeEnemy;
  makeEnemy = function(t){ const e = _me.apply(this, arguments);
    if(t && t.elk && (t.elk === 'gearheart' || t.elk === 'gearcore' || /^arm(saw|cannon|grabber|repair)$/.test(t.elk))){ e.elk = t.elk; const ev = EV(e);
      if(t.elk === 'gearheart'){ ev.rb = {}; ev.rbase = 1; ev.md = 0; }
      if(t.elk === 'gearcore'){ ev.cool = 0; e.status.coolant = '0'; e.elite = false; e.objOnly = true; } }
    return e; }; }

/* ---------- Absicht: Ziele, Aufschlaege ---------- */
{ const _at = atkTargets;
  atkTargets = function(e, it){ let r = _at.apply(this, arguments);
    try { if(e && e.elk === 'armcannon' && it && it.elx === 'shell'){ const L = formationLiving(); if(L.length){ const n = L.length;
          const T = tauntOn(e) && r.length ? r[0][0] : null;            // 07.12.: Taunt lenkt den Hauptschuss um (Basis-Ziel r[0] = Taunt-/Duell-Held), Nachbar wie sonst
          if(T && L.includes(T)){ const j = L.indexOf(T), nb = L[j + 1] || L[j - 1]; r = [[T, 1], ...(nb ? [[nb, n >= 3 ? 1 : .5]] : [])]; }
          else r = n >= 3 ? [[L[n - 1], 1], [L[n - 2], 1]] : n === 2 ? [[L[1], 1], [L[0], .5]] : [[L[0], 1]]; } } } catch(x){}
    return r; }; }
{ const _am = c3AtkMod;
  c3AtkMod = function(e, v){ v = _am.apply(this, arguments);
    try { if(e && e.status && e.status.overclocked) v += Math.max(1, Math.round(2 * DF * (e.mult || 1) * 1.45 * (PARTY_DMG[NH()] || 1))); } catch(x){}
    return v; }; }

/* Reihenfolge: der Grabber zieht VOR Saege und Kanone (Entwurf: der hergezogene Held faengt die Saege). Die Absichten von Saege/Kanone zeigen die Aufstellung nach dem Zug. */
const haulPend = () => { const g = arm('grabber'); return !!(g && !g.dead && !g.frozen && !g.mindStun && !g.intentDone && g.intent && g.intent.elx === 'haul' && NH() > 1); };
/* 18.12.: stirbt der hinterste Held schon am Haul-Treffer, wird er nicht nach vorn gezogen -> Vorschau ohne virtuelle Aufstellung */
const haulKills = bk => { try { const g = arm('grabber'), it = g && g.intent; if(!it || !it.dmg || !bk) return false; const st = bk.status || {};
  let v = Math.round(c3GuardMul(g, bk) * attackValue(g, it.dmg)); if(st.vulnerable) v = Math.round(v * VULN_MULT); if(st.intangible) v = Math.min(v, 1); if(st.invis && formationLiving().length > 1) return false;
  return Math.max(0, v - (bk.block || 0)) >= bk.hp; } catch(x){ return false; } };
/* Taunt (07.12.): vorne stehender Taunt-Held oder Duell-Taunt -> Einzelziele gehen auf ihn. Nur lesen (tauntHero() loescht sonst Taunts, hier mit virtueller Aufstellung falsch). */
const tauntOn = e => { try { if(e && typeof c3DuelTaunter === 'function' && c3DuelTaunter(e)) return true; if(e && typeof dmTauntedBy === 'function' && dmTauntedBy(e)) return true; } catch(x){}
  const L = formationLiving(); return !!(L[0] && L[0].status && L[0].status.taunt); };
{ const _at2 = atkTargets;
  atkTargets = function(e, it){
    let virt = null;
    try { if(e && (e.elk === 'armsaw' || e.elk === 'armcannon' || e.elk === 'gearheart') && haulPend() && !tauntOn(e) && !tauntOn(arm('grabber'))){ const L = formationLiving(), bk = L[L.length - 1]; if(L.length > 1 && bk && !haulKills(bk)) virt = [bk.id, ...formationOrder().filter(id => id !== bk.id && id !== 'golem')]; } } catch(x){}
    if(!virt) return _at2.apply(this, arguments);
    const sv = S.formation; S.formation = virt; try { return _at2.apply(this, arguments); } finally { S.formation = sv; } }; }
{ const _etg = enemyTurn;
  enemyTurn = async function(){ let sw = null;
    try { if(!PREVIEW){ const i = S.enemies.findIndex(o => o.elk === 'armsaw'), j = S.enemies.findIndex(o => o.elk === 'armgrabber'); if(i >= 0 && j > i){ const a = S.enemies[i]; S.enemies[i] = S.enemies[j]; S.enemies[j] = a; sw = [a, S.enemies[i]]; } } } catch(x){}
    try { return await _etg.apply(this, arguments); }
    finally { try { if(sw){ const i = S.enemies.indexOf(sw[0]), j = S.enemies.indexOf(sw[1]); if(i >= 0 && j >= 0){ S.enemies[i] = sw[1]; S.enemies[j] = sw[0]; } } } catch(x){} } }; }

/* ---------- Dome, Core, Schaden ---------- */
function domeSync(){ const b = body(); if(!b || b.dead || b.phase !== 2 || PREVIEW) return;
  let cur = 0, mx = 0; for(const k of ARMK){ const a = arm(k); if(!a) continue; mx += a.maxHp; if(!a.dead) cur += Math.max(0, a.hp); }
  const d = mx > 0 ? Math.round(90 * cur / mx) : 0, was = b.status.dome | 0;
  if(d) b.status.dome = d; else delete b.status.dome;
  if(was && !d && gfx()){ p3Sfx('dome'); try { AX.sparks(b, ['#9ae8f0', '#fff', '#c8fff4'], 16, {dist:70, sz:6, shape:'shard', grav:90, dur:800}); AX.flash(b, '#9ae8f0', {b:1.4}); } catch(x){} }
  updateUnit(b); }
{ const _dd = dealDamage;
  dealDamage = function(t, amount){
    if(!t || t.hero) return _dd.apply(this, arguments);
    if(t.elk === 'gearcore'){ if(!PREVIEW && amount > 0 && t.el) try { floatText(t, 'Immune', 'blk'); } catch(x){} return 0; }
    if(t.elk === 'gearheart' && t.phase === 2 && t.status && t.status.dome > 0 && amount > 0) arguments[1] = Math.max(1, Math.round(amount * (1 - t.status.dome / 100)));
    const was = t.hp, r = _dd.apply(this, arguments);
    try { if(!PREVIEW && /^arm/.test(t.elk || '') && t.hp !== was) domeSync(); } catch(x){}
    return r; }; }
{ const _lh = loseHP; loseHP = function(t, amount){ if(t && t.elk === 'gearcore') return 0; const was = t && t.hp, r = _lh.apply(this, arguments); try { if(!PREVIEW && t && /^arm/.test(t.elk || '') && t.hp !== was) domeSync(); } catch(x){} return r; }; }
{ const _as = applyStatus;
  applyStatus = function(u, key, n){
    if(u && u.elk === 'gearcore'){ if(key === 'ice' && n > 0 && !PREVIEW && (S._coreAim === u || S._coreArea)) cool(u, n); return; }   // 12.12.: Objekt: Eis zaehlt bei gezieltem Anwaehlen (_coreAim) und bei Splash/AoE (_coreArea, vom Gruppenbau gesetzt); Zufall/Back/Auto-Ziele erreichen den Core nie (alive() blendet ihn aus)
    return _as.apply(this, arguments); }; }
function cool(c, n){ const ev = EV(c), b = body(); if(!b || b.dead) return; if(ev.cr !== S.round){ ev.cr = S.round; ev.cooled = 0; }
  ev.cool = (ev.cool | 0) + n; const lim = NH() >= 3 ? 2 : 1;
  while(ev.cool >= 4){ ev.cool -= 4; if(ev.cooled < lim && (EV(b).md | 0) < 5){ ev.cooled++; EV(b).md = (EV(b).md | 0) + 1; b.status.meltdown = EV(b).md;
      if(gfx()){ p3Sfx('cool'); try { AX.flash(c, '#bfefff', {b:1.5}); AX.ring(c, '#bfefff', 100, {at:'feet', flat:true, dur:520}); AX.sparks(c, ['#bfefff', '#fff', '#8ad0f0'], 12, {dist:60, sz:5, shape:'shard', dur:700}); } catch(x){} }
      if(b.intent && b.intent.elx === 'meltdown' && !b.intentDone && EV(b).md >= 2){ b.intentDone = false; rollIntent(b); } } }
  c.status.coolant = ev.cool > 0 ? ev.cool : '0'; updateUnit(c); updateUnit(b); }
{ const _sr = startRound; startRound = function(){ try { const c = core(); if(c && !PREVIEW){ EV(c).cool = 0; c.status.coolant = '0'; updateUnit(c); } } catch(x){} return _sr.apply(this, arguments); }; }
{ const _et = enemyTurn; enemyTurn = async function(){ try { for(const h of heroList()) if(h.status && h.status.hauled){ delete h.status.hauled; updateUnit(h); } } catch(x){} return _et.apply(this, arguments); }; }

/* 12.12.: Reactor Core ist ein Objekt (e.objOnly): alive() blendet ihn aus (Zufall, Back Attack, Counter Punch, Auto-Ziel, Taunt, Splash), getroffen/gekuehlt wird er nur, wenn die Karte ihn ausdruecklich als Ziel hat. */
{ const _pcc = playCard;
  playCard = async function(h, i, target){
    const prev = S._coreAim; let tg = target; try { if(tg && typeof tg !== 'object') tg = (S.enemies || []).find(o => o.id === tg); } catch(x){}
    S._coreAim = tg && tg.elk === 'gearcore' ? tg : null;
    try { return await _pcc.apply(this, arguments); } finally { S._coreAim = prev; } }; }

/* 12.12. (Nutzerregel): Der Core wird getroffen von gezielten Angriffen (Spieler waehlt ihn), Splash/Nachbarn (Radius-Gem, adjacent, Pierce) und AoE
   (ALL enemies, Flaechenkarten, iceAll, Blizzard). Er wird NICHT getroffen von Zufall, Back Attacks, Counter Punch, Dienern, Gem-Wiederholungen ohne Ziel,
   Bounce/Ketten, Taunt (alles ueber alive(), das ihn ausblendet). Schaden bleibt wirkungslos (loseHP -> 0), nur Eis kuehlt. Gruppenbau erweitert gezielt um den Core. */
const coreAny = () => (S.enemies || []).find(o => o.elk === 'gearcore' && !o.dead);
const allT = () => (S.enemies || []).filter(o => !o.dead);
window.citAoe = function(){ if(coreAny()) S._coreArea = true; return allT(); };
{ const _wn = withNeighbors;
  withNeighbors = function(primary, n){ const c = coreAny(); if(!c) return _wn.apply(this, arguments);
    const list = allT(), idx = list.indexOf(primary);
    const others = list.filter(e => e !== primary).sort((a, b) => Math.abs(list.indexOf(a) - idx) - Math.abs(list.indexOf(b) - idx));
    const r = [primary, ...others.slice(0, n)]; if(r.includes(c)) S._coreArea = true; return r; }; }
{ const _chg = cardHitGroup;
  cardHitGroup = function(c, s, primary, AL){ const co = coreAny(); if(!co) return _chg.apply(this, arguments);
    const r = _chg.call(this, c, s, primary, allT()); if(r.includes(co)) S._coreArea = true; return r; }; }
{ const _pc2 = playCard; playCard = async function(){ const prev = S._coreArea; S._coreArea = false; try { return await _pc2.apply(this, arguments); } finally { S._coreArea = prev; } }; }

/* ---------- Phasen ---------- */
function rerollAll(){ if(PREVIEW || S.phase === 'enemy') return; for(const x of S.enemies) if(!x.dead && (x.elk === 'gearheart' || /^arm/.test(x.elk || ''))){ x.intentDone = false; rollIntent(x); } }
async function p2(b){
  const ev = EV(b); ev.rb = {}; ev.rbase = rollRound();
  for(const k of ARMK){ delete b.status['rebuild' + k]; const a = arm(k); if(!a) continue; if(a.dead){ if(a.el) a.el.classList.add('dead'), a.el.classList.remove('cit-rebuild'); EV(a).rbd = 0; } else { a.status.overclocked = 1; updateUnit(a); } }
  if(gfx()){ p3Sfx('weld'); for(const k of ARMK){ const a = arm(k); if(a && !a.dead) try { AX.sparks(a, ['#ffb04a', '#fff2b0'], 9, {dist:40, sz:4, shape:'spark', dur:600}); } catch(x){} } await sleep(500); }
  domeSync(); b.status.dome = b.status.dome || 1; domeSync(); updateUnit(b); rerollAll();
}
async function p3(b){
  const ev = EV(b); ev.rbase = rollRound(); ev.md = 5; b.status.meltdown = 5; delete b.status.dome;
  for(const k of ARMK) if(arm(k)) delete b.status['rebuild' + k];
  const rp = arm('repair'); let idx = S.enemies.indexOf(rp);
  if(rp && !rp.dead){ if(gfx()){ p3Sfx('boom'); try { AX.sparks(rp, ['#ffb04a', '#8a8e9a', '#5ab86a'], 16, {dist:70, sz:6, shape:'shard', grav:120, dur:800}); AX.flash(rp, '#ff8a2a', {b:1.5}); } catch(x){} }
    rp.hp = 0; rp.dead = true; rp.intentDone = true; rp.status = {}; updateUnit(rp); if(rp.el) setTimeout(() => rp.el.classList.add('dead'), gfx() ? 450 : 0); }
  else if(rp && rp.el) rp.el.classList.add('dead');
  for(const k of ARMK) { const a = arm(k); if(a && a.dead && a.el) a.el.classList.remove('cit-rebuild'); EV(a || {}).rbd = 0; }
  if(!core()){ const c = makeEnemy(CORE_T, b.mult); const at = idx >= 0 ? idx + 1 : S.enemies.length; S.enemies.splice(at, 0, c);
    if(!PREVIEW){ const el = buildUnit(c, false); (rp && rp.el ? rp.el : b.el).after(el); el.classList.add('summoned'); try { fitEnemySide(); } catch(x){} rollIntent(c); c.intentDone = true; updateUnit(c); } }
  if(gfx()){ p3Sfx('alarm'); citAlarm(true); try { AX.flash(b, '#ff3a1a', {b:1.5}); } catch(x){} await sleep(600); }
  updateUnit(b); rerollAll();
}

/* ---------- Tod eines Arms (P1: Neubau) und des Koerpers ---------- */
let DYING = false;
{ const _ke = killEnemy;
  killEnemy = function(e){
    const was = e && e.dead, r = _ke.apply(this, arguments);
    try { if(PREVIEW && e && !was && e.dead && e.elk === 'gearheart'){                 // 20.12.: Kartenvorschau: faellt Archimedes, fallen Arme/Kern mit (wie unten, nur Zustand)
        for(const o of S.enemies || []) if(o !== e && !o.dead && (/^arm/.test(o.elk || '') || o.elk === 'gearcore')){ o.dead = true; o.hp = 0; } }
      if(PREVIEW || !e || was) return r;
      const b = body();
      if(/^arm/.test(e.elk || '') && b && !b.dead){ if(b.phase === 1){ const k = e.elk.slice(3); EV(b).rb[k] = 3; b.status['rebuild' + k] = 3; EV(e).rbd = 1; e.regrowIn = 0;
          if(e.el){ e.el.classList.add('cit-rebuild'); } updateUnit(b); }
        domeSync(); }
      if(e.elk === 'gearheart'){ DYING = !window.CIT3_DIE; const L = (S.enemies || []).filter(o => o !== e && !o.dead && (/^arm/.test(o.elk || '') || o.elk === 'gearcore'));
        for(const o of S.enemies) if(o !== e && /^arm/.test(o.elk || '')){ EV(o).rbd = 0; if(o.el) o.el.classList.remove('cit-rebuild'); if(o.dead && o.el) o.el.classList.add('dead'); }
        for(const o of L){ o.dead = true; o.hp = 0; o.intentDone = true; o.status = {}; o.block = 0; updateUnit(o); if(o.el) setTimeout(() => o.el.classList.add('dead'), 600); }
        if(!window.CIT3_DIE) bossDie(e, L); }
    } catch(x){ console.error('gearheart kill', x); }
    return r; }; }
function bossDie(e, L){ if(!gfx() || !window.EATK_LIB) return; const E = EATK_LIB, b = E.box(e); if(!b) return; const sp = e.el.querySelector('.sprite');
  const GOLD = ['#ffe8a0', '#e0a845', '#a8702c'], STEAM = ['#eef0f4', '#c8ccd8', '#a8acb8'], FIRE = ['#ffd060', '#ff7a2a', '#e8402a'];
  if(sp) sp.animate([{transform:'none'}, {transform:'translateX(-4px) rotate(-1deg)', offset:.1}, {transform:'translateX(4px) rotate(1deg)', offset:.2}, {transform:'translateX(-3px)', offset:.3}, {transform:'translateY(10px) scale(1.02,.94)', offset:.7}, {transform:'translateY(26px) scale(1.06,.72)'}], {duration:1600 / (OPT.speed || 1), fill:'forwards', easing:'ease-in'});
  for(let i = 0; i < 7; i++){ E.burst(b.x + b.w * (.2 + (i * 37 % 60) / 100), b.y + b.h * (.25 + (i * 23 % 50) / 100), {n:10, cols:i % 2 ? FIRE : GOLD, shape:['chip', 'spark', 'ember'], spd:56, dir:-90, spread:220, grav:150, size:5.6, life:800}, i * 190); E.flash(b.cx, b.y + b.h * .4, '#ffb050', 50, i * 190, .45); }
  E.burst(b.cx, b.y + b.h * .2, {n:12, cols:STEAM, shape:'puff', spd:40, dir:-90, spread:120, grav:-50, size:7, life:1100, spin:0}, 400);
  E.burst(b.cx, b.y + b.h * .15, {n:3, cols:['#e0a845', '#5ab86a'], shape:'chip', spd:90, dir:-80, spread:60, grav:240, size:9, life:1400}, 900);   // Krone + Gnomenhut fliegen davon
  for(let i = 0; i < 3; i++) E.ring(b.cx, b.bot, '#ffb050', b.w * .8, 500 + i * 250, 4, .3); E.shake(6, 600);
  for(const o of L){ const q = E.box(o); if(q){ E.burst(q.cx, q.y + q.h * .5, {n:8, cols:GOLD, shape:['chip', 'spark'], spd:46, dir:-90, spread:200, grav:160, size:5, life:700}, 300); } } }
{ const _sfx = AUDIO.sfx; AUDIO.sfx = function(n, o){ if(n === 'death' && DYING){ DYING = false; p3Sfx('dieBoss'); return; } return _sfx.apply(this, arguments); }; }

/* ---------- Aktionen ---------- */
const kindOf = e => (e.elk || '').slice(3);
{ const _ea = enemyAction;
  enemyAction = async function(e){
    const it = e && e.intent, mine = e && (e.elk === 'gearheart' || /^arm/.test(e.elk || '') || e.elk === 'gearcore');
    if(!mine || !it) return _ea.apply(this, arguments);
    const ev = EV(e);
    try {
      if(it.elx === 'idle' || e.elk === 'gearcore') return;
      if(e.elk === 'gearheart'){ const b = e;
        if(b.phase === 1){ for(const k of ARMK) if(ev.rb[k] > 0){ ev.rb[k]--; if(ev.rb[k] <= 0){ delete ev.rb[k]; delete b.status['rebuild' + k]; rebuild(k); } else b.status['rebuild' + k] = ev.rb[k]; } updateUnit(b); }
        if(b.phase >= 3){ ev.md = Math.max(0, (ev.md | 0) - 1); b.status.meltdown = ev.md > 0 ? ev.md : '0'; updateUnit(b); }
        if(it.elx === 'direct'){ await sleep(gfx() ? 350 : 0); return; } }
      if(it.elx === 'patch'){ await patch(e); return; }
    } catch(x){ console.error('gearheart pre', x); }
    let hp0 = null; if(it.elx === 'haul'){ try { const T = atkTargets(e, it); hp0 = (T[0] && T[0][0]) || backOf() || {}; } catch(x){ hp0 = backOf() || {}; } }   // gezogen wird, wen der Greifer trifft (Taunt: der Taunt-Held, bleibt vorn)
    /* 11.12. (Bugreport): stirbt der Greifer am Konter (Thorns, Counterhit, Static Armor ...), nachdem die Klaue getroffen hat, wird der Held
       trotzdem nach vorn gezogen. Vorher brach der Zug ab, die Animation hatte den Helden aber schon auf den Nachbarn gezogen (zwei Helden
       uebereinander) und liess ihn dann zurueckrutschen. Ob getroffen wurde, ist reine Spiellogik (plOnHit), also auf allen Clients gleich. */
    const hh = it.elx === 'haul' ? (HAUL_HIT = {e, h:hp0, hit:false}) : null;
    let r; try { r = await _ea.apply(this, arguments); } finally { if(HAUL_HIT === hh) HAUL_HIT = null; }
    try { if(e.dead && !(hh && hh.hit)) return r;
      if(it.elx === 'haul'){ const h = hp0; if(h && h.id && S.heroes[h.id] === h && !h.dead){ const mk = EV(e).mk2;
          if(NH() > 1 && h.id !== 'golem'){ const L = formationOrder().filter(id => id !== 'golem'); S.formation = [h.id, ...L.filter(id => id !== h.id)]; arrangePlayerSide(); applyStatus(h, 'hauled', 1); if(gfx()) await sleep(260); }
          if(NH() === 1 || mk) applyStatus(h, 'weak', 1);
          applyStatus(h, 'rust', 1); } }
      if(it.elx === 'meltdown'){ const L = heroList().filter(h => !h.dead); for(const h of L) applyStatus(h, 'burn', 2 + enemyDotBonus());
        const self = Math.max(0, Math.min(Math.round(e.maxHp * .2), e.hp - 1)); if(self > 0){ loseHP(e, self, 'dmg'); if(!e.dead && e.hp < 1) e.hp = 1; }   // Vulnerable erhoeht den Selbstschaden: er toetet nie
        EV(e).md = 3; e.status.meltdown = 3;
        if(gfx()){ p3Sfx('boom'); try { EATK_LIB.shake(8, 500); const c = core(); if(c){ AX.flash(c, '#ffd060', {b:1.8}); } AX.flash(e, '#ff5a2a', {b:1.6}); } catch(x){} await sleep(400); }
        updateUnit(e); }
    } catch(x){ console.error('gearheart post', x); }
    return r; }; }
const backOf = () => { const L = formationLiving(); return L[L.length - 1]; };
let HAUL_HIT = null;   // {e, h, hit}: Greifer-Treffer gelandet (fuer Haul trotz Konter-Tod)
{ const _ph = plOnHit; plOnHit = function(h, dealt, b0, e){ try { const q = HAUL_HIT; if(q && e === q.e && h === q.h) q.hit = true; } catch(x){} return _ph.apply(this, arguments); }; }
function rebuild(k){ const a = arm(k); if(!a) return; const ev = EV(a);
  if(!ev.mk2){ ev.mk2 = 1; a.maxHp = Math.round(a.maxHp * 1.3); }
  a.dead = false; a.hp = a.maxHp; a.block = 0; a.status = {mk2:1}; a.frozen = false; a.intentDone = true; ev.rbd = 0; a.intent = {name:'Standby', elx:'idle'};
  const b = body(); if(b && b.phase >= 2) a.status.overclocked = 1;
  if(a.el){ a.el.classList.remove('cit-rebuild', 'dead'); if(gfx()){ p3Sfx('rebuild'); try { a.el.animate([{opacity:0, transform:'translateY(-20px) scale(.8)'}, {opacity:1, transform:'none'}], {duration:500 / (OPT.speed || 1)}); AX.sparks(a, ['#7ae0ff', '#ffe060', '#fff'], 12, {dist:50, sz:4, shape:'spark', dur:600}); } catch(x){} } }
  updateUnit(a); }
async function patch(e){ const b = body(), ev = EV(e), h = EV(b), mk = ev.mk2; let did = false;
  const arms = ARMK.map(arm).filter(a => a && !a.dead && a.hp < a.maxHp).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp);
  if(arms.length){ const a = arms[0]; heal(a, Math.round((mk ? 14 : 10) * (e.mult || 1) * 1.45 * ENEMY_HEAL_MULT)); gainBlock(a, Math.max(1, Math.round(6 * (e.mult || 1) * 1.45))); did = true; domeSync(); }
  const rk = ARMK.filter(k => h.rb && h.rb[k] > 0);
  if(rk.length){ const k = rk[0]; h.rb[k]--; did = true; if(h.rb[k] <= 0){ delete h.rb[k]; delete b.status['rebuild' + k]; rebuild(k); } else b.status['rebuild' + k] = h.rb[k]; updateUnit(b); }
  if(!did) gainBlock(b, Math.max(1, Math.round(10 * (b.mult || 1) * 1.45)));
  if(gfx()){ p3Sfx('patch'); try { AX.sparks(e, ['#5ab86a', '#fff', '#ffe060'], 8, {dist:40, sz:4, shape:'spark', dur:560}); } catch(x){} await sleep(380); } }

/* ---------- Anzeige: Intent-Zeilen ---------- */
{ const _ih = intentHTML;
  intentHTML = function(e){ const r = _ih.apply(this, arguments);
    try { const it = e && e.intent; if(!it || !it.elx || e.frozen || e.mindStun || !(e.elk === 'gearheart' || /^arm/.test(e.elk || ''))) return r;
      const add = (pill, icon, text) => { if(pill) r.html += pill; r.tip += (r.tip.endsWith(': ') ? '' : ', ') + text.replace(/<[^>]+>/g, ''); r.tipHtml += `<div class="tl"><span class="ti">${icon}</span><span>${text}</span></div>`; };
      const b = body();
      if(it.elx === 'idle') add('<span class="ip frz">Standby</span>', SVG.cit_mk2, 'Standby: this arm does not act this round');
      if(it.elx === 'direct' && b){ const P = b.phase >= 3 ? [] : plan(b); add(`<span class="ip buf">${P.length} arm${P.length === 1 ? '' : 's'}</span>`, SVG.cit_overclocked, P.length ? `Directs ${P.length === 1 ? 'one arm' : 'two arms'} this round: <b>${P.map(k => ARMN[k]).join(' + ')}</b>. Watch their intents.` : 'Directs his arms'); }
      if(it.elx === 'jet') add('', SVG.cit_overclocked, 'Steam Jet: an arm is missing, so the throne attacks itself');
      if(it.elx === 'shell') add('', SVG.cit_dome, NH() >= 3 ? 'Shells the <b>two rearmost</b> heroes.' : NH() === 2 ? 'Hits the rearmost hero, half damage to the next.' : 'Shells the hero. Taunt does not redirect it.');
      if(it.elx === 'haul') add('<span class="ip deb">' + SVG.cit_hauled + '</span><span class="ip deb">' + (SVG.citRustIcon || '') + '1</span>', SVG.cit_hauled, (NH() > 1 ? `Hits the rearmost hero and <b>drags him to the front</b>${EV(e).mk2 ? ', Weak 1' : ''}` : 'Alone, the hero is not dragged: <b>Weak 1</b> instead') + `. Its oily clamp adds <b>1 Rust</b> (the next Block gain is lost).`);
      if(it.elx === 'patch') add(`<span class="ip buf">${SVG.cit_rebuildrepair}</span>`, SVG.cit_rebuildrepair, `Patch Up: heals the most damaged arm for <b>${Math.round((EV(e).mk2 ? 14 : 10) * (e.mult || 1) * 1.45 * ENEMY_HEAL_MULT)}</b> and gives it Block, speeds up a rebuild by 1 turn. If all is well: Block for the throne.`);
      if(it.elx === 'pulse') add('', SVG.cit_dome, 'Dome Pulse: the dome discharges on every hero');
      if(it.elx === 'meltdown') add(`<span class="ip atk at-aoe">${SVG.cit_meltdown}</span>`, SVG.cit_meltdown, 'Meltdown: <b>Burn 2</b> on every hero, and Gearheart takes 20% of his max HP as damage. Cool the Reactor Core with Ice to stop it this turn.');
    } catch(x){}
    return r; }; }

/* Reactor Core ist immun: HP-Leiste aus, sichtbar bleiben Kuehlzaehler (coolant 0/4) und Meltdown am Thron */
{ const _uu = updateUnit; updateUnit = function(u){ const r = _uu.apply(this, arguments); try { if(u && u.elk === 'gearcore' && u.el) u.el.classList.add('cit-core'); } catch(x){} return r; }; }
/* ---------- Hintergrund P3 (rote Alarmlampen), Kampfende, Intro ---------- */
{ const st = document.createElement('style'); st.textContent = `
/* P3-Alarm (07.12. dezent): nur im Hintergrund (#wall), Himmel pulsiert rötlich, kleine Lampen an der Wand mit kurzem, schmalem Drehschein */
#citAlarm{position:absolute;inset:0;pointer-events:none;z-index:1;overflow:hidden}
#citAlarm b{position:absolute;left:0;right:0;top:0;height:330px;background:linear-gradient(180deg,rgba(170,24,12,.26),rgba(140,14,6,.1) 60%,rgba(140,14,6,0));animation:citPulse 1.8s ease-in-out infinite}
#citAlarm i{position:absolute;top:196px;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#ffb0a0,#e8201a 60%,#7a0a06);border:2px solid #1c1014;box-shadow:0 0 8px 2px rgba(255,40,20,.55);animation:citLamp 1s ease-in-out infinite}
#citAlarm i::before{content:"";position:absolute;left:50%;top:50%;width:110px;height:110px;margin:-55px 0 0 -55px;border-radius:50%;background:conic-gradient(from 0deg,rgba(255,60,30,.2) 0 7%,transparent 7% 50%,rgba(255,60,30,.2) 50% 57%,transparent 57%);-webkit-mask:radial-gradient(circle,#000 18%,transparent 70%);mask:radial-gradient(circle,#000 18%,transparent 70%);animation:citSpin 2.4s linear infinite}
#citAlarm i:nth-child(2){left:4%}#citAlarm i:nth-child(3){left:96%;animation-delay:.5s}#citAlarm i:nth-child(4){left:50%;top:150px;animation-delay:.25s}#citAlarm i:nth-child(3)::before{animation-direction:reverse}
@keyframes citSpin{to{transform:rotate(360deg)}}@keyframes citPulse{0%,100%{opacity:.25}50%{opacity:1}}@keyframes citLamp{0%,100%{filter:brightness(.7)}50%{filter:brightness(1.25)}}
.unit.cit-core .bars{visibility:hidden}
.unit.cit-rebuild.dead{opacity:1!important;transform:none!important;filter:none!important}
.unit.cit-rebuild .bars,.unit.cit-rebuild .intent,.unit.cit-rebuild .statuses{visibility:hidden}
.unit.cit-rebuild .sprite{position:relative}.unit.cit-rebuild .sprite>svg{opacity:.18;filter:grayscale(1)}
.unit.cit-rebuild .sprite::after{content:"";position:absolute;left:50%;bottom:6px;width:46px;height:46px;margin-left:-23px;border-radius:50%;border:6px dotted #e0a845;animation:citSpin 3s linear infinite}`;
  document.head.appendChild(st); }
window.citAlarm = on => { try { const w = document.getElementById('wall'); if(!w) return; let a = document.getElementById('citAlarm');
  if(!on){ if(a) a.remove(); return; } if(a) return; a = document.createElement('div'); a.id = 'citAlarm'; a.innerHTML = '<b></b><i></i><i></i><i></i>'; w.appendChild(a); } catch(x){} };
{ const _sf = startFight; startFight = async function(){ try { citAlarm(false); } catch(x){} return _sf.apply(this, arguments); }; }
for(const n of ['victory', 'defeat']){ const f = window[n]; window[n] = function(){ try { citAlarm(false); } catch(x){} return f.apply(this, arguments); }; }
{ const _g = gxBossIntro;
  gxBossIntro = async function(sp, list){
    try { if(sp && sp.id === 'gearheart' && !PREVIEW){ const bd = list.find(x => x.elk === 'gearheart'); const q = document.createElement('div'); q.id = 'citQuote';
        q.style.cssText = 'position:fixed;z-index:99999;max-width:340px;padding:12px 16px;border-radius:14px;background:#fff6dc;color:#2a1a10;border:3px solid #1c1014;font:600 15px/1.35 "IM Fell English SC",serif;box-shadow:0 6px 20px rgba(0,0,0,.5);pointer-events:none';
        q.innerHTML = 'Splendid, fresh test subjects! Do hold still. This will be <i>very</i> educational.<br><small style="opacity:.7">Don\'t mind the height. Mind the saw.</small>';
        document.body.appendChild(q); const r = bd && bd.el ? bd.el.getBoundingClientRect() : {left:innerWidth * .6, top:innerHeight * .3, width:200};
        q.style.left = Math.max(10, Math.min(innerWidth - 360, r.left - 120)) + 'px'; q.style.top = Math.max(10, r.top - 90) + 'px'; setTimeout(() => q.remove(), 3400 / (OPT.speed || 1)); try { p3Sfx('laugh'); } catch(x){} } } catch(x){}
    return _g.apply(this, arguments); }; }
})();
