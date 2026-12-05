/* ===== ENRAGE (05.12.): gegen endloses Stallen. Alle Gegner (normal, Elite, Boss, Event, Summons) machen alle 3 Kampfrunden 10 % mehr Schaden, stapelnd
   (Runde 4-6 +10 %, 7-9 +20 % ...). Rein deterministisch aus S.round (Koop), Anzeige als Statussymbol 'enrage' (Unremovable), Intent-Werte zeigen den Bonus.
   Abschaltbar fuer Sims: window.__ENRAGE_OFF / window.__EF2_OFF. */
(() => {
if(window.__ENRAGE_OFF || window.__EF2_OFF) return;
const pct = () => 10 * Math.max(0, Math.floor(((S.round || 1) - 1) / 3));
window.ENRAGE_PCT = pct;
SVG.el_enrage = `<svg width="16" height="18" viewBox="0 0 40 46"><path d="M20 3 Q30 14 30 24 Q38 20 36 34 Q34 44 20 44 Q6 44 4 34 Q2 20 10 24 Q10 14 20 3Z" fill="#e8442a" stroke="#3a0a08" stroke-width="3" stroke-linejoin="round"/><path d="M20 20 Q26 28 24 36 Q20 40 16 36 Q14 28 20 20Z" fill="#ffd23a" stroke="#6a2008" stroke-width="2"/><path d="M12 16 L16 20 M28 16 L24 20" stroke="#fff2c0" stroke-width="2" stroke-linecap="round"/></svg>`;
STATUS.enrage = {icon:'el_enrage', locked:true, tip:n => `Enrage: +10% damage every 3 rounds. Currently +${n | 0}%.`};
try { STATUS_LABEL.enrage = 'Enrage'; } catch(x){}
try { LOCKED_BUFFS.add('enrage'); } catch(x){}
{ const _am = c3AtkMod;
  c3AtkMod = function(e, v){
    v = _am.apply(this, arguments);
    try { const p = pct(); if(p > 0 && e && !e.hero && v > 0) v = Math.max(v + 1, Math.round(v * (1 + p / 100))); } catch(x){}
    return v; }; }
const sync = e => { const p = pct(); if(!e || e.hero || e.dead) return; if(p > 0) e.status.enrage = p; else delete e.status.enrage; };
{ const _me = makeEnemy;
  makeEnemy = function(){ const e = _me.apply(this, arguments); try { sync(e); } catch(x){} return e; }; }
{ const _sr = startRound;
  startRound = async function(){
    const r = await _sr.apply(this, arguments);
    try { for(const e of S.enemies || []){ const o = e.status.enrage; sync(e); if(e.status.enrage !== o && !PREVIEW) updateUnit(e); } } catch(x){}
    return r; }; }
})();
