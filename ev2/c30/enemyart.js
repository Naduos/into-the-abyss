/* ===== ENEMYART (05.12.): Laufzeit der neuen Gegnerfiguren (Figuren selbst: ev2/c30/eart, geladen über ev2/enemyart.py) =====
   - Zustandsbilder (EBA_ART[name](st)) folgen den echten Gimmick-Status aus elites2.js / bosses2.js; das Sprite-SVG wird nur bei
     geändertem Zustand getauscht (Signatur am SVG-Element, nie im Spielzustand S -> Koop-sicher).
   - Verbindungslinien (links.js) mit den echten Schlüsseln; Thane-Diener erscheinen immer vor dem Thane.
   - Platzhalter aus elites2.js (Phylactery, Scarab Egg) durch die neuen Figuren ersetzt. */
(() => {
ebaInstall();
SVG.b_phylactery = EBA_ART.phylactery(); SVG.b_scarabegg = EBA_ART.scarabegg();
const FORM = {wolf:'morrganWolf', bear:'morrganBear', serpent:'morrganSerpent', hawk:'morrganHawk'};
const KEY_FORM = {wolfform:'morrganWolf', bearform:'morrganBear', serpentform:'morrganSerpent', hawkform:'morrganHawk'};
const KH = ['dawn', 'zenith', 'dusk', 'night'];
const isThane = o => !!o && (o.key === 'b_dwarfthane' || o.elk === 'dwarfthane');
const byId = id => (S.enemies || []).find(o => o.id === id);
const live = () => (S.enemies || []).filter(o => !o.dead);
const MEM = new WeakMap();   // je Einheiten-Element: vorige Werte (Kelch, Griff) und kurze Übergangs-Zustände
function eaState(u){
  const s = u.status || {}, ev = u.elv || {}, pa = u.passive || {}, k = u.key, now = performance.now(), m = MEM.get(u.el) || {};
  if(KEY_FORM[k]) return [k === 'wolfform' && u.form ? (FORM[u.form] || 'morrganWolf') : KEY_FORM[k], {shifting:s.shifting ? 1 : 0}];
  switch(k){
    case 'boss': { const st = {}; if(u.phase >= 3) st.phase = 3; else if(u.decrees && u.decrees[0]) st.decree = u.decrees[0]; return ['malgrath', st]; }
    case 'aegis': { const L = u.aegisL ? u.aegisL.length : 0, it = u.intent;
      return ['vaelor', {layers:L, max:Math.max(3, u.aegisTot || 3, L), charge:s.charging ? (it && it.vaBase != null && !u.intentDone ? 2 : 1) : 0, stagger:u.staggered ? 1 : 0}]; }
    case 'b_khepri': { const ecl = s.eclipse || u.sunStage === 'eclipse'; const i = KH.indexOf(u.sunStage);
      return ['khepri', ecl ? {stage:'eclipse'} : i === 3 ? {stage:3} : {stage:Math.max(0, i), rad:Math.min(3, s.sunRad || 0)}]; }
    case 'b_thornwood': return ['thornwood', {rings:Math.min(3, ev.ring || 0), burn:s.burn ? 1 : 0}];
    case 'b_bloodbloom': return ['bloodbloom', {root:heroList().some(h => !h.dead && h.status && h.status.bloodroot) ? 1 : 0}];
    case 'b_briarblade': case 'b_thornblade': return [k.slice(2), u.dead && pa.vineSeed ? {seed:Math.min(3, pa.vineSeed)} : {}];
    case 'bramble': { const g = !!ev.grip; if(m.grip && !g && !u.dead) m.broke = now + 2200; m.grip = g; MEM.set(u.el, m);
      return ['bramblegolem', g ? {grip:1} : m.broke > now ? {broken:1} : {}]; }
    case 'vampire': { const c = ev.chal || 0, mx = Math.max(1, Math.round(u.maxHp * .35));
      if(m.chal != null && c < m.chal && c > 0) m.spill = now + 1600; m.chal = c; MEM.set(u.el, m);
      return ['vampirelord', {fill:c > 0 ? Math.min(3, Math.ceil(3 * c / mx)) : 0, spill:m.spill > now ? 1 : 0}]; }
    case 'lich': { const ph = (S.enemies || []).filter(o => o.elk === 'phylactery');
      return ['lichking', {hollow:ev.hollow ? 1 : 0, free:ph.length && ph.every(o => o.dead) ? 1 : 0}]; }
    case 'b_phylactery': { const r = u.hp / Math.max(1, u.maxHp); return ['phylactery', {crack:r > .67 ? 0 : r > .34 ? 1 : 2}]; }
    case 'necromancer': return ['necromancer', {bones:Math.min(3, live().filter(o => o.key === 'bones').length)}];
    case 'phantom': return ['phantomduel', s.intangible ? {phase:1} : {}];
    case 'juggernaut': return ['juggernaut', pa.overheated ? {vent:1} : {p:Math.min(3, +pa.pressure || 0)}];
    case 'b_granitetitan': return ['granitetitan', {plates:Math.max(0, Math.min(4, ev.plates || 0))}];
    case 'b_dwarfthane': { const i = S.enemies.indexOf(u);
      return ['dwarfthane', {wall:live().some(o => o.summoner === u.id && o.minion && o.ecls === 'tank' && S.enemies.indexOf(o) < i) ? 1 : 0}]; }
    case 'b_dwarfshieldwall': return isThane(byId(u.summoner)) ? ['shieldbearer', {}] : null;
    case 'b_runeshaman': return ['runeshaman', {runes:Math.min(4, ev.runes || 0)}];
    case 'b_colossalworm': return ['colossalworm', s.choking ? {choke:1} : u.burrowed ? {burrow:1} : {}];
    case 'b_scarabqueen': return ['scarabqueen', u.intent && u.intent.elx === 'eggs' && !u.intentDone ? {lay:1} : {}];
    case 'b_scarabegg': { const h = ev.hatch == null ? 2 : ev.hatch; return ['scarabegg', h >= 2 ? {} : {crack:h >= 1 ? 1 : 2}]; }
    case 'b_cactuswarlord': return ['cactuswarlord', {th:Math.max(2, Math.min(8, pa.thorns || 2))}];
    case 'b_miragedjinn': return ['miragedjinn', u.mirage ? {mirage:1} : {}];
    case 'b_scarab': { if(u.roller) return ['sunroller', s.sunless ? {sunless:1} : {}];
      const q = byId(u.summoner); return q && q.elk === 'scarabqueen' ? ['royalscarab', {}] : null; }
  }
  return null;
}
function eaApply(u){
  if(PREVIEW || !u || u.hero || !u.el) return;
  let p; try { p = eaState(u); } catch(x){ return; }
  if(!p || !EBA_ART[p[0]]) return;
  const sp = u.el.querySelector('.sprite'); if(!sp) return;
  const cur = sp.querySelector(':scope > svg'), sig = p[0] + JSON.stringify(p[1]);
  if(cur && cur.dataset.eaSig === sig) return;
  const t = document.createElement('div'); t.innerHTML = EBA_ART[p[0]](p[1]); const nu = t.firstElementChild; if(!nu) return;
  nu.dataset.eaSig = sig;
  if(cur) cur.replaceWith(nu); else sp.prepend(nu);
  u.el.classList.toggle('ea-burrowart', u.key === 'b_colossalworm');
  if(p[0] === 'royalscarab' && u.name === 'Scarab'){ u.name = 'Royal Scarab'; try { u.el.querySelector('.uname').childNodes.forEach(c => { if(c.nodeType === 3) c.textContent = u.name; }); } catch(x){} }
  const m = MEM.get(u.el); if(m && (m.spill > performance.now() || m.broke > performance.now())) setTimeout(() => eaApply(u), Math.max(m.spill || 0, m.broke || 0) - performance.now() + 30);
}
{ const _uu = updateUnit;
  updateUnit = function(u){ const r = _uu.apply(this, arguments);
    try { if(!PREVIEW && u && !u.hero){ eaApply(u);
        if(u.elk === 'dwarfthane' || (u.minion && isThane(byId(u.summoner))) || u.key === 'bones' || u.elk === 'phylactery') for(const o of live()) if(o !== u && (o.key === 'b_dwarfthane' || o.key === 'necromancer' || o.key === 'lich')) eaApply(o); } } catch(x){}
    return r; }; }
/* Bloodroot liegt auf Helden: Queen mitziehen */
{ const _as = applyStatus;
  applyStatus = function(u, k){ const r = _as.apply(this, arguments); try { if(!PREVIEW && u && u.hero && k === 'bloodroot') for(const q of live()) if(q.key === 'b_bloodbloom') eaApply(q); } catch(x){} return r; }; }
/* Thane: gerufener Tank stellt sich immer direkt vor den Thane */
{ const _sm = summonMinion;
  summonMinion = async function(leader, kind){
    const before = new Set(S.enemies), p = _sm.apply(this, arguments);
    try { if(isThane(leader) && !PREVIEW){ const g = S.enemies.find(o => !before.has(o));
        if(g && S.enemies.indexOf(g) > S.enemies.indexOf(leader)){ S.enemies.splice(S.enemies.indexOf(g), 1); S.enemies.splice(S.enemies.indexOf(leader), 0, g);
          if(g.el && leader.el) leader.el.before(g.el); try { fitEnemySide(); } catch(x){} }
        if(g) eaApply(g); eaApply(leader); } } catch(x){}
    return p; }; }
/* Heilung der Queen über Bloodroot: Blut läuft die Ranke entlang */
{ const _h = heal;
  heal = function(u){ const r = _h.apply(this, arguments); try { if(!PREVIEW && u && u.key === 'b_bloodbloom' && heroList().some(h => h.status && h.status.bloodroot)) ebaRootPulse(u); } catch(x){} return r; }; }
/* Verbindungen mit den echten Schlüsseln (Ersatz für die Entwurfs-Zuordnung in links.js) */
ebaPairs = function(){
  if(typeof S === 'undefined' || !S.enemies || PREVIEW) return [];
  const E = S.enemies.filter(e => !e.dead), H = heroList().filter(h => !h.dead), out = [];
  for(const n of E) if(n.key === 'necromancer') for(const b of E) if(b.key === 'bones') out.push([n, b, 'bone']);
  for(const l of E) if(l.key === 'lich') for(const p of E) if(p.elk === 'phylactery') out.push([l, p, 'soul']);
  for(const t of E) if(isThane(t)) for(const g of E) if(g.minion && g.summoner === t.id && g.ecls === 'tank') out.push([t, g, 'rune']);
  for(const a of E) if(a.key === 'b_briarblade') for(const b of E) if(b.key === 'b_thornblade') out.push([a, b, 'vine']);
  for(const q of E) if(q.key === 'b_bloodbloom') for(const h of H) if(h.status && h.status.bloodroot) out.push([q, h, 'root']);
  return out;
};
ebaLinksStart();
/* Wurm: Eingraben zeigt den Sandhügel der Figur statt des leeren Lochs; Mirage-Djinn: Schatten steckt schon in der Figur */
{ const st = document.createElement('style'); st.textContent = `
.unit.burrowed.ea-burrowart .sprite>svg{opacity:1;transform:none}
.unit.burrowed.ea-burrowart .sprite::after{display:none}
.unit.mj-real .sprite::after{display:none}`;
  document.head.appendChild(st); }
window.eaApply = eaApply;
})();
