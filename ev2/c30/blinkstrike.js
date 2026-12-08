// 08.12. (Nutzer): Blink Strike bekommt Assassinate; bei Kill kommt eine kostenlose Kopie (Vanish, Fading) auf die Hand statt der Karte selbst.
// tmp-Kopien verfallen am Zugende ohnehin (finishHeroTurn); hier nur die Anzeige "Fading" (Text der Kill-Zeile + Zeile auf der Kopie, wie Spirit-Karten).
(function(){ const d = typeof CARDS !== 'undefined' && CARDS.blinkstrike; if(!d) return;
  delete d.returnOnKill; d.crit = true; d.ax = Object.assign({}, d.ax || {}, {returnCopy:1}); })();
{
const RC = ['blinkstrike', 'contractkill'];
const FADE = '<b class="vanishkw"><span class="kwy">Fading</span></b>';
const _cd = cardDesc; cardDesc = function(c){ let o = _cd.apply(this, arguments);
  try { if(c && RC.includes(c.key)){
      o = o.replace(/(a free copy \()([^]*?Vanish[^]*?)(\) returns to your hand)/, (m, a, v, z) => /Fading/.test(v) ? m : a + v + ', <span class="kwy">Fading</span>' + z);
      if(c.tmp && !/>Fading<\/span><\/b>/.test(o)){ const vk = o.lastIndexOf('<b class="vanishkw"><span class="kwy">Vanish</span></b>'); if(vk >= 0) o = o.slice(0, vk) + FADE + '<br>' + o.slice(vk); }
  } } catch(e){} return o; };
}
