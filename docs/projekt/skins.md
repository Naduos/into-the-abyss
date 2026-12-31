# Skins (3 je Subklasse)

Auftrag des Nutzers (31.12.2026): je Subklasse drei Skins auf Grundlage des Modells der Subklasse: 1 Variante (sehr ähnlich, leicht andere Kleidung und Farben), 2 Thema (gleicher Charakter, anderes Kostüm, Frisur, Elemente, klares Thema), 3 Prestige (edel, wertvoll, geheimnisvoll). Selbst benoten, mindestens 4,7. Gezeigt wird alles in einem Artefakt „Skins“ mit Knöpfen für die Animationen, Rückmeldung im eigenen Thread. **Nichts ist im Spiel eingebaut**, das erst nach dem OK des Nutzers.

## Ablage
- `ev2/c30/hero_skins/<spec>.js`: Figuren `<spec>_s1`, `<spec>_s2`, `<spec>_s3` (Formen: `<spec>_s2_wrath` usw.), registriert wie die Vorlagen in `ev2/c30/hero_rev/`. Teilenamen (`data-hp`), Gelenkpunkte und Proportionen der Vorlage bleiben, damit Angriffe und Kartenanimationen später auch mit Skin laufen.
- `window.HERO_SKINS[spec] = [{key, name, kind:'variant'|'theme'|'prestige', text, note}]` in derselben Datei, daraus baut sich die Schau.
- `tools/skin_schau/bogen.py`: Bildbögen, Waffen-, Hüllen- und Bodenprüfung, Teilezahl je Skin (auch Formen und die Angriffe aus `hero_atk`).
- `tools/skin_schau.py` + `tools/skin_schau/`: Quelle des Artefakts „Helden-Skins“ (https://claude.ai/artifact/SC5rXd9cWvCaYJQzi96a9R, slug `cc00a3a9-e0a5-46b7-93e8-1504cf25ee34`, privat beim Nutzer). Neue Dateien in `hero_skins/` erscheinen von selbst.

**Browser:** Alle Zeichner und Prüfungen zusammen nutzen höchstens 3 Browser (Wunsch 31.12., der PC bleibt bedienbar). `bogen.py` und `skinschau_t.py` stellen sich selbst an, eigene Skripte über `flock /tmp/skin_browser.lock`. Solange `/tmp/skin_ruhig` existiert (Messungen im Gang), gibt es nur einen Platz; danach die Datei löschen.

## Schau auffrischen (nach jeder fertigen Subklasse)
1. `GAME=<geprüfte Kopie der Spieldatei> python3 tools/skin_schau.py /home/claude/dev/bilder/skinschau` (halbfertige Dateien draußen lassen: `NUR=templar,…`; `SKINS=<ordner>` liest gesicherte Kopien, während jemand zeichnet; `AUS=elemental_s1,…` lässt Abgelehntes weg, dafür erscheint ein Feld „Wird neu gezeichnet“)
2. `python3 tests/skinschau_t.py bilder/skinschau bilder/skins/schau` (`NUR=<spec>` prüft diese Subklasse ausführlich, `JOBS` Standard 4) muss „skinschau ok“ melden, die Bilder ansehen.
3. Alle Dateien mit `publish_files` in denselben slug (vorher `get_artifact` für `base_version`), nie ein neues Artefakt. Hat sich am Spiel nichts geändert, genügen `index.html`, `figs.js`, `skins.js`, `bridge2.js`.
Der Skin vertritt auf der Kampfbühne die Figur der Subklasse (`bridge2.js`, `wear`), alle Karten laufen damit ohne Anpassung. Stufen wie die Dornen stehen in `STAGE` (index.html).

## Stand
| Subklasse | Skins | Stand |
|---|---|---|
| Thornwarden (templar) | Briarwood Warden 4,7 / Hivekeeper 4,8 / Vesper Saint 4,8 | fertig, in der Schau, Rückmeldung offen |
| Gladiator (gladiator) | Harbor Champion 4,7 / Colosseum Chef 4,8 / Jade Ancestor 4,8 | fertig, in der Schau. Rückmeldung 31.12. eingearbeitet: Koch hält die Pfanne am Griff, Kugel beim Jade Ancestor entfernt. Beim Einhängen ansehen: goldene Sternscheibe über dem Schild beim Fangen und bei Aegis Cataclysm |
| Elemental Mage (elemental) | Caldera King 4,7 / Doctor Tempest 4,8 / Black Opal Sovereign 4,8 | Variante: erste Fassung (zu nah am Original) und „Monsoon Scholar“ (Turban, Smaragd) 31.12. vom Nutzer abgelehnt, ersetzt durch „Caldera King“ (Augenpunkte wie Original). Prestige vom Nutzer gut befunden; Variante und Thema nach Rückmeldung (zu nah am Original) 31.12. neu gezeichnet, Rückmeldung offen. Effekte aus `hero_atk/mage.js` behalten die Originalfarben. Augen s2 `[61.6, 50.6] [75.6, 50.4]`, sonst wie Original; bei s2 sind `c0`-`c6` Haarsträhnen, Flammen heißen `fl0`-`fl2` |
| Druid (druid) | Maple Elder 4,7 / Threadbare Sage 4,8 / Mended Oracle 4,8 | Thema „Reef Shaman“ 31.12. vom Nutzer abgelehnt, ersetzt durch „Threadbare Sage“ (Stofftiere; eigene Zusatzteile über `extra`, eigene Todesspuren). Je Skin Grundfigur und fünf Tiergestalten, Rückmeldung offen. Augenpunkte alle `[56.6, 47] [76, 46.6]`. Beim Einhängen: nach `druid_b.js` laden; `fig:/^druid_b/` in `hero_atk/mage.js` und `HRH.keyOf` kennen die Skins nicht; Mischgestalten aus `DRU6.form` fehlen; Geistertiere behalten Originalfarben |
| Celestial Mage (celestial) | Herald of Daybreak 4,75 / Barnstorm Ace 4,7 / Oracle of Totality 4,8 | Je Skin Licht und Wrath, Rückmeldung offen. Augenpunkte Licht `[61, 40] [76.5, 38.6]`, Wrath `[70, 54.2] [85.2, 55]`. Beim Einhängen immer beide Formen zusammen tauschen; s2 hat eigene Clips für `orbit` und `death` (Licht); Funken aus `hero_atk/mage.js` behalten Originalfarben; s3 Wrath ist die größte Figur (185 KB): Leistung im 4er-Koop messen |
| Thief (thief) | Wharf Rat 4,7 / Not Santa 4,8 / Magpie of the Masquerade 4,8 | Rückmeldung offen. Augenpunkte alle `[68.4, 52] [86.8, 51.4]`. Beim Einhängen: die Dolchfaust `fst` aus `hero_atk/assassin.js` hat immer den braunen Handschuh, Farbe je Skin mitgeben (s2 schwarz, s3 indigo); s2 und s3 haben für den Tod einen zweiten Mund (`mth2`) |
| Nightblade (assassin) | Cinderstalker 4,7 / Oni of the Quiet Blade 4,8 | Prestige „The Last Rose“ (schwarze Rose) 31.12. vom Nutzer abgelehnt, neues Konzept, steht bis dahin noch in der Datei. s1/s2 zweite Fassung, Rückmeldung offen (Crimson Contract, Neon Phantom, Moth of the Hollow Moon 31.12. vom Nutzer abgelehnt). Augenpunkte alle `[70.4, 50.6] [87.6, 50]`. `pruef`: s1 10, s2 1, s3 11 neue Meldungen (Ärmel unter dem Schulterlappen), im Bild kein Fehler. Beim Einhängen: Doppelgänger `shadeTpl`/`SHT` in `hero_atk/assassin.js` beim Skinwechsel leeren (sucht `nbrB`, `nbrG`); Umbral Cloak und Schatten bleiben blau; s3 ist mit 83 KB am größten, im 4er-Koop messen |
| Deadeye (deadeye) | Frostline Scout 4,7 / High Noon Sheriff 4,8 | Prestige „Heiress of the Thirteenth Hour“ (Uhrwerk-Ballkleid) 31.12. vom Nutzer abgelehnt: nicht edel genug; neu mit Scharfschützengewehr statt Bogen (s. Themenplan), steht bis dahin noch in der Datei. s1/s2: Rückmeldung offen. Augenpunkte wie Original: Auge `[60.6, 49]`, Zielglas `[80, 48.8]`. s1 rund 45 % größer als das Original (89 KB, viel Fell). Beim Einhängen: `fig:/^deadeye$/` in `hero_atk/ranger.js` und `HRH.keyOf` kennen die Skins nicht, Angriffszusatz wie in `tools/skin_schau/bridge2.js` anhängen (altes `solve` als `_hs`), sonst fehlen Fächer-, Bolzen- und Sprengpfeile; fliegende Pfeile und Ballista behalten Originalfarben |
| Plaguedoctor (deathbringer) | Red Quarantine 4,7 / Tiki Toucan 4,8 / Nacre Raven 4,8 | Rückmeldung offen. Augenpunkte alle `[76, 49, 1.3] [96, 46.4, 1.3]`. Beim Einhängen: `plaguetouch` zeichnet einen schwarzen Handschuh (s2 bloße Hand, s1 braun: Farbe mitgeben); Gift und Karteneffekte bleiben grün; Schnabel von s2 ragt rechts 11 Einheiten weiter, Schwinge von s3 im Tod links 10 |
| Barbarian (barbarian) | Fjord Reaver 4,7 / Headliner 4,8 / Wolfcrowned 4,8 | Prestige „Amber King“ 31.12. vom Nutzer abgelehnt (Haut bleibt normal), neu: Wolfcrowned, Rückmeldung offen. Augenpunkte `[57, 41.7] [75.1, 41.7]`. Geisterwolf (Stufe 3) ragt links 14 Einheiten über die Originalflammen: neben Mitspieler ansehen |

Einbau ins Spiel erst nach Freigabe. Dafür nötig: `HRH.keyOf` (hook.js) und `HATK.reg` (hero_atk) kennen nur die Grundfigur, Leistung im 4er-Koop messen.

## Themenplan (Vorschlag, der Zeichner darf begründet abweichen; nichts doppelt)
Schon vergeben: Wald, Imker, Glaskirche (Thornwarden); Hafen, Koch, Jade (Gladiator).
| Subklasse | 1 Variante | 2 Thema | 3 Prestige (Material) |
|---|---|---|---|
| Barbarian | Fjordräuber: weißes Fell, Eisblau, Zinn | Metal-Gitarrist der 80er, Axt = E-Gitarre mit Klingen | Wolfskönig: weiße Wolfskopf-Kapuze, gehämmertes Gold, tiefroter Umhang |
| Elemental Mage | Vulkankönig: tiefrote Robe, Schultern und Krone aus Basalt mit glühenden Rissen, Bart mit Glutspitzen, Stab mit Magmakern | verrückter Wissenschaftler: Laborkittel, Tesla-Spule, Blitz in der Glasröhre, Kältetank | schwarzer Opal und Platin |
| Druid | Herbstältester: Ahornlaub, Hirschrot | Riff-Schamane (31.12. vom Nutzer abgelehnt), neu: handgenähter Stofftier-Druide, Stab = Nähnadel mit Wollknäuel, Flickendecke, jede Gestalt ein Stofftier | blau-weißes Porzellan mit Goldnähten |
| Celestial Mage | Morgenröte: Roségold, Pfirsich, geflochtenes Haar | Fliegerass: Doppeldecker-Flügel, Brille, Propeller als Heiligenschein (Wrath = brennende Maschine) | Sonnenfinsternis: Elfenbein, Schwarz, Gold (Wrath = Korona) |
| Thief | Hafendieb: Schiefer und Senf | falscher Weihnachtsmann mit Geschenkesack | Elster auf dem Maskenball: Samt, Silber, Diamanten, venezianische Maske |
| Nightblade | Glutasche: aschgrauer Umhang, verkohlte Säume mit glimmender Kante, Funken statt Rauch | Oni-Shinobi: Hörnermaske, hoher Haarknoten, Kimono und Rüstplatten, Kurzschwerter | Schwarze Rose: Umhang aus schwarzen Blütenblättern mit Rubinrand, Weißgold-Dornen, Dornenklingen (dunkel, schlank, gefährlich bleiben) |
| Plaguedoctor | Rote Quarantäne: Burgund, Leinen, rotes Glas | Tukan an der Tiki-Bar: Tukanschnabel, Hawaiihemd, Cocktail | schwarzer Lack, Perlmutt-Einlage, Amethyst |
| Deadeye | Winterspäherin: weiße Wolle, Graublau | Sheriff im Wilden Westen: Hut, Poncho, Stern | Adlige Scharfschützin in Rot, Schwarz, Gold (Nutzer 31.12.): bodenlanger Mantel aus tiefrotem Samt mit Goldbrokat, schwarzer Halbumhang, hoher Kragen, schwarzer Schleier; langes Gewehr aus Ebenholz mit Goldgravur und Rubin-Zielfernrohr. Schießt, Rückstoß, Kammerverschluss, goldene Hülse statt Pfeil und Köcher |
| Stormweaver | Polarlicht: Silber, Türkis | Sturmjägerin: gelber Regenmantel, Gummistiefel, Antennenbogen | Blitzglas (Fulgurit): Rauchglas, Weißgold, schwarze Perle |
| Rift Architect | Smaragdriss: Grün, Bronze | verschollener Kosmonaut: Raumanzug, Portal = Luftschleuse mit Sternen | schwarzer Marmor mit Goldadern, Portal als Bodenrosette |
| Knockout Champion | Alte Schule: braune Lederhandschuhe, Schnurrbart | Boxer im Hummerkostüm, Handschuhe = Scheren | lebende Bronzestatue mit Patina und Kupfer, Goldgürtel |
| Drunk Kung Fu Master | Pflaumenwein: Violett, Grün | Bubble-Tea-Meisterin: Pastell, Becher mit Perlen | Kranich im neunten Mond: weiße Seide, Silberfiligran |
| Street Fighter at Night | Rauch und Seide: grauer Zweireiher, Bordeaux | Eishockey-Schläger: Trikot, Polster, Werkzeugkoffer | Vorsitzender um Mitternacht: schwarzer Samt, Goldbrokat, halbe Porzellanmaske |
| Chainweaver | Kupferrost und Pflaume | Disco: Afro, Schlaghose, Kugeln = Discokugeln | Perlenschnüre statt Ketten, Mondstein, Austernseide |
| Runebinder | Winterarchivar: Tannengrün, Fuchspelz | Sonntagmorgen: Bademantel, Schlafmütze, Kreuzworträtsel, Bleistift | illuminierte Handschrift: Pergament, Lapislazuli, Blattgold |
| Soulforger | Grünspan-Schmiedin: blaues Leder, Kupfer | Boxencrew im Motorsport: Rennoverall, Amboss = Motorblock | Tauschierarbeit: schwarzer Stahl, Goldfäden, Rubine |
| Acolyte | Flaschengrün und Messing | Pfadfinder des Abgrunds: Uniform, Abzeichen, Halstuch, Taschenmesser | Hierophant: bleiche Koralle und Gold, schwarze Seide |
| Dreamweaver | Smaragdtraum: Grün, Kupfermond | Zirkusdirektorin: gestreiftes Zelt, Zylinder, Trapez | Spiegel der Nacht: Obsidianspiegel als Mond, schwarze Spitze, angelaufenes Silber |
| Tidecaller | Korallentyrann: Rot, Orange | Schrecken im Freibad: Schwimmring, Sonnenbrille, aufblasbarer Dreizack | ertrunkener Pharao: Aquamarin, altes Gold |
| Melody | Kirschblüte: Rosa, Weiß | Spieluhr-Ballerina: Tutu, Aufziehschlüssel, lange Bänder | goldene Libelle: Fensteremail-Flügel, Jugendstil |
| Diss Rapper | Blockparty: Farbblock, Weinrot | der Barde: Halskrause, Federhut, Samtwams | Schwarzer Diamant: weißer Pelz, Platin |
| Pop Idol | Mitternachtszugabe: blaues Haar | Vampir-Idol: Fledermausflügel, Rüschen, Sargkoffer | Schwanengesang: weiße Federn, Perlen, Kristall |

## Auftrag an jeden Zeichner
**Vorher lesen:** dieses Dokument, `CLAUDE.md` 1b bis 1i, `ev2/c30/hero_rev/README.md` (allgemeiner Teil und Abschnitt der Subklasse), die Vorlage `ev2/c30/hero_rev/<spec>.js`, `ev2/c30/hero_skins/gladiator.js` als Muster (Aufbau, Kopf, `HERO_SKINS`). Ansehen: `bilder/skins/templar/ruhe.png`, `bilder/skins/gladiator/ruhe.png` = Maßstab für Unterschied und Dichte.
**Regeln**
- Nur `ev2/c30/hero_skins/<spec>.js` anlegen, sonst keine Datei ändern, nichts committen. Zwischenstände im eigenen Scratchpad.
- Bewegung, Gelenke, `J`, Clips, `lag`, `solve` kommen aus `HR6.FIG[...]`; neu sind Zeichnung und zusätzliche lose Teile. Alle Teilenamen der Vorlage müssen vorkommen (Teile ohne Zeichnung als leeres `part`), denn Angriffe, Karten und Zustände greifen darauf zu. Proportion, Drehpunkte, Handpunkte und Griff der Waffe wie in der Vorlage.
- Formen: jede Form der Vorlage auch je Skin (`druid_s1_b_wolf`, `acolyte_s1_0`, `barbarian_s1_2`, `celestial_s1_wrath`), auch der Formwechsel muss stimmen.
- Variante: mehr als umgefärbt (Schnitt, Muster, Stoff, Zubehör). Thema: auf einen Blick erkennbar, Frisur, Kleidung, Waffe und Beiwerk folgen dem Thema, die Figur bleibt an Gesicht und Statur erkennbar. Prestige: Wert durch Material, Ornament und Form, Glanz dezent, geheimnisvoll.
- **Auf den ersten Blick anders (31.12. Nutzer, Elemental):** Variante = andere Hauptfarbe über die ganze Figur und mindestens zwei Änderungen am Umriss (Kopf/Haar, Schultern, Saum, Waffe). Thema = grundlegend anderer Umriss und andere Hauptfarbe; Haar, Kopfbedeckung, Bart, Kleidung, Waffe, Beiwerk wirklich neu, Teile der Vorlage umdeuten statt beibehalten. Prüfung vor der Note: Original und Skin (1) als schwarze Silhouette, (2) bei 75 px Höhe leicht unscharf nebeneinander (`vergleich.png`). Nicht sofort zu unterscheiden = höchstens 4,0.
- Motive groß und klar: Bei 150 px Breite muss das Thema lesbar sein. Kein Ornament unter 1 Einheit. Gesicht frei, Nase mittig zwischen den Augen.
- Neues langes Haar, Stoff, Schwebendes: eigene gedämpfte Bewegung, nichts stößt durch, nichts höher als die Vorlage plus 8 Einheiten (darüber liegen die Energiekugeln), nichts breiter als rund 12 Einheiten über der Vorlage.
- **Gegenstände natürlich halten (31.12. Nutzer):** Waffe, Schild, Pfanne usw. am Griff oder Stiel, Faust sichtbar darum, auch wenn die Vorlage anders fasst (eigener `solve`, Muster `gladiator_s2`). In Angriff, Block, Tod prüfen.
- **Nichts Fremdes schwebt (31.12. Nutzer):** keine Kugeln, Perlen oder Beiwerk, die ohne Grund neben der Figur hängen. Schwebendes nur, wenn die Vorlage es hat und es klar zum Thema gehört.
- **Derselbe Charakter:** Hautton, Gesicht und Statur wie im Original, **auch beim Prestige-Skin** (31.12. Nutzer: „Hautfarbe normal lassen“). Keine geraden Schattenstreifen quer über Stoff.
- Keine Filter, Teile höchstens 15 % mehr als die Vorlage, eigene IDs je Skin (`scope`).
- Keine Marken, keine fremden Figuren, keine religiösen Zeichen als Witz.
**Prüfen:** `tools/skin_schau/bogen.py` (Aufruf steht im Kopf). Erst `still`, dann `alles <spec>`, dann `pruef <spec>`. Befehle über 60 s vermeiden: je Skin einzeln und gleichzeitig starten, `JOBS=3`. Jeden Bogen wirklich ansehen, Gesicht und Hände vergrößert, dazu Zwischenbilder schneller Schläge (`strip … t0:t1`). Tod Ende: nichts schwebt, nichts unter dem Boden.
**Benoten:** je Skin ehrlich gegen das Original daneben, Schwächen nennen, neu zeichnen bis mindestens 4,7. Erst dann `note` eintragen.
**Bericht (höchstens 15 Zeilen):** Namen mit Note und größter verbliebener Schwäche, neue Meldungen aus `pruef`, Teilezahl, Augenpunkte je Skin (für `HRH.EYES`), was beim Einhängen zu beachten ist. Bilder liegen in `bilder/skins/<spec>/`.
- Teile der Vorlage aus `HR_ART.<spec>` **beim Laden** in einer Konstante festhalten, nie erst in `svg()` lesen: Beim Umziehen steht dort schon der getragene Skin, sonst mischen sich zwei Skins (Fehler beim Druid, `tests/skinschau_t.py` prüft das jetzt).
