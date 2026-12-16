/* 06.12.: Avatar-Zuschnitt (Glossar-Subklassenliste u. a.): fitAvatar nutzte svg.getBBox() – das ignoriert clip-path und unsichtbare Teile.
   Tidecaller hat Wellen, die per clipPath auf den Saum begrenzt sind, ungeclippt aber 240 Einheiten breit -> Figur winzig.
   Jetzt: Figurenrahmen = Vereinigung der sichtbaren Formen, jeweils mit ihrem clip-path geschnitten; Füße auf gleicher Linie (unten bündig). */
function avatarBox(svg){
  const inv = svg.getScreenCTM(); if(!inv) return null; const I = inv.inverse();
  const toSvg = (el, x, y) => { const m = I.multiply(el.getScreenCTM()); return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; };
  const boxOf = (el, b) => { const P = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].map(([x, y]) => toSvg(el, x, y));
    return [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1]))]; };
  const cut = (a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])];
  let R = null;
  svg.querySelectorAll('path,circle,ellipse,rect,polygon,polyline,line,image,use,text').forEach(el => {
    if(el.closest('defs,clipPath,mask,pattern,marker,symbol,.av-skip')) return;   // .av-skip: Aura/Schwebe-Schatten/Glitzer zählen nicht zum Figurenrahmen (Melody)
    let b; try{ b = el.getBBox(); }catch(e){ return; } if(!(b.width || b.height)) return;
    let r = boxOf(el, b), op = 1;
    for(let p = el; p && p !== svg; p = p.parentElement){
      const cs = getComputedStyle(p); if(cs.display === 'none' || cs.visibility === 'hidden') return; op *= +cs.opacity;
      const cp = p.getAttribute('clip-path') || (p.style && p.style.clipPath) || '', m = /url\(["']?#([^"')]+)/.exec(cp);
      if(m){ const c = svg.querySelector('#' + CSS.escape(m[1])); if(c){ let cb = null; for(const k of c.children){ let q; try{ q = k.getBBox(); }catch(e){ continue; }   // clipPath selbst hat keine BBox
          cb = cb ? (() => { const x = Math.min(cb.x, q.x), y = Math.min(cb.y, q.y); return {x, y, width:Math.max(cb.x + cb.width, q.x + q.width) - x, height:Math.max(cb.y + cb.height, q.y + q.height) - y}; })() : q; }
        if(cb && cb.width){ const pts = [[cb.x, cb.y], [cb.x + cb.width, cb.y], [cb.x, cb.y + cb.height], [cb.x + cb.width, cb.y + cb.height]].map(([x, y]) => toSvg(p, x, y));
          r = cut(r, [Math.min(...pts.map(q => q[0])), Math.min(...pts.map(q => q[1])), Math.max(...pts.map(q => q[0])), Math.max(...pts.map(q => q[1]))]); } } }
    }
    if(op < .05 || r[2] <= r[0] || r[3] <= r[1]) return;
    R = R ? [Math.min(R[0], r[0]), Math.min(R[1], r[1]), Math.max(R[2], r[2]), Math.max(R[3], r[3])] : r;
  });
  return R && {x:R[0], y:R[1], width:R[2] - R[0], height:R[3] - R[1]};
}
fitAvatar = function(svg){                                         // viewBox auf die Figur zuschneiden, Füße unten bündig
  try{ const b = avatarBox(svg) || svg.getBBox(); if(!b.width || !b.height) return;
    const side = Math.max(b.width, b.height / 1.2) * 1.04, cx = b.x + b.width / 2, bottom = b.y + b.height + side * .02;
    svg.setAttribute('viewBox', `${cx - side / 2} ${bottom - side * 1.2} ${side} ${side * 1.2}`); svg.setAttribute('overflow', 'hidden'); }catch(e){}
};
