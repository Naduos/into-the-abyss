# Angriffe der Helden: Bestandsaufnahme und Arbeitsplan

Stand 23.12.2026. Ziel des Nutzers: jeder Heldenangriff mindestens 4,7 von 5 und passend zur Figur.
Noten sind eine Selbsteinschätzung des Grafikers, keine Freigabe. "gesehen" = alte Fassung im Kampf als Bildfolge angesehen. "Code" = nur aus dem Code geschätzt, vor der Arbeit erst ansehen.
Eingebaut: Knight (Thornwarden, Barbarian, Gladiator), vom Nutzer freigegeben laut Hauptchat. Alle übrigen Klassen laufen noch mit der alten Fassung.

## So läuft ein Heldenangriff
- `playCard`: 160 ms Pause, `retrigger(h.el,'lunge')`, 120 ms, dann je Treffer `dealDamage` -> `gxAtk` -> zwei Bilder später `gxAtkFlush` -> `ATK_FX[spec].hit / area / pierce`. Der Anlauf beginnt also rund 153 ms vor diesem Aufruf.
- `D` = Zeit vom Aufruf bis zur Schadenszahl (Spalte unten, gemessen). Bleibt in der neuen Fassung unverändert.
- Fläche: je Ziel `D + 50 + 230 x Lage in der Reihe (0..1)`. Durchbohren: zweites Ziel `D + 190`, Ausnahmen in der Spalte.
- Mehrfach: 230 ms Abstand bei zwei Treffern, 150 ms ab drei. `OPT.speed` kürzt nur den Vorlauf (`playCard`), die Zeiten ab dem Treffer laufen bei jedem Tempo in echter Zeit. Der Kern richtet sich danach: Clip bis zum letzten Treffer in echter Zeit, erst Nachhall und Rückweg folgen dem Tempo.

## Gemeinsame Schwächen der alten Fassung
- Eine zweite, schwebende Waffe trifft den Gegner, während die Figur stehen bleibt oder höchstens 60 px ruckt.
- Alle Einzelangriffe einer Subklasse sehen gleich aus, Mehrfachtreffer wiederholen dasselbe Bild.
- Fläche ist ein leuchtender Balken quer über die Reihe.
- Leuchteffekte ohne Kontur, sie passen nicht zu den gezeichneten Figuren.

## Knight (eingebaut 23.12.)
Alt: gesehen. Neu: `ev2/c30/hero_atk/knight.js`.

| Subklasse | D | Angriff | Note alt | Neu | Note neu |
|---|---|---|---|---|---|
| Thornwarden | 590 | Einzel | 2,6 | Läuft los, springt, der Hammer kommt über Kopf auf den Gegner, Boden reißt, Golddornen | 4,8 |
| | | Shield Bash | 2,4 | Rennt hinter dem Schild und rammt | 4,7 |
| | | Mehrfach | 2,3 | Hammer, Schildstoß, Hieb von unten, Hammer | 4,7 |
| | | Fläche | 2,2 | Sprung, Hammer in den Boden, der Riss läuft durch die Reihe, Dornen brechen je Ziel aus | 4,8 |
| | | Durchbohren | 2,2 | Hammerschlag, Golddornen wachsen bis ins zweite Ziel | 4,7 |
| | | Thorns of Judgment | 2,2 | Ranken wachsen am Schild, der Schild fährt in den Boden, große Dornen unter jedem Gegner | 4,8 |
| Barbarian | 200 | Einzel | 2,8 | Sprung, Spalthieb mit gestrecktem Arm | 4,8 |
| | | Sturmkarten (Charge, Cleave) | 2,8 | Axt schleift am Boden und reißt nach oben durch | 4,8 |
| | | Ziehkarten (Brutal Drag u. a.) | 2,5 | Axt hakt ein und reißt den Gegner heran | 4,7 |
| | | Mehrfach | 2,5 | Vier verschiedene Hiebe, einer mit Körperdrehung | 4,7 |
| | | Fläche | 2,3 | Mäht mit ausgestreckter Axt durch die ganze Reihe und reißt sie am Ende hoch | 4,7 |
| | | Durchbohren | 2,4 | Wirft die echte Axt durch beide Gegner, sie kommt in die Hand zurück | 4,8 |
| Gladiator | 130 | Einzel | 2,5 | Schild sinkt flach vor die Oberschenkel, der Dreizack stößt in voller Länge über seinen Rand und steckt fünf Bilder im Gegner | 4,7 |
| | | Schildkarten | 2,3 | Schildstoß mit ganzem Gewicht | 4,7 |
| | | Finisher | 2,4 | Hoher Sprung, Dreizack von oben | 4,8 |
| | | Mehrfach | 2,3 | Stich, Schildstoß, tiefer Stich, hoher Stich | 4,7 |
| | | Fläche, Durchbohren | 2,2 | Stürmt vor den Gegnern durch die Reihe, jeder wird beim Vorbeilaufen getroffen | 4,7 |
| | | Shieldstrike Barrage | 2,2 | Der Schild selbst fliegt von Gegner zu Gegner und zurück an den Arm | 4,8 |
| | | Aegis Cataclysm | 2,2 | Rammt den Schild in den Boden, eine Sandwelle rollt durch die Reihe | 4,7 |

Barbarian hat keine Flächen- oder Durchbohren-Karte, die Clips sind für Edelsteine da. Karten werden über ihren Namen (klein, nur a bis z) in `card()` zugeordnet.

## Assassin (eingebaut 23.12.)
Alt: gesehen. Neu: `ev2/c30/hero_atk/assassin.js`. Video: `bilder/pruefung/angriffe/helden_assassin.mp4`.

