/* ===== The Scarab Derby (Wueste, pro Held, 01.01.2027, Grafiker): Szene, Optionsbilder, Kaeferkarten =====
   Regeln: ev_derby.js. Rennen und Auswahl-Animationen: ev_derby_fx.js. Entwurf: tools/entwurf_events/derby_dc.js. Braucht EVART.
   Zustand (nur gelesen): S.event.db = {lanes, full, bets:[{h, k, gold | gem}], fed:[{h, k}], win}. Bewegung nur transform/opacity.
   DERBY.pickHTML(ev, h, 'bet' | 'feed')  Kaeferkarten, Knoepfe .db-card[data-v]
   DERBY.sync(ev)                         gleicht satte Kaefer und Tafel in der stehenden Szene ab (laeuft ueber EV2.derby.overlay von selbst)
   DERBY.rig(svg-Gruppe)                  bewegliche Figur fuer ev_derby_fx.js: set({feet, bx, by, a, hd, jaw, sx, sy, eye, ant}) */
(() => {
if(typeof EVART === 'undefined' || typeof EVBG2 === 'undefined') return;
const {mk, OL, f, crv, poly, P, L, EL, RC, G, at} = EVART, {sin, cos, PI, hypot, atan2, acos, min, max} = Math;
let css = `
.db-ant{animation:dbAnt 2.5s ease-in-out infinite}@keyframes dbAnt{0%,40%,70%,100%{transform:rotate(0)}10%{transform:rotate(-13deg)}18%{transform:rotate(7deg)}26%{transform:rotate(-9deg)}50%{transform:rotate(10deg)}58%{transform:rotate(-4deg)}}
.db-br{animation:dbBr 2.5s ease-in-out infinite}@keyframes dbBr{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}
.db-hd{animation:dbHd 2.5s ease-in-out infinite}@keyframes dbHd{0%,100%{transform:rotate(0)}30%{transform:rotate(6deg)}55%{transform:rotate(-4deg)}}
.db-lid{animation:dbLid 5s linear infinite}@keyframes dbLid{0%,91%,97%,100%{opacity:0}92%,96%{opacity:1}}
.db-flag{animation:dbFlag 1.25s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 0}@keyframes dbFlag{0%,100%{transform:skewX(-9deg) scaleY(1)}50%{transform:skewX(11deg) scaleY(.93)}}
.db-wave{animation:dbWave 1.25s ease-in-out infinite;transform-box:fill-box;transform-origin:0 50%}@keyframes dbWave{0%,100%{transform:skewY(-5deg) scaleX(1)}50%{transform:skewY(6deg) scaleX(.94)}}
.db-fan{animation:dbFan 1.25s ease-in-out infinite}@keyframes dbFan{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
.db-ear{animation:dbEar 2.5s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}@keyframes dbEar{0%,60%,76%,100%{transform:rotate(0)}66%{transform:rotate(-12deg)}71%{transform:rotate(6deg)}}
.db-beck{animation:dbBeck 1.25s ease-in-out infinite}@keyframes dbBeck{0%,100%{transform:rotate(-12deg)}50%{transform:rotate(16deg)}}
.db-chalk{animation:dbChalk 2.5s ease-in-out infinite}@keyframes dbChalk{0%,45%,100%{transform:translate(0,0)}10%{transform:translate(4px,-5px)}20%{transform:translate(-3px,3px)}30%{transform:translate(5px,-2px)}}
.db-nod{animation:dbNod 2.5s ease-in-out infinite}@keyframes dbNod{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(3deg)}}
.db-dust{animation:dbDust 1.25s ease-out infinite}@keyframes dbDust{0%{transform:translate(0,0) scale(.3);opacity:0}20%{opacity:.85}100%{transform:translate(-34px,-16px) scale(1.25);opacity:0}}
.db-z{animation:dbZ 2.5s ease-out infinite}@keyframes dbZ{0%{transform:translate(0,0) scale(.4);opacity:0}20%{opacity:1}100%{transform:translate(20px,-46px) scale(1.15);opacity:0}}
.db-snore{animation:dbSn 2.5s ease-in-out infinite}@keyframes dbSn{0%,100%{transform:scale(1)}50%{transform:scale(1.025,1.06)}}
`;
/* Beine: Huefte -> Knie -> Fuss, Winkel gerechnet; bend je Bein fest, das Knie kippt nie um */
const HIP = [[42, -40, 1, 72, 25, 37], [4, -38, -1, -6, 21, 30], [-34, -40, -1, -70, 27, 39]];   // x, y, bend, Fuss x, Oberschenkel, Schiene
const solve = (x, y, b, A, B) => { const d = min(hypot(x, y), A + B - .5), q = atan2(y, x), c = acos(max(-1, min(1, (A * A + d * d - B * B) / (2 * A * d)))), t1 = q - b * c, ex = cos(t1) * A, ey = sin(t1) * A, h = hypot(x, y), t2 = atan2(y * d / h - ey, x * d / h - ex); return [t1 * 180 / PI, (t2 - t1) * 180 / PI]; };
const norm = (v, r) => { while(v - r > 180) v -= 360; while(v - r < -180) v += 360; return v; };
const legKeys = (n, i, keys) => { const [hx, hy, b] = HIP[i]; let a = '', c = '', p = null; keys.forEach(([t, fx, fy]) => { let [u, v] = solve(fx - hx, fy - hy, b, HIP[i][4], HIP[i][5]); if(p){ u = norm(u, p[0]); v = norm(v, p[1]); } else v = norm(v, 0); p = [u, v]; a += `${f(t)}%{transform:rotate(${f(u)}deg)}`; c += `${f(t)}%{transform:rotate(${f(v)}deg)}`; }); css += `@keyframes ${n}a{${a}}@keyframes ${n}b{${c}}\n`; };
{ const h = HIP[0][3]; legKeys('dbS0', 0, [[0, h, 0], [8, h + 12, -13], [14, h + 16, 0], [26, h - 16, 0], [34, h + 12, -13], [40, h + 16, 0], [52, h - 16, 0], [62, h, -6], [68, h, 0], [100, h, 0]]); }   // scharren
const KN = { // Name, Farben hell/mittel/dunkel/Kontrast, Nummer
  ruby:{n:'Ruby', no:1, c:['#ff8a70', '#e03440', '#8c1430', '#ffc45a']}, jade:{n:'Jade', no:2, c:['#8cf0a8', '#2cb06c', '#12603e', '#fff0a8']},
  lapis:{n:'Lapis', no:3, c:['#8cc0ff', '#2f6ce0', '#18347e', '#ffd860']}, amber:{n:'Amber', no:4, c:['#ffe27a', '#f0a020', '#96540e', '#7a2c50']}};
const SHELL = { ruby:'M28 -28C32 -74 0 -92 -34 -84C-64 -76 -86 -50 -84 -27C-60 -18 0 -18 28 -28Z', jade:'M28 -28C36 -78 4 -94 -26 -91C-62 -87 -86 -58 -82 -27C-60 -17 0 -17 28 -28Z', lapis:'M30 -28C32 -62 4 -75 -30 -73C-68 -71 -106 -48 -110 -25C-70 -16 0 -18 30 -28Z', amber:'M28 -28C34 -68 20 -86 0 -84C-8 -98 -30 -98 -38 -86C-54 -88 -66 -76 -68 -64C-82 -60 -90 -42 -86 -27C-60 -17 0 -17 28 -28Z' };
let uid = 0;
const ZZ = [0, .83, 1.66].map(d => `<g transform="translate(92 -84)"><g class="db-z" style="animation-delay:-${d}s"><path d="M-7 -8H7L-7 8H7" fill="none" stroke="${OL}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-7 -8H7L-7 8H7" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></g></g>`).join('');
/* satt: Panzer waechst um FAT, der Bauch quillt mit */
const FAT = [1.2, 1.44], belly = (sx, sy) => `translate(-8 -24) scale(${(1 + (sx - 1) * .55).toFixed(3)} ${(1 + (sy - 1) * .9).toFixed(3)}) translate(8 24)`;
/* o: scrape (Vorderbein scharrt), fat (satt, schlaeft), still (fuer Karten), id (feste Verlaufs-Kennung), rig (Gelenke fuer DERBY.rig) */
function beetle(k, o = {}){ const V = KN[k], c = V.c, id = o.id || 'bt' + (++uid) + '_', sh = SHELL[k], lag = {ruby:0, jade:.6, lapis:1.3, amber:1.9}[k]; let g = '';
  const gr = `<defs><linearGradient id="${id}a" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset=".45" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient><clipPath id="${id}c"><path d="${sh}"/></clipPath></defs>`, F = `url(#${id}a)`;
  const leg = (i, far) => { const [hx, hy, b, fx, A, B] = HIP[i], dx = far ? 8 : 0, [u, v] = o.fat ? solve([46, -34, -50][i], 26, b, A, B) : solve(fx - hx, -hy, b, A, B), col = far ? c[2] : c[1], sc = o.scrape && i === 0 && !far;
    const an = w => sc ? `style="animation:dbS0${w} 2.5s ease-in-out infinite;animation-delay:-${lag}s"` : '';
    const seg = (l, w0, w1, col) => `<path d="M0 ${-w0 / 2}L${l} ${-w1 / 2}Q${l + w1 * .6} 0 ${l} ${w1 / 2}L0 ${w0 / 2}Q${-w0 * .6} 0 0 ${-w0 / 2}Z" fill="${col}" stroke="${OL}" stroke-width="3.2" stroke-linejoin="round"/>`;
    return `<g${o.rig ? ' class="r-l"' : ''} transform="translate(${hx + dx} ${hy})"><g ${an('a')} transform="rotate(${f(u)})">${seg(A, 12, 9, col)}<g transform="translate(${A} 0)"><g ${an('b')} transform="rotate(${f(v)})">${L(`M14 ${-4 * b}l3 ${-6 * b}M24 ${-3 * b}l3 ${-6 * b}`, OL, 3)}${seg(B - 6, 8.5, 5, col)}${L(`M${B - 5} 0L${B} 0M${B - 1} 0l3 4M${B - 1} 0l3 -4`, OL, 3.4)}</g></g></g></g>`; };
  const body = () => { let s = P('M-78 -30C-70 -10 -40 -7 -8 -7C22 -7 50 -10 62 -24L40 -40H-60Z', c[2], 3.4) + L('M-46 -12V-24M-22 -9V-22M4 -9V-22M28 -12V-24', OL, 2.4, .6); return s; };
  const spikes = k === 'ruby' ? P('M-66 -64L-74 -86L-50 -76ZM-44 -78L-46 -104L-24 -86ZM-18 -85L-12 -109L4 -80Z', c[3], 3.4) : '';
  const pat = { ruby:L('M26 -40C10 -66 -30 -72 -80 -40M24 -32C4 -48 -36 -50 -84 -30', c[2], 3.4, .75), jade:L('M28 -44C16 -84 -34 -96 -76 -52M26 -36C8 -62 -36 -72 -80 -38M20 -28C0 -44 -36 -48 -80 -28', c[2], 3.4, .6) + P('M-30 -102C-22 -94 -18 -86 -18 -76C-28 -82 -36 -92 -38 -100Z', c[3], 0, '', 'opacity=".0"'),
    lapis:`<path d="M30 -46C4 -66 -56 -64 -108 -30L-104 -24C-56 -52 2 -54 30 -38Z" fill="${c[3]}"/>` + L('M28 -33C0 -44 -60 -42 -104 -22', c[2], 3.2, .8) + L('M20 -62C-10 -72 -50 -68 -84 -50', c[2], 3, .5), amber:[[-4, -68, 9], [-26, -78, 9], [-46, -68, 8], [-66, -50, 8], [12, -50, 7], [-52, -40, 6], [-74, -34, 6], [2, -34, 6]].map(q => EL(q[0], q[1], q[2], q[2] * .9, c[3], 2.4) + EL(q[0] - q[2] * .25, q[1] - q[2] * .3, q[2] * .3, q[2] * .22, '#fff', 0, '', 'opacity=".4"')).join('') }[k];
  const hi = { ruby:'M-62 -66Q-48 -78 -30 -80', jade:'M-62 -68Q-49 -81 -28 -84', lapis:'M-82 -54Q-60 -66 -34 -67', amber:'M-60 -70Q-54 -79 -46 -80' }[k], ny = k === 'jade' ? -56 : k === 'lapis' ? -47 : -54;
  const num = `<g transform="translate(-25 ${ny})">${EL(0, 0, 17, 17, '#fff6dc', 3.2)}<text x="0" y="8.6" font-family="'Lilita One',sans-serif" font-size="25" text-anchor="middle" fill="${c[2]}">${V.no}</text></g>`;
  const shell = (o.rig ? '<g class="r-s"><g>' : o.fat ? `<g class="db-snore" style="transform-origin:-28px -18px"><g transform="translate(-28 -18) scale(${FAT[0]} ${FAT[1]}) translate(28 18)">` : '<g><g>') + spikes + P(sh, F, 0) + `<g clip-path="url(#${id}c)">${pat}<path d="M-120 -30C-60 -14 0 -14 40 -32V0H-120Z" fill="${OL}" opacity=".22"/>${L(hi, '#fff', 5, .38)}</g>` + P(sh, 'none', 4) + num + '</g></g>';
  const pro = P('M20 -26C14 -60 26 -78 42 -74C60 -69 68 -46 62 -25Q42 -16 20 -26Z', F, 3.8) + P('M20 -26C14 -60 26 -78 42 -74L46 -72C32 -72 25 -52 30 -23Z', c[3], 3) + L('M50 -62Q56 -54 57 -44', '#fff', 3.4, .35);
  const ant = s => `<g transform="translate(${80 + s * -5} -49)"><g class="${o.rig ? 'r-a' : o.still || o.ruhig && (s || o.scrape || o.fat) ? '' : 'db-ant'}" style="animation-delay:-${f(lag + (s ? .35 : 0))}s">${L('M0 0C4 -12 12 -18 21 -19', OL, 6.4)}${L('M0 0C4 -12 12 -18 21 -19', s ? c[2] : c[1], 2.6)}${P('M19 -24L34 -30L32 -24L36 -20L31 -17L34 -11L19 -14Z', c[3], 2.8)}</g></g>`;
  const orn = { ruby:P('M70 -49C76 -74 92 -92 114 -96C106 -82 104 -62 92 -42Z', F, 3.6) + L('M79 -56Q84 -72 97 -84', '#fff', 2.8, .35), jade:P('M58 -50C54 -66 60 -74 66 -76C66 -70 68 -68 71 -68C72 -74 76 -78 82 -78C80 -68 80 -58 76 -50Z', c[3], 3.2), lapis:P('M86 -36C98 -50 114 -52 122 -44C114 -44 110 -41 108 -37C113 -37 116 -34 117 -30C108 -33 98 -30 90 -25Z', c[2], 3.4), amber:P('M82 -47L104 -54L99 -44L113 -41L102 -35L114 -28L100 -27L106 -18L82 -21Z', c[1], 3.4) }[k];
  const shut = L('M69 -37Q75 -31 82 -37', OL, 3.4), open = EL(76, -39, 7.5, 8.2, '#fffbe8', 3) + EL(78.5, -38.5, 3.6, 4.6, '#1a0c14') + EL(77.4, -40.6, 1.3, 1.3, '#fff') + L('M67 -49L82 -46', OL, 3.4) + (o.still || o.rig || o.scrape ? '' : `<path class="db-lid" style="animation-delay:-${lag}s" d="M68 -39A7.5 8.2 0 0 1 84 -39A7.5 8.2 0 0 1 68 -39Z" fill="${c[1]}" stroke="${OL}" stroke-width="3" opacity="0"/>`), half = EL(76, -39, 7.5, 8.2, '#fffbe8', 3) + EL(78, -36.5, 3.6, 3.8, '#1a0c14') + P('M68 -38A7.5 8.2 0 0 1 84 -38Z', c[1], 3) + L('M67 -45L83 -48', OL, 3.2);
  const eye = o.rig ? `<g class="r-eo">${open}</g><g class="r-ec" display="none">${shut}</g><g class="r-eh" display="none">${L('M68.5 -35Q76 -47 83.5 -36', OL, 3.8)}</g><g class="r-ed" display="none">${half}</g>` : o.fat ? shut : open;
  const mouth = o.rig ? `<g class="r-mo" display="none">${P('M73 -27L93 -31L91 -17Q82 -11 74 -18Z', '#4a0c1c', 3)}<g transform="translate(73 -24)"><g class="r-jw">${P('M-3 -2Q10 4 20 -2L23 3Q12 14 -2 8Z', c[2], 3.2)}</g></g></g>` : '';
  const head = `<g transform="translate(58 -34)"><g class="${o.rig ? 'r-h' : o.still || o.fat ? '' : 'db-hd'}" style="animation-delay:-${lag}s"><g transform="translate(-58 34)">` + (k === 'lapis' || k === 'amber' ? orn : '') + ant(1) + mouth + P('M54 -25C52 -46 62 -58 76 -54C90 -50 96 -36 92 -27C84 -18 62 -16 54 -25Z', F, 3.8) + (k === 'ruby' || k === 'jade' ? orn : '') + eye + L(o.fat && !o.rig ? 'M76 -25Q84 -23 89 -28' : 'M76 -25Q84 -21 90 -28', OL, 3) + ant(0) + '</g></g></g>';
  g += leg(0, 1) + leg(1, 1) + leg(2, 1);
  const lift = x => `<g transform="translate(0 -15)">${x}</g>`;
  if(o.rig) return gr + `${g}<g class="r-b">${lift(`<g class="r-u">${body()}</g>`)}</g>${leg(0) + leg(1) + leg(2)}<g class="r-b">${lift(shell + pro + head)}</g>`;
  return gr + `<g ${o.fat ? 'transform="translate(0 13)"' : ''}>${g}<g class="${o.still || o.fat ? '' : 'db-br'}" style="animation-delay:-${f(lag)}s">${lift(o.fat ? G(body(), belly(...FAT)) : body())}${leg(0) + leg(1) + leg(2)}${lift(shell + pro + head)}</g></g>` + (o.fat ? ZZ : ''); }
/* Gelenke: Fuesse sind Bodenpunkte (x, y unter der Figur), Huefte folgt dem Koerper, das Knie bleibt auf seiner Seite */
const REST = [0, 1, 2, 3, 4, 5].map(l => [HIP[l % 3][3] + (l < 3 ? 8 : 0), 0]), NAP = [0, 1, 2, 3, 4, 5].map(l => [HIP[l % 3][0] + [46, -34, -50][l % 3] + (l < 3 ? 8 : 0), 0]);
function rig(g){ const q = c => [...g.querySelectorAll('.' + c)], LG = q('r-l').map(e => [e, e.firstElementChild, e.firstElementChild.lastElementChild.firstElementChild]), B = q('r-b'), sh = q('r-s')[0], ub = q('r-u')[0], hd = q('r-h')[0], an = q('r-a'), mo = q('r-mo')[0], jw = q('r-jw')[0], E = {o:q('r-eo')[0], c:q('r-ec')[0], h:q('r-eh')[0], d:q('r-ed')[0]}; let eye = 'o', mOn = false;
  const T = (e, v) => e.setAttribute('transform', v);
  return {set(p){ const a = p.a || 0, r = a * PI / 180, bx = p.bx || 0, by = p.by || 0, F = p.feet || REST, tb = `translate(${f(bx)} ${f(by)}) rotate(${f(a)} 0 -45)`; T(B[0], tb); T(B[1], tb);
    LG.forEach((e, l) => { const i = l % 3, h = HIP[i], X = h[0] + (l < 3 ? 8 : 0), Y = h[1] + 45, hx = X * cos(r) - Y * sin(r) + bx, hy = X * sin(r) + Y * cos(r) - 45 + by, [u, v] = solve(F[l][0] - hx, F[l][1] - hy, h[2], h[4], h[5]); T(e[0], `translate(${f(hx)} ${f(hy)})`); T(e[1], `rotate(${f(u)})`); T(e[2], `rotate(${f(v)})`); });
    T(sh, `translate(-28 -18) scale(${(p.sx || 1).toFixed(3)} ${(p.sy || 1).toFixed(3)}) translate(28 18)`); T(ub, belly(p.sx || 1, p.sy || 1)); T(hd, `rotate(${f(p.hd || 0)})`); T(an[0], `rotate(${f((p.ant || [0, 0])[1])})`); T(an[1], `rotate(${f((p.ant || [0, 0])[0])})`);
    const m = p.jaw > .03; if(m !== mOn){ mOn = m; mo.setAttribute('display', m ? 'inline' : 'none'); } if(m) T(jw, `rotate(${f(p.jaw * 30)})`);
    const y = p.eye || 'o'; if(y !== eye){ E[eye].setAttribute('display', 'none'); E[y].setAttribute('display', 'inline'); eye = y; } }}; }
/* Kaefer als Kartenbild */
const PORT = {}, portrait = (k, fat) => PORT[k + !!fat] || (PORT[k + !!fat] = `<svg viewBox="-116 -130 244 142" class="db-por"><ellipse cx="0" cy="1" rx="104" ry="9" fill="#000" opacity=".35"/>${beetle(k, {fat, id:`btp${k}${fat ? 1 : 0}_`})}</svg>`);   // feste Kennung: gleiches HTML, kein Neuaufbau bei fremden Aktionen

/* Zuschauer, Ursprung Brust an der Bande */
const fox = (x, y, s, i, c = ['#f4c88a', '#d89452', '#fff4dc']) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})"><g>` + P('M-17 8C-20 -12 -12 -22 0 -22C12 -22 20 -12 17 8Z', c[1], 3) + [-1, 1].map(q => `<g transform="scale(${q} 1)"><g${i === 3 || i === 9 ? ` class="db-ear" style="animation-delay:-${f(i * .7 % 2.5)}s"` : ''}>${P('M4 -42C6 -62 16 -76 26 -82C31 -68 28 -48 18 -34Z', c[0], 3)}${P('M10 -44C12 -58 18 -66 23 -71C25 -60 22 -48 17 -40Z', '#c8745a', 0)}</g></g>`).join('') + P('M-19 -34C-18 -46 -8 -50 0 -50C8 -50 18 -46 19 -34C20 -24 10 -18 0 -9C-10 -18 -20 -24 -19 -34Z', c[0], 3) + P('M-15 -30C-12 -22 -6 -17 0 -10C6 -17 12 -22 15 -30C10 -29 4 -28 0 -34C-4 -28 -10 -29 -15 -30Z', c[2], 0) + EL(-8, -34, 2.6, 3.2, '#1a0c14') + EL(8, -34, 2.6, 3.2, '#1a0c14') + EL(0, -14, 3.4, 2.6, '#1a0c14') + '</g></g>';
const liz = (x, y, s, i, c = ['#8ad05a', '#4a9a44', '#eaf4a8'], hat) => `<g transform="translate(${f(x)} ${f(y)}) scale(${i % 2 ? -s : s} ${s})"><g>` + P('M-16 8C-18 -14 -10 -24 2 -24C12 -24 18 -10 16 8Z', c[1], 3) + P('M-14 -34C-18 -40 -16 -48 -10 -50M-10 -28L-22 -32L-14 -38L-22 -44L-12 -46', c[2], 2.6) + P('M-14 -38C-14 -52 0 -56 10 -50C22 -47 32 -40 31 -33C30 -25 16 -22 4 -21C-8 -20 -14 -28 -14 -38Z', c[0], 3) + L('M30 -33Q18 -28 6 -31', OL, 2.4) + EL(7, -46, 5.6, 5.6, '#fff8d0', 2.6) + EL(9, -46, 2, 3.8, '#1a0c14') + EL(26, -38, 1.1, 1.1, OL) + EL(-4, -34, 2, 2, c[1]) + EL(-8, -40, 1.8, 1.8, c[1]) + (hat ? P('M-14 -50Q2 -60 20 -52L18 -56C14 -70 -6 -70 -8 -57Z', hat, 3) : '') + '</g></g>';
/* Reihe in n versetzten Gruppen: jeder n-te huepft gemeinsam. Eine Ebene je Gruppe statt je Figur (Leistung) */
const reihe = (L, n, b = 0) => Array.from({length:n}, (_, g) => `<g class="db-fan" style="animation-delay:-${f((g / n + b) * 1.25)}s">${L.filter((_, i) => i % n === g).join('')}</g>`).join('');
const pennants = (S, x0, y0, x1, y1, sag, n, cols) => { const q = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)]; let o = '', d = 'M'; for(let i = 0; i <= 20; i++) d += (i ? 'L' : '') + q(i / 20).map(f).join(' '); for(let i = 0; i < n; i += 3){ o += `<g class="db-flag" style="animation-delay:-${f(i * .19 % 1.25)}s">`; for(let j = i; j < min(n, i + 3); j++){ const a = q((j + .5) / n); o += `<g transform="translate(${f(a[0])} ${f(a[1])})">${P('M-11 0H11L0 25Z', cols[j % cols.length], 3)}</g>`; } o += '</g>'; } return o + L(d, OL, 5) + L(d, '#e8d0a0', 1.8); };

