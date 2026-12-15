/* ===== 07.12. Schwierigkeit HARD (wirksam). Entwurf: /tmp/hard/hard_entwurf.md (Nutzer-Entscheidungen im Auftrag).
   Schalter: S.difficulty === 'hard' (kommt aus der Start-Aktion, Koop/Replay/Speicherstand), nur im laufenden Run (hardOn()).
   Normal bleibt exakt unveraendert: alles hier hinter hardOn(), keine zusaetzlichen rng()-Aufrufe ausser in Hard-Aktionen.
   Teile: 0) global +5 % HP/Schaden (ueber easyF), erster Zug 100 % (enemyopen.js)
          1) HARD_MODS: Zusatzstaerke je normalem Gegner (Zug-Zusaetze im Intent), HARD_PASS: 16 eigene gesperrte Passive
          2) Elites/Bosse: Zahlen direkt an den Gimmicks (elites2.js, citadel_*.js, eventfoes2.js, bosses2.js) ueber hardOn()
          3) Intent-Anzeige der Zusaetze, Score-Faktor (S.diffMult) */
function hardOn(){ try { return (S.difficulty === 'hard' || S.difficulty === 'nightmare') && !!S.runActive; } catch(e){ return false; } }   // 15.12.: Nightmare = Hard + Zusaetze (nightmare.js)
{ const _ef = easyF; easyF = function(){ const f = _ef.apply(this, arguments); if(PREVIEW || !S.runActive) return f; if(S.difficulty === 'nightmare') return f * 1.05 * (window.NM_HPCTX ? 1.15 : 1.10 * (window.NM_BRUTAL ? 1.10 : 1)); return S.difficulty !== 'hard' ? f : f * 1.05; }; }   // Nightmare: HP +15 % (nur in makeEnemy, NM_HPCTX), Schaden +10 %   // +5 % Gegner-HP und -Schaden (wie Easy ueber easyF)

/* ---------- 1) Zusaetze je Gegner: [Zugname, {Zusatzfelder}] (Zahlen = Grundwerte, laufen durch die normale Skalierung) ----------
   Standardfelder des Spiels: poison burn weak vulnerable brittle drain(=Drained) hex leech strength block blockAllies healSelf armorUp rust
   Neue Felder (nur Hard): bleed (auf getroffene Ziele) pbleed/ppoison (je Treffer) weakMain (Hauptziel) weakRand (zufaelliger Held)
   hexTop (Hex in Ablage des Helden mit den meisten HP) hexTgt (Hex in Ablage des Ziels) healBlock (Block fuer den Geheilten)
   healArmor/armorAllies/armorSelf/thornsSelf (Armored/Thorns nur bis zum naechsten Zug des Gegners) */
