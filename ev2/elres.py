# Elemental Resonance neu (29.11. abends): zählt JEDE Elementkarte davor in diesem Zug (egal welches Element).
# Die nächste Elementkarte bekommt ihren Element-Bonus × Anzahl; Skills ohne Schaden/Ice wirken direkt aufs Ziel.
R("    els.forEach(e => { M.els[e] = 1; });", "    els.forEach(e => { M.els[e] = 1; }); M.elN = (M.elN || 0) + 1;   // Anzahl Elementkarten (Elemental Resonance)")
R("  if(d.el === 'fire' && s.dmg && M.fNext){ MX.fireDmg += M.fNext; M.fNext = 0; }",
  """  if(M.res && d.el){ const RS = M.res; M.res = null;                    // Elemental Resonance einlösen
    if(d.el === 'fire'){ if(s.dmg) MX.fireDmg += RS.f; else MX.resHit = {el:'fire', n:RS.f}; }
    if(d.el === 'ice'){ if(s.ice) s.ice += RS.i; else if(s.iceAll) s.iceAll += RS.i; else MX.resHit = {el:'ice', n:RS.i}; }
    if(d.el === 'light'){ if(s.dmg) s.hits += RS.l; else MX.resHit = {el:'light', n:RS.l}; }
    if(!PREVIEW) floatText(h, 'Resonance!', 'crit-f');
  }
  if(d.el === 'fire' && s.dmg && M.fNext){ MX.fireDmg += M.fNext; M.fNext = 0; }""")
R("""  if(x.resF || x.resI || x.resL){
    if(M.els && M.els.fire) M.fNext = (M.fNext || 0) + x.resF;
    if(M.els && M.els.ice) M.iNext = (M.iNext || 0) + x.resI;
    if(M.els && M.els.light) (M.lq = M.lq || []).push({hits:x.resL, cnt:1});
  }""", """  if(x.resF || x.resI || x.resL){
    const N = M.elN || 0;
    if(N){ M.res = M.res || {f:0, i:0, l:0}; M.res.f += x.resF * N; M.res.i += x.resI * N; M.res.l += x.resL * N; floatText(h, `Resonance ×${N}`, 'crit-f'); }
  }
  if(MX.resHit && !MX.resDone){ MX.resDone = 1;                         // Resonance auf einem Skill ohne Schaden/Ice: direkt aufs Ziel
    const RH = MX.resHit, live = alive(), t = tgt || (live.length ? live[Math.floor(rng() * live.length)] : null);
    if(t && RH.n > 0){
      if(RH.el === 'fire'){ dealDamage(t, t.status.scorch ? Math.round(RH.n * (1 + t.status.scorch / 100)) : RH.n); if(t.hp <= 0) killEnemy(t); }
      else if(RH.el === 'ice') applyStatus(t, 'ice', RH.n);
      else for(let i = 0; i < RH.n && !t.dead; i++){ if(i) await sleep(160); dealDamage(t, 3); if(t.hp <= 0) killEnemy(t); }
      await sleep(200);
    }
  }""")
R("M.ravenUsed = 0; M.fNext = 0; M.iNext = 0;", "M.ravenUsed = 0; M.fNext = 0; M.iNext = 0; M.elN = 0; M.res = null;")
R("""    txt:(s, x, b) => [`For each element you already played this turn: next Fire card ${m2v('+' + x.resF, '+' + b('resF'))} damage · next Ice card ${m2v('+' + x.resI, '+' + b('resI'))} Ice · next Lightning card ${m2v('+' + x.resL, '+' + b('resL'))} hit${x.resL > 1 ? 's' : ''}.`]},""",
  """    txt:(s, x, b) => [`For each elemental card you played before this turn, your next elemental card gains: Fire ${m2v('+' + x.resF, '+' + b('resF'))} damage · Ice ${m2v('+' + x.resI, '+' + b('resI'))} Ice · Lightning ${m2v('+' + x.resL, '+' + b('resL'))} hit${x.resL > 1 ? 's' : ''} (3 damage each on skills).`]},""")
