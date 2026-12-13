/* ===== Neue Achievements 13.12.: 2 Event-Gegner, 2 Edelstein/Karten-Achievements (5 Elite-Achievements am 13.12. auf Nutzerwunsch wieder entfernt) (Nr. 111-119) =====
   Nur beobachtend (wie ach_defs_core.js). Ausserdem schon vorhanden und daher NICHT doppelt angelegt: el_runeshaman "Grounded" (Storm Rune-Shaman, Lightning Storm)
   und el_scarabq "Scrambled" (Scarab Queen, Egg-Schluepfen). Zustand vor dem Tod eines Gegners steht in ACH.f.xp[e.id] (aus killEnemy, siehe unten). */
const ACHX = {ch:{}};
/* Zustand VOR dem Tod: Taunt des Baer-Geistes */
{ const _kx = killEnemy; killEnemy = function(e){
    try { const F = achF(); if(F && e && !e.dead){ F.xp = F.xp || {}; const L = S.enemies || [], x = {};
      if(e.key === 'b_spiritbear') x.taunt = ((e.status && e.status.etaunt) | 0) > 0 && alive()[0] === e;   // Gegner-Taunt = Status etaunt, wirkt nur am vordersten Gegner
      F.xp[e.id] = x; } } catch(x){}
    return _kx.apply(this, arguments); }; }
/* Treffer-Beobachter: Treffer pro Karte (Flurry of Blows) */
{ const _dd = dealDamage; dealDamage = function(t, amount){
    try { const F = achF(); if(F && t && !t.hero){
        const A = S.actor, c = A && A.hero && ACHX.ch[A.id];
        if(c && c.on && !t.dead && !t.mirage && !S.dotTick && !S._thornDmg){ c.n++; if(c.n === 10 && achMine(A.id)) achEmit('hit', {k:'flurry10'}); } } } catch(x){}
    return _dd.apply(this, arguments); }; }
{ const _pc = playCard; playCard = function(h){
    let r; const id = h && h.id;
    try { if(id != null && !(PREVIEW || FASTFWD)) ACHX.ch[id] = {n:0, on:true}; } catch(x){}
    try { r = _pc.apply(this, arguments); } catch(x){ if(ACHX.ch[id]) ACHX.ch[id].on = false; throw x; }
    const fin = () => { try { if(ACHX.ch[id]) ACHX.ch[id].on = false; } catch(x){} };
    if(r && typeof r.then === 'function') r.then(fin, fin); else fin();
    return r; }; }
/* Edelstein einsetzen: Prismatic Equilibrium (resonancegem, Stufe 6) */
{ const _ex = execute; execute = async function(a){
    let g0 = null; try { if(a && a.t === 'socket' && a.h && S.heroes[a.h]) g0 = S.heroes[a.h].gems.find(x => x.id === a.gem) || null; } catch(x){}
    const r = await _ex.apply(this, arguments);
    try { if(g0 && !achOff() && g0.type === 'resonancegem' && g0.tier >= 6){ const h = S.heroes[a.h], c = h.deck.find(x => x.id === a.card); if(c && (c.gems || []).includes(g0)) achEmit('socket', {type:g0.type, tier:g0.tier, mine:achMine(a.h)}); } } catch(x){}
    return r; }; }

const xpOf = d => (d.F && d.F.xp && d.F.xp[d.e.id]) || {};
achAdd('elites', 'el_poachers', 'Poached', 'Defeat all four Poachers in one fight without a hero falling.', {on:['fwx'], check:(e, d) => !!(S.evFight && S.evFight.ev === 'rob') && !d.boss && d.F && d.falls === 0});
achAdd('elites', 'el_bear', 'Bear Hug', 'Defeat the Spirit of the Bear in a turn its Taunt is active.', {on:['edie'], check:(e, d) => d.e.key === 'b_spiritbear' && !!xpOf(d).taunt});
achAdd('general', 'gen_balance', 'Perfect Balance', 'Socket a Prismatic Equilibrium gem.', {on:['socket'], check:(e, d) => d.mine && d.type === 'resonancegem' && d.tier >= 6});
achAdd('general', 'gen_flurry', 'Flurry of Blows', 'Hit 10 or more times with one card.', {on:['hit'], check:(e, d) => d.k === 'flurry10'});
