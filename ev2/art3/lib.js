/* === Figuren-Neugestaltung im Spielstil (wie Ranger/Druide/Mage): frontal, großer Kopf, kräftige Formen === */
const A3 = (() => {
  const sv = (body, defs = '', k = 1) => `<svg width="150" height="176" viewBox="-13 -8 150 176">${defs ? `<defs>${defs}</defs>` : ''}${k !== 1 ? `<g transform="translate(62 157) scale(${k}) translate(-62 -157)">${body}</g>` : body}</svg>`;
  const lg = (id, a, b, vert = true) => `<linearGradient id="${id}" x1="0" y1="0" x2="${vert ? 0 : 1}" y2="${vert ? 1 : 0}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const shadow = (rx = 40, cls = 'a3-sh') => `<ellipse class="${cls}" cx="62" cy="158" rx="${rx}" ry="6" fill="#000" opacity=".4"/>`;
  /* Gesicht im Stil der Spielfiguren (Ranger/Mage): Augen, Brauen, Wangen, Mund */
  const face = (o = {}) => { const c = o.cy || 60, sk = o.skin || '#e8bc96', ey = o.eye || '#2a1a10', br = o.brow || '#5a3a1e';
    return `<ellipse cx="62" cy="${c}" rx="${o.rx || 14}" ry="${o.ry || 16}" fill="${sk}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="1.5"` : ''}/>` +
      (o.glow ? `<ellipse cx="56" cy="${c}" rx="2.6" ry="2" fill="${o.glow}" style="filter:drop-shadow(0 0 2px ${o.glow})"/><ellipse cx="68" cy="${c}" rx="2.6" ry="2" fill="${o.glow}" style="filter:drop-shadow(0 0 2px ${o.glow})"/>`
        : `<circle cx="56" cy="${c}" r="2" fill="${ey}"/><circle cx="68" cy="${c}" r="2" fill="${ey}"/><circle cx="56.6" cy="${c - .6}" r=".6" fill="#fff"/><circle cx="68.6" cy="${c - .6}" r=".6" fill="#fff"/>`) +
      (o.noBrow ? '' : `<path d="M51 ${c - 5} Q55 ${c - 7 + (o.bt || 0)} 59 ${c - 5}" stroke="${br}" stroke-width="1.3" fill="none"/><path d="M65 ${c - 5} Q69 ${c - 7 + (o.bt || 0)} 73 ${c - 5}" stroke="${br}" stroke-width="1.3" fill="none"/>`) +
      (!o.blush ? '' : `<ellipse cx="54" cy="${c + 7}" rx="3" ry="1.6" fill="#f08a8a" opacity=".5"/><ellipse cx="70" cy="${c + 7}" rx="3" ry="1.6" fill="#f08a8a" opacity=".5"/>`) +
      (o.mouth != null ? o.mouth : `<path d="M58 ${c + 12} Q62 ${c + 14.5} 66 ${c + 12}" stroke="#b04a4a" stroke-width="2" fill="none" stroke-linecap="round"/>`); };
  /* Arm als dicker Strich mit Hand */
  const arm = (d, col, w = 8, hx, hy, skin = '#e8bc96', cls = '') => `<g class="${cls}"><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round"/>${hx != null ? `<circle cx="${hx}" cy="${hy}" r="5" fill="${skin}"/>` : ''}</g>`;
  /* Kettenglieder entlang Punkten: abwechselnd Ring und Seitenglied, im Stil des Chainweaver-Angriffs */
  function chain(pts, s = 3, c = '#a8e4de', dk = '#163432'){
    let o = '', k = 0;
    for(let i = 0; i < pts.length - 1; i++){ const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / (s * 1.5))), a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI;
      for(let j = 0; j < n; j++){ const t = (j + .5) / n, x = (x0 + (x1 - x0) * t).toFixed(1), y = (y0 + (y1 - y0) * t).toFixed(1);
        o += k++ % 2 ? `<rect x="${(x - s * .9).toFixed(1)}" y="${(y - s * .25).toFixed(1)}" width="${(s * 1.8).toFixed(1)}" height="${(s * .5).toFixed(1)}" rx="${(s * .25).toFixed(1)}" transform="rotate(${a.toFixed(0)} ${x} ${y})" fill="${c}" stroke="${dk}" stroke-width="${(s * .28).toFixed(2)}"/>`
          : `<ellipse cx="${x}" cy="${y}" rx="${s}" ry="${(s * .62).toFixed(2)}" transform="rotate(${a.toFixed(0)} ${x} ${y})" fill="none" stroke="${dk}" stroke-width="${(s * .7).toFixed(2)}"/><ellipse cx="${x}" cy="${y}" rx="${s}" ry="${(s * .62).toFixed(2)}" transform="rotate(${a.toFixed(0)} ${x} ${y})" fill="none" stroke="${c}" stroke-width="${(s * .36).toFixed(2)}"/>`; } }
    return o; }
  function taper(p0, p1, p2, w0, w1 = .4, p3){
    const N = 14, L = [], R = [], pt = t => { if(p3){ const u = 1 - t; return [u*u*u*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t*t*t*p3[0], u*u*u*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t*t*t*p3[1]]; } const u = 1 - t; return [u*u*p0[0] + 2*u*t*p1[0] + t*t*p2[0], u*u*p0[1] + 2*u*t*p1[1] + t*t*p2[1]]; };
    for(let i = 0; i <= N; i++){ const t = i / N, [x, y] = pt(t), [x2, y2] = pt(Math.min(1, t + .01)), [x0, y0] = pt(Math.max(0, t - .01)), dx = x2 - x0, dy = y2 - y0, l = Math.hypot(dx, dy) || 1, w = (w0 * (1 - t) + w1 * t) / 2;
      L.push([x - dy / l * w, y + dx / l * w]); R.push([x + dy / l * w, y - dx / l * w]); }
    const f = a => a.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1));
    return 'M' + f(L).join(' L') + ' L' + f(R.reverse()).join(' L') + 'Z';
  }
  return {sv, lg, shadow, face, arm, chain, taper};
})();
function a3Part(h, sel, ox, oy){ const sp = AX.sp(h), svg = sp && sp.querySelector('svg'), g = svg && svg.querySelector(sel); if(g){ g.style.transformBox = 'view-box'; g.style.transformOrigin = `${ox}px ${oy}px`; } return g; }
function a3Pos(h, x, y){ const sp = AX.sp(h), svg = sp && sp.querySelector('svg'); if(!svg) return {dx:0, dy:0}; const vb = svg.viewBox.baseVal, b = AX.box(h); return {dx:((x - vb.x) / vb.width - .5) * b.w, dy:((y - vb.y) / vb.height - .5) * b.h}; }
