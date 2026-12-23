# Angriffe der Gegner: Bestandsaufnahme und Arbeitsplan

Stand 23.12.2026. Ziel des Nutzers: jeder Angriff mindestens 4,7 von 5.
Die Noten sind eine Selbsteinschätzung des Grafikers, keine Freigabe. "gesehen" = Standbilder der alten Fassung bei 290, 345 und 430 ms nach Zugbeginn, bei normalen Gegnern höchstens zwei Angriffsarten, bei Elites drei. Weitere Züge derselben Zeile sind daraus und aus dem Code abgeleitet. "Code" = nur aus dem Code geschätzt, vor der Arbeit erst ansehen.

## So läuft ein Gegnerangriff
- `enemyTurn`: 200 ms Pause, dann je Treffer `retrigger(e.el, 'lunge')`, nach 130 ms Schaden und `slashFx`. Mehrfachtreffer im Abstand von 350 ms, `OPT.speed` skaliert alles.
- Angriffe: `ev2/c30/enemy_atk/` (`core.js` Zeitleiste und Gelenke, `fx.js` Effekte, dann je Gruppe eine Grunddatei und eine `_cast`-Datei). Seit 23.12. eingehängt über `ev2/enemy_atk.py` (eigenes Skript am Ende der Seite, Reihenfolge in `_EA`).
- `enemyfx.js` und `citadel_fx.js` enthalten nur noch Tod, Klang und die Wartezeit der Citadel-Schützen. Figuren mit fremdem Schlüssel (Spirit Hunt, Malgraths Herald, Sun-Roller, Royal Scarab) laufen über Stellvertreter in `enemy_atk/spirits.js` und `scarab.js`, erkannt am Bild (`dataset.eaSig`).
- `eliteatk.js`: nur noch Schutz-Züge ohne Schaden und die gemeinsamen Bausteine (`EATK_LIB`), `citadel_p3atk.js`: nur noch Todes- und Phasen-Animationen.

## Gemeinsame Schwächen der alten Fassung
- Nahkampf: Die Figur ruckt rund 60 px, Waffe und Held berühren sich nie. Der Treffer erscheint ohne Ursache am Helden.
- Kein Ausholen: Die 200-ms-Pause vor dem Schlag ist leer.
- Alle Züge eines Gegners sehen gleich aus, egal wie sie heißen. Mehrfachtreffer wiederholen denselben Ruck.
- Fernkampf: Der Schütze bewegt sich kaum (6-px-Rückstoß), Geschosse sind klein. Sonnenstrahlen legen einen breiten Balken über die Helden.

## Gruppe 1: Wald (eingehängt 23.12.)
Alt: `enemyfx.js` Z. 372 bis 388, gesehen. Neu: `enemy_atk/forest.js` und `forest_cast.js`. Fernkampf und Zauber holen in den 200 ms Pause sichtbar aus (`clip.pre`), lösen bei -50 ms und treffen unverändert bei 130 ms.

| Gegner | Alt | Note alt | Züge neu (Note) |
|---|---|---|---|
| Oakshield Sapling | Ast wedelt am Platz | 2,3 | Branch Bash (4,7), Swipe (4,7): geht hin, Ast trifft auf Schildhöhe |
| Thornhide Bush | Körperruck | 2,2 | Prickle: duckt sich, gezeichnete Stacheln bleiben im Ziel stecken (4,7), Thorn Ram (4,8) |
| Briar Brute | Axt schwingt weit vom Helden | 2,3 | Cleave (4,8), Frenzy: Axt, dann Pranke (4,8), Impaling Thorn: Dornenreihe im Boden (4,8), Roar und War Cry: drei gezackte Schallwellen laufen über die Helden (je 4,7) |
| Bramblefist Vine | Körperruck | 2,2 | Skewer: Ranke stößt durch beide Helden (4,8), Twin Lash (4,8), Wild Swing (4,7) |
| Venus Snapjaw | Kopf nickt | 2,3 | Snap (4,8), Devour (4,8), Thrashing Jaws schüttelt (4,8) |
| Thorn Stalker | Ruck, Dolch erreicht hintere Reihe nicht | 2,0 | Backstab von hinten (4,8), Twin Thorns (4,8), Poison Barb: großer Giftdorn, Giftklecks am Ziel (4,7) |
| Reed Archer | Bogen steht, kleiner Pfeil | 2,8 | Aimed Shot: großer Schilfpfeil bleibt stecken (4,7), Piercing Reed (4,8), Reed Volley (4,7) |
| Pinecone Sniper | Kick, kleiner Bolzen | 2,8 | Pinecone Shot: Tannenzapfen zersplittert (4,7), Cone Burst (4,8), Needle Pierce (4,7) |
| Nightshade | Figur steht, Kugel | 2,7 | Thorn Bolt (4,7), Venom Splash (4,7), Toxic Bloom: Schädelwolken (4,7), Wilting Curse (4,7) |
| Hexroot | Figur steht, Irrlicht | 2,6 | Hex Splash: Hexenstern (4,7), Root Hex: Siegel am Boden (4,7), Sap Drain als Ranke (4,7), Strangle (4,8) |
| Sunpetal Sage | Breiter gelber Balken über den Helden | 1,8 | Sunbeam als schmaler Strahl (4,7), Solar Flare: Sonnenscheibe öffnet sich zum Flammenkranz um die Gruppe (4,7) |
| Thistle Sorcerer | Nadeln, Figur steht | 2,7 | Barbed Bolt (4,7), Spine Nova (4,8), Thistle Storm (4,7) |
| Mother Fern | Blatt, Figur steht | 2,6 | Frond Lash: Wedel schlagen aus dem Boden (4,7), Spore Bolt: Samenkapsel platzt (4,7) |
| Spore Shaman | Wölkchen | 2,6 | Fungal Bolt: Pilz (4,7), Spore Cloud: Sporenballen (4,7) |
| Dewdrop Lily | Tropfen | 2,7 | Dew Splash: Tropfen wird Wasserkrone (4,7), Petal Slap: große Blütenblätter (4,7) |
| Moss Mender | Wölkchen trotz "Cap Bonk" | 2,2 | Cap Bonk: Sprung mit Hut voran (4,8), Spore Splash (4,8) |
| Sprout (Diener) | Körperruck | 2,3 | Nibble (4,7) |

## Gruppe 2: Nacht (eingehängt 23.12.)
Alt: `enemyfx.js` Z. 390 bis 406, gesehen. Neu: `enemy_atk/night.js` (Gelenke, Nahkampf) und `night_cast.js` (Fernkampf, Zauber, Flüche). Zeiten wie im Wald: Abschuss bei -50 ms, Treffer bei 130 ms.

