/* === 08.12. Gegnerbilder-Rework Teil 2: Granite Titan, Crystal Giant, Steam Dreadnought (+ Eisen-Fassung), Dust Djinn, Brood Worm,
   Sandworm Ravager, Dust Devil (Stil wie die neuen Steingolems/Pebble Golem/Dune Burrower, Regel 17b, Glanz sehr dezent 1b) ===
   Jeder Gegner einzeln abschaltbar: Eintrag in REWORK_1208B auf 0 -> altes Bild.
   Elites behalten Teilnamen (pv) und Anker (anc) für eliteatk.js/citadel_p3atk.js, Zustände (plates, light, p/vent) wie bisher.
   Normale Gegner: Gruppen ewf/ewb für enemyfx.js, Maßstab und Fliegen wie bisher. Eingehängt in ev2/c30.py direkt nach rework_1208.js. */
const REWORK_1208B = {juggernaut:1, dustdjinn:1, sandworm:1, dustdevil:1};
(() => {
const B = EBA, {pv, anc, OL, n, mix, lt, dk, lg, rg, glowG, defs, P, C, E, limb, shade, line, glow, svg, uid} = B;
/* Glanz sehr dezent (Regel 1b) */
const hl = (d, op = .4, w = 1.2) => `<path d="${d}" stroke="#fff" stroke-width="${w}" fill="none" opacity="${n(op * .5)}" stroke-linecap="round"/>`;
const seam = (d, col, hot, w = 2.2) => `<path d="${d}" stroke="${OL}" stroke-width="${n(w + 2.4)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
  + `<path d="${d}" stroke="${col}" stroke-width="${n(w + 4.4)}" fill="none" opacity=".2" stroke-linecap="round" stroke-linejoin="round"/>`
  + `<path d="${d}" stroke="${hot || lt(col, .5)}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;

/* =============================== Steam Dreadnought (Messing) / Iron Juggernaut (Eisen) ===============================
   Kesselkörper mit Nietbändern, Kuppelhelm mit Sehschlitz, Manometer (Druck 0–3, Nadel = Teil 'needle'), Schornstein mit Dampf,
   Kolbenarme (Hydraulikstange), Feuerrost glüht bei vollem Druck, Venting = Dampfwolken. Teile/Anker wie bisher. */
const PAL_J = {
  iron: {hi:'#c4cad6', m:'#7a8090', dd:'#363a46', pt:'#6a7080', ptd:'#24262e', tr:'#d8a040', trh:'#ffd88a', trd:'#8a5a14', rv:'#c8703a', id:'ij2'},
  brass:{hi:'#fff0b8', m:'#d8a040', dd:'#6a4418', pt:'#b8783a', ptd:'#4a2410', tr:'#d0703e', trh:'#f8b080', trd:'#6a2a10', rv:'#ffe8a0', id:'jb2', gear:1}};
const dread = (st = {}, Q = PAL_J.iron) => { const id = uid(Q.id, st), vent = st.vent, p = vent ? 0 : (st.p || 0), hot = p >= 3;
  const d = defs(lg(id + 'i', Q.hi, Q.m, false, Q.dd) + lg(id + 'iv', lt(Q.m, .2), mix(Q.m, Q.dd, .5)) + lg(id + 'p', lt(Q.pt, .2), Q.ptd, false) + lg(id + 'tr', Q.trh, Q.tr, true, Q.trd)
    + lg(id + 'rod', '#f4f6fa', '#8a909c', false) + rg(id + 'g', '#fffaf0', '#d8d0c0', .4, .35, .8) + glowG(id + 'hg', '#ff4a1a', .75) + glowG(id + 'vg', '#ff8a2a', .8) + rg(id + 'st', '#ffffff', '#c8ccd8', .4, .35, .8));
  const I = `url(#${id}i)`, IV = `url(#${id}iv)`, PP = `url(#${id}p)`, TR = `url(#${id}tr)`, ROD = `url(#${id}rod)`;
  const riv = pts => pts.map(([x, y]) => C(x, y, 1.9, Q.rv, 1) + C(x - .5, y - .5, .6, '#fff', 0, ' opacity=".5"')).join('');
  const band = (x0, x1, y, h, q = 0) => P(`M${x0} ${y} Q${(x0 + x1) / 2} ${y + q} ${x1} ${y} L${x1} ${y + h} Q${(x0 + x1) / 2} ${y + h + q} ${x0} ${y + h}Z`, TR, 1.8)
    + riv([...Array(Math.max(2, Math.round((x1 - x0) / 14)))].map((_, i, A) => [x0 + 6 + i * (x1 - x0 - 12) / (A.length - 1), y + h / 2 + q * .35 * (1 - Math.abs(i / (A.length - 1) * 2 - 1))]));
  const seamL = c => hot ? seam(c, '#ff5a2a', '#ffb060', 1.6) : line(c, Q.dd, 1.6, .8);
  const cloud = (x, y, r, op = .9) => [[0, 0, 1], [-r * .7, r * .2, .7], [r * .7, r * .15, .75], [0, -r * .5, .7]].map(([dx, dy, kk]) => C(x + dx, y + dy, r * kk, `url(#${id}st)`, 1.8, ` opacity="${op}"`)).join('');
  /* Schornstein */
  const chimney = P('M128 98 L131 60 L143 60 L146 98Z', PP, 2.2) + line('M137 62 V96', '#000', 1, .2) + band(129, 145, 74, 5) + P('M124 50 Q137 46 150 50 L148 60 Q137 57 126 60Z', TR, 2) + E(137, 50, 13, 3, Q.ptd, 1.4)
    + (vent ? '' : p ? cloud(140, 34 - p * 4, 6 + p * 3.5) : '');
  /* Beine: Oberschenkel-Kolben, Knieschraube, gepanzerter Unterschenkel, breiter Fuß */
  const leg = (x, back) => { const f = back ? IV : I;
    return P(`M${x - 12} 166 L${x + 12} 166 L${x + 10} 182 L${x - 10} 182Z`, PP, 2.2) + C(x, 182, 6, TR, 1.8) + C(x, 182, 2, Q.ptd, 0)
      + P(`M${x - 13} 184 Q${x} 180 ${x + 13} 184 L${x + 15} 198 L${x - 15} 198Z`, f, 2.2) + P(`M${x - 20} 198 Q${x - 18} 193 ${x - 10} 194 L${x + 12} 194 Q${x + 19} 194 ${x + 20} 199 L${x + 20} 207 L${x - 22} 207Z`, PP, 2.2)
      + riv([[x - 14, 202], [x, 202], [x + 14, 202]]) + line(`M${x - 9} 188 L${x + 9} 188`, Q.dd, 1.2, .6); };
  const legs = pv('legF', 71, 168, leg(70, 0)) + pv('legB', 114, 168, leg(116, 1));
  /* hinterer Arm */
  const backArm = C(140, 80, 11, PP, 2.2) + P('M138 84 L152 84 L160 118 L148 122Z', PP, 2.2) + C(154, 120, 7, TR, 1.8)
    + P('M146 124 L162 120 L170 132 L168 152 L146 156Z', IV, 2.2) + P('M144 152 L172 150 L174 164 Q160 170 146 166Z', PP, 2.2) + riv([[152, 130], [164, 128]]) + line('M156 126 L158 148', Q.dd, 1.2, .6);
  /* Kessel */
  const body = P('M50 68 Q48 64 56 64 L132 64 Q140 64 140 70 L148 144 Q150 166 128 172 L62 172 Q40 166 42 144Z', I, 2.8)
    + shade('M122 64 L132 64 Q140 64 140 70 L148 144 Q150 166 128 172 L114 172 Q132 150 130 104 Q128 80 122 64Z', Q.dd, .4)
    + shade('M50 68 Q48 64 56 64 L62 64 Q52 100 54 140 Q56 160 62 172 Q40 166 42 144Z', '#fff', .08)
    + band(48, 140, 76, 8, 4) + band(43, 148, 140, 9, 4)
    + seamL('M58 88 Q56 112 58 136 M132 88 Q136 112 134 136')
    /* Feuerrost unten mittig */
    + P('M76 152 L112 152 L110 166 L78 166Z', Q.ptd, 2) + [82, 90, 98, 106].map(x => `<rect x="${x - 1.6}" y="155" width="3.2" height="8" rx="1.4" fill="${hot ? '#ffb040' : '#140d0a'}"/>`).join('')
    + (hot ? glow(94, 160, 22, id + 'hg') : '') + riv([[54, 98], [54, 126], [136, 98], [138, 126]])
    + P('M118 92 Q128 88 130 98 L126 100 Q124 94 118 96Z', PP, 1.4) + hl('M52 92 Q50 112 52 132', .45, 1.3)
    + (hot ? glow(94, 150, 40, id + 'hg') : '');
  /* Manometer */
  const a = (-200 + p * 73) * Math.PI / 180, cs = (t, r) => [n(92 + Math.cos(t * Math.PI / 180) * r), n(106 + Math.sin(t * Math.PI / 180) * r)];
  const gauge = C(92, 106, 21, TR, 2.4) + riv([[92, 87], [109, 106], [92, 125], [75, 106]]) + C(92, 106, 15.5, `url(#${id}g)`, 1.8)
    + `<path d="M${cs(130, 12).join(' ')} A12 12 0 1 1 ${cs(50, 12).join(' ')}" stroke="#2a2a2a" stroke-width="1.1" fill="none"/>`
    + `<path d="M${cs(20, 12).join(' ')} A12 12 0 0 1 ${cs(50, 12).join(' ')}" stroke="#e8302a" stroke-width="3" fill="none"/>`
    + [0, 1, 2, 3].map(i => { const t = -200 + i * 73; return `<path d="M${cs(t, 10).join(' ')} L${cs(t, 13.4).join(' ')}" stroke="#2a2a2a" stroke-width="1.4"/>`; }).join('')
    + pv('needle', 92, 106, `<path d="M92 106 L${n(92 + Math.cos(a) * 12)} ${n(106 + Math.sin(a) * 12)}" stroke="#c8201a" stroke-width="2.4" stroke-linecap="round"/>`) + C(92, 106, 2.6, Q.ptd, 1) + hl('M78 100 Q81 93 88 91', .5, 1.1);
  /* Kuppelhelm */
  const head = P('M70 72 Q68 42 94 38 Q120 42 118 72Z', I, 2.6) + shade('M104 40 Q120 44 118 72 L106 72 Q110 54 104 40Z', Q.dd, .4)
    + P('M90 38 Q94 30 98 38 L98 66 L90 66Z', TR, 1.6) + P('M74 52 Q94 46 114 52 L114 64 Q94 60 74 64Z', '#1a1a1e', 2) + glow(92, 58, 14, id + 'vg')
    + `<path d="M78 57 Q94 53 110 57" stroke="${vent ? '#ff3a1a' : '#ff9a2a'}" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M82 56.4 Q94 53.6 106 56.4" stroke="#ffe0a0" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".8"/>`
    + riv([[76, 68], [112, 68], [80, 46], [108, 46]]) + hl('M76 50 Q80 44 87 42', .4, 1.1);
  /* vorderer Kolbenarm mit Hammerfaust */
  const frontArm = C(46, 80, 13, PP, 2.4) + P('M34 74 Q46 62 58 74 L56 84 Q46 78 36 84Z', TR, 1.8)
    + P('M38 88 L50 86 L42 116 L30 114Z', PP, 2.2) + `<path d="M44 92 L33 120" stroke="${OL}" stroke-width="6" stroke-linecap="round"/><path d="M44 92 L33 120" stroke="${ROD}" stroke-width="3.2" stroke-linecap="round"/>`
    + C(34, 116, 7, TR, 1.8) + C(34, 116, 2.2, Q.ptd, 0)
    + P('M10 126 Q10 122 16 122 L40 122 Q46 122 46 128 L46 160 Q46 166 40 166 L16 166 Q10 166 10 160Z', I, 2.6) + shade('M34 122 L40 122 Q46 122 46 128 L46 160 Q46 166 40 166 L34 166Z', Q.dd, .4)
    + band(10, 46, 132, 6) + line('M10 150 L46 150 M10 158 L46 158', Q.dd, 1.3, .7) + P('M6 140 L10 140 L10 160 L6 160Z', PP, 1.6) + riv([[16, 156], [40, 156]]) + hl('M14 140 L14 160', .45, 1.2);
  const steam = vent ? cloud(140, 30, 18, .95) + cloud(30, 186, 14, .85) + cloud(160, 176, 13, .85) + cloud(96, 22, 12, .8) + glow(94, 110, 46, id + 'hg') : '';
  const emblem = Q.gear && EBA.cit ? EBA.cit.gear(124, 120, 8, 10, Q.tr, {th:2.6, hole:Q.ptd}) : '';
  /* Dampfleitung vom Kessel zum Schornstein */
  const pipe = `<path d="M128 70 Q132 58 134 52" stroke="${OL}" stroke-width="7" fill="none"/><path d="M128 70 Q132 58 134 52" stroke="${Q.pt}" stroke-width="4" fill="none"/>`;
  return svg(184, 216, d + B.shadow(92, 206, 76, 7) + pv('chim', 137, 96, chimney + anc('chim', 137, 48)) + pv('back', 136, 80, backArm) + legs + pipe + body + gauge + emblem
    + pv('head', 94, 70, head) + pv('arm', 46, 80, frontArm + anc('fist', 25, 146)) + steam);
};

/* ====================================================================== normale Gegner (EA2, Format 124×162, Boden y≈146) */
const A = EA2, {lum} = A;
const AP = A.P, AC = A.C, AE = A.E;
/* Ring-Segment (Wurm): Ellipse mit Rückenplatte oben, Bauchfalte unten */
const lump = (cx, cy, rx, ry, rot = 0) => `M${n(cx - rx)} ${n(cy)} Q${n(cx - rx)} ${n(cy - ry)} ${n(cx)} ${n(cy - ry)} Q${n(cx + rx)} ${n(cy - ry)} ${n(cx + rx)} ${n(cy)} Q${n(cx + rx)} ${n(cy + ry)} ${n(cx)} ${n(cy + ry)} Q${n(cx - rx)} ${n(cy + ry)} ${n(cx - rx)} ${n(cy)}Z`;
const seg = (x, y, r, rot, f, pl, belly, rib) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)})">${AP(lump(0, 0, r, r * .74), f, 2.2)}`
  + `${AP(`M${n(-r * .92)} ${n(-r * .18)} Q0 ${n(-r * 1.02)} ${n(r * .92)} ${n(-r * .18)} Q${n(r * .55)} ${n(r * .06)} 0 ${n(r * .02)} Q${n(-r * .55)} ${n(r * .06)} ${n(-r * .92)} ${n(-r * .18)}Z`, pl, 1.6)}`
  + `${A.line(`M${n(-r * .7)} ${n(r * .28)} Q0 ${n(r * .62)} ${n(r * .7)} ${n(r * .28)}`, belly, 2.2, .7)}${A.line(`M${n(-r * .6)} ${n(-r * .34)} Q0 ${n(-r * .8)} ${n(r * .6)} ${n(-r * .34)}`, rib, 1.2, .55)}</g>`;
