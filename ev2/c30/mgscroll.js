/* ===== MGSCROLL (07.12.): Malgrath, the Hollow King – die Dekret-Schriftrolle verbrennt beim Uebergang in die letzte Phase =====
   Phase 3 ("The Crown Cracks") ist die letzte Phase. Das Bild in Phase 3 (EBA_ART.malgrath, st.phase === 3) hat keine Rolle mehr,
   nur einen leeren Platz <g class="mgScrollSlot">. Der Wechsel des Bildes (eaApply, enemyart.js) uebergibt die Rolle des alten
   Bildes hierher; sie brennt ca. 1,8 s in lila Geisterfeuer ab, zerfaellt in Funken/Asche und wird entfernt.
   Sichtbarkeit haengt nur an e.phase (Speichern/Laden, Koop gleich), die Animation ist reine Optik (Math.random nur fuer Funken). */
let MG_N = 0;
function mgScrollBurn(svg, html){
  if(!svg || !html || (typeof gxOff === 'function' && gxOff())) return;
  const slot = svg.querySelector('.mgScrollSlot'); if(!slot) return;
  const NS = 'http://www.w3.org/2000/svg', id = 'mgsb' + (++MG_N), OL = '#1a0826', T = 2000;
  const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'mgBurn');
  const FL = (x, s, k) => `<g transform="translate(${x} 0) scale(${s})"><g class="mgFl" style="transform-box:fill-box;transform-origin:50% 100%">`
    + `<path d="M0 0 Q-8 -4 -6 -14 Q-4 -22 0 -32 Q3 -24 6 -18 Q9 -8 0 0Z" fill="url(#${id}f)" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>`
    + `<path d="M0 -2 Q-4 -5 -3 -11 Q-1 -16 0 -21 Q2 -15 3 -11 Q4 -5 0 -2Z" fill="#e6c4ff"/>`
    + `<path d="M0 -3 Q-1.6 -6 0 -11 Q1.6 -6 0 -3Z" fill="#fbf4ff"/>`
    + (k ? `<path d="M-3 -16 Q-4 -24 -1 -27" stroke="#fbf4ff" stroke-width="1" fill="none" opacity=".55" stroke-linecap="round"/>` : '') + `</g></g>`;
  const flames = [[171, .95, 0], [177, 1.3, 1], [183, 1.05, 0], [189, 1.45, 1], [195, 1.1, 0], [200, 1.25, 1], [205, .9, 0]].map(a => FL(...a)).join('');
  g.innerHTML = `<defs><linearGradient id="${id}f" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#5a1ec8"/><stop offset=".55" stop-color="#9a4cff"/><stop offset="1" stop-color="#c890ff"/></linearGradient>`
    + `<radialGradient id="${id}g"><stop offset="0" stop-color="#c47cff" stop-opacity=".75"/><stop offset=".5" stop-color="#8a3cff" stop-opacity=".3"/><stop offset="1" stop-color="#8a3cff" stop-opacity="0"/></radialGradient>`
    + `<clipPath id="${id}c"><rect class="mgChar" x="150" y="236" width="80" height="120"/></clipPath></defs>`
    + `<ellipse class="mgGlow" cx="188" cy="190" rx="34" ry="52" fill="url(#${id}g)" opacity="0"/>`
    + `<g class="mgPaper">${html}`
    + `<g clip-path="url(#${id}c)"><path d="M170 150 Q186 146 200 152 L204 224 Q190 218 176 222Z" fill="#241030" stroke="${OL}" stroke-width="2" opacity=".93"/>`
    + `<ellipse cx="185" cy="150" rx="16" ry="4" fill="#2e1640" stroke="${OL}" stroke-width="1.8"/><ellipse cx="190" cy="224" rx="15" ry="4" fill="#2e1640" stroke="${OL}" stroke-width="1.8"/>`
    + `<path d="M174 196 L182 192 L180 200 L190 196 M186 172 L194 176 L198 170" stroke="#8a3cff" stroke-width="1.2" fill="none" opacity=".8"/></g></g>`
    + `<g class="mgFront"><path d="M168 0 Q178 -3 188 0 Q198 3 206 0" stroke="#f0d8ff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
    + `<path d="M168 0 Q178 -3 188 0 Q198 3 206 0" stroke="#a45cff" stroke-width="5.5" fill="none" opacity=".45" stroke-linecap="round"/>${flames}</g>`
    + `<g class="mgAsh"></g>`;
  slot.appendChild(g);
  g.querySelector('.mgFront').setAttribute('opacity', 0);
  setTimeout(() => { if(g.isConnected) mgBurnRun(g, T, OL, NS); }, 280);   // erst nach dem Abdunkeln des Phasenwechsels zuenden (Rolle bleibt bis dahin heil)
}
function mgBurnRun(g, T, OL, NS){
  const Q = s => g.querySelector(s), ease = 'cubic-bezier(.45,.05,.35,1)';
  const Y0 = 236, Y1 = 142;                                                   // Brandkante: von unten (Siegel) nach oben
  const ch = Q('.mgChar'), fr = Q('.mgFront'), t0 = performance.now();   // Brandkante per rAF (clipPath-Kinder lassen sich in Chrome nicht per WAAPI bewegen)
  const step = () => { if(!g.isConnected) return; const k = (performance.now() - t0) / T, u = Math.max(0, Math.min(1, (k - .06) / .62)), e = u * (1.25 - .25 * u);   // gleichmaessig, oben leicht langsamer
    const y = Y0 - (Y0 - Y1) * e; ch.setAttribute('y', y - 2); fr.setAttribute('transform', `translate(0 ${(y - (k > .68 ? (k - .68) * 40 : 0)).toFixed(1)})`);
    fr.setAttribute('opacity', k < .06 ? k / .06 : k > .7 ? Math.max(0, 1 - (k - .7) / .18) : 1); if(k < 1) requestAnimationFrame(step); };
  ch.setAttribute('y', Y0); fr.setAttribute('transform', `translate(0 ${Y0})`); fr.setAttribute('opacity', 0); requestAnimationFrame(step);
  Q('.mgGlow').animate([{opacity:0}, {opacity:1, offset:.15}, {opacity:.9, offset:.65}, {opacity:0}], {duration:T, fill:'forwards'});
  Q('.mgPaper').style.cssText = 'transform-box:fill-box;transform-origin:50% 0%';
  Q('.mgPaper').animate([{opacity:1, transform:'scale(1)', filter:'none'}, {opacity:1, transform:'scale(1)', filter:'brightness(1.15)', offset:.55}, {opacity:.9, transform:'scale(.97,.9)', filter:'brightness(.8)', offset:.72}, {opacity:0, transform:'translateY(-6px) scale(.9,.7)', filter:'brightness(.6)'}], {duration:T, easing:'ease-in', fill:'forwards'});
  g.querySelectorAll('.mgFl').forEach((f, i) => {                            // Flammen zuengeln
    f.animate([{transform:'scale(.55,.4)'}, {transform:'scale(1,1.15)', offset:.3}, {transform:'scale(.8,.85)', offset:.55}, {transform:'scale(1.05,1.3)', offset:.8}, {transform:'scale(.6,.55)'}], {duration:300 + (i % 3) * 70, delay:i * 37, iterations:Infinity, easing:'ease-in-out'});
    f.animate([{opacity:0}, {opacity:1, offset:.2}], {duration:220, delay:i * 37, fill:'backwards'}); });
  const ash = Q('.mgAsh'), part = (delay, fromY) => {                       // Funken (lila/weiss) und Asche (dunkel) steigen auf
    const em = Math.random() < .6, x = 172 + Math.random() * 32, s = em ? 1.6 + Math.random() * 1.4 : 1.8 + Math.random() * 1.8;
    const el = document.createElementNS(NS, em ? 'circle' : 'rect');
    if(em){ el.setAttribute('cx', x); el.setAttribute('cy', fromY); el.setAttribute('r', s); el.setAttribute('fill', Math.random() < .35 ? '#fbf0ff' : '#c48cff'); }
    else { el.setAttribute('x', x); el.setAttribute('y', fromY); el.setAttribute('width', s * 1.6); el.setAttribute('height', s); el.setAttribute('fill', '#3a2a44'); el.setAttribute('stroke', OL); el.setAttribute('stroke-width', '.6'); }
    ash.appendChild(el);
    const dx = (Math.random() - .5) * 26, dy = -(30 + Math.random() * 46), r = (Math.random() - .5) * 220;
    el.style.cssText = 'transform-box:fill-box;transform-origin:50% 50%';
    el.animate([{transform:'translate(0,0) rotate(0deg)', opacity:0}, {opacity:1, offset:.15}, {transform:`translate(${dx}px,${dy}px) rotate(${r}deg)`, opacity:0}], {duration:700 + Math.random() * 500, delay, easing:'cubic-bezier(.2,.6,.4,1)', fill:'both'});
  };
  for(let i = 0; i < 22; i++){ const k = i / 22; part(120 + k * 1050, Y0 - 4 - (Y0 - Y1) * Math.min(1, k * 1.08)); }   // waehrend des Brennens an der Kante
  for(let i = 0; i < 14; i++) part(1180 + Math.random() * 380, 150 + Math.random() * 74);                                   // Zerfall der ganzen Rolle
  mgScrollSnd();
  setTimeout(() => g.remove(), T + 1300);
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
    { const n = noise(t + .1, 1.9), l = filt('lowpass', 520, 1.1), g = env(t + .1, .25, .11, .9, .6);                        // Flammenrauschen
      l.frequency.setValueAtTime(380, t + .1); l.frequency.linearRampToValueAtTime(700, t + .9); l.frequency.linearRampToValueAtTime(320, t + 1.8); n.connect(l); l.connect(g); g.connect(out);
      const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(88, t + .1); o.frequency.exponentialRampToValueAtTime(62, t + 1.7); const og = env(t + .1, .3, .05, .7, .6); o.connect(og); og.connect(out); o.start(t + .1); o.stop(t + 1.9); }
    for(let i = 0; i < 18; i++){ const tt = t + .18 + Math.random() * 1.35, n = noise(tt, .03), x = filt('bandpass', 1300 + Math.random() * 900, 1.6), l = filt('lowpass', 2600), g = env(tt, .002, .035 + Math.random() * .05, 0, .02 + Math.random() * .02);   // Knistern
      n.connect(x); x.connect(l); l.connect(g); g.connect(out); }
    { const tt = t + 1.25, n = noise(tt, .7), l = filt('lowpass', 1100, .8), g = env(tt, .04, .1, .05, .5);                    // Zerfall: dumpfer Luftstoss
      l.frequency.setValueAtTime(1100, tt); l.frequency.exponentialRampToValueAtTime(260, tt + .55); n.connect(l); l.connect(g); g.connect(out); }
  } catch(x){}
}
