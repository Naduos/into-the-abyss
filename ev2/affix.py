# 29.11.: Biom-Affixe sichtbar machen: Affix-Symbol oben mittig, blinkt beim Auslösen, der Effekt fliegt als Kugel
# vom Symbol zu den Betroffenen (Burn, Weak, Witching, Overgrown, Block, Reinigung), Steinregen über allen, Restless Dead,
# Blood Moon, Sandstorm. Jede Affix-Auslösung steht in der Kampfhistorie; Drübermausen erklärt den Affix.

# --- Affix-Symbol oben mittig ---
rep(".gx-afx{position:absolute;", "#biomeLbl.biomeLbl{position:absolute;left:50%;top:0;transform:translateX(-50%);margin-top:8px;z-index:2}\n.gx-afx{position:absolute;")

# --- Bausteine ---
rep("function gxAffixFlash(label, col){", r"""const afxIc = () => { const el = $('#biomeLbl'); return el && (el.querySelector('.bl-affix') || el); };
function afxIconSvg(key){ const st = STATUS[key], sv = st && SVG[st.icon]; return sv || `<svg viewBox="0 0 20 20" width="18" height="18"><circle cx="10" cy="10" r="6" fill="currentColor"/></svg>`; }
let afxPulseT = 0;
function afxPulse(col, soft){                                         // Symbol leuchtet und blinkt kurz (soft: nur ein kleines Aufleuchten, gedrosselt)
  if(gxOff()) return; const ic = afxIc(); if(!ic) return;
  const now = performance.now(); if(soft && now - afxPulseT < 1500) return; afxPulseT = now;
  ic.animate(soft ? [{boxShadow:`0 0 0 0 ${col}`, filter:'brightness(1)'}, {boxShadow:`0 0 14px 3px ${col}`, filter:'brightness(1.5)', offset:.35}, {boxShadow:`0 0 0 0 ${col}`, filter:'brightness(1)'}]
                  : [{transform:'scale(1)', boxShadow:`0 0 0 0 ${col}`, filter:'brightness(1)'}, {transform:'scale(1.3)', boxShadow:`0 0 22px 6px ${col}`, filter:'brightness(1.8)', offset:.18}, {transform:'scale(1.05)', boxShadow:`0 0 6px 1px ${col}`, filter:'brightness(1.1)', offset:.36},
                     {transform:'scale(1.3)', boxShadow:`0 0 22px 6px ${col}`, filter:'brightness(1.8)', offset:.54}, {transform:'scale(1)', boxShadow:`0 0 0 0 ${col}`, filter:'brightness(1)'}], {duration:soft ? 600 : 1100, easing:'ease-in-out'});
}
function afxFly(units, key, col, o = {}){                             // Kugel mit Status-Symbol fliegt im Bogen vom Affix-Symbol zum Ziel
  if(gxOff()) return 0; const ic = afxIc(); if(!ic) return 0;
  const r = ic.getBoundingClientRect(), x0 = r.left + r.width / 2, y0 = r.top + r.height / 2, dur = o.dur || 760, html = o.html || afxIconSvg(key);
  let last = 0;
  units.filter(u => u && u.el && u.el.isConnected).forEach((u, i) => {
    const sp = AX.sp(u).getBoundingClientRect(), x1 = sp.left + sp.width / 2, y1 = sp.top + sp.height * .42;
    const d = document.createElement('div'); d.className = 'afx-orb'; d.style.setProperty('--c', col); d.innerHTML = html; document.body.appendChild(d);
    const mx = x0 + (x1 - x0) * .5, my = Math.min(y0, y1) + 40 + (i % 3) * 18, dl = (o.delay || 0) + i * 55; last = Math.max(last, dl + dur);
    d.animate([{transform:`translate(${x0}px,${y0}px) translate(-50%,-50%) scale(.3)`, opacity:0},
               {transform:`translate(${x0 + (x1 - x0) * .08}px,${y0 + 22}px) translate(-50%,-50%) scale(1)`, opacity:1, offset:.16},
               {transform:`translate(${mx}px,${my}px) translate(-50%,-50%) scale(1.05)`, opacity:1, offset:.55},
               {transform:`translate(${x1}px,${y1}px) translate(-50%,-50%) scale(.9)`, opacity:1, offset:.9},
               {transform:`translate(${x1}px,${y1}px) translate(-50%,-50%) scale(1.5)`, opacity:0}], {duration:dur, delay:dl, easing:'cubic-bezier(.45,.05,.4,1)', fill:'both'});
    setTimeout(() => { d.remove(); if(u.el && u.el.isConnected){ AX.burst(u, col, 30, {n:6, dur:300}); AX.flash(u, col, {b:1.3, r:8, dur:360}); } }, dl + dur * .92);
  });
  return last;
}
function afxRocks(units){                                             // Steinregen: kleine Steine fallen auf jede Einheit, Staub beim Aufprall
  if(gxOff()) return 0;
  const rock = s => `<svg viewBox="-10 -10 20 20" width="${s}" height="${s}"><path d="M-7 -2 L-3 -7 L4 -6 L8 0 L5 6 L-4 7 L-8 3Z" fill="#7a6a5a" stroke="#2a2018" stroke-width="1.4"/><path d="M-3 -5 L3 -4" stroke="#b8a890" stroke-width="1.4" stroke-linecap="round"/></svg>`;
  units.filter(u => u && u.el && u.el.isConnected).forEach((u, j) => {
    for(let i = 0; i < 4; i++){
      const dx = (i - 1.5) * 18 + (Math.random() - .5) * 10, dl = j * 40 + i * 90 + Math.random() * 60, s = 12 + Math.random() * 8, rot = (Math.random() - .5) * 400;
      AX.icon(u, rock(s), [{transform:`translate(0,-150px) rotate(0deg)`, opacity:0}, {transform:`translate(0,-130px) rotate(${rot * .1}deg)`, opacity:1, offset:.12}, {transform:`translate(0,0) rotate(${rot}deg)`, opacity:1, offset:.78, easing:'ease-out'}, {transform:`translate(${dx > 0 ? 8 : -8}px,-10px) rotate(${rot * 1.2}deg)`, opacity:0}], 560, {at:'top', dx, dy:10, delay:dl, z:28, ease:'cubic-bezier(.55,0,.9,.6)'});
      AX.sparks(u, ['#a89880', '#6a5a4a'], 3, {at:'top', dx, dy:14, dir:-Math.PI / 2, spread:2.4, dist:16, sz:8, shape:'dust', grow:true, delay:dl + 430, dur:500});
    }
    setTimeout(() => { if(u.el && u.el.isConnected) AX.knock(u, 0, {y:4, dur:160}); }, j * 40 + 420);
  });
  return 900;
}
function afxHist(key){ if(!AFFIXES[key]) return null; return histBegin({name:'Affix', hero:false}, `<span class="hafx" data-afx="${key}">${AFFIXES[key].name}</span>`); }
const AFX_COL = {naturesHealing:'#7dff9a', verdantBloom:'#7dff9a', overgrowth:'#8ad84a', bloodMoon:'#ff4a5a', restlessDead:'#b48cff', witchingHour:'#c58aff', stoneskin:'#7ab8ff', rockslide:'#c8a070', ironVeins:'#a8b8c8', scorchingSun:'#ff8a3a', sandstorm:'#e8c878', shiftingSands:'#e8c878'};
function gxAffixFlash(label, col){""")
rep("  ic.animate([{transform:'scale(1)', boxShadow:`0 0 0 0 ${col}`}, {transform:'scale(1.35)', boxShadow:`0 0 22px 6px ${col}`, offset:.3}, {transform:'scale(1)', boxShadow:`0 0 0 0 ${col}`}], {duration:900, easing:'ease-out'});",
    "  afxPulse(col);")
