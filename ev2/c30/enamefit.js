/* === 08.12. Lange Gegnernamen (Oilcan Mechanic, Gatehouse Automaton, Spring-Heel Stalker …): das Namensschild bricht nicht mehr
   auf zwei Zeilen um (sonst stand die Figur ~14 px höher als die Nachbarn). Einzeilig; ist das Schild breiter als die Einheit
   (+ etwas Luft), wird die Schrift stufenlos verkleinert (min. 10.5 px). Nur bei Namenswechsel gemessen. Bosse unverändert. */
(() => {
const css = document.createElement('style');
css.textContent = `.unit.enemy:not(.boss)>.uname{white-space:nowrap}`;
document.head.appendChild(css);
const SLACK = 10, MIN_FS = 10.5;
function fitEnemyName(e, force){
  try {
    if(!e || !e.el || e.boss || (e.el.classList && (e.el.classList.contains('boss') || e.el.classList.contains('player')))) return;
    const n = e.el.querySelector(':scope > .uname'); if(!n) return;
    const key = n.textContent + '|' + e.el.offsetWidth;
    if(!force && n._fitKey === key) return;
    n.style.fontSize = n.style.lineHeight = '';
    const uw = e.el.offsetWidth, sw = n.scrollWidth;
    if(uw > 0 && sw > uw + SLACK){
      const cs = getComputedStyle(n), h0 = n.offsetHeight - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0);
      const fs = parseFloat(cs.fontSize) || 13, txt = sw - 18;   // 18 ≈ Rand + Rollen-Symbol (skaliert nicht mit)
      n.style.fontSize = Math.max(MIN_FS, Math.floor(fs * Math.max(.5, (uw + SLACK - 18) / Math.max(1, txt)) * 4) / 4) + 'px';
      if(h0 > 0) n.style.lineHeight = h0 + 'px';   // gleiche Höhe wie ein normales Schild -> Figur bleibt auf Linie
    }
    n._fitKey = n.textContent + '|' + e.el.offsetWidth;
  } catch(x){}
}
window.fitEnemyName = fitEnemyName;
if(typeof updateUnit === 'function'){ const _uu = updateUnit;
  updateUnit = function(u){ const r = _uu.apply(this, arguments); if(u && !u.isHero && S && S.enemies && S.enemies.includes(u)) fitEnemyName(u); return r; }; }
if(document.fonts && document.fonts.ready) document.fonts.ready.then(() => { try { (S.enemies || []).forEach(e => fitEnemyName(e, 1)); } catch(x){} });
window.addEventListener('resize', () => { try { (S.enemies || []).forEach(e => fitEnemyName(e, 1)); } catch(x){} });
})();