| Subklasse | D | Angriff | Note alt | Neu | Note neu |
|---|---|---|---|---|---|
| Thief | 90 | Einzel | 2,6 | Huscht flach hin, Schnitt mit dem Dolch, eine Münze springt heraus und landet in der offenen Hand | 4,7 |
| | | Golden Dagger, Midas Touch, Break the Bank, Millionaire's Gambit | 2,6 | Sprung, goldene Klinge von oben, Gold sprudelt | 4,7 |
| | | Gold Sack Swing | 2,4 | Der Beutesack selbst fliegt über den Kopf auf den Gegner | 4,8 |
| | | Mehrfach | 2,4 | Schnitt hoch, Hieb, Stich, Sack im Wechsel | 4,7 |
| | | Fläche, Durchbohren | 2,3 | Huscht geduckt durch die Reihe und schneidet jeden im Vorbeilaufen | 4,7 |
| | | Scatter the Dice | 2,3 | Schüttelt die Würfel in der Faust, sie hüpfen in die ganze Reihe | 4,7 |
| Nightblade | 150, von hinten 210 | Einzel | 2,8 | Gleitet tief heran, beide Dolche kreuzen sich im Ziel | 4,7 |
| | | Von hinten | 2,6 | Zerfällt zu Schattenrauch, Schattenlinie am Boden, steht hinter dem Gegner und sticht zu | 4,8 |
| | | Hinrichtungen (Assassinate, Final Execution u. a.) | 2,7 | Taucht hoch über dem Rücken auf, beide Klingen von oben | 4,8 |
| | | Mehrfach, auch von hinten | 2,5 | Vier verschiedene Hiebe, von hinten schlägt der Schatten von vorn mit | 4,7 |
| | | Shadow Clone, Twin Assassins, Phantom Reaper | 2,5 | Ein Doppelgänger aus der echten Figur schlägt von der anderen Seite mit | 4,7 |
| | | Fläche, Durchbohren | 2,5 | Zieht als Schatten durch die Reihe | 4,7 |
| | | Death Blossom | 2,5 | Nach dem Durchlauf steht er im Rücken des letzten Gegners, je zwei Ziele springt ein Doppelgänger aus der Lücke und sticht zu. Gesichter, Zahlen und Namensschilder bleiben frei | 4,7 |
| Plaguedoctor | 110 | Einzel | 2,6 | Wirft die echte Phiole im Bogen, Glas platzt, Klecks, Pfütze, Wolke, zieht eine neue aus dem Mantel | 4,7 |
| | | Spritze (Tainted Needle, Venom Fang, Infected Lancet, Plague Bite) | 2,5 | Sticht mit der großen Spritze, der Kolben drückt sie leer | 4,8 |
| | | Lance the Boil | 2,5 | Derselbe Stich, die Beule schwillt und platzt | 4,7 |
| | | Stock (Toxic Cut, Caustic Blade, Necrotic Touch) | 2,5 | Beidhändiger Hieb von unten mit dem Gehstock | 4,7 |
| | | Hollow Death | 2,5 | Stockhieb im Sprung, ein Schädel aus Giftdampf steigt auf | 4,7 |
| | | Mehrfach | 2,4 | Spritze und Stock im Wechsel | 4,7 |
| | | Fläche (Pestilence) | 2,5 | Stock in den Boden, das Gift läuft durch die Reihe und bricht unter jedem hervor | 4,8 |
| | | Carrion Swarm | 2,4 | Krähen stürzen aus dem Mantel, hacken zu und ziehen weiter | 4,7 |
| | | Durchbohren | 2,4 | Strahl aus der Spritze durch beide Gegner | 4,7 |

D ist beim Nightblade ein Getter, `card()` setzt ihn vor jeder Abfrage: Karten von hinten 210 ms wie bisher, auch wenn ein Edelstein sie zu Fläche oder Durchbohren macht.
Rücken-Clips brauchen `w:363` (153 Anlauf + 210), ein kürzerer Clip wird auf den Vorlauf gedehnt und der Rauch deckt das Verschwinden nicht mehr. Hinter dem letzten Gegner am Bildrand hält der Kern den Helden im Bild.
Gelöscht: `ATK_DEFS` von thief, assassin, deathbringer, der Angriffsteil in `art4/assassin.js` samt `assassin.css`, `AXS.smoke`, CSS `.ax-smoke`. Bleibt: Klänge `atk:dagger`, `atk:shadow`, `atk:poison` (Gegnerangriffe).

## Mage (eingebaut 23.12.)
Alt: gesehen. Neu: `ev2/c30/hero_atk/mage.js` (eingehängt über `ev2/hero_atk.py`, alte Daten gelöscht). Video: `bilder/pruefung/angriffe/helden_mage.mp4`.

| Subklasse | D | Angriff | Note alt | Neu | Note neu |
|---|---|---|---|---|---|
| Elemental | Feuer 280, Eis 220, Blitz 40 | Feuer Einzel | 3,0 | Reißt den Stab zurück und stößt ihn vor, der Feuerball löst sich an der Stabspitze, Flammen am Boden | 4,8 |
| | | Eis Einzel | 3,0 | Eislanze wächst an der Stabspitze und schießt flach los, Splitter am Boden | 4,8 |
| | | Blitz Einzel | 3,0 | Wirft den Blitz aus der Hand in den Himmel, reißt den Arm herunter, gezackter Einschlag | 4,7 |
| | | Mehrfach | 2,9 | Feuer und Eis: Stab stößt abwechselnd hoch und tief. Blitz: jeder Armhieb ruft einen Einschlag | 4,7 |
| | | Fläche | 2,8 | Stab in den Boden, eine Glutspalte (Eis: Zackenreihe) läuft durch die Reihe. Blitz springt von Ziel zu Ziel | 4,8 |
| | | Durchbohren | 2,8 | Geschoss fliegt durch den ersten Gegner in den zweiten | 4,7 |
| | | Inferno Spiral, Sunfall, Absolute Zero, Icebreaker, Thunderstorm | 2,9 | Feuerspirale, Sonne über der Reihe, große Eislanze mit Eisblock, Zackenspur mit Kristallbruch, Wolke über jedem Gegner | 4,7 |
| Celestial | 120 | Licht Einzel | 2,8 | Der Stern in der Hand wächst, die Flügel öffnen sich, sie wirft ihn | 4,7 |
| | | Sacred Flame, Light of Conviction, Wrath of Heaven, Starfall | 2,8 | Weißgoldenes Feuer unter dem Ziel, Lichtklinge vom Himmel, drei Klingen dicht hintereinander, ein ganzer Stern fällt | 4,7 |
| | | Licht Mehrfach, Fläche, Durchbohren | 2,7 | Sterne aus der Hand im Wechsel (letzter als Klinge), ein Flügelschlag schickt Schwungfedern durch die Reihe, Stern durch beide | 4,7 |
| | | Zorn Einzel, Mehrfach | 2,7 | Ein Flügelschlag trägt sie zum Gegner, die brennende Hand schlägt zu. Mehrfach: Hand, Rückhand, Flügelhieb | 4,7 |
| | | Zorn Fläche, Durchbohren, Wrathful Judgment, Starfall | 2,7 | Stab in den Boden, Glutrisse laufen durch die Reihe. Fegt durch beide hindurch. Flammenschwert vom Himmel, Meteor | 4,7 |
| Druid | Wolf, Bär, Hirsch 190, Spinne 260, Rabe 270 | Ohne Geist | | Kommt nicht vor (der Druide hat immer einen Geist), zur Absicherung ruft der Stab den Wolf | |
| | | Wolf | 2,8 | Springt, Krallenhieb, Biss mit vier Reißzähnen | 4,7 |
| | | Bär | 2,8 | Richtet sich auf, schwerer Prankenhieb, Boden bebt | 4,8 |
| | | Hirsch | 2,8 | Senkt den Kopf und stößt mit dem Geweih | 4,7 |
| | | Rabe | 2,8 | Steigt auf, Sturzflug, Krallen, Federn fallen | 4,8 |
| | | Spinne | 2,7 | Beine stechen nacheinander, Giftbiss | 4,7 |
| | | Karte eines anderen Tieres | 2,6 | Stab ruft das Geistertier aus dem Nebel, es greift statt des Druiden an | 4,8 |
| | | Fläche, Howling Rush, Spider Swarm, Durchbohren | 2,6 | Rudel oder Schwarm läuft durch die Reihe, beim Durchbohren springt ein Tier durch beide | 4,7 |

