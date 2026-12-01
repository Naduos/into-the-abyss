# 29.11. (Mittag): Paladin-Name, Aktenkoffer seltener, Radiant Burn als Debuff, Stats-Tooltip, Contagion bei fliehenden Dienern,
# Quicksand-Text, Eingraben (Burrow) vor dem Zug, Bramble Golem heilt nicht bei vollen HP.
import re as _re

# Templar heißt jetzt Paladin (nur Anzeige, interne ID bleibt 'templar')
rep("{id:'templar', name:'Templar',", "{id:'templar', name:'Thornwarden',")
rep("passive:'Whenever the Templar plays a non-Attack card,", "passive:'Whenever the Thornwarden plays a non-Attack card,")

# Street Fighter at Night: Aktenkoffer öffnet sich nur noch ~30 % so oft (Zyklus 5 s → 16,7 s, die Öffnung selbst bleibt gleich schnell)
_i = s.index("// Street Fighter at Night: schlanker Anzugträger")
_j = _i + 12000
def _kt(m):
    ks = m.group(1).split(';'); out = [f"{float(k) * 0.3:.4f}".rstrip('0').rstrip('.') if k.strip() not in ('1',) else '1' for k in ks]
    out[0] = '0'
    return 'keyTimes="' + ';'.join(out) + '"'
_blk = s[_i:_j]
_n = _blk.count('dur="5s"'); assert _n == 13, _n
_parts = _re.split(r'(<animate[^>]*?dur="5s"[^>]*>)', _blk)
_blk = ''.join(_re.sub(r'keyTimes="([^"]*)"', _kt, p).replace('dur="5s"', 'dur="16.7s"') if p.startswith('<animate') and 'dur="5s"' in p else p for p in _parts)
s = s[:_i] + _blk + s[_j:]

# Radiant Burn und Infernal Mark sind Debuffs (rechts in der roten Kapsel)
rep("const DBF_COL = {", "['radiance', 'scorch'].forEach(k => DEBUFF_SET.add(k));\nconst DBF_COL = {")

# Stats: Aufschlüsselung blieb nicht stehen (die Aufräum-Prüfung der Erklärfenster kannte die Stats-Zelle nicht)
rep("    cell.addEventListener('mouseenter', () => showStatDetail(cell, data[cell.dataset.u], cell.dataset.k));",
    "    cell.addEventListener('mouseenter', () => { showStatDetail(cell, data[cell.dataset.u], cell.dataset.k); kwFor = cell; });")

# Contagion: Diener, die mit ihrem Beschwörer fliehen, schlucken das Gift nicht mehr – es geht an den nächsten Gegner, der bleibt;
# fliehende Diener geben ihr eigenes Gift ebenfalls weiter
_a = s.index("  if(poisonLeft && living().some(h => h.spec === 'deathbringer') && alive().length){       // Contagion")
_b = s.index("  if(!alive().length) S.enemies.forEach(o => { if(o.regrowIn)", _a)
_c = s.index("  {                                                                   // Diener sterben mit ihrem Beschwörer", _b)
_d = s.index("\n}\n", _c)
_cont, _mid, _flee = s[_a:_b], s[_b:_c], s[_c:_d]
_flee = _flee.replace("      m.dead = true; m.intentDone = true; updateUnit(m);", "      fledPoison += m.status && m.status.poison || 0; m.dead = true; m.intentDone = true; updateUnit(m);")
_cont2 = """  if((poisonLeft || fledPoison) && living().some(h => h.spec === 'deathbringer') && alive().length){       // Contagion (nach dem Fliehen der Diener)
    const idx = S.enemies.indexOf(e);
    const next = alive().sort((a,b) => Math.abs(S.enemies.indexOf(a) - idx) - Math.abs(S.enemies.indexOf(b) - idx))[0];
    if(next){ floatText(e, 'Contagion!', 'poison-f'); applyStatus(next, 'poison', poisonLeft + fledPoison); }
  }
"""
s = s[:_a] + _mid + "  let fledPoison = 0;\n" + _flee + "\n" + _cont2 + s[_d + 1:]