/* Buchmacher auf seinem Podest: Kaftan, Umhang, Turban; Ursprung Fuesse Mitte */
function nomad(S){ const {V, H} = S, SK = ['#e0a468', '#c48048', '#8a5028'], ST = ['#f6ead0', '#1f8f8a', '#d8503a', '#f0b43c']; let g = '';
  const stripes = (d, x0, x1, rot = 0) => { const c = S.clip(d); let s = ''; let x = x0, i = 0; while(x < x1){ const w = [15, 8, 13, 6][i % 4]; s += `<rect x="${x}" y="-320" width="${w}" height="420" fill="${ST[i % 4]}"/>`; x += w; i++; } return `<g ${c}><g transform="rotate(${rot})">${s}</g></g>`; };
  /* Umhang hinten, Kaftan, Schuhe */
  g += P('M-38 2C-46 2 -52 -4 -48 -10H-14L-12 2Z', '#8a3a2c', 3.6) + P('M38 2C46 2 52 -4 48 -10H14L12 2Z', '#8a3a2c', 3.6);
  g += P('M-36 -158C-44 -110 -50 -50 -52 -9Q0 4 52 -9C50 -50 44 -110 36 -158Z', V('#fff2d4', '#d8bc8c'), 4) + L('M0 -96V-5M-18 -60L-24 -8M20 -64L26 -8', '#a88858', 2.6, .6) + P('M-43 -104Q0 -92 43 -104L45 -86Q0 -74 -45 -86Z', '#a83838', 3.6) + P('M8 -92L22 -90L30 -52L16 -48Z', '#c84848', 3) + EL(8, -90, 7, 8, '#f0c04a', 3) + P('M-34 -84C-44 -74 -42 -58 -30 -56C-16 -56 -14 -74 -24 -84Z', '#9a6234', 3.4) + L('M-38 -82H-22', '#f0c04a', 3.4);
  /* Umhang: zwei Bahnen ueber den Schultern */
  const cl = 'M-10 -168C-34 -166 -50 -150 -56 -118C-64 -74 -66 -40 -66 -16Q-54 -10 -42 -14C-40 -60 -34 -110 -14 -150Z', cr = 'M10 -168C34 -166 50 -150 56 -118C64 -74 66 -40 66 -16Q54 -10 42 -14C40 -60 34 -110 14 -150Z';
  g += P(cl, ST[0], 0) + stripes(cl, -96, 20, 7) + P(cl, 'none', 4) + P(cr, ST[0], 0) + stripes(cr, -20, 100, -7) + P(cr, 'none', 4);
  /* Hals, Kopf */
  g += P('M-13 -186H13V-162Q0 -152 -13 -162Z', SK[1], 3.4) + P('M-26 -168Q0 -150 26 -168L22 -156Q0 -138 -22 -156Z', '#d8503a', 3.4);
  const face = 'M-27 -222C-30 -198 -24 -178 -2 -174C20 -176 28 -196 26 -222Z';
  g += `<g transform="translate(0 -178)"><g class="db-nod"><g transform="translate(0 178)">` + EL(27, -207, 6, 9, SK[1], 3.2) + P(face, H(SK[2], [.3, SK[1]], SK[0]), 4) + P('M-26 -206C-28 -184 -18 -162 -4 -152C10 -162 26 -182 26 -206C20 -196 14 -192 4 -192H-12C-18 -192 -22 -198 -26 -206Z', '#4a2a20', 3.6) + P('M-17 -188Q-4 -180 11 -189Q8 -176 -4 -175Q-14 -176 -17 -188Z', '#fffbe8', 2.8) + RC(-9, -187, 5, 8, '#f0b93c', 1.4) + L('M-17 -188Q-4 -180 11 -189', OL, 2.6) +
    P('M-24 -196Q-14 -204 -4 -197Q8 -204 20 -197Q10 -190 -3 -192Q-16 -189 -24 -196Z', '#4a2a20', 2.8) + EL(-15, -212, 5, 5.4, '#fffbe8', 2.6) + EL(9, -212, 5, 5.4, '#fffbe8', 2.6) + EL(-16.4, -211.5, 2.4, 3.2, '#1a0c14') + EL(7.6, -211.5, 2.4, 3.2, '#1a0c14') + L('M-22 -221L-9 -219M2 -219L16 -223', '#3a1e18', 4) + P('M-5 -213C-10 -206 -12 -200 -6 -198C-1 -196 5 -198 3 -203C1 -207 0 -210 -1 -213Z', SK[0], 2.8) +
    P('M-34 -222C-42 -252 -20 -270 2 -268C28 -266 40 -248 33 -222C12 -232 -14 -232 -34 -222Z', V('#fff4d8', '#dcc08c'), 4) + L('M-34 -232C-18 -252 10 -258 36 -240M-28 -250C-10 -264 14 -264 32 -252M-8 -232C2 -244 18 -250 34 -246', '#a88858', 3, .85) + P('M-36 -226C-14 -240 14 -240 35 -226L33 -217C12 -229 -12 -229 -34 -217Z', '#1f8f8a', 3.4) + P('M0 -244L8 -236L0 -226L-8 -236Z', '#e8404a', 3) + '</g></g></g>';
  return g; }
