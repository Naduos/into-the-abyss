/* ===== Stormweaver-Umbau: Animationen + Klang (Prototyp 03.12., Grafiker) =====
   Noch NICHT in c30.py eingehaengt. Schnittstelle fuer den Umsetzer:
     SWFX.cloud(h, n)                         Wolke ueber dem HUD des Helden anzeigen/aktualisieren (n = Thundercloud-Stapel, 0 = weg).
                                              Wird automatisch aus updateUnit() aufgerufen (liest h.status.swCloud).
     await SWFX.discharge(h, n, {pick, onHit, keep})
                                              Entladung am Zugende: n Blitze, schnell (Blitzphase <= ~0,65 s, gesamt < 1 s, auch bei 100 Stapeln).
                                              pick(i) -> Gegner fuer Blitz i (wird erst beim Einschlag gefragt, tote Gegner also ueberspringbar),
                                              onHit(t, i) -> Schaden anwenden. keep:true = Wolke bleibt (Lingering Clouds, Perfect Storm, Call Lightning).
                                              Alternativ n als Array [{t, onHit}] (vorgewuerfelte Ziele).
     SWFX.sparkForm(h, cards)                 Spark Arrow entsteht in der Hand aus Blitzen (automatisch ueber addTempCard('sparkarrow')).
   Klang: eigene WebAudio-Klaenge ueber den SFX-Bus des Spiels (AUDIO.state.g.sfx), dezent, keine hohen Toene. */
