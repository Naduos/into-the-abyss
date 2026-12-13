# Foil überall wirksam und unterschiedlich: ax/kx-Werte, Stufen-Buffs (Foil-Faktor), Buff-Text-Ersetzung, Prozent max. 100, Fallback
R("""  if(s.buff){ s.buff = {...s.buff, n:Math.ceil(s.buff.n * 1.5)}; any = true; }""",
"""  if(s.buff){ const bk = s.buff.key, txt = (d.buffText || '') + ' ' + (d.buffTextUp || '');
    const tUse = s.upgraded && d.buffTextUp ? d.buffTextUp : (d.buffText || '');
    const tPlain = tUse.replace(/<b class="up">([^<]*)<\\/b>/g, '$1');
    if(BUFF_LEVEL_KEYS[bk]){ if(foilBuffText(tPlain) !== tPlain){ s.buff = {...s.buff, foil:1.5}; any = true; } }   // Stufen-Buff: Wirkung ×1,5 (bcp), Stufe bleibt – nur wenn der Text Wirkzahlen hat
    else if(new RegExp('(^|[^\\\\d.])' + d.buff.n + '(?![\\\\d])').test(txt)){ const pc = !d.buffNoCap && new RegExp('(^|[^\\\\d.])' + d.buff.n + '%').test(txt); s.buff = {...s.buff, n0:s.buff.n, n:pc ? fpc(s.buff.n) : Math.ceil(s.buff.n * 1.5)}; any = true; } }
  const pc0 = {frenzyAll:s.frenzyAll, devour:s.devour, sac:s.sacAll && s.sacAll.dmgPct};
  for(const o of ['ax', 'kx']) if(s[o]){ const c = {...s[o]}; let hit = false;
    for(const k of FOIL_FIELDS[o]) if(typeof c[k] === 'number' && c[k] > 0){ c[k] = FOIL_PCT.has(k) ? fpc(c[k]) : f(c[k]); hit = true; }
    if(hit){ s[o] = c; any = true; } }""")
R("""  if(!any && !s.draw && !s.energy && s.cost > 0){ s.cost -= 1; s.foilCost = true; }   // Foil ohne Wertsteigerung: 1 Energie billiger
}""", """  if(!any && !s.draw && !s.energy && s.cost > 0){ s.cost -= 1; s.foilCost = true; }   // Foil ohne Wertsteigerung: 1 Energie billiger
  else if(!any && !s.draw && !s.energy){ s.draw = 1; s.foilDraw = true; }               // schon 0 Energie: zieht 1 Karte
  for(const k of ['frenzyAll', 'devour']) if(pc0[k] > 0) s[k] = fpc(pc0[k]);                 // Prozente: max. 100 (außer schon darüber)
  if(pc0.sac > 0) s.sacAll = {...s.sacAll, dmgPct:fpc(pc0.sac)};
}
function fpc(v){ return v > 100 ? v : Math.min(100, Math.max(v + 1, Math.round(v * 1.5))); }
const FOIL_PCT = new Set(['amp', 'execBonus', 'scorch', 'atkPct', 'spreadPct', 'lo50Pct', 'nextPct', 'ls', 'nextLs', 'lo25Ls', 'blockAddPct', 'thornsDmgPct', 'lostPct', 'hotPct', 'lnPct', 'blk15Pct', 'thorn10Pct', 'blockDmgPct']);
const FOIL_FIELDS = {
  ax:['alphaDmg','armBurn','armIce','armShMax','armShMin','atkPct','backVuln','bearBlk','bearBlk2','bhBlk','burnBonus','cF','cFb','cI','cLmax','cLmin','convBonus','deerHeal','dpgPer','frozenBlk',
      'amp','g150Block','g150Dmg','g50Block','g50Dmg','gold','goldHit','goldAmt','hitVuln','hot','icNext','investDmg','invisDmg','killGold','lowBonus','neuroP','pDmg','pPoison','perCard','perHeal','rootHeal',
      'selfBlk','sentDmg','shiftDmg','spDmg','spreadPct','wolfWeak','weakDmg','wrathDmg','resF','resI','resL','lnPct','scorch','regrow'],
  kx:['bastionThorns','bleed','blk5Bonus','blk8Block','blk8Bonus','blockBonus','dmDelayDmg','execBonus','feastPer','healBlk','healSelf','killHeal','lo25Heal','lo25Ls','lo50Bleed','lo50Block','lo50Dmg',
      'lo50Heal','lo50Pct','lostPct','ls','nextDmg','nextPct','nextLs','nextKillGold','selfBlock','selfThorns','turnDmg','vowHeal','tgtLo30Add','debuffBonus','execBonus','hasBlockAdd','hadBlockAdd','thornsDmgPct','blockAddPct']};""")
