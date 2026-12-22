/* ===== 22.12.: Rahmen fuer Siege mit hohem Punktefaktor: Hellforged (Abyssal, x2.5) und Eternal Throne (Eternal, x3.5) =====
   Freischaltung ueber die Achievements aby_win / et_win (Feld ach), nicht ueber das Level. Gleiche Masse wie die anderen Rahmen (Innen-r 34, viewBox -12 -14 124 124).
   Bewegung nur transform/opacity; bewegte Teile liegen in verschobenen Gruppen (Ursprung 0 0). */
Object.assign(COSM_FRAMES, {
  abyssal:{name:'Hellforged', tier:'Abyssal', lvl:0, ach:'aby_win', g:['#a03028', '#4a1018', '#1a060c'], hi:'#ff9a6a', lo:'#0e0206', acc:'#ff5a1a'},
  eternal:{name:'Eternal Throne', tier:'Eternal', lvl:0, ach:'et_win', g:['#fff2b0', '#e8a830', '#7a4208'], hi:'#fff8d8', lo:'#12062c', acc:'#c08aff'}
});
const cfG = (x, y, rot, cls, inner, st = '') => `<g transform="translate(${czF(x)} ${czF(y)}) rotate(${czF(rot)})"><g class="${cls}"${st ? ` style="${st}"` : ''}>${inner}</g></g>`;
const cfHalo = (id, c) => `<radialGradient id="${id}"><stop offset=".55" stop-color="${c}" stop-opacity="0"/><stop offset=".74" stop-color="${c}" stop-opacity=".9"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const cfRing = (r, col, w, x = '') => `<circle cx="50" cy="50" r="${r}" fill="none" stroke="${col}" stroke-width="${w}"${x ? ' ' + x : ''}/>`;
/* Flammenkranz: hinten hohe dunkle Zungen mit Kontur, davor kurze helle; Fuss bei y=4 (vom Ring verdeckt). lay = [Winkel, Hoehe, Neigung] */
const cfTongue = (a, h, k, f, o, d) => { const [x, y] = czPol(50, 50, 43, a), w = 7.4;
  return cfG(x, y, a + 90, 'cf-fl', `<path transform="scale(${k || 1} 1)" d="M${-w} 4C-9.4 ${czF(-h * .42)} -2.4 ${czF(-h * .46)} .2 ${czF(-h * .62)}C2.4 ${czF(-h * .74)} 4.4 ${czF(-h * .86)} 5.4 ${czF(-h * 1.04)}C8 ${czF(-h * .66)} 9.6 ${czF(-h * .3)} ${w} 4Z" fill="${f}"${o ? ` stroke="${CZ_O}" stroke-width="1.7" stroke-linejoin="round"` : ''}/>`, `animation-delay:-${czF(d)}s`); };
const cfFire = (A, hs, c1, c2) => { let b = '', f = ''; const m = (A[0] + A[A.length - 1]) / 2;
  A.forEach((a, i) => { const k = a < m ? -1 : a > m ? 1 : 0, h = hs[i % hs.length]; b += cfTongue(a, h, k, c1, 1, i * .37); f += cfTongue(a, h * .56, k, c2, 0, i * .37 + .2); }); return b + f; };
const cfHorn = (sg, fill, line, d, rid) => `<g transform="translate(50 0) scale(${sg} 1)"><path d="${d}" fill="${fill}" stroke="${CZ_O}" stroke-width="1.8" stroke-linejoin="round"/>${czL(rid, line, 1, .6)}</g>`;
function cfAbyssal(u, n){
  const fl = cfFire(Array.from({length:15}, (_, i) => -22 + i * 16), [15, 11, 13.4, 10], '#c4200f', '#ff9a2c');
  let ck = ''; for(let k = 0; k < 8; k++){ const p = []; for(let i = 0; i < 6; i++) p.push(czPol(50, 50, 39.5 + [-2.6, 1.4, -1, 2.6, -.6, 2][(i + k) % 6], k * 45 + 9 + i * 5.6)); const d = 'M' + p.map(q => `${czF(q[0])} ${czF(q[1])}`).join('L');
    ck += `<g class="cf-lava" style="animation-delay:-${czF(k * .55)}s">${czL(d, '#ff4a14', 2.2)}${czL(d, '#ffd68a', .9)}</g>`; }
  const pen = []; for(let i = 0; i < 5; i++) pen.push(czPol(0, 0, 5.2, 90 + i * 144)); const pd = 'M' + pen.map(q => `${czF(q[0])} ${czF(q[1])}`).join('L') + 'Z';
  const horn = 'M12.6 11.6C20 10.6 27.6 4.6 28 -10.6C37 .6 36.4 16.4 24.6 21.6Z';
  return {defs:cfHalo(u + 'hb', '#ff4a14') + czLG(u + 'hn', '#f0cfa0', '#2c1420') ,
    back:cfG(50, 50, 0, 'cf-halo', `<circle r="58" fill="url(#${u}hb)"/>`) + fl + [1, -1].map(s => cfHorn(s, `url(#${u}hn)`, '#1a0a10', horn, 'M18 10.8Q23 13.6 28.6 18.4M22.6 7.6Q28 10 33 13.4M26 2.6Q30.4 5 34.6 7')).join(''),   // Hoerner hinter dem Ring: der Ring verdeckt den Ansatz
    ring:cfRing(39.5, CZ_O, 13) + cfRing(39.5, `url(#${u}rg)`, 8.6) + ck + cfRing(43, '#ff9a6a', .9, 'opacity=".5"') + cfRing(36.2, '#0e0206', 1.6, 'opacity=".7"') + cfRing(35.6, CZ_O, 1.6) + cfRing(44.2, CZ_O, 1.6) + czGl('M22.6 27.4A35 35 0 0 1 37.6 16.6', .2, 1.2),
    front:cfG(50, 8.6, 0, 'cf-med', `<circle r="8" fill="#2a060a" stroke="${CZ_O}" stroke-width="2"/><circle r="6.5" fill="none" stroke="#c83020" stroke-width="1.1"/><g class="cf-lava"><path d="${pd}" fill="none" stroke="#ff5a1a" stroke-width="1.7" stroke-linejoin="round"/><path d="${pd}" fill="none" stroke="#ffe0a0" stroke-width=".6" stroke-linejoin="round"/></g>`)
      + (n ? '' : czP('M50 83.6L56.8 91.8L50 100L43.2 91.8Z', '#e8281a', 1.8) + `<path d="M50 83.6L56.8 91.8H50Z" fill="#ff9a6a" opacity=".6"/><circle class="cz-gem" cx="50" cy="91.8" r="1.9" fill="#ffe0b0"/>`)
      + [[4, 60, 0], [97, 64, 1.1], [14, 82, 2], [86, 84, 2.9], [-1, 40, 3.4], [101, 38, .5]].map(([x, y, d]) => cfG(x, y, 0, 'cf-em', '<circle r="1.2" fill="#ffc060"/>', `animation-delay:-${d}s`)).join('')};
}
function cfEternal(u, n){
  const fl = cfFire(Array.from({length:13}, (_, i) => -6 + i * 16), [14.4, 10.4, 12.6, 9.6], '#5a1ec4', '#e05ad0');
  let st = ''; for(let i = 0; i < 26; i++){ const [x, y] = czPol(0, 0, 36.8 + (i * 7 % 6) * 1.05, i * 13.85); st += i % 4 ? `<circle cx="${czF(x)}" cy="${czF(y)}" r="${i % 3 ? .55 : .8}" fill="#fff" opacity="${i % 3 ? .75 : 1}"/>` : `<g transform="translate(${czF(x)} ${czF(y)})"><path class="cf-tw" style="animation-delay:-${czF(i * .31)}s" d="${czStar(0, 0, 2.7, .55, 4)}" fill="${i % 8 ? '#ffe6a0' : '#fff'}"/></g>`; }
  const horn = 'M12.8 10.4C19.6 9.6 27 3.4 26.4 -11.4C37.4 -1.4 37 14.8 24.6 21Z', wing = 'M30.6 24.6C38 22.6 45.6 15.4 46.4 3.6C52.4 15.4 48.6 30 36.6 34.6Z';
  const pl = (a, x) => { const [px, py] = czPol(0, 0, 52.4, a); return `<g transform="translate(${czF(px)} ${czF(py)})">${x}</g>`; };
  return {defs:cfHalo(u + 'eb', '#a050ff') + czRG(u + 'p1', '#ffd0f0', '#c02a90', .35, .3, .8) + czRG(u + 'p2', '#d8f4ff', '#2a6ad8', .35, .3, .8) + czLG(u + 'eh', '#fff6c0', '#a85e10') + `<linearGradient id="${u}nb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1e3ab8"/><stop offset=".35" stop-color="#3a1690"/><stop offset=".62" stop-color="#8a24b0"/><stop offset="1" stop-color="#e0409a"/></linearGradient><linearGradient id="${u}nc" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a8af0"/><stop offset=".4" stop-color="#3a8af0" stop-opacity="0"/><stop offset=".75" stop-color="#7a2af0" stop-opacity="0"/><stop offset="1" stop-color="#a03aff"/></linearGradient>`,
    back:cfG(50, 50, 0, 'cf-halo', `<circle r="59" fill="url(#${u}eb)"/>`) + fl
      + cfG(50, 50, 0, 'cf-orb', pl(14, `<ellipse rx="5.4" ry="1.5" fill="none" stroke="#ffe08a" stroke-width="1.1" transform="rotate(-20)"/><circle r="3" fill="url(#${u}p1)" stroke="${CZ_O}" stroke-width="1.1"/>`) + pl(194, `<circle r="2.4" fill="url(#${u}p2)" stroke="${CZ_O}" stroke-width="1.1"/>`)) + [1, -1].map(s => cfHorn(s, `url(#${u}eh)`, '#7a4208', wing, 'M37 24.6Q40.6 26 44.4 27.4M42 19Q45.4 20 48.6 20.4') + cfHorn(s, `url(#${u}eh)`, '#7a4208', horn, 'M18 9.8Q23 12.4 28.4 17.4M22.4 6.6Q27.6 8.8 32.6 12M25.4 1.4Q29.6 3.4 34 5.4')).join(''),
    ring:cfRing(39.5, CZ_O, 14.4) + cfRing(39.5, '#1a0a48', 9)
      + cfG(50, 50, 0, 'cf-neb', `<circle r="39.5" fill="none" stroke="url(#${u}nb)" stroke-width="8.6"/><g opacity=".55"><circle r="39.5" fill="none" stroke="url(#${u}nc)" stroke-width="8.6"/></g>${st}`)
      + cfRing(44.2, `url(#${u}rg)`, 2.6) + cfRing(35, `url(#${u}rg)`, 2) + cfRing(42.6, CZ_O, .9, 'opacity=".8"') + cfRing(36.3, CZ_O, .9, 'opacity=".8"')
      + `<g class="cz-sheen cz-sheen-g"><circle cx="50" cy="50" r="44.2" fill="none"/>${cfRing(44.2, '#fff', 1.7, 'stroke-dasharray="24 300" stroke-linecap="round" opacity=".75"')}</g>`,
    front:cfG(50, 7.4, 0, 'cf-med', `<path d="${czStar(0, 0, 10.8, 6.4, 8)}" fill="url(#${u}rg)" stroke="${CZ_O}" stroke-width="1.7" stroke-linejoin="round"/><circle r="4.3" fill="#3a1290" stroke="${CZ_O}" stroke-width="1.4"/><path class="cf-tw2" d="${czStar(0, 0, 3.7, .9, 4)}" fill="#fff"/>`)
      + (n ? '' : czP('M50 82.6L57.4 91.6L50 100.6L42.6 91.6Z', `url(#${u}rg)`, 1.7) + czP('M50 86.6L54.2 91.6L50 96.6L45.8 91.6Z', '#9a4aff', 1.1) + `<circle class="cz-gem" cx="50" cy="91.6" r="1.5" fill="#fff"/>`)
      + [[2, 74, 0], [98, 72, 1.6], [-6, 48, 2.6], [106, 50, .7]].map(([x, y, d]) => cfG(x, y, 0, 'cf-em', `<path d="${czStar(0, 0, 2.6, .6, 4)}" fill="#ffe6b0"/>`, `animation-delay:-${d}s`)).join('')};
}
const CF_DRAW = {abyssal:cfAbyssal, eternal:cfEternal};
{ const _f = cosmFrame; cosmFrame = function(tier, stars = 0, size = 120, opts = {}){
    if(!CF_DRAW[tier]) return _f.apply(this, arguments);
    const u = czU(), n = Math.max(0, Math.min(5, stars | 0)), P = CF_DRAW[tier](u, n);
    return `<svg class="cz-frame" viewBox="-12 -14 124 124" width="${size}" height="${size}" style="overflow:visible"><defs><clipPath id="${u}cp"><circle cx="50" cy="50" r="34"/></clipPath>${czFrameGrad(u, tier)}${P.defs}</defs>${P.back}${opts.inner ? `<g clip-path="url(#${u}cp)">${opts.inner}</g>` : ''}${P.ring}${P.front}${n ? czStars(n, CZ_STAR_ANG[n - 1].map(d => czPol(50, 50, 49, d))) : ''}</svg>`; }; }
{ const st = document.createElement('style'); st.textContent = `
[class^="cf-"]{transform-origin:0 0}
.cf-fl{animation:cfFl 1.9s ease-in-out infinite}.cf-lava{animation:cfLava 3.2s ease-in-out infinite}.cf-halo{animation:cfHalo 4.2s ease-in-out infinite}
.cf-em{animation:cfEm 3.8s linear infinite}.cf-neb{animation:cfTurn 48s linear infinite}.cf-orb{animation:cfTurn 34s linear infinite}
.cf-tw{animation:cfTw 3.4s ease-in-out infinite}.cf-tw2{animation:cfTw2 3.6s ease-in-out infinite}
@keyframes cfFl{0%,100%{transform:scale(1,.9) skewX(-3deg)}35%{transform:scale(.95,1.12) skewX(3deg)}65%{transform:scale(1.03,.97) skewX(-1deg)}}
@keyframes cfLava{0%,100%{opacity:.55}50%{opacity:1}}
@keyframes cfHalo{0%,100%{opacity:.2;transform:scale(.95)}50%{opacity:.42;transform:scale(1.02)}}
@keyframes cfEm{0%{transform:translateY(3px) scale(.6);opacity:0}20%{opacity:.95}70%{opacity:.6}100%{transform:translateY(-17px) scale(.7);opacity:0}}
@keyframes cfTurn{to{transform:rotate(360deg)}}
@keyframes cfTw{0%,100%{transform:scale(.45);opacity:.4}50%{transform:scale(1);opacity:1}}
@keyframes cfTw2{0%,100%{transform:scale(.7);opacity:.8}50%{transform:scale(1.1);opacity:1}}
@media (prefers-reduced-motion:reduce){[class^="cf-"]{animation:none!important}}
`; document.head.appendChild(st); }