# Burrow (29.11., Nutzerwunsch): gräbt sich mit seiner Aktion ein (Block) – das Modell verschwindet, nur das Loch bleibt sichtbar.
# Während er eingegraben ist, ist er angreifbar, nimmt aber nur 1 Schaden pro Treffer (Intangible). Seine nächste Aktion ist immer
# ein Angriff, mit dem er auftaucht (Colossal Sandworm/Khepri: Front Attack, Dune Burrower: Back Attack).
rep("  if(it.burrow || it.vanish){ e.status.intangible = 1; e.burrowed = true; floatText(e, it.vanish ? 'Vanishes!' : 'Burrows!', 'status-f'); updateUnit(e); }",
    "  if(it.burrow || it.vanish){ e.status.intangible = 1; e.burrowed = true; e.burrowHole = !!it.burrow; floatText(e, it.vanish ? 'Vanishes!' : 'Burrows!', 'status-f'); updateUnit(e); if(it.burrow) gxBurrowFx(e, true); }")
rep("  if(e.burrowed){ delete e.status.intangible; e.burrowed = false; updateUnit(e); }",
    "  if(e.burrowed){ const hole = e.burrowHole; delete e.status.intangible; e.burrowed = false; e.burrowHole = false; updateUnit(e); if(hole){ gxBurrowFx(e, false); floatText(e, 'Emerges!', 'dmg'); await sleep(260); } }")
rep("${it.vanish ? 'Vanishes into the shadows' : 'Burrows'}: Intangible until its next turn", "${it.vanish ? 'Vanishes into the shadows: Intangible until its next turn' : 'Burrows into the sand: Intangible (takes only 1 damage per hit) until it surfaces with its next attack'}")
rep("  el.classList.toggle('stealthed', !!(u.hero && u.status.invis));", "  el.classList.toggle('stealthed', !!(u.hero && u.status.invis));\n  el.classList.toggle('burrowed', !!(!u.hero && u.burrowHole && u.burrowed && !u.dead));")
rep("ai:e => [{burrow:1, block:10, name:'Burrow'}, {atk:'aoe', dmg:9, name:'Erupt'}, {atk:'front', dmg:17, leech:1, name:'Devour'}][(e.turn - 1) % 3]},",
    "ai:e => [{burrow:1, block:10, name:'Burrow'}, {atk:'front', dmg:17, leech:1, name:'Emerge & Devour'}, {atk:'aoe', dmg:9, name:'Sand Quake'}][(e.turn - 1) % 3]},")
rep("desc:'Burrows into the sand (Intangible), then erupts beneath the heroes.',", "desc:'Burrows into the sand (Intangible) and bursts out of it to devour the front hero.',")
rep("if(e.phase === 2) return [{burrow:1, summon:'scarab', block:10, name:'Sand Tomb'}, {atk:'aoe', dmg:7, weak:1, name:'Quicksand'}, {atk:'front', dmg:20, name:'Emerge'}][(t - 1) % 3];",
    "if(e.phase === 2) return [{burrow:1, summon:'scarab', block:10, name:'Sand Tomb'}, {atk:'front', dmg:20, name:'Emerge'}, {atk:'aoe', dmg:7, weak:1, name:'Quicksand'}][(t - 1) % 3];")
