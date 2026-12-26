/* 26.12. (Nutzer): Forge: ob der Schmied zurueckkommt, verraet erst der Kampf. Der Wurf faellt wie bisher beim Upgrade und steht nur in ev.smith.
   Ist die aufgewertete Karte beim Host fertig gezeigt (gxEvUntil, Klick beendet frueher), schickt er 'smithgo', und bei allen startet der Kampf im selben Moment.
   Bis dahin wird jede andere Event-Aktion verworfen (auch nach dem Laden eines Spielstands geht es von selbst weiter). In der Simulation bleibt der alte, direkte Weg. */
{ const _ea = eventAction; eventAction = async function(a){ const ev = S.event;
    if(ev && ev.type === 'forge' && a && S.phase === 'event'){
      if(a.op === 'smithgo'){ if(!ev.smith) return; ev.smith = 0; hideEventScreens(); await banner('The blacksmith is back!', 'And he wants his hammer.', 1600); return startFight('smith'); }
      if(ev.smith) return; }
    return _ea.apply(this, arguments); };
  let seit = 0; setInterval(() => { const ev = S.event; if(!ev || !ev.smith || S.phase !== 'event' || !S.runActive){ seit = 0; return; } const t = performance.now(); if(!seit) seit = t;
    if(busy() || !decider() || t - seit < 250 || t < gxEvUntil || document.querySelector('body > .evofx') && t - seit < 12000) return;
    const h = (S.party || []).find(mine); if(h){ seit = t + 1500; dispatch({t:'ev', op:'smithgo', h}); } }, 80); }
