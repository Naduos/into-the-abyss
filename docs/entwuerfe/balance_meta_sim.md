# Balance-Messung Metaprogression (Talentbaum), 21.12.

**Kurzfassung:** Der volle Baum (25 Punkte) hebt Teams auf Normal deutlich über das Ziel von +10 bis 15 Prozentpunkten: Boss von Raum 10 geschlagen 19 % (ohne Baum) gegen 88 % (voller Baum), also **+67 pp ±10**. Schon 12 Punkte geben +33 pp ±12. Siege lassen sich nicht messen (der Bot gewinnt auch mit Baum nicht bis Raum 40, Deckel war Raum 11), die Zahl gilt deshalb nur für die „Mauer“ Raum-10-Boss. Als Maß für Siegquote ist das hart, aber es ist die Stelle, an der der Bot ohne Baum fast immer stirbt (Siegquote Basis 0 %).

## Methode
- Spielstand dev vom 21.12. 00:45 (Datei `/tmp/ms/g.html`, gebaut mit `tools/build.sh`). Bot v2 (`SIM_BOT=2 FAST=1`), Normal, ohne Modifikatoren, Raum-Deckel 11 (`SIM_MAX_ROOM=11`, Raum 11 = Boss 10 geschlagen).
- Sim erweitert (nur `tools/`): `tools/sim.js` liest in der Jobliste eine 4. Spalte `{"heroId":["Knoten",…]}` (oder `SIM_META`) und gibt sie als `meta` an die Start-Aktion. `SIM_METARAW=1` lässt Knoten ohne Startanbindung zu (für Einzelknoten). Die Spielfunktionen (`S.meta`, `metaHas`) werden unverändert genutzt.
- Skripte: `tools/metasim/meta_jobs.py` (Teams/Belegungen), `meta_run.py` (Prozess-Pool, nice 15, 10 Prozesse), `meta_an.py` (Auswertung), `meta_chart.py` (Diagramm). Rohdaten: `docs/entwuerfe/meta_sim_data/` (`runs.json`, `auswertung.md`, `teams.json`).
- Teams: 1 Tank + 1 Heiler (verschiedene Helden) + 2 weitere, vier verschiedene Überklassen, zufällig aus allen 24 Subklassen (Rollen aus `SPEC_ROLES`). 24 Teams, Seeds 9000 bis 9023. **Gleiche Teams und Seeds in jeder Konfiguration, Auswertung gepaart.** Teams mit Soulbinder erlaubt.
- Belegungen: Basis (keine Talente); **12 Punkte** und **25 Punkte** (Rolle Tank, Heiler, DPS oder Support, Prioritätsliste, jeweils billigster Weg vom Start, Summe 23 bis 24 von 25 Punkten, siehe `meta_jobs.py` `PRIO`); **nur allgemein** (25 Punkte ohne VC/MCR/SCR/CCR); **nur Klassenknoten** (VC+MCR+SCR+CCR samt Wegen, 16 Punkte).
- Einzelknoten: der Knoten allein, an alle 4 Helden, 3 (teils 2) Läufe je Knoten auf den ersten Teams, gepaart mit Basis.
- Läufe: 160 gespielt, davon Teams 105, Einzelknoten 55. Keine JS-Fehler (bekannte jsdom-Artefakte Canvas/CSS ausgenommen), keine Hänger.

## 1. Baum gegen Basis (Teams)
| Konfiguration | n | Ø Raum (max 11) | Boss 10 geschlagen | gepaart Δ Raum | gepaart Δ Boss 10 |
|--|--|--|--|--|--|
| Basis | 27 (24 gepaart) | 10.19 | 19 % | – | – |
| 12 Punkte | 24 | 10.54 | 54 % | +0.33 ±0.12 | +33 pp ±12 |
| 25 Punkte (voll) | 24 | 10.88 | 88 % | +0.67 ±0.10 | **+67 pp ±10** |
| nur allgemein (25) | 18 | 10.67 | 67 % | +0.50 ±0.17 | +50 pp ±17 |
| nur Klassenknoten (16) | 12 | 10.67 | 67 % | +0.50 ±0.19 | +50 pp ±19 |
Die Klassenknoten allein bringen fast so viel wie der ganze allgemeine Baum (bei 16 gegen 23 Punkten) und liegen damit pro Punkt deutlich über den allgemeinen Knoten. Ø Schritte je Lauf sinkt (903 auf 796): Kämpfe sind kürzer.
**Deckel-Hinweis:** Mit Deckel 11 sieht man nur den Sprung über den Boss in Raum 10. Wie weit der volle Baum trägt (Siegquote bis Raum 40), ist nicht gemessen. Vorschlag: gleiche Teams mit Deckel 20 und 40 nachmessen (je Lauf ca. 15 bis 25 Minuten).

