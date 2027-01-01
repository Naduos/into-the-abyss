/* 01.01.2027 (Nutzer): Forge: nach JEDEM Upgrade dieselbe kurze Aufloesung „kommt der Schmied zurueck?“: Werkstatttuer, schwere Schritte, Schatten unter dem Tuerspalt, Gefahr in Prozent,
   dann eindeutig „All quiet“ mit der naechsten Chance oder der Schmied in der aufgestossenen Tuer und weich in den Kampf.
   Vorher war zwischen Upgrade-Anzeige und Kampf die Kartenauswahl wieder zu sehen; jetzt liegt die Buehne schon waehrend der Upgrade-Anzeige dahinter (z 9995, .evofx 9996).
   Nur Anzeige, laeuft bei jedem Spieler selbst: liest ev.smith / ev.upgrades, aendert nichts am Spielzustand, kein rng(). Den Kampf startet weiter 'smithgo' (smithgo.js).
   Die Upgrade-Anzeige endet hier bei allen von selbst nach derselben Zeit, damit Host und Gaeste im selben Takt sind. Ein Klick kuerzt erst nach der Aufloesung ab.
   Ablauf ueber Timer und Element.animate (transform/opacity), kein Polling. Laden nach smithgo.js, evoptfx.js, evgain.js, anforge.js. */