const sandMound = (cx = 60, rx = 52) => AE(cx, 140, rx, 10, 'url(#ea2Sand)', 2) + A.line(`M${cx - 46} 138 Q${cx - 30} 128 ${cx - 14} 136 M${cx + 14} 136 Q${cx + 30} 126 ${cx + 46} 138`, '#f2d498', 2.6)
  + A.line(`M${cx - 38} 144 Q${cx - 24} 140 ${cx - 12} 143 M${cx + 10} 143 Q${cx + 24} 140 ${cx + 36} 144`, '#a07a42', 1.2, .6)
  + [[cx - 38, 142], [cx + 36, 141], [cx - 24, 145], [cx + 26, 145]].map(([x, y]) => AC(x, y, 1.4, '#8a6a3a', 0)).join('');
/* Rundmaul: Lippenring, Zahnringe, Schlund (Gruppe ewf, Drehpunkt Hals) */
const maw = (x, y, r, rot, lip, lipD, rings, o = {}) => { let s = `<g transform="translate(${n(x)} ${n(y)}) rotate(${rot})">`;
  s += AE(0, 0, r * .86, r, lip, 2.6) + AE(-r * .08, 0, r * .66, r * .8, lipD, 1.4) + AE(-r * .12, 0, r * .5, r * .62, '#2a0808', 1.2) + AE(-r * .14, 0, r * .24, r * .3, '#100202', 0);
  rings.forEach(([rr, k, len, col], j) => { for(let i = 0; i < k; i++){ const t = i / k * Math.PI * 2 + j * .3, cx = -r * .1 + Math.cos(t) * r * rr * .82, cy = Math.sin(t) * r * rr, ix = -r * .12 - Math.cos(t) * .1, iy = 0;
    const dx = ix - cx, dy = iy - cy, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, w = r * .09 * (o.tw || 1);
    s += `<path d="M${n(cx - uy * w)} ${n(cy + ux * w)} L${n(cx + ux * len * r)} ${n(cy + uy * len * r)} L${n(cx + uy * w)} ${n(cy - ux * w)}Z" fill="${col}" stroke="${OL}" stroke-width=".8" stroke-linejoin="round"/>`; } });
  s += A.line(`M${n(-r * .7)} ${n(-r * .55)} Q${n(-r * .2)} ${n(-r * 1.02)} ${n(r * .45)} ${n(-r * .8)}`, '#fff', 1.1, .2) + (o.x || '') + '</g>'; return s; };

