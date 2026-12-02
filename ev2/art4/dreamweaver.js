/* === Dreamweaver (intern dreamweaver), ENTWURF 02.12.: alte Traumweberin, schwebt über Reverie-Rauch, spinnt goldene Traumfäden mit Runen zwischen den Händen.
   Ruhe-Moment: Faden spannt sich, drei Runen gleiten daran entlang. Tod: Faden reißt, sie löst sich von unten nach oben in Fäden auf, Stirnreif und Traumfänger fallen zu Boden.
   Braucht A3 (art3/lib.js) und a3-Helfer (art3/anim.js). Noch NICHT im Build eingehängt. === */
const DWM = (() => {
  const OL = '#0a0610', GOLD = '#ffd46a', GOLDD = '#a8741a', VIO = '#b48cff', VIOD = '#4a2a8a';
  /* Schulter- und Handpunkte (für Idle/Tod gemeinsam) */
  const K = 1.12, SL = [50, 82], SR = [75, 81], HL0 = [42, 101], HR0 = [87, 93];
  const rot = (p, o, deg) => { const r = deg * Math.PI / 180, dx = p[0] - o[0], dy = p[1] - o[1]; return [o[0] + dx * Math.cos(r) - dy * Math.sin(r), o[1] + dx * Math.sin(r) + dy * Math.cos(r)]; };
  /* zwei Fäden zwischen den Händen: hängend (sag>0) und gewölbt; k = Spannung 0..1 */
  const threads = (L, R, k = 0) => { const mx = (L[0] + R[0]) / 2, my = (L[1] + R[1]) / 2, s1 = 9 * (1 - k) + 1.5, s2 = 7 * (1 - k) + 1;
    return [`M${L[0].toFixed(1)} ${L[1].toFixed(1)} Q${mx.toFixed(1)} ${(my + s1 * 2).toFixed(1)} ${R[0].toFixed(1)} ${R[1].toFixed(1)}`,
            `M${L[0].toFixed(1)} ${L[1].toFixed(1)} Q${(mx - 2).toFixed(1)} ${(my - s2 * 2).toFixed(1)} ${R[0].toFixed(1)} ${R[1].toFixed(1)}`, s1]; };
  const qpt = (L, R, sag, t) => { const mx = (L[0] + R[0]) / 2, my = (L[1] + R[1]) / 2 + sag * 2, u = 1 - t; return [u * u * L[0] + 2 * u * t * mx + t * t * R[0], u * u * L[1] + 2 * u * t * my + t * t * R[1]]; };
  /* kleine Runen (Mittelpunkt 0,0) */
  const RUNES = ['M-1.4 2.4 V-2.4 L1.4 -.8 L-1.4 .6 L1.4 2.4', 'M0 -2.6 L.7 -.7 L2.6 0 L.7 .7 L0 2.6 L-.7 .7 L-2.6 0 L-.7 -.7Z', 'M1.6 -2 A2.4 2.4 0 1 0 1.6 2 A1.7 1.7 0 1 1 1.6 -2Z', 'M-1.6 -2.4 L1.6 2.4 M1.6 -2.4 L-1.6 2.4 M0 -2.6 V2.6'];
  const rune = (i, x, y, sc = 1) => `<g transform="translate(${x} ${y}) scale(${sc})"><path d="${RUNES[i % 4]}" fill="${i % 4 === 1 || i % 4 === 2 ? GOLD : 'none'}" stroke="#5a3a08" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" opacity=".7"/><path d="${RUNES[i % 4]}" fill="${i % 4 === 1 || i % 4 === 2 ? '#fff3c4' : 'none'}" stroke="#ffe9a8" stroke-width=".8" stroke-linejoin="round" stroke-linecap="round"/></g>`;
  /* Stirnreif (Mittelpunkt = Edelstein) */
  const circlet = (id = 'dw') => `<path d="M-13 1 Q0 -4 13 1" stroke="${OL}" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M-13 1 Q0 -4 13 1" stroke="url(#${id}Gold)" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M0 -3.4 L2.6 .6 L0 4.6 L-2.6 .6Z" fill="url(#${id}Gem)" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M-.6 -1.4 L.4 -1.9" stroke="#fff" stroke-width=".7" opacity=".6" stroke-linecap="round"/>
    <circle cx="-7.5" cy="-.9" r="1" fill="url(#${id}Gold)" stroke="${OL}" stroke-width=".5"/><circle cx="7.5" cy="-.9" r="1" fill="url(#${id}Gold)" stroke="${OL}" stroke-width=".5"/>`;
  /* Traumfänger (Mittelpunkt = Ringmitte) */
  const catcher = (id = 'dw') => `<path d="M-2.5 6.5 L-3.5 15 M2.5 6.5 L3.5 13" stroke="#6a4a2a" stroke-width=".8"/>
    <path d="M-3.5 13 Q-5.6 17 -3.6 22 Q-1.8 17 -3.5 13Z" fill="#d8c8f0" stroke="${OL}" stroke-width=".9"/><path d="M-3.6 14.5 V21" stroke="#7a5aa8" stroke-width=".5"/>
    <path d="M3.5 11 Q1.6 15 3.4 19.5 Q5.2 15 3.5 11Z" fill="#9a7aff" stroke="${OL}" stroke-width=".9"/><path d="M3.4 12.5 V18.5" stroke="#3a2470" stroke-width=".5"/>
    <circle cx="-2.6" cy="9" r="1.1" fill="#ffd46a" stroke="${OL}" stroke-width=".5"/><circle cx="2.8" cy="8.6" r="1.1" fill="#b48cff" stroke="${OL}" stroke-width=".5"/>
    <circle r="6.6" fill="#1a1028" fill-opacity=".55" stroke="${OL}" stroke-width="2.6"/><circle r="6.6" fill="none" stroke="url(#${id}Wood)" stroke-width="1.4"/>
    <path d="M0 -5.6 L4.8 2.8 L-4.8 2.8Z M0 5.6 L-4.8 -2.8 L4.8 -2.8Z" fill="none" stroke="#e8dcff" stroke-width=".45" opacity=".85"/><circle r="1" fill="${VIO}"/>
    <path d="M0 -6.6 V-9" stroke="#6a4a2a" stroke-width=".8"/>`;
  const defs = (id = 'dw') => `<linearGradient id="${id}Gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset="1" stop-color="${GOLDD}"/></linearGradient>
    <linearGradient id="${id}Gem" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8d4ff"/><stop offset=".45" stop-color="${VIO}"/><stop offset="1" stop-color="${VIOD}"/></linearGradient>
    <linearGradient id="${id}Wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c89a5a"/><stop offset="1" stop-color="#6a4420"/></linearGradient>`;
  return {K, OL, GOLD, GOLDD, VIO, VIOD, SL, SR, HL0, HR0, rot, threads, qpt, rune, circlet, catcher, defs};
})();
(() => {
const {sv, lg, shadow} = A3, {OL, GOLD, VIO} = DWM;
const SKIN = '#dcb49c', SKD = '#a87a66', HAIR = 'url(#dwHair)', HL = '#7a5aa8';
const defs = DWM.defs('dw') + lg('dwRobe', '#48306e', '#1a1030') + lg('dwRobeF', '#2e1c48', '#0e0818') + lg('dwSleeve', '#52347e', '#1c1232') + lg('dwHair', '#3a2c44', '#120c18') + lg('dwSkin', '#e4c0a8', '#c49880') +
  `<radialGradient id="dwMist"><stop offset="0" stop-color="#a888ff" stop-opacity=".45"/><stop offset=".6" stop-color="#7a5ad8" stop-opacity=".16"/><stop offset="1" stop-color="#5a3aa8" stop-opacity="0"/></radialGradient>
  <radialGradient id="dwEye"><stop offset="0" stop-color="#fff4ff"/><stop offset=".45" stop-color="#d4a8ff"/><stop offset="1" stop-color="#8a4aff" stop-opacity="0"/></radialGradient>
  <radialGradient id="dwHalo"><stop offset="0" stop-color="#ffd46a" stop-opacity=".35"/><stop offset="1" stop-color="#ffd46a" stop-opacity="0"/></radialGradient>
  <linearGradient id="dwCry" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8d8ff"/><stop offset=".5" stop-color="#9a7aff"/><stop offset="1" stop-color="#3a2270"/></linearGradient>`;
/* Reverie-Rauch unter dem Saum (nur unten, nie über Nachbarn/HUD) */
const wisp = (cx, cy, rx, ry, dx, dur, beg, op) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#dwMist)" opacity="0">
  <animate attributeName="opacity" values="0;${op};${op};0" keyTimes="0;.3;.7;1" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/>
  <animateTransform attributeName="transform" type="translate" values="0 0;${dx} -2" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/></ellipse>`;
const mistBack = `<g class="dw-mist dw-mistB">${wisp(62, 146, 32, 9, -20, 9, 0, .9)}${wisp(58, 154, 26, 7, -16, 7.5, -3.4, .6)}${wisp(70, 136, 22, 8, -14, 10, -6, .4)}</g>`;
const mistFront = `<g class="dw-mist dw-mistF">${wisp(60, 152, 28, 6, 20, 8.5, -2, .75)}${wisp(68, 146, 20, 6, 16, 11, -7, .45)}</g>`;
/* schwebende Kristalle (hinten), wie im Vorlagebild */
const cry = (x, y, s, r, cls) => `<g class="${cls}" transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 -7 L3.4 -1.5 L2 6 L-2 6 L-3.4 -1.5Z" fill="url(#dwCry)" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/><path d="M0 -7 L.6 6 M-3.4 -1.5 L3.4 -1.5" stroke="#3a2270" stroke-width=".6" opacity=".7"/><path d="M-1.6 -2.6 L-.4 -5" stroke="#fff" stroke-width=".8" opacity=".55" stroke-linecap="round"/></g>`;
/* Robe: Stickerei (goldene Borte + violette Sternchen) */
const stars = [[46, 120], [78, 124], [52, 138], [72, 140], [40, 136], [84, 138]].map(([x, y], i) => `<path d="M${x} ${y - 1.8} L${x + .5} ${y - .5} L${x + 1.8} ${y} L${x + .5} ${y + .5} L${x} ${y + 1.8} L${x - .5} ${y + .5} L${x - 1.8} ${y} L${x - .5} ${y - .5}Z" fill="${i % 2 ? '#9a7aff' : '#c8a64a'}" opacity=".75"/>`).join('');
const hem = 'M30 146 Q35 151 40 147 Q45 153 51 148 Q56 154 62 149 Q68 154 73 148 Q79 153 84 147 Q89 151 94 146';
const L = DWM.HL0, R = DWM.HR0, [t1, t2] = DWM.threads(L, R, 0);
const thr = `<g class="dw-thr">
  <path class="dw-tglow dw-t1g" d="${t1}" stroke="#ffd46a" stroke-width="4.5" fill="none" opacity=".16" stroke-linecap="round"/><path class="dw-tglow dw-t2g" d="${t2}" stroke="#ffd46a" stroke-width="4" fill="none" opacity=".12" stroke-linecap="round"/>
  <path class="dw-t1" d="${t1}" stroke="#ffcf5a" stroke-width="1.3" fill="none" stroke-linecap="round"/><path class="dw-t2" d="${t2}" stroke="#ffe39a" stroke-width="1" fill="none" stroke-linecap="round"/>
  <path class="dw-t1c" d="${t1}" stroke="#fff6d8" stroke-width=".45" fill="none" stroke-dasharray="2 5" stroke-linecap="round"><animate attributeName="stroke-dashoffset" values="0;-14" dur="2.4s" repeatCount="indefinite"/></path>
  <g class="dw-trunes">${[[.32, 0], [.62, 1]].map(([t, i]) => { const [x, y] = DWM.qpt(L, R, DWM.threads(L, R, 0)[2], t); return DWM.rune(i, x.toFixed(1), y.toFixed(1), .8); }).join('')}</g>
</g>`;
const hand = (x, y, flip) => `<g><ellipse cx="${x}" cy="${y}" rx="4.4" ry="3.8" fill="url(#dwSkin)" stroke="${OL}" stroke-width="1.3"/>
  <path d="M${x + flip * 2} ${y - 3.2} Q${x + flip * 5.5} ${y - 4.2} ${x + flip * 6.2} ${y - 1.4} M${x + flip * 2.6} ${y + 1} Q${x + flip * 5.8} ${y + 1.4} ${x + flip * 6} ${y + 3}" stroke="${OL}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <path d="M${x + flip * 2} ${y - 3.2} Q${x + flip * 5.5} ${y - 4.2} ${x + flip * 6.2} ${y - 1.4} M${x + flip * 2.6} ${y + 1} Q${x + flip * 5.8} ${y + 1.4} ${x + flip * 6} ${y + 3}" stroke="${SKIN}" stroke-width="1.1" fill="none" stroke-linecap="round"/></g>`;
const body = `${mistBack}${shadow(30)}
${cry(16, 104, .9, -14, 'dw-cry dw-cry1')}${cry(108, 62, .7, 18, 'dw-cry dw-cry2')}
<g class="dw-float">
<g class="dw-hairB"><path d="M46 52 Q38 62 38 80 Q36 96 32 112 Q38 110 42 114 Q46 106 50 98 L74 98 Q78 106 82 114 Q86 110 92 112 Q88 96 86 80 Q86 62 78 52Z" fill="${HAIR}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M40 84 Q39 96 36 108 M85 84 Q86 96 88 108" stroke="${HL}" stroke-width=".9" fill="none" opacity=".55"/></g>
<g class="dw-robe">
  <path d="M47 78 Q38 108 30 146 ${hem.slice(8)} Q86 108 77 78 Q62 73 47 78Z" fill="url(#dwRobe)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M62 84 Q60 116 62 149" stroke="${OL}" stroke-width="1.4" fill="none"/>
  <path d="M57.5 84 Q55 116 56.5 150 M66.5 84 Q68 116 67.5 150" stroke="url(#dwGold)" stroke-width="1.5" fill="none" opacity=".85"/>
  ${[94, 104, 114, 124, 134, 143].map(y => `<path d="M62 ${y - 2.4} L64 ${y} L62 ${y + 2.4} L60 ${y}Z" fill="#c8a64a" opacity=".8"/>`).join('')}
  <path d="${hem}" stroke="url(#dwGold)" stroke-width="1.3" fill="none" opacity=".8" transform="translate(0 -2.6)"/>
  ${stars}
  <path d="M41 108 Q36 126 33 142 M83 108 Q88 126 91 142" stroke="${HL}" stroke-width="1" fill="none" opacity=".55"/>
  <path d="M44 106 Q62 111 80 106 L80.5 111 Q62 116 43.5 111Z" fill="#241538" stroke="${OL}" stroke-width="1.2"/><path d="M45 107.6 Q62 112 79 107.6" stroke="${VIO}" stroke-width=".7" fill="none" opacity=".6"/>
</g>
<g class="dw-catch" transform="translate(48 124)">${DWM.catcher('dw')}</g>
<g class="dw-head">
  <path d="M51 76 Q62 82 73 76 L72 82 Q62 86 52 82Z" fill="#2a1a40" stroke="${OL}" stroke-width="1.3"/><path d="M53 80 Q62 84 71 80" stroke="url(#dwGold)" stroke-width=".9" fill="none" opacity=".8"/>
  <ellipse cx="62" cy="61" rx="13.4" ry="15.6" fill="url(#dwSkin)" stroke="${OL}" stroke-width="2"/>
  <path d="M51.5 66 Q52.5 71 56 73.5 M72.5 66 Q71.5 71 68 73.5" stroke="${SKD}" stroke-width=".8" fill="none" opacity=".7"/>
  <path d="M57.5 68.5 Q56.5 66.5 58.3 65.4 M66.5 68.5 Q67.5 66.5 65.7 65.4" stroke="${SKD}" stroke-width=".7" fill="none" opacity=".6"/>
  <path d="M61.6 59.5 Q60.4 64 61 65.4 Q62 66 63.2 65.4" stroke="${SKD}" stroke-width=".9" fill="none" stroke-linecap="round"/>
  <path d="M58.6 70.4 Q62 71.6 65.4 70.4" stroke="#8a4a52" stroke-width="1.4" fill="none" stroke-linecap="round"/>
  <g class="dw-eyes">${[[56.4, 59.6], [67.6, 59.6]].map(([x, y]) => `<circle class="dw-eglow" cx="${x}" cy="${y}" r="4.4" fill="url(#dwEye)" opacity=".55"/><ellipse cx="${x}" cy="${y}" rx="2.5" ry="1.7" fill="#e6ccff" stroke="#3a1a6a" stroke-width=".7"/><circle cx="${x}" cy="${y}" r=".8" fill="#fff"/>`).join('')}</g>
  <path d="M52.6 56 Q56 54.4 59.4 55.6 M64.6 55.6 Q68 54.4 71.4 56" stroke="#8a8090" stroke-width="1.3" fill="none" stroke-linecap="round"/>
  <path d="M53.2 61.4 Q56.4 62.6 59.4 61.6 M64.6 61.6 Q67.6 62.6 70.8 61.4" stroke="${SKD}" stroke-width=".6" fill="none" opacity=".7"/>
</g>
<g class="dw-hairF"><path d="M62 44 Q50 43 47 52 Q44 62 46 74 Q47 86 44 100 Q50 96 51 86 Q52 74 50 64 Q52 54 62 50 Q72 54 74 64 Q72 74 73 86 Q74 96 80 100 Q77 86 78 74 Q80 62 77 52 Q74 43 62 44Z" fill="${HAIR}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M62 44.5 V50" stroke="${OL}" stroke-width="1.2"/><path d="M55 47 Q50 50 48.6 58 M69 47 Q74 50 75.4 58" stroke="${HL}" stroke-width=".9" fill="none" opacity=".6"/>
  <path d="M58.2 45.6 Q55.6 46.4 54 48" stroke="#a898b8" stroke-width=".8" fill="none" opacity=".5" stroke-linecap="round"/></g>
<g class="dw-armL"><path d="M49 82 Q40 90 38 98 Q34 108 30 114 Q38 116 46 106 L48 100 Q50 92 52 87Z" fill="url(#dwSleeve)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M33 112 Q38 113 44 107" stroke="url(#dwGold)" stroke-width="1.2" fill="none" opacity=".8"/><path d="M46 85 Q41 90 39.5 96" stroke="${HL}" stroke-width=".9" fill="none" opacity=".7"/>
  ${hand(L[0], L[1], 1)}</g>
<g class="dw-armR"><path d="M74 81 Q84 82 88 86 Q94 90 98 98 Q92 101 86 97 L82 94 Q76 92 72 89Z" fill="url(#dwSleeve)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M96.5 97 Q92 99.5 87 96.5" stroke="url(#dwGold)" stroke-width="1.2" fill="none" opacity=".8"/><path d="M78 82 Q85 83 89 87" stroke="${HL}" stroke-width=".9" fill="none" opacity=".7"/>
  ${hand(R[0], R[1], -1)}</g>
${thr}
<g class="dw-circ" transform="translate(62 52)">${DWM.circlet('dw')}</g>
</g>${mistFront}`;
SPEC_ART.dreamweaver = sv(body, defs, DWM.K); try { SPEC_ART_BASE.dreamweaver = SPEC_ART.dreamweaver; } catch(e){}
})();

/* ---------- Ruhe-Moment: die Hände ziehen auseinander, der Traumfaden spannt sich und leuchtet auf, drei Runen gleiten von links nach rechts daran entlang, die Augen glimmen ---------- */
IDLE.dreamweaver = function(h){
  const aL = a3Q(h, '.dw-armL'), aR = a3Q(h, '.dw-armR'), t1 = a3Q(h, '.dw-t1'), t2 = a3Q(h, '.dw-t2'), t1g = a3Q(h, '.dw-t1g'), t2g = a3Q(h, '.dw-t2g'), t1c = a3Q(h, '.dw-t1c'), tr = a3Q(h, '.dw-trunes'), eyes = [...(a3Svg(h) || document).querySelectorAll('.dw-eglow')];
  if(!aL || !aR || !t1) return null;
  const D = 3200, {SL, SR, HL0, HR0, rot, threads, qpt, rune} = DWM;
  [aL, aR].forEach((g, i) => { g.style.transformBox = 'view-box'; g.style.transformOrigin = `${(i ? SR : SL)[0]}px ${(i ? SR : SL)[1]}px`; });
  const rn = a3Add(h, [3, 1, 2].map(i => `<g opacity="0">${rune(i, 0, 0, 1)}</g>`).join(''), 'dw-irunes', '.dw-float'); const rs = rn ? [...rn.children] : [];
  if(tr) tr.style.transition = 'opacity .3s', tr.style.opacity = '0';
  const env = t => t < .2 ? a3Ease(t / .2) : t < .78 ? 1 : 1 - a3Ease((t - .78) / .22);
  a3Frames(h, D, t => {
    const k = env(t), wob = Math.sin(t * Math.PI * 6) * .35 * k, la = 9 * k, ra = -11 * k;
    aL.style.transform = `rotate(${la}deg)`; aR.style.transform = `rotate(${ra + wob}deg)`;
    const Lp = rot(HL0, SL, la), Rp = rot(HR0, SR, ra + wob), [d1, d2, sag] = threads(Lp, Rp, k * .85);
    [t1, t1g, t1c].forEach(p => p && p.setAttribute('d', d1)); [t2, t2g].forEach(p => p && p.setAttribute('d', d2));
    if(t1g) t1g.setAttribute('opacity', (.16 + .22 * k).toFixed(3)); if(t2g) t2g.setAttribute('opacity', (.12 + .14 * k).toFixed(3));
    eyes.forEach(e => e.setAttribute('opacity', (.55 + .4 * k).toFixed(3)));
    rs.forEach((r, i) => { const s = (t - .22 - i * .12) / .42; if(s <= 0 || s >= 1){ r.setAttribute('opacity', 0); return; }
      const [x, y] = qpt(Lp, Rp, sag, .08 + .84 * s), o = Math.min(1, s / .15, (1 - s) / .2), sc = .7 + .35 * Math.sin(s * Math.PI);
      r.setAttribute('opacity', o.toFixed(3)); r.setAttribute('transform', `translate(${x.toFixed(2)} ${(y - .4).toFixed(2)}) scale(${sc.toFixed(3)})`); });
  }, () => { try { aL.style.transform = aR.style.transform = ''; const [d1, d2] = threads(HL0, HR0, 0); [t1, t1g, t1c].forEach(p => p && p.setAttribute('d', d1)); [t2, t2g].forEach(p => p && p.setAttribute('d', d2));
    if(t1g) t1g.setAttribute('opacity', .16); if(t2g) t2g.setAttribute('opacity', .12); eyes.forEach(e => e.setAttribute('opacity', .55)); if(tr) tr.style.opacity = ''; rn && rn.remove(); } catch(e){} });
  /* am Ende: ein winziger Funke an der rechten Hand */
  a3Later(h, D * .74, () => { const k = DWM.K, p = a3Pos(h, 62 + (HR0[0] + 3 - 62) * k, 157 + (HR0[1] - 4 - 157) * k); AX.sparks(h, ['#ffe39a', '#d8c0ff'], 3, {dx:p.dx, dy:p.dy, dir:-Math.PI / 3, spread:.8, dist:7, sz:2.5, dur:520}); });
  return 'weave'; };

/* ---------- Tod: Faden reißt, sie löst sich von unten nach oben in Fäden auf, die nach oben wegtreiben und sich entwirren; Stirnreif und Traumfänger fallen zu Boden ---------- */
DEATH_STYLE.dreamweaver = 'a3dweave';
{ const {OL, GOLD, VIO, HL0, HR0} = DWM, P = (x, y) => a3P(x, y, DWM.K), r1 = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  /* Auflösefront (Requisiten-Koordinaten): von y 166 bei .3 s bis y 34 bei 1.6 s, wie der Masken-Wisch in der CSS */
  const SW0 = .3, SW1 = 1.6, Y0 = 166, Y1 = 34, tAt = y => SW0 + (Y0 - y) / (Y0 - Y1) * (SW1 - SW0);
  /* gerissener Faden: zwei Hälften peitschen kurz und hängen schlaff von den Händen */
  const [lx, ly] = P(...HL0), [rx, ry] = P(...HR0), mx = (lx + rx) / 2;
  const snap = `<g opacity="1">${a3Smil('opacity', '1;1;0', .9, .1, ' keyTimes="0;.6;1"')}
    <path d="M${lx} ${ly} Q${mx - 6} ${ly + 16} ${mx} ${ly + 7}" stroke="#ffcf5a" stroke-width="1.3" fill="none" stroke-linecap="round">${a3Smil('d', `M${lx} ${ly} Q${mx - 6} ${ly + 16} ${mx} ${ly + 7};M${lx} ${ly} Q${lx - 4} ${ly + 10} ${lx - 10} ${ly + 4};M${lx} ${ly} Q${lx - 2} ${ly + 10} ${lx - 3} ${ly + 18}`, .45, .1)}</path>
    <path d="M${rx} ${ry} Q${mx + 6} ${ry + 16} ${mx} ${ry + 12}" stroke="#ffe39a" stroke-width="1.1" fill="none" stroke-linecap="round">${a3Smil('d', `M${rx} ${ry} Q${mx + 6} ${ry + 16} ${mx} ${ry + 12};M${rx} ${ry} Q${rx + 6} ${ry + 6} ${rx + 12} ${ry - 2};M${rx} ${ry} Q${rx + 3} ${ry + 10} ${rx + 2} ${ry + 18}`, .45, .1)}</path></g>
    <circle cx="${mx}" cy="${ly + 6}" r="0" fill="#fff3c4">${a3Smil('r', '0;5;0', .3, .08)}${a3Smil('opacity', '1;0', .3, .08)}</circle>`;
  /* Fäden: an der Auflösefront löst sich je ein Strang (Robenfarbe, manche golden), schwingt aus, treibt nach oben rechts und entwirrt sich (Strich wird kürzer) */
  const cols = ['#4a2e72', '#3a2458', '#5a3a8a', GOLD, '#6a4a9a', '#2e1c48', '#b48cff', GOLD];
  const strands = [...Array(30)].map((_, i) => {
    const y = 158 - i * 4.1 - r1(i, 1) * 3, w = y > 120 ? 30 : y > 92 ? 22 : 14, x = 75 + (r1(i, 2) - .5) * w * 1.6, b = tAt(y) - .04, c = cols[i % cols.length], gold = c === GOLD;
    const len = 9 + r1(i, 3) * 9, dx = 8 + r1(i, 4) * 16, dy = -(18 + r1(i, 5) * 22), dur = 1 + r1(i, 6) * .5;
    const d0 = `M${(x - len / 2).toFixed(1)} ${y.toFixed(1)} Q${x.toFixed(1)} ${(y - 2).toFixed(1)} ${(x + len / 2).toFixed(1)} ${y.toFixed(1)}`;
    const d1 = `M${(x - len / 2).toFixed(1)} ${y.toFixed(1)} Q${(x + 2).toFixed(1)} ${(y - 7).toFixed(1)} ${(x + len / 2 + 2).toFixed(1)} ${(y - 9).toFixed(1)}`;
    return `<path d="${d0}" stroke="${c}" stroke-width="${gold ? 1.1 : 2}" fill="none" stroke-linecap="round" stroke-dasharray="${len * 1.4} 40" opacity="0">${a3Smil('opacity', `0;${gold ? 1 : .95};0`, dur, b.toFixed(2), ' keyTimes="0;.12;1"')}${a3Smil('d', `${d0};${d1}`, dur, b.toFixed(2))}${a3Smil('stroke-dashoffset', `0;${(len * 1.3).toFixed(1)}`, dur, b.toFixed(2))}${a3SmilT('translate', `0 0;${dx.toFixed(1)} ${dy.toFixed(1)}`, dur, b.toFixed(2), ' calcMode="spline" keySplines=".2 .6 .4 1"')}</path>`; }).join('');
  /* Sternstaub an der Front */
  const motes = [...Array(10)].map((_, i) => { const y = 150 - i * 11, x = 62 + r1(i, 8) * 30, b = tAt(y);
    return `<circle cx="${x.toFixed(1)}" cy="${y}" r="${(1 + r1(i, 9)).toFixed(1)}" fill="${i % 3 ? '#e8dcff' : '#fff3c4'}" opacity="0">${a3Smil('opacity', '0;.9;0', .9, b.toFixed(2))}${a3SmilT('translate', `0 0;${(4 + r1(i, 10) * 8).toFixed(0)} -${(12 + r1(i, 11) * 10).toFixed(0)}`, .9, b.toFixed(2))}</circle>`; }).join('');
  /* Traumfänger: löst sich bei Front ~ Hüfthöhe, fällt, setzt auf, kippt zur Seite und bleibt liegen */
  const [cx, cy] = P(48, 124), cT = tAt(cy) + .02, gx = cx - 6, gy = 161;
  const catchFall = `<g opacity="0">${a3Smil('opacity', '0;1', .01, cT.toFixed(2))}<g>${a3SmilT('translate', `${cx} ${cy};${gx} ${gy - 8};${gx} ${gy - 10.5};${gx} ${gy - 8};${gx - 2} ${gy - 4}`, .7, cT.toFixed(2), ' keyTimes="0;.5;.62;.74;1" calcMode="spline" keySplines=".5 0 1 .6;.2 .6 .5 1;.5 0 1 .6;.3 .7 .4 1"')}
    <g>${a3SmilT('rotate', '0;-8;-8;-48;-78', .7, cT.toFixed(2), ' keyTimes="0;.5;.62;.8;1"')}<g transform="translate(0 -1)">${DWM.catcher('dwD')}</g></g></g></g>`;
  /* Stirnreif: fällt als letztes (Front am Kopf), landet flach (Ellipse), kreiselt kurz aus */
  const [hx, hy] = P(62, 52), hT = tAt(hy) - .05, fx = hx + 14, fy = 163;
  const circFall = `<g opacity="0">${a3Smil('opacity', '0;1', .01, hT.toFixed(2))}<g>${a3SmilT('translate', `${hx} ${hy};${fx} ${fy};${fx + 1} ${fy - 3};${fx + 1.5} ${fy}`, .78, hT.toFixed(2), ' keyTimes="0;.66;.8;1" calcMode="spline" keySplines=".45 0 1 .7;.2 .6 .5 1;.5 0 1 .6"')}
    <g>${a3SmilT('rotate', '0;14;-6;3;0', 1.2, hT.toFixed(2), ' keyTimes="0;.55;.75;.9;1"')}
      <ellipse rx="12" ry="2.5" fill="none" stroke="${OL}" stroke-width="3.4">${a3Smil('ry', '2.5;4.6;4.2;4.4', .78, hT.toFixed(2), ' keyTimes="0;.66;.8;1"')}</ellipse>
      <ellipse rx="12" ry="2.5" fill="none" stroke="url(#dwDGold)" stroke-width="1.8">${a3Smil('ry', '2.5;4.6;4.2;4.4', .78, hT.toFixed(2), ' keyTimes="0;.66;.8;1"')}</ellipse>
      <g>${a3SmilT('translate', '0 2.5;0 4.6;0 4.2;0 4.4', .78, hT.toFixed(2), ' keyTimes="0;.66;.8;1"')}<path d="M0 -3.4 L2.6 .6 L0 4.6 L-2.6 .6Z" fill="url(#dwDGem)" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/></g></g></g></g>
    <circle cx="${fx}" cy="${fy - 1}" r="0" fill="#e8d4ff" opacity="0">${a3Smil('r', '0;9', .45, (hT + .52).toFixed(2))}${a3Smil('opacity', '0;.35;0', .45, (hT + .52).toFixed(2), ' keyTimes="0;.15;1"')}</circle>`;
  /* liegen bleibende lose Fäden + Glimmen des Edelsteins */
  const rest = `<g opacity="0">${a3Smil('opacity', '0;.85', .6, 1.9)}<path d="M${gx + 8} 166 Q${gx + 16} 162 ${gx + 22} 166 T${gx + 34} 165" stroke="#ffcf5a" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".8"/><path d="M${gx - 10} 167 Q${gx - 4} 164.5 ${gx + 2} 167" stroke="#5a3a8a" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>
    <circle cx="${fx}" cy="${fy}" r="3" fill="#b48cff" opacity="0" style="filter:blur(1.5px)">${a3Smil('opacity', '0;.5;.15;.35;0', 2.2, (hT + .8).toFixed(2))}</circle>`;
  const smoke = [...Array(4)].map((_, i) => `<ellipse cx="${62 + i * 9}" cy="${150 - i * 4}" rx="20" ry="7" fill="url(#dwDMist)" opacity="0">${a3Smil('opacity', '0;.8;0', 1.8, (.35 + i * .15).toFixed(2))}${a3SmilT('translate', `0 0;${10 + i * 4} -${10 + i * 6}`, 1.8, (.35 + i * .15).toFixed(2))}</ellipse>`).join('');
  const pdefs = `<defs>${DWM.defs('dwD')}<radialGradient id="dwDMist"><stop offset="0" stop-color="#9a7aff" stop-opacity=".45"/><stop offset="1" stop-color="#5a3aa8" stop-opacity="0"/></radialGradient></defs>`;
  DEATH_PROPS.a3dweave = {b:`<ellipse cx="75" cy="166" rx="30" ry="5" fill="#000" opacity=".35"><animate attributeName="opacity" values=".35;0" dur=".6s" begin="1.2s" fill="freeze"/></ellipse>`,
    f:`${pdefs}${smoke}${snap}${strands}${motes}${catchFall}${circFall}${rest}`};
}
