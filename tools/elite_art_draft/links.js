/* === ENTWURF Verbindungs-Linien im Kampf (Laufzeit, nicht im Figurenbild) ===
   Linie exakt von einem festen Ankerpunkt am Beschwörer zu einem festen Ankerpunkt am Summon:
     Anker = unsichtbarer Punkt im Figuren-SVG (EBA.anc → <circle class="ebaAnc" data-k="…">), gemessen mit getBoundingClientRect,
     folgt dadurch jeder CSS-Bewegung (Lunge, Hit, Schweben, Positionswechsel, Fenstergröße). Fehlt ein Anker (fremdes Modell), gilt ein Bruchteil der Sprite-Box.
     bone  Necromancer-Hand   → Brust jeder Raised Bones (Bone Ward)        grün
     soul  Lich-Brust         → Seelengefäß des Phylactery                  hellgrün
     rune  Thane-Schildrune   → Rune am Schildträger/Golem vor ihm          cyan
     vine  Briarblade-Hand    ↔ Thornblade-Hand (Entwined)                  grün
     root  Bloodbloom-Wurzel  → Füße des Helden mit Bloodroot (am Boden)    blutrot
   Zeichnung: weicher kubischer Bogen (leichter Durchhang), gleichmäßige Breite, runder Abschluss, Glow per Blur, laufende Lichtpunkte.
   Ebene liegt über den Figuren (Endpunkte treffen sichtbar die Anker), unter Absicht/HP (die sitzen oberhalb der Sprites).
   Einbau später: ebaLinksStart() einmal pro Kampf; die Paare werden jeden Frame aus S.enemies/S.heroes neu bestimmt
   (Summon tot oder unsichtbar → Linie blendet aus, neu beschworen → blendet ein). */
