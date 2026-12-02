/* === ART4-Entwurf Chainweaver: Design wie bisher (weißes Haar mit Kettenreif, dunkler Anzug, Ketten über Kreuz und um die Arme,
       Türkis- und Pinkkugel an Ketten), Stil an Plaguedoctor/Nightblade angeglichen (dunkle Kontur, Verläufe, dezente Glanzlichter).
       Ruhe-Moment: beide Kugeln schwingen einmal im Kreis um die Hände. Tod: Ketten glühen auf, ihr Körper verweht als türkiser Nebel,
       die leeren Ketten fallen zu einem Haufen, die Kugeln plumpsen hinterher und rollen aus. (NUR ENTWURF, nicht eingehängt) === */
const CW4 = (() => {
  const OL = '#071212', C = '#b8ece6', T = '#5ff0e0', PK = '#ff6ad0';
  const P = (d, fill, sw = 2, x = '') => `<path d="${d}" fill="${fill}" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"${x}/>`;
  const limb = (d, w, col) => `<path d="${d}" stroke="${OL}" stroke-width="${w + 3}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const ch = (pts, s = 2.4) => A3.chain(pts, s, C, OL);
  /* Kugel mit Fassung, Mittelpunkt (0,0) */
  const orb = (id) => `<circle r="10" fill="url(#${id})" opacity=".35"/><circle r="6" fill="url(#${id})" stroke="${OL}" stroke-width="1.8"/><path d="M-3.4 -1.6 Q-3 -3.6 -1 -4" stroke="#fff" stroke-width="1" fill="none" opacity=".7" stroke-linecap="round"/>
    <path d="M-3.4 -5.6 L0 -8 L3.4 -5.6 L2 -4.4 H-2Z" fill="#6a7e7e" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>`;
  return {OL, C, T, PK, P, limb, ch, orb};
})();
(() => {
const {sv, lg, shadow} = A3, {OL, C, T, PK, P, limb, ch, orb} = CW4;
const SK = 'url(#cwSk)', SKD = '#b4826a';
const defs = lg('cwSk', '#f0c8a6', '#d4a282') + lg('cwSuit', '#2e5a58', '#10262a') + lg('cwLeg', '#24484a', '#0e2024') + lg('cwBoot', '#3a2a20', '#140e0a') +
  lg('cwHair', '#f6fbfb', '#b8d0d4') + lg('cwBelt', '#4a3020', '#22140a') + lg('cwBk', '#dce8ea', '#8aa0a4') +
  `<radialGradient id="cwOT" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#e0fffb"/><stop offset=".45" stop-color="${T}"/><stop offset="1" stop-color="#0e7a72"/></radialGradient>
  <radialGradient id="cwOP" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#ffe0f6"/><stop offset=".45" stop-color="${PK}"/><stop offset="1" stop-color="#8a1a6a"/></radialGradient>`;
const wrap = (segs) => segs.map(([x0, y0, x1, y1]) => ch([[x0, y0], [x1, y1]], 2.1)).join('');
const body = `${shadow(40)}
<g class="cw-body">
<path class="cw-tail" d="M47 50 Q35 76 40 104 Q45 92 49 84 Q47 96 52 104 Q52 80 53 66Z" fill="url(#cwHair)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"><animateTransform attributeName="transform" type="rotate" values="0 48 54;-3 48 54;0 48 54;3 48 54;0 48 54" dur="4.4s" repeatCount="indefinite"/></path>
<path d="M76 50 Q86 74 82 100 Q78 90 75 84 Q76 94 71 100 Q72 80 70 66Z" fill="url(#cwHair)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
<path d="M52 122 L50 144 M70 122 L73 144" stroke="${OL}" stroke-width="12" stroke-linecap="round"/><path d="M52 122 L50 144 M70 122 L73 144" stroke="url(#cwLeg)" stroke-width="9" stroke-linecap="round"/>
${ch([[45, 128], [56, 131]], 2)}${ch([[66, 131], [77, 128]], 2)}
${P('M43 138 H56 L57 156 H40 Q39 146 43 138Z', 'url(#cwBoot)', 1.8)}${P('M66 138 H79 Q82 146 83 156 H65Z', 'url(#cwBoot)', 1.8)}
<path d="M43 141.5 H56 M66 141.5 H79" stroke="${T}" stroke-width="2.2"/><path d="M43 141.5 H56 M66 141.5 H79" stroke="#0e5a54" stroke-width=".6" transform="translate(0 1.3)"/>
${P('M45 104 H78 L82 124 Q61 129 41 124Z', 'url(#cwSuit)', 1.8)}
${P('M46 72 Q61 66 77 72 Q79 90 78 106 H45 Q44 90 46 72Z', 'url(#cwSuit)', 2)}
<path d="M48 76 Q50 92 49 104" stroke="#4a7a78" stroke-width="1" fill="none" opacity=".7"/>
${P('M55.5 71 L61.5 79 L67.5 71Z', SK, 1.3)}
<g class="cw-torso">${ch([[48, 75], [61.5, 89], [76, 103]], 3)}${ch([[75, 75], [61.5, 89], [47, 103]], 3)}${ch([[46.5, 95.5], [61.5, 99.5], [77, 95.5]], 2.7)}</g>
<path d="M44 104 H79" stroke="${OL}" stroke-width="7"/><path d="M44 104 H79" stroke="url(#cwBelt)" stroke-width="5"/>
${P('M57 99.5 H66 V108.5 H57Z', 'url(#cwBk)', 1.3)}<rect x="59.5" y="102" width="4" height="4" rx="1" fill="${T}" stroke="#0e5a54" stroke-width=".6"/>
<g class="cw-armL">${limb('M46 76 Q36 88 37.5 102', 8, SK)}${wrap([[37, 80, 45.5, 82.5], [35, 87.5, 43.5, 90.5], [34.2, 95, 42.4, 97.5]])}
  <circle cx="38" cy="105" r="4.8" fill="${SK}" stroke="${OL}" stroke-width="1.6"/>
  <g class="cw-danglL"><g class="cw-swayL">${ch([[38, 109], [36.5, 117], [35.5, 124]], 2.3)}<g transform="translate(35 131)">${orb('cwOT')}</g>
    <animateTransform attributeName="transform" type="rotate" values="0 38 106;-5 38 106;0 38 106;5 38 106;0 38 106" dur="3.6s" repeatCount="indefinite"/></g></g></g>
<g class="cw-armR">${limb('M77 76 Q88 86 87 101', 8, SK)}${wrap([[78.5, 82, 87, 80], [80.5, 89.5, 89, 87.5], [80.5, 96.5, 89, 95.5]])}
  <circle cx="87" cy="104" r="4.8" fill="${SK}" stroke="${OL}" stroke-width="1.6"/>
  <g class="cw-danglR"><g class="cw-swayR">${ch([[88, 108], [90, 116], [91, 123]], 2.3)}<g transform="translate(91 130)">${orb('cwOP')}</g>
    <animateTransform attributeName="transform" type="rotate" values="0 87 106;5 87 106;0 87 106;-4 87 106;0 87 106" dur="3.2s" repeatCount="indefinite"/></g></g></g>
<path d="M57 65 h9 v8 h-9Z" fill="${SK}" stroke="${OL}" stroke-width="1.3"/>
<g class="cw-head">
  <path d="M47.5 48 Q46.5 33 61.5 31 Q76 32 75.5 48 Q75 59 68 65.5 Q61.5 69.5 55.5 65.5 Q48 59 47.5 48Z" fill="${SK}" stroke="${OL}" stroke-width="2"/>
  <path d="M52 47.6 Q54.6 46 57.4 47.2 M65.4 47.2 Q68.2 46 70.8 47.6" stroke="#8aa8aa" stroke-width="1.2" fill="none" stroke-linecap="round"/>
  <path d="M52.2 51.6 Q54.8 50 57.4 51.6 Q54.8 53.2 52.2 51.6Z M65.4 51.6 Q68 50 70.6 51.6 Q68 53.2 65.4 51.6Z" fill="#fff"/>
  <circle cx="55" cy="51.6" r="1.45" fill="#0e6a62"/><circle cx="67.8" cy="51.6" r="1.45" fill="#0e6a62"/><circle cx="55.4" cy="51.1" r=".45" fill="#fff"/><circle cx="68.2" cy="51.1" r=".45" fill="#fff"/>
  <path d="M51.8 51.4 Q54.8 49.2 57.6 51.2 M65.2 51.2 Q68 49.2 71 51.4" stroke="${OL}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
  <path d="M62 52.5 Q61.2 56.6 62.6 57.6" stroke="${SKD}" stroke-width="1" fill="none" stroke-linecap="round"/>
  <path d="M58.4 61.2 Q61.8 60.6 65 61.2 Q61.8 63.6 58.4 61.2Z" fill="#c0506a" stroke="#6a2236" stroke-width=".7"/>
  <ellipse cx="53.4" cy="57" rx="2.3" ry="1.2" fill="#f08a9a" opacity=".3"/><ellipse cx="70" cy="57" rx="2.3" ry="1.2" fill="#f08a9a" opacity=".3"/>
  <path d="M47 58 Q43 38 54 31.5 Q62 28 70 31.5 Q80 37 76 58 Q75 46 70 40 Q66 44 58 43 Q61 41 61.5 38.5 Q55 42 50 45 Q48 50 47 58Z" fill="url(#cwHair)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M55 34 Q60 31.6 66 33" stroke="#fff" stroke-width="1" fill="none" opacity=".6" stroke-linecap="round"/><path d="M51 44 Q53 39 57 37 M70 41 Q73 44 74 50" stroke="#8aa8aa" stroke-width=".8" fill="none"/>
  <g class="cw-crown">${ch([[48, 40], [54.5, 35.5], [61.5, 34.2], [68.5, 35.5], [75, 40]], 1.5)}<path d="M61.5 31.4 L63.6 34.4 L61.5 37.4 L59.4 34.4Z" fill="${T}" stroke="${OL}" stroke-width=".9" style="filter:drop-shadow(0 0 1.5px ${T})"/></g>
</g>
</g>`;
const art = sv(body, defs, 1.18);
SPEC_ART.chainweaver = art; try { SPEC_ART_BASE.chainweaver = art; SVG.soulbinder = art; } catch(e){}
})();