## 2. Subklassen (Teams mit der Subklasse, nicht partner-bereinigt, n Teams 1 bis 11, sehr unsicher)
Voller Baum minus Basis (gepaart, Ø Raum): größter Gewinn Knockout Champion, Tidecaller, Stormweaver (alle +1.0, voller Deckel), Deathbringer +0.8, Melody +0.8, Gladiator +0.8; kleinster Gewinn Soulforger +0.0 (4 Teams, Basis schon 10.2, voll 10.3), Rift +0.3, Elemental/Assassin +0.5. Alle anderen +0.6 bis +0.7. Die Spanne ist durch Deckel und kleines n nicht belastbar.
Basis-Rangliste der Subklassen: Spannweite nur 10.0 bis 10.4 (Deckel 11), alle Teams sterben am Raum-10-Boss: **keine belastbare Top/Flop-Aussage ohne Baum möglich**. Das Maß ist zu grob. Auffällig nur: Soulforger profitiert vom Baum praktisch nicht (auch als Klassenknoten-only +1.0, mit Baum +0.0, n=4, Zufall möglich). Für eine echte Rangliste brauchen die Läufe Deckel 20+ und ca. 15 Läufe je Subklasse (siehe `tools/balance_2026-12-08.md`, dort Rangliste mit Deckel 14).
Vollständige Tabelle: `docs/entwuerfe/meta_sim_data/auswertung.md`.

## 3. Einzelknoten (alle 4 Helden, n 2 bis 3, nur Tendenz)
Das binäre Maß (Boss geschlagen) ist bei 3 Läufen reines Rauschen. Als Proxy dient „erlittener Schaden je Raum“ (weniger = besser), er ist mit der erreichten Raumtiefe vermischt.
- **Am stärksten:** Bulwark (VBN2) −28 Schaden/Raum und +1.0 Raum in allen 3 Läufen; Class Talent Vitality (VC) −18; Overflow (SK) −16; Toughness (VHN) −15; Battle-Tested (MM3) −15; Practiced (SM3) −14; Class Talent Support (SCR) −13; Hardy (VHK) −12.
- **Am schwächsten:** Lifebond (JSV) +19 Schaden/Raum, Ambush (MK) +13, Campfire Tales (SNL) +9 (ein Lauf schlechter bedeutet nicht zwingend, dass der Knoten schadet; Verdacht Rauschen, Ambush und Lifebond nachmessen). Neutral: Sharpen (MNL) ±0, Steadfast (VBK) kaum Wirkung.
- Klassenknoten MCR/CCR/SCR/VC (alle Subklassen gleichzeitig): Vitality am stärksten, Offense (MCR) und Artifice (CCR) schwächer.
- Nicht gemessen (kein Kampfwert im Sim): Gold-, Reroll-, Remove-, Shop-, Elite-Gem-Knoten, Reforge (nur Teile).
- Nicht gemessen wegen Zeit: Klassenknoten je einzelne Subklasse (24 × 3 Knoten). Nur das Gesamtbild: Klassenknoten-only +50 pp.

## Fazit für die Balance
1. Voller Baum liegt klar über dem Ziel (+67 gegen +10 bis 15 pp). Auch 12 Punkte (+33 pp) liegen darüber. Mögliche Hebel: Vitality-Knoten (Bulwark, Toughness, Hardy, VC) und die Klassenknoten abschwächen; Spielbarkeit des Bosses 10 ohne Baum bleibt bei 19 %.
2. Ob der volle Baum zu stark ist, hängt am Sieg bis Raum 40: diese Läufe fehlen (Deckel 20/40 nachholen).
3. Schwäche des Messverfahrens: Bot spielt keinen Talentbaum-Einsatz (Reforge, Lagerfeuer, Shop-Knoten) gezielt.

