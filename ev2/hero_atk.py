# 23.12.: Angriffe der Helden mit den neuen Figuren (docs/projekt/angriffe-helden.md), Module in c30/hero_atk/. Laeuft in post29.py direkt nach enemy_atk.py (braucht dessen fx.js = ENFX
# und das Heldenmodul hero_rev/hook.js = HRH.own); eigenes Skript hinter allem anderen, damit es aussen um playCard, retrigger, gxDqFire und floatText liegt.
# Neue Klasse: Datei in c30/hero_atk/ anlegen, hier eintragen, die alten ATK_DEFS der Subklasse in atk2.py (und spaeteren Fassungen) loeschen.
_HA = ['core']
_HA += ['knight']   # Thornwarden, Barbarian, Gladiator
_HA += ['assassin']   # Thief, Nightblade, Plaguedoctor
_HA += ['ranger']   # Deadeye, Stormweaver, Rift Architect
_HA += ['mage']   # Elemental, Celestial, Druid
_HA += ['singer']   # Diss Rapper, Melody, Pop Idol
_HA += ['brawler']   # Knockout Champion, Drunk Kung Fu Master, Street Fighter (braucht KO_SPL aus c30/ko.js)
_HA += ['dreamweaver', 'eldritch']   # Dreamweaver; Acolyte, Tidecaller und Diener (nach c30/svfx.js)
_i = s.rfind('</body>'); s = s[:_i] + '<script>\n' + '\n'.join(open('/home/claude/ev2/c30/hero_atk/' + _f + '.js', encoding='utf-8').read() for _f in _HA) + '\n</script>' + s[_i:]