Regeln
- D ist bei Elemental und Druid ein Getter, `card()` setzt ihn vor jeder Abfrage (je Element und Gestalt wie bisher).
- Fläche im festen Takt 30, 110, 190 ms nach D (`area: step`). Splash meldet das Hauptziel zuerst: was durch die Reihe läuft (Naht, Sonne, Rudel), nimmt `sweep(c)` und läuft trotzdem von links nach rechts.
- Gewitterwolken liegen über Absicht und HP-Leiste (`cloudY`), ihre Blitze laufen hinter den Anzeigen.
- Heil-, Block- und Schwebezahlen gehen im Kern mit dem Helden mit, wenn er beim Zuschlagen vorn steht (`ride`).

## Ranger (eingebaut 23.12.)
Alt: gesehen. Neu: `ev2/c30/hero_atk/ranger.js` (eingehängt über `ev2/hero_atk.py`, alte Daten gelöscht). Video: `bilder/pruefung/angriffe/helden_ranger.mp4`.

| Subklasse | D | Angriff | Note alt | Neu | Note neu |
|---|---|---|---|---|---|
| Deadeye | 250, Durchbohren +70 | Einzel | 3,0 | Spannt voll aus, hält kurz, der Pfeil löst sich von der Sehne und bleibt stecken, Griff in den Köcher, neuer Pfeil | 4,7 |
| | | Headshot, Deadly Precision, Watcher's Verdict, Glancing Round, Piercing Round | 3,0 | Geht aufs Knie und zielt, Zielkreuz zieht sich am Rumpf zu | 4,8 |
| | | Ballista | 2,8 | Schwerer Bolzen aus dem Knien, Rückstoß schiebt sie zurück | 4,8 |
| | | Blast Arrow | 2,8 | Sprengpfeil steckt, dann platzt er | 4,7 |
| | | Mehrfach | 2,8 | Schnellschüsse aus dem Anschlag, die Pfeile bleiben nebeneinander stecken | 4,7 |
| | | Fläche | 2,6 | Drei Pfeile zugleich auf der Sehne, Fächer im Bogen, hintere Pfeile fliegen hinter den Figuren | 4,7 |
| | | Grand Detonation | 2,6 | Derselbe Fächer mit Sprengköpfen | 4,7 |
| | | Durchbohren | 2,7 | Stahlpfeil schlägt durch den ersten ins zweite Ziel | 4,7 |
| Stormweaver | 190, Durchbohren +200 | Einzel (Spark Arrow) | 3,0 | Zieht den Pfeil aus dem Köcher, der Blitz springt vom Bogen auf die Spitze, Zacken im Ziel | 4,7 |
| | | Skybreaker, Rolling Thunder | 2,8 | Schuss in den Himmel, Gewitterwolke zieht auf, Blitz schlägt hinter Anzeigen und Figur in den Boden | 4,8 |
| | | Skyfall, Cloudburst, Crack of Thunder | 2,6 | Dasselbe mit einer Wolke je Gegner | 4,8 |
| | | Lightning Spear, Forked Lightning | 2,8 | Formt einen Blitzspeer in der Hand und schießt ihn vom Bogen | 4,7 |
| | | Gale Shot, Gale Force, Hurricane Volley | 2,6 | Windpfeil, die Böe schiebt die Gegner zurück | 4,7 |
| | | Mehrfach | 2,8 | Erster Pfeil echt, danach Pfeile aus Blitz | 4,7 |
| | | Fläche | 2,6 | Kettenblitz springt von Ziel zu Ziel | 4,7 |
| | | Durchbohren | 2,7 | Blitz läuft durch den ersten weiter zum zweiten | 4,7 |
| Rift Architect | 330, Durchbohren +190 | Einzel | 2,9 | Schießt in ein Portal vor sich, der Kristallpfeil kommt aus einem zweiten im Rücken des Gegners | 4,8 |
| | | Rift Hook | 2,8 | Wie Einzel, der Treffer reißt den Gegner nach vorn | 4,7 |
| | | Rift Lance, Through the Breach | 2,8 | Lange Kristalllanze durch das Portal | 4,7 |
| | | Mehrfach | 2,7 | Das Portal bleibt offen, Ausgänge in wechselnden Richtungen | 4,7 |
| | | Fläche | 2,5 | Portale im Boden, Kristalle brechen darunter hervor | 4,7 |
| | | Singularity | 2,5 | Schwarzes Loch hinter der Reihe zieht alle heran und bricht zusammen | 4,7 |
| | | Durchbohren | 2,7 | Die Lanze geht durch beide | 4,7 |

Regeln
- Deadeye und Rift treffen bei Fläche im festen Takt 30, 110, 190 ms nach D: `area: i => 30 + i * 80` in `reg()`, der Kern sortiert die Ziele dann nicht um. Stormweaver nutzt das Band.
- Fehlschlag (`Miss!`): der Kern spielt den Schlag trotzdem. Geschosse fliegen über das Ziel hinweg (`c.miss`, `c.mi[i]`), Nahkampf geht daneben, Treffer und Aufprallklang entfallen, das Wort kommt zur Trefferzeit. Zielkreuze sitzen auf `c.B0` (echte Lage), Geschosse auf `c.B`. Test `python3 tests/hero_atk_t.py fehl <spec>`.
- `react()` kippt den Gegner immer in Schubrichtung (`dx`), auch bei Treffern von hinten.
- `c.at()` nur in `fx` rufen: in `hit` zählt es ab Schlagbeginn, der Effekt käme um D zu spät.

## Brawler (eingebaut 23.12.)
Alt: gesehen. Neu: `ev2/c30/hero_atk/brawler.js` . Video: `bilder/pruefung/angriffe/helden_brawler.mp4`.

