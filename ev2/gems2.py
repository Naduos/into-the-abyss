# Edelsteine pro Treffer (30.11.): erster Treffer 150 %, weitere Treffer 50 %
import re as _re
_js = open('/home/claude/ev2/gems2/gems2.js').read()
_scr = max(_re.finditer(r'<script>([\s\S]*?)</script>', s), key=lambda m: len(m.group(1)))
s = s[:_scr.end(1)] + '\n/* === GEMS2 (30.11.) === */\n' + _js + '\n' + s[_scr.end(1):]
s = s.replace('</head>', '<style>.gemtile .gt-fur{display:block;margin-top:2px;font-size:.88em;color:#a89cb8}.gemtile .gt-fur b{color:#ffd84a}.gemtile .gt-fl{display:block;font-size:.85em;color:#c8b0e0}.gemtile .gt-n{color:#ffd84a;font-weight:800}</style></head>', 1)
# Kartenwerte
R("""  for(const g of c.gems){
    const t = g.tier, f = g.fleeting ? FLEET_MULT : 1;      // Fleeting: doppelte Wirkung, Karte nur 1× pro Kampf""", """  for(const g of c.gems){ const _g0 = gemSnap(s); (() => {
    const t = g.tier, f = g.fleeting ? FLEET_MULT : 1;      // Fleeting: doppelte Wirkung, Karte nur 1× pro Kampf""")
R("""    }
  }
  if(s._flex){ gemFlexApply(s); delete s._flex; }""", """    }
  })(); gemPerHit(s, g, _g0); }
  if(s._flex){ gemFlexApply(s); delete s._flex; }""")
R("""    if(s.perDepth) s.dmg += s.perDepth * (eh.status.depth || 0);""", """    if(s.perDepth) s.dmg += s.perDepth * (eh.status.depth || 0);
    gemAddDepth(s, eh.status.depth || 0);                                // Pressure-Gem: erster Treffer voll, weitere ein Drittel""")
# Trefferschleife: Edelstein-Zusatz nur auf dem ersten Treffer der Karte (auch über Wiederholungen hinweg)
R("""  for(let r = 0; r < s.repeats; r++){
    if(h.dead || (!alive().length && (s.dmg || needsTarget(s)))) break;""", """  let gemOn = false, gemDone = false; const gemSet = on => { if(!s.gh || gemOn === on) return; gemOn = on; gemFirstApply(s, on ? 1 : -1); };
  for(let r = 0; r < s.repeats; r++){
    if(h.dead || (!alive().length && (s.dmg || needsTarget(s)))) break;""")
R("""        if(!alive().length || h.dead) break;""", """        if(!alive().length || h.dead) break;
        if(!gemDone) gemSet(true);""")
R("""        await sleep(hits > 2 ? 150 : 230);""", """        if(!gemDone){ gemDone = true; gemSet(false); }
        await sleep(hits > 2 ? 150 : 230);""")
R("""    } else if(enemyTarget && !enemyTarget.dead){
      onHitEffects(enemyTarget, metFor(enemyTarget));""", """    } else if(enemyTarget && !enemyTarget.dead){
      if(!gemDone) gemSet(true);
      onHitEffects(enemyTarget, metFor(enemyTarget));""")
R("""    // Einmal-Boni der Bedingungen (Block, Karten, Energie, Heilung …)""", """    if(gemOn || (!gemDone && r === 0)){ gemDone = true; gemSet(false); }
    // Einmal-Boni der Bedingungen (Block, Karten, Energie, Heilung …)""")
R("""          if(s.runeScale) amount += s.runeScale * runesInDeck(h);             // Rift Gate""", """          if(s.runeScale) amount += s.runeScale * runesInDeck(h);             // Rift Gate
          if(s.gemRuneScale) amount += gemRuneDmg(s, runesInDeck(h), gemOn);   // Rift-Shard-Gem""")
R("""const bd = [['Base', amount]]; let bdl = amount;""", """const _gx = gemOn && s.gh && s.gh.dmg && !s.bonusRange0 ? s.gh.dmg : 0; const bd = [['Base', amount - _gx]]; let bdl = amount - _gx; if(_gx){ bd.push(['Gem (first hit)', amount, bdl]); bdl = amount; }""")
# Kartentext
R("""function cardDesc(c){
  const d = CARDS[c.key], s = stats(c);""", """function cardDesc(c){
  const d = CARDS[c.key], s = stats(c);
  const _gm = gemMulti(s); if(s.gh && !_gm) gemFirstApply(s, 1);       // ein Treffer: Edelstein-Bonus voll eingerechnet""")
R("""  if(s.poisonAll) L.push(`Apply ${n(s.poisonAll, d.poisonAll)} Poison to ALL enemies.`);""", """  if(s.poisonAll) L.push(`Apply ${n(s.poisonAll, d.poisonAll)} Poison to ALL enemies.`);
  if(s.gh && _gm){ const fl = gemFirstLine(s); if(fl) L.push(fl); }   // Mehrfachtreffer: Edelstein-Zusatz des ersten Treffers""")
