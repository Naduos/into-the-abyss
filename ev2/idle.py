# 29.11.: Kleine Ruhe-Momente (Gimmicks) der Helden im Kampf, alle 30–60 s je Held, ohne Sound, zufällig versetzt.
# Rein optisch (Math.random), läuft nicht bei FASTFWD/PREVIEW, nicht bei toten Helden.
rep("/* ---------- Debuff-Animationen ---------- */", r"""/* ---------- Ruhe-Momente der Helden ---------- */
const IDLE = {
  templar(h){                                                         // Paladin: reckt das Schwert gen Himmel, ein Lichtstrahl fällt auf die Klinge
    const sp = AX.sp(h), svg = sp && sp.querySelector('svg'); let g = svg && svg.querySelector('g.idl-sword');
    if(svg && !g){ const arm = svg.querySelector('rect[x="92"][y="68"]'), pom = svg.querySelector('circle[cx="103.5"][cy="107"]');
      if(arm && pom && arm.parentNode === pom.parentNode){ g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'idl-sword'); arm.parentNode.insertBefore(g, arm); let n = arm; while(n){ const nx = n.nextSibling; g.appendChild(n); if(n === pom) break; n = nx; } } }
    const D = 2600, up = [{transform:'translate(0,0) rotate(0deg)'}, {transform:'translate(-2px,-20px) rotate(-4deg)', offset:.18, easing:'ease-out'}, {transform:'translate(-2px,-22px) rotate(-4deg)', offset:.78, easing:'ease-in-out'}, {transform:'translate(0,0) rotate(0deg)'}];
    if(g){ g.style.transformBox = 'view-box'; g.style.transformOrigin = '99px 70px'; g.animate(up, {duration:D});
      g.animate([{filter:'none'}, {filter:'none', offset:.28}, {filter:'drop-shadow(0 0 4px #ffe9a8) drop-shadow(0 0 10px #ffd76a) brightness(1.25)', offset:.42}, {filter:'drop-shadow(0 0 3px #ffe9a8) brightness(1.1)', offset:.72}, {filter:'none'}], {duration:D}); }
    let tx = 22, ty = -100, by = 0;
    if(svg){ const vb = svg.viewBox.baseVal, b = AX.box(h); tx = ((102 - vb.x) / vb.width - .5) * b.w; ty = ((-14 - vb.y) / vb.height - .5) * b.h; by = ((90 - vb.y) / vb.height - .5) * b.h; }
    const L = Math.round(240 + (by - ty));   // Strahl reicht vom Himmel bis zum Knauf und hüllt das ganze Schwert ein
    const beam = AX.put(h, `<i style="position:absolute;left:-11px;bottom:0;width:22px;height:${L}px;border-radius:11px;background:linear-gradient(rgba(255,246,208,0),rgba(255,233,168,.5) 40%,rgba(255,246,208,.75) 66%,rgba(255,250,228,.8) 100%);filter:blur(1.5px);transform-origin:50% 0"></i><i style="position:absolute;left:-32px;bottom:-6px;width:64px;height:${L + 6}px;border-radius:32px;background:linear-gradient(rgba(255,215,106,0),rgba(255,215,106,.14) 55%,rgba(255,215,106,.28));filter:blur(7px);transform-origin:50% 0"></i>`, {dx:tx, dy:by, z:26});
    [...beam.children].forEach(x => x.animate([{transform:'scaleY(0)', opacity:0}, {transform:'scaleY(0)', opacity:0, offset:.24}, {transform:'scaleY(1)', opacity:1, offset:.36, easing:'ease-out'}, {transform:'scaleY(1)', opacity:.85, offset:.72}, {transform:'scaleY(1)', opacity:0}], {duration:D, fill:'forwards'}));
    setTimeout(() => beam.remove(), D + 100);
    AX.icon(h, AXS.cross, [{transform:'scale(.2) rotate(-30deg)', opacity:0}, {transform:'scale(.2)', opacity:0, offset:.34}, {transform:'scale(.5) rotate(0deg)', opacity:1, offset:.44}, {transform:'scale(.46) rotate(8deg)', opacity:.9, offset:.72}, {transform:'scale(.3) rotate(20deg)', opacity:0}], D, {cls:'ax-g', c:'#ffd76a', dx:tx, dy:ty + 22, z:27, ease:'linear'});
    AX.sparks(h, ['#fff6d0', '#ffd76a'], 7, {dx:tx, dy:ty + 20, dir:Math.PI / 2, spread:2.4, dist:46, sz:4, shape:'glint', grav:30, delay:Math.round(D * .4), dur:1100});
    return null; },
  barbarian(h){                                                       // Barbar: schwingt die Axt kurz aus dem Handgelenk, Klinge blitzt auf
    const svg = AX.sp(h) && AX.sp(h).querySelector('svg'); let g = svg && svg.querySelector('g.idl-axe');
    if(svg && !g){ const hd = [...svg.querySelectorAll('path')].find(p => (p.getAttribute('d') || '').startsWith('M28 144 L118 6')), stop = svg.querySelector('circle[cx="38"][cy="106"]');
      if(hd && stop && stop.parentNode === hd.parentNode){ g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'idl-axe'); hd.parentNode.insertBefore(g, hd); let n = hd; while(n && n !== stop){ const nx = n.nextSibling; g.appendChild(n); n = nx; } } }
    if(g){ g.style.transformBox = 'view-box'; g.style.transformOrigin = '70px 104px';
      g.animate([{transform:'rotate(0deg)'}, {transform:'rotate(-14deg)', offset:.3, easing:'cubic-bezier(.6,0,.9,.5)'}, {transform:'rotate(16deg)', offset:.5, easing:'ease-out'}, {transform:'rotate(10deg)', offset:.62}, {transform:'rotate(0deg)'}], {duration:1300}); }
    const sp = AX.sp(h); if(sp) sp.animate([{transform:'rotate(0)'}, {transform:'rotate(-2deg)', offset:.3}, {transform:'rotate(2.5deg) translateX(2px)', offset:.5}, {transform:'rotate(0)'}], {duration:1300, composite:'add'});
    AX.slash(h, 'rgba(232,238,244,.55)', {dx:44, dy:-56, ang:38, len:66, th:5, delay:560, dur:280});
    AX.sparks(h, ['#f2f5f8', '#c7ced7'], 3, {at:'top', dx:52, dy:14, dist:18, sz:4, shape:'glint', delay:600, dur:500}); return null; },
  deadeye(h){                                                         // Deadeye: das Zielsystem fährt über seinem roten Auge hoch
    const sp = AX.sp(h), svg = sp && sp.querySelector('svg'); let dx = 6, dy = -26;
    if(svg){ const vb = svg.viewBox.baseVal, b = AX.box(h); dx = ((69 - vb.x) / vb.width - .5) * b.w; dy = ((60 - vb.y) / vb.height - .5) * b.h; }   // Augenposition im SVG, unabhängig von Skalierung/Spiegelung
    if(sp) sp.animate([{transform:'translateX(0)'}, {transform:'translateX(2px) rotate(.6deg)', offset:.3}, {transform:'translateX(2px) rotate(.6deg)', offset:.75}, {transform:'translateX(0)'}], {duration:1600, composite:'add'});
    const ret = `<svg viewBox="-24 -24 48 48" width="46" height="46" style="filter:drop-shadow(0 0 2px #ff2020) drop-shadow(0 1px 1px #000)"><circle r="15" fill="rgba(255,40,40,.12)" stroke="#ff5050" stroke-width="2"/><circle r="9" fill="none" stroke="#ff8080" stroke-width="1.2" stroke-dasharray="3 3"/><path d="M0 -22 V-11 M0 11 V22 M-22 0 H-11 M11 0 H22" stroke="#ff5050" stroke-width="2.2" stroke-linecap="round"/><path d="M-15 -15 l4 0 M-15 -15 l0 4 M15 -15 l-4 0 M15 -15 l0 4 M-15 15 l4 0 M-15 15 l0 -4 M15 15 l-4 0 M15 15 l0 -4" stroke="#ffb0b0" stroke-width="1.6"/></svg>`;
    AX.icon(h, ret, [{transform:'scale(2.2) rotate(120deg)', opacity:0}, {transform:'scale(1) rotate(0deg)', opacity:1, offset:.28}, {transform:'scale(.9) rotate(0deg)', opacity:1, offset:.38}, {transform:'scale(1) rotate(0deg)', opacity:1, offset:.48}, {transform:'scale(1) rotate(0deg)', opacity:1, offset:.82}, {transform:'scale(.6) rotate(-30deg)', opacity:0}], 2000, {dx, dy, z:30});   // fährt ein, rastet auf dem Auge ein, bleibt kurz
    AX.icon(h, '<i style="display:block;width:12px;height:12px;border-radius:50%;background:radial-gradient(#fff,#ff3a3a 60%,transparent)"></i>', [{transform:'scale(.4)', opacity:0}, {transform:'scale(1.6)', opacity:1, offset:.5}, {transform:'scale(.6)', opacity:0}], 600, {dx, dy, delay:560, z:31});   // Auge blitzt beim Einrasten
    return null; },
  stormweaver(h){                                                     // Stormweaver: kleiner Windwirbel mit Blättern um die Füße
    AX.icon(h, AXS.swirl('#8ac8ff'), [{transform:'scaleY(.35) rotate(0deg) scale(.6)', opacity:0}, {transform:'scaleY(.35) rotate(300deg) scale(1)', opacity:.9, offset:.5}, {transform:'scaleY(.35) rotate(620deg) scale(1.1)', opacity:0}], 1600, {cls:'ax-g', c:'#5aa0ff', at:'feet', dy:-8, z:26, ease:'linear'});
    AX.sparks(h, ['#6ac86a', '#9ad87a', '#c8e0a0'], 6, {at:'feet', dy:-10, dir:-Math.PI / 2, spread:2.2, dist:60, sz:5, shape:'leaf', spin:10, delay:200, dur:1400}); return 'rustle'; },
  chainweaver(h){                                                     // Chainweaver: wirbelt die Kette wie ein Lasso
    const ring = `<svg viewBox="-30 -30 60 60" width="64" height="64"><circle r="22" fill="none" stroke="#2a5a58" stroke-width="6" stroke-dasharray="8 3"/><circle r="22" fill="none" stroke="#5ff0e0" stroke-width="3.5" stroke-dasharray="8 3"/></svg>`;
    AX.icon(h, ring, [{transform:'scaleY(.35) rotate(0deg) scale(.3)', opacity:0}, {transform:'scaleY(.35) rotate(360deg) scale(1)', opacity:1, offset:.3}, {transform:'scaleY(.35) rotate(1080deg) scale(1)', opacity:1, offset:.8}, {transform:'scaleY(.35) rotate(1260deg) scale(.4)', opacity:0}], 1700, {cls:'ax-g', c:'#5ff0e0', dx:40, dy:-4, z:27, ease:'linear'}); return 'chain'; },
  runebinder(h){                                                      // Runebinder: malt eine Rune in die Luft, sie leuchtet und verblasst
    const el = AX.put(h, AXS.rune('#c08aff'), {cls:'ax-g', c:'#b47cff', dx:70, dy:-20, z:27}); el.querySelectorAll('path,circle').forEach(p => { p.setAttribute('pathLength', '100'); p.style.strokeDasharray = '100'; p.animate([{strokeDashoffset:100}, {strokeDashoffset:0, offset:.55}, {strokeDashoffset:0}], {duration:1500, fill:'both'}); });
    AX.go(el, [{transform:'scale(.6)', opacity:1}, {transform:'scale(.6)', opacity:1, offset:.6}, {transform:'scale(.75)', opacity:1, offset:.75}, {transform:'scale(.9)', opacity:0}], 1700);
    AX.sparks(h, ['#d8b8ff', '#fff'], 6, {dx:70, dy:-20, dist:30, sz:3, delay:1150, dur:600}); return 'rune'; },
  soulforger(h){                                                      // Soulforger: ein Schlag auf den kleinen Seelenamboss
    const anv = `<svg viewBox="-24 -16 48 22" width="66" height="30"><path d="M-20 -12 H14 Q22 -12 22 -6 L10 -4 V2 H6 L10 8 H-10 L-6 2 H-10 V-4 Q-20 -6 -20 -12Z" fill="#3a3a48" stroke="#7ae8ff" stroke-width="1.4"/></svg>`;
    AX.icon(h, anv, [{transform:'scale(.6)', opacity:0}, {transform:'scale(1)', opacity:1, offset:.15}, {transform:'scale(1)', opacity:1, offset:.85}, {transform:'scale(.8)', opacity:0}], 1600, {at:'feet', dx:52, dy:-10, z:25});
    AX.icon(h, AXS.ghammer, [{transform:'translate(-6px,-44px) rotate(-70deg) scale(.45)', opacity:0}, {transform:'translate(-2px,-40px) rotate(-40deg) scale(.45)', opacity:.9, offset:.35}, {transform:'translate(0,-24px) rotate(10deg) scale(.45)', opacity:.9, offset:.55}, {transform:'translate(0,-24px) rotate(12deg) scale(.45)', opacity:0}], 1100, {cls:'ax-g', c:'#ffb03a', at:'feet', dx:52, dy:-10, delay:150, z:26, ease:'cubic-bezier(.5,0,.8,.4)'});
    AX.sparks(h, ['#ffd08a', '#7ae8ff', '#fff'], 8, {at:'feet', dx:52, dy:-22, dir:-Math.PI / 2, spread:2.4, dist:30, sz:3, grav:30, delay:760, dur:600}); return 'anvil'; },
  acolyte(h){                                                         // Acolyte: ein kleiner Tentakel schaut neben ihm aus dem Boden und zieht sich zurück
    axTentacle(h, {dx:62, side:-1, s:.85, delay:0, front:true}); AX.sparks(h, ['#5aff9a', '#2a8a5a'], 3, {at:'feet', dx:62, dy:-8, dir:-Math.PI / 2, spread:1.6, dist:20, sz:5, shape:'drop', grav:24, delay:280, dur:600}); return 'squelch'; },
  celestial(h){                                                       // Celestial: Halo flammt auf, Federn schweben herab – im Wrath lodert der Halo rot-gold
    const w = !!(h.m2 && h.m2.wrath), c = w ? '#ff5a3a' : '#ffe9a8';
    AX.ring(h, c, 56, {at:'top', dy:6, s:1.9, dur:1100}); AX.ring(h, w ? '#ffd76a' : '#fff', 40, {at:'top', dy:6, s:2.3, dur:1200, delay:180});
    if(w) AX.sparks(h, ['#ff5a3a', '#ffb040', '#ffd76a'], 10, {at:'top', dy:6, dir:-Math.PI / 2, spread:1.8, dist:60, sz:4, grav:-20, dur:1100});
    else AX.sparks(h, ['#ffffff', '#fff6d8'], 5, {at:'top', dy:0, dir:Math.PI / 2, spread:2.6, dist:70, sz:6, shape:'leaf', spin:6, grav:20, delay:200, dur:1700});
    AX.flash(h, c, {b:1.2, r:12, dur:800}); return w ? 'flare' : 'chime'; },
  druid(h){                                                           // Druide: die Knospe an seiner Ranke erblüht zur Blume und verliert die Blütenblätter wieder
    const sp = AX.sp(h), svg = sp && sp.querySelector('svg'); let dx = 50, dy = 18;
    if(svg){ const vb = svg.viewBox.baseVal, b = AX.box(h); dx = ((114.5 - vb.x) / vb.width - .5) * b.w; dy = ((98 - vb.y) / vb.height - .5) * b.h; }
    const W = AX.put(h, '', {dx, dy, z:27}), T = 5200;
    W.style.width = W.style.height = '0px';
    const mk = (css) => { const e = document.createElement('i'); e.style.cssText = 'position:absolute;display:block;' + css; W.appendChild(e); return e; };
    const bud = mk('left:-4px;top:-11px;width:8px;height:11px;border-radius:50% 50% 50% 50%/62% 62% 38% 38%;background:linear-gradient(#ff9ac4,#5ac85a 70%);transform-origin:50% 100%;box-shadow:0 0 4px rgba(255,170,210,.6)');
    bud.animate([{transform:'scale(0)', opacity:0}, {transform:'scale(1)', opacity:1, offset:.1, easing:'ease-out'}, {transform:'scale(1.15,1.25)', opacity:1, offset:.15}, {transform:'scale(.6)', opacity:0, offset:.2}, {transform:'scale(0)', opacity:0}], {duration:T, fill:'forwards'});
    const P = 6, cols = ['#ffd6ea', '#ffb8d8', '#ffc8e2', '#ffaed2', '#ffd0e8', '#ffbcdc'];
    for(let i = 0; i < P; i++){
      const a = i * (360 / P) + 8, pe = mk(`left:-4.5px;top:-13px;width:9px;height:13px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:linear-gradient(#fff2f8,${cols[i]} 55%,#ff8ab8);transform-origin:50% 100%;box-shadow:0 0 3px rgba(255,150,200,.5)`);
      const o0 = .14 + i * .012, fall = .52 + i * .045, sx = (i % 2 ? 1 : -1) * (14 + i * 4), dy2 = 70 + i * 9;
      pe.animate([{transform:`rotate(${a}deg) scale(0)`, opacity:0}, {transform:`rotate(${a}deg) scale(0)`, opacity:0, offset:o0},
                  {transform:`rotate(${a}deg) scale(1.08)`, opacity:1, offset:o0 + .1, easing:'ease-out'}, {transform:`rotate(${a}deg) scale(1)`, opacity:1, offset:fall},
                  {transform:`translate(${sx * .4}px,${dy2 * .3}px) rotate(${a + 60}deg) scale(.95)`, opacity:1, offset:fall + .12},
                  {transform:`translate(${-sx * .3}px,${dy2 * .65}px) rotate(${a + 140}deg) scale(.85)`, opacity:.8, offset:Math.min(.97, fall + .26)},
                  {transform:`translate(${sx}px,${dy2}px) rotate(${a + 210}deg) scale(.7)`, opacity:0}], {duration:T, fill:'forwards', easing:'ease-in-out'});
    }
    const ctr = mk('left:-3.5px;top:-3.5px;width:7px;height:7px;border-radius:50%;background:radial-gradient(#fff6b0,#ffc83a);box-shadow:0 0 5px #ffd76a');
    ctr.animate([{transform:'scale(0)', opacity:0}, {transform:'scale(0)', opacity:0, offset:.16}, {transform:'scale(1.1)', opacity:1, offset:.26}, {transform:'scale(1)', opacity:1, offset:.75}, {transform:'scale(.4)', opacity:0, offset:.9}, {transform:'scale(0)', opacity:0}], {duration:T, fill:'forwards'});
    AX.sparks(h, ['#fff2f8', '#ffd76a', '#ffb8d8'], 6, {dx, dy, dist:20, sz:3, shape:'glint', delay:Math.round(T * .2), dur:700});
    setTimeout(() => W.remove(), T + 100);
    return null; },
  elemental(h){                                                       // Elemental: Feuer, Eis und Blitz fließen über der Hand zusammen
    const cs = ['#ff7a1a', '#8fe8ff', '#ffe94a'];
    cs.forEach((c, i) => AX.icon(h, `<b class="ax-dot" style="width:14px;height:14px;background:${c};box-shadow:0 0 12px ${c}"></b>`, [{transform:`rotate(${i * 120}deg) translateX(34px) scale(.6)`, opacity:0}, {transform:`rotate(${i * 120 + 240}deg) translateX(20px) scale(1)`, opacity:1, offset:.6}, {transform:`rotate(${i * 120 + 400}deg) translateX(0) scale(.4)`, opacity:0}], 1200, {dx:30, dy:-16, z:27, ease:'ease-in'}));
    AX.burst(h, '#fff', 34, {dx:30, dy:-16, n:6, r0:10, core:'#fff', delay:1100, dur:360}); AX.sparks(h, cs, 8, {dx:30, dy:-16, dist:30, sz:3, delay:1100, dur:500}); return 'sparkle'; },
  rift(h){                                                            // Rift Architect: kleines Portal öffnet sich, ein Splitter springt heraus und zurück
    const p = AX.put(h, AXS.portal, {dx:66, dy:-10, z:24}); AX.go(p, [{transform:'scaleY(0) scaleX(.5)', opacity:0}, {transform:'scaleY(.6) scaleX(.6)', opacity:1, offset:.2}, {transform:'scaleY(.6) scaleX(.6)', opacity:1, offset:.8}, {transform:'scaleY(0) scaleX(.3)', opacity:0}], 1600);
    AX.icon(h, AXS.crescent('#c89aff'), [{transform:'translate(0,0) scale(.3)', opacity:0}, {transform:'translate(-22px,-26px) rotate(-90deg) scale(.45)', opacity:1, offset:.45}, {transform:'translate(0,0) rotate(-200deg) scale(.3)', opacity:0}], 1000, {cls:'ax-g', c:'#b47cff', dx:66, dy:-10, delay:300, z:26}); return 'warp'; },
  dreamweaver(h){                                                     // Dreamweaver: döst kurz ein – Zzz, Sterne und eine kleine Mondsichel
    [0, 1, 2].forEach(i => AX.icon(h, DBS.zzz('#c8b4ff'), [{transform:`translate(0,0) scale(${.4 + i * .15})`, opacity:0}, {transform:`translate(${10 + i * 8}px,${-14 - i * 12}px) scale(${.6 + i * .2})`, opacity:1, offset:.5}, {transform:`translate(${18 + i * 12}px,${-30 - i * 14}px) scale(${.7 + i * .2})`, opacity:0}], 1400, {at:'top', dx:16, dy:10, delay:i * 220, z:27}));
    AX.icon(h, `<svg viewBox="-12 -12 24 24" width="22" height="22"><path d="M4 -10 A11 11 0 1 0 4 10 A8 8 0 1 1 4 -10Z" fill="#ffe9a8"/></svg>`, [{transform:'scale(0) rotate(-40deg)', opacity:0}, {transform:'scale(1) rotate(0deg)', opacity:1, offset:.4}, {transform:'scale(.9)', opacity:0}], 1600, {cls:'ax-g', c:'#ffe9a8', at:'top', dx:-22, dy:-6, delay:300, z:27});
    const sp = AX.sp(h); if(sp) sp.animate([{transform:'rotate(0)'}, {transform:'rotate(-3deg) translateY(2px)', offset:.4}, {transform:'rotate(-3deg) translateY(2px)', offset:.7}, {transform:'rotate(0)'}], {duration:1600, composite:'add'}); return 'dream'; },
};
// Taktgeber: immer nur EIN Held auf einmal, gleichmäßig verteilt. Jeder Held kommt im Schnitt alle ~45 s dran;
// der Abstand zwischen zwei Ruhe-Momenten ist daher ~45 s / Anzahl Helden (±35 %, mindestens 6 s). Dran ist, wer am längsten gewartet hat.
function idleTick(st, list){
  const now = performance.now(), L = list.filter(h => h && !h.dead && h.el && h.el.isConnected && IDLE[h.spec]);
  if(!L.length) return;
  const gap = () => Math.max(6000, 55000 / L.length * (0.65 + Math.random() * 0.7));   // jeder Held etwa einmal pro Minute
  if(!st.next){ st.next = now + 5000 + Math.random() * 7000; return; }
  if(now < st.next) return;
  st.next = now + gap();
  L.forEach(h => { if(h._idleLast == null) h._idleLast = now - Math.random() * 20000; });
  const srt = L.slice().sort((x, y) => x._idleLast - y._idleLast), h = srt[L.length > 2 && Math.random() < .35 ? 1 : 0];   // meist der, der am längsten wartet – manchmal der zweite, damit keine feste Reihenfolge entsteht
  h._idleLast = now;
  const pre = new Set(h.el.children);
  try { IDLE[h.spec](h); } catch(e){ console.warn('idle', e); }
  [...h.el.children].forEach(c => { if(!pre.has(c)) c.classList.add('ax-idle'); });   // Ruhe-Effekte: bei ausgegrauten Helden mit ausgegraut
}
const IDLE_ST = {};
document.head.insertAdjacentHTML('beforeend', '<style>.unit.player.done .ax-idle{filter:grayscale(.6) brightness(.8)!important}.unit.player.idle .ax-idle{filter:brightness(.5) saturate(.55)!important}.unit.player.idle:hover .ax-idle{filter:brightness(.75) saturate(.8)!important}</style>');
setInterval(() => {
  if(gxOff() || document.hidden || !S || !inCombat() || !['hero', 'enemy'].includes(S.phase)){ IDLE_ST.next = 0; return; }
  idleTick(IDLE_ST, heroList());
}, 500);
/* ---------- Debuff-Animationen ---------- */""")

