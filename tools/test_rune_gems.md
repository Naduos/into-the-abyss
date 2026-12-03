# Testbericht Runen x Gems (03.12.2026)

Build `dev`, Tests auf `/tmp/gri/g.html`, Skripte `/tmp/rg/*.py`.

## Regeln (nach den Fixes)
1. Rune geht auf jede Karte, auf die sie im Prinzip passt (Prüfung ohne Gems, `rfFitsBase`). Gem-Sperrgründe wie "Attack gems on this card" sind weg.
2. Beim Einsetzen werden Gems, die mit der Rune keine Wirkung hätten oder die Rune-Wirkung verhindern (Radius macht Splash), aus der Karte genommen und kommen zurück in den Beutel (Reducer `socket`, koop-sicher, Toast, Bestätigungsfenster nennt den Gem vorher). Hook `RUNEFX.socket/ejectGem` wird aufgerufen, falls vorhanden.
3. Gems mit übertragbarem Wert bleiben und wirken umgewandelt: Damage/Value-Gem bei Shelter wird Block, Protection-Gem bei Mending wird Heilung (50 %), bei Breadth/Focus skaliert er mit. Gem-Tooltip auf der Karte nennt die Umwandlung.
4. Umgekehrt (Gem auf Karte mit Rune): Sperre mit Grund, z. B. "No effect with Rune of Shelter", "Only on Self cards", "Can't be twinned".

## Matrix (Karte x Gem x Stufe x Rune, normal und Upgrade+Foil, ein Drittel aller Karten)
Nach dem Fix: 0 Gems ohne Wirkung (weder nach Einsetzen mit Auswurf noch beim Sockeln auf Karte mit Rune). Vorher (alter Stand, 285k Kombinationen): 4 Kombinationen ohne Wirkung (Mending + Damage/Protection, Breadth + Damage/Protection) und Breadth + Radius wirkte als Splash ohne ALL.

| Rune | behaltene Gems (wirken) | werden ausgeworfen/gesperrt | ohne Wirkung |
|---|---|---|---|
| rn_focus | 2794 | relaygem | 0 |
| rn_hinder | 18458 | keine | 0 |
| rn_impact | 9069 | keine | 0 |
| rn_mend | 1759 | damage, protection, relaygem | 0 |
| rn_relay | 4102 | cuts | 0 |
| rn_shelter | 5286 | burn, ice, lightning, poison, radius, riftgem, vampire | 0 |
| rn_still | 17713 | retaingem | 0 |
| rn_twin | 16326 | cuts, runegem | 0 |
| rn_valor | 18458 | keine | 0 |
| rn_wide | 7127 | damage, protection, radius, relaygem | 0 |

## Einzelfälle im echten Kampf

| Fall | erwartet | tatsächlich | Ergebnis |
|---|---|---|---|
| Shelter Stab Damage-Gem t2 (norm): Block hoeher als ohne Gem | >13 | 18 | OK |
| Shelter Stab Protection-Gem t2 (norm): Block hoeher | >13 | 15 | OK |
| Shelter Stab Damage-Gem t2 (Up): Block hoeher als ohne Gem | >16 | 21 | OK |
| Shelter Stab Protection-Gem t2 (Up): Block hoeher | >16 | 19 | OK |
| Shelter Stab Damage-Gem t2 (norm+Foil): Block hoeher als ohne Gem | >19 | 24 | OK |
| Shelter Stab Protection-Gem t2 (norm+Foil): Block hoeher | >19 | 21 | OK |
| Shelter Stab Damage-Gem t2 (Up+Foil): Block hoeher als ohne Gem | >25 | 30 | OK |
| Shelter Stab Protection-Gem t2 (Up+Foil): Block hoeher | >25 | 28 | OK |
| Mending Sturdy Body + Protection-Gem t3 (norm): Heilung hoeher | >5 | 7 | OK |
| Mending Sturdy Body + Protection-Gem t3 (Up+Foil): Heilung hoeher | >11 | 12 | OK |
| Shelter einsetzen auf Stab mit vampire-Gem: Gem im Beutel, Rune sitzt | rune=rn_shelter, left=[], gem im Beutel | rune=rn_shelter, left=[], bag_tail=['vampire'] | OK |
| Shelter einsetzen auf Stab mit lightning-Gem: Gem im Beutel, Rune sitzt | rune=rn_shelter, left=[], gem im Beutel | rune=rn_shelter, left=[], bag_tail=['lightning'] | OK |
| Shelter einsetzen auf Stab mit poison-Gem: Gem im Beutel, Rune sitzt | rune=rn_shelter, left=[], gem im Beutel | rune=rn_shelter, left=[], bag_tail=['poison'] | OK |
| Shelter einsetzen auf Stab mit burn-Gem: Gem im Beutel, Rune sitzt | rune=rn_shelter, left=[], gem im Beutel | rune=rn_shelter, left=[], bag_tail=['burn'] | OK |
| Shelter einsetzen auf Stab mit ice-Gem: Gem im Beutel, Rune sitzt | rune=rn_shelter, left=[], gem im Beutel | rune=rn_shelter, left=[], bag_tail=['ice'] | OK |
| Shelter einsetzen: Damage bleibt, Vampire geht | left=[damage] | left=['damage'] | OK |
| Breadth einsetzen auf Stab mit Radius-Gem | left=[] (Radius im Beutel) | left=[] | OK |
| Shelter einsetzen mit Damage+Protection: beide bleiben | left=[damage,protection] | left=['damage', 'protection'] | OK |
| Mending einsetzen auf Sturdy Body mit Protection: bleibt | left=[protection] | left=['protection'] | OK |
| Gem vampire auf Stab mit Shelter-Rune | gesperrt mit Grund | No effect with Rune of Shelter | OK |
| Gem poison auf Stab mit Shelter-Rune | gesperrt mit Grund | No effect with Rune of Shelter | OK |
| Gem radius auf Stab mit Shelter-Rune | gesperrt mit Grund | No effect with Rune of Shelter | OK |
| Gem damage auf Stab mit Shelter-Rune | erlaubt | erlaubt | OK |
| Gem protection auf Stab mit Shelter-Rune | erlaubt | erlaubt | OK |
| Gem Radius auf Stab mit Breadth-Rune | gesperrt mit Grund | No single target | OK |
| Gem Rune-Gem auf Karte mit Twinning | gesperrt mit Grund | Can't be twinned | OK |
| JS-Fehler | [] | [] | OK |

Koop (Host + Gast, `/tmp/rg/coop.py`): Gast setzt Shelter/Breadth/Mending auf Karten mit Gems, Host setzt eine; Kartenlisten, Runen, Gems und Beutel bei beiden identisch, `stateHash` SAME.

## Hinweise
- Rune-Gem + Twinning, Cuts + Twinning/Passage und Retain-Gem + Stillness sind weiterhin Gem-Konflikte (Auswurf bzw. Sperre mit Grund).
- Relay-Gem (Mercy Gate) fliegt bei Zielwechsel-Runen heraus (Only on Self cards).

## Zielform bei Shelter/Mending (03.12.2026)
Shelter behält die Zielform: Area -> ALL heroes (Wert pro Ziel x Treffer), Splash -> gewählter Held + Nachbarn zu 50 % (Radius = mehr Nachbarn), Pierce -> Held + dahinter 50 %, Random -> je Treffer ein zufälliger Held, Einzelziel/Multi-Hit -> Summe auf einen Helden. Mending: ALL -> ALL, Einzel -> Einzel. Messung 4 Helden und Bild /tmp/shelter_shapes.png: alle Fälle wie beschrieben.
