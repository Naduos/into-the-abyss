/* === Balance 14.12. (Agent C): Brawler/Knight, Elementar-Mage, Gladiator, Sonstiges === */
(() => {
  const C = CARDS, set = (k, o) => { if(C[k]) Object.assign(C[k], o); else console.error('bal1214_c: Karte fehlt', k); };
  set('bringit', {guard:4});                                                                  // Knight: 3 -> 4 Guard
  set('frozenecho', {ax:{icNext:3}, up:{ax:{icNext:1}}, upText:'+4 Ice'});                     // Elementar-Mage: +3 Ice (Upgrade +4)
  set('avatarel', {cost:3});                                                                  // Elementar-Mage: 4 -> 3 Energie
  set('eternalflame', {cost:2, up:{cost:-1}, upText:'Costs 1'});                              // Elementar-Mage: 3 -> 2 Energie (Upgrade 1)
  set('seacommander', {cost:3});                                                              // Tidecaller: 4 -> 3 Energie
  set('kingsvault', {energy:4, block:25, up:{draw:1, block:5, ax:{spend:-25}}, upText:'Spend 50 Gold, draw 5, 30 Block'});   // Thief: 25 Block, +4 Energie
})();