| Gegner | Alt | Note alt | Züge neu (Note) |
|---|---|---|---|
| Bone Bulwark | Ruck am Platz | 2,3 | Bone Bash: Schildstoß, Knochen fliegen (4,8), Rusty Slash: dreht sich ein, Schwert trifft (4,8) |
| Grave Warden | Schaufel kippt, kein Kontakt | 2,3 | Grave Slam: Grabstein kracht herab, Riss im Boden (4,8), Rotten Claw: Untotenhand bricht aus der Erde (4,8) |
| Blood Acolyte | Kleine Blutblase | 2,7 | Blood Splash: Blut schwappt aus dem Kelch (4,8), Bleed: kreisende Blutsichel, Wunde tropft (4,7) |
| Plague Nurse | Auch Scratch ist eine Giftwolke | 2,4 | Scratch mit der Spritze (4,7), Bile Splash: Galle aus der Laterne, blubbernde Lache (4,8) |
| Grave Hexer | Kleines Geschoss, Fluch kaum sichtbar | 2,3 | Hex Bolt: Flammenschädel, Hexenauge (4,7), Necrotic Splash: Knochenring, Sichelwirbel (4,7), Bone Curse: Rippen schließen sich (4,7), Curse of Frailty: Fluchpuppe mit drei Nadeln (4,8) |
| Moaning Wraith | Kleines Geschoss | 2,5 | Soul Touch: Hand greift die Seele (4,8), Chilling Splash: Eiskristalle wachsen (4,8), Wail: Klagegeister umkreisen das Ziel (4,7) |
| Bone Mage | Kleines Geschoss | 2,7 | Death Bolt: Zickzackblitz (4,8), Bone Storm: Knochen wirbeln um jeden Helden (4,8) |
| Banshee | Irrlicht, dünne Wölkchen | 2,3 | Shriek: Schallbögen, Sprung wie in Glas (4,7), Spectral Lance geworfen (4,8), Keening: Geisterflammen aus dem Boden, dann quer (4,7) |
| Skeleton Archer | Kein sichtbares Spannen | 2,6 | Bone Arrow (4,7), Piercing Shot (4,8), Arrow Rain: Garbe steigt und fällt (4,7) |
| Rotting Crossbowman | Heavy Bolt gleich wie Bolt | 2,5 | Bolt (4,7), Heavy Bolt: Belagerungsbolzen, starker Rückstoß (4,8), Plague Bolt: Phiole platzt (4,7) |
| Necrophyte | Kleines Geschoss | 2,7 | Grave Bolt: Sarg springt auf (4,8), Shadow Burst: Schattenzacken aus dem Runenkreis (4,7) |
| Bat Matriarch | Swoop bleibt am Platz | 2,6 | Swoop mit den Krallen (4,7), Screech: Schallringe und Schwarm (4,7) |
| Ghoul Ravager | Frenzy und Rend gleich, kein Kontakt | 2,1 | Rend (4,8), Gore: Blutsichel durch beide Helden (4,7), Frenzy: Beil, dann Biss (4,7) |
| Blood Bat | Bleibt weit weg vom Helden | 2,0 | Dive (4,7), Impale als Kreisel (4,7), Blood Frenzy: drei Bisse (4,7) |
| Phantom Shade | Kein Anlauf | 2,0 | Shadow Strike taucht hinten auf (4,8), Haunt fährt hindurch, Fratze bleibt (4,7), Soul Rend reißt die Seele heraus (4,8) |
| Crypt Stalker | Drei gleiche Dolchstöße | 2,0 | Backstab (4,8), Expose Weakness: Zielkreuz (4,8), Cursed Blade: Fluchrune (4,7), Grave Daggers: drei Geisterdolche (4,8) |
| Vampire Bat (Diener) | Kein Kontakt | 2,0 | Swoop von hinten (4,7), Blood Bite saugt sich fest (4,7), Screech: Schwindelspirale (4,7) |

## Gruppe 3: Berge (eingehängt 23.12.)
Alt: `enemyfx.js` Z. 408 bis 424, gesehen. Neu: `enemy_atk/mountain.js` (Nahkampf, Bausteine) und `mountain_cast.js` (Fernkampf, Zauber), in dieser Reihenfolge nach `fx.js` laden. Zeiten wie im Wald, Schaden unverändert bei 330 und 680 ms.

| Gegner | Alt | Note alt | Züge neu (Note) |
|---|---|---|---|
| Granite Sentinel | Ruck am Platz, kein Kontakt | 2,2 | Slab Smash: schwerer Gang, Runenplatte schlägt auf Schildhöhe ein (4,8), Stone Fist: dreht sich, freie Faust (4,7) |
| Dwarf Shieldwall | Hammer schwingt am Platz | 2,2 | Shield Bash: Anlauf, Schild voran (4,7), Hammer (4,7) |
| Runesmith Cleric | Hammer Tap war ein Runengeschoss | 2,3 | Hammer Tap prägt eine Rune ins Ziel (4,8), Rune Burst: Runenstein zerspringt in Einzelrunen (4,7) |
| Lichen Golem | Figur steht, kleines Geschoss | 2,6 | Pebble Splash: bewachsener Steinklumpen zerfällt (4,7) |
| Obsidian Hexstone | Figur steht, Kristall | 2,7 | Obsidian Bolt bleibt stecken (4,8), Shadow Quake: Kristallreihe im Boden (4,7), Cursed Shard: eigene Splitter kreisen und schlagen ein (4,7) |
| Deep Delver Hexer | Pickaxe warf Feuer | 2,2 | Pickaxe (4,8), Blasting Splash: Dynamit (4,8), Mine Gas aus Bodenspalten (4,7), Lantern Curse: Irrlicht wird zum Laternenkäfig (4,8) |
| Thunder Rune-Priest | Dünne Blitze ohne Geste | 2,9 | Lightning Bolt aus dem Stab (4,7), Thunderclap: Bodenblitz, Zacken unter jedem Helden (4,7) |
| Magma Golem | Figur steht, Feuerkugel | 2,8 | Magma Bolt (4,8), Eruption aus dem Kopf (4,8) |
| Dwarf Crossbowman | Kleines Geschoss ohne Spannen | 2,5 | Quarrel (4,7), Bolt Spray (4,7), Armor-Piercing Bolt: Bohrspitze (4,8) |
| Boulder Hurler | Hebt und wirft den Fels | 3,1 | Boulder (4,8), Rolling Boulder rollt durch beide (4,8), Gravel Spray: Fels zerplatzt (4,7); holt danach einen neuen Fels aus dem Boden |
| Golem Shaper | Bodenlinie, Meißel ohne Kontakt | 2,3 | Chisel: Hammer treibt den Meißel ins Ziel (4,8), Stone Shower: Block wird zerschlagen (4,7) |
| Earthcaller | Figur steht, Beben als Linie | 2,6 | Stone Spike (4,7), Tremor: Bodenplatten heben sich als Welle (4,8) |
| Dwarf Slayer | Fünf Züge, eine Bewegung | 2,0 | Axe Cleave (4,8), Twin Axes (4,8), Battle Rage: Kopfstoß (4,7), Hurl Axe: Axt fliegt und kehrt zurück (4,8), Battle Shout: drei Schallbögen (4,7) |
| Avalanche Golem | Rockslide ohne Steine | 2,1 | Avalanche: Sprung, beide Fäuste, Schneebrett (4,8), Pummel: linke, dann rechte Faust (4,7), Rockslide (4,7) |
| Crystal Golem | Figur steht, kleines Geschoss | 2,7 | Crystal Shard (4,7), Refract: Eissplitter-Strahl, geschliffener Kristall fächert ihn in fünf Farbstrahlen auf (4,8) |
| Dwarf Cutthroat | Ruck am Platz | 2,0 | Ambush: Rauch, taucht hinter der Reihe auf (4,7), Twin Axes: zwei Hiebe, zwei Äxte (4,7), Throat Cut: löst sich in Schattenfetzen auf, bricht am Ziel heraus (4,7); ist hinter dem Helden kein Platz (4 Helden), taucht er davor auf |
| Pebble Golem (Diener) | Wirft nichts | 1,9 | Pebble Toss: Kiesel springt über den Boden (4,7) |

