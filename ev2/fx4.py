# 29.11.: Zugbeginn-Gong + Energie, Crit/Assassinate, Heil-/Block-Effekt, Mischen, Biom-Atmosphäre, Boss-Auftritt, Heldentod-Sounds
SFX4 = r"""
    gong(c, g, t){                                        // Zugbeginn
      [[1, 0.22, 2.6], [2.02, 0.09, 1.8], [2.74, 0.07, 1.4], [3.9, 0.04, 1], [5.3, 0.025, 0.7]].forEach(([r, a, d]) => { const og = decayEnv(c, t, 0.004, a, d); const o = osc(c, 'sine', 98 * r, t, t + 3); o.frequency.setValueAtTime(98 * r * 1.01, t); o.frequency.linearRampToValueAtTime(98 * r, t + 0.4); o.connect(og); og.connect(g.sfx); og.connect(g.sfxRev); });
      const n = noiseSrc(c, t, t + 0.08), x = bp(c, 900, 1.5), ng = decayEnv(c, t, 0.001, 0.12, 0.04); n.connect(x); x.connect(ng); ng.connect(g.sfx);
    },
    orb(c, g, t, o = {}){                                 // Energie-Kugel füllt sich
      const f = hz(69 + (o.i || 0) * 2), s = osc(c, 'sine', f * 0.5, t, t + 0.25), sg = decayEnv(c, t, 0.012, 0.03, 0.09); s.frequency.exponentialRampToValueAtTime(f, t + 0.06); s.connect(sg); sg.connect(g.sfx);   // dezent: leiser, weicher Einsatz, ohne Hall
    },
    critfx(c, g, t, o = {}){                              // Crit / Assassinate
      const n = noiseSrc(c, t, t + 0.25), x = bp(c, 2500, 1.5), ng = decayEnv(c, t, 0.001, 0.35, 0.09); x.frequency.setValueAtTime(5000, t); x.frequency.exponentialRampToValueAtTime(1200, t + 0.15); n.connect(x); x.connect(ng); ng.connect(g.sfx);
      const b = osc(c, 'sine', 140, t + 0.02, t + 0.4), bg = decayEnv(c, t + 0.02, 0.002, 0.5, 0.18); b.frequency.exponentialRampToValueAtTime(42, t + 0.25); b.connect(bg); bg.connect(g.sfx);
      (o.a ? [[1760, 0.07], [2640, 0.05], [3520, 0.03]] : [[1320, 0.06], [1980, 0.04]]).forEach(([f, a]) => { const og = decayEnv(c, t + 0.01, 0.001, a, 0.35); osc(c, 'sine', f, t, t + 0.5).connect(og); og.connect(g.sfx); og.connect(g.sfxRev); });
    },
    shuffle(c, g, t){                                     // Karten mischen: schnelles Blättern
      for(let i = 0; i < 9; i++){ const tt = t + i * rnd(0.025, 0.045), n = noiseSrc(c, tt, tt + 0.03), x = bp(c, rnd(2500, 4500), 2), ng = decayEnv(c, tt, 0.001, rnd(0.08, 0.14), 0.018); n.connect(x); x.connect(ng); ng.connect(g.sfx); }
    },
    amb(c, g, t, o = {}){                                 // Biom-Atmosphäre (leise Einzelgeräusche)
      const v = o.v || 1, k = o.k;
      const chirp = (tt, f0, f1, d, a) => { const s = osc(c, 'sine', f0, tt, tt + d + 0.02), sg = gainEnv(c, tt, 0.005, a * v, d * 0.5, d * 0.4); s.frequency.exponentialRampToValueAtTime(f1, tt + d); s.connect(sg); sg.connect(g.sfx); sg.connect(g.sfxRev); };
      const wind = (tt, d, f, a) => { const n = noiseSrc(c, tt, tt + d), x = bp(c, f, 0.7), ga = gainEnv(c, tt, d * 0.4, a * v, d * 0.2, d * 0.4); x.frequency.setValueAtTime(f, tt); x.frequency.linearRampToValueAtTime(f * rnd(0.6, 1.5), tt + d); n.connect(x); x.connect(ga); ga.connect(g.sfx); };
      if(k === 'bird'){ const f = rnd(2600, 4200), n = Math.floor(rnd(2, 6)); for(let i = 0; i < n; i++) chirp(t + i * rnd(0.09, 0.16), f * rnd(0.9, 1.1), f * rnd(1.2, 1.6), rnd(0.05, 0.1), 0.03); }
      else if(k === 'bird2'){ const f = rnd(1800, 2600); chirp(t, f, f * 1.5, 0.18, 0.03); chirp(t + 0.25, f * 1.5, f * 0.9, 0.22, 0.025); }
      else if(k === 'pecker'){ for(let i = 0; i < 8; i++){ const tt = t + i * 0.06, n = noiseSrc(c, tt, tt + 0.02), x = bp(c, 1400, 4), ng = decayEnv(c, tt, 0.001, 0.05 * v, 0.015); n.connect(x); x.connect(ng); ng.connect(g.sfx); } }
      else if(k === 'leaves') wind(t, rnd(2, 3.5), 3000, 0.03);
      else if(k === 'cricket'){ const f = rnd(4200, 5200), n = Math.floor(rnd(3, 7)); for(let i = 0; i < n; i++){ const tt = t + i * 0.32; for(let j = 0; j < 3; j++) chirp(tt + j * 0.035, f, f, 0.02, 0.015); } }
      else if(k === 'owl'){ const f = rnd(330, 400); chirp(t, f, f * 0.92, 0.35, 0.05); chirp(t + 0.55, f * 1.04, f * 0.9, 0.5, 0.045); }
      else if(k === 'howl'){ const f = rnd(420, 520), s = osc(c, 'triangle', f, t, t + 3), x = lp(c, 1200), sg = gainEnv(c, t, 0.8, 0.03 * v, 1.2, 1); s.frequency.linearRampToValueAtTime(f * 1.3, t + 1); s.frequency.linearRampToValueAtTime(f * 0.85, t + 2.8); s.connect(x); x.connect(sg); sg.connect(g.sfx); sg.connect(g.sfxRev); }
      else if(k === 'gust') wind(t, rnd(3, 5), rnd(350, 700), 0.06);
      else if(k === 'rocks'){ for(let i = 0; i < 6; i++){ const tt = t + i * rnd(0.05, 0.15), n = noiseSrc(c, tt, tt + 0.08), x = lp(c, rnd(700, 1400)), ng = decayEnv(c, tt, 0.001, rnd(0.02, 0.05) * v, 0.05); n.connect(x); x.connect(ng); ng.connect(g.sfx); ng.connect(g.sfxRev); } }
      else if(k === 'eagle'){ const f = rnd(1800, 2300); chirp(t, f * 1.2, f * 0.7, 0.6, 0.025); }
      else if(k === 'drip'){ chirp(t, 900, 1900, 0.05, 0.03); }
      else if(k === 'sand') wind(t, rnd(2.5, 4), rnd(2500, 4000), 0.035);
      else if(k === 'hawk'){ const f = rnd(2400, 2900); chirp(t, f, f * 0.6, 0.45, 0.022); }
      else if(k === 'chime'){ [0, 0.2, 0.35].forEach((d, i) => chirp(t + d, hz(88 + [0, 3, 7][i]), hz(88 + [0, 3, 7][i]), 0.6, 0.012)); }
    },
    hdeath(c, g, t, o = {}){                              // Heldentod je Stil
      const s = o.s || 'fall', S2 = SFX;
      const thud = (tt, a = 0.4) => { const b = osc(c, 'sine', 110, tt, tt + 0.4), bg = decayEnv(c, tt, 0.003, a, 0.16); b.frequency.exponentialRampToValueAtTime(40, tt + 0.2); b.connect(bg); bg.connect(g.sfx); const n = noiseSrc(c, tt, tt + 0.1), x = lp(c, 600), ng = decayEnv(c, tt, 0.001, a * 0.5, 0.06); n.connect(x); x.connect(ng); ng.connect(g.sfx); };
      const ring = (tt, fs, a, d) => fs.forEach((f, i) => { const og = decayEnv(c, tt, 0.001, a / (i + 1), d); osc(c, 'sine', f, tt, tt + d * 3).connect(og); og.connect(g.sfx); og.connect(g.sfxRev); });
      const tone = (tt, m, d, a, type = 'sine') => { const og = gainEnv(c, tt, 0.02, a, d * 0.5, d * 0.5); osc(c, type, hz(m), tt, tt + d + 0.1).connect(og); og.connect(g.sfx); og.connect(g.sfxRev); };
      const down = [64, 60, 57, 52];
      ({
        stool:() => { thud(t, 0.3); [0.35, 0.65, 0.95].forEach(d => ring(t + d, [1400, 3600, 5100], 0.08, 0.5)); },
        passout:() => { ring(t, [2200, 3300], 0.06, 0.3); for(let i = 0; i < 6; i++) ring(t + 0.25 + i * 0.09, [rnd(1500, 2000)], 0.025, 0.1); thud(t + 0.5, 0.3); },
        trash:() => { thud(t, 0.3); ring(t + 0.05, [420, 980, 1650, 2300], 0.12, 0.6); for(let i = 0; i < 4; i++) ring(t + 0.3 + i * 0.12, [rnd(600, 900)], 0.04, 0.15); },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2); thud(t + 0.35, 0.25); down.forEach((m, i) => tone(t + 0.5 + i * 0.22, m, 0.5, 0.03, 'triangle')); },
        heavy:() => { thud(t, 0.6); thud(t + 0.3, 0.35); ring(t + 0.32, [600, 1500], 0.06, 0.3); },
        shield:() => { thud(t, 0.3); for(let i = 0; i < 5; i++) ring(t + 0.15 + i * 0.09 * (1 - i * 0.12), [500, 1300], 0.08 * (1 - i * 0.15), 0.12); },
        ash:() => { S2.poof(c, g, t); thud(t, 0.2); }, pyre:() => { S2.poof(c, g, t); tone(t + 0.2, 52, 1, 0.04, 'sawtooth'); },
        iceblock:() => { S2.crack(c, g, t); ring(t + 0.1, [2600, 3900, 5200], 0.05, 0.9); },
        scorch:() => { for(let i = 0; i < 10; i++){ const tt = t + i * rnd(0.02, 0.06), n = noiseSrc(c, tt, tt + 0.03), x = hp(c, 2500), ng = decayEnv(c, tt, 0.001, 0.12, 0.02); n.connect(x); x.connect(ng); ng.connect(g.sfx); } thud(t + 0.4, 0.3); },
        coins:() => { thud(t, 0.25); S2.sell(c, g, t + 0.1); },
        smoke:() => { S2.poof(c, g, t); },
        grave:() => { ring(t, [196, 392, 588], 0.1, 2.2); S2.whoosh(c, g, t + 0.4, {d:0.8, v:0.2}); },
        bow:() => { const s1 = osc(c, 'triangle', 320, t, t + 0.4), sg = decayEnv(c, t, 0.001, 0.15, 0.25); s1.frequency.exponentialRampToValueAtTime(140, t + 0.3); s1.connect(sg); sg.connect(g.sfx); S2.crack(c, g, t + 0.05); thud(t + 0.4, 0.25); },
        wind:() => { S2.whoosh(c, g, t, {d:1.2, v:0.35, down:true}); S2.amb(c, g, t + 0.2, {k:'leaves', v:3}); },
        rift:() => { S2.whoosh(c, g, t, {d:0.9, v:0.4, down:true}); tone(t, 60, 1, 0.05, 'sawtooth'); tone(t, 61, 1, 0.05, 'sawtooth'); },
        chains:() => { for(let i = 0; i < 9; i++) ring(t + i * rnd(0.05, 0.1), [rnd(1800, 3200), rnd(4000, 5000)], 0.05, 0.12); thud(t + 0.6, 0.25); },
        runes:() => { [84, 79, 76, 72, 67].forEach((m, i) => tone(t + i * 0.14, m, 0.6, 0.035)); },
        anvil:() => { ring(t, [560, 1546, 3024], 0.1, 0.9); const n = noiseSrc(c, t + 0.3, t + 1.2), x = hp(c, 3000), ga = gainEnv(c, t + 0.3, 0.05, 0.08, 0.2, 0.6); n.connect(x); x.connect(ga); ga.connect(g.sfx); },
        ooze:() => { for(let i = 0; i < 5; i++){ const tt = t + i * 0.12, s1 = osc(c, 'sine', rnd(160, 260), tt, tt + 0.15), sg = decayEnv(c, tt, 0.005, 0.15, 0.08); s1.frequency.exponentialRampToValueAtTime(rnd(400, 700), tt + 0.08); s1.connect(sg); sg.connect(g.sfx); } },
        sleep:() => { [76, 72, 69, 64].forEach((m, i) => tone(t + i * 0.3, m, 0.7, 0.04, 'triangle')); },
        puddle:() => { const n = noiseSrc(c, t, t + 0.4), x = bp(c, 1200, 0.8), ng = decayEnv(c, t, 0.002, 0.3, 0.18); n.connect(x); x.connect(ng); ng.connect(g.sfx); for(let i = 0; i < 5; i++) S2.drip(c, g, t + 0.25 + i * rnd(0.08, 0.16)); },
        bloom:() => { S2.amb(c, g, t, {k:'leaves', v:3}); [72, 76, 79].forEach((m, i) => tone(t + 0.2 + i * 0.12, m, 0.8, 0.03)); },
        hellportal:() => { S2.rumble(c, g, t); [[55, 0.05], [58, 0.04], [61, 0.035]].forEach(([m, a]) => tone(t + 0.2, m, 1.4, a, 'sawtooth')); [79, 76, 71].forEach((m, i) => tone(t + 0.1 + i * 0.25, m, 0.45, 0.03)); },
        fall:() => thud(t),
      }[s] || (() => thud(t)))();
    },
"""
rep("    rumble(c, g, t){", SFX4 + "    rumble(c, g, t){")
S4 = lambda k, o='': "try { if(!PREVIEW) AUDIO.sfx('%s'%s); } catch(e){}" % (k, ', ' + o if o else '')
# Zugbeginn
rep("  await banner('Your Turn', S.mode !== 'solo'", "  " + S4('gong') + " setTimeout(() => { try { gxOrbFill(); } catch(e){} }, 520 / (OPT.speed || 1));\n  await banner('Your Turn', S.mode !== 'solo'")
# Heilen / Block (nicht blockierend)
rep("floatText(t, '+' + amount, 'heal-f'); updateUnit(t); }", "floatText(t, '+' + amount, 'heal-f'); updateUnit(t); if(inCombat()) try { gxHealFx(t); } catch(e){} }")
rep("  if(u.hero && inCombat()) try { if(!PREVIEW) AUDIO.sfx('block'); } catch(e){}", "  if(inCombat()) try { if(!PREVIEW) AUDIO.sfx('block'); } catch(e){}")
rep("floatText(u, '+' + amount + ' Block', 'blk'); updateUnit(u);\n}", "floatText(u, '+' + amount + ' Block', 'blk'); updateUnit(u); if(inCombat()) try { gxBlockFx(u); } catch(e){}\n}")
# Crit / Assassinate über floatText erkennen, größere Schadenszahl
rep("function floatText(u, text, cls){ if(PREVIEW) return;\n  if(!u.el) return;\n  const f = document.createElement('div');\n  f.className = 'float ' + cls; f.textContent = text;",
    "function floatText(u, text, cls){ if(PREVIEW) return;\n  if(!u.el) return;\n  if(text === 'CRIT!' || text === 'ASSASSINATE!'){ try { gxCritFx(u, text === 'ASSASSINATE!'); } catch(e){} }\n  const f = document.createElement('div');\n  f.className = 'float ' + cls + (/^-\\d/.test(text) && u._bigHit && performance.now() - u._bigHit < 600 ? ' bighit' + (u._bigA ? ' bigA' : '') : ''); f.textContent = text;")