/* ---------- Ruhe-Moment: beide Kugeln schwingen einmal im Kreis um die Hände (gegenläufig), ein Leuchtfaden folgt; Ketten am Körper flimmern ---------- */
IDLE.chainweaver = function(h){
  const L = a3Q(h, '.cw-danglL'), R = a3Q(h, '.cw-danglR'), aL = a3Q(h, '.cw-armL'), aR = a3Q(h, '.cw-armR'), tor = a3Q(h, '.cw-torso'); if(!L || !R) return null;
  const D = 1900;
  a3An(aL, 46, 76, [{transform:'none'}, {transform:'rotate(10deg)', offset:.18}, {transform:'rotate(10deg)', offset:.8}, {transform:'none'}], D);
  a3An(aR, 77, 76, [{transform:'none'}, {transform:'rotate(-10deg)', offset:.18}, {transform:'rotate(-10deg)', offset:.8}, {transform:'none'}], D);
  const sw = (el, ox, oy, dir, del) => { const o = el.querySelector(':scope > g'); a3An(el, ox, oy, [{transform:'rotate(0deg)'}, {transform:`rotate(${-20 * dir}deg)`, offset:.15, easing:'ease-in'}, {transform:`rotate(${340 * dir}deg)`, offset:.8, easing:'ease-out'}, {transform:`rotate(${360 * dir}deg)`}], {duration:D - del, delay:del, easing:'linear'}); };
  sw(L, 38, 106, -1, 0); sw(R, 87, 104, 1, 120);
  if(tor) tor.animate([{filter:'none'}, {filter:'brightness(1.35) drop-shadow(0 0 2px #5ff0e0)', offset:.45}, {filter:'none'}], {duration:D});
  /* Kugeln leuchten im Schwung etwas heller */
  [L, R].forEach((el, i) => { const o = el.querySelector('g[transform^="translate"]'); if(o) o.animate([{filter:'none'}, {filter:`brightness(1.3) drop-shadow(0 0 3px ${i ? '#ff8ae0' : '#5ff0e0'})`, offset:.35}, {filter:`brightness(1.3) drop-shadow(0 0 3px ${i ? '#ff8ae0' : '#5ff0e0'})`, offset:.7}, {filter:'none'}], {duration:D}); });
  a3Later(h, D * .82, () => { [[35, 131, '#5ff0e0'], [91, 130, '#ff8ae0']].forEach(([x, y, c]) => { const p = a3Pos(h, 62 + (x - 62) * 1.18, 157 + (y - 157) * 1.18); AX.sparks(h, [c, '#fff'], 3, {dx:p.dx, dy:p.dy, dist:10, sz:2.4, shape:'glint', dur:420}); }); });
  return 'chain'; };