const HARD_MODS = {
  oakshield:[['Heartwood', {healSelf:4}]], briarbrute:[['Cleave', {bleed:2}]], bramblefist:[['Twin Lash', {pbleed:1}]], snapjaw:[['Devour', {poison:2}]],
  thornstalker:[['Backstab', {poison:2}]], reedarcher:[['Piercing Reed', {poison:2}]], pinesniper:[['Cone Burst', {weakMain:1}]], hexroot:[['Sap Drain', {leech:1}]],
  sunpetal:[['Solar Flare', {burn:1}]], thistle:[['Spine Nova', {pbleed:1}]], dewlily:[['Dew Mend', {healBlock:4}]], mossmender:[['Cap Bonk', {weak:1}]],
  gravewarden:[['Groan', {weakRand:1}]], ghoulravager:[['Rend', {bleed:2}]], bloodbat:[['Blood Frenzy', {leech:1}]], shade:[['Shadow Strike', {weak:1}]],
  cryptstalker:[['Expose Weakness', {weak:1}]], skelarcher:[['Bone Arrow', {weak:1}]], rotcrossbow:[['Heavy Bolt', {poison:2}]], gravehexer:[['Curse of Frailty', {hexTop:1}]],
  moaningwraith:[['Soul Touch', {leech:1}]], bonemage:[['Dark Ward', {blockAllies:3}]], banshee:[['Spectral Lance', {drain:1}]], bloodacolyte:[['Bleed', {bleed:2}]],
  plaguenurse:[['Foul Tonic', {poison:1, atk:'aoe'}]], nightbat:[['Blood Bite', {bleed:1}]],
  dwarfshieldwall:[['Shield Bash', {vulnerable:1}]], crystalgolem:[['Prism Guard', {armorAllies:1}]], dwarfslayer:[['Battle Shout', {strength:1}]],
  cutthroat:[['Throat Cut', {vulnerable:1}]], dwarfxbow:[['Armor-Piercing Bolt', {brittle:1}]], boulderhurler:[['Boulder', {weak:1}]], obsidianhex:[['Cursed Shard', {vulnerable:1}]],
  runepriest:[['Rune Ward', {armorUp:1}]], earthcaller:[['Tremor', {brittle:1}]], runecleric:[['Rune of Mending', {healArmor:1}]], pebble:[['Pebble Taunt', {armorSelf:1}]],
  scarabshield:[['Carapace', {armorSelf:2}]], saguarobrute:[['Flurry', {ppoison:1}]], sandworm:[['Engulf', {leech:1}]], dunestalker:[['Find the Gap', {burn:1}]],
  scorpstinger:[['Impaling Sting', {poison:2}]], scorphexer:[['Paralyzing Sting', {drain:1}]], suncactus:[['Sun Bolt', {burn:2}]], dustdevil:[['Sandblast', {weak:1}]],
  oasisbloom:[['Pollen Splash', {poison:1}]], aloehealer:[['Cool Gel', {blockAllies:3}]], scarab:[['Pinch', {poison:1}]],
  brassgolem:[['Hammer Arm', {rust:1}]], gatehouse:[['Shutters Down', {armorSelf:2}]], sawrunner:[['Saw Frenzy', {pbleed:1}]], pistonbrute:[['Ramrod', {vulnerable:1}]],
  clockspider:[['Wire Snare', {drain:1}]], springheel:[['Spring Leap', {bleed:2}]], rivetgunner:[['Through-Rivet', {rust:1}]], harpooner:[['Chain Harpoon', {weak:1}]],
  smogweaver:[['Gas Jet', {weak:1}]], teslacoil:[['Capacitor', {thornsSelf:2}]], boilerimp:[['Steam Bolt', {burn:2}]], oilcan:[['Spanner Tap', {rust:1}]],
  steammedic:[['Warm Steam', {blockAllies:2}]], drone:[['Zap', {weak:1}]],
  imp:[['Hellsparks', {burn:1}]], bones:[['Bone Claw', {weak:1}]], dwshield:[['Shield Wall', {armorSelf:1}]],
  poachbrute:[['Club Smash', {weak:1}]], poacharcher:[['Barbed Arrow', {bleed:2}]], poachknife:[['Dirty Cut', {weak:1}]], poachhex:[['Hex Bolt', {hexTgt:1}]],
};
const HARD_ARMOR = ['granitesentinel', 'avalanchegolem', 'magmagolem', 'lichengolem'];   // Armored 1 (ganzer Kampf)
const HARD_PASS = {thornhide:'hpSpinyBulwark', cactusguard:'hpSpinyBulwark', nightshade:'hpDeathBloom', motherfern:'hpFernCradle', sporeshaman:'hpSporeBrood', sprout:'hpLastSap',
  bonebulwark:'hpReassemble', necrophyte:'hpBloodPact', batmother:'hpSwarmMother', deephexer:'hpBlastingCharge', golemshaper:'hpMasterMason', broodworm:'hpBroodCarapace',
  scarabcaller:'hpHiveFury', rustalchemist:'hpVolatileFlasks', workmaster:'hpRivetedDrones', assemblyline:'hpUpgradedModel'};
