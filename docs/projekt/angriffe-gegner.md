# Angriffe der Gegner: Bestandsaufnahme und Arbeitsplan

Stand 23.12.2026. Ziel des Nutzers: jeder Angriff mindestens 4,7 von 5.
Die Noten sind eine Selbsteinschätzung des Grafikers, keine Freigabe. "gesehen" = Standbilder der alten Fassung bei 290, 345 und 430 ms nach Zugbeginn, bei normalen Gegnern höchstens zwei Angriffsarten, bei Elites drei. Weitere Züge derselben Zeile sind daraus und aus dem Code abgeleitet. "Code" = nur aus dem Code geschätzt, vor der Arbeit erst ansehen.

## So läuft ein Gegnerangriff
- `enemyTurn`: 200 ms Pause, dann je Treffer `retrigger(e.el, 'lunge')`, nach 130 ms Schaden und `slashFx`. Mehrfachtreffer im Abstand von 350 ms, `OPT.speed` skaliert alles.
- Normale Gegner aller Biome und Wilderer: `ev2/c30/enemyfx.js`, `CFG[key]` ab Z. 372, 13 gemeinsame Bewegungen.
- Normale Citadel-Gegner: `ev2/c30/citadel_fx.js` (Tabelle ab Z. 163).
- Elites, Bosse, Event-Elites: `EATK` in `ev2/c30/eliteatk.js`. Citadel überschreibt oder ergänzt in `citadel_p3atk.js` und `citadel_conductor.js`, Events in `ev_0812.js` und `ev_art_0812.js`.
- Neue Fassung: `ev2/c30/enemy_atk/` (`core.js` Zeitleiste und Gelenke, `fx.js` Effekte, `forest.js` Wald Gelenke und Nahkampf, `forest_cast.js` Wald Fernkampf und Zauber). Noch nicht eingehängt.

## Gemeinsame Schwächen der alten Fassung
- Nahkampf: Die Figur ruckt rund 60 px, Waffe und Held berühren sich nie. Der Treffer erscheint ohne Ursache am Helden.
- Kein Ausholen: Die 200-ms-Pause vor dem Schlag ist leer.
- Alle Züge eines Gegners sehen gleich aus, egal wie sie heißen. Mehrfachtreffer wiederholen denselben Ruck.
- Fernkampf: Der Schütze bewegt sich kaum (6-px-Rückstoß), Geschosse sind klein. Sonnenstrahlen legen einen breiten Balken über die Helden.

## Gruppe 1: Wald (neu, wartet auf Freigabe)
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

## Gruppe 2: Nacht (neu, wartet auf Freigabe)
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

## Gruppe 3: Berge (neu, wartet auf Freigabe)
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

## Gruppe 4: Wüste (neu, wartet auf Freigabe)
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

## Gruppe 5: Citadel (neu, wartet auf Freigabe)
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

## Gruppe 6: Wilderer, Diener und Event-Gegner
Alt: Wilderer, Imp und Bones `enemyfx.js` Z. 444 bis 450, der Rest `eliteatk.js` Z. 596 bis 632, `ev_0812.js` Z. 201, `ev_art_0812.js` Z. 428, `citadel_conductor.js` Z. 136. Neue Datei: `enemy_atk/events.js`. In meiner Aufnahme fehlte bei drei Wilderern das Figurenbild (nur mit Prüfaufbau in fremdem Biom gesehen, nicht im echten Event geprüft).

| Gegner | Schadenszüge und Flüche | Heutige Darstellung | Note | Grundlage |
|---|---|---|---|---|
| Poacher Brute (`poachbrute`) | Bash, Club Smash | Ruck am Platz, Waffe erreicht den Helden nicht | 2,2 | Code |
| Poacher Marksman (`poacharcher`) | Arrow Rain, Barbed Arrow, Aimed Shot | Schießt ohne sichtbares Spannen, kleines Geschoss | 2,6 | gesehen |
| Poacher Cutthroat (`poachknife`) | Skinning Knife, Flay, Dirty Cut | Ruck am Platz, Waffe erreicht den Helden nicht, hintere Reihe | 2,0 | Code |
| Poacher Hedge-Witch (`poachhex`) | Bone Splash, Hex Bolt, Rotten Charm | Alles derselbe Schleimtropfen | 2,4 | Code |
| Shadow Imp, Raised Bones | je Grundangriff | Ruck, kleines Feuer oder Hieb | 2,3 | Code |
| Dwarf Shield-Bearer | Grundangriff | keine eigene Zeile in `CFG` gefunden, Zuordnung vorher klären | offen | Code |
| Furious Blacksmith (`smith`) | Hammer Blow, Molten Spray | Körperteile bewegen sich, Schlag am Platz | 3,3 | Code |
| Hollow Crown Demon | Grundangriff, Devour | Nahkampf-Baustein | 3,1 | Code |
| Crystal Giant | Crystal Fist, Refract | Faust plus eigene Lichtfunktion | 3,3 | Code |
| Spirit of the Bear | Crushing Paw, Maul | Nahkampf-Baustein | 3,1 | Code |
| Bell Warden, Restless Dead | Glockenschlag; Grundangriff | Wellen aus der Glocke; Diener mit einfachem Baustein | 3,2 | Code |
| The Conductor | Area, All Aboard | Stampfer mit Zug | 3,4 | Code |