const hand = (c = '#d8965a') => P('M-9 4C-12 -6 -8 -14 2 -14C12 -14 14 -4 11 5Z', c, 3.2);

/* Bahnen: Fuss-Hoehe, Groesse, Trennlinien; allein laufen nur drei */
const KEYS = ['ruby', 'jade', 'lapis', 'amber'], X0 = 104, state = ev => (ev || S0() || {}).db || {lanes:KEYS, full:[], bets:[], fed:[]}, S0 = () => { try { return S.event; } catch(x){ return null; } };
const track = n => n > 3 ? {y:[460, 538, 621, 708], s:[.7, .76, .83, .9], ln:[470, 547, 630]} : {y:[486, 588, 704], s:[.76, .84, .92], ln:[497, 600]};
const laneG = (k, i, n, fat) => { const t = track(n), y = t.y[i], s = t.s[i]; return EL(X0, y + 1, 86 * s, 8 * s, '#8a5430', 0, '', 'opacity=".45"') + `<g transform="translate(${X0} ${y}) scale(${s})">${beetle(k, {fat, scrape:!fat && i % 2 === 0, ruhig:1})}</g>` + (fat || i % 2 ? '' : `<g transform="translate(${f(X0 + 46 * s)} ${y - 3})"><g class="db-dust" style="animation-delay:-${i * .31}s">${EL(0, 0, 8, 6, '#fff0c8', 0, '', 'opacity=".85"')}</g></g>`); };
const TX = (x, y, s, t, c = '#fff2d4', e = '') => `<text x="${x}" y="${y}" font-family="'Lilita One',sans-serif" font-size="${s}" text-anchor="middle" fill="${c}" ${e}>${t}</text>`;
/* Tafel: nur Kaefer, die noch laufen */
const oddsG = (db) => { const r = db.lanes.filter(k => !db.full.includes(k)), n = r.length; return !n ? TX(0, 8, 19, 'NO') + TX(0, 32, 19, 'RACE') + L('M-26 46H26', '#ff8a70', 2.6, .8) : r.map((k, i) => { const y = 14 + (i - (n - 1) / 2) * 25, c = KN[k].c; return P(`M-32 ${y + 5}C-34 ${y - 8} -24 ${y - 12} -18 ${y - 11}C-9 ${y - 10} -5 ${y - 3} -6 ${y + 5}Z`, c[1], 2.4) + L(`M-19 ${y - 10}V${y + 4}`, OL, 1.8, .7) + TX(17, y + 6, 18, `1 : ${n}`); }).join(''); };
const sig = db => db.lanes.map(k => k + (db.full.includes(k) ? 1 : 0)).join();
const flagG = () => { let s = ''; for(let r = 0; r < 4; r++) for(let q = 0; q < 6; q++) if((r + q) % 2) s += `M${1188 + q * 12} ${478 + r * 14}h12v14h-12Z`; return L('M1262 712V470', OL, 12) + L('M1262 712V470', '#c88a50', 5.5) + EL(1262, 466, 7, 7, '#f0b43c', 3.4) + `<g class="db-wave" style="transform-origin:100% 50%">${P('M1260 478H1188V534H1260Z', '#fffaf0', 0)}<path d="${s}" fill="#2a1a24"/>${P('M1260 478H1188V534H1260Z', 'none', 4)}</g>`; };
EVBG2.derby = () => { const S = mk(2306), {R, add, V, H, rad, glow} = S, db = state(), nL = db.lanes.length;
  S.sky('#2f9fd8', [.3, '#74cdea'], [.5, '#c8eee4'], '#fdeeb8');
  /* Leistung: alles Stehende wird zuerst gezeichnet und bleibt eine einzige Ebene, das Bewegte (spaet) kommt danach darueber. Zuschauer stecken unten in einem Ausschnitt statt hinter Bank und Bande */
  const wolke = (...a) => S.cloud(...a), still = s => s.replace('ea-drift2', ''), spaet = [], sitz = (y, s) => spaet.push(`<svg x="-20" y="${y - 120}" width="1320" height="120" viewBox="-20 ${y - 120} 1320 120" style="width:1320px;height:120px;overflow:hidden">${s}</svg>`);
  add(glow(640, -10, 420, 260, '#fffbe0', .6), still(wolke(150, 120, 240, 36, '#fff', .8))); spaet.push(wolke(470, 84, 300, 34, '#fff', .6)); add(still(wolke(980, 128, 280, 38, '#fff', .7)));
  const d1 = S.hill(286, 26), d2 = S.hill(322, 18); add(d1.draw('#f2cd8c', 3, '#b88450'));
  /* Zelte und Palmen am Horizont */
  const tent = (x, y, s, a, b) => at(x, y, s, P('M-60 0L-46 -40Q-20 -54 0 -84Q20 -54 46 -40L60 0Z', a, 4) + P('M-30 0L-22 -47Q-8 -60 0 -84Q8 -60 22 -47L30 0Z', b, 3) + P('M-11 0L0 -38L11 0Z', '#5a2a2a', 3) + L('M0 -84V-104', OL, 4.5)), fahne = (x, y, s, a) => at(x, y, s, `<g class="db-wave">${P('M1 -104L24 -98L1 -92Z', a, 2.6)}</g>`);
  add(S.palm(300, 312, 130, 18), S.palm(742, 316, 110, -14), S.palm(1020, 320, 150, -16), tent(400, 322, .9, '#e86a4a', '#fff0d0'), tent(560, 318, .7, '#3a9ad0', '#fff0d0'), tent(872, 322, .95, '#f0b43c', '#fff0d0'), d2.draw(V('#ecc07a', '#dca660'), 3, '#a87444'));
  /* Tribuene links unter Sonnensegel */
  add(RC(-20, 214, 250, 150, V('#b87844', '#8a5430'), 4), L('M-20 250H230M-20 296H230M-20 332H230', '#5a3420', 3, .7), P('M218 130H232V372H218Z', '#8a5430', 4), P('M4 130H16V372H4Z', '#8a5430', 4));
  const FC = [['#f4c88a', '#d89452', '#fff4dc'], ['#e8b0a0', '#b8705c', '#fff0e4'], ['#e8dcc0', '#b89c70', '#fffaf0']], LC = [['#8ad05a', '#4a9a44', '#eaf4a8'], ['#f0a050', '#c06428', '#ffe8a8'], ['#58c0c0', '#2a7e88', '#d8f8e0'], ['#d880c0', '#984a88', '#ffe0f0']];
  sitz(251, reihe([liz(40, 252, .72, 1, LC[1]), fox(88, 252, .68, 2, FC[2]), liz(134, 252, .72, 4, LC[2], '#e0503c'), fox(184, 252, .68, 3, FC[1])], 2)); add(RC(-20, 250, 240, 12, '#d89a5c', 3.4));
  sitz(309, reihe([fox(26, 312, .8, 5, FC[0]), liz(74, 312, .84, 6, LC[0], '#f0b43c'), fox(128, 312, .8, 7, FC[2]), liz(180, 312, .84, 3, LC[3])], 2, .3)); add(RC(-20, 308, 240, 12, '#d89a5c', 3.4));
  { const T = 'M-24 138C60 100 160 96 250 120L240 164Q226 180 212 163Q198 180 184 162Q170 179 155 162Q141 180 126 164Q112 182 97 166Q83 184 68 169Q54 188 39 173Q26 190 10 177Q-4 192 -24 182Z', c = S.clip(T); let s = ''; for(let i = 0; i < 10; i++) s += `<path d="M${-30 + i * 29} 80H${-16 + i * 29}L${-16 + i * 28.6} 200H${-30 + i * 28.6}Z" fill="#e0503c"/>`; add(P(T, '#fff2d4', 0), `<g ${c}>${s}${L('M-24 144C60 106 160 102 250 126', '#fff', 5, .4)}</g>`, P(T, 'none', 4.5)); }
  /* Zuschauer hinter der Bande ueber die ganze Breite */
  spaet.push(fahne(400, 322, .9, '#e86a4a'), fahne(560, 318, .7, '#3a9ad0'), fahne(872, 322, .95, '#f0b43c'));
  { const b = []; let i = 0; for(let x = 262; x < 1040; x += 47){ const y = 372 + i * 7 % 5; b.push(i * 5 % 3 ? fox(x, y, .74, i, FC[i % 3]) : liz(x, y, .8, i, LC[i % 4], i % 4 === 1 ? '#3a7ac0' : 0)); i++; } sitz(361, reihe([fox(20, 374, .86, 2, FC[1]), liz(68, 374, .9, 8, LC[2]), fox(118, 374, .86, 4, FC[0]), liz(168, 374, .9, 5, LC[1], '#8a4ab0'), fox(212, 374, .86, 9, FC[2]), ...b], 4, .1)); }
  /* Rennbahn */
  add(`<rect x="-20" y="384" width="1320" height="346" fill="${V('#f6d898', [.5, '#eec480'], '#dca45e')}"/>`);
  { let m = ''; for(let i = 0; i < 150; i++){ const y = R(404, 716), x = R(0, 1280), w = R(5, 16); m += `M${f(x)} ${f(y)}q${f(w / 2)} ${f(-w * .25)} ${f(w)} 0`; } add(L(m, '#c08848', 2.4, .45)); }
  const lines = track(nL).ln; lines.forEach(y => { let d = `M-20 ${y}`; for(let x = -20; x < 1300; x += 44) d += `q22 ${f(R(-3, 3))} 44 0`; add(L(d, '#a86e3a', 7, .5), L(d.replace(/M-20 (\d+)/, (m, q) => `M-20 ${q - 3}`), '#fff0c0', 3.4, .8)); });
  for(let i = 0; i < 26; i++){ const y = lines[i % lines.length], x = R(230, 1060); add(EL(x, y, R(4, 7), R(3, 4.5), '#a88c6c', 1.7)); }
  /* Bande */
  add(P('M-20 368H1300V402H-20Z', V('#fff2d4', '#dcc090'), 4.5)); { const c = S.clip('M-20 370H1300V400H-20Z'); let s = ''; for(let i = 0; i < 23; i++) s += `<path d="M${-10 + i * 58} 402L${4 + i * 58} 368H${33 + i * 58}L${19 + i * 58} 402Z" fill="${i % 2 ? '#1f8f8a' : '#e0503c'}"/>`; add(`<g ${c}>${s}</g>`, P('M-20 368H1300V402H-20Z', 'none', 4.5), RC(-20, 362, 1320, 10, '#b87844', 3.6)); }
  /* Startlinie links, Ziellinie rechts */
  add(P('M214 404H224L206 720H190Z', '#fffaf0', 3, '#b88450')); { let s = ''; for(let r = 0; r < 14; r++) for(let q = 0; q < 3; q++) if((r + q) % 2){ const y = 404 + r * 22.6, w = 13, x = 1076 + q * w + (y - 404) * .07; s += `M${f(x)} ${f(y)}h${w}l1.6 22.6h-${w}Z`; } add(P('M1076 404H1115L1137 720H1098Z', '#fffaf0', 3.4), `<path d="${s}" fill="#2a1a24"/>`); }
  /* Buchmacher auf dem Podest, Tafel daneben */
  const bx = 1214; add(EL(1180, 416, 120, 12, '#8a5430', 0, '', 'opacity=".4"'), P('M1126 378H1300V414H1126Z', V('#c88a50', '#8a5430'), 4.5), L('M1160 380V412M1206 380V412M1250 380V412', '#5a3420', 3, .7), RC(1118, 368, 190, 14, '#e0a468', 4, 3));
  const bd = 1092; add(L(`M${bd - 24} 300L${bd - 40} 410M${bd + 24} 300L${bd + 36} 410`, OL, 12), L(`M${bd - 24} 300L${bd - 40} 410M${bd + 24} 300L${bd + 36} 410`, '#a86e3c', 5.5), G(RC(-52, -86, 104, 164, V('#b87c44', '#8a5430'), 4.5, 6) + RC(-43, -77, 86, 146, '#26383a', 3, 3) + `<text x="0" y="-54" font-family="'Lilita One',sans-serif" font-size="19" text-anchor="middle" fill="#fff2d4" letter-spacing="2">ODDS</text>` + L('M-33 -46H33', '#fff2d4', 2.2, .7) + `<g class="db-odds">${oddsG(db)}</g>` + L('M-38 -70L-20 -72', '#fff', 2.6, .25), `translate(${bd} 226)`));
  add(EL(bx, 370, 62, 7, '#5a3420', 0, '', 'opacity=".5"'));
  /* Arm an der Tafel liegt vor dem Umhang, winkender Arm rechts aussen */
  add(at(bx, 368, 1, nomad(S)));
  const sl = (d, c) => P(d, c, 4);
  add(`<g class="db-chalk">${G(hand(), 'translate(1152 236) rotate(-64)')}${P('M1137 231L1146 226L1149 232L1140 237Z', '#fff', 2.6)}</g>`, sl('M1172 214C1158 224 1152 234 1150 240L1164 254C1170 264 1182 262 1194 250C1200 238 1194 218 1172 214Z', '#f6ead0') + L('M1158 232L1172 250M1168 222L1184 244', '#d8503a', 4.4) + L('M1163 227L1178 248', '#1f8f8a', 3.4));
  add(`<g transform="translate(1254 232)"><g class="db-beck">${G(hand() + `<g transform="translate(0 -12)"><g>${L('M-4 0L-6 -14M2 -1L2 -16M8 1L10 -12', OL, 9.4) + L('M-4 0L-6 -14M2 -1L2 -16M8 1L10 -12', '#d8965a', 4.4)}</g></g>`, 'translate(6 -36) rotate(6)')}${P('M-16 10C-14 -10 -12 -26 -8 -36L18 -34C20 -16 18 4 10 18C2 26 -14 22 -16 10Z', '#f6ead0', 4)}${L('M-9 -22L17 -20M-12 -2L15 0', '#d8503a', 4.4)}${L('M-11 -12L17 -10', '#1f8f8a', 3.4)}</g></g>`);
  add(...spaet);
  /* Zielfahne */
  add(`<g class="db-pole">${flagG()}</g>`);
  /* Die Kaefer */
  add(`<g class="db-lanes" data-sig="${sig(db)}">${db.lanes.map((k, i) => `<g data-k="${k}">${laneG(k, i, nL, db.full.includes(k))}</g>`).join('')}</g>`);
  add(pennants(S, 236, 122, 1050, 96, 40, 17, ['#e0503c', '#f0b43c', '#1f8f8a', '#fff2d4', '#8a4ab0']), pennants(S, 1054, 100, 1296, 64, 12, 7, ['#f0b43c', '#1f8f8a', '#e0503c', '#8a4ab0']));
  { const m = S.motes(16, '#fff4c8', 0, 1280, 380, 700); add(EVART.buendel ? EVART.buendel.motes(m, 4) : m); } return S.end(.3); };