const HARD_NAMEKEY = (() => { const m = {}; try { for(const k in BIOME_ENEMIES) m[BIOME_ENEMIES[k].name] = k; for(const k in MINIONS) if(!m[MINIONS[k].name]) m[MINIONS[k].name] = k; } catch(x){} return m; })();
const hardKey = e => (e && (HARD_NAMEKEY[e.name] || String(e.key || '').replace(/^b_/, ''))) || '';
const HX_KEYS = ['bleed', 'pbleed', 'ppoison', 'weakMain', 'weakRand', 'hexTop', 'hexTgt', 'healBlock', 'healArmor', 'armorAllies', 'armorSelf', 'thornsSelf'];

/* ---------- Passive (eigene Status, gesperrt, Symbole aus hardart.js) ---------- */
const HARD_PTXT = {
  hpSpinyBulwark:['Spiny Bulwark', 'Whenever it Taunts, it gains 2 Thorns until its next turn.'],
  hpDeathBloom:['Death Bloom', 'When it dies, every hero gets 2 Poison.'],
  hpFernCradle:['Fern Cradle', 'Its Sprouts arrive with 6 Block.'],
  hpSporeBrood:['Spore Brood', 'Its Sprouts apply 1 Poison with every hit.'],
  hpLastSap:['Last Sap', 'When it dies, it heals its weakest ally for 3.'],
  hpReassemble:['Reassemble', 'The first time it would die, it gets back up with 6 HP.'],
  hpBloodPact:['Blood Pact', 'Its Vampire Bats have Lifesteal on every attack.'],
  hpSwarmMother:['Swarm Mother', 'Its Vampire Bats arrive with 1 Strength.'],
  hpBlastingCharge:['Blasting Charge', 'When it dies, it blows up and deals 4 damage to every hero.'],
  hpMasterMason:['Master Mason', 'Its Pebble Golems arrive with 1 Strength.'],
  hpBroodCarapace:['Brood Carapace', 'Its Scarabs arrive with 4 Block.'],
  hpHiveFury:['Hive Fury', 'Its Scarabs arrive with 1 Strength.'],
  hpVolatileFlasks:['Volatile Flasks', 'When it dies, its flasks shatter and every hero gets 1 Rust.'],
  hpRivetedDrones:['Riveted Drones', 'Its Drones arrive with 1 Armored.'],
  hpUpgradedModel:['Upgraded Model', 'Its Drones arrive with 1 Strength.'],
  hpPlatedAegis:['Plated Aegis', 'While the Aegis holds, every hit against it deals 1 less damage.'],
};
for(const k in HARD_PTXT){
  const [nm, tx] = HARD_PTXT[k];
  if(!SVG[k]) SVG[k] = `<svg width="16" height="16" viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="#6a5a8a" stroke="#1a1020" stroke-width="3"/></svg>`;   // Platzhalter, falls hardart.js fehlt
  STATUS[k] = {icon:k, flag:true, locked:true, tip:() => `${nm}: ${tx}`};
  STATUS_LABEL[k] = nm; try { LOCKED_BUFFS.add(k); } catch(x){}
  GLOSS_STATUS.push([k, nm, tx + ' Hard difficulty. Unremovable.']);
}

/* ---------- Anwenden beim Erzeugen eines Gegners ---------- */
{ const _me = makeEnemy;
  makeEnemy = function(t, mult, extra){
    const e = _me.apply(this, arguments);
    try {
      if(!hardOn() || !e) return e;
      const k = hardKey(e), mods = HARD_MODS[k];
      if(mods && e.moves && e.moves.length){
        e.moves = e.moves.map(m => { const q = mods.find(x => x[0] === m.name); if(!q) return m; const o = {...m}; for(const f in q[1]){ const v = q[1][f]; o[f] = typeof v === 'number' && typeof o[f] === 'number' && f !== 'atk' ? o[f] + v : v; } return o; });
      }
      if(HARD_ARMOR.includes(k)) e.passive.armor = (e.passive.armor || 0) + 1;
      if(k === 'needlecactus') e.passive.thorns = (e.passive.thorns || 0) + 1;
      if(k === 'runepriest') e.hpArmCap = 2;
      if(k === 'dustdjinn'){ e.status.intangible = 1; e.hpIntang = 1; }
      if(HARD_PASS[k]) e.passive[HARD_PASS[k]] = 1;
      if(t && /^arm(saw|cannon|grabber|repair)$/.test(t.elk || '')) e.passive.armor = (e.passive.armor || 0) + 1;   // Archimedes, Phase 1: Arme Armored 1
      if(t && t.key === 'aegis' || e.key === 'aegis'){ e.passive.hpPlatedAegis = 1; e.hpAeg = 1; }
    } catch(x){ console.error('hard makeEnemy', x); }
    return e; }; }
{ const _uu = updateUnit; updateUnit = function(u){                    // Plated Aegis zeigen, solange die Aegis haelt
    try { if(u && u.hpAeg && u.passive && u.status){ if(u.status.aegis) u.passive.hpPlatedAegis = 1; else delete u.passive.hpPlatedAegis; } } catch(x){}   // hpAeg: Flag bleibt, damit die Passive beim naechsten Raise Aegis wiederkommt
    return _uu.apply(this, arguments); }; }
