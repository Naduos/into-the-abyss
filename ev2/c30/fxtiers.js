/* ===== 08.12.: FX_TIERS (eingebaut, Standard AN; localStorage abyssFxTiers='0' schaltet aus) =====
   Formensprache der Hart-Modus-Modifikatoren (Stufen a..d, Linien zeichnen sich per stroke-dashoffset, Glut/Risse, Faktor mit zwei Nachkommastellen):
   1) Edelstein-Fusion: der neue Edelstein steigt Stufe fuer Stufe auf (Common bis zur Ergebnisstufe), je Stufe Farbsprung, Ringsegment,
      Einrast-Puls und leiser, aufsteigender Ton; Prismatic mit eigenem Abschluss. 1,3 bis 2,5 s, Klick ueberspringt.
   2) Recap: Score-Aufbau aus den echten lbBreakdown-Teilen (Kaempfe/Elites/Bosse/andere Raeume/Stuerze/Sieg/alle Biome),
      dann Faktoren (Schwierigkeit, Hart-Modifier) als Stufen auf den Multiplikator, Gesamtscore zaehlt hoch und rastet ein. Klick ueberspringt/schliesst.
   3) Score-Kachel im Recap ist klickbar und zeigt die Auflistung erneut (nur lokal).
   Nur Anzeige: kein Spielzustand, kein rng(), keine Netz-Nachricht -> koop-sicher. */