/* stehende Szene an den Zustand angleichen: nur geaenderte Bahnen und die Tafel */
function sync(ev){ const b = document.querySelector('#roomScreen .evx-bg[data-t="derby"] .db-lanes'); if(!b) return; const db = state(ev), s = sig(db); if(b.dataset.sig === s) return; const o = b.dataset.sig.split(','), n = s.split(','), all = o.length !== n.length; if(all) return void (b.closest('.evx-bg').innerHTML = EVBG2.derby());
  n.forEach((x, i) => { if(x !== o[i]) b.children[i].innerHTML = laneG(db.lanes[i], i, n.length, x.endsWith('1')); }); b.dataset.sig = s; const t = b.closest('svg').querySelector('.db-odds'); if(t) t.innerHTML = oddsG(db); }

/* ---- Optionsbilder 64x64 ---- */
const O = '#140a1a', p = (d, c, w = 2.2, e = '') => P(d, c, w, O, e), e = (x, y, a, b, c, w = 0) => EL(x, y, a, b, c, w, O); let n = 0;
const ico = fn => { const id = 'dbi' + (++n) + '_'; let d = '', m = 0; const g = (a, t = '') => { const i = id + m++, st = a.map((c, j) => Array.isArray(c) ? c : [j / (a.length - 1), c]).map(([q, c, k]) => `<stop offset="${q}" stop-color="${c}"${k == null ? '' : ` stop-opacity="${k}"`}/>`).join(''); d += t === 'r' ? `<radialGradient id="${i}">${st}</radialGradient>` : `<linearGradient id="${i}" x2="${t ? 1 : 0}" y2="${t ? 0 : 1}">${st}</linearGradient>`; return `url(#${i})`; }; const b = fn(g); return `<svg viewBox="0 0 64 64" width="64" height="64"><defs>${d}</defs>${b}</svg>`; };
const halo = (g, x, y, r, c, o = .5) => e(x, y, r, r, g([[0, c, o], [.5, c, o * .5], [1, c, 0]], 'r')), shd = (x, y, w) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${f(w * .14)}" fill="#000" opacity=".42"/>`;
const star = (x, y, r, c = '#fff6b8') => P(`M${x} ${y - r}Q${x + r * .15} ${y - r * .15} ${x + r} ${y}Q${x + r * .15} ${y + r * .15} ${x} ${y + r}Q${x - r * .15} ${y + r * .15} ${x - r} ${y}Q${x - r * .15} ${y - r * .15} ${x} ${y - r}Z`, c, 0);
const coin = (x, y, r = 8.5) => p(`M${x - r} ${y}V${y + 3.6}A${r} ${r * .42} 0 0 0 ${x + r} ${y + 3.6}V${y}Z`, '#c07a1c', 1.9) + e(x, y, r, r * .42, '#ffd24a', 1.9) + e(x, y, r * .54, r * .2, '#e8a42c');
const gem = (x, y, s, c) => at(x, y, s, P('M-13 -6L-7 -15H7L13 -6L0 13Z', c[1], 2.4 / s, O) + P('M-13 -6L-7 -15L-4 -6ZM-4 -6L0 -15L4 -6Z', c[0], 0) + P('M13 -6L0 13L4 -6Z', c[2], 0) + P('M-13 -6L-7 -15H7L13 -6L0 13Z', 'none', 2.4 / s, O));
const bug = c => [-1, 1].map(q => L(`M${q * 6} -9L${q * 11} -12L${q * 11.5} -16M${q * 7} -5H${q * 12.5}L${q * 14} -2M${q * 6} 0L${q * 11} 3L${q * 11} 6`, O, 2)).join('') + p('M-4.6 -14C-5 -19.5 5 -19.5 4.6 -14Z', c[2], 1.7) + p('M-7 -9.5C-7 -15.5 7 -15.5 7 -9.5Z', c[3], 1.7) + p('M-7.6 -9.5H7.6C9 -1 5 5.5 0 5.5C-5 5.5 -9 -1 -7.6 -9.5Z', c[1], 1.9) + L('M0 -9V5', O, 1.6) + L('M-4.4 -6Q-5.4 -2 -3.8 1', '#fff', 1.4, .45);
const slip = (g, c) => p('M-15.5 -23H15.5V22L11.6 19L7.7 22L3.9 19L0 22L-3.9 19L-7.7 22L-11.6 19L-15.5 22Z', g(['#fff8e4', '#e0cca0']), 2.3) + bug(c) + L('M-10 10.5H10M-10 15H4', '#9a8a68', 2, .85);
EVI.dbBet = ico(g => halo(g, 32, 32, 31, '#ffd24a', .5) + shd(32, 60.5, 26) + G(slip(g, KN.ruby.c), 'translate(24 27) rotate(-9) scale(1.12)') + [[46, 54], [46, 49.5], [46, 45], [46, 40.5], [46, 36]].map(q => coin(...q)).join('') + coin(28, 55) + coin(28, 50.5) + star(54, 19, 4.4));
EVI.dbGem = ico(g => { const b = ['#c0e4ff', '#3f90f0', '#1a4aa0'], v = ['#e4ccff', '#9a58ec', '#4e2494']; return halo(g, 32, 30, 31, '#6ab4ff', .5) + shd(32, 60.5, 26) + G(slip(g, KN.lapis.c), 'translate(32 25) scale(1.1)') + gem(14, 44, .84, v) + gem(50, 44, .84, v) + gem(32, 45, 1.14, b) + star(10, 21, 3.4, '#e0f4ff') + star(55, 19, 4, '#e0f4ff'); });
EVI.dbFeed = ico(g => halo(g, 32, 34, 31, '#ffc23a', .45) + shd(29, 59.5, 27) + `<g transform="translate(27.6 58.5) scale(.3 .42)">${beetle('amber', {still:true})}</g>` + G(p('M-8 -11.5H8V11.5H-8L-8 7C-4.5 6.5 -4 3 -7 2C-3.5 1 -3.5 -3 -7 -4L-8 -5.5Z', '#f4d070', 2.1) + p('M-2.6 -8H4.8V8H-3.6C-1 6 -1 2.6 -2.8 2C-.4 .5 -.8 -3.4 -2.6 -4.2Z', '#4a86d8', 1.5) + P('M1.8 -3.4L4 0L1.8 3.4L-.4 0Z', '#ffe08a', 0), 'translate(55 41) rotate(8)') + [[46, 26], [51, 23], [56, 26.5], [47, 54]].map(q => p(`M${q[0]} ${q[1]}l3 -1.5l1 3l-3 1Z`, '#f4d070', 1.3)).join(''));
EVI.dbPolish = ico(g => halo(g, 30, 34, 31, '#7af0b0', .45) + shd(29, 59.5, 27) + `<g transform="translate(27.6 58.5) scale(.3 .45)">${beetle('jade', {still:true})}</g>` + p('M25 19C27 13 34 11 38 13C43 14 44 19 41 23C44 26 41 31 37 30C34 35 28 34 27 30C23 31 20 27 22 24C20 22 21 19 25 19Z', g(['#fff6dc', '#dcc090']), 2.2) + L('M27 24Q32 21 35 17M30 28Q35 26 38 22', '#b8965c', 1.6, .8) + p('M33 19C31 14 34 9 39 6L50 1.5L55 10L46 15C44 20 41 23 37 23C35 23 33.5 21.5 33 19Z', '#d8965a', 2.2) + p('M44.5 4L55 1.5L59 11L49.5 15.5Z', '#1f8f8a', 2.2) + L('M48.5 4L53 13', '#f0b43c', 2) + star(11, 22, 5, '#fff') + star(18, 11, 3.2, '#fff') + star(5, 34, 2.6, '#fff'));

