/* ===== SVGUNIQ (06.12.): eigene Verlaufs-IDs für jede Figur auf dem Kampffeld =====
   Gegnerbilder (SVG[key], EBA_ART[...]) haben feste IDs. Stehen zwei gleiche Gegner im Feld (z. B. 2 Nightshade in der
   Spirit Hunt) und der erste stirbt/wird ausgeblendet, zeigt url(#id) des zweiten auf die versteckte Kopie -> nur schwarze
   Umrisse. Jedes SVG, das in eine .unit eingefügt wird (buildUnit, eaApply, Formwechsel, Diener), bekommt hier im DOM
   eigene IDs (Attribute id, url(#…), href="#…", <style>). Reine Anzeige, kein Spielzustand -> Koop-sicher. */
(() => {
let N = 0;
const REF = /url\(#([^)"']+)\)/g;
/* 07.12.: auch Kartenbilder (.card) – Druiden-Spiritkarten (Crippling Bite, Fawn's Blessing ...) haben Verlaufs-IDs; war eine Kopie versteckt (z. B. Lagerfeuer-Auswahl), wurden alle anderen dunkel */
const UQ = '.unit, .card';
function uniq(svg){
  if(!svg || svg.dataset.uq) return; svg.dataset.uq = '1';
  const ids = svg.querySelectorAll('[id]'); if(!ids.length) return;
  const sfx = '_q' + (++N), map = new Map();
  ids.forEach(el => { const o = el.id; map.set(o, o + sfx); el.id = o + sfx; });
  const fix = v => v.replace(REF, (m, id) => map.has(id) ? `url(#${map.get(id)})` : m);
  for(const el of svg.querySelectorAll('*')){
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
  if(root.tagName === 'svg' || root.tagName === 'SVG'){ if(root.closest(UQ)) uniq(root); return; }
  if(!root.querySelector('svg') || !(root.closest(UQ) || root.querySelector(UQ))) return;
  root.querySelectorAll('svg').forEach(s => { if(!s.dataset.uq && s.closest(UQ) && !s.parentElement.closest('svg')) uniq(s); });
};
window.svgUniqScan = scan;
try {
  const mo = new MutationObserver(list => { for(const m of list) for(const nd of m.addedNodes) scan(nd); });
  mo.observe(document.body, {childList:true, subtree:true});
  scan(document.body);
} catch(x){}
})();
