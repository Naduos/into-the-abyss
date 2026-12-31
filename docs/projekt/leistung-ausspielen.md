# Stand 27.12. nachts (0.9.37): Ziel unter 0,8 % erreicht

4er-Koop auf Windows, Bilder über 20 ms, Browser-Ordner bleibt erhalten wie im echten Spiel (`PROFIL=name`, drei Runden im Wechsel):

| | 0.9.36 | 0.9.37 |
|---|---|---|
| Host früh | 0,19 % | 0,11 % |
| Gast früh | 0,25 % | 0,13 % |
| Host spät (viele Powers) | 0,24 % | 0,33 % |
| Gast spät | 0,22 % | 0,20 % |

Über 30 ms: keines mehr. Spät ist der Unterschied Messstreuung.

**Wichtigste Erkenntnis:** Die letzten langen Lücken kommen nicht aus dem Spielcode, sondern aus dem Grafikprozess (`skgpu::graphite::CommandBuffer::addRenderPass` wartet auf das Übersetzen neuer Shader), jedes Mal, wenn ein Effekt zum allerersten Mal erscheint. Das Spiel speichert sie in `user://webview` (`GPUPersistentCache/DawnGraphiteCache`). Messungen mit leerem Wegwerfprofil zeigen deshalb den allerersten Start (früh ~0,5 %, spät 0,8–1,3 %). Immer mit `PROFIL=…` messen und den ersten Lauf verwerfen.

**Eingebaut:** Haltung der Figuren als Zahlen statt Text (`FIGMAL.setzeT`), Vorfahren je Bild nur einmal messen, zweite Änderung derselben Einheit im selben Bild wird zusammengefasst (`eilig` in sparsam.js), gezogene Karten werden einzeln je Bild vorbereitet (`cbDrawFx`). Speichermüll je 12 Karten 328 → 262 MB.

**Event-Hintergründe (`ev2/c30/evbg/`):** alle 12 im Kampf 0 bis 0,4 %, Kampfstart wie die Biom-Hintergründe oder schneller.

---

# Ruckler beim Ausspielen (Windows-Messung 26.12., nach 0.9.32)

**Wichtig:** Unter WSL ist die Grafikkarte der Engpass, auf dem echten Windows-PC der Hauptthread. Maßgeblich ist Windows-Edge (gleiche Engine wie die exe). Die ältere Linux-Messung steht unten; ihre Liste „verworfen“ gilt nur eingeschränkt.

**Eingebaut**
1. `wandbild.js`: Der Kampfhintergrund läuft in einem eigenen Thread (WebGL-Worker), gleiche Uhr, gleiche Bildpunkte. 105 → 132 Bilder/s beim Ausspielen, typischer Abstand 11 → 5,6 ms. Bildvergleich: `tests/wandbild_t.py`.
2. `card_anim/core.js` (`schlank`): Abbilder der Figur (Lichtband, Nachbild, Saum) ohne ausgeblendete Körperteile und unbenutzte Verläufe, 1019 → 730 Elemente. Vergleich: `tests/card_anim_saum_t.py`, 42 Figuren ohne Farbabweichung.
3. CSS: `:has()` am Dokumentanfang nur noch auf direkte Kinder (`#stage:has(>#x)`, `body:has(>.x)`). Eine Regel wie `body:has(#viewer.show) …` durchsucht bei jeder Änderung das ganze Dokument (17 ms/s). Neue `:has()`-Regeln nie an `body`/`#stage` ohne `>`.
4. `vorzeichnen.js`: Der Grafiktreiber übersetzt Unschärfen (je Größe ein eigenes Programm), Linien mit Farbverlauf, Kegelverläufe und Farbmischungen beim ersten Einsatz, je 50 bis 200 ms Stillstand. Beim Spielstart einmal fast unsichtbar gezeichnet. Bilder über 30 ms in 15 s mit frischem Profil: 20 → 3 bis 6. Mit gefülltem Zwischenspeicher (jeder weitere Start) gab es diese Aussetzer auch vorher kaum: 3 → 3.

2 und 3 zusammen: Bilder über 20 ms rund 3,4 → 2,6 je Sekunde, Bildrate unverändert.

**Noch offen:** Lange Bilder (20 bis 30 ms) entstehen im Moment des Ausspielens: Kartenlogik, `renderHand` und Stilberechnung im selben Bild.

