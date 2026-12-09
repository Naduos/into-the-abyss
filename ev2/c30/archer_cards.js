/* ===== Archer-Umbau (03.12.): 8 allgemeine Archer-Karten + 53 Deadeye-Karten (tools/archer_rework.md), Startdecks, Edelsteine ===== */
FOIL_FIELDS.ax.push('cov', 'covAll', 'covSelf', 'sg', 'sgAll', 'sc', 'rf', 'afterMark', 'lowMark', 'rfE', 'fdCov', 'fdSg');
const DE_BS_NAME = 'Ballista Shot';   // Nutzer 09.12.: Ballista Shot
/* Textzeilen aus den allgemeinen ax-Feldern (Cover, Safeguard, Mark nach dem Treffer …) */
function deLines(d){
  return (s, x, b) => { const V = k => C3V(x, b, k), L = [];
    const who = x.covAll || x.sgAll ? 'ALL heroes gain' : x.covSelf || d.selfOnly ? 'Gain' : 'The hero gains';
    const cv = x.covAll || x.cov || x.covSelf, sg = x.sgAll || x.sg;
    if(cv && sg) L.push(`${who} ${V(x.covAll ? 'covAll' : x.cov ? 'cov' : 'covSelf')} Cover and ${V(x.sgAll ? 'sgAll' : 'sg')} Safeguard.`);
    else if(cv) L.push(`${who} ${V(x.covAll ? 'covAll' : x.cov ? 'cov' : 'covSelf')} Cover.`);
    else if(sg) L.push(`${who} ${V(x.sgAll ? 'sgAll' : 'sg')} Safeguard.`);
    if(x.afterMark) L.push(`Then apply ${V('afterMark')} Mark.`);
    if(x.lowMark) L.push(`Apply ${V('lowMark')} Mark to a random enemy.`);
    if(x.sc) L.push(`Apply ${V('sc')} Mark to every enemy that intends to attack the hero.`);
    if(x.rfE) L.push(`Gain 1 Energy for every enemy with 20+ Marks (max ${V('rfE')}).`);
    if(x.rfDraw) L.push(`Draw ${x.rfDraw} card.`);
    if(x.dEnergyNext) L.push(`At the start of your next turn: gain ${x.dEnergyNext} Energy.`);
    if(x.roof) L.push('Until your next turn, your Cover shots deal 50% more damage.');
    if(x.bwMax){ const n = c3Live() ? Math.min(x.bwMax, living().reduce((a, u) => a + (u.status.deCover || 0), 0)) : 0; L.push(`+1 Block for every Cover on ALL heroes (max +${x.bwMax}).${n ? ` <b class="up">Now: +${n}</b>` : ''}`); }
    if(x.rhE) L.push(`Gain ${x.rhE} Energy.`);
    return L; };
}
const deTrapLine = (all, body) => (s, x, b) => [`<b>Trap</b>${all ? ' on ALL enemies' : ''}. When triggered: ${body(s, x, b)}`];
function DE(cards, spec){ for(const k in cards){ const d = cards[k]; if(!d.c3txt && !d.txt) d.c3txt = deLines(d); else if(d.c3txt && d.deMore !== false){ const f = d.c3txt, g = deLines(d); d.c3txt = (s, x, b, c) => [...f(s, x, b, c), ...g(s, x, b)]; } }
  c3Add(cards, 'ranger', spec); }
