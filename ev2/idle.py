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
        crack:   () => { N(2500, 4, 0.02, 0.05, 0.2); N(2200, 4, 0.02, 0.045, 0.32); N(600, 0.8, 0.5, 0.02, 0.7); },
        click:   () => { N(3500, 5, 0.015, 0.05, 0.1); T(300, 280, 0.25, 0.015, 'triangle', 0.1, false); },
        rustle:  () => { for(let i = 0; i < 5; i++) N(2500 + rnd(0, 2000), 2, 0.08, 0.018, 0.1 + i * 0.12); },
        chain:   () => { for(let i = 0; i < 6; i++) T(1800 + rnd(0, 800), 1600, 0.05, 0.012, 'square', 0.1 + i * 0.2, false); },
        rune:    () => { T(330, 660, 1.1, 0.02, 'triangle'); T(990, 990, 0.6, 0.012, 'sine', 1.1); },
        anvil:   () => { [880, 1320, 2200].forEach((f, i) => T(f, f, 0.6, 0.03 / (i + 1), 'triangle', 0.75)); },
        squelch: () => { N(500, 3, 0.25, 0.04, 0.05); T(140, 90, 0.3, 0.02, 'sawtooth', 0.05, false); },
        sparkle: () => { [2349, 2793, 3520].forEach((f, i) => T(f, f, 0.3, 0.015, 'sine', 0.9 + i * 0.05)); },
        warp:    () => { T(200, 700, 0.5, 0.02, 'triangle'); T(700, 200, 0.5, 0.015, 'triangle', 0.9); },
        dream:   () => { [523, 659, 784].forEach((f, i) => T(f, f * 0.98, 0.7, 0.014, 'sine', i * 0.22)); },
      };
      (K[o.k] || (() => {}))();
    },
    dottick(c, g, t, o = {}){""")
