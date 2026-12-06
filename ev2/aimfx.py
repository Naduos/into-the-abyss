# 06.12.: Gemeinsame Zielberechnung fuer playCard und die Ziel-Hervorhebung (ev2/c30/aimfx.js). Am Ende von c30.py per exec (R, s aus post29.py).
# cardHitGroup: wer wird von einem Treffer auf 'primary' getroffen (Pierce/Splash/Radius); tauntPeek: Gegner-Taunt ohne Nebenwirkung.
R("""          if(s.atkType === 'pierce'){ const j = AL.indexOf(primary); group = [primary, ...AL.slice(j + 1, j + 2 + Math.max(0, s.extra || 0))]; }   // Piercing: dahinter halber Schaden
          else if(CARDS[c.key].atk === 'splash' && !(s.extra > 2)){ const j = AL.indexOf(primary); group = [primary, AL[j - 1], AL[j + 1]].filter(Boolean); }   // Splash wie bei Gegnern: direkte Nachbarn
          else group = withNeighbors(primary, s.extra);""", """          group = cardHitGroup(c, s, primary, AL);""")
R("""function withNeighbors(primary, n){""", """function cardHitGroup(c, s, primary, AL){                             // Ziele eines Treffers auf primary (playCard + Ziel-Hervorhebung)
  const j = AL.indexOf(primary);
  if(s.atkType === 'pierce') return [primary, ...AL.slice(j + 1, j + 2 + Math.max(0, s.extra || 0))];   // Piercing: dahinter halber Schaden
  if(cardD(c).atk === 'splash' && !(s.extra > 2)) return [primary, AL[j - 1], AL[j + 1]].filter(Boolean);   // Splash wie bei Gegnern: direkte Nachbarn
  return withNeighbors(primary, s.extra);
}
function withNeighbors(primary, n){""")
R("""  for(const e of A.slice(1)) if(e.status.etaunt){ delete e.status.etaunt; floatText(e, 'Taunt broken', 'status-f'); updateUnit(e); }
  return A[0] && A[0].status.etaunt && !A[0].status.intangible ? A[0] : null;
}""", """  for(const e of A.slice(1)) if(e.status.etaunt){ delete e.status.etaunt; floatText(e, 'Taunt broken', 'status-f'); updateUnit(e); }
  return tauntPeek();
}
function tauntPeek(){ const A = alive(); return A[0] && A[0].status.etaunt && !A[0].status.intangible ? A[0] : null; }   // wer zwingt das Ziel (ohne Nebenwirkung)""")
