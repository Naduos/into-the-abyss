# Helden-Modelle 6 (Entwurf, nichts davon ist eingehängt)

`core.js` (global `HR6`, denn `HR` ist im Spiel vergeben), je Figur eine Datei. Muster: `templar.js` (Rüstung, Waffe und Schild), `acolyte.js` (Stoff, Tentakel, 5 Formen). Fertige SVGs liegen in `window.HR_ART[key]`.

## Schnittstelle, die jedes Modell erfüllen muss
- SVG `width=150 height=176 viewBox="-13 -8 150 176"`, `overflow:visible`, Boden y = 157, Mitte x = 62, Blick nach **rechts** (3/4). `width="…" height="…"` muss wörtlich so stehen (save.js, rune_ui.js ersetzen es per Regex).
- Statisches SVG muss ohne Skript gut aussehen: `SPEC_ART[spec]` wird auch in Titel, Klassenwahl, Speicherplatz, Kettenporträt (Gesichtsausschnitt über `mm2FaceBox`), Recap und Ommathra-Echo benutzt. Unsichtbare Effekte nicht weit außerhalb der Figur zeichnen (Ausschnitt rechnet mit der Bounding-Box).
- IDs fest und je Figur eigen (`scope`), `svgUid()` macht sie je Exemplar eindeutig. Keine IDs in Animationen benutzen, nur `[data-hp="…"]`.
- Schatten in `<g class="a3-sh">`.
- Ommathra-Echo: Augenpunkte in `EYES` (ommathra_art.js) auf das neue Modell setzen. templar ca. [67.6,29] [82,28.6], acolyte ca. [66,50] [82.6,49.4].
- templar: Klassen `pl-hammer`, `pl-rune`, `pl-crest`, `pl-gold`, `pl-dent`, bleiben; Dornen-Stufen siehe eigener Abschnitt (alte Klassen `plth`, `pl-th1..3` entfallen); `IDLE.templar`, `DEATH_STYLE.templar='bastion'`, die drei `dBastion*`-CSS-Regeln und die Zeitpunkte in `plDeathFx` (520/900 ms, neu 1000/1300/2300 ms) sind zu ersetzen.
- acolyte: `SPEC_ART.acolyte_0..4` und `SPEC_ART.acolyte`; `updateUnit` ruft beim Stufenwechsel `ac5SwapFx` (neu: `HR6.acolyteSwap(alt, neu, up)`, altes SVG absolut über das neue legen, danach entfernen). Allgemein: `HR6.swap(alt, neu, up)` mit den Clips `morph`, `morphIn`, `morphOut`.
- barbarian: `SPEC_ART.barbarian`, `barbarian_1..3` (Auswahl über `krStage`), Wechsel bisher `krSwapFx`; `bb5Pose`/`bb5Hurt`/`bb5RestA/B` und Tod `a5barb` greifen auf alte `.bb-*`-Gruppen. gladiator: `IDLE.gladiator`, Tod `a3glad`, alte `.gl-*`-Gruppen. Tod heißt bisher `a5aco1..4` samt DEATH_PROPS.
- **Noch zu bauen beim Einhängen:** Angriffs- und Trefferposen (`ac5Pose`, `ac5Hurt` greifen auf alte `.ac5-*`-Gruppen) als Clips; Klänge an `ev`.

## Einhängen (Skizze)
**`HR6.run()` direkt nach core.js und vor den Figuren rufen:** eine gemeinsame Schleife (15 Bilder/s, nur geänderte Teile, steht in verdeckten Fenstern) ersetzt das erzeugte CSS. Ohne `run()` läuft die Grundbewegung als CSS (nur für Werkzeug und Testseiten, deutlich teurer). `data-hoff="s"` am SVG versetzt die Phase, z. B. bei zwei gleichen Helden.
`SPEC_ART.x = HR_ART.x` · `IDLE.x = h => { HR6.play(a3Svg(h), 'clip', {ev}); }` · in `syncDeath` neuer Stil ohne DEATH_PROPS, CSS `animation:none` für `.sprite>svg`, dann `HR6.play(svg, 'death', {ev})`; ist der Held beim Neuaufbau schon tot: `{end:true}`; Wiederbelebung: `HR6.stop(svg)`.