# Nachmessung (21.12., auf Anforderung)
Skripte: `tools/metasim/meta_jobs2.py`, `meta_an2.py`. Rohdaten: `meta_sim_data/runs_nachmessung.json`, Tabellen `meta_sim_data/auswertung_nachmessung.md`. Diagramm (alle Teile): `bilder/balance/meta_sim.png`.

## A. Regressionscheck: ist die Raum-10-Mauer neu?
Gleiche 24 Teams/Seeds, Bot v2, Deckel 11, ohne Talente (Dateien aus `git show 5f3e4c3d:into-the-abyss.html` = 0.9.16 und `bcc44563:` = 0.9.15, Stand dev 21.12. zum Vergleich):
| Build | Boss 10 geschlagen (24 Teams) | Ø Raum |
|--|--|--|
| 0.9.15 | 10 (42 %) | 10.42 |
| 0.9.16 | 8 (33 %) | 10.33 |
| dev 21.12. | 5 (21 %) | 10.21 |
- **Die Mauer ist nicht neu:** schon in 0.9.15 sterben 58 % der Teams am Boss von Raum 10 (gleiche Sterbeorte Morrgan, Khepri, Vaelor, Malgrath, Archimedes; Messung 08.12.: 34 von 165 schlagen den Boss, also 21 %). Der Bot spielt in allen Builds ca. 800 bis 900 Schritte bis Raum 10, bedient also Popups, Reforge und Co. ohne Hänger.
- **Leichter Abwärtstrend 0.9.15 → 0.9.16 → dev (−5 Boss-Siege auf 24 Teams, in keinem Seed besser):** Vorzeichentest p ca. 0.03, mit n=24 nur ein Hinweis. Ursache nicht eingegrenzt (Spielstand dev enthält seit 0.9.16 weitere Änderungen, z. B. Gem-Rückgabe, Golem, Absorb-Grenze). Empfehlung: gleiche 24 Teams nach Bedarf mit Zwischenständen laufen lassen (Bisect), falls das jemand verfolgen will.
- Keine Anzeichen, dass der Bot Karten nicht spielen kann (keine Hänger, Schritte normal).

## B. Ranking mit Deckel 20 (36 Teams, 24 gepaart: Basis und voller Baum, Seeds 12000+, jede Subklasse in 3 bis 6 Teams)
- Basis: Ø Raum 13.8, Boss 10 geschlagen 42 % (andere Teams als in Teil 1, daher höher), voller Baum: Ø Raum 18.1, Boss 10 83 %, 79 % erreichen Raum 15+, **0 Siege** (Deckel 20). Gepaart **+4.3 Räume ±1.2**.
- Partnerbereinigt (Ridge, Schätzung, ±ca. 1 Raum, nur Tendenz):
  - ohne Baum Top 3: Runebinder +2.3, Drunkmaster +1.6, Celestial +1.2 (Knockout +1.0). Flop 3: Thornwarden −2.2, Dreamweaver −1.6, Acolyte −1.3 (davor Chainweaver −1.0, Gladiator −1.0).
  - voller Baum Top 3: Drunkmaster +1.3, Stormweaver +1.2, Soulforger +1.1. Flop 3: Gladiator −2.9, Acolyte −1.4, Nightblade −1.1 (Melody/Nightfighter −0.6/−0.8).
  - Gewinnt am meisten durch den Baum: Thornwarden (Δ Ø Raum +9.4, Basis schwächste Subklasse), Soulforger +7.5, Stormweaver/Elemental/Thief/Dreamweaver +6.7. Gewinnt am wenigsten: Gladiator +0.0, Runebinder −3.3 (Basis schon 20 bei 3 Teams, Deckel), Druid +2.
  - Der Baum gleicht die Rangfolge teilweise aus (Thornwarden, Soulforger steigen), Gladiator und Acolyte fallen weiter zurück.
- Volle Tabelle: `meta_sim_data/auswertung_nachmessung.md`.