| Subklasse | D | Angriff | Note alt | Neu | Note neu |
|---|---|---|---|---|---|
| Knockout Champion | 190, Durchbohren +190 | Counter Punch | 4,8 | 26.12. neu: Er sammelt eine Feuerkugel über dem Kopf und schlägt sie dem Gegner entgegen. Rot bei offensiver, blau bei defensiver Spielweise, orange solange keine gewählt ist. Fünf Stufen nach Schaden, je Stufe 180/300/430/560/720 ms mehr Vorlauf; bei mehreren Zielen oder Treffern verbraucht jeder Treffer seine eigene Kugel. Solange die Kugel hängt, blendet seine Anzeige auf 14 % ab | 4,8 |
| | | Kombination | 2,6 | Gerade, linker Haken, Körpertreffer aus der Hocke, linker Aufwärtshaken, Schwinger. Der Gegner kippt je nach Schlag anders | 4,8 |
| | | K.O. (das Ziel stirbt am ersten Schlag) | 2,6 | Taucht ab, Aufwärtshaken mit dem ganzen Körper, der Gegner hebt ab | 4,9 |
| | | Überladen (ab 15 Fury, All-In) | 2,6 | Der Arm kreist zweimal, dann der Hammer von oben, Riss im Boden | 4,7 |
| | | Your Mate Too! | 2,5 | Schlag auf das Hauptziel, gezeichnete Druckwelle zu den Nachbarn | 4,7 |
| | | Fläche | 2,4 | Springt vor der Reihe von einem zum nächsten, links und rechts im Wechsel | 4,7 |
| | | Durchbohren | 2,5 | Gerade Rechte, Druckwelle läuft in den zweiten | 4,7 |
| Drunk Kung Fu Master | 110, Durchbohren +190 | Einzel | 2,5 | Kippt nach hinten, stolpert über Kreuz nach vorn, daraus wird der Handstoß, danach schwankt sie aus | 4,7 |
| | | Mehrfach | 2,5 | Handstoß, Flasche von unten, Tritt aus der Rücklage, Hüftstoß, Handstoß | 4,8 |
| | | Bottle Smash, Dual Edged Bottle | 2,5 | Flasche über den Kopf auf den Gegner, Wein spritzt | 4,8 |
| | | Oopsie Doopsie | 2,5 | Bleibt hängen, rudert mit den Armen, fällt mit der Schulter in den Gegner | 4,8 |
| | | Sobering Slap | 2,5 | Hin, Rückhand von hinten, wieder hin | 4,7 |
| | | Liquor Breath, Firewater | 2,5 | Schluck aus der Flasche, dann speit sie einen Stoß aus einzelnen Flammenzungen; auf hintere Gegner im Bogen über die vorderen | 4,8 |
| | | Rice Wine Spray | 2,5 | Sprühstoß aus Weintropfen in drei Tönen, am Mund schmal, vorn zerfallend, mit Spritzern am Ziel und Pfützen am Boden; auf hintere Gegner im Bogen über die vorderen | 4,7 |
| | | Jug Toss, Bottle Cap | 2,5 | Tonkrug fliegt trudelnd und zerspringt; Kronkorken prallt vom ersten Ziel weiter zu den Nachbarn | 4,7 |
| | | Fläche | 2,4 | Dreht sich mit Flasche und gestrecktem Bein durch die Reihe | 4,7 |
| | | Hangover Breakfast | 2,4 | Schleudert einen Weinschwall aus der Flasche, der von Gegner zu Gegner spritzt | 4,7 |
| | | Durchbohren | 2,5 | Purzelbaum durch beide hindurch | 4,7 |
| Street Fighter | 90, Fläche und Durchbohren alle zugleich | Einzel | 3,0 | Langer Schritt, gerade Linke mit dem Schlagring | 4,7 |
| | | Mehrfach | 3,0 | Schlagring, Koffer von der Seite, Haken nach oben, Ellbogen | 4,8 |
| | | Sucker Punch, Shakedown | 3,0 | Richtet sich ruhig den Kragen, dann der Schlag aus der Hüfte | 4,7 |
| | | Rabbit Punch, Alley Ambush | 3,0 | Schlüpft vorbei, Koffer und Ellbogen von hinten, der Gegner kippt nach vorn | 4,7 |
| | | Briefcase Bonk, Final Notice, Last Warning, Hostile Takeover | 3,0 | Koffer über den Kopf, als Finisher größer | 4,8 |
| | | Briefcase Swing | 3,0 | Koffer im Bogen von der Seite | 4,7 |
| | | Daypay, Collection Day, Selling All Savings | 3,0 | Kofferschläge, aus jedem Treffer fliegen Scheine | 4,7 |
| | | Fläche | 2,6 | Rammt den Koffer in den Boden, Steinzacken laufen hinter den Figuren durch die Reihe | 4,8 |
| | | Make It Rain | 2,6 | Dasselbe, über jedem Gegner regnet es Scheine | 4,7 |
| | | Durchbohren | 2,6 | Koffer als Rammbock, Druckwelle in den zweiten | 4,7 |

**Regeln:** `ATK_DEFS.knockout`, `ATK_DEFS.drunkmaster`, das alte `ATK_FX.nightfighter` samt CSS und die Klänge glove, drunk, firepunch, nffinish, nfsweep sind gelöscht (`nfpunch` nutzt noch die Stil-Wahl des Knockout Champion). `KO_SPL` (Ziele der Druckwelle) steht weiter in `c30/ko.js`, die Druckwelle selbst zeichnet `brawler.js`.
**Knockout:** Counter Punch läuft über `knockoutPunch` (250 statt 120 ms Vorlauf), die Karte steht beim Ausholen noch nicht fest. `D` ist deshalb ein Getter (320 beim Ausholen, 190 beim Schlag). `tools/hero_atk_view.py` kennt dafür `"punch": 1`.
**Wein** (Rice Wine Spray, Hangover Breakfast, Flasche, Krug) ist Rosé bis Pflaume (`WI`, `WIl`, `WINES`), nie dunkelrot, sonst wirkt er wie Blut.


## Soulbinder (eingebaut 23.12.)
Neu: `ev2/c30/hero_atk/soulbinder.js`. Video: `bilder/pruefung/angriffe/helden_soulbinder.mp4`.