/* ---------- Allgemeine Archer-Karten ---------- */
DE({
  ar_loosearrow:{name:'Loose Arrow', rarity:'common', basic:true, cost:1, type:'attack', dmg:6, up:{dmg:3}, upText:'9 damage'},
  ar_crouch:{name:"Hunter's Crouch", rarity:'common', basic:true, cost:1, type:'block', block:6, up:{block:3}, upText:'9 Block'},
  ar_twinarrows:{name:'Twin Arrows', rarity:'common', cost:1, type:'attack', dmg:3, hits:2, up:{dmg:1}, upText:'4 damage per hit'},
  ar_scoutahead:{name:'Scout Ahead', rarity:'common', cost:1, type:'skill', selfOnly:true, draw:2, up:{draw:1}, upText:'Draw 3 cards', foilCost0:true},
  ar_leatherguard:{name:'Leather Guard', rarity:'common', cost:1, type:'block', block:4, draw:1, up:{block:2}, upText:'6 Block'},
  ar_heavydraw:{name:'Heavy Draw', rarity:'uncommon', cost:2, type:'attack', dmg:12, up:{dmg:4}, upText:'16 damage'},
  ar_volley:{name:'Volley', rarity:'uncommon', cost:2, type:'attack', aoe:true, dmg:4, up:{dmg:2}, upText:'6 damage'},
  ar_fielddressing:{name:'Field Dressing', rarity:'uncommon', cost:2, type:'block', block:9, heal:3, up:{block:3}, upText:'12 Block'},
}, null);
/* ---------- Deadeye ---------- */
const DE_C = {
  /* ===== Common ===== */
  de_tagshot:{name:'Tag Shot', rarity:'common', cost:1, type:'attack', dmg:5, mark:10, up:{dmg:2}, upText:'7 damage'},
  de_steadyshot:{name:'Steady Shot', rarity:'common', cost:1, type:'attack', dmg:5, crit:true, up:{dmg:2}, upText:'7 damage'},
  de_finishing:{name:'Finishing Shot', rarity:'common', cost:1, type:'attack', dmg:4, crit:true, spendMomentum:2, up:{spendMomentum:1}, upText:'+3 damage per Momentum'},
  de_spotglass:{name:"Spotter's Glass", rarity:'common', cost:0, type:'skill', mark:5, draw:1, up:{mark:3}, upText:'8 Mark'},
  de_lightfeet:{name:'Light Feet', rarity:'common', cost:1, type:'block', block:6, momentum:1, up:{block:2}, upText:'8 Block'},
  de_overwatch:{name:'Overwatch', rarity:'common', cost:1, type:'skill', allyTarget:true, ax:{cov:9}, up:{ax:{cov:3}}, upText:'12 Cover', c3kw:['Cover']},
  de_sandbag:{name:'Sandbag Wall', rarity:'common', cost:1, type:'block', block:5, ax:{cov:5}, up:{block:2, ax:{cov:1}}, upText:'7 Block, 6 Cover', c3kw:['Cover']},
  de_sentry:{name:'Sentry Shot', rarity:'common', cost:1, type:'attack', dmg:5, mark:5, ax:{covSelf:5}, up:{dmg:2, ax:{covSelf:1}}, upText:'7 damage, 6 Cover', c3kw:['Cover']},
  de_bellwire:{name:'Bell Wire', rarity:'common', cost:1, type:'skill', ax:{...c3TrapCard('bellwire'), c3n:7, c3m:10}, up:{ax:{c3n:3}}, upText:'10 damage', c3kw:['Trap', 'Mark (Archer)'], foilAx:['c3n', 'c3m'],
    txt:deTrapLine(false, (s, x, b) => `the enemy takes ${C3V(x, b, 'c3n')} damage and gets ${C3V(x, b, 'c3m')} Mark.`)},
  de_nockdraw:{name:'Nock and Draw', rarity:'common', cost:0, type:'skill', selfOnly:true, draw:1, momentum:1, up:{draw:1}, upText:'Draw 2 cards'},
  de_doublenock:{name:'Double Nock', rarity:'common', cost:1, type:'attack', dmg:3, hits:2, mark:4, up:{dmg:1}, upText:'4 damage per hit'},
  de_lowprofile:{name:'Low Profile', rarity:'common', cost:1, type:'block', block:6, ax:{lowMark:5}, up:{block:2}, upText:'8 Block', c3kw:['Mark (Archer)']},
  /* ===== Uncommon ===== */
  de_painttarget:{name:'Paint Target', rarity:'uncommon', cost:1, type:'skill', mark:20, up:{mark:5}, upText:'25 Mark'},
  de_piercinground:{name:'Piercing Round', rarity:'uncommon', cost:2, type:'attack', dmg:8, detonate:1, foilKeepDet:true, foilMark:true, up:{dmg:3}, upText:'11 damage'},
  de_huntvolley:{name:"Hunter's Volley", rarity:'uncommon', cost:2, type:'attack', aoe:true, dmg:3, mark:5, up:{dmg:2}, upText:'5 damage'},
  de_doubletap:{name:'Double Tap', rarity:'uncommon', cost:1, type:'attack', dmg:4, hits:2, crit:true, cond:{if:'momentum', n:3, dmg:3}, foilCond:true, up:{dmg:1}, upText:'5 damage per hit'},
  de_springsnare:{name:'Spring Snare', rarity:'uncommon', cost:1, type:'skill', ax:{...c3TrapCard('springsnare'), c3n:10, c3m:2}, up:{ax:{c3n:4}}, upText:'14 damage', c3kw:['Trap', 'Crit', 'Momentum (Archer)'], foilAx:['c3n', 'c3m'],
    txt:deTrapLine(false, (s, x, b) => `the enemy takes ${C3V(x, b, 'c3n')} damage – Crit if it has 20+ Marks. Gain ${C3V(x, b, 'c3m')} Momentum.`)},
  de_spottercall:{name:"Spotter's Call", rarity:'uncommon', cost:1, type:'block', block:5, ax:{sc:10}, up:{block:2, ax:{sc:5}}, upText:'7 Block, 15 Mark', c3kw:['Mark (Archer)']},
  de_watchtower:{name:'Watchtower', rarity:'uncommon', cost:2, type:'skill', ax:{covAll:5, sgAll:3}, up:{ax:{covAll:1, sgAll:1}}, upText:'6 Cover, 4 Safeguard', c3kw:['Cover', 'Safeguard']},
  de_returnfire:{name:'Return Fire', rarity:'uncommon', cost:2, type:'attack', dmg:7, crit:true, ax:{c3:'retfire', rf:7}, up:{dmg:2, ax:{rf:2}}, upText:'9 damage, +9', c3kw:['Cover'],
    c3txt:(s, x, b) => [cnd(!!(c3Live() && c3Live().deFired), `If one of your Cover shots fired since your last turn: +${C3V(x, b, 'rf')} damage.`)]},
  de_signal:{name:'Covering Signal', rarity:'uncommon', cost:1, type:'skill', allyTarget:true, draw:1, ax:{cov:4, sg:5}, up:{ax:{cov:1, sg:2}}, upText:'5 Cover, 7 Safeguard', c3kw:['Cover', 'Safeguard']},
  de_readfield:{name:'Read the Field', rarity:'uncommon', cost:0, type:'skill', selfOnly:true, ax:{rfE:2}, up:{ax:{rfDraw:1}}, upText:'Also draw 1 card', c3kw:['Mark (Archer)']},
  de_camonet:{name:'Camouflage Net', rarity:'uncommon', cost:2, type:'block', blockAll:4, momentum:1, up:{blockAll:2}, upText:'6 Block each'},
  /* ===== Rare ===== */
  de_markeddeath:{name:'Marked for Death', rarity:'rare', cost:2, type:'skill', markAll:15, momentum:1, up:{cost:-1}, upText:'Costs 1'},
  de_deadlyprec:{name:'Deadly Precision', rarity:'rare', cost:2, type:'attack', dmg:15, crit:true, cond:{if:'crit', draw:2}, up:{dmg:5}, upText:'20 damage'},
  de_blastarrow:{name:'Blast Arrow', rarity:'rare', cost:2, type:'attack', dmg:6, detonate:1, foilKeepDet:true, ax:{afterMark:10}, up:{dmg:3, ax:{afterMark:5}}, upText:'9 damage, 15 Mark', c3kw:['Detonate']},
  de_huntfocus:{name:"Hunter's Focus", rarity:'rare', cost:2, type:'buff', buff:{key:'deFocus', n:5}, buffText:'At the start of your turn, apply 5 Mark to the enemy with the most Marks.', up:{cost:-1}, upText:'Costs 1', c3kw:['Mark (Archer)']},
  de_snarefield:{name:'Snare Field', rarity:'rare', cost:2, type:'skill', ax:{...c3TrapCard('snarefield'), needT:0, c3all:1, c3n:15, c3m:1}, up:{cost:-1}, upText:'Costs 1', c3kw:['Trap', 'Mark (Archer)'], foilAx:['c3n', 'c3m'],
    txt:deTrapLine(true, (s, x, b) => `the enemy gets ${C3V(x, b, 'c3n')} Mark and you gain ${C3V(x, b, 'c3m')} Momentum.`)},
  de_rooftop:{name:'Rooftop Perch', rarity:'rare', cost:2, type:'block', selfOnly:true, block:9, ax:{roof:1}, up:{block:3}, upText:'12 Block', c3kw:['Cover']},
  de_crossfire:{name:'Crossfire', rarity:'rare', cost:2, type:'buff', buff:{key:'deCrossfire', n:8}, buffText:'Your Cover shots apply 8 Mark before they hit.', up:{cost:-1}, upText:'Costs 1', c3kw:['Cover', 'Mark (Archer)']},
  de_suppress:{name:'Suppressing Fire', rarity:'rare', cost:2, type:'attack', aoe:true, dmg:4, weakAll:1, ax:{covAll:3}, up:{dmg:1, ax:{covAll:1}}, upText:'5 damage, 4 Cover', c3kw:['Cover']},
  de_huntrhythm:{name:"Hunter's Rhythm", rarity:'rare', cost:2, type:'buff', buff:{key:'deRhythm', n:1}, buffText:'Your first Crit each turn gives you 1 Energy.', up:{cost:-1}, upText:'Costs 1', c3kw:['Crit']},
  de_brothers:{name:'Brothers in Arms', rarity:'rare', cost:2, type:'buff', buff:{key:'deBrothers', n:2}, buffText:'Whenever a Cover fires, the covered hero gains 2 Might.', up:{cost:-1}, upText:'Costs 1', c3kw:['Cover']},
  de_ghillie:{name:'Ghillie Suit', rarity:'rare', cost:2, type:'block', block:10, ax:{dEnergyNext:1}, up:{block:3}, upText:'13 Block'},
  de_firedisc:{name:'Fire Discipline', rarity:'rare', cost:1, type:'skill', ax:{c3:'firedisc', fdCov:2, fdSg:0}, up:{ax:{fdSg:1}}, upText:'+1 Safeguard per Momentum', c3kw:['Cover', 'Safeguard', 'Momentum (Archer)'], deMore:false,
    deFoil:s => {},
    c3txt:(s, x, b) => { const V = k => C3V(x, b, k), h = c3Live(), M = h ? (h.status.momentum || 0) : 0, fl = x.fdFlat || 0, cv = x.fdCov * M + fl;
      const L = [`<b class="crit">Spend all Momentum:</b> ALL heroes gain ${V('fdCov')} Cover${x.fdSg > 0 ? ` and ${V('fdSg')} Safeguard` : ''} per Momentum.${h && (M || fl) ? ` <b class="up">Now: ${cv} Cover${x.fdSg > 0 && M ? ` and ${x.fdSg * M} Safeguard` : ''}</b>` : ''}`];
      if(fl) L.push(`ALL heroes gain <b class="up">${fl}</b> Cover.`);
      return L; }},
  /* ===== Epic ===== */
  de_deathvolley:{name:'Volley of Death', rarity:'epic', cost:3, type:'attack', dmg:3, hits:5, random:true, mark:5, crit:true, up:{dmg:1}, upText:'4 damage per hit'},
  de_lockon:{name:'Lock On', rarity:'epic', cost:0, type:'skill', selfOnly:true, exhaust:true, cond:{if:'momentum', n:3, energy:2}, ax:{c3:'lockon'}, up:{draw:1}, upText:'Also draw 1 card', c3kw:['Crit'],
    c3txt:() => ['Next Crit card this turn Crits.']},
  de_rhythmhunt:{name:'Rhythm of the Hunt', rarity:'epic', cost:1, type:'skill', selfOnly:true, ax:{c3:'rhythmhunt', rhMax:5}, up:{cost:-1}, upText:'Costs 0', c3kw:['Momentum (Archer)'],
    deFoil:s => { s.ax = {...s.ax, rhE:1}; },
    c3txt:(s, x) => ['<b class="crit">Spend all Momentum:</b> draw 1 card per 2 Momentum spent (max 5).']},
  de_beartrap:{name:'Bear Trap', rarity:'epic', cost:2, type:'skill', ax:{...c3TrapCard('beartrap'), c3n:14}, up:{ax:{c3n:4}}, upText:'18 damage', c3kw:['Trap', 'Crit'], foilAx:['c3n'],
    txt:deTrapLine(false, (s, x, b) => `the enemy takes ${C3V(x, b, 'c3n')} damage – Crit if it has 20+ Marks. Its attack deals 50% less.`)},
  de_trapinstinct:{name:"Trapper's Instinct", rarity:'epic', cost:2, type:'buff', buff:{key:'deTrapI', n:10}, buffText:'Whenever one of your Traps triggers, apply 10 Mark to that enemy first and gain 1 Momentum.', up:{cost:-1}, upText:'Costs 1', c3kw:['Trap']},
  de_guardian:{name:'Guardian Angel', rarity:'epic', cost:2, type:'skill', allyTarget:true, ax:{cov:15, sg:8}, up:{ax:{cov:5}}, upText:'20 Cover', c3kw:['Cover', 'Safeguard']},
  de_firingline:{name:'Firing Line', rarity:'epic', cost:3, type:'buff', buff:{key:'deFiring', n:4}, buffText:'At the start of your turn, ALL heroes gain 4 Cover.', up:{cost:-1}, upText:'Costs 2', c3kw:['Cover']},
  de_steadyvigil:{name:'Steady Vigil', rarity:'epic', cost:2, type:'buff', buff:{key:'deSteady', n:3}, buffText:'Cover no longer fades at the start of your turn. Instead, it grows by 3.', up:{cost:-1}, upText:'Costs 1', c3kw:['Cover']},
  de_bulwark:{name:"Hunter's Bulwark", rarity:'epic', cost:3, type:'block', block:12, ax:{bwMax:16, c3:'bulwark'}, up:{block:4}, upText:'16 Block', c3kw:['Cover']},
  de_glancing:{name:'Glancing Round', rarity:'epic', cost:3, type:'attack', dmg:15, crit:true, ax:{glCov:9}, up:{dmg:4, ax:{glCov:3}}, upText:'19 damage, 12 Cover', c3kw:['Cover'],   // 07.12. (Nutzer): 9 Cover bei Crit, Upgrade 12
    c3txt:(s, x, b) => [C3K(null, `If it Crits: ALL heroes gain ${x.glCov} Cover.`)]},
  de_markedpack:{name:'Marked Pack', rarity:'epic', cost:2, type:'skill', ax:{needT:1, c3:'markpack', c3q:25}, up:{cost:-1}, upText:'Costs 1', c3kw:['Mark (Archer)'], deFoil:s => { s.ax = {...s.ax, c3q:35}; },
    c3txt:(s, x, b) => [`Copy the target's Marks to ALL other enemies (max ${C3V(x, b, 'c3q')} each).`]},
  /* ===== Legendary ===== */
  de_headshot:{name:'Headshot', rarity:'legendary', cost:4, type:'attack', dmg:25, crit:true, ax:{c3:'headshot', hsTriple:1}, up:{dmg:5}, upText:'30 damage',
    c3txt:() => [cnd(!!(CND_CTX && CND_CTX.live && cndTargets().some(e => (e.status.mark || 0) >= 30)), 'If the target has 30+ Marks: the Crit deals triple damage.')]},
  de_ballista:{name:DE_BS_NAME, rarity:'legendary', cost:3, type:'attack', dmg:12, crit:true, ax:{c3:'ballista'}, up:{dmg:3}, upText:'15 damage', c3kw:['Crit', 'Momentum (Archer)'],   // 09.12. Nutzer: Kosten 3
    c3txt:(s, x) => { const h = c3Live(), M = h ? (h.status.momentum || 0) : 0, on = !!(h && cndTargets().some(e => (e.status.mark || 0) >= 20 || h.status.deLock));
      return ['<b class="crit">Spend all Momentum.</b>', cnd(on, `If it Crits: +100% damage per Momentum spent.${h && M ? ` <b class="up">Now: Crit ×${2 + M}</b>` : ''}`)]; }},
  de_granddet:{name:'Grand Detonation', rarity:'legendary', cost:4, type:'attack', aoe:true, dmg:8, detonateAll:2, exhaust:true, up:{dmg:4}, upText:'12 damage'},
  de_verdict:{name:"Watcher's Verdict", rarity:'legendary', cost:2, type:'attack', dmg:16, crit:true, exhaust:true, ax:{c3:'verdict', vdMax:250, vdPct:150}, up:{ax:{vdPct:50}}, upText:'200% of the Cover removed', c3kw:['Cover'],   // 07.12. (Nutzer): Bonus 150 % der entfernten Cover, Upgrade 200 %
    c3txt:(s, x) => { const n = c3Live() ? deVerdictBonus(x, living().reduce((a, u) => a + (u.status.deCover || 0), 0)) : 0; return [`Remove all Cover from ALL heroes: deal bonus damage equal to ${x.vdPct > 150 ? `<b class="up">${x.vdPct}%</b>` : `${x.vdPct}%`} of the Cover removed (max +${x.vdMax}).${n ? ` <b class="up">Now: +${n}</b>` : ''}`]; }},
  de_eternalvigil:{name:'Eternal Vigil', rarity:'legendary', cost:3, type:'buff', buff:{key:'deEternal', n:2}, buffText:'Each Cover shoots 2 times per attacker.', up:{cost:-1}, upText:'Costs 2', c3kw:['Cover']},
  de_overdrive:{name:'Overdrive', rarity:'legendary', cost:1, type:'skill', selfOnly:true, draw:2, exhaust:true, ax:{c3:'overdrive'}, up:{cost:-1}, upText:'Costs 0', c3kw:['Momentum (Archer)'],
    c3txt:() => ['Set your Momentum to 10.']},
  de_endlesshunt:{name:'Endless Hunt', rarity:'legendary', cost:3, type:'buff', buff:{key:'deEndless', n:1}, buffText:'When a Marked enemy dies: move its Marks to a random enemy, draw 1 card.', up:{cost:-1}, upText:'Costs 2', c3kw:['Mark (Archer)']},
  de_killground:{name:'Killing Ground', rarity:'legendary', cost:3, type:'buff', buff:{key:'deGround', n:12}, buffText:'At turn start: Trap the enemy with the most Marks (12 damage, Crit at 20+ Marks).', up:{cost:-1}, upText:'Costs 2', c3kw:['Trap', 'Mark (Archer)']},
  de_nomansland:{name:"No Man's Land", rarity:'legendary', cost:3, type:'skill', exhaust:true, markAll:20, ax:{covAll:10}, up:{ax:{covAll:2}}, upText:'12 Cover', c3kw:['Cover']},
};
DE(DE_C, 'deadeye');
/* Value-Edelstein wirkt auf Cover-, Safeguard- und Fallenwerte */
{ const FLEX = {};
  for(const k in DE_C){ const x = DE_C[k].ax || {}, f = ['cov', 'covSelf', 'covAll', 'sg', 'sgAll', 'c3n', 'rf'].filter(q => x[q] > 0); if(f.length && !DE_C[k].dmg && !DE_C[k].block) FLEX[k] = f; }
  Object.assign(C3_FLEX_CARD, FLEX);
  C3_FLEX_CARD.de_snarefield = ['c3n']; }
