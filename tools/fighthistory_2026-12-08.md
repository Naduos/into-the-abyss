# Fight History: Pruefung und Luecken (08.12.2026)

Quelle der History: `histBegin/histEnd/histAdd/histTick/histNote` (Basis, Hilfen in `ev2/`), Anzeige `showHistory()`. Neue Datei: `ev2/c30/histfull.js`
(Schalter zum Vergleich: `window.HIST_FULL = false`). Geprueft per Playwright-Kampf (Skripte in /tmp/fighthist) plus Code-Durchsicht der Aufrufer.

## Stand vorher (Ergebnis der Pruefung)
| Bereich | Vorher | Hinweis |
|---|---|---|
| Karten: Schaden, Block, Heilung, Status gegeben | ok | je Karte eine Zeile (histBegin in playCard) |
| Gegnerangriffe inkl. Splash/Area/Pierce, Block-Absorption | ok | "N damage to X, M blocked by X" |
| Burn, Poison (Held und Gegner) | ok | eigene Zeilen "Burn"/"Poison" |
| Bleed | Luecke | Zeile hiess "Damage" statt "Bleed" |
| Thorns | teilweise | Schaden stand ohne Hinweis in der Zeile des Angreifers |
| Fallen, Cover, Sigil, Thundercloud, Counter Punch, Crystal Fist, Taunt-Zusatzschlag | ok | eigene histBegin bzw. innerhalb des Gegnerzugs |
| Affixe Steam Vents, Scorching Sun, Rockslide, Sandstorm (Miss), Blood Moon, Overgrowth, Stoneskin, Witching Hour, Restless Dead | ok | `afxHist`; Steam Vents zeigt "N damage to Held, M damage to Gegner" (per Test bestaetigt) |
| Grip (Bramble Golem) | Luecke | `dealDamage` ausserhalb jeder Aktion wurde stumm verworfen |
| Low Bridge (Conductor) | Luecke | Schaden kam nach der Karte, ohne Kennzeichnung ("Damage") |
| Blizzard, Hour of Awakening, andere Passive mit dealDamage ausserhalb von Aktionen | Luecke | wie Grip: verworfen (Blizzard ohne Akteur) |
| Heilung, Block gewonnen | ok | auch ausserhalb von Aktionen als Zeile "Effect" |
| Debuff/Buff gegeben (applyStatus) | ok | |
| Status direkt gesetzt (nicht ueber applyStatus, z. B. Gegner-Rage/Strength, Summoned) | Luecke | fehlte |
| Status ausgelaufen (Weak, Vulnerable, Taunt, Thorns, Cover, Frost Armor ...) | Luecke | fehlte zwischen/nach Aktionen komplett |
| Status entfernt/gereinigt innerhalb einer Aktion | ok | "N X removed from Y" |
| Beschwoerungen / neue Gegner | Luecke | fehlte |
| Tode | ok | "died"/"flees" (updateUnit-Huelle) |
| Aegis-Abbau | ok | Notiz |
| Event-Selbstschaden (evHurt) | Ausnahme | Events laufen ausserhalb des Kampfes, dort gibt es keine Fight History |

## Geschlossen (alles zentral, nur aus Spielzustand, nicht in PREVIEW, ohne Doppel-Eintraege)
1. `histAdd` (Huelle): Schaden/Absorbiert ausserhalb einer Aktion wird eine eigene Zeile (Akteur oder "Effect"), mehrere Ziele im selben Schritt in einer Zeile.
2. `histTick` (Huelle): Bleed-Ticks heissen "Bleed".
3. Zustandsabgleich an den Eckpunkten (Beginn jeder Aktion, Ende von `startRound` und `enemyTurn`): vollstaendig ausgelaufene Status als
   "Weak ran out on X" (Zeile "Start of turn" bzw. "Enemy turn"). Teilweises Herunterzaehlen (z. B. Poison 3 nach 2) wird bewusst nicht gemeldet (zu viel Rauschen).
4. Gleicher Abgleich am Ende der aeusseren Aktion: direkt gesetzte Status-Zuwaechse, die nicht ueber `applyStatus` gebucht wurden ("Strength 3 -> X").
5. Neue Gegner (Beschwoerung): "X joins the fight".
6. Thorns: Notiz "Thorns (Held)" vor dem Schaden am Angreifer. Low Bridge: eigene Zeile "Conductor - Low Bridge". Grip: eigene Zeile "Bramble Golem - Grip".

## Annahmen / offen
- FASTFWD (Nachspielen fuer Spaetbeitritt) wird bewusst NICHT ausgenommen: die History entsteht dort aus demselben Nachspielen und muss beim Gast gleich sein.
- Der Abgleich-Speicher liegt als Modulvariable ausserhalb von S. Laedt ein Gast den Zustand per Uebertragung mitten im Kampf, beginnt der Abgleich neu (Zeilen bis zum naechsten Eckpunkt koennen dann fehlen).
- Status-Rauschen: reine Zaehler/interne Schluessel ohne `STATUS`-Eintrag werden nicht gemeldet.