**Messen** (`tools/ruckler/`, startet ein unsichtbares Windows-Edge mit Wegwerfprofil, Netz gesperrt):
- `profil.py x.html [läufe]`: Aussetzer ab Kampfbeginn, mehrere Läufe mit demselben Profil. `HELDEN=mage:celestial,…`, `BIOM=desert`.
- `ab.py x.html variante …`: Varianten aus `varianten.js` abwechselnd im selben Kampf.
- `spitzen.py` + `spana.py`: was in langen Bildern steckt. `shader.py` (mit `CAT='blink.user_timing,disabled-by-default-skia.shaders,toplevel'`) + `shader_liste.py`: welche Grafikprogramme beim ersten Einsatz haken. Kommt eine neue Art dazu, in `vorzeichnen.js` ergänzen.

## 4er-Koop, 26.12. (Host, Windows, alle spielen gleichzeitig)

Jeweils ein Bildteil per CSS ausgeblendet, im selben Kampf (`CSS=… tools/ruckler/koop4.py`):

| Bildteil fehlt | Bilder/s |
|---|---|
| nichts | 70 |
| Heldenfiguren | 148 bis 156 |
| Karteneffekte | 88 |
| Gegnerfiguren | 87 |
| Licht | 79 |
| Hand | 77 |
| Anzeigen | 77 |

**Die Heldenfiguren sind der Hauptbremser.** Kleine Schritte an ihnen: ohne Randlicht 88, ohne Bewegung 93, ohne Filter 80, eigene Ebene 78.

**Machbarkeitsversuch** (`tools/ruckler/probe_gpufigur.js`): vier Platzhalter-Figuren mit je 110 Teilen, als Bilder von der Grafikkarte in einem Nebenprozess zusammengesetzt. Host 78 → 146, Gast 80 → 146 Bilder/s, praktisch so schnell wie ganz ohne Heldenfiguren. Der Versuch zeichnet noch keine echten Figuren: Verformungen, Masken, Filter, Randlicht und gleiche Optik sind nicht gezeigt.

**Kartenziehen** (`ziehfluessig`): 57 → 76 Bilder/s, während andere spielen 62 → 80.


## Umbau 26.12.: Heldenfiguren im Nebenprozess (`ev2/c30/figmal.js`, `FIGMAL`)

- Die echte SVG-Figur wird einmal gelesen und danach in einem Worker auf eine OffscreenCanvas gezeichnet. Die SVG bleibt unsichtbar stehen und wird nur bei Bedarf nachgeführt (`sync`).
- **Zurück auf die echte Zeichnung** geht es immer, wenn der Nachbau nicht sicher gleich aussieht: Thornwarden-Leuchten (`LEUCHT`), Teil ragt aus dem Rahmen (`rand`), Zusatzteile (`zusatz`), Ruhegesten über `Element.animate`, Barbaren-Schläge (`barbar`). Gründe: `FIGMAL.grund`, `FIGMAL.wart`.
- **Ganze Bildpunkte:** Lage und Innenmaß der Leinwand müssen in Gerätepunkten ganzzahlig sein. In der Vierergruppe (zoom .86) rundete der Browser das Innenmaß selbst und streckte die Leinwand um einen halben Punkt: sichtbar weicher. Deshalb `F.sx/F.sy`. Vergleich immer mit 1, 3 und 4 Helden und in zwei Fenstergrößen: `tests/figmal_live_t.py` (`FENSTER`, `LAGEN`).
- **Stile nur nach dem fertigen Bild lesen** (`nachBild`: requestAnimationFrame, dann MessageChannel). `getComputedStyle`, `getAnimations`, `offsetWidth` mitten im Bild erzwingen einen Stilabgleich; in langen Bildern waren das rund sechs Stück.

**Viele aktive Powers:** Ruhende Powers bauen nichts neu auf (gemessen: keine Handkarte, keine Anzeige, kein `updateUnit`). Teuer waren Dauerbewegungen innerhalb eines Elements mit `filter` (Funken der Elementar-Anzeige `.m2p`: der ganze Filter wird in jedem Bild neu gerechnet) und Figuren auf der alten Zeichnung. Regel: Nie etwas Bewegtes in ein Element mit `filter` legen, der Filter gehört an das ruhende Bild.