| Subklasse | D | Angriff | Note alt | Neu | Note neu |
|---|---|---|---|---|---|
| Chainweaver | 190 (+200) | Einzel | 2,8 | Schwingt die Kugel über den Kopf, die Kette peitscht aus der Faust, spannt sich und federt zurück | 4,8 |
| | | Mehrfach | 2,8 | Links von oben, rechts von unten, Bogen von der Seite, Überkopfhieb, jede Hand mit eigener Kette | 4,7 |
| | | Fläche | 2,8 | Die Kugel fährt durch die ganze Reihe, die Kette zieht sich hinterher | 4,7 |
| | | Durchbohren, Soul Spear | 2,8 | Kettenspeer durch beide Gegner, Soul Spear reißt beim Rückzug ein Stück Seele heraus | 4,7 |
| | | Bound Blow, Reckoning Thread | 2,8 | Kette wickelt sich um das Ziel, wird festgezogen, die zweite Kugel schlägt zu | 4,7 |
| | | Cross Stitch, Resonant Strike, Needlepoint Strike | 2,8 | Beide Ketten über Kreuz, Schwingung läuft die Kette entlang, gerader Nadelstich | 4,7 |
| | | Network Pulse, Threadstorm (Fläche) | 2,8 | Funke läuft die gespannte Kette von Ziel zu Ziel. Ketten brechen unter jedem Ziel über Kreuz aus dem Boden | 4,7 |
| Runebinder | 260 | Einzel, Honing Strike | 2,6 | Schreibt mit der Feder drei Striche in die Luft, stößt die Rune ab, sie brennt sich ein und zerspringt | 4,8 |
| | | Mehrfach | 2,6 | Federstoß, Rune aus der Buchseite, Federhieb von unten, Stich, jedes Mal eine andere Rune | 4,7 |
| | | Fläche (Glyph Burst) | 2,6 | Runen strömen aus dem Buch, Bodensiegel unter jedem Ziel, Kristalle brechen auf | 4,7 |
| | | Durchbohren | 2,6 | Rune dreht sich als Siegelscheibe durch beide Gegner | 4,7 |
| | | Cracking Blow, Shattering Verdict | 2,6 | Siegel haftet am Ziel, bekommt Risse und zerspringt. Verdict: großes Siegel mit beiden Händen vorgestoßen | 4,8 |
| | | Faultline Strike, Sundering Edge, Codex Strike | 2,6 | Feder in den Boden, Runenriss läuft zum Ziel. Runenklinge an der Feder. Schlägt mit dem zugeklappten Buch | 4,7 |
| Soulforger | 210 | Einzel | 2,6 | Sprung und Hammerschlag von oben, der Amboss bleibt an seinem Platz | 4,8 |
| | | Anvil Strike | 2,6 | Treibt den Seelenamboss mit dem Hammer in den Gegner, er federt im Bogen zurück | 4,9 |
| | | Mehrfach | 2,6 | Von oben, von unten, seitlich, von oben | 4,7 |
| | | Fläche (Forge Sparks), Overforge | 2,6 | Schlag auf den Amboss, Funken fliegen zu jedem Ziel. Overforge: Hammer in den Boden, Glutspur, Seelenfeuer | 4,8 |
| | | Durchbohren | 2,6 | Schlägt ein Geisterschwert mit dem Hammer durch beide Gegner | 4,8 |
| | | Strike While Hot, Quenching Blow, Tempering Blow | 2,6 | Hammer flammt auf dem Amboss auf. Hoher Sprung mit Dampf. Aufwärtshieb | 4,7 |

Ketten, Runenstriche, Runenklinge und Hammerfeuer sind Zusatzteile in der Figur (`gear`), sie hängen in jedem Bild an der echten Hand und verschwinden nach dem Angriff. `SPEC.<name>.fix` = Korrekturen für Rock, Sohlen und Schuhe, die im Spiel über `post`/`fn` laufen; `tools/hero_atk_clip.py` wertet sie mit aus.

**Regeln:** Die alten `ATK_DEFS` samt Rahmen (`axSpec`, `AX.band`, ungenutzte `AXS`-Bilder) sind gelöscht, alle Heldenangriffe laufen jetzt über `HATK`. Der Klang `atk:rune` ist weg, `atk:hammer` und `atk:chain` bleiben für Gegnerangriffe.
**Fläche und Splash:** Chainweaver und Runebinder behalten über `area:i => i * 80` ihren festen Takt, laufen mit `sweep:1` aber von links nach rechts. Bei Splash gelten schon beim Anlauf die Nachbarn als Ziel (`ready` in `core.js`), der Held steht dadurch bei allen Klassen gleich richtig vor dem ersten Getroffenen.
**Anzeigen:** Der Hammerbogen beginnt unter der HP-Leiste (`at` in `slam`), Quenching Blow springt flacher. Das lila Symbol beim Vorbereiten eines Geschenks (`sfPrepFx` in `sforge2.js`) steigt neben der Hüfte auf statt vor dem Gesicht.
**Rock der Chainweaver:** Die Bahnen liegen am Oberschenkel an (`skirt`). Die Clip-Prüfung meldet noch 9 Stellen bis 8 Einheiten, das ist der offene Schlitz zwischen den Bahnen.

Bekannte Schwäche: Bei Gegnern mit dem Gesicht am Bauch (Oakshield Sapling) liegen Treffer, Rune und Siegel kurz über dem Gesicht.


## Dreamweaver (eingebaut 23.12.)
Neu: `ev2/c30/hero_atk/dreamweaver.js`. Video: `bilder/pruefung/angriffe/helden_dreamweaver.mp4`. D bleibt 160.

| Angriff | Note alt | Neu | Note neu |
|---|---|---|---|
| Einzel | 2,5 | Gleitet heran und stößt mit der Webnadel zu, der Faden läuft mit | 4,7 |
| Reality Is Bleeding, Bleeding Dream, False Awakening, Rude Awakening | 2,5 | Schnitt von unten, die Wirklichkeit reißt auf, das Auge schaut heraus | 4,8 |
| Echo Strike, Sleepless Echo, Thousandfold Echo, Afterimage, Phantom Blades | 2,5 | Stich, zwei farbige Abbilder der Nadel stechen nach | 4,7 |
| Mehrfach | 2,4 | Vier verschiedene Stiche und Schnitte im Wechsel | 4,7 |
| Sleepwalk, Somnambulist | 2,5 | Der Faden wickelt sich um den Gegner, sie reißt ihn wie eine Marionette herum | 4,8 |
| Night Terror, Recurring Nightmare | 2,5 | Albtraumköpfe schießen aus Mond und Nadel, ein Gebiss schnappt zu | 4,8 |
| Night Hag | 2,5 | Sie steigt auf, eine riesige Schattenklaue fährt nieder | 4,8 |
| Durchbohren | 2,4 | Wirft die Nadel am Faden durch beide Gegner und zieht sie zurück | 4,8 |
| The Dreamer Must Die | 2,4 | Dieselbe Bahn mit großer Nadel, kräftigere Treffer | 4,8 |
| Fläche | 2,4 | Mondnetz fliegt voraus, der Faden läuft durch die Reihe, über jedem Gegner schnappt ein Netz zu | 4,8 |
| Waking Nightmare, Nightmare Loop | 2,4 | Vor jedem Gegner schlägt eine Schattenklaue zu, beim zweiten Treffer von der anderen Seite | 4,7 |

`ride()`/`when()` in der Datei rechnen Clipzeit in Verzögerung um, damit Faden und Nadel auch bei Tempo 2 und knappem Anlauf zusammenbleiben. Fadenangriffe gehen vor die Heldengruppe (`FAR`).

