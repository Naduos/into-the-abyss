/* === 08.12. Lange Gegnernamen (Oilcan Mechanic, Gatehouse Automaton, Spring-Heel Stalker …): das Namensschild bricht nicht mehr
   auf zwei Zeilen um (sonst stand die Figur ~14 px höher als die Nachbarn). Einzeilig; ist das Schild breiter als die Einheit
   (+ etwas Luft), wird die Schrift stufenlos verkleinert (min. 10.5 px). Nur bei Namenswechsel gemessen. Bosse unverändert. */
(() => {
const css = document.createElement('style');
css.textContent = `.unit.enemy:not(.boss)>.uname{white-space:nowrap}`;
document.head.appendChild(css);
const SLACK = 46, MIN_FS = 12;   /* 13.12.: Holzschild-Design (kui.js): Schild darf etwas breiter als die Figur sein, Elite/Boss-Reiter sitzt auf der Ecke */
function fitEnemyName(e, force){
  try {
    if(!e || !e.el || e.boss || (e.el.classList && (e.el.classList.contains('boss') || e.el.classList.contains('player')))) return;
    const n = e.el.querySelector(':scope > .uname'); if(!n) return;
    const key = n.textContent + '|' + e.el.offsetWidth;
    if(!force && n._fitKey === key) return;
    n.style.fontSize = n.style.lineHeight = ''; { const a = n.querySelector(':scope > .nmpre'); if(a) a.style.lineHeight = ''; }
    const uw = e.el.offsetWidth, sw = n.scrollWidth;
    if(uw > 0 && sw > uw + SLACK){
      const cs = getComputedStyle(n), px = k => parseFloat(cs[k]) || 0;
      const h0 = n.offsetHeight - px('paddingTop') - px('paddingBottom') - px('borderTopWidth') - px('borderBottomWidth');
      const ro = n.querySelector('.erole'), fix = px('paddingLeft') + px('paddingRight') + (ro ? ro.offsetWidth + 4 : 0);   // Rand + Rollen-Symbol (skalieren nicht mit)
      const fs = parseFloat(cs.fontSize) || 13, txt = sw - fix;
      const a0 = n.querySelector(':scope > .nmpre'), af0 = a0 ? a0.offsetHeight : 0;
      n.style.fontSize = Math.max(MIN_FS, Math.floor(fs * Math.max(.5, (uw + SLACK - fix) / Math.max(1, txt)) * 4) / 4) + 'px';
      /* gleiche Höhe wie ein normales Schild -> Figur bleibt auf Linie. 30.12.: Ein Affix (.nmpre) hat eine eigene Zeile und erbte die Höhe beider Zeilen, das Schild wurde doppelt so hoch */
      if(h0 > 0){ if(a0) a0.style.lineHeight = af0 + 'px'; n.style.lineHeight = Math.max(1, h0 - af0) + 'px'; }
    }
    n._fitKey = n.textContent + '|' + e.el.offsetWidth;
  } catch(x){}
}
window.fitEnemyName = fitEnemyName;
if(typeof updateUnit === 'function'){ const _uu = updateUnit;
  /* 20.12.: Messung im naechsten Bild gesammelt (rAF) statt bei jedem updateUnit -> kein erzwungenes Layout je Aufruf */
  const fitQ = new Set(); let fitR = 0;
  updateUnit = function(u){ const r = _uu.apply(this, arguments); if(u && !u.isHero && S && S.enemies && S.enemies.includes(u) && !(typeof PREVIEW !== 'undefined' && PREVIEW)){ fitQ.add(u);
    if(!fitR) fitR = requestAnimationFrame(() => { fitR = 0; const L = [...fitQ]; fitQ.clear(); for(const e of L) if(S.enemies && S.enemies.includes(e)) fitEnemyName(e); }); } return r; }; }
if(document.fonts && document.fonts.ready) document.fonts.ready.then(() => { try { (S.enemies || []).forEach(e => fitEnemyName(e, 1)); } catch(x){} });
window.addEventListener('resize', () => { try { (S.enemies || []).forEach(e => fitEnemyName(e, 1)); } catch(x){} });
})();
