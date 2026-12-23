# Angriffe der Helden: Bestandsaufnahme und Arbeitsplan

Stand 23.12.2026. Ziel des Nutzers: jeder Heldenangriff mindestens 4,7 von 5 und passend zur Figur.
Noten sind eine Selbsteinschätzung des Grafikers, keine Freigabe. "gesehen" = alte Fassung im Kampf als Bildfolge angesehen. "Code" = nur aus dem Code geschätzt, vor der Arbeit erst ansehen.
Nichts davon ist eingehängt.

## So läuft ein Heldenangriff
- `playCard`: 160 ms Pause, `retrigger(h.el,'lunge')`, 120 ms, dann je Treffer `dealDamage` -> `gxAtk` -> zwei Bilder später `gxAtkFlush` -> `ATK_FX[spec].hit / area / pierce`. Der Anlauf beginnt also rund 153 ms vor diesem Aufruf.
- `D` = Zeit vom Aufruf bis zur Schadenszahl (Spalte unten, gemessen). Bleibt in der neuen Fassung unverändert.
- Fläche: je Ziel `D + 50 + 230 x Lage in der Reihe (0..1)`. Durchbohren: zweites Ziel `D + 190`, Ausnahmen in der Spalte.
- Mehrfach: 230 ms Abstand bei zwei Treffern, 150 ms ab drei. `OPT.speed` skaliert alles.

## Gemeinsame Schwächen der alten Fassung
- Eine zweite, schwebende Waffe trifft den Gegner, während die Figur stehen bleibt oder höchstens 60 px ruckt.
- Alle Einzelangriffe einer Subklasse sehen gleich aus, Mehrfachtreffer wiederholen dasselbe Bild.
- Fläche ist ein leuchtender Balken quer über die Reihe.
- Leuchteffekte ohne Kontur, sie passen nicht zu den gezeichneten Figuren.

## Knight (neu, wartet auf Freigabe)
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

## Übrige Klassen (offen)
Zahl der Schadenskarten: E Einzel, M Mehrfach, F Fläche, D Durchbohren, S Splash. Alle Noten "Code".

