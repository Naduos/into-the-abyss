/* 08.12. (Nutzer): Gripped (Bramble Golem) erscheint in der Schadensvorschau des gehaltenen Helden – der Griff-Schaden
   trifft ihn zu Beginn des Golem-Zugs (wie dealDamage, also ueber Block/Guard wie ein normaler Treffer). Nur Anzeige. */
window.incPreHits = (e, h) => { try { const v = window.gripIncFor ? window.gripIncFor(e, h) : 0; return v > 0 ? [v] : []; } catch(x){ return []; } };
