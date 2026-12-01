# 29.11.: Ruhigere Darstellung
# 1) Debuffs: kein Text mehr („Weak“ usw.) – stattdessen springt das Status-Symbol (Animation + Symbol reichen). Fehlende Namen (Witching/Overgrown) gefixt.
# 2) Aufleuchten der Figuren generell abgeschwächt (alle Filter-Animationen auf Figuren + CSS-Treffer-Blitz).

rep("  floatText(u, (key === 'strength' ? `+${n} ` : '') + STATUS_LABEL[key], STATUS_CLS[key] || 'status-f');",
    """  const gxDeb = (DEBUFF_SET.has(key) || (typeof DBF_FX !== 'undefined' && DBF_FX[key])) && !gxOff();
  if(gxDeb){ const viaCard = !u.hero && !S.dotTick && S.actor && S.actor.hero && S.actor._gxCard && !S.actor._gxCard.dmg && S.actor._gxCard.type !== 'attack';   // Kartenanimation zeigt das Symbol selbst
    if(!viaCard) try { dbfIcon(u, key, (typeof DBF_COL !== 'undefined' && DBF_COL[key]) || '#ff7a6a', 0); } catch(e){} }
  else floatText(u, (key === 'strength' ? `+${n} ` : '') + (STATUS_LABEL[key] || ({witching:'Witching Hour', overgrown:'Overgrown'})[key] || key[0].toUpperCase() + key.slice(1)), STATUS_CLS[key] || 'status-f');""")

rep("@keyframes hit{0%{filter:brightness(3) saturate(0)}", "@keyframes hit{0%{filter:brightness(1.8) saturate(.4)}")
rep("@keyframes hitFlash{0%{filter:brightness(3) saturate(0)}", "@keyframes hitFlash{0%{filter:brightness(1.8) saturate(.4)}")

rep("function gxAffixFlash(label, col){", r"""(function(){                                                          // Aufleuchten von Figuren dämpfen: Helligkeit ~55 %, Leucht-Radius ~70 %
  const A0 = Element.prototype.animate;
  const tone = f => typeof f !== 'string' ? f : f.replace(/brightness\(([\d.]+)\)/g, (m, v) => +v > 1 ? `brightness(${(1 + (+v - 1) * .55).toFixed(3)})` : m)
                                                   .replace(/drop-shadow\(([^)]*?)(\d+(?:\.\d+)?)px\s+(#[0-9a-fA-F]+|rgba?\([^)]*\))\)/g, (m, pre, r, c) => `drop-shadow(${pre}${(+r * .7).toFixed(1)}px ${c})`);
  Element.prototype.animate = function(kf, o){
    try { if(this.classList && (this.classList.contains('sprite') || this.classList.contains('unit')) && Array.isArray(kf)) kf = kf.map(k => k && k.filter ? Object.assign({}, k, {filter:tone(k.filter)}) : k); } catch(e){}
    return A0.call(this, kf, o);
  };
})();
function gxAffixFlash(label, col){""")
