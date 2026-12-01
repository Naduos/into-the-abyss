/* === SINGER – Symbole, Effekte, Ruhe-Momente, Angriffe, Tode === */
const SGN = (x, y, s = 1, c = '#ffe27a', st = '#7a5a10') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M2 6 V-12 L12 -15 V3" stroke="${st}" stroke-width="2.4" fill="none" stroke-linejoin="round"/><path d="M2 -12 L12 -15 V-11 L2 -8Z" fill="${st}"/><ellipse cx="-1" cy="6.5" rx="4" ry="3" fill="${c}" stroke="${st}" stroke-width="1.4" transform="rotate(-20 -1 6.5)"/><ellipse cx="9" cy="3.5" rx="4" ry="3" fill="${c}" stroke="${st}" stroke-width="1.4" transform="rotate(-20 9 3.5)"/></g>`;
const SGN1 = (x, y, s = 1, c = '#ffe27a', st = '#7a5a10') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M3 6 V-14 Q9 -12 10 -6" stroke="${st}" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="6.5" rx="4.2" ry="3.1" fill="${c}" stroke="${st}" stroke-width="1.4" transform="rotate(-20 0 6.5)"/></g>`;
const SGMIC = (x, y, s = 1, r = -30, c = '#c8ccd6', h = '#2a2a32') => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-3" y="2" width="6" height="20" rx="2.6" fill="${h}" stroke="#0a0a0e" stroke-width="1.2"/><circle r="7.5" fill="${c}" stroke="#3a3a44" stroke-width="1.5"/><path d="M-5 -2.5 h10 M-6 1 h12 M-4 4 h8 M-3 -5.5 h6" stroke="#6a6e78" stroke-width="1"/><rect x="-4" y="6.5" width="8" height="3" rx="1" fill="#6a6e78"/></g>`;
const SGSTAR = (x, y, r = 10, c = '#ffd6f2', st = '#a05aa0') => `<polygon transform="translate(${x} ${y})" points="${[...Array(10)].map((_, i) => { const a = Math.PI * i / 5 - Math.PI / 2, q = i % 2 ? r * .45 : r; return (Math.cos(a) * q).toFixed(1) + ',' + (Math.sin(a) * q).toFixed(1); }).join(' ')}" fill="${c}" stroke="${st}" stroke-width="1.6" stroke-linejoin="round"/>`;
const SGHOLO = `<defs><linearGradient id="sgHoloC" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a8d8ff"/><stop offset=".3" stop-color="#ffc4ec"/><stop offset=".55" stop-color="#b8fff0"/><stop offset=".75" stop-color="#ffffff"/><stop offset="1" stop-color="#d4b8ff"/></linearGradient></defs>`;
const sgI = inner => `<svg width="18" height="18" viewBox="0 0 54 54">${inner}</svg>`;
Object.assign(SVG, {
  sgNoteIcon: sgI(`<circle cx="27" cy="27" r="24" fill="#9ae87a" opacity=".25"/>${SGN(22, 30, 1.5, '#d8ffb0', '#3a7a2a')}`),
  sgMicIcon: sgI(SGMIC(25, 22, 1.45, -28, '#ffb070', '#3a2a20')),
  sgStarIcon: sgI(`${SGHOLO}${SGSTAR(27, 28, 23, 'url(#sgHoloC)', '#a05aa0')}`),
  sgMelodyKwIcon: sgI(`<path d="M6 34 Q16 18 27 30 Q38 42 48 22" stroke="#ffe27a" stroke-width="3" fill="none"/>${SGN1(22, 24, 1.1, '#ffe27a')}`),
  sgMelancholyIcon: sgI(`<circle cx="27" cy="27" r="23" fill="#8ab8ff" opacity=".3"/><path d="M14 18 Q27 8 40 18" stroke="#8ab8ff" stroke-width="3" fill="none"/>${SGN1(24, 30, 1.4, '#cfe0ff', '#2a4a8a')}<path d="M40 30 q2 4 0 6 q-2 -2 0 -6Z" fill="#8ab8ff"/>`),
  sgDriveIcon: sgI(`<circle cx="27" cy="27" r="23" fill="#ffb43a" opacity=".3"/>${SGN(22, 30, 1.4, '#ffe0a0', '#8a4a00')}<path d="M40 10 L32 24 H40 L30 40" stroke="#ff8a1a" stroke-width="3" fill="none" stroke-linejoin="round"/>`),
  sgLamentIcon: sgI(`<circle cx="27" cy="27" r="23" fill="#9ae87a" opacity=".3"/>${SGN1(22, 28, 1.4, '#d8ffb0', '#2a6a1a')}<path d="M38 22 h8 M42 18 v8" stroke="#5ad84a" stroke-width="3.2" stroke-linecap="round"/>`),
  sgMetroIcon: sgI(`<path d="M18 48 L24 8 H30 L36 48Z" fill="#a8743a" stroke="#4a2a10" stroke-width="2"/><path d="M27 40 L38 14" stroke="#fff0c0" stroke-width="2.6" stroke-linecap="round"/><circle cx="35" cy="21" r="3" fill="#ffd24a"/>`),
  sgSustainIcon: sgI(`<path d="M27 6 L45 12 V26 Q45 42 27 50 Q9 42 9 26 V12Z" fill="#5ac8a8" stroke="#1a5a48" stroke-width="2"/>${SGN1(24, 30, 1, '#e8fff0', '#1a5a48')}`),
  sgPolyIcon: sgI(`${SGN1(18, 30, 1.1, '#8ab8ff', '#2a4a8a')}${SGN1(34, 26, 1.1, '#ffb43a', '#8a4a00')}`),
  sgMagnumIcon: sgI(`<rect x="10" y="8" width="34" height="40" rx="3" fill="#f4e8c8" stroke="#6a4a20" stroke-width="2"/><path d="M14 16 H40 M14 22 H40 M14 28 H40 M14 34 H40" stroke="#8a6a40" stroke-width="1.2"/>${SGN1(22, 28, .9, '#3a2a10', '#3a2a10')}`),
  sgTempoIcon: sgI(`<rect x="12" y="10" width="24" height="34" rx="3" fill="#e8f0ff" stroke="#3a4a7a" stroke-width="2"/><rect x="20" y="14" width="24" height="34" rx="3" fill="#c8d8ff" stroke="#3a4a7a" stroke-width="2"/><path d="M32 24 v12 M26 30 h12" stroke="#3a4a7a" stroke-width="3"/>`),
  sgOvationIcon: sgI(`<path d="M12 30 Q10 16 20 14 L22 28 M22 26 Q22 10 30 12 L30 28 M30 26 Q32 12 38 16 L36 30 Q38 44 26 46 Q14 46 12 30Z" fill="#ffd8a8" stroke="#8a4a20" stroke-width="2" stroke-linejoin="round"/><path d="M6 10 l4 4 M44 8 l-3 5 M48 22 l-5 1" stroke="#ffe27a" stroke-width="2.4" stroke-linecap="round"/>`),
  sgHypeIcon: sgI(`<rect x="6" y="20" width="34" height="18" rx="3" fill="#ff7a3a" stroke="#5a2008" stroke-width="2"/><rect x="40" y="24" width="8" height="14" rx="2" fill="#c84a1a" stroke="#5a2008" stroke-width="2"/><circle cx="14" cy="42" r="4" fill="#2a2a30"/><circle cx="32" cy="42" r="4" fill="#2a2a30"/><path d="M8 12 Q16 6 24 12" stroke="#ffe27a" stroke-width="2.4" fill="none"/>`),
  sgHatersIcon: sgI(`<path d="M10 14 H44 Q48 14 48 18 V34 Q48 38 44 38 H24 L14 46 L16 38 H10 Q6 38 6 34 V18 Q6 14 10 14Z" fill="#3a1a1a" stroke="#ff4a3a" stroke-width="2"/><path d="M16 22 l6 6 M22 22 l-6 6 M30 26 h12" stroke="#ff6a5a" stroke-width="2.6" stroke-linecap="round"/>`),
  sgPlatinumIcon: sgI(`<circle cx="27" cy="27" r="22" fill="#d8dce6" stroke="#5a5e6a" stroke-width="2"/><circle cx="27" cy="27" r="15" fill="none" stroke="#9aa0ae" stroke-width="1.2"/><circle cx="27" cy="27" r="6" fill="#f4f6fa" stroke="#5a5e6a" stroke-width="1.6"/><path d="M14 16 Q20 10 28 10" stroke="#fff" stroke-width="2.4" fill="none"/>`),
  sgRiotIcon: sgI(`<path d="M27 4 L32 20 L48 16 L36 28 L46 42 L30 36 L24 50 L20 34 L6 38 L16 26 L6 14 L22 20Z" fill="#ff7a3a" stroke="#5a1a08" stroke-width="2" stroke-linejoin="round"/><path d="M22 24 L32 30 M32 24 L22 30" stroke="#fff4c0" stroke-width="2.6" stroke-linecap="round"/>`),
  sgGoatIcon: sgI(`<path d="M8 36 L14 14 L22 26 L27 8 L32 26 L40 14 L46 36Z" fill="#ffd24a" stroke="#7a5000" stroke-width="2" stroke-linejoin="round"/><rect x="8" y="36" width="38" height="8" rx="2" fill="#e8b02a" stroke="#7a5000" stroke-width="2"/>`),
  sgCurtainIcon: sgI(`<path d="M6 8 H48 V13 Q44 19 39 13 Q33 19 27 13 Q21 19 15 13 Q10 19 6 13Z" fill="#ffd24a" stroke="#7a5000" stroke-width="2" stroke-linejoin="round"/><path d="M6 13 Q20 22 21 34 Q22 44 12 50 H6Z" fill="#d42a2a" stroke="#4a0808" stroke-width="2"/><path d="M48 13 Q34 22 33 34 Q32 44 42 50 H48Z" fill="#d42a2a" stroke="#4a0808" stroke-width="2"/><path d="M10 20 Q16 28 15 42 M44 20 Q38 28 39 42" stroke="#ff8a7a" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M27 27 l2.4 5 5.4.6 -4 3.7 1.1 5.3 -4.9 -2.7 -4.9 2.7 1.1 -5.3 -4 -3.7 5.4 -.6Z" fill="#ffe27a" stroke="#7a5000" stroke-width="1.4"/>`),
  sgTourIcon: sgI(`<circle cx="27" cy="27" r="21" fill="#3a8ac8" stroke="#123a5a" stroke-width="2"/><path d="M14 20 Q22 18 24 26 Q20 32 26 36 M34 12 Q30 20 38 24 Q44 26 44 32" fill="none" stroke="#7ad870" stroke-width="3.4" stroke-linecap="round"/><path d="M6 27 H48 M27 6 Q14 27 27 48 M27 6 Q40 27 27 48" stroke="#c8e8ff" stroke-width="1" fill="none" opacity=".6"/>`),
  sgShowIcon: sgI(`<path d="M4 8 H50 V14 Q44 40 34 44 V14 H20 V44 Q10 40 4 14Z" fill="#c8282e" stroke="#5a0a0e" stroke-width="2" stroke-linejoin="round"/><path d="M4 8 H50" stroke="#ffd24a" stroke-width="3"/>${SGSTAR(27, 32, 8, '#ffe27a', '#8a5a10')}`),
  sgStageIcon: sgI(`<path d="M6 44 H48 L42 34 H12Z" fill="#6a4a8a" stroke="#2a1a3a" stroke-width="2"/><path d="M20 8 L14 34 H40 L34 8Z" fill="#fff4c0" opacity=".45"/>${SGSTAR(27, 22, 8, '#ffd6f2', '#a05aa0')}`),
  sgChartIcon: sgI(`<path d="M8 46 H48" stroke="#5a4a6a" stroke-width="2.4"/><rect x="11" y="34" width="8" height="12" fill="#a8d8ff" stroke="#3a4a6a" stroke-width="1.6"/><rect x="23" y="24" width="8" height="22" fill="#ffc4ec" stroke="#6a3a5a" stroke-width="1.6"/><rect x="35" y="12" width="8" height="34" fill="#b8fff0" stroke="#2a6a5a" stroke-width="1.6"/>${SGSTAR(39, 8, 5, '#ffe27a', '#8a5a10')}`),
  sgPrismIcon: sgI(`${SGHOLO}<path d="M27 6 L48 44 H6Z" fill="url(#sgHoloC)" stroke="#6a5a90" stroke-width="2" stroke-linejoin="round"/><path d="M18 30 L4 34 M36 30 L50 26 M36 32 L50 36" stroke="#ffc4ec" stroke-width="2.4"/>`),
  sgSuperIcon: sgI(`${SGHOLO}${SGSTAR(27, 26, 22, 'url(#sgHoloC)', '#a05aa0')}<path d="M10 48 L18 40 M44 48 L36 40" stroke="#ffe27a" stroke-width="2.4"/>`),
  sgLegendIcon: sgI(`<path d="M12 44 L16 18 L22 30 L27 10 L32 30 L38 18 L42 44Z" fill="#ffe27a" stroke="#7a5000" stroke-width="2" stroke-linejoin="round"/><path d="M27 28 v10 M22 33 h10" stroke="#ff4a8a" stroke-width="3"/>`),
  sgShutIcon: sgI(`<circle cx="27" cy="27" r="21" fill="#2a1a1a" stroke="#ff4a3a" stroke-width="3"/>${SGMIC(27, 24, 1, 0, '#8a8e98', '#3a3a44')}<path d="M12 42 L42 12" stroke="#ff4a3a" stroke-width="4" stroke-linecap="round"/>`),
  sgSpotIcon: sgI(`<path d="M20 4 H34 L46 48 H8Z" fill="#fff4c0" opacity=".55"/><ellipse cx="27" cy="46" rx="19" ry="5" fill="#fff4c0" opacity=".8"/><rect x="19" y="2" width="16" height="7" rx="2" fill="#3a3a44"/>`),
  sgChangeIcon: sgI(`<path d="M12 22 A16 16 0 0 1 40 16 L44 10 L46 26 L32 24 L37 19 A11 11 0 0 0 17 23Z" fill="#9ae87a" stroke="#2a5a1a" stroke-width="1.6"/><path d="M42 32 A16 16 0 0 1 14 38 L10 44 L8 28 L22 30 L17 35 A11 11 0 0 0 37 31Z" fill="#ffb43a" stroke="#6a3a00" stroke-width="1.6"/>`),
  sgChooseIcon: sgI(`<path d="M27 6 V48" stroke="#fff" stroke-width="2" stroke-dasharray="3 3"/><path d="M6 27 L22 16 V38Z" fill="#ffd24a" stroke="#7a5000" stroke-width="1.6"/><path d="M48 27 L32 16 V38Z" fill="#ff5a3a" stroke="#6a1a08" stroke-width="1.6"/>`),
  sgRepoIcon: sgI(`<path d="M8 20 H38 L34 14 M38 20 L34 26" stroke="#ff9a5a" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M46 36 H16 L20 30 M16 36 L20 42" stroke="#ffd24a" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  sgEncoreIcon: sgI(`${SGHOLO}<path d="M14 18 A16 16 0 1 1 12 34" stroke="url(#sgHoloC)" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M6 12 L16 14 L12 24Z" fill="#ffc4ec"/>${SGSTAR(27, 28, 7, '#fff', '#a05aa0')}`),
  sgStunIcon: sgI(`${[0, 1, 2].map(i => SGSTAR(14 + i * 13, 18 + (i % 2) * 8, 6, '#ffe27a', '#8a5a10')).join('')}<path d="M8 40 Q27 30 46 40" stroke="#c8b8ff" stroke-width="2.6" fill="none"/>`),
  sgHeadIcon: sgI(`<path d="M10 32 Q10 8 27 8 Q44 8 44 32" stroke="#3a3a44" stroke-width="4.4" fill="none"/><rect x="5" y="28" width="11" height="17" rx="4" fill="#ff5a8a" stroke="#3a0a1a" stroke-width="2"/><rect x="38" y="28" width="11" height="17" rx="4" fill="#ff5a8a" stroke="#3a0a1a" stroke-width="2"/>`),
  sgCheerMini: `<svg width="14" height="14" viewBox="0 0 54 54"><path d="M12 30 Q10 16 20 14 L22 28 M22 26 Q22 10 30 12 L30 28 M30 26 Q32 12 38 16 L36 30 Q38 44 26 46 Q14 46 12 30Z" fill="#ffd24a" stroke="#6a4a10" stroke-width="3" stroke-linejoin="round"/></svg>`,
  sgBooMini: `<svg width="14" height="14" viewBox="0 0 54 54"><path d="M14 22 Q16 46 27 46 Q38 46 40 22 L46 16 L36 18 Q27 10 18 18 L8 16Z" fill="#ff5a3a" stroke="#4a0a04" stroke-width="3" stroke-linejoin="round"/><path d="M18 26 h6 M30 26 h6 M20 36 Q27 32 34 36" stroke="#2a0400" stroke-width="3" stroke-linecap="round" fill="none"/></svg>`,
  sgStarHud: `<svg viewBox="0 0 54 54" width="34" height="34">${SGHOLO}${SGSTAR(27, 28, 25, 'url(#sgHoloC)', '#7a4a8a')}</svg>`,
});
/* ---------- Effekte ---------- */
const sgNoteHtml = (c, two) => `<svg viewBox="-12 -20 28 32" width="24" height="28" style="overflow:visible;filter:drop-shadow(0 0 3px ${c})">${two ? SGN(0, 0, 1, c, '#3a2a10') : SGN1(0, 0, 1, c, '#3a2a10')}</svg>`;
function sgCheerFx(h, n){
  const cols = h.spec === 'dissrapper' ? ['#ffd24a', '#fff0a0'] : h.spec === 'popidol' ? ['#ffc4ec', '#b8fff0', '#a8d8ff', '#fff'] : ['#d8ffb0', '#fff0a0'];
  for(let i = 0; i < Math.min(4, n); i++) AX.icon(h, sgNoteHtml(cols[i % cols.length], i % 2), [{transform:`translate(${(i - 1) * 10}px,0) scale(.4)`, opacity:0}, {transform:`translate(${(i - 1) * 14}px,-22px) scale(1)`, opacity:1, offset:.35}, {transform:`translate(${(i - 1) * 18}px,-50px) scale(.8)`, opacity:0}], 900, {at:'top', dy:14, delay:i * 90, z:27});
  AX.sparks(h, cols, 5, {at:'top', dy:10, dir:-Math.PI / 2, spread:2, dist:28, sz:3, shape:'glint', dur:700});
}
function sgCheerLossFx(h){ AX.sparks(h, ['#c8b8d8', '#8a7a9a'], 5, {at:'top', dy:10, dir:Math.PI / 2, spread:1.6, dist:30, sz:3, shape:'glint', grav:20, dur:600}); }
function sgBooFx(h, n){
  for(let i = 0; i < Math.min(3, n); i++) AX.icon(h, `<b class="sg-boo-word">BOO</b>`, [{transform:'translate(0,0) scale(.4) rotate(-8deg)', opacity:0}, {transform:`translate(${20 + i * 10}px,${-16 - i * 8}px) scale(1) rotate(${-6 + i * 6}deg)`, opacity:1, offset:.3}, {transform:`translate(${36 + i * 12}px,${-30 - i * 10}px) scale(.9)`, opacity:0}], 820, {at:'top', dx:10, dy:20, delay:i * 110, z:27});
}
function sgMelPulse(m, mel, x){ const c = SG_MEL_COL[mel]; AX.ring(x, c, 60, {dur:520, s:1.6}); AX.sparks(x, [c, '#fff'], 4, {dir:-Math.PI / 2, spread:1.4, dist:30, sz:3, shape:'glint', dur:600}); }
function sgMelChangeFx(h, mel){
  const c = SG_MEL_COL[mel];
  AX.ring(h, c, 110, {at:'feet', flat:true, dur:800, s:2.2}); AX.ring(h, '#fff', 70, {at:'feet', flat:true, delay:120, dur:700, s:2});
  for(let i = 0; i < 6; i++){ const a = i / 6 * Math.PI * 2; AX.icon(h, sgNoteHtml(c, i % 2), [{transform:`translate(${Math.cos(a) * 10}px,${Math.sin(a) * 6}px) scale(.3)`, opacity:0}, {transform:`translate(${Math.cos(a + 1) * 44}px,${Math.sin(a + 1) * 20 - 20}px) scale(1)`, opacity:1, offset:.45}, {transform:`translate(${Math.cos(a + 2) * 56}px,${Math.sin(a + 2) * 24 - 50}px) scale(.7)`, opacity:0}], 1100, {delay:i * 50, z:27}); }
  AX.flash(h, c, {b:1.5, r:14, dur:600});
  const others = living().filter(x => x !== h && x.spec !== 'melody');
  others.forEach((x, i) => { AX.streak(h, x, `<i class="sg-noteline" style="--c:${c}"></i>`, {h:14, delay:300 + i * 80, dur:420, c}); setTimeout(() => { if(!x.dead){ AX.ring(x, c, 54, {dur:420}); AX.sparks(x, [c, '#ffe27a'], 5, {dist:28, sz:3, shape:'glint', dur:500}); } }, 520 + i * 80); });
}
function sgNoteFx(h, t, c){ if(!t || !t.el) return; if(t !== h) AX.proj(h, t, sgNoteHtml(c, 1), {dur:360, arc:30, c}); setTimeout(() => { if(t.el) AX.sparks(t, [c, '#fff'], 5, {dist:24, sz:3, shape:'glint', dur:500}); }, t !== h ? 340 : 0); }
function sgSoundWaveFx(h, e, c){ AX.icon(e, `<svg viewBox="-30 -30 60 60" width="64" height="64"><g fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"><path d="M-6 -16 Q4 0 -6 16"/><path d="M4 -22 Q16 0 4 22" opacity=".7"/><path d="M14 -26 Q28 0 14 26" opacity=".45"/></g></svg>`, [{transform:'translate(-26px,0) scale(.5)', opacity:0}, {transform:'translate(0,0) scale(1)', opacity:1, offset:.4}, {transform:'translate(14px,0) scale(1.2)', opacity:0}], 520, {z:27}); }
function sgStunFx(h, e){ for(let i = 0; i < 3; i++) AX.icon(e, `<svg viewBox="-12 -12 24 24" width="18" height="18">${SGSTAR(0, 0, 10, '#ffe27a', '#8a5a10')}</svg>`, [{transform:`rotate(${i * 120}deg) translate(26px) rotate(-${i * 120}deg)`, opacity:0}, {transform:`rotate(${i * 120 + 200}deg) translate(26px) rotate(-${i * 120 + 200}deg)`, opacity:1, offset:.5}, {transform:`rotate(${i * 120 + 400}deg) translate(26px) rotate(-${i * 120 + 400}deg)`, opacity:0}], 1200, {at:'top', dy:-4, z:27}); sgSoundWaveFx(h, e, '#c8b8ff'); }
function sgOctaveFx(h, e){ living().forEach((u, i) => { if(u === h) return; setTimeout(() => AX.streak(u, e, `<i class="sg-noteline" style="--c:#8ab8ff"></i>`, {h:12, dur:420, c:'#8ab8ff'}), i * 90); }); setTimeout(() => { AX.burst(e, '#8ab8ff', 60, {core:'#fff'}); AX.flash(e, '#8ab8ff'); }, 420); }
function sgCleanseFx(u){ AX.sparks(u, ['#c8f0ff', '#fff', '#9ae87a'], 7, {dir:-Math.PI / 2, spread:1.6, dist:44, sz:4, shape:'bubble', dur:700}); AX.flash(u, '#c8f0ff', {b:1.3}); }
function sgHeadFx(h){ AX.icon(h, `<svg viewBox="0 0 54 54" width="44" height="44">${SVG.sgHeadIcon.replace(/width="18" height="18"/, '')}</svg>`, [{transform:'translate(0,-40px) scale(.4)', opacity:0}, {transform:'translate(0,0) scale(1)', opacity:1, offset:.4}, {transform:'translate(0,0) scale(1)', opacity:1, offset:.8}, {transform:'translate(0,-6px) scale(1.1)', opacity:0}], 1100, {at:'top', dy:12, z:27}); AX.ring(h, '#ff5a8a', 80, {dur:600}); }
function sgHypeFx(h, r){ if(r !== h) AX.streak(h, r, `<i class="sg-noteline" style="--c:#ffd24a"></i>`, {h:12, dur:360, c:'#ffd24a'});
  setTimeout(() => { if(!r.el) return; AX.icon(r, `<b class="sg-hype-word">HYPE!</b>`, [{transform:'scale(.4) rotate(-6deg)', opacity:0}, {transform:'translate(0,-14px) scale(1.05) rotate(-4deg)', opacity:1, offset:.3}, {transform:'translate(0,-30px) scale(1)', opacity:0}], 800, {at:'top', z:28}); AX.sparks(r, ['#ffd24a', '#fff0a0'], 6, {dist:34, sz:3, shape:'glint', dur:500}); }, r !== h ? 300 : 0); }
function sgDissFx(h, e, big){ const W = ['WACK', 'WEAK', 'MID', 'L', 'NOPE', 'BUM'];
  AX.streak(h, e, `<i class="sg-wave" style="--c:#ff7a3a"></i>`, {h:22, dur:330, c:'#ff7a3a'});
  setTimeout(() => { if(!e.el) return; AX.icon(e, `<b class="sg-diss-word">${pick(W)}${big ? '!!' : '!'}</b>`, [{transform:'scale(1.6) rotate(8deg)', opacity:0}, {transform:'scale(1) rotate(-5deg)', opacity:1, offset:.2}, {transform:'translate(6px,-8px) scale(1) rotate(-5deg)', opacity:1, offset:.75}, {transform:'translate(10px,-18px) scale(.9)', opacity:0}], 820, {at:'top', dy:-2, z:28}); AX.knock(e, 5, {dur:200}); }, 300); }
function sgRepoFx(e){ AX.sparks(e, ['#ff9a5a', '#ffd24a'], 5, {at:'feet', dir:-Math.PI / 2, spread:2.4, dist:26, sz:12, shape:'dust', grow:true, dur:500}); }
function sgTumultFx(h){
  const st = document.getElementById('stage') || document.body;
  st.animate([{transform:'translate(0,0)'}, {transform:'translate(-3px,2px)'}, {transform:'translate(3px,-2px)'}, {transform:'translate(-2px,1px)'}, {transform:'translate(0,0)'}], {duration:380, composite:'add'});
  AX.icon(h, `<b class="sg-big-word tumult">TUMULT!</b>`, [{transform:'scale(.3) rotate(-10deg)', opacity:0}, {transform:'scale(1.15) rotate(-4deg)', opacity:1, offset:.25}, {transform:'scale(1) rotate(-4deg)', opacity:1, offset:.75}, {transform:'translate(0,-16px) scale(1)', opacity:0}], 1100, {at:'top', dy:-8, z:30});
  living().forEach(u => AX.sparks(u, ['#ff7a3a', '#ffd24a', '#fff'], 8, {at:'top', dy:20, dir:-Math.PI / 2, spread:2.6, dist:40, sz:4, shape:'shard', dur:600}));
}
function sgOvationFx(h){
  AX.icon(h, `<b class="sg-big-word ovation">OVATION!</b>`, [{transform:'scale(.3)', opacity:0}, {transform:'scale(1.12)', opacity:1, offset:.25}, {transform:'scale(1)', opacity:1, offset:.75}, {transform:'translate(0,-16px) scale(1)', opacity:0}], 1200, {at:'top', dy:-8, z:30});
  living().forEach((u, i) => setTimeout(() => { if(!u.el) return; AX.ring(u, '#ffd24a', 90, {at:'feet', flat:true, dur:700, s:2.2}); AX.flash(u, '#ffd24a', {b:1.5, r:14, dur:600});
    for(let k = 0; k < 6; k++) AX.icon(u, `<i class="sg-confetti" style="--c:${['#ffd24a', '#ff7a3a', '#fff', '#9ae87a', '#8ab8ff'][k % 5]}"></i>`, [{transform:`translate(${(k - 2.5) * 10}px,-60px) rotate(0deg)`, opacity:0}, {transform:`translate(${(k - 2.5) * 14}px,-30px) rotate(${180 + k * 40}deg)`, opacity:1, offset:.3}, {transform:`translate(${(k - 2.5) * 18}px,30px) rotate(${400 + k * 60}deg)`, opacity:0}], 1200, {at:'top', delay:k * 40, z:28}); }, i * 120));
}
function sgShutdownFx(h){
  AX.icon(h, `<b class="sg-big-word shutdown">SHUTDOWN!</b>`, [{transform:'scale(1.8)', opacity:0}, {transform:'scale(1)', opacity:1, offset:.2}, {transform:'scale(1)', opacity:1, offset:.75}, {transform:'translate(0,-12px) scale(1)', opacity:0}], 1200, {at:'top', dy:-8, z:30});
  alive().forEach((e, i) => setTimeout(() => { if(!e.el) return; AX.icon(e, `<svg viewBox="0 0 54 54" width="46" height="46">${SVG.sgShutIcon.replace(/width="18" height="18"/, '')}</svg>`, [{transform:'scale(1.8)', opacity:0}, {transform:'scale(1)', opacity:1, offset:.25}, {transform:'scale(1)', opacity:1, offset:.7}, {transform:'scale(.8)', opacity:0}], 900, {at:'top', dy:-10, z:28}); AX.flash(e, '#ff3a2a', {b:.7, r:10, dur:600}); }, 120 + i * 90));
}
function sgSpotFx(u){ if(!u.el) return; const b = AX.box(u); const e = AX.put(u, `<i class="sg-spot-flash"></i>`, {at:'feet', z:2}); AX.go(e, [{opacity:0, transform:'scaleX(.4)'}, {opacity:1, transform:'scaleX(1)', offset:.3}, {opacity:0, transform:'scaleX(1)'}], 800); AX.sparks(u, ['#fff4c0', '#ffc4ec', '#fff'], 6, {at:'top', dir:Math.PI / 2, spread:1.2, dist:60, sz:3, shape:'glint', dur:800}); sgSpotSync(); }
function sgIdolGesture(h){
  if(h.spec !== 'popidol') return; const sp = AX.sp(h), svg = sp && sp.querySelector('svg'); if(!svg) return;
  const arm = svg.querySelector('.sgp-micarm'), sing = svg.querySelector('.sgp-mouth-sing'), smile = svg.querySelector('.sgp-mouth-smile');
  if(h._sgGest && performance.now() - h._sgGest < 900) return; h._sgGest = performance.now();
  if(arm){ arm.style.transformBox = 'view-box'; arm.style.transformOrigin = '83px 54px'; arm.animate([{transform:'rotate(0deg)'}, {transform:'rotate(-118deg) translate(-2px,-3px)', offset:.22, easing:'ease-out'}, {transform:'rotate(-118deg) translate(-2px,-3px)', offset:.75}, {transform:'rotate(0deg)'}], {duration:1100, easing:'ease-in-out'}); }
  if(sing && smile){ sing.animate([{opacity:1}, {opacity:0, offset:.12}, {opacity:0, offset:.85}, {opacity:1}], {duration:1100}); smile.animate([{opacity:0}, {opacity:1, offset:.12}, {opacity:1, offset:.85}, {opacity:0}], {duration:1100}); }
  setTimeout(() => { if(h.el) AX.sparks(h, ['#ffc4ec', '#b8fff0', '#fff'], 6, {at:'top', dx:14, dy:-4, dist:26, sz:3, shape:'glint', dur:600}); }, 240);
}
function sgEncoreFx(h, big){
  AX.icon(h, `<b class="sg-big-word encore">${big ? 'ONE MORE TIME!' : 'ENCORE!'}</b>`, [{transform:'scale(.4) rotate(-6deg)', opacity:0}, {transform:'scale(1.08) rotate(-3deg)', opacity:1, offset:.25}, {transform:'scale(1) rotate(-3deg)', opacity:1, offset:.7}, {transform:'translate(0,-14px)', opacity:0}], 900, {at:'top', dy:-6, z:30});
  AX.ring(h, '#ffc4ec', 90, {dur:600, s:2}); AX.ring(h, '#b8fff0', 70, {delay:120, dur:600, s:2});
  AX.sparks(h, ['#ffc4ec', '#b8fff0', '#a8d8ff', '#fff'], 10, {dist:56, sz:4, shape:'glint', dur:700});
}
function sgMicDropFx(h, e){
  AX.icon(e, `<svg viewBox="-20 -20 40 50" width="40" height="50">${SGMIC(0, 0, 1, 18)}</svg>`, [{transform:'translate(0,-110px) rotate(0deg)', opacity:0}, {transform:'translate(0,-90px) rotate(10deg)', opacity:1, offset:.15}, {transform:'translate(0,0) rotate(30deg)', opacity:1, offset:.75, easing:'cubic-bezier(.6,0,1,1)'}, {transform:'translate(3px,-6px) rotate(36deg)', opacity:0}], 520, {at:'top', z:28});
  setTimeout(() => { if(!e.el) return; AX.burst(e, '#ff7a3a', 80, {core:'#fff4c0'}); AX.ring(e, '#ff7a3a', 100, {at:'feet', flat:true, s:2.4, dur:600}); AX.knock(e, 0, {y:10, dur:240}); const st = document.getElementById('stage'); if(st) st.animate([{transform:'translate(0,0)'}, {transform:'translate(0,4px)'}, {transform:'translate(0,-2px)'}, {transform:'translate(0,0)'}], {duration:260, composite:'add'}); }, 390);
}
function sgCrowdFx(h){ living().forEach(u => { AX.ring(u, '#ffd24a', 70, {at:'feet', flat:true, dur:600}); AX.sparks(u, ['#ffd24a', '#ffc4ec', '#fff'], 5, {dir:-Math.PI / 2, spread:2, dist:40, sz:3, shape:'glint', dur:600}); }); }
function sgFinaleFx(h, e){
  AX.streak(h, e, `<i class="sg-holo-beam big"></i>`, {h:46, dur:520, c:'#ffc4ec'});
  setTimeout(() => { if(!e.el) return; AX.burst(e, '#ffc4ec', 110, {core:'#fff', n:12}); AX.ring(e, '#b8fff0', 120, {s:2.4, dur:600}); AX.sparks(e, ['#ffc4ec', '#b8fff0', '#a8d8ff', '#fff'], 14, {dist:70, sz:4, shape:'glint', dur:700}); AX.flash(e, '#fff', {b:2, r:16, dur:500}); }, 420);
}
function sgRequiemFx(t){ AX.icon(t, `<svg viewBox="-30 -30 60 60" width="70" height="70"><circle r="24" fill="none" stroke="#fff4c0" stroke-width="3" opacity=".8"/>${SGN(-6, 4, 1.3, '#fff4c0', '#8a6a20')}</svg>`, [{transform:'scale(.4)', opacity:0}, {transform:'scale(1)', opacity:1, offset:.3}, {transform:'scale(1.3)', opacity:0}], 1200, {z:28}); AX.flash(t, '#fff4c0', {b:1.8, r:16, dur:800}); }
function sgLegendFx(t){ AX.ring(t, '#ffe27a', 120, {s:2.4, dur:800}); AX.burst(t, '#ffe27a', 100, {core:'#fff'}); AX.sparks(t, ['#ffe27a', '#ffc4ec', '#fff'], 14, {dist:70, sz:4, shape:'glint', dur:900}); sgSpotFx(t); }
/* ---------- Angriffe ---------- */
(function(){
  /* Melody: goldene Notenwelle (Headphones: auch als Angriff) */
  ATK_DEFS.melody = {cols:() => ['#ffe27a', '#fff6c8'], snd:'sgnote', band:() => ({c1:'#ffe27a', c2:'#d8ffb0', h:40}),
    core(h, t, o){ const s = o.big ? 1.3 : 1, d = o.delay;
      for(let i = 0; i < 3; i++) AX.icon(t, sgNoteHtml(i === 1 ? '#fff6c8' : '#ffe27a', i % 2), [{transform:`translate(${-70 + i * 6}px,${(i - 1) * 16}px) scale(.5)`, opacity:0}, {transform:`translate(${-30}px,${(i - 1) * 12 - 10}px) scale(${s})`, opacity:1, offset:.5}, {transform:`translate(0,${(i - 1) * 6}px) scale(${1.2 * s})`, opacity:0}], 360, {delay:d + i * 50, z:27});
      AX.icon(t, `<svg viewBox="-30 -30 60 60" width="${70 * s}" height="${70 * s}"><g fill="none" stroke="#ffe27a" stroke-width="3" stroke-linecap="round"><path d="M-10 -18 Q2 0 -10 18"/><path d="M0 -24 Q16 0 0 24" opacity=".6"/></g></svg>`, [{transform:'translate(-20px,0) scale(.6)', opacity:0}, {transform:'translate(0,0) scale(1)', opacity:1, offset:.4}, {transform:'translate(8px,0) scale(1.3)', opacity:0}], 360, {delay:d + 200, z:26});
      AX.burst(t, '#ffe27a', 54 * s, {delay:d + 260, core:'#fff8d6'}); AX.flash(t, '#ffe27a', {delay:d + 260}); AX.knock(t, 5 * s, {delay:d + 260}); } };
  /* Diss Rapper: Schallwelle mit Wörtern aus dem Mikro */
  const RW = ['YO!', 'BAR!', 'BOOM', 'FLOW', 'DROP', 'BARS'];
  ATK_DEFS.dissrapper = {cols:() => ['#ff7a3a', '#ffd24a'], snd:'sgmic', band:() => ({c1:'#ff7a3a', c2:'#ffd24a', h:36, cls:'sg-band'}),
    core(h, t, o){ const s = o.big ? 1.3 : 1, d = o.delay, w = RW[(o.n || 0) % RW.length];
      if(!o.area && !o.pierce) AX.streak(h, t, `<i class="sg-wave" style="--c:#ff7a3a"></i>`, {h:24 * s, delay:d, dur:260, c:'#ff7a3a'});
      AX.icon(t, `<b class="sg-rap-word">${w}</b>`, [{transform:'translate(-40px,6px) scale(.5) rotate(-12deg)', opacity:0}, {transform:'translate(-6px,-6px) scale(1.1) rotate(-8deg)', opacity:1, offset:.35}, {transform:`translate(6px,-14px) scale(${s}) rotate(-8deg)`, opacity:1, offset:.7}, {transform:'translate(12px,-22px) scale(1)', opacity:0}], 520, {delay:d + 150, z:28});
      AX.ring(t, '#ff7a3a', 70 * s, {delay:d + 200, dur:360}); AX.ring(t, '#ffd24a', 46 * s, {delay:d + 260, dur:320});
      AX.burst(t, '#ff7a3a', 50 * s, {delay:d + 220, core:'#fff4c0'}); AX.flash(t, '#ff7a3a', {delay:d + 220}); AX.knock(t, 7 * s, {delay:d + 220}); } };
  /* Pop Idol: holografischer Lichtstrahl / Glitzer-Laser */
  ATK_DEFS.popidol = {cols:() => ['#ffc4ec', '#b8fff0'], snd:'sglaser', band:() => ({c1:'#ffc4ec', c2:'#b8fff0', h:34, cls:'sg-holo-band'}),
    core(h, t, o){ const s = o.big ? 1.3 : 1, d = o.delay;
      if(!o.area && !o.pierce) AX.streak(h, t, `<i class="sg-holo-beam"></i>`, {h:16 * s, delay:d, dur:300, c:'#ffc4ec'});
      AX.burst(t, '#ffc4ec', 56 * s, {delay:d + 180, core:'#fff', n:10}); AX.ring(t, '#b8fff0', 60 * s, {delay:d + 200, dur:360});
      AX.sparks(t, ['#ffc4ec', '#b8fff0', '#a8d8ff', '#fff', '#e0c4ff'], 9, {dist:46 * s, sz:4, shape:'glint', delay:d + 180, dur:560});
      AX.flash(t, '#ffc4ec', {delay:d + 180, b:1.7}); AX.knock(t, 6 * s, {delay:d + 180}); } };
  for(const k of ['melody', 'dissrapper', 'popidol']) try { ATK_FX[k] = axSpec(ATK_DEFS[k]); } catch(e){}
  /* ---------- Ruhe-Momente ---------- */
  IDLE.melody = function(h){                                          // dreht sich, das Haar schwingt einmal um sie herum und fällt wieder herunter
    const sp = AX.sp(h), svg = sp && sp.querySelector('svg'); if(!svg) return null;
    const body = svg.querySelector('.sgm-body'), front = svg.querySelector('.sgm-hairfront'), back = svg.querySelector('.sgm-hairback'), wings = svg.querySelector('.sgm-wings');
    const D = 1500;
    [body, front, wings].forEach(g => { if(!g) return; g.style.transformBox = 'view-box'; g.style.transformOrigin = '72px 90px';
      g.animate([{transform:'scaleX(1)'}, {transform:'scaleX(.05)', offset:.25}, {transform:'scaleX(-1)', offset:.5}, {transform:'scaleX(-.05)', offset:.75}, {transform:'scaleX(1)'}], {duration:D * .6, easing:'ease-in-out'}); });
    if(back){ back.style.transformBox = 'view-box'; back.style.transformOrigin = '72px 52px';
      back.animate([{transform:'rotate(0deg) scaleY(1)'}, {transform:'rotate(70deg) scaleY(.7)', offset:.2}, {transform:'rotate(180deg) scaleY(.55)', offset:.4}, {transform:'rotate(290deg) scaleY(.7)', offset:.6}, {transform:'rotate(352deg) scaleY(.95)', offset:.8, easing:'cubic-bezier(.3,0,.6,1)'}, {transform:'rotate(360deg) scaleY(1)'}], {duration:D, easing:'ease-in-out'}); }
    for(let i = 0; i < 8; i++) setTimeout(() => { if(h.el) AX.sparks(h, ['#fff0a0', '#d8ffb0'], 2, {dist:30, sz:3, shape:'glint', dur:600}); }, i * 120);
    setTimeout(() => { if(h.el) AX.icon(h, sgNoteHtml('#fff0a0', 1), [{transform:'translate(14px,0) scale(.4)', opacity:0}, {transform:'translate(26px,-20px) scale(1)', opacity:1, offset:.4}, {transform:'translate(40px,-46px) scale(.8)', opacity:0}], 1100, {at:'top', dy:20, z:27}); }, D * .55);
    return null; };
  IDLE.dissrapper = function(h){                                      // Freestyle: Mikro nah ran, Wörter fliegen Richtung Gegner
    const sp = AX.sp(h), svg = sp && sp.querySelector('svg'); if(!svg) return null;
    const arm = svg.querySelector('.sgr-point'), head = svg.querySelector('.sgr-head');
    if(arm){ arm.style.transformBox = 'view-box'; arm.style.transformOrigin = '98px 64px'; arm.animate([{transform:'rotate(0deg)'}, {transform:'rotate(-24deg)', offset:.15}, {transform:'rotate(8deg)', offset:.3}, {transform:'rotate(-20deg)', offset:.45}, {transform:'rotate(6deg)', offset:.6}, {transform:'rotate(0deg)'}], {duration:1800, easing:'ease-in-out'}); }
    if(head){ head.style.transformBox = 'view-box'; head.style.transformOrigin = '70px 60px'; head.animate([{transform:'rotate(0deg)'}, {transform:'rotate(4deg)', offset:.15}, {transform:'rotate(-2deg)', offset:.3}, {transform:'rotate(4deg)', offset:.45}, {transform:'rotate(-2deg)', offset:.6}, {transform:'rotate(0deg)'}], {duration:1800}); }
    ['YO', 'CHECK', 'IT', 'UH!'].forEach((w, i) => setTimeout(() => { if(h.el) AX.icon(h, `<b class="sg-rap-word small">${w}</b>`, [{transform:'translate(20px,0) scale(.5)', opacity:0}, {transform:'translate(44px,-12px) scale(1) rotate(-6deg)', opacity:1, offset:.3}, {transform:'translate(70px,-26px) scale(.9) rotate(-6deg)', opacity:0}], 800, {at:'top', dy:44, z:27}); }, 150 + i * 360));
    return null; };
  IDLE.popidol = function(h){                                         // Drehung mit Glitzer, dann Pose mit erhobenem Mikro
    const sp = AX.sp(h), svg = sp && sp.querySelector('svg'); if(!svg) return null;
    const body = svg.querySelector('.sgp-body'); if(body){ body.style.transformBox = 'view-box'; body.style.transformOrigin = '72px 120px';
      body.animate([{transform:'scaleX(1)'}, {transform:'scaleX(.06)', offset:.22}, {transform:'scaleX(-1)', offset:.42}, {transform:'scaleX(.06)', offset:.62}, {transform:'scaleX(1)', offset:.85}, {transform:'scaleX(1)'}], {duration:1300, easing:'ease-in-out'}); }
    for(let i = 0; i < 6; i++) setTimeout(() => { if(h.el) AX.sparks(h, ['#ffc4ec', '#b8fff0', '#a8d8ff', '#fff'], 3, {dist:40, sz:3, shape:'glint', dur:700}); }, i * 140);
    setTimeout(() => { if(h.el){ h._sgGest = 0; sgIdolGesture(h); } }, 1150);
    return null; };
  /* ---------- Tode ---------- */
  Object.assign(DEATH_STYLE, {melody:'sgfairy', dissrapper:'sgmicdrop', popidol:'sgcurtain'});
  DEATH_PROPS.sgfairy = {b:`<ellipse cx="72" cy="166" rx="34" ry="5" fill="#000" opacity=".3"/>`,
    f:`<g>${[[54, 150, 0], [88, 140, .9], [70, 120, 1.7], [100, 156, 2.4]].map(([x, y, b]) => `<path d="M${x} ${y} l1 3 l3 1 l-3 1 l-1 3 l-1 -3 l-3 -1 l3 -1Z" fill="#fff0a0" opacity="0"><animate attributeName="opacity" values="0;.9;0" dur="2.8s" begin="${b}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 0;0 -20" dur="2.8s" begin="${b}s" repeatCount="indefinite"/></path>`).join('')}</g>`};
  DEATH_PROPS.sgmicdrop = {b:`<ellipse cx="72" cy="166" rx="48" ry="6" fill="#000" opacity=".38"/>`,
    f:`<g transform="translate(112 158) rotate(78)">${SGMIC(0, 0, .8, 0)}</g><g fill="#ffb070" stroke="#2a0a04" stroke-width="2" paint-order="stroke" font-family="Inter,sans-serif" font-weight="900" font-size="10" opacity="0"><text x="116" y="96">mic</text><text x="120" y="107">drop.</text><animate attributeName="opacity" values="0;0;.9;.9;0" keyTimes="0;.2;.35;.8;1" dur="3.2s" repeatCount="indefinite"/></g>`};
  DEATH_PROPS.sgcurtain = {b:`<ellipse cx="72" cy="166" rx="42" ry="6" fill="#000" opacity=".35"/><path d="M50 -4 H94 L120 166 H24Z" fill="#fff4e0" opacity="0"><animate attributeName="opacity" values="0;.16;0" dur="1.6s" fill="freeze"/></path>`,
    f:`<g>${[[46, 150, 0, '#ffc4ec'], [96, 146, .6, '#b8fff0'], [70, 132, 1.3, '#a8d8ff'], [110, 158, 2, '#fff']].map(([x, y, b, c]) => `<path d="M${x} ${y} l.8 2.4 l2.4 .8 l-2.4 .8 l-.8 2.4 l-.8 -2.4 l-2.4 -.8 l2.4 -.8Z" fill="${c}" opacity="0"><animate attributeName="opacity" values="0;1;0" dur="2.4s" begin="${b}s" repeatCount="indefinite"/></path>`).join('')}</g>`};
})();