## Aufbau
- Teile flach nebeneinander in Zeichenreihenfolge: `part(name, svg)`. `solve(c)` liefert je Teil `{p, P, a, sx, sy, k, op}`; `body(J, c)` rechnet Rumpf, Kopf, Arme und Beine (Zwei-Glied-IK). Abgestellte Waffen: `plR/plL = 1`.
- Gelenke ohne Trennkante: `seg(…, {join:1})` für das jeweils untere Glied. Tentakel und Ketten: `tent()` + `chain()`.
- Stoff: `skirt()` (Saum am Boden, oben an der Hüfte) und `lag` (gedämpftes Nachschwingen).
- Clip: `{D, tr:{spur:[[s, wert, kurve]]}, ev, hold, calm, fn}`. Pflicht: Atmen (`breath`), 3 Ruhe-Clips, `death` (`hold:true`), bei Formwechsel `morph`.
- Beugeseite des Ellbogens bleibt wie in Ruhe: Hände nicht quer durch den Körper auf die andere Seite führen, sonst klappt der Arm falsch.
- Halbtransparente Flächen mit `fill-opacity`/`stroke-opacity`, nie `opacity` auf Pfaden (eigene Ebene je Fläche beim Neuzeichnen).
- Sparsam: keine Filter, Grundbewegung läuft in Stufen (rund 21 Bilder/s). Richtwert bis 45 Teile, mit Tentakeln höchstens 100.

## Prüfen
`tools/hero_rev_view.py still|strip|film|fight …`. `ONLY=gladiator,barbarian` lädt nur diese Dateien. Jeden Clip mit mindestens 10 Zeitpunkten ansehen: Hände, Ellbogen, Knie am Boden, Saum, Reihenfolge.

### Waffe vor oder hinter dem Arm (Regel, Nutzer 23.12.)
- Eine Waffe liegt gegenüber **Ober- und Unterarm derselben Hand immer auf derselben Seite**, sonst sieht es aus, als ginge die Klinge durch den Arm. Bewährt: feste Reihenfolge Unterarm < Waffe < Faust (Finger vor dem Griff).
- Die Reihenfolge wechselt nur, wenn sich Waffe und Körperteil gerade **nicht überdecken**. Geht das nicht, Drehrichtung, Winkel oder Weg der Waffe ändern.
- Im Flug liegt die Waffe vor allem anderen, die Hand ist dabei offen.
- Test (Schritte von 1/30 s, 4 Atemphasen, Exit 1 bei Meldung): `python3 tools/hero_rev_clip.py <key> [clip|all] --v --sheet out.png`. Für weitere Figuren die Teile nennen: `--w hamH,shield --arm hamH=R`. Waffe mit zwei Ebenen: `--w dagL+dagLb`. Der Test kennt nur Ebenen und Überdeckung, die Folge trotzdem vergrößert ansehen.

## Thief, Nightblade, Plaguedoctor (`thief.js`, `assassin.js`, `deathbringer.js`, Entwurf 23.12.)
- **Clips:** thief `toss haul duck`, assassin `whet twirl shade`, deathbringer `inspect knock breathe`, je dazu `death`. Klangzeitpunkte stehen in `ev`.
- **thief, Zustand Gold:** `.th-orbB`/`.th-orbF` bleiben, Inhalt neu über `HR6.thiefCoins(svg, 0..10)` (größerer Ring um 58/108). In `thSyncCoins` nur das Füllen ersetzen, Zählung bleibt; bei Tod 0.
- **thief, Münze:** liegt flach in der offenen Hand (Reihenfolge `handL thumb coin fing heel`), Spur `fk` schließt die Finger, `tha` bewegt den Daumen; nur `toss` und `death` lassen sie los.
- **assassin, Dolche:** `foreR` < `dagR` < `handR`, `dagR` immer vor `dagL`; `opn` zeigt im Flug die offene Hand `hopL`.
- **assassin:** Der Körper liegt in der Gruppe `fig` (nur Deckkraft), Augen für die Auflösung sind `deye`, Klingen `dagL`/`dagR` liegen außerhalb. Stealth ist eine CSS-Deckkraft des Spiels auf dem ganzen Sprite und braucht hier nichts.
- **deathbringer:** Der Stock steht fest (`plR = 1`), die Phiole ist ein eigenes Teil am Griffpunkt `haL`, ihr Inhalt dreht gegen (`liq`).
- **Zu ersetzen beim Einhängen:** `IDLE.*`, `DEATH_STYLE` (`a3thief`, `a3nblade`, `a3plague`) samt `DEATH_PROPS` und CSS; Trefferposen in `ATK_DEFS.assassin/deathbringer.core` greifen auf `.nb-*`/`.pd-*`.
- **Ommathra `EYES`:** thief [68.4,52] [86.8,51.4], assassin [70.4,50.6] [87.6,50], deathbringer [76,49] [96,46.4].