## Gruppe 7: Elites Wald und Nacht
Alt: `eliteatk.js` Z. 340 bis 436. Neue Datei: `enemy_atk/elites_a.js`. Bei Elites wurden höchstens drei Angriffsarten je Gegner angesehen, Beschwörungen und Machtzüge nicht.

| Gegner | Schadenszüge und Flüche | Heutige Darstellung | Note | Grundlage |
|---|---|---|---|---|
| Elder Thornwood (`thornwood`) | Root Smash, Thorn Barrage | Wurzeln brechen beim Helden hervor, Dornenregen dünn | 3,4 | gesehen |
| Bloodbloom Queen (`bloodbloom`) | Blood Harvest, Pollen Burst | Rosenstab und Pollen, Stamm lebt mit | 3,4 | gesehen |
| Briarblade (`briarblades`) | Thorn Lunge, Cross Cut | Körperteil schlägt aus, Kontakt fehlt, nur kleiner Ausfall | 3,0 | gesehen |
| Bramble Golem (`bramblegolem`) | Thorn Hug, Bramble Burst | Arm fegt, "Thorn Hug" umarmt niemanden | 3,0 | gesehen |
| Vampire Lord (`vampirelord`) | Drain Bite, Blood Feast, Drink Deep | Kippt starr nach vorn, Biss weit vom Hals | 2,8 | gesehen |
| Lich King (`lichking`) | Curse of Ages, Soul Burst, Frost Nova | Frostzacken und Seelenball gut, Geste schwach | 3,4 | gesehen |
| Necromancer (`necromancer`) | Soul Drain | Figur fast still | 3,0 | gesehen |
| Phantom Duelist (`phantomduel`) | Riposte | Riposte bleibt am Platz | 2,9 | gesehen |
| Thornblade (Partner der Briarblade) | wie Briarblade plus Doppelhieb | Nahkampf-Baustein | 3,0 | Code |

## Gruppe 8: Elites Berge und Wüste
Alt: `eliteatk.js` Z. 437 bis 529, Grimhorn und Reiter überschrieben in `citadel_p3atk.js` Z. 306 und 325. Neue Datei: `enemy_atk/elites_b.js`.

| Gegner | Schadenszüge und Flüche | Heutige Darstellung | Note | Grundlage |
|---|---|---|---|---|
| Granite Titan (`granitetitan`) | Earthquake, Titan Fist | Faust groß und schwer, trifft in der Luft | 3,3 | gesehen |
| Dwarf Thane (`dwarfthane`) | keine erfasst | Hammerfall, Schildwurf, Horn als eigene Bausteine | 3,3 | Code |
| Storm Rune-Shaman (`runeshaman`) | Gather Storm (1/2), Static Charge (2/2), Lightning Storm! | Blitze gut, Körper steif | 3,4 | gesehen |
| Grimhorn (`grimhorn`) | Trample, Tusk Sweep | Mammut stampft an, Rüssel lebt; Weg endet weit vor dem Helden | 3,5 | gesehen |
| Colossal Sandworm (`colossalworm`) | Emerge & Devour, Sand Quake | Beugt sich herab, verschlingt niemanden | 3,3 | gesehen |
| Scarab Queen (`scarabqueen`) | Acid Spray, Royal Mandible | Säure klein, Kiefer ohne Kontakt | 3,0 | gesehen |
| Cactus Warlord (`cactuswarlord`) | Whirling Scimitars, Spine Lance, Desert Fury | Säbel und Lanze lesbar, Reichweite fehlt | 3,3 | gesehen |
| Mirage Djinn (`miragedjinn`) | Sandstorm Curse, Sand Blast | Trugbilder stark, Sandbälle klein | 3,3 | gesehen |
| Grimrider | Speerwurf, Axthieb | Eigene Bausteine | 3,3 | Code |

