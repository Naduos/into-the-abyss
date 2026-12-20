/* ---------- Celestial im Wrath: Kartentext zeigt den echten Schaden inkl. +50 % ----------
   Der Schaden selbst wird erst im Treffer (celWrathMul nach allen Zuschlägen) erhöht. Hier nur Anzeige:
   während cardDesc einer Celestial-Karte im Wrath liefert stats() eine Kopie mit hochgerechneten Werten.
   Zusatzwerte (bedingt, Edelstein erster Treffer) als Differenz, damit Summe == echter Treffer (Rundung). */
let CEL_TXT = 0;
/* Multiplikator des Helden (Meta-Talent MCR: +60 %): aus celWrathMul selbst abgeleitet, damit Text == Treffer auch bei neuen Hüllen (20.12.) */
let CEL_MUL = CEL_WRATH_MUL;
const celMulOf = h => { const b = CEL_BON; CEL_BON = 0; try { const r = celWrathMul(h, 1000); return r > 1000 ? r / 1000 : CEL_WRATH_MUL; } catch(e){ return CEL_WRATH_MUL; } finally { CEL_BON = b; } };
const celR = v => Math.round(v * CEL_MUL);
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
/* 20.12.: Hülle erst nach dem Laden setzen (aussen um alle stats-Hüllen), damit spätere Zuschläge (z. B. Damage-Edelstein auf wrathDmg von Sacred Flame) mit hochgerechnet werden.
   Innerhalb des Wrath-Vergleichs (wrathfx WFX_RAW) roh lassen. */
setTimeout(() => { const _st = stats; stats = function(c){ const s = _st.apply(this, arguments); return CEL_TXT && !WFX_RAW ? celTxtScale(s) : s; }; }, 0);
{ const _cd = cardDesc; cardDesc = function(c){
    let on = false; try { const h = c && celHeroOf(c); on = !!(h && celWrathOn(h) && celCmb()); } catch(e){}
    if(!on) return _cd.apply(this, arguments);
    const pm = CEL_MUL; CEL_MUL = celMulOf(celHeroOf(c)); CEL_TXT++; let out;
    try { out = _cd.apply(this, arguments);
      out = out.replace(/in Wrath: <b>(\d+)<\/b> damage instead/, (m, v) => `in Wrath: <b class="up">${celR(+v)}</b> damage instead`); }   // Halo-Edelstein
    finally { CEL_TXT--; CEL_MUL = pm; }
    return out; }; }
/* ---------- Wrath-Bonus in Glossar-/Passiv-Texten: echter Wert des Helden statt fest +50 % (21.12., MCR +60 %) ---------- */
function celPctOf(h){
  if(!h || !h.hero || h.spec !== 'celestial' || !h.m2) return Math.round((CEL_WRATH_MUL - 1) * 100);
  const w = h.m2.wrath; h.m2.wrath = 1; let m; try { m = celMulOf(h); } finally { h.m2.wrath = w; }
  return Math.round((m - 1) * 100);
}
const celPctTxt = (h, t) => { const p = celPctOf(h); return p === 50 || typeof t !== 'string' ? t : t.replace(/\+50% damage/g, `+${p}% damage`); };
function celPassiveLive(h, t){ try { return celPctTxt(h, t); } catch(e){ return t; } }
{ const _ck = cardKeywords; cardKeywords = function(c, txt){
    const r = _ck.apply(this, arguments);
    try { if(!Array.isArray(r) || !c || !S || !S.heroes) return r; const i = r.findIndex(g => g && g[1] === 'Wrath (Celestial Mage)'); if(i < 0) return r;
      const h = celHeroOf(c), t = celPctTxt(h, r[i][2]); if(t !== r[i][2]){ const o = r.slice(); o[i] = [r[i][0], r[i][1], t, ...r[i].slice(3)]; return o; } } catch(e){}
    return r; }; }
