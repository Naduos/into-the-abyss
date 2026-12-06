# 28.11.: Soundeffekte zu den neuen Animationen (alles WebAudio-Synthese)
SFXJS = r"""
    hammer(c, g, t, o = {}){                             // Schmiedehammer auf Amboss: Klang (unharmonische Teiltöne) + dumpfer Schlag + Klick
      const big = o.n === 2, p = rnd(0.97, 1.03) * (1 + (o.n || 0) * 0.03);
      [[1, 0.5, 1.1], [2.76, 0.32, 0.8], [5.4, 0.2, 0.55], [8.93, 0.12, 0.35], [13.3, 0.06, 0.22]].forEach(([r, a, d]) => {
        const og = decayEnv(c, t, 0.001, a * (big ? 0.42 : 0.3), d * (big ? 1.4 : 1)); osc(c, 'sine', 560 * r * p, t, t + 2).connect(og); og.connect(g.sfx); og.connect(g.sfxRev); });
      const th = osc(c, 'sine', 120, t, t + 0.4); th.frequency.exponentialRampToValueAtTime(45, t + 0.14);
      const tg = decayEnv(c, t, 0.002, big ? 0.7 : 0.5, 0.2); th.connect(tg); tg.connect(g.sfx);
      const n = noiseSrc(c, t, t + 0.12), nx = hp(c, 1800), ng = decayEnv(c, t, 0.001, 0.35, 0.05); n.connect(nx); nx.connect(ng); ng.connect(g.sfx);
      if(big){ for(let i = 0; i < 6; i++){ const tt = t + 0.02 + i * 0.03, sg = decayEnv(c, tt, 0.001, 0.05, 0.08); const sn = noiseSrc(c, tt, tt + 0.1), sx = bp(c, rnd(4000, 7000), 4); sn.connect(sx); sx.connect(sg); sg.connect(g.sfx); } }
    },
    upgraded(c, g, t){                                    // aufsteigendes Funkeln nach dem Upgrade
      [72, 76, 79, 84, 88].forEach((m, k) => { const tt = t + k * 0.055, og = decayEnv(c, tt, 0.003, 0.1, 0.6); osc(c, 'triangle', hz(m), tt, tt + 0.8).connect(og); og.connect(g.sfx); og.connect(g.sfxRev); });
    },
    whoosh(c, g, t, o = {}){                              // Luftzug (Karte fliegt, Raumwechsel)
      const d = o.d || 0.35, n = noiseSrc(c, t, t + d + 0.1), x = bp(c, 500, 1.2), ga = gainEnv(c, t, d * 0.45, (o.v || 0.25), d * 0.5, d * 0.5);
      x.frequency.setValueAtTime(o.down ? 2600 : 400, t); x.frequency.exponentialRampToValueAtTime(o.down ? 300 : 2400, t + d);
      n.connect(x); x.connect(ga); ga.connect(g.sfx);
    },
    coin(c, g, t){                                        // Münze klingt
      const f = rnd(1900, 2600); [[1, 0.09], [2.4, 0.05], [3.9, 0.025]].forEach(([r, a]) => { const og = decayEnv(c, t, 0.001, a, 0.22); osc(c, 'sine', f * r, t, t + 0.4).connect(og); og.connect(g.sfx); });
    },
    socket(c, g, t, o = {}){                              // Gem rastet ein: Klick + Glocke
      const n = noiseSrc(c, t, t + 0.05), x = hp(c, 3000), ng = decayEnv(c, t, 0.001, 0.25, 0.025); n.connect(x); x.connect(ng); ng.connect(g.sfx);
      const k0 = osc(c, 'square', 900, t, t + 0.04), kg = decayEnv(c, t, 0.001, 0.05, 0.03); k0.connect(kg); kg.connect(g.sfx);
      [84, 91, 96].forEach((m, k) => { const tt = t + 0.08 + k * 0.07, og = decayEnv(c, tt, 0.002, 0.09, 0.9); osc(c, 'sine', hz(m), tt, tt + 1.2).connect(og); og.connect(g.sfx); og.connect(g.sfxRev); });
    },
    shine(c, g, t){                                       // Glanz über seltener Karte
      for(let i = 0; i < 8; i++){ const tt = t + i * 0.035, og = decayEnv(c, tt, 0.002, 0.045, 0.35); osc(c, 'sine', hz(86 + i * 2 + (i % 2) * 3), tt, tt + 0.5).connect(og); og.connect(g.sfx); og.connect(g.sfxRev); }
    },
    bump(c, g, t){                                        // Buff steigt
      const o = osc(c, 'sine', 520, t, t + 0.2); o.frequency.exponentialRampToValueAtTime(1100, t + 0.09);
      const og = decayEnv(c, t, 0.003, 0.12, 0.14); o.connect(og); og.connect(g.sfx);
    },
    swirl(c, g, t, o = {}){                               // Gems wirbeln zusammen (ansteigend)
      const d = o.d || 0.8, n = noiseSrc(c, t, t + d), x = bp(c, 300, 3), ga = gainEnv(c, t, d * 0.8, 0.16, d * 0.85, 0.12);
      x.frequency.setValueAtTime(300, t); x.frequency.exponentialRampToValueAtTime(3500, t + d); n.connect(x); x.connect(ga); ga.connect(g.sfx);
      const s = osc(c, 'triangle', hz(60), t, t + d), sg = gainEnv(c, t, d * 0.7, 0.08, d * 0.8, 0.1); s.frequency.exponentialRampToValueAtTime(hz(84), t + d); s.connect(sg); sg.connect(g.sfx); sg.connect(g.sfxRev);
    },
    fuse(c, g, t){                                        // Verschmelzen: Wumms + leuchtender Akkord
      const b = osc(c, 'sine', 90, t, t + 0.6); b.frequency.exponentialRampToValueAtTime(40, t + 0.3); const bg = decayEnv(c, t, 0.003, 0.42, 0.35); b.connect(bg); bg.connect(g.sfx);
      const n = noiseSrc(c, t, t + 0.4), nx = lp(c, 2500), ng = decayEnv(c, t, 0.001, 0.24, 0.2); n.connect(nx); nx.connect(ng); ng.connect(g.sfx); ng.connect(g.sfxRev);
      [72, 76, 79, 83, 88].forEach((m, k) => { const og = gainEnv(c, t, 0.03, 0.06, 0.3, 1.3); osc(c, k % 2 ? 'sine' : 'triangle', hz(m), t, t + 2).connect(og); og.connect(g.sfx); og.connect(g.sfxRev); });
    },
    poof(c, g, t){                                        // Karte löst sich in Rauch auf
      const n = noiseSrc(c, t, t + 1.3), x = lp(c, 3000), ga = gainEnv(c, t, 0.08, 0.32, 0.25, 0.9);
      x.frequency.setValueAtTime(3500, t); x.frequency.exponentialRampToValueAtTime(400, t + 1.1); n.connect(x); x.connect(ga); ga.connect(g.sfx); ga.connect(g.sfxRev);
      for(let i = 0; i < 10; i++){ const tt = t + 0.15 + Math.random() * 0.7, cg = decayEnv(c, tt, 0.001, 0.06, 0.02); const cn = noiseSrc(c, tt, tt + 0.03), cx = bp(c, rnd(2000, 5000), 3); cn.connect(cx); cx.connect(cg); cg.connect(g.sfx); }
      const o = osc(c, 'sine', 300, t, t + 0.5); o.frequency.exponentialRampToValueAtTime(90, t + 0.45); const og = decayEnv(c, t, 0.01, 0.12, 0.4); o.connect(og); og.connect(g.sfx);
    },
    reveal(c, g, t){                                      // Schatz erscheint (Waffenkammer)
      const s = osc(c, 'triangle', hz(67), t, t + 0.3), sg = gainEnv(c, t, 0.2, 0.06, 0.22, 0.08); s.frequency.exponentialRampToValueAtTime(hz(79), t + 0.25); s.connect(sg); sg.connect(g.sfx);
      [79, 83, 86, 91].forEach((m, k) => { const tt = t + 0.25 + k * 0.06, og = decayEnv(c, tt, 0.002, 0.08, 0.9); osc(c, 'sine', hz(m), tt, tt + 1.1).connect(og); og.connect(g.sfx); og.connect(g.sfxRev); });
    },
    win(c, g, t){                                         // kleine Fanfare
      [[60, 0], [64, 0.14], [67, 0.28], [72, 0.42]].forEach(([m, d]) => { const og = gainEnv(c, t + d, 0.01, 0.14, d === 0.42 ? 0.6 : 0.1, d === 0.42 ? 1.4 : 0.2);
        [0, 7].forEach(dt => osc(c, 'sawtooth', hz(m + 12) * (1 + dt / 1200), t + d, t + d + 2.2).connect(og)); const lx = lp(c, 2200); og.connect(lx); lx.connect(g.sfx); lx.connect(g.sfxRev); });
      [84, 88, 91, 96].forEach((m, k) => { const tt = t + 0.5 + k * 0.08, og = decayEnv(c, tt, 0.002, 0.07, 1.2); osc(c, 'sine', hz(m), tt, tt + 1.4).connect(og); og.connect(g.sfx); og.connect(g.sfxRev); });
    },
    defeat(c, g, t){                                      // dunkler, absteigender Klang
      [[50, 0.07], [53, 0.05], [57, 0.04]].forEach(([m, a]) => { const o = osc(c, 'sawtooth', hz(m), t, t + 2.6), x = lp(c, 700), og = gainEnv(c, t, 0.4, a, 1.2, 1.2);
        o.frequency.exponentialRampToValueAtTime(hz(m - 5), t + 2.2); o.connect(x); x.connect(og); og.connect(g.sfx); og.connect(g.sfxRev); });
      const b = osc(c, 'sine', 65, t, t + 2.5), bg = gainEnv(c, t, 0.3, 0.16, 1.2, 1.1); b.frequency.exponentialRampToValueAtTime(40, t + 2.3); b.connect(bg); bg.connect(g.sfx);
    },
"""
rep("    },\n  };\n  let lastHitT = 0;", "    }," + SFXJS + "  };\n  let lastHitT = 0;")
rep("    if(kind === 'hit'){ if(t - lastHitT < 0.045) return; lastHitT = t; }", "    if(kind === 'hit'){ if(t - lastHitT < 0.045) return; lastHitT = t; }\n    if(kind === 'coin'){ if(t - (last.coinT || 0) < 0.04) return; last.coinT = t; }")
# Follow-up-Karten erben die Gems (und Rune) der auslösenden Karte, soweit sie passen (28.11.)
rep("function addTempCard(h, key, n = 1, follow = false, bonus = null, up = false, foil = false){",
r"""function fuGems(h, src, key){                                         // Gems der Quellkarte, die in die Follow-up-Karte passen
  if(!h || !src || !((src.gems || []).length || src.rune)) return {gems:[]};
  const tc = {id:'fu-test-' + key, key, gems:[]}; h.hand.push(tc);
  try {
    for(const g of src.gems || []) if(!canSocket(tc, g)) tc.gems.push({...g});
    if(src.rune && !canSocket(tc, src.rune)) tc.rune = {...src.rune};
  } finally { h.hand.splice(h.hand.indexOf(tc), 1); }
  return tc.rune ? {gems:tc.gems, rune:tc.rune} : {gems:tc.gems};
}
function addTempCard(h, key, n = 1, follow = false, bonus = null, up = false, foil = false, src = null){""")
rep("...(foil ? {foil:true} : {})});\n  floatText(h, `+${n} ${CARDS[key].name}", "...(foil ? {foil:true} : {}), ...(src ? fuGems(h, src, key) : {})});\n  floatText(h, `+${n} ${CARDS[key].name}")
rep("!!c.upgraded, !!c.foil);   // Follow up: Karte mit Vanish", "!!c.upgraded, isFoil(c), c);   // Follow up: Karte mit Vanish (erbt passende Gems)")
rep("pv.appendChild(makeCard(fu ? {...{id:'pv-' + made, key:made, gems:[]}, tmp:true, follow:true,", "pv.appendChild(makeCard(fu ? {...{id:'pv-' + made, key:made, gems:[]}, ...(c.gems && c.gems.length || c.rune ? fuGems(heroOfCard(c) || viewHero(), c, made) : {}), tmp:true, follow:true,")