try { const b = BIOME_ENEMIES.burrower; if(b && b.ai){ const a0 = b.ai, w = function(e){ const it = a0.apply(this, arguments); return hardOn() && it && it.name === 'Ambush' ? {...it, burn:2} : it; }; for(const o of [b, BT.burrower]) if(o && o.ai === a0) o.ai = w; } } catch(x){}   // Dune Burrower: Ambush + Burn 2 (eine Wrapper-Funktion fuer BIOME_ENEMIES und BT, damit der Koop-Schnappschuss sie findet)

/* ---------- Bosse: Zusaetze je Phase (aufgerufen aus malAI/vaAI/khAI in bosses2.js) ---------- */
function hardBossIt(e, it){
  if(!it || !hardOn()) return it;
  const n = it.name || '', k = String(e.key || '').replace(/^b_/, '');   // Khepri hat key 'b_khepri'
  if(k === 'boss'){                                                        // Malgrath
    if(e.phase === 1 && n === 'Dread Command') return {...it, weak:1};
    if(e.phase >= 3 && /^Gathering Doom/.test(n)) return {...it, hex:1};
  } else if(k === 'aegis'){                                                // Vaelor: unter 50 % Charging gibt allen Helden Brittle 2
    if(/^Charging/.test(n) && e.hp < e.maxHp / 2) return {...it, atk:'aoe', brittle:2};
  } else if(k === 'khepri'){
    if(e.phase <= 1 && it.sun && it.burn) return {...it, burn:Math.max(2, it.burn)};   // Phase 1: Burn 2 statt 1 (nur auf Helden, die HP verlieren)
    if(e.phase === 2 && n === 'Sand Tomb') return {...it, poison:2, atk:'aoe'};
    if(e.phase >= 3 && n === 'Black Corona') return {...it, burn:2};
  }
  return it;
}
{ const add = {wolf:{pbleed:1}, serpent:{poison:1}, bear:{block:4}, hawk:{weak:1}};   // Morrgan: Zusatz je Form (zusaetzlich Restless -1 Karte)
  try { for(const f in add){ const a0 = SHIFT_FORMS[f].ai; SHIFT_FORMS[f].ai = function(e){ const it = a0.apply(this, arguments); if(!hardOn() || !it) return it; const o = {...it}; for(const q in add[f]) o[q] = (o[q] || 0) + add[f][q]; return o; }; } } catch(x){ console.error('hard morrgan', x); } }

/* ---------- Zeitweilige Werte (Armored/Thorns bis zum naechsten Zug des Verursachers) ---------- */
function hardTmp(by, o, k, n){ if(!o || o.dead || !(n > 0)) return; o.passive = o.passive || {}; o.passive[k] = (o.passive[k] || 0) + n; (o.hpTmp = o.hpTmp || []).push({by:by.id, k, n}); try { updateUnit(o); } catch(x){} }
function hardTmpClear(by){ for(const o of S.enemies || []){ if(!o.hpTmp || !o.hpTmp.length) continue; const keep = []; let ch = false;
    for(const t of o.hpTmp){ if(t.by === by.id){ o.passive[t.k] = Math.max(0, (o.passive[t.k] || 0) - t.n); if(!o.passive[t.k]) delete o.passive[t.k]; ch = true; } else keep.push(t); }
    o.hpTmp = keep; if(ch){ try { updateUnit(o); } catch(x){} } } }

