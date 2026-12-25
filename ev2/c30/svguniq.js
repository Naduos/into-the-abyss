/* ===== SVGUNIQ (06.12.): eigene Verlaufs-IDs für jede Figur auf dem Kampffeld =====
   Gegnerbilder (SVG[key], EBA_ART[...]) haben feste IDs. Stehen zwei gleiche Gegner im Feld (z. B. 2 Nightshade in der
   Spirit Hunt) und der erste stirbt/wird ausgeblendet, zeigt url(#id) des zweiten auf die versteckte Kopie -> nur schwarze
   Umrisse. Jedes SVG, das in eine .unit eingefügt wird (buildUnit, eaApply, Formwechsel, Diener), bekommt hier im DOM
   eigene IDs (Attribute id, url(#…), href="#…", <style>). Reine Anzeige, kein Spielzustand -> Koop-sicher. */
(() => {
let N = 0;
const REF = /url\(#([^)"']+)\)/g;
/* 07.12.: gilt jetzt fuer JEDES SVG im Spiel (Karten in Hand/Deck/Belohnung/Lagerfeuer/Glossar, Tooltips, Figuren ...).
   Ursache des Fehlers: Kartenbilder mit Verlaeufen haben feste IDs (z. B. a3fb1). Steht dieselbe Karte mehrfach im DOM und
   die ERSTE Kopie ist versteckt (display:none, z. B. Lagerfeuer-/Deck-Ansicht im Hintergrund), zeigt url(#a3fb1) aller
   anderen Kopien auf die versteckte -> Verlauf faellt weg, Bild wird dunkel. Umbenannt werden nur IDs, die im selben SVG
   auch benutzt werden (url(#…)/href="#…"); IDs, auf die nur von aussen gezeigt wird (gemeinsame defs), bleiben unveraendert. */
const HREF = /^#(.+)$/;
  const SELREF = ['fill', 'stroke', 'clip-path', 'mask', 'filter', 'marker', 'marker-start', 'marker-mid', 'marker-end', 'style', 'values', 'from', 'to', 'begin', 'end', 'cursor'].map(a => `[${a}*="url(#"]`).join(',') + ',[*|href],[href],style';
function uniq(svg){
  if(!svg) return;
  if(svg.dataset.uq){   // schon umbenannt – aber als Kopie (cloneNode/outerHTML) eingefuegt? Dann ID doppelt -> neu vergeben
    const f = svg.querySelector('[id]'); if(!f || !svg.isConnected || document.getElementById(f.id) === f) return; }
  svg.dataset.uq = '1';
  const ids = svg.querySelectorAll('[id]'); if(!ids.length) return;
  const all = svg.querySelectorAll(SELREF), used = new Set();   // 24.12.: nur Elemente mit Verweis, statt jedes Attribut aller Teile durchzugehen (Figuren haben bis 1000)
  for(const el of all){
    for(const a of el.attributes){ const v = a.value;
      if(v.indexOf('url(#') >= 0){ let m; REF.lastIndex = 0; while((m = REF.exec(v))) used.add(m[1]); }
      else if(a.localName === 'href'){ const m = HREF.exec(v); if(m) used.add(m[1]); } }
    if(el.tagName === 'style'){ let m; REF.lastIndex = 0; while((m = REF.exec(el.textContent))) used.add(m[1]); }
  }
  const sfx = '_q' + (++N), map = new Map();
  ids.forEach(el => { const o = el.id; if(used.has(o)){ map.set(o, o + sfx); el.id = o + sfx; } });
  if(!map.size) return;
  const fix = v => v.replace(REF, (m, id) => map.has(id) ? `url(#${map.get(id)})` : m);
  for(const el of all){
    for(const a of Array.from(el.attributes)){
      const v = a.value;
      if(v.indexOf('url(#') >= 0){ const nv = fix(v); if(nv !== v) el.setAttribute(a.name, nv); }
      else if((a.localName === 'href') && v[0] === '#' && map.has(v.slice(1))) el.setAttributeNS(a.namespaceURI, a.name, '#' + map.get(v.slice(1)));
    }
    if(el.tagName === 'style' && el.textContent.indexOf('url(#') >= 0) el.textContent = fix(el.textContent);
  }
}
const scan = root => {
  if(!root || root.nodeType !== 1) return;
  if(root.tagName === 'svg' || root.tagName === 'SVG'){ uniq(root); return; }
  if(!root.querySelector('svg')) return;
  root.querySelectorAll('svg').forEach(s => { if(!(s.parentElement && s.parentElement.closest('svg'))) uniq(s); });
};
window.svgUniqScan = scan;
try {
  const mo = new MutationObserver(list => { for(const m of list) for(const nd of m.addedNodes) scan(nd); });
  mo.observe(document.body, {childList:true, subtree:true});
  scan(document.body);
} catch(x){}
})();
