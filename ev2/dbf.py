# 29.11.: Debuff-Animationen (Karten ohne eigenen Kartenangriff, die Gegnern einen Debuff geben) und
# DoT-Tick-Animation (Gift / Feuer verletzt einen Gegner: kurzes grünes / rotes Aufleuchten mit Symbol, analog zum Heilen).
# Regel für künftige Karten/Debuffs: jeder Debuff braucht einen Eintrag in DBF_FX (+ Farbe in DBF_COL, Klang in SFX 'dbf');
# ohne Eintrag läuft automatisch die Grund-Animation (Status-Symbol springt groß über das Ziel und fliegt in die Statusleiste).

rep("function applyStatus(u, key, n){\n  if(u.dead || !n) return;",
    """function applyStatus(u, key, n){
  if(u.dead || !n) return;
  if(n > 0 && !u.hero && !S.dotTick && S.actor && S.actor.hero && S.actor._gxCard && !S.actor._gxCard.dmg && S.actor._gxCard.type !== 'attack' && (DEBUFF_SET.has(key) || DBF_FX[key])) gxDebuff(u, key);""")
rep("    e.status.ice -= th; e.frozen = true;", "    e.status.ice -= th; e.frozen = true; gxDebuffFx(e, 'frozen', 60);")
rep("e.mindStun = true; floatText(e, 'Paralyzed!', 'poison-f');", "e.mindStun = true; floatText(e, 'Paralyzed!', 'poison-f'); gxDebuffFx(e, 'paralyze', 60);")
rep("function loseHP(t, amount, cls){", "function loseHP(t, amount, cls){\n  if((cls === 'poison-f' || cls === 'burn-f') && amount > 0) gxDotFx(t, cls === 'burn-f' ? 'burn' : 'poison');")