## Singer (eingebaut 23.12.)

Datei `ev2/c30/hero_atk/singer.js`, eingehängt über `ev2/hero_atk.py`, alte Daten, Klänge und `ev2/art4/popidol.css` gelöscht. Zeiten der Schadenszahl unverändert (gegen alt gemessen bei Tempo 1 und 2, höchstens 9 ms Abweichung). Alt gegen neu: `bilder/pruefung/angriffe/helden_singer.mp4`.

| Subklasse | D | Angriff | Note alt | Neu | Note neu |
|---|---|---|---|---|---|
| Diss Rapper | 220 | Einzel (Mic Check) | 2,7 | Läuft vor, Mikrofon an den Mund, drei gezackte Druckwellen in den Bauch, das Kabel liegt hinter ihm am Boden | 4,7 |
| | | Punchline | 2,7 | Rappt im Lauf, stößt das Mikrofon vor die Brust, Anführungszeichen platzen heraus | 4,7 |
| | | Mehrfach (Ad-Lib) | 2,7 | Ruf, Mikrofonstoß, Stampfer mit Bass von unten, Mikrofonhaken | 4,7 |
| | | Mic Drop | 2,5 | Arm aus, Hand auf: Mikrofon schlägt auf, der Bass rollt durch den Boden und bricht unter dem Gegner aus, am Kabel schnalzt es zurück | 4,8 |
| | | Career Ender | 2,7 | Lasso mit dem Mikrofon über dem Kopf, Sprung, Schlag von oben | 4,8 |
| | | Rap Sheet | 2,7 | Rollt die Liste aus, peitscht sie um den Gegner, rotes Kreuz | 4,8 |
| | | Exposed | 2,7 | Zwei Boxen fahren neben dem Gegner hoch und drücken zweimal zu | 4,8 |
| | | Fläche | 2,7 | Sprung und Stampfer, hinter jedem Gegner schießt ein Pegel hoch | 4,7 |
| | | Durchbohren | 2,7 | Mikrofon am Kabel durch beide, Ruck zurück | 4,8 |
| Pop Idol | 200 | Einzel (High Note) | 3,0 | Pirouette, Fingerzeig, Stern mit zwei Bändern | 4,7 |
| | | Catchy Hook | 3,0 | Note mit Haken am Band, reißt den Gegner heran | 4,7 |
| | | Chorus | 3,0 | Zwei Lichtbilder singen mit, drei Stimmen flechten sich zum Akkord | 4,8 |
| | | Earworm | 3,0 | Wurm mit Kopfhörern hüpft vom Mikrofon, beißt und kriecht einmal herum | 4,8 |
| | 240 | Mehrfach (Pop Beat) | 3,0 | Hoher Kick, Zopfschwung, Hüftstoß, Sprung auf beide Sohlen | 4,7 |
| | 200 | Final Bow | 2,8 | Sprung ins Rampenlicht, großer Stern fällt hinter den Leisten herab, Verbeugung | 4,8 |
| | 0 | Fläche (Glitter Burst) | 3,0 | Drehung, je Gegner ein Glitzerball | 4,7 |
| | 0 | Light Show | 3,0 | Fingerzeig, Lichtkegel fahren auf die Gegner (hinter Figuren und Leisten) | 4,7 |
| | 0 | Laser Finale | 3,0 | Strahl durch die Reihe, dann gekreuzte Laser vom Boden | 4,7 |
| | 120 | Durchbohren | 3,0 | Strahl aus dem Mikrofon durch beide | 4,7 |
| Melody Weaver | 260 | Einzel | 2,6 | Singt in die Glockenblume, drei Noten laufen auf Notenlinien und schlagen als Akkord ein | 4,7 |
| | | Mehrfach | 2,6 | Haarpeitsche von oben, Ruf aus der Blume, Haarpeitsche von unten, Flügelschlag | 4,8 |
| | | Fläche | 2,6 | Steigt auf, breitet Haar und Flügel aus, Notenlinien hinter der Reihe, unter jedem Gegner blüht ein Ton auf | 4,7 |
| | | Durchbohren | 2,6 | Tonspeer mit zwei gewundenen Stimmen durch beide | 4,7 |

Regeln
- D ist bei Diss Rapper und Pop Idol ein Getter, die Fläche des Pop Idol läuft mit D 0.
- Mic Drop und Final Bow treffen erst über `sgStrike()`, 380 und 420 ms nach ihrem Effekt: `singer.js` ersetzt die leeren `sgMicDropFx` und `sgFinaleFx` (`ev2/singer/fx.js`) und startet den Clip schon dort.
- `sgIdolGesture` und `pm4StarFx` (Jubel-Pose) kommen genau zum Treffer und warten, bis der Angriff vorbei ist. Test mit Encore: `python3 tests/hero_atk_t.py zugabe popidol`.
- Der Fehlschlag-Test vergleicht die Zeit von „Miss!“ mit derselben Karte ohne Sandsturm, nicht mit einem festen D.

## Eldritch: Acolyte, Tidecaller und Diener (eingebaut 23.12.)
Neu: `ev2/c30/hero_atk/eldritch.js` (Dreamweaver steht weiter in `dreamweaver.js`). Video: `bilder/pruefung/angriffe/helden_eldritch.mp4`. D bleibt: Acolyte 330, bei mehreren Treffern 390 (`card()` stellt D wie früher um), Fläche im festen Takt 30 + 80 je Ziel; Tidecaller 220, Fläche als Band.