rep(".gx-afx{position:absolute;", r""".afx-orb{position:fixed;left:0;top:0;width:30px;height:30px;border-radius:50%;z-index:8500;pointer-events:none;display:grid;place-items:center;background:radial-gradient(circle,rgba(20,14,30,.9) 55%,transparent 72%);box-shadow:0 0 12px 2px var(--c),inset 0 0 6px var(--c);border:1.5px solid var(--c);color:var(--c)}
.afx-orb svg{width:18px!important;height:18px!important;filter:drop-shadow(0 0 3px var(--c))}
.hafx{color:#ffd88a;border-bottom:1px dotted #ffd88a;cursor:help}
.gx-afx{position:absolute;""")

# --- Auslöser ---
rep("""  if(S.affix === 'overgrowth'){
    const h = living().length ? pick(living()) : null, e = alive().length ? pick(alive()) : null;
    if(h) applyStatus(h, 'overgrown', 1); if(e) applyStatus(e, 'overgrown', 1);
  }""", """  if(S.affix === 'overgrowth'){
    const h = living().length ? pick(living()) : null, e = alive().length ? pick(alive()) : null;
    const he = afxHist('overgrowth'); try { gxAffixFlash('Overgrowth', AFX_COL.overgrowth); const w = afxFly([h, e], 'overgrown', AFX_COL.overgrowth); if(w) await sleep(w * .9); } catch(err){}
    if(h) applyStatus(h, 'overgrown', 1); if(e) applyStatus(e, 'overgrown', 1); histEnd(he);
  }""")
