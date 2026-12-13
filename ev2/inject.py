import sys
p='/home/claude/src/game.html'; s=open('/home/claude/ev2/game_before_ev2.html').read()
D='/home/claude/ev2/'
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:80],s.count(a)); s=s.replace(a,b)
data=open(D+'data.js').read(); logic=open(D+'logic.js').read(); ui=open(D+'ui.js').read(); golem=open(D+'golem.js').read(); icons=open(D+'icons.js').read(); scenes=open(D+'scenes.js').read(); css=open(D+'style.css').read()
extra = open(D+'extra.js').read() if __import__('os').path.exists(D+'extra.js') else ''
rep("const BT = {};                                                        // biome template by data key", data + "\nconst BT = {};                                                        // biome template by data key")
rep("const evUi = {ev:null, menu:false, animating:false, scroll:0};", "/* EV2-START */\n" + icons + scenes + logic + golem + ui + extra + "\n/* EV2-END */\nconst evUi = {ev:null, menu:false, animating:false, scroll:0};")
rep("/* ---- Events: Szene + Geschichte ---- */", css + "\n/* ---- Events: Szene + Geschichte ---- */")
# Event-Pool
rep("const eventsLeft = () => EVENT_TYPES.filter(t => !(S.eventsSeen || []).includes(t));", "const eventsLeft = () => evPool();                          // allgemeine + Biom-Events, jedes nur 1× pro Run")
rep("  const evType = pick(eventsLeft().length ? eventsLeft() : EVENT_TYPES);", "  const evType = pick(eventsLeft().length ? eventsLeft() : EVENT_TYPES.filter(t => t !== 'arena' || (S.biomeIdx || 0) >= 1));   // alle gleich wahrscheinlich; Arena erst ab Akt 2")
rep("  S.event = {type:evType, upgrades:0, tries:0, stage:'roll', mods:[]};", "  S.event = {type:evType, upgrades:0, tries:0, stage:'roll', mods:[]};\n  if(EV2[evType]) ev2Init(S.event);")
rep("  hideAllScreens();\n  if(ev.type === 'anomaly' && ev.entered) return showEventWork(ev);", "  hideAllScreens();\n  if(EV2[ev.type]) return ev2Show();\n  if(ev.type === 'anomaly' && ev.entered) return showEventWork(ev);")
rep("  const ev = S.event; if(S.phase !== 'event' || !ev) return;\n", "  const ev = S.event; if(S.phase !== 'event' || !ev) return;\n  if(EV2[ev.type]) return ev2Action(a);\n")
# Kampf
rep("function spawnEnemies(kind){\n", "function spawnEnemies(kind){\n  if(kind === 'event' && S.evFight) return evSpawnList(S.evFight);\n")
rep("  S.enemies = list; S.special = special;\n", "  S.enemies = list; S.special = special;\n  evFightStart(list);\n")
rep("  list.forEach(e => side.appendChild(buildUnit(e, false)));\n  setBiomeBg(S.biome);", "  list.forEach(e => side.appendChild(buildUnit(e, false)));\n  allySpawn();\n  setBiomeBg(S.biome);")
rep("    S.post[h.id] = {kind:'reward', gold, cards, foils, gem, glory, bonus, arena, cardKind, cardMin, picked:false, removed:false, ready:false};\n    updateUnit(h);\n  }\n  refreshUI();",
    "    S.post[h.id] = {kind:'reward', gold, cards, foils, gem, glory, bonus, arena, cardKind, cardMin, picked:false, removed:false, ready:false};\n    evVictoryMods(h, S.post[h.id]);\n    updateUnit(h);\n  }\n  evAfterVictory(); allyAfterFight();\n  refreshUI();")
rep("    if(wasBoss) heal(h, h.maxHp);                                  // nur nach Bossen voll heilen (keine Heilung nach normalen Kämpfen)",
    "    if(wasBoss) heal(h, h.maxHp);                                  // nur nach Bossen voll heilen (keine Heilung nach normalen Kämpfen)\n    else if(!fell) evHealAfterFight(h);                             // Stag's Blessing u. ä.")
rep("      if(heroList().every(x => S.post[x.id].ready)) return enterMap();",
    "      if(heroList().every(x => S.post[x.id].ready)){ if(S.evReturn){ S.evReturn = false; S.phase = 'event'; S.post = {}; hideAllScreens(); return refreshUI(); } return enterMap(); }")