css += `
.evx-derby .db-por{width:172px;height:98px;display:block;overflow:visible}
.ev2-obj.db-card{width:204px!important;padding:12px 10px 12px!important;gap:3px!important}
.ev2-obj.db-card .db-pw{height:102px;display:grid;place-items:center;filter:drop-shadow(0 4px 6px rgba(0,0,0,.5))}
.ev2-obj.db-card b{color:var(--k)!important}
.ev2-obj.db-card .db-ch{font-size:15px;color:#ffe9c8}
.ev2-obj.db-card .db-up{font-size:12.5px;color:#8af09a}
.ev2-obj.db-card .db-up i{font-style:normal;color:#a89c90}
.db-card .db-bets{display:flex;flex-direction:column;gap:5px;width:100%;margin-top:7px;padding-top:8px;border-top:1px solid rgba(255,255,255,.16);min-height:52px}
.db-card .db-bet{display:flex;align-items:center;gap:8px;text-align:left;font-size:12.5px;color:#e0d6c8;line-height:1.15}
.db-card .db-bet svg,.db-card .db-bet img{flex:none}
.db-card .db-none{font-size:12.5px;color:#a89c90;margin:auto}
html body #roomScreen.event .ev2-obj.db-card.lock{filter:none!important;opacity:1!important;background:linear-gradient(#3a3038,#1a141c)!important}
.db-card.lock .db-ch{color:#ffb0a0!important}`;
{ document.getElementById('dbCss')?.remove(); const st = document.createElement('style'); st.id = 'dbCss'; st.textContent = css; document.head.appendChild(st); }

