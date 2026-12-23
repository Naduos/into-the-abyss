# 23.12.: Angriffe der Gegner (docs/projekt/angriffe-gegner.md), Module in c30/enemy_atk/. Laeuft in post29.py als Letztes auf s: eigenes Skript hinter allem anderen,
# damit es sich aussen um alle Angriffs-/Todes-Huellen legt und die zeilenweisen Kartenbereinigungen (archer_del.py u. a.) gleichnamige Zuege (piercingshot ...) nicht streichen.
# Reihenfolge wichtig: event_pre vor core, jede _cast nach ihrer Grunddatei, elite_fn vor allen anderen Elites und Bossen.
_EA = ['event_pre', 'core', 'fx', 'forest', 'forest_cast', 'night', 'night_cast', 'mountain', 'mountain_cast', 'desert', 'desert_cast', 'citadel', 'citadel_cast']   # Biome
_EA += ['elite_fn', 'elite_fn_cast', 'duelists']   # Elites Wald und Nacht (Anschluss fuer alle weiteren Elites und Bosse)
_EA += ['elite_md', 'elite_md_cast']   # Elites Berge und Wueste
_EA += ['elite_ct', 'elite_ct_cast']   # Elites Citadel
_EA += ['boss_a', 'boss_a_cast']   # Morrgan, Malgrath, Vaelor
_EA += ['boss_b', 'boss_b_cast']   # Khepri, Gearheart samt Armen
_EA += ['event', 'event_cast']   # Wilderer, Diener, Event-Elites
_EA += ['spirits', 'scarab']   # Spirit Hunt und Herald, Sun-Roller und Royal Scarab (eigene Bilder unter fremdem Schluessel; scarab als Letztes)
_EA += ['ommathra', 'ommathra_echo_atk']   # Endboss samt Echos (braucht let ommaCharge … in ommathra_art.js)
_i = s.rfind('</body>'); s = s[:_i] + '<script>\n' + '\n'.join(open('/home/claude/ev2/c30/enemy_atk/' + _f + '.js', encoding='utf-8').read() for _f in _EA) + '\n</script>' + s[_i:]
_a = "    if(e.dead) continue;\n    await sleep(200);\n"; assert s.count(_a) == 1, s.count(_a)
s = s.replace(_a, "    if(e.dead) continue;\n    if(window.ENATK) ENATK.ready(e);   // Ausholen in der ohnehin vorhandenen Pause\n    await sleep(200);\n")
