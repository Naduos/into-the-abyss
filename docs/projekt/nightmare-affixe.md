# Nightmare: 7 neue Affixe + eigener Aura-Effekt je Affix (18.12.2026)

*Kopie aus dem claude.ai-Projekt (19.12.2026).*

Vom Nutzer freigegeben, eingebaut, auf `dev` gepusht (Commits 118cf02 bis dfb10b4) und als **Version 0.9 (Build 67)** am 18.12. veröffentlicht.

## Neue Affixe (Daten in `ev2/c30/nightmare.js`, Wirkung in `ev2/c30/nm_new.js`, Symbole in `nm_afx_icons.js`)
| Affix | Kat. | Werte Biom 1–4 (Boss) | Wirkung |
|---|---|---|---|
| Frenzied | offense | 20/25/30/35 % (15/20/20/25) | Unter 50 % HP mehr Schaden (über `c3AtkMod`, Intent zeigt den Wert). Aura: dunkelrote Flammen + Herzschlag, unter 50 % schneller. |
| Disruptive | status | 1 | Greift er einen Helden an (auch geblockt, Mehrfachtreffer zählt einmal), kostet beim nächsten Ziehen eine zufällige Karte 1 mehr (max. 2 je Held). Karte mit rotem Preis + Riss-Abzeichen (seit 18.12. in der Imprint-Leiste, überlappt nicht mehr). Aufgeräumt zu Zugbeginn, Kampfstart und Sieg. |
| Plated | defense | 2/3/4/5 | Ab dem 4. Treffer je Runde je Treffer v weniger (min. 1). DoT/Thorns zählen nicht. Auch in der Vorschau. |
| Splitting | team | 25/25/30/30 % | Beim Tod 2 Kopien ohne Affixe mit v % max HP (nur wenn Platz, MAX_ENEMIES 5). Nicht auf Boss, Elite, Gruppen, Dienern, Schleimen, Regrow. |
| Hunting | position | 10/15/15/20 % (10/10/15/15) | Beute = Held mit den wenigsten HP beim Kampfstart (stirbt sie: neue Beute zu Rundenbeginn). Normal-/Pierce-/Splash-Angriffe zielen auf die Beute und machen v % mehr. Taunt/Duell haben Vorrang. Erst ab 2 Helden. Intent-Tooltip nennt die Beute. |
| Withering | team | 25/30/35/40 % | Heilung auf Helden v % schwächer (min. 1), stärkster Withering-Gegner zählt, kein Stapeln. |
| Siphoning | status | 1/1/2/2 (1/2/2/3) | Ungeblockte Treffer (je Treffer) nehmen einen zufälligen Buff des Ziels. Hat er auf Gegnern eine Wirkung (`SX` in nm_new.js), bekommt der Gegner denselben Buff (keine Umwandlung): Might (nächster Treffer +4 je Stapel), Strength, Schadens-Buffs (Eclipse, Mutation, Warpath, Payback, Golden Contract, Empower, Next Attack, Radiance, Arcane Overload), Guard (10 %/Stapel, max 50 %, je Treffer −1), Veil/Wings/Guardian/Stoneskin (% weniger), Ward/Aegis of the Seraphim (verhindert Debuffs), Thorns/Thorn Armor (Schaden zurück je Heldentreffer), Heal over Time/Regrowth (heilt zu Beginn seines nächsten Zugs). Zeitlich begrenzte halten bis zum Ende seines nächsten Zugs. Alle anderen Buffs und Klassen-Ressourcen (Fury, Momentum, Cheer …) werden nur verringert. Menge: Zähl-Buffs v Stapel, Wert-Buffs v×25 % (mind. 1). Unangetastet: Debuffs, Unremovable, Schalter ohne Wert, kampflange Power-Effekte, Corruption. Seit 18.12. nie stehlbar: Taunt und andere Nicht-Klassen-Buffs ohne Wirkung auf Gegnern, Power-Effekte (Liste `NM_SIPH_NO`, `NM_PWR`). |

- Gestohlene Buffs zeigen auf Gegnern eigene Tooltip-Texte (`NM_SX_TIP`, z. B. „Takes 20% less damage from heroes … Stolen by Siphoning.“), Helden behalten ihren Text.
- Achievement „Know Your Fears“ zählt Splitting nicht (gibt es nicht auf Elites/Bossen, Flag `noTop`).
- Aura (`ev2/c30/nm_aura.js`): eigener Effekt für alle 24 Affixe, nur transform/opacity, zwei Affixe = beide Effekte mit weniger Partikeln.
- Tests: `tests/nm_new_t.py` (74 Prüfungen inkl. Grenzfälle), `tests/nm_prev_t.py` (15/15), Koop `tests/coop_long2.py --diff nightmare` mit erzwungenen Affixen (4 Läufe à 4 Räume, 0 Befunde).
