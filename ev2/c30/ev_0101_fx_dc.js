/* 01.01.2027 (Grafiker): Auswahl-Animationen + Klaenge fuer The Bureau of Corrections (bureau.file/cosign/refund/number).
   Rezepte fuer EVOFX (evoptfx.js), muss danach geladen werden. Nur Anzeige, kein Spiel-Zufall. Zeiten in echter Rezeptzeit (f.real), laufen ueber EVTEMPO.
   Bauteile sind fertige SVG-Bilder, bewegt nur per transform/opacity; alles wird vom Motor nach Ablauf entfernt. */
(() => {
if(typeof EVOFX === 'undefined') return;
const {R, ease, cl, seg} = EVOFX, OL = '#140b1c', F = `font-family="'Lilita One',sans-serif" text-anchor="middle"`;
const P = (d, c, w = 3, e = '') => `<path d="${d}" fill="${c}"${w ? ` stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"` : ''} ${e}/>`, L = (d, c, w = 2, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const RC = (x, y, w, h, c, s = 3, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"${s ? ` stroke="${OL}" stroke-width="${s}"` : ''}/>`, EL = (x, y, a, b, c, s = 0) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"${s ? ` stroke="${OL}" stroke-width="${s}"` : ''}/>`;
/* Bild mit Mitte (0,0): move(x, y, r, s, o) */
const spr = (c, w, h, body, s, d, f, par) => { const el = document.createElement('div'), W = w * ZF(c), H = h * ZF(c); el.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;will-change:transform`; el.innerHTML = `<svg viewBox="${-w / 2} ${-h / 2} ${w} ${h}" width="${W}" height="${H}" style="display:block;overflow:visible">${body}</svg>`;
  return c.domEl(el, s, d, (e, p, t) => { const q = f(t, p, el) || {}; e.style.transform = `translate(${(q.x - W / 2).toFixed(1)}px,${(q.y - H / 2).toFixed(1)}px) rotate(${q.r || 0}deg) scale(${q.sx == null ? q.s == null ? 1 : q.s : q.sx},${q.sy == null ? q.s == null ? 1 : q.s : q.sy})`; e.style.opacity = String(q.o == null ? 1 : q.o); }); };
const ZF = c => c.z * 1.18;
const k = (t, a, b) => cl((t - a) / (b - a)), mix = (a, b, p) => a + (b - a) * p, out = (t, d) => 1 - k(t, d - 150, d);
const start = (c, d, col = 'rgba(240,192,112,.8)') => { c.pulse(); c.dim(.55, 0, d, '10,7,8'); c.glow(c.mid.x, c.mid.y, 230 * c.z, col, 60, d - 100, .4); };

/* Klaenge: Holz, Papier, kleine Glocke; Pegel wie evoptfx */
function snd(kind){ let A = null; try { A = citAud(); } catch(x){} if(!A) return; const c = A.ctx, t = c.currentTime + .01, o = A.g.sfx;
  const noise = (at, dur, type, f, q, pk, a = .001) => { const n = citNoise(c, t + at, dur + .02), x = c.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; const g = citEnv(c, t + at, a, pk, dur); n.connect(x); x.connect(g); g.connect(o); };
  const tone = (at, f, dur, type, pk, f2) => { const s = c.createOscillator(), g = citEnv(c, t + at, .004, pk, dur); s.type = type; s.frequency.setValueAtTime(f, t + at); if(f2) s.frequency.exponentialRampToValueAtTime(f2, t + at + dur); s.connect(g); g.connect(o); s.start(t + at); s.stop(t + at + dur + .1); };
  if(kind === 'stamp'){ tone(0, 92, .2, 'sine', .3, 48); noise(0, .09, 'lowpass', 750, .8, .22); noise(.012, .05, 'bandpass', 1300, 2, .07); }
  else if(kind === 'shred') for(let i = 0; i < 15; i++) noise(i * .038, .03, 'bandpass', i % 2 ? 820 : 1060, 2.5, .07);
  else if(kind === 'paper'){ noise(0, .16, 'bandpass', 900, .9, .07, .03); tone(.1, 110, .1, 'sine', .12, 70); }
  else if(kind === 'pen') [0, .09, .17, .28, .35, .45, .53].forEach((a, i) => noise(a, .055, 'bandpass', 1250 + i % 3 * 180, 1.6, .05, .012));
  else if(kind === 'seal'){ tone(0, 120, .16, 'sine', .2, 66); noise(0, .14, 'lowpass', 520, .8, .13, .01); }
  else if(kind === 'coin'){ tone(0, 784, .22, 'triangle', .035); tone(.05, 988, .2, 'triangle', .028); }
  else if(kind === 'count') for(let i = 0; i < 13; i++) noise(i * .046, .022, 'bandpass', 1050 + i * 14, 4, .085);
  else if(kind === 'till'){ noise(0, .16, 'lowpass', 620, .8, .17); tone(0, 130, .14, 'triangle', .1, 90); [659, 880].forEach((f, i) => tone(.03 + i * .05, f, .4, 'triangle', .035)); }
  else if(kind === 'crank') for(let i = 0; i < 6; i++) noise(i * .055, .03, 'bandpass', 760, 3.5, .08);
  else if(kind === 'flap') [0, .06, .2].forEach((a, i) => noise(a, .035, 'bandpass', [980, 820, 660][i], 3, [.08, .11, .14][i]));
  else if(kind === 'ding'){ tone(0, 698, .6, 'sine', .055); tone(0, 1046, .35, 'sine', .014); } }

const CARD = P('M-46 -66H46Q54 -66 54 -58V58Q54 66 46 66H-46Q-54 66 -54 58V-58Q-54 -66 -46 -66Z', '#efe2c2', 5) + P('M-42 -54H42V0H-42Z', '#3f6cb4', 3.4) + P('M-40 -2L-15 -33L2 -14L18 -40L40 -2Z', '#62bd90', 3) + EL(27, -41, 7, 7, '#ffe27a') + L('M-38 16H38M-38 30H38M-38 44H16', '#9a8a68', 5, .8) + L('M-46 -50V40', '#fff', 3, .35);
const VOID = `<rect x="-58" y="-23" width="116" height="46" rx="7" fill="#fff2e0" fill-opacity=".8" stroke="${OL}" stroke-width="12"/><rect x="-58" y="-23" width="116" height="46" rx="7" fill="#fff2e0" fill-opacity=".5" stroke="#e02c2c" stroke-width="6.5"/><text x="0" y="15" ${F} font-size="42" letter-spacing="3" fill="#e02c2c">VOID</text>`;
const STAMP = P('M-13 -62C-21 -84 21 -84 13 -62L9 -20H-9Z', '#a84e30', 4.5) + L('M-5 -66Q-7 -50 -5 -30', '#f0a070', 3.4, .45) + P('M-40 -22H40L46 6H-46Z', '#d89c44', 4.5) + L('M-34 -14H24', '#ffe6a8', 3, .5) + RC(-52, 6, 104, 14, '#d83a34', 4, 2);
const SHRED_B = RC(-88, -12, 176, 60, '#7c788c', 5, 10), SHRED_F = RC(-88, 0, 176, 48, '#8d899e', 5, 9) + L('M-78 10H-30', '#fff', 3.4, .3) + EL(-66, 31, 6, 6, '#ff5a48', 3) + EL(-46, 31, 6, 6, '#6ae08a', 3) + `<text x="24" y="37" ${F} font-size="17" fill="#2a2230">CORRECTIONS</text>`;
const STRIPS = (() => { let s = ''; for(let i = 0; i < 13; i++){ const x = -50 + i * 8.3, h = 96 + i * 37 % 30, b = (i % 3 - 1) * 4, d = `M${x} -70C${x - 4} ${-70 + h * .35} ${x + 5} ${-70 + h * .65} ${x + b} ${-70 + h}`; s += L(d, OL, 9) + L(d, ['#efe2c2', '#6a8cc0', '#efe2c2', '#e0553e'][i % 4], 5.4); } return s; })();
const PILE = [0, 1, 2, 3].map(i => `<g transform="translate(${(i % 2) * 5 - 2} ${12 - i * 8}) rotate(${[3, -4, 2, -2][i]})">${P('M-34 -6L30 -10L40 8L-26 13Z', i % 2 ? '#e0d0a8' : '#f6ecd2', 3.4)}${i === 3 ? L('M-20 -1L20 -3.5M-16 5L14 3', '#8a7a64', 2.6, .8) : ''}</g>`).join('');
const FORM = P('M-66 -86H36L66 -56V86H-66Z', '#f8efd8', 5) + P('M36 -86V-56H66Z', '#d0ba8a', 4) + `<text x="-14" y="-58" ${F} font-size="17" fill="#6a4a34">FORM 12</text>` + L('M-48 -40H46M-48 -22H46M-48 -4H46M-48 14H18', '#9a8a68', 4.4, .75) + L('M-48 62H30', '#6a4a34', 3, .7);
const SIG = 'M-46 52C-40 26 -30 24 -32 44C-34 62 -22 54 -18 42C-15 32 -9 38 -12 48C-14 56 -3 54 0 44C3 36 8 42 6 50C5 56 14 54 24 42';
const QUILL = P('M0 0L10 -30C6 -66 26 -104 62 -118C70 -82 54 -42 22 -26L4 4Z', '#3f92dc', 4) + L('M4 -4C20 -42 38 -78 58 -108', '#e8f8ff', 3.4) + L('M24 -52L16 -62M36 -74L28 -84M30 -46L44 -46M42 -68L54 -68', OL, 3, .5) + L('M0 2L6 -10', OL, 6);
const WAX = P('M-20 12L-26 42L-12 34L-4 46L2 18M2 18L10 46L16 33L30 38L20 10Z', '#a01c28', 4) + EL(0, 0, 25, 24, '#d8343e', 4.6) + EL(0, 0, 15.5, 15, '#8c1420') + P('M0 -11L3 -3L11 0L3 3L0 11L-3 3L-11 0L-3 -3Z', '#ff9a8c', 0) + L('M-16 -12Q-9 -19 0 -19', '#ffb0a8', 3, .45);
const SEALER = P('M-9 -58C-15 -80 15 -80 9 -58L8 -24H-8Z', '#6a3a24', 4.4) + RC(-21, -26, 42, 16, '#e8b450', 4.4, 4) + RC(-17, -10, 34, 10, '#b07c34', 4, 2);
const TILL_B = P('M-96 -2H96L106 34H-106Z', '#2c1810', 5), COINS = [[-66, 12], [-34, 10], [0, 12], [34, 10], [66, 12], [-50, 20], [-16, 21], [18, 21], [52, 20]].map(q => EL(q[0], q[1] + 5, 17, 8, '#b8741c', 3.4) + EL(q[0], q[1], 17, 8, '#ffd24a', 3.4)).join('');
const TILL_F = P('M-108 30H108V80Q108 88 100 88H-100Q-108 88 -108 80Z', '#96602f', 5) + L('M-98 40H98', '#f0c88a', 3.6, .45) + P('M-28 50H28V58Q28 72 0 72Q-28 72 -28 58Z', '#e0a848', 4) + EL(-88, 62, 5, 5, '#e8b450', 2.6) + EL(88, 62, 5, 5, '#e8b450', 2.6);
const COUNTER = RC(-76, -44, 152, 84, '#c48a3e', 5, 12) + L('M-64 -34H30', '#ffe6a8', 3.6, .5) + RC(-46, -28, 92, 40, '#1c1216', 4, 6) + RC(-84, 16, 14, 10, '#3a2014', 3.4, 2) + RC(70, 16, 14, 10, '#3a2014', 3.4, 2) + [-52, 52].map(x => EL(x, 27, 5, 5, '#8a5622', 2.6)).join('');
const MINI = c => P('M-19 -27H19V27H-19Z', '#f4d070', 3.6) + P('M-13.5 -21.5H13.5V21.5H-13.5Z', c, 2.4) + P('M0 -10L8 0L0 10L-8 0Z', '#ffe08a', 0);
const DISP_F = P('M-82 26V-22Q-82 -44 -60 -44H60Q82 -44 82 -22V26Z', '#c98f40', 5) + L('M-66 -24Q-64 -32 -54 -33', '#fff0c4', 4, .5) + EL(0, -12, 13, 13, '#e0503c', 4.4) + L('M-6 -16Q-3 -20 2 -20', '#ffc0b0', 3, .6) + RC(-60, 12, 120, 13, '#1c1014', 4, 3);
const TICKET = P('M-50 -70H50V58L37 48L25 58L12 48L0 58L-12 48L-25 58L-37 48L-50 58Z', '#fbf0d4', 4.6) + L('M-36 -36H36', '#a8946c', 4) + `<text x="0" y="30" ${F} font-size="62" fill="#b8282e">47</text>`;
const BOARD = RC(-78, -52, 156, 104, '#c08a3e', 5, 10) + `<text x="0" y="-31" ${F} font-size="16" letter-spacing="1.4" fill="#3a1e14">NOW SERVING</text>` + [-34, 34].map(x => RC(x - 29, -22, 58, 62, '#1a1018', 4, 5)).join('');
const HALF = (top, hi) => { const id = 'bfx' + (top ? 't' : 'b') + hi, y = top ? -20 : 9; return `<clipPath id="${id}"><rect x="-70" y="${y}" width="140" height="29"/></clipPath>` + [[-34, '4'], [34, '6']].map(q => RC(q[0] - 27, y, 54, 29, hi ? '#5a4652' : top ? '#3a2c34' : '#2a1e26', 0) + `<g clip-path="url(#${id})"><text x="${q[0]}" y="29" ${F} font-size="54" fill="#ffe6b0">${q[1]}</text></g>`).join(''); };

/* ---- File Form 12: Stempel auf die Karte, Aktenvernichter, Papierstapel zum Helden ---- */
R['bureau.file'] = c => { const d = 1060, z = ZF(c), m = {x:c.mid.x, y:c.mid.y - 46 * z}, sy = m.y + 108 * z; start(c, d, 'rgba(255,120,90,.8)');
  const mv = t => { const a = ease.out(k(t, 0, 170)), q = ease.in(k(t, 500, 560)) * .12 + k(t, 560, 800) * .88; return {x:mix(c.o.x, m.x, a), y:mix(c.o.y, m.y, a) + q * 190 * z + (t > 300 && t < 360 ? 7 * z * Math.sin((t - 300) / 60 * Math.PI) : 0), s:mix(.4, 1, ease.back(k(t, 0, 190)))}; };
  const sh = (t, e = 0) => ({x:m.x + (t > 540 && t < 800 ? Math.sin(t * .5) * 2 * z : 0), y:mix(c.H + 120 * z, sy, ease.out(k(t, 90, 280))) + e, o:out(t, 930)});
  spr(c, 176, 90, SHRED_B, 90, 840, t => sh(t + 90, 0));
  /* Karte verschwindet im Schlitz: sichtbar nur oberhalb der Oberkante des Vernichters */
  const hold = document.createElement('div'); hold.style.cssText = `position:absolute;left:0;top:0;width:100%;height:${sy - 4 * z}px;overflow:hidden`; c.domEl(hold, 0, 820, e => { e.style.opacity = '1'; });
  const card = spr(c, 108, 132, (c.info && c.info.card && window.EV01FX_card ? window.EV01FX_card(c.info.card) : CARD) + `<g class="bvoid" opacity="0" transform="translate(0 18) rotate(-14)">${VOID}</g>`, 0, 820, (t, p, el) => { const q = mv(t); if(t > 322 && !el._v){ el._v = 1; el.querySelector('.bvoid').setAttribute('opacity', 1); } return q; }); hold.appendChild(card);
  const low = document.createElement('div'); low.style.cssText = `position:absolute;left:0;top:${sy + 44 * z}px;width:100%;height:${220 * z}px;overflow:hidden`; c.domEl(low, 540, 430, (e, p, t) => { e.style.opacity = String(1 - k(t, 290, 420)); });
  low.appendChild(spr(c, 120, 140, STRIPS, 540, 430, t => ({x:m.x, y:mix(-60, 66, k(t, 20, 260)) * z + ease.in(k(t, 270, 430)) * 120 * z, r:Math.sin(t * .03) * .6})));
  spr(c, 176, 48, SHRED_F, 90, 840, t => sh(t + 90, 22 * z));
  spr(c, 104, 110, STAMP, 130, 420, t => { const a = ease.out(k(t, 0, 110)), b = ease.in(k(t, 120, 190)), u = ease.io(k(t, 250, 400)); return {x:m.x + mix(90, 6, Math.max(a * .7, b)) * z + u * 120 * z, y:m.y + (mix(-190, -130, a) + b * 120 - u * 190) * z, r:mix(28, 12, a) - b * 26 + u * 26, o:k(t, 0, 50) * (1 - k(t, 340, 410)), sy:t > 185 && t < 235 ? .94 : 1}; });
  c.burst(m.x, m.y + 14 * z, {s:322, n:12, shape:'grain', cols:['#e02c2c', '#ff8a7a', '#efe2c2'], spd:230, size:6, life:330, grav:420, front:true}); c.shake(5, 322, 170);
  const to = c.chip || {x:c.W / 2, y:c.H * .52};
  spr(c, 84, 60, PILE, 760, 300, t => { const a = ease.io(k(t, 0, 210)); return {x:mix(m.x + 130 * z, to.x, a), y:mix(sy - 10 * z, to.y - 26 * z, a) - Math.sin(a * Math.PI) * 90 * z, r:(1 - a) * 22, s:mix(.5, .95, k(t, 0, 80)) + (t > 205 && t < 245 ? .08 : 0), o:k(t, 0, 40) * (1 - k(t, 250, 300))}; });
  c.burst(to.x, to.y, {s:968, n:8, shape:'puff', cols:['rgba(246,236,210,.7)'], spd:120, size:8, life:180, front:true});
  c.at(318, () => snd('stamp')); c.at(545, () => snd('shred')); c.at(950, () => snd('paper')); return d; };

/* ---- Co-sign a Form: Unterschrift, Siegel, Muenze rollt ---- */
R['bureau.cosign'] = c => { const d = 1000, z = ZF(c), m = {x:c.mid.x, y:c.mid.y}; start(c, d); let path = null, len = 0;
  const at = p => { if(!path) return {x:0, y:0}; const q = path.getPointAtLength(len * p); return q; };
  const pos = t => { const a = ease.out(k(t, 0, 170)); return {x:mix(c.o.x, m.x, a), y:mix(c.o.y, m.y, a) + (t > 640 && t < 700 ? 5 * z * Math.sin((t - 640) / 60 * Math.PI) : 0), s:mix(.35, 1, ease.back(k(t, 0, 190))), r:-3, o:out(t, d)}; };
  spr(c, 132, 172, FORM + `<path d="${SIG}" fill="none" stroke="#2448a0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" class="bsig"/>`, 0, d, (t, p, el) => { if(!path){ path = el.querySelector('.bsig'); len = path.getTotalLength(); path.style.strokeDasharray = len + 2; } path.style.strokeDashoffset = (len + 2) * (1 - k(t, 210, 500)); return pos(t); });
  spr(c, 20, 20, QUILL, 120, 520, t0 => { const t = t0 + 120, q = at(k(t, 210, 500)), a = ease.out(k(t, 120, 205)), u = ease.in(k(t, 510, 630)); return {x:m.x + (q.x + mix(90, 0, a) + u * 130) * z, y:m.y + (q.y + mix(-90, 0, a) - u * 150) * z, r:mix(20, 0, a) + Math.sin(t * .06) * 3 * (1 - u), o:k(t, 120, 160) * (1 - u)}; });
  spr(c, 64, 100, WAX, 655, d - 655, t => ({x:m.x + 44 * z, y:m.y + 46 * z, s:mix(1.25, 1, ease.out(k(t, 0, 70))), r:-6, o:out(t + 655, d)}));
  spr(c, 60, 90, SEALER, 540, 260, t => { const a = ease.in(k(t, 0, 110)), u = ease.io(k(t, 150, 250)); return {x:m.x + (46 + u * 70) * z, y:m.y + (mix(-110, 8, a) - u * 120) * z, r:mix(-16, -3, a) + u * 16, o:k(t, 0, 40) * (1 - k(t, 190, 255))}; });
  c.burst(m.x + 44 * z, m.y + 46 * z, {s:652, n:9, shape:'drop', cols:['#d8343e', '#ff7a6a'], spd:190, size:5, life:260, grav:500, front:true});
  c.draw(700, d - 700, (g, p, t) => { const a = ease.io(cl(t / 230)), x = m.x + mix(-150, 20, a) * z, y = m.y + 112 * z, r = 20 * z; g.globalAlpha = cl(t / 50) * (1 - k(t, 180, 300)); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y + r, r * .9, r * .2, 0, 0, 7); g.fill(); g.translate(x, y); g.rotate(a * 8); EVOFX.SH.coin(g, r, '', {ph:0, sp:0}, 0); g.strokeStyle = '#9a6214'; g.lineWidth = 3 * z; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -r * .32); g.lineTo(0, r * .32); g.stroke(); }, true);
  c.at(205, () => snd('pen')); c.at(648, () => snd('seal')); c.at(740, () => snd('coin')); return d; };

/* ---- Claim a Refund: Karten rattern durch den Zaehler, Schublade springt auf ---- */
R['bureau.refund'] = c => { const d = 1020, z = ZF(c), m = {x:c.mid.x, y:c.mid.y - 40 * z}, cy = m.y + 21 * z; start(c, d); let sum = 60; try { const h = S.heroes[c.info.h]; if(h) sum = Math.min([60, 70, 80, 90][Math.min(3, S.biomeIdx || 0)], 3 * h.deck.length); } catch(x){}
  const col = ['#b03a3a', '#7a48b8', '#3a6ab8', '#b8922e'];
  const half = (l, w) => { const e = document.createElement('div'); e.style.cssText = `position:absolute;left:${l}px;top:0;width:${w}px;height:100%;overflow:hidden`; return c.domEl(e, 120, 600, x => { x.style.opacity = '1'; }); };
  const A = half(0, m.x - 78 * z), B = half(m.x + 78 * z, c.W);
  for(let i = 0; i < 9; i++){ const s = 150 + i * 44, f = ox => (t, p) => { const x = m.x + mix(-250, 250, p) * z; return {x:x - ox, y:cy + Math.sin(p * 9 + i) * 2 * z - (p > .75 ? 0 : 0), r:mix(-10, 12, p), o:k(p, 0, .12) * (1 - k(p, .86, 1))}; }; A.appendChild(spr(c, 42, 58, MINI(col[i % 4]), s, 200, f(0))); B.appendChild(spr(c, 42, 58, MINI(col[i % 4]), s, 200, f(m.x + 78 * z))); }
  const pos = t => ({x:m.x + (t > 160 && t < 690 ? Math.sin(t * .55) * 1.6 * z : 0), y:mix(c.o.y, m.y, ease.out(k(t, 0, 160))), s:mix(.4, 1, ease.back(k(t, 0, 180))), o:out(t, d)});
  spr(c, 168, 92, COUNTER + `<text x="0" y="5" ${F} font-size="34" fill="#ffd86a" class="bsum">0</text>`, 0, d, (t, p, el) => { const v = Math.round(sum * k(t, 230, 690)); if(el._n !== v){ el._n = v; el.querySelector('.bsum').textContent = v; } return pos(t); });
  const ty = m.y + 128 * z, rise = t => mix(c.H + 120 * z, ty, ease.out(k(t, 90, 260))), op = t => ease.back(k(t, 715, 800));
  spr(c, 216, 90, TILL_B + COINS, 90, d - 90, t0 => { const t = t0 + 90; return {x:m.x, y:rise(t) + 4 * z, sy:mix(.5, 1, op(t)), o:out(t, d)}; });
  spr(c, 216, 178, TILL_F, 90, d - 90, t0 => { const t = t0 + 90; return {x:m.x, y:rise(t) + mix(-34, 14, op(t)) * z, s:mix(1, 1.05, op(t)), o:out(t, d)}; });
  c.burst(m.x, ty + 8 * z, {s:725, n:16, shape:'coin', cols:['#ffc83a'], dir:-Math.PI / 2, spread:1.7, jx:60 * z, spd:760 * z, size:10 * z, life:330, grav:1500, drag:.6, front:true}); c.shake(3, 722, 120);
  c.at(200, () => snd('count')); c.at(715, () => snd('till')); return d; };

/* ---- Take a Number: Zettel 47 schiebt sich heraus, die Anzeige klappt und bleibt auf 46 ---- */
R['bureau.number'] = c => { const d = 1040, z = ZF(c), m = {x:c.mid.x, y:c.mid.y}, L0 = {x:m.x - 100 * z, y:m.y - 46 * z}, B0 = {x:m.x + 104 * z, y:m.y - 30 * z}; start(c, d, 'rgba(255,214,130,.8)');
  const inn = (q, t) => { const a = ease.out(k(t, 0, 180)); return {x:mix(c.o.x, q.x, a), y:mix(c.o.y, q.y, a), s:mix(.35, 1, ease.back(k(t, 0, 200))), o:out(t, d)}; }, slot = L0.y + 18 * z;
  const w = document.createElement('div'); w.style.cssText = `position:absolute;left:0;top:${slot}px;width:100%;height:${c.H - slot}px;overflow:hidden`; c.domEl(w, 200, d - 200, e => { e.style.opacity = '1'; });
  /* ruckweise Ausgabe in sechs Zaehnen */
  w.appendChild(spr(c, 100, 140, TICKET, 200, d - 200, t => { const q = k(t, 20, 350) * 6, a = (Math.floor(q) + ease.io(q % 1)) / 6, u = ease.out(k(t, 380, 470)); return {x:L0.x + Math.sin(t * .05) * (a < 1 ? .8 : 0), y:mix(-74, 72, a) * z + u * 10 * z, r:-u * 5, o:out(t + 200, d)}; }));
  spr(c, 168, 92, DISP_F, 0, d, t => { const q = inn(L0, t); if(t > 200 && t < 560) q.y += Math.sin(t * .11) * 1.2 * z; return q; });
  const bd = (body, s, f) => spr(c, 160, 108, body, s, d - s, (t, p, el) => { const q = inn(B0, t + s); f && f(t + s, el, q); return q; });
  bd(BOARD + HALF(true, 0) + HALF(false, 0) + L('M-62 9H62', '#0c060c', 3.4), 0);
  /* Klappen: oben faellt, unten schlaegt auf; die Zahl bleibt 46 */
  const fl = (top, a, b) => { const g = `<g class="bfl" transform="translate(0 9) scale(1 ${top ? 1 : 0})"><g transform="translate(0 -9)">${HALF(top, 1)}</g></g>`; return bd(g + L('M-62 9H62', '#0c060c', 3.4), 200, (t, el, q) => { const p = k(t, a, b), y = top ? 1 - ease.in(p) : ease.back(p); el.querySelector('.bfl').setAttribute('transform', `translate(0 9) scale(1 ${Math.max(0, y).toFixed(3)})`); q.o *= top ? t < b : t > a; }); };
  fl(true, 620, 690); fl(false, 690, 770);
  c.ring(B0.x, B0.y, 70 * z, 128 * z, 'rgba(255,224,150,.8)', 4, 800, 220);
  c.at(215, () => snd('crank')); c.at(625, () => snd('flap')); c.at(800, () => snd('ding')); return d; };
['file', 'cosign', 'refund', 'number'].forEach(x => { R['bureau.' + x].real = true; });
})();