/* ---------- Zug-Ausfuehrung: Zusatzeffekte ---------- */
{ const _ri = rollIntent; rollIntent = function(e){ const r = _ri.apply(this, arguments);
    try { const it = e && e.intent; if(it && it.healBlock && !it._hsc){ it._hsc = 1; it.healBlock = Math.max(1, Math.round(it.healBlock * (e.mult || 1) * (e.boss || e.elite ? 1.45 : 0.85))); if(!PREVIEW) updateUnit(e); } } catch(x){}
    return r; }; }
{ const _ea = enemyAction; enemyAction = async function(e){
    const it = e && e.intent;
    if(!hardOn() || !it) return _ea.apply(this, arguments);
    hardTmpClear(e);
    if(e.hpIntang){ delete e.status.intangible; delete e.hpIntang; try { updateUnit(e); } catch(x){} }
    const snap = new Map(living().map(h => [h, [h.hp, h.block || 0]]));
    let tg = []; try { if(HX_KEYS.some(k => it[k])) tg = atkTargets(e, it); } catch(x){}
    const w0 = it.healBlock || it.healArmor ? alive().slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0] : null;
    const r = await _ea.apply(this, arguments);
    try {
      const isHit = h => { const s = snap.get(h); return !!(h && !h.dead && s && (h.hp < s[0] || (h.block || 0) < s[1])); };
      const hitT = tg.map(x => x[0]).filter(h => it.dmg ? isHit(h) : (h && !h.dead));
      if(!e.dead){
        if(it.bleed) hitT.forEach(h => applyStatus(h, 'bleed', it.bleed));
        if(it.weakMain){ const m = (tg.find(x => x[1] === 1) || tg[0] || [])[0]; if(m && hitT.includes(m)) applyStatus(m, 'weak', it.weakMain); }
        if(it.weakRand){ const L = living(); if(L.length) applyStatus(L[Math.floor(rng() * L.length)], 'weak', it.weakRand); }
        const hex = (h, n) => { if(!h || h.dead) return; for(let k = 0; k < n; k++) h.discard.push(newCard('hex')); floatText(h, `+${n} Hex`, 'status-f'); try { renderHand(); } catch(x){} };
        if(it.hexTop) hex(living().slice().sort((a, b) => b.hp - a.hp)[0], it.hexTop);
        if(it.hexTgt) hex(hitT[0], it.hexTgt);
        if(it.healBlock && w0 && !w0.dead) gainBlock(w0, it.healBlock);
        if(it.healArmor && w0 && !w0.dead) hardTmp(e, w0, 'armor', it.healArmor);
        if(it.armorAllies) alive().forEach(o => hardTmp(e, o, 'armor', it.armorAllies));
        if(it.armorSelf) hardTmp(e, e, 'armor', it.armorSelf);
        if(it.thornsSelf) hardTmp(e, e, 'thorns', it.thornsSelf);
        if(e.passive && e.passive.hpSpinyBulwark && it.taunt && e.status.etaunt) hardTmp(e, e, 'thorns', 2);
        if(e.hpArmCap && (e.passive.armor || 0) > e.hpArmCap){ e.passive.armor = e.hpArmCap; updateUnit(e); }
      }
    } catch(x){ console.error('hard enemyAction', x); }
    return r; }; }
{ const _ah = c3AfterHit; c3AfterHit = function(e, h){ const r = _ah.apply(this, arguments);   // Zusatz je Treffer
    try { if(e && h && !h.dead && !e.hero && hardOn()){ const it = e.intent;
        if(it && it.pbleed) applyStatus(h, 'bleed', it.pbleed);
        if(it && it.ppoison) applyStatus(h, 'poison', it.ppoison);
        if(e.hpHit) for(const k in e.hpHit) applyStatus(h, k, e.hpHit[k] + ((k === 'poison' || k === 'burn' || k === 'bleed') ? enemyDotBonus() : 0)); } } catch(x){}
    return r; }; }

