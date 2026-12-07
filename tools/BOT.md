# Balance-Bot v2 (`tools/sim_bot2.js`)

Starker Spiel-Bot für Balance-Messungen. Läuft in `tools/sim.js` (jsdom, ohne Browser) und spielt alle Helden (1–4).

## Starten
```
cd tools
SIM_BOT=2 FAST=1 node sim.js /tmp/x/g.html 30001 5 knight,mage,ranger,singer 0,1,2,0 /tmp/x/out.json
SIM_BOT=2 FAST=1 node sim.js /tmp/x/g.html jobs jobs.txt x x /tmp/x/out.json     # jobs.txt: "party specs seed" je Zeile
```
Ohne `SIM_BOT=2` spielt der alte Bot (`sim_bot.js`), z. B. für Vorher/Nachher-Vergleiche auf denselben Seeds.
Immer auf einer privaten Kopie der gebauten HTML testen. Pro Lauf einen eigenen node-Prozess nehmen (jsdom-Speicher), z. B. mit einer Schleife über die Job-Zeilen.

Umgebung:
- `SIM_B2LOG=/tmp/x/lg` schreibt je Seed `/tmp/x/lg_<seed>.txt`: jede gespielte Karte mit Ziel/Option und Bewertung, Kartenwahl/Skip/Upgrade/Shop, und je Runde eine `STATE`-Zeile (HP/Block/eingehender Schaden der Helden, Gegner-HP und Absicht).
- `SIM_DIGEST=datei` schreibt den Zustand nach jedem Schritt (Determinismus prüfen: zwei Läufe müssen gleich sein).
- `SIM_TRACE=datei` überschreibt vor jeder Aktion die Datei mit Aktion, Karte und Kampfzustand (zeigt bei Hängern die letzte Aktion).
- `SIM_LITE=0` schaltet den schnellen Modus ab (Standard: `updateUnit` ohne DOM-Teil und keine Grimhorn-Reiter-Platzierung, ca. 3x schneller, gleiche Spiellogik).
- `SIM_MAX_SEC`, `SIM_MAX_ROOM`, `SIM_PROGRESS`, `SIM_IDLE_SEC` wie bisher.

Ergebnis je Lauf (out.json) zusätzlich `bot2`: `use` (gespielte Kartentypen, Kartenwahl, Rast/Upgrade, Shop, Events je Subklasse), `mech` (Mechanik-Zähler je Subklasse, z. B. `spiritSwitch`, `spotlightAlly`, `wrathEnter`, `counterPunch`, `corruptionMax`, `servantsMax`, `cloudMax`, `portalsMax`, `coverMax`, `dreamMax`), `sims`/`simMs` (Vorschau-Aufwand).

## Wie er spielt
- **Kampf (je Held, Reihenfolge Tank -> Pop Idol/Diss Rapper -> Schaden -> Heiler -> Melody):** Jede spielbare Karte wird für jedes sinnvolle Ziel (Gegner, bei Helden-Karten jeder Held) und jede Option (Drunk Master Absorb/Plunder …, Catalyst-Element, Knockout-Stile) auf einer Kopie des Zustands durchgespielt (wie die Schadensvorschau `simulatePlay`, mit festem Ersatz-Seed, also ohne Blick in den echten Zufall; Zufallskarten werden über 2 Seeds gemittelt). Danach wird der Zustand bewertet, die beste Aktion gespielt, sonst Zugende (Energie wird bis 5 gespart).
- **Bewertung (`b2Value`):** Gegner-HP + Block, Bedrohung (Absichtsschaden) und Kill-Bonus, Gimmick-Ziele mit Zusatzwert (Phylactery, Archimedes-Arme, Ei, Gearcore), Debuffs auf Gegnern; je Held HP (niedrige HP wertvoller), eingehender Schaden nach Block (`incomingFor`, inkl. Taunt/Guard/Cover), Todesgefahr, Buffs/Debuffs, Energie, Handkarten.
- **Subklassen (`B2SPEC`, je eine Funktion):** Ressourcen, die nicht als Status sichtbar sind: Thornwarden Thorns/Taunt, Barbar HP-Stufen, Gladiator Block/Counter, Elemental Dreier-Kombo, Druide passender Spirit (Bär bei viel Schaden, Reh bei Verletzten …; Spirit-Wahl `m2pick` wird beantwortet), Celestial Wrath/Heilungen, Thief Gold, Nightblade Invisible, Plaguedoctor Gift, Deadeye Marks/Momentum, Stormweaver Wolke/Spark Arrows, Rift Portale/Momentum, Knockout Fury/Guard, Drunk Master Guard, Street Fighter Payback, Acolyte Corruption/Sanity (nie auf 0), Dreamweaver Dream, Tidecaller Diener/Depth, Melody/Diss Rapper/Pop Idol Cheer/Boo, Spotlight auf dem stärksten Verbündeten, Encore.
- Vorwissen aus dem alten Bot: Ziele/Optionen/Auswahl für Sonderkarten (Rift-Runen, Chalk, Wormhole, Melodien, Cull-Schwellen, Sanity-Grenzen …) werden direkt aus `sim_bot.js` übernommen (Muster-Ersetzung), Karten mit altem Veto werden nicht gespielt.
- Morrgan: jede Karte zählt zur Unterbrechung, schwache Karten werden dann weggelassen.
- **Zwischen den Kämpfen:** Weg nach Team-HP (Lager bei wenig HP oder vor dem Boss, Elite nur bei vollen HP, Shop mit Gold), Kartenwahl nach Seltenheit, eigener Subklasse, Deckbedarf (Power/Block/Angriff) und Deckgröße, sonst Reroll oder Skip; Edelsteine in die beste passende Karte; Lager: Rast unter 62 % HP (vor dem Boss 80 %), sonst Upgrade; Shop: schwache Startkarte entfernen, gute Karten und Edelsteine kaufen (Thief behält Gold für Greed); Events: Knöpfe nach Text bewertet (Heilen bei wenig HP, keine HP-Opfer/Kämpfe wenn schwach).

## Anpassen
Gewichte stehen oben in `sim_bot2.js` (`B2_EST` Gegner-Status, `B2_HST` Helden-Status, `B2SPEC` Subklassen). Neue Subklasse: Eintrag in `B2SPEC` + Zähler in `b2Track`.