/* ---------- Tod: Ketten glühen auf, der Körper verweht als türkiser Nebel; die leeren Ketten fallen zu einem Haufen, die Kugeln plumpsen und rollen aus ---------- */
DEATH_STYLE.chainweaver = 'a4chain';
{ const K = 1.18, {OL, C} = CW4, T0 = .55;
  const rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  /* Kettenstücke: von ihrer Position am Körper zu Boden fallend (in Requisiten-Koordinaten) */
  const segs = [[[48, 75], [76, 103]], [[75, 75], [47, 103]], [[46.5, 95.5], [77, 95.5]], [[37, 82], [36, 98]], [[87, 82], [88, 98]], [[48, 40], [75, 40]]];
  const falls = segs.map(([a, b], i) => { const [x0, y0] = a3P(a[0], a[1], K), [x1, y1] = a3P(b[0], b[1], K), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, ex = 60 + rnd(i, 1) * 30, ey = 160 + rnd(i, 2) * 4, rot = (rnd(i, 3) - .5) * 140, b0 = T0 + .15 + i * .05, d = .5 + rnd(i, 4) * .15;
    return `<g opacity="0">${a3Smil('opacity', '0;1;1;0', d + .1, b0, ' keyTimes="0;.02;.85;1"')}<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)})">${a3SmilT('translate', `${cx.toFixed(1)} ${cy.toFixed(1)};${ex.toFixed(1)} ${ey.toFixed(1)}`, d, b0, ' calcMode="spline" keySplines=".5 0 .9 .6"')}
      <g>${a3SmilT('rotate', `0;${rot.toFixed(0)}`, d, b0)}<g transform="translate(${(-cx).toFixed(1)} ${(-cy).toFixed(1)})">${A3.chain([[x0, y0], [x1, y1]], 2.6, C, OL)}</g></g></g></g>`; }).join('');
  let pile = '';
  for(let i = 0; i < 24; i++){ const a = rnd(i, 1) * Math.PI, r = 4 + rnd(i, 2) * 18, x = 75 + Math.cos(a) * r * 1.3 * (rnd(i, 3) > .5 ? 1 : -1), y = 166 - Math.sin(a) * r * .42 - rnd(i, 4) * 3, rot = rnd(i, 5) * 180, X = x.toFixed(1), Y = y.toFixed(1);
    pile += i % 2 ? `<rect x="${(x - 2.6).toFixed(1)}" y="${(y - .8).toFixed(1)}" width="5.2" height="1.6" rx=".8" transform="rotate(${rot.toFixed(0)} ${X} ${Y})" fill="${C}" stroke="${OL}" stroke-width=".8"/>`
      : `<ellipse cx="${X}" cy="${Y}" rx="3.2" ry="2" transform="rotate(${rot.toFixed(0)} ${X} ${Y})" fill="none" stroke="${OL}" stroke-width="2.2"/><ellipse cx="${X}" cy="${Y}" rx="3.2" ry="2" transform="rotate(${rot.toFixed(0)} ${X} ${Y})" fill="none" stroke="${C}" stroke-width="1.1"/>`; }
  const PL = T0 + .55;
  /* Nebel: türkise Schwaden steigen aus dem Körper */
  let mist = '';
  for(let i = 0; i < 16; i++){ const x = 50 + rnd(i, 6) * 50, y = 50 + rnd(i, 7) * 100, b = T0 - .1 + rnd(i, 8) * .5, d = 1 + rnd(i, 9) * .6, r1 = 7 + rnd(i, 10) * 8;
    mist += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="${i % 3 ? '#5ff0e0' : '#d8fffb'}" opacity="0">${a3Smil('r', `3;${r1.toFixed(1)}`, d, b)}${a3Smil('opacity', `0;${i % 3 ? .35 : .5};0`, d, b, ' keyTimes="0;.25;1"')}${a3SmilT('translate', `0 0;${((rnd(i, 11) - .5) * 18).toFixed(0)} ${(-22 - rnd(i, 12) * 22).toFixed(0)}`, d, b, ' calcMode="spline" keySplines=".2 .6 .4 1"')}</circle>`; }
  /* Kugeln: fallen von den Händen, prallen auf, rollen auseinander */
  const orbFall = (hx, hy, id, ex, dir, b) => { const [x0, y0] = a3P(hx, hy, K), y1 = 160;
    return `<g opacity="0">${a3Smil('opacity', '0;1', .01, b)}<g transform="translate(${x0.toFixed(1)} ${y0.toFixed(1)})">${a3SmilT('translate', `${x0.toFixed(1)} ${y0.toFixed(1)};${(x0 + dir * 4).toFixed(1)} ${y1};${(x0 + dir * 9).toFixed(1)} ${y1 - 6};${ex} ${y1}`, 1.1, b, ' keyTimes="0;.4;.6;1" calcMode="spline" keySplines=".6 0 .9 .6;.2 .6 .4 1;.4 0 .6 1"')}
      <g>${a3SmilT('rotate', `0;0;${dir * 60};${dir * 300}`, 1.1, b, ' keyTimes="0;.4;.6;1"')}<g transform="scale(${K})">${CW4.orb(id)}</g></g></g></g>`; };
  const [lx, ly] = a3P(35, 131, K), [rx, ry] = a3P(91, 130, K);
  const pdefs = `<defs><radialGradient id="cwDOT" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#e0fffb"/><stop offset=".45" stop-color="#5ff0e0"/><stop offset="1" stop-color="#0e7a72"/></radialGradient>
    <radialGradient id="cwDOP" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#ffe0f6"/><stop offset=".45" stop-color="#ff6ad0"/><stop offset="1" stop-color="#8a1a6a"/></radialGradient></defs>`;
  const glow = (x, c, b) => `<ellipse cx="${x}" cy="164" rx="9" ry="3" fill="${c}" opacity="0">${a3Smil('opacity', '0;.4', .5, b)}<animate attributeName="opacity" values=".4;.15;.4" dur="2.8s" begin="${(b + .6).toFixed(2)}s" repeatCount="indefinite"/></ellipse>`;
  DEATH_PROPS.a4chain = {b:`<ellipse cx="75" cy="168" rx="44" ry="6" fill="#000" opacity=".35"/>${glow(34, '#5ff0e0', T0 + 1.6)}${glow(116, '#ff6ad0', T0 + 1.7)}`,
    f:`${pdefs}${mist}<g opacity="0">${pile}${a3Smil('opacity', '0;1', .3, PL)}${a3SmilT('translate', '0 5;0 -1.5;0 0', .4, PL)}</g>${falls}
      ${orbFall(35, 131, 'cwDOT', 34, -1, T0 + .5)}${orbFall(91, 130, 'cwDOP', 116, 1, T0 + .6)}`};
}
