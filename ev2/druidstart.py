# Druid: 2 Start-Spirits (07.12.). Laeuft in post29.py NACH c30.py/druid_del.py: Modul c30/druidstart.js ans Ende des Hauptskripts, CSS, Anbindung an Solo-/Koop-Start und Lobby.
_DSD = '/home/claude/ev2/c30/'
_scr = max(_re.finditer(r'<script>([\s\S]*?)</script>', s), key=lambda m: len(m.group(1)))
s = s[:_scr.end(1)] + '\n/* === Druid Start-Spirits === */\n' + open(_DSD + 'druidstart.js').read() + '\n' + s[_scr.end(1):]
s = s.replace('</head>', '<style>' + open(_DSD + 'druidstart.css').read() + '</style></head>', 1)
# Solo-Start: Spirits mitgeben
R("""      dispatch({t:'start', seed:newSeed(), roles:Object.fromEntries(party.map(id => [id, 'host'])), party, specs, mode:'solo',""",
  """      dispatch({t:'start', seed:newSeed(), roles:Object.fromEntries(party.map(id => [id, 'host'])), party, specs, mode:'solo', spirits:c3DsStart(party, specs, () => 'host', c3DsHostMine),""")
# Koop-Start (Host): nur wenn jeder Druide 2 Spirits hat
R("""  NET.hostReady = false;
  Object.values(NET.guests).forEach(g => { g.ready = false; });        // nach dem Run waehlt und bestaetigt jeder neu""".replace('waehlt','wählt').replace('bestaetigt','bestätigt'),
  """  if(!c3DsAllSet(party, Object.fromEntries(party.map(id => [id, NET.specs[id]])), id => NET.assign[id], c3DsHostMine)) return false;   // Druide ohne 2 Start-Spirits: kein Start
  NET.hostReady = false;
  Object.values(NET.guests).forEach(g => { g.ready = false; });        // nach dem Run wählt und bestätigt jeder neu""")
R("""  hostCommit({t:'start', seed:newSeed(), roles, party, specs, mode:'coop', tokens:lobbyData().tokens,""",
  """  hostCommit({t:'start', seed:newSeed(), roles, party, specs, mode:'coop', spirits:c3DsStart(party, specs, id => NET.assign[id], c3DsHostMine), tokens:lobbyData().tokens,""")
# Gast -> Host: Spirits mit der Heldenwahl
R("""    if(lobbyClaim(g.slot, msg.data.hero, msg.data.spec) === 'ok') g.ready = false;   // Heldenwechsel: wieder "nicht bereit\"""",
  """    { const _sp = c3SpClaim(g.slot, msg.data); if(lobbyClaim(g.slot, msg.data.hero, msg.data.spec) === 'ok' || _sp) g.ready = false; }   // Heldenwechsel: wieder "nicht bereit\"""")
R("""      NET.g && NET.g.emit('claim', {hero:cls, spec}).catch(() => {});""",
  """      NET.g && NET.g.emit('claim', {hero:cls, spec, spirits:C3DS.mine}).catch(() => {});""")
