/* === ENTWURF (nicht eingebaut) Event-Elite „The Conductor“ (Steam Tram, Design: tools/biome_citadel.md 7.8) ===
   Lädt nach common.js (EBA). Stil wie citadel.js: flach, Kontur #140d0a, Verläufe 2–3 Stufen, Glanz nur als feine schwache Linie.
   EBA_ART.conductor(st)  st: {}                 normal (Linse grün, wippt mit dem Fahrtrhythmus, Frackschöße flattern)
                              {duck:1}           „Mind your Heads!“ (Linse amber, tief geduckt, Hand auf der Mütze, Block 16)
                              {bridge:1}         Brückenrunde (Linse rot, geduckt)
                              {punch:1}          Ticket Punch (Lochzange schnappt nach vorn, Papier-Konfetti)
                              {whistle:1}        All Aboard! (Pfeife an der Linse, Dampfstrahl aus der Pfeife)
                              {hurt:1}           unter 50 % (Mütze schief, Sprung in der Laterne, ein Schoß abgerissen, Dampf aus dem Hals)
                              {nohatch:1} / {hatchOnly:1}  Figur ohne Dachluke / nur Dachluke (Tod: Luke bleibt stehen)
                              {nocap:1}          ohne Mütze (Tod: Mütze fliegt als eigenes Bild CONDUCTOR_FX.cap() weg)
                              anim:0             Standbild
   CONDUCTOR_FX: Status-Symbole (timetable(n), lowBridge()), Tram-Dach-Kampfhintergrund (tramBg(), TRAM_FLOOR_CSS),
     Brückenrunde (bridgeBand(t) im Hintergrund, über dem Kampffeld nur Schatten/Staub), Brückenschlag auf einen Helden (bridgeHit(p)),
     Dampfstoß „All Aboard!“ (steamBlast(p)), Lochzangen-Konfetti (confetti(p)). Vorschau: conductor_shot.py */