rep("/* ---------- Kampf-Effekte (29.11.) ---------- */", r"""/* ---------- Debuff-Animationen ---------- */
const DBF_COL = {poison:'#7cd42a', burn:'#ff7a1a', weak:'#a08ac8', vulnerable:'#ff7a3a', ice:'#8fe8ff', frozen:'#8fe8ff', mark:'#ff4a4a', dream:'#b89aff', owed:'#ff3ad8',
  brittle:'#e8dcc8', drained:'#6a8aff', hunted:'#ff3a3a', sentence:'#d01a2a', binding:'#9a6ad8', scorch:'#ff5a1a', radiance:'#ffd76a', paralyze:'#9aff5a'};
const DBS = {
  drop:c => `<svg viewBox="-12 -18 24 30" width="26" height="33"><path d="M0 -16 Q9 -2 9 4 A9 9 0 0 1 -9 4 Q-9 -2 0 -16Z" fill="${c}" stroke="#1a3a08" stroke-width="1.6"/><ellipse cx="-3" cy="2" rx="2.4" ry="3.6" fill="#fff" opacity=".6"/></svg>`,
  flame:c => `<svg viewBox="-14 -40 28 42" width="30" height="45"><path d="M0 -38 Q14 -20 11 -6 Q9 2 0 2 Q-9 2 -11 -6 Q-13 -18 -4 -26 Q-3 -16 2 -14 Q3 -26 0 -38Z" fill="${c}"/><path d="M0 -20 Q7 -10 5 -3 Q3 1 0 1 Q-4 1 -5 -4 Q-5 -10 0 -20Z" fill="#ffe07a"/></svg>`,
  arrow:c => `<svg viewBox="-20 -24 40 48" width="40" height="48"><path d="M-7 -22 H7 V2 H17 L0 22 L-17 2 H-7Z" fill="${c}" stroke="#2a1a3a" stroke-width="2" stroke-linejoin="round"/></svg>`,
  shield:c => `<svg viewBox="-20 -24 40 48" width="44" height="52"><path d="M0 -22 L18 -15 V0 Q18 15 0 22 Q-18 15 -18 0 V-15Z" fill="${c}" stroke="#3a1206" stroke-width="2.2"/><path class="cr" d="M-2 -20 L3 -8 L-4 0 L4 10 L0 21 M3 -8 L12 -4 M-4 0 L-14 4" stroke="#1a0600" stroke-width="2.2" fill="none" stroke-linejoin="round"/></svg>`,
  flake:c => `<svg viewBox="-24 -24 48 48" width="52" height="52"><g stroke="${c}" stroke-width="3" stroke-linecap="round">${[0, 60, 120].map(a => `<g transform="rotate(${a})"><path d="M0 -21 V21"/><path d="M-6 -15 L0 -9 L6 -15 M-6 15 L0 9 L6 15"/></g>`).join('')}</g><g stroke="#fff" stroke-width="1" stroke-linecap="round">${[0, 60, 120].map(a => `<path transform="rotate(${a})" d="M0 -20 V20"/>`).join('')}</g></svg>`,
  zzz:c => `<svg viewBox="0 0 20 20" width="20" height="20"><path d="M3 3 H17 L3 17 H17" stroke="${c}" stroke-width="3.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/></svg>`,
  tally:c => `<svg viewBox="0 0 60 40" width="64" height="42"><g stroke="${c}" stroke-width="4" stroke-linecap="round"><path d="M10 6 V34 M20 6 V34 M30 6 V34 M40 6 V34"/><path d="M4 30 L48 10"/></g><g stroke="#fff" stroke-width="1.3" stroke-linecap="round"><path d="M10 6 V34 M20 6 V34 M30 6 V34 M40 6 V34 M4 30 L48 10"/></g></svg>`,
  crack:c => `<svg viewBox="-40 -50 80 100" width="76" height="96"><g fill="none" stroke="${c}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M-4 -46 L4 -26 L-8 -10 L6 6 L-2 24 L8 46"/><path d="M4 -26 L22 -30 M-8 -10 L-26 -16 M6 6 L26 10 M-2 24 L-20 34"/></g></svg>`,
  eye:c => `<svg viewBox="-30 -16 60 32" width="62" height="33"><path d="M-28 0 Q0 -26 28 0 Q0 26 -28 0Z" fill="#1a0408" stroke="${c}" stroke-width="2.6"/><circle r="9" fill="${c}"/><ellipse rx="3" ry="8" fill="#1a0004"/><circle cx="-3" cy="-4" r="2" fill="#fff" opacity=".8"/></svg>`,
  skull:c => `<svg viewBox="-20 -22 40 44" width="40" height="44"><path d="M0 -20 Q17 -20 17 -3 Q17 8 10 11 V18 H-10 V11 Q-17 8 -17 -3 Q-17 -20 0 -20Z" fill="#2a0408" stroke="${c}" stroke-width="2.4"/><circle cx="-7" cy="-3" r="4.6" fill="${c}"/><circle cx="7" cy="-3" r="4.6" fill="${c}"/><path d="M-5 18 V12 M0 18 V12 M5 18 V12" stroke="${c}" stroke-width="1.6"/></svg>`,
  chainX:c => `<svg viewBox="-50 -50 100 100" width="104" height="104"><g stroke-linecap="round" stroke-dasharray="9 4"><path d="M-44 -30 L44 30 M-44 30 L44 -30" stroke="#2a1a3a" stroke-width="9"/><path d="M-44 -30 L44 30 M-44 30 L44 -30" stroke="${c}" stroke-width="5.5"/><path d="M-44 -30 L44 30 M-44 30 L44 -30" stroke="#fff" stroke-width="1.3" opacity=".7"/></g></svg>`,
  sun:c => `<svg viewBox="-30 -30 60 60" width="64" height="64"><g stroke="${c}" stroke-width="2.6" stroke-linecap="round">${[...Array(12)].map((_, i) => `<path transform="rotate(${i * 30})" d="M0 -14 V${i % 2 ? -22 : -28}"/>`).join('')}</g><circle r="10" fill="#fff6c0" stroke="${c}" stroke-width="2"/></svg>`,
};
const DBF_FX = {
  poison(u, c, d){ AX.icon(u, DBS.drop(c), [{transform:'translate(0,-56px) scale(.7)', opacity:0}, {transform:'translate(0,-8px) scale(1)', opacity:1, offset:.55}, {transform:'translate(0,0) scale(1.5,.4)', opacity:0}], 360, {at:'top', dy:8, delay:d, z:27, ease:'cubic-bezier(.5,0,.9,.6)'});
    AX.sparks(u, [c, '#b8ff5a'], 7, {at:'top', dy:10, dir:-Math.PI / 2, spread:2.6, dist:26, sz:5, shape:'drop', grav:40, delay:d + 200, dur:520});
    AX.sparks(u, c, 5, {dir:-Math.PI / 2, spread:1.2, dist:40, sz:8, shape:'bubble', delay:d + 260, dur:640}); AX.flash(u, c, {delay:d + 220, b:1.2}); },
  burn(u, c, d){ [-16, 2, 18].forEach((x, i) => AX.icon(u, DBS.flame(c), [{transform:'translate(0,10px) scale(.4,.1)', opacity:0}, {transform:`translate(0,-6px) scale(${i === 1 ? 1.25 : 1},${i === 1 ? 1.35 : 1.1})`, opacity:1, offset:.4}, {transform:'translate(0,-30px) scale(.6,.9)', opacity:0}], 520, {at:'feet', dx:x, dy:-18, delay:d + i * 60, z:i === 1 ? 26 : 24}));
    AX.sparks(u, ['#ffd24a', '#ff7a1a', '#ff4a1a'], 8, {at:'feet', dy:-20, dir:-Math.PI / 2, spread:1.2, dist:70, sz:3, delay:d + 120, dur:600}); AX.flash(u, c, {delay:d + 120, b:1.3}); },
  weak(u, c, d){ AX.icon(u, DBS.arrow(c), [{transform:'translate(0,-30px) scale(.6)', opacity:0}, {transform:'translate(0,-4px) scale(1)', opacity:1, offset:.4}, {transform:'translate(0,26px) scale(.8)', opacity:0}], 520, {at:'top', dy:-6, delay:d, z:27, ease:'cubic-bezier(.4,0,.8,1)'});
    const sp = AX.sp(u); if(sp) sp.animate([{transform:'translateY(0) scaleY(1)', filter:'none'}, {transform:'translateY(4px) scaleY(.94)', filter:'brightness(.7) saturate(.4)', offset:.45}, {transform:'translateY(0) scaleY(1)', filter:'none'}], {duration:520, delay:d + 120, composite:'add'}); },
  vulnerable(u, c, d){ const el = AX.put(u, DBS.shield(c), {dy:-6, z:27, cls:'ax-g', c}); const cr = el.querySelector('.cr'); if(cr){ cr.style.strokeDasharray = '120'; cr.animate([{strokeDashoffset:120}, {strokeDashoffset:120, offset:.35}, {strokeDashoffset:0, offset:.6}, {strokeDashoffset:0}], {duration:560, delay:d, fill:'both'}); }
    AX.go(el, [{transform:'scale(.4)', opacity:0}, {transform:'scale(1.05)', opacity:1, offset:.25}, {transform:'scale(1)', opacity:1, offset:.62}, {transform:'scale(1.25)', opacity:0}], 560, {delay:d});
    AX.sparks(u, [c, '#ffd0a0', '#7a2a0a'], 8, {dy:-6, dist:46, sz:5, shape:'shard', spin:6, grav:24, delay:d + 340, dur:460}); },
  ice(u, c, d){ AX.icon(u, DBS.flake(c), [{transform:'scale(.2) rotate(-90deg)', opacity:0}, {transform:'scale(1) rotate(0deg)', opacity:1, offset:.45}, {transform:'scale(1.15) rotate(20deg)', opacity:0}], 520, {cls:'ax-g', c, delay:d, z:27});
    AX.sparks(u, [c, '#fff'], 7, {dist:44, sz:4, shape:'shard', spin:4, delay:d + 160, dur:420}); AX.flash(u, c, {delay:d + 160, b:1.3}); },
  frozen(u, c, d){ const b = AX.box(u), el = AX.put(u, '<i class="ax-iceblock"></i>', {z:27}); el.firstChild.style.width = b.w * .9 + 'px'; el.firstChild.style.height = b.h * .95 + 'px';
    AX.go(el, [{clipPath:'inset(100% 0 0 0)', opacity:1, transform:'scale(1)'}, {clipPath:'inset(0 0 0 0)', opacity:1, offset:.45, transform:'scale(1)'}, {clipPath:'inset(0 0 0 0)', opacity:.9, offset:.8, transform:'scale(1)'}, {clipPath:'inset(0 0 0 0)', opacity:0, transform:'scale(1.04)'}], 760, {delay:d});
    DBF_FX.ice(u, c, d + 140); },
  mark(u, c, d){ AX.icon(u, AXS.crosshair(c), [{transform:'scale(2.2) rotate(90deg)', opacity:0}, {transform:'scale(.95) rotate(0deg)', opacity:1, offset:.4}, {transform:'scale(1) rotate(0deg)', opacity:1, offset:.75}, {transform:'scale(.7)', opacity:0}], 520, {cls:'ax-g', c, delay:d, z:27, ease:'cubic-bezier(.2,.9,.3,1)'});
    AX.ring(u, c, 60, {delay:d + 200, dur:360}); },
  dream(u, c, d){ [0, 1, 2].forEach(i => AX.icon(u, DBS.zzz(c), [{transform:`translate(${i * 6}px,0) scale(${.5 + i * .2})`, opacity:0}, {transform:`translate(${12 + i * 10}px,${-14 - i * 12}px) scale(${.8 + i * .25})`, opacity:1, offset:.5}, {transform:`translate(${20 + i * 14}px,${-30 - i * 16}px) scale(${.9 + i * .3})`, opacity:0}], 640, {at:'top', dx:8, dy:6, delay:d + i * 110, z:27}));
    AX.sparks(u, ['#fff', c, '#ffe9a8'], 5, {at:'top', dy:10, dist:30, sz:5, shape:'glint', delay:d + 100, dur:620}); AX.flash(u, c, {delay:d + 150, b:1.2, dur:500}); },
  owed(u, c, d){ AX.icon(u, DBS.tally(c), [{transform:'scale(1.6) rotate(-14deg)', clipPath:'inset(-20% 100% -20% -20%)', opacity:1}, {transform:'scale(1) rotate(-8deg)', clipPath:'inset(-20% -20% -20% -20%)', opacity:1, offset:.45}, {transform:'scale(1) rotate(-8deg)', clipPath:'inset(-20% -20% -20% -20%)', opacity:1, offset:.8}, {transform:'scale(.8) rotate(-8deg)', clipPath:'inset(-20% -20% -20% -20%)', opacity:0}], 560, {cls:'ax-g', c, dy:-22, delay:d, z:27}); },
  brittle(u, c, d){ AX.icon(u, DBS.crack(c), [{clipPath:'inset(0 0 100% 0)', opacity:1, transform:'scale(1)'}, {clipPath:'inset(0 0 0 0)', opacity:1, offset:.45, transform:'scale(1)'}, {clipPath:'inset(0 0 0 0)', opacity:0, transform:'scale(1.03)'}], 560, {delay:d, z:27});
    AX.sparks(u, [c, '#a89a80'], 6, {dir:Math.PI / 2, spread:1.4, dist:30, sz:4, shape:'shard', spin:5, grav:34, delay:d + 260, dur:420}); },
  drained(u, c, d){ AX.sparks(u, [c, '#b8c8ff', '#fff'], 8, {dir:-Math.PI / 2, spread:1.1, dist:70, sz:7, delay:d, dur:700, grav:-10});
    const sp = AX.sp(u); if(sp) sp.animate([{filter:'none'}, {filter:'saturate(.2) brightness(.75)', offset:.4}, {filter:'none'}], {duration:620, delay:d}); },
  hunted(u, c, d){ AX.icon(u, DBS.eye(c), [{transform:'scaleY(0)', opacity:0}, {transform:'scaleY(1)', opacity:1, offset:.3}, {transform:'scaleY(1)', opacity:1, offset:.7}, {transform:'scaleY(0)', opacity:0}], 640, {cls:'ax-g', c, dy:-26, delay:d, z:27}); AX.flash(u, c, {delay:d + 200, b:1.15}); },
  sentence(u, c, d){ AX.icon(u, DBS.skull(c), [{transform:'scale(2) translateY(-20px)', opacity:0}, {transform:'scale(1)', opacity:1, offset:.35}, {transform:'scale(1)', opacity:1, offset:.75}, {transform:'scale(.8)', opacity:0}], 560, {cls:'ax-g', c, dy:-18, delay:d, z:27, ease:'cubic-bezier(.5,0,.6,1.4)'});
    AX.ring(u, c, 56, {dy:-18, delay:d + 190, dur:340}); },
  binding(u, c, d){ AX.icon(u, DBS.chainX(c), [{transform:'scale(1.4) rotate(-20deg)', clipPath:'inset(0 50% 0 50%)', opacity:1}, {transform:'scale(1) rotate(0deg)', clipPath:'inset(0 0 0 0)', opacity:1, offset:.4}, {transform:'scale(.96)', clipPath:'inset(0 0 0 0)', opacity:1, offset:.75}, {transform:'scale(.9)', clipPath:'inset(0 0 0 0)', opacity:0}], 600, {delay:d, z:27});
    const sp = AX.sp(u); if(sp) sp.animate([{transform:'scale(1)'}, {transform:'scale(.95,1.02)', offset:.45}, {transform:'scale(1)'}], {duration:500, delay:d + 160, composite:'add'}); },
  scorch(u, c, d){ AX.ring(u, c, 90, {at:'feet', flat:true, delay:d, dur:520, s:1.4}); DBF_FX.burn(u, c, d + 80); },
  radiance(u, c, d){ AX.icon(u, DBS.sun(c), [{transform:'scale(.3) rotate(-40deg)', opacity:0}, {transform:'scale(1) rotate(0deg)', opacity:1, offset:.4}, {transform:'scale(1.3) rotate(20deg)', opacity:0}], 520, {cls:'ax-g', c, delay:d, z:27}); AX.flash(u, c, {delay:d + 150, b:1.5}); },
  paralyze(u, c, d){ AX.icon(u, AXS.zap, [{transform:'scale(.5)', opacity:1}, {transform:'scale(1) rotate(30deg)', opacity:1, offset:.4}, {transform:'scale(1.1) rotate(50deg)', opacity:0}], 360, {cls:'ax-g', c, delay:d, z:27}); AX.sparks(u, [c, '#fff'], 8, {dist:40, sz:3, delay:d, dur:300});
    const sp = AX.sp(u); if(sp) sp.animate([{transform:'translateX(0)'}, {transform:'translateX(-3px)'}, {transform:'translateX(3px)'}, {transform:'translateX(-2px)'}, {transform:'translateX(0)'}], {duration:360, delay:d, composite:'add'}); },
};
const dbfQ = new Map();
function gxDebuff(u, key){                                             // sammelt alles, was eine Karte im selben Moment auf ein Ziel legt
  if(gxOff() || !u.el) return;
  let q = dbfQ.get(u); if(!q){ q = []; dbfQ.set(u, q); requestAnimationFrame(() => { dbfQ.delete(u); q.forEach((k, i) => gxDebuffFx(u, k, i * 150)); }); }
  if(!q.includes(key)) q.push(key);
}
function gxDebuffFx(u, key, delay = 0){
  if(gxOff() || !u.el || !u.el.isConnected) return;
  const c = DBF_COL[key] || '#d0507a';
  setTimeout(() => { try { AUDIO.sfx('dbf', {k:key}); } catch(e){} }, delay);
  try { (DBF_FX[key] || (() => {}))(u, c, delay); } catch(e){ console.warn('dbf', e); }
  dbfIcon(u, key, c, delay + (DBF_FX[key] ? 260 : 0));
}
function dbfIcon(u, key, c, delay){                                    // Grund-Animation: Status-Symbol springt groß hoch und fliegt in die Statusleiste
  const st = STATUS[key === 'paralyze' ? 'corruptedMind' : key], svg = st && SVG[st.icon]; if(!svg) return;
  const b = AX.box(u), bar = u.el.querySelector('.statuses:not(.sbuf)'), ty = bar ? bar.offsetTop + bar.offsetHeight / 2 - (b.top - 16) : 30;
  const el = AX.put(u, `<span class="ax-dbi" style="--c:${c}">${svg}</span>`, {at:'top', dx:-40, dy:16, z:28});
  AX.go(el, [{transform:'translate(0,6px) scale(.3)', opacity:0}, {transform:'translate(0,-10px) scale(1.6)', opacity:1, offset:.25}, {transform:'translate(0,-10px) scale(1.45)', opacity:1, offset:.6}, {transform:`translate(0,${ty}px) scale(.6)`, opacity:0}], 820, {delay, ease:'cubic-bezier(.4,0,.5,1)'});
}
function gxDotFx(u, kind){                                             // Gift-/Feuer-Tick: Aufleuchten + Symbol + Funken (wie Heilen)
  if(gxOff() || !u.el) return;
  const c = kind === 'burn' ? '#ff5a1a' : '#6ad42a', c2 = kind === 'burn' ? '#ffb040' : '#c8ff6a';
  try { AUDIO.sfx('dottick', {k:kind}); } catch(e){}
  const sp = AX.sp(u);
  if(sp) sp.animate([{filter:'none'}, {filter:`drop-shadow(0 0 12px ${c}) brightness(1.15) sepia(.35) hue-rotate(${kind === 'burn' ? '-20deg' : '40deg'})`, offset:.35}, {filter:'none'}], {duration:700, easing:'ease-out'});
  const el = AX.put(u, kind === 'burn' ? DBS.flame(c) : DBS.drop(c), {at:'top', dx:38, dy:14, z:28, cls:'ax-g', c});
  AX.go(el, [{transform:'translate(0,12px) scale(.4)', opacity:0}, {transform:'translate(0,-6px) scale(1.15)', opacity:1, offset:.3}, {transform:'translate(0,-14px) scale(1)', opacity:1, offset:.6}, {transform:'translate(0,-30px) scale(.9)', opacity:0}], 750);
  AX.sparks(u, [c, c2], 6, {dir:-Math.PI / 2, spread:1.3, dist:50, sz:kind === 'burn' ? 4 : 7, shape:kind === 'burn' ? 'dot' : 'bubble', grav:kind === 'burn' ? -10 : 0, dur:700});
}
/* ---------- Kampf-Effekte (29.11.) ---------- */""")

