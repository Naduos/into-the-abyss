/* === Edelsteine (20.12.): die Boni sind Kartenwerte (ax.bondWeak/Vuln/Block/Heal/Draw/Poison) im Gem-Katalog ===
   Bolster/Equilibrium: Bear Block, Deer heal, Raven draw (Buff-Anteile). Malice/Equilibrium: Wolf Weak/Vulnerable, Spider Poison (Debuff-Anteile).
   Protection/Value und Blood Pact/Opener/Gamble: Block/heal/draw bzw. Poison; Poison-Gem: Spider Poison. Foil: alle Boni +50 %.
   Beim Ausspielen gelten die Werte der gespielten Karte (M2_BOND[spirit] wird fuer den Aufruf getauscht); fuer spaeter erzeugte Karten merkt sich h.m2.bondFx[spirit] die zuletzt gespielten Werte. */
const SPB_F = {wolf:{weak:'bondWeak', vuln:'bondVuln'}, bear:{block:'bondBlock'}, deer:{heal:'bondHeal'}, raven:{draw:'bondDraw'}, spider:{poison:'bondPoison'}};
(() => { const d = CARDS.spiritbond; if(!d) return;
  const b = M2_BOND; try { b.deer.heal = 7; b.raven.draw = 2; b.spider.poison = 6; } catch(e){}   // gleiche Werte wie bal1214_b.js
  d.ax = {...d.ax, bondWeak:b.wolf.weak, bondVuln:b.wolf.vuln, bondBlock:b.bear.block, bondHeal:b.deer.heal, bondDraw:b.raven.draw, bondPoison:b.spider.poison};
  d.txt = (s, x) => { const w = x.bondWeak === x.bondVuln ? `+${x.bondWeak} Weak and Vulnerable` : `+${x.bondWeak} Weak and +${x.bondVuln} Vulnerable`;
    return [`The next ${x.bond > 1 ? '<b class="up">2</b> Spirit Cards' : 'Spirit Card'} you play get${x.bond > 1 ? '' : 's'}: Wolf ${w}; Bear +${x.bondBlock} Block; Deer +${x.bondHeal} heal; Raven +${x.bondDraw} draw; Spider +${x.bondPoison} Poison.`]; };
  for(const f of ['bondWeak', 'bondVuln', 'bondPoison']) GM4_D.ax.push(f);
  for(const f of ['bondBlock', 'bondHeal', 'bondDraw']) GM4_B.ax.push(f);
  GEM_FLEX.blk.fields.push('bondBlock'); GEM_FLEX.pois.fields.push('bondPoison');
  GMV_NAMES.block.push('bondBlock'); GMV_NAMES.heal.push('bondHeal'); GMV_NAMES.draw.push('bondDraw'); GMV_NAMES.debuff.push('bondWeak', 'bondVuln'); GMV_NAMES.poison.push('bondPoison');
  GMV_C = null;
  FOIL_FIELDS.ax.push('bondWeak', 'bondVuln', 'bondBlock', 'bondHeal', 'bondDraw', 'bondPoison');
})();
const spbFxOf = x => ({wolf:{weak:x.bondWeak, vuln:x.bondVuln}, bear:{block:x.bondBlock}, deer:{heal:x.bondHeal}, raven:{draw:x.bondDraw}, spider:{poison:x.bondPoison}});
const spbIsSp = c => !!c && SPB_KEYS().includes(c.key);
/* Spirit Bond ausspielen: Zaehler addiert, Werte = je Feld das Maximum aller gespielten Bonds (Gems/Upgrade/Foil). Die alte Hand-Markierung (x.bond) wird abgeschaltet. */
{ const _mp = m2Post; m2Post = async function(h, c, s, d, MX, target, recipient){
    const x = s && s.ax, M = h && h.m2;
    if(!x || !x.bond || !M || typeof x.bondWeak !== 'number') return _mp.apply(this, arguments);
    if(!PREVIEW){ const f = spbFxOf(x), o = M.bondFx || {}; M.bondFx = {};
      for(const k in f){ M.bondFx[k] = {}; for(const q in f[k]) M.bondFx[k][q] = Math.max(f[k][q], (o[k] && o[k][q]) || 0); }
      M.bondN = (M.bondFight === (S.fight || 0) ? (M.bondN || 0) : 0) + x.bond; M.bondFight = S.fight || 0; spbSync(h); }
    const a = [...arguments]; a[2] = {...s, ax:{...x, bond:0}};
    return _mp.apply(this, a); }; }
/* Anzeige in der Hand und Wirkung: Spirit Cards bekommen den Bonus ihres Spirits (die ersten N in der Hand als Vorschau; beim Ausspielen die gespielte Karte) */
{ const _st = stats; stats = function(c){ const s = _st.apply(this, arguments);
    try { if(s && c && !c.rune && spbIsSp(c)){
      let f = null;
      if(c._spb) f = c._spb;
      else if(!PREVIEW && typeof S !== 'undefined' && S.heroes){ for(const h of Object.values(S.heroes)){ const M = h.m2; if(!M || !M.bondN || M.bondFight !== (S.fight || 0) || !h.hand) continue;
        const L = h.hand.filter(spbIsSp); if(L.slice(0, M.bondN).includes(c) || L.slice(0, M.bondN).some(y => y.id === c.id)){ f = spbFxNow(h)[Object.keys(M2_SPIRITS).find(k => M2_SPIRITS[k].card === c.key)]; break; } } }
      if(f){ const r = {...s}; for(const k in f) r[k] = (r[k] || 0) + f[k]; return r; } } } catch(e){}
    return s; }; }
{ const _pc = playCardInner; playCardInner = async function(h, i, target){
    const c = h && h.hand ? h.hand[i] : null, M = h && h.m2; let on = false;
    try { if(c && M && spbIsSp(c) && M.bondN > 0 && M.bondFight === (S.fight || 0) && !PREVIEW){
      const sp = Object.keys(M2_SPIRITS).find(k => M2_SPIRITS[k].card === c.key); c._spb = spbFxNow(h)[sp]; on = true; M.bondN--; spbSync(h); updateUnit(h); } } catch(e){}
    try { return await _pc.apply(this, arguments); } finally { if(on) delete c._spb; } }; }