const SWFX = (() => {
  const O = '#0a0614', NS = 'http://www.w3.org/2000/svg';
  const R = (a, b) => a + Math.random() * (b - a);
  const sp = () => Math.min(4, Math.max(.5, (typeof OPT !== 'undefined' && +OPT.speed) || 1));
  const T = ms => ms / sp();
  const off = () => (typeof PREVIEW !== 'undefined' && PREVIEW) || (typeof FASTFWD !== 'undefined' && FASTFWD);
  const log = [], SWFX_LAST = {};                                                      // [name, performance.now(), arg] – fuer Tests/Videoton

  /* ---------- CSS ---------- */
  const css = `
.swcl{position:fixed;left:0;top:0;z-index:38;pointer-events:none;will-change:transform;transition:opacity .35s}
.swcl.swoff,.swcl.swocc{opacity:0!important;visibility:hidden}
.swcl .p,.swcl .bs{pointer-events:auto}
.swcl.swoff .p,.swcl.swoff .bs,.swcl.sw-gone .p,.swcl.sw-gone .bs{pointer-events:none}
.swcl-in{transform-origin:50% 100%;transition:transform .45s cubic-bezier(.3,1.6,.5,1);animation:swclBob 3.4s ease-in-out infinite alternate}
.swcl svg{display:block;overflow:visible}
.swcl .p{transform-box:fill-box;transform-origin:50% 70%;transform:scale(0);transition:transform .4s cubic-bezier(.3,1.7,.5,1)}
.swcl .p.on{transform:scale(1)}
.swcl .fl{opacity:0}
.swcl .bs{transform-box:fill-box;transform-origin:50% 50%;transition:transform .4s;transform:scaleX(var(--bw,.6))}
.swcl.sw-f1 .fl{animation:swclFlick var(--fd,3s) linear infinite}
.swcl .rn{opacity:0}
.swcl.sw-rain .rn{animation:swclRain .7s linear infinite}
.swcl.sw-charge .swcl-in{animation:swclCharge .12s ease-in-out 2}
.swcl.sw-charge .fl{animation:none;opacity:1}
.swcl.sw-gone .swcl-in{animation:none}
.swcl.sw-gone{transition:opacity .34s ease-out!important;opacity:0}
.swcl.sw-gone svg{transition:transform .34s ease-out;transform:translateY(-4px) scale(1.04)}
.swcl.sw-pop .swcl-in{animation:swclPop .35s ease-out}
@keyframes swclBob{from{translate:0 0}to{translate:0 -3px}}
@keyframes swclFlick{0%,62%,70%,100%{opacity:0}64%{opacity:.95}66%{opacity:.25}68%{opacity:.8}}
@keyframes swclRain{from{transform:translateY(-3px);opacity:0}30%{opacity:.7}to{transform:translateY(5px);opacity:0}}
@keyframes swclCharge{50%{filter:brightness(1.9)}}
@keyframes swclPop{40%{scale:1.08}}
.swspk{position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:9997;overflow:visible}`;
  function ensureCss(){ if(document.getElementById('swfx-css')) return; const s = document.createElement('style'); s.id = 'swfx-css'; s.textContent = css; document.head.appendChild(s); }

  /* ---------- Klang ---------- */
  function au(){ try { const A = AUDIO.state; return A && A.ctx && A.g && A.g.sfx && A.ctx.state !== 'closed' ? A : null; } catch(e){ return null; } }
  function nBuf(c){ if(nBuf.b && nBuf.c === c) return nBuf.b; const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for(let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; nBuf.b = b; nBuf.c = c; return b; }
  function env(c, t, a, peak, dec){ const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); return g; }
  function noise(c, t, len){ const s = c.createBufferSource(); s.buffer = nBuf(c); s.loop = true; s.start(t, Math.random() * .5); s.stop(t + len); return s; }
  function filt(c, type, f, q){ const x = c.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q || .7; return x; }
  const SND = {
    tick(c, out, t, v = 1){                                            // Knistern bei der Entladung: weicher, tiefer Knack (kein Zischen)
      const n = noise(c, t, .07), x = filt(c, 'bandpass', R(900, 1400), .9), l = filt(c, 'lowpass', 2200), g = env(c, t, .004, .15 * v, .05);
      n.connect(x); x.connect(l); l.connect(g); g.connect(out);
    },
    spark(c, out, t){                                                  // Spark Arrow entsteht: ein einzelnes, weiches, tiefes "Puff" mit leichtem elektrischem Unterton (sehr leise, Sparks kommen oft)
      const n = noise(c, t, .3), lp = filt(c, 'lowpass', 520, .5), g = c.createGain();
      lp.frequency.setValueAtTime(380, t); lp.frequency.linearRampToValueAtTime(620, t + .06); lp.frequency.exponentialRampToValueAtTime(260, t + .22);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(.05, t + .035); g.gain.exponentialRampToValueAtTime(0.0001, t + .22);
      n.connect(lp); lp.connect(g); g.connect(out);
      const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = 110; const am = c.createOscillator(); am.frequency.value = 42; const ag = c.createGain(); ag.gain.value = .004;
      const og = c.createGain(); og.gain.setValueAtTime(0.0001, t); og.gain.linearRampToValueAtTime(.006, t + .04); og.gain.exponentialRampToValueAtTime(0.0001, t + .2);
      am.connect(ag); ag.connect(og.gain); o.connect(og); og.connect(out); o.start(t); am.start(t); o.stop(t + .25); am.stop(t + .25);
    },
    thunder(c, out, t, n = 8){                                         // Donner: Knall + Grollen, Laenge waechst leicht mit der Wolke
      const big = Math.min(1, n / 30), len = .9 + big * .5;
      { const s = noise(c, t, .4), x = filt(c, 'bandpass', 700, .6), l = filt(c, 'lowpass', 1800), g = env(c, t, .012, .08 + big * .03, .22); s.connect(x); x.connect(l); l.connect(g); g.connect(out); }
      { const s = noise(c, t, len + .3), x = filt(c, 'lowpass', 190, 1.1), g = env(c, t + .02, .08, .19 + big * .06, len);
        const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 7.5; lg.gain.value = .09; lfo.connect(lg); lg.connect(g.gain); lfo.start(t); lfo.stop(t + len + .2);
        s.connect(x); x.connect(g); g.connect(out); }
      { const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(52, t); o.frequency.exponentialRampToValueAtTime(33, t + len); const g = env(c, t + .01, .03, .12 + big * .05, len * .8); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .1); }
    },
    ting(c, out, t){                                                   // Lightning Rod: kurzes metallisches "Ting" (Eisen trifft Boden) + leises Knistern
      [[1180, .16, .22], [1770, .07, .16], [2650, .035, .1]].forEach(([f, v, d]) => { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f; const g = env(c, t, .003, v, d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .05); });
      SND.tick(c, out, t + .05, .7);
    },
    brand(c, out, t){                                                  // Branded: Zischen (Eisen brennt ein) + dumpfes Donnergrollen
      { const s = noise(c, t, .5), x = filt(c, 'highpass', 2400, .6), l = filt(c, 'lowpass', 6500), g = env(c, t, .05, .05, .32); s.connect(x); x.connect(l); l.connect(g); g.connect(out); }
      { const s = noise(c, t + .06, .8), x = filt(c, 'lowpass', 170, 1.1), g = env(c, t + .06, .07, .15, .55); s.connect(x); x.connect(g); g.connect(out); }
    },
    zap(c, out, t){                                                    // Blitz bildet den Pfeil: weiches Aufladen, mittlere Lage
      const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(520, t + .22);
      const x = filt(c, 'lowpass', 1100, 2), g = env(c, t, .16, .16, .14); o.connect(x); x.connect(g); g.connect(out); o.start(t); o.stop(t + .45);
      const s = c.createOscillator(); s.type = 'sine'; s.frequency.value = 392; const g2 = env(c, t + .26, .01, .13, .3); s.connect(g2); g2.connect(out); s.start(t + .26); s.stop(t + .7);
      const s2 = c.createOscillator(); s2.type = 'sine'; s2.frequency.value = 587; const g3 = env(c, t + .28, .01, .06, .26); s2.connect(g3); g3.connect(out); s2.start(t + .28); s2.stop(t + .7);
    }
  };
  function play(name, delayMs, arg){
    log.push([name, performance.now() + (delayMs || 0), arg]);
    if(off()) return; const A = au(); if(!A) return;
    try { const c = A.ctx, out = c.createGain(); out.gain.value = .9; out.connect(A.g.sfx); SND[name](c, out, c.currentTime + .005 + (delayMs || 0) / 1000, arg); } catch(e){}
  }

  /* ---------- Wolke ---------- */
  // Wolkenbausteine (viewBox -60 -44 120 64): Reihenfolge = Erscheinen
  const PUFFS = [[0, -6, 14], [-17, 0, 10.5], [17, -1, 11], [-31, 5, 7.5], [31, 5, 8], [8, -19, 10.5], [-9, -17, 9], [22, -13, 7.5]];
  const CLOUDS = new Map(); let uid = 0, raf = 0;
  function mix(a, b, k){ const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); }
  function build(h){
    ensureCss(); const id = 'swg' + (++uid);
    const d = document.createElement('div'); d.className = 'swcl swoff';
    const cir = (cls, f, dr) => PUFFS.map(([x, y, r], i) => `<circle class="p p${i}" cx="${x}" cy="${y}" r="${r + dr}" fill="${f}"/>`).join('');
    const rain = [-20, -8, 6, 18, 28].map((x, i) => `<path class="rn" d="M${x} 11 l-1.5 4.5" stroke="#9ad0ff" stroke-width="1.6" stroke-linecap="round" style="animation-delay:${i * .17}s"/>`).join('');
    d.innerHTML = `<div class="swcl-in"><svg width="160" height="86" viewBox="-60 -44 120 64">
      <defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="-34" x2="0" y2="13"><stop class="s1" offset="0"/><stop class="s2" offset=".95"/></linearGradient>
      <radialGradient id="${id}f"><stop offset="0" stop-color="#fff6c0" stop-opacity=".95"/><stop offset=".5" stop-color="#ffe24a" stop-opacity=".5"/><stop offset="1" stop-color="#ffe24a" stop-opacity="0"/></radialGradient></defs>
      ${rain}
      <g>${cir('o', O, 2.6)}<ellipse class="bs" cx="0" cy="6" rx="30" ry="8.6" fill="${O}"/></g><g class="sh">${cir('s', '#000', 0)}</g><g><ellipse class="bs" cx="0" cy="5.2" rx="27.5" ry="6.4" fill="url(#${id})"/>${PUFFS.map(([x, y, r], i) => `<circle class="p p${i}" cx="${x - .6}" cy="${y - 1.6}" r="${Math.max(1, r - 1.8)}" fill="url(#${id})"/>`).join('')}</g>
      <ellipse class="fl" cx="0" cy="-2" rx="30" ry="15" fill="url(#${id}f)"/>
      <g class="num" transform="translate(0 -2)"></g>
      <g class="hi">${PUFFS.slice(0, 3).map(([x, y, r], i) => `<path class="p p${i}" d="M${x - r * .7} ${y - r * .25} A${r * .72} ${r * .72} 0 0 1 ${x - r * .05} ${y - r * .8}" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".3"/>`).join('')}</g>
    </svg></div>`;
    document.body.appendChild(d);
    const C = {h, el:d, inner:d.firstElementChild, n:0, top:0, x:0, k:0, id};
    CLOUDS.set(h.id, C); if(!raf) raf = requestAnimationFrame(track);
    return C;
  }
  function hudTop(h){                                                  // oberste Kante von Held + HUD (Schadensvorschau, Status, Leiste)
    const el = h.el; let top = Infinity; const r0 = el.getBoundingClientRect(); if(!r0.width) return null;
    top = r0.top; for(const c of el.querySelectorAll('*')){ const r = c.getBoundingClientRect(); if(r.height > 0 && r.width > 0 && r.top < top && r.top > r0.top - 160) top = r.top; }
    const spr = el.querySelector('.sprite') || el, rs = spr.getBoundingClientRect();
    return {top, cx:rs.left + rs.width / 2};
  }
  function occl(h){                                                    // Menue/Overlay ueber dem Helden? (zentral: oberstes Element am Heldenpunkt liegt nicht im Kampf)
    try {
      const ar = document.getElementById('arena'), r = h.el.getBoundingClientRect();
      if(!ar || !r.width || ar.offsetParent === null && getComputedStyle(ar).position !== 'fixed') return true;
      const e = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2)));
      if(!e || h.el.contains(e) || ar.contains(e)) return !e;
      for(let n = e; n && n !== document.body && n !== document.documentElement; n = n.parentElement){   // nur Vollbild-/Modal-Container zaehlen, keine Tooltips/Haende/Effekte
        if(n.contains(ar)) continue;
        const cs = getComputedStyle(n); if(cs.position !== 'fixed' && cs.position !== 'absolute') continue;
        const b = n.getBoundingClientRect(); if(b.width * b.height >= innerWidth * innerHeight * .55 && cs.visibility !== 'hidden') return true;
      }
      return false;
    } catch(x){ return false; }
  }
  function track(){
    raf = 0; let any = false;
    for(const [k, C] of CLOUDS){
      const h = C.h;
      if(!h.el || !h.el.isConnected || !document.body.contains(C.el)){ if(!C.dying){ C.el.remove(); CLOUDS.delete(k); } continue; }
      any = true;
      if((C.k++ % 6) === 0 || !C.top){ const p = hudTop(h); if(p){ C.top = p.top; C.x = p.cx; } C.el.classList.toggle('swocc', occl(h)); }
      const s = C.scale || 1, y = Math.max(48 + 74 * s, C.top - 2);
      C.el.style.transform = `translate(${C.x - 80}px, ${y - 86}px)`;
    }
    if(any || CLOUDS.size) raf = requestAnimationFrame(track);
  }
  // Ziffern in Blitzschrift: 7-Segment-Grundform, schraeg, Mittelstrich gezackt (Box 8 x 14)
  const SEG = {a:'M0 0 L8 0', b:'M8 0 L8 7', c:'M8 7 L8 14', d:'M0 14 L8 14', e:'M0 7 L0 14', f:'M0 0 L0 7', g:'M0 7 L3.6 6.3 L4.4 7.7 L8 7'};
  const DIG = {0:'abcdef', 1:'', 2:'abged', 3:'abgcd', 4:'fgbc', 5:'afgcd', 6:'afgedc', 7:'abc', 8:'abcdefg', 9:'abcdfg'};
  function digitPath(ch){ if(ch === '1') return 'M6 0 L3 6 L6.5 6 L4 14'; return DIG[ch].split('').map(k => SEG[k]).join(' '); }
  function numSvg(n){
    const str = String(n), adv = 11, w = str.length * adv - 3, k = str.length >= 3 ? 1.02 : 1.28;
    const d = [...str].map((ch, i) => digitPath(ch).replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => `${(+x + i * adv + (14 - y) * .22 - w / 2).toFixed(1)} ${(+y - 7).toFixed(1)}`)).join(' ');
    return `<g transform="scale(${k})"><path d="${d}" stroke="#ffe24a" stroke-width="6.5" opacity=".3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${d}" stroke="${O}" stroke-width="4.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${d}" stroke="#ffe24a" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${d}" stroke="#fffbe0" stroke-width="1" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  }
  function look(C, n){
    { const g = C.el.querySelector('.num'); if(g && g._n !== n){ g._n = n; g.innerHTML = numSvg(n); g.setAttribute('transform', `translate(0 -2) scale(${(1 / Math.max(.85, C.scale || 1)).toFixed(3)})`); } }
    const vis = n <= 0 ? 0 : n <= 2 ? 3 : n <= 5 ? 4 : n <= 9 ? 5 : n <= 14 ? 6 : n <= 24 ? 7 : 8;
    const g = Math.min(1, Math.log(1 + n) / Math.log(41)), dk = Math.min(1, (n + 3) / 30);
    C.scale = .7 + .5 * g; C.el.style.setProperty('--bw', (vis <= 3 ? .55 : vis <= 5 ? .8 : 1).toFixed(2));
    C.inner.style.transform = `scale(${C.scale.toFixed(3)})`;
    C.el.querySelectorAll('.p').forEach(p => { const i = +p.getAttribute('class').match(/p(\d)/)[1]; p.classList.toggle('on', i < vis); });
    C.el.querySelector('.s1').setAttribute('stop-color', mix('#eef3fb', '#7a82a6', dk));
    C.el.querySelector('.s2').setAttribute('stop-color', mix('#a6b2cc', '#30354f', dk));
    C.el.querySelector('.sh').style.opacity = (.08 + dk * .14).toFixed(2);
    C.el.classList.toggle('sw-f1', n >= 5); C.el.style.setProperty('--fd', (3.6 - 2.2 * dk).toFixed(2) + 's');
    C.el.classList.toggle('sw-rain', n >= 12);
  }
  function cloud(h, n){
    if(!h || off() || !h.el) return;
    n = Math.max(0, n | 0); if(h.dead) n = 0;
    let C = CLOUDS.get(h.id);
    if(!C){ if(!n) return; C = build(h); }
    if(C.dying) return;
    try { const sv = C.el.querySelector('svg'), t = n > 0 && STATUS.swCloud ? STATUS.swCloud.tip(n, h) : ''; if(t){ if(sv.dataset.tip !== t){ sv.dataset.tip = t; if(typeof tipFor !== 'undefined' && tipFor === sv) showTip(sv); } } else { delete sv.dataset.tip; if(typeof tipFor !== 'undefined' && tipFor === sv) hideTip(); } } catch(e){}
    if(n === C.n) return;
    const grew = n > C.n; C.n = n;
    if(!n){ C.el.classList.add('swoff'); return; }
    C.el.classList.remove('swoff', 'sw-gone'); look(C, n);
    if(grew){ C.el.classList.remove('sw-pop'); void C.el.offsetWidth; C.el.classList.add('sw-pop'); }
  }

  /* ---------- Blitze ---------- */
  function layer(ms){ const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'swspk'); document.body.appendChild(s); if(ms) setTimeout(() => s.remove(), ms); return s; }
  function jag(x1, y1, x2, y2, seg, amp){
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, px = -dy / L, py = dx / L, pts = [[x1, y1]];
    for(let i = 1; i < seg; i++){ const t = i / seg + R(-.03, .03), a = R(-amp, amp) * Math.sin(Math.PI * t) ** .5; pts.push([x1 + dx * t + px * a, y1 + dy * t + py * a]); }
    pts.push([x2, y2]); return pts;
  }
  const dstr = pts => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
  function boltPath(svg, pts, w = 1, col = '#ffe24a'){
    const g = document.createElementNS(NS, 'g'), d = dstr(pts);
    g.innerHTML = `<path d="${d}" stroke="${col}" stroke-width="${9 * w}" opacity=".28" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${d}" stroke="${O}" stroke-width="${4.4 * w}" opacity=".6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${d}" stroke="${col}" stroke-width="${2.8 * w}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${d}" stroke="#fff" stroke-width="${1.1 * w}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
    svg.appendChild(g); return g;
  }
  function burst(svg, x, y, s = 1, col = '#ffe24a'){
    const g = document.createElementNS(NS, 'g'); g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    let h = `<circle r="${14 * s}" fill="${col}" opacity=".35"/><circle r="${6 * s}" fill="#fff"/>`;
    for(let i = 0; i < 5; i++){ const a = R(0, 6.28), l = R(8, 16) * s; h += `<path d="M${(Math.cos(a) * 5 * s).toFixed(1)} ${(Math.sin(a) * 5 * s).toFixed(1)} L${(Math.cos(a) * l).toFixed(1)} ${(Math.sin(a) * l).toFixed(1)}" stroke="#fff6c0" stroke-width="${1.6 * s}" stroke-linecap="round"/>`; }
    g.innerHTML = h; svg.appendChild(g);
    g.animate([{transform:`translate(${x}px,${y}px) scale(.4)`, opacity:1}, {transform:`translate(${x}px,${y}px) scale(1.25)`, opacity:0}], {duration:T(220), easing:'ease-out', fill:'forwards'});
    return g;
  }
  function flashUnit(u){ try { const s = u.el && (u.el.querySelector('.sprite') || u.el); if(s) s.animate([{filter:'brightness(2.1) saturate(.6)'}, {filter:'none'}], {duration:T(140)}); } catch(e){} }
  function aim(u){ const s = u.el && (u.el.querySelector('.sprite') || u.el); if(!s) return null; const r = s.getBoundingClientRect(); return [r.left + r.width * R(.35, .65), r.top + r.height * R(.3, .55)]; }

  async function discharge(h, n, o = {}){
    const list = Array.isArray(n) ? n : null, N = list ? list.length : Math.max(0, n | 0);
    const pick = list ? (i => list[i].t) : (o.pick || (() => null));
    const hit = (t, i) => { try { (list && list[i].onHit ? list[i].onHit : o.onHit || (() => {}))(t, i); } catch(e){ console.error(e); } };
    if(!N) return;
    if(off()){ for(let i = 0; i < N; i++){ const t = pick(i); if(t) hit(t, i); } if(!o.keep) cloud(h, 0); return; }
    let C = CLOUDS.get(h.id); if(!C){ cloud(h, N); C = CLOUDS.get(h.id); }
    const box = C && C.el.getBoundingClientRect();
    const cx = box ? box.left + box.width / 2 : 100, cy = box ? box.bottom - 10 * (C.scale || 1) : 200, cw = box ? box.width * .62 : 60;
    if(C){ C.el.classList.remove('sw-charge'); void C.el.offsetWidth; C.el.classList.add('sw-charge'); }
    play('thunder', 0, N);
    const fl = typeof OPT !== 'undefined' && OPT.flash != null ? Math.max(0, Math.min(1, +OPT.flash)) : 1;
    if(fl && N >= 6){ const f = document.createElement('div'); f.style.cssText = `position:fixed;inset:0;pointer-events:none;z-index:9996;background:radial-gradient(ellipse at ${cx}px ${cy}px,rgba(255,250,215,.5),rgba(255,250,215,0) 60%)`; document.body.appendChild(f);
      f.animate([{opacity:0}, {opacity:.55 * fl, offset:.25}, {opacity:0}], {duration:T(260)}); setTimeout(() => f.remove(), T(280)); }
    const W = Math.min(360, 70 + N * 42), step = W / N, t0 = 70, svg = layer(T(t0 + W + 400));
    const ticks = Math.min(N, 8);
    for(let k = 0; k < ticks; k++) play('tick', T(t0 + (k + .5) * W / ticks), .6 + Math.random() * .4);
    await new Promise(res => {
      let i = 0;
      const fire = () => {
        const due = Math.min(N, Math.floor((performance.now() - start) / T(step)) + 1);
        while(i < due){
          const idx = i++, t = pick(idx); if(!t){ continue; }
          const p = aim(t); if(!p || (N > 24 && idx % Math.ceil(N / 24) && idx !== N - 1)){ hit(t, idx); continue; }   // ab 25 Blitzen nur ~24 gezeichnet (Schaden zaehlt trotzdem alle)
          const sx = cx + R(-cw / 2, cw / 2), sy = cy + R(-4, 4), L = Math.hypot(p[0] - sx, p[1] - sy);
          const pts = jag(sx, sy, p[0], p[1], Math.max(5, Math.round(L / 34)), Math.min(26, 10 + L / 30));
          const w = N > 20 ? .8 : 1, g = boltPath(svg, pts, w);
          if(Math.random() < .45){ const j = 1 + Math.floor(Math.random() * (pts.length - 3)), a = pts[j]; const b = [a[0] + R(-50, 50), a[1] + R(10, 60)]; boltPath(svg, jag(a[0], a[1], b[0], b[1], 4, 9), .55 * w); }
          g.animate([{opacity:1}, {opacity:.35, offset:.3}, {opacity:1, offset:.45}, {opacity:0}], {duration:T(190), fill:'forwards'});
          const lastG = svg.lastChild; if(lastG !== g) lastG.animate([{opacity:1}, {opacity:0}], {duration:T(150), fill:'forwards'});
          burst(svg, p[0], p[1], N > 20 ? .8 : 1); flashUnit(t); hit(t, idx);
        }
        if(i < N) requestAnimationFrame(fire); else setTimeout(res, T(150));
      };
      const start = performance.now() + T(t0); setTimeout(() => requestAnimationFrame(fire), T(t0));
    });
    if(C) setTimeout(() => C.el.classList.remove('sw-charge'), T(260));
    if(C && !o.keep){ C.dying = true; C.el.classList.remove('sw-charge', 'sw-f1', 'sw-rain', 'sw-pop'); void C.el.offsetWidth; C.el.classList.add('sw-gone');   // schnell ausblenden (~0,35 s)
      setTimeout(() => { C.el.remove(); CLOUDS.delete(h.id); }, 380); }
  }

  /* ---------- Spark Arrow entsteht ---------- */
  function cardEl(card){ return [...document.querySelectorAll('#hand .card')].find(el => el._card && (el._card === card || el._card.id === card.id)); }
  function arrowShape(svg, x, y, s, rot){
    const g = document.createElementNS(NS, 'g'); g.setAttribute('transform', `translate(${x} ${y}) rotate(${rot}) scale(${s})`);
    const sh = 'M-22 0 L-15 -3 L-9 2 L-3 -3 L3 2 L9 -2 L13 0';
    g.innerHTML = `<path d="M-24 0 L20 0" stroke="#ffe24a" stroke-width="12" opacity=".2" stroke-linecap="round"/>
      <path class="sh" d="${sh}" stroke="${O}" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
      <path class="sh" d="${sh}" stroke="#ffe24a" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
      <path class="sh" d="${sh}" stroke="#fff" stroke-width="1.1" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
      <path class="hd" d="M22 0 L12 -6 L14 0 L12 6Z" fill="#fff2a0" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>
      <path class="hd" d="M-16 0 L-23 -6 L-26 -5 L-21 0 L-26 5 L-23 6Z" fill="#6ae0ff" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>`;
    svg.appendChild(g);
    g.querySelectorAll('.sh').forEach(p => { p.style.strokeDasharray = '80'; p.animate([{strokeDashoffset:80}, {strokeDashoffset:0}], {duration:T(200), easing:'ease-out', fill:'forwards'}); });
    g.querySelectorAll('.hd').forEach(p => p.animate([{opacity:0}, {opacity:0, offset:.6}, {opacity:1}], {duration:T(220), fill:'forwards'}));
    return g;
  }
  function formOne(h, card, delay){
    let el = null, until = performance.now() + T(delay + 420), hid = null;
    const hide = () => { if(performance.now() >= until) return; const e = cardEl(card);
      if(e && e !== hid){ hid = e; e._swHide = e.animate([{opacity:0}, {opacity:0}], {duration:T(delay + 600), fill:'forwards'}); }   // spaetere Animation gewinnt gegen Einflug-Animation des Spiels
      el = e || el; requestAnimationFrame(hide); };
    hide();
    setTimeout(() => {
      el = cardEl(card) || el;
      let x, y, sc = 1;
      if(el){ const r = el.getBoundingClientRect(); x = r.left + r.width / 2; y = Math.min(r.top + r.height * .4, innerHeight - 75); sc = Math.max(.7, Math.min(1.3, r.width / 140)); }
      else { const s = h.el && (h.el.querySelector('.sprite') || h.el); if(!s) return; const r = s.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height * .4; sc = .7; }
      const svg = layer(T(800));
      const gl = document.createElementNS(NS, 'circle'); gl.setAttribute('cx', x); gl.setAttribute('cy', y); gl.setAttribute('r', 46 * sc); gl.setAttribute('fill', '#ffe24a'); svg.appendChild(gl);
      gl.animate([{opacity:0, transform:'scale(.3)'}, {opacity:.28, offset:.6}, {opacity:0}], {duration:T(560), fill:'forwards'}); gl.style.transformOrigin = `${x}px ${y}px`;
      for(let k = 0; k < 7; k++){
        const a = k * .9 + R(0, .6), d = R(70, 110) * sc, sx = x + Math.cos(a) * d, sy = y + Math.sin(a) * d * .8;
        setTimeout(() => { const g = boltPath(svg, jag(sx, sy, x + R(-6, 6), y + R(-6, 6), 5, 11 * sc), 1.05 * sc);
          g.animate([{opacity:1}, {opacity:.3, offset:.4}, {opacity:1, offset:.55}, {opacity:0}], {duration:T(130), fill:'forwards'}); }, T(k * 30));
      }
      { const now = performance.now(); if(now - (SWFX_LAST.spark || -1e9) >= 150){ SWFX_LAST.spark = now; play('spark', T(20)); } }   // nie stapeln: max. 1 Klang pro 150 ms
      setTimeout(() => { const g = arrowShape(svg, x, y, 2 * sc, -45);
        g.animate([{opacity:1}, {opacity:1, offset:.6}, {opacity:0, transform:`translate(${x}px,${y}px) rotate(-45deg) scale(${2.4 * sc})`}], {duration:T(420), fill:'forwards'}); }, T(170));
      setTimeout(() => { burst(svg, x, y, 1.4 * sc, '#ffe24a');
        el = cardEl(card) || el; until = 0;
        if(el){ if(el._swHide) el._swHide.cancel(); el.animate([{opacity:0, scale:'.7', filter:'brightness(2.6) saturate(.4)'}, {opacity:1, scale:'1.06', filter:'brightness(1.6)', offset:.55}, {opacity:1, scale:'1', filter:'none'}], {duration:T(300), easing:'ease-out'}); }
      }, T(380));
    }, T(delay));
  }
  function sparkForm(h, cards){ if(off() || !cards || !cards.length) return; ensureCss(); cards.forEach((c, i) => formOne(h, c, 30 + i * 140)); }

  return {cloud, discharge, sparkForm, play, SND, log, CLOUDS};
})();

/* Wolke folgt dem Status (h.status.swCloud) */
{ const _swUU = updateUnit; updateUnit = function(u){ const r = _swUU.apply(this, arguments); try { if(u && u.hero && (u.spec === 'stormweaver' || SWFX.CLOUDS.has(u.id))) SWFX.cloud(u, (u.status && u.status.swCloud) || 0); } catch(e){} return r; }; }
/* Spark Arrow in die eigene Hand: entsteht aus Blitzen */
{ const _swATC = addTempCard; addTempCard = function(h, key){ const n0 = h && h.hand ? h.hand.length : 0; const r = _swATC.apply(this, arguments);
    try { if(key === 'sparkarrow' && h && typeof mine === 'function' && mine(h.id)) { const add = h.hand.slice(n0); SWFX.sparkForm(h, add); } } catch(e){} return r; }; }
