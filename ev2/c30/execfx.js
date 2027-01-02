/* ===== Execute-Animation (02.12.) – ersetzt den Schwebetext "EXECUTED!" (Nightblade: Mercy Stroke, Reaper's Chain; Headsman's Verdict hat einen eigenen Henker, card_anim/headsman.js) =====
   Reine Optik (Koop-sicher, keine Zustandsänderung). Eigene Bildschirm-Ebene über der Gegnerfigur, damit der Effekt die Todes-Ausblendung (.dead) überdauert.
   Ablauf (bei Tempo 1): 0 ms Verdunkeln + Henkerbeil-Hieb quer über die Figur, ~150 ms Blitz + rote Schnittlinie,
   ~190 ms Totenkopf-Stempel mit Druckring, ~520 ms Totenkopf zerbricht in zwei Hälften + Staub, Ende ~850 ms.
   Boss (kein Tod, nur Festschaden): nur Hieb + Schnittlinie, kleiner, ohne Totenkopf und Verdunkeln; leiserer Klang.
   await execFx(e, boss): wartet zuerst, bis der normale Treffer der Karte sichtbar eingeschlagen ist (ausstehende Anzeige e._dq, impactsync),
   spielt dann den Effekt und kehrt kurz nach dem Hieb-Einschlag zurück (danach folgt der Tod). Mehrere Executes hintereinander wechseln die Schnittrichtung. */
const EXFX = {n:0};
const exSp = () => Math.min(4, Math.max(.5, (typeof OPT !== 'undefined' && +OPT.speed) || 1)) / ((typeof GX_FX_SLOW !== 'undefined' && GX_FX_SLOW) || 1);
(() => { const st = document.createElement('style'); st.textContent = `
.exfx{position:fixed;pointer-events:none;z-index:9000;overflow:visible}
.exfx>*{position:absolute;left:50%;top:50%;display:block;will-change:transform,opacity}
.exfx svg{display:block;overflow:visible}
.exfx .exdark{border-radius:50%;background:radial-gradient(circle,rgba(40,0,6,.55),rgba(20,0,4,.35) 45%,rgba(0,0,0,0) 70%)}
.exfx .exflash{border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.95),rgba(255,70,80,.6) 30%,rgba(255,0,20,0) 68%)}
.exfx .exring{border-radius:50%;border:3px solid #ff2a3a;box-shadow:0 0 0 2px #1a0306,0 0 14px #ff2a3a,inset 0 0 10px rgba(255,42,58,.7)}
.exfx .exdust{width:6px;height:6px;border-radius:50%}`; document.head.appendChild(st); })();

/* Totenkopf (dunkle Kontur, Knochen-Verlauf, rot glühende Augen, Glanzlinie, Riss) */
const EXFX_SKULL = (id) => `<defs><linearGradient id="exB${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset=".6" stop-color="#e8dcc0"/><stop offset="1" stop-color="#a89070"/></linearGradient>
<radialGradient id="exE${id}"><stop offset="0" stop-color="#ffd0a0"/><stop offset=".35" stop-color="#ff2a2a"/><stop offset="1" stop-color="#5a0008"/></radialGradient></defs>
<path d="M30 4 C15 4 6 14 6 27 C6 35 10 40 14 42 V52 Q14 56 18 56 H42 Q46 56 46 52 V42 C50 40 54 35 54 27 C54 14 45 4 30 4Z" fill="url(#exB${id})" stroke="#14040a" stroke-width="3.2" stroke-linejoin="round"/>
<path d="M14 18 Q18 9 29 8" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".9"/>
<path d="M12 27 Q12 20 20 20 Q27 21 26 28 Q25 34 19 34 Q12 34 12 27Z" fill="#14040a"/><path d="M48 27 Q48 20 40 20 Q33 21 34 28 Q35 34 41 34 Q48 34 48 27Z" fill="#14040a"/>
<circle cx="19.5" cy="27.5" r="4" fill="url(#exE${id})"/><circle cx="40.5" cy="27.5" r="4" fill="url(#exE${id})"/>
<path d="M27 40 L30 34 L33 40Z" fill="#14040a"/>
<path d="M19 56 V48 M25 56 V47 M30 56 V47 M35 56 V47 M41 56 V48" stroke="#14040a" stroke-width="2.2"/>`;
/* Henkerbeil-Hieb: Sichel mit dunkler Kontur, Stahl→Rot-Verlauf und heller Schneide */
const EXFX_BLADE = (id) => `<defs><linearGradient id="exS${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".18" stop-color="#ffd6da"/><stop offset=".45" stop-color="#ff2a3a"/><stop offset="1" stop-color="#3a0008" stop-opacity=".0"/></linearGradient></defs>
<path d="M0 60 Q100 2 200 60 Q100 30 0 60Z" fill="url(#exS${id})" stroke="#14040a" stroke-width="2.6" stroke-linejoin="round"/>
<path d="M22 52 Q100 10 178 52" stroke="#fff" stroke-width="1.6" fill="none" opacity=".9"/>`;