window.FX_TIERS = (() => { try { return localStorage.getItem('abyssFxTiers') !== '0'; } catch(e){ return true; } })();
const FXT_RAR = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'prismatic'];
const fxtOn = () => !!window.FX_TIERS && !(typeof FASTFWD !== 'undefined' && FASTFWD);
/* ---------- Klang: weich, Sinus/Dreieck, Tonhoehe steigt je Stufe; Pegel wie fuse/reveal (0.05) ---------- */
const fxtHz = m => 440 * Math.pow(2, (m - 69) / 12);
const fxtAud = () => { try { const A = AUDIO.state; return A && A.ctx && A.g && A.g.sfx ? A : null; } catch(e){ return null; } };
function fxtEnv(c, t, a, pk, dec){ const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(pk, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); return g; }
function fxtNoise(c, t, dur){ const n = Math.max(1, Math.floor(c.sampleRate * dur)), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for(let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; s.start(t); return s; }
/* Einrasten: gedaempfter Klick + weicher Tiefton, dazu der Stufenton m (MIDI, hoechstens 79) */
function fxtTone(m, o = {}){
  const A = fxtAud(); if(!A) return; const c = A.ctx, t = c.currentTime + .005, out = A.g.sfx, rv = A.g.sfxRev;
  if(o.click !== false){
    const n = fxtNoise(c, t, .03), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.dark ? 1100 : 1700;
    const g = fxtEnv(c, t, .002, .045, .03); n.connect(f); f.connect(g); g.connect(out);
    const th = c.createOscillator(); th.type = 'sine'; th.frequency.setValueAtTime(o.dark ? 120 : 150, t); th.frequency.exponentialRampToValueAtTime(70, t + .08);
    const tg = fxtEnv(c, t, .003, .06, .1); th.connect(tg); tg.connect(out); th.start(t); th.stop(t + .16);
  }
  if(m == null) return;
  const v = o.v || .05, dur = o.dur || .34, mm = Math.min(79, m);
  [['sine', 0, v], ['triangle', 6, v * .3]].forEach(([ty, det, pk]) => { const os = c.createOscillator(); os.type = ty; os.frequency.value = fxtHz(mm) * (1 + det / 1200);
    const g = fxtEnv(c, t, .006, pk, dur); os.connect(g); g.connect(out); if(rv && o.rev !== false) g.connect(rv); os.start(t); os.stop(t + dur + .06); });
}
function fxtChord(ms, o = {}){   // weicher Abschluss-Akkord, gestaffelt
  const A = fxtAud(); if(!A) return; const c = A.ctx, t0 = c.currentTime + .01, out = A.g.sfx, rv = A.g.sfxRev;
  const b = c.createOscillator(); b.type = 'sine'; b.frequency.setValueAtTime(o.dark ? 70 : 90, t0); b.frequency.exponentialRampToValueAtTime(45, t0 + .3);
  const bg = fxtEnv(c, t0, .004, .2, .32); b.connect(bg); bg.connect(out); b.start(t0); b.stop(t0 + .5);
  ms.forEach((m, k) => { const t = t0 + k * (o.st || .05), os = c.createOscillator(); os.type = k % 2 ? 'triangle' : 'sine'; os.frequency.value = fxtHz(Math.min(79, m));
    const g = fxtEnv(c, t, .03, o.v || .04, o.dur || 1.1); os.connect(g); g.connect(out); if(rv) g.connect(rv); os.start(t); os.stop(t + (o.dur || 1.1) + .1); });
}
/* ---------- Stil ---------- */
if(!document.getElementById('fxtCss')){ const st = document.createElement('style'); st.id = 'fxtCss'; st.textContent = `
.fxt-g{pointer-events:auto!important;cursor:pointer}
.fxt-glow{position:absolute;width:420px;height:420px;margin:-210px 0 0 -210px;border-radius:50%;background:radial-gradient(circle,var(--gc) 0,transparent 62%);opacity:.0;transition:background .12s}
.fxt-core{position:absolute;width:0;height:0}
.fxt-seg{position:absolute;left:-92px;top:-92px;width:184px;height:184px;overflow:visible;transform:rotate(-90deg)}
.fxt-seg circle{fill:none;stroke-linecap:round}
.fxt-seg .bg{stroke:rgba(255,255,255,.09);stroke-width:7}
.fxt-seg .k{stroke:#0a0614;stroke-width:9;stroke-dasharray:0 1;opacity:0}
.fxt-seg .s{stroke-width:5;stroke-dasharray:0 1;filter:drop-shadow(0 0 5px currentColor)}
.fxt-seg .hl{stroke:#fff;stroke-opacity:.45;stroke-width:1.4;stroke-dasharray:0 1}
.fxt-gm{position:absolute;transform:translate(-50%,-50%);filter:drop-shadow(0 0 16px var(--gc)) drop-shadow(0 0 4px rgba(255,255,255,.7))}
.fxt-gm svg{display:block}
.fxt-snap{position:absolute;width:150px;height:150px;margin:-75px 0 0 -75px;border-radius:50%;border:3px solid var(--gc);box-shadow:0 0 18px var(--gc),inset 0 0 14px var(--gc);opacity:0}
.fxt-lb{position:absolute;left:0;top:104px;transform:translateX(-50%);text-align:center;white-space:nowrap}
.fxt-lb small{display:block;font:800 13px Inter,sans-serif;letter-spacing:3px;text-transform:uppercase;color:var(--gc);text-shadow:0 0 8px var(--gc),0 2px 3px #000;transition:color .1s}
.fxt-lb b{display:block;margin-top:4px;font:800 20px Cinzel,serif;color:#fff;text-shadow:0 2px 6px #000;opacity:0}
.fxt-pz{position:absolute;width:200px;height:200px;margin:-100px 0 0 -100px;border-radius:50%;opacity:0;
  background:conic-gradient(#ff6a6a,#ffd36a,#8aff7a,#6ae0ff,#8a7aff,#ff7ae0,#ff6a6a);-webkit-mask:radial-gradient(circle,transparent 58%,#000 60%,#000 66%,transparent 68%);mask:radial-gradient(circle,transparent 58%,#000 60%,#000 66%,transparent 68%)}
.fxt-pzr{position:absolute;width:160px;height:160px;margin:-80px 0 0 -80px;border-radius:50%;border:3px solid #fff;opacity:0;box-shadow:0 0 18px #c8b8ff}
/* ----- Score ----- */
.fxs{position:absolute;inset:0;z-index:80;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 46%,rgba(22,14,30,.86),rgba(4,2,8,.94) 70%);cursor:pointer;opacity:0;transition:opacity .3s}
.fxs.on{opacity:1}
.fxs-box{position:relative;width:820px;padding:20px 30px 22px;box-sizing:border-box;border-radius:16px;border:2px solid #4a3a5e;
  background:linear-gradient(#211a2c,#120d19);box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 20px 60px #000,0 0 0 1px #0a0614;transition:border-color .7s,box-shadow .7s}
.fxs.lose .fxs-box{background:linear-gradient(#1d1820,#0f0c12)}
.fxs-box.t-b{border-color:#7a2a2a;box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 20px 60px #000,0 0 22px rgba(220,60,40,.28)}
.fxs-box.t-c{border-color:#a8321e;box-shadow:inset 0 0 26px rgba(150,20,20,.25),0 20px 60px #000,0 0 34px rgba(255,70,40,.42)}
.fxs-box.t-d{border-color:#ff5a28;box-shadow:inset 0 0 40px rgba(200,30,20,.38),0 20px 60px #000,0 0 50px rgba(255,80,30,.6),0 0 90px rgba(190,30,120,.25)}
.fxs-box.t-e{border-color:#3a6a9a;box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 20px 60px #000,0 0 22px rgba(90,160,255,.3)}
.fxs-h{text-align:center;font:700 13px Inter,sans-serif;letter-spacing:5px;text-transform:uppercase;color:#a898c0;margin:0 0 12px}
.fxs.win .fxs-h b{color:#ecd9a4}.fxs.lose .fxs-h b{color:#d07a7a}
.fxs-cols{display:grid;grid-template-columns:1fr 1px 300px;gap:22px}
.fxs-sep{background:linear-gradient(transparent,rgba(255,255,255,.14),transparent)}
.fxs-rows{display:flex;flex-direction:column;gap:5px;min-height:206px}
.fxs-r{display:grid;grid-template-columns:1fr 70px 90px;align-items:baseline;padding:4px 10px;border-radius:7px;background:rgba(255,255,255,.035);opacity:0;transform:translateX(-14px)}
.fxs-r span{font:600 14px Inter,sans-serif;color:#d6cbe4}
.fxs-r em{font:600 12px Inter,sans-serif;font-style:normal;color:#8d80a4;text-align:right}
.fxs-r b{font:700 17px Cinzel,serif;color:#ecd9a4;text-align:right}
.fxs-r.neg b{color:#e07070}.fxs-r.bon b{color:#ffe08a}
.fxs-base{display:flex;justify-content:space-between;align-items:baseline;margin-top:8px;padding:8px 10px 0;border-top:1px solid rgba(255,255,255,.12)}
.fxs-base small,.fxs-mh small,.fxs-tot small{font:700 11px Inter,sans-serif;letter-spacing:2.4px;text-transform:uppercase;color:#8d80a4}
.fxs-base b{font:700 26px Cinzel,serif;color:#f2e6c4}
.fxs-mul{display:flex;flex-direction:column;gap:6px}
.fxs-mh{display:flex;justify-content:space-between;align-items:center;margin-bottom:2px}
.fxs-mx{font:800 34px Cinzel,serif;color:#f2e6c4;text-shadow:0 2px 6px #000;transition:color .5s,text-shadow .5s;display:inline-block}
.fxs-box.t-b .fxs-mx{color:#ffb08a;text-shadow:0 0 10px rgba(255,90,40,.5),0 2px 6px #000}
.fxs-box.t-c .fxs-mx,.fxs-box.t-d .fxs-mx{color:#ff7a4a;text-shadow:0 0 14px rgba(255,60,30,.8),0 2px 6px #000}
.fxs-box.t-e .fxs-mx{color:#9ccaff;text-shadow:0 0 10px rgba(90,160,255,.5),0 2px 6px #000}
.fxs-m{position:relative;display:flex;align-items:center;gap:10px;padding:5px 10px 5px 6px;border-radius:10px;border:2px solid #2f2440;background:linear-gradient(#251c32,#150f1e);opacity:0;transform:scale(.9)}
.fxs-m i{flex:none;width:34px;height:34px;border-radius:50%;padding:3px;box-sizing:border-box;background:radial-gradient(circle at 50% 40%,#3a2c4a,#140e1c 72%);border:2px solid #0a0614}
.fxs-m i svg{width:100%;height:100%;display:block}
.fxs-m span{flex:1;font:700 13px Inter,sans-serif;color:#e6dcc8}
.fxs-m b{font:800 15px Cinzel,serif;color:#ffb07a}
.fxs-m.dn b{color:#9ccaff}
.fxs-m svg.fxs-mk{position:absolute;inset:-4px;width:calc(100% + 8px);height:calc(100% + 8px);overflow:visible;pointer-events:none}
.fxs-mk rect{opacity:0;fill:none;stroke:#ff6a3a;stroke-width:2;stroke-dasharray:1 1;stroke-dashoffset:1;filter:drop-shadow(0 0 4px rgba(255,90,40,.9))}
.fxs-mul.dense{gap:4px}.fxs-mul.dense .fxs-m{padding:2px 9px 2px 4px;gap:8px}.fxs-mul.dense .fxs-m i{width:26px;height:26px;padding:2px}.fxs-mul.dense .fxs-m span{font-size:12.5px}.fxs-mul.dense .fxs-m b{font-size:14px}
.fxs-m.dn .fxs-mk rect{stroke:#7ab4ff;filter:drop-shadow(0 0 4px rgba(90,160,255,.9))}
.fxs-tot{position:relative;margin-top:14px;text-align:center}
.fxs-tot b{display:block;font:800 54px/1.05 Cinzel,serif;color:#ffe9a8;text-shadow:0 0 18px rgba(255,200,90,.45),0 3px 8px #000;opacity:0}
.fxs.lose .fxs-tot b{color:#f0d6c8;text-shadow:0 0 16px rgba(220,90,70,.4),0 3px 8px #000}
.fxs-tring{position:absolute;left:50%;top:58%;width:330px;height:96px;margin:-48px 0 0 -165px;overflow:visible;pointer-events:none}
.fxs-tring rect{opacity:0;fill:none;stroke:#ffd27a;stroke-width:2.4;stroke-dasharray:1 1;stroke-dashoffset:1;filter:drop-shadow(0 0 6px rgba(255,200,90,.9))}
.fxs.lose .fxs-tring rect{stroke:#e08a6a}
.fxs-crk{position:absolute;width:150px;height:90px;overflow:visible;pointer-events:none}
.fxs-crk.l{left:-2px;top:-2px}.fxs-crk.r{right:-2px;bottom:-2px;transform:rotate(180deg)}
.fxs-crk path{fill:none;stroke-linecap:round;stroke-dasharray:1 1;stroke-dashoffset:1;transition:stroke-dashoffset .9s ease-in-out}
.fxs-crk .k{stroke:#0a0408;stroke-width:3.2}.fxs-crk .h{stroke:#ff5a24;stroke-width:1.1;filter:drop-shadow(0 0 3px rgba(255,80,20,.9))}
.fxs-box.t-b .fxs-crk.l path,.fxs-box.t-c .fxs-crk path,.fxs-box.t-d .fxs-crk path{stroke-dashoffset:0}
.fxs-emb{position:absolute;inset:0;overflow:hidden;border-radius:14px;pointer-events:none;opacity:0;transition:opacity .9s}
.fxs-box.t-c .fxs-emb,.fxs-box.t-d .fxs-emb{opacity:1}
.fxs-emb i{position:absolute;bottom:-6px;border-radius:50%;background:#ff8a3a;box-shadow:0 0 6px 1px #ff5a1a;animation:fxsEmb linear infinite}
@keyframes fxsEmb{0%{transform:translate(0,0);opacity:0}10%{opacity:.9}70%{opacity:.5}100%{transform:translate(var(--dx),-330px);opacity:0}}
.rc-st.fxs-tile{cursor:pointer;border-radius:10px;transition:background .15s,box-shadow .15s}
.rc-st.fxs-tile:hover,.rc-st.fxs-tile:focus-visible{background:rgba(255,215,130,.07);box-shadow:inset 0 0 0 1px rgba(236,217,164,.35),0 0 14px rgba(255,200,90,.18);outline:none}
.rc-st.fxs-tile:hover b{color:#ffe9a8;text-shadow:0 0 8px rgba(255,200,90,.45)}
.rc-st.fxs-tile small:after{content:'';display:inline-block;width:5px;height:5px;margin:0 0 1px 6px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:rotate(-45deg);opacity:.7}
.fxs-skip{position:absolute;right:14px;bottom:8px;font:600 10px Inter,sans-serif;letter-spacing:1.4px;color:#6e6284;text-transform:uppercase}
`; document.head.appendChild(st); }

/* =============== 1) Edelstein-Fusion =============== */
const fxtGemCol = k => k >= 6 ? '#f4f0ff' : RARITY[FXT_RAR[k - 1]].color;
function fxtGemFx(from, ng){
  const W = innerWidth, H = innerHeight, cx = W / 2, cy = H * .46, sc = Math.min(W / 1280, H / 720) || 1, T = Math.max(2, Math.min(6, ng.tier | 0));
  const tile = document.querySelector(`#gsBag .gxt[data-id="${ng.id}"]`); if(tile) tile.style.opacity = '0';
  const fx = document.createElement('div'); fx.className = 'gxfx fxt-g'; fx.style.setProperty('--gc', fxtGemCol(1)); document.body.appendChild(fx);
  const timers = [], anims = [], at = (ms, f) => timers.push(setTimeout(f, ms)), A = (el, kf, o) => { const a = el.animate(kf, o); anims.push(a); return a; };
  /* Zeitplan: Einflug 420 ms, je Stufe 200..230 ms, Prismatic +420 ms, Halten 260 ms, Landung 320 ms */
  const FLY = 420, ST = T >= 5 ? 215 : 200, PZ = T >= 6 ? 420 : 0, HOLD = 260, LAND = 320, END = FLY + T * ST + PZ + HOLD + LAND;
  fx.innerHTML = `<div class="gxfx-dim"></div><div class="fxt-glow" style="left:${cx}px;top:${cy}px"></div>`;
  A(fx.querySelector('.gxfx-dim'), [{opacity:0}, {opacity:1, offset:.1}, {opacity:1, offset:.86}, {opacity:0}], {duration:END, fill:'forwards'});
  const glow = fx.querySelector('.fxt-glow');
  from.forEach((f, i) => {
    const el = document.createElement('div'); el.className = 'gxfx-gem'; const oc = gemColor(f.g); el.style.setProperty('--oc', oc); el.innerHTML = gxGemShape(oc, 38 * sc); fx.appendChild(el);
    const a0 = i * 2.094 - 1.571, ox = Math.cos(a0) * 100 * sc, oy = Math.sin(a0) * 100 * sc;
    A(el, [{transform:`translate(${f.x}px,${f.y}px) translate(-50%,-50%) scale(1) rotate(0deg)`, opacity:1},
      {transform:`translate(${cx + ox}px,${cy + oy}px) translate(-50%,-50%) scale(1.4) rotate(160deg)`, opacity:1, offset:.6},
      {transform:`translate(${cx}px,${cy}px) translate(-50%,-50%) scale(.3) rotate(360deg)`, opacity:0}], {duration:FLY, easing:'cubic-bezier(.5,0,.6,1)', fill:'forwards'});
  });
  try { AUDIO.sfx('swirl', {d:.45}); } catch(e){}
  /* Mitte: Segmentring (eine Stufe je Segment, zeichnet sich wie die Modifier-Risse), Edelstein, Einrast-Ring, Beschriftung */
  const core = document.createElement('div'); core.className = 'fxt-core'; core.style.left = cx + 'px'; core.style.top = cy + 'px'; core.style.transform = `scale(${sc})`; fx.appendChild(core);
  const R = 80, gap = .035, segL = 1 / T - gap;
  const seg = k => { const off = -(k - 1) / T - gap / 2; return `stroke-dasharray="0 1" data-len="${segL.toFixed(4)}" stroke-dashoffset="${off.toFixed(4)}"`; };
  core.innerHTML = `<div class="fxt-pz"></div><div class="fxt-pzr"></div><div class="fxt-pzr"></div>
    <svg class="fxt-seg" viewBox="-92 -92 184 184"><circle r="${R}" class="bg" pathLength="1"/>
      ${Array.from({length:T}, (_, i) => `<circle r="${R}" pathLength="1" class="k" ${seg(i + 1)}/><circle r="${R}" pathLength="1" class="s" ${seg(i + 1)} style="color:${fxtGemCol(i + 1)};stroke:${fxtGemCol(i + 1)}"/><circle r="${R - 1.2}" pathLength="1" class="hl" ${seg(i + 1)}/>`).join('')}</svg>
    <div class="fxt-snap"></div><div class="fxt-gm"></div>
    <div class="fxt-lb"><small></small><b>${ng.fleeting ? 'Fleeting ' : ''}${GEM_TYPES[ng.type].name} Gem</b></div>`;
  const gm = core.querySelector('.fxt-gm'), snap = core.querySelector('.fxt-snap'), lbS = core.querySelector('.fxt-lb small'), lbB = core.querySelector('.fxt-lb b');
  A(core.querySelector('.fxt-seg'), [{opacity:0, transform:'rotate(-90deg) scale(.6)'}, {opacity:1, transform:'rotate(-90deg) scale(1)'}], {duration:260, delay:FLY - 140, fill:'both', easing:'cubic-bezier(.2,.8,.3,1)'});
  /* Tonleiter (Dur-Pentatonik, endet unter 80) */
  const NOTES = [60, 64, 67, 69, 72, 76];
  const step = k => {
    const col = fxtGemCol(k), pz = k >= 6;
    fx.style.setProperty('--gc', col);
    gm.innerHTML = pz && typeof prismGemShape === 'function' ? prismGemShape(80) : gemSVG(Object.assign({}, ng, {tier:k, id:'fxt' + k}), 80);
    lbS.textContent = RARITY[FXT_RAR[k - 1]].name; lbS.className = pz ? 'pz-txt' : '';
    A(gm, [{transform:'translate(-50%,-50%) scale(1.28) rotate(-6deg)', filter:`brightness(1.9) drop-shadow(0 0 22px ${col})`}, {transform:'translate(-50%,-50%) scale(.96) rotate(1deg)', offset:.55}, {transform:'translate(-50%,-50%) scale(1) rotate(0deg)', filter:`brightness(1) drop-shadow(0 0 16px ${col})`}], {duration:ST + 40, easing:'cubic-bezier(.2,.8,.3,1)', fill:'forwards'});
    A(lbS, [{transform:'scale(1.3)', opacity:.4}, {transform:'scale(1)', opacity:1}], {duration:180, easing:'ease-out', fill:'forwards'});
    A(snap, [{transform:'scale(1.45)', opacity:0}, {transform:'scale(1.02)', opacity:.95, offset:.45}, {transform:'scale(.92)', opacity:0}], {duration:ST + 60, easing:'cubic-bezier(.3,.7,.4,1)'});
    A(glow, [{opacity:.55, transform:'scale(1.12)'}, {opacity:.32, transform:'scale(1)'}], {duration:ST + 80, fill:'forwards'});
    core.querySelectorAll(`.fxt-seg circle[data-len]`).forEach((c, i) => { if(Math.floor(i / 3) !== k - 1) return; const L = c.dataset.len;
      if(c.classList.contains('k')) c.style.opacity = 1;
      A(c, [{strokeDasharray:`0 1`}, {strokeDasharray:`${L} ${1 - L}`}], {duration:Math.round(ST * .8), easing:'ease-out', fill:'forwards'}); });
    const n = 6 + k; for(let i = 0; i < n; i++){ const sp = document.createElement('i'); sp.className = 'gxfx-spark'; core.appendChild(sp);
      const a = (i / n + k * .13) * 6.283, d = 70 + (i % 3) * 22 + k * 6, c2 = pz ? `hsl(${(i * 360 / n) | 0},90%,72%)` : col; sp.style.boxShadow = `0 0 10px 3px ${c2}`;
      A(sp, [{transform:'translate(0,0) scale(1)', opacity:1}, {transform:`translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(.2)`, opacity:0}], {duration:420 + (i % 4) * 50, easing:'cubic-bezier(.1,.8,.3,1)', fill:'forwards'}); }
    fxtTone(NOTES[k - 1], {v:.045 + k * .003, dur:k === T ? .55 : .3});
  };
  at(FLY - 60, () => { A(gm, [{opacity:0}, {opacity:1}], {duration:120, fill:'forwards'}); });
  for(let k = 1; k <= T; k++) at(FLY + (k - 1) * ST, () => step(k));
  const tEnd = FLY + T * ST;
  if(T >= 6) at(tEnd - 40, () => {   // Prismatic-Abschluss: Regenbogenring dreht ein, zwei weisse Wellen, weicher Akkord
    const pz = core.querySelector('.fxt-pz');
    A(pz, [{opacity:0, transform:'scale(.5) rotate(0deg)'}, {opacity:1, transform:'scale(1.05) rotate(200deg)', offset:.4}, {opacity:.85, transform:'scale(1) rotate(420deg)'}], {duration:PZ + HOLD + 100, easing:'cubic-bezier(.2,.7,.3,1)', fill:'forwards'});
    core.querySelectorAll('.fxt-pzr').forEach((r, i) => A(r, [{transform:'scale(.4)', opacity:.9}, {transform:`scale(${2.1 + i * .6})`, opacity:0}], {duration:650 + i * 120, delay:i * 110, easing:'cubic-bezier(.2,.7,.3,1)', fill:'both'}));
    A(gm, [{transform:'translate(-50%,-50%) scale(1)'}, {transform:'translate(-50%,-50%) scale(1.22)', offset:.35}, {transform:'translate(-50%,-50%) scale(1.1)'}], {duration:PZ, easing:'ease-out', fill:'forwards'});
    fxtChord([67, 72, 76, 79], {v:.03, st:.06, dur:1.2});
  });
  at(tEnd + PZ - 60, () => A(lbB, [{opacity:0, transform:'translateY(6px)'}, {opacity:1, transform:'translateY(0)'}], {duration:200, fill:'forwards'}));
  /* Landung im Beutel */
  at(tEnd + PZ + HOLD, () => {
    const t2 = document.querySelector(`#gsBag .gxt[data-id="${ng.id}"]`), tr = t2 ? t2.getBoundingClientRect() : null;
    const land = tr ? `translate(${tr.left + 25 - cx}px,${tr.top + tr.height / 2 - cy}px) scale(${.4 * sc})` : `scale(${.8 * sc})`;
    A(core, [{transform:`translate(0,0) scale(${sc})`, opacity:1}, {transform:land, opacity:.85, offset:.9}, {transform:land, opacity:0}], {duration:LAND, easing:'cubic-bezier(.5,0,.7,1)', fill:'forwards'});
    A(glow, [{opacity:.32}, {opacity:0}], {duration:LAND, fill:'forwards'});
  });
  let done = false;
  const finish = () => { if(done) return; done = true; timers.forEach(clearTimeout); anims.forEach(a => { try { a.cancel(); } catch(e){} }); fx.remove();
    const t2 = document.querySelector(`#gsBag .gxt[data-id="${ng.id}"]`); const col = fxtGemCol(T);
    if(t2){ t2.style.opacity = ''; t2.animate([{boxShadow:`0 0 0 2px ${col}, 0 0 30px ${col}`}, {boxShadow:'0 0 0 0 transparent'}], {duration:700}); }
    else if(tile) tile.style.opacity = ''; };
  fx.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); finish(); });
  at(END, finish);
  window._fxtGemLast = {T, END};
}
{ const _ff = gxFuseFx; gxFuseFx = function(from, ng){
    if(fxtOn() && ng && !ng.rune && GEM_TYPES[ng.type] && ng.tier >= 2){ try { return fxtGemFx(from, ng); } catch(e){ console.warn('fxtiers gem', e); document.querySelectorAll('.fxt-g').forEach(x => x.remove()); } }
    return _ff.apply(this, arguments); }; }