## Gruppe 9: Elites Citadel
Alt: `eliteatk.js`, `citadel_p3atk.js` Z. 112 bis 304. Neue Datei: `enemy_atk/elites_c.js`.

| Gegner | Schadenszüge und Flüche | Heutige Darstellung | Note | Grundlage |
|---|---|---|---|---|
| The Steam Dreadnought (`juggernaut`) | Grind, Piston Punch, Steamroll, Full Steam! | Kolbenfaust fährt aus, Weg lesbar; weißer Balken wirkt unfertig | 3,4 | gesehen |
| The Grand Marionettist | siehe `gegnerliste.md` | Eigene Züge mit Fäden | 3,5 | Code |
| Tick und Tock | siehe `gegnerliste.md` | Gespiegelte Zwillingszüge | 3,4 | Code |
| The Great Clock | siehe `gegnerliste.md` | Zeiger und Pendel | 3,5 | Code |

## Gruppe 10: Biom-Bosse
Alt: `eliteatk.js` Z. 530 bis 595, Gearheart `citadel_p3atk.js` Z. 187 bis 274, dazu `bossart5.js` und `citadel_boss.js`. Neue Datei: `enemy_atk/bosses.js`. Gesehen wurden nur die Züge der ersten Phase.

| Gegner | Schadenszüge und Flüche | Heutige Darstellung | Note | Grundlage |
|---|---|---|---|---|
| Morrgan the Shapeshifter (`morrgan`) | Flanking Pounce | Wolf bleibt beim "Pounce" am Platz | 2,9 | gesehen |
| Malgrath, the Hollow King (`malgrath`) | Sovereign's Edge, Dread Command, Royal Execution | Schwert schwingt schwer, trifft weit vor dem Helden | 3,3 | gesehen |
| Vaelor, the Aegis Colossus (`vaelor`) | Raise Aegis, Annihilation Beam, Shield Bash | Laser stark, aber breit über beide Helden; Schildstoß ohne Kontakt | 3,4 | gesehen |
| Khepri, the Sun Devourer (`khepri`) | Solar Beam, Sun Flare, Sunset | Sonnenlauf und Sunset stark; Solar Beam endet beim Treffer in der Luft | 3,5 | gesehen |
| Morrgan als Bär, Schlange, Falke | je Hauptangriff | Eigene Funktionen | 3,2 | Code |
| Archimedes Gearheart, Arme und Kern | siehe `gegnerliste.md` | Eigene Funktionen je Arm | 3,6 | Code |

## Gruppe 11: Ommathra
Alt: `ommathra.js`, `ommathra_art.js`, `ommathra_echo.js`, `ommathra_glitch.js`. Neue Datei: `enemy_atk/ommathra.js`. Noch nicht angesehen, daher keine Note. Zuletzt machen: Echos nutzen die Heldenangriffe und hängen damit an der Überarbeitung der Helden.

## Aufteilung
Jede Gruppe schreibt nur in ihre eigene Datei. `core.js` und `fx.js` bleiben für alle gesperrt; fehlt ein Baustein, kommt er in die eigene Datei. Parallel möglich: 2, 3, 4, 5, 6 sowie 7, 8, 9, 10. Empfohlene Reihenfolge: erst 2 bis 5 (schwächste Noten, häufigste Gegner), dann 10, 7, 8, 9, 6, 11.

## Einhängen (erst nach Freigabe)
1. `core.js`, `fx.js` und die Biom-Dateien in `ev2/c30.py` nach `enemyfx.js` laden.
2. In `enemyTurn` direkt vor `await sleep(200);` aufrufen: `if(window.ENATK) ENATK.ready(e);`
3. In `enemyfx.js` die Abbruchbedingung um `(window.ENATK && ENATK.takes(e, it))` ergänzen, damit nicht beide Fassungen laufen.
4. Für Elites und Bosse braucht `eliteatk.js` später dieselbe Abfrage, für die Citadel `citadel_fx.js`.
5. Nach Freigabe aller Gruppen die alten `CFG`-Angriffsdaten und ungenutzten Bewegungen löschen (Regel "Ersetzen heißt löschen"). Die Todesdaten `d:` in `CFG` bleiben.
