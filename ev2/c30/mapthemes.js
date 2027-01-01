/* Wegwahl ("Choose your path", #roomScreen.map) im Biom-Thema fuer Wald, Nacht, Berge, Wueste (06.12.).
   Vorbild: Citadel-Blaupause in citadel.js (Raster, Ecken-Stempel, Messing-Plaketten). Citadel bleibt unveraendert.
   Pro Biom: Hintergrund + Deko-Ebene (SVG hinter dem Panel, oberer HUD-Streifen bleibt frei), Stempel unten rechts,
   Tuer-Rahmen im Stil und eigene Raum-Plaketten (normal/elite/event/camp/shop/boss). Animation nur dezent. */
const MT_O = '#1c1014';
const mtSvg = (inner, defs) => `<svg width="64" height="64" viewBox="0 0 64 64"><defs>${defs}</defs>${inner}</svg>`;
const mtSword = (fill, guard, grip) => `<path d="M29.5 13L32 8.5L34.5 13V38H29.5Z" fill="${fill}"/><path d="M31.4 13V36" stroke="#fff" stroke-opacity="0.34" stroke-width="1.2"/><path d="M24 38H40V42H24Z" fill="${guard}"/><path d="M30 42H34V50H30Z" fill="${grip}"/><circle cx="32" cy="52" r="2.6" fill="${guard}"/>`;
const mtFlame = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -18C7 -10 10 -6 7 0H-7C-10 -6 -6 -10 0 -18Z" fill="#ff7a2a"/><path d="M0 -10C3 -6 5 -4 3 0H-3C-5 -3 -3 -6 0 -10Z" fill="#ffe27a" stroke-width="1.3"/></g>`;
const mtStar = (x, y, r, c) => `<path d="M${x} ${y - r}L${x + r * .28} ${y - r * .28}L${x + r} ${y}L${x + r * .28} ${y + r * .28}L${x} ${y + r}L${x - r * .28} ${y + r * .28}L${x - r} ${y}L${x - r * .28} ${y - r * .28}Z" fill="${c}" stroke="${MT_O}" stroke-width="1"/>`;
const mtLeaf = (x, y, rot, s, c) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0C4 -6 12 -6 15 0C12 6 4 6 0 0Z" fill="${c || '#5ac04a'}" stroke="${MT_O}" stroke-width="1.6" stroke-linejoin="round"/><path d="M1.5 0H12" stroke="#1e4a14" stroke-width="1"/><path d="M4 -2.2C6 -3.6 9 -3.6 11 -2.4" stroke="#c8ff9a" stroke-opacity="0.34" stroke-width="1" fill="none"/></g>`;
const mtPouch = (body, tie, coin, emb) => `<g stroke="${MT_O}" stroke-width="2.2" stroke-linejoin="round"><path d="M23 29L19.5 21L26 24.5L32 19.5L38 24.5L44.5 21L41 29Z" fill="${tie}"/><path d="M22.5 29C15 35 15.5 49 26 51H38C48.5 49 49 35 41.5 29Z" fill="${body}"/><path d="M22 28.5H42" stroke-width="3.4"/><path d="M22 28.5H42" stroke="${coin}" stroke-width="1.6"/><circle cx="32" cy="40" r="6.2" fill="${coin}"/>${emb}</g><path d="M20.5 38C20.5 33 23 31 25 30.4" stroke="#fff" stroke-opacity="0.35" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;

/* ---------- Plaketten ---------- */
const MT_PLAQ = {
  forest: inner => mtSvg(`<circle cx="32" cy="32" r="29.5" fill="url(#mtFoB)" stroke="${MT_O}" stroke-width="3"/>
    ${Array.from({length:18}, (_, i) => { const a = i / 18 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return `<path d="M${(32 + c * 25.5).toFixed(1)} ${(32 + s * 25.5).toFixed(1)}L${(32 + c * 28.5).toFixed(1)} ${(32 + s * 28.5).toFixed(1)}" stroke="#2a1608" stroke-width="1.4"/>`; }).join('')}
    <circle cx="32" cy="32" r="24.5" fill="url(#mtFoW)" stroke="#2a1a0c" stroke-width="1.6"/>
    <g fill="none" stroke="#8a5a2c" stroke-opacity=".4" stroke-width="1"><circle cx="32" cy="32" r="19.5"/><circle cx="31.4" cy="32.6" r="14"/><circle cx="32" cy="32" r="8.5"/></g>
    <path d="M13 24A21 21 0 0 1 26 11" stroke="#fff4d0" stroke-opacity="0.34" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${inner}${mtLeaf(4, 50, -30, .8)}${mtLeaf(60, 14, 150, .8, '#7ad04a')}`,
    `<radialGradient id="mtFoW" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#f6dca8"/><stop offset=".6" stop-color="#cf9a5e"/><stop offset="1" stop-color="#8e5c2e"/></radialGradient>
     <linearGradient id="mtFoB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7e5634"/><stop offset="1" stop-color="#3a2414"/></linearGradient>`),
  night: inner => mtSvg(`<path d="M9 60V30C9 17 19 7.5 32 3C45 7.5 55 17 55 30V60Z" fill="url(#mtNiS)" stroke="${MT_O}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M14 56V31C14 21.5 21.5 14 32 9.5C42.5 14 50 21.5 50 31V56Z" fill="url(#mtNiI)" stroke="#d8c8ff" stroke-opacity="0.34" stroke-width="1.4"/>
    <path d="M12 52V31C12 21 18 13 27 7.6" stroke="#fff" stroke-opacity="0.38" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${[[11.5, 58], [52.5, 58]].map(([x, y]) => `<circle cx="${x}" cy="${y - 2}" r="1.7" fill="#c8c0e0" stroke="${MT_O}" stroke-width="1"/>`).join('')}${inner}`,
    `<linearGradient id="mtNiS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bab2da"/><stop offset=".5" stop-color="#6a6292"/><stop offset="1" stop-color="#2e2848"/></linearGradient>
     <radialGradient id="mtNiI" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="#4a3c7a"/><stop offset="1" stop-color="#14102a"/></radialGradient>`),
  mountain: inner => { const hx = r => Array.from({length:6}, (_, i) => { const a = (i * 60 - 90) * Math.PI / 180; return `${(32 + Math.cos(a) * r).toFixed(1)} ${(32 + Math.sin(a) * r).toFixed(1)}`; });
    return mtSvg(`<path d="M${hx(30).join('L')}Z" fill="url(#mtMoS)" stroke="${MT_O}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M${hx(23.5).join('L')}Z" fill="url(#mtMoI)" stroke="#2a303c" stroke-width="1.6" stroke-linejoin="round"/>
    ${hx(27).map(p => { const [x, y] = p.split(' '); return `<circle cx="${x}" cy="${y}" r="2" fill="#4a505c" stroke="${MT_O}" stroke-width="1"/><circle cx="${x - .6}" cy="${y - .6}" r=".7" fill="#e8eef8"/>`; }).join('')}
    <path d="M8.5 21.5L30 8.5" stroke="#fff" stroke-opacity="0.34" stroke-width="2" stroke-linecap="round"/>${inner}`,
    `<linearGradient id="mtMoS" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#d4dae4"/><stop offset=".5" stop-color="#7e889a"/><stop offset="1" stop-color="#3a4254"/></linearGradient>
     <linearGradient id="mtMoI" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8c0cc"/><stop offset="1" stop-color="#8a92a0"/></linearGradient>`); },
  desert: inner => mtSvg(`<circle cx="32" cy="32" r="29.5" fill="url(#mtDeG)" stroke="${MT_O}" stroke-width="3"/>
    <circle cx="32" cy="32" r="24.5" fill="#1e4a9a" stroke="#0e1c3a" stroke-width="1.4"/>
    ${Array.from({length:24}, (_, i) => { const a = i / 24 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return `<path d="M${(32 + c * 21.6).toFixed(1)} ${(32 + s * 21.6).toFixed(1)}L${(32 + c * 24).toFixed(1)} ${(32 + s * 24).toFixed(1)}" stroke="#f0c860" stroke-width="${i % 2 ? 1.2 : 2}"/>`; }).join('')}
    <circle cx="32" cy="32" r="20.5" fill="url(#mtDeS)" stroke="#6a4410" stroke-width="1.4"/>
    <path d="M13 23A21 21 0 0 1 27 10.5" stroke="#fff7d0" stroke-opacity="0.34" stroke-width="2" fill="none" stroke-linecap="round"/>${inner}`,
    `<linearGradient id="mtDeG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe88e"/><stop offset=".55" stop-color="#d8a038"/><stop offset="1" stop-color="#8a5a14"/></linearGradient>
     <radialGradient id="mtDeS" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#fdf0c8"/><stop offset="1" stop-color="#dcb070"/></radialGradient>`),
};

