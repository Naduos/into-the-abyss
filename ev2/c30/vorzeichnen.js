/* 26.12. (Nutzer: Ruckler beim Ausspielen): Unschärfen, Linien mit Farbverlauf und einige runde Verläufe übersetzt der Grafiktreiber erst, wenn sie zum ersten Mal gebraucht werden.
   Das hielt mitten im Kampf je einmal für 50 bis 150 ms das ganze Bild an. Darum beim Spielstart einmal alle Größen zeichnen, winzig, fast durchsichtig, nacheinander.
   Danach liegen sie im Zwischenspeicher, spätere Starts kosten nichts. Messung: tools/ruckler/, docs/projekt/leistung-ausspielen.md */
window.VORZ = {fertig:false};
(function(){
  if(typeof PREVIEW !== 'undefined' && PREVIEW) return;
  const W = ms => new Promise(r => setTimeout(r, ms));
  const los = async () => {
    const host = document.createElement('div'), K = window.devicePixelRatio || 1;
    host.setAttribute('aria-hidden', 'true'); host.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:2147483000;pointer-events:none;overflow:hidden';
    const lay = (css, html) => { const d = document.createElement('div'); d.style.cssText = 'float:left;position:relative;margin:4px;opacity:.02;will-change:transform;' + css; d.innerHTML = html || ''; host.appendChild(d); };
    document.body.appendChild(host);   // nebeneinander: übereinander ergäben die Schichten einen sichtbaren Fleck
    try {
      /* Größen in echten Bildpunkten: jede Stufe hat beim Treiber ein eigenes Programm */
      for(const s of [.3, .6, 1, 1.6, 2.6, 3.6, 5]){ lay(`width:40px;height:40px;background:#181020;border-radius:9px;filter:blur(${s / K}px)`); await W(60); }
      /* Flächen mit Verläufen: kurz, mittel, lang, rund, mit gemischten Farben und eckig deckend; einmal allein, einmal neben einer Linie (dann zeichnet die Karte mit Kantenglättung) */
      const farb = (n, mix) => [...Array(n)].map((_, i) => mix === 2 ? (i % 2 ? '#181020' : '#201828') : mix ? `color-mix(in srgb,#181020 ${90 - i * 9}%,transparent)` : i % 2 ? '#181020' : '#20182899').join(','), LINIE = '<svg width="60" height="60" style="position:absolute;left:0;top:0"><path d="M4 9 C30 60 40 -20 56 50" fill="none" stroke="#181020" stroke-width="4"/></svg>';
      for(const extra of ['', LINIE]) for(const n of [3, 7, 11]){ lay('width:120px;height:120px', extra + ['conic-gradient(', 'radial-gradient(circle,', 'linear-gradient('].map((g, i) => [0, 1, 2].map(m => `<div style="position:absolute;left:${i * 40}px;top:${m * 40}px;width:36px;height:36px;border-radius:${m < 2 ? '50%' : 0};background:${g}${farb(n, m)})"></div>`).join('')).join('')); await W(60); }
      if(typeof CANIM !== 'undefined' && CANIM.rimF){ lay('width:60px;height:60px', `<svg width="60" height="60" style="filter:${CANIM.rimF('#181020').replace(/"/g, "'")}"><path d="M20 20 C30 10 45 25 40 42 L18 40Z" fill="#181020"/></svg>`); await W(60); }
      const st = '<stop offset="0" stop-color="#201828"/><stop offset=".4" stop-color="#181020" stop-opacity=".8"/><stop offset="1" stop-color="#181020" stop-opacity="0"/>', st8 = st + '<stop offset="1" stop-color="#181020" stop-opacity="0"/>'.repeat(3), G = [['radialGradient', 'cx="100" cy="100" r="100"', st], ['radialGradient', 'cx="100" cy="100" r="100"', st8], ['linearGradient', 'x1="0" x2="200"', st], ['linearGradient', 'x1="0" x2="200"', st8]];
      lay('width:200px;height:200px', '<svg width="200" height="200" viewBox="0 0 200 200"><defs>' + G.map(([t, a, q], i) => `<${t} id="vorz${i}" gradientUnits="userSpaceOnUse" ${a}>${q}</${t}>`).join('') + '</defs>' + G.map((_, i) => [1, .34].map(o => `<path d="M10 ${20 + i * 30} C60 ${190 - i * 20} 120 ${-60 + i * 20} 190 ${150 - i * 20}" fill="none" stroke="url(#vorz${i})" stroke-width="6" stroke-opacity="${o}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')).join('') + '</svg>');
      await W(900);
    } finally { host.remove(); VORZ.fertig = true; }
  };
  const start = () => requestAnimationFrame(() => setTimeout(los, 50));
  document.readyState === 'complete' ? start() : addEventListener('load', start, {once:true});
})();