rep("/* ---------- Debuff-Animationen ---------- */", r"""function gxBurrowFx(e, down){                                         // Eingraben / Auftauchen: Sand spritzt, Loch erscheint
  if(gxOff() || !e.el) return;
  try { AUDIO.sfx('atk', {k:down ? 'tentacle' : 'axe'}); } catch(x){}
  AX.sparks(e, ['#c8a070', '#a07a4a', '#e0c898'], down ? 10 : 14, {at:'feet', dy:-6, dir:-Math.PI / 2, spread:2.4, dist:down ? 50 : 70, sz:6, grav:40, dur:560});
  AX.sparks(e, ['#a08060', '#7a6048'], 5, {at:'feet', dy:-10, dir:-Math.PI / 2, spread:2.8, dist:40, sz:26, shape:'dust', grow:true, dur:700});
  if(!down){ const sp = AX.sp(e); if(sp) sp.animate([{transform:'translateY(40px) scaleY(.3)', opacity:0}, {transform:'translateY(-10px) scaleY(1.08)', opacity:1, offset:.6}, {transform:'translateY(0) scaleY(1)', opacity:1}], {duration:360, easing:'cubic-bezier(.2,.9,.3,1)'}); }
}
/* ---------- Debuff-Animationen ---------- */""")
rep(".gxl.gxboss{z-index:9990}", """.gxl.gxboss{z-index:9990}
.unit.burrowed .sprite>svg{opacity:0;transform:translateY(40px) scaleY(.25);transition:opacity .3s,transform .35s cubic-bezier(.5,0,.8,.4)}
.unit .sprite>svg{transition:opacity .25s,transform .3s}
.unit.burrowed .sprite::after{content:'';position:absolute;left:50%;bottom:2px;width:120px;height:30px;transform:translateX(-50%);border-radius:50%;background:radial-gradient(ellipse at 50% 45%,#120a04 0 38%,#3a2412 52%,#8a6438 64%,rgba(200,160,110,.0) 74%);box-shadow:0 -2px 0 rgba(230,200,150,.25) inset;pointer-events:none;animation:burrowHole .35s ease-out both}
@keyframes burrowHole{from{transform:translateX(-50%) scale(.2);opacity:0}to{transform:translateX(-50%) scale(1);opacity:1}}""")

# Phantom Duelist / Mirage Djinn: greifen genau dann an, wenn sie unverwundbar (Intangible) sind; sichtbar verteidigen/verfluchen sie
rep("ai:e => [{atk:'pierce', dmg:15, name:'Lunge'}, {atk:'normal', dmg:5, hits:3, name:'Flurry'}, {block:12, atk:'back', dmg:7, name:'Riposte'}][(e.turn - 1) % 3]},",
    "ai:e => e.status.intangible ? [{atk:'pierce', dmg:15, name:'Lunge'}, {atk:'normal', dmg:5, hits:3, name:'Flurry'}][(e.pAtk = (e.pAtk || 0) + 1) % 2] : {block:12, atk:'back', dmg:7, name:'Riposte'}},")
rep("ai:e => [{atk:'aoe', dmg:7, name:'Sand Blast'}, {atk:'back', dmg:13, name:'Mirage Strike'}, {weak:1, brittle:1, block:8, name:'Sandstorm Curse'}][(e.turn - 1) % 3]},",
    "ai:e => e.status.intangible ? [{atk:'back', dmg:13, name:'Mirage Strike'}, {atk:'aoe', dmg:7, name:'Sand Blast'}][(e.pAtk = (e.pAtk || 0) + 1) % 2] : {weak:1, brittle:1, block:8, name:'Sandstorm Curse'}},")

# Bramble Golem: „Regrowth“ nur, wenn er verletzt ist oder Debuffs hat – sonst schlägt er zu
rep("ai:e => [{atk:'front', dmg:14, taunt:1, name:'Thorn Hug'}, {atk:'splash', dmg:8, name:'Bramble Burst'}, {healSelf:12, block:8, cleanse:1, name:'Regrowth'}][(e.turn - 1) % 3]},",
    "ai:e => [{atk:'front', dmg:14, taunt:1, name:'Thorn Hug'}, {atk:'splash', dmg:8, name:'Bramble Burst'}, e.hp < e.maxHp * .85 || ENEMY_DEBUFFS.some(k => e.status[k]) ? {healSelf:12, block:8, cleanse:1, name:'Regrowth'} : {block:10, atk:'front', dmg:9, name:'Bark Bash'}][(e.turn - 1) % 3]},")

