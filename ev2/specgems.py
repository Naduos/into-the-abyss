# Neue Spec-Edelsteine (29.11. spät)
R("for(const k in SPEC_GEMS) delete SPEC_GEMS[k];", """Object.assign(GEM_TYPES, {
  aegisgem:  {name:'Aegis',          spec:'templar',      minTier:3, color:'#ffe9b0', adj:'Aegis',       fx:t => `+${t - 1} Block to the hero with the lowest HP`},
  zealgem:   {name:'Zeal',           spec:'templar',      minTier:5, noFleet:true, color:'#ff9a3a', adj:'Zealous', fx:() => 'Gain Taunt for 1 turn (only from the front)'},
  countergem:{name:'Counter',        spec:'gladiator',    minTier:3, color:'#d8a050', adj:'Countering',  fx:t => `Your next Counterstrike deals +${2 * t - 3}`},
  arenagem:  {name:'Arena',          spec:'gladiator',    minTier:5, attackOnly:true, color:'#e85a2a', adj:'Arena', fx:() => 'Kill: gain 8 Block and 1 Energy'},
  snipergem: {name:'Sniper',         spec:'deadeye',      minTier:4, attackOnly:true, color:'#c83a3a', adj:'Sniping', fx:t => `+${t >= 5 ? 6 : 4} damage per hit against the rearmost enemy`},
  galegem:   {name:'Gale',           spec:'stormweaver',  minTier:3, attackOnly:true, noAoe:true, color:'#bfe8ff', adj:'Gale', fx:() => 'Hits 1 more enemy (Splash)'},
  surgegem:  {name:'Surge',          spec:'stormweaver',  minTier:5, noFleet:true, color:'#5ad8ff', adj:'Surging', fx:() => 'At 5+ Momentum: spend 5 and play this card twice'},
  runegem:   {name:'Rune',           spec:'rift',         minTier:5, color:'#9a6aff', adj:'Runic',       fx:() => 'Once per fight: create a random Rune'},
  foldgem:   {name:'Fold',           spec:'rift',         minTier:3, color:'#7a5aff', adj:'Folding',     fx:() => 'Costs 1 less if you already played a card with a Rune this turn'},
  bellgem:   {name:'Bell',           spec:'knockout',     minTier:5, noFleet:true, color:'#ffd24a', adj:'Ringing', fx:() => 'Knockout Punch only: +1 hit'},
  tipsygem:  {name:'Tipsy',          spec:'drunkmaster',  minTier:3, noFleet:true, color:'#c8e070', adj:'Tipsy', fx:() => 'Defensive or Offensive card: gets both'},
  collectgem:{name:'Collector',      spec:'nightfighter', minTier:3, attackOnly:true, color:'#e8c040', adj:'Collecting', fx:t => `Cashing in Deserves a Beating gives +${t - 1} Gold per stack`},
  paybackgem:{name:'Payback',        spec:'nightfighter', minTier:5, attackOnly:true, color:'#ff5a7a', adj:'Vengeful', fx:() => '+1 Payback per hit'},
  tethergem: {name:'Tether',         spec:'chainweaver',  minTier:3, color:'#5ae0d0', adj:'Tethered',    fx:() => 'Soulbind 1 more pair of cards'},
  anchorgem: {name:'Anchor',         spec:'chainweaver',  minTier:5, color:'#3aa8a0', adj:'Anchored',    fx:() => 'Soulbind: both linked heroes gain 3 Block'},
  wardgem:   {name:'Ward',           spec:'runebinder',   minTier:3, color:'#8ab8ff', adj:'Warding',     fx:t => `Imprint a card in a hero's hand: +${t - 1} Block`},
  permgem:   {name:'Permanence',     spec:'runebinder',   minTier:3, onlyFleet:true, color:'#e0c8ff', adj:'Permanent', fx:() => 'Imprints from this card are permanent'},
  fencegem:  {name:'Fence',          spec:'thief',        minTier:3, attackOnly:true, color:'#d0b040', adj:'Fenced', fx:t => `Kill: +${5 * t - 5} Gold`},
  mfdgem:    {name:'Mark for Death', spec:'assassin',     minTier:4, attackOnly:true, color:'#6a0a1a', adj:'Doomed', fx:t => `+${t >= 5 ? 75 : 50}% damage against enemies below 30% HP`},
  spreadgem: {name:'Spread',         spec:'deathbringer', minTier:3, color:'#9aff5a', adj:'Spreading',   fx:t => `${[0, 0, 0, 30, 50, 70][t]}% of the target's Poison spreads to its neighbors`},
  lullgem:   {name:'Lull',           spec:'dreamweaver',  minTier:3, color:'#b8a0ff', adj:'Lulling',     fx:t => `Enemies hit with 7+ Dream lose ${t - 2} Strength`},
  tidegem:   {name:'Tide',           spec:'tidecaller',   minTier:2, color:'#3a8ad8', adj:'Tidal',       fx:t => `Gain +${t >= 4 ? 2 : 1} Depth`},
});
for(const k in SPEC_GEMS) delete SPEC_GEMS[k];""")
# Wirkung in stats
R("    case 'summongem':", """    case 'aegisgem':   s.ax = {...(s.ax || {}), gemAegis:((s.ax || {}).gemAegis || 0) + (t - 1) * f}; break;
    case 'zealgem':    s.ax = {...(s.ax || {}), gemZeal:1}; break;
    case 'countergem': s.ax = {...(s.ax || {}), gemCounter:((s.ax || {}).gemCounter || 0) + (2 * t - 3) * f}; break;
    case 'arenagem':   s.ax = {...(s.ax || {}), gemArena:1}; break;
    case 'snipergem':  s.ax = {...(s.ax || {}), gemSniper:((s.ax || {}).gemSniper || 0) + (t >= 5 ? 6 : 4) * f}; break;
    case 'galegem':    s.extra += f; break;
    case 'surgegem':   s.ax = {...(s.ax || {}), gemSurge:1}; break;
    case 'runegem':    s.ax = {...(s.ax || {}), gemRune:1}; break;
    case 'foldgem':    s.ax = {...(s.ax || {}), gemFold:1}; break;
    case 'bellgem':    s.hits += f; break;
    case 'tipsygem':   s._tipsy = true; break;
    case 'collectgem': s.owedGold = (s.owedGold || 0) + (t - 1) * f; break;
    case 'paybackgem': s.ax = {...(s.ax || {}), gemPayback:((s.ax || {}).gemPayback || 0) + f}; break;
    case 'tethergem':  s.link = (s.link || 0) + f; s._tetN = (s._tetN || 0) + f; break;
    case 'anchorgem':  s._anchor = 1; s.linkBlock = (s.linkBlock || 0) + 3 * f; break;   // Anchor: Grund-Soulbind sichern, Auswertung nach allen Steinen (reihenfolgeunabhaengig)
    case 'wardgem':    if(!s.imprint) s.imprint = {type:'ward', n:(t - 1) * f}; else s.imprintWard = (s.imprintWard || 0) + (t - 1) * f; break;
    case 'permgem':    s.imprintPerm = true; break;
    case 'fencegem':   s.ax = {...(s.ax || {}), gemFence:((s.ax || {}).gemFence || 0) + (5 * t - 5) * f}; break;
    case 'mfdgem':     s.ax = {...(s.ax || {}), gemMfd:((s.ax || {}).gemMfd || 0) + (t >= 5 ? 75 : 50) * f}; break;
    case 'spreadgem':  s.ax = {...(s.ax || {}), gemSpread:Math.min(100, ((s.ax || {}).gemSpread || 0) + [0, 0, 0, 30, 50, 70][t] * f)}; break;
    case 'lullgem':    s.ax = {...(s.ax || {}), gemLull:((s.ax || {}).gemLull || 0) + (t - 2) * f}; break;
    case 'tidegem':    s.depthGain = (s.depthGain || 0) + (t >= 4 ? 2 : 1) * f; break;
    case 'summongem':""")