(() => {
const {anc, OL, n, mix, lt, dk, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, svg, uid} = EBA;
const BR = ['#ffe8a0', '#e0a845', '#a8702c', '#5e3a18'], NV = ['#3e5a9a', '#24386a', '#121c3a'], RED = '#d83a3a';
const LENS = {g:['#d8ffd0', '#5ae06a', '#1a7a3a'], a:['#fff0c0', '#ffb030', '#a85a10'], r:['#ffd8d0', '#ff4a3a', '#8a1010']};
const U = (id, k) => `url(#${id}${k})`;
const ani = st => st.anim !== 0;
const rad = a => a * Math.PI / 180;
const rot = (p, a, o) => { const c = Math.cos(rad(a)), s = Math.sin(rad(a)), x = p[0] - o[0], y = p[1] - o[1]; return [o[0] + x * c - y * s, o[1] + x * s + y * c]; };
const puff = (x, y, r, op = .85) => [[0, 0, 1], [-r * .7, r * .2, .7], [r * .7, r * .15, .75], [0, -r * .5, .7]].map(([dx, dy, k]) => C(x + dx, y + dy, r * k, '#eef0f4', 1.4, ` opacity="${op}"`)).join('');
const risePuff = (x, y, r, dur, delay = 0) => `<g opacity="0">${puff(x, y, r, .9)}<animateTransform attributeName="transform" type="translate" values="0 0;10 -22" dur="${dur}s" begin="${delay}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.85;0" dur="${dur}s" begin="${delay}s" repeatCount="indefinite"/></g>`;
/* Tram-Rad (Abzeichen an der Mütze) */
const wheel = (x, y, r) => C(x, y, r, BR[1], 1) + C(x, y, r * .35, BR[3], 0) + line([0, 60, 120].map(a => `M${n(x + Math.cos(rad(a)) * r * .9)} ${n(y + Math.sin(rad(a)) * r * .9)} L${n(x - Math.cos(rad(a)) * r * .9)} ${n(y - Math.sin(rad(a)) * r * .9)}`).join(' '), BR[3], .7);
/* Konduktor-Mütze (lokal: Mitte unten der Krone bei 0,0, Schirm nach links = vorn) */
const capSvg = (id) => P('M-13 0 L-12 -13 Q0 -18 13 -13 L13 0Z', U(id, 'cap'), 1.8) + P('M-13 -1 L13 -1 L13 3 L-13 3Z', '#1a1010', 1.2)
  + P('M-13 1 Q-22 1 -25 5 Q-16 7 -12 4Z', '#14100e', 1.4) + line('M-12 -11 Q0 -15 12 -11', RED, 1.2, .9) + wheel(-3, -7, 3.6) + hl('M-10 -10 L-9 -3', .3, 1);

EBA_ART.conductor = (st = {}) => { const id = uid('cd', st), a = ani(st), hurt = st.hurt, duck = st.duck || st.bridge, punch = st.punch, wh = st.whistle;
  const L = LENS[st.bridge ? 'r' : st.duck ? 'a' : 'g'];
  const d = defs(lg(id + 'b', BR[0], BR[1], false, BR[3]) + lg(id + 'bv', BR[0], BR[2]) + lg(id + 'nv', NV[0], NV[1], false, NV[2]) + lg(id + 'nd', NV[1], NV[2])
    + lg(id + 'cap', '#3a4c80', '#1c2648') + rg(id + 'gl', '#f4fbff', '#9ab8c8', .35, .3, .9) + rg(id + 'ln', L[0], L[1], .4, .35, .75) + glowG(id + 'lg', L[1], .75)
    + lg(id + 'lv', '#c8ccd4', '#5a5e6a') + rg(id + 'rb', '#ff9a8a', '#b01818', .35, .3, .8) + lg(id + 'ht', '#6a4a2a', '#3a2414'));
  const c = duck ? 1 : 0, P0 = [92, 150];
  /* Körperhaltung: Hüfte senkt sich, Oberkörper neigt nach vorn (links); Punch = Ausfall nach vorn */
  const hip = [P0[0] - (punch ? 8 : 0) - c * 4, P0[1] + c * 26 + (punch ? 6 : 0)], lean = -c * 14 - (punch ? 10 : 0);
  const UP = (p) => { const q = rot(p, lean, P0); return [q[0] + hip[0] - P0[0], q[1] + hip[1] - P0[1]]; };
  const upT = `translate(${n(hip[0] - P0[0])} ${n(hip[1] - P0[1])}) rotate(${lean} ${P0[0]} ${P0[1]})`;
  /* ---- Dachluke unter den Füßen */
  const hatch = P('M40 240 L148 240 L142 250 L46 250Z', U(id, 'ht'), 2) + line('M58 241 L56 249 M76 241 L75 249 M94 241 L94 249 M112 241 L113 249 M130 241 L132 249', '#2a180c', 1, .8)
    + P('M40 238 L148 238 L148 242 L40 242Z', U(id, 'b'), 1.4) + C(46, 240, 1.2, BR[0], 0) + C(142, 240, 1.2, BR[0], 0);
  /* ---- Beine (Fuß fest, Knie mit Feder) */
  const spring = (x, y) => { const z = `M${n(x - 3)} ${n(y - 4)} L${n(x + 3)} ${n(y - 2)} L${n(x - 3)} ${n(y)} L${n(x + 3)} ${n(y + 2)} L${n(x - 3)} ${n(y + 4)}`; return line(z, OL, 3.6) + line(z, BR[1], 1.6); };
  const leg = (hx, foot, kOut, back) => { const hy = hip[1] + 2, hxx = hip[0] + hx, mx = (hxx + foot) / 2, ky = (hy + 238) / 2 + 2, kx = mx + kOut * (1 + c * 1.4);
    return limb(`M${n(hxx)} ${n(hy)} L${n(kx)} ${n(ky - 5)}`, 7, back ? NV[2] : U(id, 'nd')) + line(`M${n(hxx)} ${n(hy)} L${n(kx)} ${n(ky - 5)}`, RED, 1, .8) + spring(kx, ky)
      + limb(`M${n(kx)} ${n(ky + 5)} L${foot + 4} 232`, 3.6, back ? BR[2] : BR[1]) + C(foot + 4, 232, 3, BR[1], 1.2)
      + P(`M${foot + 10} 230 L${foot + 11} 239 L${foot - 10} 239 Q${foot - 12} 236 ${foot - 4} 232 Q${foot} 229 ${foot + 4} 230Z`, back ? '#140e12' : '#221820', 1.6); };
  const legs = leg(8, 124, 8, 1) + leg(-8, 56, -10, 0);
  /* ---- Frackschöße (flattern im Fahrtwind nach rechts hinten) */
  const tailD = k => `M100 138 L110 134 Q${126 + k} ${158 - k * .4} ${150 + k * 1.6} ${170 - k} L${142 + k} ${172 - k * .5} L${148 + k * 1.2} ${182 - k * .6} Q${124 + k * .5} ${176} 102 152Z`;
  const tail2D = k => `M96 140 L104 138 Q${118 + k * .5} ${162} ${132 + k} ${186 - k * .5} L${124 + k * .6} ${184} L${126 + k} ${194 - k * .4} Q${110} ${178} 96 154Z`;
  const flap = (fn, ks, dur, cls) => `<path d="${fn(ks[0])}" fill="${U(id, 'nv')}" stroke="${OL}" stroke-width="2" stroke-linejoin="round">${a ? `<animate attributeName="d" values="${ks.map(fn).join(';')}" dur="${dur}s" repeatCount="indefinite"/>` : ''}</path>`;
  const tails = (hurt ? '' : flap(tailD, [0, 8, -2, 6, 0], 1.1)) + flap(tail2D, [0, 6, -1, 4, 0], .9)
    + (hurt ? P('M100 138 L110 134 Q118 146 122 154 L116 152 L118 158 L110 154 Q104 150 102 146Z', U(id, 'nv'), 2) + line('M116 152 L120 160 M110 154 L111 160', '#c8d0ff', .7, .7) : '');
  /* ---- Rumpf: marineblauer Frack, Doppelreihe Messingknöpfe, rote Paspeln, Gürtel mit Taschenuhr */
  const torso = P('M72 88 Q92 80 112 87 L108 118 Q106 134 108 150 L78 150 Q80 134 77 118Z', U(id, 'nv'), 2.4)
    + shade('M102 86 L112 87 L108 118 Q106 134 108 150 L100 150 Q100 120 102 86Z', NV[2], .5)
    + line('M84 90 L84 148 M100 90 L100 148', RED, 1.2, .9)
    + [96, 106, 116, 126].map(y => C(87, y, 1.9, U(id, 'b'), 1) + C(97, y, 1.9, U(id, 'b'), 1)).join('')
    + P('M76 136 L109 136 L109 143 L77 143Z', '#2a1a12', 1.4) + P('M88 135 L96 135 L96 144 L88 144Z', U(id, 'b'), 1.2) + C(92, 139.5, 1.4, BR[3], 0)
    + line('M100 140 Q104 147 106 146', BR[1], 1, .9) + C(106, 149, 3.6, U(id, 'b'), 1.3) + C(106, 149, 2.2, '#f6f0dc', 0) + line('M106 149 L106 147.4 M106 149 L107.2 149', OL, .6)
    + E(75, 89, 6, 3.2, U(id, 'b'), 1.4) + line('M70 91 L70 95 M73 92 L73 96 M76 92 L76 96 M79 91 L79 95', BR[1], 1.1)
    + E(110, 88, 5.4, 3, U(id, 'b'), 1.4) + line('M106 90 L106 94 M109 91 L109 95 M112 91 L112 95', BR[1], 1.1)
    + hl('M77 94 Q79 112 81 134', .2)
    + (hurt ? line('M104 98 L100 104 L105 108 L101 114', '#0a0e1a', 1.4) + line('M80 120 L84 124', '#0a0e1a', 1.2) : '');
  /* ---- Hals (Messing), Trillerpfeife an Schnur, Kopf = Signallaterne mit Linse, Mütze */
  const whistleP = wh ? [74, 58] : [84, 96];
  const neck = line('M92 70 L92 86', OL, 6) + line('M92 70 L92 86', BR[1], 3.4) + line('M88 74 L96 74 M88 79 L96 79', BR[3], 1, .8)
    + line(`M88 84 Q${wh ? 80 : 84} ${wh ? 76 : 92} ${whistleP[0] + 2} ${whistleP[1] - 2}`, '#e8e0d0', .9, .9);
  const whistle = `<g transform="translate(${whistleP[0]} ${whistleP[1]}) rotate(${wh ? -20 : 70})">${P('M-6 -2.4 L4 -2.4 Q7 -2.4 7 1 Q7 4 3 4 L-6 2.4Z', U(id, 'lv'), 1.1)}${C(3, 1, 1.4, '#2a2a30', 0)}</g>`;
  const lantern = P('M78 46 L106 46 L104 70 L80 70Z', U(id, 'gl'), 2) + P('M76 66 L108 66 L106 74 L78 74Z', U(id, 'b'), 1.8)
    + line('M84 47 L84 69 M100 47 L100 69', BR[2], 1.6) + glow(90, 57, 22, id + 'lg') + C(90, 57, 9, U(id, 'ln'), 1.8) + C(90, 57, 5, 'none', 0, ` stroke="${L[2]}" stroke-width="1" opacity=".6"`)
    + C(87.4, 54.4, 2.2, '#fff', 0, ' opacity=".75"') + hl('M81 50 L81 64', .45, 1.1)
    + P('M74 46 Q92 30 110 46Z', U(id, 'b'), 2) + P('M74 44 L110 44 L110 48 L74 48Z', U(id, 'bv'), 1.4) + C(92, 35, 2.4, BR[0], 1)
    + (hurt ? line('M100 47 L96 54 L101 58 L97 66', '#2a3a44', 1.2) + line('M96 54 L92 52', '#2a3a44', .8) : '');
  const capRot = hurt ? 16 : 0, capPos = hurt ? [95, 33] : [92, 32];
  const cap = st.nocap ? '' : `<g transform="translate(${capPos[0]} ${capPos[1]}) rotate(${capRot})">${capSvg(id)}</g>`;
  const neckSteam = hurt && a ? risePuff(98, 76, 4, 1.8, 0) + risePuff(96, 78, 3.4, 1.8, .9) : hurt ? puff(100, 74, 3.4, .7) : '';
  /* ---- vorderer Arm (zum Helden): übergroße Lochzange; hinterer Arm: abgerissener Bremshebel mit roter Kugel
     geduckt: hinterer Arm hält die Mütze fest, Hebel liegt quer über der Schulter */
  const fSh = [78, 93], fHand = punch ? [36, 104] : wh ? [70, 64] : duck ? [60, 128] : [54, 122], fEl = punch ? [58, 104] : wh ? [62, 84] : duck ? [62, 112] : [62, 112];
  const tongs = (() => { const [x, y] = fHand, r = punch ? 180 : wh ? 210 : duck ? 200 : 196, open = punch ? 2 : 9;
    if(wh) return '';
    return `<g transform="translate(${x} ${y}) rotate(${r})">`
      + P(`M0 -3 L-22 -${open + 3} L-26 -${open + 1} L-22 -${open - 1} L-2 0Z`, U(id, 'lv'), 1.4) + P(`M0 3 L-22 ${open + 3} L-26 ${open + 1} L-22 ${open - 1} L-2 0Z`, U(id, 'lv'), 1.4)
      + P(`M-22 -${open + 4} L-30 -${open + 3} L-30 -${open} L-22 -${open}Z`, '#3a3e48', 1.2) + P(`M-22 ${open + 4} L-30 ${open + 3} L-30 ${open} L-22 ${open}Z`, '#3a3e48', 1.2)
      + C(-2, 0, 2.6, U(id, 'b'), 1.2) + P('M2 -4 L16 -7 L17 -2 L3 -1Z', RED, 1.3) + P('M2 4 L16 7 L17 2 L3 1Z', RED, 1.3) + '</g>'; })();
  const armF = limb(`M${fSh[0]} ${fSh[1]} L${fEl[0]} ${fEl[1]} L${fHand[0]} ${fHand[1]}`, 6, U(id, 'nv')) + C(fHand[0], fHand[1], 4, '#e8e0d0', 1.4);
  const bSh = [106, 92], bHand = duck ? [104, 30] : punch ? [128, 104] : [128, 92], bEl = duck ? [122, 66] : punch ? [124, 118] : [128, 112];
  const lever = (() => { const [x, y] = bHand, r = duck ? 70 : punch ? 30 : -14, len = 48;
    return `<g transform="translate(${x} ${y}) rotate(${r})">` + `<path d="M0 0 L0 -${len}" stroke="${OL}" stroke-width="7" stroke-linecap="round"/><path d="M0 4 L0 -${len}" stroke="url(#${id}lv)" stroke-width="3.8" stroke-linecap="round"/>`
      + line(`M-1 -6 L-1 -${len - 4}`, '#fff', .8, .35) + P('M-3 6 L3 6 L5 12 L2 14 L-1 11 L-4 14Z', '#5a5e6a', 1.1)
      + C(0, -len - 6, 8, U(id, 'rb'), 2) + C(-2.6, -len - 8.6, 2.2, '#fff', 0, ' opacity=".55"') + '</g>'; })();
  const armB = limb(`M${bSh[0]} ${bSh[1]} L${bEl[0]} ${bEl[1]} L${bHand[0]} ${bHand[1]}`, 5.6, NV[2]) + C(bHand[0], bHand[1], 3.8, '#d8d0c0', 1.3);
  /* ---- Effekte: Konfetti (Punch), Dampfstrahl (Pfeife) */
  const conf = punch ? CONDUCTOR_FX.confetti(.6, 14, 104, 1) : '';
  const blow = wh ? `<g>${puff(62, 50, 6, .9)}${puff(50, 44, 4.6, .75)}${puff(40, 38, 3.4, .55)}</g>${line('M66 56 L56 50 M64 60 L52 58', '#fff', 1.2, .7)}` : '';
  /* ---- Gesamtbild: Wippen (Federn in den Knien) */
  const bob = a ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 2.4;0 0;0 1.2;0 0" dur=".56s" repeatCount="indefinite"/>` : '';
  const upperBack = `<g transform="${upT}">${armB}${tails}</g>`;
  const upperFront = `<g transform="${upT}">${torso}${neck}${lantern}${cap}${neckSteam}${whistle}${armF}${tongs}${blow}</g>`;
  const leverG = `<g transform="${upT}">${lever}</g>`;
  if(st.hatchOnly) return svg(194, 289, d + shadow(92, 246, 52, 5) + hatch, '0 0 172 256');
  return svg(194, 289, d + (st.nohatch ? '' : shadow(92, 246, 52, 5) + hatch) + `<g>${bob}${leverG}${upperBack}${legs}${upperFront}${conf}</g>` + anc('lens', ...UP([90, 57])) + anc('chim', 150, 40), '0 0 172 256');
};
EBA_STATES.conductor = [['Normal (Timetable 3–1)', {}], ['Ticket Punch', {punch:1}], ['Mind your Heads!', {duck:1}], ['Brückenrunde', {bridge:1}], ['All Aboard!', {whistle:1}], ['unter 50 %', {hurt:1}], ['unter 50 %, Brücke', {hurt:1, bridge:1}]];

/* ====================================================================== Effekte, Symbole, Hintergrund */
window.CONDUCTOR_FX = {
  capSvg:() => `<svg width="56" height="30" viewBox="-28 -20 56 28" overflow="visible"><defs>${lg('cfcapcap', '#3a4c80', '#1c2648')}</defs>${capSvg('cfcap')}</svg>`,
  /* Papier-Konfetti aus der Lochzange (p 0..1 Fortschritt, um x,y) */
  confetti:(p, x, y, s = 1) => { let o = ''; for(let i = 0; i < 12; i++){ const a = -150 + i * 27 + (i % 3) * 7, v = (14 + (i * 7) % 16) * s, px = x + Math.cos(rad(a)) * v * p, py = y + Math.sin(rad(a)) * v * p + p * p * 22 * s;
      o += C(px, py, (1.3 + (i % 2) * .5) * s, i % 3 ? '#f4ecd8' : '#e8d098', .6, ` opacity="${n(Math.max(0, 1 - p * .9))}"`); } return o; },
  /* Status-Symbole (40er-viewBox wie die übrigen, 18×18) */
  timetable:(k) => { const K = '#0a0614', red = k === 0;
    const paper = red ? '#e8483a' : '#f2e6c4', ink = red ? '#fff2e8' : '#5a4a3a';
    return `<svg width="18" height="18" viewBox="0 0 40 40"><path d="M7 4 L33 4 L33 34 L28.6 30.6 L24.3 35 L20 30.6 L15.7 35 L11.4 30.6 L7 34Z" fill="${paper}" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/>`
      + (red ? `<path d="M20 10 L20 22" stroke="${K}" stroke-width="6.4" stroke-linecap="round"/><path d="M20 10 L20 22" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/><circle cx="20" cy="27.4" r="2.6" fill="#fff" stroke="${K}" stroke-width="1.4"/>`
        : `<path d="M13 22 H27 M13 26.5 H24" stroke="${ink}" stroke-width="2" stroke-linecap="round"/><circle cx="20" cy="13.6" r="6.6" fill="#fffaf0" stroke="${K}" stroke-width="2"/><path d="M20 13.6 V9.6 M20 13.6 L23 15" stroke="${K}" stroke-width="1.6" stroke-linecap="round"/>`)
      + `<path d="M12 8 V28" stroke="#fff" stroke-width="1" opacity=".35"/></svg>`; },
  lowBridge:() => { const K = '#0a0614';
    return `<svg width="18" height="18" viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#2a1418" stroke="#ff4a3a" stroke-width="3"/>`
      + `<path d="M4 15 Q20 2 36 15 L36 20 Q20 9 4 20Z" fill="#6a5a5a" stroke="${K}" stroke-width="1.8" stroke-linejoin="round"/><path d="M10 11 L12 15 M17 8 L18 12 M24 8 L23 12 M30 11 L28 15" stroke="${K}" stroke-width="1.3"/>`
      + `<circle cx="20" cy="28" r="6" fill="#e8c8a0" stroke="${K}" stroke-width="1.8"/><path d="M13 30 Q20 25 27 30 L27 34 Q20 31 13 34Z" fill="#3a5a9a" stroke="${K}" stroke-width="1.5"/>`
      + `<path d="M13 22 L16 24 M27 22 L24 24" stroke="#ffd860" stroke-width="1.6" stroke-linecap="round"/></svg>`; },
  /* ---------------- Kampfhintergrund „Tram-Dach“: Stadt zieht nach rechts vorbei (Tram fährt nach links), Oberleitung mit Funken,
     hinteres Dachgeländer, Schornstein mit Rauch nach hinten (rechts). Gleiche 1280×470-Fläche wie CITADEL_BG. */
  tramBg:() => { const O = '#1c1014', far = '#4a2f45', far2 = '#5a3a50', mid = '#33202c';
    const scroll = (body, w, dur) => `<g>${body}<g transform="translate(${-w} 0)">${body}</g><animateTransform attributeName="transform" type="translate" from="0 0" to="${w} 0" dur="${dur}s" repeatCount="indefinite"/></g>`;
    const tower = (x, base, w, h, col, roof, wins = '') => `<path d="M${x - w / 2} ${base}V${base - h}${roof === 'spire' ? `L${x} ${base - h - w * .9}L${x + w / 2} ${base - h}` : roof === 'dome' ? `A${w / 2} ${w / 2.4} 0 0 1 ${x + w / 2} ${base - h}` : `H${x + w / 2}`}V${base}Z" fill="${col}"/>${wins}`;
    const wins = (x, y, cols, rows, c, seed) => { let s = ''; for(let i = 0; i < cols; i++) for(let j = 0; j < rows; j++) if(((i * 7 + j * 13 + seed) % 5) > 1) s += `<rect x="${x + i * 11}" y="${y + j * 18}" width="5" height="8" rx="1" fill="${c}" opacity=".7"/>`; return s; };
    const farRow = [[60, 34, 150, 'spire'], [140, 50, 110, 'flat'], [250, 40, 175, 'spire'], [340, 56, 120, 'dome'], [440, 30, 140, 'spire'], [520, 60, 100, 'flat'], [640, 44, 190, 'spire'],
      [740, 54, 126, 'dome'], [830, 36, 150, 'spire'], [920, 62, 104, 'flat'], [1030, 42, 160, 'spire'], [1120, 58, 118, 'dome'], [1220, 36, 140, 'spire']]
      .map(([x, w, h, r], i) => tower(x, 330, w, h, far, r, wins(x - w * .3, 330 - h + 30, Math.max(2, Math.round(w / 14)), Math.round(h / 40), '#ffb850', i))).join('')
      + [[180, 200, 70], [700, 170, 56]].map(([x, y, r]) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${far2}"/><circle r="${r * .55}" fill="${far}"/><circle r="${r * .2}" fill="${far2}"/></g><path d="M${x - 8} ${y}H${x + 8}L${x + 16} 330H${x - 16}Z" fill="${far}"/>`).join('');
    const midRow = [[80, 70, 120], [300, 60, 150], [520, 80, 100], [760, 66, 140], [980, 72, 120], [1180, 60, 150]]
      .map(([x, w, h], i) => tower(x, 380, w, h, mid, i % 2 ? 'flat' : 'dome', wins(x - w * .32, 380 - h + 22, Math.round(w / 13), Math.round(h / 30), '#ffa84a', i + 7))).join('')
      + Array.from({length:6}, (_, i) => `<path d="M${i * 213 + 40} 380V300" stroke="#26161e" stroke-width="10"/><path d="M${i * 213 + 20} 300H${i * 213 + 60}" stroke="#26161e" stroke-width="6"/>`).join('');
    /* Oberleitungsmasten (vorbeiziehend, schnell) */
    const masts = Array.from({length:2}, (_, i) => `<g transform="translate(${i * 640 + 200} 0)"><path d="M0 470V30" stroke="${O}" stroke-width="13"/><path d="M0 470V30" stroke="#3a2a2a" stroke-width="9"/><path d="M0 94H60" stroke="${O}" stroke-width="7"/><path d="M0 94H60" stroke="#4a3632" stroke-width="4"/><path d="M0 128L40 94" stroke="#3a2a2a" stroke-width="4"/></g>`).join('');
    /* Fahrtlinien */
    const speed = Array.from({length:10}, (_, i) => `<path d="M0 ${120 + i * 31}h${60 + (i * 37) % 90}" stroke="#fff3e0" stroke-width="${i % 3 ? 1.2 : 2}" stroke-linecap="round" opacity="0"><animateTransform attributeName="transform" type="translate" from="-200 0" to="1400 0" dur="${.9 + (i % 4) * .25}s" begin="${(i * .37) % 2}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.25;.25;0" dur="${.9 + (i % 4) * .25}s" begin="${(i * .37) % 2}s" repeatCount="indefinite"/></path>`).join('');
    /* Oberleitung (fest, oben) + Stromabnehmer vom Dach mit Funken */
    const wire = `<path d="M0 92 H1280" stroke="${O}" stroke-width="4"/><path d="M0 92 H1280" stroke="#8a7a70" stroke-width="1.6"/><path d="M0 80 Q640 86 1280 80" stroke="${O}" stroke-width="2" fill="none" opacity=".8"/>`
      + `<path d="M1160 430 L1100 92" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M1160 430 L1100 92" stroke="#5a5e6a" stroke-width="3.6" stroke-linecap="round"/><circle cx="1100" cy="94" r="6" fill="#2a2a30" stroke="${O}" stroke-width="2"/>`
      + `<circle cx="1100" cy="92" r="16" fill="#9ad8ff" opacity=".25"><animate attributeName="opacity" values=".1;.45;.15;.35;.1" dur=".5s" repeatCount="indefinite"/></circle>`
      + Array.from({length:7}, (_, i) => `<path d="M1100 92 l${-10 - i * 4} ${4 + (i % 3) * 5}" stroke="${i % 2 ? '#e8f6ff' : '#9ad8ff'}" stroke-width="1.6" stroke-linecap="round" opacity="0"><animate attributeName="opacity" values="0;1;0" dur=".35s" begin="${(i * .13).toFixed(2)}s" repeatCount="indefinite"/></path>`).join('');
    /* hinteres Dachgeländer (Messing), Schornstein mit Rauch nach rechts, Glocke */
    const rail = `<path d="M0 402 H1280" stroke="${O}" stroke-width="7"/><path d="M0 402 H1280" stroke="#a8702c" stroke-width="4"/><path d="M0 400.5 H1280" stroke="#ffe8a0" stroke-width="1" opacity=".35"/>`
      + Array.from({length:17}, (_, i) => `<path d="M${i * 80 + 20} 402 V444" stroke="${O}" stroke-width="6"/><path d="M${i * 80 + 20} 402 V444" stroke="#8a5a2a" stroke-width="3"/><circle cx="${i * 80 + 20}" cy="402" r="3.4" fill="#e0a845" stroke="${O}" stroke-width="1.4"/>`).join('')
      + `<path d="M0 424 H1280" stroke="${O}" stroke-width="4" opacity=".9"/><path d="M0 424 H1280" stroke="#6a4424" stroke-width="2"/>`;
    const CX = 1236;
    const smoke = Array.from({length:7}, (_, i) => `<circle cx="${CX}" cy="330" r="${12 + i * 2}" fill="#5a4a50" stroke="${O}" stroke-width="1.6" opacity="0"><animate attributeName="cx" values="${CX};${CX + 110}" dur="2.2s" begin="${(i * .31).toFixed(2)}s" repeatCount="indefinite"/><animate attributeName="cy" values="326;286" dur="2.2s" begin="${(i * .31).toFixed(2)}s" repeatCount="indefinite"/><animate attributeName="r" values="8;30" dur="2.2s" begin="${(i * .31).toFixed(2)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.75;0" dur="2.2s" begin="${(i * .31).toFixed(2)}s" repeatCount="indefinite"/></circle>`).join('');
    const chimney = `<path d="M${CX - 14} 470 V352 L${CX - 20} 334 H${CX + 20} L${CX + 14} 352 V470Z" fill="#2e2226" stroke="${O}" stroke-width="3"/><path d="M${CX - 20} 334 H${CX + 20}" stroke="#a8702c" stroke-width="4"/>`
      + `<path d="M${CX - 14} 380 H${CX + 14} M${CX - 14} 420 H${CX + 14}" stroke="#a8702c" stroke-width="3"/><path d="M${CX - 9} 356 V466" stroke="#fff" stroke-width="1.2" opacity=".12"/>`;
    const bell = `<g transform="translate(40 380)"><path d="M0 64V14" stroke="${O}" stroke-width="5"/><path d="M-14 22 Q-14 0 0 0 Q14 0 14 22 L17 26 H-17Z" fill="#e0a845" stroke="${O}" stroke-width="2.4"/><circle cy="29" r="3.4" fill="#a8702c" stroke="${O}" stroke-width="1.4"/><path d="M-8 6 Q-10 14 -10 20" stroke="#fff" stroke-width="1" opacity=".3" fill="none"/></g>`;
    return `<defs><linearGradient id="tbSky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#1c1530"/><stop offset=".4" stop-color="#3c2440"/><stop offset=".75" stop-color="#7a4040"/><stop offset="1" stop-color="#b86e40"/></linearGradient>
      <linearGradient id="tbHaze" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#b8805a" stop-opacity="0"/><stop offset="1" stop-color="#9a6a54" stop-opacity=".35"/></linearGradient></defs>
      <rect width="1280" height="470" fill="url(#tbSky)"/>
      ${scroll(farRow, 1280, 60)}<rect y="320" width="1280" height="20" fill="${far}"/><rect y="160" width="1280" height="220" fill="url(#tbHaze)"/>
      ${scroll(midRow, 1280, 16)}<rect y="376" width="1280" height="100" fill="${mid}"/>
      ${scroll(masts, 1280, 2.6)}${speed}${wire}${smoke}${chimney}${rail}${bell}`; },
  /* Brückenrunde: Steinbögen ziehen oben durch das Bild (Hintergrund-Ebene, unter Einheiten und HUD), Ziegelstaub rieselt.
     t = Sekunden seit Beginn, enter 0..1 (Einfahrt/Ausfahrt der Brücke) */
  bridgeBand:(t, enter = 1) => { const O = '#1c1014', w = 320, off = (t * 420) % w, y = -18 + (1 - enter) * -150;
    let arches = '';
    for(let i = -1; i < 6; i++){ const x = i * w + off;
      arches += `<path d="M${x} ${y} H${x + w} V${y + 150} H${x + w - 34} Q${x + w / 2} ${y + 60} ${x + 34} ${y + 150} H${x}Z" fill="#3a2c30" stroke="${O}" stroke-width="4"/>`
        + `<path d="M${x + 34} ${y + 150} Q${x + w / 2} ${y + 60} ${x + w - 34} ${y + 150}" fill="none" stroke="#5a464a" stroke-width="12"/><path d="M${x + 34} ${y + 150} Q${x + w / 2} ${y + 60} ${x + w - 34} ${y + 150}" fill="none" stroke="${O}" stroke-width="12" stroke-dasharray="3 22" />`
        + `<path d="M${x} ${y + 40} H${x + w} M${x + 20} ${y + 80} H${x + 80} M${x + w - 80} ${y + 80} H${x + w - 20} M${x} ${y + 120} H${x + 30} M${x + w - 30} ${y + 120} H${x + w}" stroke="#24181c" stroke-width="2"/>`
        + `<path d="M${x + 60} ${y} V${y + 40} M${x + 160} ${y} V${y + 40} M${x + 260} ${y} V${y + 40} M${x + 110} ${y + 40} V${y + 64} M${x + 210} ${y + 40} V${y + 64}" stroke="#24181c" stroke-width="2"/>`; }
    const dust = Array.from({length:26}, (_, i) => { const x = (i * 97 + t * 420) % 1280, f = ((t * .9 + i * .137) % 1), yy = y + 140 + f * 320; return `<circle cx="${n(x)}" cy="${n(yy)}" r="${1 + (i % 3) * .6}" fill="#b89a84" opacity="${n((1 - f) * .8 * enter)}"/>`; }).join('');
    return `<g>${arches}</g><rect width="1280" height="470" fill="#0a0408" opacity="${n(.28 * enter)}"/>${dust}`; },
  /* Brückenschlag auf einen Helden (Attack-Karte in der Brückenrunde): Steinkante fährt von oben auf den Kopf, Splitter.
     p 0..1, Ursprung = Kopf des Helden (Seitenkoordinaten im Overlay). */
  bridgeHit:(p, x, y) => { const O = '#1c1014', down = p < .35 ? p / .35 : 1, up = p > .5 ? (p - .5) / .5 : 0, yy = y - 120 + down * 108 - up * 120;
    const slab = `<path d="M${x - 46} ${yy - 40} H${x + 46} V${yy - 6} Q${x} ${yy + 6} ${x - 46} ${yy - 6}Z" fill="#4a3a3e" stroke="${O}" stroke-width="3"/><path d="M${x - 46} ${yy - 22} H${x + 46} M${x - 16} ${yy - 40} V${yy - 22} M${x + 18} ${yy - 40} V${yy - 22}" stroke="#24181c" stroke-width="2"/>`;
    const k = p > .3 ? (p - .3) / .7 : 0;
    const chips = k ? Array.from({length:9}, (_, i) => { const a = -170 + i * 20, v = 16 + (i * 11) % 22; return `<path d="M${n(x + Math.cos(rad(a)) * v * k * 2)} ${n(y - 10 + Math.sin(rad(a)) * v * k * 1.4 + k * k * 40)} l4 -2 l2 4 l-5 2Z" fill="${i % 2 ? '#7a6a6a' : '#a89080'}" stroke="${O}" stroke-width="1" opacity="${n(1 - k)}"/>`; }).join('') : '';
    const flash = p > .3 && p < .55 ? `<circle cx="${x}" cy="${y - 6}" r="${n(18 + (p - .3) * 80)}" fill="#ffe8c0" opacity="${n(.6 - (p - .3) * 2.4)}"/>` : '';
    return `<g opacity="${n(up > .7 ? 1 - (up - .7) / .3 : 1)}">${slab}</g>${flash}${chips}`; },
  /* Dampfstoß „All Aboard!“: Wolkenwand zieht vom Schornstein (rechts) über alle Helden nach links. p 0..1, x0..x1 = Bereich der Helden */
  steamBlast:(p, x0, x1, y) => { let s = ''; const head = x1 - p * (x1 - x0 + 160), len = 140 + p * 420, fade = Math.max(0, Math.min(1, (p - .7) / .3));
    for(let i = 0; i < 26; i++){ const f = i / 25, xx = head + f * len, yy = y - 30 + ((i * 37) % 70) + Math.sin(f * 9 + p * 6) * 8, r = 16 + ((i * 13) % 14) + f * 10;
      if(xx > x1 + 40) continue; const col = i % 3 ? '#e8eaf0' : '#c8ccd8';
      s += `<circle cx="${n(xx)}" cy="${n(yy)}" r="${n(r)}" fill="${col}" stroke="#1c1014" stroke-width="1.6" opacity="${n(.85 * (1 - fade) * (1 - f * .45))}"/>`; }
    for(let i = 0; i < 6; i++){ const yy = y - 20 + i * 14, xx = head + 40 + (i * 53) % 120; s += `<path d="M${n(xx)} ${n(yy)} h${n(60 + i * 10)}" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity="${n(.5 * (1 - fade))}"/>`; }
    return s; }
};
window.TRAM_FLOOR_CSS = `
#floor.bf-tram{background:
  repeating-linear-gradient(90deg,transparent 0 158px,rgba(20,10,6,.6) 158px 160px),
  linear-gradient(180deg,transparent 0 46%,rgba(255,220,150,.22) 46% 47%,transparent 47% 64%,rgba(0,0,0,.35) 64% 65%,transparent 65%),
  repeating-linear-gradient(90deg,#7a5434 0 38px,#6a4628 38px 40px),
  linear-gradient(#8a5a34,#5a3a22 55%,#2a1a10)!important}
#floor.bf-tram::before{background:linear-gradient(90deg,#8a5a2a,#e0a845 50%,#8a5a2a)!important;opacity:.6!important}
#floor.bf-tram::after{background:radial-gradient(ellipse 70% 40% at 50% 0%,rgba(255,170,80,.12),transparent 70%)!important}`;
})();