rep("""  if(A === 'naturesHealing' && S.round % AFX().cleanseEvery === 0){
    for(const u of all)""", """  if(A === 'naturesHealing' && S.round % AFX().cleanseEvery === 0){
    const he = afxHist(A), deb = all.filter(u => [...HERO_DEBUFF_KEYS, ...ENEMY_DEBUFFS, 'vulnerable'].some(k => u.status[k]));
    try { afxPulse(AFX_COL[A]); const w = afxFly(deb, null, AFX_COL[A], {html:'<svg viewBox="-10 -10 20 20" width="18" height="18"><path d="M0 -8 Q7 -4 5 4 Q2 8 0 8 Q-2 8 -5 4 Q-7 -4 0 -8Z" fill="#7dff9a"/><path d="M0 -6 V7" stroke="#2a6a3a" stroke-width="1.2"/></svg>'}); if(w) await sleep(w * .9); } catch(err){}
    for(const u of all)""")
rep("""    all.forEach(updateUnit); try { gxAffixFlash("Nature's Healing", '#7dff9a'); } catch(e){}
  }""", """    all.forEach(updateUnit); try { gxAffixFlash("Nature's Healing", '#7dff9a'); } catch(e){}
    histEnd(he);
  }""")
rep("""  if(A === 'witchingHour' && S.round % 4 === 0){ all.forEach(u => applyStatus(u, 'witching', 1)); try { gxAffixFlash('Witching Hour', '#c58aff'); } catch(e){} }
  if(A === 'stoneskin') all.forEach(u => gainBlock(u, AFX().stone));""",
"""  if(A === 'witchingHour' && S.round % 4 === 0){ const he = afxHist(A); try { gxAffixFlash('Witching Hour', '#c58aff'); const w = afxFly(all, 'witching', AFX_COL[A]); if(w) await sleep(w * .9); } catch(e){} all.forEach(u => applyStatus(u, 'witching', 1)); histEnd(he); }
  if(A === 'stoneskin'){ const he = afxHist(A); try { afxPulse(AFX_COL[A]); const w = afxFly(all, null, AFX_COL[A], {html:SVG.roleGuardIcon || '', dur:620}); if(w) await sleep(w * .85); } catch(e){} all.forEach(u => gainBlock(u, AFX().stone)); histEnd(he); }""")