/* ---------- Beschwoeren: Start-Werte der Diener ---------- */
{ const _sm = summonMinion; summonMinion = async function(leader, kind){
    const before = new Set(S.enemies || []);
    const r = await _sm.apply(this, arguments);
    try {
      if(hardOn() && leader){
        const g = (S.enemies || []).find(o => !before.has(o) && o.summoner === leader.id);
        if(g){
          const k = hardKey(leader), sc = v => Math.max(1, Math.round(v * (leader.mult || 1) * (leader.boss || leader.elite ? 1.45 : 0.85)));
          if(k === 'motherfern'){ g.block = (g.block || 0) + sc(6); }
          if(k === 'broodworm'){ g.block = (g.block || 0) + sc(4); }
          if(k === 'sporeshaman'){ g.hpHit = {poison:1}; }
          if(k === 'necrophyte'){ g.passive.lifesteal = 1; }
          if(['batmother', 'golemshaper', 'scarabcaller', 'assemblyline'].includes(k) || (leader.key === 'boss' && (leader.phase || 1) >= 2)) applyStatus(g, 'strength', 1);   // Malgrath Phase 2: Heralds Staerke 1
          if(k === 'workmaster'){ g.passive.armor = (g.passive.armor || 0) + 1; }
          updateUnit(g);
        }
      }
    } catch(x){ console.error('hard summon', x); }
    return r; }; }

/* ---------- Tod: Passive (Death Bloom, Last Sap, Blasting Charge, Volatile Flasks, Reassemble) ---------- */
{ const _ke = killEnemy; killEnemy = function(e){
    if(!e || e.dead || !hardOn()) return _ke.apply(this, arguments);
    const p = e.passive || {};
    if(p.hpReassemble){                                                    // Bone Bulwark: einmal pro Kampf wieder aufstehen
      delete e.passive.hpReassemble; e.hp = 6; e.block = 0;
      if(!PREVIEW){ floatText(e, 'Reassembles!', 'status-f'); updateUnit(e); }
      return; }
    const r = _ke.apply(this, arguments);
    try {
      if(e.dead){
        hardTmpClear(e);
        const pa = S.actor, mv = (e.mult || 1) * 0.85;
        if(p.hpDeathBloom){ S.actor = e; try { living().forEach(h => applyStatus(h, 'poison', 2 + enemyDotBonus())); } finally { S.actor = pa; } }
        if(p.hpVolatileFlasks){ S.actor = e; try { living().forEach(h => applyStatus(h, 'rust', 1)); } finally { S.actor = pa; } }
        if(p.hpBlastingCharge){ const v = Math.max(1, Math.round(4 * mv * easyF())); S.actor = e; try { living().forEach(h => dealDamage(h, v)); } finally { S.actor = pa; } try { checkHeroDeaths(); } catch(x){} }
        if(p.hpLastSap){ const w = alive().slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]; if(w) heal(w, Math.max(1, Math.round(3 * mv * (typeof ENEMY_HEAL_MULT === 'number' ? ENEMY_HEAL_MULT : 1)))); }
      }
    } catch(x){ console.error('hard death', x); }
    return r; }; }

