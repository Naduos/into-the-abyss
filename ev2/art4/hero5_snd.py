# Helden-Modelle 5 (17.12.): Street Fighter at Night, Drunk Kung Fu Master, Barbarian, Cthulhu's Acolyte.
# Die Klaenge selbst stehen in den Spec-Modulen (HSND5.DEATH / HSND5.IDLE, Baukasten in hero5_base.js); hier werden beide Tabellen
# in die Audio-Funktionen eingehaengt: Tode (a5night, a5drunk, a5barb, a5aco1-4) in die hdeath-Tabelle, Ruhe- und Stufenwechsel-Klaenge
# (sfcrack, sfwatch, dkswig, dkstumble, bbshoulder, bbchest, acread, achum, acmorph, acsettle) in die Idle-Klaenge. Pegel: c30/sndmix.js.
# Ersetzt die alten Klaenge b4night, b4drunk + gulp, a4barb, a4aco1-4.
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        ...HSND5.deathK(c, g, t),
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
R("""        dream:   () =>""", """        ...HSND5.idleK(c, g, t),
        dream:   () =>""")