/* ---------- Sandworm Ravager (Berserker): großer Panzerwurm, dunkelrote Rückenplatten mit Hakenstacheln, Narben,
   aufgerissenes Rundmaul mit drei Zahnringen, bricht mit Sandfontäne aus ---------- */
EA2_BODY.rw_sandworm = Pl => { const id = Pl.id, M = Pl.m, Dk = Pl.d, RB = Pl.a2;
  const d = A.defs(A.lg(id + 'sg', lt(M, .18), mix(M, Dk, .5), false) + A.lg(id + 'pl', lt(RB, .32), mix(RB, '#000', .35), true) + A.lg('ea2Sand', '#e8c07a', '#b88a4a')
    + A.rg(id + 'lip', lt(M, .2), mix(M, Dk, .45), .4, .35, .9));
  const SG = `url(#${id}sg)`, PLt = `url(#${id}pl)`;
  const segs = [[84, 126, 22, -6], [88, 105, 21, -14], [81, 85, 20, -28], [68, 69, 18.5, -42], [52, 57, 17, -54]];
  const spike = (x, y, a, l) => { const t = a * Math.PI / 180; return AP(`M${n(x - Math.sin(t) * 3.6)} ${n(y + Math.cos(t) * 3.6)} Q${n(x + Math.cos(t) * l * .7)} ${n(y + Math.sin(t) * l * .7)} ${n(x + Math.cos(t + .5) * l)} ${n(y + Math.sin(t + .5) * l)} Q${n(x + Math.cos(t) * l * .4)} ${n(y + Math.sin(t) * l * .4)} ${n(x + Math.sin(t) * 3.6)} ${n(y - Math.cos(t) * 3.6)}Z`, '#f2e2c0', 1.3); };
  const spikes = spike(100, 124, -10, 12) + spike(102, 104, -30, 13) + spike(95, 84, -50, 13) + spike(82, 66, -70, 12) + spike(66, 52, -90, 10);
  const body = segs.map(([x, y, r, rot]) => seg(x, y, r, rot, SG, PLt, mix(M, Dk, .55), '#fff')).join('')
    + A.line('M76 120 l10 -6 M80 100 l8 -4 l3 4', mix(RB, '#000', .4), 1.4, .8) + A.hl('M70 132 Q72 116 70 104', .3, 1.2);
  const spray = [[104, 126, 4], [112, 118, 3], [116, 130, 2.6], [98, 116, 2.2], [24, 128, 3], [18, 118, 2.2], [30, 116, 1.8]].map(([x, y, r]) => AC(x, y, r, '#e8c88a', 1.2)).join('')
    + A.line('M98 128 Q106 114 118 108 M28 132 Q22 120 14 114', '#f2d498', 1.6, .8);
  const head = maw(38, 42, 20, -36, `url(#${id}lip)`, mix(RB, '#000', .15), [[.96, 10, .36, '#f2ead8'], [.7, 8, .32, '#e8dcc0'], [.44, 6, .26, '#d8c8a8']])
    + A.line('M30 62 q-2 6 0 10', '#e8e0d0', 1.6, .7) + AC(30, 74, 1.6, '#e8e0d0', 0, ' opacity=".7"');
  return {svg:`${d}${A.shadow(66, 52)}${spray}${body}${spikes}${sandMound(64, 56)}${A.grp('ewf', head, [54, 60])}`,
    f:[30, 80], b:[96, 90], h:[44, 8], noHands:1, pf:[54, 60]}; };