for(const k in DE_C){ const d = DE_C[k]; if(!d.dmg && !d.block && !d.blockAll) C3_RADIUS_NONE.add(k); }
C3_RADIUS_NONE.add('ar_scoutahead');
/* Foil-Sonderfaelle */
{ const _af = applyFoil; applyFoil = function(s, d){
    const dd = d || {};
    if(dd.foilKeepDet){ const dt = s.detonate; _af.apply(this, arguments); s.detonate = dt;
      if(dd.foilMark) s.ax = {...s.ax, afterMark:s.upgraded ? 8 : 5};                    // Piercing Round Foil: Detonate bleibt 1, dafuer Mark nach dem Treffer (+5, mit Upgrade +8)
      return; }
    if(dd.foilCond){ _af.apply(this, arguments); const b = (dd.cond && dd.cond.dmg) || 0; s.ax = {...s.ax, c3:'dtfoil', dtX:Math.max(b + 1, Math.round(b * 1.5)) - b}; return; }   // Double Tap Foil: auch der Momentum-Bonus x1,5 (mind. +1), Schwelle bleibt   // Foil: Detonate 1 bleibt 1 (1 -> 2 waere +100 %, Schaden und Marks skalieren wie ueblich)
    if(dd.deFoil){ _af.call(this, s, d); const c0 = d.cost + (s.upgraded && d.up && d.up.cost ? d.up.cost : 0); s.cost = Math.max(0, c0); delete s.foilCost; if(s.foilDraw){ s.draw = 0; delete s.foilDraw; } dd.deFoil(s); return; }
    if(dd.foilAx){ const c0 = s.cost, dr = s.draw; _af.call(this, s, d); const f = v => Math.max(v + 1, Math.round(v * 1.5)); const ax = {...s.ax}; for(const k of dd.foilAx) if(ax[k] > 0) ax[k] = f(ax[k]); s.ax = ax; s.cost = c0; delete s.foilCost; if(s.foilDraw){ s.draw = dr; delete s.foilDraw; } return; }
    if(dd.foilCost0){ const dr = s.draw; _af.call(this, s, d); s.draw = dr; s.cost = 0; s.foilCost = true; delete s.foilDraw; return; }
    return _af.apply(this, arguments); }; }
