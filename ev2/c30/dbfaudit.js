/* 08.12.: Debuffs, die Gegner, Fallen oder Events auf Helden legen, spielen Bild und Klang auch am Helden (Klang je Debuff hoechstens
   alle 0,25 s). Bilder und Klaenge selbst: dbffx.js, dbffx2.js. Dazu die dauerhafte Wut-Ader und der Taunted-Waechter. Nur Optik und Klang. */
{

Object.assign(DBF_COL, {shaken:DBF_COL.shaken || '#ff8a6a', fear:DBF_COL.fear || '#b89adf', taunted:'#ff4a3a', sgShut:'#ff5aa8', c3sigil:'#5ac8ff', c3sealed:'#7cd42a',
  c3chain:'#c8303a', c3trapped:'#c8a050', c3portal:'#a46aff', c3decoy:'#ffd040', c3duel:'#ffb03a', bwSilenced:'#aeb0c0', corruptedMind:DBF_COL.paralyze || '#c05ad8'});

/* ---------- 3) Debuffs auf Helden (von Gegnern, Fallen, Events): DBF_FX + Klang am Helden ---------- */
const DA_SKIP = new Set(['bleed']);   // eigener Weg: krBleedApplyFx
const daLast = new WeakMap(); var daSndT = {};   // var: auch im Taunted-Waechter unten (ausserhalb dieses Blocks) sichtbar
{ const _as = applyStatus; applyStatus = function(u, key, n){
    const before = u && u.status ? (u.status[key] || 0) : 0;
    const r = _as.apply(this, arguments);
    try {
      if(!PREVIEW && n > 0 && u && u.hero && !u.dead && u.el && u.el.isConnected && !S.dotTick && !(S.actor && S.actor.hero) && !DA_SKIP.has(key)
         && DEBUFF_SET.has(key) && DBF_FX[key] && (u.status[key] || 0) > before && !gxOff()){
        const now = performance.now(), m = daLast.get(u) || {}; if(now - (m[key] || 0) > 500){ m[key] = now; daLast.set(u, m);
          const c = DBF_COL[key] || '#d0507a';
          try { DBF_FX[key](u, c, 40); } catch(e){}
          if(now - (daSndT[key] || 0) > 250){ daSndT[key] = now; setTimeout(() => { try { AUDIO.sfx('dbf', {k:key}); } catch(e){} }, 40); } }
      }
    } catch(e){}
    return r; }; }
}

/* 20.12. (Nutzer): Wut-Ader DAUERHAFT ueber jedem Gegner, solange er Taunted ist – egal aus welcher Quelle (Taunt eines Helden,
   You Wanna Fight?, Fume Lure, Beef, Drunken Lure, Come at me …). Verallgemeinert die bestehende Dauer-Anzeige syncRage
   (bisher nur bei tauntHero()). Optik wie DBF_FX.taunted (dunkle Kontur), ruhiges CSS-Pulsieren, sanftes Ausblenden. Nur Optik. */
{ const RG_ARC = 'M-3 -10 Q-3 -3 -10 -3 M3 -10 Q3 -3 10 -3 M-3 10 Q-3 3 -10 3 M3 10 Q3 3 10 3';
  const RG_SVG = `<svg width="34" height="34" viewBox="-15 -15 30 30"><path d="${RG_ARC}" stroke="#2a0606" stroke-width="7" fill="none" stroke-linecap="round"/>`
    + `<path d="${RG_ARC}" stroke="#ff4a3a" stroke-width="3.8" fill="none" stroke-linecap="round"/><path d="M-4.5 -9 Q-4.5 -5 -8 -4.5" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".45"/></svg>`;
  const st = document.createElement('style');
  st.textContent = '.ragefx.loop.rg2{left:64%;top:12px;z-index:8;animation:rg2Pop .5s cubic-bezier(.3,1.6,.5,1) both,rg2Pulse 1.6s ease-in-out .5s infinite}'
    + '.ragefx.rg2>svg{display:block}'
    + '@keyframes rg2Pop{0%{transform:translate(-30%,6px) scale(.2) rotate(-20deg);opacity:0}100%{transform:translate(-30%,-6px) scale(1) rotate(0);opacity:1}}'
    + '@keyframes rg2Pulse{0%,100%{transform:translate(-30%,-6px) scale(1) rotate(0);opacity:1}45%{transform:translate(-30%,-8px) scale(1.12) rotate(4deg);opacity:.85}}';
  document.head.appendChild(st);
  const rgOn = u => { if(u.dead || !inCombat()) return false;
    if(u.hero){ const A = alive(); return !!(A[0] && A[0].status.etaunt && !A[0].status.intangible); }
    return (u.status && u.status.taunted > 0) || (!!tauntHero() && !c3DuelTaunter(u)); };
  syncRage = function(u){ if(PREVIEW || !u || !u.el) return;
    try { const sp = u.el.querySelector('.sprite') || u.el;
      sp.querySelectorAll('.ragefx.loop:not(.rg2)').forEach(e => e.remove());              // alte Dauer-Ader (ohne Kontur) ersetzen
      const r = sp.querySelector('.ragefx.rg2:not(.out)'), on = rgOn(u);
      if(on && !r){ const e = document.createElement('div'); e.className = 'ragefx loop rg2'; e.innerHTML = RG_SVG; sp.appendChild(e); }
      else if(!on && r){ r.classList.add('out'); const a = r.animate([{opacity:getComputedStyle(r).opacity}, {opacity:0}], {duration:320, easing:'ease-in', fill:'forwards'});
        a.onfinish = () => r.remove(); setTimeout(() => r.remove(), 600); } } catch(e){} };
}


/* 20.12. (Nutzer): Taunted-Animation IMMER, wenn ein Gegner den Debuff neu bekommt – auch wenn Karten ihn direkt setzen
   (Fume Lure, You Wanna Fight?, Beef …, ohne applyStatus). Waechter in updateUnit: Uebergang 0 -> >0, keine Doppel-Animation (600 ms). Nur Optik. */
{ const tSeen = new WeakMap();
  const _uu = updateUnit; updateUnit = function(u){
    const r = _uu.apply(this, arguments);
    try { if(u && !u.hero && u.status){ const on = (u.status.taunted || 0) > 0, was = !!tSeen.get(u); tSeen.set(u, on);
        if(on && !was && !PREVIEW && !u.dead && u.el && u.el.isConnected && !gxOff() && !DFX.recent(u, 'taunted', 600)){
          try { DBF_FX.taunted(u, DBF_COL.taunted || '#ff4a3a', 40); } catch(e){}
          const now = performance.now(); if(now - (daSndT.taunted || 0) > 250){ daSndT.taunted = now; setTimeout(() => { try { AUDIO.sfx('dbf', {k:'taunted'}); } catch(e){} }, 40); } } } } catch(e){}
    return r; }; }
