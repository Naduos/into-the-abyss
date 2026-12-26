# 28.11.: weitere Soundeffekte (Heilen, Block, Gegner-Tod je Biom, Klicks, Shop, Lagerfeuer, Boss)
SFX2 = r"""
    heal(c, g, t){                                        // warmer Heilklang
      [[67, 0], [71, 0.06], [74, 0.12]].forEach(([m, d]) => { const og = gainEnv(c, t + d, 0.05, 0.06, 0.12, 0.6); const o = osc(c, 'sine', hz(m), t + d, t + d + 1); o.connect(og); og.connect(g.sfx); og.connect(g.sfxRev);
        const o2 = osc(c, 'triangle', hz(m + 12), t + d, t + d + 1), g2 = gainEnv(c, t + d, 0.05, 0.015, 0.1, 0.5); o2.connect(g2); g2.connect(g.sfx); });
    },
    block(c, g, t){                                       // Metallschild
      const p = rnd(0.95, 1.06);
      [[210, 0.1], [560, 0.055], [990, 0.025], [1480, 0.01]].forEach(([f, a]) => { const og = decayEnv(c, t, 0.001, a, rnd(0.16, 0.26));   /* tiefer: dumpferes Schild */ osc(c, 'sine', f * p, t, t + 0.5).connect(og); og.connect(g.sfx); og.connect(g.sfxRev); });
      const th = osc(c, 'sine', 120, t, t + 0.22), tg = decayEnv(c, t, 0.002, 0.2, 0.1); th.frequency.exponentialRampToValueAtTime(55, t + 0.09); th.connect(tg); tg.connect(g.sfx);
    },
    death(c, g, t, o = {}){                               // Gegner stirbt – je Biom
      const b = o.b || 'forest';
      if(b === 'night'){                                  // Knochen klappern
        for(let i = 0; i < 7; i++){ const tt = t + i * rnd(0.045, 0.08), f = rnd(700, 1400), og = decayEnv(c, tt, 0.001, 0.11, 0.05); const o1 = osc(c, 'triangle', f, tt, tt + 0.08); o1.frequency.exponentialRampToValueAtTime(f * 0.6, tt + 0.05); o1.connect(og); og.connect(g.sfx);
          const n = noiseSrc(c, tt, tt + 0.04), nx = bp(c, rnd(2500, 4000), 3), ng = decayEnv(c, tt, 0.001, 0.08, 0.02); n.connect(nx); nx.connect(ng); ng.connect(g.sfx); }
      } else if(b === 'mountain'){                        // Stein bricht
        const n = noiseSrc(c, t, t + 0.8), x = lp(c, 1400), ng = decayEnv(c, t, 0.002, 0.45, 0.35); n.connect(x); x.connect(ng); ng.connect(g.sfx); ng.connect(g.sfxRev);
        const th = osc(c, 'sine', 90, t, t + 0.5), tg = decayEnv(c, t, 0.002, 0.4, 0.25); th.frequency.exponentialRampToValueAtTime(35, t + 0.3); th.connect(tg); tg.connect(g.sfx);
        for(let i = 0; i < 8; i++){ const tt = t + 0.08 + Math.random() * 0.5, cg = decayEnv(c, tt, 0.001, 0.1, 0.04), cn = noiseSrc(c, tt, tt + 0.06), cx = bp(c, rnd(600, 1800), 2); cn.connect(cx); cx.connect(cg); cg.connect(g.sfx); }
      } else if(b === 'desert'){                          // Sand rieselt
        const n = noiseSrc(c, t, t + 1.3), x = hp(c, 2500), ga = gainEnv(c, t, 0.08, 0.1, 0.4, 0.8); x.frequency.setValueAtTime(4500, t); x.frequency.exponentialRampToValueAtTime(1500, t + 1.2); n.connect(x); x.connect(ga); ga.connect(g.sfx);
        for(let i = 0; i < 18; i++){ const tt = t + Math.random() * 1, cg = decayEnv(c, tt, 0.001, 0.03, 0.015), cn = noiseSrc(c, tt, tt + 0.02), cx = hp(c, 5000); cn.connect(cx); cx.connect(cg); cg.connect(g.sfx); }
      } else {                                            // Wald: Holz knackt, Blätter rascheln
        const n = noiseSrc(c, t, t + 0.12), x = bp(c, 900, 2), ng = decayEnv(c, t, 0.001, 0.4, 0.07); n.connect(x); x.connect(ng); ng.connect(g.sfx);
        const o1 = osc(c, 'triangle', 220, t, t + 0.2), og = decayEnv(c, t, 0.001, 0.15, 0.1); o1.frequency.exponentialRampToValueAtTime(90, t + 0.1); o1.connect(og); og.connect(g.sfx);
        const r = noiseSrc(c, t + 0.05, t + 1), rx = bp(c, 3500, 0.8), rg = gainEnv(c, t + 0.05, 0.15, 0.12, 0.25, 0.5); r.connect(rx); rx.connect(rg); rg.connect(g.sfx);
      }
      const sg = decayEnv(c, t, 0.01, 0.05, 0.8), so = osc(c, 'sine', hz(rnd(55, 60)), t, t + 1); so.frequency.exponentialRampToValueAtTime(hz(43), t + 0.8); so.connect(sg); sg.connect(g.sfx); sg.connect(g.sfxRev);
    },
    click(c, g, t){                                       // dezenter Knopfklick
      const o = osc(c, 'sine', 1800, t, t + 0.04), og = decayEnv(c, t, 0.001, 0.05, 0.025); o.frequency.exponentialRampToValueAtTime(900, t + 0.03); o.connect(og); og.connect(g.sfx);
      const n = noiseSrc(c, t, t + 0.02), nx = hp(c, 4000), ng = decayEnv(c, t, 0.001, 0.04, 0.01); n.connect(nx); nx.connect(ng); ng.connect(g.sfx);
    },
    shoptone(c, g, t, n, d0, gap){                        // Laden: gedaempfte Muenzen (Tiefpass, keine hellen Klingeltoene)
      const x = lp(c, 2300); x.connect(g.sfx); x.connect(g.sfxRev);
      for(let i = 0; i < n; i++){ const q = t + d0 + i * gap, b = [980, 1110, 1040, 1240, 1170][i % 5]; [[1, .075], [1.52, .035]].forEach(([r, a]) => { const og = decayEnv(c, q, 0.002, a, 0.11); osc(c, 'triangle', b * r, q, q + 0.2).connect(og); og.connect(x); }); }
    },
    register(c, g, t){                                    // Kauf im Laden: Ware vom Brett, Muenzen in die Hand, warmer Dank
      const n = noiseSrc(c, t, t + 0.2), nx = bp(c, 620, 0.9), ng = gainEnv(c, t, 0.02, 0.14, 0.05, 0.12); n.connect(nx); nx.connect(ng); ng.connect(g.sfx);
      SFX.shoptone(c, g, t, 5, 0.42, 0.048);
      [[62, 0.6], [69, 0.68]].forEach(([m, d]) => { const og = decayEnv(c, t + d, 0.012, 0.06, 0.34); osc(c, 'triangle', hz(m), t + d, t + d + 0.45).connect(og); og.connect(g.sfx); og.connect(g.sfxRev); });
    },
    shopsell(c, g, t){                                    // Verkauf im Laden: Edelstein in die Hand, Muenzen zurueck
      const n = noiseSrc(c, t, t + 0.16), nx = bp(c, 760, 1), ng = gainEnv(c, t, 0.02, 0.1, 0.04, 0.09); n.connect(nx); nx.connect(ng); ng.connect(g.sfx);
      SFX.shoptone(c, g, t, 5, 0.66, 0.036);
      { const og = decayEnv(c, t + 0.42, 0.006, 0.07, 0.16); osc(c, 'triangle', hz(67), t + 0.42, t + 0.7).connect(og); og.connect(g.sfx); }
    },
    sell(c, g, t){ for(let i = 0; i < 7; i++) SFX.coin(c, g, t + i * rnd(0.035, 0.075)); },
    crackle(c, g, t){                                     // Lagerfeuer: Knacken
      const n = noiseSrc(c, t, t + 0.03), x = bp(c, rnd(1500, 4500), 2), ng = decayEnv(c, t, 0.001, rnd(0.25, 0.6), rnd(0.008, 0.025)); n.connect(x); x.connect(ng); ng.connect(g.sfx);
    },
    fire(c, g, t){                                        // Lagerfeuer: Rauschen (überlappend neu ausgelöst)
      const n = noiseSrc(c, t, t + 1.8), x = lp(c, 600), ga = gainEnv(c, t, 0.5, 0.09, 0.9, 0.5); n.connect(x); x.connect(ga); ga.connect(g.sfx);
    },
    campfire(c, g, t){                                    // Dauerklang am Feuer (26.12., Nutzer: vorher laestig): leises, dunkles Rauschen ohne Pumpen
      const n = noiseSrc(c, t, t + 4.4), x = lp(c, rnd(300, 420)), ga = gainEnv(c, t, 1.5, rnd(0.04, 0.055), 1.2, 1.5); n.connect(x); x.connect(ga); ga.connect(g.sfx);
    },
    campcrk(c, g, t){                                     // weiches, seltenes Knacken: tiefer und leiser als crackle
      const n = noiseSrc(c, t, t + 0.06), x = bp(c, rnd(600, 1500), 1.1), y = lp(c, 2200), ng = decayEnv(c, t, 0.003, rnd(0.05, 0.13), rnd(0.014, 0.034)); n.connect(x); x.connect(y); y.connect(ng); ng.connect(g.sfx);
    },
    rest(c, g, t){                                        // Rasten: sanfter Akkord
      [[55, 0.05], [62, 0.04], [67, 0.035], [71, 0.03], [74, 0.02]].forEach(([m, a], k) => { const og = gainEnv(c, t + k * 0.12, 0.5, a, 0.8, 1.4); const o = osc(c, 'sine', hz(m), t + k * 0.12, t + 3.2); o.connect(og); og.connect(g.sfx); og.connect(g.sfxRev); });
    },
    rumble(c, g, t){                                      // Boss-Raum: tiefes Grollen
      const n = noiseSrc(c, t, t + 3), x = lp(c, 140, 1.2), ga = gainEnv(c, t, 0.8, 0.45, 1.6, 1); n.connect(x); x.connect(ga); ga.connect(g.sfx);
      const o = osc(c, 'sine', 38, t, t + 3), og = gainEnv(c, t, 0.9, 0.3, 1.4, 1); o.frequency.linearRampToValueAtTime(30, t + 2.8); o.connect(og); og.connect(g.sfx);
    },
    roar(c, g, t){                                        // Boss-Phasenwechsel: Brüllen
      const o = osc(c, 'sawtooth', 120, t, t + 1.5), o2 = osc(c, 'sawtooth', 123, t, t + 1.5), x = lp(c, 900, 2), og = gainEnv(c, t, 0.12, 0.16, 0.7, 0.6);
      o.frequency.setValueAtTime(110, t); o.frequency.linearRampToValueAtTime(150, t + 0.3); o.frequency.exponentialRampToValueAtTime(70, t + 1.3); o2.frequency.setValueAtTime(113, t); o2.frequency.linearRampToValueAtTime(155, t + 0.3); o2.frequency.exponentialRampToValueAtTime(72, t + 1.3);
      const lfo = osc(c, 'sine', 18, t, t + 1.5), lg = c.createGain(); lg.gain.value = 12; lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
      x.frequency.setValueAtTime(400, t); x.frequency.linearRampToValueAtTime(1400, t + 0.3); x.frequency.exponentialRampToValueAtTime(350, t + 1.3);
      o.connect(x); o2.connect(x); x.connect(og); og.connect(g.sfx); og.connect(g.sfxRev);
      const n = noiseSrc(c, t, t + 1.4), nx = bp(c, 700, 0.9), ng = gainEnv(c, t, 0.1, 0.22, 0.6, 0.6); n.connect(nx); nx.connect(ng); ng.connect(g.sfx);
    },
"""
rep("  };\n  let lastHitT = 0;", SFX2 + "  };\n  let lastHitT = 0;")
rep("    if(kind === 'coin'){ if(t - (last.coinT || 0) < 0.04) return; last.coinT = t; }",
    "    if(kind === 'coin'){ if(t - (last.coinT || 0) < 0.04) return; last.coinT = t; }\n    if(kind === 'heal' || kind === 'block' || kind === 'click' || kind === 'death'){ if(t - (last[kind + 'T'] || 0) < (kind === 'click' ? 0.05 : 0.12)) return; last[kind + 'T'] = t; }")
