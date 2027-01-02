# 23.12.: Kartenanimationen beim Ausspielen (docs/projekt/kartenanimationen.md), Module in c30/card_anim/. Laeuft in post29.py direkt nach hero_atk.py: eigenes Skript hinter den
# Heldenangriffen, liegt aussen um playCard, gxBlockFx und gxHealFx (die alten Einheitsbilder schweigen nur, solange eine Karte ihre eigene Animation zeigt).
# Neue Subklasse: c30/card_anim/<subklasse>.js anlegen und hier eintragen.
_CA = ['core', 'props']
_CA += ['templar']   # Thornwarden, dazu die gemeinsamen Karten des Ritters fuer alle drei Subklassen
_CA += ['barbarian', 'gladiator']   # braucht templar.js (gemeinsame Ritterkarten)
_CA += ['headsman']   # der Henker zu Headsman's Verdict, vor assassin
_CA += ['assassin']   # Nightblade samt gemeinsamen Assassin-Karten in eigener Fassung
_CA += ['elemental']   # samt gemeinsamen Mage-Karten in eigener Fassung
_CA += ['druid']   # samt gemeinsamen Mage-Karten, in jeder Gestalt
_CA += ['celestial']   # samt gemeinsamen Mage-Karten in eigener Fassung
_CA += ['thief']   # samt gemeinsamen Assassin-Karten in eigener Fassung
_CA += ['deathbringer']   # Plaguedoctor samt gemeinsamen Assassin-Karten in eigener Fassung
_CA += ['chainweaver', 'runebinder', 'soulforger']   # samt gemeinsamen Soulbinder-Karten
_CA += ['deadeye', 'stormweaver', 'rift']   # deadeye zuerst: Baukasten und gemeinsame Ranger-Karten
_CA += ['dreamweaver', 'acolyte', 'tidecaller']   # samt gemeinsamen Eldritch-Karten, je in eigener Fassung
_CA += ['dissrapper', 'melody', 'popidol']   # dissrapper zuerst: gemeinsame Singer-Karten
_CA += ['knockout']   # samt gemeinsamen Brawler-Karten und Baukasten CABR
_CA += ['drunkmaster', 'nightfighter', 'nightfighter2']   # nach knockout (Baukasten CABR)
_CA += ['buddy']   # neutrale Karte Buddy, ein Eintrag fuer alle Figuren
_CA += ['../trapart']   # Fallen am Boden: nach allen Klassen (haengt sich an deren Fallenkarten), neue Klassen davor eintragen
_CA += ['dim']   # zuletzt: wartende Helden erst nach ihrer Animation abdunkeln
_i = s.rfind('</body>'); s = s[:_i] + '<script>\n' + '\n'.join(open('/home/claude/ev2/c30/card_anim/' + _f + '.js', encoding='utf-8').read() for _f in _CA) + '\n</script>' + s[_i:]
