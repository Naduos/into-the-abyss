# Helden-Modelle 6 (Entwurf, nichts davon ist eingehängt)

`core.js` (global `HR6`, denn `HR` ist im Spiel vergeben), je Figur eine Datei. Muster: `templar.js` (Rüstung, Waffe und Schild), `acolyte.js` (Stoff, Tentakel, 5 Formen). Fertige SVGs liegen in `window.HR_ART[key]`.

## Schnittstelle, die jedes Modell erfüllen muss
- SVG `width=150 height=176 viewBox="-13 -8 150 176"`, `overflow:visible`, Boden y = 157, Mitte x = 62, Blick nach **rechts** (3/4). `width="…" height="…"` muss wörtlich so stehen (save.js, rune_ui.js ersetzen es per Regex).
- Statisches SVG muss ohne Skript gut aussehen: `SPEC_ART[spec]` wird auch in Titel, Klassenwahl, Speicherplatz, Kettenporträt (Gesichtsausschnitt über `mm2FaceBox`), Recap und Ommathra-Echo benutzt. Unsichtbare Effekte nicht weit außerhalb der Figur zeichnen (Ausschnitt rechnet mit der Bounding-Box).
- IDs fest und je Figur eigen (`scope`), `svgUid()` macht sie je Exemplar eindeutig. Keine IDs in Animationen benutzen, nur `[data-hp="…"]`.
- Schatten in `<g class="a3-sh">`.
- Ommathra-Echo: Augenpunkte in `EYES` (ommathra_art.js) auf das neue Modell setzen. templar ca. [67.6,29] [82,28.6], acolyte ca. [66,50] [82.6,49.4].
- templar: Klassen `pl-hammer`, `pl-rune`, `pl-crest`, `pl-gold`, `pl-dent`, `plth plth1..3` (Dornen-Stufen) bleiben; `IDLE.templar`, `DEATH_STYLE.templar='bastion'`, die drei `dBastion*`-CSS-Regeln und die Zeitpunkte in `plDeathFx` (520/900 ms, neu 1000/1300/2300 ms) sind zu ersetzen.
- acolyte: `SPEC_ART.acolyte_0..4` und `SPEC_ART.acolyte`; `updateUnit` ruft beim Stufenwechsel `ac5SwapFx` (neu: `HR6.acolyteSwap(alt, neu, up)`, altes SVG absolut über das neue legen, danach entfernen). Tod heißt bisher `a5aco1..4` samt DEATH_PROPS.
- **Noch zu bauen beim Einhängen:** Angriffs- und Trefferposen (`ac5Pose`, `ac5Hurt` greifen auf alte `.ac5-*`-Gruppen) als Clips; Klänge an `ev`.

## Einhängen (Skizze)
`SPEC_ART.x = HR_ART.x` · `IDLE.x = h => { HR6.play(a3Svg(h), 'clip', {ev}); }` · in `syncDeath` neuer Stil ohne DEATH_PROPS, CSS `animation:none` für `.sprite>svg`, dann `HR6.play(svg, 'death', {ev})`; ist der Held beim Neuaufbau schon tot: `{end:true}`; Wiederbelebung: `HR6.stop(svg)`.

## Aufbau
- Teile flach nebeneinander in Zeichenreihenfolge: `part(name, svg)`. `solve(c)` liefert je Teil `{p, P, a, sx, sy, k, op}`; `body(J, c)` rechnet Rumpf, Kopf, Arme und Beine (Zwei-Glied-IK). Abgestellte Waffen: `plR/plL = 1`.
- Gelenke ohne Trennkante: `seg(…, {join:1})` für das jeweils untere Glied. Tentakel und Ketten: `tent()` + `chain()`.
- Stoff: `skirt()` (Saum am Boden, oben an der Hüfte) und `lag` (gedämpftes Nachschwingen).
- Clip: `{D, tr:{spur:[[s, wert, kurve]]}, ev, hold, calm, fn}`. Pflicht: Atmen (`breath`), 3 Ruhe-Clips, `death` (`hold:true`), bei Formwechsel `morph`.
- Beugeseite des Ellbogens bleibt wie in Ruhe: Hände nicht quer durch den Körper auf die andere Seite führen, sonst klappt der Arm falsch.
- Sparsam: keine Filter, Grundbewegung läuft in Stufen (rund 21 Bilder/s). Richtwert bis 45 Teile, mit Tentakeln höchstens 100.

## Prüfen
`tools/hero_rev_view.py still|strip|film|fight …`. Jeden Clip mit mindestens 10 Zeitpunkten ansehen: Hände, Ellbogen, Knie am Boden, Saum, Reihenfolge.
