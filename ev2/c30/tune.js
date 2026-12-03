/* 03.12.: Balance-Anpassungen per Nutzer (Barbarian) */
(function(){
  const set = (k, f) => { if(typeof CARDS !== 'undefined' && CARDS[k]) f(CARDS[k]); };
  set('brampage',   c => { c.dmg = 6; c.upText = '8 per hit, +4'; });   // Rampage: 7 -> 6 pro Treffer (Nerf)
  set('bloodstorm', c => { c.dmg = 6; c.upText = '8 per hit'; });      // Bloodstorm: 5 -> 6 pro Treffer (Buff)
})();