/* ---------- Raum-Symbole je Biom ---------- */
const MT_RICON = {
  forest: {
    normal: () => MT_PLAQ.forest(`<g stroke="${MT_O}" stroke-linejoin="round"><g transform="rotate(-45 32 32)"><path d="M32 11V54" stroke-width="7" stroke-linecap="round"/><path d="M32 11V54" stroke="#8a5a2a" stroke-width="4" stroke-linecap="round"/><path d="M30 20l-4 -2l3.4 4.6M34 30l4 -2l-3.4 4.6M30 40l-4 -2l3.4 4.6" fill="#5a3a1a" stroke-width="1.2"/></g>
      <g transform="rotate(45 32 32)" stroke-width="2.2">${mtSword('#e4eaf2', '#c8902a', '#6a3a1a')}</g></g>${mtLeaf(14, 15, -50, .9)}`),
    elite: () => MT_PLAQ.forest(`<g stroke-linecap="round" fill="none"><path d="M25 26C21 21 19 17 18 11M20.5 18L14.5 16M22.5 22.5L16.5 23M39 26C43 21 45 17 46 11M43.5 18L49.5 16M41.5 22.5L47.5 23" stroke="${MT_O}" stroke-width="5"/><path d="M25 26C21 21 19 17 18 11M20.5 18L14.5 16M22.5 22.5L16.5 23M39 26C43 21 45 17 46 11M43.5 18L49.5 16M41.5 22.5L47.5 23" stroke="#c89a5a" stroke-width="2.6"/></g>
      <g stroke="${MT_O}" stroke-width="2.2" stroke-linejoin="round"><path d="M21 34A11 11 0 0 1 43 34V39L40 41.5V47H24V41.5L21 39Z" fill="#ece6c8"/><ellipse cx="27.5" cy="35" rx="3.2" ry="3.6" fill="${MT_O}"/><ellipse cx="36.5" cy="35" rx="3.2" ry="3.6" fill="${MT_O}"/><path d="M30.6 41.5L32 39L33.4 41.5Z" fill="${MT_O}" stroke-width="1"/><path d="M28 47V43.5M32 47V43.5M36 47V43.5" stroke-width="1.5"/></g>
      <circle cx="27.5" cy="35.2" r="1.3" fill="#8aff5a"/><circle cx="36.5" cy="35.2" r="1.3" fill="#8aff5a"/>
      <path d="M21.5 30C25 27 28 31 32 28C36 25 39 30 42.5 27.5" stroke="${MT_O}" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M21.5 30C25 27 28 31 32 28C36 25 39 30 42.5 27.5" stroke="#4ab03a" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <path d="M24.5 31.5C24 28.5 26 26.5 28 26" stroke="#fff" stroke-opacity="0.34" stroke-width="1.4" fill="none"/>`),
    event: () => MT_PLAQ.forest(`<g stroke="${MT_O}" stroke-width="2.2" stroke-linejoin="round"><path d="M26.5 34H37.5L39 49H25Z" fill="#f2e8cc"/><path d="M16 35C16 21 48 21 48 35Z" fill="#e8403a"/><path d="M19 35H45" stroke-width="2.6"/></g>
      <g fill="#fff6e8" stroke="${MT_O}" stroke-width="1.2"><circle cx="25" cy="29" r="2.8"/><circle cx="34" cy="26" r="2.2"/><circle cx="40.5" cy="31" r="2"/></g>
      <path d="M20 31C21 26 25 23.5 29 23" stroke="#fff" stroke-opacity="0.34" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M28.6 37V47" stroke="#fff" stroke-opacity="0.34" stroke-width="1.4"/>
      ${mtStar(48, 18, 4, '#ffe27a')}${mtStar(15.5, 21, 3, '#c8ff8a')}<path d="M20 50C22 46 23 46 24 49M41 49C42 45.5 43.5 45.5 45 50" stroke="#3a8a2a" stroke-width="2" fill="none" stroke-linecap="round"/>`),
    camp: () => MT_PLAQ.forest(`<g stroke="${MT_O}" stroke-width="2.2" stroke-linejoin="round"><g transform="rotate(-16 32 45)"><rect x="15" y="41.5" width="34" height="7" rx="3.5" fill="#8a5a2a"/><ellipse cx="47" cy="45" rx="2.6" ry="3.5" fill="#e8c080" stroke-width="1.4"/></g><g transform="rotate(16 32 45)"><rect x="15" y="41.5" width="34" height="7" rx="3.5" fill="#a06a32"/><ellipse cx="17" cy="45" rx="2.6" ry="3.5" fill="#e8c080" stroke-width="1.4"/></g>${mtFlame(32, 42, 1.25)}</g>${mtLeaf(13, 32, -20, .75)}${mtLeaf(51, 30, 200, .75, '#7ad04a')}`),
    shop: () => MT_PLAQ.forest(mtPouch('#a8703a', '#7a4a22', '#ffd04a', `<path d="M32 35.5C35 37 35.5 41 32 44.5C28.5 41 29 37 32 35.5Z" fill="#5ac04a" stroke-width="1.2"/><path d="M32 37V44" stroke-width="1"/>`) + mtLeaf(41, 27, -40, .7)),
    boss: () => MT_PLAQ.forest(`<g stroke-linecap="round" fill="none"><path d="M19 32C14 27 13 21 14 14M16 24L10.5 21.5M45 32C50 27 51 21 50 14M48 24L53.5 21.5" stroke="${MT_O}" stroke-width="5"/><path d="M19 32C14 27 13 21 14 14M16 24L10.5 21.5M45 32C50 27 51 21 50 14M48 24L53.5 21.5" stroke="#d8aa6a" stroke-width="2.6"/></g>
      <g stroke="${MT_O}" stroke-width="2" stroke-linejoin="round"><path d="M18 46L16.5 28L24 34L32 22L40 34L47.5 28L46 46Z" fill="#e8b440"/><path d="M18 46H46V51H18Z" fill="#a8702c"/>${mtLeaf(16.5, 27, -90, .55)}${mtLeaf(47.5, 27, -90, .55)}${mtLeaf(32, 21, -90, .6, '#7ad04a')}<path d="M32 33L36 38L32 43L28 38Z" fill="#4ad06a"/></g>
      <path d="M21 44L20 32" stroke="#fff6c8" stroke-opacity="0.34" stroke-width="1.6"/>`),
  },
  night: {
    normal: () => MT_PLAQ.night(`<g transform="translate(32 34) scale(.96) translate(-32 -32)" stroke="${MT_O}" stroke-width="2.4" stroke-linejoin="round"><g transform="rotate(-42 32 32)">${mtSword('#dfe4f0', '#9a8ac8', '#4a2a6a')}</g><g transform="rotate(42 32 32)">${mtSword('#f2f4fa', '#9a8ac8', '#4a2a6a')}</g></g>`),
    elite: () => MT_PLAQ.night(`<g stroke="${MT_O}" stroke-width="1.8" stroke-linejoin="round"><path d="M22 31L13 25L15 31L11 33L16 35L14 40L22 37Z" fill="#3a2a5a"/><path d="M42 31L51 25L49 31L53 33L48 35L50 40L42 37Z" fill="#3a2a5a"/>
      <path d="M21.5 32A10.5 10.5 0 0 1 42.5 32V37L39.5 39.5V45H24.5V39.5L21.5 37Z" fill="#ece8f4" stroke-width="2.2"/><path d="M24.5 34.5L30.5 33.5L30 37.5L25 37Z M39.5 34.5L33.5 33.5L34 37.5L39 37Z" fill="${MT_O}"/>
      <path d="M27 45L28.3 49.5L29.6 45Z M34.4 45L35.7 49.5L37 45Z" fill="#fff"/></g><circle cx="27.6" cy="35.3" r="1.4" fill="#ff3a3a"/><circle cx="36.4" cy="35.3" r="1.4" fill="#ff3a3a"/>
      <path d="M24.5 30C25 26.5 27.5 24.5 30 24" stroke="#fff" stroke-opacity="0.34" stroke-width="1.5" fill="none"/>`),
    event: () => MT_PLAQ.night(`<g stroke="${MT_O}" stroke-width="2.2" stroke-linejoin="round"><path d="M24 46L26.5 42H37.5L40 46L38 51H26Z" fill="#c8a040"/><circle cx="32" cy="32" r="11.5" fill="url(#mtNiB)"/></g>
      <path d="M26 33C26 27 33 25 36 29C38 32 34 35 31.5 33" stroke="#f4eaff" stroke-opacity="0.34" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M24.5 28C25.5 24.5 28 22.5 31 22" stroke="#fff" stroke-opacity="0.34" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      ${mtStar(44, 20, 3.4, '#e8d8ff')}${mtStar(20, 19, 2.4, '#c8b4ff')}<defs><radialGradient id="mtNiB" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#f0e4ff"/><stop offset=".45" stop-color="#9a6ae0"/><stop offset="1" stop-color="#3a1a7a"/></radialGradient></defs>`),
    camp: () => MT_PLAQ.night(`<g stroke="${MT_O}" stroke-width="2.2" stroke-linejoin="round"><path d="M24 44L21 52M40 44L43 52M32 45V52" stroke-width="2.6"/><path d="M18 38H46L42 46H22Z" fill="#5e5878"/><path d="M17 36H47V39.5H17Z" fill="#8a84a8"/>${mtFlame(32, 37, 1.15)}</g><path d="M21 40.5H30" stroke="#fff" stroke-opacity="0.35" stroke-width="1.4"/>`),
    shop: () => MT_PLAQ.night(mtPouch('#8a76b8', '#6a5898', '#d8dce8', `<path d="M34.5 35.5A5 5 0 1 0 34.5 44.5A6 6 0 0 1 34.5 35.5Z" fill="#f4e8a8" stroke-width="1.2"/>`).replace('translate', 'translate') ),
    boss: () => MT_PLAQ.night(`<g stroke="${MT_O}" stroke-width="1.8" stroke-linejoin="round"><path d="M19 38L10 30L12 36L8 39L14 40L13 45L19 43Z" fill="#3a2a5a"/><path d="M45 38L54 30L52 36L56 39L50 40L51 45L45 43Z" fill="#3a2a5a"/>
      <path d="M19 46L17.5 28L24.5 34.5L32 20L39.5 34.5L46.5 28L45 46Z" fill="#c8c4dc" stroke-width="2"/><path d="M19 46H45V51H19Z" fill="#7a7494" stroke-width="2"/><path d="M32 33L36 38.5L32 44L28 38.5Z" fill="#e02a3a" stroke-width="1.8"/>
      ${[[17.5, 28], [32, 20], [46.5, 28]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#e8dcff"/>`).join('')}</g><path d="M22 44L20.6 32" stroke="#fff" stroke-opacity="0.34" stroke-width="1.6"/><path d="M30.5 36.5L32 34.6" stroke="#fff" stroke-opacity="0.34" stroke-width="1.2"/>`),
  },
  mountain: {
    normal: () => MT_PLAQ.mountain(`<g stroke="${MT_O}" stroke-width="2.2" stroke-linejoin="round"><g transform="rotate(-38 32 32)"><path d="M30.5 15H33.5V52H30.5Z" fill="#8a5a2a"/><path d="M23 13H41V22H23Z" fill="#7a8292"/><path d="M24.5 15.5H39" stroke="#e8eef8" stroke-opacity="0.34" stroke-width="1.2"/></g>
      <g transform="rotate(38 32 32)"><path d="M30.5 14H33.5V52H30.5Z" fill="#a06a32"/><path d="M33.5 15C43 13 47 19.5 47 27C43 24.5 38 25 33.5 27.5Z" fill="#d8e0ea"/><path d="M30.5 16C25 16 22.5 19 22 23C25 22 28 22.5 30.5 24Z" fill="#aab4c2"/><path d="M36 16.5C41 16 44 19 45 23" stroke="#fff" stroke-opacity="0.34" stroke-width="1.2" fill="none"/></g></g>`),
    elite: () => MT_PLAQ.mountain(`<g stroke="${MT_O}" stroke-width="2.2" stroke-linejoin="round"><path d="M18.5 19H45.5L47 40L41 48H23L17 40Z" fill="#8c8474"/><path d="M18.5 27H45.5" stroke-width="2"/><path d="M21 31H29.5V34.5H21Z M34.5 31H43V34.5H34.5Z" fill="#3ae8ff"/><path d="M24 41H40V44H24Z" fill="${MT_O}"/>
      <path d="M38 19L35 24L38.5 27" fill="none" stroke-width="1.6"/></g><path d="M20.5 25V36" stroke="#fff" stroke-opacity="0.4" stroke-width="1.6"/><path d="M27 19.5L28.5 23.5" stroke="#5aa04a" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M21 32.6H29.5M34.5 32.6H43" stroke="#d8fbff" stroke-width="1"/>`),
    event: () => MT_PLAQ.mountain(`<g stroke="${MT_O}" stroke-width="2.2" stroke-linejoin="round"><path d="M21.5 51L19.5 26C19.5 14.5 44.5 14.5 44.5 26L42.5 51Z" fill="#5e6678"/><path d="M17 51H47" stroke-width="2.6"/></g><path d="M23 47L22 27C22.5 21 26 18.5 30 18" stroke="#fff" stroke-opacity="0.35" stroke-width="1.6" fill="none"/>
      <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M27 28L32 23.5L37 28L32 33V38M32 42.5V43" stroke="#3ae8ff" stroke-opacity="0.35" stroke-width="5"/><path d="M27 28L32 23.5L37 28L32 33V38M32 42.5V43" stroke="#bff6ff" stroke-width="2.2"/></g>`),
    camp: () => MT_PLAQ.mountain(`<g stroke="${MT_O}" stroke-width="2" stroke-linejoin="round"><path d="M20 44L44 48M20 48L44 44" stroke-width="5" stroke-linecap="round"/><path d="M20 44L44 48M20 48L44 44" stroke="#8a5a2a" stroke-width="2.6" stroke-linecap="round"/>${mtFlame(32, 44, 1.2)}
      ${[[16, 48, 5, 3.6], [24, 51.5, 5, 3.4], [32, 52.5, 5, 3.2], [40, 51.5, 5, 3.4], [48, 48, 5, 3.6]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#9aa2b0"/>`).join('')}</g>`),
    shop: () => { const ing = (x, y) => `<path d="M${x - 10} ${y + 7}L${x - 7} ${y}H${x + 7}L${x + 10} ${y + 7}Z" fill="url(#mtMoG)"/><path d="M${x - 6} ${y + 2}H${x + 5}" stroke="#fff8c8" stroke-opacity="0.34" stroke-width="1.2"/>`;
      return MT_PLAQ.mountain(`<defs><linearGradient id="mtMoG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe88a"/><stop offset="1" stop-color="#c88a20"/></linearGradient></defs><g stroke="${MT_O}" stroke-width="2" stroke-linejoin="round">${ing(32, 23)}${ing(24, 31)}${ing(40, 31)}${ing(20, 39)}${ing(32, 39)}${ing(44, 39)}</g>`); },
    boss: () => MT_PLAQ.mountain(`<g stroke-linecap="round" fill="none"><path d="M20 34C13 32 10 25 12 17M44 34C51 32 54 25 52 17" stroke="${MT_O}" stroke-width="6"/><path d="M20 34C13 32 10 25 12 17M44 34C51 32 54 25 52 17" stroke="#f0e6cc" stroke-width="3.2"/></g>
      <g stroke="${MT_O}" stroke-width="2.2" stroke-linejoin="round"><path d="M18.5 40C18.5 22 45.5 22 45.5 40Z" fill="#a8b2c2"/><path d="M17 38.5H47V44H17Z" fill="#e0a838"/><path d="M29.5 40H34.5V52L32 54L29.5 52Z" fill="#8a92a2"/><path d="M32 23V38" stroke-width="2"/><circle cx="32" cy="41.2" r="2.4" fill="#3ae8ff" stroke-width="1.4"/></g>
      <path d="M22 35C22 30 24.5 27 28 25.5" stroke="#fff" stroke-opacity="0.34" stroke-width="1.6" fill="none"/>`),
  },
  desert: {
    normal: () => { const kh = `<path d="M30.5 40V52H33.5V40Z" fill="#6a3a1a"/><path d="M28 39H36V41.5H28Z" fill="#e0a838"/><path d="M30 39V28C30 19.5 39.5 15 45 21.5C41 20.5 35.5 23 34.5 29.5V39Z" fill="#e4eaf2"/><path d="M32 37V28.5C32 23 36 20.5 40 20.5" stroke="#fff" stroke-opacity="0.34" stroke-width="1.1" fill="none"/>`;
      return MT_PLAQ.desert(`<g stroke="${MT_O}" stroke-width="2" stroke-linejoin="round" transform="translate(32 33) scale(.86) translate(-32 -33)">${[0, 1].map(m => `<g transform="${m ? 'translate(64 0) scale(-1 1) ' : ''}rotate(-24 32 36)"><g transform="translate(64 0) scale(-1 1)">${kh}</g></g>`).join('')}</g>`); },
    elite: () => MT_PLAQ.desert(`<g stroke="${MT_O}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M26 40L19 43M26 43L20 47M38 40L45 43M38 43L44 47" stroke-width="2"/>
      <path d="M27 36C24 31 21 30 18 30M37 36C40 31 43 30 46 30" fill="none" stroke-width="2.6"/><path d="M18 30C14 29 13 25 15 22L18 25L19 21C21 23 21 27 18 30Z M46 30C50 29 51 25 49 22L46 25L45 21C43 23 43 27 46 30Z" fill="#d85a2a"/>
      <ellipse cx="32" cy="40" rx="7" ry="8.5" fill="#c8502a"/><path d="M32 32C33 26 36 22 40 21C43 20.5 44.5 23 43 25.5" fill="none" stroke-width="5.4"/><path d="M32 32C33 26 36 22 40 21C43 20.5 44.5 23 43 25.5" fill="none" stroke="#c8502a" stroke-width="3"/><path d="M43 25.5L40.5 29L45.5 28Z" fill="#3a1a0a" stroke-width="1.2"/>
      <path d="M26 39H38M26.5 43H37.5" stroke-width="1.2"/></g><path d="M28.5 35.5C29 34 30 33 31 32.6" stroke="#ffd0a0" stroke-opacity="0.34" stroke-width="1.4" fill="none"/><circle cx="30" cy="34.4" r="1" fill="${MT_O}"/><circle cx="34" cy="34.4" r="1" fill="${MT_O}"/>`),
    event: () => MT_PLAQ.desert(`<g stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M15 31C21 23 34 22 46 28" stroke="${MT_O}" stroke-width="4.6"/><path d="M15 31C21 23 34 22 46 28" stroke="#1e4a9a" stroke-width="2.4"/>
      <path d="M17 33C22 27 30 26 34 26C39 26 43 28.5 46 31C42 36 37 38.5 31 38.5C25 38.5 21 36 17 33Z" fill="#fbf4e2" stroke="${MT_O}" stroke-width="2.2"/><circle cx="31.5" cy="32" r="5" fill="#1e4a9a" stroke="${MT_O}" stroke-width="1.8"/><circle cx="31.5" cy="32" r="2" fill="${MT_O}"/><circle cx="29.6" cy="30.2" r="1.2" fill="#fff"/>
      <path d="M27 38.5V46C27 49 23 49.5 22 47" stroke="${MT_O}" stroke-width="4.2"/><path d="M27 38.5V46C27 49 23 49.5 22 47" stroke="#1e4a9a" stroke-width="2"/><path d="M36 38L41 48L44 44.5" stroke="${MT_O}" stroke-width="4.2"/><path d="M36 38L41 48L44 44.5" stroke="#1e4a9a" stroke-width="2"/></g>`),
    camp: () => MT_PLAQ.desert(`<g stroke="${MT_O}" stroke-width="2.2" stroke-linejoin="round"><path d="M26 45L24 52H40L38 45Z" fill="#a8702c"/><path d="M18 38H46C46 43 41 46 32 46C23 46 18 43 18 38Z" fill="#e8b440"/><path d="M16.5 36H47.5V39.5H16.5Z" fill="#1e4a9a"/>${mtFlame(32, 37, 1.15)}</g><path d="M21 41C23 43 26 44 29 44.4" stroke="#fff6c8" stroke-opacity="0.34" stroke-width="1.4" fill="none"/>`),
    shop: () => MT_PLAQ.desert(`<g stroke="${MT_O}" stroke-width="2.2" stroke-linejoin="round"><path d="M28 14H36V19L35 21C42 24 43.5 31 41.5 38C40 44 36 49 32 51C28 49 24 44 22.5 38C20.5 31 22 24 29 21L28 19Z" fill="#c8703a"/><path d="M29 21C26 21 23 24 22.5 27M35 21C38 21 41 24 41.5 27" fill="none" stroke-width="1.8"/>
      <path d="M23 30.5H41M22.6 34H41.4" stroke="#1e4a9a" stroke-width="2.2"/><path d="M27 14H37" stroke-width="2.6"/></g><path d="M25.5 27C25 31 25.5 36 27.5 41" stroke="#ffd8b0" stroke-opacity="0.34" stroke-width="1.6" fill="none"/>
      <g stroke="${MT_O}" stroke-width="1.6"><ellipse cx="44" cy="47" rx="6" ry="2.6" fill="#e8b440"/><ellipse cx="44" cy="44" rx="6" ry="2.6" fill="#ffd860"/><ellipse cx="19.5" cy="48" rx="5" ry="2.2" fill="#ffd860"/></g>`),
    boss: () => MT_PLAQ.desert(`<circle cx="32" cy="20" r="7" fill="#ff6a2a" stroke="${MT_O}" stroke-width="2"/><path d="M28.5 17.5C29.5 15.5 31 15 32.5 15" stroke="#ffd0a0" stroke-width="1.4" fill="none"/>
      <g stroke="${MT_O}" stroke-width="2" stroke-linejoin="round"><path d="M27 28L21 23M37 28L43 23" stroke-width="2.4"/><path d="M24 41L16 38L17 45L24 46Z M40 41L48 38L47 45L40 46Z" fill="#2a8aa8"/><path d="M26 44L21 51M38 44L43 51" stroke-width="2.4"/>
      <ellipse cx="32" cy="31" rx="6" ry="4" fill="#1e4a9a"/><path d="M24 36C24 32 27 33.5 32 33.5C37 33.5 40 32 40 36V43C40 48 36 51 32 51C28 51 24 48 24 43Z" fill="#2a6ac8"/><path d="M32 34V51" stroke-width="1.6"/><path d="M24.5 37H39.5" stroke="#e8b440" stroke-width="1.8"/></g>
      <path d="M26.5 40V46" stroke="#bfe8ff" stroke-opacity="0.34" stroke-width="1.5"/>`),
  },
};

/* ---------- Deko-Ebene je Biom (SVG 1280x720; Streifen y < 56 bleibt fuer das HUD frei) ---------- */
const mtVine = (sx) => {   // Ranke an der linken oberen Ecke (sx = -1 spiegelt nach rechts)
  const leaves = [[34, 128, 70], [26, 196, 110], [42, 262, 60], [30, 330, 115], [96, 74, -20], [168, 70, 15], [236, 80, -30], [300, 72, 10]].map(([x, y, r], i) => mtLeaf(x, y, r, 1.25, i % 2 ? '#4aa83a' : '#6ac04a')).join('');
  return `<g transform="${sx < 0 ? 'translate(1280 0) scale(-1 1)' : ''}"><g class="mt-sway" style="transform-origin:18px 62px">
    <path d="M18 380C40 330 16 290 30 240C42 196 18 150 30 116C38 92 58 70 90 70C140 66 170 84 220 74C260 66 290 80 330 70" fill="none" stroke="${MT_O}" stroke-width="6" stroke-linecap="round"/>
    <path d="M18 380C40 330 16 290 30 240C42 196 18 150 30 116C38 92 58 70 90 70C140 66 170 84 220 74C260 66 290 80 330 70" fill="none" stroke="#5a7a2a" stroke-width="3" stroke-linecap="round"/>
    <path d="M30 116C44 112 52 104 54 94M220 74C226 86 236 92 248 92" fill="none" stroke="#5a7a2a" stroke-width="2"/>${leaves}
    <circle cx="54" cy="92" r="5" fill="#e85a8a" stroke="${MT_O}" stroke-width="1.6"/><circle cx="54" cy="92" r="1.8" fill="#ffe27a"/><circle cx="248" cy="92" r="4.4" fill="#f0f0ff" stroke="${MT_O}" stroke-width="1.6"/><circle cx="248" cy="92" r="1.6" fill="#ffe27a"/></g></g>`; };
const MT_RUNES = ['M0 -9V9M0 -4L6 -9M0 1L6 -4', 'M-4 9V-9L4 -3L-4 3', 'M0 -9V9M-5 -4L5 4M5 -4L-5 4', 'M-4 -9V9M-4 -9L4 0L-4 9', 'M0 -9V9M0 -9L5 -4L0 1', 'M-5 9V-9L5 9V-9', 'M0 -9L-5 0L0 9L5 0Z', 'M-5 -9L5 9M5 -9L-5 9', 'M0 -9V9M-5 -9L0 -3L5 -9', 'M-4 -9V9M4 -9V9M-4 -3L4 3'];
const mtGlyph = (k, x, y) => {   // einfache Hieroglyphen fuer den Wuesten-Rand
  const G = {
    ankh: `<ellipse cx="0" cy="-8" rx="4.5" ry="6" fill="none"/><path d="M-8 -1H8M0 -1V14"/>`,
    eye: `<path d="M-10 0C-5 -6 5 -6 10 0C5 4 -5 4 -10 0Z" fill="none"/><circle r="2.4"/><path d="M-3 3V10M3 3L7 10"/>`,
    bird: `<path d="M-8 10L-2 2C-6 -2 -6 -8 -1 -10C3 -11 6 -8 9 -9C6 -6 4 -4 4 0L8 10" fill="none"/>`,
    water: `<path d="M-10 -6L-6 -10L-2 -6L2 -10L6 -6L10 -10M-10 4L-6 0L-2 4L2 0L6 4L10 0" fill="none"/>`,
    feather: `<path d="M0 12V-10C5 -6 6 2 2 10" fill="none"/><path d="M0 -4L3 -6M0 2L4 0" />`,
    sun: `<circle r="6" fill="none"/><circle r="2"/><path d="M-10 9H10"/>`,
    reed: `<path d="M0 12V-6M0 -6C-4 -8 -4 -12 0 -12C4 -12 4 -8 0 -6M-4 2L0 -2L4 2" fill="none"/>`,
    scarab: `<ellipse cx="0" cy="2" rx="5" ry="7" fill="none"/><path d="M0 -5V9M-5 0L-10 -3M5 0L10 -3M-5 5L-10 8M5 5L10 8"/><circle cy="-8" r="2.4" fill="none"/>`,
  };
  return `<g transform="translate(${x} ${y})">${G[k]}</g>`; };
const MT_DECO = {
  forest: () => `
    <rect x="16" y="60" width="1248" height="646" rx="6" fill="none" stroke="#d8c890" stroke-opacity="0.22" stroke-width="2"/><rect x="24" y="68" width="1232" height="630" rx="4" fill="none" stroke="#d8c890" stroke-opacity="0.12" stroke-width="1"/>
    ${SCRB.deco('forest')}${mtVine(1)}${mtVine(-1)}
    ${[[200, 560, 0], [1080, 240, 3], [140, 300, 6], [1150, 560, 2]].map(([x, y, d]) => `<circle class="mt-fly" cx="${x}" cy="${y}" r="3" fill="#e8ff9a" style="animation-delay:-${d}s"/>`).join('')}`,
  night: () => `<defs><pattern id="mtNiW" width="120" height="64" patternUnits="userSpaceOnUse"><path d="M0 .5H120M0 32.5H120M.5 0V32M60.5 32V64" stroke="#c8b4ff" stroke-opacity="0.07" stroke-width="1.4" fill="none"/></pattern>
    <radialGradient id="mtNiM" cx="1080" cy="262" r="380" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#c8d4ff" stop-opacity=".22"/><stop offset=".4" stop-color="#8a8ae0" stop-opacity=".07"/><stop offset="1" stop-color="#8a8ae0" stop-opacity="0"/></radialGradient>
    <linearGradient id="mtNiR" gradientUnits="userSpaceOnUse" x1="1090" y1="270" x2="720" y2="720"><stop offset="0" stop-color="#d8e0ff" stop-opacity=".04"/><stop offset=".2" stop-color="#d8e0ff" stop-opacity=".18"/><stop offset=".65" stop-color="#d8e0ff" stop-opacity=".07"/><stop offset="1" stop-color="#d8e0ff" stop-opacity=".1"/></linearGradient>
    <linearGradient id="mtNiSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1e4a"/><stop offset="1" stop-color="#3a3a78"/></linearGradient>
    <radialGradient id="mtNiMg" cx="1103" cy="256" r="34" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#e8ecff" stop-opacity=".55"/><stop offset="1" stop-color="#e8ecff" stop-opacity="0"/></radialGradient>
    <linearGradient id="mtNiSt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6a6488"/><stop offset="1" stop-color="#3e3858"/></linearGradient>
    <radialGradient id="mtNiF" cx="700" cy="712" r="230" gradientUnits="userSpaceOnUse" gradientTransform="translate(700 712) scale(1 .12) translate(-700 -712)"><stop offset="0" stop-color="#d8e0ff" stop-opacity=".22"/><stop offset="1" stop-color="#d8e0ff" stop-opacity="0"/></radialGradient>
    <clipPath id="mtNiWin"><path d="M1038 334V244C1038 216 1056 198 1080 190C1104 198 1122 216 1122 244V334Z"/></clipPath>
    <clipPath id="mtNiBeam"><path d="M1040 262L1122 236V334L880 720H560Z"/></clipPath></defs>
    <rect width="1280" height="720" fill="url(#mtNiW)"/><rect class="mt-moonglow" width="1280" height="720" fill="url(#mtNiM)"/>
    <ellipse class="mt-moonglow" cx="700" cy="712" rx="230" ry="28" fill="url(#mtNiF)"/>
    <g class="mt-win"><path d="M1022 340V244C1022 206 1048 182 1080 172C1112 182 1138 206 1138 244V340Z" fill="url(#mtNiSt)" stroke="${MT_O}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M1022 244H1038M1122 244H1138M1027 212L1041 222M1133 212L1119 222M1050 184L1058 198M1110 184L1102 198M1080 172V190M1022 290H1038M1122 290H1138" stroke="${MT_O}" stroke-opacity=".55" stroke-width="1.6"/>
    <path d="M1027 330V246C1027 214 1046 192 1070 181" stroke="#fff" stroke-opacity=".14" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <g clip-path="url(#mtNiWin)"><rect x="1030" y="186" width="100" height="150" fill="url(#mtNiSky)"/>
      ${[[1050, 212], [1066, 300], [1114, 316], [1048, 262], [1092, 206], [1060, 240]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? .9 : 1.3}" fill="#e8ecff" opacity=".8"/>`).join('')}
      <circle class="mt-moonglow" cx="1103" cy="256" r="34" fill="url(#mtNiMg)"/>
      <circle cx="1103" cy="256" r="12" fill="#eef0ff"/><circle cx="1110" cy="251" r="11" fill="#262a5e"/>
      <path d="M1084 278C1094 274 1108 276 1124 272M1036 296C1048 292 1062 295 1074 291" stroke="#a8acd8" stroke-opacity=".35" stroke-width="3" stroke-linecap="round" fill="none"/>
      <path d="M1038 334V244C1038 216 1056 198 1080 190C1104 198 1122 216 1122 244V334Z" fill="none" stroke="#141026" stroke-width="7"/></g>
    <g fill="none" stroke-linejoin="round" stroke-linecap="round">
      <g stroke="${MT_O}" stroke-width="6"><path d="M1080 233V334M1038 268C1040 252 1050 242 1059 240C1068 242 1078 252 1080 268M1080 268C1082 252 1092 242 1101 240C1110 242 1120 252 1122 268M1038 302H1122"/><circle cx="1080" cy="219" r="12"/></g>
      <g stroke="#5a5478" stroke-width="3"><path d="M1080 233V334M1038 268C1040 252 1050 242 1059 240C1068 242 1078 252 1080 268M1080 268C1082 252 1092 242 1101 240C1110 242 1120 252 1122 268M1038 302H1122"/><circle cx="1080" cy="219" r="12"/></g>
      <path d="M1080 211A4 4 0 0 1 1080 227A4 4 0 0 1 1080 211ZM1072 219A4 4 0 0 1 1088 219A4 4 0 0 1 1072 219Z" stroke="#5a5478" stroke-width="2"/></g>
    <path d="M1012 340H1148V352H1012Z" fill="#5a5478" stroke="${MT_O}" stroke-width="2.4" stroke-linejoin="round"/><path d="M1018 352H1142V357H1018Z" fill="#2a2440" stroke="${MT_O}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M1016 343.5H1060" stroke="#fff" stroke-opacity=".16" stroke-width="1.4"/><path d="M1040 340L1028 352M1122 340L1110 352" stroke="#d8e0ff" stroke-opacity=".18" stroke-width="2"/>
    <path class="mt-moonglow" d="M1040 262L1122 236V334L880 720H560Z" fill="url(#mtNiR)"/>
    <g clip-path="url(#mtNiBeam)" fill="#e8ecff">${[[960, 420, 1.6, 0], [1010, 360, 1.2, 2.5], [840, 560, 1.8, 5], [760, 640, 1.3, 1.2], [900, 500, 1.1, 3.8], [700, 690, 1.5, 6.3], [1050, 330, 1, 4.4]].map(([x, y, r, d]) => `<circle class="mt-dust" cx="${x}" cy="${y}" r="${r}" style="animation-delay:-${d}s"/>`).join('')}</g>
    </g><path d="M40 706V250C40 160 300 92 640 66C980 92 1240 160 1240 250V706" fill="none" stroke="#c8b4ff" stroke-opacity="0.2" stroke-width="2"/>
    <path d="M52 706V256C52 172 306 106 640 80C974 106 1228 172 1228 256V706" fill="none" stroke="#c8b4ff" stroke-opacity="0.1" stroke-width="1.4"/>
    ${SCRB.deco('night')}`,
  mountain: () => { const ring = (cx, cy, n, sx, sy, seed) => Array.from({length:n}, (_, i) => { const k = 1 + i * .55, pts = Array.from({length:14}, (_, j) => { const a = j / 14 * Math.PI * 2, w = 1 + .12 * Math.sin(j * 2.3 + seed + i); return `${(cx + Math.cos(a) * sx * k * w).toFixed(0)} ${(cy + Math.sin(a) * sy * k * w).toFixed(0)}`; });
      return `<path d="M${pts.join('L')}Z" fill="none" stroke="#a8c0d8" stroke-opacity="${(.16 - i * .015).toFixed(3)}" stroke-width="${i % 3 ? 1.2 : 2}" stroke-linejoin="round"/>`; }).join('');
    const runes = (y, x0, x1, off) => Array.from({length:Math.floor((x1 - x0) / 44)}, (_, i) => `<path class="mt-rune" style="animation-delay:${((i + off) * .45 % 9).toFixed(2)}s" transform="translate(${x0 + 22 + i * 44} ${y})" d="${MT_RUNES[(i * 7 + off) % MT_RUNES.length]}"/>`).join('');
    return `${ring(170, 520, 8, 70, 44, 0)}${ring(1110, 250, 9, 60, 40, 2)}${ring(1060, 610, 5, 90, 30, 4)}
    <path d="M60 640C200 600 260 470 420 450C540 436 600 520 760 500C900 482 960 330 1150 300" fill="none" stroke="#e8c070" stroke-opacity=".28" stroke-width="2.4" stroke-dasharray="2 9" stroke-linecap="round"/>
    <rect x="16" y="60" width="1248" height="646" fill="none" stroke="#a8b4c4" stroke-opacity="0.28" stroke-width="3"/><rect x="40" y="84" width="1200" height="598" fill="none" stroke="#a8b4c4" stroke-opacity="0.16" stroke-width="1.4"/>
    <g fill="none" stroke="#9ae8ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${runes(72, 40, 1240, 0)}${runes(694, 40, 600, 3)}</g>
    ${[[16, 60], [1264, 60], [16, 706], [1264, 706]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#5a6272" stroke="${MT_O}" stroke-width="2"/><circle cx="${x - 2}" cy="${y - 2}" r="2.2" fill="#e8eef8"/>`).join('')}
    <g transform="translate(118 590)" stroke="${MT_O}" stroke-width="1.6" stroke-linejoin="round"><circle r="44" fill="none" stroke="#a8b4c4" stroke-opacity="0.35" stroke-width="1.4"/><circle r="36" fill="none" stroke="#a8b4c4" stroke-opacity=".25"/>
      <path d="M0 -50L7 -7L0 0Z" fill="#e8c070"/><path d="M0 -50L-7 -7L0 0Z" fill="#a8803a"/><path d="M0 50L7 7L0 0Z" fill="#6a7282"/><path d="M0 50L-7 7L0 0Z" fill="#8a92a2"/><path d="M-36 0L-5 5L0 0Z M36 0L5 -5L0 0Z" fill="#8a92a2"/><path d="M-36 0L-5 -5L0 0Z M36 0L5 5L0 0Z" fill="#6a7282"/><circle r="4" fill="#9ae8ff"/></g>${SCRB.deco('mountain')}`; },
  desert: () => { const col = (x) => { const ks = ['ankh', 'eye', 'bird', 'water', 'feather', 'sun', 'reed', 'scarab']; return Array.from({length:14}, (_, i) => mtGlyph(ks[(i + (x > 640 ? 3 : 0)) % ks.length], x, 104 + i * 42)).join(''); };
    return `<defs><linearGradient id="mtDeL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe8a0" stop-opacity="0"/><stop offset=".5" stop-color="#ffe8a0" stop-opacity=".55"/><stop offset="1" stop-color="#ffe8a0" stop-opacity="0"/></linearGradient>
      <radialGradient id="mtDeSun" cx="640" cy="60" r="460" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffb84a" stop-opacity=".2"/><stop offset="1" stop-color="#ffb84a" stop-opacity="0"/></radialGradient>
      <clipPath id="mtDeC"><rect x="18" y="64" width="46" height="638"/><rect x="1216" y="64" width="46" height="638"/></clipPath></defs>
    <rect width="1280" height="720" fill="url(#mtDeSun)"/>
    <path d="M80 706C260 660 420 690 640 664C860 640 1020 680 1200 650" fill="none" stroke="#e8b460" stroke-opacity="0.12" stroke-width="2"/><path d="M80 690C300 640 480 672 700 646C900 624 1060 660 1200 632" fill="none" stroke="#e8b460" stroke-opacity="0.08" stroke-width="2"/>
    ${[18, 1216].map(x => `<rect x="${x}" y="64" width="46" height="638" fill="#2a1a0a" fill-opacity=".55" stroke="#e8b440" stroke-opacity="0.34" stroke-width="2.4"/><path d="M${x + 5} 64V702M${x + 41} 64V702" stroke="#1e4a9a" stroke-opacity="0.34" stroke-width="2.4"/>`).join('')}
    <g fill="#f0c860" stroke="#f0c860" stroke-opacity=".85" fill-opacity=".85" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${col(41)}${col(1239)}</g>
    <g clip-path="url(#mtDeC)"><rect class="mt-glint" x="0" y="-160" width="1280" height="160" fill="url(#mtDeL)"/></g>
    ${SCRB.deco('desert')}<path d="M64 64H1216M64 702H1216" stroke="#e8b440" stroke-opacity="0.45" stroke-width="2"/>`; },
};
const MT_STAMP = {
  forest: n => `<div class="mt-stamp"><b>Herbarium of the Raging Woods</b><i>Plate ${n} of 4  -  pressed and catalogued</i></div>`,
  night: n => `<div class="mt-stamp"><span class="mt-seal"><svg width="46" height="46" viewBox="0 0 46 46"><path d="M23 2C30 4 34 2 38 7C43 11 41 16 44 22C45 29 41 32 39 37C34 42 29 41 23 44C16 43 12 44 8 39C3 34 4 29 2 23C2 16 5 12 8 8C13 3 17 4 23 2Z" fill="#a8142a" stroke="${MT_O}" stroke-width="2"/><circle cx="23" cy="23" r="13" fill="none" stroke="#5a0a14" stroke-width="2"/><path d="M27 15A9 9 0 1 0 27 31A11 11 0 0 1 27 15Z" fill="#ff8a8a" fill-opacity=".55" stroke="#5a0a14" stroke-width="1.2"/><path d="M9 14C11 10 14 8 17 7" stroke="#fff" stroke-opacity="0.45" stroke-width="2" fill="none" stroke-linecap="round"/></svg></span><span><b>Sealed under the Eternal Night</b><i>Crypt ledger, page ${n} of 4</i></span></div>`,
  mountain: n => `<div class="mt-stamp"><b>Dwarven Survey of the Shattered Peaks</b><i>Deep chart ${n} of 4  -  scale of a thousand steps</i></div>`,
  desert: n => `<div class="mt-stamp"><b>The Scorching Sands</b><i>Scroll ${n} of 4</i></div>`,
};

{ const st = document.createElement('style'); st.id = 'mtCss';
  const noise = (r, g, b, a) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} ${a} 0 0 0 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`)}")`;
  const M = '#roomScreen.map';
  st.textContent = `
${['mt-forest', 'mt-night', 'mt-mountain', 'mt-desert'].map(c => `${M}.${c}`).join(',')}{backdrop-filter:none}
${M} .mt-deco{position:absolute;inset:0;pointer-events:none;z-index:0;overflow:hidden}
${M} .mt-deco>svg{position:absolute;inset:0;width:100%;height:100%}
${M}[class*="mt-"] .rs-panel{position:relative;z-index:1}
${M}[class*="mt-"] .doors{position:relative}
${M}[class*="mt-"] .door{position:relative;z-index:1}
${M}[class*="mt-"] .doors:has(>.door:only-child)::before{display:none}
${M} .mt-stamp{position:absolute;right:22px;bottom:14px;z-index:1;pointer-events:none;text-align:left;display:flex;align-items:center;gap:10px}
${M} .mt-stamp b,${M} .mt-stamp i{display:block;white-space:nowrap}
.mt-sway{animation:mtSway 9s ease-in-out infinite}
@keyframes mtSway{0%,100%{transform:rotate(0)}50%{transform:rotate(.6deg)}}
.mt-fly{animation:mtFly 7s ease-in-out infinite;opacity:0}
@keyframes mtFly{0%,100%{opacity:0;transform:translate(0,0)}40%{opacity:.55}60%{opacity:.45;transform:translate(14px,-18px)}}
.mt-moonglow{animation:mtMoon 10s ease-in-out infinite}
@keyframes mtMoon{0%,100%{opacity:.75}50%{opacity:1}}
.mt-dust{animation:mtDust 9s ease-in-out infinite;opacity:0}
@keyframes mtDust{0%,100%{opacity:0;transform:translate(0,0)}30%{opacity:.45}70%{opacity:.35;transform:translate(-22px,26px)}}
.mt-flick{animation:mtFlick 2.6s ease-in-out infinite}
@keyframes mtFlick{0%,100%{transform:scale(1,1)}30%{transform:scale(.94,1.06)}60%{transform:scale(1.04,.95)}}
.mt-rune{stroke-opacity:.22;animation:mtRune 9s ease-in-out infinite}
@keyframes mtRune{0%,70%,100%{stroke-opacity:.22}82%{stroke-opacity:.75}}
.mt-glint{animation:mtGlint 11s linear infinite}
@keyframes mtGlint{0%{transform:translateY(0)}70%,100%{transform:translateY(1040px)}}
@media (prefers-reduced-motion:reduce){.mt-sway,.mt-fly,.mt-moonglow,.mt-dust,.mt-flick,.mt-rune,.mt-glint{animation:none}}

/* Wald: dunkles Kraeuterbuch-Pergament, Ranken, Herbarium-Etikett */
${M}.mt-forest{background:${noise(.85, .78, .5, .09)},radial-gradient(ellipse at 50% 42%,rgba(46,62,30,.97),rgba(16,24,12,.99) 75%),#121a0e}
${M}.mt-forest .rs-panel h1{font-family:'IM Fell English SC',Cinzel,serif;letter-spacing:1px;color:#c8f08a;text-shadow:0 2px 0 #0e1608,0 0 16px rgba(90,170,50,.45)}
${M}.mt-forest .rs-panel p{color:#dcd8b8}
${M}.mt-forest .doors::before{content:"";position:absolute;left:2%;right:2%;top:50%;height:0;border-top:3px dotted rgba(150,200,90,.45);z-index:0}
${M}.mt-forest .door{border-radius:16px;border:2px solid #a89858;background:${noise(.9, .85, .6, .07)},linear-gradient(170deg,rgba(52,60,30,.97),rgba(26,32,16,.98));box-shadow:0 0 0 4px rgba(18,24,12,.92),0 0 0 5.5px rgba(200,184,110,.45),0 10px 26px rgba(0,0,0,.55)}
${M}.mt-forest .door::after{content:"";position:absolute;left:8px;right:8px;top:8px;bottom:8px;border:1px solid rgba(200,184,110,.22);border-radius:10px;pointer-events:none}
${M}.mt-forest .door:hover:not(:disabled){border-color:#c8f08a;box-shadow:0 0 0 4px rgba(18,24,12,.92),0 0 0 5.5px #c8f08a,0 0 26px rgba(160,230,100,.35)}
${M}.mt-forest .door.voted{box-shadow:0 0 0 4px rgba(18,24,12,.92),0 0 0 5.5px #ffcf6a,0 0 26px rgba(255,207,106,.4)}
${M}.mt-forest .door b{font-family:'IM Fell English SC',Cinzel,serif;color:#c8f08a;font-size:24px;letter-spacing:.5px}
${M}.mt-forest .door span{color:#e0dcc0}
${M}.mt-forest .door-info{border-top-color:rgba(200,184,110,.25)}
${M}.mt-forest .mt-stamp{right:320px;flex-direction:column;align-items:flex-start;gap:3px;padding:7px 14px 8px;background:linear-gradient(#e8dcb4,#cfbf8e);border:1px solid #6a5a2a;box-shadow:0 0 0 3px rgba(20,26,12,.9),0 0 0 4px rgba(200,184,110,.5),0 4px 10px rgba(0,0,0,.5);transform:rotate(-1.2deg);border-radius:2px}
${M}.mt-forest .mt-stamp b{font:700 12px/1 Cinzel,serif;letter-spacing:1.5px;color:#2e3a14;text-transform:uppercase}
${M}.mt-forest .mt-stamp i{font:italic 600 11px/1 Georgia,serif;color:#4a3a1a}

/* Nacht: Gruft-Mauerwerk, Mondlicht, gotische Boegen, Wachssiegel */
${M}.mt-night{background:radial-gradient(ellipse at 50% 45%,rgba(34,28,58,.97),rgba(10,8,20,.99) 78%),#0c0a16}
${M}.mt-night .rs-panel h1{font-family:'Pirata One',Cinzel,serif;font-size:46px;font-weight:400;letter-spacing:1px;color:#ddd0ff;text-shadow:0 2px 0 #0a0814,0 0 18px rgba(140,110,230,.55)}
${M}.mt-night .rs-panel p{color:#d0c8e4}
${M}.mt-night .doors::before{content:"";position:absolute;left:2%;right:2%;top:50%;height:0;border-top:2px dashed rgba(200,180,255,.3);z-index:0}
${M}.mt-night .door{border:2px solid #b0a4d8;background:radial-gradient(ellipse at 50% 0%,rgba(150,140,220,.18),transparent 60%),linear-gradient(rgba(40,34,66,.97),rgba(16,12,30,.98));box-shadow:0 0 0 4px rgba(10,8,20,.92),0 0 0 5.5px rgba(200,180,255,.35),0 10px 26px rgba(0,0,0,.6)}
${M}.mt-night .door::after{content:"";position:absolute;left:8px;right:8px;top:8px;bottom:8px;border:1px solid rgba(200,180,255,.18);border-radius:112px 112px 8px 8px;pointer-events:none}
${M}.mt-night .door:hover:not(:disabled){border-color:#e8dcff;box-shadow:0 0 0 4px rgba(10,8,20,.92),0 0 0 5.5px #e8dcff,0 0 28px rgba(200,180,255,.4)}
${M}.mt-night .door.voted{box-shadow:0 0 0 4px rgba(10,8,20,.92),0 0 0 5.5px #ffcf6a,0 0 26px rgba(255,207,106,.4)}
${M}.mt-night .door b{font-family:'Pirata One',Cinzel,serif;font-weight:400;font-size:27px;letter-spacing:.5px;color:#ddd0ff}
${M}.mt-night .door span{color:#d4cce8}
${M}.mt-night .door-info{border-top-color:rgba(200,180,255,.2)}
${M}.mt-night .mt-stamp{padding:6px 14px 6px 8px;background:linear-gradient(#2a2440,#1a1630);border:1px solid rgba(200,180,255,.35);border-radius:4px;box-shadow:0 4px 12px rgba(0,0,0,.5)}
${M}.mt-night .mt-seal{display:block;margin:-14px 0 -14px -24px;filter:drop-shadow(0 3px 4px rgba(0,0,0,.6))}
${M}.mt-night .mt-stamp b{font:400 17px/1 'Pirata One',Cinzel,serif;letter-spacing:1px;color:#ddd0ff}
${M}.mt-night .mt-stamp i{font:italic 11px/1.3 Georgia,serif;color:#a89cc8;margin-top:3px}

/* Berge: Schiefer mit Hoehenlinien, Runenband, Zwergen-Vermessung */
${M}.mt-mountain{background:${noise(.75, .8, .9, .08)},radial-gradient(ellipse at 50% 42%,rgba(52,58,70,.97),rgba(18,20,26,.99) 78%),#16181e}
${M}.mt-mountain .rs-panel h1{font-family:'Germania One',Cinzel,serif;font-weight:400;font-size:44px;letter-spacing:1.5px;color:#e4ecf8;text-shadow:0 3px 0 #0c0e12,0 0 16px rgba(120,200,255,.3)}
${M}.mt-mountain .rs-panel p{color:#d0d8e4}
${M}.mt-mountain .doors::before{content:"";position:absolute;left:2%;right:2%;top:50%;height:0;border-top:3px dotted rgba(232,192,112,.4);z-index:0}
${M}.mt-mountain .door{border-radius:8px;border:2px solid #8a94a6;background:radial-gradient(circle at 12px 12px,#8a92a2 0 3px,#1c1014 3.5px 4.5px,transparent 5px),radial-gradient(circle at calc(100% - 12px) 12px,#8a92a2 0 3px,#1c1014 3.5px 4.5px,transparent 5px),radial-gradient(circle at 12px calc(100% - 12px),#8a92a2 0 3px,#1c1014 3.5px 4.5px,transparent 5px),radial-gradient(circle at calc(100% - 12px) calc(100% - 12px),#8a92a2 0 3px,#1c1014 3.5px 4.5px,transparent 5px),${noise(.8, .85, .9, .07)},linear-gradient(170deg,rgba(66,72,86,.97),rgba(30,33,42,.98));box-shadow:inset 0 2px 0 rgba(255,255,255,.12),inset 0 -3px 0 rgba(0,0,0,.35),0 0 0 4px rgba(14,16,20,.92),0 0 0 5.5px rgba(168,180,196,.4),0 10px 26px rgba(0,0,0,.55)}
${M}.mt-mountain .door:hover:not(:disabled){border-color:#9ae8ff;box-shadow:inset 0 2px 0 rgba(255,255,255,.12),inset 0 -3px 0 rgba(0,0,0,.35),0 0 0 4px rgba(14,16,20,.92),0 0 0 5.5px #9ae8ff,0 0 26px rgba(120,220,255,.3)}
${M}.mt-mountain .door.voted{box-shadow:inset 0 2px 0 rgba(255,255,255,.12),0 0 0 4px rgba(14,16,20,.92),0 0 0 5.5px #ffcf6a,0 0 26px rgba(255,207,106,.4)}
${M}.mt-mountain .door b{font-family:'Germania One',Cinzel,serif;font-weight:400;font-size:25px;letter-spacing:1px;color:#e8c070}
${M}.mt-mountain .door span{color:#d4dae4}
${M}.mt-mountain .door-info{border-top-color:rgba(168,180,196,.25)}
${M}.mt-mountain .mt-stamp{right:326px;flex-direction:column;align-items:flex-start;gap:4px;padding:7px 14px 8px;background:linear-gradient(#4a505e,#2e333e);border:2px solid #1c1014;border-radius:3px;box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 0 0 1px rgba(168,180,196,.45),0 4px 10px rgba(0,0,0,.5)}
${M}.mt-mountain .mt-stamp b{font:400 14px/1 'Germania One',Cinzel,serif;letter-spacing:2px;color:#e8c070;text-transform:uppercase}
${M}.mt-mountain .mt-stamp i{font:600 10px/1 Inter,sans-serif;letter-spacing:2px;color:#b8c4d4;font-style:normal;text-transform:uppercase}

/* Wueste: Papyrus und Sandstein, Hieroglyphen-Saeulen, Kartusche */
${M}.mt-desert{background:repeating-linear-gradient(0deg,rgba(255,220,150,.035) 0 2px,transparent 2px 7px),repeating-linear-gradient(90deg,rgba(255,220,150,.03) 0 3px,transparent 3px 11px),${noise(.95, .8, .5, .08)},radial-gradient(ellipse at 50% 42%,rgba(74,50,24,.97),rgba(28,18,8,.99) 78%),#1e1408}
${M}.mt-desert .rs-panel h1{font-family:'Aladin',Cinzel,serif;font-weight:400;font-size:46px;letter-spacing:1px;color:#ffd27a;text-shadow:0 2px 0 #1a0e04,0 0 18px rgba(255,160,50,.45)}
${M}.mt-desert .rs-panel p{color:#ecdcc0}
${M}.mt-desert .doors::before{content:"";position:absolute;left:2%;right:2%;top:50%;height:0;border-top:3px dotted rgba(240,200,96,.45);z-index:0}
${M}.mt-desert .door{border-radius:14px 14px 10px 10px;border:2px solid #e8b440;background:${noise(.95, .85, .6, .06)},linear-gradient(170deg,rgba(84,58,28,.97),rgba(40,26,12,.98));box-shadow:inset 0 0 0 4px rgba(30,74,154,.55),inset 0 0 0 5px rgba(232,180,64,.5),0 0 0 4px rgba(26,16,6,.92),0 0 0 5.5px rgba(232,180,64,.45),0 10px 26px rgba(0,0,0,.55)}
${M}.mt-desert .door:hover:not(:disabled){border-color:#ffe08a;box-shadow:inset 0 0 0 4px rgba(30,74,154,.55),inset 0 0 0 5px rgba(232,180,64,.5),0 0 0 4px rgba(26,16,6,.92),0 0 0 5.5px #ffe08a,0 0 28px rgba(255,200,90,.4)}
${M}.mt-desert .door.voted{box-shadow:inset 0 0 0 4px rgba(30,74,154,.55),0 0 0 4px rgba(26,16,6,.92),0 0 0 5.5px #ffcf6a,0 0 26px rgba(255,207,106,.45)}
${M}.mt-desert .door b{font-family:'Aladin',Cinzel,serif;font-weight:400;font-size:27px;letter-spacing:.5px;color:#ffd27a}
${M}.mt-desert .door span{color:#efe2c8}
${M}.mt-desert .door-info{border-top-color:rgba(232,180,64,.25)}
${M}.mt-desert .mt-stamp{right:236px;flex-direction:column;align-items:center;gap:3px;padding:6px 26px 7px;background:linear-gradient(#f2dca4,#d8b468);border:2.5px solid #1c1014;border-radius:999px;box-shadow:inset 0 0 0 2px #e8b440,inset 0 0 0 4px #1e4a9a,0 4px 10px rgba(0,0,0,.5)}
${M}.mt-desert .mt-stamp::after{content:"";position:absolute;right:-9px;top:6px;bottom:6px;width:5px;background:#1c1014;border-radius:2px}
${M}.mt-desert .mt-stamp b{font:400 17px/1 'Aladin',Cinzel,serif;letter-spacing:1px;color:#5a2e08}
${M}.mt-desert .mt-stamp i{font:700 10px/1 Inter,sans-serif;letter-spacing:2px;color:#1e4a9a;font-style:normal;text-transform:uppercase}
`; document.head.appendChild(st); }

