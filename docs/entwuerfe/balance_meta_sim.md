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
