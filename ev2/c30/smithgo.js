/* 26.12. (Nutzer): Forge: der Wurf faellt wie bisher beim Upgrade und steht nur in ev.smith. 01.01.2027: gezeigt wird er in der Aufloesung nach der Upgrade-Anzeige (forgereveal.js).
   Ist sie beim Host vorbei, schickt er 'smithgo' (forgeGo), und bei allen startet der Kampf im selben Moment, weich aus dem Bild des Schmieds heraus.
   Bis dahin wird jede andere Event-Aktion verworfen (auch nach dem Laden eines Spielstands geht es von selbst weiter). In der Simulation bleibt der alte, direkte Weg. */
const forgeRv = () => typeof FORGE_RV !== 'undefined' ? FORGE_RV : null;
let forgeSent = 0;
function forgeGo(){ const ev = S.event, t = performance.now(); if(!ev || ev.type !== 'forge' || !ev.smith || S.phase !== 'event' || !S.runActive || !decider() || busy() || t - forgeSent < 1500) return; const h = (S.party || []).find(mine); if(h){ forgeSent = t; dispatch({t:'ev', op:'smithgo', h}); } }
{ const _ea = eventAction; eventAction = async function(a){ const ev = S.event;
    if(ev && ev.type === 'forge' && a && S.phase === 'event'){
      if(a.op === 'smithgo'){ if(!ev.smith) return; ev.smith = 0; const F = gxOff() || window.__SIM ? null : forgeRv(); if(F) await F.ready(ev); hideEventScreens(); const r = startFight('smith'); if(F) requestAnimationFrame(() => requestAnimationFrame(F.leave)); return r; }
      if(ev.smith) return;
      if(a.op === 'forge' && !decider() && !gxOff()) try { const h = S.heroes[a.h], c = h && h.deck.find(x => x.id === a.card);   // 27.12. (Nutzer): auch Mitspieler sehen die Aufwertung, sonst springt es bei ihnen direkt zum Schmied
        if(c && canUpgrade(c)) gxUpgradeFx(makeCard(c), () => { const n = ((S.heroes[a.h] || h).deck || []).find(x => x.id === a.card); return n && n.upgraded ? makeCard(n) : null; }); } catch(e){ console.error('forge fx', e); } }
    return _ea.apply(this, arguments); };
  /* Sicherung: geladener Spielstand oder ausgefallene Anzeige -> nach 0,9 s nur die Aufloesung zeigen; 'smithgo' nachholen, falls der Host beim Ende der Szene gerade beschaeftigt war */
  let seit = 0, sEv = null; setInterval(() => { const ev = S.event; if(!ev || !ev.smith || S.phase !== 'event' || !S.runActive){ seit = 0; return; } const t = performance.now(); if(!seit || sEv !== ev){ seit = t; sEv = ev; }
    const F = gxOff() || window.__SIM ? null : forgeRv(), st = F ? F.state(ev) : 'done';
    if(st === 'done'){ if(t - seit > 250) forgeGo(); } else if(!st && t - seit > 900 && !busy()){ seit = t; F.show(ev); } else if(t - seit > 15000) forgeGo(); }, 150); }