const mtTheme = () => (typeof S !== 'undefined' && S && MT_RICON[S.biome]) ? S.biome : null;
for(const t of ['normal', 'elite', 'event', 'camp', 'shop', 'boss']){ const _i = ROOM_TYPES[t].icon; ROOM_TYPES[t].icon = function(){ const b = mtTheme(); return b ? MT_RICON[b][t]() : _i.apply(this, arguments); }; }
{ const _sm = showMap;
  showMap = function(){ const r = _sm.apply(this, arguments);
    try { const b = mtTheme(); for(const k in MT_RICON) roomScreen.classList.toggle('mt-' + k, b === k);
      if(b && roomScreen.classList.contains('map') && !roomScreen.querySelector(':scope>.mt-deco')){
        roomScreen.insertAdjacentHTML('afterbegin', `<div class="mt-deco"><svg viewBox="0 0 1280 720" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">${MT_DECO[b]()}</svg></div>`);
        roomScreen.insertAdjacentHTML('beforeend', MT_STAMP[b]((S.biomeIdx || 0) + 1)); } } catch(e){}
    return r; }; }

/* 13.12.: Koop-Wegwahl ohne Flackern. Jede Stimme (auch fremde) rief showMap auf, das den ganzen Raum neu aufbaute: Deko-Animationen
   starteten neu, Hover ging verloren. Ändert sich nur die Stimmverteilung (gleicher Raum, gleiche Türen, gleiche Tür-Infos), werden nur
   Pips und die Klassen voted/myvote der Türen angepasst; vorhandene Pips bleiben stehen (keine erneute Einblendung). Rein lokal, kein Zustand. */
{ const _smv = showMap;
  const nU = svgSig;   // hochzaehlende SVG-IDs (auch JSON-maskiert) ignorieren
  const sigOf = () => nU(JSON.stringify([S.room, S.mapOpts, decider(), S.biome, S.biomeIdx || 0, S.sinceElite, S.mode, (S.party || []).find(mine), S.mapOpts.length === 1 && S.mapOpts[0] === 'elite' && S.sinceElite >= 4, (S.mapOpts || []).map(t => doorInfo(t) + evDoorInfo(t) + ROOM_TYPES[t].icon())]));
  const patch = doors => {
    const votes = S.mapVote || {}, multi = S.mode !== 'solo', me = (S.party || []).find(mine), mySl = me && S.roles[me];
    const cnt = t => Object.values(votes).filter(v => v === t).length, top = Math.max(0, ...S.mapOpts.map(cnt));
    doors.forEach(b => { const t = b.dataset.t;
      b.classList.toggle('voted', !!(multi && top && cnt(t) === top)); b.classList.toggle('myvote', votes[mySl] === t);
      const box = b.querySelector('.door-votes'); if(!box) return;
      const want = Object.keys(votes).filter(sl => votes[sl] === t), tt = sl => `${pName(sl)} wants to go here`;
      [...box.querySelectorAll('.vpip')].forEach(el => { if(!want.some(sl => tt(sl) === el.title)) el.remove(); });
      want.forEach(sl => { if(![...box.querySelectorAll('.vpip')].some(el => el.title === tt(sl)))
        box.insertAdjacentHTML('beforeend', `<span class="vpip" style="--vc:${voteColor(sl)}" title="${tt(sl)}">${(pName(sl) || '?').trim().charAt(0).toUpperCase()}</span>`); });
    });
  };
  showMap = function(){
    let sig = null; try { sig = sigOf(); } catch(e){}
    const doors = roomScreen.querySelectorAll('.doors .door');
    if(sig && roomScreen._mvSig === sig && roomScreen.classList.contains('show') && roomScreen.classList.contains('map') && doors.length === S.mapOpts.length){
      try { hideAllScreens(); patch(doors); return; } catch(e){ console.error('map vote patch', e); }
    }
    const r = _smv.apply(this, arguments); roomScreen._mvSig = sig; return r; };
}