rep("    nffinish(c, g, t){", r"""    dbf(c, g, t, o = {}){                                  // Debuff aufgelegt: kurzer, passender Klang
      const W = (t0, f0, f1, d, a, q = 1.2) => { const n = noiseSrc(c, t0, t0 + d + 0.05), x = bp(c, f0, q), e = decayEnv(c, t0, d * 0.35, a, d * 0.65); x.frequency.setValueAtTime(f0, t0); x.frequency.exponentialRampToValueAtTime(f1, t0 + d); n.connect(x); x.connect(e); e.connect(g.sfx); };
      const TO = (t0, f0, f1, d, a, type = 'sine', rev) => { const o1 = osc(c, type, f0, t0, t0 + d + 0.05), e = decayEnv(c, t0, 0.004, a, d); o1.frequency.exponentialRampToValueAtTime(f1, t0 + d * 0.8); if(type === 'sine' || type === 'triangle') o1.connect(e); else { const l = lp(c, 1800); o1.connect(l); l.connect(e); } e.connect(g.sfx); if(rev) e.connect(g.sfxRev); };
      const K = {
        poison:    () => { TO(t + 0.18, 300, 700, 0.07, 0.07); TO(t + 0.25, 420, 900, 0.06, 0.05); TO(t + 0.31, 360, 760, 0.06, 0.04); W(t + 0.18, 900, 500, 0.15, 0.06); },
        burn:      () => { W(t, 300, 1400, 0.35, 0.12, 0.6); for(let i = 0; i < 5; i++) W(t + 0.05 + i * 0.06, 2500 + rnd(0, 1500), 2000, 0.02, 0.05, 4); },
        weak:      () => { TO(t, 420, 180, 0.4, 0.07, 'triangle', true); TO(t + 0.02, 630, 270, 0.4, 0.04, 'triangle'); },
        vulnerable:() => { TO(t, 900, 880, 0.15, 0.05, 'triangle'); W(t + 0.33, 3000, 1500, 0.1, 0.14, 2); TO(t + 0.33, 2200, 1400, 0.12, 0.05, 'square'); },
        ice:       () => { [2637, 3136, 3951].forEach((f, i) => TO(t + i * 0.05, f, f, 0.25, 0.04, 'triangle', true)); W(t, 4000, 6000, 0.2, 0.05, 3); },
        frozen:    () => { W(t, 1500, 400, 0.35, 0.12, 1); [1568, 2093, 2637, 3136].forEach((f, i) => TO(t + 0.1 + i * 0.04, f, f, 0.4, 0.04, 'triangle', true)); },
        mark:      () => { TO(t, 1200, 1200, 0.04, 0.06, 'square'); TO(t + 0.2, 1800, 1800, 0.05, 0.06, 'square'); TO(t + 0.2, 160, 80, 0.1, 0.12); },
        dream:     () => { [784, 988, 1175].forEach((f, i) => TO(t + i * 0.11, f, f * 0.98, 0.45, 0.035, 'sine', true)); },
        owed:      () => { for(let i = 0; i < 4; i++) W(t + i * 0.06, 2500, 4000, 0.04, 0.09, 3); W(t + 0.26, 2000, 5000, 0.08, 0.12, 2); },
        brittle:   () => { for(let i = 0; i < 4; i++) W(t + i * 0.05, 3500 - i * 300, 2500, 0.03, 0.12, 3); TO(t, 200, 120, 0.1, 0.08); },
        drained:   () => { TO(t, 600, 150, 0.6, 0.07, 'triangle', true); W(t, 2000, 400, 0.5, 0.05, 1); },
        hunted:    () => { TO(t, 110, 90, 0.6, 0.12, 'sawtooth'); TO(t + 0.15, 880, 830, 0.3, 0.03, 'sine', true); },
        sentence:  () => { TO(t, 98, 49, 0.7, 0.16, 'sawtooth', true); TO(t + 0.2, 147, 73, 0.4, 0.06, 'triangle'); },
        binding:   () => { for(let i = 0; i < 6; i++) TO(t + i * 0.04, 1800 + rnd(0, 700), 1500, 0.05, 0.035, 'square'); TO(t + 0.25, 140, 70, 0.15, 0.16); },
        scorch:    () => { W(t, 200, 1600, 0.4, 0.14, 0.6); TO(t, 90, 60, 0.4, 0.1, 'sawtooth'); },
        radiance:  () => { [1047, 1319, 1568].forEach((f, i) => TO(t + i * 0.04, f, f, 0.5, 0.04, 'sine', true)); },
        paralyze:  () => { W(t, 3000, 3000, 0.2, 0.12, 0.5); for(let i = 0; i < 5; i++) TO(t + i * 0.03, 1200 + rnd(0, 900), 300, 0.025, 0.05, 'square'); },
      };
      (K[o.k] || (() => { TO(t, 500, 300, 0.25, 0.06, 'triangle', true); }))();
    },
    dottick(c, g, t, o = {}){                              // Gift blubbert / Feuer zischt beim Schaden über Zeit
      if(o.k === 'burn'){ const n = noiseSrc(c, t, t + 0.4), x = bp(c, 1200, 0.7), e = decayEnv(c, t, 0.02, 0.1, 0.32); x.frequency.exponentialRampToValueAtTime(2600, t + 0.3); n.connect(x); x.connect(e); e.connect(g.sfx);
        for(let i = 0; i < 4; i++){ const n2 = noiseSrc(c, t + i * 0.06, t + i * 0.06 + 0.03), x2 = bp(c, 3000 + rnd(0, 1500), 4), e2 = decayEnv(c, t + i * 0.06, 0.001, 0.06, 0.02); n2.connect(x2); x2.connect(e2); e2.connect(g.sfx); } }
      else for(let i = 0; i < 3; i++){ const f = 280 + rnd(0, 200), s = t + i * 0.07, o1 = osc(c, 'sine', f, s, s + 0.09), e = decayEnv(c, s, 0.004, 0.06, 0.07); o1.frequency.exponentialRampToValueAtTime(f * 2.2, s + 0.07); o1.connect(e); e.connect(g.sfx); }
    },
    nffinish(c, g, t){""")