| Subklasse | Angriff | Note alt | Neu | Note neu |
|---|---|---|---|---|
| Acolyte | Einzel (Corrupted Strike) | 3,0 | Packt zu und sticht mit dem Opferdolch, aus der Wunde wachsen kleine Tentakel | 4,7 |
| Acolyte | Tentacle Lash | 3,0 | Der Arm wird zum Tentakel, rollt sich auf und peitscht zu | 4,8 |
| Acolyte | Tentacle Smash | 3,0 | Riesiger Rückententakel steigt hinter der Kapuze hoch und kracht nieder, Bodenriss | 4,9 |
| Acolyte | Tentacle Pull | 3,0 | Tentakel wickelt sich um den Gegner und reißt ihn heran | 4,7 |
| Acolyte | Mehrfach, Whispers of R'lyeh | 2,8 | Ärmel, Rücken von oben, Rücken von unten, Ärmel im Wechsel | 4,8 |
| Acolyte | Lucid Terror | 3,0 | Hinter ihm öffnet sich ein Riesenauge, dann zwei verschiedene Tentakelhiebe | 4,8 |
| Acolyte | Unbroken Faith | 3,0 | Goldenes Auge in der erhobenen Hand, zwei Bodententakel schlagen zusammen | 4,8 |
| Acolyte | Harbinger of Ruin | 3,0 | Sprungstich, ein gehörnter Schädel jagt hinter dem Gegner durch | 4,8 |
| Acolyte | Fläche (Tentacles of Order) | 3,0 | Ader läuft durch den Boden, unter jedem Gegner bricht ein Tentakel hervor, beim letzten Treffer zwei | 4,8 |
| Acolyte | Eldritch Roar | 2,8 | Ein Tiefenwurm steigt hinter ihm auf und brüllt, Schallbögen laufen hinter der Reihe durch | 4,8 |
| Acolyte | Seal of the Deep | 3,0 | Siegel dreht sich unter dem Ziel auf, Riesententakel schlagen zu | 4,7 |
| Acolyte | Abyssal Devastation | 3,0 | Auge über der Reihe, Riesententakel umschlingen alle | 4,8 |
| Acolyte | Durchbohren | 2,8 | Der Ärmeltentakel schießt gerade durch beide Gegner | 4,7 |
| Tidecaller | Einzel | 2,8 | Gleitet auf seiner Welle heran und stößt mit dem echten Dreizack zu | 4,7 |
| Tidecaller | Mehrfach | 2,8 | Stoß, Hieb von unten, Hieb von oben, Stoß | 4,7 |
| Tidecaller | Undertow | 2,8 | Eine Welle baut sich hinter dem Gegner auf und schwemmt ihn heran | 4,8 |
| Tidecaller | Fläche, Riptide | 2,8 | Drei flache Kämme reißen allen die Beine weg | 4,7 |
| Tidecaller | Tidal Surge | 2,8 | Mannshoher Brecher rollt durch die Reihe | 4,8 |
| Tidecaller | Maelstrom | 2,8 | Strudel unter der ganzen Reihe, beim zweiten Treffer Wassersäulen | 4,8 |
| Tidecaller | Pressure Wave | 2,8 | Kugeln aus Tiefseewasser schließen sich und pressen jeden Gegner zusammen | 4,7 |
| Tidecaller | Tsunami | 2,8 | Haushohe Wasserwand mit dem Schatten des Leviathans | 4,9 |
| Tidecaller | Durchbohren | 2,8 | Wirft den Dreizack durch beide, er kehrt in die Hand zurück | 4,7 |
| Diener | Drowned Spawn | 3,4 | Springt aus seiner Kachel und beißt zu | 4,7 |
| Diener | Abyssal Assassin | 3,2 | Finne schneidet durch den Boden, er schießt unter dem Hintersten hervor | 4,7 |
| Diener | Leviathan | 2,6 | Reitet auf seiner Welle durch die Reihe | 4,8 |
| Diener | The Sleeping One | 2,6 | Ruft Tentakel aus dem Boden, zweiter Treffer von der anderen Seite | 4,7 |
| Diener | Abyssal Exploder | 2,6 | Springt vor die Reihe, bläht sich auf und platzt, Flammen laufen weiter | 4,7 |
| Diener | Fling | 3,6 | Der Diener wirbelt durch die Luft, klatscht platt auf und rutscht ab | 4,7 |

Werkzeug in der Datei: `limb()` rechnet Ansatz, Spitze und Krümmung in neun Glieder um, die Tentakelspitze trifft jeden Gegner genau. `gear` hängt sie in die Figur (Ärmel, Rücken), `snake()` und `rootHit()` lassen sie aus dem Boden kommen. `run()` führt Wellen so, dass der Kamm jedes Ziel zu seiner Trefferzeit erreicht. Hohe Teile liegen auf der Ebene `.hatkG` hinter Figuren und Leisten. Flächenkarten behalten ihr Bild auch gegen einen einzelnen Gegner.

**Regeln:** `eldritch.js` lädt nach `svfx.js` und `SERVANTS6` und füllt `SVFX.PLAY` (spawn, assassin, flung, area). `ATK_DEFS` acolyte und tidecaller, die Bodententakel in `atk2.py` und die alten Diener-Bilder in `svfx.js` sind gelöscht. Die Klänge `atk:water` und `atk:tentacle` bleiben, Gegnerangriffe und ein Event spielen sie noch.
**Formwechsel und Angriff** (Kern, gilt für alle Klassen mit Stufen): Läuft beim Angriff noch eine Verwandlung oder fällt sie mitten hinein, übernimmt sofort die neue Figur samt Zusatzteilen (`cut`, `R.regear` in `core.js`). Vorher schlug bis zu zwei Sekunden niemand sichtbar zu. Test `wandel` in `tests/hero_atk_t.py`.
**Namensschild:** Bei Bossen stehen die Füße knapp über Schild und BOSS-Marke statt darauf (`goal` in `core.js`).
**DOM:** Corruption-Stufe 4 hat 462 Elemente mehr als Stufe 0, zurück auf Stufe 0 sind sie weg (kein Leck). Der Test `mem` zählt Heldenkacheln und Handkarten nicht mit, der Rest bleibt über 64 Angriffe gleich.
**Clip-Prüfung:** Der Dolch liegt vor dem Oberarm und hinter dem Ärmel, das ist die Schichtung der Figur und gewollt.


## Karten ohne Schaden heute
- Block: `retrigger(el,'shield')` lässt das Sprite kurz aufleuchten, dazu Zahl und Klang. Keine Bewegung der Figur. Note 2,5 (Code).
- Skill und Power: Statussymbol und Kartenflug, meist keine Bewegung. Ausnahmen mit eigener Geste: Elemental `elCastFx`, Tidecaller `tc4Cast`, Druid `dr4Cast`, Pop Idol `sgIdolGesture`.
- Debuffs: `gxDebuff` am Ziel, die Figur bleibt still.
- Das neue Heldenmodul (`hero_rev/hook.js`) bringt `cast` als kurze Geste für alle mit. Vorschlag danach: je Subklasse eine Block-Haltung und eine Zauber-Geste, 0,5 bis 0,7 s.

## Der Kern: `ev2/c30/hero_atk/core.js` (`HATK`)
Klassendatei anlegen, `HATK.reg(spec, {...})` rufen, fertig. `knight.js` ist die Vorlage.

`reg(spec, {fig, D, pierce, clips, card, hit, snd, hs, solve})`
- `fig` Regex der Figurschlüssel, `D` Zeit aus der Tabelle, `pierce` Zeit zum zweiten Ziel (sonst 190).
- `clips`: `single`, `multi` (Liste je Treffer, danach wiederholen sich die Folgeschläge), `area`, `pierce`, beliebige weitere. Fehlt eine Art, gilt `single`.
- `card(name, art, karte, held)` gibt den Clipnamen für einzelne Karten zurück oder nichts.
- `hs` Regex der Schaltspuren (0 oder 1, zum Beispiel `bfl`), sie werden nie überblendet.
- `solve(T, c)` Zusatz zur Figur für eigene Spuren (Beispiel `gs`: die Faust rutscht am Axtstiel). Die Figurdatei bleibt unberührt.

