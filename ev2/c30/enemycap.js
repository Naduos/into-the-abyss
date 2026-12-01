/* ---------- Gegner-Limit: nie mehr als MAX_ENEMIES (5) Gegner gleichzeitig ----------
   1) Absicht: Beschwören nur, wenn danach noch Platz ist (inkl. schon angezeigter Beschwörungen anderer Gegner), sonst andere Aktion.
   2) Ausführung: ist trotzdem voll, führt der Beschwörer eine Ersatzaktion aus (Block + Strength), keine stille Nichtaktion.
   3) Boss-Phasen: nur so viele Diener wie passen, für jeden fehlenden Ausgleich (Block + Strength) auf den Boss.
   4) Slime-Teilung und Kampfaufbau: ebenfalls gedeckelt (Teilung im Basis-Patch, Aufbau hier). */
const capPending = e => (S.enemies || []).filter(o => o !== e && !o.dead && o.intent && o.intent.summon && !o.intentDone).length;
const capFree = e => MAX_ENEMIES - alive().length - capPending(e);
const CAP_FALLBACK_KEY = {
  boss:   {dmg:16, name:'Molten Cleave'},                       // Malgrath, Phase 2
  khepri: {atk:'front', dmg:20, name:'Emerge'}                  // Khepri, Phase 2
};
function capStrip(e, it){
  const o = {...it}; delete o.summon;
  const fb = CAP_FALLBACK_KEY[e.key];
  if(fb) return {...fb};
  if(!o.dmg && !o.block){ o.block = 8; o.name = 'Fortify'; }
  if(!o.dmg && !o.strength && !o.rallyStr){ o.strength = 1; o.name = 'Fortify'; }
  else if(o.name && /call|raise|summon|hatch|grow|spawn|shape|swarm|seed|horn|sprout|arms/i.test(o.name)) o.name = 'Rally';
  return o;
}
{ const _ri = rollIntent; rollIntent = function(e){
    const cds0 = e && e.cds ? {...e.cds} : null;
    let r = _ri.apply(this, arguments);
    try {
      if(e && e.intent && e.intent.summon && capFree(e) < 1){
        if(e.moves && e.moves.length && e.ai === moveAI){                       // normale Gegner: anderen Zug aus dem Repertoire
          const saved = e.moves; e.moves = saved.filter(m => !m.summon);
          if(e.moves.length){ e.turn--; if(cds0) e.cds = {...cds0}; try { r = _ri.apply(this, arguments); } finally { e.moves = saved; } }
          else e.moves = saved;
        }
        if(e.intent.summon){ const it = capStrip(e, e.intent); e.intent = it; e.intentDone = false; if(!PREVIEW) updateUnit(e); }
      }
    } catch(x){}
    return r; }; }
/* Ausführung: Platz weg (andere waren schneller) → Ersatzaktion */
{ const _sm = summonMinion; summonMinion = async function(leader, kind){
    if(alive().length >= MAX_ENEMIES){
      if(!PREVIEW && leader && !leader.dead && leader.intent && leader.intent.summon === kind && S.phase === 'enemy'){
        applyStatus(leader, 'strength', leader.boss ? 2 : 1); gainBlock(leader, Math.max(1, Math.round((leader.boss || leader.elite ? 12 : 6) * (leader.mult || 1))));
        await sleep(250);
      }
      return null;
    }
    return _sm.apply(this, arguments); }; }
/* Boss-Phasen: Ausgleich für nicht passende Diener */
for(const bk of Object.keys(BOSS_PHASES)) for(const ph of Object.keys(BOSS_PHASES[bk])){
  const P = BOSS_PHASES[bk][ph], _en = P.enter;
  if(!_en || !/summonMinion/.test(String(_en))) continue;
  P.enter = async function(e){
    const before = alive().length;
    const r = await _en.apply(this, arguments);
    const miss = Math.max(0, 2 - (alive().length - before));
    if(miss && !e.dead){ applyStatus(e, 'strength', miss); gainBlock(e, Math.max(1, Math.round(10 * miss * (e.mult || 1)))); await sleep(300); }
    return r; };
}
/* Kampfaufbau nie über 5 */
{ const _se = spawnEnemies; spawnEnemies = function(){ const r = _se.apply(this, arguments); if(r && r.list && r.list.length > MAX_ENEMIES) r.list = r.list.slice(0, MAX_ENEMIES); return r; }; }