# KI-Durchprobieren (Taunt-Vorschau) darf den Angriffszähler der Phasen-Gegner nicht verstellen
_n = s.count("cds:e.cds ? {...e.cds} : e.cds}")
assert _n >= 1, _n
s = s.replace("cds:e.cds ? {...e.cds} : e.cds}", "cds:e.cds ? {...e.cds} : e.cds, pAtk:e.pAtk}")

# Gift/Feuer auch auf Helden sichtbar: Vorschau in der HP-Leiste (wie bei Gegnern)
rep("""<div class="hpfill"></div>${isHero ? '' : '<div class="hpdot pois"></div><div class="hpdot burn"></div>'}<span class="hptext"></span>""",
    """<div class="hpfill"></div><div class="hpdot pois"></div><div class="hpdot burn"></div><span class="hptext"></span>""")
rep("  if(!u.hero) dotPreview(u, el);", "  dotPreview(u, el);")
rep("  const burn = Math.min(hp, it1(st.burn || 0)), pois = Math.min(hp - burn, it1(Math.round((st.poison || 0) * (1 + (st.toxamp || 0) / 100))));",
    "  const pRaw = u.hero ? (u.spec === 'deathbringer' ? Math.ceil((st.poison || 0) / 2) : (st.poison || 0)) : Math.round((st.poison || 0) * (1 + (st.toxamp || 0) / 100));\n  const burn = Math.min(hp, it1(st.burn || 0)), pois = Math.min(hp - burn, it1(pRaw));")
rep("if(burn || pois) bar.dataset.tip = `Next enemy turn: ${burn ? burn + ' Burn damage' : ''}",
    "if(burn || pois) bar.dataset.tip = u.hero ? `Before your next turn: ${pois ? pois + ' Poison damage (end of the round)' : ''}${burn && pois ? ' + ' : ''}${burn ? burn + ' Burn damage (start of your turn)' : ''}${lethal ? ' – lethal!' : ''}` : `Next enemy turn: ${burn ? burn + ' Burn damage' : ''}")

# Fehler: Kristall-Golem als Verbündeter brach den Gegnerzug ab (heroLabel kannte 'golem' nicht → „reading 'name'“)
rep("const heroLabel = id => { const h = S.heroes && S.heroes[id], sp = h && h.spec && specOf(id, h.spec); return sp ? sp.name : HEROES[clsOf(id)].name; };",
    "const heroLabel = id => { const h = S.heroes && S.heroes[id], sp = h && h.spec && specOf(id, h.spec); return sp ? sp.name : HEROES[clsOf(id)] ? HEROES[clsOf(id)].name : (h && h.name) || String(id); };")
# Static Armor stapelt wie Fire/Frost Armor (zweites Ausspielen / Doppelung addiert Min und Max)
rep("if(x.armShMax){ recipient.status.armShock = x.armShMax; recipient.m2shMin = x.armShMin;",
    "if(x.armShMax){ const had = recipient.status.armShock || 0; recipient.status.armShock = had + x.armShMax; recipient.m2shMin = (had ? (recipient.m2shMin || 0) : 0) + x.armShMin;")
# Doppelt gespielte Karten (Elemental Instability, Echo …): Element-Effekte (Rüstungen, Blitz-Warteschlange, Detonation, Fusion,
# Kindle, Nächste-Karte-Boni) laufen so oft wie die Karte gespielt wird – vorher nur einmal (Fire Armor stapelte beim Doppeln nicht).
_a = s.index("  // Elemente\n  if(x.lnHits || x.lnMin || x.lnPct)")
_b = s.index("  // Druide\n", _a)
_blk = s[_a + len("  // Elemente\n"):_b]
s = s[:_a] + "  // Elemente (bei doppelt gespielten Karten mehrfach)\n  for(let rep = 0; rep < Math.max(1, s.repeats || 1); rep++){ if(rep) await sleep(220);\n" + _blk + "  }\n" + s[_b:]
