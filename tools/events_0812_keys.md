# Events 08.12.: Grafik-Vertrag (Fairy Ring, Sleepless Bell, Glass Storm, Bell Warden)

Die Logik (`ev2/c30/ev_0812.js`) nimmt Grafiken aus `ev2/c30/ev_art_0812.js` (Grafiker, wird VOR der Logik geladen, optional).
Fehlt ein Schlüssel, zeichnet die Logik einen Platzhalter (Spiel läuft). Szenen sind schon eingebaut (`ev_scene_0812.js`, aus `tools/entwurf_svg`).

Die Datei definiert `const EV0812_ART = {...}` (top-level) und ergänzt `EBA_ART` (Gegnerfiguren, wie `EBA_ART.conductor`).

## EV0812_ART.icons (Optionskarten, je `<svg viewBox="0 0 64 64" width="64" height="64">`, String)
fairyDance, fairyOffer, fairySwap, bellSilence, bellRing, bellPray, glassWalk, glassStatue, glassShelter

## EV0812_ART.bg (optional, überschreibt die Entwurfs-Szenen; Funktionen, die ein SVG 1280x720 mit preserveAspectRatio slice liefern)
fairyring, sleeplessbell, glassstorm

## EV0812_ART.status (Statussymbole, `<svg width="16" height="18" viewBox="0 0 40 46">`; hpFuneralToll: `width="16" height="16" viewBox="0 0 40 40"`)
toll (Countdown-Glocke, Zahl kommt vom Spiel), bwSilenced (Glocke durchgestrichen/gedämpft), tollIntent (Glocke für die Absicht, optional, sonst toll), hpFuneralToll (Hard-Passive)
Mit `tests/stfit_measure.py` auf Kachelgröße prüfen (Regel 11b).

## EBA_ART (Gegnerfiguren, Funktionen `(st) => '<svg width height viewBox ...>'`, Stil Regel 17b, Nase mittig)
- `EBA_ART.bellwarden(st)`, ca. 180x230: Küster in violettem Mantel, Laterne, Klöppel als Keule. st: `{hurt:1}` unter 50 % HP, `{silenced:1}` Glocke zerstört (gedämpft/grau), `{swing:1}` holt zum Schlag aus.
- `EBA_ART.thebell(st)`, ca. 130x170: große goldene Glocke am Balken. st: `{ring:1}` Klöppel schwingt, Klangwellen; `{cracked:1}` unter 50 % HP, Riss. Greift nie an.
- `EBA_ART.restlessdead(st)`, ca. 112x124: schwacher Untoter. st `{}`.
- Der Spielcode setzt `data-ea-sig` selbst; Teile für Angriffsanimationen optional als `<g class="eaP" data-p="arm" data-o="x y">` (EATK-Format, `EATK.bellwarden` ist registriert).

## EV0812_ART.fx (optional; Zeichner `(p, cx, cy) => '<g>…</g>' (SVG-Text, p = 0..1, Bildschirmkoordinaten)`)
- `toll(p, cx, cy)`: Klangwellen von der Glocke (1,5 s, dann Block-Splitter auf den Helden macht das Spiel)
- `bellBreak(p, cx, cy)`: Glocke zerspringt (1,1 s)
Fehlt ein Schlüssel: einfache Ringe bzw. Splitter. Sounds: `toll`, `chime` (vorhanden).

## Grafiker (08.12.): geliefert in `ev2/c30/ev_art_0812.js` – alles nach diesem Vertrag
- `icons`: alle 9 Schlüssel, zusätzlich `fairyLeave` (Spur um den Ring) und `bellLeave` (Schleichspur am Grab vorbei) für die Weggehen-Knöpfe, falls ihr dort Bilder zeigt.
- `status`: `toll`, `bwSilenced`, `tollIntent`, `hpFuneralToll` im verlangten Format; zusätzlich `tollSoon` (glühende Glocke). Vorschlag: `STATUS.toll.iconFor = u => (u.status.toll <= 1 ? 'ev_tollSoon' : 'ev_toll')` mit `SVG.ev_tollSoon = ART.status.tollSoon`.
- `EBA_ART.bellwarden` ({hurt},{silenced},{swing}, Teile `eaP` arm/back/head), `EBA_ART.thebell` ({ring} schwingt selbst 1,5 s per SMIL + Klangbögen, {cracked}), `EBA_ART.restlessdead`.
- `fx.toll(p,cx,cy)` (Wellen bis 1100 px), `fx.bellBreak(p,cx,cy)` (Staubring am Boden).
- Läuft selbst über Hooks in meiner Datei (keine Änderung bei euch nötig):
  - `AUDIO.sfx('toll')` wird im Glockenkampf auf den eigenen tiefen Glockenklang umgeleitet; `chime` direkt nach dem Tod der Glocke entfällt.
  - `killEnemy`: Warden kippt um, Laterne fällt und rollt, violetter Rauch; Glocke: Joch reißt, Glocke fällt, schlägt auf (Staub, Bronzesplitter, Klang); Restless Dead sinkt ins Grab zurück. Standard-`death`-Klang ist dabei stumm.
  - `summonMinion`: jeder neue Restless Dead steigt aus dem Grab (0,95 s, Erdbrocken, Rumpeln). Signatur `restlessdead…` -> `EATK.restlessdead` (Kratzangriff).
- Optional für euch: `ART.fx.shatter(h)` statt `AX.sparks` beim Block-Verlust (Sechseck-Schale zerspringt + leiser Klang `blockShatter`).
