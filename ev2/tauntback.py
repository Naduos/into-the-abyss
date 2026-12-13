# 13.12. (Nutzer): Back Attacks werden durch Taunt umgelenkt (beide Richtungen). Am Ende von c30.py per exec (R, s aus post29.py).
# Spieler: backPrimary(AL) = tauntender Gegner (vorne) statt des hintersten; gleiche Regel wie normale Einzelangriffe. Reactor Core (objOnly) steht nicht in alive().
# Gegner-Back-Attacks auf Helden lenkt atkTargets schon um (Taunt-Held, Duell); Absicht/Vorschau lesen dieselbe Funktion.
R("""function tauntPeek(){""", """function backPrimary(AL){                                           // Ziel einer Back Attack: Taunt-Gegner vorne, sonst der hinterste
  AL = AL || alive(); const t = tauntPeek();
  if(t && AL.includes(t)) return t;
  try { const o = window.omBackTaunt && window.omBackTaunt(AL); if(o) return o; } catch(x){}   // Ommathra-Echo (Spiegelwelt): Helden-Taunt
  return AL[AL.length - 1];
}
function tauntPeek(){""")
R("""(k % 2 === 0 ? AL[0] : AL[AL.length - 1]) : s.atkType === 'front' ? AL[0] : s.atkType === 'back' ? AL[AL.length - 1]""",
  """(k % 2 === 0 ? AL[0] : backPrimary(AL)) : s.atkType === 'front' ? AL[0] : s.atkType === 'back' ? backPrimary(AL)""")
R("""const e = d.back ? alive()[alive().length - 1] : pick(alive());""", """const e = d.back ? backPrimary(alive()) : pick(alive());""")   # Servant Abyssal Assassin
