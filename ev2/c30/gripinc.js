/* 08.12. (Nutzer): Gripped (Bramble Golem) erscheint in der Schadensvorschau des gehaltenen Helden – der Griff-Schaden
   trifft ihn zu Beginn des Golem-Zugs (wie dealDamage, also ueber Block/Guard wie ein normaler Treffer). Nur Anzeige. */
{ const _ix = window.incExtraHits;
  window.incExtraHits = (e, h) => {
    const r = typeof _ix === 'function' ? _ix(e, h) : [];
    try { const v = window.gripIncFor ? window.gripIncFor(e, h) : 0; if(v > 0) return [...r, v]; } catch(x){}
    return r; }; }