## Gruppe 4: Wüste (eingehängt 23.12.)
Alt: `enemyfx.js` Z. 426 bis 442, gesehen. Neu: `enemy_atk/desert.js` (Nahkampf, Bausteine) und `desert_cast.js` (Fernkampf, Zauber), in dieser Reihenfolge nach `fx.js` laden. Zeiten wie im Wald, Schaden unverändert bei 330, 680 und 1030 ms.

| Gegner | Alt | Note alt | Züge neu (Note) |
|---|---|---|---|
| Barrel Cactus Guard | Ruck am Platz, kein Kontakt | 2,2 | Needle Ram: hüpft mit dem Fass, Helm voran (4,8), Spine Swipe: Kreisel, Stachelarm (4,7) |
| Scarab Shieldback | Hornstoß am Platz | 2,2 | Horn Charge: scharrt, galoppiert, hebelt aus (4,8), Pinch: bäumt sich auf, Kiefer (4,7) |
| Oasis Bloom | Figur fast still, Tropfen | 2,6 | Thorn: Lotosstern schließt sich als Dornenknospe (4,8), Pollen Splash: Kugel wird zu Schirmchen (4,7) |
| Aloe Healer | Figur fast still | 2,7 | Sap Splash: schießt ein Blatt ab, es bricht auf, Gel läuft herunter (4,8) |
| Scorpion Hexer | Schwanz zuckt, Tropfen klein | 2,7 | Venom Hex: Giftskorpion sticht (4,7), Sting Splash: Kristall zerspringt (4,8), Paralyzing Sting: Geisterschwanz aus dem Sand (4,7) |
| Dust Djinn | Sandwölkchen | 2,4 | Dust Curse: Sanduhr kippt und zerbricht (4,8), Sand Splash: Sandfaust (4,8), Whirl: Unterleib wird zur blauen Windhose, Oberkörper kreiselt, danach Rückverwandlung (4,8) |
| Sun Cactus Mage | Gelber Balken über den Helden | 1,7 | Solar Flare: wirft die eigene Kopfblüte, sie platzt in ein Flammenblatt je Held, Feuerblume darunter (4,8), Sun Bolt: Sonnenrad (4,8) |
| Dust Devil | Wirbelt kaum, kleine Wolke | 2,5 | Gale Bolt: Windrad (4,7), Sandblast: Steppenläufer springen heran (4,8) |
| Needle Cactus | Schießt ohne Spannen | 2,6 | Needle Shot (4,7), Long Needle: Hut fliegt, Nadel durch beide (4,8), Needle Spray: fünf Nadeln (4,7) |
| Scorpion Stinger | Tail Strike schoss eine Nadel | 2,5 | Tail Strike: Schwanz sticht wirklich (4,8), Impaling Sting: Stachel löst sich, durchbohrt beide (4,7), Barb Rain (4,7) |
| Brood Worm | Biss ohne Kontakt | 2,2 | Bite: pflügt heran, Maul schnappt (4,7), Sand Spit: Schleimballen teilt sich je Held (4,7) |
| Scarab Caller | Lichtkugel, kleine Käfer | 2,2 | Dung Bomb: Kugel zerplatzt, Fliegen (4,7), Mandible: goldene Kiefer aus dem Sand (4,8) |
| Saguaro Brute | Säbel weit vom Helden | 2,2 | Scimitar Cleave (4,7), Spine Impale: Stachelbohrer durch beide (4,8), Flurry: Säbel, dann Stachelarm (4,7) |
| Sandworm Ravager | Kein Graben, zwei Züge gleich | 2,0 | Engulf: taucht ab, Schlund von oben, Zahntrichter unten (4,8), Burrow Strike: Rücken bricht unter jedem Helden durch (4,7), Thrash: drei verschiedene Schläge (4,7) |
| Dune Burrower | Hinterhalt ohne Abtauchen | 2,0 | Ambush: bricht hinter dem Ziel hervor (4,8), Sand Fangs: zwei Giftbisse (4,7) |
| Dune Stalker | Stachel erreicht hintere Reihe nicht | 2,1 | Back Sting aus dem Sand (4,8), Sand in the Eyes: Schwanz fegt Sand hoch (4,7), Sand Slash: zwei Klingenhiebe (4,7), Find the Gap: Schere bricht den Schild auf (4,7) |
| Scarab (Diener) | Ruck am Platz | 2,1 | Frenzied Bite: drei Bisse aus wechselnder Höhe (4,7), Pinch (4,7) |

Dune Burrower und Dune Stalker tauchen vor dem Helden auf, wenn dahinter kein Platz ist (4 Helden).