rep("""    try { gxAffixFlash('Rockslide!', '#c8a070'); AUDIO.sfx('rock', {big:true}); } catch(e){} all.forEach(u => dealDamage(u, AFX().rock));""",
"""    const he = afxHist(A); try { gxAffixFlash('Rockslide!', '#c8a070'); AUDIO.sfx('rock', {big:true}); afxRocks(all); await sleep(480); } catch(e){} all.forEach(u => dealDamage(u, AFX().rock)); histEnd(he);""")
rep("""  if(A === 'scorchingSun') all.forEach(u => { u.status.burn = (u.status.burn || 0) + AFX().burn; updateUnit(u); });""",
"""  if(A === 'scorchingSun'){ const he = afxHist(A), tg = all.filter(u => !(u.hero && typeof S.hydraNow !== 'undefined' && S.hydraNow));   // Hydrated / Sun-Sick try { afxPulse(AFX_COL[A]); const w = afxFly(tg, 'burn', AFX_COL[A]); if(w) await sleep(w * .9); } catch(e){}
    tg.forEach(u => { const n = AFX().burn * (u.embrace ? 2 : 1); u.status.burn = (u.status.burn || 0) + n; histAdd(u, 'st:burn', n); updateUnit(u); }); histEnd(he); }""")
rep("""  if(A === 'shiftingSands'){ const h = living().length ? pick(living()) : null, e = alive().length ? pick(alive()) : null; if(h) applyStatus(h, 'weak', AFX().weak); if(e) applyStatus(e, 'weak', AFX().weak); }""",
"""  if(A === 'shiftingSands'){ const h = living().length ? pick(living()) : null, e = alive().length ? pick(alive()) : null; const he = afxHist(A);
    try { afxPulse(AFX_COL[A]); const w = afxFly([h, e], 'weak', AFX_COL[A]); if(w) await sleep(w * .9); } catch(err){}
    if(h) applyStatus(h, 'weak', AFX().weak); if(e) applyStatus(e, 'weak', AFX().weak); histEnd(he); }""")
# Restless Dead
rep("""    S.restless.enemy = true; e.hp = Math.max(1, Math.round(e.maxHp * AFX().rise / 100)); floatText(e, 'Rises again!', 'heal-f');""",
"""    S.restless.enemy = true; e.hp = Math.max(1, Math.round(e.maxHp * AFX().rise / 100)); floatText(e, 'Rises again!', 'heal-f');
    { const he = afxHist('restlessDead'); histNote(`${e.name} rises again with ${e.hp} HP`); histEnd(he); try { afxPulse(AFX_COL.restlessDead); afxFly([e], null, AFX_COL.restlessDead, {html:SVG.skullIcon || ''}); AX.sparks(e, ['#b48cff', '#e0d0ff'], 10, {at:'feet', dir:-Math.PI / 2, spread:1.4, dist:70, sz:5, grav:-20, delay:600, dur:900}); } catch(err){} }""")
# Blood Moon: Blutstropfen fliegt vom getroffenen Helden zum Gegner
rep("""if(S.affix === 'bloodMoon' && dmg > 0 && S.actor && !S.actor.dead && !S.actor.hero && t.hero){ const v = Math.floor(dmg * AFX().blood / 100); if(v) heal(S.actor, v); }""",
"""if(S.affix === 'bloodMoon' && dmg > 0 && S.actor && !S.actor.dead && !S.actor.hero && t.hero){ const v = Math.floor(dmg * AFX().blood / 100); if(v){ heal(S.actor, v); histNote(`<span class="hafx" data-afx="bloodMoon">Blood Moon</span>: ${S.actor.name} heals ${v}`); if(!gxOff()) try { afxPulse(AFX_COL.bloodMoon, true); const a = S.actor; AX.streak(t, a, '<i class="ax-dot" style="display:block;width:9px;height:9px;border-radius:50%;background:#ff3a4a;box-shadow:0 0 8px #ff3a4a"></i>', {h:6, dur:420, c:'#ff3a4a'}); } catch(err){} } }""")
# Sandstorm: Sandwirbel am Ziel
rep("""  if(S.affix === 'sandstorm' && amount > 0 && rng() < AFX().miss / 100){ floatText(t, 'Miss!', 'blk'); return -1; }""",
"""  if(S.affix === 'sandstorm' && amount > 0 && rng() < AFX().miss / 100){ floatText(t, 'Miss!', 'blk'); histNote(`<span class="hafx" data-afx="sandstorm">Sandstorm</span>: missed ${t.name || heroLabel(t.id)}`);
    if(!gxOff()) try { afxPulse(AFX_COL.sandstorm, true); AX.sparks(t, ['#e8c878', '#c8a050', '#f8e8b8'], 12, {dir:Math.PI, spread:1.2, dist:70, sz:9, shape:'dust', grow:true, dur:700}); } catch(err){}
    return -1; }""")
