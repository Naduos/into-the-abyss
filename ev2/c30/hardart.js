/* 07.12.: Hart-Modus – Grafik und Klang (Logik in c30/hardmode.js).
   1) HARD_ICON: 16 Statussymbole der Hart-Passiven (viewBox 0 0 40 40, 16 px wie die uebrigen Status-Symbole, passt in die Kachel innen 19x18).
      Zusaetzlich in SVG eingetragen, damit STATUS[k].icon = 'hpSpinyBulwark' usw. direkt funktioniert.
   2) Bleed auf Helden: DBF_FX.bleed + Klang (dbf/bleed). Gegner behalten die Barbaren-Schnitt-Animation (krBleedApplyFx). */

/* ---------- 1) Statussymbole ---------- */
const HI = body => `<svg width="16" height="16" viewBox="0 0 40 40">${body}</svg>`;
const HI_GL = d => `<path d="${d}" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".45"/>`;   // sehr dezenter Glanz
const HI_GEAR = (cx, cy, ro, ri, n) => { let p = ''; for(let i = 0; i < n * 4; i++){ const a = (i / (n * 4)) * Math.PI * 2 - Math.PI / (n * 4), r = (i % 4 < 2) ? ro : ri; p += (i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1) + ' '; } return p + 'Z'; };
const HI_SPROUT = (x, y, c) => `<path d="M${x} 37 V${y}" stroke="#1a3008" stroke-width="4" stroke-linecap="round"/><path d="M${x} 37 V${y}" stroke="#5a9a2a" stroke-width="2" stroke-linecap="round"/>`
  + `<path d="M${x} ${y + 1} Q${x - 6} ${y - 6} ${x - 9} ${y - 1} Q${x - 5} ${y + 3} ${x} ${y + 1}Z" fill="${c}" stroke="#1a3008" stroke-width="1.6" stroke-linejoin="round"/>`
  + `<path d="M${x} ${y} Q${x + 5} ${y - 8} ${x + 9} ${y - 3} Q${x + 5} ${y + 2} ${x} ${y}Z" fill="${c}" stroke="#1a3008" stroke-width="1.6" stroke-linejoin="round"/>`;
const HI_BAT = (y, col, s) => `<g transform="translate(20 ${y}) scale(${s}) translate(-20 -18)">`
  + `<path d="M17 15 Q10 9 2 12 Q6 15 5 20 Q9 18 11 21 Q14 19 17 23Z M23 15 Q30 9 38 12 Q34 15 35 20 Q31 18 29 21 Q26 19 23 23Z" fill="${col}" stroke="#14081e" stroke-width="2" stroke-linejoin="round"/>`
  + `<path d="M16.5 14 L16 8 L18.8 11 H21.2 L24 8 L23.5 14 Q24 23 20 24 Q16 23 16.5 14Z" fill="${col}" stroke="#14081e" stroke-width="2" stroke-linejoin="round"/>`
  + `<circle cx="18.4" cy="15" r="1.2" fill="#ff3a3a"/><circle cx="21.6" cy="15" r="1.2" fill="#ff3a3a"/>${HI_GL('M8 13 Q12 12 15 14')}</g>`;