S2 = lambda k, o='': "try { if(!PREVIEW) AUDIO.sfx('%s'%s); } catch(e){}" % (k, ', ' + o if o else '')
rep("function heal(t, amount){ if(amount <= 0 || t.dead) return;", "function heal(t, amount){ if(amount <= 0 || t.dead) return; if(inCombat() || S.phase === 'post') " + S2('heal'))
rep("  if(amount <= 0){ floatText(u, 'Brittle!', 'status-f'); return; }", "  if(amount <= 0){ floatText(u, 'Brittle!', 'status-f'); return; }\n  if(u.hero && inCombat()) " + S2('block'))
rep("  e.dead = true; e.intentDone = true; e.status = {}; e.frozen = false;", "  " + S2('death', '{b:S.biome}') + "\n  e.dead = true; e.intentDone = true; e.status = {}; e.frozen = false;")
rep("    e.phase++;", "    e.phase++; " + S2('roar'))
rep("async function startFight(kind){", "async function startFight(kind){\n  if(kind === 'boss') setTimeout(() => { " + S2('rumble') + " }, 150);")
rep("      h.gold -= item.price; item.sold = true;", "      h.gold -= item.price; item.sold = true; if(mine(h.id)) " + S2('register'))
rep("      h.gems = h.gems.filter(x => x !== g); h.gold += sellPrice(g);", "      h.gems = h.gems.filter(x => x !== g); h.gold += sellPrice(g); if(mine(h.id)) " + S2('shopsell'))
rep("$('#campRest').onclick = () => { if(chosen || busy()) return; dispatch({t:'rest', h:h.id}); };", "$('#campRest').onclick = () => { if(chosen || busy()) return; " + S2('rest') + " dispatch({t:'rest', h:h.id}); };")
# Knopf-Klicks und Lagerfeuer-Geräusch
rep("/* ---------- Kleine Animationen (28.11.) ---------- */", r"""/* ---------- Klicks auf Knöpfe/Türen, Lagerfeuer-Atmosphäre (28.11.) ---------- */
addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('button, .door, .campopt, .gxtab, .evx-opt, .ev2-obj.vote, .ar-item.can'); if(b && !b.disabled) try { AUDIO.sfx('click'); } catch(e){} }, true);
setInterval(() => {
  if(document.hidden || !S.runActive || S.phase !== 'post' || !S.post || !Object.values(S.post).some(p => p && p.kind === 'camp')) return;
  try { const k = (window.__campT = (window.__campT || 0) + 1); if(k % 9 === 1) AUDIO.sfx('campfire'); if(Math.random() < 0.2) setTimeout(() => AUDIO.sfx('campcrk'), Math.random() * 250); if(Math.random() < 0.05) for(const d of [60, 150, 270]) setTimeout(() => AUDIO.sfx('campcrk'), d + Math.random() * 50); } catch(e){}
}, 280);
/* ---------- Kleine Animationen (28.11.) ---------- */""")
# Hall der Soundeffekte über den Effekt-Regler (vorher lief er über den Musik-Bus)
rep("    const sfxRev = ctx.createGain(); sfxRev.gain.value = 0.25; sfxRev.connect(rev);",
    "    const sfxRev = ctx.createGain(); sfxRev.gain.value = 0.25; const rev2 = ctx.createConvolver(); rev2.buffer = impulse(ctx, 2.2, 2.6); const rev2Out = ctx.createGain(); rev2Out.gain.value = 0.55; sfxRev.connect(rev2); rev2.connect(rev2Out); rev2Out.connect(sfx);")
