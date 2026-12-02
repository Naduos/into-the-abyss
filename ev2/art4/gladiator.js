/* === Gladiator (intern gladiator), ENTWURF 02.12. – noch nicht in Build-Hooks eingehängt ===
       Arena-Gladiator nach Nutzervorlage: korinthischer Bronzehelm mit rotem Rosshaarkamm, dunkle Bronzerüstung (Muskelpanzer, geschichtete
       Schulterplatten, Beinschienen), roter zerfetzter Lendenschurz und Umhang, großes, dickes Rundschild (rechts, zum Gegner) und Dreizack (links).
       Idle (Atmen, Kamm und Umhang wehen), Ruhe-Moment (Dreizack anheben und auf den Boden stoßen, Staub, Schild hochrücken, Kamm schwingt),
       Tod (Körper zerfällt zu Arenasand, der Dreizack kippt und bleibt im Boden stecken, das Schild fällt um und tanzt aus, der Helm rollt weg) === */
const GLM = (() => {
  const OL = '#170d07', HL = '#e8c48a';
  return {OL, HL, SH:[85, 111], SR:28, TRI_X:31, HAND:[32, 104], HELM:[62, 60]};
})();
(() => {
const {sv, lg, shadow, taper} = A3, {OL, HL} = GLM, [SX, SY] = GLM.SH, R = GLM.SR, TX = GLM.TRI_X;
const defs = lg('glBr', '#c48c46', '#5a3818') + lg('glBrD', '#8a6238', '#2c1a0c') + lg('glHelm', '#d4a258', '#5c3816') + lg('glRed', '#d0322c', '#701216') +
  lg('glRedD', '#9a1e1e', '#3e0a0c') + lg('glSkin', '#e2aa7c', '#a8683e') + lg('glLeath', '#6e4628', '#2a190c') + lg('glWood', '#8a5a2c', '#3c220e', false) +
  lg('glIron', '#c4bcae', '#4e463c', false) + lg('glPlume', '#e8402e', '#8a1414') +
  `<radialGradient id="glFace" cx=".38" cy=".34" r=".75"><stop offset="0" stop-color="#9a7040"/><stop offset=".55" stop-color="#6a4622"/><stop offset="1" stop-color="#3a2410"/></radialGradient>
  <radialGradient id="glBoss" cx=".36" cy=".32" r=".7"><stop offset="0" stop-color="#e0aa5a"/><stop offset=".6" stop-color="#9a6a2c"/><stop offset="1" stop-color="#4a2c10"/></radialGradient>
  <radialGradient id="glSlit" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#2a160a"/><stop offset="1" stop-color="#0c0604"/></radialGradient>`;

/* zerfetzter Saum: Zacken zwischen x0 und x1 auf Höhe y */
const hem = (x0, x1, y, n, a = 5) => { let s = ''; for(let i = 1; i <= n; i++){ const x = x0 + (x1 - x0) * i / n, xm = x0 + (x1 - x0) * (i - .5) / n; s += ` L${xm.toFixed(1)} ${y - a + (i % 2) * 1.5} L${x.toFixed(1)} ${y + (i % 3 ? 1.5 : a * .8)}`; } return s; };

/* Umhang hinten: roter, zerfetzter Umhang, weht nach links aus */
const capeB = `<g class="gl-cape"><path d="M47 86 Q34 104 26 124 Q20 138 16 150${hem(16, 96, 151, 9, 6)} Q92 118 78 86Z" fill="url(#glRedD)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M40 104 Q31 124 25 144 M52 112 Q46 130 42 148" stroke="#5a0c0e" stroke-width="1.2" fill="none"/>
  <path d="M43 96 Q35 112 30 128" stroke="#e06050" stroke-width=".9" fill="none" opacity=".3"/></g>`;

/* Dreizack: dunkler Schaft mit Lederwicklung, eiserner Kopf mit drei Widerhaken-Zinken */
const tri = (() => { const x = TX, sh = `<rect x="${x - 2.2}" y="40" width="4.4" height="117" rx="1.6" fill="url(#glWood)" stroke="${OL}" stroke-width="1.4"/>
  <path d="M${x - .6} 40 V150" stroke="#b08050" stroke-width=".7" opacity=".45"/>
  ${[118, 124].map(y => `<path d="M${x - 2.6} ${y} L${x + 2.6} ${y - 1.6} V${y + 1} L${x - 2.6} ${y + 2.6}Z" fill="url(#glLeath)" stroke="${OL}" stroke-width=".8"/>`).join('')}
  <path d="M${x - 2.6} 152 H${x + 2.6} L${x + 1.4} 157 H${x - 1.4}Z" fill="url(#glIron)" stroke="${OL}" stroke-width="1"/>`;
  const prong = (px, top, w) => `<path d="M${px - w} 26 L${px - w} ${top + 10} L${px - w - 3.6} ${top + 14} L${px} ${top} L${px + w + 3.6} ${top + 14} L${px + w} ${top + 10} L${px + w} 26Z" fill="url(#glIron)" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>`;
  const head = `<path d="M${x - 14} 21 Q${x - 14} 33 ${x} 33 Q${x + 14} 33 ${x + 14} 21 L${x + 10.6} 21 Q${x + 10.6} 28.6 ${x} 28.6 Q${x - 10.6} 28.6 ${x - 10.6} 21Z" fill="url(#glIron)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>
    ${prong(x - 12.3, 2, 1.8)}${prong(x + 12.3, 2, 1.8)}${prong(x, -6, 2.1)}
    <path d="M${x - 3} 30 H${x + 3} L${x + 3.6} 38 H${x - 3.6}Z" fill="url(#glBr)" stroke="${OL}" stroke-width="1.2"/><path d="M${x - 3.6} 34 H${x + 3.6}" stroke="${OL}" stroke-width=".8"/>
    <path d="M${x - .6} 0 V26" stroke="#fff" stroke-width=".6" opacity=".3"/>`;
  return `<g class="gl-triw"><g class="gl-tri">${sh}<g transform="translate(0 11)">${head}</g></g></g>`; })();

/* Beine: Lederhose, bronzene Knieschale, Beinschiene, Sandalenstiefel */
const leg = (x) => `<path d="M${x} 120 H${x + 9} L${x + 9.4} 140 H${x - .4}Z" fill="url(#glLeath)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M${x - 1.2} 136 Q${x + 4.5} 130 ${x + 10.2} 136 L${x + 10.6} 151 Q${x + 4.5} 153 ${x - 1.6} 151Z" fill="url(#glBr)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>
  <ellipse cx="${x + 4.5}" cy="135.6" rx="4.6" ry="3.6" fill="url(#glBr)" stroke="${OL}" stroke-width="1.3"/>
  <path d="M${x + 4.5} 139 V150" stroke="#4a2c12" stroke-width=".8"/><path d="M${x + 1.2} 140 V149" stroke="${HL}" stroke-width=".7" opacity=".35"/>
  <path d="M${x - 1.8} 150.6 H${x + 10.8} L${x + 12.4} 157 H${x - 2.6}Z" fill="#3a2414" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M${x - 1} 153.4 H${x + 11}" stroke="#7a5030" stroke-width=".7"/>`;
const legs = `<g class="gl-legs">${leg(52)}${leg(63.4)}</g>`;

/* Muskelpanzer aus dunkler Bronze, Brustmedaillon, Gürtel mit runder Schnalle, Lederstreifen (Pteryges), roter Lendenschurz */
const strips = [48, 53.4, 58.8, 64.2, 69.6].map((x, i) => `<path d="M${x} 120 H${x + 5} L${x + 4.8} ${131 + (i % 2) * 2} Q${x + 2.5} ${133 + (i % 2) * 2} ${x + .2} ${131 + (i % 2) * 2}Z" fill="url(#glLeath)" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
  <circle cx="${x + 2.5}" cy="${128.4 + (i % 2) * 2}" r=".9" fill="url(#glBr)"/>`).join('');
const loin = `<g class="gl-loin"><path d="M52.4 121 H71.6 L72.6 138${hem(72.6, 51.4, 140, 5, 4.5)} Z" fill="url(#glRed)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M57 124 L56 138 M64 124 L65.4 137" stroke="#7a1416" stroke-width="1" fill="none"/><path d="M54.4 124 L53.6 134" stroke="#ff8a6a" stroke-width=".8" opacity=".3"/></g>`;
const torso = `<g class="gl-torso">
  ${strips}${loin}
  <path d="M46.6 86 Q62 80 77.4 86 L78.6 116 Q62 121 45.4 116Z" fill="url(#glBrD)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M50 91 Q55.6 98 62 94.4 Q68.4 98 74 91" stroke="${OL}" stroke-width="1.3" fill="none"/>
  <path d="M62 95 V114 M55 104 Q58.4 106 62 104.4 Q65.6 106 69 104 M55.6 110.6 Q58.6 112 62 110.8 Q65.4 112 68.4 110.6" stroke="#20120a" stroke-width="1" fill="none"/>
  <path d="M50 89 Q55 86 60 86.4" stroke="${HL}" stroke-width=".9" fill="none" opacity=".35" stroke-linecap="round"/>
  <circle cx="62" cy="91" r="4" fill="url(#glBoss)" stroke="${OL}" stroke-width="1.2"/><circle cx="62" cy="91" r="1.6" fill="none" stroke="#4a2c10" stroke-width=".7"/>
  <path d="M45 114.4 H79 L79.2 121.4 H44.8Z" fill="#2e1c0e" stroke="${OL}" stroke-width="1.4"/><path d="M46 115.6 H78" stroke="#8a6040" stroke-width=".6"/>
  <circle cx="62" cy="118" r="4.2" fill="url(#glBoss)" stroke="${OL}" stroke-width="1.2"/><path d="M59.6 118 H64.4 M62 115.6 V120.4" stroke="#4a2c10" stroke-width=".8"/>
</g>`;

/* geschichtete Schulterplatten */
const pauld = (cx, m) => [0, 1, 2].map(i => { const y = 84 + i * 4.6, w = 11 - i * 1.2;
  return `<path d="M${cx - w * m} ${y + 5} Q${cx - w * m} ${y - 4} ${cx + 3 * m} ${y - 4.4} Q${cx + 7 * m} ${y - 3} ${cx + 6 * m} ${y + 3} Q${cx - 2 * m} ${y + 1} ${cx - w * m} ${y + 5}Z" fill="url(#glBr)" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>`; }).reverse().join('') +
  `<path d="M${cx - 8 * m} 86.4 Q${cx - 4 * m} 81.6 ${cx + 2 * m} 81.4" stroke="${HL}" stroke-width=".8" fill="none" opacity=".4" stroke-linecap="round"/>`;
/* linker Arm (Dreizack-Hand): Oberarm, lederne Armschiene, Faust um den Schaft */
const armL = `<g class="gl-armLw"><g class="gl-armL">
  <path d="M47 92 Q41 98 38.6 104" stroke="${OL}" stroke-width="10.4" fill="none" stroke-linecap="round"/><path d="M47 92 Q41 98 38.6 104" stroke="url(#glSkin)" stroke-width="7.6" fill="none" stroke-linecap="round"/>
  <path d="M45 93 Q42 96 40.4 99" stroke="#f0c49c" stroke-width="1" fill="none" opacity=".5" stroke-linecap="round"/>
  <path d="M38.4 96.4 L45.6 100.8 L42.4 106.6 L35.6 102.6Z" fill="url(#glLeath)" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>
  <circle cx="${GLM.HAND[0]}" cy="${GLM.HAND[1]}" r="4.8" fill="url(#glSkin)" stroke="${OL}" stroke-width="1.3"/>
  <path d="M31.6 103 H38.6 M31.8 105.6 H38.4" stroke="#7a4a2a" stroke-width=".8"/>
  ${pauld(47, 1)}</g></g>`;
/* rechte Schulter (hinter dem Schild) */
const shR = `<g class="gl-shR">${pauld(77, -1)}</g>`;

/* großes, dickes Rundschild: sichtbare Randstärke links, Bronzerand mit Nieten, verwitterte Fläche, Buckel mit Sternzacken, Kratzer */
const shield = (() => { const rv = [...Array(12)].map((_, i) => { const a = i / 12 * Math.PI * 2, x = SX + Math.cos(a) * (R - 2.6), y = SY + Math.sin(a) * (R - 2.6);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.25" fill="#e0b070" stroke="${OL}" stroke-width=".8"/>`; }).join('');
  const star = [...Array(8)].map((_, i) => { const a = i / 8 * Math.PI * 2 - Math.PI / 2, L = i % 2 ? 13.6 : 19.4, w = i % 2 ? .2 : .24,
      p = (r, da) => `${(SX + Math.cos(a + da) * r).toFixed(1)} ${(SY + Math.sin(a + da) * r).toFixed(1)}`;
    return `<path d="M${p(6, -w * 1.6)} L${p(L, 0)} L${p(6, w * 1.6)}Z" fill="url(#glBr)" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>`; }).join('');
  return `<g class="gl-shw"><g class="gl-sh">
  <ellipse cx="${SX - 3.4}" cy="${SY + 1}" rx="${R}" ry="${R}" fill="#3a2410" stroke="${OL}" stroke-width="2.2"/>
  <circle cx="${SX}" cy="${SY}" r="${R}" fill="url(#glBr)" stroke="${OL}" stroke-width="2.2"/>
  <circle cx="${SX}" cy="${SY}" r="${R - 5.2}" fill="url(#glFace)" stroke="${OL}" stroke-width="1.6"/>
  <circle cx="${SX}" cy="${SY}" r="${R - 12}" fill="none" stroke="#3e2610" stroke-width="1"/>
  ${rv}${star}
  <circle cx="${SX}" cy="${SY}" r="6.6" fill="url(#glBoss)" stroke="${OL}" stroke-width="1.5"/><circle cx="${SX - 1.8}" cy="${SY - 2}" r="1.5" fill="#f4d498" opacity=".55"/>
  <path d="M${SX - 18} ${SY + 6} L${SX - 11} ${SY + 9} M${SX + 9} ${SY - 17} L${SX + 14} ${SY - 12} M${SX + 6} ${SY + 15} L${SX + 12} ${SY + 13}" stroke="#2a180a" stroke-width=".9" stroke-linecap="round"/>
  <path d="M${SX - 21} ${SY - 12} Q${SX - 14} ${SY - 22} ${SX - 3} ${SY - 24}" stroke="${HL}" stroke-width="1" fill="none" opacity=".35" stroke-linecap="round"/>
</g></g>`; })();

/* Rosshaarkamm: Federsträhnen vom Kammhalter nach hinten oben (weht nach links) */
const plume = (() => { const B = [62, 33], N = 8; let back = '', mid = '';
  for(let i = 0; i < N; i++){ const u = i / (N - 1), tip = [74 - u * 34, 6 + Math.pow(u - .3, 2) * 60 + (i % 2) * 3.4], c = [69 - u * 16, 17 - u * 2], w = 10 - Math.abs(u - .4) * 4;
    back += `<path d="${taper(B, c, tip, w + 3, 4)}" fill="${OL}"/>`; mid += `<path d="${taper(B, c, tip, w, 1.6)}" fill="${i % 3 === 1 ? 'url(#glRedD)' : 'url(#glPlume)'}"/>`; }
  return `<g class="gl-crest">${back}${mid}<path d="M60 30 Q60 16 52 10" stroke="#ff9a7a" stroke-width=".7" fill="none" opacity=".28"/>
  <path d="M58.6 28 H65.4 L64.6 36 H59.4Z" fill="url(#glBr)" stroke="${OL}" stroke-width="1.3"/></g>`; })();

/* korinthischer Helm: Kuppel, Augenbrauen-Grat, mandelförmige Augenöffnungen, Nasenschutz, Wangenschilde, schmaler Mundschlitz */
const helm = `<g class="gl-helm">
  <path d="M43 68 Q41 38 62 33.4 Q83 38 81 68 L81.6 82 Q79 87.4 72 87.6 L68.6 74 Q62 70.6 55.4 74 L52 87.6 Q45 87.4 42.4 82Z" fill="url(#glHelm)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M55.4 74 L52 87.6 L72 87.6 L68.6 74 Q62 70.6 55.4 74Z" fill="url(#glSlit)"/>
  <path d="M60 86 Q62 87.6 64 86" stroke="#a8683e" stroke-width="1.2" fill="none" opacity=".7"/>
  <path d="M48.4 60 Q53 55.4 60.2 58.6 L60 63.6 Q54 66 49.2 63.6Z M75.6 60 Q71 55.4 63.8 58.6 L64 63.6 Q70 66 74.8 63.6Z" fill="url(#glSlit)" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>
  <g class="gl-eyes"><circle cx="55.4" cy="61.2" r="1.6" fill="#f0e0c8"/><circle cx="68.6" cy="61.2" r="1.6" fill="#f0e0c8"/><circle cx="55.8" cy="61.4" r=".8" fill="#1a0e08"/><circle cx="68.2" cy="61.4" r=".8" fill="#1a0e08"/></g>
  <path d="M60.2 58 L63.8 58 L63.4 73 Q62 74.4 60.6 73Z" fill="url(#glHelm)" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>
  <path d="M46.6 56.4 Q54 51 62 54 Q70 51 77.4 56.4" stroke="${OL}" stroke-width="1.6" fill="none"/><path d="M47.4 54.6 Q54 49.6 61 52.2" stroke="${HL}" stroke-width=".8" fill="none" opacity=".35"/>
  <path d="M46.4 46 Q49 38 58 35.4" stroke="${HL}" stroke-width="1" fill="none" opacity=".35" stroke-linecap="round"/>
  <path d="M44.6 70 Q46 78 49.4 84 M79.4 70 Q78 78 74.6 84" stroke="#3a2210" stroke-width="1" fill="none"/>
  <circle cx="46.6" cy="66" r=".9" fill="#e0b070"/><circle cx="77.4" cy="66" r=".9" fill="#e0b070"/>
</g>`;
const head = `<g class="gl-headw"><g class="gl-head">${plume}${helm}</g></g>`;

const body = `${shadow(42)}<g class="gl-body">${capeB}${tri}${legs}${torso}${shR}${armL}${head}${shield}</g>`;
SPEC_ART.gladiator = sv(body, defs, 1.06); try { SPEC_ART_BASE.gladiator = SPEC_ART.gladiator; } catch(e){}
try { ART_ANIM.gladiator = ''; } catch(e){}
})();

/* ---------- Ruhe-Moment: hebt den Dreizack an und stößt den Schaft auf den Boden (Sandstaub), rückt das Schild hoch, der Helmkamm schwingt nach ---------- */
IDLE.gladiator = function(h){
  const tr = a3Q(h, '.gl-tri'), ar = a3Q(h, '.gl-armL'), sh = a3Q(h, '.gl-sh'), cr = a3Q(h, '.gl-crest'), hd = a3Q(h, '.gl-head'); if(!tr) return null;
  const D = 2400, up = [{transform:'none'}, {transform:'translateY(-9px)', offset:.26, easing:'cubic-bezier(.5,0,.9,.4)'}, {transform:'translateY(.6px)', offset:.36}, {transform:'none', offset:.42}, {transform:'none'}];
  a3An(tr, 31, 157, up, {duration:D}); a3An(ar, 47, 92, up, {duration:D});
  a3An(hd, 62, 86, [{transform:'none'}, {transform:'rotate(-1.5deg)', offset:.24}, {transform:'translateY(1px)', offset:.37}, {transform:'none', offset:.5}, {transform:'none'}], D);
  a3An(cr, 62, 32, [{transform:'none'}, {transform:'rotate(4deg)', offset:.26}, {transform:'rotate(-9deg)', offset:.42}, {transform:'rotate(5deg)', offset:.56}, {transform:'rotate(-2.5deg)', offset:.7}, {transform:'rotate(1deg)', offset:.82}, {transform:'none'}], {duration:D, easing:'ease-in-out'});
  a3An(sh, 85, 139, [{transform:'none'}, {transform:'none', offset:.42}, {transform:'translateY(-5px) rotate(-3deg)', offset:.56, easing:'cubic-bezier(.3,0,.6,1.4)'}, {transform:'translateY(-4px) rotate(-1deg)', offset:.66}, {transform:'translateY(.6px)', offset:.82}, {transform:'none'}], D);
  /* Sandstaub am Schaftende (beim Aufstoßen) */
  const sv = a3Svg(h); if(sv){ const g = a3Add(h, [...Array(7)].map((_, i) => `<circle class="gl-dust" cx="31" cy="156.6" r="${(2 + (i % 3)).toFixed(1)}" fill="${i % 2 ? '#c8a878' : '#9a7a52'}" opacity="0"/>`).join(''), 'gl-idust');
    if(g){ g.querySelectorAll('circle').forEach((c, i) => { const s = i % 2 ? 1 : -1, dx = s * (4 + i * 2.2), dy = -3 - (i % 3) * 2.4;
        c.style.transformBox = 'fill-box'; c.style.transformOrigin = 'center';
        c.animate([{transform:'translate(0,0) scale(.4)', opacity:0}, {transform:'translate(0,0) scale(.4)', opacity:0, offset:.34}, {transform:`translate(${dx * .5}px,${dy}px) scale(1)`, opacity:.75, offset:.45}, {transform:`translate(${dx}px,${dy * .6}px) scale(1.5)`, opacity:0}], {duration:D * .62, easing:'ease-out', fill:'forwards'}); });
      a3Kill(g, D); } }
  return 'click'; };

/* ---------- Tod: der Körper zerfällt zu Arenasand (von oben nach unten rieseln, Sandhaufen bleibt); der Dreizack kippt leicht und bleibt im Boden stecken;
             das Schild kippt nach vorn um und tanzt flach aus; der Helm fällt herab und rollt ein Stück nach rechts ---------- */
DEATH_STYLE.gladiator = 'a3glad';
{ const rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  /* rieselnder Sand aus der Figur */
  let sand = '';
  for(let i = 0; i < 46; i++){ const fx = 44 + rnd(i, 1) * 36, fy = 62 + rnd(i, 2) * 80, [x, y] = a3P(fx, fy), b = .35 + (fy - 62) / 80 * -.1 + (1 - (fy - 62) / 80) * .45 + rnd(i, 3) * .3,
      dur = .55 + (157 - fy) / 95 * .6 + rnd(i, 4) * .2, fall = 157 - fy - 2 + rnd(i, 5) * 3, dx = (rnd(i, 6) - .5) * 14, r = .9 + rnd(i, 7) * 1.3, c = ['#d8b884', '#b8945e', '#9a7648', '#e6cc9c'][i % 4];
    sand += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${c}" opacity="0">${a3Smil('opacity', '0;1;1;0', dur, b, ' keyTimes="0;.1;.85;1"')}${a3SmilT('translate', `0 0;${dx.toFixed(1)} ${fall.toFixed(1)}`, dur, b, ' calcMode="spline" keySplines=".5 0 .9 .6"')}</circle>`; }
  /* Staubwölkchen beim Zerfall */
  const puff = [...Array(8)].map((_, i) => { const [x, y] = a3P(46 + rnd(i, 21) * 32, 80 + rnd(i, 22) * 60), b = .4 + rnd(i, 23) * .6, r = 5 + rnd(i, 24) * 5;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#c8a878" opacity="0" style="filter:blur(1.4px)">${a3Smil('opacity', '0;.45;0', 1.1, b)}${a3Smil('r', `${(r * .5).toFixed(1)};${(r * 1.7).toFixed(1)}`, 1.1, b)}${a3SmilT('translate', `0 0;${((rnd(i, 25) - .5) * 16).toFixed(0)} ${(-6 - rnd(i, 26) * 8).toFixed(0)}`, 1.1, b)}</circle>`; }).join('');
  /* Sandhaufen, wächst zwischen den Füßen (bleibt) */
  const [hx, hy] = a3P(62, 157.6);
  const heapT = `<g transform="translate(${hx} ${hy})"><g><animateTransform attributeName="transform" type="scale" values="1 0;1 1" dur="1.5s" begin=".6s" fill="freeze" calcMode="spline" keySplines=".3 0 .6 1"/>
      <path d="M-24 0 Q-12 -9 0 -10 Q12 -9 22 0Z" fill="#b8945e" stroke="#3a2410" stroke-width="1.2" stroke-linejoin="round"/><path d="M-12 -5 Q-4 -9 6 -8" stroke="#e6cc9c" stroke-width=".9" fill="none" opacity=".55"/>
      <circle cx="-7" cy="-3" r=".9" fill="#7a5a34"/><circle cx="8" cy="-4" r=".8" fill="#7a5a34"/><circle cx="2" cy="-2" r=".7" fill="#e6cc9c"/></g></g>`;
  /* Schild-Aufprall: Staubring (ca. 1,45 s) */
  const [sx, sy] = a3P(98, 157);
  const shDust = [[-1, 1], [1, 1], [-.6, 1.4], [.8, 1.3], [0, 1.6]].map(([s, k]) => `<circle cx="${sx}" cy="${sy}" r="2" fill="#c8a878" opacity="0">${a3Smil('opacity', '0;.7;0', .6, 1.42, ' keyTimes="0;.12;1"')}${a3Smil('r', '1.4;5', .6, 1.42)}${a3SmilT('translate', `0 0;${(s * 16 * k).toFixed(0)} ${(-4 * k).toFixed(0)}`, .6, 1.42, ' calcMode="spline" keySplines=".2 .6 .4 1"')}</circle>`).join('');
  DEATH_PROPS.a3glad = {b:heapT, f:`${puff}${sand}${shDust}`};
}
