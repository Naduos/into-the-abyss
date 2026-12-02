# Figuren-Neugestaltung im Spielstil (30.11.): Chainweaver, Runebinder, Soulforger, Ranger ×3, Tidecaller, Acolyte, Singer + Idle-/Todes-Animationen
import re as _re, os as _os
_D = '/home/claude/ev2/art3/'
_files = ['lib.js', 'chainweaver.js', 'robed.js', 'rangers.js', 'acolyte.js', 'singers.js'] + (['anim.js'] if _os.path.exists(_D + 'anim.js') else []) + (['plaguedoc.js'] if _os.path.exists(_D + 'plaguedoc.js') else []) + (['nightblade.js'] if _os.path.exists(_D + 'nightblade.js') else [])
_js = '\n'.join(open(_D + f).read() for f in _files)
_scr = max(_re.finditer(r'<script>([\s\S]*?)</script>', s), key=lambda m: len(m.group(1)))
_end = _scr.end(1)
s = s[:_end] + '\n/* === ART3 (30.11.) === */\n' + _js + '\n' + s[_end:]
if _os.path.exists(_D + 'art3.css'): s = s.replace('</head>', '<style>' + open(_D + 'art3.css').read() + '</style></head>', 1)
if _os.path.exists(_D + 'plaguedoc.css'): s = s.replace('</head>', '<style>' + open(_D + 'plaguedoc.css').read() + '</style></head>', 1)
if _os.path.exists(_D + 'snd.py'): exec(open(_D + 'snd.py').read())
if _os.path.exists(_D + 'plaguedoc_snd.py'): exec(open(_D + 'plaguedoc_snd.py').read())
if _os.path.exists(_D + 'nightblade.css'): s = s.replace('</head>', '<style>' + open(_D + 'nightblade.css').read() + '</style></head>', 1)
if _os.path.exists(_D + 'nightblade_snd.py'): exec(open(_D + 'nightblade_snd.py').read())
# Titelbildschirm: Helden erst wählen, wenn alle Skripte geladen sind – so immer die aktuellen Figuren und Animationen
R("""function tiHeroes(){                                                  // 4 zufällige Subklassen, mit ihren Ruhe-Momenten
""", """function tiHeroes(){                                                  // 4 zufällige Subklassen, mit ihren Ruhe-Momenten
  if(document.readyState === 'loading'){ if(!tiHeroes._w){ tiHeroes._w = 1; document.addEventListener('DOMContentLoaded', () => tiHeroes()); } return; }   // erst nach allen Skripten: immer die aktuellen Figuren
""")
exec(open(_D + 'spawn_fix.py').read())   # Drowned Spawn: neues Kartenbild + Diener-Symbol (kleines Tiefsee-Wesen mit Leuchtköder statt der hohen, runden Form)