## Gruppe 5: Citadel (eingehängt 23.12.)
Alt: `citadel_fx.js` ab Z. 163, gesehen. Neu: `enemy_atk/citadel.js` (Nahkampf, Bausteine) und `citadel_cast.js` (Fernkampf, Zauber), in dieser Reihenfolge nach `fx.js` laden. Schaden unverändert: Nahkampf und Spark Shower 330, 680, 1030 ms, Schützen 480 ms (150 ms Zielzeit in `citadel_fx.js`).
Haken in `citadel_fx.js`: `curseFx` wartet nur noch (320 ms, Rost 360 ms), wenn `ENATK.takes(e, it)` gilt, und die Klasse `citwind` entfällt dann.

| Gegner | Alt | Note alt | Züge neu (Note) |
|---|---|---|---|
| Brass Golem | Hammerarm trifft in der Luft | 2,6 | Hammer Arm: holt über den Kopf aus, Schlag auf Schildhöhe, Zahnrad-Prall (4,7) |
| Gatehouse Automaton | Faust am Platz | 2,5 | Portcullis Slam: Tor öffnet sich, Faust und Fallgitter schlagen zu (4,8) |
| Oilcan Mechanic | Schlüssel tippt in die Luft | 2,2 | Spanner Tap: Hüpfer, Schlüssel trifft, Deckel springt auf, Ölklecks (4,7) |
| Sawrunner | Kein Kontakt, drei gleiche Hiebe | 2,4 | Buzzsaw: sägt am Schild, Funken (4,7), Saw Frenzy: große Säge, kleine Säge, Biss (4,7) |
| Piston Brute | Kein Kontakt | 2,7 | Piston Slam: Kolbenschlag von oben mit Dampf (4,7), Double Stroke: linker, dann rechter Kolben (4,7), Ramrod: Teleskoparm fährt durch zwei Helden (4,7) |
| Clockwork Spider | Ruck am Platz | 2,1 | Verschwindet in einer Zahnradluke, taucht hinter dem Ziel auf (bei 4 Helden davor): Needle Bite (4,7), Wire Snare wickelt das Ziel in Draht (4,8) |
| Spring-Heel Stalker | Springt nicht zum Ziel | 2,1 | Spring Leap: Federsprung hinter das Ziel, Dolchhieb (4,7), Rusty Shiv: Rostwunde (4,7) |
| Assembly Line | Conveyor Slam ohne Kontakt | 2,5 | Conveyor Slam: rollt an, bäumt sich auf (4,8), Spark Shower: schweißt, glühende Zahnräder regnen auf alle (4,7) |
| Steam Medic | Kleine Dampfwolke | 2,6 | Bellows Puff: Blasebalg stößt einen Dampfring aus, springt weiter (4,7) |
| Rust Alchemist | Phiole im Bogen, gut lesbar | 3,1 | Vial Toss: orange Phiole zerspringt (4,8), Acid Flask: grüne Säure läuft herunter (4,7), Corroding Mist: flacher Rostschwaden rollt durch die Reihe und quillt an jedem Helden hoch (4,7) |
| Smog Weaver | Kleine grüne Wölkchen | 2,6 | Gas Jet: Kette grüner Flammen (4,7), Soot Splash: Rußklumpen aus dem Hut (4,7), Choking Smog: Smoghände drücken zu (4,7) |
| Tesla Coil | Blitz klar, dünn | 3,1 | Lightning Arc: verzweigter Blitz tastet sich vor und wechselt dann zweimal hart die Form, Funken springen an Kugel und Ziel über (4,8), Arc Storm: ein Kugelblitz je Held (4,7) |
| Boiler Imp | Dampfkugel klein | 2,8 | Steam Bolt: Dampfkomet mit Glutkern (4,8), Scald: Ventilrohr fährt vor jedem Helden aus dem Boden (4,7) |
| Rivet Gunner | Mündung und Niete klein | 2,9 | Rivet Shot: große Niete steckt fest (4,7), Rivet Spray: Garbe aus der Trommel (4,7), Through-Rivet: glühende Niete durch beide (4,8) |
| Steam Harpooner | Harpune lesbar, Körper starr | 3,2 | Harpoon: steckt und schwingt nach (4,8), Chain Harpoon: Kette durch beide, wird eingezogen (4,8), Scattershot: kleine Anker (4,7) |
| Workmaster | Wurf ohne Arm | 3,0 | Wrench Throw: Schlüssel packt das Ziel wie eine Mutter und dreht (4,8) |
| Drone (Diener) | Nadel und dünner Blitz | 2,7 | Zap: Sturzflug, große Blitzscheibe, starker Rückstoß (4,7), Needle Drop: fliegt hoch heran und wirft die Riesenspritze schräg durch beide (4,7) |

## Gruppe 6: Wilderer, Diener und Event-Gegner (eingehängt 23.12.)
Alt: Wilderer, Imp und Bones `enemyfx.js` Z. 444 bis 450, der Rest `eliteatk.js` Z. 596 bis 632, `ev_0812.js` Z. 201, `citadel_conductor.js` Z. 136. Neu: `enemy_atk/event.js` (Bausteine, Wilderer, Diener) und `event_cast.js` (Event-Elites, Weiche, Zustandsbilder). Ladereihenfolge: `event_pre.js` vor `core.js`, dann `fx.js`, Biome, `event.js`, `event_cast.js`. Schaden unverändert bei 330 und 680 ms. Noten nach eigener Durchsicht.
Haken in `citadel_conductor.js`: Abbruchbedingung in `enemyAction` um `(window.ENATK && ENATK.takes(e, it))` ergänzen, sonst laufen beide Fassungen.
Haltungen mit eigenem Bild haben eigene Bewegungen und kehren dorthin zurück: Marksman mit Quarry (`poacharcher1`), Conductor geduckt in der Brückenrunde (`conductor1`), Bell Warden ohne Glocke (`bellwarden1`).