| Subklasse | Karten | D (Durchb.) | Heute | Note | Idee, die Waffe der Figur trifft selbst |
|---|---|---|---|---|---|
| Elemental | 10E 7M 3F 1S | 280 (+240) | Geschoss je Element, Stab bleibt still | 3,0 | Stab stößt vor, das Geschoss löst sich an der Stabspitze. Feuer: Kugel mit Flammenschweif, Eis: Splitterfächer, Blitz: gezackter Schlag von oben. Fläche: Stab auf den Boden, Element läuft durch die Reihe |
| Druid | 7E 5M 1F 1S | 170 (+230) | Tierkopf über dem Gegner | 2,8 | Je Gestalt: Wolf springt und beißt, Bär Prankenhieb, Hirsch Geweihstoß, Rabe Sturzflug, Spinne Giftbiss. Fläche: Ranken aus dem Stab |
| Celestial | 6E | 120 (+190) | Strahl | 2,8 | Licht: Hand öffnet sich, Lichtlanze mit Kontur. Wrath: Flügel schlagen, brennender Stab stößt |
| Thief | 14E 3M 1F | 90 | Zwei Klingenstriche | 2,6 | Huscht flach hin, kurzer Schnitt mit dem Dolch, eine Münze springt heraus. Mehrfach wechselt die Hand |
| Nightblade | 4E 22 von hinten, 12M 2F | 150 | Schatten und roter Schnitt | 2,8 | Zerfällt in Schatten, steht hinter dem Gegner, zieht durch, erscheint am Platz. Fläche: Schattenlinie, die Klingen folgen |
| Plaguedoctor | 12E 1F 1S | 110 | Giftwolke | 2,6 | Wirft die Phiole mit Unterarmschwung, Glas splittert, Pfütze mit Kontur. Nahkampf: Spritze |
| Deadeye | 12E 3M 3F | 250 (+70) | Pfeil, Bogen ruht | 3,0 | Spannt, hält kurz den Atem, der Pfeil fliegt von der echten Sehne und bleibt stecken. Fläche: Pfeilfächer von oben |
| Stormweaver | 10E 5M 6F | 190 (+200) | Blitzpfeil | 3,0 | Zieht den Pfeil aus dem Köcher, Blitz springt auf ihn über, Einschlag mit Zacken. Fläche: Blitz springt von Ziel zu Ziel |
| Rift Architect | 9E 3M 4F | 330 (+190) | Portal und Sichel | 2,9 | Schießt in ein Portal vor sich, der Pfeil kommt am Gegner aus einem zweiten. Mehrfach: andere Richtungen |
| Knockout Champion | nur über Combos | 190 | Schwebender Handschuh | 2,6 | Tänzelt hin, echte Fäuste: Jab, Cross, Haken, Uppercut (Clip `combo` als Vorlage). Finisher: tiefer Kinnhaken |
| Drunk Kung Fu Master | 3E 14M 1F 2S | 110 | Wackelnde Welle | 2,5 | Torkelt, der Schlag kommt aus dem Stolpern: Handfläche, Flasche, Tritt, Schulter. Fläche: Drehkick |
| Street Fighter | 8E 8M 2F 1S | eigene Abläufe, vor der Arbeit messen | Eigene Pose | 3,0 | Schlagring gerade, Koffer von der Seite, Ellbogen. Fläche: Koffer im Kreis |
| Acolyte | 12E 2M 5F 1D 1S | 330 | Tentakel am Gegner | 3,0 | Die Tentakel der Figur greifen selbst, je Stufe mehr und dicker. Fläche: tauchen in den Boden, kommen unter jedem Gegner heraus |
| Dreamweaver | 12E 5M 3F 3D | 160 | Traumnebel | 2,5 | Spannt den Faden zwischen den Fingern und lässt ihn schnalzen, der Faden schneidet. Durchbohren: Faden durch beide |
| Tidecaller | 1E 5F | 220 | Wasserband, Pose | 2,8 | Dreizack hebt eine gezeichnete Welle mit Schaumkrone, sie rollt durch die Reihe |
| Melody Weaver | keine Schadenskarte | 260 | Note | 2,6 | Nur Rückfall: Glockenblume schwingt, Notenbogen |
| Diss Rapper | 5E 1M | 220 | Schallwelle | 2,7 | Zeigt auf den Gegner, Mikrofon vor, gezackte Schallringe. Mehrfach im Takt |
| Pop Idol | 4E 2M 3F | 200 (Fläche ohne `D`) | Stern, eigene Pose | 3,0 | Drehung, Stern vom Mikrofon. Fläche: Lichtkegel fährt über die Reihe |
| Soulforger | 4E 2F | 210 | Schwebender Geisterhammer | 2,6 | Eigener Hammer (Clip `strike`), Funken wie am Amboss. Fläche: Seelenglut im Boden |
| Runebinder | 7E 1F | 260 | Rune klappt auf | 2,6 | Schreibt die Rune in die Luft, stößt sie mit der Handfläche fort, sie brennt sich ein |
| Chainweaver | 8E 2F | 190 (+200) | Kette | 2,8 | Schwingt die Kette, sie peitscht vor, umschlingt und reißt. Fläche: weiter Bogen |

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

## Haken zum Einhängen (noch nicht gemacht)
1. Ladefolge: `enemy_atk/core.js`, `enemy_atk/fx.js`, `hero_rev/*` samt `hook.js`, dann `hero_atk/core.js` und die Klassendateien. Probe auf gebauter Kopie: `"hooked":1` im Plan von `hero_atk_view.py`. Nach allen Umhüllungen von `playCard`, `retrigger`, `gxDqFire`, `ATK_FX` und nach `H5A.hook`.
2. `reg` meldet die Subklasse selbst bei `HRH.own` an. Während des Angriffs steht `svg._hrk` auf Vorrang 3, Ruhe-Momente und Trefferposen warten, der Tod geht vor.
3. Eigene Schlagposen je Klasse abschalten: `bb5Pose`, `H5A`-Posen (barbarian, acolyte, nightfighter, drunkmaster), `tc4Cast`, `dr4Cast` bei Angriffen.
4. Nach Freigabe löschen: Einträge in `ATK_DEFS` samt `AXS`-Bildern und CSS der umgestellten Subklassen. Vorher prüfen, wer sie sonst nutzt (Ommathra-Echo, Mercenaries, Combos des Knockout Champion).
5. Fehlt die neue Figur (Rückfall, Vorschau), läuft weiter die alte Fassung.