## Celestial Mage, Elemental Mage (`celestial.js`, `elemental.js`, Entwurf 23.12.)
- **Clips:** celestial `feather stars orbit`, celestial_wrath `beat fist slam`, elemental `storm melt statics`, je dazu `death`. Klangzeitpunkte stehen in `ev`, Klänge selbst fehlen noch.
- **Formwechsel:** `HR6.celestialSwap(alt, neu, toW)`: das alte SVG liegt absolut deckungsgleich beim neuen, beide spielen `morphW` (Licht zu Wrath) bzw. `morphL` (3,2 s), eine Kante wandert durch (Feuer von unten, Licht von oben). Danach das alte SVG entfernen. Haken: `c4SwapFx` in `updateUnit`.
- **Gemeinsames Skelett:** Spur `neu` 0..1 zieht beide Formen in dieselbe Haltung. Wer `REST` oder Gelenke ändert, muss beide Wechsel neu ansehen.
- **Tod:** Clip `death` der Form, in der die Heldin fällt (`el.dataset.c4dw`), ersetzt `DEATH_STYLE` `a4celL`/`a4celW`; elemental ersetzt `a5elemB`.
- **Breite und Höhe:** Flügel in Ruhe rund 150 Einheiten breit (`REST.wf` = Fächer), mit 4 Helden bleiben Nachbarn und Leisten frei; in den Clips ragen sie kurz weiter. Flammen und Stabflamme des Elemental sind über `TOP` nach oben begrenzt (darüber stehen die Energiekugeln). `overflow:visible` ist nötig.
- **Elemental:** Bart = 7 Strähnen `b0..b6` (Spuren `fan`, `spk`, `jit`), Eispanzer im Tod = eine Form, die eine wandernde Kante freigibt (`iceW`/`iceX`/`iceE`, Spur `ice`). Stab liegt vor beiden Armteilen, nur die Faust davor.
- **Zu ersetzen beim Einhängen:** `SPEC_ART`, `SPEC_ART_BASE`, `SVG.mage`, `IDLE.*`; `elCastFx` greift auf `.el-crown .el-crown-fl .el-bolt .el-robe .el-frost .el-pauldron`, die es hier nicht mehr gibt. Angriffs- und Trefferposen fehlen noch.
- **Ommathra `EYES`:** elemental [61.8,51] [75.4,50.8]; celestial und celestial_wrath beim Einhängen am Bild ablesen (Schweben und Kopfneigung verschieben sie).