# Buff-Text: Zahl nur als eigenständige Zahl (nicht in "50%") ersetzen; Foil-Stufen-Buffs: Wirkzahlen ×1,5
R("""  if(s.buff) L.push(`<b class="buffline">Until the end of the fight:</b> ${s.buff.n !== d.buff.n && d.buffTextUp ? d.buffTextUp : s.buff.n !== d.buff.n ? d.buffText.replace(String(d.buff.n), `<b class="up">${s.buff.n}</b>`).replace('extra card at', s.buff.n > 1 ? 'extra cards at' : 'extra card at') : d.buffText}`);""",
"""  if(s.buff){ let bt;
    if(s.buff.n0 != null){ const base = c.upgraded && d.buffTextUp ? d.buffTextUp : d.buffText, ref = c.upgraded && d.buffTextUp ? s.buff.n0 : d.buff.n;   // Foil: Zahl im passenden Text ersetzen
      bt = buffNumRep(base, ref, `<b class="up">${s.buff.n}</b>`).replace('extra card at', s.buff.n > 1 ? 'extra cards at' : 'extra card at'); }
    else bt = s.buff.n !== d.buff.n && d.buffTextUp ? d.buffTextUp : s.buff.n !== d.buff.n ? buffNumRep(d.buffText, d.buff.n, `<b class="up">${s.buff.n}</b>`).replace('extra card at', s.buff.n > 1 ? 'extra cards at' : 'extra card at') : d.buffText;
    bt = String(bt).replace(/^\\s*Until the end of the fight:\\s*/i, '');                  // Buff-Text darf den Präfix selbst enthalten, er steht nur einmal
    if(s.buff.foil) bt = foilBuffText(bt); L.push(`<b class="buffline">Until the end of the fight:</b> ${bt}`); }""")
R("""function applyFoil(s, d){""", """function buffNumRep(t, n, rep){ const re = new RegExp('(^|[^\\\\d.])' + n + '(?![\\\\d%])'); return re.test(t) ? t.replace(re, (m, a) => a + rep) : t.replace(String(n), rep); }
function foilBuffText(t){                                                  // Wirkzahlen ×1,5 (Schwellen wie "Below 50% HP" / "after 4 hits" bleiben), Prozent max. 100
  const fx = v => Math.max(v + 1, Math.round(v * 1.5)), UNIT = '(damage|Block|Thorns|Burn|Ice|Poison|Energy|Gold|HP|hits?|Dream|Strength|cards?|Lifesteal|Bleed|Guard|Weak|Vulnerable)';
  const B = (v, pc) => `<b class="up">${pc ? fpc(v) : fx(v)}</b>`;
  return t.replace(/<b class="up">([^<]*)<\\/b>/g, '$1')
    .replace(/(\\d+)% more/g, (m, v) => B(+v, 1) + '% more').replace(/heal (\\d+)(?! *%)/g, (m, v) => 'heal ' + B(+v)).replace(/Lifesteal (\\d+)%/g, (m, v) => 'Lifesteal ' + B(+v, 1) + '%')
    .replace(/(\\d+) (turns?) longer/g, (m, v, w) => B(+v) + ` ${+v > 1 || fx(+v) > 1 ? 'turns' : 'turn'} longer`)
    .replace(new RegExp('(^|[^\\\\w])(\\\\+?)(\\\\d+(?:\\\\.\\\\d+)?)(%?)(?=(\\\\s*' + UNIT + ')?)', 'g'), (m, a, plus, num, pc, off, unit) => {
      const v = +num, pre = t; if(pc && !plus) return m;                    // Prozent ohne + = Schwelle
      if(!plus && !unit) return m;                                           // Zahl ohne Einheit/+ (Runden, "after 4") bleibt
      if(/(after|every|each|first|last|below|above|Below|Above)\\s*$/.test(a)) return m;
      let w = Number.isInteger(v) ? fx(v) : Math.round(v * 1.5 * 100) / 100; if(pc) w = Math.min(100, w); return `${a}${plus}<b class="up">${w}</b>${pc}`; });
}
function applyFoil(s, d){""")
# Foil-Faktor der Stufen-Buffs: bcp liefert Kopien × Foil; Ergebnisse runden
R("""function buffApply(u, key, n){
  const had = !!(u.status && u.status[key]), lv = BUFF_LEVEL_KEYS[key];
  u.bcopy = u.bcopy || {};
  if(!had){ u.bcopy[key] = 1; applyStatus(u, key, n); return; }""", """function buffApply(u, key, n, foil){
  const had = !!(u.status && u.status[key]), lv = BUFF_LEVEL_KEYS[key];
  u.bcopy = u.bcopy || {}; u.bfoil = u.bfoil || {};
  if(!had){ u.bcopy[key] = 1; u.bfoil[key] = foil || 1; applyStatus(u, key, n); return; }
  if(foil) u.bfoil[key] = Math.max(u.bfoil[key] || 1, foil);""")