/* ---------- Dust Djinn (Warlock): blauer Dschinn mit Turban (Wickelfalten, Juwel, Feder), offene Goldweste, Schärpe,
   Ohrring, Bart; Unterleib als wirbelnder Rauch-/Sandschweif; vordere Hand formt eine Sandkugel ---------- */
EA2_BODY.rw_dustdjinn = Pl => { const id = Pl.id, M = Pl.m, Dk = Pl.d, GO = Pl.a, SA = '#e8d0a0';
  const d = A.defs(A.lg(id + 'bd', lt(M, .26), mix(M, Dk, .35), false) + A.rg(id + 'hd', lt(M, .32), mix(M, Dk, .25), .4, .32, .8) + A.lg(id + 'tl', lt(M, .1), '#e8d8b8') + A.lg(id + 'tl2', mix(M, Dk, .25), mix(SA, M, .4))
    + A.lg(id + 'tb', '#ffffff', '#c8ccd8') + A.lg(id + 'vs', lt(Dk, .2), mix(Dk, '#000', .3), false) + A.lg(id + 'go', '#ffe48a', '#b8861e') + A.rg(id + 'orb', '#fff4d0', '#c89a4a', .4, .35, .8));
  const G = `url(#${id}go)`;
  /* Rauchschweif mit Spirale */
  const tail = AP('M44 94 Q30 112 46 124 Q60 134 50 142 Q46 146 54 147 Q76 144 74 130 Q72 118 64 112 Q78 106 76 94Z', `url(#${id}tl)`, 2.2, ' fill-opacity=".95"')
    + AP('M52 104 Q42 114 52 122 Q60 128 56 136 Q66 130 62 122 Q56 114 64 106Z', `url(#${id}tl2)`, 1.2, ' opacity=".7"')
    + A.line('M48 116 Q58 122 66 118 M54 132 Q62 136 68 130', '#fff', 1, .35) + A.line('M70 100 Q80 110 72 122', SA, 1.6, .7)
    + [[36, 120, 1.6], [80, 116, 1.3], [40, 136, 1.2], [76, 138, 1.5], [84, 128, 1]].map(([x, y, r]) => AC(x, y, r, SA, .8)).join('');
  /* Torso (V-Form, Brust, Bauch) + offene Weste + Schärpe */
  const torso = AP('M40 58 Q46 50 60 49 Q74 50 80 58 Q84 74 76 96 Q60 100 44 96 Q36 74 40 58Z', `url(#${id}bd)`, 2.2)
    + A.line('M50 66 Q55 70 60 67 Q65 70 70 66 M56 78 H64 M56 86 H64', mix(M, Dk, .5), 1.2, .7)
    + AP('M40 58 Q46 50 54 50 Q52 72 54 96 Q48 96 44 96 Q36 74 40 58Z', `url(#${id}vs)`, 1.8) + AP('M80 58 Q74 50 66 50 Q68 72 66 96 Q72 96 76 96 Q84 74 80 58Z', `url(#${id}vs)`, 1.8)
    + A.line('M54 51 Q52 72 54 95 M66 51 Q68 72 66 95', GO, 1.8) + [[47, 64], [48, 80], [73, 64], [72, 80]].map(([x, y]) => AC(x, y, 1.2, GO, .8)).join('')
    + AP('M42 92 Q60 98 78 92 L78 100 Q60 106 42 100Z', '#c8304a', 1.8) + AC(60, 99, 3, G, 1.2) + AC(60, 99, 1.2, '#3ad8c8', 0)
    + AP('M70 101 Q76 108 82 112 L78 114 Q72 110 68 104Z', '#a82a40', 1.3) + A.hl('M45 64 Q44 76 46 86', .35, 1.1);
  /* Arme: vorn erhoben mit Sandkugel, hinten angewinkelt (Faust an der Hüfte) */
  const bracer = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})">${AP('M-5 -3 H5 V3 H-5Z', G, 1.3)}${A.line('M-5 0 H5', '#8a5a10', .8, .7)}</g>`;
  const front = A.limb('M44 58 Q32 64 28 76', 9, lt(M, .18)) + A.limb('M28 76 Q24 70 22 64', 8, lt(M, .12)) + bracer(25, 70, 70)
    + `<circle cx="18" cy="56" r="12" fill="${SA}" opacity=".2"/>` + AC(18, 56, 7.4, `url(#${id}orb)`, 1.6) + A.line('M13 54 Q18 49 23 54 Q18 61 13 56', '#8a5a2a', 1, .7) + A.hl('M14 53 Q15 50 18 49.6', .6, 1)
    + AP('M17 63 Q14 66 18 68 Q24 68 26 64 Q24 61 20 62Z', lt(M, .12), 1.4);
  const back = A.limb('M76 58 Q92 64 94 78', 9, mix(M, Dk, .3)) + A.limb('M94 78 Q90 88 80 90', 8, mix(M, Dk, .35)) + bracer(90, 84, -40) + AC(80, 90, 4.6, mix(M, Dk, .3), 1.5);
  /* Kopf: spitze Ohren, Leuchtaugen, Nase mittig zwischen den Augen, Bart, Turban */
  const head = AP('M43 34 L36 30 L44 40Z', mix(M, Dk, .15), 1.4) + AP('M77 34 L84 30 L76 40Z', mix(M, Dk, .3), 1.4)
    + AC(60, 36, 16, `url(#${id}hd)`, 2.2) + AE(78, 38, 1.8, 2.6, G, 1)
    + A.glowEye(53, 36, 3.4, 2.4, Pl.e, 8) + A.glowEye(67, 36, 3.4, 2.4, Pl.e, -8)
    + `<path d="M47 30.4 L57 33.4 M73 30.4 L63 33.4" stroke="${OL}" stroke-width="2.2" stroke-linecap="round"/>`
    + AP('M60 35 L62.6 42 Q60 43.6 57.6 42Z', mix(M, Dk, .2), 1.2)
    + AP('M51 45 Q56 43 60 45 Q64 43 69 45 Q66 47 60 46.4 Q54 47 51 45Z', Dk, 1.2) + A.line('M55 48.6 Q60 50.6 65 48.6', OL, 1.6)
    + AP('M56 51 Q60 52 64 51 L60 60Z', Dk, 1.2)
    + AP('M42 32 Q38 12 60 9 Q82 12 78 32 Q70 26 60 27 Q50 26 42 32Z', `url(#${id}tb)`, 2.2)
    + A.line('M44 26 Q56 18 76 24 M46 20 Q60 12 74 18 M43 30 Q58 22 77 28', '#a8b0c0', 1.2, .75)
    + AP('M60 14 l-4 6 l4 5 l4 -5Z', '#d8304a', 1.3) + AC(60, 20, 2.6, G, 1) + A.hl('M58.6 17 l1.6 -1.6', .7, .8)
    + AP('M62 14 Q66 2 76 0 Q70 6 68 14Z', '#ffffff', 1.3) + A.line('M64 13 Q68 6 74 2', '#a8b0c0', .8, .8)
    + A.hl('M46 22 Q50 16 56 14', .45, 1.1);
  return {svg:`${d}${A.shadow(60, 20)}${A.grp('ewb', back, [76, 58])}${tail}${torso}${head}${A.grp('ewf', front, [44, 58])}`,
    f:[22, 66], b:[90, 84], h:[60, 4], fly:1, pf:[44, 58], pb:[76, 58]}; };