# Mischen
rep("    if(!h.draw.length){ if(!h.discard.length) break; h.draw = shuffle(h.discard); h.discard = []; }", "    if(!h.draw.length){ if(!h.discard.length) break; const nShuf = h.discard.length; h.draw = shuffle(h.discard); h.discard = []; try { gxShuffleFx(h, nShuf); } catch(e){} }")
# Boss-Auftritt
rep("  if(special && special.boss) await banner(special.name, special.desc, 2400);\n  else if(special) await banner(`${arena}Elite",
    "  if(special && special.boss){ if(FASTFWD || PREVIEW) await banner(special.name, special.desc, 2400); else await gxBossIntro(special, list); }\n  else if(special) await banner(`${arena}Elite")
# Heldentod-Sound
rep("  if(!st) return;\n  const P = DEATH_PROPS[st] || DEATH_PROPS.fall;", "  if(!st){ u._dsnd = 0; return; }\n  if(!u._dsnd && inCombat() && !FASTFWD){ u._dsnd = 1; " + S4('hdeath', '{s:st}') + " }\n  const P = DEATH_PROPS[st] || DEATH_PROPS.fall;")

JS4 = r"""/* ---------- Kampf-Effekte (29.11.) ---------- */
function gxOrbFill(){                                                  // Energie-Kugeln füllen sich hörbar
  if(gxOff()) return;
  const h = viewHero(); if(!h || !h.el) return;
  const orbs = [...h.el.querySelectorAll('.orbs .orb:not(.empty)')];
  orbs.forEach((o, i) => setTimeout(() => {
    o.animate([{transform:'scale(.3)', filter:'brightness(2.4)'}, {transform:'scale(1.35)', filter:'brightness(1.8) drop-shadow(0 0 6px #6ad0ff)', offset:.5}, {transform:'scale(1)', filter:'none'}], {duration:300, easing:'ease-out'});
    try { AUDIO.sfx('orb', {i}); } catch(e){}
  }, i * 90));
}
function gxSpriteBox(u){ const sp = u.el && (u.el.querySelector('.sprite') || u.el); return sp; }
function gxHealFx(u){
  if(gxOff() || !u.el) return;
  const sp = gxSpriteBox(u); if(!sp) return;
  sp.animate([{filter:'drop-shadow(0 0 0 rgba(90,255,140,0))'}, {filter:'drop-shadow(0 0 14px rgba(90,255,140,.95)) brightness(1.25)', offset:.35}, {filter:'drop-shadow(0 0 0 rgba(90,255,140,0))'}], {duration:700, easing:'ease-out'});
  const p = document.createElement('i'); p.className = 'gx-hplus'; p.innerHTML = '<b></b>'; u.el.appendChild(p);
  p.animate([{transform:'translate(-50%,10px) scale(.4)', opacity:0}, {transform:'translate(-50%,-6px) scale(1.15)', opacity:1, offset:.3}, {transform:'translate(-50%,-14px) scale(1)', opacity:1, offset:.6}, {transform:'translate(-50%,-30px) scale(.9)', opacity:0}], {duration:750, easing:'ease-out', fill:'forwards'});
  for(let i = 0; i < 6; i++){ const q = document.createElement('i'); q.className = 'gx-hspark'; q.style.left = (30 + Math.random() * 40) + '%'; u.el.appendChild(q);
    q.animate([{transform:'translateY(0) scale(.6)', opacity:0}, {opacity:1, offset:.3}, {transform:`translateY(${-40 - Math.random() * 30}px) scale(1)`, opacity:0}], {duration:600 + Math.random() * 300, delay:Math.random() * 200, fill:'both'}); setTimeout(() => q.remove(), 1100); }
  setTimeout(() => p.remove(), 800);
}
function gxBlockFx(u){
  if(gxOff() || !u.el) return;
  const sp = gxSpriteBox(u); if(!sp) return;
  const sh = document.createElement('i'); sh.className = 'gx-bshield'; sh.innerHTML = `<svg viewBox="0 0 40 46" width="40" height="46"><path d="M20 2 L37 8 V22 C37 33 29 40 20 44 C11 40 3 33 3 22 V8Z" fill="url(#gxbsg)" stroke="#0e2a4a" stroke-width="2.5"/><defs><linearGradient id="gxbsg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bfe6ff"/><stop offset=".5" stop-color="#4aa8ff"/><stop offset="1" stop-color="#1a5aa8"/></linearGradient></defs><path d="M20 7 V39 M8 12 L20 8 L32 12" stroke="#fff" stroke-width="2" fill="none" opacity=".55"/></svg>`;
  u.el.appendChild(sh);
  sh.animate([{transform:'translate(-50%,-50%) scale(.3)', opacity:0}, {transform:'translate(-50%,-50%) scale(1.2)', opacity:1, offset:.25}, {transform:'translate(-50%,-50%) scale(1)', opacity:1, offset:.6}, {transform:'translate(-50%,-50%) scale(1.1)', opacity:0}], {duration:700, easing:'ease-out', fill:'forwards'});
  const sw = document.createElement('i'); sw.className = 'gx-bsweep'; sp.appendChild(sw);
  sw.animate([{backgroundPosition:'160% 0', opacity:0}, {opacity:1, offset:.15}, {backgroundPosition:'-60% 0', opacity:1, offset:.85}, {opacity:0}], {duration:620, easing:'ease-in-out', fill:'forwards'});
  sp.animate([{filter:'none'}, {filter:'drop-shadow(0 0 10px rgba(90,170,255,.9)) brightness(1.15)', offset:.35}, {filter:'none'}], {duration:620});
  setTimeout(() => { sh.remove(); sw.remove(); }, 720);
}
function gxCritFx(u, assn){
  if(gxOff() || !u.el) return;
  u._bigHit = performance.now(); u._bigA = assn;
  try { AUDIO.sfx('critfx', {a:assn}); } catch(e){}
  const st = $('#stage'); st.classList.add('gx-hitstop'); setTimeout(() => st.classList.remove('gx-hitstop'), 85);
  const ar = $('#arena'); ar.animate([{transform:'translate(0,0)'}, {transform:'translate(-7px,4px)'}, {transform:'translate(6px,-4px)'}, {transform:'translate(-4px,2px)'}, {transform:'translate(2px,-1px)'}, {transform:'translate(0,0)'}], {duration:260, delay:85});
  const sl = document.createElement('i'); sl.className = 'gx-critslash' + (assn ? ' a' : ''); u.el.appendChild(sl);
  sl.animate([{transform:'translate(-50%,-50%) rotate(-28deg) scaleX(0)', opacity:1}, {transform:'translate(-50%,-50%) rotate(-28deg) scaleX(1)', opacity:1, offset:.35}, {transform:'translate(-50%,-50%) rotate(-28deg) scaleX(1.1)', opacity:0}], {duration:380, easing:'cubic-bezier(.2,.8,.3,1)', fill:'forwards'});
  setTimeout(() => sl.remove(), 420);
  const fl = document.createElement('i'); fl.className = 'gx-critflash' + (assn ? ' a' : ''); u.el.appendChild(fl);
  fl.animate([{opacity:0, transform:'translate(-50%,-50%) scale(.4)'}, {opacity:1, transform:'translate(-50%,-50%) scale(1)', offset:.2}, {opacity:0, transform:'translate(-50%,-50%) scale(1.6)'}], {duration:420, fill:'forwards'}); setTimeout(() => fl.remove(), 450);
}
let gxShufT = 0;
function gxShuffleFx(h, n){
  if(gxOff() || !inCombat() || h !== viewHero()) return;
  const now = performance.now(); if(now - gxShufT < 400) return; gxShufT = now;
  const a = $('#discardPile'), b = $('#drawPile'); if(!a || !b || !a.offsetWidth || !b.offsetWidth) return;
  const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(), L = gxLayer('gxtop', 1100);
  try { AUDIO.sfx('shuffle'); } catch(e){}
  const m = Math.min(7, Math.max(3, n));
  for(let i = 0; i < m; i++){
    const c = document.createElement('i'); c.className = 'gx-shcard'; L.appendChild(c);
    const x0 = ra.left + ra.width / 2, y0 = ra.top + ra.height / 2, x1 = rb.left + rb.width / 2, y1 = rb.top + rb.height / 2;
    c.animate([...gxArc(x0, y0, x1, y1, 50 + i * 6, 8).map(([x, y, q]) => ({transform:`translate(${x}px,${y}px) translate(-50%,-50%) rotate(${(q - .5) * 40 + (i - m / 2) * 6}deg) scale(${1 + Math.sin(q * Math.PI) * .15 - Math.max(0, q - .8) * 2})`, opacity:q > .8 ? 1 - (q - .8) * 5 : 1, offset:q * .92})), {transform:`translate(${x1}px,${y1}px) translate(-50%,-50%) scale(.5)`, opacity:0, offset:1}],   // verschwindet im Ziehstapel
      {duration:420, delay:i * 55, easing:'cubic-bezier(.4,0,.3,1)', fill:'both'});
  }
  setTimeout(() => b.animate([{transform:'scale(1)'}, {transform:'scale(1.12)', filter:'brightness(1.5)'}, {transform:'scale(1)'}], {duration:260}), 420 + m * 55);
}
/* Biom-Atmosphäre: seltene, wechselnde Einzelgeräusche */
const AMB = {forest:[['bird', 5], ['bird2', 3], ['leaves', 3], ['pecker', 1]], night:[['cricket', 5], ['owl', 2], ['howl', 1], ['gust', 2]],
  mountain:[['gust', 5], ['eagle', 2], ['rocks', 1], ['drip', 2]], desert:[['sand', 5], ['hawk', 2], ['gust', 2], ['chime', 1]]};
let ambNext = 0, ambLast = '';
setInterval(() => {
  if(document.hidden || !S.runActive || !AMB[S.biome] || !(inCombat() || S.phase === 'map' || S.phase === 'event' || S.phase === 'post')) return;
  const now = performance.now(); if(now < ambNext) return;
  ambNext = now + 9000 + Math.random() * 12000;                        // alle 9–21 s ein Geräusch
  const list = AMB[S.biome].filter(x => x[0] !== ambLast), tot = list.reduce((a, x) => a + x[1], 0); let r = Math.random() * tot, k = list[0][0];
  for(const [n, w] of list){ if((r -= w) < 0){ k = n; break; } }
  ambLast = k; try { AUDIO.sfx('amb', {k, v:1}); } catch(e){}
}, 1000);
/* Boss-Auftritt: Kino-Balken, Fokus auf den Boss, Name als Titelkarte */
async function gxBossIntro(sp, list){
  const k = 1 / (OPT.speed || 1), T = 3300 * k, L = gxLayer('gxboss', T + 80);
  const boss = list.find(e => e.boss) || list[0], bel = boss && boss.el, ar = $('#arena');
  const br = bel ? bel.getBoundingClientRect() : {left:innerWidth * .7, top:innerHeight * .4, width:200, height:200};
  const cx = br.left + br.width / 2, cy = br.top + br.height / 2;
  L.innerHTML = `<div class="gxb-vig" style="--x:${cx}px;--y:${cy}px"></div><div class="gxb-bar t"></div><div class="gxb-bar b"></div>
    <div class="gxb-title"><small>Boss</small><b>${sp.name}</b><i></i><span>${(sp.desc || '').split(/(?<=[.!])\s/)[0]}</span></div>`;
  const vig = L.querySelector('.gxb-vig'), bars = L.querySelectorAll('.gxb-bar'), ti = L.querySelector('.gxb-title');
  vig.animate([{opacity:0}, {opacity:1, offset:.15}, {opacity:1, offset:.8}, {opacity:0}], {duration:T, fill:'forwards'});
  bars.forEach((b, i) => b.animate([{transform:`translateY(${i ? 100 : -100}%)`}, {transform:'translateY(0)', offset:.12}, {transform:'translateY(0)', offset:.86}, {transform:`translateY(${i ? 100 : -100}%)`}], {duration:T, easing:'ease-in-out', fill:'forwards'}));
  const ox = cx - ar.getBoundingClientRect().left, oy = cy - ar.getBoundingClientRect().top, z = stageScale ? stageScale() : 1;
  ar.style.transformOrigin = `${ox / z}px ${oy / z}px`;
  ar.animate([{transform:'scale(1)'}, {transform:'scale(1.08)', offset:.3}, {transform:'scale(1.08)', offset:.78}, {transform:'scale(1)'}], {duration:T, easing:'ease-in-out'});
  if(bel){ const s2 = bel.querySelector('.sprite') || bel; s2.animate([{filter:'none'}, {filter:'brightness(1.25) drop-shadow(0 0 18px rgba(255,80,60,.75))', offset:.4}, {filter:'brightness(1.1) drop-shadow(0 0 8px rgba(255,80,60,.4))', offset:.8}, {filter:'none'}], {duration:T}); }
  ti.animate([{opacity:0, transform:'translate(-50%,12px)', letterSpacing:'8px'}, {opacity:0, offset:.2}, {opacity:1, transform:'translate(-50%,0)', letterSpacing:'2px', offset:.36}, {opacity:1, offset:.8}, {opacity:0, transform:'translate(-50%,-6px)'}], {duration:T, easing:'ease-out', fill:'forwards'});
  setTimeout(() => { try { AUDIO.sfx('roar'); } catch(e){} }, .3 * T);
  await gxWait(T);
  ar.style.transformOrigin = '';
}
function gxAfter(){"""
rep("function gxAfter(){", JS4)
rep(".gxfx{position:fixed;inset:0;z-index:9998;pointer-events:none}", """.gxfx{position:fixed;inset:0;z-index:9998;pointer-events:none}
#stage.gx-hitstop *,#stage.gx-hitstop{animation-play-state:paused!important}
.float.bighit{font-size:44px;color:#ffe06a;text-shadow:0 0 10px rgba(255,120,40,.9),0 3px 0 #6a1a00,0 0 2px #000;animation-duration:1.1s}
.float.bighit.bigA{color:#ffd0ff;text-shadow:0 0 12px rgba(200,90,255,.95),0 3px 0 #3a0a5a,0 0 2px #000}
.gx-critslash{position:absolute;left:50%;top:48%;width:190px;height:7px;border-radius:4px;pointer-events:none;z-index:25;transform-origin:50% 50%;background:linear-gradient(90deg,transparent,#fff 30%,#ffd06a 60%,transparent);box-shadow:0 0 14px #ff8a3a,0 0 4px #fff}
.gx-critslash.a{background:linear-gradient(90deg,transparent,#fff 30%,#e08aff 60%,transparent);box-shadow:0 0 14px #b04aff,0 0 4px #fff}
.gx-critflash{position:absolute;left:50%;top:48%;width:170px;height:170px;border-radius:50%;pointer-events:none;z-index:24;background:radial-gradient(circle,rgba(255,255,255,.9),rgba(255,170,60,.45) 35%,transparent 70%)}
.gx-critflash.a{background:radial-gradient(circle,rgba(255,255,255,.9),rgba(190,90,255,.5) 35%,transparent 70%)}
.gx-hplus{position:absolute;left:80%;top:30%;z-index:24;pointer-events:none;width:34px;height:34px}
.gx-hplus b{position:absolute;inset:0;background:#5aff8a;clip-path:polygon(36% 0,64% 0,64% 36%,100% 36%,100% 64%,64% 64%,64% 100%,36% 100%,36% 64%,0 64%,0 36%,36% 36%);filter:drop-shadow(0 0 6px #3aff7a)}
.gx-hplus::before{content:'';position:absolute;inset:-3px;background:#0a4a1a;clip-path:polygon(36% 0,64% 0,64% 36%,100% 36%,100% 64%,64% 64%,64% 100%,36% 100%,36% 64%,0 64%,0 36%,36% 36%)}
.gx-hspark{position:absolute;bottom:22%;width:6px;height:6px;border-radius:50%;background:#aaffc4;box-shadow:0 0 6px #3aff7a;pointer-events:none;z-index:23}
.gx-bshield{position:absolute;left:20%;top:44%;z-index:24;pointer-events:none;filter:drop-shadow(0 0 8px rgba(90,170,255,.9))}
.gx-bsweep{position:absolute;inset:0;pointer-events:none;z-index:5;mix-blend-mode:screen;background:linear-gradient(115deg,transparent 30%,rgba(140,200,255,.0) 38%,rgba(150,210,255,.75) 47%,rgba(230,245,255,.95) 50%,rgba(150,210,255,.75) 53%,transparent 62%) no-repeat;background-size:250% 100%;-webkit-mask:radial-gradient(ellipse 48% 50% at 50% 52%,#000 60%,transparent 100%);mask:radial-gradient(ellipse 48% 50% at 50% 52%,#000 60%,transparent 100%)}
.gx-shcard{position:absolute;left:0;top:0;width:30px;height:42px;border-radius:4px;background:linear-gradient(160deg,#4a3a6a,#1e1630);border:2px solid #c8a85a;box-shadow:0 4px 8px rgba(0,0,0,.5)}
.gxl.gxboss{z-index:9990}
.gxb-vig{position:absolute;inset:0;background:radial-gradient(circle 240px at var(--x) var(--y),transparent 0,rgba(0,0,0,.25) 45%,rgba(0,0,0,.72) 100%);opacity:0}
.gxb-bar{position:absolute;left:0;right:0;height:9%;background:#000;box-shadow:0 0 20px #000}.gxb-bar.t{top:0}.gxb-bar.b{bottom:0;height:27%;background:linear-gradient(transparent,rgba(0,0,0,.92) 32%,#000);box-shadow:none}
.gxb-title{position:absolute;left:50%;bottom:5%;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;opacity:0;white-space:nowrap}
.gxb-title small{font:700 13px Inter,sans-serif;letter-spacing:6px;text-transform:uppercase;color:#ff8a7a}
.gxb-title b{font:800 46px Cinzel,serif;color:#ffe8c8;text-shadow:0 3px 0 #3a0a0a,0 0 24px rgba(255,80,60,.7)}
.gxb-title i{width:320px;height:2px;background:linear-gradient(90deg,transparent,#ff8a6a,transparent)}
.gxb-title span{font:600 15px Inter,sans-serif;color:#e8dcc8;text-shadow:0 1px 3px #000;max-width:620px;white-space:normal}""")
rep("function gxAfter(){", r"""function gxAffixFlash(label, col){                                    // Biom-Affix löst aus: Symbol leuchtet auf, Name erscheint kurz darunter
  if(gxOff()) return;
  const el = $('#biomeLbl'), ic = el && (el.querySelector('.bl-affix') || el); if(!ic) return;
  ic.animate([{transform:'scale(1)', boxShadow:`0 0 0 0 ${col}`}, {transform:'scale(1.35)', boxShadow:`0 0 22px 6px ${col}`, offset:.3}, {transform:'scale(1)', boxShadow:`0 0 0 0 ${col}`}], {duration:900, easing:'ease-out'});
  const r = ic.getBoundingClientRect(), L = gxLayer('gxtop', 1700), t = document.createElement('div'); t.className = 'gx-afx'; t.textContent = label; t.style.cssText = `left:${r.left + r.width / 2}px;top:${r.bottom + 8}px;--c:${col}`; L.appendChild(t);
  t.animate([{opacity:0, transform:'translate(-50%,-6px)'}, {opacity:1, transform:'translate(-50%,0)', offset:.15}, {opacity:1, offset:.75}, {opacity:0, transform:'translate(-50%,4px)'}], {duration:1600, fill:'forwards'});
  try { AUDIO.sfx('bump'); } catch(e){}
}
function gxAfter(){""")
rep(".gxl.gxboss{z-index:9990}", ".gxl.gxboss{z-index:9990}\n.gx-afx{position:absolute;padding:4px 12px;border-radius:10px;background:rgba(14,10,18,.88);border:1.5px solid var(--c);color:#fff;font:800 13px Cinzel,serif;white-space:nowrap;box-shadow:0 0 12px color-mix(in srgb,var(--c) 50%,transparent),0 4px 10px rgba(0,0,0,.6)}")
