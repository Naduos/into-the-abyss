/* === ENTWURF Verbindungs-Linien im Kampf (Laufzeit, nicht im Figurenbild) ===
   Zeigt sichtbar, wer mit wem verbunden ist – vom Beschwörer zu jedem tatsächlichen Summon, auch bei mehreren:
     bone  Necromancer → jede Raised Bones (Bone Ward)        grün
     soul  Lich King   → Phylactery                          hellgrün
     rune  Dwarf Thane → jeder Schildträger/Golem vor ihm    cyan (nur solange Shield Wall greift)
     vine  Briarblade  ↔ Thornblade (Entwined)               grün
     root  Bloodbloom Queen → Held mit Bloodroot (am Boden)  blutrot
   Einbau später: ebaLinksAuto() nach jedem renderUnits/updateUnit aufrufen (oder rAF-Schleife ebaLinksLoop()).
   Die Linie liegt in einer SVG-Ebene direkt im Kampffeld hinter den Figuren (pointer-events:none). */
const EBA_LINK = {
  bone: {col:'#7cff4a', core:'#eaffd8', w:2.2, a:[.22, .56], b:[.5, .42]},
  soul: {col:'#6aff8a', core:'#e0ffe8', w:2.6, a:[.6, .48], b:[.5, .45]},
  rune: {col:'#5ff0ff', core:'#e8ffff', w:2.4, a:[.2, .66], b:[.3, .58], dash:'7 5'},
  vine: {col:'#7ce05a', core:'#e4ffc8', w:3, a:[.27, .6], b:[.7, .6]},
  root: {col:'#c8203a', core:'#ff8a9a', w:4, a:[.4, .985], b:[.5, .985], ground:true},
};
function ebaLinks(pairs){
  const first = pairs.find(p => p.from && p.from.el), host = first ? first.from.el.parentElement.parentElement : null;
  document.querySelectorAll('.ebaLinks').forEach(x => x.remove());
  if(!host) return;
  const HR = host.getBoundingClientRect();
  if(getComputedStyle(host).position === 'static') host.style.position = 'relative';
  const pt = (u, f) => { const r = (u.el.querySelector('.sprite svg') || u.el.querySelector('.sprite')).getBoundingClientRect(); return [r.left - HR.left + r.width * f[0], r.top - HR.top + r.height * f[1]]; };
  let s = '';
  for(const {from, to, kind} of pairs){ if(!from || !to || !from.el || !to.el) continue; const K = EBA_LINK[kind];
    const [x1, y1] = pt(from, K.a), [x2, y2] = pt(to, K.b);
    let d;
    if(K.ground){ const k = 6, L = x2 - x1; d = `M${x1} ${y1}`; for(let i = 1; i <= k; i++) d += ` Q${x1 + L * (i - .5) / k} ${y1 + (i % 2 ? 7 : -3)} ${x1 + L * i / k} ${y1 + (y2 - y1) * i / k}`; }
    else { const mx = (x1 + x2) / 2, my = Math.max(y1, y2) + Math.abs(x2 - x1) * .12; d = `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`; }
    s += `<path d="${d}" stroke="#140d0a" stroke-width="${K.w + 3}" fill="none" stroke-linecap="round" opacity=".55"/>`
      + `<path d="${d}" stroke="${K.col}" stroke-width="${K.w}" fill="none" stroke-linecap="round"${K.dash ? ` stroke-dasharray="${K.dash}"` : ''} opacity=".92"/>`
      + `<path d="${d}" stroke="${K.core}" stroke-width="${Math.max(.8, K.w * .3)}" fill="none" stroke-linecap="round" stroke-dasharray="2 9" opacity=".9"><animate attributeName="stroke-dashoffset" from="22" to="0" dur="1.1s" repeatCount="indefinite"/></path>`
      + `<circle cx="${x1}" cy="${y1}" r="${K.w + 1.6}" fill="${K.col}" stroke="#140d0a" stroke-width="1.2"/><circle cx="${x2}" cy="${y2}" r="${K.w + 1.6}" fill="${K.col}" stroke="#140d0a" stroke-width="1.2"/>`;
  }
  const o = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  o.setAttribute('class', 'ebaLinks'); o.setAttribute('width', HR.width); o.setAttribute('height', HR.height);
  o.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;z-index:0;overflow:visible';
  o.innerHTML = s; host.insertBefore(o, host.firstChild);
}
/* Paare aus dem Kampfzustand ableiten; extra = zusätzliche Paare (z. B. Bloodroot im Entwurf) */
function ebaLinksAuto(extra = []){
  const E = S.enemies.filter(e => !e.dead), H = heroList().filter(h => !h.dead), pairs = [];
  const byKey = k => E.filter(e => e.key === k);
  for(const n of byKey('necromancer')) for(const b of byKey('bones')) pairs.push({from:n, to:b, kind:'bone'});
  for(const l of byKey('lich')) for(const p of E.filter(e => e.phylactery)) pairs.push({from:l, to:p, kind:'soul'});
  for(const t of byKey('b_dwarfthane')) for(const g of E.filter(e => e.minion && (e.key === 'b_pebble' || e.key === 'shieldbearer'))) pairs.push({from:t, to:g, kind:'rune'});
  for(const a of byKey('b_thornblade')) for(const b of byKey('b_briarblade')) pairs.push({from:a, to:b, kind:'vine'});
  for(const q of byKey('b_bloodbloom')) for(const h of H.filter(h => h.status && h.status.bloodroot)) pairs.push({from:q, to:h, kind:'root'});
  ebaLinks(pairs.concat(extra));
}
function ebaLinksLoop(){ ebaLinksAuto(); requestAnimationFrame(() => setTimeout(ebaLinksLoop, 120)); }