R("""function bcp(u, key){ return u && u.status && u.status[key] ? Math.max(1, (u.bcopy && u.bcopy[key]) || 1) : 0; }""",
"""function bcp(u, key){ return u && u.status && u.status[key] ? Math.max(1, (u.bcopy && u.bcopy[key]) || 1) * ((u.bfoil && u.bfoil[key]) || 1) : 0; }
function bcpm(u, key, a){ return Math.round(a * bcp(u, key)); }
function bcpi(u, key){ return Math.round(bcp(u, key)); }""")
R("""(s.buffAll ? living() : [h]).forEach(x => buffApply(x, s.buff.key, s.buff.n));""", """(s.buffAll ? living() : [h]).forEach(x => buffApply(x, s.buff.key, s.buff.n, s.buff.foil));""")
R("""if(s.buff && s.buff.key === k) buffApply(x, k, s.buff.n); else""", """if(s.buff && s.buff.key === k) buffApply(x, k, s.buff.n, s.buff.foil); else""")
import re as _re
_n0 = len(_re.findall(r"bcp\(", s))
s = _re.sub(r"(\([^()]*\)|\b\d+) \* bcp\((\w+), '(\w+)'\)", lambda m: m.group(0) if _re.search(r"(^|[^\w])\.\d", m.group(1)) else f"bcpm({m.group(2)}, '{m.group(3)}', {m.group(1)})", s)
for a_, b_ in [("drawCards(x, bcp(x, 'dreameater'))", "drawCards(x, bcpi(x, 'dreameater'))"), ("drawCards(x, bcp(x, 'sleepingeyes'))", "drawCards(x, bcpi(x, 'sleepingeyes'))"),
               ("x.energy + bcp(x, 'sleepingeyes')", "x.energy + bcpi(x, 'sleepingeyes')"), ("const n = h.status.avatarEl * bcp(h, 'avatarEl');", "const n = Math.round(h.status.avatarEl * bcp(h, 'avatarEl'));"),
               ("s.hits += bcp(h, 'avatarEl')", "s.hits += bcpi(h, 'avatarEl')"), ("+ bcp(h, 'infCircuit')", "+ bcpi(h, 'infCircuit')"),
               ("v += h.status.avatarRage * st * bcp(h, 'avatarRage')", "v += Math.round(h.status.avatarRage * st * bcp(h, 'avatarRage'))"),
               ("const c = bcp(h, 'endlessfury')", "const c = bcpi(h, 'endlessfury')"), ("const c = bcp(h, 'lastDrop')", "const c = bcp(h, 'lastDrop'), ci = Math.round(c)"),
               ("h.energy + (L ? 3 : 2) * c)", "h.energy + Math.round((L ? 3 : 2) * c))"), ("heal(h, (L ? 25 : 15) * c)", "heal(h, Math.round((L ? 25 : 15) * c))"),
               ("c = bcp(h, 'unbound'); if(krLo(h, 25)) pct += (up ? 75 : 50) * c; else if(krLo(h, 50)) pct += (up ? 40 : 25) * c;", "c = bcp(h, 'unbound'); if(krLo(h, 25)) pct += Math.min(100, Math.round((up ? 75 : 50) * c)); else if(krLo(h, 50)) pct += Math.min(100, Math.round((up ? 40 : 25) * c));"),
               ("c = bcp(h, 'unbreak');", "c = bcp(h, 'unbreak'); const R2 = v => Math.round(v);"), ("gainBlock(h, (up ? 20 : 15) * c); applyStatus(h, 'thorns', (up ? 15 : 10) * c);", "gainBlock(h, R2((up ? 20 : 15) * c)); applyStatus(h, 'thorns', R2((up ? 15 : 10) * c));"),
               ("c = bcp(h, 'colChamp'); gainBlock(h, (up ? 15 : 10) * c); h.kxRage = (h.kxRage || 0) + (up ? 15 : 10) * c;", "c = bcp(h, 'colChamp'); gainBlock(h, Math.round((up ? 15 : 10) * c)); h.kxRage = (h.kxRage || 0) + Math.round((up ? 15 : 10) * c);"),
               ("c = bcp(h, 'unbChamp');", "c = bcp(h, 'unbChamp'); const R3 = v => Math.round(v);"),
               ("addDream(t, bcp(h, 'sleepingeyes'))", "addDream(t, bcpi(h, 'sleepingeyes'))"), ("const mc = m * bcp(h, 'heartVenom')", "const mc = Math.round(m * bcp(h, 'heartVenom'))"),
               ("const c = bcp(h, 'pyramid')", "const c = bcpi(h, 'pyramid')"), ("n:bcp(h, 'soulAnvil')", "n:bcpi(h, 'soulAnvil')"),
               ("e.status.burn += 2 * living().reduce((a, u) => a + bcp(u, 'eternalFlame'), 0)", "e.status.burn += Math.round(2 * living().reduce((a, u) => a + bcp(u, 'eternalFlame'), 0))"),
               ("Math.round(n * (1 + (u.status.retInc >= 2 ? .75 : .5) * bcp(u, 'retInc')))", "Math.round(n * (1 + Math.min(1, (u.status.retInc >= 2 ? .75 : .5) * bcp(u, 'retInc'))))"),
               ("Math.round(amount * (1 + (u.status.guardAvatar >= 2 ? .75 : .5) * bcp(u, 'guardAvatar')))", "Math.round(amount * (1 + Math.min(1, (u.status.guardAvatar >= 2 ? .75 : .5) * bcp(u, 'guardAvatar'))))"),
               ("if(h.status.retInc) v *= 1 + bcp(h, 'retInc'); return v;", "if(h.status.retInc) v = Math.round(v * (1 + bcp(h, 'retInc'))); return v;"),
               ("if(h.status.communion) n *= 1 + bcp(h, 'communion');", "if(h.status.communion) n = Math.round(n * (1 + bcp(h, 'communion')));")]:
    assert a_ in s, a_; s = s.replace(a_, b_)