| Gegner | Alt | Note alt | Züge neu (Note) |
|---|---|---|---|
| Poacher Brute | Ruck am Platz | 2,2 | Club Smash: Sprung, Stachelkeule kracht herab, Klauenzeichen der Bande als Brandmarke (4,7), Bash: Schildstoß, die Bärenfalle vom Gürtel schnappt zu (4,8) |
| Poacher Marksman | Schießt ohne Spannen | 2,6 | Aimed Shot: Jagdhabicht trägt den Pfeil (4,8), Barbed Arrow: Widerhaken durch zwei Helden (4,7), Arrow Rain: Bündel geht hoch, Pfeile bleiben stecken (4,7) |
| Poacher Cutthroat | Ruck am Platz | 2,0 | Skinning Knife und Flay: rennt als Fuchs hinter die Reihe, Schnitt von hinten (4,8 und 4,7), Dirty Cut: Giftklinge aus der Hocke (4,7) |
| Poacher Hedge-Witch | Immer derselbe Tropfen | 2,4 | Hex Bolt: Geisterhirsch (4,8), Bone Splash: Hexenbeutel platzt, Knochen und grüner Sud (4,7), Rotten Charm: fauler Talisman hängt sich um (4,7) |
| Shadow Imp | Ruck, kleines Feuer | 2,3 | Fire Bolt: grinsender Feuerkomet mit Hörnern (4,7), Hellsparks: tanzende Hornflämmchen auf alle (4,7) |
| Raised Bones | Ruck, kleiner Hieb | 2,3 | Bone Claw: wirft den eigenen Arm, er kommt zurück (4,8), Rattle Rush: zwei Bisse (4,7) |
| Dwarf Shield-Bearer | kein eigener Angriff | offen | Shield Bash: Turmschild kippt wie eine Mauer auf das Ziel (4,7) |
| Restless Dead | einfacher Baustein | 3,2 | Attack: rutscht mit dem Grabhügel heran, schlägt mit dem Grabkreuz (4,7) |
| Furious Blacksmith | Schlag am Platz | 3,3 | Hammer Blow: glühender Hammer, Amboss bleibt stehen (4,8), Molten Spray: taucht den Hammer in die Glut, schleudert Schmelze (4,7) |
| Hollow Crown Demon | Nahkampf-Baustein | 3,1 | Claw (4,7), Rend: reißt ein Loch auf (4,7), Crush: seine Krone fällt auf den Helden (4,8), Devour: großes Maul klappt zu (4,8), Unmake: schwarze Krone wächst vor der Klaue, bricht entzwei, die Hälften schließen sich von beiden Seiten um den Helden und zerspringen (4,8) |
| Crystal Giant | Faust, Lichtfunktion | 3,3 | Crystal Fist: Haken, Kristalle wachsen (4,8), Refract: Prisma aus der Brust, bricht zum Zweiten (4,7) |
| Spirit of the Bear | Nahkampf-Baustein | 3,1 | Crushing Paw: Pranke mit Tatzenabdruck (4,8), Maul: Biss (4,7) |
| Bell Warden | Wellen aus der Glocke | 3,2 | Clapper Swing: Glocke über dem Helden, Hammer als Klöppel (4,8), Lantern Strike: dreht sich, Laterne am Stab trifft, Glut (4,7), Dirge Sweep: tiefer Rundschlag, Handglocken springen zum Nachbarn (4,7). Ohne Glocke holt er gebeugt von unten aus |
| The Conductor | Stampfer mit Zug | 3,4 | Ticket Punch: locht die Fahrkarte (4,8), Brake Lever: Hebel und Stoppschild (4,8), All Aboard!: Bahn fährt durch die Reihe (4,8) |

## Sonderfiguren unter fremdem Schlüssel (eingehängt 23.12.)
Spirit Hunt und Herald in `enemy_atk/spirits.js`, Sun-Roller und Royal Scarab in `enemy_atk/scarab.js` (beide zuletzt geladen). Sie passen nur zu den Figuren aus `eart/rework_1223c.js` und `rework_1223d.js`.

| Figur | Eigenheit im Angriff |
|---|---|
| Thorn Stalker im Wolfsgeist | jeder Geisterwolf des Rudels (0, 1, 2) springt oder beißt mit |
| Reed Archer und Pinecone Sniper im Falkengeist | der Falke fliegt mit, bei Updraft schlagen die Schwingen weiter |
| Spore Shaman mit Schlangengeist | die Kobra stößt zu |
| Herald of the Crown | bläst die Fanfare, Feuer kommt aus dem Horn |
| Sun-Roller | rollt die brennende Kugel, ohne Sonne die erloschene |
| Royal Scarab | trabt an und zwickt |

## Gruppe 7: Elites Wald und Nacht (eingehängt 23.12.)
Alt: `eliteatk.js` Z. 340 bis 436. Neu: `enemy_atk/elite_fn.js` (Anschluss, Gelenke, Nahkampf) und `elite_fn_cast.js` (Fernkampf, Zauber, Gimmick-Züge). Gimmick-Züge ohne Schaden laufen im selben Zeitraster wie Flüche. Wechselt die Figur mitten im Zug ihr Bild (Kelch, Griff, Jahresring, Phantomgestalt), läuft die Bewegung weiter. Noten nach eigener Durchsicht.

| Gegner | Alt | Note alt | Züge neu (Note) |
|---|---|---|---|
| Elder Thornwood | Wurzeln beim Helden, dünner Dornenregen | 3,4 | Root Smash: springt hin, Riesenarm, je Jahresring eine Wurzel mehr (4,8), Thorn Barrage: Holzdornen aus der Krone, je Ring einer mehr (4,7), Barkskin: Rindenplatten wachsen (4,7) |
| Bloodbloom Queen | Rosenstab und Pollen | 3,4 | Bloodroot: Erdhügel wandern, Dornenwurzeln packen zu (4,8), Blood Harvest: Rose schnappt zu und trinkt (4,8), Pollen Burst: Knospe platzt als Blüte (4,8), Royal Seedling: gekrönter Samen, Blütenkranz (4,7) |
| Briarblade | Kein Kontakt | 3,0 | Cross Cut: zwei Hiebe über Kreuz (4,7), Thorn Lunge: Sprungstoß durch den Ersten (4,7), Vine Parry: geflochtener Rankenschild (4,8) |
| Thornblade | Nahkampf-Baustein | 3,0 | Backstab: taucht in die Erde, bricht hinten auf (4,8), Whirling Thorns: Dornenräder (4,7), Venom Thorn: Giftsack platzt (4,7) |
| Bramble Golem | Arm fegt, Umarmung fehlt | 3,0 | Thorn Hug: Ranken schnüren den Helden ein (4,8), Crush: Keule aus dem Sprung (4,8), Bramble Burst: wirft die Keule als Dornenball (4,8), Regrowth: Triebe und Pilze (4,7), dazu Griff-Schaden je Zug |
| Vampire Lord | Kippt starr, Biss weit vom Hals | 2,8 | Drain Bite: Biss in den Hals, Blut fließt in den Kelch (4,7), Blood Feast: Blutspieße, Bluthand, Blutwelle (4,8), Drink Deep: Kralle, dann leert er den Kelch (4,8), Bat Swarm (4,7) |
| Lich King | Geste schwach | 3,4 | Curse of Ages: Knochenzeiger weben ein Spinnweben-Zifferblatt, Risse (4,7), Soul Burst: gekrönte Seele zerfällt in kleine (4,8), Frost Nova: Schneeflocke und Eiszapfen (4,8), Rising from death: Seelenflammen richten ihn auf (4,7) |
| Necromancer | Fast still | 3,0 | Soul Drain: Stabschädel beißt, Seele fliegt heim (4,8), Dark Mending: Knochennadel, Kreuzstiche an allen Verbündeten (4,7), Raise Dead: Knochen setzen sich zusammen (4,8) |
| Phantom Duelist | Bleibt am Platz | 2,9 | Neue Figur (`eart/rework_1223e.js`), eigene Datei `enemy_atk/duelists.js`. Lunge: Klingengruß, dann gestreckter Ausfall, der beide durchstößt; Flurry: hoch, tief, Herz, dazwischen als Nachbild; Riposte: kreuzt Degen und Dolch, steht hinter dem Letzten |
| The Master of the House (Event) | Figur und Züge des Duelisten | 2,9 | Neue Figur, dieselbe Datei, erkannt am Bild. Lunge: bläst die Kerzenflamme durch alle; Flurry: glühender Schürhaken, drei Hiebe; Riposte: zergeht im Kerzenrauch, hängt den Letzten von hinten ein |

