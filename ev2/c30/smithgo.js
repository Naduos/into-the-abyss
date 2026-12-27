/* 26.12. (Nutzer): Forge: ob der Schmied zurueckkommt, verraet erst der Kampf. Der Wurf faellt wie bisher beim Upgrade und steht nur in ev.smith.
   Ist die aufgewertete Karte beim Host fertig gezeigt (gxEvUntil, ein Klick kuerzt erst, wenn die neue Karte 1,5 s zu sehen war (27.12.)), schickt er 'smithgo', und bei allen startet der Kampf im selben Moment.
   Bis dahin wird jede andere Event-Aktion verworfen (auch nach dem Laden eines Spielstands geht es von selbst weiter). In der Simulation bleibt der alte, direkte Weg. */
{ const _ea = eventAction; eventAction = async function(a){ const ev = S.event;
    if(ev && ev.type === 'forge' && a && S.phase === 'event'){
      if(a.op === 'smithgo'){ if(!ev.smith) return; ev.smith = 0; if(!gxOff()){ document.querySelectorAll('.gx-hold').forEach(e => e.gxGo && e.gxGo()); for(const t0 = performance.now(); (performance.now() < gxEvUntil || document.querySelector('body > .evofx')) && performance.now() - t0 < 4000;) await new Promise(r => setTimeout(r, 40)); } hideEventScreens(); await banner('The blacksmith is back!', 'And he wants his hammer.', 1600); return startFight('smith'); }
      if(ev.smith) return;
      if(a.op === 'forge' && !decider() && !gxOff()) try { const h = S.heroes[a.h], c = h && h.deck.find(x => x.id === a.card);   // 27.12. (Nutzer): auch Mitspieler sehen die Aufwertung, sonst springt es bei ihnen direkt zum Schmied
        if(c && canUpgrade(c)) gxUpgradeFx(makeCard(c), () => { const n = ((S.heroes[a.h] || h).deck || []).find(x => x.id === a.card); return n && n.upgraded ? makeCard(n) : null; }); } catch(e){ console.error('forge fx', e); } }
    const r = await _ea.apply(this, arguments); if(a && a.op === 'forge' && ev && ev.smith) ev.smithK = [a.h, a.card]; return r; };
  /* 27.12. (Nutzer): ohne gezeigte Aufwertung kein Kampf. Ist 0,7 s nach dem Upgrade keine Anzeige gelaufen, startet sie hier selbst (einmal), erst danach geht es weiter */
  const zeig = ev => { try { const [hid, cid] = ev.smithK || [], h = S.heroes[hid], c = h && h.deck.find(x => x.id === cid); if(c) gxUpgradeFx(makeCard({...c, upgraded:false}), () => { const n = ((S.heroes[hid] || h).deck || []).find(x => x.id === cid); return n ? makeCard(n) : null; }); } catch(e){ console.error('smith fx', e); } };
  let seit = 0, da = 0, nach = 0; setInterval(() => { const ev = S.event; if(!ev || !ev.smith || S.phase !== 'event' || !S.runActive){ seit = da = nach = 0; return; } const t = performance.now(); if(!seit) seit = t;
    if(document.querySelector('body > .evofx') && gxEvUntil - t > 800) da = 1;
    if(!da && !gxOff() && !window.__SIM){ if(t - seit < 700) return; if(!nach){ if(busy()) return; nach = t; if(decider()) zeig(ev); return; } if(t - nach < 1200) return; }
    if(busy() || !decider() || t - seit < 250 || t < gxEvUntil || document.querySelector('body > .evofx') && t - seit < 12000) return;
    const h = (S.party || []).find(mine); if(h){ seit = t + 1500; dispatch({t:'ev', op:'smithgo', h}); } }, 80); }