**Handkarten:** 76 % der Neuaufbauten änderten nichts. `handtakt.js` vergleicht jetzt je Leerlauf eine Karte und baut nur bei echter Änderung neu (`tests/handtakt_gleich_t.py`).

**Später Run:** Über 18 Räume sammelt sich nichts an (Elemente, Zuhörer, Speicher gleich). Es wird langsamer, weil mehr Powers und Status gleichzeitig wirken.

## Ruckler unter 2 % (27.12.)

Ziel des Nutzers: unter 2 %, möglichst unter 1 % der Bilder länger als 20 ms, ohne schlechtere Grafik und ohne langsamere Animationen. **Achtung:** `ue14/ue20/ue30` von `koop4.py` sind Bilder je Sekunde, nicht Prozent. Prozent = `ue20 / bilder`.

Ruckler kommen von einzelnen großen Blöcken im Hauptthread (10 bis 85 ms), kaum von der Grafikkarte. Gefunden und behoben:
- `stats(c)` lief je gebauter Karte 54-mal mit demselben Ergebnis: einmal je Kartenbau (`sparsam.js`). Kopien der Kartenwerte waren die Hälfte des Speichermülls: alle lesen dasselbe Objekt, der Test prüft, dass niemand hineinschreibt.
- `updateUnit`: 411 von 562 Aufrufen in 11 s waren doppelt. Gleicher Stand = ein Nachzügler, höchstens zwei Figuren je Bild.
- Leuchtbänder (`F.seq`, `F.creep`, Ströme): bis 1500 Browser-Animationen auf einmal, 60 bis 85 ms. Jetzt ein Takt je Gruppe.
- `:has()` an body, `#stage`, `.unit`, `#hand`: jedes eingefügte Element prüfte alles darunter. Jetzt Klassen (`h-gxfx`, `h-gxd`, `h-vw`, `h-evg`, `h7`, `sr-b2`, `nbc-2`), `ev2/sparsam.py` bricht den Build bei neuen Fällen ab.
- Vererbte CSS-Variable `--lth` auf `#arena` beim Treffer-Licht: 30 bis 38 ms Stilberechnung. Jetzt eine eigene Regel nur für die Lichtkante.
- Leucht- und Echokopien der Helden malt der Nebenprozess (`FIGMAL.abbild`) statt eines Klons der ganzen Zeichnung.
- Hand: nach dem Ausspielen wird nur die neue Karte gebaut.
- Regel, Haltung und Effekt einer Karte liegen in aufeinanderfolgenden Bildern statt in einem.

**Ergebnis** (Koop zu viert, abwechselnd gemessen, 3 Runden, 0.9.35 gegen Commit 0aa801fd):

| | Bilder/s | länger als 20 ms | länger als 30 ms je s |
|---|---|---|---|
| Host früh | 99 → 135 | 5,6 → 0,9 % | 2,0 → 0,2 |
| Gast früh | 95 → 135 | 6,9 → 0,9 % | 1,7 → 0,2 |
| Host spät | 92 → 130 | 7,1 → 1,3 % | 1,5 → 0,1 |
| Gast spät | 94 → 128 | 6,5 → 1,6 % | 1,4 → 0,2 |

Hauptthread (Host spät, eine Messung) 873 → 529 ms je Sekunde, je Bild 12,1 → 4,3 ms.

Ohne Wirkung: eigene Ebene je Gegner (`will-change`), Lichtabfrage abschalten.

Werkzeuge: `tests/sparsam_t.py` (Karten, Anzeigen und Klassen gleich), `tests/abbild_t.py` (Leucht-Kopien gleich).

**Messfalle:** Übrig gebliebene unsichtbare Edge-Fenster aus Messungen fressen mehrere Kerne und bremsen auch das echte Spiel. Nach jeder Messung prüfen und schließen.

---

# Ältere Messung unter Linux: Leistung beim Hovern und Ausspielen (Messung 26.12., Stand 0.9.32)

Gemessen mit Trace auf der echten Grafikkarte, Kampf im Gebirge, 3 Helden, die schnell nacheinander angreifen (Extremfall). ms Arbeit je Sekunde.