rep("    rumble(c, g, t){", r"""    rock(c, g, t, o = {}){                                // Stein schlägt auf
      const big = o.big ? 1.4 : 1, n = noiseSrc(c, t, t + 0.3), x = lp(c, rnd(900, 1600)), ng = decayEnv(c, t, 0.001, 0.3 * big, rnd(0.08, 0.14)); n.connect(x); x.connect(ng); ng.connect(g.sfx);
      const th = osc(c, 'sine', rnd(90, 130), t, t + 0.3), tg = decayEnv(c, t, 0.002, 0.3 * big, 0.12); th.frequency.exponentialRampToValueAtTime(40, t + 0.12); th.connect(tg); tg.connect(g.sfx);
      for(let i = 0; i < 3; i++){ const tt = t + 0.03 + Math.random() * 0.15, cg = decayEnv(c, tt, 0.001, 0.06, 0.03), cn = noiseSrc(c, tt, tt + 0.05), cx = bp(c, rnd(1200, 2600), 2); cn.connect(cx); cx.connect(cg); cg.connect(g.sfx); }
    },
    rumble(c, g, t){""")
rep("    rumble(c, g, t){", r"""    drip(c, g, t){                                        // Bluttropfen
      const f = rnd(900, 1400), o = osc(c, 'sine', f, t, t + 0.12), og = decayEnv(c, t, 0.002, 0.08, 0.07); o.frequency.exponentialRampToValueAtTime(f * 2.2, t + 0.05); o.connect(og); og.connect(g.sfx); og.connect(g.sfxRev);
    },
    heartbeat(c, g, t){                                   // dumpfer Herzschlag
      [0, 0.22].forEach((d, i) => { const o = osc(c, 'sine', i ? 55 : 62, t + d, t + d + 0.3), og = decayEnv(c, t + d, 0.005, i ? 0.35 : 0.45, 0.16); o.frequency.exponentialRampToValueAtTime(38, t + d + 0.15); o.connect(og); og.connect(g.sfx); });
    },
    rumble(c, g, t){""")
