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
