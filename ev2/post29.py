# Nachbearbeitung NACH ext29.patch (Teile, die aus der Parallel-Sitzung stammen): Lagerfeuer-Szene größer und aufgeräumt
P = '/home/claude/src/game.html'; s = open(P).read()
def R(a, b, n=1):
    global s; c = s.count(a); assert c == n, (a[:70], c); s = s.replace(a, b)
R(".cpx-hero{position:relative;display:flex;flex-direction:column;align-items:center;width:128px;", ".cpx-hero{position:relative;display:flex;flex-direction:column;align-items:center;width:150px;")
R(".cpx-fig{position:relative;height:118px;", ".cpx-fig{position:relative;height:168px;")
R(".cpx-done{position:absolute;top:-6px;padding:2px 9px;", ".cpx-done{display:block;margin-top:4px;padding:1px 8px;")
R("@media (max-height:760px){.cpx-fig{height:96px}.cpx-fig svg{height:96px;width:auto}", "@media (max-height:760px){.cpx-fig{height:140px}.cpx-fig svg{height:140px;width:auto}")
R("""    ${st ? `<span class="cpx-done">✓ ${st}</span>` : ''}
    <div class="cpx-fig">${heroPortrait(x.id, 86, true)}</div>""", """    <div class="cpx-fig">${heroPortrait(x.id, 124, true)}</div>""")
R("""<div class="cpx-tag"><b>${x.name}</b><span style="color:${hpCol(f)}">${x.hp}/${x.maxHp} HP</span></div></div>`;""",
  """<div class="cpx-tag"><b>${x.name}</b><span style="color:${hpCol(f)}">${x.hp}/${x.maxHp} HP</span>${st ? `<span class="cpx-done">✓ ${st}</span>` : ''}</div></div>`;""")