const HARD_ICON = {
  hpSpinyBulwark: HI(`<path d="M8.5 12 L2 9 L8.5 17Z M8.5 22 L1.5 24 L9 27Z M31.5 12 L38 9 L31.5 17Z M31.5 22 L38.5 24 L31 27Z M15 7 L13 1.5 L19 5.5Z M25 7 L27 1.5 L21 5.5Z M14 33 L12 38.5 L18 35.5Z M26 33 L28 38.5 L22 35.5Z" fill="#e0c878" stroke="#2a1a08" stroke-width="1.6" stroke-linejoin="round"/>`
    + `<path d="M20 5 L32 9 V20 Q32 30 20 36 Q8 30 8 20 V9Z" fill="#5a8a34" stroke="#14240a" stroke-width="2.4" stroke-linejoin="round"/>`
    + `<path d="M20 12 Q24 18 20 22 Q16 26 20 30" stroke="#2a4a14" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M21.5 15.5 L25 14 M18.5 26.5 L15 25" stroke="#2a4a14" stroke-width="2" stroke-linecap="round"/>${HI_GL('M11.5 11 L18.5 8.6')}`),
  hpDeathBloom: HI(`<path d="M10 37 Q8 18 18 10 Q25 6 28 12" stroke="#14280a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M10 37 Q8 18 18 10 Q25 6 28 12" stroke="#5a8a2a" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
    + `<path d="M10.5 27 Q3 26 3.5 19 Q10 20 10.5 27Z" fill="#6a8a3a" stroke="#14280a" stroke-width="1.6" stroke-linejoin="round"/>`
    + `<path d="M21.5 13 Q22.5 23 26 19.5 Q27.5 25 29.5 19.5 Q33 23 34.5 13 Q28 8.5 21.5 13Z" fill="#8a3ab8" stroke="#1e0830" stroke-width="2" stroke-linejoin="round"/>`
    + `<path d="M29.5 24.5 Q34 30 34 32.5 A4.5 4.5 0 0 1 25 32.5 Q25 30 29.5 24.5Z" fill="#7cd42a" stroke="#143a06" stroke-width="1.8" stroke-linejoin="round"/>${HI_GL('M24.5 13 Q27 11.5 30 12')}${HI_GL('M27.4 31.5 Q27.4 30 28.4 28.6')}`),
  hpFernCradle: HI(`<path d="M32 37 Q37 22 30 12 Q22 4 13 8 Q6 12 8 18 Q10 22 14 20 Q16 18 14 16" stroke="#0e2a0a" stroke-width="5.6" fill="none" stroke-linecap="round"/>`
    + `<path d="M32 37 Q37 22 30 12 Q22 4 13 8 Q6 12 8 18 Q10 22 14 20 Q16 18 14 16" stroke="#3aa83a" stroke-width="3" fill="none" stroke-linecap="round"/>`
    + `<path d="M35 26 L38.3 24 M34.5 19 L38 16 M30.5 11 L33 6.5 M24 6.6 L25 2.6 M17 6.4 L15.5 2.6" stroke="#0e2a0a" stroke-width="3.6" stroke-linecap="round"/><path d="M35 26 L38.3 24 M34.5 19 L38 16 M30.5 11 L33 6.5 M24 6.6 L25 2.6 M17 6.4 L15.5 2.6" stroke="#6ad04a" stroke-width="1.6" stroke-linecap="round"/>`
    + HI_SPROUT(19, 29, '#b8ea6a') + HI_GL('M21 6.5 Q26 6.8 29 9.5')),
  hpSporeBrood: HI(`<path d="M8 15 A6 6 0 0 1 14 7 A7 7 0 0 1 26 6 A6 6 0 0 1 33 15 A5 5 0 0 1 28 20 H12 A5 5 0 0 1 8 15Z" fill="#a874d0" stroke="#24103a" stroke-width="2.2" stroke-linejoin="round"/>`
    + `<circle cx="15" cy="13" r="2" fill="#d8b4f4"/><circle cx="24" cy="11" r="2.4" fill="#d8b4f4"/><circle cx="29" cy="15.5" r="1.5" fill="#d8b4f4"/>`
    + `<circle cx="11" cy="24.5" r="1.7" fill="#c89ae8" stroke="#24103a" stroke-width="1.1"/><circle cx="29.5" cy="24" r="1.7" fill="#c89ae8" stroke="#24103a" stroke-width="1.1"/><circle cx="14.5" cy="30" r="1.3" fill="#c89ae8" stroke="#24103a" stroke-width="1"/>`
    + HI_SPROUT(21, 31, '#7ac84a') + HI_GL('M12 10.5 Q15 8 18 8.4')),
  hpLastSap: HI(`<path d="M8 6 V12 M32 6 V12 M12 2.5 V6.5 M28 2.5 V6.5" stroke="#a8f08a" stroke-width="2" stroke-linecap="round" opacity=".8"/>`
    + `<path d="M20 4 Q31 18 31 25 A11 11 0 0 1 9 25 Q9 18 20 4Z" fill="#4ab83a" stroke="#123a08" stroke-width="2.4" stroke-linejoin="round"/>`
    + `<path d="M20 31.5 L14.3 25.8 A3.3 3.3 0 0 1 20 21.8 A3.3 3.3 0 0 1 25.7 25.8Z" fill="#ff5a6e" stroke="#4a0a14" stroke-width="1.5" stroke-linejoin="round"/>${HI_GL('M12.6 21.5 Q13 17 16.4 12.6')}`),
  hpReassemble: HI(`<path d="M33.2 24.8 A14 14 0 1 1 29 9.3" stroke="#0e2a22" stroke-width="5.4" fill="none" stroke-linecap="round"/><path d="M33.2 24.8 A14 14 0 1 1 29 9.3" stroke="#6ad0a8" stroke-width="2.8" fill="none" stroke-linecap="round"/>`
    + `<path d="M35.4 14.6 L32.4 4.6 L25.6 12.4Z" fill="#6ad0a8" stroke="#0e2a22" stroke-width="1.8" stroke-linejoin="round"/>`
    + `<g stroke-linecap="round"><path d="M14.5 14.5 L25.5 25.5 M25.5 14.5 L14.5 25.5" stroke="#2a2418" stroke-width="5.4"/><path d="M14.5 14.5 L25.5 25.5 M25.5 14.5 L14.5 25.5" stroke="#f2ead2" stroke-width="3"/></g>`
    + `<g fill="#f2ead2" stroke="#2a2418" stroke-width="1.4"><circle cx="12.6" cy="15.6" r="2.3"/><circle cx="15.6" cy="12.6" r="2.3"/><circle cx="27.4" cy="24.4" r="2.3"/><circle cx="24.4" cy="27.4" r="2.3"/><circle cx="24.4" cy="12.6" r="2.3"/><circle cx="27.4" cy="15.6" r="2.3"/><circle cx="15.6" cy="27.4" r="2.3"/><circle cx="12.6" cy="24.4" r="2.3"/></g>`),
  hpBloodPact: HI(HI_BAT(17, '#5a3a7a', 1) + `<path d="M20 25 Q25 31 25 33.4 A5 5 0 0 1 15 33.4 Q15 31 20 25Z" fill="#d0182a" stroke="#3a0408" stroke-width="1.8" stroke-linejoin="round"/>${HI_GL('M17.6 32.6 Q17.6 30.8 18.8 29.4')}`),
  hpSwarmMother: HI(HI_BAT(24, '#6a4a8a', 1.1) + `<path d="M13 13 L12.5 4.5 L16.8 8.5 L20 2.5 L23.2 8.5 L27.5 4.5 L27 13Z" fill="#ffd23a" stroke="#3a2804" stroke-width="2" stroke-linejoin="round"/>`
    + `<circle cx="20" cy="9.8" r="1.5" fill="#e0283a"/>${HI_GL('M15 11 H19')}`),
  hpBlastingCharge: HI(`<path d="M24 13.6 Q26.5 8.5 30.5 8.6" stroke="#2a1a0a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
    + `<g transform="rotate(30 18 24)"><rect x="12" y="12" width="12" height="24" rx="2.6" fill="#d8302a" stroke="#3a0806" stroke-width="2.4"/><path d="M12 17.5 H24 M12 30.5 H24" stroke="#3a0806" stroke-width="1.8"/><path d="M15 15 V33" stroke="#fff" stroke-width="1.6" opacity=".45" stroke-linecap="round"/></g>`
    + `<path d="M32 2.6 L33.4 6.2 L37.3 5.6 L34.8 8.6 L37.3 11.6 L33.4 11 L32 14.6 L30.6 11 L26.7 11.6 L29.2 8.6 L26.7 5.6 L30.6 6.2Z" fill="#ffc83a" stroke="#4a1a04" stroke-width="1.3" stroke-linejoin="round"/><circle cx="32" cy="8.6" r="1.8" fill="#fff4c0"/>`),
  hpMasterMason: HI(`<path d="M5 24 L20 19 L35 24 L20 29Z" fill="#c4bcaa" stroke="#26221c" stroke-width="2" stroke-linejoin="round"/><path d="M5 24 L20 29 V37.5 L5 32.5Z" fill="#8e877a" stroke="#26221c" stroke-width="2" stroke-linejoin="round"/><path d="M35 24 L20 29 V37.5 L35 32.5Z" fill="#6c665a" stroke="#26221c" stroke-width="2" stroke-linejoin="round"/>`
    + `<path d="M12 31 L15 32 M27 30.5 L30 29.5" stroke="#4a463c" stroke-width="1.3" stroke-linecap="round"/>`
    + `<path d="M31.5 3 L25.5 11" stroke="#2a1808" stroke-width="6" stroke-linecap="round"/><path d="M31.5 3 L25.5 11" stroke="#c48a4a" stroke-width="3.4" stroke-linecap="round"/>`
    + `<path d="M25.5 11 L19.6 19.4" stroke="#1e2228" stroke-width="5" stroke-linecap="round"/><path d="M25.5 11 L19.8 19.1" stroke="#d0d8e0" stroke-width="2.8" stroke-linecap="round"/>`
    + `<path d="M14.6 15.6 L12 13 M15.4 19.4 L11.6 19.2" stroke="#e8e0c8" stroke-width="1.8" stroke-linecap="round"/>${HI_GL('M10 23.8 L18.5 21')}`),
  hpBroodCarapace: HI(`<ellipse cx="20" cy="22" rx="11.5" ry="14.5" fill="#ecdfb4" stroke="#3a2a10" stroke-width="2.4"/>`
    + `<path d="M8.8 17.5 Q20 12.5 31.2 17.5 L31.5 23.5 Q20 18.8 8.5 23.5Z" fill="#6a7c90" stroke="#161e28" stroke-width="1.8" stroke-linejoin="round"/>`
    + `<path d="M9.6 28.5 Q20 24 30.4 28.5 L28.4 32.8 Q20 29.5 11.6 32.8Z" fill="#6a7c90" stroke="#161e28" stroke-width="1.8" stroke-linejoin="round"/>`
    + `<g fill="#d8e2ec"><circle cx="13" cy="19.4" r="1.1"/><circle cx="20" cy="17.4" r="1.1"/><circle cx="27" cy="19.4" r="1.1"/><circle cx="15" cy="29.4" r="1"/><circle cx="25" cy="29.4" r="1"/></g>${HI_GL('M13 12.5 Q16 9 19.5 8.4')}`),
  hpHiveFury: HI(`<path d="M16.5 10 Q12.5 5 16.5 2.5 M23.5 10 Q27.5 5 23.5 2.5" stroke="#3a0604" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M16.5 10 Q12.5 5 16.5 2.5 M23.5 10 Q27.5 5 23.5 2.5" stroke="#ff3a2a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
    + `<path d="M12 18 L5 15 M11.5 24 L4 25 M12.5 30 L6 35 M28 18 L35 15 M28.5 24 L36 25 M27.5 30 L34 35" stroke="#0a2024" stroke-width="2.4" stroke-linecap="round"/>`
    + `<ellipse cx="20" cy="11.5" rx="5.5" ry="3.8" fill="#1e6a6a" stroke="#0a2024" stroke-width="2"/>`
    + `<ellipse cx="20" cy="24" rx="9.5" ry="11.5" fill="#2a9a8a" stroke="#0a2024" stroke-width="2.4"/><path d="M20 13.5 V35" stroke="#0a2024" stroke-width="1.8"/>${HI_GL('M14 19 Q15 16 17.5 15')}`),
  hpVolatileFlasks: HI(`<path d="M16.5 4 H23.5 V13.5 Q30.5 16.5 30.5 24 A10.5 10.5 0 0 1 9.5 24 Q9.5 16.5 16.5 13.5Z" fill="#a8d0dc" stroke="#16303a" stroke-width="2.2" stroke-linejoin="round"/>`
    + `<path d="M10.2 25.5 Q20 21.5 29.8 25.5 A10.3 10.3 0 0 1 10.2 25.5Z" fill="#e8782a"/>`
    + `<path d="M23.5 14 L20.5 19 L24 22 L19.5 28" stroke="#16303a" stroke-width="1.8" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`
    + `<path d="M16.5 4 H23.5 V13.5 Q30.5 16.5 30.5 24 A10.5 10.5 0 0 1 9.5 24 Q9.5 16.5 16.5 13.5Z" fill="none" stroke="#16303a" stroke-width="2.2" stroke-linejoin="round"/>`
    + `<g fill="#ff8a2a" stroke="#4a1a04" stroke-width="1.2"><circle cx="34" cy="13.5" r="2.4"/><circle cx="36.4" cy="20.5" r="1.7"/><circle cx="30" cy="8.5" r="1.5"/></g><path d="M18 4 H22" stroke="#e8f4f8" stroke-width="1" opacity=".6"/>${HI_GL('M13 21 Q13.4 18 16 16.4')}`),
  hpRivetedDrones: HI(`<ellipse cx="20" cy="7.5" rx="11.5" ry="2.6" fill="#dce0e6" stroke="#1e242c" stroke-width="1.8"/><path d="M20 9.5 V15" stroke="#1e242c" stroke-width="4.4"/><path d="M20 9.5 V15" stroke="#b8c0c8" stroke-width="2"/>`
    + `<circle cx="20" cy="25" r="11" fill="#868e98" stroke="#1e242c" stroke-width="2.4"/>`
    + `<rect x="12" y="20" width="16" height="11.5" rx="2" fill="#c8a04a" stroke="#3a2808" stroke-width="2"/>`
    + `<g fill="#3a2808"><circle cx="15" cy="23" r="1.2"/><circle cx="25" cy="23" r="1.2"/><circle cx="15" cy="28.5" r="1.2"/><circle cx="25" cy="28.5" r="1.2"/></g><circle cx="20" cy="16.8" r="1.6" fill="#ff5a3a"/>${HI_GL('M12.5 18 Q14.5 15.4 17.5 14.6')}`),
  hpUpgradedModel: HI(`<path d="${HI_GEAR(17, 23, 13, 10, 8)}" fill="#c8a040" stroke="#3a2808" stroke-width="2" stroke-linejoin="round"/><circle cx="17" cy="23" r="4.2" fill="#3a2808"/><circle cx="17" cy="23" r="1.8" fill="#e8c870"/>`
    + `<path d="M31 3 L38 12 H34.5 V22 H27.5 V12 H24Z" fill="#5ad84a" stroke="#0a3a0a" stroke-width="2" stroke-linejoin="round"/>${HI_GL('M10 18 Q12 15.4 15 14.6')}`),
  hpPlatedAegis: HI(`<path d="M20 3 L35 8 V19 Q35 31 20 37.5 Q5 31 5 19 V8Z" fill="#8a9ac8" stroke="#141a30" stroke-width="2.4" stroke-linejoin="round"/>`
    + `<path d="M20 4 V36.5 M5.5 19.5 H34.5" stroke="#2a3250" stroke-width="2"/>`
    + `<g fill="#e8eeff"><circle cx="17" cy="9" r="1"/><circle cx="23" cy="9" r="1"/><circle cx="17" cy="29.5" r="1"/><circle cx="23" cy="29.5" r="1"/><circle cx="10" cy="16.5" r="1"/><circle cx="30" cy="16.5" r="1"/><circle cx="10" cy="22.5" r="1"/><circle cx="30" cy="22.5" r="1"/></g>`
    + `<path d="M20 3 L35 8 V19 Q35 31 20 37.5 Q5 31 5 19 V8Z" fill="none" stroke="#e0c060" stroke-width="1" stroke-linejoin="round" opacity=".7" transform="translate(20 20) scale(.82) translate(-20 -20)"/>${HI_GL('M8.6 10 L15 7.6')}`),
};
Object.assign(SVG, HARD_ICON);

/* ---------- 2) Bleed auf Helden: Debuff-Animation + Klang ---------- */
DBF_COL.bleed = DBF_COL.bleed || '#c0182a';
let hbMuteT = 0;
DBF_FX.bleed = (u, c, d) => {
  if(!u.hero){ hbMuteT = performance.now(); return; }                   // Gegner: Barbaren-Schnitt (krBleedApplyFx) laeuft schon, nicht doppelt
  const slash = `<svg viewBox="-24 -24 48 48" width="50" height="50"><g stroke-linecap="round"><path d="M-15 -13 L13 9" stroke="#3a040a" stroke-width="6.4"/><path d="M-15 -13 L13 9" stroke="${c}" stroke-width="3.8"/><path d="M-12 -11 L7 4" stroke="#ff8a96" stroke-width="1.2" opacity=".7"/>`
    + `<path d="M-6 -17 L17 1" stroke="#3a040a" stroke-width="4.6"/><path d="M-6 -17 L17 1" stroke="${c}" stroke-width="2.4"/></g></svg>`;
  AX.icon(u, slash, [{clipPath:'inset(0 100% 0 0)', opacity:1, transform:'scale(1.08)'}, {clipPath:'inset(0 0 0 0)', opacity:1, offset:.28, transform:'scale(1)'}, {clipPath:'inset(0 0 0 0)', opacity:1, offset:.62, transform:'scale(1)'}, {clipPath:'inset(0 0 0 0)', opacity:0, transform:'scale(1) translateY(4px)'}], 560, {delay:d, dy:-10, z:27, ease:'cubic-bezier(.2,.8,.4,1)'});
  [[-8, 0], [2, 1], [11, 2]].forEach(([x, i]) => AX.icon(u, DBS.drop(c).replace('#1a3a08', '#3a040a'),
    [{transform:`translate(${x}px,-6px) scale(.2)`, opacity:0}, {transform:`translate(${x}px,-2px) scale(.62,.7)`, opacity:1, offset:.3}, {transform:`translate(${x}px,30px) scale(.5,.78)`, opacity:0}],
    520, {delay:d + 170 + i * 80, dy:-8, z:27, ease:'cubic-bezier(.55,0,.9,.55)'}));
  const sp = AX.sp(u); if(sp) sp.animate([{filter:'none'}, {filter:`drop-shadow(0 0 6px ${c}) brightness(.92) saturate(1.3)`, offset:.35}, {filter:'none'}], {duration:520, delay:d + 120});
};
/* Klang: weicher, tiefer Schnitt + zwei nasse Tropfen (keine hohen Toene); Pegel wie Bleed/Rust */
function hbBleedSnd(){
  const A = citAud(); if(!A) return; const c = A.ctx, t = c.currentTime + .01, out = A.g.sfx;
  const n = citNoise(c, t, .2), x = c.createBiquadFilter(); x.type = 'bandpass'; x.Q.value = 1.4; x.frequency.setValueAtTime(1500, t); x.frequency.exponentialRampToValueAtTime(600, t + .16);
  const g = citEnv(c, t, .004, .1, .15); n.connect(x); x.connect(g); g.connect(out);
  for(let i = 0; i < 2; i++){ const s0 = t + .17 + i * .12, f = 260 + i * 40, o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f, s0); o.frequency.exponentialRampToValueAtTime(f * .55, s0 + .09);
    const e = citEnv(c, s0, .004, .055, .08); o.connect(e); e.connect(out); o.start(s0); o.stop(s0 + .14); }
  const th = c.createOscillator(); th.type = 'sine'; th.frequency.setValueAtTime(110, t); th.frequency.exponentialRampToValueAtTime(60, t + .14);
  const tg = citEnv(c, t, .003, .08, .14); th.connect(tg); tg.connect(out); th.start(t); th.stop(t + .2);
}
{ const _sfx = AUDIO.sfx;
  AUDIO.sfx = function(n, o){ try { if(n === 'dbf' && o && o.k === 'bleed'){ if(performance.now() - hbMuteT > 700) hbBleedSnd(); return; } } catch(x){} return _sfx.apply(this, arguments); }; }
/* Gegner legen Bleed auf einen Helden: neue Animation + Klang statt des Barbaren-Schnitts (Selbst-Bleed des Barbaren bleibt wie bisher) */
{ const _kb = krBleedApplyFx;
  krBleedApplyFx = function(u){
    if(u && u.hero && !(S.actor && S.actor.hero)){ if(gxOff() || !u.el) return; try { DBF_FX.bleed(u, DBF_COL.bleed, 0); AUDIO.sfx('dbf', {k:'bleed'}); } catch(e){} return; }
    return _kb.apply(this, arguments); }; }
