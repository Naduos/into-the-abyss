# Banner bei Elite-Gegnern (08.12.) – Fundstellen und Umsetzung

Alle Banner laufen ueber `banner(text, sub, ms)` (Basis: game `async function banner`, `#banner`).

## Conductor: die 2 Banner nacheinander
1. `EV3_RESOLVE.tram`, Option "tunnel" (ev2/c30/citadel_conductor.js): `await banner('The Conductor', 'He keeps the timetable. Mind your heads.', 1500)` (Event-Banner vor dem Kampf; bannerwait.js wartet dafuer auf das Ergebnisfenster).
2. Direkt danach `ev2Fight` -> `startFight` (ev2/fx4.py Zeile 65/66): `else if(special) await banner('Elite: The Conductor', desc, 2200)` (Kampfstart-Banner aller Elites).

## Alle Elite-Banner
| Banner | Fundstelle |
|---|---|
| "Elite: X" (alle Biom-Elites, Great Clock, Granite Titan, Event-Elites, Doppel-Elite "A & B") | startFight, ev2/fx4.py:65 |
| "Low Bridge!" (Conductor, Brueckenrunde) | startRound-Huelle in ev2/c30/citadel_conductor.js |
| "X interrupts!" / "X transforms!" (Gestaltwandler-Elites) | Basis ev2/game_before_ev2.html (shiftForm, enemyAct) |
| "The Conductor" | citadel_conductor.js (EV3_RESOLVE.tram) |
| "The Bell Warden" | ev2/c30/ev_0812.js:360 (EV3_RESOLVE.sleeplessbell) |
| "Smash it!" (Crystal Giant) | ev2/logic.js:243 |
| "The master of the house" (Phantom Duelist) | ev2/extra.js:211 |
| "The demon is angered!" (Demon-Elite) | ev2/logic.js:317 |
| "The blacksmith is back!" (Smith) | Basis ev2/game_before_ev2.html (Schmied-Event) |
Nicht angefasst (keine Elites, special:null): "Ambush!", "Collapse!", "Haunted!", "Rob the poachers", "The poachers return!", Geister-Banner (The Wolf Spirit usw.), "A hidden campfire!". Great Clock, Granite Titan: nur "Elite: X", kein Mechanik-Banner.
Boss: gxBossIntro (Biom-Boss), `has fallen!`, Phasenwechsel ohne Text-Banner seit 30.11. (bossphase.js) – unveraendert.

## Umsetzung
`ev2/c30/elitebanner.js` (eingehaengt als letztes in c30.py): `banner()` wird unterdrueckt, wenn (a) Phase fight/hero/enemy, `S.special` gesetzt und nicht boss, ausser "Your Turn", "Enemy Turn", "...Knockout Punch!"; oder (b) Text in ELITE_PRE (Event-Banner direkt vor Elite-Kampf). Fuer (b) wird ein offenes Ergebnisfenster (gxEvUntil) weiter abgewartet.
Info bleibt sichtbar: Low Bridge = Statussymbol "Low Bridge" bei den Helden, "Timetable"-Symbol und Absicht "duck" beim Conductor, Brueckenbogen-Animation + Alarm-Klang unveraendert.
Test: `tests/elitebanner_t.py`, Bilder und Video in /tmp/elitebanner.
