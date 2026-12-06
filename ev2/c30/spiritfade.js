/* === Spirit-Karten (sp_wolf/bear/deer/raven/spider, erzeugt ueber m2GenSpirit): Textzeile "Fading" (07.12.) ===
   Mechanik gab es schon: Spirit-Karten sind tmp und werden am Zugende nicht in die Ablage gelegt, sondern verfallen
   (finishHeroTurn: h.hand = keep ohne tmp, `!cardD(x).spirit` beim Ablegen; enemyTurn-Nachlauf ebenso). Retain greift bei tmp nie (isRetain).
   Hier nur die Anzeige: Zeile "Fading" gelb (Hover ueber KW_TERMS 'Fading' aus storm.js) vor der Zeile 'Vanishes after use'. Gespielt: exhaust wie bisher. */
{
const SPK = ['sp_wolf', 'sp_bear', 'sp_deer', 'sp_raven', 'sp_spider'];
const _cd = cardDesc; cardDesc = function(c){ let o = _cd.apply(this, arguments);
  try { if(c && SPK.includes(c.key) && !/>Fading</.test(o)){ const f = '<b class="vanishkw"><span class="kwy">Fading</span></b> ', i = o.indexOf('<i class="dur">');
      o = i >= 0 ? o.slice(0, i) + f + o.slice(i) : o + (o ? ' ' : '') + f.trim(); } } catch(e){} return o; };
// Sicherung: ungespielte Spirit-Karten verschwinden am Zugende garantiert (auch wenn eine Huelle sie je behielte)
function spFade(h){ if(h && h.hand && h.hand.some(c => SPK.includes(c.key))){ h.hand = h.hand.filter(c => !SPK.includes(c.key)); if(!PREVIEW) try { renderHand(); } catch(e){} } }
{ const _f = finishHeroTurn; finishHeroTurn = async function(h){ try { spFade(h); } catch(e){} return _f.apply(this, arguments); }; }
}
