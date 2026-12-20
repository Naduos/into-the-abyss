/* === Edelsteine (20.12.): die Boni sind Kartenwerte (ax.bondWeak/Vuln/Block/Heal/Draw/Poison) im Gem-Katalog ===
   Bolster/Equilibrium: Bear Block, Deer heal, Raven draw (Buff-Anteile). Malice/Equilibrium: Wolf Weak/Vulnerable, Spider Poison (Debuff-Anteile).
   Protection/Value und Blood Pact/Opener/Gamble: Block/heal/draw bzw. Poison; Poison-Gem: Spider Poison. Foil: alle Boni +50 %.
   Beim Ausspielen gelten die Werte der gespielten Karte (M2_BOND[spirit] wird fuer den Aufruf getauscht); fuer spaeter erzeugte Karten merkt sich h.m2.bondFx[spirit] die zuletzt gespielten Werte. */
const SPB_F = {wolf:{weak:'bondWeak', vuln:'bondVuln'}, bear:{block:'bondBlock'}, deer:{heal:'bondHeal'}, raven:{draw:'bondDraw'}, spider:{poison:'bondPoison'}};
(() => { const d = CARDS.spiritbond; if(!d) return;
  const b = M2_BOND; try { b.deer.heal = 7; b.raven.draw = 2; b.spider.poison = 6; } catch(e){}   // gleiche Werte wie bal1214_b.js
  d.ax = {...d.ax, bondWeak:b.wolf.weak, bondVuln:b.wolf.vuln, bondBlock:b.bear.block, bondHeal:b.deer.heal, bondDraw:b.raven.draw, bondPoison:b.spider.poison};
  d.txt = (s, x) => { const w = x.bondWeak === x.bondVuln ? `+${x.bondWeak} Weak and Vulnerable` : `+${x.bondWeak} Weak and +${x.bondVuln} Vulnerable`;
    return [`Next ${x.bond > 1 ? '<b class="up">2</b> Spirit Cards' : 'Spirit Card'} (also in hand) get${x.bond > 1 ? '' : 's'}: Wolf ${w}; Bear +${x.bondBlock} Block; Deer +${x.bondHeal} heal; Raven +${x.bondDraw} draw; Spider +${x.bondPoison} Poison.`]; };
  for(const f of ['bondWeak', 'bondVuln', 'bondPoison']) GM4_D.ax.push(f);
  for(const f of ['bondBlock', 'bondHeal', 'bondDraw']) GM4_B.ax.push(f);
  GEM_FLEX.blk.fields.push('bondBlock'); GEM_FLEX.pois.fields.push('bondPoison');
  GMV_NAMES.block.push('bondBlock'); GMV_NAMES.heal.push('bondHeal'); GMV_NAMES.draw.push('bondDraw'); GMV_NAMES.debuff.push('bondWeak', 'bondVuln'); GMV_NAMES.poison.push('bondPoison');
  GMV_C = null;
  FOIL_FIELDS.ax.push('bondWeak', 'bondVuln', 'bondBlock', 'bondHeal', 'bondDraw', 'bondPoison');
})();
const spbFx = (sp, x) => { const o = {}; for(const k in SPB_F[sp]) o[k] = x[SPB_F[sp][k]]; return o; };
{ const _mp = m2Post; m2Post = async function(h, c, s, d, MX, target, recipient){
    const x = s && s.ax, M = h && h.m2, sp = M && M.spirit;
    if(!x || !x.bond || !sp || !SPB_F[sp] || typeof x[Object.values(SPB_F[sp])[0]] !== 'number') return _mp.apply(this, arguments);
    const old = M2_BOND[sp], fx = spbFx(sp, x); M2_BOND[sp] = fx; if(!PREVIEW){ M.bondFx = {...(M.bondFx || {}), [sp]:fx}; }
    try { return await _mp.apply(this, arguments); } finally { M2_BOND[sp] = old; } }; }
{ const _g2 = m2GenSpirit; m2GenSpirit = function(h, n){
    const M = h && h.m2, sp = M && M.spirit, fx = M && M.bondFx && sp && M.bondFx[sp];
    if(!fx) return _g2.apply(this, arguments);
    const old = M2_BOND[sp]; M2_BOND[sp] = fx; try { return _g2.apply(this, arguments); } finally { M2_BOND[sp] = old; } }; }
