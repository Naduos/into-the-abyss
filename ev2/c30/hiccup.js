/* 03.12.: Hiccup Combo wiederholt sich nach jeder Karte eines VERBUENDETEN Helden (max N je Karte), mit dem beim Ausspielen gewaehlten Offensive-Modus.
   Laeuft komplett in playCardInner (= synchronisierte Aktionsverarbeitung), Logik dmComboFire in dm.js. */
(function(){
  if(typeof playCardInner !== 'function') return;
  const _prev = playCardInner;
  playCardInner = async function(h, i, target){
    const c = h.hand && h.hand[i], replay = !!(c && c.sgEcho);
    const r = await _prev(h, i, target);
    if(c && !replay && !h.dead && typeof inCombat === 'function' && inCombat() && heroList().some(x => x !== h && !x.dead && (x.dmCombo || []).length)) await dmComboFire(h);
    return r;
  };
})();