rep("    rumble(c, g, t){", r"""    vine(c, g, t){                                        // Ranken knirschen, Dornen stechen
      const n = noiseSrc(c, t, t + 0.6), x = bp(c, 1200, 4), ga = gainEnv(c, t, 0.1, 0.12, 0.3, 0.2); x.frequency.setValueAtTime(700, t); x.frequency.linearRampToValueAtTime(1800, t + 0.5); n.connect(x); x.connect(ga); ga.connect(g.sfx);
      for(let i = 0; i < 4; i++){ const tt = t + 0.1 + i * 0.12, og = decayEnv(c, tt, 0.001, 0.07, 0.04); const o = osc(c, 'square', rnd(1800, 2600), tt, tt + 0.05); o.connect(og); og.connect(g.sfx); }
    },
    snow(c, g, t){                                        // Schnee rutscht
      const n = noiseSrc(c, t, t + 0.9), x = lp(c, 1800), ga = gainEnv(c, t, 0.1, 0.25, 0.4, 0.35); x.frequency.setValueAtTime(2400, t); x.frequency.exponentialRampToValueAtTime(500, t + 0.8); n.connect(x); x.connect(ga); ga.connect(g.sfx); ga.connect(g.sfxRev);
      const o = osc(c, 'sine', 80, t, t + 0.6), og = decayEnv(c, t + 0.05, 0.02, 0.18, 0.3); o.connect(og); og.connect(g.sfx);
    },
    blade(c, g, t){                                       // Klingen schnellen hervor
      const n = noiseSrc(c, t, t + 0.25), x = bp(c, 3000, 2), ga = gainEnv(c, t, 0.04, 0.2, 0.05, 0.12); x.frequency.setValueAtTime(1500, t); x.frequency.exponentialRampToValueAtTime(6000, t + 0.12); n.connect(x); x.connect(ga); ga.connect(g.sfx);
      [[2100, 0.06], [3300, 0.04], [5200, 0.025]].forEach(([f, a]) => { const og = decayEnv(c, t + 0.1, 0.001, a, 0.35); osc(c, 'sine', f, t + 0.1, t + 0.6).connect(og); og.connect(g.sfx); og.connect(g.sfxRev); });
    },
    sandfx(c, g, t){ SFX.death(c, g, t, {b:'desert'}); },
    smoke(c, g, t){                                       // Djinn-Rauch
      const n = noiseSrc(c, t, t + 0.9), x = bp(c, 600, 1.5), ga = gainEnv(c, t, 0.25, 0.18, 0.3, 0.35); x.frequency.setValueAtTime(400, t); x.frequency.exponentialRampToValueAtTime(1600, t + 0.8); n.connect(x); x.connect(ga); ga.connect(g.sfx);
      [79, 83, 88].forEach((m, k) => { const tt = t + 0.1 + k * 0.1, og = decayEnv(c, tt, 0.01, 0.04, 0.6); const o = osc(c, 'sine', hz(m), tt, tt + 0.8); o.frequency.linearRampToValueAtTime(hz(m) * 0.94, tt + 0.7); o.connect(og); og.connect(g.sfx); og.connect(g.sfxRev); });
    },
    crack(c, g, t){                                       // etwas bricht ab (max HP)
      const n = noiseSrc(c, t, t + 0.15), x = hp(c, 1200), ng = decayEnv(c, t, 0.001, 0.4, 0.06); n.connect(x); x.connect(ng); ng.connect(g.sfx);
      const o = osc(c, 'triangle', 420, t, t + 0.3), og = decayEnv(c, t, 0.001, 0.15, 0.15); o.frequency.exponentialRampToValueAtTime(110, t + 0.2); o.connect(og); og.connect(g.sfx);
      const th = osc(c, 'sine', 90, t + 0.35, t + 0.6), tg = decayEnv(c, t + 0.35, 0.002, 0.2, 0.1); th.connect(tg); tg.connect(g.sfx);
    },
    coinloss(c, g, t){ for(let i = 0; i < 6; i++){ const tt = t + i * 0.07, f = 2400 - i * 220; [[1, 0.07], [2.4, 0.03]].forEach(([r, a]) => { const og = decayEnv(c, tt, 0.001, a, 0.18); osc(c, 'sine', f * r, tt, tt + 0.3).connect(og); og.connect(g.sfx); }); } },
    curse(c, g, t){                                       // Fluch / Hex
      [[49, 0.06], [52, 0.05], [55, 0.04], [58, 0.035]].forEach(([m, a]) => { const o = osc(c, 'sawtooth', hz(m), t, t + 1.3), x = lp(c, 900), og = gainEnv(c, t, 0.08, a, 0.5, 0.6); o.frequency.linearRampToValueAtTime(hz(m - 1), t + 1.1); o.connect(x); x.connect(og); og.connect(g.sfx); og.connect(g.sfxRev); });
      const n = noiseSrc(c, t, t + 0.8), nx = bp(c, 500, 2), ng = gainEnv(c, t, 0.05, 0.12, 0.2, 0.5); n.connect(nx); nx.connect(ng); ng.connect(g.sfx);
    },
    rumble(c, g, t){""")
