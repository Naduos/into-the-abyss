# Events 08.12. (Kurzbeschreibung im Stil der events-uebersicht)

Code: `ev2/c30/ev_0812.js` (Logik), `ev2/c30/ev_art_0812.js` (Grafiker), `ev2/c30/ev_scene_0812.js` (Szenen, erzeugt von `tools/gen_ev0812_scenes.py`).

## The Fairy Ring (Wald, Wahl pro Held)
Szene: Pilzring mit Lichtern und tanzenden Feen. Optionen:
- Join the Dance: 2 zufaellige Karten werden aufgewertet, Schaden 15 % der max HP (nie toedlich).
- Leave an Offering: Gold zahlen (skaliert mit der Tiefe), dafuer 1 zufaelliger Edelstein.
- Trade with the Fae: Karte waehlen und verlieren, dafuer eine zufaellige Karte der naechsthoeheren Seltenheit (Legendary und Fluch-Karten sind nicht tauschbar). Edelsteine der Karte kommen zurueck in den Beutel.
- Step around the ring: nichts.

## The Sleepless Bell (Nacht, Abstimmung, Host darf nicht ueberspringen)
Szene: Friedhof mit schwingender Glocke. Vorsicht-Option: Slip past.
- Silence the Bell: Kampf gegen den Bell Warden (Elite, siehe unten). Belohnung: Gold je Held und 1 von 3 Rare-Karten.
- Ring it Louder: 10 % der max HP Schaden je Held, 1 von 3 Epic-Karten je Held, der naechste Kampf hat 1 zusaetzlichen Gegner.
- Pray for the Dead: alle Helden heilen 20 % der max HP, jeder bekommt 1 Hex ins Deck.
- Slip past: nichts.

Bell Warden (Event-Elite, coop-faehig): Warden (Clapper Swing, Lantern Strike, Dirge Sweep) und The Bell als eigenes Ziel (greift nie an). Status Toll (Unremovable): alle 3 Runden laeutet die Glocke vor den Gegnerzuegen, alle Helden verlieren ihren Block, ein Restless Dead steigt auf. Glocke zerstoeren: kein Laeuten mehr, Warden 2 Angriffe lang Silenced (-25 % Schaden), die Toten fliehen. Hard: Passiv Funeral Toll (beim Laeuten zusaetzlich 1 Weak auf alle Helden und 2 Restless Dead, Glocke +20 % HP).

## The Glass Storm (Wueste, Wahl pro Held)
Szene: Glassturm ueber den Duenen, Glasstatue. Optionen:
- Walk into the Storm: 20 % der max HP Schaden, eine zufaellige Karte wird Foil.
- Break the Statue: 2 zufaellige Edelsteine, 10 % der max HP Schaden.
- Shelter behind the Dunes: 15 % der max HP heilen.