const EBA_LINK = {
  bone: {col:'#7cff4a', core:'#eaffd8', w:2.4, fa:[.22, .56], fb:[.5, .42]},
  soul: {col:'#6aff8a', core:'#e0ffe8', w:2.6, fa:[.6, .48], fb:[.5, .45]},
  rune: {col:'#5ff0ff', core:'#e8ffff', w:2.6, fa:[.22, .65], fb:[.75, .55]},
  vine: {col:'#7ce05a', core:'#e4ffc8', w:3, fa:[.27, .6], fb:[.7, .6]},
  root: {col:'#c8203a', core:'#ff8a9a', w:3.6, fa:[.45, .97], fb:[.5, .985], ground:true},
};
const EBA_LK = {host:null, svg:null, items:new Map(), run:false, extra:() => []};
function ebaAnchor(u, kind, frac){
  const sp = u.el && u.el.querySelector('.sprite'); if(!sp) return null;
  const a = sp.querySelector(`.ebaAnc[data-k="${kind}"]`), r = (a || sp.querySelector('svg') || sp).getBoundingClientRect();
  return a ? [r.left + r.width / 2, r.top + r.height / 2] : [r.left + r.width * frac[0], r.top + r.height * frac[1]];
}
function ebaVisible(u){ if(!u || !u.el || u.dead || !u.el.isConnected) return 0; let o = 1, n = u.el; while(n && n !== document.body){ const s = getComputedStyle(n); if(s.display === 'none' || s.visibility === 'hidden') return 0; o *= +s.opacity; n = n.parentElement; } return o; }
function ebaPairs(){
  if(typeof S === 'undefined' || !S.enemies) return [];
  const E = S.enemies.filter(e => !e.dead), H = heroList().filter(h => !h.dead), out = [];
  const byKey = k => E.filter(e => e.key === k);
  for(const n of byKey('necromancer')) for(const b of byKey('bones')) out.push([n, b, 'bone']);
  for(const l of byKey('lich')) for(const p of E.filter(e => e.phylactery)) out.push([l, p, 'soul']);
  for(const t of byKey('b_dwarfthane')) for(const g of E.filter(e => e.minion && (e.key === 'b_pebble' || e.key === 'shieldbearer' || e.wallOf === t.id))) out.push([t, g, 'rune']);
  for(const a of byKey('b_briarblade')) for(const b of byKey('b_thornblade')) out.push([a, b, 'vine']);
  for(const q of byKey('b_bloodbloom')) for(const h of H.filter(h => h.status && h.status.bloodroot)) out.push([q, h, 'root']);
  return out.concat(EBA_LK.extra());
}
function ebaLinksEnsure(){
  const any = (S.enemies || []).find(e => e.el && e.el.isConnected); if(!any) return null;
  const host = any.el.parentElement.parentElement;
  if(EBA_LK.host !== host || !EBA_LK.svg || !EBA_LK.svg.isConnected){
    EBA_LK.host = host; EBA_LK.items.clear(); if(getComputedStyle(host).position === 'static') host.style.position = 'relative';
    const o = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); o.setAttribute('class', 'ebaLinks');
    o.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:4;overflow:visible';
    o.innerHTML = '<defs><filter id="ebaLkGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.6"/></filter></defs>';
    host.appendChild(o); EBA_LK.svg = o;
  }
  return EBA_LK.svg;
}
function ebaLinkPath(A, B, K){
  const [x1, y1] = A, [x2, y2] = B, dx = x2 - x1;
  if(K.ground){ const sag = 5; return `M${x1.toFixed(1)} ${y1.toFixed(1)} C${(x1 + dx * .33).toFixed(1)} ${(y1 + sag).toFixed(1)} ${(x1 + dx * .66).toFixed(1)} ${(y2 + sag).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`; }
  const sag = Math.min(34, 8 + Math.abs(dx) * .12);
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} C${(x1 + dx * .3).toFixed(1)} ${(y1 + sag).toFixed(1)} ${(x2 - dx * .3).toFixed(1)} ${(y2 + sag).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}
function ebaLinksFrame(){
  const o = ebaLinksEnsure(); if(!o) return;
  const HR = EBA_LK.host.getBoundingClientRect(), seen = new Set();
  for(const [a, b, kind] of ebaPairs()){
    const K = EBA_LINK[kind], key = `${a.id}>${b.id}:${kind}`, op = Math.min(ebaVisible(a), ebaVisible(b));
    const pa = ebaAnchor(a, kind, K.fa), pb = ebaAnchor(b, kind, K.fb); if(!pa || !pb) continue; seen.add(key);
    let it = EBA_LK.items.get(key); if(it && it.dying){ clearTimeout(it.dying); it.dying = null; }
    if(!it){ const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.innerHTML = `<path class="gl" stroke="${K.col}" stroke-width="${K.w + 5}" fill="none" stroke-linecap="round" opacity=".55" filter="url(#ebaLkGlow)"/>`
        + `<path class="ol" stroke="#140d0a" stroke-width="${K.w + 2.6}" fill="none" stroke-linecap="round" opacity=".7"/>`
        + `<path class="ln" stroke="${K.col}" stroke-width="${K.w}" fill="none" stroke-linecap="round"/>`
        + `<path class="fl" stroke="${K.core}" stroke-width="${Math.max(1, K.w * .38)}" fill="none" stroke-linecap="round" stroke-dasharray="1.5 12"><animate attributeName="stroke-dashoffset" from="27" to="0" dur="1s" repeatCount="indefinite"/></path>`
        + `<circle class="ca" r="${K.w * .9}" fill="${K.core}"/><circle class="cb" r="${K.w * .9}" fill="${K.core}"/>`;
      g.style.transition = 'opacity .35s'; g.style.opacity = 0; o.appendChild(g); it = {g}; EBA_LK.items.set(key, it); }
    const A = [pa[0] - HR.left, pa[1] - HR.top], B = [pb[0] - HR.left, pb[1] - HR.top], d = ebaLinkPath(A, B, K);
    it.g.querySelectorAll('path').forEach(p => p.setAttribute('d', d));
    it.g.querySelector('.ca').setAttribute('cx', A[0]); it.g.querySelector('.ca').setAttribute('cy', A[1]);
    it.g.querySelector('.cb').setAttribute('cx', B[0]); it.g.querySelector('.cb').setAttribute('cy', B[1]);
    it.g.style.opacity = op > .05 ? op : 0;
  }
  for(const [key, it] of EBA_LK.items) if(!seen.has(key)){ it.g.style.opacity = 0; if(!it.dying){ it.dying = setTimeout(() => { it.g.remove(); EBA_LK.items.delete(key); }, 400); } }
}
function ebaLinksStart(){ if(EBA_LK.run) return; EBA_LK.run = true; const tick = () => { if(!EBA_LK.run) return; try { ebaLinksFrame(); } catch(e){} requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
function ebaLinksStop(){ EBA_LK.run = false; if(EBA_LK.svg) EBA_LK.svg.remove(); EBA_LK.svg = null; EBA_LK.items.clear(); }
/* alte Einmal-Aufrufe aus den Entwurfsbildern */
function ebaLinksAuto(extra = []){ const ex = extra.map(p => Array.isArray(p) ? p : [p.from, p.to, p.kind]); EBA_LK.extra = () => ex; ebaLinksStart(); ebaLinksFrame(); }