rep("  await m2TeamTurnEnd();\n  for(const h of heroList()){                                     // Blizzard", "  await m2TeamTurnEnd();\n  await allyAct();\n  for(const h of heroList()){                                     // Blizzard")
# Karte
rep("  else if(S.sinceElite >= 4 && (S.biomeElites || 0) < 3) S.mapOpts = ['elite'];", "  else if(S.forcedFights > 0){ S.forcedFights--; S.mapOpts = ['normal']; S.mapForced = true; }   // The long road / Eskorte\n  else if(S.sinceElite >= 4 && (S.biomeElites || 0) < 3) S.mapOpts = ['elite'];")
rep("    const n = rand(1, 3), opts = [];", "    const n = S.mapThree > 0 ? (S.mapThree--, 3) : rand(1, 3), opts = [];   // Cartographer's Map: 3 Türen")
rep("  S.phase = 'map'; S.post = {}; S.active = null; S.arena = null; S.mapVote = {};", "  S.phase = 'map'; S.post = {}; S.active = null; S.arena = null; S.mapVote = {}; S.mapForced = false;")
# Formation / Schaden
rep("  const f = (S.formation || []).filter(id => id && S.heroes && S.heroes[id]);\n  return [...f, ...(S.party || []).filter(id => !f.includes(id) && S.heroes && S.heroes[id])];",
    "  const f = (S.formation || []).filter(id => id && S.heroes && S.heroes[id]);\n  const o = [...f, ...(S.party || []).filter(id => !f.includes(id) && S.heroes && S.heroes[id])];\n  return S.heroes && S.heroes.golem ? ['golem', ...o] : o;   // Verbündeter Golem steht ganz vorne")
rep("  if(!t.hero && t.passive && t.passive.armor) amount = Math.max(0, amount - t.passive.armor);", "  if((!t.hero || t.ally) && t.passive && t.passive.armor) amount = Math.max(0, amount - t.passive.armor);")
rep("  t.hp = Math.max(0, t.hp - dmg); if(t.hero) m2Immortal(t);", "  t.hp = Math.max(0, t.hp - dmg); if(t.hero) m2Immortal(t);\n  if(t.ally && t.hp <= 0) allyDie(t);")
# Morrgan-Totems
rep("SHIFTER_BOSS.desc = BIOME_BOSSES.morrgan.desc;", """{ const W = SHIFT_FORMS, base = {wolf:W.wolf.ai, bear:W.bear.ai, serpent:W.serpent.ai, hawk:W.hawk.ai};   // Totems aus der Spirit Hunt schwächen Morrgans Formen
  W.wolf.ai = e => hasTotem('wolf') ? {...base.wolf(e), hits:2, name:'Flanking Pounce (weakened)'} : base.wolf(e);
  W.bear.ai = e => hasTotem('bear') ? {...base.bear(e), block:7, name:'Maul (weakened)'} : base.bear(e);
  W.serpent.ai = e => { const it = base.serpent(e); if(!hasTotem('serpent')) return it; const o = {...it, poison:1, name:'Venom Fang (weakened)'}; delete o.weak; return o; };
  W.hawk.ai = e => { const it = base.hawk(e); if(!hasTotem('hawk')) return it; const o = {...it, dmg:5, name:'Diving Talons (weakened)'}; delete o.brittle; return o; }; }
SHIFTER_BOSS.desc = BIOME_BOSSES.morrgan.desc;""")
rep("  if(u.intent !== undefined){", "  if(!u.hero && u.form !== undefined) totemVis(u, el);\n  if(u.intent !== undefined){")
rep("  event: {name:'Event',    desc:'Something unusual… The host decides what happens.', icon:()=>SVG.scroll},", "  event: {name:'Event',    desc:'Something unusual… a choice, a chance or a trap.', icon:()=>SVG.scroll},")

