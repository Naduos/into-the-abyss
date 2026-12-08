# Treffer-Zaehler Gegner (08.12.2026)

Zaehlende Mechaniken (haben jetzt die Pille unter dem Namen, `ev2/c30/hitcounter.js`):

| Gegner | Mechanik | Schwelle | zaehlt genau | Reset |
|---|---|---|---|---|
| The Great Clock (Citadel Elite) `citadel_p3.js clockHit` | +1 Hour, stoppt Midnight Toll | 5 + Heldenzahl | Einzelziel-Treffer aller Helden (kein Area/Random/DoT) | jede Runde, +1 Hour nur 1x pro Runde |
| Storm Rune-Shaman `elites2.js` (dealDamage) | erdet 1 Storm Rune | 2 + 2 x Heldenzahl | jeder Heldentreffer (auch Area/Random, kein DoT) | jede Runde (Zaehlung ueber Schwelle hinaus laeuft weiter) |
| Cactus Warlord `elites2.js` | +1 Thorns (max 5, Hart 6) | 3 | jeder Heldentreffer (auch Area/Random, kein DoT) | nie im Kampf (Scimitars setzen nur Thorns zurueck) |

Geprueft, zaehlen keine Treffer (kein Zaehler noetig):
- Stone Plates (Granite Titan), Growth Ring (Thornwood), Blood Chalice (Vampire Lord): Schwelle pro EINZELTREFFER-Schaden, nicht Anzahl.
- Hunger (Event-Gegner): 25 % Max-HP Schaden in einer Runde, Schadens- statt Trefferzaehler.
- En Garde (Phantom Duelist): 1x pro Held und Runde, kein Zaehler.
- Low Bridge (Conductor): jede Angriffskarte der Runde kostet Schaden, kein Schwellenzaehler.
- Shapeshifter `.shiftctr` (Karten pro Runde): eigener Zaehler oben, bleibt.

Hinweis: Storm-Runes-Tooltip nannte `3 + Heldenzahl`, Code `2 + 2 x Heldenzahl`; Tooltip an Code angepasst.
