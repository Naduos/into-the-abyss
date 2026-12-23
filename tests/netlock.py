"""Netzsperre fuer Tests: nichts verlaesst den Rechner. Zuerst aufrufen, danach eigene Umleitungen setzen (die zuletzt gesetzte gilt).
   allow=True gibt das automatische Senden des Spiels frei (window.__allowNet = 1, siehe lbTestLock in ev2/c30/leaderboard.js);
   die Anfragen muss der Test dann selbst abfangen, alles andere bricht hier ab."""
import re
ARGS = ['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']   # zweite Sicherung: keine Namensaufloesung
async def lock(o, allow=False):   # o = Kontext oder Seite
    await o.route(re.compile(r'^(?!file:|data:|blob:|about:)'), lambda r: r.abort())
    if allow: await o.add_init_script('window.__allowNet = 1')
