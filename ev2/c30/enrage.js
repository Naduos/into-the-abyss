/* ===== ENRAGE (05.12.): gegen endloses Stallen. Alle Gegner (normal, Elite, Boss, Event, Summons) machen alle 3 Kampfrunden 10 % mehr Schaden, stapelnd
   (Runde 4-6 +10 %, 7-9 +20 % ...). Rein deterministisch aus S.round (Koop), unsichtbar (kein Status, kein Buff), Intent-Werte zeigen den Bonus.
   Abschaltbar fuer Sims: window.__ENRAGE_OFF / window.__EF2_OFF. */
(() => {
if(window.__ENRAGE_OFF || window.__EF2_OFF) return;
const pct = () => 10 * Math.max(0, Math.floor(((S.round || 1) - 1) / 3));
window.ENRAGE_PCT = pct;
/* Nutzer 05.12.: kein Statussymbol, zaehlt nicht als Buff; nur das Schadens-Scaling bleibt */
{ const _am = c3AtkMod;
  c3AtkMod = function(e, v){
    v = _am.apply(this, arguments);
    try { const p = pct(); if(p > 0 && e && !e.hero && v > 0){ const k = (e.omma || e.omPart) ? .5 : 1; v = Math.max(v + 1, Math.round(v * (1 + p * k / 100))); } } catch(x){}   // 10.12.: Ommathra und seine Kristalle nur halbe Eskalation
    return v; }; }
const sync = e => { if(e && e.status && e.status.enrage != null) delete e.status.enrage; };   // Altstaende (Spielstaende) bereinigen
{ const _me = makeEnemy;
  makeEnemy = function(){ const e = _me.apply(this, arguments); try { sync(e); } catch(x){} return e; }; }
{ const _sr = startRound;
  startRound = async function(){ const r = await _sr.apply(this, arguments); try { (S.enemies || []).forEach(sync); } catch(x){} return r; }; }
})();