# Verdant Bloom / Iron Veins: kleines Aufleuchten des Symbols (gedrosselt)
rep("if(S.affix === 'verdantBloom') amount = Math.round(amount * (1 + AFX().heal / 100));", "if(S.affix === 'verdantBloom'){ amount = Math.round(amount * (1 + AFX().heal / 100)); if(!PREVIEW && !gxOff()) try { afxPulse(AFX_COL.verdantBloom, true); } catch(e){} }")
rep("  if(S.affix === 'ironVeins') amount = Math.round(amount * (1 + AFX().iron / 100));", "  if(S.affix === 'ironVeins'){ amount = Math.round(amount * (1 + AFX().iron / 100)); if(!PREVIEW && !gxOff()) try { afxPulse(AFX_COL.ironVeins, true); } catch(e){} }")

# Historie: Drübermausen über den Affix erklärt ihn
rep("  g.querySelectorAll('.hdmg[data-bd]').forEach(el => { const l = HIST_BD[+el.dataset.bd]; if(l) el._tipHtml = bdHTML(l); });",
    "  g.querySelectorAll('.hdmg[data-bd]').forEach(el => { const l = HIST_BD[+el.dataset.bd]; if(l) el._tipHtml = bdHTML(l); });\n  g.querySelectorAll('.hafx[data-afx]').forEach(el => { const A = AFFIXES[el.dataset.afx]; if(A) el._tipHtml = `<b>${A.name}</b>${A.desc}<div class=\"tpsub\">Biome affix</div>`; });")

# 06.12.: Nature's Healing halbierte Debuffs mehrfach (poison/burn/vulnerable/rust stehen in HERO_DEBUFF_KEYS UND ENEMY_DEBUFFS
# -> 29 Poison wurde zu 7, kleine Stapel waren sofort weg). Jetzt: jeder Schluessel nur einmal, Poison/Burn bauen normal ab.
rep("  if(A === 'naturesHealing' && S.round % AFX().cleanseEvery === 0){\n    const he = afxHist(A), deb = all.filter(u => [...HERO_DEBUFF_KEYS, ...ENEMY_DEBUFFS, 'vulnerable'].some(k => u.status[k]));",
    "  if(A === 'naturesHealing' && S.round % AFX().cleanseEvery === 0){\n    const nhKeys = [...new Set([...HERO_DEBUFF_KEYS, ...ENEMY_DEBUFFS, 'vulnerable'])].filter(k => k !== 'poison' && k !== 'burn');\n    const he = afxHist(A), deb = all.filter(u => nhKeys.some(k => u.status[k]));")
rep("    for(const u of all) for(const k of [...HERO_DEBUFF_KEYS, ...ENEMY_DEBUFFS, 'vulnerable']){ const v = u.status[k];",
    "    for(const u of all) for(const k of nhKeys){ const v = u.status[k];")
rep("round, half of all debuffs on heroes and enemies are cleansed.`",
    "round, half of all debuffs on heroes and enemies are cleansed. Poison and Burn are not affected.`")
