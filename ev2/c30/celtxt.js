/* ---------- Celestial im Wrath: Kartentext zeigt den echten Schaden inkl. +50 % ----------
   Der Schaden selbst wird erst im Treffer (celWrathMul nach allen Zuschlägen) erhöht. Hier nur Anzeige:
   während cardDesc einer Celestial-Karte im Wrath liefert stats() eine Kopie mit hochgerechneten Werten.
   Zusatzwerte (bedingt, Edelstein erster Treffer) als Differenz, damit Summe == echter Treffer (Rundung). */
let CEL_TXT = 0;
const celR = v => Math.round(v * CEL_WRATH_MUL);
const celAdd = (base, add) => add > 0 ? celR(base + add) - celR(base) : add;          // „deal N more“ exakt zum echten Gesamtwert
function celTxtScale(s){
  if(!s || s._celRaw) return s;
  const o = {...s, _celRaw:s};
  if(o.gh && !gemMulti(o)){ o.gh = {...o.gh}; gemFirstApply(o, 1); o.gh = null; }      // ein Treffer: Edelstein steckt im Grundwert
  const b = o.dmg || 0;
  if(o.gh && o.gh.dmg > 0) o.gh = {...o.gh, dmg:celAdd(b, o.gh.dmg)};
  if(o.dmg > 0) o.dmg = celR(o.dmg);
  if(o.dmgMax){ o.dmgMin = celR(o.dmgMin); o.dmgMax = celR(o.dmgMax); }
  if(o.backstab) o.backstab = o.backstab.map(celR);
  if(o.bonusRange) o.bonusRange = celR(o.bonusRange);
  const x = o.ax;
  if(x){ const y = {...x};
    if(y.wrathDmg > 0) y.wrathDmg = celAdd(b, y.wrathDmg);                              // Sacred Flame, Wrath of Heaven
    if(o.wrathConv){
      for(const k of ['lowBonus', 'fullPow', 'convBonus']) if(y[k] > 0) y[k] = celR(y[k]);   // bedingter Zusatzschaden: getrennt gerundet wie im Treffer (celWrathMul/CEL_BON)
      if(y.hot > 0) y.hot = celR(y.hot);                                                // Radiant Burn je Zug (gemHot rechnet dawngem selbst)
      if(y.c3n > 0) y.c3n = celR(y.c3n);                                                // Patient Light / Slow Sunrise
      if(y.c3q > 0) y.c3q = celR(y.c3q);
    }
    o.ax = y; }
  return o;
}
{ const _st = stats; stats = function(c){ const s = _st.apply(this, arguments); return CEL_TXT ? celTxtScale(s) : s; }; }
{ const _cd = cardDesc; cardDesc = function(c){
    let on = false; try { const h = c && celHeroOf(c); on = !!(h && celWrathOn(h) && celCmb()); } catch(e){}
    if(!on) return _cd.apply(this, arguments);
    CEL_TXT++; let out;
    try { out = _cd.apply(this, arguments); } finally { CEL_TXT--; }
    try { out = out.replace(/in Wrath: <b>(\d+)<\/b> damage instead/, (m, v) => `in Wrath: <b class="up">${celR(+v)}</b> damage instead`); } catch(e){}   // Halo-Edelstein
    return out; }; }
