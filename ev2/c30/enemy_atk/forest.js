/* ENEMY_ATK Wald: Zerlegung der 16 Figuren (RIG) und die Nahkampf-Züge; Fernkampf und Zauber stehen in forest_cast.js. Koordinaten = viewBox der Figur (Boden y 146, Blick nach links). */
(() => {
const {RIG, CLIP, cl, lerp} = ENATK, X = ENFX;
const q = s => v => [v.querySelector(s)], qq = (s, ...i) => v => { const g = v.querySelector(s); return g ? i.map(k => g.children[k]) : []; };
const LEAF = ['#7ac04a', '#4f8f2e', '#9ad25a'], WOOD = ['#a9713c', '#7a4a24', '#d6a066'];
/* Heimweg: ab t zurück in Ruhe bis e; kleiner Sprung nach hinten */
const back = (t = 215, e = 440) => ({go:[[t, 1], [e, 0, 'io']], hop:[[t, 0], [(t + e) / 2, 13, 'o'], [e, 0, 'q']]});
const J = (...a) => { const o = {}; for(const x of a) for(const k in x) o[k] = o[k] ? o[k].concat(x[k]) : x[k]; return o; };

/* ================= Oakshield Sapling: dreht sich um den Stamm und schlägt mit der Astkeule zu ================= */
RIG.oakshield = {n:48, sh:'2', o:[63, 146], p:{armB:{i:'0,6', o:[80, 88]}, crown:{i:'22-45', o:[63, 66]}, armF:{i:'46-47', o:[46, 92]}}};
CLIP.oakshield = {single:{D:470, reach:['armB', 106, 46], tr:J({
    r:[[-200, 0], [-60, 7, 'o'], [0, 8], [70, -6], [130, -13, 'i'], [185, -14], [300, 0]], sy:[[-200, 1], [-70, .93, 'o'], [0, .94], [50, 1.05, 'o'], [130, .96], [180, .97], [260, 1]], sx:[[-200, 1], [-70, 1.04, 'o'], [0, 1.04], [60, 1], [130, 1.03], [260, 1]],
    x:[[-200, 0], [-60, 6, 'o'], [0, 7], [60, 0], [470, 0]], fl:[[10, 1], [62, -1, 'io'], [250, -1], [330, 1, 'io']],
    'armB.r':[[-200, 0], [-60, 22, 'o'], [0, 26], [55, -34, 'io'], [130, 54, 'q'], [180, 78, 'o'], [240, 74], [380, 0]], 'crown.r':[[-200, 0], [-60, -5, 'o'], [0, -5], [70, 7, 'o'], [140, -9], [200, 5], [270, -2], [360, 0]], 'crown.y':[[80, 0], [140, 3], [190, -1], [260, 0]],
    'armF.r':[[-200, 0], [-60, -10, 'o'], [0, -10], [90, 12], [200, 8], [380, 0]], go:[[0, 0], [80, 1, 'io']], hop:[[0, 0], [42, 17, 'o'], [84, 0, 'q']]}, back(220, 455)),
  fx(c){ X.rush(c); X.trail(c, {part:'armB', a:[92, 74], b:[111, 36], t0:80, t1:142, col:'#e8c890', core:'#fff4d6'}); const p = c.R; X.dust(p.r.x + p.r.w * .6, p.r.y + p.r.h * .97, c.z, {dir:1, n:2}); X.dust(p.r.x + p.r.w * .5 + p.G[0], p.r.y + p.r.h * .97 + p.G[1], c.z, {n:4, delay:92}); },
  hit(c, b){ const [x, y] = c.pt('armB', 106, 46); X.flash(x, y, 1.25 * c.s, '#f2b84a'); X.debris(x, y, {z:c.s, n:6, sh:'splinter', col:WOOD, dir:205, spread:120, v:62}); X.debris(x, y - 6 * c.z, {z:c.s, n:4, sh:'leaf', col:LEAF, dir:240, spread:120, v:48, g:60, life:620}); }}};

/* ================= Thornhide Bush: scharrt, senkt den Kopf und rammt mit dem Dornenschild ================= */
RIG.thornhide = {n:59, o:[64, 146], p:{legF:{i:'13-14', o:[42, 124], up:null}, legB:{i:'15-16', o:[86, 124], up:null}, spk:{i:'2-12', o:[62, 90]}, armF:{i:'57-58', o:[44, 104]}}};
CLIP.thornhide = {single:{D:460, reach:['armF', -3, 119], tr:J({
    x:[[-200, 0], [-60, 9, 'o'], [0, 10], [60, 0]], r:[[-200, 0], [-70, 5, 'o'], [0, 6], [80, -10], [130, -13], [170, -6, 'o'], [230, 2], [320, 0]], sy:[[-200, 1], [-60, .88, 'o'], [0, .87], [60, 1.04, 'o'], [118, 1], [138, .97], [200, 1.03], [280, 1]], sx:[[-200, 1], [-60, 1.05, 'o'], [0, 1.06], [60, .98], [118, 1.02], [140, .88, 'o'], [200, 1.04], [280, 1]],
    'legF.r':[[-200, 0], [-150, 24, 'o'], [-100, -4], [-50, 22, 'o'], [0, 2], [40, -26], [80, 22], [118, -14], [200, 0]], 'legB.r':[[0, 0], [40, 24], [80, -24], [118, 16], [200, 0]],
    'spk.sx':[[-200, 1], [-50, 1.03, 'o'], [60, 1], [136, 1.05, 'o'], [240, 1]], 'spk.sy':[[-200, 1], [-50, 1.04, 'o'], [60, 1], [136, 1.06, 'o'], [240, 1]],
    'armF.x':[[-200, 0], [-50, 7, 'o'], [0, 8], [90, -4], [128, -13, 'q'], [150, -6, 'o'], [260, 0]], 'armF.y':[[0, 0], [128, -15, 'q'], [180, -10], [280, 0]], 'armF.r':[[-200, 0], [-50, -8, 'o'], [0, -8], [128, 6], [260, 0]], go:[[0, 0], [126, 1, 'q']], hop:[[0, 0], [30, 5], [60, 0], [92, 5], [122, 0]]}, back(205, 440)),
  pre(c){ const r = c.R.r, z = c.z; [40, 140].forEach(d => X.dust(r.x + r.w * .36, r.y + r.h * .97, z * .8, {dir:1, n:2, delay:d})); },
  fx(c){ X.rush(c, {y:[.5, .68, .84]}); const r = c.R.r; X.dust(r.x + r.w * .7, r.y + r.h * .97, c.z, {dir:1, n:3}); X.dust(r.x + r.w * .8 + c.R.G[0] * .6, r.y + r.h * .97 + c.R.G[1] * .6, c.z, {dir:1, n:3, delay:75}); },
  hit(c, b){ const [x, y] = c.pt('armF', 2, 119); X.flash(x, y, 1.3 * c.s, '#e8d88a', {k:10}); X.debris(x, y, {z:c.s, n:6, sh:'spine', col:['#e8d0a0', '#fdf2cc'], dir:215, spread:150, v:66, aim:1, g:40}); X.debris(x, y, {z:c.s, n:4, sh:'leaf', col:LEAF, dir:290, spread:120, v:46, g:60, life:600}); }}};

/* ================= Briar Brute: Axt über den Kopf, dann mit dem ganzen Gewicht herunter ================= */
RIG.briarbrute = {n:38, o:[62, 146], p:{armB:{i:'8', o:[92, 70]}, legs:{i:'9-13', o:[62, 120], up:null}, head:{i:'35', o:[62, 84]}, armF:{i:'36-37', o:[38, 70]}}, sub:{wpn:{pick:q('[data-ea=armF] .eww'), o:[25, 98]}}};
const axeUp = {'armF.r':[[-200, 0], [-55, 138, 'o'], [0, 146]], 'wpn.r':[[-200, 0], [-55, -100, 'o'], [0, -98]]};
CLIP.briarbrute = {
  single:{D:500, reach:['wpn', -12, 66], tr:J(axeUp, {
    x:[[-200, 0], [-50, 7, 'o'], [0, 8], [70, 0]], r:[[-200, 0], [-50, 8, 'o'], [0, 10], [70, 2], [130, -14, 'i'], [190, -15], [320, 0]], sy:[[-200, 1], [-90, .95], [-20, 1.03, 'o'], [60, 1.06], [130, .93, 'q'], [190, .95], [290, 1]], sx:[[60, 1], [130, 1.05], [190, 1.04], [290, 1]],
    'armF.r':[[62, 150], [130, 68, 'q'], [178, 34, 'o'], [235, 30], [400, 0]], 'wpn.r':[[62, -88], [130, -82, 'io'], [178, -78, 'o'], [235, -92], [400, 0]], 'armB.r':[[-200, 0], [-50, -20, 'o'], [0, -22], [130, 26], [190, 28], [360, 0]], 'head.y':[[-50, 0], [0, -2], [130, 4], [200, 3], [300, 0]], 'head.r':[[-200, 0], [0, 6], [130, -8], [300, 0]],
    go:[[0, 0], [88, 1, 'io']], hop:[[0, 0], [48, 12, 'o'], [100, 0, 'q']]}, back(235, 480)),
  fx(c){ X.rush(c); X.trail(c, {part:'wpn', a:[12, 82], b:[-13, 52], t0:78, t1:142, w:.5, col:'#d6e0ee', fade:170}); const r = c.R.r; X.dust(r.x + r.w * .6, r.y + r.h * .97, c.z, {dir:1, n:3}); X.dust(r.x + r.w * .5 + c.R.G[0], r.y + r.h * .97 + c.R.G[1], c.z * 1.15, {n:4, delay:100}); },
  hit(c, b){ const [x, y] = c.pt('wpn', -12, 66); X.cut(b.cx + 4 * c.z, b.cy - 6 * c.z, 1.25 * c.s, 118, '#ff6a52', {delay:0}); X.flash(x, y, 1.05 * c.s, '#ff8a5a'); X.debris(x, y, {z:c.s, n:5, sh:'scrap', col:['#c8303a', '#8a1c28', '#e8e0d0'], dir:200, spread:110, v:64}); X.debris(x, y, {z:c.s, n:3, sh:'spine', col:'#c83a3a', dir:250, spread:90, v:50, aim:1}); }}};

const {P, S, F} = X, KO = '#140d0a', circ = (x, y, r, f, w = 1.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${w ? ` stroke="${KO}" stroke-width="${w}"` : ''}/>`;


{ /* Frenzy: Axthieb, dann dreht er sich hinein und die linke Pranke schlägt nach; War Cry: Brüllen */
  const A = CLIP.briarbrute.single, hold = {go:[[0, 0], [80, 1, 'io'], [420, 1], [600, 0, 'io']], hop:[[0, 0], [42, 14, 'o'], [84, 0, 'q'], [420, 0], [510, 12, 'o'], [600, 0, 'q']]};
  const f1 = {...A, D:610, tr:{...A.tr, ...hold}};
  const f2 = {D:520, reach:['armB', 107, 108], tr:J({fl:[[0, 1], [58, -1, 'io'], [270, -1], [350, 1, 'io']], 'armB.r':[[0, 0], [58, 52, 'o'], [130, -72, 'q'], [180, -84, 'o'], [250, -70], [390, 0]], 'armB.sx':[[70, 1], [130, 1.1], [220, 1]], 'armB.sy':[[70, 1], [130, 1.22, 'q'], [220, 1]],
      'armF.r':[[0, 8], [130, -24], [400, 0]], 'wpn.r':[[0, -92], [130, 0], [400, 0]], r:[[0, 0], [58, 8], [130, -13, 'q'], [185, -14], [310, 0]], x:[[0, 0], [130, -3], [300, 0]], sy:[[0, 1], [58, 1.04], [130, .95], [260, 1]], 'head.r':[[0, 0], [130, 7], [300, 0]]}, {go:[[0, 1], [240, 1], [495, 0, 'io']], hop:[[0, 0], [36, 8, 'o'], [72, 0, 'q'], [240, 0], [370, 13, 'o'], [495, 0, 'q']]}),
    fx(c){ X.trail(c, {part:'armB', a:[100, 88], b:[108, 112], t0:70, t1:142, w:.9, col:'#c89a78', core:'#e8c8a8', fade:120}); },
    hit(c, b){ const [x, y] = c.pt('armB', 107, 108); X.flash(x, y, 1.3 * c.s, '#ff8a5a', {k:9}); X.debris(x, y, {z:c.s, n:5, sh:'spine', col:['#c83a3a', '#e85a4a'], dir:210, spread:140, v:62, aim:1, g:50}); }};
  CLIP.briarbrute.multi = [f1, f2];
}

/* ================= Bramblefist Vine: zwei Klingen im Wechsel, dehnbare Ranke, Wirbel ================= */
const swordTip = (g, r) => [g[0] + 60 * Math.sin(ENATK.rad(r)), g[1] - 60 * Math.cos(ENATK.rad(r))];
RIG.bramblefist = {n:62, o:[62, 146], p:{limB:{i:'12', o:[88, 60]}, legs:{i:'2-11', o:[61, 110], up:null}, head:{i:'58', o:[60, 70]}, limF:{i:'59', o:[32, 60]}, swB:{i:'60', o:[97, 86], up:'limB'}, swF:{i:'61', o:[23, 86], up:'limF'}},
  add:{vine:{before:'swF', o:[32, 60], svg:(() => { let s = ''; const d = 'M34 60 Q14 54 -8 60 T-52 60 T-92 60'; s += X.S(d, '#140d0a', 11) + X.S(d, '#4a8a34', 7.6) + X.S('M30 57 Q12 52 -8 57.5 T-52 57.5 T-88 57.5', '#8ac85a', 1.6, .7); for(const [x, y, r] of [[8, 54, -20], [-20, 66, 180], [-40, 55, 0], [-64, 65, 180], [-78, 56, 10]]) s += `<g transform="translate(${x} ${y}) rotate(${r})">${X.P('M-3 2 L0 -9 L3.4 2Z', '#f2e2b0', 1.3)}</g>`; return s; })()}}};
const BL = {'#':['#5a9a3a', '#c8b088', '#8ac85a']}, bramHit = (part, g, r, a) => function(c, b){ const [x, y] = c.pt(part, ...swordTip(g, r).map((v, i) => lerp(g[i], v, .8))); X.cut(x - 6 * c.z, y - 4 * c.z, 1.15 * c.s, a, '#d8f0b0'); X.flash(x, y, .8 * c.s, '#f2e2a0'); X.debris(x, y, {z:c.s, n:5, sh:['leaf', 'spine'], col:BL['#'], dir:a > 90 ? 220 : 160, spread:120, v:56}); };
const legsLunge = {'legs.sx':[[0, 1], [70, 1.12, 'o'], [200, 1.1], [330, 1]]};
CLIP.bramblefist = {multi:[
  {D:610, reach:['swF', 4, 44], tr:J({'limF.r':[[-200, 0], [-55, 70, 'o'], [0, 78], [66, 84], [130, 8, 'q'], [180, -16, 'o'], [330, -10], [520, 0]], 'swF.r':[[-200, 0], [-55, -34, 'o'], [0, -36], [66, -30], [130, -76, 'q'], [180, -92, 'o'], [330, -60], [520, 0]], 'limB.r':[[-200, 0], [-55, 14, 'o'], [130, 24], [330, -10], [520, 0]], 'head.r':[[-200, 0], [-55, 5, 'o'], [130, -7], [330, 0]],
      r:[[-200, 0], [-55, 6, 'o'], [0, 7], [130, -11, 'q'], [185, -11], [330, 0]], x:[[-200, 0], [-55, 6, 'o'], [0, 7], [70, 0]], sy:[[-200, 1], [-60, .94, 'o'], [0, .94], [60, 1.03], [130, .97], [300, 1]], go:[[0, 0], [80, 1, 'io'], [420, 1], [600, 0, 'io']], hop:[[0, 0], [42, 13, 'o'], [82, 0, 'q'], [420, 0], [510, 12, 'o'], [600, 0, 'q']]}, legsLunge),
    fx(c){ X.rush(c); X.trail(c, {part:'swF', a:[14, 64], b:[-1.4, 31], t0:76, t1:146, col:'#d4e6c4', w:.55}); }, hit:bramHit('swF', [23, 86], -24, 118)},
  {D:530, reach:['swB', 116, 44], tr:J({fl:[[0, 1], [56, -1, 'io'], [255, -1], [335, 1, 'io']], 'limB.r':[[0, 0], [56, -82, 'o'], [130, -8, 'q'], [180, 16, 'o'], [250, 10], [400, 0]], 'swB.r':[[0, 0], [56, 32, 'o'], [130, 76, 'q'], [180, 92, 'o'], [250, 70], [400, 0]], 'limF.r':[[0, -10], [130, -26], [400, 0]], 'swF.r':[[0, -40], [130, 10], [400, 0]], 'head.r':[[0, 0], [130, 7], [300, 0]],
      r:[[0, 0], [56, 6], [130, -12, 'q'], [185, -12], [310, 0]], sy:[[0, 1], [56, 1.04], [130, .96], [260, 1]], go:[[0, 1], [235, 1], [490, 0, 'io']], hop:[[0, 0], [36, 9, 'o'], [70, 0, 'q'], [235, 0], [365, 13, 'o'], [490, 0, 'q']]}),
    fx(c){ X.trail(c, {part:'swB', a:[106, 64], b:[121.4, 31], t0:72, t1:146, col:'#d4e6c4', w:.55}); }, hit:bramHit('swB', [97, 86], 24, 100)}],
 pierce:{D:520, at:'far', dx:-12, reach:['swF', -1.4, 31], tr:J({'limF.r':[[-200, 0], [-55, 40, 'o'], [0, 44], [50, 70, 'o'], [250, 70], [420, 0]], 'swF.r':[[-200, 0], [-55, -104, 'o'], [0, -108], [50, -136, 'o'], [250, -136], [420, 0]], ext:[[-200, 0], [50, 0], [128, 1, 'q'], [175, 1.05, 'o'], [262, 0, 'io']], 'limF.o':[[50, 1], [51, 0, 's'], [261, 0], [262, 1, 's']], 'vine.o':[[50, 0], [51, 1, 's'], [261, 1], [262, 0, 's']],
      x:[[-200, 0], [-55, 9, 'o'], [0, 11], [70, -2]], r:[[-200, 0], [-55, 7, 'o'], [0, 8], [130, -10, 'q'], [220, -8], [330, 0]], sx:[[-200, 1], [-55, .96, 'o'], [128, 1.05], [330, 1]], 'limB.r':[[-200, 0], [0, -14], [130, 30], [360, 0]], 'head.r':[[0, 0], [130, -5], [330, 0]]}, legsLunge, {go:[[0, 0], [62, 1, 'io'], [260, 1], [490, 0, 'io']], hop:[[0, 0], [30, 9, 'o'], [62, 0, 'q'], [260, 0], [375, 12, 'o'], [490, 0, 'q']]}),
    fn(q){ const e = q.ext || 0, D = e * 126; q['vine.sx'] = Math.max(.02, (D + 24) / 124); q['swF.x'] = -.342 * D; q['swF.y'] = .94 * D; },
    fx(c){ X.rush(c); const [x, y] = c.pt('swF', -1.4, 31), [x0] = c.pt('swF', -1.4, 31, 55); const L = (x0 - x) / c.z, d = X.el(X.P(`M0 0 Q${L * .7} -6 ${L} 0 Q${L * .7} 6 0 0Z`, '#e4f4c8', 1.2, ' stroke-opacity=".4" fill-opacity=".7"'), c.z); X.mv(d, [[0, x + L * c.z * .5, y, 0, [.1, 1], 0], [.35, x, y, 0, [1, 1], .85], [1, x, y, 0, [1, .1], 0]], 220, 70); },
    hit(c, b){ const A = c.pt('body', 32, 60), Z = c.pt('swF', -1.4, 31), x1 = b.cx + 4 * c.z, y = lerp(A[1], Z[1], cl((A[0] - x1) / (A[0] - Z[0] || 1))); X.flash(x1, y, 1.0 * c.s, '#d8f0a0', {k:7}); X.debris(b.cx - 8 * c.z, y, {z:c.s, n:5, sh:['spine', 'leaf'], col:BL['#'], dir:180, spread:80, v:70, aim:1, g:40}); }},
 single:{D:520, at:'front', reach:['swF', 4, 44], tr:J({fl:[[0, 1], [44, -1, 'io'], [88, 1, 'io'], [132, 1], [180, -1, 'io'], [232, 1, 'io']], 'limF.r':[[-200, 0], [-55, 34, 'o'], [0, 38], [80, 64, 'o'], [240, 62], [400, 0]], 'swF.r':[[-200, 0], [-55, -50, 'o'], [0, -56], [80, -128, 'o'], [240, -124], [400, 0]], 'limB.r':[[-200, 0], [-55, -34, 'o'], [0, -38], [80, -64, 'o'], [240, -62], [400, 0]], 'swB.r':[[-200, 0], [-55, 50, 'o'], [0, 56], [80, 128, 'o'], [240, 124], [400, 0]],
      sy:[[-200, 1], [-55, .9, 'o'], [0, .9], [50, 1.05], [130, 1], [400, 1]], r:[[-200, 0], [0, 4], [130, -5], [300, 0]], go:[[0, 0], [88, 1, 'io'], [245, 1], [490, 0, 'io']], hop:[[0, 0], [45, 18, 'o'], [92, 3, 'q'], [180, 2], [245, 0], [365, 12, 'o'], [490, 0, 'q']]}),
    fx(c){ X.rush(c); const [x, y] = c.pt('body', 62, 64), w = R => X.P(`M${-R} 2 Q0 ${R * .42} ${R} -2 Q0 ${R * .2} ${-R} 2Z`, '#d4e6c4', 1.5, ' fill-opacity=".8"'); [[50, 1, 0], [94, -1, 4], [138, 1, -2], [184, -1, 2]].forEach(([t, s, dy]) => { const d = X.el(w(66), c.z); X.mv(d, [[0, x, y + dy * c.z, s * 5, [s * .5, 1], 0], [.3, x, y + dy * c.z, s * 5, [s, 1], .9], [1, x, y + dy * c.z, s * 5, [s * 1.12, .5], 0]], 130, t); }); },
    hit:bramHit('swF', [23, 86], -24, 172)}};

/* ================= Venus Snapjaw: der Stängel peitscht vor, der Kiefer schnappt zu ================= */
RIG.snapjaw = {n:20, o:[70, 146], p:{leafB:{i:'2', o:[76, 122]}, roots:{i:'3-10,17-18', o:[70, 143], up:null}, stem:{i:'11-15', o:[70, 142]}, leafF:{i:'16', o:[72, 124]}, head:{i:'19', o:[94, 80], up:'stem'}},
  sub:{jawL:{pick:v => [v.querySelector('[data-ea=head] > .ewf').children[0]], o:[98, 68]}, jawU:{pick:v => [...v.querySelector('[data-ea=head] > .ewf').children].slice(1), o:[96, 68]}}};
const snapTr = (o = {}) => J({'stem.r':[[-200, 0], [-55, 13, 'o'], [0, 15], [64, 4], [130, -34, 'q'], [190, -32], [330, 0]], 'stem.sy':[[-200, 1], [-55, .93, 'o'], [0, .92], [130, 1.08, 'q'], [190, 1.05], [330, 1]], 'head.r':[[-200, 0], [-55, 6, 'o'], [0, 8], [64, 14], [130, 22, 'q'], [190, 20], [330, 0]],
  'jawU.r':[[-200, 0], [-55, 9, 'o'], [0, 12], [84, 24, 'o'], [128, -13, 'q'], [170, -12]].concat(o.ju || [[260, -9], [380, 0]]), 'jawL.r':[[-200, 0], [-55, -6, 'o'], [0, -8], [84, -16, 'o'], [128, 7, 'q'], [170, 6]].concat(o.jl || [[260, 5], [380, 0]]), 'leafF.r':[[-200, 0], [0, -10], [130, 16], [380, 0]], 'leafB.r':[[-200, 0], [0, 10], [130, -16], [380, 0]],
  'roots.sx':[[-200, 1], [0, 1.05], [60, .9], [100, 1.06], [300, 1]], sy:[[-200, 1], [-55, .96, 'o'], [60, 1.03], [130, .98], [300, 1]], go:[[0, 0], [90, 1, 'io']], hop:[[0, 0], [46, 18, 'o'], [92, 0, 'q']]}, back(o.t || 230, o.e || 470));
const snapFx = c => { X.rush(c); const r = c.R.r; X.dust(r.x + r.w * .6, r.y + r.h * .97, c.z, {dir:1, n:3, col:'#c8b888'}); X.dust(r.x + r.w * .58 + c.R.G[0], r.y + r.h * .97 + c.R.G[1], c.z, {n:4, delay:92, col:'#c8b888'}); };
CLIP.snapjaw = {single:{D:490, reach:['jawL', 34, 78], at:'mid', tr:snapTr(), fx:snapFx,
    hit(c, b){ const [x, y] = c.pt('jawL', 30, 74); X.flash(x, y, 1.15 * c.s, '#ff7a6a', {k:9}); X.debris(x, y, {z:c.s, n:5, sh:'drop', col:['#c8f06a', '#8ad84a'], dir:225, spread:150, v:58, aim:1}); X.debris(x, y, {z:c.s, n:2, sh:'scrap', col:['#e8e0d0', '#c83040'], dir:270, spread:90, v:50}); }},
  devour:{D:620, reach:['jawL', 34, 78], at:'mid', tr:snapTr({t:330, e:570, ju:[[215, 3, 'o'], [250, -13, 'q'], [295, 1, 'o'], [330, -12, 'q'], [430, -8], [540, 0]], jl:[[215, -3, 'o'], [250, 7, 'q'], [295, -2, 'o'], [330, 6, 'q'], [430, 4], [540, 0]]}), fx:snapFx,
    hit(c, b){ const [x, y] = c.pt('jawL', 30, 74); X.flash(x, y, 1.2 * c.s, '#ff6a6a', {k:9}); [0, 120, 200].forEach((t, i) => X.debris(x + 8 * c.z, y + 6 * c.z, {z:c.s, n:i ? 3 : 5, sh:'drop', col:['#e8485a', '#b81c38'], dir:240, spread:150, v:i ? 38 : 58, aim:1, delay:t})); const p = c.R, tx = p.r.x + p.r.w * .62, ty = p.r.y + p.r.h * .5; for(let i = 0; i < 3; i++){ const d = X.el(X.SH.drop('#e8485a'), 1.1 * c.z); X.mv(d, [[0, x, y, 0, .6, 0], [.15, x + 6 * c.z, y - 8 * c.z, 0, 1, 1], [.5, X.mix(x, tx, .5), y - (26 + i * 9) * c.z, 10, 1, 1], [.9, tx, ty, 60, .8, 1], [1, tx, ty, 70, .4, 0]], 330, 210 + i * 55, 'cubic-bezier(.4,0,.6,1)'); } }}};

/* ================= Thorn Stalker: löst sich in Blätter auf und sticht von hinten zu; Dorn aus dem Handgelenk ================= */
RIG.thornstalker = {n:28, o:[60, 146], p:{capeR:{i:'2-3', o:[66, 50]}, capeL:{i:'4-5', o:[48, 50]}, legs:{i:'6-12', o:[62, 106], up:null}, limB:{i:'13', o:[70, 60]}, hood:{i:'24', o:[60, 58]}, limF:{i:'25', o:[50, 62]}, swB:{i:'26', o:[94, 64], up:'limB'}, swF:{i:'27', o:[24, 90], up:'limF'}}};
const poof = (c, x, y, d) => { X.debris(x, y, {z:c.z, n:9, sh:'leaf', col:['#3a6a34', '#5a2a5a', '#7ac04a'], dir:270, spread:340, v:52, g:36, life:460, delay:d}); X.debris(x, y + 24 * c.z, {z:c.z, n:5, sh:'leaf', col:['#2a4a2a', '#4f8f2e'], dir:270, spread:300, v:36, g:20, life:420, delay:d}); };
CLIP.thornstalker = {back:{D:470, at:'back', dx:10, reach:['swF', 4, 48], tr:{go:[[46, 0], [47, 1, 's'], [289, 1], [290, 0, 's']], fl:[[46, 1], [47, -1, 's'], [289, -1], [290, 1, 's']], op:[[-60, 1], [0, .8], [26, .8], [46, 0], [58, 0], [74, 1], [262, 1], [288, 0], [304, 0], [330, 1]], hop:[[0, 0], [47, 13], [74, 13], [128, 0, 'q']],
      sy:[[-200, 1], [-60, .86, 'o'], [0, .84], [46, .9], [47, 1.05, 's'], [130, .93, 'q'], [200, .95], [300, .9], [420, 1]], sx:[[-200, 1], [-60, 1.05, 'o'], [46, .8], [47, 1, 's']], r:[[47, 0], [74, 8], [130, -12, 'q'], [220, -12], [289, -8], [290, 0, 's']],
      'limF.r':[[-200, 0], [-60, 22, 'o'], [0, 24], [47, 96, 'o'], [74, 100], [130, 30, 'q'], [240, 26], [290, 20], [430, 0]], 'swF.r':[[-200, 0], [-60, -46, 'o'], [0, -50], [47, -60], [74, -62], [130, -108, 'q'], [240, -104], [290, -40], [430, 0]], 'limB.r':[[-200, 0], [-60, -24, 'o'], [0, -26], [74, -40], [130, 16, 'q'], [290, 0], [430, 0]], 'swB.r':[[-200, 0], [-60, 46, 'o'], [74, 30], [130, 0], [430, 0]], 'capeR.r':[[-200, 0], [0, -8], [80, -26], [150, 6], [300, 0]], 'capeL.r':[[-200, 0], [0, 8], [80, 22], [150, -4], [300, 0]], 'hood.r':[[-200, 0], [0, -5], [130, -6], [290, 0]], 'hood.y':[[-200, 0], [-60, 3, 'o'], [130, 0]]},
    fx(c){ const r = c.R.r, hx = r.x + r.w / 2, hy = r.y + r.h * .5; poof(c, hx, hy, 30); poof(c, hx + c.R.G[0], hy + c.R.G[1], 58); poof(c, hx + c.R.G[0], hy + c.R.G[1], 270); poof(c, hx, hy, 300); X.trail(c, {part:'swF', a:[15, 68], b:[-.4, 35], t0:100, t1:142, col:'#c8f0a0', w:.5}); },
    hit(c, b){ const [x, y] = c.pt('swF', 2, 42); X.cut(b.cx, b.cy - 4 * c.z, 1.15 * c.s, c.clip.mir ? 140 : 40, '#b8f07a'); X.flash(x, y, .95 * c.s, '#d8f070', {k:7}); X.debris(x, y, {z:c.s, n:5, sh:['spark', 'leaf'], col:['#c8f07a', '#e8303a'], dir:c.clip.mir ? 200 : -20, spread:110, v:62, aim:1}); }}};


/* ================= Reed Archer: hebt den Bogen, zieht die Sehne, Pfeil verlässt den Bogen ================= */
const lim = (len, col, w) => S(`M0 0 H${len}`, KO, w + 3.4) + S(`M0 0 H${len}`, col, w), HAND = P('M-3 -4 Q3 -5.4 6 -2.4 Q7.6 0 6 2.6 Q3 5.2 -3 4Z', '#a88a42', 1.5) + S('M1.6 -1.8 H5.8 M1.8 1 H5.8', KO, .9, .7);
RIG.reedarcher = {n:51, o:[60, 146], p:{cape:{i:'14-15', o:[60, 54]}, legs:{i:'17-23', o:[60, 110], up:null}, armB:{i:'24', o:[74, 62]}, head:{i:'48', o:[60, 56]}, armF:{i:'49', o:[46, 62]}, bow:{i:'50', o:[24, 92], up:'armF'}},
  sub:{arr:{pick:qq('[data-ea=bow] .eww', 4, 5, 6, 7), o:[0, 0]}, str:{pick:qq('[data-ea=bow] .eww', 2), o:[0, 0]}},
  add:{dUp:{before:'head', svg:lim(19, '#8a7030', 5.4)}, dLo:{before:'bow', svg:lim(19, '#9a7e38', 5.2) + `<g transform="translate(19 0)">${HAND}</g>`}}};

/* ================= Pinecone Sniper: Armbrust anlegen, Rückstoß, Sehne schnellt vor ================= */
RIG.pinesniper = {n:39, o:[62, 146], p:{quiv:{i:'2', o:[86, 100]}, crown:{i:'18-36', o:[62, 78]}, xb:{i:'37-38', o:[78, 114]}}, sub:{arr:{pick:qq('[data-ea=xb] .eww', 17, 18, 19, 20), o:[-14, -5]}, str:{pick:qq('[data-ea=xb] .eww', 13, 14), o:[-43.4, 0]}}};

/* ================= Nightshade: Schädelstab speit Gift, die Glockenhaube pumpt Giftwolken ================= */
RIG.nightshade = {n:17, o:[60, 146], p:{leaf:{i:'8-12', o:[60, 76]}, armB:{i:'13', o:[70, 92]}, head:{i:'15', o:[60, 84]}, arm:{i:'14,16', o:[52, 96]}}, sub:{st:{pick:q('[data-ea=arm] .eww'), o:[26, 94]}}};

/* ================= Hexroot: Wurzeln aus dem Boden, saugt Saft, Hexenstern ================= */
RIG.hexroot = {n:15, o:[62, 146], p:{legs:{i:'2-10', o:[62, 122], up:null}, tor:{i:'11', o:[60, 126]}, armB:{i:'12', o:[80, 78], up:'tor'}, arm:{i:'13-14', o:[40, 80], up:'tor'}}, sub:{st:{pick:q('[data-ea=arm] .eww'), o:[24, 92]}}};
const ROOT = X.ROOT = (k, h, f = '#5a3a5a', hi = '#a878b0') => `<g transform="scale(${k} 1)">${P(`M-6 3 Q-9 ${-h * .4} -1 ${-h * .66} Q3 ${-h * .84} -4 ${-h} Q9 ${-h * .92} 7 ${-h * .62} Q2 ${-h * .3} 7 3Z`, f, 1.8)}${S(`M-1 0 Q-3 ${-h * .36} 3 ${-h * .62}`, hi, 1.4, .6)}${P(`M-4 ${-h * .3} L-11 ${-h * .42} L-3 ${-h * .46}Z`, f, 1.2)}</g>`;

/* ================= Sunpetal Sage: Blütenkranz dreht sich, Kugel lädt, Strahl oder Glutwelle ================= */
RIG.sunpetal = {n:13, o:[60, 146], p:{leafB:{i:'9', o:[62, 104]}, head:{i:'11', o:[60, 86]}, arm:{i:'10,12', o:[57, 110]}}, sub:{pet:{pick:v => [...v.querySelector('[data-ea=head] > .edp').children].slice(0, 30), o:[60, 48]}, st:{pick:q('[data-ea=arm] .eww'), o:[28, 94]}}};

/* ================= Thistle Sorcerer: Distelhaar sträubt sich und schießt Stacheln ================= */
RIG.thistle = {n:51, o:[62, 146], p:{armB:{i:'2', o:[76, 92]}, hair:{i:'3-18', o:[62, 54], up:'head'}, head:{i:'28-49', o:[62, 90]}, arm:{i:'25,50', o:[50, 92]}}, sub:{st:{pick:q('[data-ea=arm] .eww'), o:[24, 106]}}};

/* ================= Mother Fern: Wedel spreizen sich, Totem schleudert eine Spore im Blatt ================= */
RIG.motherfern = {n:41, o:[62, 146], p:{frL:{i:'2,4,6', o:[62, 104]}, frR:{i:'3,5,7', o:[62, 104]}, armB:{i:'9', o:[76, 86]}, head:{i:'28-38', o:[62, 82]}, bab:{i:'8', o:[92, 140], up:null}, bab2:{i:'39', o:[32, 140], up:null}, arm:{i:'19,40', o:[47, 86]}}, sub:{st:{pick:q('[data-ea=arm] .eww'), o:[22, 101]}}};

/* ================= Spore Shaman: der Hut pumpt, Sporenwolke rollt über die Helden; Schädel spuckt einen Pilz ================= */
RIG.sporeshaman = {n:69, o:[62, 146], p:{bab:{i:'2', o:[96, 144], up:null}, bab2:{i:'67', o:[31, 143], up:null}, armB:{i:'3', o:[76, 88]}, cap:{i:'26-66', o:[62, 86]}, arm:{i:'10,68', o:[47, 86]}}, sub:{st:{pick:q('[data-ea=arm] .eww'), o:[24, 86]}}};

/* ================= Dewdrop Lily: schleudert einen Tautropfen, der auf die Nachbarn spritzt ================= */
RIG.dewlily = {n:15, sh:'3', o:[60, 146], p:{pool:{i:'1-2', o:[60, 146], up:null}, leafB:{i:'11', o:[62, 105]}, head:{i:'13', o:[60, 88]}, arm:{i:'12,14', o:[57, 108]}}, sub:{st:{pick:q('[data-ea=arm] .eww'), o:[26, 92]}}};

/* ================= Moss Mender: springt und knallt mit dem Pilzhut auf den Helden ================= */
RIG.mossmender = {n:64, o:[62, 146], p:{armB:{i:'2', o:[82, 86]}, feet:{i:'3-4', o:[62, 134]}, bag:{i:'17', o:[78, 104]}, cap:{i:'28-61', o:[62, 86]}, arm:{i:'62-63', o:[47, 86]}}, sub:{st:{pick:q('[data-ea=arm] .eww'), o:[25, 90]}}};
const capRing = ['#7ac04a', '#a8d86a', '#ffd8ec'];
CLIP.mossmender = {single:{D:520, reach:['cap', 44, 24], tr:J({r:[[-200, 0], [-60, 12, 'o'], [0, 14], [70, -8], [130, -46, 'q'], [176, -44], [290, 6, 'io'], [370, 0]], sy:[[-200, 1], [-60, .87, 'o'], [0, .85], [50, 1.09, 'o'], [130, 1], [160, .96], [280, 1]], sx:[[-200, 1], [-60, 1.06, 'o'], [0, 1.07], [50, .96, 'o'], [160, 1.02], [280, 1]], 'cap.sy':[[-200, 1], [0, .95], [60, 1.06, 'o'], [126, 1.02], [146, .8, 'o'], [200, 1.09], [250, .97], [320, 1]], 'cap.sx':[[60, 1], [126, 1], [146, 1.09, 'o'], [200, .97], [320, 1]], 'cap.r':[[-200, 0], [0, 5], [60, 6], [130, -6, 'q'], [300, 0]],
      'arm.r':[[-200, 0], [-60, -14, 'o'], [60, 24], [130, 40], [220, 26], [400, 0]], 'armB.r':[[-200, 0], [0, 14], [60, -34], [160, -20], [400, 0]], 'bag.r':[[0, 0], [60, 14], [140, -26], [240, 12], [340, 0]], 'feet.r':[[0, 0], [60, 14], [130, 22], [290, 0]], go:[[0, 0], [118, 1, 'l']], hop:[[0, 0], [70, 32, 'o'], [130, 13, 'q'], [180, 22, 'o'], [250, 0, 'q'], [270, 0]]}, {go:[[190, 1], [250, .86], [480, 0, 'io']], hop:[[370, 13, 'o'], [480, 0, 'q']]}),
    fx(c){ X.rush(c, {y:[.3, .5, .7]}); const r = c.R.r; X.dust(r.x + r.w * .55, r.y + r.h * .97, c.z, {n:4}); X.dust(r.x + r.w * .5 + c.R.G[0] * .86, r.y + r.h * .97 + c.R.G[1] * .86, c.z, {n:4, delay:246}); },
    hit(c, b){ const [x, y] = c.pt('cap', 44, 24); X.flash(x, y, 1.3 * c.s, '#ffe07a', {k:8}); X.debris(x, y, {z:c.s, n:7, sh:['leaf', 'petal'], col:capRing, dir:230, spread:200, v:56, g:60, life:540}); X.debris(x, y, {z:c.s, n:5, sh:'spore', col:'#d8ff9a', dir:270, spread:200, v:40, g:-10, life:540}); }}};

/* ================= Sprout (Diener): hüpft an und stößt mit dem Eichelhut zu ================= */
RIG.sprout = {n:46, o:[60, 146], p:{roots:{i:'2-10', o:[60, 138], up:null}, armB:{i:'11', o:[78, 100]}, leaf:{i:'16-21', o:[62, 58]}, arm:{i:'45', o:[42, 100]}}};
CLIP.sprout = {single:{D:450, reach:['body', 42, 66], tr:J({r:[[-200, 0], [-60, 10, 'o'], [0, 11], [70, -4], [130, -34, 'q'], [170, -30], [270, 0]], sy:[[-200, 1], [-60, .84, 'o'], [0, .82], [50, 1.12, 'o'], [130, .98], [160, .93], [260, 1]], sx:[[-200, 1], [-60, 1.08, 'o'], [0, 1.09], [50, .94, 'o'], [260, 1]], 'leaf.r':[[-200, 0], [0, -12], [60, 18], [130, 26], [170, -22], [230, 10], [320, 0]], 'arm.r':[[-200, 0], [0, -16], [60, 30], [130, 14], [360, 0]], 'armB.r':[[-200, 0], [0, 16], [60, -34], [130, -14], [360, 0]], 'roots.sx':[[0, 1], [50, .8, 'o'], [130, .9], [200, 1.06], [260, 1]], go:[[0, 0], [116, 1, 'l']], hop:[[0, 0], [62, 26, 'o'], [130, 8, 'q'], [180, 0, 'q']]}, back(205, 430)),
    fx(c){ const r = c.R.r; X.dust(r.x + r.w * .55, r.y + r.h * .97, c.z * .8, {n:3}); }, hit(c, b){ const [x, y] = c.pt('body', 42, 66); X.flash(x, y, .9 * c.s, '#c8f08a', {k:7}); X.debris(x, y, {z:c.s, n:5, sh:['leaf', 'chip'], col:['#8ad84a', '#c8f08a', '#a8743a'], dir:230, spread:180, v:46, size:.85}); }}};

/* ================= Eigene Fassungen für Züge, deren Name etwas anderes verspricht als der Grundschlag ================= */
/* Impaling Thorn: Axt in den Boden, eine Reihe Dornen bricht auf und läuft durch die Helden */
CLIP.briarbrute.pierce = {D:500, tr:{'armF.r':[[-200, 0], [-55, 138, 'o'], [0, 146], [16, 148], [58, 26, 'q'], [250, 25], [440, 0]], 'wpn.r':[[-200, 0], [-55, -100, 'o'], [0, -98], [16, -90], [58, -108, 'q'], [250, -106], [440, 0]], r:[[-200, 0], [-50, 8, 'o'], [0, 10], [58, -13, 'i'], [250, -12], [420, 0]], sy:[[-200, 1], [-20, 1.04, 'o'], [30, 1.06], [58, .9, 'q'], [130, .96], [300, 1]], sx:[[30, 1], [58, 1.07, 'q'], [160, 1.02], [300, 1]], hop:[[-10, 0], [24, 12, 'o'], [58, 0, 'q']], 'armB.r':[[-200, 0], [0, -22], [58, 28], [250, 24], [420, 0]], 'head.y':[[0, -2], [58, 5], [300, 0]]},
  fx(c){ if(!c.B) return; const [x, y] = c.pt('wpn', -12, 66, 60), z = c.z, yb = c.B.bot, y0 = c.R.oy + 158 * c.R.k, x1 = Math.min(...c.Bs.map(b => b.cx)) - 6 * z; X.dust(x, y, z * 1.2, {n:5, delay:54, col:'#c8a878'}); X.flash(x, y, .9 * z, '#e8c090', {delay:54, k:9});
    const m = Math.max(5, Math.round(Math.abs(x - x1) / (34 * z))); for(let i = 1; i <= m; i++){ const f = i / m, px = X.mix(x, x1, f), py = X.mix(y0, yb, Math.min(1, f * 1.4)), near = c.Bs.some(b => Math.abs(b.cx - px) < 24 * z), d = X.el(ROOT(i % 2 ? 1 : -1, near ? 62 : 30 + (i % 3) * 5, '#7a3a2a', '#e88a5a'), z), t = 60 + f * 62; X.mv(d, [[0, px, py, 12, [.7, 0], 1], [.18, px, py, -8, [1.05, 1.15], 1], [.3, px, py, -6, [1, 1], 1], [.65, px, py, -6, [1, 1], 1], [1, px, py, -2, [.6, 0], 1]], 330, t); } },
  hit(c, b, i){ X.flash(b.cx, b.cy + 6 * c.z, (i ? .9 : 1.15) * c.s, '#ff8a5a', {k:8}); X.debris(b.cx, b.cy + 10 * c.z, {z:c.s, n:6, sh:['spine', 'chip'], col:['#c83a3a', '#8a5a3a', '#e8c090'], dir:260, spread:150, v:60, aim:1, g:70}); X.dust(b.cx, b.bot, c.z, {n:4, col:'#c8a878'}); }};
/* Thrashing Jaws: verbeißt sich, reißt den Kopf hoch und schnappt ohne Abstand nach */
{ const S0 = CLIP.snapjaw.single, H = {go:[[0, 0], [90, 1, 'io'], [430, 1], [610, 0, 'io']], hop:[[0, 0], [46, 18, 'o'], [92, 0, 'q'], [430, 0], [520, 13, 'o'], [610, 0, 'q']]};
  CLIP.snapjaw.multi = [{...S0, D:620, tr:{...S0.tr, ...H}}, {...S0, D:500, tr:{...S0.tr, 'stem.r':[[0, 0], [66, 20, 'o'], [130, -37, 'q'], [190, -34], [330, 0]], 'stem.sy':[[0, 1], [66, 1.06, 'o'], [130, 1.05], [330, 1]], 'head.r':[[0, 6], [66, -16, 'o'], [130, 27, 'q'], [190, 22], [330, 0]], 'jawU.r':[[0, -9], [76, 27, 'o'], [128, -13, 'q'], [170, -12], [260, -9], [380, 0]], 'jawL.r':[[0, 5], [76, -17, 'o'], [128, 7, 'q'], [170, 6], [260, 5], [380, 0]], sy:[[0, 1], [66, 1.05], [130, .96], [280, 1]], go:[[0, 1], [240, 1], [490, 0, 'io']], hop:[[0, 0], [50, 7, 'o'], [92, 0, 'q'], [240, 0], [365, 13, 'o'], [490, 0, 'q']]}, fx(c){ const r = c.R.r; X.dust(r.x + r.w * .58 + c.R.G[0], r.y + r.h * .97 + c.R.G[1], c.z, {n:4, delay:92, col:'#c8b888'}); }}]; }
/* Twin Thorns: bleibt nach dem ersten Stich im Rücken des Helden stehen und stößt gerade nach */
{ const B0 = CLIP.thornstalker.back; let C = null; const mid = c => { const r = c.R.r; return [r.x + r.w / 2, r.y + r.h * .5]; }, out = d => [[d, () => { if(C && C.R.G){ const [x, y] = mid(C); poof(C, x + C.R.G[0], y + C.R.G[1], 0); } }], [d + 30, () => { if(C){ const [x, y] = mid(C); poof(C, x, y, 0); } }]];
  const gone = d => ({go:[[d - 1, 1], [d, 0, 's']], fl:[[d - 1, -1], [d, 1, 's']], op:[[d - 28, 1], [d - 2, 0], [d + 14, 0], [d + 40, 1]]});
  const tr1 = {...B0.tr, go:[[46, 0], [47, 1, 's'], ...gone(490).go], fl:[[46, 1], [47, -1, 's'], ...gone(490).fl], op:[[-60, 1], [0, .8], [26, .8], [46, 0], [58, 0], [74, 1], ...gone(490).op], r:[[47, 0], [74, 8], [130, -12, 'q'], [330, -6], [489, 0]]};
  CLIP.thornstalker.multi = CLIP.thornstalker.twinthorns = [{...B0, D:640, tr:tr1, ev:out(462), fx(c){ C = c; const [x, y] = mid(c); poof(c, x, y, 30); poof(c, x + c.R.G[0], y + c.R.G[1], 58); X.trail(c, {part:'swF', a:[15, 68], b:[-.4, 35], t0:100, t1:142, col:'#c8f0a0', w:.5}); }},
    {...B0, D:470, ev:out(262), tr:{...gone(290), x:[[0, 0], [66, -13, 'o'], [130, 8, 'q'], [200, 6], [280, 0]], r:[[0, -6], [66, -10, 'o'], [130, 6, 'q'], [260, 2], [289, 0]], sx:[[0, 1], [66, .96], [130, 1.06, 'q'], [260, 1]], 'limF.r':[[0, 26], [66, 74, 'o'], [130, 10, 'q'], [250, 10], [430, 0]], 'swF.r':[[0, -104], [66, -150, 'o'], [130, -84, 'q'], [250, -84], [430, 0]], 'limB.r':[[0, 10], [66, 20], [130, -34, 'q'], [280, 0]], 'capeR.r':[[0, 0], [66, 10], [130, -24], [280, 0]], 'capeL.r':[[0, 0], [66, -10], [130, 20], [280, 0]]},
      fx(c){ C = c; const [x, y] = c.pt('swF', 2, 40), m = c.clip.mir ? -1 : 1, d = X.el(`<g transform="scale(${m} 1)">${P('M-58 -.6 Q-20 -5 0 0 Q-20 5 -58 .6Z', '#e4f4c8', 1.2, ' stroke-opacity=".4" fill-opacity=".8"')}</g>`, c.z); X.mv(d, [[0, x - m * 30 * c.z, y, 0, [.1, 1], 0], [.4, x, y, 0, [1, 1], .9], [1, x + m * 6 * c.z, y, 0, [.6, .1], 0]], 190, 84); },
      hit(c, b){ const [x, y] = c.pt('swF', 2, 42); X.flash(x, y, 1.15 * c.s, '#d8f070', {k:7}); X.debris(x, y, {z:c.s, n:6, sh:['spark', 'leaf'], col:['#c8f07a', '#e8303a'], dir:c.clip.mir ? 180 : 0, spread:120, v:66, aim:1}); }}]; }
/* Steht der Letzte der Reihe so nah am linken Bildrand, dass dahinter kein Platz ist, taucht der Angreifer dicht vor ihm auf (gespiegelt) und bleibt ganz im Bild.
   near(C, Namen): macht aus den Rücken-Zügen Auswahl nach Platz; auch von der Nacht benutzt. Treffer lesen c.clip.mir. */
X.near = (C, names) => { const neg = K => K.map(k => [k[0], -k[1], ...k.slice(2)]), pos = K => K.map(k => [k[0], Math.abs(k[1]), ...k.slice(2)]), fr = c => ({...c, mir:1, at:'front', dx:-(c.dx || 0) * .5, tr:{...c.tr, ...(c.tr.fl ? {fl:pos(c.tr.fl)} : {}), ...(c.tr.go ? {go:c.tr.go.map(k => [k[0], Math.min(k[1], 1), ...k.slice(2)])} : {}), ...(c.tr.r ? {r:neg(c.tr.r)} : {}), ...(c.tr.x ? {x:neg(c.tr.x)} : {})}}), all = c => Array.isArray(c) ? c.map(fr) : fr(c);
  const tight = () => { try { const L = formationLiving(), b = L.length && ENATK.box(L[L.length - 1]); return !!b && b.cx < 150 * ENATK.zz(); } catch(x){ return false; } };
  for(const n of names){ const A = C[n], B = all(A); Object.defineProperty(C, n, {get:() => tight() ? B : A, enumerable:true, configurable:true}); } };
X.near(CLIP.thornstalker, ['back', 'multi', 'twinthorns']);
})();