# unbChamp: Werte runden
s = s.replace("gainBlock(h, (up ? 30 : 20) * c); h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + (up ? 2 : 1) * c)", "gainBlock(h, R3((up ? 30 : 20) * c)); h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + R3((up ? 2 : 1) * c))")
# lastDrop: Lifesteal max 100 %
assert "K.ls += bcpm(h, 'lastDrop', (h.status.lastDrop >= 2 ? 15 : 10))" in s
s = s.replace("K.ls += bcpm(h, 'lastDrop', (h.status.lastDrop >= 2 ? 15 : 10))", "K.ls += Math.min(100, bcpm(h, 'lastDrop', (h.status.lastDrop >= 2 ? 15 : 10)))")
# Kartendetail: oben ohne Foil-Edelstein
R("""  const variants = [['Standard', {...base}], ['Upgraded', {...base, upgraded:true}], ['Foil', {...base, foil:true}], ['Foil +', {...base, foil:true, upgraded:true}]];""",
"""  const nf = {...base, gems:base.gems.filter(g => g.type !== 'foilgem')};           // oben ohne Foil (auch wenn ein Foil-Edelstein steckt)
  const variants = [['Standard', {...nf}], ['Upgraded', {...nf, upgraded:true}], ['Foil', {...base, foil:true}], ['Foil +', {...base, foil:true, upgraded:true}]];""")
R("""  if(isFoil(c)) applyFoil(s, d);""", """  if(isFoil(c)){ s.upgraded = !!c.upgraded; applyFoil(s, d); }""")
# Upgrade gibt +1 Depth, damit Foil+ sich trotz 100-%-Deckel von Foil unterscheidet
R("""feedfrenzy:     {name:'Feeding Frenzy',       rarity:'uncommon', spec:'tidecaller', cost:1, type:'skill', frenzyAll:75, depthGain:1, up:{frenzyAll:25}, upText:'+100% instead of +75%'},""",
  """feedfrenzy:     {name:'Feeding Frenzy',       rarity:'uncommon', spec:'tidecaller', cost:1, type:'skill', frenzyAll:75, depthGain:1, up:{frenzyAll:25, depthGain:1}, upText:'+100% instead of +75%, +1 Depth'},""")
R("""ancientcommand: {name:'Ancient Command',      rarity:'legendary', spec:'tidecaller', cost:2, type:'skill', ancient:true, frenzyAll:75, depthGain:3, up:{frenzyAll:25}, upText:'+100% instead of +75%'},""",
  """ancientcommand: {name:'Ancient Command',      rarity:'legendary', spec:'tidecaller', cost:2, type:'skill', ancient:true, frenzyAll:75, depthGain:3, up:{frenzyAll:25, depthGain:1}, upText:'+100% instead of +75%, +1 Depth'},""")