Beim Einhängen: `event_pre.js` muss vor `core.js` laden; in `eliteatk.js` die Abbruchbedingung zu `if(!cfg || (window.ENATK && ENATK.takes(e, it)))` ergänzen.

## Gruppe 8: Elites Berge und Wüste (eingehängt 23.12.)
Alt: `eliteatk.js` Z. 437 bis 529, Grimhorn und Reiter überschrieben in `citadel_p3atk.js` Z. 306 und 325. Neu: `enemy_atk/elite_md.js` (Zerlegung, Nahkampf) und `enemy_atk/elite_md_cast.js` (Fernkampf, Zauber, Gimmick-Züge), beide in dieser Reihenfolge **nach** `elite_fn.js` laden. Noch nicht eingehängt. Alle 31 Züge, Schadenszeiten unverändert.

| Gegner | Alt | Neue Darstellung je Zug | Note neu |
|---|---|---|---|
| Granite Titan (`granitetitan`) | 3,3 | Titan Fist: Schwinger mit der echten Faust, Felssplitter und Rune. Earthquake: beide Fäuste, Felskamm läuft durch die Reihe, Platten kippen hoch. Stone Skin: Platten reißen aus dem Boden auf den Körper. Alle Plattenstufen | 4,8 / 4,8 / 4,8 |
| Dwarf Thane (`dwarfthane`) | 3,3 | Hammerfall: Sprung und Hammer, Rune. Shield Throw: echter Schild durch zwei Helden, kommt im Bogen auf den Arm zurück. War Horn: Hammer abgestellt, echtes Horn am Mund, Runensteine heben den Tank aus dem Boden | 4,8 / 4,8 / 4,7 |
| Storm Rune-Shaman (`runeshaman`) | 3,4 | Gather Storm: Gewitterwolke, Runensteine kehren in den Ring zurück. Static Charge: geladener Stein hüpft durch zwei Helden. Lightning Storm!: je Schlag ein Runenstein aus dem Ring, letzter aus dem Stab | 4,7 / 4,7 / 4,8 |
| Grimhorn (`grimhorn`) | 3,5 | Trample: Sprung über das Ziel, Fährten. Tusk Sweep: Stoßzähne, Schneewelle. Gore: Haken links, dann Aufwärtsstoß. Bellow: Frostfahne, Eisplatten. Der Reiter geht mit | 4,7 / 4,7 / 4,8 / 4,7 |
| Grimrider (`grimrider`) | 3,3 | Spot Prey: Eissplitter stempelt die Fährte aufs Ziel. Spear Toss: Eisspeer durch zwei Helden. War Horn: Mammutgeist, Kriegsrunen. Axe Chop: Sprung und Axt. Shield Up: Schild im Boden, Eishauer | 4,7 / 4,8 / 4,7 / 4,8 / 4,7 |
| Colossal Sandworm (`colossalworm`) | 3,3 | Burrow: taucht kopfüber ab. Emerge & Devour: Rückenplatten pflügen zum Ziel, Maul schnappt von oben und unten. Sand Quake: Leib schlägt auf, Sandwogen. Choking: würgt, spuckt den Schild aus | 4,7 / 4,8 / 4,8 / 4,7 |
| Scarab Queen (`scarabqueen`) | 3,0 | Lay Eggs: Eier fliegen im Bogen in ihre Mulden. Acid Spray: Säure als Kobra, zerplatzt, tropft. Royal Mandible: Kiefer packt, Lapiszange | 4,7 / 4,8 / 4,7 |
| Cactus Warlord (`cactuswarlord`) | 3,3 | Whirling Scimitars: Kreisel, je Held ein Säbelkreuz, Stacheln je nach Thorns. Spine Lance: Kaktuslanze durch zwei Helden, Blüte an der Wunde. Desert Fury: zwei Säbelhiebe | 4,7 / 4,8 / 4,7 |
| Mirage Djinn (`miragedjinn`) | 3,3 | Sandstorm Curse: Sandkopf des Djinn rollt durch die Reihe, Sandringe. Mirage Strike: Trugbilder stürzen aufs Ziel, der echte schlägt zu. Sand Blast: Sandkugeln zu Glas, dann Sandhände | 4,8 / 4,7 / 4,7 |

Hinweise: Wechselt ein Bild mitten im Zug ohne `updateUnit` (Schildwall des Thane), zieht ein Beobachter in `elite_md.js` die Bewegung ins neue Bild. Stehen zwei Elites nebeneinander, ruht `fgEliteSpriteFit` (Größenanpassung an den Abstand), solange eine von ihnen selbst einen Zug spielt (siehe Einhängen). Bei vier Helden steht der Djinn für Mirage Strike vor dem Nachbarn des Ziels (kein Platz am Rand).

## Gruppe 9: Elites Citadel (eingehängt 23.12.)
Alt: `eliteatk.js`, `citadel_p3atk.js` Z. 112 bis 304. Neu: `enemy_atk/elite_ct.js` (Zerlegung, Dreadnought, Nahkampf der Zwillinge) und `elite_ct_cast.js` (Fernzüge der Zwillinge, Marionettist, Great Clock), beide nach `elite_fn.js`. The Conductor steht in Gruppe 5. Noten nach eigener Durchsicht.

