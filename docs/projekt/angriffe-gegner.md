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

## Gruppe 2: Nacht, normale Gegner
Alt: `enemyfx.js` Z. 390 bis 406. Neue Datei: `enemy_atk/night.js`.

| Gegner | Schadenszüge und Flüche | Heutige Darstellung | Note | Grundlage |
|---|---|---|---|---|
| Bone Bulwark (`bonebulwark`) | Bone Bash, Rusty Slash | Ruck am Platz, Waffe erreicht den Helden nicht | 2,3 | gesehen |
| Grave Warden (`gravewarden`) | Grave Slam, Rotten Claw | Schaufel kippt, kein Kontakt | 2,3 | gesehen |
| Blood Acolyte (`bloodacolyte`) | Blood Splash, Bleed | Figur fast still, kleines Geschoss (Blutblase) | 2,7 | gesehen |
| Plague Nurse (`plaguenurse`) | Scratch, Bile Splash | Auch "Scratch" ist eine Giftwolke | 2,4 | gesehen |
| Grave Hexer (`gravehexer`) | Bone Curse, Curse of Frailty, Hex Bolt, Necrotic Splash | Figur fast still, kleines Geschoss, Fluch kaum sichtbar | 2,3 | gesehen |
| Moaning Wraith (`moaningwraith`) | Chilling Splash, Soul Touch, Wail | Figur fast still, kleines Geschoss | 2,5 | gesehen |
| Bone Mage (`bonemage`) | Death Bolt, Bone Storm | Figur fast still, kleines Geschoss | 2,7 | gesehen |
| Banshee (`banshee`) | Shriek, Spectral Lance, Keening | "Spectral Lance" ist nur ein Irrlicht, Schreie als dünne Wölkchen | 2,3 | gesehen |
| Skeleton Archer (`skelarcher`) | Bone Arrow, Piercing Shot, Arrow Rain | Schießt ohne sichtbares Spannen, kleines Geschoss | 2,6 | gesehen |
| Rotting Crossbowman (`rotcrossbow`) | Heavy Bolt, Bolt, Plague Bolt | Schießt ohne sichtbares Spannen, kleines Geschoss, Heavy Bolt gleich wie Bolt | 2,5 | gesehen |
| Necrophyte (`necrophyte`) | Grave Bolt, Shadow Burst | Figur fast still, kleines Geschoss | 2,7 | gesehen |
| Bat Matriarch (`batmother`) | Screech, Swoop | Schwarm gut, "Swoop" bleibt am Platz | 2,6 | gesehen |
| Ghoul Ravager (`ghoulravager`) | Rend, Frenzy, Gore | Ruck am Platz, Waffe erreicht den Helden nicht, Frenzy und Rend gleich | 2,1 | gesehen |
| Blood Bat (`bloodbat`) | Impale, Dive, Blood Frenzy | Sturzflug bleibt weit weg vom Helden | 2,0 | gesehen |
| Phantom Shade (`shade`) | Shadow Strike, Haunt, Soul Rend | Schlag auf die hintere Reihe ohne Anlauf | 2,0 | gesehen |
| Crypt Stalker (`cryptstalker`) | Cursed Blade, Grave Daggers, Backstab, Expose Weakness | Drei Dolchstöße sehen gleich aus, kein Kontakt | 2,0 | gesehen |
| Vampire Bat (`nightbat`) | Swoop, Blood Bite, Screech | Sturzflug ohne Kontakt | 2,0 | gesehen |

## Gruppe 3: Berge, normale Gegner
Alt: `enemyfx.js` Z. 408 bis 424. Neue Datei: `enemy_atk/peaks.js`.

