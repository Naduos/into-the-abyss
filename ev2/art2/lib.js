/* === Figuren-Neugestaltung 30.11.: Hilfsfunktionen (Verläufe, Gesicht, Kettenglieder) === */
const A2 = (() => {
  const LN = '#15111b';
  const lg = (id, st, x2 = 0, y2 = 1, x1 = 0, y1 = 0) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
  const rg = (id, st, cx = .5, cy = .5, r = .5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
  const P = (d, fill, sw = 1.6, extra = '') => `<path d="${d}" fill="${fill}" stroke="${LN}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const HL = (d, o = .45, w = 1.3, c = '#fff') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
  const SH = (d, o = .22, c = '#000') => `<path d="${d}" fill="${c}" opacity="${o}"/>`;
  /* Kettenglieder entlang einer Punktliste: abwechselnd Ring (Ellipse) und Seitenglied */
  function chain(pts, sz = 3.2, c1 = '#b8c4c8', c2 = '#5a6a70', glow){
    let out = '', k = 0;
    for(let i = 0; i < pts.length - 1; i++){
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / (sz * 1.3)));
      for(let j = 0; j < n; j++){
        const t = (j + .5) / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI;
        out += k++ % 2 === 0
          ? `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(sz * 1.05).toFixed(2)}" ry="${(sz * .62).toFixed(2)}" transform="rotate(${a.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="none" stroke="${LN}" stroke-width="${(sz * .62).toFixed(2)}"/><ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(sz * 1.05).toFixed(2)}" ry="${(sz * .62).toFixed(2)}" transform="rotate(${a.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="none" stroke="${c1}" stroke-width="${(sz * .32).toFixed(2)}"/>`
          : `<rect x="${(x - sz * .95).toFixed(1)}" y="${(y - sz * .22).toFixed(1)}" width="${(sz * 1.9).toFixed(1)}" height="${(sz * .44).toFixed(2)}" rx="${(sz * .2).toFixed(2)}" transform="rotate(${a.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${c2}" stroke="${LN}" stroke-width="${(sz * .22).toFixed(2)}"/>`;
      }
    }
    return glow ? `<g style="filter:drop-shadow(0 0 1.4px ${glow})">${out}</g>` : out;
  }
  /* Kette, die eng um einen Arm/Torso gewickelt ist: schräge Bänder aus Gliedern zwischen zwei Kanten */
  function band(pts, sz, c1, c2, glow){ return `<path d="M${pts.map(p => p.join(' ')).join(' L')}" fill="none" stroke="#000" stroke-width="${sz * 2.1}" stroke-linecap="round" stroke-linejoin="round" opacity=".28"/>` + chain(pts, sz, c1, c2, glow); }
  function wrap(x0, y0, x1, y1, w, n, sz, c1, c2, tilt = 4){
    let o = ''; for(let i = 0; i < n; i++){ const t = (i + .5) / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, nx = -(y1 - y0), ny = x1 - x0, L = Math.hypot(nx, ny), ux = nx / L * w / 2, uy = ny / L * w / 2;
      o += band([[x - ux, y - uy - tilt / 2], [x, y + (tilt > 0 ? 1 : -1)], [x + ux, y + uy + tilt / 2]], sz, c1, c2); }
    return o;
  }
  /* Gesicht: Kopf mit Hautverlauf, Augen (nach rechts blickend), Brauen, Nase, Mund */
  function face(cx, cy, o = {}){
    const r = o.r || 10, sk = o.skin || 'url(#' + (o.sid || 'skin') + ')', eye = o.eye || '#2a1a10';
    const ex1 = cx + r * .12, ex2 = cx + r * .58, ey = cy - r * .02;
    let s = `<ellipse cx="${cx}" cy="${cy}" rx="${r * .92}" ry="${r}" fill="${sk}" stroke="${LN}" stroke-width="1.5"/>`;
    s += `<ellipse cx="${cx - r * .62}" cy="${cy + r * .15}" rx="${r * .2}" ry="${r * .3}" fill="${sk}" stroke="${LN}" stroke-width="1.1"/>`;
    s += SH(`M${cx - r * .9} ${cy} Q${cx - r * .8} ${cy + r * .8} ${cx} ${cy + r} Q${cx - r * .5} ${cy + r * .6} ${cx - r * .6} ${cy - r * .1}Z`, .14);
    if(o.glow){ s += `<ellipse cx="${ex1}" cy="${ey}" rx="${r * .16}" ry="${r * .12}" fill="${o.glow}" style="filter:drop-shadow(0 0 1.5px ${o.glow})"/><ellipse cx="${ex2}" cy="${ey}" rx="${r * .16}" ry="${r * .12}" fill="${o.glow}" style="filter:drop-shadow(0 0 1.5px ${o.glow})"/>`; }
    else { s += `<ellipse cx="${ex1}" cy="${ey}" rx="${r * .14}" ry="${r * .17}" fill="#fff"/><ellipse cx="${ex2}" cy="${ey}" rx="${r * .14}" ry="${r * .17}" fill="#fff"/><circle cx="${ex1 + r * .04}" cy="${ey}" r="${r * .1}" fill="${eye}"/><circle cx="${ex2 + r * .04}" cy="${ey}" r="${r * .1}" fill="${eye}"/><circle cx="${ex1 + r * .07}" cy="${ey - r * .05}" r="${r * .035}" fill="#fff"/><circle cx="${ex2 + r * .07}" cy="${ey - r * .05}" r="${r * .035}" fill="#fff"/>`; }
    const bc = o.brow || '#2a1a10', bt = o.browTilt || 0;
    s += `<path d="M${ex1 - r * .2} ${ey - r * .3 + bt} Q${ex1} ${ey - r * .42} ${ex1 + r * .2} ${ey - r * .34 - bt}" stroke="${bc}" stroke-width="${r * .12}" fill="none" stroke-linecap="round"/><path d="M${ex2 - r * .18} ${ey - r * .34 - bt} Q${ex2} ${ey - r * .44} ${ex2 + r * .2} ${ey - r * .3 + bt}" stroke="${bc}" stroke-width="${r * .12}" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M${cx + r * .42} ${cy + r * .05} Q${cx + r * .62} ${cy + r * .32} ${cx + r * .4} ${cy + r * .38}" stroke="${LN}" stroke-width=".9" fill="none" opacity=".55"/>`;
    s += o.mouth || `<path d="M${cx + r * .1} ${cy + r * .6} Q${cx + r * .35} ${cy + r * .7} ${cx + r * .55} ${cy + r * .58}" stroke="#6a2a2a" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
    s += HL(`M${cx - r * .3} ${cy - r * .75} Q${cx + r * .1} ${cy - r * .95} ${cx + r * .45} ${cy - r * .7}`, .4, 1.1);
    s += `<ellipse cx="${cx + r * .62}" cy="${cy + r * .3}" rx="${r * .16}" ry="${r * .09}" fill="#ff8a8a" opacity=".25"/>`;
    return s;
  }
  const skin = (id, c1 = '#f6d6be', c2 = '#e2b096', c3 = '#c88a70') => lg(id, [[0, c1], [.6, c2], [1, c3]], 1, 1);
  const svg = (defs, body, vb = '-6 -4 150 176') => `<svg width="150" height="176" viewBox="${vb}"><defs>${defs}</defs>${body}</svg>`;
  const shadow = (cx = 72, rx = 44, op = .38, cls = 'a2-sh') => `<ellipse class="${cls}" cx="${cx}" cy="164" rx="${rx}" ry="6" fill="#000" opacity="${op}"/>`;
  const spark = (x, y, r, c) => `<path transform="translate(${x} ${y})" d="M0 ${-r} Q${r * .15} ${-r * .15} ${r} 0 Q${r * .15} ${r * .15} 0 ${r} Q${-r * .15} ${r * .15} ${-r} 0 Q${-r * .15} ${-r * .15} 0 ${-r}Z" fill="${c}"/>`;
  /* sich verjüngende Form entlang einer Bézier-Kurve (Tentakel, Haarsträhnen) */
  function taper(p0, p1, p2, w0, w1 = .4, p3){
    const N = 14, L = [], R = [], pt = t => { if(p3){ const u = 1 - t; return [u*u*u*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t*t*t*p3[0], u*u*u*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t*t*t*p3[1]]; } const u = 1 - t; return [u*u*p0[0] + 2*u*t*p1[0] + t*t*p2[0], u*u*p0[1] + 2*u*t*p1[1] + t*t*p2[1]]; };
    for(let i = 0; i <= N; i++){ const t = i / N, [x, y] = pt(t), [x2, y2] = pt(Math.min(1, t + .01)), [x0, y0] = pt(Math.max(0, t - .01)), dx = x2 - x0, dy = y2 - y0, l = Math.hypot(dx, dy) || 1, w = (w0 * (1 - t) + w1 * t) / 2;
      L.push([x - dy / l * w, y + dx / l * w]); R.push([x + dy / l * w, y - dx / l * w]); }
    const f = a => a.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1));
    return 'M' + f(L).join(' L') + ' L' + f(R.reverse()).join(' L') + 'Z';
  }
  return {LN, lg, rg, P, HL, SH, chain, band, wrap, taper, face, skin, svg, shadow, spark};
})();
/* Teile eines SVG für Ruhe-/Todesanimationen holen und mit Drehpunkt im viewBox versehen */
function a2Part(h, sel, ox, oy){ const sp = AX.sp(h), svg = sp && sp.querySelector('svg'), g = svg && svg.querySelector(sel); if(g){ g.style.transformBox = 'view-box'; g.style.transformOrigin = `${ox}px ${oy}px`; } return g; }
function a2Pos(h, x, y){ const sp = AX.sp(h), svg = sp && sp.querySelector('svg'); if(!svg) return {dx:0, dy:0}; const vb = svg.viewBox.baseVal, b = AX.box(h); return {dx:((x - vb.x) / vb.width - .5) * b.w, dy:((y - vb.y) / vb.height - .5) * b.h}; }