## C. Klassenknoten je Subklasse (3 Läufe je Zelle, Deckel 11, nur der Held der Subklasse bekommt den Knoten)
- Ø über alle 24 Subklassen (je 72 Läufe): VC (Vitality) Δ Raum +0.01, Boss 10 +1 pp; MCR (Strength) −0.04, −3 pp; SCR (Support) +0.03, +3 pp. **Kein einzelner Klassenknoten verschiebt in dieser Messung die Raumtiefe messbar.**
- Beste Zellen (Δ Raum, n=3, Rauschen möglich): Rift SCR +0.67, Dreamweaver MCR +0.67; Summe der drei Knoten: Dreamweaver +1.33, Rift +1.33, Soulforger +0.67. Schlechteste: Drunkmaster alle drei (Summe −1.33, MCR −0.67), Assassin SCR −0.67, Runebinder MCR −0.67, Thornwarden alle −0.33. Negative Werte sind bei 3 Läufen Zufall (Knoten können kaum schaden, Hauptursache sind Seed-Verschiebungen).
- Messgrenze: Der Deckel 11 und das binäre Maß verdecken kleine Effekte. Für eine echte Rangfolge der Klassenknoten braucht es Deckel 20 und mindestens 10 Läufe je Zelle (ca. 720 Läufe).
- Schaden je Raum ist für diese Zellen nicht auswertbar (Basis lief mit Deckel 20).

## D. Einzelknoten mit 8 Läufen (alle 4 Helden, Deckel 11, gepaart; ersetzt die Angaben aus Abschnitt 3 oben)
| Knoten | n | Δ Raum | Δ Boss 10 | Δ Schaden/Raum |
|--|--|--|--|--|
| Ambush (MK) | 8 | −0.12 ±0.12 | −12 pp ±12 | +9.2 ±3.1 (schlechter) |
| Lifebond (JSV) | 8 | 0.00 | 0 | +14.4 ±4.9 (schlechter) |
| Campfire Tales (SNL) | 8 | 0.00 | 0 | −0.5 ±4.6 (neutral) |
| Bulwark (VBN2) | 8 | +0.12 ±0.30 | +12 pp ±30 | −8.8 ±7.2 (besser) |
- Ambush und Lifebond sind **messbar schlechter als nichts**: mehr erlittener Schaden je Raum (+9 bzw. +14, 2 bis 3 Standardfehler). Plausible Ursache: Ambush (+1 Energie in Runde 1) und Lifebond (+3 max HP, +1 Heilung) wirken beim Bot kaum, die Konkurrenz der Läufe (Seed-Verschiebung) bleibt; Wert kleiner als Bulwark. Campfire Tales: neutral, wirkt nicht im Kampf.
- Bulwark: Der Vorsprung aus 3 Läufen (+1.0 Raum) war Zufall, mit 8 Läufen nur noch +0.12 ±0.30 (Schaden −9 ±7, ca. 1.2 SE). Bester Knoten bleibt daher unbelegt. Rangfolge der Einzelknoten aus Abschnitt 3 nicht belastbar.

## Gesamtfazit
Der Baum wirkt insgesamt stark (Deckel 20: +4.3 Räume, Boss 10 von 42 auf 83 %), aber einzelne Knoten und einzelne Klassenknoten sind einzeln nicht messbar (Effekte < 0.3 Räume). Die Stärke entsteht aus der Summe vieler kleiner Boni (HP, Block, Startkarten-Upgrades). Hebel zur Abschwächung daher eher beim Gesamtumfang (Punktezahl, Anzahl +HP-Knoten, Start-Upgrades) als bei einem Einzelknoten. Siege (Raum 40) bleiben unmessbar, weil der Bot sie nicht erreicht.

## E. Regression 0.9.16 gegen aktuelles dev (21.12. 03:05, Build 4e123712), 48 gepaarte Teams, ohne Talente, Normal, Deckel 11
Skript `tools/metasim/meta_reg2.py`. Boss 10 geschlagen: **0.9.16 14/48 (29 %), dev 16/48 (33 %)**. Gepaarte Unterschiede 6 für dev gegen 4 für 0.9.16, also kein Rückgang. Der frühere Eindruck (33 → 21 %) kam vom älteren dev-Build von 00:45 (24 Teams) und war Zufall oder inzwischen behoben. Sterbeorte Raum 10 (0.9.16 / dev): Morrgan 12/12, Archimedes 5/5, Khepri 4/4, Vaelor 5/5, Malgrath 8/6: Khepri unverändert. Schaden je Raum (Ø Teams, inkl. Boss): 58.0 / 54.4. Subklassen: Abweichungen höchstens ±2 bis 3 Teams (Drunkmaster −2, Thornwarden −2, Celestial +3, Pop Idol +2), alle im Rauschen, keine Konzentration.
