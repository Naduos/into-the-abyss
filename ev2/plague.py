# Plaguedoctor (02.12.): Umbenennung Deathbringer -> Plaguedoctor (sichtbar, interne ID bleibt) und Muster "Infection" (c30/plague.js)
import os as _os, re as _re
_D = '/home/claude/ev2/c30/'
R("""{id:'deathbringer', name:'Deathbringer', color:'#7cd42a', icon:'skullflask', tag:'Poison',
    desc:'Drowns enemies in Poison – and poisons himself for power. Poison keeps spreading.',""",
  """{id:'deathbringer', name:'Plaguedoctor', color:'#7cd42a', icon:'skullflask', tag:'Poison',
    desc:'Drowns enemies in Poison and seeds Infections that break out later – poisons himself for power. Poison keeps spreading.',""")
R("Poison on the Deathbringer deals only 50% damage.", "Poison on the Plaguedoctor deals only 50% damage.")
# Infection zaehlt am Ende des Gegnerzugs herunter (vor dem Gift-Tick)
R("""    if(e.status.poison && !e.dead){                      // Gift: am Ende des Gegnerzugs""",
  """    if(e.status.dbInfect && !e.dead){ if(await dbTick(e)){ await sleep(300); continue; } }   // Infection: Countdown am Ende des Gegnerzugs
    if(e.status.poison && !e.dead){                      // Gift: am Ende des Gegnerzugs""")
_js = open(_D + 'plague_art.js').read() + '\n' + open(_D + 'plague.js').read() + '\n' + open(_D + 'plague_vir.js').read()   # 13.12.: 5 neue Virulence-Karten, GESPERRT (PD_VIR_LOCKED)
_scr = max(_re.finditer(r'<script>([\s\S]*?)</script>', s), key=lambda m: len(m.group(1)))
s = s[:_scr.end(1)] + '\n/* === PLAGUEDOCTOR (02.12.) === */\n' + _js + '\n' + s[_scr.end(1):]
s = s.replace('</head>', '<style>' + open(_D + 'plague.css').read() + '</style></head>', 1)