## Deadeye, Stormweaver, Rift Architect (`deadeye.js`, `stormweaver.js`, `rift.js`, Entwurf 23.12.)
- **Laden:** `deadeye.js` vor `stormweaver.js` und `rift.js` (gemeinsame Helfer `HR6.rng`: `arm` Arm mit Tiefe und Ellbogenziel, `lim`, `bone`, `bar` Sehnenstück, `fist`, `band` wehende Strähne, `pose` schreibt die Ruhelage als `transform` ins SVG). Wegen `pose` muss ein Maskentest dieses Attribut vorher entfernen.
- **Clips:** deadeye `tune spin aim`, stormweaver `fetch call harp`, rift `loop hexa draft`, je dazu `death`. Klangzeitpunkte stehen in `ev`, Klänge selbst fehlen noch.
- **Bogen:** Reihenfolge Unterarm links < Bogen < Faust. Sehne = zwei Teile, die in `solve` immer an den Bogenenden hängen (`nk`/`hs` = Hand hält die Sehne).
- **deadeye, Pfeil:** liegt vor Oberarm und Rumpf, hinter Unterarm und Hand R, eine feste Ebene. `af` = freier Pfeil, `bfr` = freier Bogen (nur Tod).
- **stormweaver, Pfeil:** zwei Ebenen, `arQ` im Köcher und `arr` in der Hand; der Wechsel liegt dort, wo der Pfeil frei in der Luft steht. Haarsträhnen liegen hinter dem Köcher.
- **rift:** Alles Körperliche liegt in einer Gruppe mit `clip-path` an der Portalfläche; `sink` lässt ihn im Tod versinken, der vordere Portalrand (`portF`) liegt davor. Kragen und Kopf liegen über Arm und Schulterplatten. `cape0/1` verkürzen sich, damit der Saum über der Kante bleibt.
- **Knien (Tod):** Spuren `knr`/`knl` 0..1 über `HR6.rng.kneel`: Knie auf den Boden, Unterschenkel flach nach hinten, dazu das eigene Teil `footX` (gestreckter Stiefel). `fra/fla` dafür nicht verwenden. Nichts sinkt unter y 157.
- **Hartes Umschalten (in `core.js`, `hard(fig)`):** Teile, deren Deckkraft in der Grundbewegung genau 0 oder 1 ist (Lid, offene Augen, Tropfen), erkennt core von selbst und schaltet sie in Stufen (1/60 s), nie halb durchsichtig. In Clips gilt das zusätzlich für alle Teile aus `FIG.hard` (Muster der Teilnamen, z. B. Hände, Stiefel, Pfeil, Mund), wenn sie zwischen zwei Bildern um mehr als .5 springen. Weiches (Leuchten, Nebel, Verblassen im Tod) hat Zwischenwerte und bleibt weich. Blinzeln: im `breath` `c.lid` für 0,12 bis 0,18 s auf genau 1 setzen, keine Rampe; in den Einzeldateien ist nichts weiter nötig.
- **Gesicht schaltet immer hart (in `core.js`, `face(fig, T)`):** Von den Mündern (`mth mth2 mthL mO mo mE mS mx`), Lidern (`lidh lid wide`) und Brauen (`brow brow2`) ist in jedem Bild genau eines voll sichtbar, das mit dem höchsten Wert; ein einzelnes `lid` kippt bei .5. Rampen in Clips dürfen bleiben, sie bestimmen nur den Zeitpunkt. Weitere Gruppen je Figur mit `FIG.face`, z. B. `[['eye', 'wide']]`. Nicht aufnehmen: Leuchtaugen, die im Tod verglimmen.
- **Breite:** Pfeilspitze, Bogen, Haar und Splitter ragen über die Box, `overflow:visible` ist nötig. Teilezahl liegt über dem Richtwert (Strähnen, Splitter, Runen).
- **Zu ersetzen beim Einhängen:** `SPEC_ART`, `IDLE.*`, `DEATH_STYLE` (`a4leaf`, `a4storm`, `a4rift`) samt `DEATH_PROPS`, CSS und Klang (Quellen `ev2/art4/`). Angriffs- und Trefferposen fehlen noch.
- **Ommathra `EYES`:** deadeye [60.6,49] und Monokel [80,48.8], stormweaver [60.4,48.6] [77.6,48], rift [60.4,48.8] [77.8,48.2].

## Huelle und Schichten pruefen (Regel 1e)
`tools/hero_rev_clip.py <key> --hits treffer.png` prueft neben den Waffen auch zwei Dinge, ueber alle Clips samt Tod in 1/30-s-Schritten:
- **HERAUS** (`--in "armR=lobR+mant@y>84;thighL=flapL+cape@y>118"`): ein Glied ist ausserhalb seiner Kleidung sichtbar und kommt nicht aus der erlaubten Oeffnung. Hinter `@` steht die Oeffnung in Ruhe-Koordinaten der Huelle (`y>..`, `x<..`, mit `&` verknuepft).
- **SCHICHT** (`--over "mant=armR+foreR;head=mant"`): das Teil links muss vor den Teilen rechts liegen, wo sie sich ueberdecken.
Feste Angaben je Figur stehen oben im Skript (`IN`, `OV`). `--hits` zeigt jeden Treffer mit rotem Kreis. Nicht jede Meldung ist ein Fehler (Sitzen im Tod, Arm hinter einem Griff): Bild ansehen, erst dann abhaken.
Bewaehrte Loesung am Aermel: ein **Schulterlappen** (`lobR/lobL`), der die Bewegung des Oberarms 1:1 uebernimmt (`T.lobR = {...T.armR}`), gezeichnet nach dem Unterarm und vor dem Kragen. So deckt er das Gelenk auch bei gehobenem Arm. Reihenfolge: Arm, Unterarm, Lappen, Kragen, Kopf, Waffe, Faust.
- **BODEN**: Fuss, Bein, Hand, Kopf oder Rumpf ragt mehr als 1,8 Einheiten unter die Bodenlinie (y = 157). Laeuft immer mit, `--ground -` schaltet ab. Unterschenkel und Stiefel gehoeren bei Roben und Roecken mit in `--in` (`shankR=sk0@y>140;footR=sk0@y>140`): so faellt auf, wenn beim Knien ein Stiefel neben dem Rock steht.