R("  if(s._flex){ gemFlexApply(s); delete s._flex; }", """  if(s._flex){ gemFlexApply(s); delete s._flex; }
  if(s._anchor){ if((s.link || 0) - (s._tetN || 0) < 1) s.link = (s.link || 0) + 1; }   // Anchor ohne eigenes Soulbind: 1 Paar, Tether kommt dazu (Reihenfolge egal)
  delete s._anchor; delete s._tetN;
  if(s.ax && s.ax.gemFold && inCombat()){ const o = heroOfCard(c); if(o && o.runeTurn) s.cost = Math.max(0, s.cost - 1); }   // Fold""")
R("m2StatsHook(c, s, d);", "m2StatsHook(c, s, d); if(s._tipsy && (s.style === 'def' || s.style === 'off')) s.style = 'both';")
# Einsetzen: Sonderbedingungen
R("  if(['damage', 'poison', 'burn', 'ice'].includes(g.type) && !d.dmg", """  if(g.type === 'bellgem' && !CARDS[c.key].punchCard) return 'Knockout Punch only';
  if(g.type === 'tipsygem'){ const st0 = stats({...c, gems:[]}); if(st0.style !== 'def' && st0.style !== 'off') return 'Defensive or Offensive cards only'; }
  if(g.type === 'spreadgem' && !needsTarget(stats({...c, gems:[]})) && !d.dmg) return 'Needs an enemy target';
  if(g.type === 'permgem' && !CARDS[c.key].imprint && !c.gems.some(x => x.type === 'etchgem' || x.type === 'wardgem')) return 'Cards with Imprint only';
  if(['damage', 'poison', 'burn', 'ice'].includes(g.type) && !d.dmg""")