/* ---------- Intent: Zusaetze sichtbar machen ---------- */
{ const _ih = intentHTML; intentHTML = function(e){
    const r = _ih.apply(this, arguments);
    try {
      const it = e && e.intent;
      if(!it || !r || e.frozen || e.mindStun || !HX_KEYS.some(k => it[k])) return r;
      const P = [], L = [], line = (ic, t) => `<div class="tl"><span class="ti">${ic}</span><span>${t}</span></div>`;
      const who = it.atk === 'aoe' || (!it.dmg && !it.atk) ? 'ALL heroes' : 'the targets';
      const bi = SVG.bleedIcon || SVG.debuffIcon, ci = n => `<span class="ip deb">${bi}</span>`;
      if(it.bleed){ P.push(ci()); L.push([bi, `<b>${it.bleed}</b> Bleed on ${who}`]); }
      if(it.pbleed){ P.push(ci()); L.push([bi, `<b>${it.pbleed}</b> Bleed per hit`]); }
      if(it.ppoison){ P.push(`<span class="ip deb">${SVG.poisonIcon}</span>`); L.push([SVG.poisonIcon, `<b>${it.ppoison}</b> Poison per hit`]); }
      if(it.weakMain){ P.push(`<span class="ip deb">${SVG.weakIcon || SVG.debuffIcon}</span>`); L.push([SVG.weakIcon || SVG.debuffIcon, `<b>${it.weakMain}</b> Weak on the main target`]); }
      if(it.weakRand){ P.push(`<span class="ip deb">${SVG.weakIcon || SVG.debuffIcon}</span>`); L.push([SVG.weakIcon || SVG.debuffIcon, `<b>${it.weakRand}</b> Weak on a random hero`]); }
      if(it.hexTop){ P.push(`<span class="ip deb">${SVG.hexIcon}</span>`); L.push([SVG.hexIcon, `<b>${it.hexTop}</b> Hex into the discard pile of the hero with the most HP`]); }
      if(it.hexTgt){ P.push(`<span class="ip deb">${SVG.hexIcon}</span>`); L.push([SVG.hexIcon, `<b>${it.hexTgt}</b> Hex into the discard pile of the target`]); }
      if(it.healBlock){ P.push(`<span class="ip blk">${SVG.shield(.62)}${it.healBlock}</span>`); L.push([SVG.shield(.5), `The healed ally gains <b>${it.healBlock}</b> Block`]); }
      if(it.healArmor){ P.push(`<span class="ip blk">${SVG.armorIcon}</span>`); L.push([SVG.armorIcon, `The healed ally gains <b>${it.healArmor}</b> Armored until this enemy's next turn`]); }
      if(it.armorAllies){ P.push(`<span class="ip blk">${SVG.armorIcon}</span>`); L.push([SVG.armorIcon, `All allies gain <b>${it.armorAllies}</b> Armored until its next turn`]); }
      if(it.armorSelf){ P.push(`<span class="ip blk">${SVG.armorIcon}</span>`); L.push([SVG.armorIcon, `Gains <b>${it.armorSelf}</b> Armored until its next turn`]); }
      if(it.thornsSelf){ P.push(`<span class="ip buf">${SVG.thornsIcon}</span>`); L.push([SVG.thornsIcon, `Gains <b>${it.thornsSelf}</b> Thorns until its next turn`]); }
      r.html = (r.html || '') + P.join('');
      r.tipHtml = (r.tipHtml || '') + L.map(x => line(x[0], x[1])).join('');
      r.tip = (r.tip || '') + ', ' + L.map(x => x[1].replace(/<[^>]+>/g, '')).join(', ');
    } catch(x){ console.error('hard intent', x); }
    return r; }; }

/* ---------- Punkte: Faktor beim Start in S.diffMult sichern (Koop/Speicherstand stabil) ---------- */
{ const _la = logAct; logAct = function(a){ if(a && a.t === 'start' && a.dm == null){ try { const d = DIFFS[HSEL.diff] ? HSEL.diff : 'normal'; a.dm = diffScoreMult(a.difficulty || d); } catch(x){} } return _la.apply(this, arguments); }; }
{ const _sr = startRun; startRun = function(a){ const r = _sr.apply(this, arguments); try { S.diffMult = a && a.dm > 0 ? a.dm : diffScoreMult(S.difficulty || 'normal', Array.isArray(S.diffMods) ? S.diffMods : undefined); } catch(x){} return r; }; }

/* ---------- Schwierigkeit in Recap/Statistikschirm anzeigen ---------- */
{ const st = document.createElement('style'); st.textContent = '.rc-diff{display:inline-flex;align-items:center;gap:2px;margin-top:4px;font:700 12px sans-serif;letter-spacing:.08em;text-transform:uppercase;opacity:.9}.rs-diff{display:inline-flex;align-items:center;margin-top:6px;font:700 12px sans-serif;letter-spacing:.08em;text-transform:uppercase;opacity:.9}.rs-diff .dico{width:14px;height:14px}';
  document.head.appendChild(st); }
