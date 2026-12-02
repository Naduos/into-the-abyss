/* === Nightblade (intern assassin), Neufassung 02.12.: gesichtsloser Kapuzen-Assassine (tiefe schwarze Kapuze, glimmende Augenpunkte, langer zerfetzter Mantel,
       Leder-Kreuzgurte mit Schnallen, Gürtel mit Taschen, Armschienen) mit je einem langen Dolch in jeder Hand, Klingen nach unten.
       Idle (Atmen, Saum weht, Klingenblitzen, Schatten-Flackern), Ruhe-Moment (dreht den rechten Dolch, wechselt links die Griffhaltung),
       Angriff (Doppelhieb, Back Attack mit Schattenschritt), Tod (Figur löst sich in der Nacht auf, nur die zwei Klingen fallen und bleiben im Boden stecken) === */
const NBM = (() => {
  const OL = '#06070c', MOON = '#e6eeff', GLOW = '#9cb8f0', HL = '#8a98bc';
  /* Hand (hx,hy) → Spitze (tx,ty): Knauf, Griff, Parierstange, lange schmale Klinge mit Kehle und Glanzlauf */
  const dagger = (hx, hy, tx, ty, cls) => {
    const L = Math.hypot(tx - hx, ty - hy), ux = (tx - hx) / L, uy = (ty - hy) / L, px = -uy, py = ux, P = (k, w = 0) => [hx + ux * k + px * w, hy + uy * k + py * w], f = p => p.map(v => v.toFixed(1)).join(' ');
    const g0 = P(-8), g1 = P(5), gd = [P(5.6, -5), P(5.6, 5), P(7.6, 4), P(7.6, -4)], b0 = P(7.6, -1.9), b1 = P(7.6, 1.9), m1 = P(L * .78, 1.5), m0 = P(L * .78, -1.5), tip = P(L);
    return `<g class="${cls}">
    <path d="M${f(g0)} L${f(g1)}" stroke="${OL}" stroke-width="4.4" stroke-linecap="round"/><path d="M${f(g0)} L${f(g1)}" stroke="#3a3040" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M${f(P(-5, -1.2))} L${f(P(-5, 1.2))} M${f(P(-2, -1.2))} L${f(P(-2, 1.2))} M${f(P(1, -1.2))} L${f(P(1, 1.2))}" stroke="#7a6a80" stroke-width=".7"/>
    <circle cx="${P(-9)[0].toFixed(1)}" cy="${P(-9)[1].toFixed(1)}" r="2.3" fill="url(#nbSil)" stroke="${OL}" stroke-width="1"/>
    <path d="M${f(b0)} L${f(m0)} L${f(tip)} L${f(m1)} L${f(b1)}Z" fill="url(#nbBlade)" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M${f(P(9, .3))} L${f(P(L * .8, .3))}" stroke="#6a7aa0" stroke-width=".8"/>
    <path d="M${f(P(9, -.8))} L${f(P(L * .84, -.6))}" stroke="#fff" stroke-width=".8" stroke-linecap="round" opacity=".9"/>
    <path class="nb-shine" d="M${f(P(8))} L${f(tip)}" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-dasharray="6 60" stroke-dashoffset="66" opacity=".95" style="filter:drop-shadow(0 0 2px ${GLOW})"/>
    <path d="M${f(gd[0])} L${f(gd[1])} L${f(gd[2])} L${f(gd[3])}Z" fill="url(#nbSil)" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
  </g>`; };
  return {OL, MOON, GLOW, HL, dagger, HL_L:[40, 113.5], HL_R:[84, 113.5], TIP_L:[29, 151], TIP_R:[95, 151]};
})();
(() => {
const {sv, lg, shadow} = A3, {OL, GLOW, HL} = NBM;
const defs = lg('nbCoat', '#4c5370', '#15161f') + lg('nbHood', '#545c7a', '#171922') + lg('nbTun', '#3c4054', '#1a1b25') + lg('nbLeg', '#30324a', '#13141c') +
  lg('nbLeath', '#7a5a42', '#30211a') + lg('nbSil', '#ffffff', '#93a2cc') + lg('nbBoot', '#3c394c', '#111017') + lg('nbGlove', '#3a3a48', '#15151c') +
  `<linearGradient id="nbBlade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#cdd8f0"/><stop offset="1" stop-color="#6c7ca4"/></linearGradient>
  <radialGradient id="nbVoid" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#000"/><stop offset=".7" stop-color="#07080d"/><stop offset="1" stop-color="#1e2230"/></radialGradient>
  <radialGradient id="nbMist"><stop offset="0" stop-color="#3a4060" stop-opacity=".55"/><stop offset=".6" stop-color="#1c2034" stop-opacity=".25"/><stop offset="1" stop-color="#0c0e18" stop-opacity="0"/></radialGradient>`;
/* Schattenschwaden um die Füße (nur unten, nie über Nachbarn/HUD) */
const wisp = (cx, cy, rx, ry, dx, dur, beg, op) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#nbMist)" opacity="0">
  <animate attributeName="opacity" values="0;${op};${op};0" keyTimes="0;.3;.7;1" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/>
  <animateTransform attributeName="transform" type="translate" values="${-dx} 0;${dx} -3" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/></ellipse>`;
const mistBack = `<g class="nb-mist">${wisp(60, 148, 32, 8, -16, 8, 0, .9)}${wisp(66, 153, 26, 6, -12, 9.5, -4, .7)}</g>`;
const mistFront = `<g class="nb-mist">${wisp(62, 157, 28, 5, 14, 7.5, -2.5, .7)}</g>`;
/* langer Mantel hinten: zerfetzter Saum bis zu den Stiefeln */
const hem = (x0, x1, y, n) => { let s = ''; for(let i = 1; i <= n; i++){ const x = x0 + (x1 - x0) * i / n, xm = x0 + (x1 - x0) * (i - .5) / n; s += ` L${xm.toFixed(1)} ${y - 4 - (i % 2) * 2} L${x.toFixed(1)} ${y + (i % 3 ? 2 : 4)}`; } return s; };
const coatB = `<g class="nb-coatB"><path d="M46 84 Q35 112 28 150${hem(28, 96, 150, 8)} Q89 112 78 84Z" fill="url(#nbCoat)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M38 112 Q34 130 31 146 M86 112 Q90 130 93 146" stroke="${HL}" stroke-width="1" fill="none" opacity=".55"/></g>`;
const leg = (x, bx) => `<path d="M${x} 118 H${x + 8} L${x + 8.4} 146 H${x - .4}Z" fill="url(#nbLeg)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M${x - .6} 128 L${x + 8.6} 126.6 L${x + 8.6} 130.6 L${x - .6} 132Z" fill="url(#nbLeath)" stroke="${OL}" stroke-width=".9"/>
  <path d="M${bx} 139 H${bx + 10} V151 Q${bx + 15} 152 ${bx + 16} 157 H${bx - 1} Q${bx - 2} 148 ${bx} 146Z" fill="url(#nbBoot)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M${bx - .4} 142 H${bx + 10.4} V145 H${bx - .4}Z" fill="url(#nbLeath)" stroke="${OL}" stroke-width=".8"/><rect x="${bx + 3.6}" y="141.6" width="3" height="3.8" rx=".6" fill="url(#nbSil)" stroke="${OL}" stroke-width=".7"/>
  <path d="M${bx + 1.4} 147 V154" stroke="${HL}" stroke-width=".9" opacity=".75"/>`;
const legs = `<g class="nb-legs">${leg(53.6, 52.2)}${leg(62.4, 62.2)}</g>`;
const strap = (x0, y0, x1, y1) => `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${OL}" stroke-width="4.4" stroke-linecap="round"/><path d="M${x0} ${y0} L${x1} ${y1}" stroke="url(#nbLeath)" stroke-width="2.8" stroke-linecap="butt"/>
  <path d="M${x0} ${y0 - .9} L${x1} ${y1 - .9}" stroke="#b08a68" stroke-width=".55" opacity=".8"/>`;
const buckle = (x, y, r = 0) => `<rect x="${x - 2}" y="${y - 2.2}" width="4" height="4.4" rx=".7" fill="none" stroke="${OL}" stroke-width="2.2" transform="rotate(${r} ${x} ${y})"/><rect x="${x - 2}" y="${y - 2.2}" width="4" height="4.4" rx=".7" fill="none" stroke="url(#nbSil)" stroke-width="1.1" transform="rotate(${r} ${x} ${y})"/>`;
const pouch = x => `<path d="M${x} 119 H${x + 7} V127 Q${x + 3.5} 129 ${x} 127Z" fill="url(#nbLeath)" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/><path d="M${x - .3} 119 H${x + 7.3} L${x + 6.4} 122.4 H${x + .6}Z" fill="#4a3426" stroke="${OL}" stroke-width=".9"/><circle cx="${x + 3.5}" cy="122" r=".9" fill="url(#nbSil)"/>`;
const torso = `<g class="nb-torso">
  <path d="M49 84 Q62 80 75 84 L76.4 118 Q62 121 47.6 118Z" fill="url(#nbTun)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M52 86.4 Q57 83.6 62 83.2" stroke="${HL}" stroke-width="1" fill="none" opacity=".8" stroke-linecap="round"/>
  ${strap(50, 88, 75, 108)}${strap(50, 96.6, 75.4, 116)}${strap(74.6, 88, 49.4, 110)}
  ${buckle(62.3, 98, 38)}${buckle(56.4, 101.2, -40)}${buckle(68.6, 110.6, 38)}
  <path d="M47.4 114.6 H76.6 L76.8 120.6 H47.2Z" fill="#2a1e18" stroke="${OL}" stroke-width="1.3"/><path d="M48.4 115.8 H75.6" stroke="#8a6a50" stroke-width=".7"/>
  ${buckle(62, 117.6)}${pouch(48.6)}${pouch(68.4)}
</g>`;
/* Mantel vorne: zwei offene Bahnen bis zu den Stiefeln, zerfetzt */
const coatF = `<g class="nb-coatF">
  <path d="M48.4 84 Q45 104 46 118 Q45 134 37 151 L41 148 L43.6 154 L47 148.6 L50 152 L52.4 143 Q54 128 54 120 Q53.4 100 52.4 86Z" fill="url(#nbCoat)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M51.2 92 Q52 112 51 140" stroke="${HL}" stroke-width="1.2" fill="none" opacity=".75"/><path d="M47.6 98 Q46.4 118 42.4 142" stroke="#2a2e40" stroke-width="1" fill="none"/>
  <path d="M75.6 84 Q79 104 78 118 Q79 134 87 151 L83 148 L80.4 154 L77 148.6 L74 152 L71.6 143 Q70 128 70 120 Q70.6 100 71.6 86Z" fill="url(#nbCoat)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M72.8 92 Q72 112 73 140" stroke="${HL}" stroke-width="1" fill="none" opacity=".55"/>
</g>`;
/* Arm: Ärmel, Armschiene mit Nieten, Handschuh-Faust */
const arm = (side) => { const m = side < 0, X = x => m ? x : 124 - x, sx = X(50), hx = X(40);
  return `<path d="M${sx} 87 Q${X(44)} 96 ${X(41)} 109" stroke="${OL}" stroke-width="10.5" fill="none" stroke-linecap="round"/><path d="M${sx} 87 Q${X(44)} 96 ${X(41)} 109" stroke="url(#nbCoat)" stroke-width="7.4" fill="none" stroke-linecap="round"/>
  <path d="M${X(47.6)} 89 Q${X(44)} 95 ${X(42.4)} 101" stroke="${HL}" stroke-width="1" fill="none" opacity=".8"/>
  <path d="M${X(36.4)} 100.6 L${X(46)} 102 L${X(45.2)} 109.4 L${X(36.2)} 108.2Z" fill="url(#nbLeath)" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>
  <path d="M${X(37)} 104.4 L${X(45.6)} 105.6" stroke="#2a1d16" stroke-width=".8"/>${[[38.6, 102.6], [43.4, 103.2], [38.4, 106.8], [43.2, 107.4]].map(([x, y]) => `<circle cx="${X(x)}" cy="${y}" r=".75" fill="url(#nbSil)"/>`).join('')}
  <circle cx="${hx}" cy="113.5" r="4.8" fill="url(#nbGlove)" stroke="${OL}" stroke-width="1.3"/><path d="M${X(37.4)} 111.4 Q${X(39.4)} 109.8 ${X(42)} 110.4" stroke="${HL}" stroke-width="1" fill="none"/>
  <path d="M${X(36.4)} 114.4 Q${X(40)} 116.4 ${X(43.6)} 114.4" stroke="${OL}" stroke-width=".8" fill="none"/>`; };
const armL = `<g class="nb-armLw"><g class="nb-armL">${arm(-1)}</g></g>`, armR = `<g class="nb-armRw"><g class="nb-armR">${arm(1)}</g></g>`;
const bladeL = `<g class="nb-bladeLw"><g class="nb-bladeLa"><g class="nb-bladeL">${NBM.dagger(...NBM.HL_L, ...NBM.TIP_L, 'nb-dagL')}</g></g></g>`;
const bladeR = `<g class="nb-bladeRw"><g class="nb-bladeRa"><g class="nb-bladeR">${NBM.dagger(...NBM.HL_R, ...NBM.TIP_R, 'nb-dagR')}</g></g></g>`;
/* Schulterumhang der Kapuze, zerfetzt */
const cape = `<g class="nb-cape"><path d="M46 79 Q39.4 86 39.6 96.4 L42.8 93.2 L45.4 97.6 L48.6 93 L51.4 96.4 Q56 91 62 90 Q68 91 72.6 96.4 L75.4 93 L78.6 97.6 L81.2 93.2 L84.4 96.4 Q84.6 86 78 79 Q62 86 46 79Z" fill="url(#nbHood)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M44 84 Q41.2 88.4 41.2 93.6" stroke="${HL}" stroke-width="1.2" fill="none" opacity=".85" stroke-linecap="round"/><path d="M80 84 Q82.8 88.4 82.8 93.4" stroke="${HL}" stroke-width=".9" fill="none" opacity=".55"/>
  <path d="M52 88 Q57 86 62 86.4" stroke="#2a2e40" stroke-width="1" fill="none"/></g>`;
const eyes = `<g class="nb-eyes" style="filter:drop-shadow(0 0 2px #6aa8ff) drop-shadow(0 0 1px #d8ecff)">
  <ellipse cx="56.4" cy="64" rx="2.5" ry="1" transform="rotate(14 56.4 64)" fill="#d4eaff"/><ellipse cx="67.6" cy="64" rx="2.5" ry="1" transform="rotate(-14 67.6 64)" fill="#d4eaff"/>
  <animate attributeName="opacity" values=".8;1;.8;.8;.1;.8" keyTimes="0;.3;.6;.93;.95;1" dur="5.3s" repeatCount="indefinite"/></g>`;
const head = `<g class="nb-headw"><g class="nb-head">
  <g class="nb-hood"><path d="M40.4 70 Q37 44 52 31 Q59 25 63.6 20.6 Q66.4 25.6 72 31 Q87 44 83.6 70 Q83 80 76 86 Q62 90 48 86 Q41 80 40.4 70Z" fill="url(#nbHood)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M44.6 60 Q44 41 57 30.4" stroke="#9aa8cc" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".9"/><path d="M80 48 Q83 58 82 70" stroke="${HL}" stroke-width="1" fill="none" opacity=".7"/>
  <path d="M63.4 23 Q65 32 62.4 42" stroke="#22263a" stroke-width="1.1" fill="none"/><path d="M45 76 Q50 84 58 86.4 M79 76 Q74 84 66 86.4" stroke="#22263a" stroke-width="1" fill="none"/>
  <path d="M47.4 66 Q47 46 62 43.2 Q77 46 76.6 66 Q76 79.4 62 82.4 Q48 79.4 47.4 66Z" fill="url(#nbVoid)" stroke="#262a3c" stroke-width="1.4"/>
  <path d="M49.4 60 Q50.4 47.4 62 45.2" stroke="#7c88ac" stroke-width="1" fill="none" opacity=".75" stroke-linecap="round"/></g>
  ${eyes}
</g></g>`;
/* gelegentliches Schatten-Flackern: dunkle Fetzen zucken kurz an den Mantelrändern auf (alle 7 s, ~0,3 s) */
const shred = (d, dx, dy) => `<path d="${d}" fill="#14161f" stroke="#4a5478" stroke-width=".8" opacity="0"><animate attributeName="opacity" values="0;0;.85;.4;0;0" keyTimes="0;.9;.92;.95;.97;1" dur="7s" begin="-2s" repeatCount="indefinite"/>
  <animateTransform attributeName="transform" type="translate" values="0 0;0 0;${dx * .4} ${dy * .4};${dx} ${dy};${dx} ${dy}" keyTimes="0;.9;.92;.97;1" dur="7s" begin="-2s" repeatCount="indefinite"/></path>`;
const flick = `<g class="nb-flick">${shred('M32 126 Q26 120 22 122 Q26 126 28 132Z', -5, -6)}${shred('M92 120 Q98 114 102 116 Q97 120 95 126Z', 5, -6)}${shred('M36 146 Q29 144 26 148 Q31 150 35 152Z', -6, -2)}${shred('M42 60 Q35 54 32 56 Q36 60 39 66Z', -4, -5)}${shred('M84 58 Q90 52 93 54 Q89 58 86 64Z', 4, -5)}</g>`;
const body = `${mistBack}${shadow(38)}
<g class="nb-body"><g class="nb-fl"><animate attributeName="opacity" values="1;1;.7;1;.85;1;1" keyTimes="0;.9;.915;.93;.95;.965;1" dur="7s" begin="-2s" repeatCount="indefinite"/>
${coatB}${legs}${torso}${coatF}${bladeL}${armL}${bladeR}${armR}${cape}${head}
</g>${flick}</g>${mistFront}`;
SPEC_ART.assassin = sv(body, defs); try { SPEC_ART_BASE.assassin = SPEC_ART.assassin; } catch(e){}
try { ART_ANIM.assassin = ''; } catch(e){}
/* Klingenblitzen: Glanz läuft abwechselnd über beide Klingen */
SPEC_ART.assassin = SPEC_ART.assassin.replace(/(<path class="nb-shine"[^>]*?)\/>/g, (m, a, i) => `${a}><animate attributeName="stroke-dashoffset" values="66;66;0;0" keyTimes="0;.55;.78;1" dur="4.6s" begin="${i > SPEC_ART.assassin.length / 2 ? -2.3 : 0}s" repeatCount="indefinite"/></path>`);
try { SPEC_ART_BASE.assassin = SPEC_ART.assassin; } catch(e){}
/* Klassenfarbe Mondsilber, eigenes Passiv-Icon (Shadow Kill: Dolch vor Schatten-Kapuze) */
try { const sp = SPECS.assassin.find(x => x.id === 'assassin'); if(sp) sp.color = '#a9bde6'; } catch(e){}
try { SVG.nbKillIcon = `<svg width="18" height="18" viewBox="0 0 40 40"><path d="M8 34 Q6 14 20 5 Q34 14 32 34Z" fill="#2a2e40" stroke="#06070c" stroke-width="2"/><path d="M13 30 Q12 17 20 12 Q28 17 27 30Z" fill="#05060a"/>
  <ellipse cx="17" cy="21" rx="2" ry=".9" fill="#d4eaff"/><ellipse cx="23" cy="21" rx="2" ry=".9" fill="#d4eaff"/><path d="M11 9 Q8 13 9 20" stroke="#9aa8cc" stroke-width="1.4" fill="none"/>
  <path d="M30 6 L33.4 9.4 L15 31 L12 31.6 L12.6 28.6Z" fill="#dfe8ff" stroke="#06070c" stroke-width="1.4" stroke-linejoin="round"/><path d="M30.6 8 L14 29" stroke="#fff" stroke-width=".8"/>
  <path d="M10 27 L16.6 33.6" stroke="#06070c" stroke-width="4" stroke-linecap="round"/><path d="M10 27 L16.6 33.6" stroke="#a9bde6" stroke-width="2" stroke-linecap="round"/></svg>`;
  SPEC_PASSIVE_ICON.assassin = 'nbKillIcon'; } catch(e){}
})();

/* ---------- Ruhe-Moment: dreht den rechten Dolch einmal in der Hand, dann wirft die linke Hand ihren Dolch kurz hoch, er dreht sich und wird wieder gefangen ---------- */
IDLE.assassin = function(h){
  const arm = a3Q(h, '.nb-armR'), ba = a3Q(h, '.nb-bladeRa'), bl = a3Q(h, '.nb-bladeR'), armL = a3Q(h, '.nb-armL'), baL = a3Q(h, '.nb-bladeLa'), blL = a3Q(h, '.nb-bladeL'); if(!arm || !bl) return null;
  const D = 3600, [hx, hy] = NBM.HL_R, [lx, ly] = NBM.HL_L;
  const lift = [{transform:'none'}, {transform:'rotate(-16deg)', offset:.12}, {transform:'rotate(-16deg)', offset:.42}, {transform:'none', offset:.52}, {transform:'none'}];
  a3An(arm, 74, 88, lift, D); a3An(ba, 74, 88, lift, D);
  a3An(bl, hx, hy, [{transform:'none'}, {transform:'none', offset:.13}, {transform:'rotate(-200deg)', offset:.27}, {transform:'rotate(-360deg)', offset:.38, easing:'cubic-bezier(.2,.6,.3,1)'}, {transform:'rotate(-360deg)'}], {duration:D, easing:'cubic-bezier(.5,0,.6,1)'});
  const liftL = [{transform:'none'}, {transform:'none', offset:.48}, {transform:'rotate(12deg)', offset:.55}, {transform:'rotate(12deg)', offset:.86}, {transform:'none', offset:.94}, {transform:'none'}];
  a3An(armL, 50, 88, liftL, D); a3An(baL, 50, 88, liftL, D);
  a3An(blL, lx, ly, [{transform:'none'}, {transform:'none', offset:.54, easing:'cubic-bezier(.2,.6,.4,1)'}, {transform:'translate(-7px,-20px) rotate(170deg)', offset:.64, easing:'cubic-bezier(.6,0,.8,.4)'}, {transform:'translate(-1px,-2px) rotate(350deg)', offset:.73}, {transform:'translate(0,1px) rotate(362deg)', offset:.77}, {transform:'rotate(360deg)', offset:.82}, {transform:'rotate(360deg)'}], {duration:D, easing:'linear'});
  /* Glanz an der Klinge nach der Drehung bzw. beim Umgreifen */
  a3Later(h, D * .38, () => { const r = -16 * Math.PI / 180, [tx, ty] = NBM.TIP_R, x = 74 + (tx - 74) * Math.cos(r) - (ty - 88) * Math.sin(r), y = 88 + (tx - 74) * Math.sin(r) + (ty - 88) * Math.cos(r), p = a3Pos(h, x, y);
    AX.sparks(h, ['#ffffff', '#c8d8ff'], 4, {dx:p.dx, dy:p.dy, dist:10, sz:3.2, shape:'glint', dur:500}); });
  a3Later(h, D * .63, () => { const p = a3Pos(h, 30, 82); AX.sparks(h, ['#ffffff', '#c8d8ff'], 3, {dx:p.dx, dy:p.dy, dist:8, sz:3, shape:'glint', dur:460}); });
  return 'rustle'; };

/* ---------- Angriff: Doppelhieb mit beiden Dolchen (zwei Klingenspuren im X), Back Attack mit Schattenschritt (löst sich in Rauch auf und schlägt von hinten zu) ---------- */
{ const def = ATK_DEFS.assassin, GL = NBM.GLOW;
  const isBack = h => { const c = h._atkCard || h._gxCard; return h._gxAtkType === 'back' || !!(c && c.atk === 'back'); };
  const XG = `<svg viewBox="-20 -20 40 40" width="40" height="40"><path d="M-14 -14 L14 14 M14 -14 L-14 14" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><circle r="3" fill="#fff"/></svg>`;
  def.cols = () => ['#a9bde6', '#1c2030'];
  def.band = () => ({c1:'#1c2030', c2:'#c8d6f4', h:30});
  def.core = function(h, t, o){
    const d = o.delay || 0, alt = o.n % 2 ? -1 : 1, back = isBack(h), first = !o.pierce && !(o.area && o.i);
    if(first) try {                                                    // Held: beide Arme schwingen versetzt, Klingen blitzen
      const kR = [{transform:'none'}, {transform:'rotate(-34deg)', offset:.3}, {transform:'rotate(18deg)', offset:.62}, {transform:'none'}];
      const kL = [{transform:'none'}, {transform:'rotate(30deg)', offset:.3}, {transform:'rotate(-16deg)', offset:.62}, {transform:'none'}];
      const dR = alt > 0 ? 0 : 90, dL = alt > 0 ? 90 : 0;
      a3An(a3Q(h, '.nb-armR'), 74, 88, kR, {duration:400, delay:d + dR}); a3An(a3Q(h, '.nb-bladeRa'), 74, 88, kR, {duration:400, delay:d + dR});
      a3An(a3Q(h, '.nb-armL'), 50, 88, kL, {duration:400, delay:d + dL}); a3An(a3Q(h, '.nb-bladeLa'), 50, 88, kL, {duration:400, delay:d + dL});
      const sv = a3Svg(h); if(sv) sv.querySelectorAll('.nb-shine').forEach((s, i) => s.animate([{strokeDashoffset:66}, {strokeDashoffset:0}], {duration:260, delay:d + 60 + i * 90}));
      if(back && (o.n || 1) === 1){                                    // Schattenschritt: kurz in Rauch aufgelöst
        const sp = AX.sp(h); if(sp) sp.animate([{opacity:1, filter:'none'}, {opacity:.12, filter:'brightness(.3)', offset:.3}, {opacity:.12, filter:'brightness(.3)', offset:.62}, {opacity:1, filter:'none'}], {duration:560, delay:d});
        for(let i = 0; i < 4; i++) AX.icon(h, AXS.smoke, [{transform:`translate(${-14 + i * 10}px,${10 - i * 9}px) scale(.4)`, opacity:0}, {transform:`translate(${-16 + i * 10}px,${4 - i * 9}px) scale(1.1)`, opacity:.9, offset:.3}, {transform:`translate(${-20 + i * 12}px,${-14 - i * 9}px) scale(1.6)`, opacity:0}], 560, {delay:d + i * 30, z:23});
      }
    } catch(e){}
    const hd = d + (back ? 170 : 110);
    if(back) for(let i = 0; i < 3; i++) AX.icon(t, AXS.smoke, [{transform:`translate(${46 + i * 4}px,${-14 + i * 12}px) scale(.3)`, opacity:0}, {transform:`translate(${40 + i * 4}px,${-14 + i * 12}px) scale(1)`, opacity:.9, offset:.3}, {transform:`translate(${50 + i * 6}px,${-26 + i * 10}px) scale(1.5)`, opacity:0}], 520, {delay:d + 40 + i * 25, z:23});
    /* zwei Klingenspuren über Kreuz, die zweite 90 ms später */
    const a1 = back ? -140 : 38, a2 = back ? 140 : -38;
    AX.slash(t, '#7f95c8', {ang:alt > 0 ? a1 : a2, flip:alt < 0, len:128, th:7, delay:hd - 60, dur:230, core:'#f4f8ff'});
    AX.slash(t, '#7f95c8', {ang:alt > 0 ? a2 : a1, flip:alt > 0, len:128, th:7, delay:hd + 30, dur:230, core:'#f4f8ff'});
    AX.icon(t, XG, [{transform:'scale(.3) rotate(-20deg)', opacity:0}, {transform:'scale(1) rotate(0deg)', opacity:1, offset:.35}, {transform:'scale(1.2) rotate(8deg)', opacity:0}], 340, {delay:hd + 40, z:26, cls:'ax-g', c:GL});
    AX.sparks(t, ['#ffffff', '#c8d8ff', '#7f95c8'], 6, {dist:34, sz:3.4, shape:'glint', delay:hd + 40, dur:420});
    AX.flash(t, GL, {delay:hd + 40, b:1.4}); AX.knock(t, (back ? -6 : 6), {delay:hd}); AX.knock(t, (back ? -4 : 4), {delay:hd + 90}); };
}

/* ---------- Tod: die Figur verschwindet in der Nacht (dunkelt ab, löst sich von unten nach oben in Schattenrauch auf, die Augen verlöschen zuletzt);
             nur die zwei Dolche rutschen aus den Händen, fallen und bleiben im Boden stecken ---------- */
DEATH_STYLE.assassin = 'a3nblade';
{ const rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  /* Schattenrauch: Schwaden steigen von unten nach oben aus der Figur */
  let smoke = '';
  for(let i = 0; i < 26; i++){ const fy = 150 - rnd(i, 2) * 112, [x, y] = a3P(42 + rnd(i, 1) * 40, fy), b = .5 + (150 - fy) / 112 * .6 + rnd(i, 3) * .25, dur = 1.1 + rnd(i, 4) * .6, r = 4 + rnd(i, 5) * 5,
      dx = (rnd(i, 7) - .5) * 26, dy = -20 - rnd(i, 8) * 30, c = i % 3 ? '#10121a' : '#262b40';
    smoke += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${c}" opacity="0" style="filter:blur(1.2px)">${a3Smil('opacity', '0;.9;.55;0', dur, b, ' keyTimes="0;.18;.6;1"')}${a3Smil('r', `${(r * .6).toFixed(1)};${(r * 1.9).toFixed(1)}`, dur, b)}
      ${a3SmilT('translate', `0 0;${dx.toFixed(0)} ${dy.toFixed(0)}`, dur, b, ' calcMode="spline" keySplines=".2 .6 .4 1"')}</circle>`; }
  const motes = [...Array(7)].map((_, i) => { const [x, y] = a3P(46 + rnd(i, 11) * 32, 60 + rnd(i, 12) * 80), b = 1 + rnd(i, 13) * .7;
    return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="1.2" fill="#dfe8ff" opacity="0" style="filter:drop-shadow(0 0 2px #8fb0ff)">${a3Smil('opacity', '0;.9;0', 1.1, b)}${a3SmilT('translate', `0 0;${((rnd(i, 14) - .5) * 14).toFixed(0)} -30`, 1.1, b)}</circle>`; }).join('');
  /* Einschlag der beiden Klingen: Staub, Krümel, kleiner Erdhügel um die Spitze (bleibt) */
  const imp = ([tx, ty], dx, T) => { const [ix, iy] = a3P(tx + dx, 158.6);
    return [[-1, 1], [1, .9], [-.5, 1.3], [.7, 1.2]].map(([s, k]) => `<circle cx="${ix}" cy="${iy}" r="2" fill="#3a3646" opacity="0">${a3Smil('opacity', '0;.75;0', .5, T, ' keyTimes="0;.1;1"')}${a3Smil('r', '1.2;4.2', .5, T)}${a3SmilT('translate', `0 0;${(s * 8 * k).toFixed(0)} ${(-5 * k).toFixed(0)}`, .5, T, ' calcMode="spline" keySplines=".2 .6 .4 1"')}</circle>`).join('') +
      [[-1, 1], [1, 1.2]].map(([s, k]) => `<circle cx="${ix}" cy="${iy}" r="1" fill="#5a5466" opacity="0">${a3Smil('opacity', '0;1;1;0', .4, T, ' keyTimes="0;.05;.8;1"')}${a3SmilT('translate', `0 0;${(s * 5 * k).toFixed(0)} ${(-8 * k).toFixed(0)};${(s * 9 * k).toFixed(0)} 2`, .4, T, ' keyTimes="0;.45;1" calcMode="spline" keySplines=".2 .6 .4 1;.6 0 .9 .5"')}</circle>`).join('') +
      `<g opacity="0">${a3Smil('opacity', '0;1', .08, T)}<path d="M${ix - 5} ${iy + .6} Q${ix} ${iy - 2.6} ${ix + 5} ${iy + .6}Z" fill="#2c2822" stroke="#06070c" stroke-width="1"/><path d="M${ix - 2.6} ${iy - .6} Q${ix} ${iy - 1.8} ${ix + 2} ${iy - .8}" stroke="#5a5040" stroke-width=".6" fill="none"/></g>`; };
  DEATH_PROPS.a3nblade = {b:'', f:`${smoke}${motes}${imp(NBM.TIP_L, -1, .9)}${imp(NBM.TIP_R, 1, 1.02)}`};
}
