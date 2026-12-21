# Bugsuche Abläufe / Bildschirme / Koop (21.12.2026)

Gebaut: Zweig dev, Build nach Commit 8050bc0b. Testkopie /tmp/bg/g3.html. Rohdaten: /tmp/bg/out/ (runs.jsonl, screens_*.json, events_1280.json).

| Fall | erwartet | tatsächlich | Ergebnis |
|---|---|---|---|
| Bot-Vollläufe normal, alle 24 Subklassen in 6 Teams (je ~4-6 min, Räume 5-15) | keine JS-Fehler/Warnungen, kein Hänger, HP/Block-Anzeige = Zustand, keine NaN/negativen Status | Konsolenfehler `<ellipse> rx undefined` (Blood Acolyte), später NaN in Todes-Animation Drunk Master; sonst nichts | 2 Fehler, behoben |
| Bot-Läufe Hard + 6 Modifikatoren (3 Teams) | wie oben | keine Auffälligkeiten | OK |
| Statische Grafik-Prüfung (alle SVG, CARD_ART, SPEC_ART auf NaN/undefined) | leer | nur b_bloodacolyte | behoben (tests/art_nan_t.py) |
| Todes-Animation aller 24 Subklassen | kein NaN/undefined im DOM | Drunk Master: animateTransform values `NaN` | behoben |
| Alle 29 Events einzeln (Biom-Events + Standard), 1280x720 | kein Fehler, nichts abgeschnitten/überlappend | keine Fehler, keine Layoutfunde | OK |
| Bildschirme 1280x720/1366x768/1920x1080 (Titel, Glossar, Optionen, Tutorial, Erfolge, Heldenwahl, Kampf, Menü, Inventar, Stats, Belohnung, Karte, Lager, Event, Shop, Niederlage) | alles im Bild, Knöpfe erreichbar | Optionen: Zurück-Knopf und Diagnose-Link außerhalb Rahmen und Bildschirm (alle Auflösungen), Reset-Knopf riesig | Fehler, behoben (tests/options_fit_t.py) |
| Status-Kacheln im Rahmen (tests/stfit_measure.py, 1208 Symbole) | keine Überschreitung | 0 Überschreitungen | OK |
| Absicht-Vorschau vs. echter Schaden (Einzelziel-Angriffe, 2 Teams, ~220 s) | Zahl = verlorene HP+Block | 22 Abweichungen, alle durch Taunt/Guard/Dream (Umleitung) erklärt | OK |
| Koop coop_desync.py (Vorschau-Stress, künstlicher Desync) | SYNC OK | SYNC OK, Resync greift | OK |
| Koop bosscoop_t.py einzeln je Boss (Morrgan, Malgrath, Vaelor, Khepri), je 5 Runden stateHash | gleich | alle gleich | OK |
| Niederlage-Bildschirm, Sieg-Overlay (3 Auflösungen) | kein Überlappen im Endzustand | Endzustand sauber | OK |

## Fehler / Hinweise für den Umsetzer

1. (behoben) `ev2/c30/eart/rework_1208e.js` Zeile 256: `shadow(60, 30)` ruft die 4-Argument-Funktion aus EBA auf, rx wurde `undefined`. Jetzt `shadow(60, 146, 30, 6)`.
2. (behoben) `ev2/art4/drunkmaster.js` Zeile 151: `f1(x + dx)` verkettete Strings ("46.9" + "-1.2") und ergab NaN. Jetzt `f1(+x + +dx)`.
3. (behoben) Optionen-Fenster (`ev2/c30/tips.js`): Tipp-CSS wurde nur beim ersten Tipp geladen, dadurch war der Reset-Knopf riesig und das Fenster 774 px statt max 704 px hoch (Zurück/Diagnose lagen unter dem Rahmen). `ensureCss()` wird jetzt in `ensureOpts` aufgerufen, Zeilen kompakter.
4. (offen, klein) Tipp-Blasen („Got it“) bleiben beim Öffnen von Stats/Inventar sichtbar und liegen über dem Fenster. Vorschlag: Blase ausblenden, solange ein Overlay offen ist.
5. (offen, klein) `floatText(u, text)` ohne Klasse erzeugt `class="float undefined"` (harmlos, nur DOM).
6. (nicht reproduziert) Einmalige Konsolenwarnung `<path> attribute d: Expected number "... -10 32 030.0 6 L22.5 4 L15.0 6 ..."` in einem Lauf (Team Knockout/Chainweaver/Acolyte/Melody, Seed 12, Raum 10). Statische Suche in allen Grafiken findet das Muster nicht, also dynamisch erzeugt. Bei erneutem Auftreten mit tests/art_nan_t.py plus Bot-Lauf suchen.
7. (Testhinweis) `tests/bosscoop_t.py` mit mehreren Bossen hintereinander startet ab dem zweiten Boss keinen Kampf mehr (rounds 0, "ALL SAME" trügt). Einzeln pro Boss aufrufen. Liest außerdem `/tmp/coop_desync.py`, nicht `tests/`.