/* =============== 2) Score-Aufbau im Recap =============== */
/* Nur echte Teile aus lbBreakdown (lbscore.js); Rundung kumulativ, damit die Zeilen genau den Grundwert ergeben */
function fxtScoreParts(won){
  const rs = S.rs; if(!rs) return null; let deaths = 0; for(const id in rs.h) deaths += rs.h[id].falls || 0;
  const {fl, ol} = lbRooms(rs.fl, rs.ol), diff = S.difficulty || 'normal';
  const bd = lbBreakdown({fl, ol, deaths, won:won ? 1 : 0, difficulty:diff, dm:S.diffMult || undefined});
  const sum = {n:0, e:0, b:0, f:0}, cnt = {n:0, e:0, b:0, f:0}; fl.forEach(([r, t, z]) => { sum[t] += lbFightPts(r, t, z); cnt[t]++; });
  const raw = [['Fights won', cnt.n ? cnt.n + '×' : '', sum.n, ''], ['Elites', cnt.e ? cnt.e + '×' : '', sum.e, ''], ['Bosses', cnt.b ? cnt.b + '×' : '', sum.b, ''], ['Final boss', cnt.f ? cnt.f + '×' : '', sum.f, ''],
    ['Other rooms', ol.length ? ol.length + '×' : '', bd.other, ''], ['Falls', deaths ? deaths + '×' : '', -bd.pen, 'neg'],
    ['Victory', '', bd.win, 'bon'], ['All biomes cleared', '', bd.clear, 'bon'], ['Ommathra defeated', '', bd.fin, 'bon']].filter((x, i) => i === 0 || x[2] !== 0);
  let cum = 0, prev = 0; const rows = raw.map(([l, c, v, cls]) => { cum += v; const r = Math.round(cum), d = r - prev; prev = r; return {l, c, v:d, cls}; });
  const base = Math.max(0, prev);
  const DF = (typeof LB_DIFFS !== 'undefined' && LB_DIFFS[diff]) || {name:'Normal', f:1};
  let mul = [{l:(typeof DIFFS !== 'undefined' && DIFFS[diff] ? DIFFS[diff].name : DF.name), ic:typeof diffIcon === 'function' ? diffIcon(diff) : '', f:DF.f}];
  if(diff === 'hard' || diff === 'nightmare') (Array.isArray(S.diffMods) ? S.diffMods : []).forEach(id => { const q = DIFF_MODS[id]; if(q && q.f) mul.push({l:(typeof DIFF_MOD_NAME !== 'undefined' && DIFF_MOD_NAME[id]) || q.name, ic:diffModIcon(q.icon || id), f:q.f}); });
  const prod = Math.round(mul.reduce((a, m) => a * m.f, 1) * 100) / 100;
  if(Math.abs(prod - bd.f) > .011) mul = [{l:'Difficulty', ic:typeof diffIcon === 'function' ? diffIcon(diff) : '', f:bd.f}];   // z. B. Gast mit abweichendem Startfaktor: nur der echte Gesamtfaktor
  return {rows, base, mul, f:bd.f, total:bd.total};
}
const fxtTier = (m, n) => m < .999 ? 'e' : !n ? 'a' : m >= 2.5 ? 'd' : m >= 2.0 ? 'c' : 'b';   // wie diffTier, dazu e = unter x1.00 (Easy)
const fxtFmt = n => (Math.round(n) || 0).toLocaleString('en-US');
function fxtScoreFx(won, host, replay){
  const P = fxtScoreParts(won); if(!P) return;
  const el = document.createElement('div'); el.className = 'fxs ' + (won ? 'win' : 'lose'); el.id = 'fxsScore';
  let emb = ''; for(let i = 0; i < 14; i++){ const d = 4 + (i * 7) % 4, s = 2 + i % 3; emb += `<i style="left:${4 + (i * 37) % 92}%;width:${s}px;height:${s}px;animation-duration:${d}s;animation-delay:${-(i * 1.3) % d}s;--dx:${(i % 5 - 2) * 10}px"></i>`; }
  const crk = cls => `<svg class="fxs-crk ${cls}" viewBox="0 0 150 90"><path d="M0 14L22 20L30 15L48 30L62 26L76 44L96 48" pathLength="1" class="k"/><path d="M0 14L22 20L30 15L48 30L62 26L76 44L96 48" pathLength="1" class="h"/><path d="M48 30L50 46L58 56M22 20L26 34" pathLength="1" class="k"/><path d="M48 30L50 46L58 56M22 20L26 34" pathLength="1" class="h"/></svg>`;
  const rk = `<rect x="1" y="1" width="98" height="98" rx="10" pathLength="1"/>`;
  el.innerHTML = `<div class="fxs-box t-a">${crk('l')}${crk('r')}<div class="fxs-emb">${emb}</div>
    <div class="fxs-h">${won ? '<b>Victory</b>' : '<b>Defeat</b>'} &nbsp;Score</div>
    <div class="fxs-cols">
      <div><div class="fxs-rows">${P.rows.map(r => `<div class="fxs-r ${r.cls}"><span>${r.l}</span><em>${r.c}</em><b>${r.v < 0 ? '−' : '+'}${fxtFmt(Math.abs(r.v))}</b></div>`).join('')}</div>
        <div class="fxs-base"><small>Base</small><b class="fxs-bv">0</b></div></div>
      <div class="fxs-sep"></div>
      <div class="fxs-mul${P.mul.length > 7 ? ' dense' : ''}"><div class="fxs-mh"><small>Multiplier</small><span class="fxs-mx">×1.00</span></div>
        ${P.mul.map(m => `<div class="fxs-m${m.f < 1 ? ' dn' : ''}"><i>${m.ic}</i><span>${m.l}</span><b>×${(+m.f).toFixed(2)}</b><svg class="fxs-mk" viewBox="0 0 100 100" preserveAspectRatio="none">${rk}</svg></div>`).join('')}</div>
    </div>
    <div class="fxs-tot"><small>Total score</small><b>0</b><svg class="fxs-tring" viewBox="0 0 100 100" preserveAspectRatio="none">${rk}</svg></div>
    <div class="fxs-skip">Click to skip</div></div>`;
  host.appendChild(el); requestAnimationFrame(() => el.classList.add('on'));
  const stB = host.querySelectorAll('.rc-st')[2] && host.querySelectorAll('.rc-st')[2].querySelector('b'); if(stB && !replay) stB.style.visibility = 'hidden';   // Recap-Score erst nach dem Aufbau zeigen
  const box = el.querySelector('.fxs-box'), bv = el.querySelector('.fxs-bv'), mx = el.querySelector('.fxs-mx'), tb = el.querySelector('.fxs-tot b');
  const timers = [], at = (ms, f) => timers.push(setTimeout(f, ms));
  const NOTES = won ? [57, 60, 62, 64, 67, 69, 72] : [55, 57, 60, 62, 63, 65, 67], MN = won ? [64, 67, 69, 72, 74, 76, 79] : [60, 62, 63, 65, 67, 70, 72];
  const setTier = (m, n) => { const t = fxtTier(m, n); ['t-a', 't-b', 't-c', 't-d', 't-e'].forEach(c => box.classList.remove(c)); if(t === 'd') box.classList.add('t-c'); box.classList.add('t-' + t); };
  const roll = (node, a, b, ms, pre = '') => { const t0 = performance.now(); const f = () => { if(!node.isConnected || node._stop) return; const k = Math.min(1, (performance.now() - t0) / ms), e = 1 - Math.pow(1 - k, 3);
    node.textContent = pre + fxtFmt(a + (b - a) * e); if(k < 1) requestAnimationFrame(f); }; f(); };
  let T = 350, base = 0, m = 1;
  const RS = el.querySelectorAll('.fxs-r');
  P.rows.forEach((r, i) => { at(T, () => { RS[i].animate([{opacity:0, transform:'translateX(-14px)'}, {opacity:1, transform:'translateX(0)'}], {duration:220, easing:'cubic-bezier(.2,.8,.3,1)', fill:'forwards'});
      const b0 = base; base += r.v; roll(bv, b0, base, 200); bv.animate([{transform:'scale(1.12)'}, {transform:'scale(1)'}], {duration:200});
      fxtTone(NOTES[Math.min(NOTES.length - 1, i)], {v:.032, dur:.2, click:false, dark:!won}); }); T += 170; });
  T += 180;
  const MS = el.querySelectorAll('.fxs-m');
  P.mul.forEach((q, i) => { at(T, () => {
      const t = MS[i]; t.animate([{opacity:0, transform:'scale(.9)'}, {opacity:1, transform:'scale(1.05)', offset:.6}, {opacity:1, transform:'scale(1)'}], {duration:260, easing:'cubic-bezier(.2,.8,.3,1)', fill:'forwards'});
      t.querySelector('rect').animate([{strokeDashoffset:1, opacity:1}, {strokeDashoffset:0, opacity:1, offset:.7}, {strokeDashoffset:0, opacity:0}], {duration:520, easing:'ease-in-out'});
      m = Math.round(m * q.f * 100) / 100; if(i === P.mul.length - 1) m = P.f;
      mx.textContent = '×' + m.toFixed(2); mx.animate([{transform:'scale(1.35)'}, {transform:'scale(.95)', offset:.6}, {transform:'scale(1)'}], {duration:280, easing:'cubic-bezier(.2,.8,.3,1)'});
      setTier(m, P.mul.length > 1 ? i : (m > 1.001 ? 1 : 0));
      fxtTone(MN[Math.min(MN.length - 1, i)], {v:.045, dur:.32, dark:q.f < 1 || !won}); }); T += i < 3 ? 300 : 230; });
  T += 220;
  const TOT = 750;
  at(T, () => { tb.style.opacity = 1; roll(tb, base, P.total, TOT); fxtTone(null, {dark:!won}); });
  for(let k = 1; k <= 6; k++) at(T + k * TOT / 7, () => fxtTone(null, {dark:true}));   // leises Zaehlticken
  T += TOT;
  const lock = () => { tb._stop = true; tb.textContent = fxtFmt(P.total);
    tb.animate([{transform:'scale(1.25)', filter:'brightness(1.8)'}, {transform:'scale(.97)', offset:.5}, {transform:'scale(1)', filter:'brightness(1)'}], {duration:360, easing:'cubic-bezier(.2,.8,.3,1)'});
    el.querySelector('.fxs-tring rect').animate([{strokeDashoffset:1, opacity:1}, {strokeDashoffset:0, opacity:1, offset:.6}, {strokeDashoffset:0, opacity:0}], {duration:900, easing:'ease-in-out'});
    fxtChord(won ? [60, 64, 67, 72] : [57, 60, 64], {v:won ? .035 : .028, st:.05, dur:won ? 1.1 : 1.3, dark:!won}); };
  at(T, lock);
  let state = 0;   // 0 laeuft, 1 fertig, 2 schliesst
  const close = () => { if(state === 2) return; state = 2; timers.forEach(clearTimeout);
    const tile = host.querySelectorAll('.rc-st')[2];
    if(tile){ const a = tile.getBoundingClientRect(), b = tb.getBoundingClientRect(), k = (host.offsetWidth ? host.getBoundingClientRect().width / host.offsetWidth : 1) || 1;
      tb.animate([{transform:'translate(0,0) scale(1)', opacity:1}, {transform:`translate(${(a.left + a.width / 2 - b.left - b.width / 2) / k}px,${(a.top + a.height * .65 - b.top - b.height / 2) / k}px) scale(.42)`, opacity:.2}], {duration:420, easing:'cubic-bezier(.5,0,.7,1)', fill:'forwards'}); }
    el.animate([{opacity:1}, {opacity:0}], {duration:420, delay:120, fill:'forwards'}).onfinish = () => { el.remove(); if(stB) stB.style.visibility = '';
      if(tile){ tile.animate([{transform:'scale(1.12)', boxShadow:'0 0 0 2px rgba(255,210,120,.6), 0 0 26px rgba(255,200,90,.6)'}, {transform:'scale(1)', boxShadow:'0 0 0 0 transparent'}], {duration:700, easing:'ease-out'}); } }; };
  const skip = () => { timers.forEach(clearTimeout); timers.length = 0; state = 1;
    RS.forEach(r => { r.getAnimations().forEach(a => a.cancel()); r.style.opacity = 1; r.style.transform = 'none'; });
    MS.forEach(t => { t.getAnimations().forEach(a => a.cancel()); t.style.opacity = 1; t.style.transform = 'none'; });
    bv._stop = true; bv.textContent = fxtFmt(P.base); mx.textContent = '×' + P.f.toFixed(2); setTier(P.f, P.mul.length > 1 ? P.mul.length - 1 : (P.f > 1.001 ? 1 : 0));
    tb.style.opacity = 1; lock(); done(); };
  const done = () => { state = 1; const k = el.querySelector('.fxs-skip'); if(k) k.textContent = 'Click to close'; };
  if(!replay) at(T + 4000, close);   // 08.12. Nutzer: erster Aufbau bleibt ~4 s stehen (zum Anschauen), schliesst dann selbst, erneut geoeffnet bleibt die Auflistung bis zum Klick
  at(T, done);
  el.addEventListener('pointerdown', e => { e.stopPropagation(); if(state === 0) skip(); else close(); });
  window._fxtScoreLast = {P, T:T + 1700};
}
/* Score-Kachel (3. Kachel im Recap-Kopf): Klick/Enter zeigt den Score-Aufbau erneut; Schliessen fuehrt zurueck, der Recap bleibt stehen */
function fxtScoreTile(won, host){
  const t = host.querySelectorAll('.rc-st')[2]; if(!t || t.classList.contains('fxs-tile')) return;
  try { if(!fxtScoreParts(won)) return; } catch(e){ return; }
  t.classList.add('fxs-tile'); t.dataset.tip = 'Show score breakdown'; t.setAttribute('role', 'button'); t.tabIndex = 0;
  const open = e => { e.stopPropagation(); if(host.querySelector('.fxs')) return; try { if(typeof hideTip === 'function') hideTip(); } catch(x){} try { fxtScoreFx(won, host, true); } catch(x){ console.warn('fxtiers score', x); } };
  t.addEventListener('click', open);
  t.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); open(e); } });
}
{ const _rs = recapShow; recapShow = function(won, instant){
    const r = _rs.apply(this, arguments);
    if(fxtOn()){ try { const host = document.getElementById('rcp'); if(host) fxtScoreTile(won, host); } catch(e){} }
    if(fxtOn() && !instant){ try { const host = document.getElementById('rcp'); if(host && !host.querySelector('.fxs')) setTimeout(() => { if(host.isConnected && !host.querySelector('.fxs')) try { fxtScoreFx(won, host); } catch(e){ console.warn('fxtiers score', e); } }, 450); } catch(e){} }
    return r; }; }