rep(".gxl.gxboss{z-index:9990}", """.gxl.gxboss{z-index:9990}
.ax-dbi{display:grid;place-items:center;width:36px;height:36px;border-radius:10px;background:rgba(20,12,28,.92);border:2px solid var(--c);box-shadow:0 0 10px var(--c),0 0 22px var(--c)}
.ax-dbi svg{width:28px;height:28px}
.ax-iceblock{display:block;border-radius:8px;background:linear-gradient(160deg,rgba(220,250,255,.55),rgba(120,210,240,.35) 45%,rgba(160,230,255,.5));border:2px solid rgba(220,250,255,.85);box-shadow:inset 0 0 14px rgba(255,255,255,.6),0 0 14px rgba(143,232,255,.7)}""")

# Verschiedene Status-Texte gleichzeitig am selben Ziel (z. B. „Poison“ + „Burn“) stapeln sich übereinander statt sich zu überdecken
rep("  u.el.appendChild(f); setTimeout(() => f.remove(), 1000);",
    """  if(!/^[-+]?\\d/.test(text)){ const now = performance.now(); u._txtF = (u._txtF || []).filter(x => x.el.isConnected && now - x.t < 650);
    if(u._txtF.length) f.style.marginTop = (-22 * u._txtF.length) + 'px'; u._txtF.push({el:f, t:now}); }
  u.el.appendChild(f); setTimeout(() => f.remove(), 1000);""")