## Brawler (knockout.js, drunkmaster.js, nightfighter.js), Entwurf 23.12.
- **knockout** (T 2,8): `combo` (jab, cross, dip, uppercut), `gloves` (Faust in den Fuehrhandschuh, Nacken kreisen), `champ` (Faust hoch, zeigt auf den Gegner), `death` (Kinnhaken, Mundschutz fliegt, Sterne, kippt flach auf den Ruecken).
- **drunkmaster** (T 4,4): `swig` (trinkt, Hickser), `crane` (torkelt in den Kranichstand), `nod` (nickt ein, Schnarchblase platzt), `death` (Flasche faellt aus und laeuft aus, setzt sich, kippt nach hinten, letzte Blase platzt). Flasche haengt an der linken Hand, `free` loest sie.
- **nightfighter** (T 4,6): `neck` (Nacken knacken, Krawatte), `ring` (Schlagring anhauchen, Stoss), `watch` (Koffer abstellen, Uhr, Koffer aufnehmen), `death` (Koffer springt auf, Scheine fliegen, bricht nach vorn zusammen). `csf` = Koffer steht frei.
- Klang-Zeitpunkte stehen je Clip in `ev`. Die alten Modelle hatten keine sichtbaren Stufen (kein Stapel, kein Rausch), deshalb auch hier keine.
- `turn()`/`tsx` dreht den Rumpf fuers Liegen, `lift()`/`gup` hebt die Figur auf die Bodenlinie.
- Beim Einhaengen zu ersetzen: `SPEC_ART`, `IDLE.*`, `DEATH_STYLE` (kodaze, a5drunk, a5night) samt `DEATH_PROPS`, Gruppen `.ko-*`, `.dk-*`, `.nf-*` in Angriffs- und Trefferposen, Ommathra-`EYES`: knockout ca. [65,40][82,40], drunkmaster ca. [57,43][73,43], nightfighter ca. [64,37][81,37].

## Zustände: Thornwarden-Dornen, Gladiator-Vergeltung (`templar.js`, `gladiator.js`, 23.12.)
Nur beschrieben, noch nichts eingehängt.
- **`HR6.templarThorns(svg, stufe, {now})`**, Stufe über `HR6.templarThornStage(u.status.thorns)`: 0 unter 5, dann 1 ab 5, 2 ab 15, 3 ab 30, 4 ab 60. Jeder Zusatzdorn ist `.pl-th` mit `data-th="g1,g2,g3,g4"` (Größe je Stufe, 0 = fehlt), liegt im Teil seines Körperteils hinter der Plattenkante und bewegt sich dadurch starr mit. Stufe 0 = Grundmodell (`display:none`).
- **`HR6.gladiatorWrath(svg, stufe, {now})`**, Stufe über `HR6.gladiatorWrathStage(u.status.gcounter)`: 1 ab 10, 2 ab 25, 3 ab 50, 4 ab 100. Optik: 1 nur der Stern glimmt, 2 vier Risse bis zum Innenring, 3 breitere Risse und glimmender Innenring, 4 weissgluehend mit gluehendem Rand. Anstieg = Stern flammt auf, Abfall = Entladung (0,58 s). Pulsieren läuft in der Grundbewegung (`gp1..4`, Funken `sp0..3`), bleibt also in jedem Clip.
- `{now:true}` bei jedem Neuaufbau des Sprites (neues SVG steht auf Stufe 0), sonst bei Änderung ohne `now`; gleicher Wert tut nichts.
- **Umschreiben in `ev2/pal/logic.js`:** `plThornTier` -> `HR6.templarThornStage` (Schwellen 5/15/30/60 statt 1/5/12; `plThornFx` nutzt es für die Splitterzahl, `* 2` dann auf höchstens 9 lassen). `plThornSync(u, el)` -> `if(!u.dead) HR6.templarThorns(a3Svg(u), HR6.templarThornStage(thorns))` statt der Klassen `pl-th1..3`. `plThornHitFx`/`pl-thhit`: Regel in `ev2/pal/art.css` von `.plth` (Filter) auf ein kurzes Aufleuchten der Teile `[data-hp="gold"]` umstellen; Zeilen 1, 2, 5, 16 mit `.plth` und der Zugriff `.pl-gold, .plth` in Zeile 60 der logic.js entfallen.
- **Gladiator:** gleicher Aufruf in `updateUnit`; das Verbrauchen in `ev2/paladin.js` (`delete h.status.gcounter`) löst über die Stufe 0 die Entladung aus.
- **Tod:** Beide Dateien erledigen das in `HR6.play(svg, 'death')` selbst (Dornen ziehen sich in 0,4 s zurück, die Glut verlischt im Clip). Bei `u.dead` die Zustandsfunktion nicht rufen. Wiederbelebung: `HR6.stop(svg)`, danach mit `{now:true}` neu setzen.
- **Gladiator-Platten:** `PF` = Anteil, mit dem die Schulterplatten dem Oberarm folgen (Drehpunkt Schultergelenk). Lederstreifen `pt0`/`pt2` folgen dem Schenkel. Der Dreizack liegt immer vor Arm und Platte, hinter Faust und Schild. Spur `fs` (0..1) verkuerzt den Schaft: im Stoß kippt er zum Betrachter, dadurch kommen die Zinken nie vor Helm oder Busch. `bfr = 1` dreht die Beugeseite des rechten Ellbogens, nur bei gestrecktem Arm umschalten.
- Prüfung: `tools/hero_rev_clip.py gladiator all --w tri,shield --arm tri=R` und `templar all --w hamH,shield --arm hamH=R` (beide 0 Meldungen).

