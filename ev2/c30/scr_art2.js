/* ===== SCR_ART2 (25.12.): Szenen fuer Sieg und Niederlage (recap), Ruhmeshalle (Rangliste), Beiwerk der Wegwahl je Biom, Wappen fuer das Punkte-Fenster.
   Nur Anzeige, Zufall nur aus EVART.mk. Bilder werden einmal gebaut und wiederverwendet. ===== */
const SCRB = (() => {
const {mk, OL, f, poly, P, L, EL, RC, G, at} = EVART;
/* gleiche Helfer wie in scr_art.js, damit beide Pakete einzeln laufen */
const X = (S, d, fill, inner = '', sw = 3, ol = OL) => P(d, fill, 0) + (inner ? `<g ${S.clip(d)}>${inner}</g>` : '') + P(d, 'none', sw, ol);
const wrap = S => { const s = S.end(0); return s.replace('preserveAspectRatio="xMidYMid slice"', 'preserveAspectRatio="xMidYMax slice" class="scr-svg"'); };
const crystal = (x, yb, w, h, r, c, sw = 3) => { const a = -w * .5, b = w * .5, m1 = -w * .16, m2 = w * .24, t = h * .27;
  const o = `M${f(a)} 0L${f(a)} ${f(-h + t)}L${f(w * .06)} ${f(-h)}L${f(b)} ${f(-h + t * .82)}L${f(b)} 0L${f(m2)} ${f(w * .16)}L${f(m1)} ${f(w * .18)}Z`;
  return G(P(o, c[1], 0) + P(`M${f(a)} 0L${f(a)} ${f(-h + t)}L${f(m1)} ${f(-h + t * 1.22)}L${f(m1)} ${f(w * .18)}Z`, c[0], 0) + P(`M${f(m2)} ${f(w * .16)}L${f(m2)} ${f(-h + t * 1.12)}L${f(b)} ${f(-h + t * .82)}L${f(b)} 0Z`, c[2], 0)
    + P(`M${f(a)} ${f(-h + t)}L${f(w * .06)} ${f(-h)}L${f(m1)} ${f(-h + t * 1.22)}Z`, '#fff', 0, '', 'opacity=".34"') + P(`M${f(w * .06)} ${f(-h)}L${f(b)} ${f(-h + t * .82)}L${f(m2)} ${f(-h + t * 1.12)}Z`, c[2], 0, '', 'opacity=".55"')
    + L(`M${f(m1)} ${f(w * .18)}V${f(-h + t * 1.22)}L${f(w * .06)} ${f(-h)}L${f(m2)} ${f(-h + t * 1.12)}V${f(w * .16)}M${f(m1)} ${f(-h + t * 1.22)}L${f(m2)} ${f(-h + t * 1.12)}`, OL, 1.4, .45) + P(o, 'none', sw), `translate(${f(x)} ${f(yb)}) rotate(${r})`); };
const cluster = (x, yb, z, list, ex = '') => at(x, yb, z, list.map(q => crystal(...q)).join('') + ex);
const ST = ['#8d86a8', '#645d80', '#3a3452'], GO = ['#ffe9a0', '#f0b43a', '#9a6418'], IR = ['#c4cada', '#7c8398', '#444a60'], WD = ['#b07c48', '#7a4c28', '#472812'];
const box = (S, w, h) => wrap(S).replace('viewBox="0 0 1280 720"', `viewBox="0 0 ${w} ${h}"`).replace('xMidYMax slice', 'xMidYMid meet');
const birds = (l, c) => l.map(([x, y, z]) => at(x, y, z, L('M-13 -3Q-6 -9 0 0Q6 -9 13 -3', c, 3))).join('');
/* Fahne: Stange zuerst, Tuch davor, Umriss zuletzt */
const flag = (S, x, yb, h, c, z = 1) => at(x, yb, z, L(`M0 0V${-h}`, OL, 7) + L(`M0 0V${-h}`, WD[0], 3.4) + EL(0, -h - 3, 4.5, 4.5, GO[1], 2.4) + X(S, `M2 ${-h + 4}Q22 ${-h - 4} 40 ${-h + 6}T74 ${-h + 6}L62 ${-h + 21}L74 ${-h + 36}Q56 ${-h + 44} 40 ${-h + 36}T2 ${-h + 36}Z`, S.H(c[0], c[1]), L(`M24 ${-h - 6}V${-h + 48}M48 ${-h - 6}V${-h + 48}`, c[1], 5, .5), 3));
/* Rundturm mit Zinnen, Fenstern und Kegeldach oder Bruchkante */
const tower = (S, x, yb, w, h, c, o = {}) => { const l = x - w / 2, r = x + w / 2, t = yb - h; let win = ''; for(let i = 0; i < (o.win || 2); i++){ const y = t + 34 + i * 52; win += P(`M${x - 7} ${y + 24}V${y + 6}Q${x} ${y - 6} ${x + 7} ${y + 6}V${y + 24}Z`, o.wc || '#ffd070', 2.6); }
  let g = X(S, `M${l} ${yb}V${t}H${r}V${yb}Z`, S.H(c[0], [.55, c[1]], c[2]), S.wall(l - 4, t, r + 4, yb, 20, [c[1], c[0], c[1]], {line:c[2], sw:1.8}) + `<rect x="${f(x + w * .1)}" y="${f(t)}" width="${f(w * .5)}" height="${f(h)}" fill="${c[2]}" opacity=".45"/>`, 3.2) + win;
  if(o.broken) return X(S, `M${l} ${yb}V${t + 16}L${l + w * .2} ${t + 24}L${l + w * .34} ${t + 2}L${l + w * .52} ${t + 20}L${l + w * .7} ${t - 14}L${r} ${t + 6}V${yb}Z`, S.H(c[0], [.55, c[1]], c[2]), S.wall(l - 4, t - 20, r + 4, yb, 20, [c[1], c[0], c[1]], {line:c[2], sw:1.8}) + `<rect x="${f(x + w * .1)}" y="${f(t - 20)}" width="${f(w * .5)}" height="${f(h + 20)}" fill="${c[2]}" opacity=".45"/>`, 3.2) + win;
  g += RC(l - 7, t - 12, w + 14, 14, S.H(c[0], c[2]), 3, 2);
  return g + X(S, `M${l - 11} ${t - 10}L${x} ${t - 14 - w * 1.05}L${r + 11} ${t - 10}Z`, S.H(o.rf ? o.rf[0] : '#c0405a', o.rf ? o.rf[1] : '#6a1c38'), L(`M${x} ${t - 14 - w}L${x - w * .2} ${t}M${x} ${t - 14 - w}L${x + w * .22} ${t}`, OL, 2, .4), 3.2); };

/* ---------- Sieg: Morgen ueber dem Tal, das Tor zum Abgrund liegt offen hinter den Helden ---------- */
function dawn(){ const S = mk(1201);
  S.add(`<rect x="-20" y="-500" width="1320" height="520" fill="#23306e"/>`, `<rect x="-20" width="1320" height="720" fill="${S.V('#23306e', [.16, '#4a4a96'], [.34, '#a8659a'], [.5, '#f09a6a'], '#ffd890')}"/>`, S.stars(26, 90, '#fff'));
  S.add(S.glow(640, 210, 620, 330, '#ffdf94', .75));
  let ray = ''; for(let i = 0; i < 13; i++){ const a = Math.PI + (i + .5) / 13 * Math.PI, w = .045; ray += `M640 210L${f(640 + Math.cos(a - w) * 900)} ${f(210 + Math.sin(a - w) * 900)}L${f(640 + Math.cos(a + w) * 900)} ${f(210 + Math.sin(a + w) * 900)}Z`; }
  S.add(P(ray, '#fff0c0', 0, '', 'opacity=".13"'), EL(640, 210, 62, 62, S.rad([[0, '#fffbe6'], [.7, '#ffe9a0'], [1, '#ffc95e']]), 3.4));
  S.add(S.cloud(210, 84, 300, 40, '#f4b4b0', .9), S.cloud(1050, 66, 340, 44, '#f4b4b0', .9), S.cloud(860, 128, 190, 26, '#ffd8b4', .85), S.cloud(420, 142, 170, 24, '#ffd8b4', .85));
  /* Berge */
  const mt = (d, a, b, sn) => X(S, d, S.V(a, b), sn || '', 3);
  S.add(mt('M-20 520V420L90 250L160 320L250 190L340 320L420 260L560 420L640 520Z', '#8a6ab0', '#6a5a9a', P('M250 190L214 242L238 236L252 256L270 232L288 246Z', '#ffe6d8', 0)), mt('M600 520L720 400L840 262L920 322L1020 176L1120 316L1200 240L1300 380V520Z', '#8a6ab0', '#6a5a9a', P('M1020 176L980 236L1004 228L1022 252L1040 226L1058 240Z', '#ffe6d8', 0)));
  S.add(S.mist(400, 130, '#ffd8a8', .6));
  const h1 = S.hill(430, 34), h2 = S.hill(516, 30), h3 = S.hill(604, 22, {blades:1});
  S.add(h1.draw(S.V('#7a8a5a', '#4a6a52')), [40, 86, 1190, 1240].map(x => S.pine(x, h1.y(x) + 8, 74, ['#24503c', '#3a7050', '#6a9a62', '#3a2414'], {sw:2.4})).join(''));
  S.add(h2.draw(S.V('#6a9a4e', '#2e6242')));
  /* Burg links */
  S.add(tower(S, 118, 560, 54, 250, ['#e8c8a8', '#b08a88', '#6a5070'], {win:3}), tower(S, 246, 564, 46, 180, ['#e8c8a8', '#b08a88', '#6a5070'], {win:2}), X(S, 'M136 566V452H152V462H168V452H184V462H200V452H226V566Z', S.V('#c8a498', '#86647a'), S.wall(130, 452, 230, 566, 20, ['#c09a94', '#d0aca0', '#a8848c'], {line:'#6a5070', sw:1.8}) + P('M160 566V520Q181 492 202 520V566Z', '#3a2434', 3), 3.2));
  S.add(flag(S, 118, 256, 42, ['#5a8af0', '#2a4aa0'], .9), flag(S, 246, 340, 36, ['#5a8af0', '#2a4aa0'], .8));
  /* Tor zum Abgrund rechts: offen, Treppe herauf, violettes Licht */
  S.add(S.glow(1140, 500, 220, 200, '#b46aff', .5), X(S, 'M1036 600V440Q1040 330 1146 326Q1252 330 1256 440V600Z', S.H(ST[0], [.5, ST[1]], ST[2]), S.wall(1030, 320, 1262, 604, 30, [ST[1], ST[0], '#544d70'], {line:ST[2], sw:2.4}), 3.8));
  S.add(X(S, 'M1070 604V446Q1074 362 1146 358Q1218 362 1222 446V604Z', S.V('#6a2ac0', [.5, '#2c1258'], '#160826'), S.glow(1146, 440, 90, 90, '#d89aff', .7) + [0, 1, 2, 3, 4].map(i => RC(1090 - i * 10, 520 + i * 18, 112 + i * 20, 18, S.V('#8d86a8', '#544d70'), 2.4)).join(''), 3.6));
  S.add([-3, -2, -1, 0, 1, 2, 3].map(i => { const a = -Math.PI / 2 + i * .42, x = 1146 + Math.cos(a) * 92, y = 446 + Math.sin(a) * 100; return G(P('M-13 -13H13L10 13H-10Z', i ? '#a49cc0' : GO[1], 2.6), `translate(${f(x)} ${f(y)}) rotate(${f(a * 57.3 + 90)})`); }).join(''));
  S.add(h3.draw(S.V('#5a9a3e', '#1f4a2c'), 3.4), S.tufts(46, 0, 1280, x => h3.y(x) + 4, '#7cc04e', 12, 26, 2));
  S.add(P('M540 740Q640 640 850 622T1090 606L1200 606Q1010 660 900 690T780 740Z', S.V('#e8c890', '#b88a56'), 3));
  S.add([[60, 690], [330, 700], [980, 704], [1230, 690], [440, 664]].map(([x, y], i) => L(`M${x} ${y}V${y - 18}`, '#2c6a34', 3) + [0, 1, 2, 3, 4].map(k => EL(x + Math.cos(k * 1.257) * 6, y - 22 + Math.sin(k * 1.257) * 6, 4.4, 4.4, ['#ff9ac8', '#ffd860', '#b8a0ff'][i % 3], 1.8)).join('') + EL(x, y - 22, 3, 3, '#fff2b0', 1.4)).join(''));
  S.add(birds([[480, 74, 1], [520, 92, .8], [452, 100, .7], [780, 60, .8]], '#3a2a5a'));
  return wrap(S); }

/* ---------- Niederlage: roter Mond ueber dem Schlachtfeld ---------- */
function fall(){ const S = mk(1313);
  S.add(`<rect x="-20" y="-500" width="1320" height="520" fill="#12081c"/>`, `<rect x="-20" width="1320" height="720" fill="${S.V('#12081c', [.3, '#34102c'], [.56, '#6e1c30'], '#a83a30')}"/>`, S.stars(34, 180, '#ffd8d0'));
  S.add(S.moon(640, 150, 74, ['#ffb09a', '#d8483e', '#7a1428'], '#ff5a4a', .5));
  S.add(S.cloud(640, 186, 420, 30, '#4a1430', .85), S.cloud(180, 96, 360, 50, '#4a1430', .9), S.cloud(1090, 88, 380, 54, '#4a1430', .9), S.cloud(900, 200, 220, 30, '#5a1a34', .8), S.cloud(380, 214, 200, 28, '#5a1a34', .8));
  S.add(P('M-20 470L60 380L120 420L210 300L300 420L380 360L470 460L560 430L640 470L760 400L850 440L960 316L1050 420L1130 350L1300 470V560H-20Z', '#3a0f28', 3), S.mist(450, 150, '#ff7a5a', .3));
  const RU = ['#5a4660', '#3e2e48', '#221730'];
  S.add(tower(S, 1010, 560, 60, 240, RU, {broken:1, win:2, wc:'#1a0a18'}), tower(S, 236, 560, 48, 170, RU, {broken:1, win:1, wc:'#1a0a18'}), X(S, 'M1040 566V470L1066 484L1080 456L1108 478L1124 466V566Z', S.V('#4a3852', '#2a1c36'), S.wall(1030, 450, 1130, 566, 20, ['#46344e', '#523e5a', '#362640'], {line:'#1c1228', sw:1.8}), 3.2));
  const h2 = S.hill(540, 22), h3 = S.hill(620, 18, {blades:1});
  S.add(h2.draw(S.V('#43183a', '#220c22')));
  S.add(S.dead(88, 660, 300, 24, ['#1c0c1a', '#3a1c30', '#5a2e44'], {}));
  S.add(h3.draw(S.V('#341430', '#140816'), 3.4), S.tufts(40, 0, 1280, x => h3.y(x) + 5, '#5a2442', 10, 24, 2));
  /* Grabsteine rechts, zerbrochenes Schwert, Schild */
  const grave = (x, yb, z, r) => G(EL(0, 2, 40, 7, '#000', 0, '', 'opacity=".4"') + X(S, 'M-30 2V-52Q-28 -84 0 -86Q28 -84 30 -52V2Z', S.H('#9a90a8', [.55, '#6a6080'], '#3c3450'), L('M-14 -44H14M0 -62V-20', '#2a2238', 5) + P('M12 -90Q22 -40 14 8H40V-90Z', '#1a1426', 0, '', 'opacity=".35"') + L('M-30 -30L-18 -26L-22 -14', OL, 2, .7), 3.4), `translate(${x} ${yb}) scale(${z}) rotate(${r})`);
  S.add(grave(1130, 652, 1.15, 5), grave(1222, 668, .95, -7), grave(980, 664, .8, -4));
  S.add(EL(208, 668, 34, 6, '#000', 0, '', 'opacity=".4"'), G(P('M-9 4V-74H9V4Q0 -4 -9 4Z', S.H('#eef2fa', [.5, '#a8b0c4'], '#6a7288'), 3) + L('M0 -4V-70', '#6a7288', 2.4, .7) + RC(-28, -84, 56, 11, S.H(GO[0], GO[2]), 3, 4) + RC(-5, -110, 10, 27, WD[1], 3, 2) + EL(0, -114, 7.500, 7.500, GO[1], 3), 'translate(208 668) rotate(9)'));
  S.add(G(X(S, 'M-34 -34Q0 -46 34 -34Q36 14 0 40Q-36 14 -34 -34Z', S.H('#7a8ab8', '#33406e'), L('M0 -44V44M-36 -4H36', '#d8a038', 7), 3.6), 'translate(300 664) rotate(-68) scale(.9 1)'));
  S.add(S.bats ? '' : '', birds([[430, 96, 1.1], [466, 116, .8], [820, 90, 1], [862, 110, .8], [400, 130, .7]], '#1a0a16'));
  S.add(S.mist(660, 120, '#c04a4a', .16), S.motes(12, '#ff8a5a', 60, 1220, 240, 660, 2.2, 1));
  return wrap(S); }

/* ---------- Ruhmeshalle: Pokale links und rechts neben dem Fenster ---------- */
function hall(){ const S = mk(1414), W = ['#31245c', '#3d2e70', '#251a48'];
  S.add('<rect x="-20" y="-500" width="1320" height="540" fill="#1a1236"/>', S.wall(-20, -40, 1300, 600, 48, W, {line:'#150d2c', sw:2.6}), `<rect x="-20" y="-40" width="1320" height="660" fill="${S.V('rgba(10,5,24,.8)', [.35, 'rgba(10,5,24,.2)'], 'rgba(10,5,24,.3)')}"/>`);
  S.add(S.floor(600, ['#4a3a78', '#221640'], 640, 240, {}), L('M-20 600H1300', OL, 3.4));
  [14, 214, 1066, 1266].forEach(x => S.add(S.column(x, -20, 600, 40, ['#9a90c4', '#665c90', '#383058'])));
  const ban = (x, c) => X(S, `M${x - 46} 60H${x + 46}V250L${x} 216L${x - 46} 250Z`, S.H(c[0], [.5, c[1]], c[2]), L(`M${x - 38} 60V246M${x + 38} 60V246`, GO[1], 4) + at(x, 134, 1.3, P('M-20 -14L-10 -2L0 -20L10 -2L20 -14L16 14H-16Z', GO[1], 3) + EL(0, 4, 4, 4, '#c0405a', 2)), 3.4) + RC(x - 56, 50, 112, 13, S.V(GO[0], GO[2]), 3.2, 5);
  const cup = (x, yb, z) => at(x, yb, z, L('M-30 -112Q-62 -110 -54 -84Q-46 -62 -20 -62M30 -112Q62 -110 54 -84Q46 -62 20 -62', OL, 14) + L('M-30 -112Q-62 -110 -54 -84Q-46 -62 -20 -62M30 -112Q62 -110 54 -84Q46 -62 20 -62', GO[1], 7.5)
    + X(S, 'M-34 -126H34Q36 -62 8 -50L10 -26L24 -12V0H-24V-12L-10 -26L-8 -50Q-36 -62 -34 -126Z', S.H(GO[0], [.45, GO[1]], GO[2]), P('M10 -130Q18 -70 0 -40V6H40V-130Z', '#7a4a10', 0, '', 'opacity=".32"') + P('M-26 -118Q-26 -84 -14 -68L-10 -72Q-19 -90 -18 -118Z', '#fff6d0', 0, '', 'opacity=".6"'), 3.6) + RC(-38, -133, 76, 11, S.H(GO[0], [.5, GO[1]], GO[2]), 3.2, 5) + P('M0 -112L5.500 -100L18 -99L8.500 -90.500L11.500 -78L0 -84.800L-11.500 -78L-8.500 -90.500L-18 -99L-5.500 -100Z', '#fff2b8', 2.6));
  const ped = (x, h) => EL(x, 676, 88, 15, '#000', 0, '', 'opacity=".45"') + X(S, `M${x - 54} ${676 - h}H${x + 54}V672H${x - 54}Z`, S.H('#a89ecc', [.5, '#746a9c'], '#403866'), L(`M${x - 34} ${676 - h + 26}H${x + 34}V654H${x - 34}Z`, '#2c2450', 3, .7) + P(`M${x + 20} ${676 - h}H${x + 60}V680H${x + 20}Z`, '#1a1236', 0, '', 'opacity=".3"'), 3.6) + RC(x - 66, 676 - h - 13, 132, 17, S.H('#c0b6e0', '#5a5080'), 3.4, 3) + RC(x - 68, 662, 136, 18, S.H('#c0b6e0', '#5a5080'), 3.4, 3);
  [[119, ['#8a4ae0', '#5a2aa8', '#36186a']], [1161, ['#8a4ae0', '#5a2aa8', '#36186a']]].forEach(([x, c]) => S.add(ban(x, c), S.glow(x, 440, 170, 190, '#ffd070', .42), ped(x, 122), cup(x, 542, 1.3)));
  S.add(S.motes(12, '#ffe0a0', 40, 1240, 260, 560, 2, 1));
  return wrap(S); }

/* ---------- Wappen ueber dem Punkte-Fenster ---------- */
function crest(won){ const S = mk(won ? 1501 : 1502);
  if(won){ const leaf = q => { let o = L(`M${q * 22} 74Q${q * 66} 66 ${q * 62} 14`, OL, 7) + L(`M${q * 22} 74Q${q * 66} 66 ${q * 62} 14`, '#4a8a3a', 3.4); for(let i = 0; i < 6; i++){ const t = i / 5, x = q * (30 + 34 * Math.sin(t * 1.5)), y = 72 - t * 56; o += [1, -1].map(s => G(P('M0 0Q8 -11 22 -6Q14 6 0 0Z', s > 0 ? '#6ac04a' : '#3f8a3a', 2.2), `translate(${f(x)} ${f(y)}) rotate(${f(q > 0 ? -70 - t * 40 + s * 46 : -110 + t * 40 + s * 46)}) scale(.82)`)).join(''); } return o; };
    S.add(at(80, 0, 1, S.glow(0, 44, 80, 54, '#ffd070', .7) + G(leaf(1), 'scale(-1 1)') + leaf(1) + X(S, 'M-40 66L-46 22L-22 40L0 8L22 40L46 22L40 66Z', S.H(GO[0], [.5, GO[1]], GO[2]), P('M8 0L22 40L46 22V70H12Z', '#8a5410', 0, '', 'opacity=".3"'), 3.4) + RC(-42, 62, 84, 13, S.H(GO[0], GO[2]), 3.2, 4) + EL(-46, 20, 5.5, 5.5, '#ffe9a0', 2.8) + EL(46, 20, 5.5, 5.5, '#ffe9a0', 2.8) + EL(0, 8, 6.500, 6.500, '#ffe9a0', 2.8) + EL(0, 54, 7, 7, '#e8455a', 2.8) + EL(-24, 57, 4.500, 4.500, '#5aa8ff', 2.4) + EL(24, 57, 4.500, 4.500, '#5aa8ff', 2.4))); }
  else { const sw = q => G(P('M-6 34V-34L0 -44L6 -34V34Z', S.H('#eef2fa', '#7a8298'), 2.8) + RC(-17, 32, 34, 8, GO[1], 2.8, 2) + RC(-4, 40, 8, 16, WD[1], 2.6, 2) + EL(0, 60, 5.500, 5.500, GO[1], 2.6), `translate(80 40) rotate(${q * 128}) scale(1.02)`);
    S.add(S.glow(80, 44, 78, 52, '#e0483a', .55), sw(1), sw(-1), at(80, 42, 1, X(S, 'M-32 -6Q-32 -38 0 -38Q32 -38 32 -6Q32 10 20 16V30H-20V16Q-32 10 -32 -6Z', S.H('#f6eede', [.6, '#d4c4b4'], '#8a7684'), P('M14 -42Q26 -8 10 34H40V-42Z', '#5a4256', 0, '', 'opacity=".28"'), 3.4) + P('M-22 -4Q-20 -14 -11 -12Q-3 -10 -6 0Q-10 8 -17 6Q-23 4 -22 -4ZM22 -4Q20 -14 11 -12Q3 -10 6 0Q10 8 17 6Q23 4 22 -4Z', '#1c0c18', 2) + P('M0 5L-4.500 13H4.500Z', '#1c0c18', 1.6) + L('M-10 20V30M0 20V30M10 20V30', OL, 2.6) + EL(-13, -3, 2.600, 2.600, '#ff5a4a', 0) + EL(13, -3, 2.600, 2.600, '#ff5a4a', 0))); }
  return box(S, 160, 84); }

/* ---------- Wegwahl: gezeichnetes Beiwerk in den unteren Ecken (wird in MT_DECO eingesetzt) ---------- */
const deco = {
  forest(){ const S = mk(1601), fr = (x, yb, h, a, c) => { let o = ''; const n = 9; for(let i = 0; i < n; i++){ const t = i / n, y = -h * (.12 + t * .84), l = h * .34 * Math.sin(Math.PI * Math.min(.98, .22 + t * .74)); o += [1, -1].map(s => P(`M0 ${f(y)}C${f(s * l * .4)} ${f(y - h * .1)} ${f(s * l * .9)} ${f(y - h * .08)} ${f(s * l)} ${f(y - h * .02)}C${f(s * l * .7)} ${f(y + h * .035)} ${f(s * l * .3)} ${f(y + h * .045)} 0 ${f(y + h * .03)}Z`, s > 0 ? c[1] : c[0], 2.6)).join(''); }
      return G(o + P(`M0 ${f(-h * .92)}Q${f(h * .05)} ${f(-h * 1.02)} 0 ${f(-h * 1.1)}Q${f(-h * .05)} ${f(-h * 1.02)} 0 ${f(-h * .92)}Z`, c[0], 2.4) + L(`M0 0V${f(-h)}`, OL, 6) + L(`M0 0V${f(-h)}`, c[2], 2.8), `translate(${x} ${yb}) rotate(${a})`); };
    const A = ['#8ad060', '#4a9a3e', '#c8f08a'], B = ['#5aa84a', '#2e7038', '#a0d878'];
    const side = (q, o) => G(fr(112, 706, 250, 16, B) + fr(40, 706, 230, -3, A) + fr(178, 708, 150, 32, A) + o + EVART.union([S.puff(20, 694, 70, 34, 9), S.puff(108, 704, 74, 28, 9), S.puff(204, 710, 50, 20, 9)], S.V('#6aa040', '#2a5a2c'), 3.4) + L('M-10 676Q20 664 56 676M78 690Q108 680 140 690', '#a0d060', 4, .7), q > 0 ? 'translate(16 0)' : 'translate(1264 0) scale(-1 1)');
    S.add('<g class="s2-l">', side(1, S.rock(206, 700, 64, 40, ['#a8a48c', '#7a7866', '#4c4a42'])), S.mush(258, 706, 1.05, ['#ff8a7a', '#e03a3a', '#8a1a24'], 0), S.mush(292, 708, .7, ['#ff8a7a', '#e03a3a', '#8a1a24'], 0), S.mush(140, 694, .9, ['#ffd890', '#e0943a', '#8a5018'], 0), '</g><g class="s2-r">', side(-1, ''), '</g>');
    /* Falter und Kaefer wie im Herbarium aufgesteckt */
    const fl = (x, y, z, r, c) => G([1, -1].map(s => G(P('M2 -2C10 -26 36 -26 34 -8C33 4 14 6 2 2ZM2 2C16 4 26 14 20 24C12 30 4 14 2 4Z', S.H(c[0], c[1]), 2.8) + EL(22, -12, 4, 4, '#fff2b8', 1.6), s > 0 ? '' : 'scale(-1 1)')).join('') + P('M-3 -10Q0 -14 3 -10V14Q0 18 -3 14Z', '#3a2414', 2.2) + L('M-1 -12Q-6 -22 -11 -22M1 -12Q6 -22 11 -22', OL, 2), `translate(${x} ${y}) rotate(${r}) scale(${z})`);
    S.add(fl(196, 214, 1, -18, ['#ffb04a', '#d8542a']), '<g class="s2-f">', fl(1096, 250, .85, 20, ['#7ac0ff', '#3a62c8']), '</g>');
    return S.end(0); },
  night(){ const S = mk(1602), SK = (x, yb, z) => at(x, yb, z, X(S, 'M-24 -22Q-24 -48 0 -48Q24 -48 24 -22Q24 -12 16 -8V0H-16V-8Q-24 -12 -24 -22Z', S.H('#efe6da', [.6, '#c8bcc4'], '#7e7090'), P('M10 -52Q20 -20 8 4H34V-52Z', '#4a3c60', 0, '', 'opacity=".3"'), 3) + EL(-9, -22, 6, 6.500, '#160c20', 1.6) + EL(10, -22, 6, 6.500, '#160c20', 1.6) + P('M0 -15L-3 -9H4Z', '#160c20', 1.2) + L('M-7 -7V0M0 -7V0M7 -7V0', OL, 2.2));
    const bk = (x, y, w, h, c, r = 0) => G(RC(0, -h, w, h, S.V(c[0], c[1]), 2.8, 2) + RC(w * .12, -h + 2.500, 4, h - 5, '#e0b040', 0) + RC(w * .8, -h + 2.500, 4, h - 5, '#e0b040', 0), `translate(${x} ${y}) rotate(${r})`);
    /* Steinsims mit Konsolen, darauf Kerzen, Schaedel, Buecher, Rabe */
    S.add(S.glow(150, 590, 190, 130, '#ffb050', .32));
    S.add(P('M84 676H112V694Q98 716 84 700ZM236 676H264V700Q250 716 236 694Z', S.V('#6a6090', '#2e2850'), 3), X(S, 'M44 652H304V678H44Z', S.V('#8a80b0', '#4a4274'), L('M112 652V678M190 652V678M262 652V678', '#2a2448', 2.4, .8) + L('M48 656H300', '#c8bce8', 2.6, .5), 3.4));
    S.add(S.candle(74, 652, 54), S.candle(98, 652, 32), SK(140, 652, 1.05), bk(176, 652, 70, 14, ['#c0405a', '#6a1c38']), bk(182, 638, 60, 12, ['#3f7ad0', '#234680']), bk(178, 626, 62, 11, ['#3f9a62', '#1f5236'], -3), S.candle(272, 652, 42));
    S.add(L('M66 652Q64 662 68 668M106 652Q106 660 104 664M280 652Q280 662 277 667', '#e8dcc0', 5));
    /* Spinnweben oben links, Kette mit Laterne */
    const web = 'M16 58Q70 74 96 60M16 58Q30 104 18 140M16 58L104 128M42 66Q46 82 24 86M66 68Q66 104 20 114M92 62Q92 118 40 130Q28 134 18 138';
    S.add(L(web, '#c8b8f0', 1.8, .42));
    return S.end(0); },
  mountain(){ const S = mk(1603), IC = ['#e8fbff', '#8ad4f4', '#3f86b8'], RK = ['#a0acc0', '#6c788e', '#3e475a'];
    S.add('<g class="s2-r">', S.glow(1160, 620, 200, 130, '#7ae0ff', .3), cluster(1176, 700, 1, [[-52, 0, 30, 104, -20, IC], [40, 2, 32, 118, 18, IC], [-14, 0, 40, 168, -5, IC], [16, 4, 26, 92, 8, IC], [70, 6, 20, 60, 32, IC]]));
    S.add(S.rock(1088, 706, 92, 62, RK), S.rock(1236, 706, 74, 54, RK), S.rock(1168, 708, 70, 34, RK), P('M1052 676Q1072 648 1096 656Q1112 662 1118 674Q1090 668 1052 676Z', '#f0f6ff', 2.4));
    /* Spitzhacke lehnt am Fels, Grubenlampe an der Kette oben rechts */
    S.add(G(P('M-6 6H6L5 -112H-5Z', S.H(WD[0], WD[2]), 3) + X(S, 'M-62 -92Q-30 -126 0 -124Q30 -126 62 -92Q30 -108 12 -106V-98H-12V-106Q-30 -108 -62 -92Z', S.V(IR[0], [.5, IR[1]], IR[2]), '', 3.2), 'translate(1034 702) rotate(-16)'), '</g>');
    S.add(L('M1196 84V150', OL, 6) + L('M1196 84V150', '#8a94a6', 2.8), S.glow(1196, 188, 120, 110, '#ffc060', .45, 'ea-flick'), P('M1180 160Q1196 142 1212 160', 'none', 3.2), X(S, 'M1174 170H1218V212H1174Z', S.H('#ffe08a', [.5, '#ffb040'], '#d8782a'), S.flame(1196, 210, .5) + L('M1188 166V216M1204 166V216', OL, 2.8), 3.2), RC(1169, 160, 54, 11, S.H('#8a94a6', '#3e475a'), 3, 3), RC(1169, 210, 54, 11, S.H('#8a94a6', '#3e475a'), 3, 3));
    S.add(S.rock(226, 706, 70, 40, RK), S.rock(276, 708, 46, 24, RK), P('M196 690Q216 668 238 674Q252 680 258 690Q230 684 196 690Z', '#f0f6ff', 2.2));
    return S.end(0); },
  desert(){ const S = mk(1604), T = ['#f0c890', '#c88a50', '#7a4a28'], N = '#1e4a9a';
    const vase = (x, yb, z, c) => at(x, yb, z, EL(0, 1, 34, 6, '#000', 0, '', 'opacity=".4"') + L('M-20 -88Q-40 -84 -30 -62M20 -88Q40 -84 30 -62', OL, 11) + L('M-20 -88Q-40 -84 -30 -62M20 -88Q40 -84 30 -62', c[1], 5) + X(S, 'M-13 -100H13L10 -82Q38 -68 34 -36Q30 -8 14 0H-14Q-30 -8 -34 -36Q-38 -68 -10 -82Z', S.H(c[0], [.5, c[1]], c[2]), L('M-40 -58H40M-40 -28H40', N, 6) + L('M-34 -43L-26 -50L-18 -36L-10 -50L-2 -36L6 -50L14 -36L22 -50L30 -36L36 -43', '#8a2a1c', 3.4) + P('M12 -104Q26 -50 10 6H44V-104Z', '#3a1c10', 0, '', 'opacity=".28"'), 3.4) + RC(-17, -108, 34, 10, c[0], 3, 4));
    const bowl = (x, yb, z) => at(x, yb, z, EL(0, 2, 34, 6, '#000', 0, '', 'opacity=".4"') + S.glow(0, -118, 130, 110, '#ff9a3a', .5, 'ea-flick') + P('M-20 0L-6 -70H6L20 0L10 0L0 -48L-10 0Z', S.H(GO[1], GO[2]), 3) + S.flame(-12, -92, .8) + S.flame(13, -92, .85) + S.flame(0, -90, 1.25) + X(S, 'M-40 -96H40Q36 -68 12 -64H-12Q-36 -68 -40 -96Z', S.H(GO[0], [.5, GO[1]], GO[2]), L('M-40 -84H40', N, 5), 3.4) + RC(-44, -101, 88, 9, S.H(GO[0], GO[2]), 3, 4));
    /* Katzenstatue, sitzt nach links */
    const cat = (x, yb, z) => at(x, yb, z, RC(-40, -16, 86, 18, S.H(T[0], T[2]), 3.4, 2) + L('M34 -18Q58 -22 52 -48', OL, 12) + L('M34 -18Q58 -22 52 -48', '#2e3a6e', 6) + X(S, 'M-22 -16V-62Q-26 -80 -16 -92L-34 -98Q-38 -108 -26 -114L-22 -134L-10 -120H2L12 -134L15 -112Q18 -98 8 -90Q34 -66 38 -16Z', S.H('#4a5aa0', [.5, '#2e3a6e'], '#171e40'), P('M16 -60Q4 -40 12 -14H44V-60Z', '#0e1430', 0, '', 'opacity=".4"') + L('M12 -16Q-2 -34 14 -50', OL, 2.6, .8), 3.4) + P('M-20 -88Q-6 -78 9 -87L12 -78Q-6 -66 -22 -78Z', GO[1], 2.8) + EL(-6, -74, 5, 5, '#e0483a', 2.4) + P('M-22 -104Q-15 -110 -8 -103Q-15 -99 -22 -104Z', '#ffe08a', 2) + L('M12 -132L13 -116', GO[1], 2.6));
    S.add('<g class="s2-l">', vase(118, 702, 1.15, T), vase(182, 703, .82, ['#e89a6a', '#b05a36', '#662a1c']), bowl(262, 703, .95), '</g><g class="s2-r">', cat(1140, 703, 1.2), '</g>', P('M66 703Q180 690 330 703ZM1040 703Q1130 692 1212 703Z', '#c8924a', 2.6));
    return S.end(0); } };
const C = {}, get = (k, fn) => C[k] || (C[k] = fn());
const nest = s => s.replace('<svg ', '<svg x="0" y="0" width="1280" height="720" ');
return {dawn:() => get('dawn', dawn), fall:() => get('fall', fall), hall:() => get('hall', hall), crest:w => get('cr' + (w ? 1 : 0), () => crest(w)), deco:k => get('d' + k, () => { try { return nest(deco[k]()); } catch(e){ console.warn('scrb', k, e); return ''; } }), raw:{dawn, fall, hall, crest, deco}};
})();