| Zustand | Grafikprozess | Hauptthread | neu gemalte Kacheln/s |
|---|---|---|---|
| Ruhe | 173 | 148 | 72 |
| Hovern | 290–430 | 310–360 | 240–460 |
| Ausspielen | 560–640 | 550–680 | 720–860 |

**Wer kostet beim Ausspielen:** das Neuzeichnen der Heldenfiguren (Vektorbild mit rund 1000 Elementen, jedes Bild neu), rund 40 % der Grafiklast. Hintergrund, Stapel, Status, Rage-Flammen und Randlichter bringen einzeln kaum etwas.

**Eingebaut:** Schatten der Handkarte ohne Übergang (Hovern rund 16 % weniger Grafiklast).

**Gemessen und verworfen (nicht noch einmal versuchen):**
- `will-change`/eigene Ebene je Körperteil: doppelt so viele Kacheln, mehr Hauptthread.
- Körperteile vorab als Bilder, auf Canvas zusammengesetzt (Dummy mit 100 Teilen): Grafik −14 bis −25 %, Hauptthread +15 %, gleich viele Ruckler.
- Lichtkanten in Stufen umblenden, Beobachter filtern, `getAnimations`/`offsetWidth` nicht im Bild abfragen: kein messbarer Unterschied, die Arbeit fällt im selben Bild nur später an.
- `will-change` auf Handkarten: etwas weniger Last, aber beim Vergrößern unscharf.

**Messfalle:** Varianten in die laufende Seite einspritzen und prüfen, dass sie aktiv sind. Vor das letzte `</body>` der HTML eingefügte Skripte laufen nicht (steht in einem JS-Text).

## Nachtrag 27.12. (nach 0.9.37): Zwischenspeicher und Spielregeln
- Der Zwischenspeicher fuer `stats()`/`cardDesc()` muss jeden globalen Schalter kennen, der Werte aendert (Wrath, Gamble-Anzeige, Vorschau …), sonst zeigt er alte Zahlen. Neuer Schalter = in `ktx()` (`sparsam.js`) eintragen, Test `tests/speicher_text_t.py`.
- In den Huellen um `updateUnit` stecken Spielregeln. Sie laufen immer sofort (`UU_LEICHT` stoppt vor dem Zeichnen), nur das Zeichnen wird aufgeschoben (`UU_BILD`). Nie Spielstand im nachgeholten Zeichnen aendern (Mirage Djinn: Koop-Abweichung). Test `tests/detlive.py`, `tests/bosscoop_all.py`.
- Messung danach (3 Runden, bleibendes Profil, Bilder ueber 20 ms, 0.9.37 -> korrigiert): Host frueh 0,13 -> 0,17 %, Gast frueh 0,11 -> 0,06 %, Host spaet 0,26 -> 0,17 %, Gast spaet 0,11 -> 0,31 %; keines ueber 30 ms.

## Speicherlecks (30./31.12.)
**Messen (sendet nichts ins Netz):**
- `tools/leck/lauf.py <html> <praefix> 999 "" 31 480 ohne`: Bot spielt echte Räume, Elemente/Hörer/Speicher je Raum.
- `tools/leck/zaehl.py <html> <json> 31 330`: zählt je Codestelle Hörer, Zeitgeber, Beobachter, Zeichenflächen, Bilder, Klangbausteine, Map/Set und druckt nur, was weiter wächst.
- `tools/leck/menue.py <html> 12 ["Name,Name"] [abbild]`: jedes Fenster und jede Mausaktion oft wiederholt; rot = wächst auch in der zweiten Hälfte.
- `tools/leck/koop.py <html> 380`: Host und Gast. `tools/leck/heap.js <abbild> 16`: wer abgehängte Elemente festhält.

**Ergebnis:** 0.9.39 376.000 Elemente und 1.312 MB nach 19 Räumen, stetig wachsend; danach 39.600 Elemente und 1.059 MB nach 24 Räumen, flach.

**Gefundene Lecks:** Fensterhörer je Liste (`hsbar.js`), Beobachter am Figurenrahmen (`figbild.js`), Hörer der Abbilder an der Heldenfigur samt besiegten Gegnern (`card_anim/core.js`), Handkarten hielten die vorige Hand fest, jede die davor (`renderHand`, Heldenwechsel), 48 statt 20 alte Figuren im Licht (`lightfx.js`), gespielte Karten (`restfx.js`), Tastenhörer des Druiden-Hinweises (`druidstart.js`).