## Druide und Tiergeister (Entwurf, nichts eingehängt)
- **Ladereihenfolge:** `core.js`, `spirits.js`, `druid.js`, `druid_b.js`. `tools/hero_rev_view.py` lädt so.
- **`spirits.js` (`SP6`):** `spirit_<wolf|bear|deer|raven|spider>` als Figuren (Clips `act` beim Rufen, `out` beim Gehen), `SP6.icon(k, w)` Kopf für kleine Größen, `SP6.card(k)` Inhalt für 54×54-Kartenbilder. Stellen im Spiel: `m2Vis` (`.m2spirit`), `M2_ART.spirit`/`spiritIcon`, `M2_MASKS`, `ATK_DEFS.druid`, `CARD_ART.sp_*`, Heldenwahl `.ds-pic`.
- **Idee A `druid.js` (Schlüssel `druid`):** Clips `spirits`, `bloom`, `shake`, `death`. Der Begleiter ist eine eigene Figur in `.m2spirit` (im Kampfbild 66 px, left -42 px, ohne Türkis-Schein).
- **Idee B `druid_b.js`:** `druid_b` ohne Geist, `druid_b_<geist>` je Gestalt (Clips `own`, `morph`, `death`). Wechsel: `HR6.swap(alt, neu, true)`, 0,75 s. `DRU6.form(k, k2)` = Mischgestalt, `DRU6.runes(svg, 0..3)` = Stapelrunen. Schichten: Arm, Mantel, Kopf, Handfläche (`palm`), Stab, Finger (`handR`). Wolf und Bär: Kiefer `jaw` dreht am Kiefergelenk (`jw` 0..1, zeichnet Mundraum, Zunge und untere Zähne mit), obere Zähne `tu` am Kopf, Halsfell `fur` aus `mane`.
- **Mechanik heute:** immer genau ein Geist aktiv (`h.m2.spirit`, gesetzt nur über `m2SetSpirit`); der Geist selbst stapelt nicht. Mischgestalt und Runen sind Vorschläge.
- Geweihe nicht höher zeichnen: Im Kampf liegt direkt darüber die Energieanzeige.
- **Prüfen:** `tools/hero_rev_clip.py <key> all --w staff+orb --arm staff=R` (lädt nur core + `<key>.js`; für den Druiden die Dateien in obiger Reihenfolge in einen Ordner zusammenfassen und `HR_DIR` darauf setzen).

## Chainweaver, Runebinder, Soulforger
Clips: Chainweaver `whirl gaze weave death`, Runebinder `write glasses chant death`, Soulforger `strike ember summon death`. Keine sichtbaren Stufen (Nutzer 23.12.). `FIG.hard` (Regex der Teile): Deckkraft-Spruenge ohne halb durchsichtiges Zwischenbild, noetig fuer jeden Hand- und Formwechsel.
Runebinder: jede Buchseite hat eine eigene Rune (`PR`, 12 Stück), Reihenfolge je Abspielen neu gemischt; `FIG.step` = Teile, deren Lage nur springt (Runenstreifen). Soulforger: im Clip `strike` führen `hw` (Hammerhand in Bildkoordinaten), `stk` (Hammer liegt auf) und `grp` (andere Hand an der Zange), Zeiten auf 1/24 s.
Fallen: `bfr`/`bfl` und `kfr`/`kfl` sind im Geruest vergeben (Ellbogen- und Knieseite), eigene Schalter anders nennen. Knien: Fuss dreht auf 180 Grad (Spann am Boden, Zehen nach hinten), Knie mit `kfr` umschalten, Knoechel per Bodenregel im `solve` anheben.