function execFxPlay(e, boss){
  if(typeof PREVIEW !== 'undefined' && PREVIEW) return 0;
  if(typeof FASTFWD !== 'undefined' && FASTFWD) return 0;
  const sp = exSp(), T = ms => ms / sp, hitAt = T(boss ? 170 : 190);
  try {
    const src = (typeof AX !== 'undefined' && AX.sp(e)) || e.el; if(!src) return hitAt;
    const r = src.getBoundingClientRect(); if(!r.width) return hitAt;
    const W = Math.max(70, Math.min(170, r.width)), H = Math.max(80, Math.min(190, r.height)), Z = Math.min(W, H), id = ++EXFX.n;
    const flip = id % 2 === 0, ang = (flip ? 1 : -1) * (boss ? 28 : 34), fl = OPT && OPT.flash != null ? Math.max(0, Math.min(1, +OPT.flash)) : 1;
    const L = document.createElement('div'); L.className = 'exfx';
    L.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height * .48}px;width:0;height:0`;
    document.body.appendChild(L);
    const end = boss ? 520 : 880; setTimeout(() => L.remove(), T(end) + 200);
    const add = (cls, html, w, h) => { const d = document.createElement('i'); d.className = cls || ''; if(html) d.innerHTML = html; if(w){ d.style.width = w + 'px'; d.style.height = (h || w) + 'px'; } L.appendChild(d); return d; };
    const go = (d, kf, dur, delay, ease) => d.animate(kf.map(k => Object.assign({}, k, {transform:'translate(-50%,-50%) ' + (k.transform || '')})), {duration:T(dur), delay:T(delay || 0), easing:ease || 'ease-out', fill:'both'});
    /* 1) Verdunkeln (nur echter Execute) */
    if(!boss) go(add('exdark', '', Z * 1.9), [{opacity:0, transform:'scale(.7)'}, {opacity:1, transform:'scale(1)', offset:.25}, {opacity:1, offset:.6}, {opacity:0, transform:'scale(1.05)'}], 820);
    /* 2) Hieb: Sichel wird quer über die Figur aufgezogen */
    const BL = (boss ? 1.25 : 1.55) * Z, bl = add('', `<svg viewBox="0 0 200 64" width="${BL}" height="${BL * .32}">${EXFX_BLADE(id)}</svg>`);
    bl.style.filter = 'drop-shadow(0 0 6px #ff2a3a)';
    const fx = flip ? ' scaleX(-1)' : '';
    go(bl, [{transform:`rotate(${ang}deg)${fx} translateY(-8px) scale(.92)`, clipPath:'inset(-40% 100% -40% -40%)', opacity:1},
            {transform:`rotate(${ang}deg)${fx} translateY(0) scale(1)`, clipPath:'inset(-40% -40% -40% -40%)', opacity:1, offset:.5},
            {transform:`rotate(${ang + (flip ? -6 : 6)}deg)${fx} translateY(4px) scale(1.04)`, clipPath:'inset(-40% -40% -40% 100%)', opacity:.2}], 300, 0, 'cubic-bezier(.35,0,.25,1)');
    /* 3) Schnittlinie: schwarz-rot mit weißem Kern, bleibt kurz stehen und verglimmt */
    const CL = (boss ? 1.1 : 1.35) * Z, cut = add('', `<svg viewBox="0 0 100 10" width="${CL}" height="${CL * .1}" preserveAspectRatio="none"><path d="M0 5 Q50 1.6 100 5 Q50 8.4 0 5Z" fill="#14040a"/><path d="M4 5 Q50 2.6 96 5 Q50 7.4 4 5Z" fill="#ff2a3a"/><path d="M10 5 Q50 4.1 90 5 Q50 5.9 10 5Z" fill="#fff"/></svg>`);
    cut.style.filter = 'drop-shadow(0 0 5px #ff2a3a)';
    go(cut, [{transform:`rotate(${ang}deg) scaleX(0)`, opacity:1}, {transform:`rotate(${ang}deg) scaleX(1)`, opacity:1, offset:.22}, {transform:`rotate(${ang}deg) scaleX(1) scaleY(1.3)`, opacity:1, offset:.55}, {transform:`rotate(${ang}deg) scaleX(1.05) scaleY(.2)`, opacity:0}], boss ? 360 : 480, 110);
    /* 4) Blitz am Einschlag */
    if(fl > 0) go(add('exflash', '', Z * (boss ? .8 : 1.05)), [{opacity:0, transform:'scale(.4)'}, {opacity:.85 * fl, transform:'scale(1)', offset:.3}, {opacity:0, transform:'scale(1.3)'}], 220, 140);
    try { AX.flash(e, '#ff2a3a', {b:boss ? 1.5 : 1.9, r:14, delay:T(150), dur:T(360)}); } catch(x){}
    try { AX.knock(e, flip ? -7 : 7, {y:3, rot:flip ? -3 : 3, delay:T(160), dur:T(200)}); } catch(x){}
    /* 5) Totenkopf-Stempel, zerbricht danach in zwei Hälften (nur echter Execute) */
    if(!boss){
      const SZ = Z * .62, sk = `<svg viewBox="0 0 60 60" width="${SZ}" height="${SZ}">${EXFX_SKULL(id)}</svg>`;
      const crack = 'polygon(-20% -20%, 54% -20%, 47% 22%, 56% 40%, 46% 60%, 53% 80%, 48% 120%, -20% 120%)';
      const crackR = 'polygon(54% -20%, 120% -20%, 120% 120%, 48% 120%, 53% 80%, 46% 60%, 56% 40%, 47% 22%)';
      const glow = 'drop-shadow(0 0 7px rgba(255,30,50,.85))';
      [[crack, -1], [crackR, 1]].forEach(([cp, s]) => {
        const h = add('', sk); h.style.clipPath = cp; h.style.filter = glow;
        go(h, [{transform:'scale(1.8)', opacity:0}, {transform:'scale(.92)', opacity:1, offset:.1}, {transform:'scale(1)', opacity:1, offset:.16},
               {transform:'scale(1)', opacity:1, offset:.52}, {transform:`translate(${s * 3}px,0) rotate(${s * 4}deg) scale(1)`, opacity:1, offset:.6},
               {transform:`translate(${s * SZ * .32}px,${SZ * .45}px) rotate(${s * 24}deg) scale(.9)`, opacity:0}], 640, 190, 'cubic-bezier(.4,0,.6,1)'); });
      go(add('exring', '', SZ * 1.05), [{transform:'scale(.5)', opacity:0}, {transform:'scale(.7)', opacity:1, offset:.15}, {transform:'scale(1.7)', opacity:0}], 380, 200);
      /* Staub beim Zerfallen */
      for(let i = 0; i < 9; i++){
        const a = Math.PI * (.15 + .7 * (i / 8)) + (Math.random() - .5) * .3, dist = SZ * (.45 + Math.random() * .4);
        const d = add('exdust'), c = i % 3 === 0 ? '#ff2a3a' : i % 3 === 1 ? '#e8dcc0' : '#5a1018';
        d.style.background = c; d.style.boxShadow = `0 0 0 1px #14040a`;
        go(d, [{transform:'translate(0,0) scale(1)', opacity:0}, {transform:`translate(${Math.cos(a) * dist * .3}px,${-Math.sin(a) * dist * .15}px) scale(1)`, opacity:1, offset:.2},
               {transform:`translate(${Math.cos(a) * dist}px,${Math.sin(a) * dist * .5 + SZ * .3}px) scale(.4)`, opacity:0}], 420, 520 + i * 8); }
    }
  } catch(x){}
  try { AUDIO.sfx('execfx', {boss:!!boss}); } catch(x){}
  return hitAt;
}