**Fallen bei neuem Code:**
- Hörer an `window`, `document`, `#stage`, Held oder `.sprite`: immer abmelden, wenn das kurzlebige Element geht, oder ein gemeinsamer Hörer für alle.
- `MutationObserver` an einem bleibenden Rahmen hält alles aus seiner Funktion fest, auch wenn die beobachtete Figur weg ist: `disconnect()`.
- Alle Hörer aus einer Funktion teilen sich deren Variablen. Eine Liste alter Elemente darin ergibt eine Kette ohne Ende: am Schluss leeren.
- Zwischenspeicher mit Elementen oder Bildern brauchen eine Obergrenze oder `WeakMap`.

**Endstand 31.12.:** Langlauf 21 Räume 42.110 Elemente, 1.067 MB, flach ab Raum 11. Koop 307 s: Host 57.774, Gast 26.592 Elemente, flach, Spielstände gleich. Ruckler im Vergleich (Host, `alles`, bleibendes Profil, 4 Runden, Bilder über 20 ms): 0.9.39 2,4 %, neu 2,6 % (Streuung); beide an diesem Abend höher als die Werte vom 27.12.

## Speicher im echten Programm (31.12., nach 0.9.40)
Nutzer: 3,3 bis 4,3 GB im Spielprozess nach 45 bis 65 Minuten, obwohl `lauf.py` flach war. Grund: `lauf.py` erzwingt nach jedem Raum eine gruendliche Muellabfuhr, im echten Spiel kommt sie kaum. Es ist kein Leck in den Daten (wirklich benutzt: rund 50 MB Seitenelemente, 110 MB JS, Heap-Abbilder Raum 6 und 16 gleich gross), sondern liegengebliebener Abfall. Nebenwirkung: die Bildrate faellt mit der Zahl der liegengebliebenen Elemente (Testlauf 130 auf 26 bis 48).
- **Echte Lecks (31.12., gefunden mit `tools/leck/dauer.py`, viele Runs nacheinander ueber den Titelbildschirm):** Stummliste `MUTE` der Kartenanimationen hielt die Helden jedes frueheren Runs samt Figur (5.000 Elemente, 8 MB je Run); Umriss-Vorrat `frostice.js` hielt ueber die Hilfsfunktion `q.at` bis zu 60 alte Figuren samt Kampf; `SH.ids` (Soulbinder-Verlauf) hielt Helden alter Runs; jede Figur behielt ihren letzten Clip (`_hr`); Wuerfelliste `JP_Q`, Gestenliste `GD`. Der Posen-Vorrat der Figuren (`baked`) ist kompakt gespeichert (37 statt 77 MB fuer alle Figuren, gleiche Posen).
- **Merke:** Eine gespeicherte Funktion haelt alles fest, was in ihrer Umgebung steht. Funktionen fuer Vorraete ausserhalb der Mess-Funktion anlegen. Listen mit Helden/Gegnern als Schluessel: `WeakMap` oder beim Eintragen leeren.
- **Abfall:** Im Kampf entstehen rund 70 MB je Sekunde im Browser (Stile, `PlaneRootTransform` der Zeichenebenen). WebView2 raeumt von sich aus erst nach einem Vielfachen auf. **Loesung:** `ui/web.gd` (Arbeitskopie `/home/claude/abyss`) setzt vor dem Start `--js-flags="--expose-gc --incremental-marking-hard-trigger=30"`: alle paar Sekunden nebenher, 5 bis 8 ms je Durchgang, Bildrate unveraendert (0,68 % ueber 20 ms, ohne 0,75 bis 0,86 %), Speicher halb so gross. Vor einem Release pruefen, dass das in `ui/web.gd` steht, sonst `docs/patches/web_gd_aufraeumen.patch` anwenden.
- **Fertige Skript-Animationen (groesster Fund, 31.12.):** Die Zeitleiste des Browsers haelt jede mit `element.animate()` gestartete Animation fest, auch lange nach ihrem Ende, und mit ihr das Element samt Karte oder Figur. Das nebenher laufende Aufraeumen (alle 1,6 s) gibt sie nie frei, nur eins im Stillstand: 14.000 abgehaengte Knoten nach 45 s, im Programm bis 143.000. **Loesung** in `ev2/c30/aufraeumen.js`: alle 2 s fertige Animationen vom Element loesen (`effect = null`); wird ein Element spaeter wieder eingehaengt, kommt die Wirkung zurueck (`AUFR.heil(wurzel)` sofort, sonst binnen 2 s). `AUFR.zahl` zeigt, was geloest wurde. Danach 33.000 bis 46.000 Knoten, flach.
- **Merke fuer neuen Code:** `a.effect` einer fertigen, gemerkten Animation kann `null` sein, also `a.effect && a.effect.target` schreiben. Fertige Animationen nicht mit `play()` neu starten, sondern neu anlegen.
- **Zerstueckelung (letzter Rest, 31.12.):** Danach waechst nur noch der reservierte Seitenspeicher: 129 MB am Anfang, 970 MB nach 50 Minuten, belegt aber immer nur rund 120 MB. Der Browser verschiebt dort nichts, ein einzelner Rest haelt eine ganze Speicherseite (128 KB) fest. Bewiesen am gealterten Programm: Seite komplett geleert, 32 MB belegt, trotzdem 410 MB reserviert. Es gibt dafuer keinen Schalter (auch `last-resort`, Anzeige ausblenden, `--cppgc-young-generation` probiert: wirkungslos oder nicht vorhanden).
- **Loesung: Seitenwechsel (`ev2/c30/wechsel.js`, `ev2/huelle/`), solo und im Koop, ohne Blende:** Nur das Ende des Prozesses gibt den Speicher zurueck. Im Programm ist `web/index.html` darum nur noch eine kleine Huelle; das Spiel laeuft in einem Rahmen mit eigener Adresse (`res.g1`, `res.g2`) und eigenem Prozess. Ist die Seite aelter als 8 Minuten (`WECHSEL.ab`), laedt ausserhalb des Bildes eine zweite (dort zeichnet der Browser nichts, das laufende Spiel ruckelt nicht), uebernimmt auf der naechsten Wegwahl den Schnappschuss und loest die alte ab. Musik setzt auf dem Taktstrich fort. Rund 8 s spaeter ist der alte Prozess weg.
- **Was in der Huelle liegt, weil es den Wechsel ueberleben muss:** Verbindung zum Programm (IP-Koop), PeerJS (Koop per Code), lokaler Speicher (alte Adresse `res.web`, alte Spielstaende gelten weiter). Es sendet und schreibt nur der Rahmen, der dran ist; was waehrend der Uebergabe ankommt, wird nachgereicht. Jeder Spieler wechselt fuer sich, Mitspieler merken nichts. Aendert sich waehrend der Uebergabe etwas oder liegt etwas ueber der Karte, wird abgebrochen und spaeter wiederholt.
- **Dauer der Uebergabe:** muss unter der Zeit liegen, die die Karte offen ist (im Koop oft nur 4 s). Jeder Schritt steht im Protokoll (`prepared in … ms: state …`). Alles, was an `c3SnapApply` haengt, darf spaet im Run nicht teuer werden: `c3GemSweep` rechnete dort 3.800 Kartentexte (3 bis 5 s) und entfaellt beim Wechsel (`C3SV.ohneSweep`). Messen immer mit einem echten spaeten Spielstand, nicht nur in Raum 1 bis 3.
- **Ergebnis im echten Programm (31.12., zwei Programme auf einem PC, normales Tempo, ein Run bis Raum 37 in 29 Minuten, Wechsel ab 8 Minuten):** 6 von 6 Wechseln, 26 von 26 Pruefwerten gleich. Seitenprozess Host 1.343 -> 983, 1.303 -> 911, 1.345 -> 992 MB, Gast ebenso; ohne Wechsel stieg er im Zeitraffer von 1.008 auf 1.679 MB (Raum 40). Solo: 1,54 % der Bilder ueber 20 ms mit drei Wechseln in 200 s, 1,50 % ohne. Luecke beim Umschalten 10 bis 26 ms. Waehrend die zweite Seite wartet, braucht das Programm 300 bis 600 MB mehr.
- **Tastatur:** Tauscht ein Rahmen sein Dokument, bekommt er keine Tasten mehr, obwohl er als gewaehlt gilt. `kopf.js` fordert den Fokus nach dem Laden und nach jedem Wechsel an (`fokus`).
- **Release:** `tools/build_web.py` (Arbeitskopie) macht aus `window.HUELLE_HTML` in der gebauten HTML `web/index.html`, `web/spiel.html`, `g1/`, `g2/`; `export_presets.cfg` braucht `g1/*,g2/*`. Patch: `docs/patches/huelle_release.patch`. Im normalen Browser (ohne Programm) ist alles aus.
- **Merke fuer neuen Code:** Alles, was einen laufenden Run betrifft, gehoert in `S` (oder `C3_SNAP_EXTRA`) oder in den lokalen Speicher, sonst ist es nach dem Wechsel weg. Werte, die beim Start aus dem lokalen Speicher in Variablen gelesen werden, in `einlesen()` oder `STARR` (wechsel.js) eintragen. Neue Felder an `NET` reisen von selbst mit, Zeitgeber und Funktionen in `NAUS` eintragen. Funktionen und Klassen (`WeakMap`) in `S` verhindern den Wechsel (`WECHSEL.miss`). Anzeigen, die nur bei einem Ereignis gezeichnet werden, gehoeren in `c3SnapUnits`/`c3SnapScreen` (sonst fehlen sie auch Gaesten, die mitten im Run beitreten).
- `ev2/c30/aufraeumen.js` ruft einmal je Raum beim Bildwechsel zur Wegwahl `gc()` auf (rund 0,1 s, faellt im Wechsel nicht auf). Das gibt je Raum etwa 55 MB zurueck, haelt den Verlauf allein aber nicht flach (Vergleichslaeufe mit und ohne: gleich). Ohne den Schalter (Spiel im normalen Browser) bleibt der 8-GB-Speicherwunsch beim Raumwechsel oder in Ruhe. Verworfen: `--heap-growing-percent` (pendelt bis 450 MB), Puffer kurz halten (zuendet unregelmaessig).
- **Werkzeuge:** `tools/leck/stoesse.js <port>` (reserviert, belegt und Bildschirm im Sekundentakt), `aufschluss.js` (Bereiche), `seiten.js`/`typen.js` (Objektarten), `rate.js`/`spur.js` (Abfall und Stilarbeit je Sekunde), `abbild.js` (Heap-Abbild am laufenden Programm). Koop im echten Programm: `koop_pck.sh <html> <pck>` und `koop.js <pck> <sek> '{…}'` (zwei Programme ueber IP, Host und Gast getrennt einstellbar). Test: `tests/wechsel_t.py <solo|ip|code> [gruppe] [raeume]`, `QUELLE=1` ohne neuen Bau. `win.py` haengt den Bot nach dem Neuladen wieder ein, `LECK='{"fr":{"ab":200000,"abRun":300000}}'` verkuerzt die Altersgrenzen fuer Zeitraffer.
- **Halter finden:** Heap-Abbild mit `dauer.py … bild=/pfad`, dann `node tools/leck/halter.js abbild "SVGPathElement" 20 9 ohne=Name` (laesst WeakMap-Tabellen weg, `ohne=` denkt bekannte Halter weg) und `heap.js … klassen`.
- **Messen immer im echten Programm:** `python3 tools/leck/win.py <html> <sek> 1 - kurz app` startet eine Kopie des Programms mit leerem Datenordner und ohne Netz (Spielstand bleibt unberuehrt); `PCK=/pfad/test.pck WSLENV=PCK/p` prueft ein neues Paket, `app-html` zeigt die uebergebene HTML, ohne `app` laeuft Edge. `tools/leck/muell.js` als Vorspann zaehlt, wer die meisten Elemente erzeugt (makeCard rund ein Viertel).
- Optionen ueber `LECK='{"runs":1,"raeume":12,"maus":1,"koop":1,"takt":30,"js":"--expose-gc …"}'` (viele Runs, bewegte Maus, zwei Spieler, Schalter); `tools/leck/vor_putz.js` als Vorspann liefert Bildstatistik je 2 Minuten.
- Spalten: `priv` = Speicher laut Windows, `seite` = Seitenspeicher in Gebrauch samt Abfall, `knoten` = Elemente samt Abfall, `bps` = Bilder pro Sekunde.