# ---- weitere Biom-Events (Wüste / Nacht) ----
rep("  if(kind === 'event' && S.evFight) return evSpawnList(S.evFight);\n", "  if(kind === 'event' && S.evFight) return evSpawnList(S.evFight);\n  if(kind === 'normal' && S.escort && S.escort.left > 0) return escortSpawn();   // Karawanen-Eskorte\n")
rep("  const spawned = spawnEnemies(kind), special = spawned.special;", "  const spawned = spawnEnemies(kind), special = evSpecial(kind, spawned.special);")
rep("  evFightStart(list);\n", "  evFightStart(list); evFightStart2(list, kind);\n")
# scorchingSun (Hydrated / Sun-Sick) steckt jetzt in affix.py
rep("  heroList().forEach(h => { if(!h.dead && h.hp <= 0){ h.dead = true;", "  heroList().forEach(h => { if(!h.dead && h.hp <= 0){ if(ferryRevive(h)) return; h.dead = true;")
rep("h.status = {}; floatText(h, 'Fallen!', 'dmg'); updateUnit(h); } });", "h.status = {}; updateUnit(h); } });")   # kein 'Fallen!'-Schwebetext beim Tod (die Todes-Animation reicht)
rep("          amount += axHitAdd(h, s, t, AX) + m2HitAdd(h, s, t, MX, k);", "          amount += axHitAdd(h, s, t, AX) + m2HitAdd(h, s, t, MX, k) + (h.embrace ? 1 : 0);   // The Embrace: +1 pro Treffer")
rep("  t.hp = Math.max(0, t.hp - dmg); if(t.hero) m2Immortal(t);", "  t.hp = Math.max(0, t.hp - dmg); if(t.hero) m2Immortal(t);\n  if(!t.hero && dmg > 0 && !PREVIEW && S.actor && S.actor.hero) evLifesteal(S.actor, dmg);")
rep("      p.restDone = true; heal(h, Math.round(h.maxHp * CAMP_HEAL)); return;", "      p.restDone = true; heal(h, Math.round(h.maxHp * campHeal(h))); return;")
rep("  const healAmt = Math.min(Math.round(h.maxHp * CAMP_HEAL), h.maxHp - h.hp);", "  const healAmt = Math.min(Math.round(h.maxHp * campHeal(h)), h.maxHp - h.hp);")
rep("    h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + gain);\n    updateUnit(h);\n  });\n  await runPendingFx();", "    h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + gain);\n    evRoundStart(h);\n    updateUnit(h);\n  });\n  evRound1Done();\n  await runPendingFx();")
rep("  S.affix = pick(BIOMES[k].affixes); S.eliteBag = [];", "  S.affix = pick(BIOMES[k].affixes); S.eliteBag = [];\n  evBiomeChange(k);")
rep("  else if(S.forcedFights > 0){", "  else if(S.forcedElite){ S.forcedElite = false; S.mapOpts = ['elite']; S.mapForced = true; }   // Hired Blades\n  else if(S.forcedFights > 0){")
rep("    S.mapOpts = opts;\n  }\n  refreshUI();", "    S.mapOpts = opts;\n  }\n  evMapScout();\n  refreshUI();")
rep("<span>${ROOM_TYPES[t].desc}</span>${doorInfo(t)}</button>", "<span>${ROOM_TYPES[t].desc}</span>${doorInfo(t)}${evDoorInfo(t)}</button>")
rep("exhaust:!!d.exhaust || d.type === 'buff',", "exhaust:!!d.exhaust || d.type === 'buff' || !!c.djVanish,")
rep("      if(heroList().every(x => S.post[x.id].ready)){ if(S.evReturn){", "      if(heroList().every(x => S.post[x.id].ready)){ if(S.caravanShop){ S.caravanShop = false; return caravanShopOpen(); } if(S.evReturn){")
rep("function updateIncoming(){ if(PREVIEW) return;\n  for(const h of heroList()){", "function updateIncoming(){ if(PREVIEW) return;\n  for(const h of [...heroList(), ...(allyGolem() ? [allyGolem()] : [])]){   // auch der verbündete Golem")
rep("    if(bear > 0 && v > 0){ const a = Math.min(bear, v); v -= a; bear -= a; }   // Bear Spirit", "    if(bear > 0 && v > 0){ const a = Math.min(bear, v); v -= a; bear -= a; }   // Bear Spirit\n    if(h.ally && h.passive && h.passive.armor && v > 0) v = Math.max(0, v - h.passive.armor);   // Golem: Panzerung")
rep("  roomScreen.className = 'show shop shopx shx';\n  if(!roomScreen.querySelector('.shx-bg')) roomScreen.innerHTML = `<div class=\"shx-bg\">${SHOPBG()}</div><div class=\"shx-ui\"></div>`;",
    "  const carv = !!p.caravan;                                                // Karawanen-Laden: eigene Wüstenszene\n  roomScreen.className = 'show shop shopx shx' + (carv ? ' carv' : '');\n  const bg0 = roomScreen.querySelector('.shx-bg');\n  if(!bg0 || bg0.dataset.k !== (carv ? 'c' : 's')) roomScreen.innerHTML = `<div class=\"shx-bg\" data-k=\"${carv ? 'c' : 's'}\">${carv ? CARAVANSHOPBG() : SHOPBG()}</div><div class=\"shx-ui\"></div>`;")
rep("<div class=\"shx-kick\">The Wandering Merchant</div><h1>Shop<small>for ${h.name}</small></h1>", "<div class=\"shx-kick\">${carv ? 'The Desert Caravan: −40% on everything' : 'The Wandering Merchant'}</div><h1>${carv ? 'Caravan Shop' : 'Shop'}<small>for ${h.name}</small></h1>")
# Raumwahl (Nutzerwunsch 28.11.): mehr normale Kämpfe, Events etwas seltener (aber häufiger als Lagerfeuer/Shop); Türen 1/2/3 = 25/50/25 %
rep("const weights = {normal:36,", "const weights = {normal:44,")
rep("event:eventsLeft().length ? 24 : 0};", "event:eventsLeft().length ? 20 : 0};")
rep("const n = S.mapThree > 0 ? (S.mapThree--, 3) : rand(1, 3), opts = [];", "const nr = rng(), n = S.mapThree > 0 ? (S.mapThree--, 3) : nr < 0.25 ? 1 : nr < 0.75 ? 2 : 3, opts = [];")
open(p,'w').write(s)
print('ok')
# Änderungen der Parallel-Sitzung vom 29.11. (Lagerfeuer-Szene, Tasten 1–0, Tab, Gold oben, Keywords …), als Patch auf das Ergebnis
import subprocess
r = subprocess.run(['patch', '-s', '--forward', '--no-backup-if-mismatch', '-r', '-', p, '/home/claude/ev2/ext29.patch'], capture_output=True, text=True)
assert r.returncode == 0, r.stdout + r.stderr
print('ext29 ok')
exec(open('/home/claude/ev2/post29.py').read())
