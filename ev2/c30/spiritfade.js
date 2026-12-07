/* === Spirit-Karten (sp_wolf/bear/deer/raven/spider, erzeugt ueber m2GenSpirit): Textzeile "Fading" (07.12.) ===
   Mechanik gab es schon: Spirit-Karten sind tmp und werden am Zugende nicht in die Ablage gelegt, sondern verfallen
   (finishHeroTurn: h.hand = keep ohne tmp, `!cardD(x).spirit` beim Ablegen; enemyTurn-Nachlauf ebenso). Retain greift bei tmp nie (isRetain).
   Hier nur die Anzeige: Zeile "Fading" gelb (Hover ueber KW_TERMS 'Fading' aus storm.js) vor der Zeile 'Vanish' (07.12.: Schluesselwort statt 'Vanishes after use.'). Gespielt: exhaust wie bisher. */
{
const SPK = ['sp_wolf', 'sp_bear', 'sp_deer', 'sp_raven', 'sp_spider'];
const VAN = '<b class="vanishkw"><span class="kwy">Vanish</span></b>';
const FADE = '<b class="vanishkw"><span class="kwy">Fading</span></b> ';
const _cd = cardDesc; cardDesc = function(c){ let o = _cd.apply(this, arguments);
  try { if(c && SPK.includes(c.key) && !/>Fading</.test(o)){ const i = o.indexOf('<i class="dur">'), vk = o.indexOf('<b class="vanishkw"><span class="kwy">Vanish</span></b>'); o = i >= 0 ? o.slice(0, i) + FADE + o.slice(i) : vk >= 0 ? o.slice(0, vk) + FADE.trim() + '<br>' + o.slice(vk) : o + (o ? '<br>' : '') + FADE.trim(); }
    // tmp-Karten: Reihenfolge Effekttext, Fading, Vanish (letzte Zeile); die generische tmp-Zeile steht sonst vor spaeter angehaengtem Effekttext
    if(c && c.tmp){ const m = /(?:<br>)?(?:<b class="vanishkw"><span class="kwy">Fading<\/span><\/b> )?<i class="dur">[^]*?<\/i>/.exec(o);
      if(m){ const seg = m[0].replace(/^<br>/, ''), rest = o.slice(0, m.index) + o.slice(m.index + m[0].length), t = rest.search(/<span class="tgt">[^]*$/);
        const head = (t >= 0 ? rest.slice(0, t) : rest).replace(/^<br>/, ''), tail = t >= 0 ? rest.slice(t) : '';
        o = head + (head && !/<br>$/.test(head) ? '<br>' : '') + seg + tail; } }
    // 07.12. Nutzer: erzeugte (tmp) Karten zeigen das Schluesselwort "Vanish" (gelb, Hover) statt "Vanishes after use." - letzte Zeile, nach Fading
    if(c && c.tmp && o.includes('Vanishes after use.</i>')){
      if(/>Vanish<\/span><\/b>/.test(o)) o = o.replace(/ ?<i class="dur">Vanishes after use\.<\/i>/, '');
      else o = o.replace(/(<b class="vanishkw"><span class="kwy">Fading<\/span><\/b>) ?<i class="dur">Vanishes after use\.<\/i>/, '$1 ' + VAN).replace('<i class="dur">Vanishes after use.</i>', VAN); } } catch(e){} return o; };
// Sicherung: ungespielte Spirit-Karten verschwinden am Zugende garantiert (auch wenn eine Huelle sie je behielte)
function spFade(h){ if(h && h.hand && h.hand.some(c => SPK.includes(c.key))){ h.hand = h.hand.filter(c => !SPK.includes(c.key)); if(!PREVIEW) try { renderHand(); } catch(e){} } }
{ const _f = finishHeroTurn; finishHeroTurn = async function(h){ try { spFade(h); } catch(e){} return _f.apply(this, arguments); }; }
}