const FORGE_RV = (() => {
const O = '#140a0c', X = () => EVOFX, R0 = () => X().calm();
const P = (d, c, w = 4, x = '') => `<path d="${d}" fill="${c}"${w ? ` stroke="${O}" stroke-width="${w}" stroke-linejoin="round"` : ''} ${x}/>`, L = (d, c, w = 3, a = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${a}"/>`;
const gr = (i, cs, h) => `<linearGradient id="fgr${i}" x1="0" y1="0" x2="${h ? 1 : 0}" y2="${h ? 0 : 1}">${cs.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`, U = i => `url(#fgr${i})`;
const svg = (k, s, x = '') => `<svg data-k="${k}" width="1280" height="720" viewBox="0 0 1280 720" ${x}>${s}</svg>`;

/* ================= Zeichnung (1280 x 720), Tueroeffnung x 478 bis 802, Boden y 604 ================= */
const HOLE = 'M478 604V286Q478 168 640 168Q802 168 802 286V604Z';
function wall(){ let b = '', hl = ''; const C = ['#4e3b38', '#5a4541', '#44332f', '#533f3a']; let n = 7;
  const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
  for(let y = -10, r = 0; y < 604; y += 47, r++) for(let x = -60 + (r % 2) * 52; x < 1290;){ const w = 84 + rnd() * 46; b += `<path d="M${x + 2} ${y + 2}H${(x + w - 2).toFixed(0)}V${y + 45}H${x + 2}Z" fill="${C[rnd() * 4 | 0]}"/>`; if(rnd() < .3) hl += `M${(x + 9).toFixed(0)} ${y + 9}h${(w * .4).toFixed(0)}`; x = Math.round(x + w); }
  let fl = ''; [[604, 634], [634, 674], [674, 724]].forEach(([a, c], r) => { fl += `M0 ${a}H1280`; for(let i = -7; i <= 7; i++){ const o = r % 2 ? .5 : 0, q = y => 640 + (i + o) * (150 + (y - 604) * .85); fl += `M${q(a).toFixed(0)} ${a}L${q(c).toFixed(0)} ${c}`; } });
  const post = x => P(`M${x - 23} -10H${x + 23}V604H${x - 23}Z`, U('wv'), 4.5) + L(`M${x - 9} 0V596M${x + 8} 60V420`, '#2e1a10', 2.4, .6) + P(`M${x - 31} 572H${x + 31}V606H${x - 31}Z`, '#3a2418', 4.5);
  /* Bogensteine: gleichmaessig um die Oeffnung, Schlussstein oben */
  let arch = ''; for(let i = 0; i < 6; i++){ const y = 604 - i * 53; for(const s of [-1, 1]){ const w = i % 2 ? 48 : 60, a = 640 + s * 162, e = a + s * w; arch += P(`M${a} ${y}H${e}V${y - 53}H${a}Z`, i % 2 ? '#8a7068' : '#7a625b', 4.5); } }
  const pt = (t, k) => { const a = Math.PI * (1 - t), rx = 162 + k, ry = 118 + k; return `${(640 + Math.cos(a) * rx).toFixed(1)} ${(286 - Math.sin(a) * ry).toFixed(1)}`; };
  for(let i = 0; i < 9; i++){ const a = i / 9, c = (i + 1) / 9, m = (a + c) / 2, k = i === 4 ? 66 : 52; arch += P(`M${pt(a, 0)}Q${pt(m, 2)} ${pt(c, 0)}L${pt(c, k)}Q${pt(m, k + 2)} ${pt(a, k)}Z`, i === 4 ? '#a88a7e' : i % 2 ? '#7a625b' : '#8a7068', 4.5); }
  const lamp = x => L(`M${x} 196V240`, O, 9) + L(`M${x} 196V240`, '#6a6472', 4) + P(`M${x - 24} 200H${x + 24}`, 'none', 9) + P(`M${x - 17} 250L${x - 23} 314H${x + 23}L${x + 17} 250Z`, '#ffb650', 4.5) + P(`M${x} 304Q${x - 15} 290 ${x} 264Q${x + 15} 290 ${x} 304Z`, '#fff0b4', 0) + L(`M${x} 250V314`, O, 4) + P(`M${x - 26} 252L${x} 232L${x + 26} 252Z`, '#4c4654', 4.5) + P(`M${x - 28} 312H${x + 28}V326H${x - 28}Z`, '#4c4654', 4.5);
  const tools = L('M68 250H262', O, 14) + L('M68 250H262', '#7a4e2c', 8) + L('M100 252V282M164 252V276M228 252V284', '#8a8494', 4) + P('M92 280H108L106 404H94Z', '#8e5c34') + P('M70 388H130V424H70Z', '#8790a4') + L('M78 396H120', '#c8d0e0', 3, .4) + P('M158 274H170L172 400Q176 430 164 446Q152 430 156 400Z', '#a8b0c2') + L('M164 290V424', '#667086', 3, .7) + P('M221 282H235L232 356L250 420L238 426L228 374L218 426L206 420L224 356Z', '#6a6878');
  const shelf = P('M1010 400H1222V418H1010Z', '#7a4e2c') + P('M1030 418L1046 450L1058 418ZM1176 418L1188 450L1204 418Z', '#5a361e') + P('M1030 400V352Q1052 338 1074 352V400Z', '#6a7488') + P('M1026 352H1078V342H1026Z', '#8e98ac') + P('M1096 400L1090 366H1138L1132 400Z', '#9a6a3c') + L('M1092 378H1136', '#e0a860', 3, .6) + P('M1156 400V376Q1180 336 1204 376V400Z', '#8790a4') + L('M1180 352V400M1160 380H1200', O, 3.4);
  return `<defs>${gr('wv', [[0, '#5c3a22'], [.5, '#8a5a34'], [1, '#52321c']], 1)}${gr('wd', [[0, '#000', .72], [.45, '#000', .1], [1, '#000', .28]])}${gr('fl', [[0, '#4e3a36'], [1, '#1c1316']])}<radialGradient id="fgrvg" cx=".5" cy=".56" r=".62"><stop offset=".3" stop-color="#090408" stop-opacity="0"/><stop offset="1" stop-color="#090408" stop-opacity=".9"/></radialGradient><radialGradient id="fgrlp"><stop offset="0" stop-color="#ffb050" stop-opacity=".5"/><stop offset="1" stop-color="#ffb050" stop-opacity="0"/></radialGradient><clipPath id="fgrho"><path d="M-10 -10H1290V730H-10ZM478 604V286Q478 168 640 168Q802 168 802 286V604Z" clip-rule="evenodd"/></clipPath></defs>
  <g clip-path="url(#fgrho)"><path d="M0 0H1280V604H0Z" fill="#1e1413"/>${b}${L(hl, '#a88a80', 3, .28)}<path d="M0 0H1280V604H0Z" fill="${U('wd')}"/></g><path d="M0 604H1280V720H0Z" fill="${U('fl')}"/>${L(fl, '#140c0e', 3.4)}${post(330)}${post(950)}${tools}${shelf}${arch}<circle cx="396" cy="286" r="150" fill="url(#fgrlp)"/><circle cx="884" cy="286" r="150" fill="url(#fgrlp)"/>${lamp(396)}${lamp(884)}
  ${P('M-10 30H1290V84H-10Z', U('wv'), 5)}${L('M0 48H1280M120 66H640M760 64H1180', '#3a2212', 2.6, .6)}${P('M462 604H818L830 622H450Z', '#8a7068', 4.5)}<path d="M0 0H1280V720H0Z" fill="url(#fgrvg)"/>`; }
/* Hof hinter der Tuer: Glut */
const yard = () => `<defs><radialGradient id="fgryd" cx=".5" cy=".62" r=".62"><stop offset="0" stop-color="#ffd27a"/><stop offset=".35" stop-color="#ff8a2e"/><stop offset=".75" stop-color="#b8300f"/><stop offset="1" stop-color="#4a0e0a"/></radialGradient></defs><path d="${HOLE}" fill="url(#fgryd)"/>` + P('M478 604V470Q520 440 560 470L600 604ZM802 604V450Q760 430 730 474L690 604Z', '#5a140c', 0, 'opacity=".6"');
function leaf(){ let pl = ''; const c = ['#8a5832', '#7a4c2a', '#945f38']; for(let i = 0; i < 6; i++) pl += P(`M${480 + i * 53.4} 594V160H${480 + (i + 1) * 53.4}V594Z`, c[i % 3], 3.6) + L(`M${494 + i * 53.4} 230V330M${512 + i * 53.4} 400V560`, '#3e2414', 2.4, .55);
  const band = y => P(`M476 ${y}H756Q782 ${y - 4} 786 ${y + 15}Q782 ${y + 34} 756 ${y + 30}H476Z`, U('ir'), 4.5) + L(`M484 ${y + 6}H744`, '#c0c8d8', 2.6, .35) + [506, 570, 634, 698, 752].map(x => `<circle cx="${x}" cy="${y + 15}" r="6" fill="#b4bccc" stroke="${O}" stroke-width="3"/>`).join('');
  return `<defs>${gr('ir', [[0, '#7a8296'], [1, '#3c4252']])}<clipPath id="fgrlf"><path d="M481 594V286Q481 171 640 171Q799 171 799 286V594Z"/></clipPath></defs><g clip-path="url(#fgrlf)">${pl}${band(236)}${band(500)}</g>` + P('M481 594V286Q481 171 640 171Q799 171 799 286V594Z', 'none', 6) + (`<circle cx="760" cy="436" r="17" fill="none" stroke="${O}" stroke-width="11"/><circle cx="760" cy="436" r="17" fill="none" stroke="#a8b0c2" stroke-width="5"/>` + P('M750 408H770V424H750Z', '#5a6274', 4)); }
/* Lichtspalt, Lichtbahn auf dem Boden und darin zwei Stiefelschatten */
const gap = () => `<defs>${gr('sp', [[0, '#ffb04a', .95], [1, '#ff7a20', 0]])}</defs><path d="M484 594H796V606H484Z" fill="#ffd88a"/><path d="M484 606H796L880 716H400Z" fill="${U('sp')}"/>`;
const feet = () => `<defs><clipPath id="fgrft"><path d="M484 593H796V606L880 720H400L484 606Z"/></clipPath>${gr('fs', [[0, '#140608', 1], [.3, '#140608', .85], [1, '#140608', 0]])}</defs><g clip-path="url(#fgrft)"><g class="fgr-ft"><path d="M572 592H628V606L618 716H532L572 606ZM652 592H708V606L748 716H662L652 606Z" fill="${U('fs')}"/></g></g>`;
const WOOD = () => gr('br', [[0, '#c08a50'], [.45, '#99632f'], [1, '#5e3818']]), grain = 'M446 372H560M600 384H700M740 374H826M470 386H540';
const brk = x => P(`M${x - 17} 342H${x + 17}V412H${x - 17}Z`, '#5a6274', 4.5) + `<circle cx="${x}" cy="353" r="4.5" fill="#b4bccc" stroke="${O}" stroke-width="2.4"/><circle cx="${x}" cy="402" r="4.5" fill="#b4bccc" stroke="${O}" stroke-width="2.4"/>`;
const bar = () => `<defs>${WOOD()}</defs>` + P('M432 360H848V396H432Z', U('br'), 5) + L(grain, '#4a2c12', 2.6, .6) + L('M440 366H838', '#e8b878', 2.4, .35);
const half = r => `<defs>${WOOD()}</defs>` + (r ? P('M640 360H848V396H646L660 388L636 380L654 370Z', U('br'), 5) + L('M740 374H826M676 384H716', '#4a2c12', 2.6, .6) : P('M432 360H632L648 369L628 378L650 388L634 396H432Z', U('br'), 5) + L('M446 372H560M470 386H540', '#4a2c12', 2.6, .6));
const seal = () => P('M' + Array.from({length:28}, (_, i) => { const a = i * Math.PI / 14 - Math.PI / 2, r = i % 2 ? 96 : 114; return `${(640 + Math.cos(a) * r).toFixed(1)} ${(366 + Math.sin(a) * r).toFixed(1)}`; }).join('L') + 'Z', '#1f7a3a', 6) + `<circle cx="640" cy="366" r="76" fill="#37b257" stroke="${O}" stroke-width="5"/>` + L('M582 332Q598 304 628 298', '#c8ffd2', 5, .4) + L('M600 368L630 398L684 336', O, 31) + L('M600 368L630 398L684 336', '#f4fff2', 19);

/* ================= Klang (leise, Pegel wie evoptfx.js) ================= */
const snd = (k, v = 1) => { let A = null; try { A = citAud(); } catch(x){} if(!A) return; const c = A.ctx, t = c.currentTime + .01, out = A.g.sfx;
  const noise = (at, dur, type, fr, q, pk, a, dec) => { const n = citNoise(c, t + at, dur), x = c.createBiquadFilter(); x.type = type; x.frequency.value = fr; x.Q.value = q; const g = citEnv(c, t + at, a, pk * v, dec); n.connect(x); x.connect(g); g.connect(out); };
  const tone = (at, fr, dur, type, pk, f2, a = .004, lp) => { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(fr, t + at); if(f2) o.frequency.exponentialRampToValueAtTime(f2, t + at + dur); const g = citEnv(c, t + at, a, pk * v, dur); let n = o; if(lp){ n = c.createBiquadFilter(); n.type = 'lowpass'; n.frequency.value = lp; o.connect(n); } n.connect(g); g.connect(out); if(A.g.sfxRev) g.connect(A.g.sfxRev); o.start(t + at); o.stop(t + at + dur + a + .1); };
  switch(k){
    case 'step': tone(0, 74, .26, 'sine', .26, 40); noise(0, .12, 'lowpass', 380, .8, .15, .003, .11); noise(.05, .1, 'bandpass', 620, 1.4, .03, .01, .08); break;
    case 'rattle': [0, .07, .15].forEach((a, i) => { noise(a, .05, 'bandpass', 720 - i * 60, 2, .12, .001, .045); tone(a, 150 - i * 12, .07, 'triangle', .07, 104); }); break;
    case 'slam': tone(0, 86, .5, 'sine', .32, 36); noise(0, .26, 'lowpass', 700, .8, .24, .002, .24); [0, .04, .09].forEach((a, i) => noise(a, .06, 'bandpass', 900 - i * 160, 1.6, .15, .001, .055)); tone(.02, 66, .7, 'sawtooth', .05, 52, .03, 260); break;
    case 'growl': tone(0, 92, .5, 'sawtooth', .07, 62, .06, 380); tone(.01, 97, .46, 'sawtooth', .05, 66, .06, 320); break;
    case 'quiet': tone(0, 294, .5, 'triangle', .06, 0, .02); tone(.12, 440, .7, 'triangle', .05, 0, .02); tone(.12, 220, .7, 'sine', .04, 0, .03); break;
  } };

/* ================= Buehne ================= */
let cur = null;   // {ev, n, back, el, st:'armed'|'bg'|'run'|'done', tm:[], wait:[]}
const dead = s => cur !== s || !S.runActive || S.phase !== 'event' || S.event !== s.ev;
const esc = () => { try { hideTip(); } catch(x){} };
function drop(s, ms = 0){ if(!s) return; s.tm.forEach(clearTimeout); s.tm = []; if(cur === s && s.st !== 'done') s.st = 'done'; const e = s.el, w = s.wait; s.wait = []; w.forEach(f => f()); s.el = null; if(!e) return; if(!ms){ e.remove(); return; }
  e.style.pointerEvents = 'none'; const a = e.animate([{opacity:getComputedStyle(e).opacity}, {opacity:0}], {duration:ms, easing:'ease-in-out', fill:'forwards'}); setTimeout(() => e.remove(), ms + 40); return a; }
function size(s){ const k = Math.max(innerWidth / 1280, innerHeight / 720), z = Math.min(innerWidth / 1280, innerHeight / 720); s.st0.style.transform = `translate(-50%,-50%) scale(${k})`; s.tx.style.transform = `translate(-50%,-50%) scale(${z})`; }
/* Buehne hinter die Upgrade-Anzeige legen */
function mount(s){ if(s.el) return; esc(); s.n = s.ev.upgrades || 1; s.back = s.back || !!s.ev.smith; s.st = 'bg';
  const pc = Math.min(100, s.n * 20), nx = Math.min(100, (s.n + 1) * 20), e = document.createElement('div'); e.className = 'fgr'; e.onclick = x => { x.stopPropagation(); skip(s); };
  e.innerHTML = `<div class="fgr-st"><div class="fgr-cam">${svg('yard', yard(), 'style="opacity:0"')}${svg('wall', wall())}${svg('brw', brk(452) + brk(828))}${svg('gap', gap(), 'style="opacity:0"')}${svg('feet', feet(), 'style="opacity:0"')}<div class="fgr-sm"><i></i></div>${svg('leaf', leaf())}<div class="fgr-ba">${svg('bar', bar())}${svg('b0', half(0), 'style="opacity:0"')}${svg('b1', half(1), 'style="opacity:0"')}${svg('brk', brk(452) + brk(828))}</div>${svg('seal', s.back ? '' : seal(), 'style="opacity:0"')}</div><div class="fgr-veil"></div><div class="fgr-hot"></div></div>
  <div class="fgr-tx"><div class="fgr-risk"><span class="fgr-hm">${ANF_HAMMER}</span><span class="fgr-rk"><small>Blacksmith returns</small><span class="fgr-sg">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= s.n ? 'on' : ''}" style="--k:${i}"></i>`).join('')}</span></span><b>${pc}%</b></div>
  <div class="fgr-ti ${s.back ? 'bad' : 'ok'}"><h2>${s.back ? 'The blacksmith is back!' : 'All quiet'}</h2>${s.back ? '' : `<p>Next upgrade: <b>${nx}%</b></p>`}</div></div>`;
  s.el = e; s.st0 = e.querySelector('.fgr-st'); s.tx = e.querySelector('.fgr-tx'); s.cam = e.querySelector('.fgr-cam'); s.k = {}; e.querySelectorAll('[data-k]').forEach(q => s.k[q.dataset.k] = q);
  if(s.back) try { s.sm = e.querySelector('.fgr-sm'); s.sm.insertAdjacentHTML('beforeend', EBA_ART.smith({heat:1})); } catch(x){ console.error('forge smith', x); }
  size(s); document.body.appendChild(e);
  /* Amboss und Kohlebecken gehoeren zur Kampfaufstellung, in der Tuer steht nur er */
  if(s.sm) try { s.sm.querySelectorAll('svg :is(path,circle,ellipse,rect):not(defs *)').forEach(q => { const b = q.getBBox(); if((b.x + b.width <= 66 && b.y >= 170 && !(b.x >= 44 && b.width > 20)) || (b.x >= 118 && b.y >= 145) || b.width > 110 && b.y > 195) q.remove(); }); } catch(x){}
  e.animate([{opacity:0}, {opacity:1}], {duration:320, easing:'ease-out', fill:'backwards'}); }
const at = (s, ms, f) => s.tm.push(setTimeout(() => { if(dead(s)){ if(cur === s) drop(s); return; } try { f(); } catch(x){ console.error('forge reveal', x); } }, ms));
const an = (e, k, o) => e && e.animate(k, {fill:'forwards', easing:'ease-out', ...o});
const shake = (s, a, d) => { if(R0()) return; const k = []; for(let i = 0; i <= 8; i++){ const q = (1 - i / 8) * a; k.push({translate:`${(Math.sin(i * 2.4) * q).toFixed(1)}px ${(Math.cos(i * 2.9) * q).toFixed(1)}px`}); } k[8] = {translate:'0 0'}; s.cam.animate(k, {duration:d}); };
const scr = (s, x, y) => { const k = Math.max(innerWidth / 1280, innerHeight / 720); return [innerWidth / 2 + (x - 640) * k, innerHeight / 2 + (y - 360) * k, k]; };
const dust = (s, x, y, o) => { if(R0()) return; try { const [X1, Y1, k] = scr(s, x, y), c = X().ctx({}); c.burst(X1, Y1, {front:true, ...o, size:(o.size || 5) * k, spd:(o.spd || 120) * k, grav:(o.grav || 0) * k, jx:(o.jx || 0) * k, jy:(o.jy || 0) * k}); } catch(x){} };
const T = {step:[90, 360, 630], rat:820, hit:960, free:1420, end:2150, out:320};
/* Karte ist fort: Spannung, dann Ergebnis */
function run(s){ if(!s || s.st !== 'bg' || !s.el) return; s.st = 'run'; const K = s.k, still = R0(); gxEvUntil = performance.now() + T.end; 
  an(s.el.querySelector('.fgr-veil'), [{opacity:.4}, {opacity:.1}], {duration:420}); an(s.el.querySelector('.fgr-risk'), [{opacity:0, transform:'translateY(-26px)'}, {opacity:1, transform:'none'}], {duration:260});
  if(!still) an(s.cam, [{transform:'scale(1)'}, {transform:'scale(1.07)'}], {duration:T.hit, easing:'cubic-bezier(.4,0,.7,1)'});
  an(K.gap, [{opacity:0}, {opacity:.35, offset:.15}, {opacity:.35, offset:.38}, {opacity:.65, offset:.46}, {opacity:.65, offset:.72}, {opacity:1, offset:.8}, {opacity:1}], {duration:820, easing:'linear'}); an(K.feet, [{opacity:0}, {opacity:1}], {duration:160, delay:60});
  const ft = s.ft = K.feet.querySelector('.fgr-ft'), X0 = [230, 136, 52, 0];
  T.step.forEach((t, i) => { if(!still) an(ft, [{transform:`translateX(${X0[i]}px)`}, {transform:`translateX(${X0[i + 1]}px)`}], {duration:210, delay:Math.max(0, t - 130), fill:'both', easing:'cubic-bezier(.5,0,.6,1)'});
    at(s, t, () => { snd('step', .55 + i * .22); shake(s, 2.5 + i * 2.2, 230); dust(s, 640, 88, {n:5 + i * 3, shape:'puff', cols:['#8a7468', '#6a564e'], spd:40, size:7, jx:260, life:360, grav:420, a:.55}); }); });
  at(s, T.rat, () => { snd('rattle', .8); if(!still) s.el.querySelector('.fgr-ba').animate([{transform:'none'}, {transform:'translate(3px,-4px) rotate(.5deg)'}, {transform:'translate(-3px,3px) rotate(-.5deg)'}, {transform:'translate(2px,-2px)'}, {transform:'none'}], {duration:150}); });
  at(s, T.hit, () => s.back ? bad(s) : good(s)); at(s, T.end, () => fin(s)); }
function title(s, d){ an(s.el.querySelector('.fgr-risk'), [{opacity:1}, {opacity:0}], {duration:130}); an(s.el.querySelector('.fgr-ti'), R0() ? [{opacity:0}, {opacity:1}] : [{opacity:0, transform:'scale(.72)'}, {opacity:1, transform:'scale(1.06)', offset:.6}, {opacity:1, transform:'scale(1)'}], {duration:300, delay:d}); const p = s.el.querySelector('.fgr-ti p'); if(p) an(p, [{opacity:0, transform:'translateY(10px)'}, {opacity:1, transform:'none'}], {duration:240, delay:d + 170, fill:'both'}); }
function good(s){ const K = s.k, still = R0(); title(s, 90);
  if(!still){ an(s.ft, [{transform:'translateX(0)'}, {transform:'translateX(96px)', offset:.3}, {transform:'translateX(96px)', offset:.45}, {transform:'translateX(190px)', offset:.75}, {transform:'translateX(280px)'}], {duration:620, easing:'linear'}); an(s.cam, [{transform:'scale(1.07)'}, {transform:'scale(1.02)'}], {duration:700, easing:'ease-in-out'}); }
  an(K.feet, [{opacity:1}, {opacity:1, offset:.5}, {opacity:0}], {duration:560}); an(K.gap, [{opacity:1}, {opacity:.55, offset:.5}, {opacity:.12}], {duration:680});
  snd('step', .34); at(s, T.hit + 260, () => snd('step', .2)); at(s, T.hit + 110, () => snd('quiet'));
  an(K.seal, still ? [{opacity:0}, {opacity:1}] : [{opacity:0, transform:'scale(1.5)'}, {opacity:1, transform:'scale(.94)', offset:.6}, {opacity:1, transform:'scale(1)'}], {duration:260, delay:90}); }
function bad(s){ const K = s.k, still = R0(); snd('slam'); at(s, T.hit + 240, () => snd('growl')); title(s, 200); K.yard.style.opacity = 1; an(K.brk, [{opacity:1}, {opacity:0}], {duration:1, delay:70});
  K.bar.style.opacity = 0; K.b0.style.opacity = K.b1.style.opacity = 1;
  if(still){ an(K.leaf, [{opacity:1}, {opacity:0}], {duration:220}); for(const b of [K.b0, K.b1]) an(b, [{opacity:1}, {opacity:0}], {duration:160}); an(s.sm, [{opacity:0}, {opacity:1}], {duration:260}); return; }
  /* Blatt schlaegt an der linken Angel auf und federt an der Wand */
  an(K.leaf, [{transform:'scaleX(1)'}, {transform:'scaleX(.05)', offset:.34, easing:'linear'}, {transform:'scaleX(-.36)', offset:.58, easing:'ease-out'}, {transform:'scaleX(-.26)', offset:.76, easing:'ease-in-out'}, {transform:'scaleX(-.31)'}], {duration:330, easing:'cubic-bezier(.3,.1,.8,1)'});
  an(K.b0, [{transform:'none', opacity:1}, {transform:'translate(-190px,-40px) rotate(-58deg)', opacity:1, offset:.45, easing:'ease-in'}, {transform:'translate(-300px,330px) rotate(-128deg)', opacity:0}], {duration:620}); an(K.b1, [{transform:'none', opacity:1}, {transform:'translate(190px,-60px) rotate(64deg)', opacity:1, offset:.45, easing:'ease-in'}, {transform:'translate(310px,330px) rotate(140deg)', opacity:0}], {duration:640});
  an(s.el.querySelector('.fgr-hot'), [{opacity:0}, {opacity:.5, offset:.12}, {opacity:0}], {duration:420}); shake(s, 11, 380);
  an(s.cam, [{transform:'scale(1.07)'}, {transform:'scale(1.02)', offset:.2}, {transform:'scale(1.1)'}], {duration:T.end - T.hit + 500, easing:'ease-out'});
  /* er tritt durch den Glutschein heraus: erst Umriss, dann Farbe; Stampfer beim Aufsetzen */
  an(s.sm, [{opacity:0, transform:'scale(.8)'}, {opacity:1, transform:'scale(.84)', offset:.25}, {opacity:1, transform:'scale(1.03) translateY(-10px)', offset:.8}, {opacity:1, transform:'scale(1)'}], {duration:380, delay:50, easing:'ease-in-out'});
  const arm = s.sm && s.sm.querySelector('[data-p="arm"]'); if(arm){ an(arm, [{transform:'rotate(0deg)'}, {transform:'rotate(4deg)', offset:.5}, {transform:'rotate(-2deg)', offset:.8}, {transform:'rotate(0deg)'}], {duration:560, delay:60, easing:'ease-in-out'}); }
  at(s, T.hit + 425, () => { snd('step', 1); shake(s, 6, 260); dust(s, 640, 616, {n:12, shape:'puff', cols:['#c89a78', '#8a6a58'], spd:190, size:13, jx:110, life:360, dir:-Math.PI / 2, spread:2.9, grow:.8, a:.5}); });
  dust(s, 640, 378, {n:16, shape:'shard', cols:['#c08a50', '#8a5a2e', '#5e3818'], spd:420, size:8, jx:60, life:420, grav:900}); dust(s, 640, 400, {n:14, shape:'spark', cols:['#ffcf6a', '#ff8a3a'], spd:360, size:5, jx:120, jy:120, life:360}); }
/* Ende: bei „All quiet“ weich zur Schmiede zurueck; kommt er, bleibt das Bild stehen, bis 'smithgo' den Kampf gestartet hat (leave) */
function fin(s){ if(s.st !== 'run') return; gxEvUntil = performance.now(); if(!s.back) return drop(s, T.out); s.st = 'done'; s.tm.forEach(clearTimeout); s.tm = [setTimeout(() => drop(s, 300), 9000)]; const w = s.wait; s.wait = []; w.forEach(f => f()); try { forgeGo(); } catch(x){} }
function skip(s){ if(s.st !== 'run' || performance.now() < s.t0 + T.free) return; if(s.back && !decider()) return; fin(s); }

/* ================= Einhaengen ================= */
addEventListener('resize', () => { if(cur && cur.el) size(cur); });
const use = ev => !!(ev && ev.type === 'forge' && S.phase === 'event' && !gxOff() && !window.__SIM);
{ const _up = gxUpgradeFx; gxUpgradeFx = function(){ const ev = S.event; if(use(ev)){ if(cur) drop(cur); cur = {ev, st:'armed', tm:[], wait:[]}; const s = cur; s.tm.push(setTimeout(() => { if(cur === s && s.st === 'armed') drop(s); }, 4500)); } return _up.apply(this, arguments); }; }
{ const _gh = gxHold; gxHold = function(wait, go, y){ const s = cur; if(!s || s.st !== 'armed' || dead(s)) return _gh.apply(this, arguments);
    s.tm.forEach(clearTimeout); s.tm = []; mount(s); let on = false; const d = _gh.call(this, wait, () => { on = true; try { go(); } finally { s.t0 = performance.now(); dead(s) ? drop(s) : run(s); } }, 0); d.style.cursor = 'default'; s.go = d.gxGo; s.tm.push(setTimeout(() => { if(!on) d.gxGo(); }, wait + 20)); return d; }; }
{ const st = document.createElement('style'); st.id = 'forgeRvCss'; st.textContent = `
.fgr{position:fixed;inset:0;z-index:9995;overflow:hidden;background:#0c0709;cursor:default;--lf:'KLilita','Lilita One',sans-serif;--bf:Nunito,Inter,sans-serif}
.fgr-st,.fgr-tx{position:absolute;left:50%;top:50%;width:1280px;height:720px}.fgr-tx{pointer-events:none}
.fgr-cam{position:absolute;inset:0;transform-origin:640px 420px;will-change:transform}.fgr-cam svg[data-k]{position:absolute;left:0;top:0;overflow:visible}
.fgr-cam svg[data-k=leaf]{transform-origin:480px 400px}.fgr-cam svg[data-k=b0]{transform-origin:540px 378px}.fgr-cam svg[data-k=b1]{transform-origin:744px 378px}.fgr-cam svg[data-k=seal]{transform-origin:640px 366px}
.fgr-ba{position:absolute;inset:0;transform-origin:640px 378px}
.fgr-sm{position:absolute;left:640px;top:614px;width:0;height:0;opacity:0}.fgr-sm>svg{position:absolute;left:-180px;top:-441px;width:361px;height:454px;overflow:visible}.fgr-sm>i{position:absolute;left:-250px;top:-420px;width:500px;height:460px;background:radial-gradient(closest-side,rgba(255,170,70,.5),rgba(255,120,40,0))}
.fgr-veil,.fgr-hot{position:absolute;inset:-400px;pointer-events:none}.fgr-veil{background:#080406;opacity:.4}.fgr-hot{opacity:0;background:radial-gradient(circle at 50% 52%,#ffe2a0,#ff8a30 22%,rgba(255,90,20,0) 60%)}
.fgr-risk{position:absolute;left:50%;top:40px;width:392px;margin-left:-196px;box-sizing:border-box;display:flex;align-items:center;gap:14px;padding:10px 20px 10px 14px;border-radius:14px;background:#1a1016;border:3px solid #6a4a34;box-shadow:0 6px 18px rgba(0,0,0,.6);opacity:0}
.fgr-hm svg{width:46px;height:46px;display:block}.fgr-rk{flex:1;display:flex;flex-direction:column;gap:6px}.fgr-rk small{font:700 17px/1 var(--bf);color:#f2dcc6}
.fgr-sg{display:flex;gap:5px}.fgr-sg i{flex:1;height:12px;border-radius:3px;border:1.5px solid #0a0614;background:#3a2c30}.fgr-sg i.on{background:color-mix(in srgb,#ffb040 calc(100% - var(--k) * 15%),#e0402a)}
.fgr-risk b{font:400 46px/1 var(--lf);color:#ff9a5a;text-shadow:0 3px 0 #0d0a1c}
.fgr-ti{position:absolute;left:0;right:0;top:24px;text-align:center;opacity:0;transform-origin:50% 50px}.fgr-ti h2{margin:0;font:400 66px/1.05 var(--lf);letter-spacing:.5px;-webkit-text-stroke:10px #12070a;paint-order:stroke fill}
.fgr-ti.ok h2{color:#7cf08c}.fgr-ti.bad h2{color:#ff5038}.fgr-ti p{display:inline-block;margin:8px 0 0;padding:5px 20px 6px;border-radius:12px;background:#1a1016;border:2.5px solid #3c6a44;font:700 25px/1.2 var(--bf);color:#f2ecdf}.fgr-ti p b{font:400 30px/1 var(--lf);color:#ffb060}`; document.head.appendChild(st); }

/* Der Kampf erscheint hier aus dem Bild des Schmieds, nicht zusaetzlich aus dem Schwarz des Raumwechsels */
{ const _si = window.scrIn; if(_si) window.scrIn = function(){ if(cur && cur.el && cur.st === 'done') return; return _si.apply(this, arguments); }; }
const mein = ev => cur && cur.ev === ev && cur.n === undefined || cur && cur.ev === ev && cur.n === ev.upgrades ? cur : null;
return {
  /* Stand fuer smithgo.js: '' nie gezeigt, 'an' laeuft, 'done' Aufloesung fertig */
  state:ev => { const s = mein(ev); return !s ? '' : s.st === 'done' ? 'done' : 'an'; },
  /* smithgo ist da: eigene Szene zu Ende zeigen (der Host ist fertig, hier fehlen hoechstens Bruchteile), nie laenger als 4 s warten */
  ready:ev => new Promise(r => { const s = mein(ev); if(!s || s.st === 'done') return r(); s.back = true; s.wait.push(r); if(s.st === 'armed'){ drop(s); return; } if(s.st === 'bg' && s.go) s.go(); setTimeout(r, 4000); }),
  /* Kampf ist gestartet: weich ueberblenden */
  leave:() => { const s = cur; cur = null; if(s && s.el){ an(s.cam, [{scale:'1'}, {scale:'1.06'}], {duration:620}); drop(s, 620); } },
  /* Spielstand mitten in der Szene geladen: Aufloesung ohne Upgrade-Anzeige */
  show:ev => { if(!use(ev)) return; if(cur) drop(cur); const s = cur = {ev, st:'armed', tm:[], wait:[]}; mount(s); s.t0 = performance.now() + 250; s.tm.push(setTimeout(() => { s.t0 = performance.now(); run(s); }, 250)); },
  get cur(){ return cur; }, T, snd };
})();