| Gegner | Alt | Note alt | Züge neu (Note) |
|---|---|---|---|
| The Steam Dreadnought | Kolbenfaust mit weißem Balken | 3,4 | Grind: stampft hin, zwei Zahnräder mahlen (4,8), Piston Punch: Faust an der Messingschere durch beide Ziele (4,8), Steamroll: Walze klappt vor, glüht ab Druck 2 (4,8), Full Steam!: Dampfstier, Größe nach Druck (4,7), Venting: Helm tanzt als Kesseldeckel (4,7) |
| The Grand Marionettist | Fäden quer übers Feld | 3,5 | Tangle: Spielkreuze wirbeln, Kordeln schnappen zu (4,7), Jig: Steptanz, Tritt mit Federknie, Pirouette (4,8), Curtain Call: reißt je Schlag am Kreuz, Pritsche trifft, geraffter Vorhang fährt von beiden Seiten herein und hinaus, Verbeugung im letzten Ruck (4,7) |
| Tick und Tock | Rücken nur am Platz | 3,4 | Pincer: Tick von vorn mit Kupferzange, Tock rollt nach hinten mit Silberzange (4,8), Crossfire: Federklinge und Zeigerkreuz (4,7), Mainspring: Spiralfeder und Metronom (4,7). Tempo vergrößert die Treffer, Off Beat lässt Kopf und Zeiger ruckeln |
| The Great Clock | Zeiger und Pendel | 3,5 | Pendulum Swing: Pendel schwingt aus dem Kasten, Ziffer zeigt die Reststunden (4,8), Cog Spit: Kuckuck speit ein Zahnrad, Teile treffen die Nachbarn (4,8), Chime: Glocke, Schranktüren fallen zu (4,7), Midnight Toll: Boden-Zifferblätter, Zeiger schlägt auf Zwölf (4,8) |

Beim Einhängen: in `eliteatk.js` die Bedingung aus Gruppe 7; in `citadel_p3atk.js` (tollWind, um Z. 345) `&& !(window.ENATK && ENATK.takes(e, e.intent))` ergänzen, sonst stellen beide die Uhr.

## Gruppe 10: Biom-Bosse
Alt: `eliteatk.js` Z. 530 bis 595, Gearheart `citadel_p3atk.js` Z. 187 bis 274, dazu `bossart5.js` und `citadel_boss.js`. Neue Datei: `enemy_atk/bosses.js`. Gesehen wurden nur die Züge der ersten Phase.
Morrgan, Malgrath und Vaelor: `enemy_atk/boss_a.js` und `boss_a_cast.js`, in dieser Reihenfolge nach `elite_fn.js` geladen, seit 23.12. eingehängt. Neue Bosse hängen sich über `ENFX.BO.DEF` an (Schlüssel = Anfang von `dataset.eaSig`).

Khepri und Archimedes: `enemy_atk/boss_b.js` und `boss_b_cast.js`, in dieser Reihenfolge nach `boss_a.js` geladen, seit 23.12. eingehängt. Thron und Khepri über `ENFX.BO.DEF`, die Arme über `ENFX.EL.DEF`.

| Gegner | Schadenszüge und Flüche | Heutige Darstellung | Note | Grundlage |
|---|---|---|---|---|
| Morrgan the Shapeshifter (`morrgan`), Wolf | Flanking Pounce | Wolf blieb am Platz, 2,9. Neu: springt geduckt über die Reihe zum Letzten, Pranken, Biss mit Kieferabdruck, Prankenhieb, Sprung zurück mit Blick nach vorn | 4,8 | neu, `boss_a.js` |
| Malgrath, the Hollow King (`malgrath`) | alle Züge, 3 Phasen | Schwert traf weit vor dem Helden, 3,3. Neu: Sovereign's Edge Stoß mit der echten Spitze (4,8), Dread Command Königssiegel aus der Rolle (4,7), Royal Execution Geisterfallbeil je Marke (4,8), ohne Marken Geisterkrone (4,7), Call the Shadows Pfuhl mit Krallenhänden (4,7), Molten Cleave Glutklinge und Lavakamm (4,8), Hellfire Glutspalten und Feuerkronen (4,8), Gathering Doom Seelen und Geisterplatten (4,7), Cataclysm Geisterklingen aus dem Boden (4,8) | 4,7 | neu, `boss_a_cast.js` |
| Vaelor, the Aegis Colossus (`vaelor`) | alle Züge | Laser breit über beide Helden, Schildstoß ohne Kontakt, 3,4. Neu: Raise Aegis Sechseckplatten und Eiskamm (4,8), Charging Sechseckringe in den Kern, unter halbem Leben Reif (4,7), Annihilation Beam Kristallprisma aus dem weißglühenden Brustkern (am Kern breit und rötlich, dann eisblau), Schild unten auf den Boden gestemmt, schräg durch alle Helden bis in den Boden dahinter, Ringe je Schicht (4,7), Shield Bash Schildfläche, dann Schildkante (4,8), Staggered (4,7) | 4,7 | neu, `boss_a_cast.js` |
| Khepri, the Sun Devourer (`khepri`) | alle Züge, 3 Phasen | Solar Beam endete in der Luft, Bisse und Sunset ohne Kontakt, 3,5. Neu: Rising Sun hebt die Sonne aus dem Sand, gefiederte Schwingen legen sich um den Panzer (4,7), Solar Beam als goldener Ankh durch die Reihe, Phase 2 Ras Barke mit Flammenspur (4,8), Sun Flare Auge des Ra mit Feuertränen, Phase 2 Feuerskarabäen (4,7), Sunset rollt die Sonne über das Ziel, Untergang zwischen zwei Hügeln (4,8), Emerge Sandhügel wandert, Ausbruch, Sprung zurück (4,8), Sand Tomb Stufengrab (4,8), Umbral Bite Flug, Zange, Lichtfinsternis (4,7), Black Corona Kronen aus dunklem Feuer (4,7), Devour the Sun Umbra-Kiefer zerbeißen die letzte Sonne (4,8) | 4,7 | neu, `boss_b.js` |
| Morrgan als Bär, Schlange, Falke | Maul, Venom Fang, Diving Talons | Vorher eigene Funktionen, 3,2. Neu: Bär brüllt, stapft heran, beide Pranken, danach Rindenplatten (4,7); Schlange gleitet heran, Hals stößt vor, Fänge, Gift spritzt auf Nachbarn (4,8); Falke stürzt zweimal mit den Fängen, Risse bei Brittle (4,8) | 4,7 | neu, `boss_a.js` |
| Archimedes Gearheart (`gearheart`), vier Arme (`armsaw`, `armcannon`, `armgrabber`, `armrepair`) | alle Züge, 3 Phasen, Mk II, Overclocked | Eigene Funktionen je Arm, Säge und Flail vor dem Helden, Kette und Blitze dünn, 3,6. Neu: Directing Lochkarten (4,7), Steam Jet Dampfgeist des fehlenden Arms (4,7), Dome Pulse Glaskuppel je Held (4,8), Spark Spray Feuerräder (4,8), Flail Kettenflegel mit Zahnrad (4,8), Meltdown Glutwelle und Pilzwolken (4,7), Buzzsaw echtes Sägeblatt, Mk II blauer Doppelschnitt (4,8), Back-Row Shell Granate, Mk II drei Teilgranaten (4,7), Haul In Scherengitter mit echter Klaue (4,8), Patch Up fährt hin und nietet Platten auf (4,7). Reactor Core und Standby greifen nicht an | 4,7 | neu, `boss_b_cast.js` |

