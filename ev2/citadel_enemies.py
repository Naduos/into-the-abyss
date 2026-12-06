# 06.12.: Clockwork Citadel PHASE 2 – 16 normale Gegner + Diener Drone.
# Definitionen (ev2/c30/citadel_enemies.js) VOR "const BT = {};" einsetzen, damit die normale Schleife SVG/BT/MINIONS baut.
# Figuren: ev2/c30/eart/enemy/citadel.js (in enemyart.py _EA_ORDER), Laufzeit-Animationen: ev2/c30/citadel_fx.js (c30.py _files).
_cit_js = open('/home/claude/ev2/c30/citadel_enemies.js').read()
_cit_a = '\nconst BT = {};'
assert s.count(_cit_a) == 1, 'citadel: BT-Anker'
s = s.replace(_cit_a, '\n' + _cit_js + _cit_a, 1)
print('citadel: 16 Gegner + Drone eingesetzt')