| Gegner | Schadenszüge und Flüche | Heutige Darstellung | Note | Grundlage |
|---|---|---|---|---|
| Granite Sentinel (`granitesentinel`) | Slab Smash, Stone Fist | Ruck am Platz, Waffe erreicht den Helden nicht | 2,2 | gesehen |
| Dwarf Shieldwall (`dwarfshieldwall`) | Shield Bash, Hammer | Hammer schwingt am Platz, Schildstoß gleich | 2,2 | gesehen |
| Runesmith Cleric (`runecleric`) | Rune Burst, Hammer Tap | "Hammer Tap" ist ein Runengeschoss | 2,3 | gesehen |
| Lichen Golem (`lichengolem`) | Pebble Splash | Figur fast still, kleines Geschoss | 2,6 | gesehen |
| Obsidian Hexstone (`obsidianhex`) | Shadow Quake, Cursed Shard, Obsidian Bolt | Figur fast still, kleines Geschoss (Kristall) | 2,7 | gesehen |
| Deep Delver Hexer (`deephexer`) | Pickaxe, Blasting Splash, Mine Gas, Lantern Curse | "Pickaxe" wirft Feuer statt zu schlagen | 2,2 | gesehen |
| Thunder Rune-Priest (`runepriest`) | Thunderclap, Lightning Bolt | Blitze klar, aber dünn und ohne Geste | 2,9 | gesehen |
| Magma Golem (`magmagolem`) | Magma Bolt, Eruption | Figur fast still, kleines Geschoss (Feuer) | 2,8 | gesehen |
| Dwarf Crossbowman (`dwarfxbow`) | Bolt Spray, Armor-Piercing Bolt, Quarrel | Schießt ohne sichtbares Spannen, kleines Geschoss | 2,5 | gesehen |
| Boulder Hurler (`boulderhurler`) | Rolling Boulder, Gravel Spray, Boulder | Hebt und wirft den Fels, beste alte Bewegung | 3,1 | gesehen |
| Golem Shaper (`golemshaper`) | Stone Shower, Chisel | Bodenlinie beim Beben, Meißel ohne Kontakt | 2,3 | gesehen |
| Earthcaller (`earthcaller`) | Stone Spike, Tremor | Figur fast still, kleines Geschoss, Beben als Linie | 2,6 | gesehen |
| Dwarf Slayer (`dwarfslayer`) | Battle Rage, Axe Cleave, Twin Axes, Battle Shout, Hurl Axe | Fünf Züge, eine Bewegung; "Hurl Axe" wirft keine Axt | 2,0 | gesehen |
| Avalanche Golem (`avalanchegolem`) | Rockslide, Pummel, Avalanche | Rockslide ohne Steine, Fäuste ohne Kontakt | 2,1 | gesehen |
| Crystal Golem (`crystalgolem`) | Refract, Crystal Shard | Figur fast still, kleines Geschoss | 2,7 | gesehen |
| Dwarf Cutthroat (`cutthroat`) | Twin Axes, Ambush, Throat Cut | Ruck am Platz, Waffe erreicht den Helden nicht, hintere Reihe | 2,0 | gesehen |
| Pebble Golem (`pebble`) | Pebble Toss | "Pebble Toss" wirft nichts | 1,9 | gesehen |

## Gruppe 4: Wüste, normale Gegner
Alt: `enemyfx.js` Z. 426 bis 442. Neue Datei: `enemy_atk/desert.js`.

| Gegner | Schadenszüge und Flüche | Heutige Darstellung | Note | Grundlage |
|---|---|---|---|---|
| Barrel Cactus Guard (`cactusguard`) | Needle Ram, Spine Swipe | Ruck am Platz, Waffe erreicht den Helden nicht | 2,2 | gesehen |
| Scarab Shieldback (`scarabshield`) | Horn Charge, Pinch | Hornstoß bleibt am Platz | 2,2 | gesehen |
| Oasis Bloom (`oasisbloom`) | Thorn, Pollen Splash | Figur fast still, kleines Geschoss (Tropfen) | 2,6 | gesehen |
| Aloe Healer (`aloehealer`) | Sap Splash | Figur fast still, kleines Geschoss | 2,7 | gesehen |
| Scorpion Hexer (`scorphexer`) | Venom Hex, Paralyzing Sting, Sting Splash | Schwanz zuckt, Tropfen klein | 2,7 | gesehen |
| Dust Djinn (`dustdjinn`) | Dust Curse, Sand Splash, Whirl | Sandwölkchen, Fluch kaum sichtbar | 2,4 | gesehen |
| Sun Cactus Mage (`suncactus`) | Solar Flare, Sun Bolt | Solar Flare: breiter gelber Balken über den Helden | 1,7 | gesehen |
| Dust Devil (`dustdevil`) | Gale Bolt, Sandblast | Wirbelt kaum, kleine Wolke | 2,5 | gesehen |
| Needle Cactus (`needlecactus`) | Needle Shot, Long Needle, Needle Spray | Schießt ohne sichtbares Spannen, kleines Geschoss | 2,6 | gesehen |
| Scorpion Stinger (`scorpstinger`) | Impaling Sting, Tail Strike, Barb Rain | "Tail Strike" schießt eine Nadel statt zu stechen | 2,5 | gesehen |
| Brood Worm (`broodworm`) | Sand Spit, Bite | Biss ohne Kontakt | 2,2 | gesehen |
| Scarab Caller (`scarabcaller`) | Dung Bomb, Mandible | "Mandible" ist eine Lichtkugel, "Dung Bomb" kleine Käfer | 2,2 | gesehen |
| Saguaro Brute (`saguarobrute`) | Spine Impale, Scimitar Cleave, Flurry | Säbel schwingt weit vom Helden | 2,2 | gesehen |
| Sandworm Ravager (`sandworm`) | Engulf, Thrash, Burrow Strike | "Engulf" und "Burrow Strike" gleich, kein Graben | 2,0 | gesehen |
| Dune Burrower (`burrower`) | Ambush, Sand Fangs | Hinterhalt ohne Abtauchen | 2,0 | gesehen |
| Dune Stalker (`dunestalker`) | Back Sting, Sand in the Eyes, Sand Slash, Find the Gap | Stachel erreicht hintere Reihe nicht | 2,1 | gesehen |
| Scarab (`scarab`) | Frenzied Bite, Pinch | Ruck am Platz, Waffe erreicht den Helden nicht | 2,1 | gesehen |

