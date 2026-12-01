# Raben-Passiv (Druide): zählt der Geist beim AUSSPIELEN (Karte, die zum Raben macht, löst nicht aus; Karte, die vom Raben wegwechselt, schon).
# Auslösung sichtbar: leises Krächzen, die gezogene Karte springt groß in die Bildschirmmitte, dann in die Hand.
R("  if(h.spec === 'druid' && M.spirit === 'raven' && d.type === 'skill' && !M.ravenUsed && rng() < 1/3){ M.ravenUsed = 1; m2RavenFly(h); drawCards(h, 1); updateUnit(h); }",
  "  if(h.spec === 'druid' && MX.sp0 === 'raven' && d.type === 'skill' && !M.ravenUsed && rng() < 1/3){ M.ravenUsed = 1; const n0 = h.hand.length; drawCards(h, 1); const rc = h.hand.length > n0 ? h.hand[h.hand.length - 1] : null; m2RavenFly(h, rc); try { if(!PREVIEW && !FASTFWD) AUDIO.sfx('caw'); } catch(e){} updateUnit(h); }")
R("  const MX = {isAtk:d.type === 'attack',", "  const MX = {sp0:h.m2 && h.m2.spirit, isAtk:d.type === 'attack',")
R("function m2RavenCard(h){                                             // Rabe bringt eine Karte: leuchtende Karte fliegt vom Raben in die Hand\n  setTimeout(() => { if(!h.el || !h.el.isConnected) return;",
  """function m2RavenCard(h, card){                                       // Rabe bringt eine Karte: die gezogene Karte springt groß in die Mitte, dann in die Hand
  if(card) return setTimeout(() => { try { if(!h.el || !h.el.isConnected) return;
    const src = (h.el.querySelector('.m2spirit') || h.el).getBoundingClientRect(), hand = document.getElementById('hand'), own = mine(h.id);
    const hr = hand ? hand.getBoundingClientRect() : {left:innerWidth / 2 - 40, width:80, top:innerHeight - 120};
    const x0 = src.left + src.width / 2, y0 = src.top + src.height / 2, xm = innerWidth / 2, ym = innerHeight * .42, x1 = hr.left + hr.width / 2, y1 = Math.min(innerHeight - 60, hr.top + 60);
    const w = document.createElement('div'); w.className = 'm2rbig'; w.appendChild(makeCard(card)); document.body.appendChild(w);
    const hc = [...document.querySelectorAll('#hand .card')].find(el => el._card && el._card.id === card.id); if(hc) hc.style.visibility = 'hidden';
    const end = own ? `translate(${x1}px,${y1}px) translate(-50%,-50%) scale(.55)` : `translate(${xm}px,${ym - 40}px) translate(-50%,-50%) scale(1.1)`;
    w.animate([{transform:`translate(${x0}px,${y0}px) translate(-50%,-50%) scale(.2) rotate(-25deg)`, opacity:0},
               {transform:`translate(${xm}px,${ym}px) translate(-50%,-50%) scale(1.35) rotate(0deg)`, opacity:1, offset:.28},
               {transform:`translate(${xm}px,${ym}px) translate(-50%,-50%) scale(1.3) rotate(0deg)`, opacity:1, offset:.62},
               {transform:end, opacity:0}], {duration:1900, easing:'cubic-bezier(.4,0,.3,1)', fill:'forwards'});
    for(let i = 0; i < 4; i++){ const f = document.createElement('div'); f.className = 'm2rfeather'; document.body.appendChild(f);
      f.animate([{transform:`translate(${xm + (i - 1.5) * 30}px,${ym}px) rotate(${i * 50}deg)`, opacity:0}, {transform:`translate(${xm + (i - 1.5) * 40}px,${ym}px) rotate(${i * 50 + 30}deg)`, opacity:.9, offset:.3}, {transform:`translate(${xm + (i - 1.5) * 70}px,${ym + 90 + i * 10}px) rotate(${i * 50 + 160}deg)`, opacity:0}], {duration:1500 + i * 120, delay:400, easing:'ease-out', fill:'forwards'}); setTimeout(() => f.remove(), 2200); }
    setTimeout(() => { w.remove(); const hc2 = [...document.querySelectorAll('#hand .card')].find(el => el._card && el._card.id === card.id); if(hc2) hc2.style.visibility = ''; }, 1950);
  } catch(e){} }, 450);
  setTimeout(() => { if(!h.el || !h.el.isConnected) return;""")
R("function m2RavenFly(h){ if(PREVIEW || FASTFWD || !h.el) return;", "function m2RavenFly(h, card){ if(PREVIEW || FASTFWD || !h.el) return;")
R("  spr.appendChild(f); m2RavenCard(h); setTimeout(() => f.remove(), 2500);", "  spr.appendChild(f); m2RavenCard(h, card); setTimeout(() => f.remove(), 2500);")
R("    hdeath(c, g, t, o = {}){                              // Heldentod je Stil",
  """    caw(c, g, t){                                         // Rabe (Druiden-Passiv): zwei heisere Krähenrufe „kraa – kraa“, rau, gedämpft, nicht schrill
      [[0, 1, 0.24], [0.30, 0.93, 0.2]].forEach(([d, pm, dur]) => { const tt = t + d, f0 = 430 * pm;
        const bus = c.createGain(); bus.gain.value = 1;
        // Stimme: Sägezahn + leicht verstimmter Rechteck, Tonhöhe kurz hoch, dann abfallend
        const o1 = osc(c, 'sawtooth', f0 * 0.9, tt, tt + dur + 0.05), o2 = osc(c, 'square', f0 * 0.9, tt, tt + dur + 0.05, 12);
        [o1, o2].forEach(o => { o.frequency.setValueAtTime(f0 * 0.9, tt); o.frequency.linearRampToValueAtTime(f0 * 1.08, tt + 0.035); o.frequency.exponentialRampToValueAtTime(f0 * 0.72, tt + dur); });
        const m2 = c.createGain(); m2.gain.value = 0.35; o2.connect(m2);
        // Rauheit: schnelle Amplitudenmodulation (~75 Hz) = Krächzen statt Ton
        const am = c.createGain(); am.gain.value = 0.55; const lfo = osc(c, 'square', 74, tt, tt + dur + 0.05), lg = c.createGain(); lg.gain.value = 0.45; lfo.connect(lg); lg.connect(am.gain);
        o1.connect(am); m2.connect(am);
        // Formanten (Schnabel/Rachen) – breit, ohne Pfeifen; oben weich abgeschnitten
        const f1 = bp(c, 1050, 2.2), f2 = bp(c, 1900, 3), f1g = c.createGain(), f2g = c.createGain(); f1g.gain.value = 1; f2g.gain.value = 0.45;
        am.connect(f1); am.connect(f2); f1.connect(f1g); f2.connect(f2g);
        const L = lp(c, 2600); f1g.connect(L); f2g.connect(L);
        // Hauch/Heiserkeit
        const n = noiseSrc(c, tt, tt + dur), nx = bp(c, 1500, 1.2), ng = c.createGain(); ng.gain.value = 0.22; n.connect(nx); nx.connect(ng); ng.connect(L);
        const env = gainEnv(c, tt, 0.018, 0.075, dur * 0.45, dur * 0.5); L.connect(env); env.connect(g.sfx); });
    },
    hdeath(c, g, t, o = {}){                              // Heldentod je Stil""")
R("</head>", "<style>.m2rbig{position:fixed;left:0;top:0;z-index:9000;pointer-events:none;filter:drop-shadow(0 0 14px #4a8aff) drop-shadow(0 0 4px #bfe0ff)}</style></head>")