/* ---------- Startdecks ---------- */
{ const DECKS = {
    deadeye:['ar_loosearrow', 'ar_loosearrow', 'de_tagshot', 'de_steadyshot', 'de_finishing', 'de_spotglass', 'de_overwatch', 'de_lightfeet', 'ar_crouch', 'ar_crouch'],
    rift:['ar_loosearrow', 'ar_loosearrow', 'ar_loosearrow', 'ar_twinarrows', 'ar_heavydraw', 'ar_crouch', 'ar_crouch', 'ar_crouch', 'ar_leatherguard', 'ar_scoutahead']};
  for(const id in DECKS){ const sp = SPECS.ranger.find(x => x.id === id), miss = DECKS[id].filter(k => !CARDS[k]); if(!sp || miss.length){ console.warn('archer: Startdeck', id, miss.join(',')); continue; } sp.starter = DECKS[id].slice(); } }
/* ---------- Edelsteine: Deadeye (Hunter's Mark bleibt, snipergem wurde umgebaut: archer.py) ---------- */
Object.assign(GEM_TYPES, {
  covergem:{name:'Watchful', spec:'deadeye', minTier:2, color:'#5aff8a', adj:'Watchful', fx:t => `+${2 * (t - 1)} Cover`},
});
SPEC_GEMS.deadeye = ['markgem', 'covergem', 'snipergem'];
const DE_COVF = ['cov', 'covSelf', 'covAll', 'glCov'];
const deCoverCard = key => { const d = CARDS[key]; return !!(d && (key === 'de_firedisc' || DE_COVF.some(f => (d.ax && d.ax[f] > 0) || (d.up && d.up.ax && d.up.ax[f] > 0)))); };
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try { if(c && c.gems && c.gems.some(g => g.type === 'covergem') && s.ax){
      const n = c.gems.filter(g => g.type === 'covergem').reduce((a, g) => a + 2 * (g.tier - 1) * (g.fleeting ? FLEET_MULT : 1), 0), f = DE_COVF.find(q => s.ax[q] > 0);
      if(n && f) s.ax = {...s.ax, [f]:s.ax[f] + n}; else if(n && s.ax.c3 === 'firedisc') s.ax = {...s.ax, fdFlat:(s.ax.fdFlat || 0) + n}; } } catch(e){}   // Fire Discipline: Watchful = flache Cover fuer ALLE, auch bei Momentum 0
    return s; }; }
{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments); if(r || !c || !g || g.rune || g.type !== 'covergem') return r;
    return deCoverCard(c.key) ? '' : 'Cover cards only'; }; }
