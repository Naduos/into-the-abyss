# Titelbildschirm, Drowned Spawn (30.11.). Die Figuren selbst stehen seit 23.12. in c30/hero_rev (ev2/hero_rev.py).
import re as _re
_D = '/home/claude/ev2/art3/'
# Titelbildschirm: Helden erst wählen, wenn alle Skripte geladen sind – so immer die aktuellen Figuren und Animationen
R("""function tiHeroes(){                                                  // 4 zufällige Subklassen, mit ihren Ruhe-Momenten
""", """function tiHeroes(){                                                  // 4 zufällige Subklassen, mit ihren Ruhe-Momenten
  if(document.readyState === 'loading'){ if(!tiHeroes._w){ tiHeroes._w = 1; document.addEventListener('DOMContentLoaded', () => tiHeroes()); } return; }   // erst nach allen Skripten: immer die aktuellen Figuren
""")
exec(open(_D + 'spawn_fix.py').read())   # Drowned Spawn: neues Kartenbild + Diener-Symbol (kleines Tiefsee-Wesen mit Leuchtköder statt der hohen, runden Form)