Clip: `{w, D, stay, tr, reach, at, dx, dy, front, fx(c), hit(c, i, kasten, ziel), snd(c), post(T, c, t, x)}`
- Zeit in ms, 0 = Kontakt. `w` Ausholzeit, höchstens `153 + D`, bei Folgeschlägen der Trefferabstand. `D` Ende in Ruhelage, `stay` früheste Übergabe an den nächsten Schlag.
- `tr` sind die Spuren der Figur, dazu Wurzelspuren: `go` 0..1 Weg zum Ziel, `g2` 0..1 Weg weiter zum letzten Ziel, `hop` Sprung, `rr` Neigung, `rsx`, `rsy` Stauchung.
- `reach: [teil, x, y]` ist der Punkt der Waffe (Ruhekoordinaten), der im Kontakt am Ziel sitzt. Der Weg wird daraus berechnet, passt also für jede Gegnergröße und Heldenzahl. `at` = `front`, `mid`, `back`, `far`.
- `front: 1` zeichnet den Helden vor den Gegnern, nötig beim Durchlaufen.
- `post` für fliegende Waffen: das echte Teil wird verschoben (Axtwurf, Schildwurf).
- `c`: `c.B` Kästen der Ziele, `c.tm` Trefferzeiten, `c.at(ms, f)`, `c.pt(teil, x, y, t)` Bildschirmpunkt eines Teils, `c.s` und `c.z` Maßstab.
- Bausteine: `trail` (Schwungbogen der echten Waffe, deckend mit Kontur), `rush`, `crack`, `react` (Gegner reagiert), `shake`, `SND.swing / thud / grit / ring`, dazu alles aus `ENFX`.

Fallen
- Keine Körperdrehung (`rsx` negativ) bei t = 0, sonst rechnet `reach` spiegelverkehrt und der Held läuft am Ziel vorbei.
- `rsx` nie durch 0 laufen lassen, Helfer `turn()` springt an der schmalsten Stelle.
- Folgeschläge beginnen in der Endlage des vorigen Schlags (`cut0`).
- Winkel nach voller Drehung am Clipende hart auf 0 setzen (`[D-1, 360], [D, 0, 'h']`).
- Füße bei Kontakt höchstens 5 Grad kippen, sonst ragen sie in den Boden.
- Waffe hinter einem Schild: Schild wegnehmen (Beispiel Gladiator: `low()` und Spur `shk`), den Trefferstern vor die Spitze setzen, `front:1`, damit die Waffe vor dem Gegner liegt. Die Waffe muss im Kontakt 3 bis 4 Bilder frei zu sehen sein.
- Lange Stiele: Griff zum Ende rutschen lassen, sonst liegt der Stiel vor dem Gesicht.

Prüfen
- `tools/hero_atk_clip.py check <spec> <figur> -- --w <waffen> --arm <waffe>=R` (1/30-s-Schritte), `strip` für Bögen. `ATK=<datei>`, `GAP=150` für drei und mehr Treffer.
- `tools/hero_atk_view.py <plan.json> <out.png>` im echten Kampf mit angehaltener Uhr, `pair` und `join` für das Video alt gegen neu. `ev` im Plan spielt weitere Karten oder Code mitten im Angriff.

## Einbau (Kern und Knight, 23.12.)
1. `ev2/hero_atk.py` läuft in `post29.py` als Letztes, nach `enemy_atk.py`: eigenes `<script>` mit `hero_atk/core.js` und den Klassendateien.
2. Neue Klasse: Datei in `ev2/c30/hero_atk/`, eine Zeile in `ev2/hero_atk.py`, dann ihre alten Einträge löschen (`ATK_DEFS`, `AXS`, CSS, spätere Fassungen) und in `tests/hero_atk_t.py` unter `CLS` eintragen. Probe vor dem Einhängen: `"atk":["datei"]` im Plan von `hero_atk_view.py`.
3. `reg` meldet die Subklasse bei `HRH.own` an. Im Angriff steht `svg._hrk` auf Vorrang 3, der Tod geht vor und beendet Spur, Treffer und Klang des Helden (`kill`).
4. Keine Felder am Helden ablegen (landen im Spielstand und im Koop-Abgleich), dafür `WeakMap`.
5. Fehlt die neue Figur, zeigt `plain` nur Treffer, Klang und Zahl zur selben Zeit. Eine alte Fassung gibt es für den Knight nicht mehr.
6. Steht der Held vorn, folgen ihm Zahl, Treffereffekt und Schlagschatten. Vor Bossen und sehr großen Gegnern steht er im Bild vorn.
7. Gelöscht: `ATK_DEFS` von templar, barbarian, gladiator, `AXS.cross`, `AXS.crack`, `AXS.spear`, `AXS_OATH`, CSS `.ax-band.rough`, rotes Wut-Glühen und Überkopf-Hieb des Barbarian (`fx5.py`, `barbfx.py`). `bb5Pose` und `H5A` gab es im Spiel schon nicht mehr.
8. Bleibt, weil sonst genutzt: `AXS.axe` (Kartenbilder der Schreie, `warcry.js`), Klänge `atk:axe`, `atk:spear`, `atk:hammer` (Gegnerangriffe, Soulforger). Das Ommathra-Echo nutzt die alten Einträge nicht.
9. Prüfung: `GAME=neu.html GAME_OLD=alt.html python3 tests/hero_atk_t.py [zeit|sonder|bosse|mem] [Subklasse]` vergleicht Schaden und Trefferzeit mit einer älteren Fassung.

## Rechenlast (26.12.)
- `takt.js`: alle SMIL-Bewegungen und das Glimmen der Hintergründe laufen als `transform`/`opacity` auf der Grafikkarte. Ein einziges Teil im 30er-Takt ließ sonst den ganzen Hintergrund je Schritt neu rastern (766 statt 101 Kacheln je Sekunde).
- `figbild.js`: Heldenbilder liegen als PNG in der Browser-Datenbank `ita-figbild` (höchstens 160 MB, Ältestes fällt heraus). Der Schlüssel enthält eine Prüfsumme der Zeichnung, Randlichter zählen nur grob. Beim Kartenspielen wacht nur der handelnde Held (und sein Ziel) auf.
- Gemessen alt gegen neu, je 4 Kämpfe: Ruckler über 34 ms beim Kartenspielen 89 zu 68, Prozessorlast in Ruhe rund 9 % niedriger, beim Spielen fast gleich.