# Permanence: nur als Fleeting
R("    if(sk.length){ const st = pick(sk); return {id:uid++, type:st, tier, fleeting:!GEM_TYPES[st].noFleet && rng() < FLEET_CHANCE}; }",
  "    if(sk.length){ const st = pick(sk); return {id:uid++, type:st, tier, fleeting:GEM_TYPES[st].onlyFleet || (!GEM_TYPES[st].noFleet && rng() < FLEET_CHANCE)}; }")
R("h.gems.push(sk.length ? {id:uid++, type:pick(sk), tier:3, fleeting:false} :", "h.gems.push(sk.length ? (k => ({id:uid++, type:k, tier:3, fleeting:!!GEM_TYPES[k].onlyFleet}))(pick(sk)) :")
# Treffer-Effekte
R("  if(MX.cataB) a += MX.cataB;", "  if(MX.cataB) a += MX.cataB;\n  if(x.gemSniper && t === rearmost()) a += x.gemSniper;                            // Sniper-Gem")
R("  if(x.cataEl === 'ice' && MX.tFrozen && t === MX.target0) p += 400;", "  if(x.cataEl === 'ice' && MX.tFrozen && t === MX.target0) p += 400;\n  if(x.gemMfd && t.hp < t.maxHp * 0.3) p += x.gemMfd;                          // Mark for Death")
R("  MX.first = false; MX.dealt += dealt || 0;", "  MX.first = false; MX.dealt += dealt || 0;\n  if((s.ax || {}).gemPayback && dealt > 0 && !h.dead) applyStatus(h, 'payback', s.ax.gemPayback);   // Payback-Gem")
# Surge: zu Beginn der Karte
R("  if(target && !target.hero){ MX.tBurn", "  if(x.gemSurge && (h.status.momentum || 0) >= 5){ h.status.momentum -= 5; s.repeats = Math.max(s.repeats || 1, 2); if(!PREVIEW) floatText(h, 'Surge!', 'crit-f'); updateUnit(h); }\n  if(target && !target.hero){ MX.tBurn")
# Gladiator Counter
R("  const v = Math.floor((h.block || 0) * 0.5);\n  if(v > 0){ h.status.gcounter = v;", "  const v = Math.floor((h.block || 0) * 0.5) + (h.gcBonus || 0); h.gcBonus = 0;\n  if(v > 0){ h.status.gcounter = v;")
# Ward
R("        floatText(o.h, `Imprint: ${cardName(o.c)}`, 'gold-f');", "        if(s.imprintWard) addImprint(o.c, 'ward', s.imprintWard + bonus, h.id, s.imprintPerm);   // Ward-Gem\n        floatText(o.h, `Imprint: ${cardName(o.c)}`, 'gold-f');")
# Fold: Rune in diesem Zug gespielt
R("c.replayTax = 0;   // sofort zählen", "c.replayTax = 0; if(c.rune) h.runeTurn = 1;   // sofort zählen")
R("    h.turnPlayed = {}; for(const c of [...h.hand, ...h.draw, ...h.discard]) c.replayTax = 0;", "    h.turnPlayed = {}; h.runeTurn = 0; for(const c of [...h.hand, ...h.draw, ...h.discard]) c.replayTax = 0;")
# Nach der Karte
R("  if(!h.dead) await m2Post(h, c, s, d, MX, enemyTarget, recipient);", "  if(!h.dead) await m2Post(h, c, s, d, MX, enemyTarget, recipient);\n  if(!h.dead) await specGemPost(h, c, s, enemyTarget, killed);")
R("function applySpecGem(s, type, t, f){", """async function specGemPost(h, c, s, tgt, killed){                     // neue Spec-Edelsteine: Wirkung nach der Karte
  const x = s.ax || {}; if(!x.gemAegis && !x.gemZeal && !x.gemCounter && !x.gemArena && !x.gemRune && !x.gemFence && !x.gemSpread && !x.gemLull) return;
  if(x.gemAegis){ const t = living().slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]; if(t) gainBlock(t, x.gemAegis, true); }
  if(x.gemZeal) plTaunt(h, 1);
  if(x.gemCounter){ h.gcBonus = (h.gcBonus || 0) + x.gemCounter; if(!PREVIEW) floatText(h, `Counter +${x.gemCounter}`, 'gold-f'); }
  if(x.gemArena && killed){ gainBlock(h, 8, true); h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + 1); if(!PREVIEW) floatText(h, '+1 Energy', 'blk'); updateUnit(h); }
  if(x.gemRune && h.runeGemFight !== S.fight){ h.runeGemFight = S.fight; const rn = rollRune(); h.gems.push(rn); if(!PREVIEW) floatText(h, '+1 Rune', 'gold-f'); updateCounters(); }
  if(x.gemFence && killed){ h.gold += x.gemFence; if(!PREVIEW) floatText(h, `+${x.gemFence} Gold`, 'gold-f'); updateCounters(); }
  if(x.gemSpread && tgt && !tgt.dead && tgt.status.poison){ const n = Math.floor(tgt.status.poison * x.gemSpread / 100); if(n) withNeighbors(tgt, 2).filter(e => e !== tgt && !e.dead).forEach(e => applyStatus(e, 'poison', n)); }
  if(x.gemLull){ const L = s.aoe ? alive() : tgt && !tgt.dead ? withNeighbors(tgt, s.extra || 0) : []; L.filter(e => (e.status.dream || 0) >= 7).forEach(e => { e.status.strength = (e.status.strength || 0) - x.gemLull; if(!PREVIEW) floatText(e, `−${x.gemLull} Strength`, 'status-f'); updateUnit(e); }); }
  await sleep(120);
}
function applySpecGem(s, type, t, f){""")
# Kartentext der neuen Gems
R("  if(s.lootGem) L.push(cnd(false, 'If it kills: create a random gem.'));", """  if(s.lootGem) L.push(cnd(false, s.lootGem > 1 ? `If it kills: create ${s.lootGem} random gems.` : 'If it kills: create a random gem.'));
  { const gx = s.ax || {};
    if(gx.gemAegis) L.push(`The hero with the lowest HP gains <b class="up">${gx.gemAegis}</b> Block.`);
    if(gx.gemZeal) L.push('Gain <b class="up">Taunt</b> for 1 turn (only from the front).');
    if(gx.gemCounter) L.push(`Your next Counterstrike deals <b class="up">+${gx.gemCounter}</b>.`);
    if(gx.gemArena) L.push(cnd(false, 'If it kills: gain <b class="up">8</b> Block and <b class="up">1</b> Energy.'));
    if(gx.gemSniper) L.push(`<b class="up">+${gx.gemSniper}</b> damage per hit against the rearmost enemy.`);
    if(gx.gemSurge) L.push(cnd(cndOn('mom5'), 'At 5+ Momentum: spend 5 and play this card <b class="up">twice</b>.'));
    if(gx.gemRune) L.push('Once per fight: create a random <b class="up">Rune</b>.');
    if(gx.gemFold) L.push(cnd(false, 'Costs 1 less if you already played a card with a Rune this turn.'));
    if(gx.gemPayback) L.push(`<b class="up">+${gx.gemPayback}</b> Payback per hit.`);
    if(gx.gemFence) L.push(cnd(false, `If it kills: <b class="up">+${gx.gemFence}</b> Gold.`));
    if(gx.gemMfd) L.push(`<b class="up">+${gx.gemMfd}%</b> damage against enemies below 30% HP.`);
    if(gx.gemSpread) L.push(`<b class="up">${gx.gemSpread}%</b> of the target's Poison spreads to its neighbors.`);
    if(gx.gemLull) L.push(`Enemies hit with 7+ Dream lose <b class="up">${gx.gemLull}</b> Strength.`);
  }""")
# Plunder: Prismatic erzeugt 2 Edelsteine je Kill (Legendary 1), Text oben; Stufenlogik in c30/gem_plunder.js
R("    case 'lootgem':    s.lootGem = (s.lootGem || 0) + 1; break;", "    case 'lootgem':    s.lootGem = (s.lootGem || 0) + (t >= 6 ? 2 : 1); break;")
# 09.12.: Soulforger-Edelsteine Kinship (giftgem) und Masterwork (mastergem) entfernt; alte Spielstaende: c30/gem_sfdel.js
R("""  giftgem:    {name:'Kinship',     spec:'soulforger',   minTier:2, color:'#ffb03a', adj:'Kindred',    fx:t=>`An ally gets ${t >= 4 ? 2 : 1} Tailored Gift${t >= 4 ? 's' : ''}`},\n""", "")
R("""    case 'giftgem':    if(!s.craft) s.craft = {kind:'gift', n:(t >= 4 ? 2 : 1) * f, to:'ally'}; break;\n""", "")