/* ---------- Dust Devil (Mage): verdrehter Sandtrichter aus versetzten Windbändern, Sturmauge oben, wütendes Gesicht mit Nase,
   kreisende Kiesel und Splitter, Fuß wirbelt Staub am Boden auf ---------- */
EA2_BODY.rw_dustdevil = Pl => { const id = Pl.id, M = Pl.m, Dk = Pl.d, AA = Pl.a, A2 = Pl.a2;
  const d = A.defs(A.lg(id + 'm', lt(M, .28), mix(M, Dk, .35), false) + A.lg(id + 'a', lt(AA, .22), mix(AA, Dk, .3), false) + A.lg(id + 'dk', mix(M, Dk, .3), mix(M, Dk, .6), false) + A.rg(id + 'eye', mix(Dk, '#000', .2), mix(M, Dk, .4), .5, .5, .7));
  /* Bänder von oben nach unten: [Mitte x, y, Halbbreite, Dicke] – Mitte pendelt (Verdrehung) */
  const BAND = [[60, 30, 44, 14], [57, 48, 40, 13], [63, 65, 34, 12], [58, 81, 28, 11], [63, 96, 22, 10], [58, 110, 16, 9], [62, 122, 11, 8], [59, 132, 7, 7]];
  const band = ([cx, y, w, t], i) => { const tilt = i % 2 ? 3 : -3, f = `url(#${id}${i % 3 === 1 ? 'a' : 'm'})`;
    return AP(`M${n(cx - w)} ${n(y - tilt)} Q${n(cx - w * .5)} ${n(y - t * .95)} ${n(cx)} ${n(y - t * .7)} Q${n(cx + w * .6)} ${n(y - t * .6 + tilt)} ${n(cx + w)} ${n(y + tilt)} Q${n(cx + w * .4)} ${n(y + t * .7)} ${n(cx - w * .2)} ${n(y + t * .55)} Q${n(cx - w * .8)} ${n(y + t * .35)} ${n(cx - w)} ${n(y - tilt)}Z`, f, 1.9)
      + A.line(`M${n(cx - w * .7)} ${n(y + 1)} Q${n(cx)} ${n(y + t * .35)} ${n(cx + w * .7)} ${n(y + 1 + tilt)}`, mix(M, Dk, .55), 1.1, .6)
      + A.line(`M${n(cx - w * .8)} ${n(y - t * .25)} Q${n(cx - w * .3)} ${n(y - t * .7)} ${n(cx + w * .1)} ${n(y - t * .55)}`, '#fff', 1, .2)
      + `<path d="M${n(cx + w * .35)} ${n(y - t * .55 + tilt * .5)} Q${n(cx + w * .85)} ${n(y)} ${n(cx + w * .5)} ${n(y + t * .55)} Q${n(cx + w)} ${n(y + tilt)} ${n(cx + w * .6)} ${n(y - t * .6 + tilt)}Z" fill="${Dk}" opacity=".22"/>`; };
  const top = AP('M16 28 Q20 16 60 15 Q100 16 104 28 Q96 38 60 38 Q24 38 16 28Z', `url(#${id}m)`, 2) + AE(60, 25, 30, 7, `url(#${id}eye)`, 1.4)
    + A.line('M38 24 Q50 30 66 27 Q76 25 74 22 M46 26 Q58 22 70 25', lt(M, .3), 1.1, .7) + A.hl('M24 24 Q36 18 50 17', .4, 1.1);
  const funnel = AP('M18 30 Q22 60 36 84 Q46 104 52 122 Q55 132 58 138 L62 138 Q66 130 70 120 Q78 100 88 82 Q100 58 102 30 Q60 40 18 30Z', `url(#${id}dk)`, 2.2)
    + A.line('M30 56 Q44 92 56 128 M90 56 Q78 94 66 126', mix(M, Dk, .7), 1.2, .5);
  const bands = funnel + BAND.slice(1).reverse().map((b, j) => band(b, BAND.length - 1 - j)).join('') + top;
  /* Gesicht auf dem 3. Band: Augen, Brauen, Nase mittig, aufgerissener Mund */
  const ec = lum(Pl.e) < .3 ? '#fff6d8' : Pl.e;
  const face = A.eye(51, 52, 4.4, ec, -1) + A.eye(69, 52, 4.4, ec, 1) + AP('M60 51 L62.6 59 Q60 60.4 57.4 59Z', mix(M, Dk, .25), 1.2)
    + AP('M51 66 Q60 61 69 66 Q66 74 60 74 Q54 74 51 66Z', '#2a1a0a', 1.6) + AP('M53 66.4 Q60 63 67 66.4 L65 68 L62 66.6 L60 68.4 L58 66.6 L55 68Z', '#f2ead8', .8)
    + [[57, 71], [62, 70.4]].map(([x, y]) => AC(x, y, 1, A2, 0)).join('');
  /* Windschlieren und kreisende Brocken */
  const streak = (dd, c = A2) => A.limb(dd, 2, c);
  const streaks = streak('M24 36 Q8 50 22 64') + streak('M96 42 Q112 56 98 70') + streak('M34 88 Q20 98 30 112', lt(A2, .2)) + streak('M88 96 Q102 104 90 116', lt(A2, .2));
  const pebble = (x, y, r, c) => AP(`M${n(x - r)} ${n(y)} Q${n(x - r)} ${n(y - r)} ${n(x)} ${n(y - r * .9)} Q${n(x + r)} ${n(y - r * .8)} ${n(x + r * .9)} ${n(y + r * .2)} Q${n(x + r * .5)} ${n(y + r)} ${n(x - r * .2)} ${n(y + r * .8)} Q${n(x - r)} ${n(y + r * .6)} ${n(x - r)} ${n(y)}Z`, c, 1.2);
  const debris = pebble(12, 48, 3.4, '#a8845a') + pebble(108, 60, 3, '#8a6a42') + pebble(18, 100, 2.6, '#c8a870') + pebble(104, 92, 2.4, '#a8845a')
    + AP('M98 30 l6 -3 l1 3 l-5 3Z', '#6a8a3a', 1) + AP('M14 76 l4 -5 l2 2 l-3 5Z', '#d8c8a0', .9)
    + [[16, 40], [104, 36], [24, 94], [96, 86], [10, 70], [110, 76], [30, 122], [90, 118], [40, 140], [82, 138]].map(([x, y], i) => AC(x, y, 1 + (i % 3) * .5, i % 2 ? AA : A2, .7)).join('');
  const foot = AP('M54 136 Q58 142 59.6 147 Q61.4 142 66 136 Q60 139 54 136Z', `url(#${id}dk)`, 1.6) + AE(60, 145, 18, 3.6, AA, 1.4, ' fill-opacity=".9"')
    + A.line('M44 143 Q52 139 60 140.6 M66 141 Q72 139.6 76 142', mix(M, Dk, .4), 1.1, .7)
    + [[38, 141, 1.8], [82, 140, 1.6], [42, 135, 1.2], [79, 134, 1.3], [32, 137, 1]].map(([x, y, r]) => AC(x, y, r, A2, .8)).join('');
  return {svg:`${d}${A.shadow(60, 24)}${foot}${bands}${streaks}${debris}${face}`, f:[26, 62], b:[94, 66], h:[60, 12]}; };

/* ---------- Einschalten ---------- */
if(REWORK_1208B.juggernaut){ EBA_ART.juggernaut = st => dread(st, PAL_J.iron); EBA_ART.juggernautBrass = st => dread(st, PAL_J.brass); }
EA2_BODY_FLY.rw_dustdjinn = 1;
for(const k of ['dustdjinn','sandworm','dustdevil']) if(REWORK_1208B[k] && EA2_BODY['rw_' + k]) EA2_ART_FIX[k] = {...(EA2_ART_FIX[k] || {}), body:'rw_' + k};
})();