# Heldenauswahl: Passive mit dezenten Farben (Keywords gelb, HP-Schwellen rot/orange) – je Begriff nur das erste Vorkommen
s = s.replace('/* === GEMS2 (30.11.) === */', r'''/* === GEMS2 (30.11.) === */
function hsPassiveColor(html){
  let terms; try { terms = [...new Set(GLOSS_STATUS.flatMap(g => KW_TERMS[g[1]] || [g[1].replace(/ \(.*\)$/, '')]))].filter(t => t && t.length > 2).sort((a, b) => b.length - a.length); } catch(e){ return html; }
  const re = new RegExp('\\b(' + terms.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\\b', 'g'), seen = new Set();
  let depth = 0;
  return html.split(/(<[^>]+>)/).map(p => {
    if(p.startsWith('<')){ if(/^<(b|em|span class="(kwy|sgk|krhp|sgcn|sp-mom|hpt)[^"]*"|span style)/.test(p)) depth++; else if(/^<\/(b|em|span)>/.test(p) && depth) depth--; return p; }
    if(depth) return p;
    return p.replace(/\b(below|under|above|at|over)\s+(\d+%)(\s+HP)?/gi, (m, w, n, hp) => `${w} <span class="hpt">${n}${hp || ''}</span>`)
            .replace(re, t => { if(seen.has(t)) return t; seen.add(t); return `<span class="kwy">${t}</span>`; });
  }).join('');
}''', 1)
s = s.replace('</head>', '<style>.hs-passive .hpt{color:#ff8a5a;font-weight:700}.hs-passive .kwy{color:#ffd76a;font-weight:600}</style></head>', 1)
R("""<span><em>${sp.passiveName}:</em> ${HS_PASSIVE_COMPACT[vSpec] ? HS_PASSIVE_COMPACT[vSpec]() : sp.passive}</span>""", """<span><em>${sp.passiveName}:</em> ${hsPassiveColor(HS_PASSIVE_COMPACT[vSpec] ? HS_PASSIVE_COMPACT[vSpec]() : sp.passive)}</span>""")
# Heldenwahl: Platz-Beschriftungen (Rear/3./2./Front) liegen vor der ausblendenden Klassenliste
s = s.replace('</head>', '<style>#heroSelect .hs-slots{position:relative;z-index:4;overflow:visible}#heroSelect .hs-slot{overflow:visible}#heroSelect .hs-slot .hs-pos{z-index:6}</style></head>', 1)
# Glossar: Regel für Edelsteine pro Treffer
R("""Every gem also exists as a FLEETING gem: double effect, but the card can then only be played once per fight.'""", """Every gem also exists as a FLEETING gem: double effect, but the card can then only be played once per fight. Gems that work per hit give their bonus on every hit; Attacks with only one hit (also Area and Splash) get double. Debuff gems (Poison, Burn, Ice, Bleed, Mark, Dream …) also work on Skills with a single enemy target and give double there.'""")
# K2 (02.12.): "per hit" nur bei Mehrfachtreffern (Lightning-Zusatzschaden, Deserves a Beating)
R("""    if(s.bonusRange) L.push(`<b class="up">+0–${s.bonusRange}</b> damage per hit.`);""", """    if(s.bonusRange) L.push(`<b class="up">+0–${s.bonusRange}</b> damage${_gm ? ' per hit' : ''}.`);""")
R("""  if(s.owed) L.push(s.dmg ? `+${n(s.owed, d.owed || 0)} Deserves a Beating per hit.` :""", """  if(s.owed) L.push(s.dmg ? `+${n(s.owed, d.owed || 0)} Deserves a Beating${_gm ? ' per hit' : ''}.` :""")
R("""  if(s.leech) L.push(`Heal <b class="up">${s.leech}</b> HP per hit (max <b>${s.leechCap}</b>).`);""", """  if(s.leech) L.push(`Heal <b class="up">${s.leech}</b> HP${_gm ? ' per hit' : ''} (max <b>${s.leechCap}</b>).`);""")

# 02.12.: Debuff-Edelsteine (GEM_TYPES[k].skillDebuff) auch auf Skills mit Einzelziel: Beschriftung + Regel
R("""${t.attackOnly ? `<div class="gt-only">Attacks only${t.noAoe ? ' (not ALL-enemy)' : ''}</div>` : ''}""", """${t.attackOnly && !t.noOnlyLabel ? `<div class="gt-only">${t.skillDebuff ? 'Attacks and Skills that hit enemies' : 'Attacks only'}${t.noAoe ? ' (not ALL-enemy)' : ''}</div>` : ''}""")
R("""${T.attackOnly ? '<span class="gt-only"> (Attacks only' + (T.noAoe ? ', not ALL-enemy' : '') + ')</span>' : ''}""", """${T.attackOnly && !T.noOnlyLabel ? '<span class="gt-only"> (' + (T.skillDebuff ? 'Attacks and Skills that hit enemies' : 'Attacks only') + (T.noAoe ? ', not ALL-enemy' : '') + ')</span>' : ''}""")
R("""${T.attackOnly ? ', attacks' : ''}${T.noFleet""", """${T.attackOnly ? (T.skillDebuff ? ', attacks and Skills that hit enemies' : ', attacks') : ''}${T.noFleet""")
R("""  if(t.attackOnly && !d.dmg && !d.blockStrike) return g.type === 'radius' ? 'Attacks, heals, Block or buffs only' : 'Attacks only';""", """  if(t.skillDebuff && t.attackOnly && !d.dmg && !d.blockStrike){                  // Debuff-Edelstein: auch Skills, die Gegner treffen (Einzelziel, Area, Zufall)
    const st = stats({...c, gems:[]}); if(gemEnemySkill(st)) return ''; return 'No enemy target on this card'; }
  if(t.attackOnly && !d.dmg && !d.blockStrike) return g.type === 'radius' ? 'Attacks, heals, Block or buffs only' : 'Attacks only';""")
# Edelstein-Kachel (gx.py): gleiche Formulierung wie im Tooltip
s = s.replace("t.attackOnly ? (t.skillDebuff ? 'Attacks and single-target Skills' : 'Attacks only')", "t.attackOnly ? (t.skillDebuff ? 'Attacks and Skills that hit enemies' : 'Attacks only')")