/* Regel 13: Status-/Mark-Edelsteine tragen Cover-/Fallenkarten ohne eigenen Treffer nicht (kein Wirkungsort), Thousand Cuts wiederholt dort nichts */
{ const NOCARRY = new Set(Object.keys(C3_FLEX_CARD).filter(k => DE_C[k])), NOCUTS = new Set([...NOCARRY].filter(k => !DE_C[k].draw).concat(['de_readfield', 'de_lockon', 'de_rhythmhunt', 'de_markedpack', 'de_firedisc']));
  const _cs2 = canSocket; canSocket = function(c, g){
    const r = _cs2.apply(this, arguments); if(r || !c || !g || g.rune) return r;
    if(NOCARRY.has(c.key) && ['poison', 'burn', 'ice', 'lightning', 'markgem'].includes(g.type)) return 'No enemy hit on this card';
    if(g.type === 'cuts' && NOCUTS.has(c.key)) return 'Nothing to repeat on this card';
    return r; }; }
{ const _gf = gemFx; gemFx = function(g){ const r = _gf.apply(this, arguments); return g && !g.rune && g.type === 'covergem' && typeof r === 'string' ? r + ' (Cover cards only)' : r; }; }

/* Double Tap Foil: Momentum-Bonus x1,5 (Treffer-Haken + Text) */
C3H.dtfoil = {pre:(h, c, s, d, t, r, K) => { K.dtMet = (h.status.momentum || 0) >= ((d.cond && d.cond.n) || 3); }, hit:(h, s, t, K) => K.dtMet ? (s.ax.dtX || 0) : 0};
{ const _ct = condText; condText = function(d, s, top){ let r = _ct.apply(this, arguments);
    try { if(s && s.ax && s.ax.dtX && d.cond && d.cond.dmg) r = r.replace(`<b>+${d.cond.dmg}</b>`, `<b>+${d.cond.dmg + s.ax.dtX}</b>`); } catch(e){}
    return r; }; }
