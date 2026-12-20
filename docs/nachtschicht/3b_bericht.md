# Bericht 3b – Malgrath / Rune Shaman Vorschau (19.12.)
Commit 4daa8bf (dev, gepusht). Regressionstest: GAME=kopie.html python3 tests/incaudit/reg_3b.py (alter Build FAIL, neuer ALL OK).

## Malgrath Phase 2 (beide Abweichungen = Royal Execution)
- R18 (Vorschau 5, real 40 auf alle): Ursache ist NICHT DoT, sondern Decree of Haste. Die enemyTurn-Huelle (bosses2.js) verurteilt beim Zugende jeden Helden
  mit < 3 gespielten Karten; das Audit spielt keine Karten -> alle 4 Condemned -> Execution trifft alle. Vorschau sah nur bereits vorhandene Condemned-Stapel.
  Echter Schaden ist regelgerecht (Dekret-Text), nur Vorschau falsch. Fix: Vorschau zaehlt den anstehenden Haste-Stapel mit (malCnt < 3, noch nicht verurteilt).
- R15 (Taunt, Vorschau 26, real 17): Vorschau-Huelle setzte dmg:0 fuer nicht verurteilte Helden -> tauntExtra hielt Malgrath fuer "Absicht ohne Schaden"
  und zeigte einen Taunt-Schlag auf den Taunter, den es real nie gibt (malExecAction). Fix: dmg bleibt, Ziele kommen allein aus atkTargets.
- Audit Malgrath neu: 144 Held-Runden, 0 Abweichungen (/tmp/night/3b/m2.jsonl).

## Rune Shaman Lightning Storm
- Befund aus Aufgabe 3 korrigiert: Der Gegner stirbt nicht, sondern Thorns-Rueckschlaege zaehlen als Team-Treffer und erden Runen (alle 2+2xHelden Treffer),
  der Sync-Hook senkt dabei die Blitzzahl des laufenden Sturms. Fix: Vorschau spielt die Zaehlung nach (incfix19.js). Audit 24 Runden: 0 Abweichungen (/tmp/night/3b/rs.jsonl).

## Offen
- Intent-Platte von Royal Execution zeigt weiter nur vorhandene Condemned-Stapel (ohne anstehende Haste-Verurteilung) - Anzeige, nicht geaendert.
- Thorns-Kill mitten im Mehrfachtreffer (allgemein) nicht in der Vorschau; nur theoretisch, nicht beobachtet.
- Kein Screenshot (nur Zahlen der Vorschau geaendert, keine neue Grafik).

## 20.12. – Restpunkte Schadensvorschau (Audit 3c)
Werkzeug erweitert (tests/incaudit): drv.py `--hex 1` (2 Hex je Held, Zugende vor dem Gegnerzug), `--nm AFFIX|rot` (Nightmare, Affix erzwungen), `--bidx/--diff/--room` (spaete Biome, Hard),
Kinds `event` (17 Event-Kaempfe: Hunt x4, Poacher, Smash, Demon, Attic, Haunt, Tram, Bell, Wait, Linger, Smith, Hired Blades, Escort), `--cards 1 --specs` (Kartenvorschau
simulatePlay vs echtes playCard, Varianten Gegner-Vulnerable/-Block, Held-Strength, Edelstein, niedrige HP/knapp ueber HP-Lock; Auswertung an_cards.py), Konsolenfehler mit Stack.
Umfang: Hex ~2000 Held-Runden, Events ~770, Nightmare (19 Affixe rotiert) ~3900, Biom-Stufe 3/Raum 30/Hard ~2000, Karten ~2400 Ausspielungen (6 Partys, 21 Subklassen).

Behoben:
- Hex + Guard: Hex trifft am Zugende vor dem Gegnerzug und verbraucht je Treffer 1 Guard; Vorschau rechnete Hex ohne Guard und Gegnertreffer mit vollem Guard (32 statt 38). incfix19.js.
- Sleepless Bell: Toll nimmt allen Helden vor jedem Treffer den Block; Vorschau zaehlte den Block (5 statt 13 auf HP). Anzeige jetzt ohne Block + Tooltip-Zeile. incfix19.js.
- Nightmare Thorned schlug auch auf Thorns-Rueckschlag der Helden zurueck (+2 je Treffer, Text sagt "When hit by an attack"); jetzt nur Angriffe (nightmare.js). Spielregel-Aenderung, klein.
- Gearheart: Kartenvorschau liess Arme/Kern beim toedlichen Treffer auf Archimedes stehen (echt fallen sie mit). citadel_boss.js.
- Malgrath: Execution-Plakette zeigt anstehende Haste-Verurteilung als "+N" (kursiv) mit Tooltip-Zeile und zieht beim 3. Kartenspiel/Verstoss sofort nach (intentplate.js, bosses2.js).
Geprueft ohne Befund: HP-Lock (Malgrath/Khepri-Kette: Vorschau nicht toedlich, echt Lock), Nightmare Undying, Lich King, Restless Dead, Hex ohne Guard, alle Events ausser Bell,
spaete Biome/Hard, Nightmare ausser Thorned. Shattering: Tooltip nennt Schaden ohne zerstoerten Block (gewollt). Gamble-Gem: Vorschau zeigt den Mittelwert (gewollt, gamRoll).
Offen: (1) Sacred Flame (Celestial) mit Gladiator/Deathbringer/Rift-Party gelegentlich +-1 gegenueber Vorschau, im Einzeltest 2x nicht reproduziert (Timing im Harness?).
(2) Drunk Master + Mirage Djinn (Hired Blades): einmal Vorschau "Djinn tot", echt Treffer auf Attrappe; nicht nachgestellt. (3) Gearheart-Phasenwechsel (checkBossPhase laeuft in der
Vorschau nie) kann Arme mitreissen - Vorschau zeigt das nicht. (4) Tram-Event startet im Harness nicht (nomap).
Regressionstest: GAME=kopie.html python3 tests/incaudit/reg_3c.py (Plakette, Hex+Guard, HP-Lock, Undying, Bell). Bilder: /tmp/prev3/*_vorher.png / *_nachher.png.
Nachtrag 20.12. (Rest): (1) Phasen-Bosse: Ketten-Vorschau nennt jetzt die ausgeloeste Phase ("Next phase starts: Self-Destruct ..."), Phasenfolgen selbst werden nicht simuliert (incfix19.js).
(2) Mirage Djinn: Kartenvorschau zeigt auf Original und Attrappen schon "?" (kein Totenkopf, kein Hinweis aufs Original); die Abweichung sim/real war nur intern - kein Fix noetig.
(3) Tram: startet im Harness (Event-Kampf ohne Event-Rahmen -> drv setzt Karte), Audit 0 Abweichungen; der "null.type"-Fehler war showEvent ohne S.event (Harness-Artefakt).
Low Bridge hat eine eigene Selbstschaden-Vorschau. Sacred Flame +-1: dritter gezielter Versuch ohne Abweichung, nicht weiter verfolgt. Bilder: bilder/vorschau/.