/* Kaeferkarten. Gesperrt: bet = satt; feed = schon satt oder jemand hat gesetzt. Heldenbild bei jeder Wette und beim Fuettern */
const nameOf = h => (S.heroes[h] || {}).name || '', who = (h, t) => `<div class="db-bet">${heroPortrait(h, 28, true)}<span>${nameOf(h)}<br><em style="color:#ffd35a;font-style:normal">${t}</em></span></div>`;
const stake = b => b.gem ? gemTitle(b.gem) : `${b.gold} gold`;
function pickHTML(ev, h, mode = 'bet'){ const db = state(ev), n = db.lanes.filter(k => !db.full.includes(k)).length, pc = m => Math.round(100 / m);
  return `<div class="ev2-objs n${db.lanes.length} db-pick">` + db.lanes.map(k => { const V = KN[k], fat = db.full.includes(k), B = (db.bets || []).filter(b => b.k === k), F = (db.fed || []).filter(b => b.k === k), lock = fat ? (mode === 'feed' ? 'Already full' : 'Too full to win') : mode === 'feed' && B.length ? 'Someone bet on it' : '';
    const up = mode !== 'feed' || lock ? '' : n > 1 ? `<span class="db-up">Others rise to ${pc(n - 1)}%</span>` : '<span class="db-up"><i>No one left to race</i></span>';
    return `<button class="ev2-obj db-card b-no${lock ? ' lock' : ''}" data-v="${k}" style="--k:${V.c[0]}"${lock ? ' disabled' : ''}><div class="db-pw">${portrait(k, fat)}</div><b>${V.n}</b><span class="db-ch">${lock || `${pc(n)}% to win`}</span>${up}<div class="db-bets">${B.map(b => who(b.h, stake(b))).join('') + F.map(b => who(b.h, 'Fed a card')).join('') || '<span class="db-none">No bets yet</span>'}</div></button>`; }).join('') + '</div>'; }

EV2.derby = {name:'The Scarab Derby', biome:'desert', ac:'#ffc24a', mode:'hero', verb:'is at the betting stand',
  get story(){ const n = state().lanes.length; return [`${n > 3 ? 'Four' : 'Three'} scarabs the size of ponies paw at a line in the sand. A nomad in a striped cloak chalks odds on a board and waves you closer.`,
    '"Gold, gems, I take it all," he grins. "Just do not feed the runners. A full beetle never wins, and I would have to chase you."']; },
  overlay:ev => { try { sync(ev); } catch(x){} return ''; },
  rules:'Every hero chooses for themselves. The race starts once everyone has chosen. Every scarab has the same chance to win.'};
window.DERBY = {FAT, beetle, portrait, KN, KEYS, pickHTML, sync, rig, REST, NAP, HIP, ZZ, track, flagG, stake, X0};
})();
