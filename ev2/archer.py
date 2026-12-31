# Archer-Umbau (03.12.): laeuft GANZ AM ENDE von post29.py (nach art4.py). Siehe tools/archer_rework.md.
# 1) alte Archer-Karten aus dem Quelltext entfernen, 2) Anzeigename Ranger -> Archer, 3) Textstellen/Regeln anpassen, 4) neue Module einfuegen.
exec(open('/home/claude/ev2/archer_del.py').read())
import re as _re
# ---- Anzeige: Ueberklasse heisst im Spiel "Archer" (interne Keys bleiben) ----
s = s.replace('(Ranger)', '(Archer)')
s = s.replace('(all Rangers)', '(all Archers)')
R("""HEROES.ranger = {id:'ranger', name:'Ranger',""", """HEROES.ranger = {id:'ranger', name:'Archer',""")
R("""the Ranger plays a card of a different type""", """the Archer plays a card of a different type""")
# ---- Startdecks (kommen aus c30/archer_cards.js), Texte der Subklassen ----
s, _n = _re.subn(r"starter:\['(?:killshot|sparkrelease|riftrelease)'[^\]]*\]", "starter:[]", s); assert _n == 3, _n
R("""    desc:'Single-target burst. Marks the target, then crits it hard. His Crits trigger only against enemies with 20 or more Marks.',
    passiveName:'Dead Center', passive:'The Deadeye\\'s Crit attacks Crit only against enemies with 20 or more Marks – wherever they stand.<br>""",
  """    desc:'Marks the target, crits it hard and sets Traps. His Cover shoots first for any ally an enemy attacks.',
    passiveName:'Dead Center', passive:'The Deadeye\\'s Crit cards Crit against enemies with 20 or more Marks. His Cover shots and Traps with Crit follow the same rule.<br>""")
R("""Runes are made with Rune Forge (in his starting deck).""", """Runes come from his Rift cards.""")
R("""Runes are made with the card Rune Forge and socketed like gems; they change how the card works.""", """Runes are socketed like gems and change how the card works.""")
R("""{defend:1, evade:1, ward:1, sidestep:1, smokescreen:3, massacre:5}""", """{defend:1, evade:1, ward:1, smokescreen:3, massacre:5}""")
R("""  deadeye:['dps'],""", """  deadeye:['dps','support'],""")
R("""stormweaver:['dps','support'],   rift:['dps'],""", """stormweaver:['dps'],   rift:['support','dps'],""")
# ---- Mark: Detonate-Deckel, Texte ----
R("""const boom = Math.round(n * per * (1 + n / 100));""", """const boom = Math.round(n * per * (1 + Math.min(n, MARK_CAP) / 100));""")
R("""'Detonate X: all Marks on the enemy explode – X damage per Mark, plus +1% per Mark (like every hit). The Marks are used up.'""", """'Detonate X: all Marks on the enemy explode – X damage per Mark, plus +1% per Mark (like every hit, max +30%). The Marks are used up.'""")
R("""Marks stay until a Detonate effect makes them explode (damage per Mark, also boosted by the +%). When a Marked enemy dies, its Marks are gone.'""", """Marks above 30 only count for Detonate and card thresholds. Marks do not fade. A Detonate effect makes the Marks explode (damage per Mark). When a Marked enemy dies, its Marks are gone.'""")
R("""'Marks on the target add +1% each. '""", """`Marks on the target add +1% each (max +${MARK_CAP}%). `""", 1)
R("""A Marked enemy takes +1% damage per Mark from every hit – from every hero (40 Marks = +40%).""", """A Marked enemy takes +1% damage per Mark from every hit, up to +30% – from every hero.""")
# ---- Passiv: Crit ab 20 Mark, Lock On; Cover vor dem Gegnerangriff ----
R("""(h.spec === 'deadeye' ? (t.status.mark || 0) >= 20 : t === rearmost())""", """(h.spec === 'deadeye' ? deCritOk(h, t, KX) : t === rearmost())""")
R("""  if(e.dead){ checkHeroDeaths(); return; }
  if(it.dmg && !c3cancel){""", """  if(e.dead){ checkHeroDeaths(); return; }
  if(it.dmg && !c3cancel){ await deCoverFire(e, it); if(e.dead){ checkHeroDeaths(); return; } }   // Deadeye-Cover: Schuss vor dem Angriff
  if(it.dmg && !c3cancel){""")
# ---- Edelstein Deadeye (snipergem): +Schaden gegen Gegner mit 20+ Mark ----
R("""if(x.gemSniper && t === rearmost()) a += x.gemSniper;""", """if(x.gemSniper && (t.status.mark || 0) >= 20) a += x.gemSniper;""")
R("""damage per hit against the rearmost enemy.`);""", """damage per hit against enemies with 20+ Marks.`);""")
R("""fx:(F) => `+${F} Damage against the rearmost enemy`""", """fx:(F) => `+${F} Damage against enemies with 20+ Marks`""")
R("""<b class="up">+${G['ax.gemSniper']}</b> vs. rearmost""", """<b class="up">+${G['ax.gemSniper']}</b> vs. 20+ Marks""")
R("""snipergem: {name:'Sniper',         spec:'deadeye',      minTier:4, attackOnly:true, color:'#c83a3a', adj:'Sniping', fx:t => `+${t >= 5 ? 6 : 4} damage per hit against the rearmost enemy`},""",
  """snipergem: {name:'Deadeye',        spec:'deadeye',      minTier:4, attackOnly:true, color:'#c83a3a', adj:'Deadeye', fx:t => `+${t >= 5 ? 6 : 4} damage per hit against enemies with 20+ Marks`},""")
# ---- neue Module ----
_AD = '/home/claude/ev2/c30/'
_js = '\n'.join(open(_AD + f).read() for f in ['archer_art.js', 'cover_fx.js', 'trapprev.js', 'archer.js', 'archer_cards.js', 'archer_new_art.js', 'archer_new.js', 'storm_art.js', 'storm_fx.js', 'storm.js', 'storm_cards.js', 'dotprev.js'])
_scr = max(_re.finditer(r'<script>([\s\S]*?)</script>', s), key=lambda m: len(m.group(1)))
s = s[:_scr.end(1)] + '\n/* === ARCHER (03.12.) === */\n' + _js + '\n' + s[_scr.end(1):]