## Dreamweaver, Tidecaller (`dreamweaver.js`, `tidecaller.js`, Entwurf 23.12.)
- **Clips:** dreamweaver `weave moth doze`, tidecaller `tentacle call catch`, je dazu `death`. Klangzeitpunkte in `ev`. Keine Stufen oder Formen (die alten Modelle hatten auch keine).
- **dreamweaver:** beide Fäden sind Ketten aus je 8 Stücken (`tA0..7`, `tB0..7`), in `solve` zwischen den Fingerspitzen gespannt (`ten` Spannung, `brk` gerissen, `whp` Ausschlag, `rs` Runen gleiten). Haare und Saumbänder weichen dem Boden selbst aus. 
- **tidecaller:** Wellenstreifen `w0..w2` wandern je Atemzug genau eine Periode (24). Dreizack hängt an der linken Hand, im Tod frei (`tfree`), am Boden durch `#tcGt` beschnitten.
- **Gehaltenes und Tod:** Wasserkugel im Clip `catch` liegt zwischen `cupB` (hinten) und `cupF` (Finger vorn). Dreamweaver-Tod: `cut` schrumpft als ausgefranster Fleck zum Kopf hin, `bfo`/`hfo` blenden Koerper und Kopf aus.
- Zu ersetzen: `SPEC_ART`/`SPEC_ART_BASE`, `IDLE`, `DEATH_STYLE` + `DEATH_PROPS` `a3dweave` und `a3flood`, `tc4Cast`, `tc4Summon` (alte `.tc4-*`-Gruppen), beide CSS-Dateien in `art4`. `EYES` (Ommathra): dreamweaver ca. [62.4,50] [80,49.4], tidecaller ca. [54.4,50.6] [75.2,50.2].

## Singer: melody, dissrapper, popidol (Entwurf 23.12., nicht eingehaengt)
- Ladefolge: `core.js`, dann `dissrapper.js` (enthaelt die gemeinsamen Helfer `HR6.sng`: `pose`, `leg` fuer Knien/Sitzen, `mic`, `grip`), danach `melody.js` und `popidol.js`.
- Clips (Dauer, `ev` = Zeitpunkte fuer Klaenge):
  - melody: `trill` 4,6 s, `dance` 5 s, `butterfly` 5,4 s, `death` 5 s (vergeht in Licht, Kranz und Glockenblume bleiben liegen; Gruppe `fig` blendet aus).
  - dissrapper: `bars` 4,6 s, `dust` 4 s, `crowd` 4,8 s, `death` 5 s (laesst das Mikrofon fallen, setzt sich).
  - popidol: `star` 4,4 s, `phones` 5,2 s, `toss` 3,8 s, `death` 4,8 s (kniet, setzt sich auf die Fersen).
- Die alten Figuren zeigen keine Stapel, Zustaende oder Formen (Stern, Publikum, Notenrad sind eigene Overlays), daher keine Stufen.
- Beim Einhaengen ersetzen: `SPEC_ART`/`SPEC_ART_BASE`, `IDLE.*` samt CSS, `DEATH_STYLE` (melody `a4melody`, dissrapper `sgmicdrop`, popidol `a4idolM`) und `DEATH_PROPS`. Alte Gruppen `.ml-*`, `.sgr-*`, `.sgp-*`, `.pi-*`, `.pm-*` werden noch von `pm4Cast`, `pm4Hurt`, `pm4Spot`, `pm4StarFx`, `sgIdolGesture` angesprochen.
- Ommathra-Echo `EYES`: melody und popidol [62,49.4] [80.2,48.8], dissrapper etwa [62.4,45.6] [80,45.6].
- Pruefen: `tools/hero_rev_clip.py <key> all` mit `--w mic --arm mic=R-` (popidol), `--w mic --arm mic=L-` (dissrapper), `--w bell --arm bell=R-` (melody).
- Melody: fuenf lange Straehnen (`hM`, `hR2`, `hL2`, `hR`, `hL`), Spitzen am Boden (y hoechstens 156), Bewegung nur ueber Scherung mit drei Traegheiten (`hair`, `hairB`, `hairC`), Auslenkung der Spitzen auf 9 Einheiten begrenzt.

