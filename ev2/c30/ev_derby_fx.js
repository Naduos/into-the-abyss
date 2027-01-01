/* ===== The Scarab Derby, 01.01.2027 (Grafiker): Auswahl-Animationen, Rennen, abgesagtes Rennen =====
   Laden nach evoptfx.js, ev_0101_fx_fnm.js (EV01FX_card) und ev_derby_art.js (DERBY).
   EVOFX.R['derby.do_gold' | 'derby.do_gem' | 'derby.do_feed' | 'derby.polish'], info = {h, k, card, gem, gold}
   EVDERBY_race(ev)    Promise: Rennen, Sieger ev.db.win; Verlauf fest aus ev.db abgeleitet (kein rng). Klick kuerzt erst nach dem Zieleinlauf ab.
   EVDERBY_cancel(ev)  Promise: alle satt, kurze Szene.
   EVDERBY_stop()      beendet beides sofort. Bei FASTFWD, gxOff, reduzierter Bewegung oder Szenenwechsel endet alles von selbst ohne Reste.
   Nur Anzeige. Die Beine werden aus der gelaufenen Strecke gerechnet (Fuss bleibt im Stand am Boden), bewegt wird nur transform/opacity, Staub und Konfetti auf Canvas. */
(() => {
if(typeof EVOFX === 'undefined' || !window.DERBY) return;
const {R, ease, cl} = EVOFX, D = DERBY, {KN, REST, NAP} = D, OL = '#140b1c', {sin, cos, PI, min, max, abs} = Math;
const FT = `font-family="'Lilita One',sans-serif" text-anchor="middle"`;
const P = (d, c, w = 3, e = '') => `<path d="${d}" fill="${c}"${w ? ` stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : ''} ${e}/>`, L = (d, c, w = 2, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const RC = (x, y, w, h, c, s = 3, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"${s ? ` stroke="${OL}" stroke-width="${s}"` : ''}/>`, EL = (x, y, a, b, c, s = 0) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"${s ? ` stroke="${OL}" stroke-width="${s}"` : ''}/>`, G = (x, t) => `<g transform="${t}">${x}</g>`;
const k = (t, a, b) => cl((t - a) / (b - a)), mix = (a, b, p) => a + (b - a) * p, arc = p => sin(cl(p) * PI), ZF = c => c.z * 1.18;

/* ======================= Klaenge: Holz, Sand, weiches Publikum; keine hellen Spitzen ======================= */
const pen = bus => { let A = null; try { A = citAud(); } catch(x){} if(!A) return null; const c = A.ctx, out = bus || A.g.sfx;
  return {c, A, out, noise:(at, dur, type, f, q, pk, a = .001, f2) => { const t = c.currentTime + .01 + at, n = citNoise(c, t, dur + a + .02), x = c.createBiquadFilter(); x.type = type; x.frequency.setValueAtTime(f, t); if(f2) x.frequency.exponentialRampToValueAtTime(f2, t + dur); x.Q.value = q; const g = citEnv(c, t, a, pk, dur); n.connect(x); x.connect(g); g.connect(out); },
    tone:(at, f, dur, type, pk, f2, a = .004, lp) => { const t = c.currentTime + .01 + at, s = c.createOscillator(), g = citEnv(c, t, a, pk, dur); s.type = type; s.frequency.setValueAtTime(f, t); if(f2) s.frequency.exponentialRampToValueAtTime(f2, t + dur); let n = s; if(lp){ n = c.createBiquadFilter(); n.type = 'lowpass'; n.frequency.value = lp; s.connect(n); } n.connect(g); g.connect(out); s.start(t); s.stop(t + a + dur + .1); }}; };
const snd = (kind, bus, v = 0) => { const o = pen(bus); if(!o) return; const {noise:N, tone:T} = o;
  if(kind === 'coin'){ T(0, 740 + v * 46, .13, 'triangle', .034); T(.012, 1110 + v * 46, .07, 'sine', .01); N(0, .03, 'bandpass', 1300, 3, .03); }
  else if(kind === 'tear'){ for(let i = 0; i < 7; i++) N(i * .022, .03, 'bandpass', 860 + i * 60, 1.8, .06, .004); }
  else if(kind === 'stamp'){ T(0, 98, .18, 'sine', .24, 52); N(0, .08, 'lowpass', 700, .8, .17); }
  else if(kind === 'paper') N(0, .18, 'bandpass', 760, .9, .07, .05, 1150);
  else if(kind === 'pillow'){ T(0, 130, .14, 'sine', .12, 74); N(0, .12, 'lowpass', 460, .7, .1, .006); }
  else if(kind === 'gem'){ T(0, 587, .42, 'triangle', .04); T(.07, 784, .36, 'triangle', .026); }
  else if(kind === 'bite'){ N(0, .07, 'bandpass', 620 + v * 70, 1.6, .2, .003); N(.03, .07, 'bandpass', 1020, 2, .08, .003); T(0, 150, .07, 'triangle', .07, 95); }
  else if(kind === 'gulp'){ T(0, 210, .16, 'sine', .15, 96, .02); T(.13, 120, .16, 'sine', .11, 170, .03); }
  else if(kind === 'swell') T(0, 92, .34, 'sine', .12, 142, .06);
  else if(kind === 'rub') N(0, .15, 'bandpass', v % 2 ? 760 : 560, 1.4, .1, .05, v % 2 ? 560 : 820);
  else if(kind === 'shine'){ T(0, 659, .5, 'sine', .035, 0, .02); T(.06, 880, .42, 'sine', .018, 0, .02); }
  else if(kind === 'gong'){ for(const [r, a, d] of [[1, .12, 1.5], [1.48, .05, 1.1], [2.1, .03, .8], [2.72, .014, .5]]) T(0, 147 * r, d, 'sine', a, 145 * r, .006); N(0, .1, 'lowpass', 620, .8, .13, .002); }
  else if(kind === 'patter') for(let i = 0; i < 8; i++) N(i * .062 + (i % 3) * .008, .026, 'bandpass', 380 + (i * 97) % 220, 1.5, .05 + .012 * v, .002);
  else if(kind === 'skid') N(0, .4, 'bandpass', 760, .8, .1, .04, 330);
  else if(kind === 'fanfare'){ [[0, 392, .16], [.14, 523, .16], [.28, 659, .18], [.44, 784, .6]].forEach(([a, f, d]) => { T(a, f, d, 'sawtooth', .03, 0, .016, 1250); T(a, f / 2, d, 'triangle', .045, 0, .012); }); }
  else if(kind === 'crowd'){ N(0, v || 1.2, 'bandpass', 560, .7, .07, .25, 720); N(.05, v || 1.1, 'bandpass', 920, 1.1, .03, .3); }
  else if(kind === 'cheer'){ N(0, 1.5, 'bandpass', 620, .7, .13, .12, 860); N(.04, 1.2, 'bandpass', 1020, 1, .05, .1); [0, .13, .3, .42].forEach((a, i) => T(a, 300 + i * 40, .2, 'sine', .026, 430 + i * 30, .05)); }
  else if(kind === 'snore'){ N(0, .55, 'bandpass', 210, 2.6, .12, .25, 290); N(.75, .5, 'bandpass', 420, 1.4, .045, .16, 250); }
  else if(kind === 'aww'){ [[0, 294], [.2, 277], [.4, 262], [.6, 220]].forEach(([a, f], i) => T(a, f, i === 3 ? .6 : .17, 'triangle', .07, i === 3 ? 205 : 0, .03, 800)); }
  else if(kind === 'roll') for(let i = 0; i < 6; i++) N(i * .26, .16, 'bandpass', 420 + (i % 2) * 130, .9, .05, .06); };

/* ======================= Auswahl-Animationen (Rezeptzeit = Uhrzeit x 0,6) ======================= */
const spr = (c, w, h, body, s, d, f, par, svgAt) => { const el = document.createElement('div'), z = ZF(c), W = w * z, H = h * z; el.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;will-change:transform`; el.innerHTML = `<svg viewBox="${svgAt || `${-w / 2} ${-h / 2} ${w} ${h}`}" width="${W}" height="${H}" style="display:block;overflow:visible">${body}</svg>`;
  c.domEl(el, s, d, (e, p, t) => { const q = f(t, p, el) || {}, S = q.s == null ? 1 : q.s; e.style.transform = `translate(${(q.x - W / 2).toFixed(1)}px,${(q.y - H / 2).toFixed(1)}px) rotate(${(q.r || 0).toFixed(2)}deg) scale(${(q.sx == null ? S : q.sx).toFixed(4)},${(q.sy == null ? S : q.sy).toFixed(4)})`; e.style.opacity = String(q.o == null ? 1 : q.o); }); if(par) par.appendChild(el); return el; };
const start = (c, d, col = 'rgba(255,200,90,.8)') => { c.pulse(); c.dim(.6, 0, d, '14,8,6'); c.glow(c.mid.x, c.mid.y, 240 * c.z, col, 60, d - 90, .38); };
const coinF = (r = 20) => EL(0, 0, r, r, '#ffcc40', 3.4) + `<circle r="${r * .66}" fill="none" stroke="#c8861a" stroke-width="2.6"/>` + L(`M0 ${-r * .34}V${r * .34}`, '#a8660e', 3.4) + L(`M${-r * .6} ${-r * .42}Q${-r * .34} ${-r * .74} ${r * .02} ${-r * .78}`, '#fff', 2.6, .45);
const coinS = P('M-21 -3V5A21 9 0 0 0 21 5V-3Z', '#c07a1c', 3.2) + EL(0, -3, 21, 9, '#ffd24a', 3.2) + EL(0, -3, 12, 4.6, '#e8a42c');
/* Wettschein mit dem gewaehlten Kaefer */
const beet = (key, o) => D.beetle(key, Object.assign({id:'dbf' + key + '_'}, o));
const slip = (key, txt) => { const c = KN[key].c; return P('M-62 -78H62V84L52 76L41 86L31 76L21 86L10 76L0 86L-10 76L-21 86L-31 76L-41 86L-52 76L-62 84Z', '#fbf0d4', 4.6) + RC(-54, -71, 108, 25, c[1], 0, 3) + `<text x="0" y="-51" ${FT} font-size="21" fill="#fff8e4">${KN[key].n.toUpperCase()}</text>` + '<ellipse cx="-2" cy="22" rx="46" ry="4.5" opacity=".2"/>' + G(beet(key, {still:true}), 'translate(-3 21) scale(.45)') + L('M-46 31H46', '#b8a27c', 3) + `<text x="-29" y="51" ${FT} font-size="21" fill="#5a3a28">${txt[0]}</text><text x="-29" y="65" ${FT} font-size="14" fill="#5a3a28">${txt[1]}</text>` + L('M-57 -72V58', '#fff', 3, .4); };
const MARK = `<g fill="none" stroke="#c8242c"><circle r="27" stroke-width="5"/><circle r="20" stroke-width="2"/></g><text y="7.5" ${FT} font-size="19" fill="#c8242c">BET</text>`;
const STAMP = P('M-13 -62C-21 -84 21 -84 13 -62L9 -20H-9Z', '#a84e30', 4.5) + L('M-5 -66Q-7 -50 -5 -30', '#f0a070', 3.2, .4) + P('M-27 -22H27L31 0H-31Z', '#d89c44', 4.5) + L('M-22 -15H12', '#ffe6a8', 3, .45) + P('M-29 0H29V9H-29Z', '#c8242c', 4);
/* Tresen des Buchmachers: gestreiftes Tuch ueber Holz */
const DESK = (() => { let s = ''; const cs = ['#f6ead0', '#1f8f8a', '#d8503a', '#f0b43c']; for(let i = 0; i < 16; i++) s += `<rect x="${-210 + i * 26.5}" y="4" width="26.5" height="30" fill="${cs[i % 4]}"/>`; return RC(-204, 20, 408, 92, '#96602f', 5, 6) + L('M-190 62H190M-190 88H190', '#5a3420', 3, .7) + L('M-70 36V108M70 36V108', '#5a3420', 3, .7) + `<clipPath id="dbfDesk"><path d="M-210 4H210V22Q197 38 184 22Q171 38 158 22Q145 38 132 22Q119 38 106 22Q93 38 80 22Q67 38 54 22Q41 38 28 22Q15 38 2 22Q-11 38 -24 22Q-37 38 -50 22Q-63 38 -76 22Q-89 38 -102 22Q-115 38 -128 22Q-141 38 -154 22Q-167 38 -180 22Q-193 38 -210 22Z"/></clipPath><g clip-path="url(#dbfDesk)">${s}</g>` + P('M-210 4H210V22Q197 38 184 22Q171 38 158 22Q145 38 132 22Q119 38 106 22Q93 38 80 22Q67 38 54 22Q41 38 28 22Q15 38 2 22Q-11 38 -24 22Q-37 38 -50 22Q-63 38 -76 22Q-89 38 -102 22Q-115 38 -128 22Q-141 38 -154 22Q-167 38 -180 22Q-193 38 -210 22Z', 'none', 4.6) + P('M-198 -22H198L212 6H-212Z', '#d89a5c', 5) + L('M-186 -14H120', '#ffe0a8', 3.4, .4); })();
/* Hand mit gestreiftem Aermel, der bis weit ausserhalb des Bildes reicht; Ursprung Handflaeche, Arm nach oben rechts */
const ARM = (() => { let s = ''; const cs = ['#1f8f8a', '#d8503a', '#f0b43c']; for(let i = 0; i < 26; i++) s += `<path d="M-60 ${-92 - i * 42}L60 ${-104 - i * 42}V${-118 - i * 42}L-60 ${-106 - i * 42}Z" fill="${cs[i % 3]}"/>`;
  return `<g transform="rotate(38)">` + P('M-13 -20L-15 -74H17L14 -18Z', '#d8965a', 4) + `<clipPath id="dbfArm"><path d="M-25 -62L-36 -1200H44L27 -62Z"/></clipPath>` + P('M-25 -62L-36 -1200H44L27 -62Q0 -50 -25 -62Z', '#f6ead0', 0) + `<g clip-path="url(#dbfArm)">${s}</g>` + P('M-25 -62L-36 -1200H44L27 -62Q0 -50 -25 -62Z', 'none', 4.6) + L('M-18 -76L-27 -500', '#fff', 4, .35) + '</g>'; })();
const FING = P('M-24 2C-29 -12 -20 -26 -4 -27C12 -29 25 -20 25 -5C26 8 18 15 6 14H-12C-19 14 -23 9 -24 2Z', '#d8965a', 4) + L('M-12 13C-14 5 -12 -2 -8 -6M1 14C-1 6 1 -1 4 -5M13 12C12 6 13 0 16 -3', OL, 3) + L('M-17 -11Q-11 -20 1 -21', '#ffd8a8', 3, .5);

/* ---- Bet Gold: fuenf Muenzen auf den Tresen, Schein reisst ab, Stempel, Schein fliegt zum Helden ---- */
R['derby.do_gold'] = c => { const d = 1060, z = ZF(c), key = KN[c.info.k] ? c.info.k : 'ruby', m = {x:c.mid.x, y:c.mid.y + 86 * z}; start(c, d);
  const from = c.chip || {x:c.W / 2, y:c.H * .8}, desk = t => ({x:m.x, y:mix(c.H + 130 * z, m.y, ease.out(k(t, 0, 170))), o:1 - k(t, d - 110, d)});
  spr(c, 430, 120, G(DESK, 'translate(0 -40)'), 0, d, desk);
  const sx = m.x + 74 * z, sy = m.y - 118 * z, to = c.chip || {x:c.W / 2, y:c.H * .9};
  spr(c, 130, 160, slip(key, [c.info.gold || 40, 'GOLD']) + `<g class="mk" opacity="0" transform="translate(28 52) rotate(-14) scale(.9)">${MARK}</g>`, 380, d - 380, (t0, p, el) => { const t = t0 + 380, a = ease.out(k(t, 380, 500)), hit = t > 640 && t < 700 ? sin((t - 640) / 60 * PI) * 4 * z : 0, u = ease.io(k(t, 800, 1010)); if(t > 642 && !el._m){ el._m = 1; el.querySelector('.mk').setAttribute('opacity', .92); }
    return {x:mix(sx, to.x, u), y:mix(mix(m.y - 20 * z, sy, a), to.y, u) + hit - arc(u) * 60 * z, r:mix(-9, 4, a) + u * 14, sy:mix(.1, 1, a) * mix(1, .22, u), sx:mix(1, .22, u), o:1 - k(t, 985, 1040)}; });
  spr(c, 64, 100, STAMP, 530, 290, t0 => { const t = t0 + 530, a = ease.in(k(t, 560, 640)), u = ease.io(k(t, 700, 810)); return {x:sx + (26 + u * 90 + (1 - k(t, 530, 600)) * 40) * z, y:sy + (mix(-92, 42, a) - u * 170) * z, r:mix(16, -12, a) + u * 26, o:k(t, 530, 565) * (1 - k(t, 760, 815)), sy:t > 638 && t < 690 ? .93 : 1}; });
  for(let i = 0; i < 5; i++){ const s = 110 + i * 62, x1 = m.x + (-92 + [0, 2, -2, 1, -1][i]) * z, y1 = m.y - (52 + i * 9) * z;
    spr(c, 44, 44, coinF(), s, 200, (t, p) => ({x:mix(from.x, x1, p), y:mix(from.y, y1, p) - arc(p) * (150 - i * 10) * z, sx:max(.16, abs(cos(p * 7 + i))), sy:mix(.9, 1, p), o:p < .985 ? 1 : 0}));
    spr(c, 46, 28, coinS, s + 196, d - s - 196, t => ({x:x1, y:y1 + (t < 60 ? -sin(t / 60 * PI) * 5 * z : 0), o:1 - k(t + s + 196, d - 110, d)})); c.at(s + 190, () => snd('coin', 0, i)); }
  c.burst(m.x - 92 * z, m.y - 78 * z, {s:552, n:7, shape:'spark', cols:['#ffe08a', '#fff'], spd:150, size:5, life:260, front:true});
  c.at(385, () => snd('tear')); c.at(640, () => snd('stamp')); c.shake(3, 642, 110); c.at(830, () => snd('paper')); return d; };

/* ---- Bet a Gem: echter Gem faellt aufs Samtkissen, Lupe prueft, Schein fliegt zum Helden ---- */
const PIL = P('M-62 8C-72 -6 -66 -20 -50 -20Q0 -30 50 -20C66 -20 72 -6 62 8C70 20 58 28 46 25Q0 32 -46 25C-58 28 -70 20 -62 8Z', '#8a2a6a', 4.6) + P('M-40 -14Q0 -4 40 -14Q0 -25 -40 -14Z', '#5a1448', 0) + L('M-50 -12Q-30 -19 -8 -21', '#ffb0e0', 3.2, .4) + [[-64, 20], [64, 20]].map(q => P(`M${q[0]} ${q[1]}l-6 14h12Z`, '#f0b43c', 3)).join('');
const LENS = L('M0 36L0 74', OL, 17) + L('M0 38L0 73', '#a84e30', 9.5) + `<circle r="33" fill="#cfeeff" fill-opacity=".2" stroke="${OL}" stroke-width="13"/><circle r="33" fill="none" stroke="#e8b450" stroke-width="6"/>` + L('M-20 -10Q-15 -20 -4 -23', '#fff', 4, .55);
R['derby.do_gem'] = c => { const d = 1060, z = ZF(c), key = KN[c.info.k] ? c.info.k : 'lapis', m = {x:c.mid.x, y:c.mid.y + 86 * z}, g = c.info.gem || {type:'ruby', tier:3}; start(c, d, 'rgba(150,190,255,.8)'); let gs = ''; try { gs = gemSVG(g, 60).replace(/<svg[^>]*>/, '').replace('</svg>', ''); } catch(x){}
  const from = c.chip || {x:c.W / 2, y:c.H * .8}, to = from, sx = m.x + 92 * z, sy = m.y - 118 * z, gx = m.x - 84 * z, gy = m.y - 92 * z;
  spr(c, 430, 120, G(DESK, 'translate(0 -40)'), 0, d, t => ({x:m.x, y:mix(c.H + 130 * z, m.y, ease.out(k(t, 0, 170))), o:1 - k(t, d - 110, d)}));
  spr(c, 140, 60, PIL, 0, d, t => ({x:gx, y:mix(c.H + 60 * z, m.y - 62 * z, ease.out(k(t, 0, 170))), sy:1 - .16 * arc(k(t, 322, 400)), sx:1 + .05 * arc(k(t, 322, 400)), o:1 - k(t, d - 110, d)}));
  const lp = t => { const a = ease.out(k(t, 420, 530)), w = k(t, 530, 720), u = ease.in(k(t, 740, 850)); return {x:gx + (mix(150, 4, a) + sin(w * 2 * PI) * 13 + u * 60) * z, y:gy + (mix(-130, 0, a) + sin(w * 4 * PI) * 5 - u * 190) * z, r:mix(50, 0, a) - 32 + u * 20, o:k(t, 420, 460) * (1 - k(t, 800, 850))}; };
  spr(c, 60, 60, G(gs, 'translate(-30 -30) scale(1.5)'), 90, d - 90, t0 => { const t = t0 + 90, p = k(t, 90, 325), L0 = t > 530 && t < 745 ? 1.3 : mix(1, 1.3, t <= 530 ? k(t, 470, 530) : 1 - k(t, 745, 790)); return {x:mix(from.x, gx, p), y:mix(from.y, gy, p) - arc(p) * 190 * z + (t > 325 && t < 400 ? sin((t - 325) / 75 * PI) * 5 * z : 0), r:(1 - ease.out(p)) * -200, s:mix(.6, 1, p) * L0, o:1 - k(t, d - 110, d)}; });
  spr(c, 80, 120, LENS, 420, 440, t => lp(t + 420), 0);
  spr(c, 130, 160, slip(key, [1, 'GEM']) + `<g class="mk" opacity="0" transform="translate(28 52) rotate(-14) scale(.9)">${MARK}</g>`, 640, d - 640, (t0, p, el) => { const t = t0 + 640, a = ease.out(k(t, 640, 750)), u = ease.io(k(t, 860, 1020)); if(t > 800 && !el._m){ el._m = 1; el.querySelector('.mk').setAttribute('opacity', .92); }
    return {x:mix(sx, to.x, u), y:mix(mix(m.y - 20 * z, sy, a), to.y, u) + (t > 798 && t < 850 ? sin((t - 798) / 52 * PI) * 4 * z : 0) - arc(u) * 60 * z, r:mix(-9, 4, a) + u * 14, sy:mix(.1, 1, a) * mix(1, .22, u), sx:mix(1, .22, u), o:1 - k(t, 1000, 1050)}; });
  spr(c, 64, 100, STAMP, 715, 235, t0 => { const t = t0 + 715, a = ease.in(k(t, 735, 800)), u = ease.io(k(t, 840, 940)); return {x:sx + (26 + u * 90 + (1 - k(t, 715, 770)) * 40) * z, y:sy + (mix(-92, 42, a) - u * 170) * z, r:mix(16, -12, a) + u * 26, o:k(t, 715, 745) * (1 - k(t, 895, 945)), sy:t > 798 && t < 845 ? .93 : 1}; });
  c.burst(gx, gy, {s:560, n:9, shape:'spark', cols:['#e0f0ff', '#fff'], spd:170, size:6, life:330, front:true});
  c.at(318, () => snd('pillow')); c.at(560, () => snd('gem')); c.at(645, () => snd('tear')); c.at(800, () => snd('stamp')); c.at(880, () => snd('paper')); return d; };

/* ---- Feed a Runner: echte Karte ins Maul, drei Bisse, der Panzer schwillt, Augen zu ---- */
const CARD0 = P('M-46 -66H46Q54 -66 54 -58V58Q54 66 46 66H-46Q-54 66 -54 58V-58Q-54 -66 -46 -66Z', '#efe2c2', 5) + P('M-42 -54H42V0H-42Z', '#3f6cb4', 3.4);
const BITE = [0, 1, 2, 3].map(n => { const x = [-64, -26, 10, 90][n]; if(!n) return 'M-70 -80H80V80H-70Z'; if(n === 3) return 'M90 0Z'; return `M${x + 12} -80H80V80H${x - 8}Q${x + 14} 64 ${x + 4} 52Q${x + 26} 42 ${x + 12} 26Q${x + 30} 12 ${x + 12} -4Q${x + 30} -18 ${x + 10} -32Q${x + 26} -48 ${x + 12} -60Q${x + 22} -70 ${x + 12} -80Z`; });
R['derby.do_feed'] = c => { const d = 1070, z = ZF(c), key = KN[c.info.k] ? c.info.k : 'amber', S = 1.5, m = {x:c.mid.x - 40 * z, y:c.mid.y + 78 * z}; start(c, d, 'rgba(255,190,80,.8)'); let art = CARD0; try { if(c.info.card && window.EV01FX_card) art = window.EV01FX_card(c.info.card); } catch(x){}
  const B = [350, 470, 590], from = c.o, mx = m.x + 92 * S * z, my = m.y - 40 * S * z; let rg = null, nb = 0;
  const chew = t => { let j = 0; B.forEach(b => { j = max(j, t < b ? ease.io(k(t, b - 75, b - 22)) * (1 - ease.in(k(t, b - 22, b))) : 0); }); if(t > 600 && t < 780) j = max(j, .32 * abs(sin((t - 600) / 180 * 2 * PI))); return j; };
  spr(c, 220 * S, 24 * S, '<ellipse rx="106" ry="9" opacity=".4"/>', 0, d, t => ({x:m.x - 4 * S * z, y:mix(m.y + 60 * z, m.y, ease.out(k(t, 0, 180))) + z, s:mix(.7, 1, ease.back(k(t, 0, 200))), o:k(t, 0, 80) * (1 - k(t, d - 110, d))}), 0, '-110 -12 220 24');
  spr(c, 108, 132, `<clipPath id="dbfBite"><path class="bt" d="${BITE[0]}"/></clipPath><g clip-path="url(#dbfBite)">${art}</g><path class="ed" d="" fill="none" stroke="${OL}" stroke-width="4.5" stroke-linejoin="round" clip-path="url(#dbfIn)"/><clipPath id="dbfIn"><rect x="-55" y="-67" width="110" height="134" rx="8"/></clipPath>`, 60, 540, (t0, p, el) => { const t = t0 + 60, n = B.filter(b => t >= b).length, a = ease.io(k(t, 60, 290)); if(n !== nb){ nb = n; el.querySelector('.bt').setAttribute('d', BITE[n]); el.querySelector('.ed').setAttribute('d', n < 3 ? BITE[n].replace(/^.*?V80H([-\d.]+)Q/, 'M$1 80Q').slice(0, -1) : ''); }
    const q = n && n < 3 ? ease.out(k(t, B[n - 1] + 20, B[n] - 24)) : 0, o2 = n === 1 ? mix(48, 10, q) : n === 2 ? mix(10, -30, q) : 48;
    return {x:mix(from.x, mx + o2 * .92 * z, a), y:mix(from.y, my + 4 * z, a) - arc(a) * 80 * z, r:mix(-14, 7, a) + (n && t - B[n - 1] < 60 ? sin((t - B[n - 1]) / 60 * PI) * -5 : 0), s:mix(.5, .92, a), o:n < 3 ? 1 : 0}; });
  /* Kaefer steht vor der Karte: der Kopf liegt ueber dem Kartenrand */
  spr(c, 244 * S, 150 * S, `<g class="db-b">${beet(key, {rig:true})}</g><g class="zz" opacity="0">${G(D.ZZ, 'translate(0 -6)')}</g>`, 0, d, (t, p, el) => { if(!rg) rg = D.rig(el.querySelector('.db-b')); const a = ease.out(k(t, 0, 180)), j = chew(t), fat = ease.back(k(t, 640, 820)), nap = ease.io(k(t, 800, 920)), gul = arc(k(t, 690, 780));
      const lean = ease.io(k(t, 250, 330)) * (1 - ease.io(k(t, 610, 700)));
      rg.set({by:13 * nap - gul * 2, bx:lean * 5, a:lean * 1.5, hd:-j * 15 + lean * 2 + gul * 7, jaw:j, sx:mix(1, D.FAT[0], fat) + .04 * arc(k(t, 640, 760)), sy:mix(1, D.FAT[1], fat), eye:t > 900 ? 'c' : t > 830 ? 'd' : t > 620 && t < 800 ? 'h' : 'o', ant:[sin(t * .018) * 9 - j * 12, sin(t * .018 + 1) * 8 - j * 9], feet:REST.map((q, i) => [mix(q[0], NAP[i][0], nap), 0])});
      el.querySelector('.zz').setAttribute('opacity', k(t, 920, 960)); return {x:m.x, y:mix(m.y + 60 * z, m.y, a) - 55 * S * z, s:mix(.7, 1, ease.back(k(t, 0, 200))), o:k(t, 0, 80) * (1 - k(t, d - 110, d))}; }, 0, `-116 -130 244 150`);
  B.forEach((b, i) => { c.burst(mx + 8 * z, my, {s:b, n:8, shape:'shard', cols:['#f4d070', '#efe2c2', '#4a86d8'], dir:-.3, spread:2.4, spd:230, size:6, life:320, grav:700, front:true}); c.at(b - 6, () => snd('bite', 0, i)); });
  c.at(700, () => snd('gulp')); c.at(790, () => snd('swell')); return d; };

/* ---- Polish the Shells: Lappen ueber den Panzer, Staub weg, Glanz laeuft, Muenzen ---- */
const RAG = P('M-40 6C-46 -6 -34 -20 -20 -19C-10 -28 12 -27 22 -20C36 -22 46 -8 40 4C46 16 34 26 22 22C10 31 -8 30 -18 23C-32 27 -44 18 -40 6Z', '#fff0d0', 4.4) + L('M-28 2Q-16 10 -14 20M30 0Q20 8 18 19M-4 20Q0 12 4 20', '#b8965c', 3, .8) + L('M-30 -8Q-24 -14 -16 -14', '#fff', 3, .5);
R['derby.polish'] = c => { const d = 1040, z = ZF(c), key = KN[c.info.k] ? c.info.k : 'jade', S = 1.5, m = {x:c.mid.x, y:c.mid.y + 78 * z}; start(c, d, 'rgba(140,240,180,.75)'); let rg = null; const sh = {ruby:'M28 -28C32 -74 0 -92 -34 -84C-64 -76 -86 -50 -84 -27C-60 -18 0 -18 28 -28Z', jade:'M28 -28C36 -78 4 -94 -26 -91C-62 -87 -86 -58 -82 -27C-60 -17 0 -17 28 -28Z', lapis:'M30 -28C32 -62 4 -75 -30 -73C-68 -71 -106 -48 -110 -25C-70 -16 0 -18 30 -28Z', amber:'M28 -28C34 -68 20 -86 0 -84C-30 -96 -66 -80 -86 -27C-60 -17 0 -17 28 -28Z'}[key];
  const pos = t => { const q = k(t, 180, 700), w = -cos(q * 3 * PI), ou = ease.in(k(t, 715, 850)), inn = ease.out(k(t, 60, 185)); return {u:w, x:m.x + (-24 + w * 42 + (1 - inn) * 330 + ou * 340) * S * z, y:m.y + (-90 + w * w * 20 - (1 - inn) * 210 - ou * 240) * S * z, r:w * 12}; };
  spr(c, 244 * S, 150 * S, `<ellipse cx="0" cy="1" rx="106" ry="9" fill="#000" opacity=".4"/><g class="db-b">${beet(key, {rig:true})}</g><g clip-path="url(#dbfPs)" transform="translate(0 -15)"><clipPath id="dbfPs"><path d="${sh}"/></clipPath><g class="gr">${[[-58, -44, 17, 8], [-34, -66, 20, 9], [-4, -72, 16, 8], [8, -44, 16, 8], [-36, -32, 19, 7]].map(q => `<ellipse cx="${q[0]}" cy="${q[1]}" rx="${q[2]}" ry="${q[3]}" fill="#8a6a48" opacity=".72"/>`).join('')}</g><path class="sw" d="M-22 -140H-4L-34 20H-52Z" fill="#fff" opacity=".42"/></g>`, 0, d, (t, p, el) => { if(!rg){ rg = D.rig(el.querySelector('.db-b')); el._g = [...el.querySelectorAll('.gr ellipse')]; el._s = el.querySelector('.sw'); } const q = pos(t), on = t > 180 && t < 710, sq = on ? 1 : 0;
      rg.set({by:sq * (2 + 1.5 * sin(t * .035)), bx:sq * q.u * 2.4, a:sq * q.u * .8, hd:sq * (sin(t * .024) * 4 - 3), eye:t > 250 ? 'h' : 'o', ant:[sin(t * .03) * 13, sin(t * .03 + 1) * 12]}); el._g.forEach((e, i) => e.setAttribute('opacity', (.72 * (1 - k(t, 230 + i * 80, 330 + i * 80))).toFixed(2))); el._s.setAttribute('transform', `translate(${mix(-90, 130, ease.io(k(t, 740, 920))).toFixed(1)} 0)`);
      return {x:m.x, y:mix(m.y + 60 * z, m.y, ease.out(k(t, 0, 160))) - 55 * S * z, s:mix(.7, 1, ease.back(k(t, 0, 190))), o:k(t, 0, 80) * (1 - k(t, d - 110, d))}; }, 0, '-116 -130 244 150');
  spr(c, 100, 80, ARM + RAG + G(FING, 'translate(2 -6)'), 60, 800, t => { const q = pos(t + 60); return {x:q.x, y:q.y, r:q.r}; });
  [0, 1, 2].forEach(i => c.at(185 + i * 172, () => snd('rub', 0, i))); c.at(750, () => snd('shine')); [0, 1, 2].forEach(i => c.at(820 + i * 60, () => snd('coin', 0, i)));
  [[-56, -76, 745], [-14, -108, 800], [22, -72, 850]].forEach(([x, y, s]) => c.draw(s, 230, (g, p) => { g.translate(m.x + x * S * z, m.y + y * S * z); g.globalAlpha = arc(p) * .85; g.rotate(p * .5); SHs(g, 17 * z * (.6 + .5 * arc(p))); }, true));
  const to = c.chip || {x:c.W / 2, y:c.H * .9}; for(let i = 0; i < 4; i++) spr(c, 44, 44, coinF(17), 740 + i * 34, 220, (t, p) => ({x:mix(m.x + (i * 22 - 33) * z, to.x, p * p), y:mix(m.y - 60 * z, to.y, p * p) - arc(p * .9) * (120 + i * 14) * z, sx:max(.16, abs(cos(p * 8 + i))), sy:1, o:k(p, 0, .08) * (1 - k(p, .9, 1))}));
  return d; };
const SHs = (g, r) => { g.beginPath(); for(let i = 0; i < 4; i++){ const a = i * PI / 2; g.lineTo(cos(a) * r, sin(a) * r); g.lineTo(cos(a + PI / 4) * r * .24, sin(a + PI / 4) * r * .24); } g.closePath(); g.fillStyle = '#fffdf0'; g.fill(); };
['do_gold', 'do_gem', 'do_feed', 'polish'].forEach(x => { R['derby.' + x].real = true; });

/* ======================= Buehne fuer Rennen und Absage ======================= */
{ document.getElementById('dbRaceCss')?.remove(); const st = document.createElement('style'); st.id = 'dbRaceCss'; st.textContent = `
#roomScreen[data-dbrace] .evx-ui{opacity:0!important;pointer-events:none!important;transition:opacity .1s}
#roomScreen[data-dbrace] .evx-shade{opacity:.28;transition:opacity .3s}
#roomScreen[data-dbrace="run"] .evx-bg :is(.db-lanes,.db-pole,.ea-mote){display:none}
.db-race{position:absolute;inset:0;overflow:hidden;z-index:6;user-select:none}
.db-st{position:absolute;left:0;top:0;width:1280px;height:720px;transform-origin:0 0}
.db-st>*{position:absolute;left:0;top:0}.db-st>.db-mv{will-change:transform}.db-st svg{display:block;overflow:visible}
.db-hud{position:absolute;left:0;right:0;top:54px;display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none}
.db-tt{display:grid;place-items:center;height:78px}
.db-tt>div{grid-area:1/1;font:400 62px/1.1 'Lilita One',sans-serif;color:var(--k,#ffe9b0);-webkit-text-stroke:10px ${OL};paint-order:stroke fill;text-shadow:0 5px 0 rgba(20,11,28,.55);white-space:nowrap}
.db-tk{display:flex;gap:12px;justify-content:center}
.db-tk.g4{display:grid;grid-template-columns:auto auto;gap:8px 12px}
.db-tk>div{position:relative;display:flex;align-items:center;gap:7px;padding:7px 12px 7px 10px;border-radius:12px;border:2px solid #6a4a34;background:linear-gradient(#3b2a30,#1c1420);width:254px;box-sizing:border-box}
.db-tk .pp{flex:none;width:34px;display:grid;place-items:center}
.db-tk .bb{flex:none;width:54px;height:34px}.db-tk .bb svg{width:54px;height:34px;display:block;overflow:visible}
.db-tk span{font:600 13px/1.25 Nunito,Inter,sans-serif;color:#e8dccb;text-align:left;white-space:nowrap;min-width:0;overflow:hidden;text-overflow:ellipsis}
.db-tk em{font-style:normal;font-weight:800;font-size:14.5px;color:#ffd35a}
.db-tk .won{border-color:#ffd35a;background:linear-gradient(#5a4420,#2a1c12)}.db-tk .won em{color:#8dff9a}
.db-tk .lost em{color:#ff9a8a}.db-tk .lost .pp,.db-tk .lost .bb{filter:saturate(.35) brightness(.75)}`; document.head.appendChild(st); }

const off = () => { try { return PREVIEW || FASTFWD || gxOff() || EVOFX.calm(); } catch(x){ return true; } };
const rate = () => Math.min(2, Math.max(1, (typeof OPT !== 'undefined' && +OPT.speed) || 1)) / (typeof gxK === 'function' ? gxK() : 1);
let CUR = null;
window.EVDERBY_stop = () => { if(CUR) CUR.end(); };
/* Zeitleiste: draw(t) je Bild, cues [[s, fn]], Laenge T, Klick beendet ab skip. Notbremse per setTimeout fuer Fenster im Hintergrund */
function stage(mode, T, skip){ if(CUR) CUR.end(); const rs = document.getElementById('roomScreen'), bg = rs && rs.querySelector('.evx-bg[data-t="derby"] svg'); if(!bg) return null;
  const el = document.createElement('div'); el.className = 'db-race'; el.innerHTML = '<div class="db-st"></div><div class="db-hud"></div>'; const st = el.firstChild;
  const fit = () => { const a = bg.getBoundingClientRect(), b = rs.getBoundingClientRect(), fx = b.width / rs.offsetWidth || 1, s = max(a.width / 1280, a.height / 720) / fx; st.style.transform = `translate(${(((a.left - b.left) + a.width / 2) / fx - 640 * s).toFixed(2)}px,${(((a.top - b.top) + a.height / 2) / fx - 360 * s).toFixed(2)}px) scale(${s.toFixed(4)})`; X.k = s; };
  const X = {el, st, hud:el.lastChild, t:0, k:1, cues:[], bus:null, draw:null, done:false}; let raf = 0, last = 0, res; X.p = new Promise(r => { res = r; });
  try { const A = citAud(); if(A){ X.bus = A.ctx.createGain(); X.bus.connect(A.g.sfx); if(A.g.sfxRev) X.bus.connect(A.g.sfxRev); X.ctx = A.ctx; } } catch(x){}
  const fb = window.EVDERBY_manual ? 0 : setTimeout(() => X.end(), T * 1700 / rate() + 2000);
  X.end = () => { if(X.done) return; X.done = true; cancelAnimationFrame(raf); clearTimeout(fb); removeEventListener('resize', fit); el.remove(); delete rs.dataset.dbrace; if(CUR === X) CUR = null;
    if(X.bus){ const b = X.bus, n = X.ctx.currentTime; try { b.gain.setValueAtTime(1, n); b.gain.linearRampToValueAtTime(0, n + .25); } catch(x){} setTimeout(() => { try { b.disconnect(); } catch(x){} }, 400); } X.draw = null; res(); };
  X.step = dt => { if(X.done) return; if(off() || !el.isConnected || !bg.isConnected) return X.end(); X.t += dt; for(const q of X.cues) if(!q[2] && X.t >= q[0]){ q[2] = 1; if(X.t - q[0] < .3) try { q[1](); } catch(x){} } try { X.draw(min(X.t, T), dt); } catch(x){ console.error('ev_derby_fx', x); return X.end(); } if(X.t >= T) X.end(); };
  const loop = now => { const dt = min(.1, (now - (last || now)) / 1000) * rate(); last = now; X.step(dt); if(!X.done && !window.EVDERBY_manual) raf = requestAnimationFrame(loop); };
  X.go = () => { fit(); addEventListener('resize', fit); el.addEventListener('click', () => { if(X.t >= skip) X.end(); }); rs.appendChild(el); rs.dataset.dbrace = mode; CUR = X; X.step(0); if(!window.EVDERBY_manual) raf = requestAnimationFrame(loop); return X.p; };
  return X; }
window.EVDERBY_step = s => { if(CUR) CUR.step(s); return CUR ? CUR.t : null; };   // nur fuer Videos mit kontrollierter Uhr (EVDERBY_manual = true)

/* ======================= Rennverlauf ======================= */
const spline = (p, t) => { if(t <= p[0][0]) return p[0][1]; const n = p.length; if(t >= p[n - 1][0]) return p[n - 1][1]; let i = 0; while(t > p[i + 1][0]) i++; const a = p[max(0, i - 1)], b = p[i], c = p[i + 1], e = p[min(n - 1, i + 2)], h = c[0] - b[0], u = (t - b[0]) / h, flat = b[1] === c[1], m0 = flat || a[1] === b[1] && i ? 0 : (c[1] - a[1]) / (c[0] - a[0] || 1) * h, m1 = flat || c[1] === e[1] && i < n - 2 ? 0 : (e[1] - b[1]) / (e[0] - b[0] || 1) * h; return (2 * u ** 3 - 3 * u * u + 1) * b[1] + (u ** 3 - 2 * u * u + u) * m0 + (-2 * u ** 3 + 3 * u * u) * c[1] + (u ** 3 - u * u) * m1; };
const TAU = [0, .15, .3, .45, .6, .75, .88, 1], BASE = [0, .105, .265, .43, .59, .75, .88, 1];
/* Abstand zum gemeinsamen Takt; erste Zeile Sieger, danach die Gegner in der Reihenfolge des Einlaufs. trip = Stolpern [Laeufer, tau] */
const PLAY = [
  {w:[0, -.03, -.075, -.1, -.085, -.055, -.02, 0], r:[[0, .015, .045, .06, .05, .038, .014, -.024], [0, -.01, -.03, .005, .035, .03, -.002, -.055], [0, .05, .08, .03, -.02, -.05, -.075, -.105]]},                    // Aufholjagd von hinten
  {w:[0, .03, .065, .03, -.01, -.022, .004, 0], r:[[0, .01, -.005, .04, .055, .028, -.002, -.02], [0, -.025, -.055, -.035, .012, .036, .006, -.05], [0, -.03, -.02, -.055, -.075, -.055, -.07, -.11]]},                  // Zweikampf, jeder fuehrt einmal
  {w:[0, .045, .085, .095, .01, -.045, -.016, 0], trip:[0, .5], r:[[0, .01, .02, .025, .04, .034, .012, -.022], [0, -.02, -.045, -.02, .02, .03, .002, -.05], [0, .03, .03, -.01, -.045, -.06, -.07, -.1]]}];        // Fuehrender stolpert und kommt zurueck
const LONE = [[[0, 0], [.34, .46], [.42, .5], [.58, .5], [.66, .55], [1, 1]], [[0, 0], [.55, .74], [.66, .87], [.8, .87], [.86, .9], [1, 1]]];   // allein: bleibt stehen und schaut sich um
const hash = s => { let h = 2166136261; for(let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); return (h ^ h >>> 15) >>> 0; };
const GO = .55, RUN = 2.75, CROSS = GO + RUN, NOSE = 116, XL = y => 1082 + (y - 404) * .07;
const warp = r => r <= .75 ? r * 1.084 : .813 + .187 * (q => q * 1.45 - q * q * .45)((r - .75) / .25);   // kurz vor dem Ziel Zeitlupe
function plan(db, vr){ const run = db.lanes.filter(x => !db.full.includes(x)), win = run.includes(db.win) ? db.win : run[0], h = hash(db.lanes.join() + db.full.join() + win + (db.bets || []).map(b => b.h + b.k).join()), v = vr == null ? h : vr, tr = D.track(db.lanes.length), B = {};
  const P0 = PLAY[v % PLAY.length], riv = run.filter(x => x !== win); if((h >> 3) & 1) riv.reverse(); if(riv.length > 2 && (h >> 4) & 1) riv.push(riv.shift());
  db.lanes.forEach((key, i) => { const s = tr.s[i], y = tr.y[i], n0 = D.X0 + NOSE * s, fin = XL(y), o = B[key] = {key, i, s, y, fat:db.full.includes(key), win:key === win, x0:D.X0, trip:null}; if(o.fat){ o.trot = db.full.indexOf(key) % 2 === 0 ? 46 : 0; return; }
    let f; if(run.length === 1){ const p = LONE[v % 2]; f = spline.bind(null, p); o.look = v % 2 ? [.66, .8] : [.42, .58]; } else { const ix = o.win ? -1 : riv.indexOf(key), q = o.win ? P0.w : P0.r[ix], ps = TAU.map((t, j) => [t, BASE[j] + q[j]]); f = spline.bind(null, ps); if(P0.trip && P0.trip[0] === ix + 1) o.trip = P0.trip[1]; o.rank = ix + 1; }
    o.rank = o.rank || 0; const at = r => n0 + (fin - n0) * f(run.length === 1 ? r : warp(r)), xc = at(1), v0 = (xc - at(.985)) / (.015 * RUN), xe = o.win ? fin + 104 : max(xc + 24, fin + [0, 34, -6, -48][o.rank]), bt = .7;
    o.x = t => { const r = (t - GO) / RUN; if(r <= 0) return o.x0; if(r <= 1) return at(r) - NOSE * s; const u = cl((t - CROSS) / bt), v1 = min(v0 * bt, (xe - xc) * 2.9); return (2 * u ** 3 - 3 * u * u + 1) * xc + (u ** 3 - 2 * u * u + u) * v1 + (-2 * u ** 3 + 3 * u * u) * xe - NOSE * s; }; });
  return {run, win, B, v, bt:.7}; }

const STR = 38, RX = [67, -6, -66], PH = [0, .5, 0, .5, 0, .5].map((a, l) => l < 3 ? [.5, 0, .5][l] : [0, .5, 0][l - 3]);
/* Fuesse nach gelaufener Strecke (Dreifuss-Gang): halber Takt Stand, halber Takt Schwung; g blendet von/zur Ruhe */
const gait = (dist, g, st = STR, lift = 15) => PH.map((p0, l) => { const q = ((dist / (2 * st) + p0) % 1 + 1) % 1, cx = RX[l % 3] + (l < 3 ? 8 : 0), sw = q >= .5, u = sw ? (q - .5) * 2 : q * 2, x = sw ? mix(-st / 2, st / 2, ease.sm(u)) : mix(st / 2, -st / 2, u), y = sw ? -lift * sin(u * PI) : 0; return [mix(REST[l][0], cx + x, g), y * g]; });

window.EVDERBY_race = (ev, opt = {}) => { ev = ev || S.event; const db = ev && ev.db; if(!db || off() || document.hidden) return Promise.resolve(); const hasB = (db.bets || []).length, T = CROSS + (hasB ? 3.1 : 2.5), X = stage('run', T, CROSS + .1); if(!X) return Promise.resolve();
  const Q = plan(db, opt.variant), W = Q.B[Q.win], V = KN[Q.win], sm = ease.sm, DP = min(2, devicePixelRatio || 1), cv = (x, y, w, h, q) => { const c = document.createElement('canvas'); c.width = w * q; c.height = h * q; c.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; const g = c.getContext('2d'); g.scale(q, q); g.translate(-x, -y); return [c, g]; };   // nur so gross wie noetig: jedes Bild wird die ganze Flaeche neu uebertragen
  const [dc, dg] = cv(0, 400, 1280, 320, 1), [cc, cg] = cv(980, 0, 300, 720, DP); cc.style.display = 'none'; X.st.appendChild(dc);
  /* Helden stehen an der Startlinie ihrer Bahn, sobald die Kaefer weg sind */
  const fans = []; db.lanes.forEach(key => { const o = Q.B[key]; if(o.fat) return; (db.bets || []).filter(b => b.k === key && S.heroes[b.h]).forEach((b, j, a) => { const d = document.createElement('div'); d.className = 'db-mv'; d.innerHTML = `<div style="position:absolute;left:5px;bottom:-4px;width:44px;height:9px;border-radius:50%;background:#8a5430;opacity:.45"></div><div class="hh" style="position:absolute;left:0;bottom:0;line-height:0;filter:drop-shadow(0 0 1px ${OL})">${heroPortrait(b.h, 54, true)}</div>`; d.style.opacity = '0'; X.st.appendChild(d); const nx = Q.B[db.lanes[o.i + 1]]; { const st = a.length > 1 ? min(52, 150 / (a.length - 1)) : 0; d._x = (nx && nx.fat ? 300 : 76 - (a.length - 1) * st / 2) + j * st; }   // liegt darunter ein satter Kaefer, steht der Held rechts daneben
    d._y = o.y; d._w = o.win; d._o = o; d._i = j; d._h = d.lastChild; fans.push(d); }); });
  const bugs = db.lanes.map(key => { const o = Q.B[key], d = document.createElement('div'), w = 300 * o.s, hh = 170 * o.s; d.className = 'db-mv'; d.style.width = w + 'px'; d.style.height = hh + 'px'; d.innerHTML = `<svg viewBox="-150 -160 300 170" width="${w}" height="${hh}"><ellipse class="sh" cx="0" cy="1" rx="88" ry="8" fill="#8a5430" opacity=".45"/><g class="rb">${D.beetle(key, {rig:true})}</g><g class="zz" opacity="0">${o.fat ? D.ZZ : ''}</g></svg>`; X.st.appendChild(d); return Object.assign(o, {d, rg:D.rig(d.querySelector('.rb')), rb:d.querySelector('.rb'), sh:d.querySelector('.sh'), zz:d.querySelector('.zz'), px:o.x0, step:0, pv:0}); });
  const fl = document.createElement('div'); fl.style.cssText = 'left:1170px;top:440px'; fl.innerHTML = `<svg viewBox="1170 440 110 280" width="110" height="280">${D.flagG()}</svg>`; X.st.append(fl, cc);
  /* Kopfzeile und Wettzettel */
  X.hud.innerHTML = `<div class="db-tt"><div class="a">Ready</div><div class="b" style="opacity:0">Go!</div><div class="c" style="opacity:0;--k:${V.c[0]}">${V.n} wins!</div></div><div class="db-tk${hasB > 3 ? ' g4' : ''}">${(db.bets || []).filter(b => S.heroes[b.h]).map(b => `<div data-w="${b.k === Q.win ? 1 : 0}"><div class="pp">${heroPortrait(b.h, 30, true)}</div><div class="bb">${D.portrait(b.k, false)}</div><span>${S.heroes[b.h].name}<br><em>${b.gem ? gemTitle(b.gem).split(' ')[0] + ' gem' : D.stake(b)}</em></span></div>`).join('')}</div>`;
  const [ha, hb, hc] = X.hud.querySelectorAll('.db-tt>div'), tk = [...X.hud.querySelectorAll('.db-tk>div')], pay = db.pay || (() => { try { return evL([150, 175, 200, 225]); } catch(x){ return 200; } })(), list = (db.bets || []).filter(b => S.heroes[b.h]);
  const put = (e, o, s) => { const v = `${o.toFixed(3)}|${s.toFixed(3)}`; if(e._v !== v){ e._v = v; e.style.opacity = o.toFixed(3); e.style.transform = `scale(${s.toFixed(3)})`; } };
  const dust = [], conf = []; let seed = 7, rn = () => (seed = (seed * 16807) % 2147483647) / 2147483647, paid = false;
  const puff = (x, y, s, v = 1) => { if(dust.length < 90) dust.push({x, y:y - 3, vx:-(30 + rn() * 50) * v, vy:-(14 + rn() * 26), r:(6 + rn() * 6) * s, t:0, l:.34 + rn() * .2}); };
  X.draw = (t, dt) => { const crouch = sm(k(t, .22, .46)) * (1 - ease.out(k(t, GO, GO + .12)));
    for(const o of bugs){ const s = o.s; let p = {}, x = o.x0, hop = 0;
      if(o.fat){ const tr = o.trot, t1 = tr ? 1.5 : .3, mv = tr ? k(t, GO, t1) : 0, dx = tr * sm(mv), nap = ease.io(k(t, t1 + .05, t1 + .4)), br = sin((t - t1) * 2.5) * nap; x += dx;
        p = {feet:gait(dx / s, arc(mv) > 0 ? min(1, arc(mv) * 3) : 0, 22, 8).map((q, l) => [mix(q[0], NAP[l][0], nap), q[1] * (1 - nap)]), by:13 * nap + (tr ? abs(sin(dx / s / 22 * PI)) * -2 * arc(mv) : 0), a:tr ? sin(dx / s / 22 * PI) * 1.2 * (1 - nap) : 0, hd:8 * sm(k(t, t1 - .35, t1 + .1)) * (1 - nap * .6), sx:D.FAT[0] * (1 + .012 * br), sy:D.FAT[1] * (1 + .03 * br), eye:nap > .55 ? 'c' : t > (tr ? 1 : .05) ? 'd' : 'o', ant:[14 * nap, 10 * nap]}; o.zz.setAttribute('opacity', k(t, t1 + .45, t1 + .7).toFixed(2)); }
      else { x = o.x(t); const v = dt > 0 ? (x - o.px) / dt : o.pv; o.pv = mix(o.pv, v, .35); const dist = (x - o.x0) / s, sp = cl(o.pv / 380, 0, 1.4), g = t < GO ? 0 : t < CROSS ? max(min(1, k(t, GO, GO + .14)), 0) * cl(o.pv / 60 + (t < GO + .2 ? 1 : 0)) : cl(o.pv / 90), ph = dist / STR * PI, br = sin(t * 3 + o.i);
        const brake = t > CROSS ? arc(k(t, CROSS + .08, CROSS + .72)) : 0; let a = -1.4 * sin(ph * 2) * g * .6, by = -abs(sin(ph)) * 3.4 * g + br * .9 * (1 - g) + crouch * 6 + brake * 3, bx = -crouch * 7 + sp * 3 * g, hd = sin(ph) * 3 * g - sp * 4 * g + crouch * 5, ey = 'o', al = -24 * min(1, sp) * g, aj = sin(t * 26 + o.i * 2) * 5 * g + sin(t * 4.2 + o.i) * 7 * (1 - g), sx = 1, sy = 1;
        a += -5 * arc(k(t, GO, GO + .3)) + brake * 4.5;
        if(o.trip != null){ const u = (t - GO) / RUN, tp = arc(k(u, o.trip - .03, o.trip + .1)); a += tp * 9; by += tp * 7; hd += tp * 10; if(tp > .2) ey = 'd'; if(tp > .3 && rn() < .5) puff(x + 60 * s, o.y, s, .4); }
        if(o.look){ const u = (t - GO) / RUN, w = k(u, o.look[0], o.look[1]); if(w > 0 && w < 1){ const q = sin(w * 2 * PI); hd += -14 * max(0, q) + 9 * max(0, -q); aj += sin(w * 8 * PI) * 12; } }
        if(t > CROSS + .55){ const u = t - CROSS - .55; if(o.win){ ey = 'h'; const c = u / .46, n = Math.floor(c), q = c - n; if(n < 4){ hop = 4 * q * (1 - q) * (n ? 30 : 36); const ld = max(0, 1 - q * 7) + max(0, q * 7 - 6); sy = 1 - .05 * ld; by += 4 * ld; a += -5 * sin(q * PI); hd += -12 * sin(q * PI); } aj += sin(t * 16) * 12; }
          else { const w = sm(k(u, 0, .3)); ey = 'd'; hd += 11 * w; by += 3 * w; al += 30 * w; aj *= 1 - w * .7; } }
        let F = gait(dist, g); if(hop > 0) F = F.map((q, l) => [q[0] + (RX[l % 3] * .92 - q[0]) * min(1, hop / 14) * .6, q[1] + min(7, hop * .3)]);
        p = {feet:F, bx, by, a, hd, sx, sy, eye:ey, ant:[al + aj, al * .8 - aj * .7]};
        const st = Math.floor(dist / STR); if(st !== o.step && g > .3){ o.step = st; puff(x - 62 * s, o.y, s); if(sp > .9) puff(x - 20 * s, o.y, s * .7); } if(brake > .25 && rn() < .55) puff(x + 62 * s, o.y, s, -1.5); o.px = x; }
      o.rg.set(p); o.d.style.transform = `translate3d(${(x - 150 * s).toFixed(2)}px,${(o.y - 160 * s).toFixed(2)}px,0)`; if(hop || o.hp){ o.rb.setAttribute('transform', `translate(0 ${(-hop).toFixed(2)})`); o.sh.setAttribute('transform', `scale(${(1 - hop * .006).toFixed(3)} 1)`); o.hp = hop; } }
    /* Staub hinter den Kaefern */
    if(dust.length || dg._v) dg.clearRect(0, 380, 1280, 340); dg._v = dust.length; for(let i = dust.length; i--;){ const q = dust[i]; q.t += dt; const u = q.t / q.l; if(u >= 1){ dust.splice(i, 1); continue; } dg.globalAlpha = .8 * (1 - u) * min(1, u * 8); dg.fillStyle = '#fff0c8'; dg.beginPath(); dg.ellipse(q.x + q.vx * q.t, q.y + q.vy * q.t, q.r * (.5 + u), q.r * (.38 + u * .8), 0, 0, 7); dg.fill(); }
    /* Helden */
    for(const f of fans){ if(!f._s && f._o.px - 92 * f._o.s > f._x + 54) f._s = t;   // erst wenn der Kaefer vorbei ist
      const a = f._s ? k(t, f._s, f._s + .25) : 0, u = t - CROSS, j = t < CROSS ? max(0, sin(t * 9 + f._i * 1.7)) * 5 : f._w ? abs(sin(u * 7.5 + f._i)) * 17 : 0, dr = t > CROSS && !f._w ? sm(k(u, .1, .5)) : 0; f.style.opacity = a.toFixed(2); f.style.transform = `translate3d(${f._x}px,${f._y}px,0)`; f._h.style.transform = `translateY(${(-j).toFixed(1)}px) rotate(${(dr * 7).toFixed(1)}deg)`; f._h.style.transformOrigin = '50% 100%'; }
    /* Konfetti */
    if(t > CROSS){ if(!conf.length){ cc.style.display = ''; const cs = ['#e0503c', '#f0b43c', '#1f8f8a', '#fff2d4', '#8a4ab0', V.c[1], V.c[0]]; for(let i = 0; i < 64; i++){ const q = i % 2, y0 = q ? 716 : 404; conf.push({x:XL(y0) + (q ? 84 : 40) + rn() * 14, y:y0, vx:(rn() - .5) * (q ? 420 : 380), vy:-(q ? 520 + rn() * 420 : 200 + rn() * 260), r:rn() * 6, w:4 + rn() * 9, c:cs[i % 7], d:rn() * .12}); } }
      const u = t - CROSS, al = 1 - k(t, T - .5, T); cg.clearRect(0, 0, 1280, 720); cg.lineWidth = 1.6; cg.strokeStyle = OL; for(const q of conf){ const s = u - q.d; if(s < 0) continue; const f = (1 - Math.exp(-2.1 * s)) / 2.1, x = q.x + q.vx * f + sin(s * 3 + q.r) * 8, y = q.y + q.vy * f + 150 * s * s * .5 + 46 * s; if(y > 740) continue; cg.globalAlpha = al; cg.save(); cg.translate(x, y); cg.rotate(q.r + s * q.w * .4); cg.scale(1, max(.18, abs(cos(s * q.w)))); cg.fillStyle = q.c; cg.fillRect(-5.5, -3.8, 11, 7.6); cg.strokeRect(-5.5, -3.8, 11, 7.6); cg.restore(); } }
    /* Kopfzeile */
    put(ha, k(t, .1, .2) * (1 - k(t, GO - .05, GO)), 1 + .04 * k(t, 0, GO)); put(hb, k(t, GO - .02, GO + .03) * (1 - k(t, GO + .55, GO + .8)), mix(1.35, 1, ease.out(k(t, GO, GO + .18)))); const w = k(t, CROSS + .06, CROSS + .34); put(hc, min(1, w * 3), w <= 0 ? .6 : mix(.6, 1, ease.back(w)));
    const ti = k(t, GO + .5, GO + .8); tk.forEach((e, i) => { const u = k(t, CROSS + .5 + i * .12, CROSS + .78 + i * .12); put(e, ti, mix(.9, 1, ease.out(ti)) * (1 + (e.dataset.w === '1' ? .1 : .04) * arc(u)));
      if(u > .35 && !e._d){ e._d = 1; const b = list[i], won = e.dataset.w === '1'; e.classList.add(won ? 'won' : 'lost'); e.querySelector('em').textContent = won ? b.gem ? 'Won 3 more gems' : `Won ${pay} gold` : b.gem ? 'Lost the gem' : `Lost ${b.gold} gold`; } }); };
  const q = X.cues, B = X.bus; q.push([.02, () => snd('crowd', B, .8)], [GO - .01, () => snd('gong', B)], [GO + .5, () => snd('crowd', B, 1.3)], [GO + 1.6, () => snd('crowd', B, 1.4)], [CROSS - .02, () => { snd('cheer', B); snd('fanfare', B); }], [CROSS + .1, () => snd('skid', B)]); for(let t = GO + .05; t < CROSS - .2; t += .5) q.push([t, () => snd('patter', B, Q.run.length)]); if(hasB) tk.forEach((e, i) => { if(e.dataset.w === '1') q.push([CROSS + .6 + i * .12, () => { snd('coin', B, 0); setTimeout(() => X.done || snd('coin', B, 2), 90); }]); });
  return X.go(); };
window.EVDERBY_plan = plan;   // nur fuer Tests

/* ======================= Alle satt: kein Rennen ======================= */
window.EVDERBY_cancel = ev => { ev = ev || S.event; if(!ev || !ev.db || off() || document.hidden) return Promise.resolve(); try { D.sync(ev); } catch(x){} const T = 2.7, X = stage('nap', T, .5); if(!X) return Promise.resolve();
  let w = ''; for(let i = 0; i < 9; i++){ const a = i * .7, r = 34 - i % 3 * 5; w += `M${(cos(a) * r).toFixed(1)} ${(sin(a) * r).toFixed(1)}Q${(cos(a + 1.1) * r * 1.35).toFixed(1)} ${(sin(a + 1.1) * r * 1.35).toFixed(1)} ${(cos(a + 2.2) * r).toFixed(1)} ${(sin(a + 2.2) * r).toFixed(1)}Q${(cos(a + 3.4) * r * .5).toFixed(1)} ${(sin(a + 3.4) * r * .5).toFixed(1)} ${(cos(a + 4.4) * r * .85).toFixed(1)} ${(sin(a + 4.4) * r * .85).toFixed(1)}`; }
  const sh = document.createElement('div'), b = document.createElement('div'); sh.className = b.className = 'db-mv'; sh.innerHTML = `<svg width="100" height="16" viewBox="-50 -8 100 16"><ellipse rx="40" ry="6" fill="#8a5430" opacity=".45"/></svg>`; b.innerHTML = `<svg width="100" height="100" viewBox="-50 -50 100 100"><circle r="33" fill="#8a5c2c" opacity=".55"/>${L(w, OL, 7.5)}${L(w, '#d8a252', 3.6)}</svg>`; X.st.append(sh, b);
  X.hud.innerHTML = `<div class="db-tt"><div class="a">No race today</div></div><div class="db-tk"><div style="width:auto"><span style="font-size:15px;padding:0 4px 0 6px">Every scarab is full and fast asleep.</span></div></div>`; const h = X.hud.querySelector('.a'), s2 = X.hud.querySelector('.db-tk');
  X.draw = t => { const o = 1 - k(t, T - .3, T), a = k(t, .12, .38); h.style.opacity = (min(1, a * 2) * o).toFixed(2); h.style.transform = `scale(${mix(.7, 1, ease.back(a)).toFixed(3)})`; s2.style.opacity = (k(t, .35, .6) * o).toFixed(2);
    const p = t / T, x = mix(-70, 1370, p), y = abs(sin(p * 5 * PI)) * 62 * (1 - p * .3), sq = y < 9 ? 1 - (9 - y) * .012 : 1; b.style.transform = `translate3d(${(x - 50).toFixed(1)}px,${(672 - y - 50).toFixed(1)}px,0) rotate(${(p * 1900).toFixed(1)}deg) scale(${sq.toFixed(3)})`; sh.style.transform = `translate3d(${(x - 50).toFixed(1)}px,702px,0) scale(${(1 - y * .006).toFixed(3)})`; };
  X.cues.push([.05, () => snd('aww', X.bus)], [.3, () => snd('roll', X.bus)], [.9, () => snd('snore', X.bus)]); return X.go(); };
})();
