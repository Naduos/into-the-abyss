# 13.12. (Nutzer): Siegesgold nach einem Kampf einmal wuerfeln, alle lebenden Helden bekommen gleich viel (vorher rand() pro Held).
# Persoenliche Effekte (Greed-Gem, Thief, Gold-Karten, Event-Boni auf p.gold) bleiben pro Held. Am Ende von c30.py per exec (R aus post29.py).
R("""const arena = S.arena; S.arena = null;""", """const arena = S.arena; S.arena = null;
const goldAll = wasBoss ? rand(60, 80) : wasElite ? rand(20, 30) : rand(10, 20);   // einmal wuerfeln, gleich fuer alle""")
R("""const gold = wasBoss ? rand(60, 80) : wasElite ? rand(20, 30) : rand(10, 20);""", """const gold = goldAll;""")
# Radius auf Einzelziel-Verbuendeten-Karten (Small Note+ etc.): Karte merken, letzte Singer-Heilung zuruecksetzen
R("""const radSnap = !s.dmg && s.extra > 0 ? {u:recipient,""", """RAD_LAST = null;
  const radSnap = !s.dmg && s.extra > 0 ? {key:c.key, u:recipient,""")
_scr2 = max(_re.finditer(r'<script>([\s\S]*?)</script>', s), key=lambda m: len(m.group(1)))
s = s[:_scr2.end(1)] + '\n/* === radiusally (13.12.) === */\n' + open('/home/claude/ev2/c30/radiusally.js').read() + '\n' + s[_scr2.end(1):]
# Ring Entrance (ko_entrance, noPool + noCopy): kommt nur ueber das Startdeck. Zufalls-Temp-Karte (axRandCard) und Replicator-Kopie sperren.
R("""return d.char === clsOf(h.id) && (!d.spec || d.spec === h.spec) && !d.basic && !d.token && !d.custom""", """return d.char === clsOf(h.id) && (!d.spec || d.spec === h.spec) && !d.basic && !d.token && !d.custom && !d.noPool""")
R("""const repOkC = c => [""", """const repOkC = c => !(cardD(c) || {}).noCopy && [""")
R("""hint:'Click any card to copy it, upgrades and Foil included. 25% chance the machine jams and eats the original.', ok:() => true,""", """hint:'Click any card to copy it, upgrades and Foil included. 25% chance the machine jams and eats the original.', ok:c => !(cardD(c) || {}).noCopy && repOkAny(c), off:'Cannot be copied',""")
R("""if(careful && (h.gold < 60 || !repOkC(c))) return;""", """if(q.kind !== 'citRepR' && (cardD(c) || {}).noCopy) return;
if(careful && (h.gold < 60 || !repOkC(c))) return;""")
