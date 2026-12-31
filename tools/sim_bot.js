// Balance-Bot (für tools/sim.js): spielt mit einfachen Heuristiken (Buffs/Skills zuerst, Block bei drohendem Schaden, beste Karte nach Seltenheit, Edelsteine einsetzen).
// Bot-Logik für den Paritätstest (die Godot-Version in tests/bot.gd ist identisch aufgebaut).
// Entscheidungen hängen NUR vom Spielzustand ab, nie vom Zufall.
var BOTSTATE = {stuck: {}};
function botNum(v){ return typeof v === 'number' ? Math.round(v * 1000) / 1000 : v; }
function botSortObj(o){ const r = {}; Object.keys(o || {}).sort().forEach(k => { const v = o[k]; if(typeof v === 'number' || typeof v === 'boolean') r[k] = botNum(v); }); return r; }
function botDigest(){
  const H = heroList().map(h => [h.id, h.hp, h.block, h.energy, h.dead ? 1 : 0, h.gold, h.hand.map(c => c.key + (c.tmp ? '*' : '')).join('|'),
    h.draw.length, h.discard.length, (h.vanished || []).length, h.deck.length, h.gems.length, botSortObj(h.status), h.spec || '', h.sanity ?? 30, h.corruption || 0]);
  const E = (S.enemies || []).map(e => [e.key, e.hp, e.maxHp, e.block, e.dead ? 1 : 0, botSortObj(e.status), e.intent ? (e.intent.name || '') : '', e.intent && e.intent.dmg ? e.intent.dmg : 0]);
  return JSON.stringify({p:S.phase, r:S.room || 0, t:S.round || 0, uid, H, E, m:(S.mapOpts || []).join(',')});
}
function botStep(specIdx){
  const ph = S.phase;
  if(ph === 'formation'){                                       // Wartebank -> erster freier Platz, dann bestätigen
    const o = S.formation.slice(), bench = S.party.filter(id => !o.includes(id));
    if(bench.length){ o[o.indexOf(null)] = bench[0]; return {t:'formation', h:S.party[0], order:o}; }
    return {t:'fready', h:S.party[0]};
  }
  if(ph === 'deeper') return {t:'deeper', h:S.party[0], go:true};      // nach dem Biom-Boss: weiter
  if(ph === 'finsanctum' && S.fin){                                    // Sanctum of the Last Hope (vor dem Endboss): alle Helden bereit melden (kein Upgrade/Shop, Bot bleibt einfach)
    const nr = S.party.find(id => S.heroes[id] && !(S.fin.ready || {})[S.roles[id]]); if(nr) return {t:'finready', h:nr};
  }
  if(ph === 'hero'){
    for(const h of heroList()){
      if(h.dead || h.turnDone) continue;
      if(h.sgEnc && typeof sgS === 'function'){ if(sgS(h).cheer >= h.sgEnc.cost && alive().length && (h.sgEnc.cost <= 3 || sgS(h).cheer >= 12)) return {t:'sgencore', h:h.id}; return {t:'sgencno', h:h.id}; }
      if(h.spec === 'melody' && typeof sgMelCanPick === 'function' && sgMelCanPick(h)){ const act = h.sgMel || [], L = living(); const m = (L.some(u => u.hp < u.maxHp * .6) && !act.includes('lament')) ? 'lament' : L.some(u => HERO_DEBUFF_KEYS.some(k => u.status[k])) && !act.includes('melancholy') ? 'melancholy' : !act.includes('drive') ? 'drive' : SG_MELS.find(x => !act.includes(x)); if(m) return {t:'sgmel', h:h.id, m}; }
      if(h.spec === 'melody' && heroList().some(x => x !== h && !x.dead && !x.turnDone && x.spec !== 'melody')) continue;   // Melody spielt zuletzt (Cheer kommt von den anderen)
      let bestA = null, bestS = -1e9;
      const inc = typeof incomingFor === 'function' ? incomingFor(h) : 0;
      for(let i = 0; i < h.hand.length; i++){
        const c = h.hand[i], d = (typeof cardD === 'function' ? cardD(c) : CARDS[c.key]), s = stats(c);
        if(d.unplayable || s.cost > h.energy || s.depthCost > (h.status.depth || 0) || lacksSanity(h, s) || (typeof noServant === "function" && noServant(h, s)) || (typeof axBlocked === "function" && axBlocked(h, s))) continue;
        if(BOTSTATE.stuck[c.id]) continue;
        let target = null, opt, target2, pickArr;
        if(needsTarget(s)){ const al = alive(); if(!al.length) continue; let best = al[0]; for(const e of al) if(e.hp < best.hp) best = e; if(typeof malActive === 'function'){ const mb = al.find(x => x.key === 'boss'); if(mb && malActive(mb).includes('fealty')) best = mb; } if(window.BOT_FOCUS){ const f = al.find(x => x.elk === window.BOT_FOCUS); if(f) best = f; } target = best.id; }   // Malgrath: bei Decree of Fealty nur den Koenig angreifen
        if(c.key === 'sf_masterwork') opt = (S.round % 2) ? 'def' : 'off';   // Soulforger V2: Masterwork waehlt das Gift (abwechselnd defensiv/offensiv)
        if(typeof sgBothCard === 'function' && CARDS[c.key].char === 'singer'){        // Singer: Ziele für Helden-/Choose-Karten, Melodie-Wahl
          const x = s.ax || {}, L = living(), low = L.slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0], strong = L.filter(u => u !== h).sort((a, b) => b.maxHp - a.maxHp)[0] || h;
          if(s.style === 'melody'){ const act = h.sgMel || []; opt = (L.some(u => u.hp < u.maxHp * .6) && !act.includes('lament')) ? 'lament' : !act.includes('drive') ? 'drive' : SG_MELS.find(m => !act.includes(m)); if(heroTargetable(d)) target = strong.id; }
          else if(d.choose){ const g = sgS(h); const diss = g.boo <= g.cheer; target = diss && alive().length ? alive()[0].id : strong.id; }
          else if(x.sgHeal || x.sgSonata || x.sgCleanse) target = low.id;
          else if(heroTargetable(d)) target = (x.sgSpotMove ? strong : x.sgDuett || x.sgRising ? strong : x.sgPower || x.sgPowerOther || x.sgCresc || x.sgEnergy || x.sgChange || x.sgDrawNext ? strong : low).id;
          if(x.sgMeet && sgS(h).cheer < 5) continue;
          if(x.drCleanVer && !((h.status.drAppl || 0) > 0)) continue;   // Clean Version: nur mit gezaehlten Debuffs
          if(x.c3 === 'pigs' || x.c3 === 'pism' || x.c3 === 'pipm'){ const bt = typeof C3H !== 'undefined' && C3H[x.c3] && C3H[x.c3].badTarget; const o = L.filter(u => u.spec !== 'popidol' && !(bt && bt(h, u, s))).sort((a, b) => b.maxHp - a.maxHp)[0]; if(!o) continue; target = o.id; }   // Pop Idol Support: Guest Spot / Star Maker nie auf die Idol
          if(x.c3 === 'pibr'){ const o = L.filter(u => (u.status.sgSpotT || 0) > 0).sort((a, b) => b.status.sgSpotT - a.status.sgSpotT)[0]; if(!o) continue; target = o.id; }
          if(x.c3 === 'piss'){ if(!L.some(u => (u.status.sgSpotT || 0) > 0)) continue; target = L.slice().sort((a, b) => b.maxHp - a.maxHp)[0].id; }
          if((x.sgMicDrop && sgS(h).boo < 4) || (x.sgCrowdSurf && sgS(h).cheer < 3) || (x.sgGrand && sgS(h).cheer < 10)) continue;
        }
        let recip = null;                                                               // Allgemein: Heil-/Block-/Buff-Karten mit Heldenziel gehen an den Bedürftigsten (ohne Ziel trifft die Karte nur den Spieler selbst)
        if(target == null && !needsTarget(s) && typeof heroTargetable === 'function' && heroTargetable(d) && CARDS[c.key].char !== 'singer' && h.spec !== 'rift' && !s.dmg){
          const L = living(); if(L.length > 1){
            const need = u => Math.max(0, (typeof incomingFor === 'function' ? incomingFor(u) : 0) - u.block);
            if(s.heal && !s.block){ const low = L.slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]; if(low.hp < low.maxHp) recip = low; }
            else if(s.block || d.type === 'block'){ const th = L.slice().sort((a, b) => need(b) - need(a) || a.hp / a.maxHp - b.hp / b.maxHp)[0]; recip = th; }
            else { const o = L.filter(u => u !== h).sort((a, b) => ((S.stats.run[b.id] || {}).dmg || 0) - ((S.stats.run[a.id] || {}).dmg || 0))[0]; if(o && (s.draw || s.energy || d.buff)) recip = o; }
            if(recip && recip !== h) target = recip.id; else recip = null;
          }
        }
        let calmSc = null;                                                              // Celestial: Quiet Vespers / Atonement (Wrath verlassen + Zähler zurücksetzen)
        if(h.spec === 'celestial' && h.m2 && (c.key === 'quietvespers' || c.key === 'atonement')){
          const M = h.m2, L = living(), low = L.slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
          if(c.key === 'quietvespers'){ if(!((M.wrath && L.some(u => u.hp < u.maxHp * .6)) || ((M.haloHeals || 0) === (M.haloThr || 3) - 1 && h.hand.some(q => q !== c && CARDS[q.key].heal)))) continue; target = low.id; calmSc = 70; }
          else { const eff = L.reduce((a, u) => a + Math.min(u.maxHp - u.hp, (s.ax.atone || 0) * (M.heals || 0)), 0); if(eff < 15 && !(M.wrath && eff > 0 && h.hand.length <= 1)) continue; calmSc = 75; }
        }
        { const H3 = s.ax && s.ax.c3 && typeof C3H !== 'undefined' && C3H[s.ax.c3];   // 08.12.: Spiel lehnt ungueltige Helden-Ziele ab (badTarget, z. B. Guest Spot auf Held im Spotlight) -> nicht endlos dieselbe Aktion schicken
          if(H3 && H3.badTarget){ const tg = target ? (S.heroes[target] || null) : null; if(H3.badTarget(h, tg, s)) continue; } }
        if(typeof malViolates === 'function' && malViolates(h, c, target)){                // Malgrath-Dekret: gehorchen, wenn hoechstens 1 Karte verloren geht (nach dem 1. Verstoss der Runde ist es egal)
          const mb = malBoss(); if(mb && !(mb.malViol || {})[h.id] && h.hand.filter(q => malViolates(h, q, target)).length <= 1) continue; }
        if(BOTSTATE.smart === false) return {t:'play', h:h.id, card:c.id, target, opt};
        let sc = 0;
        if(d.type === 'buff') sc = 100; else if(d.type === 'skill') sc = 60;
        else if(d.type === 'block') sc = recip ? ((typeof incomingFor === 'function' ? incomingFor(recip) : 0) > recip.block ? 85 : 15) : h.block < inc ? 85 : 15;
        else sc = 50 + (s.dmg || 0) * (s.hits || 1) * (s.aoe ? alive().length : 1);
        if(s.ax && s.ax.c3 === 'cull'){                                                 // Nightblade: Cull-Karten nur spielen, wenn die Schwelle nach dem Grundtreffer erreicht wird
          const x = s.ax, al = alive(), thr = x.c3n / 100, below = e => e && !e.dead && e.hp - s.dmg < thr * e.maxHp;
          if(x.c3k === 1){ const ok = al.filter(below).sort((a, b) => (a.boss ? 1 : 0) - (b.boss ? 1 : 0) || a.hp - b.hp)[0]; if(ok){ target = ok.id; sc = 130; } else sc = 35; }
          else if(x.c3k === 2){ const last = al[al.length - 1], n = al.filter(e => e !== last && below(e)).length; if(!below(last)) continue; sc = 100 + 15 * Math.min(2, n); }
          else { const nb = al.filter(e => !e.boss && below(e)).length, bb = al.some(e => e.boss && below(e)); if(!(nb >= 2 || bb || (nb >= 1 && inc >= h.hp))) continue; sc = 120 + 15 * nb; }
        }
        if(s.ax && s.ax.c3 === 'sfp' && d.type !== 'attack'){                              // Soulforger V2: Vorbereitungen/Gift-Erzeuger/Powers sind immer nuetzlich (wirken erst naechste Runde), nicht nur bei drohendem Schaden
          if(d.type === 'buff') sc = 100; else sc = Math.max(sc, 70);
          if(c.key === 'sf_quench' || c.key === 'sf_annealing'){ if(!heroList().some(u => (u.sfPrep || []).length)) sc = Math.min(sc, 40); }   // Temper braucht vorhandene Vorbereitungen
        }
        if(s.ax && s.ax.c3 === 'rbp' && d.rb){                                           // Runebinder: Imprint-Karten nur mit passenden Zielen, Vergaben vor den Angriffen (Auswahl: Spiel-Autopick)
          const K = d.rb.K, steps = K.pk ? K.pk(s.ax.rbV | 0) : [];
          if(K.sel || K.fit){ const vi0 = s.ax.rbV | 0; let ok = true; try { ok = (K.fit || K.sel)({h, c, vi:vi0, dry:true, taken:[]}).length > 0; } catch(e){} if(!ok && (d.type === 'skill' || d.type === 'buff') && !(s.draw > 0)) continue; if(ok && d.type === 'skill') sc = Math.max(sc, 72); }
          if(steps.length && !steps.every(p => p.f === 'dst' || (p.f === 'rewrite' ? true : rbCands(p, c).length))) { if(d.type === 'skill' || d.type === 'buff') continue; }
          else if(steps.length && (d.type === 'skill')) sc = Math.max(sc, 72);
          if(d.type === 'skill' && !steps.length && /^rb_(coiledglyph|hurriedscript|wakingglyphs|lightenedload|spreadingscript|rallyingglyph|runicrenewal|gatheredglyphs)$/.test(c.key)) sc = Math.max(sc, 70);
          if(c.key === 'rb_runicrenewal' && !h.hand.concat(h.discard).some(rbHas)) continue;
          if(c.key === 'rb_gatheredglyphs' && !h.discard.some(rbHas)) continue;
        }
        if(s.cost === 0) sc += 8;
        if(h.spec === 'deadeye'){                                                       // Deadeye: Cover auf den bedrohten Helden, Marks vor Crit/Detonate, Momentum-Spender erst mit genug Momentum, Fallen auf Angreifer
          const x = s.ax || {}, mom = h.status.momentum || 0, al = alive(), mk = e => e.status.mark || 0, atk = al.filter(e => e.intent && e.intent.dmg && !e.intentDone);
          const threat = {}; for(const e of atk){ try { for(const [u, f] of atkTargets(e, e.intent)) threat[u.id] = (threat[u.id] || 0) + e.intent.dmg * f; } catch(er){} }
          const hot = heroList().filter(u => !u.dead).sort((a, b) => (threat[b.id] || 0) - (threat[a.id] || 0) || (a.id === h.id ? 1 : 0) - (b.id === h.id ? 1 : 0))[0];
          const marked = al.filter(e => mk(e) >= 20).sort((a, b) => b.hp - a.hp)[0], anyCrit = h.hand.some(q => q !== c && stats(q).crit);
          if(x.cov || x.sg || x.covAll || x.sgAll || x.covSelf){ if(atk.length){ sc = Math.max(sc, 78); if((x.cov || x.sg) && heroTargetable(d) && hot) target = hot.id; } else sc = Math.min(sc, 25); }
          if(x.c3 === 'trap'){ const t = atk.slice().sort((a, b) => b.hp - a.hp)[0]; if(t && !(t.c3traps || []).some(q => q.k === x.c3trap)) { target = t.id; sc = Math.max(sc, 72); } else if(!x.c3all) sc = 20; }
          if(s.crit){ if(marked) { target = marked.id; sc += 40; } else sc -= 25; }
          if(s.detonate || s.detonateAll){ const tot = al.reduce((a, e) => a + mk(e), 0); if(tot < 15) sc = Math.min(sc, 20); else { const m = al.slice().sort((a, b) => mk(b) - mk(a))[0]; if(s.detonate) target = m.id; sc += 30; } }
          if((s.mark || s.markAll || x.lowMark || x.sc) && !al.every(e => mk(e) >= 20)){ sc += 28; if(s.mark && !s.aoe){ const t = al.filter(e => mk(e) < 20).sort((a, b) => mk(b) - mk(a))[0]; if(t) target = t.id; } }
          if(s.spendMomentum && mom < 4) sc = Math.min(sc, 15);
          if(s.cond && s.cond.if === 'momentum' && mom < s.cond.n) sc -= 15;
          if(x.c3 === 'rhythmhunt') { if(mom < 4) continue; sc = 95; }
          if(x.c3 === 'lockon'){ if(mom < 3 || !anyCrit || !marked) continue; sc = 125; }
          if(x.c3 === 'overdrive'){ if(mom > 3) continue; sc = 90; }
          if(x.c3 === 'verdict'){ const tot = heroList().reduce((a, u) => a + (u.status.deCover || 0), 0); if(tot < 20) continue; sc = 140; }
          if(x.c3 === 'ballista'){ if(mom < 4 || !(marked || h.status.deLock)) continue; if(marked) target = marked.id; sc = Math.max(sc, 90 + 8 * mom); }   // Ballista Shot: nur mit viel Momentum auf ein Crit-Ziel
          if(x.c3 === 'firedisc'){ if(mom < 4 || !atk.length) continue; sc = Math.max(sc, 70 + 5 * mom); }                               // Fire Discipline: bei Momentum 4+ und Gegnerangriffen
          if(x.c3 === 'bulwark' && !heroList().some(u => u.status.deCover)) sc = Math.min(sc, 20);
        }
        if(h.spec === 'elemental' && h.m2 && d.el){                                     // Elemental: alle 3 Elemente in einem Zug -> nächste Elementkarte doppelt (stärkste Karte dafür aufheben)
          const M = h.m2, els = M.els || {}, miss = ['fire', 'ice', 'light'].filter(e => !els[e]);
          if(M.dbl && !M.dblUsed) sc += 60 + (s.dmg || 0) * (s.hits || 1);
          else if(!M.dblUsed){ if(!els[d.el]) sc += 35; else if(miss.some(e => h.hand.some(q => q !== c && CARDS[q.key].el === e && stats(q).cost <= h.energy - s.cost))) sc -= 20; }
        }
        if(h.spec === 'acolyte'){                                                       // Acolyte: Sanity nicht auf 0 fallen lassen (Corrupted Mind = Zug und Energie weg)
          const san = typeof sanityOf === 'function' ? sanityOf(h) : (h.sanity ?? 30), drain = Math.floor((h.corruption || 0) / 10);
          if(s.sanity && san < 12 + drain) sc += 70;
          if(s.sanityCost && san - s.sanityCost <= drain + 2) continue;
        }
        if(h.spec === 'stormweaver' && s.ax && s.ax.c3 === 'sw'){                       // Stormweaver: Sparks im selben Zug verwerten, Zaehler-Karten vor den Sparks, Wolke aufbauen
          const x = s.ax, cl = h.status.swCloud || 0, sp = h.hand.filter(q => q.key === 'sparkarrow').length;
          if((x.swSC || x.swHQ) && sp > 0) sc = 120;
          if(x.swAF) { if(sp < 2) continue; sc = 110; }
          if(x.swSky && cl < 10) continue;
          if(x.swCall && cl < 8) continue;
          if(x.swSF && cl < 12) continue;
          if(x.swCS && cl < 6) continue;
          if(x.swSiphon && cl < x.swSiphon) continue;
          if(x.swCF && cl < 4) sc = Math.min(sc, 30);
        }
        if(h.spec === 'rift' && s.ax && s.ax.c3 === 'rf'){                              // Rift Architect: Portale vor Relay, Runen waehlen, Wormhole/Chalk mit Auswahl, Ally-Ziele
          const x = s.ax, L = living(), others = L.filter(u => u !== h), mom = h.status.momentum || 0;
          const fewest = (others.length ? others : L).slice().sort((a, b) => portalOf(a) - portalOf(b))[0], low = L.slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
          const strong = (others.length ? others : L).slice().sort((a, b) => b.maxHp - a.maxHp)[0];
          if(x.rfForge){ const o = rfForgeOpts(h, h.rfForgeN || 0, x.rfForge), want = ['rn_impact', 'rn_relay', 'rn_valor', 'rn_hinder', 'rn_twin', 'rn_wide', 'rn_mend', 'rn_focus', 'rn_shelter', 'rn_still'];
            const n = x.rfForgeN || 1; pickArr = []; for(let i = 0; i < n; i++){ const oo = rfForgeOpts(h, (h.rfForgeN || 0) + i, x.rfForge); pickArr.push(oo.slice().sort((p, q) => (rfOptSplit(q).lv || 0) - (rfOptSplit(p).lv || 0)).find(o => want.indexOf(rfOptSplit(o).k) >= 0 && want.indexOf(rfOptSplit(o).k) === Math.min(...oo.map(z => want.indexOf(rfOptSplit(z).k)).filter(i => i >= 0))) || oo[0]); } sc = 130; }
          if(x.rfChalk){ const el = rfChalkEl(h, c); if(!el.length) continue; const y = el.slice().sort((a, b) => stats(b).cost - stats(a).cost)[0]; pickArr = [y.id]; const oo = rfChalkOpts(h, y, x.rfChoose || 1); opt = oo[0]; sc = 110; }
          if(x.rfWorm){ const el = h.hand.filter(y => y !== c && rfCanGive(y, c) && stats(y).cost >= 2); if(!el.length || !others.length) continue; pickArr = [el.sort((a, b) => stats(b).cost - stats(a).cost)[0].id]; target = strong.id; sc = 90; }
          if(heroTargetable(d, c) && !x.rfWorm){ target = (x.rfPortal || x.rfFewest ? fewest : s.heal || x.rfCleanse ? low : strong).id; }
          if(x.rfPortal || x.rfPortalAll || x.rfFewest || x.rfBeacon) sc = Math.max(sc, 95);
          if(s.rfRelay && !(x.rfBeacon)){ const pl = others.filter(u => portalOf(u) > 0).length; sc = pl ? Math.max(sc, 90) : Math.min(sc, 20); }
          if(s.rfRn === 'impact' || s.rfRn === 'valor' || s.rfRn === 'hinder'){ if(mom < 3) sc -= 15; else sc += 25; }
          if(x.rfSing || x.rfHarm || x.rfKT || x.rfShard){ if(mom < 4) sc = Math.min(sc, 30); else sc += 25; }
          if(x.rfHorizon && !L.some(u => portalOf(u) > 0)) sc = Math.min(sc, 20);
          if(x.rfBreach && !L.some(u => u !== h && portalOf(u) > 0)) sc = Math.min(sc, 30);
          if(x.rfAnchor && !L.some(u => portalOf(u) > 0)) sc = Math.min(sc, 30);
        }
        if(h.spec === 'chainweaver' && typeof sbOn === 'function' && sbOn()){                // Chainweaver (15.12.): Partnerkarten sinnvoll, Abschluss-Karten spaet, Auswahl-Karten mit Wahl
          const dc = CARDS[c.key], md = dc && dc.cwPick, E = sbEdgesOf(c.id), resn = sbResonanceRaw(c.id) > 0;
          if(md){ const info = cwPickInfo(md, h, c).filter(o => o.ok);
            const val = o => { const q = stats(o.c); return (q.dmg || 0) * (q.hits || 1) + (q.block || 0) + (q.heal || 0) * 1.5 + q.cost * 2; };
            if(md === 'union'){ const a0 = info.filter(o => o.h !== h || true).sort((p, q) => val(q) - val(p)); const A = a0[0], B = a0.find(o => o !== A && o.h !== A.h) || a0[1]; if(!A || !B || sbReg().manual[h.id] || (S.sb ? Object.values(S.sb.edges) : []).some(e => e.state !== 'broken' && ((e.a === A.c.id && e.b === B.c.id) || (e.a === B.c.id && e.b === A.c.id)))) continue; pickArr = [A.c.id, B.c.id]; sc = 55; }
            else if(md === 'pluck'){ const best = info.sort((p, q) => val(q) - val(p))[0]; if(!best) continue; pickArr = [best.c.id]; sc = 70; }
            else if(md === 'tighten'){ const best = info.sort((p, q) => val(q) - val(p))[0]; if(!best) continue; pickArr = [best.c.id]; sc = 50; }
            else { const best = info.filter(o => stats(o.c).cost > 0).sort((p, q) => stats(q.c).cost - stats(p.c).cost)[0]; if(!best) continue; pickArr = [best.c.id]; sc = 65; } }
          else if(resn) sc += 45;                                                        // Resonating-Karte: Abschluss lohnt (Essence + Bonus)
          else if(E.some(e => e.state === 'open') && (s.dmg || s.block || s.heal)) sc += 8;   // Partner anspannen
          if(['cw_crossstitch', 'cw_balancedweave', 'cw_barbedknot', 'cw_loomofsouls'].includes(c.key)){                     // Link-Karten (15.12.): frueh in der Runde, solange Partner in den Haenden liegen; Barbed Knot/Loom nie ohne 2 gueltige Karten
            const n = cwCards().filter(o => o.c.id !== c.id && sbEdgesOf(o.c.id).length < 2).length;
            if((n < 2) && (c.key === 'cw_barbedknot' || c.key === 'cw_loomofsouls')) continue;
            if(n >= 2) sc += 25; }
          if(dc && dc.cwr && false) sc = 0;
        }
        if(c.key === 'sgchangemel' || c.key === 'sgcue') sc = 200;
        if(calmSc != null) sc = calmSc;
        if(sc > bestS){ bestS = sc; bestA = {t:'play', h:h.id, card:c.id, target, opt, pick:pickArr}; }
      }
      if(bestA) return bestA;
      { const w = typeof sbOn === 'function' && sbOn() ? heroList().find(x => !x.dead && x.spec === 'chainweaver' && cwEssence(x) > 0) : null;     // Chainweaver: Soul Mends vor dem Rundenende (Berserker unter 25 % nicht heilen)
        if(w){ const L = living().filter(u => !(u.spec === 'barbarian' && u.hp < u.maxHp * .25)), t = (L.length ? L : living()).slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]; if(t) return {t:'cwmend', h:w.id, target:t.id}; } }
      return {t:'end', h:h.id};
    }
    return null;
  }
  if(ph === 'post'){
    for(const id of S.party){
      const p = S.post[id]; if(!p || p.ready) continue;
      if(p.kind === 'reward' && !p.picked){ const R = ['common','uncommon','rare','epic','legendary']; const cs = (p.cards || []).slice().sort((x, y) => R.indexOf(CARDS[y].rarity) - R.indexOf(CARDS[x].rarity)); return {t:'pick', h:id, key:cs[0] || null}; }
      { const h = S.heroes[id]; for(const g of h.gems){ const cs = h.deck.filter(c => !canSocket(c, g)).sort((x, y) => slotsOf(CARDS[y.key].rarity) - slotsOf(CARDS[x.key].rarity)); if(cs.length) return {t:'socket', h:id, card:cs[0].id, gem:g.id}; } }
      if(p.kind === 'camp' && !p.restDone && !p.campDone) return {t:'rest', h:id};
      if(p.kind === 'camp' && !p.campDone) return {t:'campdone', h:id};
      return {t:'ready', h:id};
    }
    return null;
  }
  if(ph === 'biome') return {t:'biomego', h:S.party[0]};
  if(ph === 'map'){
    const low = living().some(h => h.hp < h.maxHp * 0.5) || heroList().some(h => h.dead);
    const pref = low ? ['camp','normal','shop','event','elite','boss'] : ['normal','event','shop','camp','elite','boss'];
    return {t:'room', type:pref.find(k => S.mapOpts.includes(k)) || S.mapOpts[0]};
  }
  if(ph === 'event') return botEvent();
  return null;
}
// Events: klickt sich wie ein Spieler durch die sichtbaren Knöpfe (alle Event-Typen, auch EV2 mit Abstimmung/Würfeln/Auswahl).
// Jeder Knopf höchstens 2×, Auswahl über einen festen Zähler (deterministisch), nach 40 Klicks wird das Event verlassen.
function botEvent(){
  const ev = S.event; if(BOTSTATE.ev !== ev){ BOTSTATE.ev = ev; BOTSTATE.evN = 0; BOTSTATE.evSeen = {}; }
  if(typeof EVLK !== 'undefined'){ EVLK.tryRelease(); if(EVLK.state() !== 'idle'){ BOTSTATE.evEl = null; return {t:'evclick', k:'wait'}; } }   // Event-Klicksperre (evlock.js) noch aktiv: warten statt Aktion verwerfen lassen (zaehlt nicht als Versuch)
  BOTSTATE.evN++; if(BOTSTATE.evN > 160) return null;
  if(ev && ev.type === 'buddy' && BOTSTATE.evN <= 30){                      // Buddy-Event: Würfeln, Held wählen (nicht Heiler/Singer), erste Modifikation
    if(ev.stage === 'roll') return {t:'ev', op:'buddyroll'};
    if(ev.stage === 'hero'){ const L = heroList().filter(x => !x.dead), pick = L.find(x => x.spec !== 'melody' && x.spec !== 'knockout') || L[0]; return {t:'ev', op:'buddyhero', h:pick.id}; }
    if(ev.stage === 'mods') return {t:'ev', op:'buddymod', h:ev.hero, i:0};
    return {t:'ev', op:'leave', h:S.party[0]};
  }
  if(BOTSTATE.evN > 120) return {t:'ev', op:'leave', h:S.party[BOTSTATE.evN % S.party.length]};                       // hängt fest → Lauf als "stuck" melden
  { const up = document.querySelector('#upPreview #uppYes'); if(up){ BOTSTATE.evEl = up; return {t:'evclick', k:'uppYes'}; } }   // Upgrade-Vorschau (Djinn Power, Schmiede …) liegt in #stage, nicht in roomScreen: bestätigen
  try { showEvent(); } catch(e){}
  const rs = typeof roomScreen !== 'undefined' ? roomScreen : document.body;
  const key = b => (b.id || '') + '|' + (b.textContent || '').trim().slice(0, 40) + '|' + JSON.stringify(Object.assign({}, b.dataset));
  const vis = b => !b.disabled && !b.closest('[disabled],.hidden') && b.getAttribute('aria-disabled') !== 'true';
  if(BOTSTATE.evN <= 40){
    const L = [...rs.querySelectorAll('button,[data-v],[data-i],[data-a],[data-g],.card')].filter(b => vis(b) && b.id !== 'evLeave' && !/^(leave|close|back|skip|menu|stats|inventory)/i.test((b.textContent || '').trim()) && (BOTSTATE.evSeen[key(b)] || 0) < 2);
    if(L.length){ const b = L[(BOTSTATE.evN * 7 + (S.room || 0)) % L.length]; BOTSTATE.evSeen[key(b)] = (BOTSTATE.evSeen[key(b)] || 0) + 1; BOTSTATE.evEl = b; return {t:'evclick', k:key(b)}; }
  }
  const lv = rs.querySelector('#evLeave'); if(lv && vis(lv)){ BOTSTATE.evEl = lv; return {t:'evclick', k:'leave'}; }
  return {t:'ev', op:'leave', h:S.party[BOTSTATE.evN % S.party.length]};
}
function botApply(a){
  if(a.t === 'evclick'){ BOTSTATE.last = null; const b = BOTSTATE.evEl; BOTSTATE.evEl = null; if(b && b.isConnected) b.click(); return; }
  if(a.t === 'play'){
    const h = S.heroes[a.h]; const before = h.energy + ':' + h.hand.length;
    BOTSTATE.last = {id:a.card, h:a.h, before};
  } else BOTSTATE.last = null;
  if(a.t === 'play'){ const hs = (BOTSTATE.hs = BOTSTATE.hs || {})[a.h] = (BOTSTATE.hs || {})[a.h] || {plays:0, st:{}}; hs.plays++; }
  if(a.t === 'play' && a.pick && S.heroes[a.h] && S.heroes[a.h].spec === 'chainweaver'){ const q = S.heroes[a.h].hand.find(x => x.id === a.card); if(q && CARDS[q.key] && CARDS[q.key].cwPick) a = {...a, cwp:a.pick}; }   // Chainweaver: Auswahl als cwp
  dispatch(a);
}
// nach der Aktion prüfen, ob eine Karte nicht spielbar war (dann nicht nochmal versuchen)
const _botDigest = botDigest;
botDigest = function(){
  try { if(typeof heroList === 'function' && S.heroes){ BOTSTATE.hs = BOTSTATE.hs || {}; for(const h of heroList()){ const hs = BOTSTATE.hs[h.id] = BOTSTATE.hs[h.id] || {plays:0, st:{}}; const mx = (k, v) => { if(typeof v === 'number' && v > (hs.st[k] || 0)) hs.st[k] = v; }; mx('_links', typeof activeLinks === 'function' ? activeLinks() : 0); mx('_corr', h.corruption); mx('_servants', (h.servants || []).length); mx('_imprinted', (h.hand || []).filter(q => q.imprints && q.imprints.length).length); for(const k in h.status){ const v = h.status[k]; if(typeof v === 'number' && v > (hs.st[k] || 0)) hs.st[k] = v; } } } } catch(e){}   // Messung: höchster Wert je Status (zeigt, ob die Mechanik aufgebaut wird)
  try { if((S.enemies || []).length){ const H = (BOTSTATE.heal = BOTSTATE.heal || {total:0, attributed:0, noActor:0, byActor:{}, camp:0}); const E = S.enemies; H.lastEn = {room:S.room, round:S.round || 0, n:E.length, hp:E.reduce((a, e) => a + (e.dead ? 0 : e.hp), 0), max:E.reduce((a, e) => a + e.maxHp, 0), names:E.map(e => e.name).join('+'), boss:E.some(e => e.boss)}; } } catch(x){}   // Messung: Gegner-Lebensanteil beim letzten Zustand (zeigt, wie nah ein Boss-Kampf war)
  const L = BOTSTATE.last;
  if(L){ const h = S.heroes[L.h]; if(h && h.energy + ':' + h.hand.length === L.before && h.hand.some(c => c.id === L.id)) BOTSTATE.stuck[L.id] = true; BOTSTATE.last = null; }
  return _botDigest();
};
// Messung: tatsächliche Heilung (HP-Differenz) gegen die Spielstatistik (S.stats.run.heal). Nicht zugeordnet = ohne S.actor (Statuswirkungen, Gegnerzug, Lager/Edelstein) oder falsche Seite.
const _botHeal = heal;
heal = function(t, amount){
  const b = t && t.hp, r = _botHeal.apply(this, arguments);
  try { if(!PREVIEW && t && t.hero){ const e = t.hp - b; if(e > 0){ const H = (BOTSTATE.heal = BOTSTATE.heal || {total:0, attributed:0, noActor:0, byActor:{}, camp:0}); H.total += e;
    if(S.actor && S.actor.hero){ H.attributed += e; H.byActor[S.actor.id] = (H.byActor[S.actor.id] || 0) + e; } else if(S.phase === 'post') H.camp += e; else H.noActor += e; } } } catch(x){}
  return r;
};