/* Klang: tiefes Ausholen (gefiltertes Rauschen, fallend) + schwerer Beil-Einschlag (Sinus 130→38 Hz) + kurzer Holz-/Knochenschlag;
   echter Execute zusätzlich ein dunkler, gedämpfter Glockenschlag (tiefe Teiltöne, kein greller Ton). Pegel etwa wie critfx. */
{ const _sfx = AUDIO.sfx; AUDIO.sfx = function(n, o){
    if(n !== 'execfx') return _sfx.apply(this, arguments);
    try { if(FASTFWD) return; const A = AUDIO.state, c = A && A.ctx, g = A && A.g; if(!c || !g || !g.sfx) return;
      const boss = o && o.boss, v = boss ? .7 : 1, sp = exSp(), t = c.currentTime + .01, th = t + .17 / sp;
      const env = (t0, a, peak, dec) => { const e = c.createGain(); e.gain.setValueAtTime(0, t0); e.gain.linearRampToValueAtTime(peak, t0 + a); e.gain.exponentialRampToValueAtTime(.0001, t0 + a + dec); return e; };
      const noise = (d) => { const len = Math.floor(c.sampleRate * d), b = c.createBuffer(1, len, c.sampleRate), x = b.getChannelData(0); for(let i = 0; i < len; i++) x[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; return s; };
      { const s = noise(.26), f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.1; f.frequency.setValueAtTime(1800, t); f.frequency.exponentialRampToValueAtTime(420, th);   // Ausholen
        const e = env(t, .12 / sp, .16 * v, .1); s.connect(f); f.connect(e); e.connect(g.sfx); s.start(t); s.stop(t + .3); }
      { const b = c.createOscillator(), e = env(th, .004, .55 * v, .26); b.type = 'sine'; b.frequency.setValueAtTime(130, th); b.frequency.exponentialRampToValueAtTime(38, th + .24);   // Einschlag
        b.connect(e); e.connect(g.sfx); b.start(th); b.stop(th + .4); }
      { const s = noise(.09), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1300; const e = env(th, .002, .3 * v, .06); s.connect(f); f.connect(e); e.connect(g.sfx); s.start(th); s.stop(th + .1); }
      if(!boss) [[98, .07], [147, .035], [233, .018]].forEach(([fq, a]) => { const t2 = th + .03, s = c.createOscillator(), e = env(t2, .006, a, .75), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
        s.type = 'triangle'; s.frequency.setValueAtTime(fq, t2); s.connect(f); f.connect(e); e.connect(g.sfx); if(g.sfxRev) e.connect(g.sfxRev); s.start(t2); s.stop(t2 + 1); });
    } catch(e){}
  }; }

async function execFx(e, boss, h){                                 // h: Held, dessen Henker die Hinrichtung übernimmt (nur Headsman's Verdict, card_anim/headsman.js)
  if((typeof PREVIEW !== 'undefined' && PREVIEW) || (typeof FASTFWD !== 'undefined' && FASTFWD)) return;
  try { const t0 = performance.now(); let w = false;                    // erst den sichtbaren Grundtreffer abwarten (höchstens 2,5 s)
    while(typeof gxDqPending === 'function' && gxDqPending(e) && performance.now() - t0 < 2500){ w = true; await new Promise(r => setTimeout(r, 30)); }
    if(w){ if(e.el && e.el.isConnected) updateUnit(e); await sleep(90); } } catch(x){}
  if(!(h && typeof HEADSMAN !== 'undefined' && HEADSMAN.exec(h, e, boss))) execFxPlay(e, boss);
  await sleep(boss ? 220 : 300);
}
