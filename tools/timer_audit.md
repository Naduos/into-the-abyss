# Timer-Audit (03.12.): Spielzustand nie per Timer ändern

**Regel:** Spielzustand (HP, Block, Status, Karten, Gold, Gegner-/Heldenliste, RNG) wird **sofort** in der laufenden Aktion
geändert. `setTimeout`/`requestAnimationFrame`/`.then`/nicht abgewartete `async`-Aufrufe nur für Optik/Klang.
Grund: Beim Rejoin/Resync spielt der Gast das Aktions-Log mit `FASTFWD` nach (Sleeps = 0). Ein Timer feuert dort erst nach
vielen weiteren Aktionen → anderer Zustand → Desync, und jedes Neuladen landet wieder im selben falschen Stand
(Nutzer-Meldung 03.12., Build 33: Barbarian mit Avatar of Rage, Rejoin 14:49).

Prüfen: `python3 tools/timer_scan.py /home/claude/src/game.html` (Muster siehe unten) bzw. `tests/detlive.py` (live vs. Nachspielen, 6 Spec-Konfigurationen)
und `tests/desync_avrage.py` (gezielter Barbarian-Fall).

## Umgebaut (Zustand jetzt sofort)
| Stelle (Quelle) | Vorher | Jetzt |
|---|---|---|
| `ev2/warrior.js` krHp: Avatar of Rage (unter 25 %) | `setTimeout(heal, 320)` | `heal` sofort |
| `ev2/warrior.js` krHp: The Last Drop | `setTimeout(heal, 200)` | `heal` sofort |
| `ev2/warrior.py` heal(): Reservoir-Überheilung → Block | `setTimeout(gainBlock, 150)` | `gainBlock` sofort |
| `ev2/c30/mech.js` krTurnStart-Hülle: Avatar of Rage am Zugbeginn | `setTimeout(heal, 420)` | `heal` sofort (Schwebetext bleibt) |
| `ev2/singer/mech.js` sgSave: Requiem | `setTimeout(heal, 200)` | `heal` sofort |
| `ev2/c30/melody.js` sgSave-Hülle: Requiem (sgReqT) | `setTimeout(heal, 200)` | `heal` sofort |
| `ev2/golem.js` allyDie: toter Golem blieb 900 ms in `S.heroes` | `setTimeout(allyRemove, 900)` | `delete S.heroes.golem` sofort, nur DOM-Entfernen verzögert |

## Geprüft, unkritisch (bleibt)
| Stelle | Warum ok |
|---|---|
| `dispatch()` `setTimeout(S.waiting=false, 4000)` | lokales UI-Flag, nicht im Zustands-Hash |
| `defeat()` live erst nach 1900 ms FX | Run ist vorbei (alle Helden tot), danach keine Spielaktionen |
| Auto-Weiter in der Belohnung (c30, `dispatch` im Timer) | läuft als Aktion über das Log, bei FASTFWD/PREVIEW gesperrt |
| `c3BossPhaseFx` (nicht abgewartet) | reine Optik, bei FASTFWD aus |
| `sgFx(fn)` | reine Optik, bei FASTFWD/PREVIEW aus |
| alle `Math.random` | nur Optik/Klang/Spieler-ID (Spiel-RNG = `rng()`) |
| Archer-Dateien (`archer*.js`, `storm*.js`, `rift*`) | Scan ohne Treffer (nicht geändert, andere Agenten) |

## Scan-Muster
Rückruf von `setTimeout|requestAnimationFrame|setInterval|queueMicrotask|.then|.finally|onfinish|animationend`, der eines enthält:
`.hp=`, `.block=`, `status.x=`, `heal(`, `gainBlock(`, `applyStatus(`, `loseHP(`, `dealDamage(`, `draw…(`, `.energy=`, `gold=`,
`rng(`, `rand(`, `newCard(`, `hand/deck/discard.push|splice`, `S.enemies`, `delete S.`, `S.x=`, `.dead=`, `dispatch(`,
`hostCommit(`, `enqueue(`, `allyRemove(`, `spawn…(`, `defeat()`, `victory(`, `gems.push`.
Zusätzlich nicht abgewartete Aufrufe von `async`-Funktionen (von Hand prüfen).