### Spotlights im Kampf (`spotlight.js`, Entwurf 23.12., nicht eingehaengt)
- Modul `SGL`, braucht `core.js` nicht. Licht haengt als `.spl` an `.unit` (z-index -1), Lichtband und wandernder Fleck in `#spLink` vor `#arena`. `OPT.light` 0/1/2 wird beim naechsten `SGL.sync` uebernommen: nach dem Umschalten in den Optionen `SGL.syncAll()` rufen.
- Haken: in `c30.py` nach `popidol_sup.js` laden. `ev2/singer/ui.js` Zeile 182 (`classList.toggle('sg-spot' ...)`) wird `if(window.SGL) SGL.sync(u);`. `sgSpotSync` (`ev2/singer/mech.js`) wird `if(!PREVIEW) SGL.syncAll();`. `sgSpotFx` (`ev2/singer/fx.js`) wird `SGL.fx(u);`. `piShareSync` ruft am Ende `if(!PREVIEW) SGL.link();`. `SG_SPOT_HOLD`, `sgSpotHoldOn/Off` und der Klang `sgspot` bleiben.
- Dann loeschen: `ev2/singer/singer.css` ab "Spotlight: Lichtkegel" (`.sg-spot .sprite::before/::after`, `.dead`-Zeile, `sgSpotOn`, `sgSpotFlick`, `.sg-spot-flash`), in `ev2/art4/popidol.js` `pm4Spot` samt Huelle um `sgSpotFx` (Guertelstrahler gibt es an der neuen Figur nicht), in `ev2/art4/popidol.css` `.pm-spotbeam`.

## Freigaben des Nutzers zum Aussehen (Stand 23.12., eingehaengt ist noch nichts)
- Freigegeben: Thornwarden samt Dornenstufen, Gladiator, Acolyte, Plaguedoctor, Nightblade, Thief, Elemental Mage, Rift Architect, Deadeye, Stormweaver, Drunken Master, Nightfighter, Chainweaver, Dreamweaver, Tidecaller, Pop Idol, Barbarian, Celestial Mage, Knockout Champion.
- Soulbinder: keine sichtbaren Stufen (Nutzer 23.12.).
- Druide: Idee B gewaehlt (Verwandlung, `druid_b.js`), Idee A verworfen. Rabe und Spinne gut; in Korrektur: Stab (vor Arm, hinter Hand), Wolf- und Baerenmaul statt zweitem Gesicht.
- In Korrektur: Runebinder (verschiedene Runen beim Blaettern), Soulforger (Haemmern), Melody (Haare laenger als der Koerper), Diss Rapper (hinteres Knie), dazu Beschwoerungen des Tidecallers und Spotlights des Pop Idol.

## Diener des Tidecallers (`servants.js`, Entwurf, nicht eingehängt)

Sieben neue Bilder (`SERVANTS6.svg(key)`), dazu Ruhebewegung, Zustände und kurze Auf-/Abgänge. Braucht `core.js` nicht.

- **Haken:** in `c30.py` nach `svfx.js` und `svhits.js` laden, danach einmal `SERVANTS6.install()` rufen. Das setzt `SERVANT_ART`, das CSS und umhüllt `servantHud` und `flingServant`. Auswahlfenster, Wurf und Ommathra-Echo holen ihr Bild aus `SERVANT_ART` und brauchen nichts.
- **Zustände:** `sv-pow` (nächster Angriff verstärkt, `next > 0`): Augen rot. `sv-hot` (Exploder, `timer === 1`): Risse glühen, pumpt schneller. Andere Bildstufen gibt es im Spiel nicht (Upgrade und Futter ändern nur die Zahl, Diener haben keine HP).
- **Auf-/Abgang:** neuer Diener taucht auf (540 ms, erst wenn die Reihe Platz gemacht hat); geopferte, verschmolzene, ersetzte sinken weg (230 ms), erst danach rutscht die Reihe zusammen (260 ms). Geworfene und geplatzte behalten ihre Animation aus `svfx.js`.
- **Dann löschen:** die sieben alten Bilder in `SERVANT_ART` (`ev2/game_before_ev2.html`, Objekt leer lassen: `const SERVANT_ART = {};`). Die Einträge `SERVANT_ART.*` in `tools/artguard_ref.json` neu erzeugen. Es bleiben: `svfx.js`, `svhits.js`, `svgems.js`, CSS `.servants`/`.servant`/`.svcell`, Puls in `floatfx.js`, Echo-Filter `.omE-sv`.
