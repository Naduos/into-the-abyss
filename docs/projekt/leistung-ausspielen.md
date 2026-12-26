# Leistung beim Hovern und Ausspielen (Messung 26.12., Stand 0.9.32)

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