## Gruppe 11: Ommathra (eingehängt 23.12.)
Alt: `ommathra.js`, `ommathra_art.js`, `ommathra_echo.js`, `ommathra_glitch.js`. Neu: `enemy_atk/ommathra.js` (alle Züge und Szenen), `enemy_atk/ommathra_echo_atk.js` (Echos schlagen und schießen). Seit 23.12. eingehängt; die alten Szenen in `ommathra_art.js` sind gelöscht (dort nur noch Bild, Klang und Zeitgeber). Vergleich: `bilder/pruefung/angriffe/ommathra.mp4`.

| Zug oder Szene | Alt | Neu | Note |
|---|---|---|---|
| Withering Stare (1) | 2,8 | Lid presst zu, Auge reißt auf, schwarzgoldener Blick bohrt sich in den Helden, Augensiegel bleibt | 4,8 |
| Grasp (1) | 2,4 | Arme stoßen in den Boden, Riss läuft zur Gruppe, Tentakel brechen auf und umschlingen (vorn und hinten geteilt), Zug | 4,8 |
| Slow Blink (1), Reflect (2), Recall (3) | 2,3 | Arme klappen vor das Lid; Kristallblende mit durchblickendem Auge; Kristalle ziehen die Erinnerung zurück in den Körper | 4,7 |
| Lance (2) | 2,8 | Kristallspeere wachsen aus dem Rücken und fliegen in die Ziele | 4,7 |
| Shatterglass (2) | 2,2 | Panzer bläht sich, Kristalle bersten, Scherben je Held | 4,7 |
| Undertow (3) | 2,2 | Bodenloser Sog, Tentakel mit Haken zieht den Helden | 4,7 |
| Shard Storm (3) | 2,4 | Scherben kreisen um den Körper, zwei Wellen zu den alten Trefferzeiten | 4,7 |
| Singularity (4) | 2,3 | Aufladen im Auge geht ohne Sprung in das Schwarze Loch über | 4,8 |
| Abyssal Stare (4) | 2,8 | Blick aller Augen, Abgrundauge öffnet sich hinter dem Helden | 4,8 |
| Phasenwechsel 1 zu 2, 2 zu 3, 3 zu 4 | 2,5 | Ketten sprengen, Kristalle brechen durch; Horn bricht ab; Kristalle werden verschluckt, Risse aus Licht, Portal mit Zahnkranz, das Auge springt auf | 4,8 |
| Watched, Fixated | 2,2 | Blick zieht zum Boden, Augensiegel öffnet sich unter den Füßen (hinter dem Helden) | 4,7 |
| Learn, Forget | 2,8 / 2,6 | Erinnerungen fliegen in den Körper; Kristall bricht, Erinnerung kehrt zum Helden zurück | 4,7 |
| Echo erscheint, zerfällt, setzt sich zusammen | 2,2 | Spiegel wächst aus dem Boden, Echo tritt heraus, Glas bricht | 4,7 |
| Echos handeln | 2,0 | Alle 24 Subklassen: eigene Haltung und Waffe aus den Heldenangriffen, laufen bis vor die vordere Reihe; fern Pfeil, Note oder Schattengeschoss; hintere Ziele per Schattensichel | 4,7 |
| Auftritt, Tod | 2,4 / 2,6 | Auge öffnet sich im Dunkel, Körper zieht sich heraus; Auge reißt, Körper fällt in sich zusammen, letzter Blick, Erinnerungen kehren heim | 4,8 |
| Karten-Glitch (`ommathra_glitch.js`) | 4,7 | bleibt | 4,7 |

Aufbau: beide Dateien stehen in `_EA` (`ev2/enemy_atk.py`) am Ende; `ommathra.js` setzt die leeren `let ommaCharge … ommaFinale` aus `ommathra_art.js`. `flyCard` in `ommathra_echo.js` ruft `OMEA.wind`. Klasse `om-gone` an der Einheit blendet Leiste, Absicht, Status und Namensschild zusammen mit der Figur aus. Test: `tests/ommathra_kampf_t.py` (ganzer Kampf, 1 bis 4 Helden, Koop, ruhig).
Behobene alte Fehler: Die CSS-Animation `omEchoFl` überdeckte das Ein- und Ausblenden der Echos; Echos führten nie eine Angriffsbewegung aus.

## Aufteilung
Jede Gruppe schreibt nur in ihre eigene Datei. `core.js` und `fx.js` bleiben für alle gesperrt; fehlt ein Baustein, kommt er in die eigene Datei. Parallel möglich: 2, 3, 4, 5, 6 sowie 7, 8, 9, 10. Empfohlene Reihenfolge: erst 2 bis 5 (schwächste Noten, häufigste Gegner), dann 10, 7, 8, 9, 6, 11.

## Anschluss im Spiel
1. `ev2/enemy_atk.py` (letzter Schritt in `post29.py`) lädt die Dateien aus `_EA`: `event_pre` vor `core`, jede `_cast` nach ihrer Grunddatei, `elite_fn` vor allen anderen Elites und Bossen.
2. `enemyTurn` ruft vor `await sleep(200);` `ENATK.ready(e)` auf (setzt dieselbe Datei ein).
3. Wo `ENATK.takes(e, it)` wahr ist, tritt `eliteatk.js` zurück. Ein Gegner, dessen Bild nicht zur Zerlegung passt, macht nur die Grundbewegung (`lunge`) mit normalem Treffer.
4. `elite_md.js` umhüllt `fgEliteSpriteFit` und muss nach `elite_fn.js` und nach der Definition im Spiel laden. Die Anpassung ruht nur, solange eine lebende Elite dieser Gegnerseite selbst einen Zug spielt. Sie wird sofort nachgeholt bei Zugende, Abbruch, Tod oder Bildwechsel, spätestens nach 5 s.
5. Klang: `clip.snd`, sonst `ENEMYFX.CFG[key].snd`; Flüche ohne Schaden spielen `clip.snd` oder `'curse'`.