rep("    dottick(c, g, t, o = {}){", r"""    idle(c, g, t, o = {}){                                 // leise Ruhe-Geräusche
      const T = (f0, f1, d, a, type = 'sine', at = 0, rev = true) => { const o1 = osc(c, type, f0, t + at, t + at + d + 0.05), e = decayEnv(c, t + at, 0.01, a, d); o1.frequency.exponentialRampToValueAtTime(f1, t + at + d * 0.8); if(type === 'sine' || type === 'triangle') o1.connect(e); else { const l = lp(c, 1500); o1.connect(l); l.connect(e); } e.connect(g.sfx); if(rev) e.connect(g.sfxRev); };
      const N = (f, q, d, a, at = 0) => { const n = noiseSrc(c, t + at, t + at + d + 0.05), x = bp(c, f, q), e = decayEnv(c, t + at, 0.01, a, d); n.connect(x); x.connect(e); e.connect(g.sfx); };
      const K = {
        chime:   () => { [1568, 2093, 2637].forEach((f, i) => T(f, f, 0.8, 0.018, 'sine', 0.35 + i * 0.07)); },
        crack:   () => { N(2500, 4, 0.02, 0.05, 0.2); N(2200, 4, 0.02, 0.045, 0.32); N(600, 0.8, 0.5, 0.02, 0.7); },
        click:   () => { N(3500, 5, 0.015, 0.05, 0.1); T(300, 280, 0.25, 0.015, 'triangle', 0.1, false); },
        rustle:  () => { for(let i = 0; i < 5; i++) N(2500 + rnd(0, 2000), 2, 0.08, 0.018, 0.1 + i * 0.12); },
        chain:   () => { for(let i = 0; i < 6; i++) T(1800 + rnd(0, 800), 1600, 0.05, 0.012, 'square', 0.1 + i * 0.2, false); },
        rune:    () => { T(330, 660, 1.1, 0.02, 'triangle'); T(990, 990, 0.6, 0.012, 'sine', 1.1); },
        anvil:   () => { [880, 1320, 2200].forEach((f, i) => T(f, f, 0.6, 0.03 / (i + 1), 'triangle', 0.75)); },
        squelch: () => { N(500, 3, 0.25, 0.04, 0.05); T(140, 90, 0.3, 0.02, 'sawtooth', 0.05, false); },
        flare:   () => { N(900, 0.8, 0.5, 0.03); T(220, 440, 0.5, 0.015, 'sawtooth', 0, true); },
        sparkle: () => { [2349, 2793, 3520].forEach((f, i) => T(f, f, 0.3, 0.015, 'sine', 0.9 + i * 0.05)); },
        warp:    () => { T(200, 700, 0.5, 0.02, 'triangle'); T(700, 200, 0.5, 0.015, 'triangle', 0.9); },
        dream:   () => { [523, 659, 784].forEach((f, i) => T(f, f * 0.98, 0.7, 0.014, 'sine', i * 0.22)); },
      };
      (K[o.k] || (() => {}))();
    },
    dottick(c, g, t, o = {}){""")