/* 01.01. (Nutzer: im Koop konnten manche erst abstimmen, wenn ein bestimmter Mitspieler gewaehlt hatte; alle sollen sofort abstimmen koennen)
   1. Uebersprang postFlow die Wegwahl einmal (Menue offen, Antwort des Hosts stand aus), holte sie erst die naechste Aktion eines Mitspielers nach. Jetzt sieht jeder Rechner selbst nach.
   2. Die Stimme war ein Umschalter: ein zweiter Klick, bevor die erste Antwort da war, nahm sie wieder zurueck. Jetzt sagt jede Stimme, was gelten soll (a.on), und wird wiederholt, wenn sie nach 1,5 s nicht angekommen ist. */
{ let fehlt = 0, soll = null, klick = null;
  const platz = () => { const me = (S.party || []).find(mine); return me && S.roles[me]; };
  const _dp = dispatch; dispatch = function(a){
    if(a && a.t === 'mvote' && a.on === undefined){
      const da = soll && soll.o === S.mapOpts ? soll.v : (S.mapVote || {})[platz()], jetzt = performance.now();
      if(klick && klick.type === a.type && jetzt - klick.t < 400) return;   // Doppelklick
      klick = {type:a.type, t:jetzt};
      const on = da !== a.type; a = {...a, on}; soll = {o:S.mapOpts, v:on ? a.type : '', t:jetzt, a, n:0};
      return _dp.call(this, a); }
    return _dp.apply(this, arguments); };
  const _ex = execute; execute = async function(a){
    if(a && a.t === 'mvote' && a.on !== undefined && S.roles && ((S.mapVote || {})[S.roles[a.h]] === a.type) === !!a.on) return;   // gilt schon
    return _ex.apply(this, arguments); };
  setInterval(() => { try {
    if(!S.runActive || S.phase !== 'map' || PREVIEW || FASTFWD || (window.HUELLE && HUELLE.tot)){ fehlt = 0; soll = null; return; }
    if(busy() || menuOpen()){ fehlt = 0; return; }
    if(!(roomScreen.classList.contains('show') && roomScreen.classList.contains('map')) || document.querySelector('#overlay.show .spinner')){ if(++fehlt >= 2){ fehlt = 0; postFlow(); } return; }
    fehlt = 0;
    if(soll){ if(soll.o !== S.mapOpts || ((S.mapVote || {})[platz()] || '') === soll.v) soll = null;
      else if(performance.now() - soll.t > 1500){ if(soll.n++ > 2) soll = null; else { soll.t = performance.now(); _dp.call(window, soll.a); } } }
  } catch(e){} }, 250); }