## Gruppe 5: Citadel, normale Gegner
Alt: `citadel_fx.js` ab Z. 163. Neue Datei: `enemy_atk/citadel.js`. Achtung: Fernschüsse sind hier bei 430 ms noch in der Luft, Schadenszeitpunkt vor der Arbeit eigens messen.

| Gegner | Schadenszüge und Flüche | Heutige Darstellung | Note | Grundlage |
|---|---|---|---|---|
| Brass Golem (`brassgolem`) | Hammer Arm | Hammerarm holt aus, trifft in der Luft | 2,6 | gesehen |
| Gatehouse Automaton (`gatehouse`) | Portcullis Slam | Faust am Platz | 2,5 | gesehen |
| Sawrunner (`sawrunner`) | Saw Frenzy, Buzzsaw | Sägen drehen, kein Kontakt, drei gleiche Hiebe | 2,4 | gesehen |
| Piston Brute (`pistonbrute`) | Ramrod, Piston Slam, Double Stroke | Kolbenarm schwingt klar, kein Kontakt | 2,7 | gesehen |
| Clockwork Spider (`clockspider`) | Needle Bite, Wire Snare | Ruck am Platz, Waffe erreicht den Helden nicht, hintere Reihe | 2,1 | gesehen |
| Spring-Heel Stalker (`springheel`) | Spring Leap, Rusty Shiv | "Spring Leap" springt nicht zum Ziel | 2,1 | gesehen |
| Rivet Gunner (`rivetgunner`) | Rivet Spray, Through-Rivet, Rivet Shot | Mündung und Niete klein | 2,9 | gesehen |
| Steam Harpooner (`harpooner`) | Scattershot, Chain Harpoon, Harpoon | Harpune mit Kette gut lesbar, Körper starr | 3,2 | gesehen |
| Rust Alchemist (`rustalchemist`) | Vial Toss, Acid Flask | Phiole fliegt im Bogen, gut lesbar | 3,1 | gesehen |
| Smog Weaver (`smogweaver`) | Gas Jet, Soot Splash, Choking Smog | Kleine grüne Wölkchen | 2,6 | gesehen |
| Tesla Coil (`teslacoil`) | Lightning Arc, Arc Storm | Blitz klar, dünn | 3,1 | gesehen |
| Boiler Imp (`boilerimp`) | Steam Bolt, Scald | Dampfkugel klein, Scald ordentlich | 2,8 | gesehen |
| Workmaster (`workmaster`) | Wrench Throw | Schraubenschlüssel fliegt, Wurf ohne Arm | 3,0 | gesehen |
| Assembly Line (`assemblyline`) | Spark Shower, Conveyor Slam | Funken gut, "Conveyor Slam" ohne Kontakt | 2,5 | gesehen |
| Oilcan Mechanic (`oilcan`) | Spanner Tap | Schlüssel tippt in die Luft | 2,2 | gesehen |
| Steam Medic (`steammedic`) | Bellows Puff | Kleine Dampfwolke | 2,6 | gesehen |
| Drone (`drone`) | Needle Drop, Zap | Nadel und dünner Blitz | 2,7 | gesehen |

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
