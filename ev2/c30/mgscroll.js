/* ===== MGSCROLL (07.12.): Malgrath, the Hollow King – die Dekret-Schriftrolle verbrennt beim Uebergang in die letzte Phase =====
   Phase 3 ("The Crown Cracks") ist die letzte Phase. Das Bild in Phase 3 (EBA_ART.malgrath, st.phase === 3) hat keine Rolle mehr,
   nur einen leeren Platz <g class="mgScrollSlot">. Der Wechsel des Bildes (eaApply, enemyart.js) uebergibt die Rolle des alten
   Bildes hierher; sie brennt ca. 2,5 s in lila Geisterfeuer ab (08.12. neu: eine weiche rAF-Zeitleiste, s. u.), zerfaellt in Funken/Asche und wird entfernt.
   Sichtbarkeit haengt nur an e.phase (Speichern/Laden, Koop gleich), die Animation ist reine Optik (Math.random nur fuer Funken). */
let MG_N = 0;
/* 08.12. (Nutzer: "flüssiger, nicht so sprunghaft, cleaner"): komplett neu als EINE requestAnimationFrame-Zeitleiste, alle Werte aus weichen Kurven
   (smoothstep/sin), keine Keyframe-Stufen. Ablauf: Rolle liegt sofort als Overlay heil an exakt der alten Stelle -> Start erst, wenn Kettenbruch-Zoom
   und Sprite-Filter des Phasenwechsels fertig sind -> Flammen wachsen unten an -> wellige, lila glühende Brandkante wandert per Maske nach oben,
   darunter verkohlter Streifen, darunter ist die Rolle weg -> Funken/Asche steigen weich auf und blenden aus. Ganze Figur wird nie gefiltert. */
{ const st = document.createElement('style'); st.textContent = `#enemySide .unit.boss.phase3 .sprite.mgP3{transition:opacity .45s,filter 1.3s ease-in-out}
#enemySide .unit.boss.phase3 .sprite.mgP3.mgP3pre,.unit.boss.phase3 .sprite.mgP3.mgP3pre{filter:drop-shadow(0 0 0px rgba(200,40,255,0)) brightness(1) contrast(1)}`; document.head.appendChild(st); }
const mgSm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function mgScrollBurn(svg, html){
  if(!svg || !html || (typeof gxOff === 'function' && gxOff())) return;
  const slot = svg.querySelector('.mgScrollSlot'); if(!slot) return;
  const NS = 'http://www.w3.org/2000/svg', id = 'mgsb' + (++MG_N), OL = '#1a0826';
  const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'mgBurn');
  const FL = () => `<g class="mgFl" opacity="0"><path d="M0 0 Q-8 -4 -6 -14 Q-4 -22 0 -32 Q3 -24 6 -18 Q9 -8 0 0Z" fill="url(#${id}f)" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>`
    + `<path d="M0 -2 Q-4 -5 -3 -11 Q-1 -16 0 -21 Q2 -15 3 -11 Q4 -5 0 -2Z" fill="#e6c4ff"/><path d="M0 -3 Q-1.6 -6 0 -11 Q1.6 -6 0 -3Z" fill="#fbf4ff"/></g>`;
  const FX = [172, 178, 184, 190, 196, 201], FS = [.55, .76, .62, .82, .68, .56];
  g.innerHTML = `<defs><linearGradient id="${id}f" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#5a1ec8"/><stop offset=".55" stop-color="#9a4cff"/><stop offset="1" stop-color="#c890ff"/></linearGradient>`
    + `<radialGradient id="${id}g"><stop offset="0" stop-color="#c47cff" stop-opacity=".7"/><stop offset=".5" stop-color="#8a3cff" stop-opacity=".28"/><stop offset="1" stop-color="#8a3cff" stop-opacity="0"/></radialGradient>`
    + `<linearGradient id="${id}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1236" stop-opacity="0"/><stop offset=".45" stop-color="#2a1236" stop-opacity=".75"/><stop offset=".85" stop-color="#14061c"/><stop offset="1" stop-color="#5a24a0"/></linearGradient>`
    + `<filter id="${id}b" filterUnits="userSpaceOnUse" x="140" y="96" width="100" height="170"><feGaussianBlur stdDeviation="1.1"/></filter>`
    + `<filter id="${id}h" filterUnits="userSpaceOnUse" x="140" y="96" width="100" height="170"><feGaussianBlur stdDeviation="2.2"/></filter>`
    + `<mask id="${id}m" maskUnits="userSpaceOnUse" x="140" y="96" width="100" height="170"><path class="mgMk" fill="#fff" filter="url(#${id}b)"/></mask>`
    + `<clipPath id="${id}s"><path d="M170 150 Q186 146 200 152 L204 224 Q190 218 176 222Z"/><ellipse cx="185" cy="150" rx="17" ry="5"/><ellipse cx="190" cy="224" rx="16" ry="5"/><circle cx="190" cy="208" r="13"/><rect x="185" y="216" width="12" height="22"/></clipPath>`
    + `<clipPath id="${id}e"><rect x="167" y="96" width="40" height="150"/></clipPath></defs>`
    + `<ellipse class="mgGlow" cx="188" cy="230" rx="30" ry="22" fill="url(#${id}g)" opacity="0"/>`
    + `<g mask="url(#${id}m)">${html}<rect class="mgCh" x="160" y="0" width="56" height="16" fill="url(#${id}k)" clip-path="url(#${id}s)"/></g>`
    + `<g clip-path="url(#${id}e)"><path class="mgEh" fill="none" stroke="#8a3cff" stroke-width="6" stroke-linecap="round" filter="url(#${id}h)" opacity="0"/>`
    + `<path class="mgEc" fill="none" stroke="#e8c8ff" stroke-width="1.6" stroke-linecap="round" opacity="0"/></g>`
    + `<g class="mgFls">${FX.map(FL).join('')}</g><g class="mgAsh"></g>`;
  slot.appendChild(g);
  /* Hand: solange die Rolle da ist, bleibt die Faust zu; erst wenn sie oben am Stab verbrannt ist, öffnet sie sich zur Kralle (26.12.) */
  const hb = svg.querySelector('.mgHb'), hf = svg.querySelector('.mgHf'), HF = typeof EBA_ART !== 'undefined' && EBA_ART.malgrath && EBA_ART.malgrath.hand, hv = [...svg.querySelectorAll('linearGradient')].find(x => /_hv/.test(x.id));   // Element merken, nicht die Kennung: die wird später noch umbenannt
  const hand = hb && hf && HF && hv ? v => { const h = HF(v, () => `url(#${hv.id})`); hb.innerHTML = h[0]; hf.innerHTML = h[1]; } : () => 0;
  hand(0);
  const mt = g.querySelector('.mgT'); if(mt){ g.setAttribute('transform', mt.getAttribute('transform')); mt.removeAttribute('transform'); }   // Lage in der Hand gilt für Rolle, Flammen und Brandkante gemeinsam
  const Q = s => g.querySelector(s), mk = Q('.mgMk'), ch = Q('.mgCh'), eh = Q('.mgEh'), ec = Q('.mgEc'), gl = Q('.mgGlow'), ash = Q('.mgAsh'), fls = [...g.querySelectorAll('.mgFl')];
  const Y0 = 246, Y1 = 134, ph = Math.random() * 6;
  const edgeY = (x, E, t) => E + 2.4 * Math.sin(x * .42 + ph + t * 2.1) + 1.3 * Math.sin(x * .93 - ph - t * 3.3) + (x - 187) * .1;   // wellig, leicht schräg, wandert sanft
  const draw = (E, t) => { const pts = []; for(let x = 164; x <= 210; x += 2) pts.push(x + ' ' + edgeY(x, E, t).toFixed(2));
    mk.setAttribute('d', `M140 96 L240 96 L240 ${pts[pts.length - 1].split(' ')[1]} L${pts.slice().reverse().join(' L')} L140 ${pts[0].split(' ')[1]}Z`);
    return 'M' + pts.join(' L'); };
  draw(Y0, 0);
  /* Phasenwechsel abwarten: Kettenbruch-Zoom (Arena) und Sprite-Filter laufen noch ca. 350 ms nach dem Bildwechsel.
     Phase-3-Leuchten (CSS .phase3 .sprite) nicht hart einschalten, wenn die Blitz-Animationen enden: solange die Rolle brennt, liegt ein
     unsichtbarer Filter mit gleicher Liste an (mgP3pre), danach blendet das lila Leuchten per Transition weich ein (mgP3). */
  const sp = svg.parentNode, ar = document.getElementById('arena'), wait = [];
  if(sp && sp.classList){ sp.classList.add('mgP3', 'mgP3pre'); setTimeout(() => sp.classList.remove("mgP3pre"), 4600); setTimeout(() => sp.classList.remove("mgP3"), 6000); }
  try { for(const a of [...(sp ? sp.getAnimations() : []), ...(ar ? ar.getAnimations() : [])]){ const et = a.effect && a.effect.getComputedTiming().endTime; if(isFinite(et)) wait.push(a.finished.catch(() => 0)); } } catch(x){}
  let go = false; const start = () => { if(go || !g.isConnected) return; go = true; mgBurnRun(g, {sp, mk, ch, eh, ec, gl, ash, fls, FX, FS, Y0, Y1, edgeY, draw, NS, OL, hand}); };
  Promise.all(wait).then(() => setTimeout(start, 400)); setTimeout(start, 1800);   // +400 ms: Schild-Glanz aus Phase-3-Eintritt erst ausklingen lassen; Notbremse, falls eine Animation nie endet
}
function mgBurnRun(g, o){
  const {sp, mk, ch, eh, ec, gl, ash, fls, FX, FS, Y0, Y1, edgeY, draw, NS, OL, hand} = o, T = 2600, t0 = performance.now(), P = [];
  const W = [7.1, 8.3, 6.4, 9.2, 7.7, 8.8], F = fls.map((_, i) => i * 1.7 + Math.random());
  let last = 0, acc = 0, glowOn = false, open = 0;
  const spawn = (t, x, y, burst) => { const em = Math.random() < .58, el = document.createElementNS(NS, em ? 'circle' : 'path');
    if(em){ el.setAttribute('r', 1.1 + Math.random() * 1.1); el.setAttribute('fill', Math.random() < .35 ? '#fbf0ff' : '#c48cff'); }
    else { const s = 1.4 + Math.random() * 1.4; el.setAttribute('d', `M${-s} ${-s * .5} L${s * .8} ${-s * .7} L${s} ${s * .5} L${-s * .6} ${s * .6}Z`); el.setAttribute('fill', '#3a2a44'); el.setAttribute('stroke', OL); el.setAttribute('stroke-width', '.5'); }
    el.setAttribute('opacity', 0); ash.appendChild(el);
    P.push({el, em, t, x, y, L:(burst ? 850 : 700) + Math.random() * 450, dx:(Math.random() - .5) * (burst ? 30 : 16), dy:(em ? 34 : 22) + Math.random() * (burst ? 34 : 22), sw:2 + Math.random() * 3, sf:1 + Math.random() * 1.2, sp:Math.random() * 6, r:(Math.random() - .5) * 200}); };
  const step = () => { if(!g.isConnected) return; const t = Math.min(performance.now() - t0, T), s = t / 1000, dt = Math.max(0, t - last); last = t;
    const fire = mgSm(0, 260, t) * (1 - mgSm(1380, 1760, t));                                     // Flammen: weich an, weich aus
    const u = mgSm(90, 1500, t) * .55 + Math.max(0, Math.min(1, (t - 90) / 1410)) * .45;             // Brandkante: sanft los, gleichmäßig, sanft oben an
    const E = Y0 - (Y0 - Y1) * u, d = draw(E, s), edge = mgSm(40, 220, t) * (1 - mgSm(1360, 1560, t));
    ch.setAttribute('y', (E - 15).toFixed(2));
    eh.setAttribute('d', d); ec.setAttribute('d', d); eh.setAttribute('opacity', (.85 * edge).toFixed(3)); ec.setAttribute('opacity', (.95 * edge).toFixed(3));
    gl.setAttribute('cy', Math.max(150, Math.min(228, E - 4)).toFixed(1)); gl.setAttribute('opacity', (fire * .95).toFixed(3));
    fls.forEach((f, i) => { const x = FX[i], y = edgeY(x, E, s), w = W[i] * s + F[i];
      const grow = mgSm(i * 40, 300 + i * 40, t), on = (y > 142 && y < 240 ? 1 : mgSm(132, 142, y)) * fire * grow;   // nur wo noch Rolle ist
      const sy = FS[i] * (.25 + .75 * grow) * (1 + .13 * Math.sin(w)), sx = FS[i] * (1 + .05 * Math.sin(w * 1.3 + 1)), rot = 5 * Math.sin(w * .6 + i);
      f.setAttribute('transform', `translate(${x} ${(y + 1).toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`); f.setAttribute('opacity', on.toFixed(3)); });
    acc += dt * fire * .024; while(acc >= 1){ acc--; const x = 171 + Math.random() * 32; spawn(t, x, edgeY(x, E, s) - 3, false); }   // Funken an der Kante
    if(t > 1320 && t < 1700 && Math.random() < dt * .045){ spawn(t, 170 + Math.random() * 34, 136 + Math.random() * 18, true); }    // Rest zerfällt oben zu Asche
    for(const p of P){ const a = (t - p.t) / p.L; if(a >= 1){ if(p.el.isConnected) p.el.remove(); continue; } if(a < 0) continue;
      const e = 1 - (1 - a) * (1 - a), x = p.x + p.dx * e + p.sw * Math.sin(a * 6.28 * p.sf + p.sp), y = p.y - p.dy * e, sc = 1 - .45 * a;
      p.el.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(p.r * e).toFixed(1)}) scale(${sc.toFixed(3)})`);
      p.el.setAttribute('opacity', (mgSm(0, .12, a) * (1 - mgSm(.5, 1, a)) * (p.em ? 1 : .85)).toFixed(3)); }
    if(open < 1 && t > 1600){ open = mgSm(1600, 2060, t); hand(open); }
    if(!glowOn && t > 1450){ glowOn = true; if(sp) sp.classList.remove('mgP3pre'); setTimeout(() => sp && sp.classList.remove('mgP3'), 1400); }   // Phase-3-Leuchten weich an, waehrend die Asche steigt
    if(t < T) requestAnimationFrame(step); else g.remove(); };
  requestAnimationFrame(step);
  mgScrollSnd();
}
/* Klang: weiches Fauchen beim Entzuenden, Knistern, tiefes Flammenrauschen, dumpfer Zerfall. Keine hohen Toene (Tiefpass), Pegel wie cover_fx. */
function mgScrollSnd(){
  try { if(typeof FASTFWD !== 'undefined' && FASTFWD) return; const A = AUDIO.state, c = A && A.ctx, gr = A && A.g; if(!c || !gr || !gr.sfx || c.state === 'closed') return;
    const t = c.currentTime + .01, out = c.createGain(); out.gain.value = .85; out.connect(gr.sfx);
    if(!mgScrollSnd.b || mgScrollSnd.c !== c){ const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for(let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; mgScrollSnd.b = b; mgScrollSnd.c = c; }
    const noise = (t0, len) => { const s = c.createBufferSource(); s.buffer = mgScrollSnd.b; s.loop = true; s.start(t0, Math.random()); s.stop(t0 + len); return s; };
    const filt = (type, f, q) => { const x = c.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q || .7; return x; };
    const env = (t0, a, peak, hold, dec) => { const g = c.createGain(); g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(peak, t0 + a); g.gain.setValueAtTime(peak, t0 + a + hold); g.gain.exponentialRampToValueAtTime(.0001, t0 + a + hold + dec); return g; };
    { const n = noise(t, 1.1), x = filt('bandpass', 320, .9), l = filt('lowpass', 1400), g = env(t, .16, .16, .05, .8);   // Entzuenden: Fauchen
      x.frequency.setValueAtTime(320, t); x.frequency.exponentialRampToValueAtTime(950, t + .32); x.frequency.exponentialRampToValueAtTime(520, t + 1); n.connect(x); x.connect(l); l.connect(g); g.connect(out); }
    { const n = noise(t + .1, 1.9), l = filt('lowpass', 520, 1.1), g = env(t + .1, .3, .11, 1.0, .5);                        // Flammenrauschen
      l.frequency.setValueAtTime(380, t + .1); l.frequency.linearRampToValueAtTime(700, t + .9); l.frequency.linearRampToValueAtTime(320, t + 1.8); n.connect(l); l.connect(g); g.connect(out);
      const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(88, t + .1); o.frequency.exponentialRampToValueAtTime(62, t + 1.7); const og = env(t + .1, .3, .05, .7, .6); o.connect(og); og.connect(out); o.start(t + .1); o.stop(t + 1.9); }
    for(let i = 0; i < 18; i++){ const tt = t + .18 + Math.random() * 1.3, n = noise(tt, .03), x = filt('bandpass', 1300 + Math.random() * 900, 1.6), l = filt('lowpass', 2600), g = env(tt, .002, .035 + Math.random() * .05, 0, .02 + Math.random() * .02);   // Knistern
      n.connect(x); x.connect(l); l.connect(g); g.connect(out); }
    { const tt = t + 1.35, n = noise(tt, .7), l = filt('lowpass', 1100, .8), g = env(tt, .04, .1, .05, .5);                    // Zerfall: dumpfer Luftstoss
      l.frequency.setValueAtTime(1100, tt); l.frequency.exponentialRampToValueAtTime(260, tt + .55); n.connect(l); l.connect(g); g.connect(out); }
  } catch(x){}
}
