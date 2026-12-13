/* ===== Ziel-Hervorhebung beim Zielen (06.12., verallgemeinert aus Grimhorn & Brann) =====
   Karte ziehen oder im Klick-Modus gewaehlt + Maus ueber einem Ziel:
   - Hauptziel leuchtet leicht mit Kontur entlang der Figur (Angriff rot, sonst gold, Verbuendete gruen),
   - Nebenziele (Pierce/Splash/Radius) schwaecher orange, Area/Random: alle getroffenen,
   - Taunt: das tauntende Ziel leuchtet immer (roetlicher), egal wo die Maus ist; alle anderen abgedunkelt,
   - nicht erreichbar (Front/Back/Taunt) grau, alle uebrigen leicht abgedunkelt (inkl. Leisten/Absicht, nicht die Schadensvorschau).
   Rein lokal (nur Klassen im DOM, kein Zustand in S, nichts ueber das Netz). Treffer-Regeln wie playCard (Taunt, Front/Back, Pierce, Splash, Radius, Portal).
   Kein Sonderwissen ueber Gegner (Mirage Djinn: alle Djinns werden gleich behandelt). */
(() => {
const AIM_CL = ['aim-taunt', 'aim-hl', 'aim-hl2', 'aim-dim', 'aim-out', 'aim-atk', 'aim-ally'];
const AIM = {x:-1, y:-1, raf:0, marked:new Set(), sig:''};
const aimHeroes = () => [...living(), allyGolem()].filter(Boolean);
/* Wer wird getroffen? -> {hit:Map(unit -> 'hl'|'hl2'), out:Set} oder null */
function aimEnemySet(c, hov){
  const s = stats(c), AL = alive(), tgt = needsTarget(s), dmg = d0Damaging(c);
  if(!AL.length || (!tgt && !dmg)) return null;
  const A0 = AL[0], taunt = s.dmg ? tauntPeek() : null;              // wie playCard: Taunt lenkt Schadenskarten um
  const hit = new Map(), out = new Set();
  if(tgt && !taunt && !hov) return null;                            // Taunt zwingt das Ziel: gilt sofort, egal wo die Maus ist
  let prims;
  if(s.aoe){ AL.forEach(e => hit.set(e, 'hl')); return {hit, out}; }
  if(s.ax && s.ax.c3 === 'portal') prims = [A0, backPrimary(AL)];
  else if(s.atkType === 'front') prims = [A0];
  else if(s.atkType === 'back') prims = [backPrimary(AL)];   // 13.12.: Taunt-Gegner statt des hintersten
  else if(tgt) prims = [taunt || hov];
  else { AL.forEach(e => hit.set(e, 'hl2')); return {hit, out}; }   // Random: jeder kann getroffen werden
  for(const p of new Set(prims)){
    const g = s.dmg ? cardHitGroup(c, s, p, AL) : [p];                 // dieselbe Zielberechnung wie playCard
    g.forEach((e, k) => { if(!k || !hit.has(e)) hit.set(e, k ? 'hl2' : 'hl'); });
  }
  if(!tgt) AL.forEach(e => !hit.has(e) && out.add(e));                // Front/Back/Portal: der Rest ist nicht erreichbar
  return {hit, out, taunt:tgt ? taunt : null};
}
function aimUnitAt(x, y){
  const el = x >= 0 && document.elementFromPoint(x, y), ue = el && el.closest && el.closest('.unit'); if(!ue) return null;
  return alive().find(e => e.el === ue) || aimHeroes().find(t => t.el === ue) || null;
}
function aimState(){
  if(PREVIEW || S.phase !== 'hero' || typeof inCombat === 'function' && !inCombat()) return null;
  const h = activeHero(); if(!h || !mine(h.id)) return null;
  let c = null, kind = null, hov = null;
  if(DRAG.active){ c = h.hand.find(x => x.id === DRAG.cardId); kind = DRAG.kind; hov = DRAG.over || null; }
  else if(S.selected != null && S.selKind){ c = h.hand[S.selected]; kind = S.selKind; hov = aimUnitAt(AIM.x, AIM.y); }
  if(!c) return null;
  return {c, kind, hov};
}
function aimCompute(){
  const A = aimState(), M = new Map();                               // unit -> Klassen
  if(A){
    const {c, kind, hov} = A, hovHero = hov && (hov.hero || hov === allyGolem());
    if((kind === 'hero' || kind === 'both') && hovHero){
      aimHeroes().forEach(t => M.set(t, t === hov ? ['aim-hl', 'aim-ally'] : ['aim-dim']));
    } else if(kind === 'none' && !d0Damaging(c)){
      const d = cardD(c); if(d.healAll || d.blockAll) aimHeroes().forEach(t => M.set(t, ['aim-hl', 'aim-ally']));
    } else if(kind !== 'hero'){
      const H = aimEnemySet(c, hovHero ? null : hov);
      if(H){ const atk = d0Damaging(c) ? ['aim-atk'] : [];
        for(const e of alive()) M.set(e, [...atk, ...(e === H.taunt ? ['aim-taunt'] : []), H.hit.has(e) ? 'aim-' + H.hit.get(e) : H.out.has(e) ? 'aim-out' : 'aim-dim']); }
    }
  }
  let sig = ''; for(const [u, L] of M) sig += u.id + ':' + L.join('.') + ';';
  if(sig === AIM.sig) return; AIM.sig = sig;
  for(const u of AIM.marked) if(!M.has(u) && u.el) u.el.classList.remove(...AIM_CL);
  for(const [u, L] of M) if(u.el) AIM_CL.forEach(k => u.el.classList.toggle(k, L.includes(k)));
  AIM.marked = new Set(M.keys());
  const ar = document.getElementById('arena'); if(ar) ar.classList.toggle('aim-on', M.size > 0);
}
const aimRun = () => { try { aimCompute(); } catch(x){ console.warn('aimfx', x); } };
const aimQ = () => { if(!AIM.raf) AIM.raf = requestAnimationFrame(() => { AIM.raf = 0; aimRun(); }); };
addEventListener('pointermove', ev => { AIM.x = ev.clientX; AIM.y = ev.clientY;
  if(!DRAG.active && S.selected != null && S.selKind) aimQ(); }, true);    // im Klick-Modus Ziel unter der Maus; beim Ziehen meldet dragHighlight
addEventListener('pointerup', () => setTimeout(aimQ, 0), true);
{ const _dh = dragHighlight; dragHighlight = function(){ const r = _dh.apply(this, arguments); aimQ(); return r; }; }
{ const _de = dragEnd; dragEnd = function(){ const r = _de.apply(this, arguments); aimQ(); return r; }; }
{ const _rh = renderHand; renderHand = function(){ const r = _rh.apply(this, arguments); if(!PREVIEW && (AIM.sig || S.selected != null)) aimQ(); return r; }; }
{ const _uu = updateUnit; updateUnit = function(u){ const r = _uu.apply(this, arguments); if(AIM.sig && !PREVIEW && u && u.dead) aimQ(); return r; }; }
/* Optik: nur Filter auf .sprite (statisch, kein Animieren pro Frame), Leisten nur Deckkraft/Graustufe. Schadensvorschau (.dmgprev) und Links bleiben unberuehrt. */
{ const st = document.createElement('style'); st.textContent = `
#arena .unit:is(.aim-hl,.aim-hl2,.aim-dim,.aim-out) .sprite{transition:filter .14s}
#arena .unit.aim-hl.aim-atk .sprite{filter:drop-shadow(0 0 .6px #fff) drop-shadow(0 0 1.4px #ff7a5a) drop-shadow(0 0 9px #ff4a3a99) brightness(1.08)!important}
#arena .unit.aim-hl.aim-taunt .sprite{filter:drop-shadow(0 0 .6px #fff) drop-shadow(0 0 1.6px #ff3a2a) drop-shadow(0 0 11px #e0101099) brightness(1.08) saturate(1.15)!important}
#arena .unit.aim-hl:not(.aim-atk):not(.aim-ally) .sprite{filter:drop-shadow(0 0 .6px #fff) drop-shadow(0 0 1.4px #ffcf6a) drop-shadow(0 0 9px #ffc04a88) brightness(1.06)!important}
#arena .unit.aim-hl.aim-ally .sprite{filter:drop-shadow(0 0 .6px #fff) drop-shadow(0 0 1.4px #6aff9a) drop-shadow(0 0 9px #4aff8a88) brightness(1.06)!important}
#arena .unit.aim-hl2 .sprite{filter:drop-shadow(0 0 .6px #ffd8b0) drop-shadow(0 0 1.6px #ff8a3a) drop-shadow(0 0 7px #ff7a3a88) brightness(1.04)!important}
#arena .unit.aim-dim .sprite{filter:brightness(.62) saturate(.75)!important}
#arena .unit.player.idle.aim-dim .sprite{filter:brightness(.42) saturate(.5)!important}
#arena .unit.aim-out .sprite{filter:grayscale(.85) brightness(.5)!important}
#arena .unit:is(.aim-dim,.aim-out) :is(.bars,.statuses,.uname,.intent:not(.hidden),.citTag,.hudstack>:not(.incoming)){opacity:.55}
#arena .unit.aim-out :is(.bars,.statuses,.uname,.intent:not(.hidden),.citTag){filter:grayscale(.7)}
#arena .unit.aim-hl.aim-atk>.uname{color:#ff9a8a}
#arena .unit.aim-hl.aim-ally>.uname{color:#9affb8}`; document.head.appendChild(st); }
})();
