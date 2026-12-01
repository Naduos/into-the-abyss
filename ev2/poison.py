# 29.11.: Gift auf Helden tickt am Ende des eigenen (Team-)Zugs, nicht mehr im Gegnerzug
a = """  // Gift auf Helden: am Ende der Runde – ignoriert Block (DoTs sind der Konter gegen Block)
  let poisoned = false;
  for(const h of living()) if(h.status.poison){
    poisoned = true;
    loseHP(h, h.spec === 'deathbringer' ? Math.ceil(h.status.poison / 2) : h.status.poison, 'poison-f');   // Deathbringer: nur 50 % Giftschaden
    if(h.status.venomTol && !h.dead && h.hp > 0){ const pa = S.actor; S.actor = h; heal(h, h.status.venomTol); S.actor = pa; }   // Venom Tolerance
    h.status.poison--; updateUnit(h);
  }
  if(poisoned){ await sleep(450); checkHeroDeaths(); if(allHeroesDead()){ await sleep(400); return defeat(); } }
"""
assert s.count(a) == 1; s = s.replace(a, '')
a = "async function enemyTurn(){ if(PREVIEW) return; plTeamTurnEnd();\n  S.phase = 'enemy'; S.active = null; S.actor = null; refreshUI();\n"
assert s.count(a) == 1
s = s.replace(a, a + """  { // Gift auf Helden: am Ende des eigenen Zugs (vor den Gegnern) – ignoriert Block
    let poisoned = false;
    for(const h of living()) if(h.status.poison){
      poisoned = true;
      loseHP(h, h.spec === 'deathbringer' ? Math.ceil(h.status.poison / 2) : h.status.poison, 'poison-f');   // Deathbringer: nur 50 % Giftschaden
      if(h.status.venomTol && !h.dead && h.hp > 0){ const pa = S.actor; S.actor = h; heal(h, h.status.venomTol); S.actor = pa; }   // Venom Tolerance
      h.status.poison--; updateUnit(h);
    }
    if(poisoned){ await sleep(450); checkHeroDeaths(); if(allHeroesDead()){ await sleep(400); return defeat(); } }
  }
""")
a = "Poison: you lose ${n} HP at the END of the round (after the enemies), ignoring Block."
assert s.count(a) == 1; s = s.replace(a, "Poison: you lose ${n} HP at the END of your turn, ignoring Block.")
a = "heroes at the END of the round. Poison ignores Block."
if s.count(a) == 1: s = s.replace(a, "heroes at the END of their own turn. Poison ignores Block.")
