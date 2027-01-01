/* ===== Versteckte Klassen-Erfolge: Bedingungen (02.01.2027, vom Nutzer vorgegeben) =====
   CLS_HID[spec] = {name, on, check}; Nightmare und eigener Held prueft cosm_cls.js fuer alle. Nur beobachtend: Huellen rufen das Original unveraendert auf, kein rng, nichts in S.
   Gezaehlt wird auch beim Nachspielen eines Spielstands (FASTFWD), damit Neuladen mitten im Kampf nichts verliert; nie in Vorschau und Echo-Vorausrechnung (PREVIEW, SIM_LITE).
   Wer mitten im Kampf per Schnappschuss dazukommt (late), kann die "ohne dass ..."-Erfolge in diesem Kampf nicht bekommen. */
const CLS_HID = {};
{
let T = null, starting = false;
const off = () => PREVIEW || window.SIM_LITE;
const mk = () => ({f:S.fight, late:!starting, ok:new Set(), r:{}, thorn:0, self:0, heal:0, selfBl:0, gl:0, glR:-9, el:0, elR:-9, dream:0, cov:0, low:false, mind:false, cheer:false});
const tr = () => T && T.f === S.fight ? T : (T = mk());
const rd = () => { const t = tr(); return t.r.n === S.round ? t.r : (t.r = {n:S.round, form:0, pois:0, hits:0, en:0, diss:new Set()}); };
const own = (h, sp) => !!(h && h.spec === sp && S.heroes && S.heroes[h.id] === h && (() => { try { return mine(h.id); } catch(e){ return true; } })());   // echter eigener Held (Echos von Ommathra zaehlen nicht)
const each = (sp, f) => { for(const h of heroList()) if(own(h, sp) && !h.dead) f(h); };
const omma = () => (S.enemies || []).some(e => e && e.key === 'b_ommathra');
const hit = k => { const t = tr(); if(t.ok.has(k)) return; t.ok.add(k); if(!FASTFWD) try { achEmit('clsHid', {k}); } catch(e){} };
const guard = f => { if(!off()) try { f(); } catch(e){ console.warn('cls hidden', e); } };
/* Zustand ansehen: nach jeder Aktion, vor dem Gegnerzug und beim Kampfende */
function scan(live){   // live: aus dem laufenden Abgleich; beim Rundenwechsel steht dblUsed dort kurz noch vom Vorzug, deshalb zaehlt Elemental nur nach Aktionen und vor dem Gegnerzug
  const t = tr(), om = omma();
  if(om){ for(const h of heroList()) if(h.dead || h.hp < h.maxHp * .7) t.low = true; }
  for(const h of heroList()){ if(h.dead || !own(h, h.spec)) continue; const st = h.status || {};
    switch(h.spec){
      case 'templar': { const d = om && S.stats && S.stats.fight[h.id]; if(d && d.det && d.det.dmg && d.det.dmg.thorns >= 800) hit('templar'); break; }
      case 'elemental': if(!live && h.m2 && h.m2.dblUsed && t.elR !== S.round){ t.el = t.elR === S.round - 1 ? t.el + 1 : 1; t.elR = S.round; if(!FASTFWD) achEmit('bElem', {n:t.el}); if(t.el >= 5) hit('elemental'); } break;
      case 'assassin': if((h.cardsTurn || 0) >= 15) hit('assassin'); break;
      case 'stormweaver': if(h.swT && h.swT.sparks >= 12) hit('stormweaver'); break;
      case 'tidecaller': if(om && (st.depth || 0) >= 50) hit('tidecaller'); break;
      case 'runebinder': if(om && S.rbImp){ let n = 0; for(const u of heroList()) if(!u.dead) for(const p of ['hand', 'draw', 'discard']) for(const c of u[p] || []) if(rbHas(c)) n++; if(n >= 12) hit('runebinder'); } break;
    } } }
{ const _sf = startFight; startFight = async function(){ if(off()) return _sf.apply(this, arguments); starting = true; T = null; try { return await _sf.apply(this, arguments); } finally { guard(tr); starting = false; } }; }
{ const _ex = execute; execute = async function(){ try { return await _ex.apply(this, arguments); } finally { if(inCombat()) guard(() => scan()); } }; }
{ const _et = enemyTurn; enemyTurn = async function(){ guard(() => { scan(); each('gladiator', h => { if(h.block >= 150){ const t = tr(); t.gl = t.glR === S.round - 1 ? t.gl + 1 : 1; t.glR = S.round; if(t.gl >= 2) hit('gladiator'); } }); }); return _et.apply(this, arguments); }; }
/* Barbarian: eigener HP-Verlust durch Karten (auch selbst aufgetragenes Bleed), Heilung aus eigener Quelle (Karten, Lifesteal, Powers) */
const barb = h => { const t = tr(); if(t.self >= 60 && t.heal >= 100) hit('barbarian'); };
{ const _sh = selfHP; selfHP = function(h){ const a = h && h.hp, r = _sh.apply(this, arguments); if(own(h, 'barbarian')) guard(() => { tr().self += Math.max(0, a - h.hp); barb(h); }); return r; }; }
{ const _as = applyStatus; applyStatus = function(u, k, n){ const b = k === 'bleed' && own(u, 'barbarian') && S.actor === u && !S.dotTick ? u.status.bleed || 0 : -1, r = _as.apply(this, arguments); if(b >= 0) guard(() => { tr().selfBl += Math.max(0, (u.status.bleed || 0) - b); });
 return r; }; }
{ const _bt = krBleedTick; krBleedTick = function(u){ const a = own(u, 'barbarian') ? u.hp : null, n = a != null && !off() ? Math.min(u.status.bleed || 0, tr().selfBl) : 0, r = _bt.apply(this, arguments);
    if(n > 0) guard(() => { const t = tr(); t.self += Math.min(n, Math.max(0, a - u.hp)); t.selfBl = Math.min(n - 1, u.status.bleed || 0); barb(u); }); return r; }; }
{ const _hl = heal; heal = function(t){ const a = own(t, 'barbarian') && S.actor === t ? t.hp : null, r = _hl.apply(this, arguments); if(a != null) guard(() => { tr().heal += Math.max(0, t.hp - a); barb(t); }); return r; }; }
/* Druid: Formwechsel im Zug */
{ const _ss = m2SetSpirit; m2SetSpirit = function(h){ const a = own(h, 'druid') && h.m2 ? h.m2.spirit : null, r = _ss.apply(this, arguments); if(own(h, 'druid')) guard(() => { if(h.m2 && h.m2.spirit !== a && ++rd().form >= 5) hit('druid'); }); return r; }; }
/* Plaguedoctor: Gegner, die am Gift sterben */
const PK = new WeakSet(); let ext = null;   // ext: Held spielt gerade eine Karte, die Poison entfernt und als Schaden austeilt (Extraction, Eruption, Pandemic)
{ const _pi = playCardInner; playCardInner = async function(h, i){ let x = null; if(!off() && own(h, 'deathbringer')) try { x = stats(h.hand[i]).ax; } catch(e){}
    if(!x || !(x.extract || x.extractAll)) return _pi.apply(this, arguments); ext = h; try { return await _pi.apply(this, arguments); } finally { ext = null; } }; }
{ const _lh = loseHP; loseHP = function(t, n, cls){ const a = t && !t.hero && !t.dead && cls === 'poison-f' && own(S.actor, 'deathbringer') && t.hp > 0, r = _lh.apply(this, arguments); if(a && t.hp <= 0 && !off()) PK.add(t); if(t && t.hero && !off() && !t.dead && t.hp < t.maxHp * .7 && omma()) tr().low = true; return r; }; }
{ const _ke = killEnemy; killEnemy = function(e){ const r = _ke.apply(this, arguments); if(e && PK.has(e) && !off()){ PK.delete(e); if(e.dead) guard(() => { if(++rd().pois >= 5) hit('deathbringer'); }); } return r; }; }
/* Treffer: Deadeye (Schaden eines Cover-Schusses), Drunk Kung Fu Master (Treffer im Zug), Soulforger (kein Held unter 70 %) */
let cov = null;
{ const _dd = dealDamage; dealDamage = function(t){ const r = _dd.apply(this, arguments); if(!t || off()) return r; const a = S.actor;
    if(t.hero){ if(!t.dead && t.hp < t.maxHp * .7 && omma()) tr().low = true; }
    else if(ext && a === ext && t.hp <= 0) PK.add(t);
    else if(cov && a === cov.h){ cov.n += Math.max(0, r || 0); tr().cov = Math.max(tr().cov, cov.n); if(cov.n > 200) hit('deadeye'); }
    else if(a && a.spec === 'drunkmaster' && !t._miss && !S.dotTick && !S._thornDmg && own(a, 'drunkmaster') && ++rd().hits >= 40) hit('drunkmaster');
    return r; }; }
{ const _cs = deCoverShot; deCoverShot = async function(hero){ const sh = off() ? null : deShooter(hero), p = cov; if(!own(sh, 'deadeye')) return _cs.apply(this, arguments); cov = {h:sh, n:0}; try { return await _cs.apply(this, arguments); } finally { cov = p; } }; }
/* Street Fighter: Aufruf aus sf_gold.js (Kingpin), wenn ein bestochener Gegner einen anderen toetet */
window.clsHidKing = () => guard(() => each('nightfighter', h => { if(h.status.sfKingpin) hit('nightfighter'); }));
{ const _cc = window.cwAchCount; window.cwAchCount = function(k, n){ if(k === 'round' && n >= 6) guard(() => each('chainweaver', () => hit('chainweaver'))); return _cc.apply(this, arguments); }; }
{ const _cm = corruptMind; corruptMind = function(h){ if(own(h, 'acolyte') && !off()) tr().mind = true; return _cm.apply(this, arguments); }; }
{ const _nm = nightmare; nightmare = function(e){ const w = !!e && !e.dead, r = _nm.apply(this, arguments); if(w) guard(() => { if(S.special && S.special.boss && ++tr().dream >= 10) each('dreamweaver', () => hit('dreamweaver')); }); return r; }; }
/* Melody: Energy, die bei den Mitspielern wirklich ankommt, waehrend sie eine Karte spielt */
{ const _pc = playCard; playCard = async function(h){ if(off() || !own(h, 'melody')) return _pc.apply(this, arguments); const L = heroList().filter(u => u !== h && u.spec !== 'melody'), E = L.map(u => u.energy), n = S.round;
    try { return await _pc.apply(this, arguments); } finally { guard(() => { if(S.round === n){ L.forEach((u, i) => rd().en += Math.max(0, u.energy - E[i])); if(rd().en >= 12) hit('melody'); } }); } }; }
const diss = (h, k) => guard(() => { if(own(h, 'dissrapper') && rd().diss.add(k).size >= 3) hit('dissrapper'); });
{ const _f = sgOvation; sgOvation = async function(h){ const r = await _f.apply(this, arguments); diss(h, 'o'); return r; }; }
{ const _f = sgShutdown; sgShutdown = async function(h){ const r = await _f.apply(this, arguments); diss(h, 's'); return r; }; }
{ const _f = sgTumult; sgTumult = async function(h){ const r = await _f.apply(this, arguments); diss(h, 't'); return r; }; }
/* Pop Idol: Aufruf aus singer/mech.js, wenn ein Treffer Cheer gekostet hat */
window.clsHidCheer = h => guard(() => { if(own(h, 'popidol')) tr().cheer = true; });

const live = k => ({on:['clsHid', 'bSweep', 'fightWon'], check:(e, d) => { if(e !== 'clsHid' && inCombat()) guard(() => scan(true)); return !!(T && T.f === S.fight && T.ok.has(k)); }});
const win = (k, f) => ({on:['fightWon'], check:() => { if(!omma()) return false; guard(() => scan()); const t = tr(); return heroList().some(h => own(h, k) && !h.dead && f(h, t)); }});
const add = (k, name, o) => { CLS_HID[k] = {name, ...o}; };
add('templar', 'A Thousand Cuts', live('templar'));                                 // 800 Dornenschaden gegen Ommathra
add('barbarian', 'Blood In, Blood Out', live('barbarian'));                         // 60 HP selbst verloren und 100 HP selbst geheilt in einem Kampf
add('gladiator', 'The Immovable', live('gladiator'));                               // 2 Runden in Folge mit 150 Block beendet
add('elemental', 'Perfect Instability', live('elemental'));                         // 5 Zuege in Folge Elemental Instability
add('druid', 'Every Skin but Mine', live('druid'));                                 // 5 Formwechsel in einem Zug
add('celestial', 'Brightest Star', {on:['runEnd'], check:(e, d) => { const R = S.stats && S.stats.run, v = h => (R && R[h.id] && R[h.id].dmg) || 0, L = heroList(); return !!d.won && L.length > 1 && L.some(h => own(h, 'celestial') && v(h) > 0 && L.every(u => u === h || v(u) < v(h))); }});   // meister Schaden im Run
add('thief', 'Two of a Kind', {on:['bSweep', 'runEnd'], check:() => heroList().some(h => own(h, 'thief') && [...(h.gems || []), ...(h.deck || []).flatMap(c => c.gems || [])].filter(g => g && !g.rune && g.tier >= 6).length >= 2)});   // 2 Prismatic Gems
add('assassin', 'Fifteen Shadows', live('assassin'));                               // 15 Karten in einem Zug
add('deathbringer', 'Mass Casualty', live('deathbringer'));                         // 5 Gegner in einer Runde am Gift gestorben
add('deadeye', 'Not on My Watch', live('deadeye'));                                 // ein Cover-Schuss mit ueber 200 Schaden
add('stormweaver', 'A Dozen Bolts', live('stormweaver'));                           // 12 Spark Arrows in einem Zug
add('rift', 'Eight Keys', win('rift', h => rfRuneKinds(h) >= 8));                   // Ommathra mit 8 verschiedenen Runen im Deck besiegt
add('knockout', 'No Gimmicks', win('knockout', h => !h.koStyle));                       // Ommathra besiegt, ohne im Run einen Kampfstil (Ring Entrance) gewaehlt zu haben
add('drunkmaster', 'Forty Winks', live('drunkmaster'));                             // 40 Treffer in einem Zug
add('nightfighter', 'Friendly Fire', live('nightfighter'));                         // ein bestochener Gegner toetet einen anderen
add('chainweaver', 'Sixfold Knot', live('chainweaver'));                            // 6 Soulbinds in einer Runde
add('runebinder', 'The Whole Library', live('runebinder'));                         // 12 Karten mit Imprint gegen Ommathra
add('soulforger', 'Not a Scratch', win('soulforger', (h, t) => !t.late && !t.low)); // Ommathra besiegt, kein Held je unter 70 % HP
add('acolyte', 'Clear as Madness', win('acolyte', (h, t) => !t.late && !t.mind && ((h.corrRestore != null ? h.corrRestore : h.corruption) | 0) >= 100));   // Ommathra bei 100 Corruption ohne Corrupted Mind besiegt
add('dreamweaver', 'Ten Bad Dreams', live('dreamweaver'));                          // 10 Nightmares in einem Bosskampf
add('tidecaller', 'Fifty Fathoms', live('tidecaller'));                             // 50 Depth gegen Ommathra
add('melody', 'Encore for Everyone', live('melody'));                               // 12 Energy an Mitspieler in einer Runde
add('dissrapper', 'Full Reaction', live('dissrapper'));                             // Ovation, Shutdown und Tumult in einer Runde
add('popidol', 'Unshaken Smile', win('popidol', (h, t) => !t.late && !t.cheer));    // Ommathra besiegt, ohne durch einen Treffer Cheer zu verlieren
window.__clsHidT = () => tr();   // fuer Tests
}
/* Aufgabe im Klartext: steht erst nach dem Freischalten im Menue und in der Meldung (cosm_cls.js). Neue Subklasse: hier ergaenzen */
const CLS_HID_DONE = {
  templar: 'deal 800 thorns damage in the fight against Ommathra.',
  barbarian: 'lose 60 HP to your own cards and heal 100 HP with your own effects in a single fight.',
  gladiator: 'end 2 rounds in a row with at least 150 Block.',
  elemental: 'trigger Elemental Instability 5 turns in a row in one fight.',
  druid: 'change your Spirit 5 times in one turn.',
  celestial: 'win a run with at least 2 heroes and deal the most damage of the party.',
  thief: 'own 2 Prismatic gems at the same time.',
  assassin: 'play 15 cards in one turn.',
  deathbringer: 'kill 5 enemies with Poison in one round.',
  deadeye: 'deal more than 200 damage with a single Cover shot.',
  stormweaver: 'fire 12 Spark Arrows in one turn.',
  rift: 'defeat Ommathra with 8 different runes in your deck.',
  knockout: 'defeat Ommathra without choosing a Fighting Style during the run.',
  drunkmaster: 'land 40 hits in one turn.',
  nightfighter: 'have an enemy bribed by Kingpin kill another enemy.',
  chainweaver: 'complete 6 Soulbinds in one round.',
  runebinder: 'have 12 cards in the party carry an Imprint at the same time in the fight against Ommathra.',
  soulforger: 'defeat Ommathra without any hero dropping below 70% HP.',
  acolyte: 'defeat Ommathra at 100 Corruption without triggering Corrupted Mind.',
  dreamweaver: 'trigger 10 Nightmares in a single boss fight.',
  tidecaller: 'reach 50 Depth in the fight against Ommathra.',
  melody: 'give your allies 12 Energy in one round.',
  dissrapper: 'trigger Ovation, Shutdown and Tumult in the same round.',
  popidol: 'defeat Ommathra without losing Cheer to a hit.',
};