exec(open('/home/claude/ev2/formation.py').read())
exec(open('/home/claude/ev2/dbturns.py').read())
exec(open('/home/claude/ev2/autoleave.py').read())
exec(open('/home/claude/ev2/elres.py').read())
exec(open('/home/claude/ev2/arcov.py').read())
exec(open('/home/claude/ev2/intang.py').read())
exec(open('/home/claude/ev2/bossdoor.py').read())
exec(open('/home/claude/ev2/forgeview.py').read())
exec(open('/home/claude/ev2/nomiss.py').read())
exec(open('/home/claude/ev2/selfhurt.py').read())
exec(open('/home/claude/ev2/raven.py').read())
exec(open('/home/claude/ev2/radius.py').read())
exec(open('/home/claude/ev2/cata.py').read())
exec(open('/home/claude/ev2/ecycle.py').read())
exec(open('/home/claude/ev2/startdelay.py').read())
exec(open('/home/claude/ev2/nobusy.py').read())
exec(open('/home/claude/ev2/hsx.py').read())
exec(open('/home/claude/ev2/barbtip.py').read())
exec(open('/home/claude/ev2/gemflex.py').read())
exec(open('/home/claude/ev2/specgems.py').read())
exec(open('/home/claude/ev2/corprev.py').read())
exec(open('/home/claude/ev2/evcard.py').read())
exec(open('/home/claude/ev2/barbhair.py').read())
exec(open('/home/claude/ev2/acomind.py').read())
exec(open('/home/claude/ev2/grpdmg.py').read())
exec(open('/home/claude/ev2/foilfix.py').read())
exec(open('/home/claude/ev2/splash.py').read())
exec(open('/home/claude/ev2/hsscroll.py').read())
exec(open('/home/claude/ev2/paladin2.py').read())
exec(open('/home/claude/ev2/singer.py').read())
exec(open('/home/claude/ev2/art3.py').read())
exec(open('/home/claude/ev2/gems2.py').read())
exec(open('/home/claude/ev2/c30.py').read())
exec(open('/home/claude/ev2/gemcombo.py').read())      # Karten x Gem-Kombinationen (06.12.): Summoning, Duplikat-Sperre, Cuts, Prozent-Texte
exec(open('/home/claude/ev2/plague.py').read())
exec(open('/home/claude/ev2/starters.py').read())
exec(open('/home/claude/ev2/artv2.py').read())
exec(open('/home/claude/ev2/artprune.py').read())
exec(open('/home/claude/ev2/art4.py').read())     # Neue Avatare (02.12.): Gladiator, Barbarian, Dreamweaver, Acolyte, Thief, Chainweaver, Runebinder, Soulforger, Elemental, Knockout Champion, Street Fighter at Night, Drunk Kung Fu Master; alte Modelle/Tode/Klänge entfernt
exec(open('/home/claude/ev2/hero_rev.py').read())      # Neue Heldenmodelle (23.12.): c30/hero_rev, nach art4.py
exec(open('/home/claude/ev2/archer.py').read())      # Archer-Umbau (03.12.): alte Archer-Karten raus, neue Module (c30/archer*.js)
exec(open('/home/claude/ev2/druid_del.py').read())       # Druid-Karten entfernt (06.12.): Antler Charge, Predatory Vines, Thorn Armor, Ravenous Roots, Feral Ascension, Living Sanctuary
exec(open('/home/claude/ev2/soulbinder_del.py').read())      # Soulbinder-Karten entfernt (07.12.): allgemeine + Chainweaver + Runebinder + Soulforger
exec(open('/home/claude/ev2/gift_del.py').read())      # Alte Tailored-Gift-Karten entfernt (20.12.): giftsteel ... giftfame
exec(open('/home/claude/ev2/druidstart.py').read())     # Druid: 2 Start-Spirits (07.12.)
exec(open('/home/claude/ev2/metastart.py').read())     # Metaprogression Phase A: Talente in der Start-Aktion (20.12.)
exec(open('/home/claude/ev2/rift.py').read())      # Rift Architect Runen 2.0 + Portale (03.12.): alte Runen raus, c30/rift*.js, runes2.js
exec(open('/home/claude/ev2/powerblock.py').read())      # Power-Karten mit Block (09.12.): Block-/Value-Gems erhoehen den wiederkehrenden Block (c30/powerblock.js)
exec(open('/home/claude/ev2/pwvals.py').read())      # 12.12.: Power-/Diener-Karten: Effekt-Stellen lesen pwv() (c30/power_vals.js)
exec(open('/home/claude/ev2/popidol_late.py').read())      # 12.12.: Pop Idol Dauer-Spotlight: Prismatic-Tooltip nach power_vals.js
exec(open('/home/claude/ev2/bal1214_b.py').read())      # 14.12.: Balance Gruppe B (Ranger, Plaguedoctor, Bard/Rock, Druide)
exec(open('/home/claude/ev2/symbole3.py').read())      # 24.12.: Symbole neu: Biom-Affixe, Klassen, vier Passive (c30/symbole3.js), alte Fassungen raus
exec(open('/home/claude/ev2/enemy_del.py').read())      # 20.12.: alte Gegner (Nicht-Biom-Pfad: NORMALS, ELITES, SUPPORTS, BOSSES) samt Bildern entfernt
exec(open('/home/claude/ev2/artprune_rev.py').read())      # 22.12.: alte Kartenbilder hinter cardart_rev1/2 streichen
exec(open('/home/claude/ev2/evgain_cut.py').read())      # 22.12.: alte Event-Ergebnisfenster raus (nur wenn c30/evgain.js eingehaengt ist)
if __import__('os').environ.get('LAZY', '1') != '0': exec(open('/home/claude/ev2/lazyart.py').read())      # Ladezeit (08.12.): Gegnerbilder erst bei Bedarf
else: R("function ebaInstall(){", "function lazySvg(key, fn){ SVG[key] = fn(); }   // LAZY=0: sofort zeichnen\nfunction ebaInstall(){")
exec(open('/home/claude/ev2/enemy_atk.py').read())      # 23.12.: Angriffe der Gegner (c30/enemy_atk/), nach allem anderen
exec(open('/home/claude/ev2/hero_atk.py').read())      # 23.12.: Angriffe der Helden (c30/hero_atk/)
_i = s.rfind('</body>'); s = s[:_i] + '<script>\n' + '\n'.join(open('/home/claude/ev2/c30/' + _f, encoding='utf-8').read() for _f in ('frostice.js', 'linkart.js')) + '\n</script>' + s[_i:]      # 23.12.: Eis (Frozen) und Verbindungen (Ranke, Wurzel, Ketten, Marionettenseile); brauchen HATK und HR6, vor card_anim
exec(open('/home/claude/ev2/card_anim.py').read())      # 23.12.: Kartenanimationen (c30/card_anim/)
exec(open('/home/claude/ev2/kampffx.py').read())      # 24.12.: allgemeine Kampfeffekte (c30/kampffx.js)
exec(open('/home/claude/ev2/restfx.py').read())      # 25.12.: Banner, Boss-Auftritt, Phasen, Beschwoerung, Affixe, Karten- und Edelstein-Effekte (c30/restfx.js), immer als Letztes
exec(open('/home/claude/ev2/hexcut.py').read())      # 26.12.: Hexe ueberall entfernbar (nach rift.py)
exec(open('/home/claude/ev2/sparsam.py').read())      # 26.12.: weniger doppelte Arbeit im Kampf (c30/sparsam.js), wirklich als Letztes
open(P, 'w').write(s); print('post29 ok')
