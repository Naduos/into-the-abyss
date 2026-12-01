/* ---------- Biom-Hintergründe (Parallax: hintere Ebenen langsam, vordere schnell) ---------- */
const plx = (fn, dur) => `<g><animateTransform attributeName="transform" type="translate" values="0 0;-1280 0" dur="${dur}s" repeatCount="indefinite"/>${fn(0)}${fn(1280)}</g>`;
const ridge = (ox, base, amp, step, seed) => {                     // gezackte Silhouette über 1280 px (nahtlos)
  let d = `M${ox} 470 L${ox} ${base}`;
  for(let x = 0; x <= 1280; x += step){ const y = base - amp * (0.5 + 0.5 * Math.sin((x / 1280) * Math.PI * 2 * (3 + seed % 3) + seed) * Math.cos((x / 1280) * Math.PI * 2 * 2 + seed * 1.7)); d += ` L${ox + x} ${Math.round(y)}`; }
  return d + ` L${ox + 1280} 470Z`;
};
const BIOME_BG = {
  night:() => `
    <defs><radialGradient id="bgSky" cx="72%" cy="20%" r="85%"><stop offset="0" stop-color="#262040"/><stop offset=".5" stop-color="#120e22"/><stop offset="1" stop-color="#06040b"/></radialGradient>
      <radialGradient id="bgMoonGlow"><stop offset="0" stop-color="#e8e0ff" stop-opacity=".3"/><stop offset="1" stop-color="#e8e0ff" stop-opacity="0"/></radialGradient>
      <linearGradient id="bgFog" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8a7ab0" stop-opacity="0"/><stop offset="1" stop-color="#8a7ab0" stop-opacity=".22"/></linearGradient></defs>
    <rect width="1280" height="470" fill="url(#bgSky)"/>
    <g fill="#fff">${Array.from({length:45}, (_, i) => `<circle cx="${(i * 211) % 1280}" cy="${(i * 67) % 230}" r="${i % 6 ? .8 : 1.4}" opacity=".6"><animate attributeName="opacity" values=".15;.8;.15" dur="${2.5 + (i % 4)}s" begin="${(i % 5) * .5}s" repeatCount="indefinite"/></circle>`).join('')}</g>
    <circle cx="980" cy="95" r="120" fill="url(#bgMoonGlow)"/><circle cx="980" cy="95" r="44" fill="#ebe4cc"/><g fill="#c8c0a8" opacity=".5"><circle cx="965" cy="82" r="7"/><circle cx="995" cy="108" r="5"/><circle cx="972" cy="110" r="3.5"/></g>
    ${cloudLayer(40, '#2a2342', .4, 180, .7, 4)}${cloudLayer(90, '#1a1530', .5, 110, .9, 5)}
    ${plx(ox => `<path d="${ridge(ox, 280, 60, 40, 2)}" fill="#110d1e"/><g fill="#0e0a18">${[160, 520, 900, 1180].map(x => `<path d="M${ox + x} 290 l8 -70 l6 0 l8 70Z M${ox + x - 10} 236 h40 M${ox + x + 8} 226 h6 v-20 h-6Z"/><rect x="${ox + x - 4}" y="210" width="30" height="30"/><path d="M${ox + x - 8} 212 l19 -26 l19 26Z"/>`).join('')}</g>`, 260)}
    ${plx(ox => `<path d="${ridge(ox, 345, 50, 32, 5)}" fill="#0b0814"/><g stroke="#0b0814" stroke-width="5" fill="none">${[90, 410, 760, 1100].map(x => `<path d="M${ox + x} 350 v-50 M${ox + x} 316 l-18 -16 M${ox + x} 326 l16 -20"/>`).join('')}</g>`, 120)}
    <rect y="260" width="1280" height="210" fill="url(#bgFog)"/>
    ${cloudLayer(330, '#2a2040', .14, 70, 1.2, 6)}
    <g fill="#b47cff">${Array.from({length:10}, (_, i) => `<circle cx="${80 + i * 125}" cy="470" r="${1.4 + (i % 3) * .6}" opacity="0"><animate attributeName="cy" values="470;${300 - (i % 3) * 40}" dur="${6 + (i % 4)}s" begin="${i * .9}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.8;0" dur="${6 + (i % 4)}s" begin="${i * .9}s" repeatCount="indefinite"/></circle>`).join('')}</g>
    <rect width="1280" height="470" fill="#d8ccff" opacity="0" style="mix-blend-mode:screen"><animate attributeName="opacity" values="0;0;.18;.02;.12;0;0" keyTimes="0;0.7;0.7008;0.7025;0.705;0.712;1" dur="95s" repeatCount="indefinite"/></rect>`,
  forest:() => {
    const tree = (x, y, s, c, c2) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-7" y="-10" width="14" height="80" fill="${c2}"/><circle cx="0" cy="-40" r="44" fill="${c}"/><circle cx="-34" cy="-14" r="30" fill="${c}"/><circle cx="34" cy="-18" r="32" fill="${c}"/><circle cx="0" cy="-76" r="28" fill="${c}"/></g>`;
    const pine = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -120 L34 -40 L18 -40 L44 20 L-44 20 L-18 -40 L-34 -40Z" fill="${c}"/><rect x="-5" y="20" width="10" height="30" fill="${c}"/></g>`;
    return `
    <defs><linearGradient id="fSky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2f5a3a"/><stop offset=".55" stop-color="#7aa05a"/><stop offset="1" stop-color="#c8d88a"/></linearGradient>
      <radialGradient id="fSun" cx="78%" cy="8%" r="60%"><stop offset="0" stop-color="#fff4b0" stop-opacity=".9"/><stop offset=".4" stop-color="#ffe07a" stop-opacity=".25"/><stop offset="1" stop-color="#ffe07a" stop-opacity="0"/></radialGradient>
      <linearGradient id="fMist" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e8f0c8" stop-opacity="0"/><stop offset="1" stop-color="#e8f0c8" stop-opacity=".35"/></linearGradient></defs>
    <rect width="1280" height="470" fill="url(#fSky)"/><rect width="1280" height="470" fill="url(#fSun)"/>
    <g fill="#fff8c8" opacity=".14">${[0, 1, 2, 3, 4].map(i => `<path d="M${880 + i * 50} 0 L${700 + i * 110} 470 L${760 + i * 110} 470 L${905 + i * 50} 0Z"><animate attributeName="opacity" values=".4;1;.4" dur="${6 + i}s" repeatCount="indefinite"/></path>`).join('')}</g>
    ${plx(ox => `<g opacity=".55">${[60, 230, 400, 560, 740, 900, 1060, 1220].map((x, i) => pine(ox + x, 250 + (i % 3) * 10, .9 + (i % 2) * .25, '#5a7a4a')).join('')}</g>`, 300)}
    <rect y="150" width="1280" height="160" fill="url(#fMist)"/>
    ${plx(ox => `<g>${[0, 180, 330, 520, 700, 860, 1030, 1180].map((x, i) => tree(ox + x, 280 + (i % 2) * 20, .95 + (i % 3) * .15, '#3a6a32', '#3a2a18')).join('')}</g>`, 160)}
    ${plx(ox => `<path d="${ridge(ox, 380, 30, 40, 7)}" fill="#24401e"/><g>${[120, 470, 840, 1150].map((x, i) => tree(ox + x, 360, 1.5, '#1e3a1a', '#24180c')).join('')}</g>`, 80)}
    <g fill="#e8ff8a">${Array.from({length:16}, (_, i) => `<circle cx="${(i * 173) % 1280}" cy="${300 + (i * 37) % 140}" r="2"><animate attributeName="opacity" values="0;1;0" dur="${2 + (i % 3)}s" begin="${i * .4}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 0;${(i % 2 ? 1 : -1) * 20} -24;0 0" dur="${5 + (i % 4)}s" repeatCount="indefinite"/></circle>`).join('')}</g>
    <g>${Array.from({length:12}, (_, i) => `<path d="M0 0 q6 -6 12 0 q-6 6 -12 0Z" fill="${['#8ab84a', '#c8a03a', '#6a9a3a'][i % 3]}" opacity=".85"><animateMotion path="M${(i * 113) % 1280} -20 C ${(i * 113) % 1280 - 60} 120, ${(i * 113) % 1280 + 60} 260, ${(i * 113) % 1280 - 120} 480" dur="${9 + (i % 5)}s" begin="${i * 1.3}s" repeatCount="indefinite" rotate="auto"/></path>`).join('')}</g>`;
  },
  mountain:() => {
    const peaks = (ox, base, h, n, col, snow, seed) => Array.from({length:n}, (_, i) => { const w = 1280 / n, x = ox + i * w + ((i * 37 + seed) % 40), hh = h * (.7 + ((i * 53 + seed) % 30) / 100);
      return `<path d="M${x - w * .7} ${base} L${x} ${base - hh} L${x + w * .7} ${base}Z" fill="${col}"/>${snow ? `<path d="M${x - hh * .22} ${base - hh * .72} L${x} ${base - hh} L${x + hh * .22} ${base - hh * .72} L${x + hh * .1} ${base - hh * .66} L${x} ${base - hh * .74} L${x - hh * .12} ${base - hh * .64}Z" fill="${snow}"/>` : ''}`; }).join('');
    return `
    <defs><linearGradient id="mSky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3a4a6a"/><stop offset=".6" stop-color="#8aa0be"/><stop offset="1" stop-color="#d8e2ee"/></linearGradient>
      <linearGradient id="mMist" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#e8f0ff" stop-opacity=".4"/></linearGradient></defs>
    <rect width="1280" height="470" fill="url(#mSky)"/><circle cx="260" cy="90" r="34" fill="#f4f6ff" opacity=".8"/><circle cx="260" cy="90" r="70" fill="#f4f6ff" opacity=".12"/>
    ${cloudLayer(70, '#e8eef8', .35, 200, 1, 8)}
    ${plx(ox => peaks(ox, 320, 230, 6, '#6a7a96', '#f2f6ff', 3), 340)}
    <rect y="180" width="1280" height="160" fill="url(#mMist)"/>
    ${plx(ox => peaks(ox, 360, 170, 8, '#4a5266', '#dfe6f2', 11), 170)}
    ${cloudLayer(250, '#ffffff', .25, 120, 1.3, 9)}
    ${plx(ox => `<path d="${ridge(ox, 390, 40, 28, 4)}" fill="#2e3240"/><g fill="#3a3e4c">${[100, 380, 690, 1010].map(x => `<path d="M${ox + x} 400 l20 -46 l26 10 l14 36Z"/>`).join('')}</g><g fill="#ffcf6a">${[260, 850].map(x => `<rect x="${ox + x}" y="368" width="6" height="9" rx="2"><animate attributeName="opacity" values=".5;1;.5" dur="3s" repeatCount="indefinite"/></rect>`).join('')}</g>`, 90)}
    <g fill="#fff">${Array.from({length:40}, (_, i) => `<circle cx="${(i * 97) % 1280}" cy="-10" r="${1 + (i % 3) * .7}" opacity=".85"><animate attributeName="cy" values="-10;480" dur="${7 + (i % 6)}s" begin="${(i * .37) % 7}s" repeatCount="indefinite"/><animate attributeName="cx" values="${(i * 97) % 1280};${(i * 97) % 1280 - 90}" dur="${7 + (i % 6)}s" begin="${(i * .37) % 7}s" repeatCount="indefinite"/></circle>`).join('')}</g>`;
  },
  desert:() => {
    const dune = (ox, base, amp, col, seed) => { let d = `M${ox} 470 L${ox} ${base}`; for(let x = 0; x <= 1280; x += 20) d += ` L${ox + x} ${Math.round(base - amp * (0.5 + 0.5 * Math.sin(x / 1280 * Math.PI * 2 * 2 + seed)))}`; return `<path d="${d} L${ox + 1280} 470Z" fill="${col}"/>`; };
    const cactus = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><rect x="-7" y="-70" width="14" height="70" rx="7"/><path d="M-7 -36 h-12 a5 5 0 0 1 -5 -5 v-16 h8 v12 h9Z"/><path d="M7 -46 h12 a5 5 0 0 0 5 -5 v-12 h-8 v8 h-9Z"/></g>`;
    return `
    <defs><linearGradient id="dSky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e86a2a"/><stop offset=".5" stop-color="#f8b45a"/><stop offset="1" stop-color="#ffe0a0"/></linearGradient>
      <radialGradient id="dSun"><stop offset="0" stop-color="#fff8d0"/><stop offset=".3" stop-color="#ffe07a" stop-opacity=".8"/><stop offset="1" stop-color="#ffb03a" stop-opacity="0"/></radialGradient>
      <filter id="dHeat"><feTurbulence type="fractalNoise" baseFrequency="0.01 0.06" numOctaves="1" seed="3"><animate attributeName="seed" values="1;30" dur="4s" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" scale="6"/></filter></defs>
    <rect width="1280" height="470" fill="url(#dSky)"/><circle cx="640" cy="120" r="160" fill="url(#dSun)"/><circle cx="640" cy="120" r="56" fill="#fff4c8"/>
    ${plx(ox => `<g fill="#c8743a" opacity=".55">${[180, 760].map(x => `<path d="M${ox + x} 290 l90 -110 l90 110Z"/><path d="M${ox + x + 150} 290 l50 -60 l50 60Z"/>`).join('')}</g>${dune(ox, 300, 40, '#e8a05a', 1)}`, 360)}
    <g filter="url(#dHeat)">${plx(ox => `${dune(ox, 350, 50, '#d88a42', 3)}<g>${[140, 520, 980].map(x => cactus(ox + x, 330, .8, '#8a5a2a')).join('')}</g>`, 160)}</g>
    ${plx(ox => `${dune(ox, 400, 34, '#b8703a', 5)}<g>${[300, 1000].map(x => cactus(ox + x, 410, 1.3, '#6a4020')).join('')}</g><g fill="#f2e2c8">${[620, 1180].map(x => `<path d="M${ox + x} 404 q10 -8 20 0 q-4 -4 -10 -2Z"/><circle cx="${ox + x + 4}" cy="398" r="5"/>`).join('')}</g>`, 85)}
    <g fill="#ffe8b8">${Array.from({length:50}, (_, i) => `<circle cx="-10" cy="${200 + (i * 41) % 270}" r="${.8 + (i % 3) * .5}" opacity=".7"><animate attributeName="cx" values="-10;1290" dur="${3 + (i % 5)}s" begin="${(i * .23) % 4}s" repeatCount="indefinite"/></circle>`).join('')}</g>
    <g stroke="#fff4d8" stroke-width="2" fill="none" opacity=".35" stroke-linecap="round">${Array.from({length:6}, (_, i) => `<path d="M0 ${260 + i * 34} q40 -10 80 0 t80 0"><animateTransform attributeName="transform" type="translate" values="-200 0;1400 0" dur="${4 + i}s" begin="${i * .7}s" repeatCount="indefinite"/></path>`).join('')}</g>`;
  },
};
const BIOME_FLOOR = {night:'', forest:'bf-forest', mountain:'bf-mountain', desert:'bf-desert'};
function setBiomeBg(key){
  const w = $('#wall'); if(!w) return;
  const k = BIOME_BG[key] ? key : 'night';
  if(w.dataset.biome === k && w.querySelector('.abg')) return;
  w.dataset.biome = k;
  w.innerHTML = `<svg class="abg" viewBox="0 0 1280 470" preserveAspectRatio="xMidYMid slice">${BIOME_BG[k]()}</svg>`;
  const f = $('#floor'); if(f){ Object.values(BIOME_FLOOR).forEach(c => c && f.classList.remove(c)); if(BIOME_FLOOR[k]) f.classList.add(BIOME_FLOOR[k]); }
}
