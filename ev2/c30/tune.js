/* 03.12.: Balance-Anpassungen per Nutzer (Barbarian) */
(function(){
  const set = (k, f) => { if(typeof CARDS !== 'undefined' && CARDS[k]) f(CARDS[k]); };
  set('brampage',   c => { c.dmg = 6; c.upText = '8 per hit, +4'; });   // Rampage: 7 -> 6 pro Treffer (Nerf)
  set('bloodstorm', c => { c.dmg = 6; c.upText = '8 per hit'; });      // Bloodstorm: 5 -> 6 pro Treffer (Buff)
})();

/* 03.12.: Avatar of Rage heilt bis zur untersten HP-Schwelle (35 % / Upgrade 40 %) statt fester Zahl; Logik krAvHeal in warrior.js */
(function(){
  const c = typeof CARDS !== 'undefined' && CARDS.avatarrage; if(!c) return;
  c.buffText = 'HP thresholds 85%, 60%, 35%. Attacks +3 damage per threshold you are below. Once per turn while below 25% HP: heal up to 35% HP.';
  c.buffTextUp = 'HP thresholds <b class="up">90%, 65%, 40%</b>. Attacks <b class="up">+4</b> damage per threshold you are below. Once per turn while below 25% HP: heal up to <b class="up">40%</b> HP.';
  c.upText = '90/65/40, +4, heal up to 40%';
})();
/* 17.12.: Starfall Judgment 4 -> 3 Energie (Nutzer) */
if(typeof CARDS !== 'undefined' && CARDS.starfall) CARDS.starfall.cost = 3;
