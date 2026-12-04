# Elite- und Boss-Rework (Entwurf)

Stand: 04.12.2026, nur Entwurf, nichts am Spiel geändert. Quelle der VORHER-Werte: `tools/gegnerliste.py` (Build vom 04.12.) und `BIOME_ELITES`/`BIOME_BOSSES`/`BOSS_PHASES` in der gebauten HTML.

**Werte-Konvention (wie Gegnerliste):** alle Zahlen sind Basiswerte im 1. Biom. Im Spiel kommen dazu: Aktionsstärke Elite/Boss ×1,45 (`MV`), Biom-Faktor `e.mult`, Einzelziel-Schaden × `PARTY_DMG` (1/2/3/4 Helden: 0,72/1/1,18/1,42), HP × `ENEMY_HP_MULT` 1,75 × `PARTY_HP` (0,38/1/1,8/2,7). Malgrath zusätzlich +15 % Schaden/Block.
**Schwellen-Konvention:** HP-basierte Schwellen (Bruch, Griff, Spill …) werden als „% max HP“ angegeben und skalieren dadurch automatisch mit Heldenzahl und Biom (wie heute die Aegis). Treffer-Zähler skalieren mit der Heldenzahl (angegeben). Foil/Upgrade der Helden verdoppelt nie Gegner-Schwellen.
**Leitidee:** Jeder Elite/Boss hat genau **ein** Gimmick, das (1) als eigenes Statussymbol mit Zahl sichtbar ist, (2) eine klare Gegenspiel-Möglichkeit hat, die jede Klasse irgendwie bedienen kann, und (3) sich von den anderen Elites des Bioms abhebt. Alle Gimmick-Status sind **Unremovable** (`LOCKED_BUFFS`, Tooltip-Zusatz „Unremovable“), außer ausdrücklich anders markiert.
**Verteilung der Gegenspiel-Arten** (damit nicht jedes Gimmick „große Treffer“ belohnt):

| Gegenspiel | Gegner |
|---|---|
| Große Einzeltreffer | Granite Titan, Vampire Lord (Spill), Elder Thornwood (Nebenweg) |
| Viele kleine Treffer / Zufallstreffer | Storm Rune-Shaman, Mirage Djinn, Scarab Queen (Eier) |
| Wenige Treffer (Mehrfachtreffer werden bestraft) | Cactus Warlord, Phantom Duelist (Phantom-Runden) |
| Block / Schutz eines Verbündeten | Colossal Sandworm, Bloodbloom Queen, Khepri |
| Burn / Ice / Debuff | Elder Thornwood (Burn), Iron Juggernaut (Ice) |
| Ziel-Priorität (Nebenziel zuerst) | Lich King, Necromancer, Dwarf Thane, Bramble Golem |
| Rhythmus / Fenster nutzen | Briarblade Twins, Phantom Duelist, Iron Juggernaut, Khepri, Vaelor |
| Regel-Entscheidung | Malgrath |

---

# Bosse

## Entscheidungen Nutzer (04.12.)
- Alle 4 Bosse und alle 16 Elites: **freigegeben wie entworfen**, mit zwei Ergänzungen:
  - **Bloodbloom Queen:** zusätzlich greifen ihre Pflanze(n) IMMER den Helden mit Bloodroot an; ihre Beschwörungen bleiben weiterhin erhalten.
  - **Dwarf Thane:** zusätzlich beschwört er Tanks (Schildträger/Golems) vor sich, die die Shield Wall bilden.
- Offen: Malgrath Bonus fürs Gehorchen (Nutzer: so wie entworfen = Strafe), Vaelor solo (so wie entworfen), Event-Elites/Blacksmith, Morrgan Token-Karten, Djinn-Erkennung (Schatten reicht laut Nutzer).

## Morrgan the Shapeshifter
**Biom:** The Raging Woods **Rolle:** Boss, Rhythmus-Störer
**VORHER:** 135 HP, Passiv Restless (`interrupt`): nach N gespielten Karten des Teams unterbricht er, führt seine Absicht aus und verwandelt sich. Formen: Wolf Back 4×3, Bär Front 12 + Block 14 (heilt 15 %), Schlange Splash 5 + Poison 3 + Weak 1 (Poison auf alle), Falke 6×2 + Brittle 1 (Stärke). Jede Verwandlung stärker.
**NACHHER (nur Feinschliff, Kern bleibt):**
1. **Nächste Form vorher zeigen:** Der Zähler `shiftctr` zeigt neben `n/L` das Symbol der nächsten Form (Wolf/Bär/Schlange/Falke). Tooltip ergänzt: „Next form: Bear.“ So kann das Team sich auf Bär (Burst sparen) oder Schlange (Cleanse bereithalten) einstellen.
2. **Verwandlungs-Fenster:** Direkt nach der Verwandlung bekommt Morrgan 1 Runde `shifting` (flag, Unremovable): nimmt 20 % mehr Schaden. Belohnt Teams, die den Unterbrechungs-Zeitpunkt bewusst steuern (z. B. letzte Karte vor der Grenze ist ein starker Angriff, dann wird ausgelöst).
   - Tooltip EN: „Shifting: still changing shape. Takes 20% more damage until its next turn.“
   - Symbol: Tierpfote, halb in Blätter zerfallend, orange-grün. Kein Debuff, keine DBF-Animation nötig; kurzer Blatt-Wirbel beim Anlegen.
3. **Stärkezuwachs deckeln:** „Each transform is stronger“ auf max. 4 Stufen begrenzen (heute offen?), damit lange 4-Helden-Kämpfe nicht ausufern. ⚠ Bitte beim Umsetzen prüfen, wie die Steigerung heute genau gerechnet wird.
**Gegenspiel:** Karten-Zählung planen, Form vorhersehen, Shifting-Runde für Burst.
**Koop:** Grenze `shiftLimit()` skaliert bereits mit Heldenzahl, bleibt. Relay/Radius-Karten, die Karten erzeugen (Spark Arrows, Spirit Cards), zählen mit: ⚠ Stormweaver kann das Limit allein sehr schnell füllen. Vorschlag: erzeugte 0-Kosten-Token zählen nur halb (aufrunden pro Zug).
**Artwork:** unverändert; optional die Form-Vorschau als kleines leuchtendes Tier-Glyphe-Symbol über dem Zähler.

## Malgrath, the Hollow King → neue Identität „Der Hohle König gibt Befehle“
**Biom:** The Eternal Night **Rolle:** Boss, Regel-Setzer
**VORHER:** 130 HP (+15 % Schaden/Block), 3 Phasen (66,7 % / 33,3 %). P1: Sovereign's Edge F15, Dread Command 10 + Brittle 1, Iron Will Block 20 + Str 2 + Cleanse. P2 (Wrath, +3 Str, 2 Shadow Imps): Call the Shadows, Hellfire A6×2 Burn 2, Molten Cleave Pierce 15. P3 (Desperation, Block 30, Lifesteal): Gathering Doom Block 25 + Str 3 → Cataclysm A19. Problem: generischer „Ritter mit Phasen“, nichts, was nur er macht.
**NACHHER – Gimmick „Royal Decree“:** Malgrath ist eine leere Rüstung, die von einer verfluchten Krone bewegt wird. Er spielt nicht nur gegen die Helden, er **erlässt Gesetze**. Zu Beginn jeder Heldenrunde verkündet er ein **Dekret** (Schriftrolle über dem Kopf, eigenes Symbol neben der Absicht). Jeder Held entscheidet selbst: gehorchen (sicher, aber eingeschränkt) oder widersetzen (frei, aber Condemned).

**Dekrete** (rotieren, nie zweimal dasselbe hintereinander):
| Dekret | Regel für diese Heldenrunde | ab Phase |
|---|---|---|
| Decree of Silence | Play no Skills. | 1 |
| Decree of Steel | Play no Block cards. | 1 |
| Decree of Fealty | Attack only the Hollow King. (Angriffe auf Imps = Widerstand) | 2 |
| Decree of Haste | Play at least 3 cards. | 2 |

**Neue Status:**
- `decree` (auf Malgrath, Unremovable, flag): Tooltip EN: „Royal Decree: Decree of Silence. Heroes who play a Skill this turn become Condemned.“ (Text je Dekret). Symbol: rote Schriftrolle mit Kronensiegel, Siegelfarbe je Dekret.
- `condemned` (Helden-Debuff, Unremovable, stapelt, kein Ablauf): +1 Stapel pro Held und Runde beim ersten Verstoß. Tooltip EN: „Condemned N: defied the Hollow King. His Royal Execution hits the hero N times.“ Symbol: zerbrochenes Siegel, rot. Animation (Regel 12): Siegelwachs-Tropfen fällt auf den Helden, kurzer roter Ketten-Ring schließt sich um ihn; Klang: dumpfer Siegelstempel + leises Kettenklirren. `DBF_COL` #c8283a.
- Gehorsam wird belohnt: Helden mit 0 Condemned bekommen bei der Execution nichts.

**Absichten-Zyklus**
- **Phase 1 „The Court“** (Zyklus 3): Sovereign's Edge F14 → Dread Command 9 + Brittle 1 → **Royal Execution**: trifft jeden Condemned-Helden einmal pro Stapel mit 6 (Einzelziel-Treffer, Taunt lenkt NICHT um, Block wirkt), danach alle Condemned auf 0. Hat niemand Condemned: „The court is silent“: Block 20 + Str 1.
- **Phase 2 „Wrath“** (wie heute: +3 Str, 2 Shadow Imps, die Imps heißen jetzt **Heralds of the Crown**): Während mindestens ein Herald lebt, gelten **zwei** Dekrete gleichzeitig. Zyklus 3: Hellfire A6×2 Burn 2 → Molten Cleave Pierce 15 → Royal Execution (8 pro Stapel). Call the Shadows nur, wenn < 2 Heralds.
- **Phase 3 „The Crown Cracks“** (Block 30, Lifesteal wie heute): Dekrete enden, die Krone zerspringt sichtbar. Gathering Doom (Block 25, Str 3) → **Cataclysm** A16 **+3 pro Condemned-Stapel im ganzen Team** (alte Schuld wird hier abgerechnet; Condemned wird beim Phasenwechsel NICHT gelöscht).
**Gegenspiel:** gehorchen, wenn die Hand es zulässt; gezielt einen Helden widersetzen lassen, der die Execution aushält (viel Block). In P2 Heralds töten (aber Decree of Fealty verbietet genau das, Kern-Dilemma). In P3 wird ehrliches Spiel vorher belohnt.
**Werte/Skalierung:** Execution-Schaden pro Stapel ×1,45 × mult × PARTY_DMG (Einzelziel). Mit 4 Helden mehr Widerstands-Chancen, aber auch jeder Held nur sich selbst verantwortlich: koop-neutral. Solo: ⚠ Decree of Silence kann einem Skill-lastigen Solo-Deck den Zug nehmen; bei 1 Held nur jede 2. Runde ein Dekret.
**Wechselwirkungen:** Taunt (lenkt Execution nicht um, steht im Tooltip), Cover (Deadeye feuert vor der Execution normal), Relay/Radius: Karten, die anderen Helden etwas geben, zählen nur für den spielenden Helden als „gespielt“. Servants (Eldritch): Servant-Aktionen sind keine gespielten Karten, also kein Verstoß. Spark Arrows: erzeugte Attack-Token zählen als gespielte Karten (Decree of Haste leichter, Fealty: zufälliges Ziel auf einen Herald = Verstoß ⚠ → Vorschlag: zufällige Treffer zählen nie als Verstoß).
**Artwork:** Leere, dunkle Plattenrüstung (Schwarzblau, kräftiges Violett-Innenleuchten), kein Kopf, nur eine schwebende goldene Krone mit rotem Kern über dem leeren Halsring. Rechte Hand Zepter-Schwert, linke Hand hält die entrollte Dekret-Schriftrolle (wechselt Siegelfarbe). Phase 3: Krone mit leuchtendem Sprung, Rüstungsteile schweben leicht getrennt. Flach, dunkle Kontur, dezenter Glanz auf Krone und Schulterplatten.

## Vaelor, the Aegis Colossus → „Der Bruch muss verdient werden“
**Biom:** The Shattered Peaks **Rolle:** Boss, Lade-Angriff mit Schutzschild
**VORHER:** 140 HP, Kette bei 50 %. Zyklus 3: Raise Aegis (Aegis 19/25 unter 50 %, Angriff 8, halber Self-Cleanse) → Annihilation Beam Pierce 28/35 (nur solange Aegis) → Shield Bash F10×2 Brittle 1. Gebrochen: „Staggered“, Strahl fällt aus, Vulnerable 2. Problem: Aegis ist ein einziger Pool, der in einer Heldenrunde fast immer fällt; der Strahl feuert praktisch nie.
**NACHHER – Gimmick „Layered Aegis + Charging Beam“:**
- **Aegis in Schichten:** Raise Aegis erzeugt **3 Schichten** (unter 50 %: 4). Jede Schicht hat eigene Punkte (Basis 9, skaliert wie heute die Aegis). **Ein Treffer kann höchstens eine Schicht brechen**; Überschaden verfällt. Poison/Burn-Ticks zählen je als ein Treffer (treffen weiter zuerst die Aegis).
- **Laden über 2 Züge:** Zyklus 4 statt 3: Raise Aegis (Angriff 8, Self-Cleanse halb) → **Charging (1/2)**: Block 0, stellt **1 gebrochene Schicht** wieder her (nicht, wenn alle gebrochen sind) → **Annihilation Beam** Pierce 26 (unter 50 %: 32), nur solange mindestens 1 Schicht hält. Feuert er, zusätzlich: jede noch stehende Schicht +4 Schaden. → Shield Bash F10×2 Brittle 1.
- **Echter Bruch:** Alle Schichten gebrochen → **Staggered** wie heute, aber stärker: Vulnerable 2 **und** verliert seinen nächsten Zug (Shield Bash fällt aus), Kette auf der Leiste blinkt.
**Neue/geänderte Status:**
- `aegis` (Unremovable, vorhanden) zeigt jetzt Schichten: Symbol mit kleinen Segmenten (3–4 Ringteile um das Schildsymbol), Zahl = Punkte der aktuellen Schicht. Tooltip EN: „Aegis: N layers left, this layer absorbs X more damage. A single hit breaks at most one layer. Break them all before the Annihilation Beam fires!“
- `charging` (Unremovable, flag): Tooltip EN: „Charging: the Annihilation Beam fires next turn. Every layer still standing adds 4 damage.“ Symbol: Auge-Kristall mit wachsender Lichtsäule; Animation: Kristall im Brustkern lädt in 2 Stufen (Lichtringe ziehen sich zusammen).
**Gegenspiel:** Mehrfachtreffer, Spark Arrows, Servants, DoT-Ticks brechen Schichten; ein einzelner Riesentreffer reicht nicht mehr. Team muss 2 Heldenrunden lang gezielt Treffer verteilen. Wer es nicht schafft: Block für die ersten beiden Helden (Pierce).
**Werte/Skalierung:** Schicht-Punkte 9 × 1,45 × mult × 1,75 × PARTY_HP (2 Helden Biom 1: ca. 23 pro Schicht, 3 Schichten ≈ 69 statt heute ≈ 48 in einem Pool). Anzahl Schichten fest, Punkte skalieren. ⚠ Solo (PARTY_HP 0,38): ca. 9 pro Schicht, für 1 Held fair, aber der Held braucht 3–4 Treffer pro Zyklus, das ist für Langsam-Decks (2–3 große Karten) knapp → Solo: 2 Schichten (3 unter 50 %).
**Wechselwirkungen:** Taunt bringt nichts gegen Pierce (Absicht zeigt das). Cover-Schuss zählt als Treffer. Mark (Ranger) erhöht Schaden, bricht aber trotzdem nur eine Schicht pro Treffer.
**Artwork:** Steinkoloss in Hellblau-Grau mit großem Rundschild am Arm; die Aegis als 3–4 leuchtende cyanfarbene Ringsegmente vor dem Körper, die einzeln zersplittern. Kristallauge in der Brust, das beim Laden heller wird. Staggered-Pose: kniend, Schild gesenkt.

## Khepri, the Sun Devourer → „Sonnenzyklus“
**Biom:** The Scorching Sands **Rolle:** Boss, Zyklus mit Licht- und Schattenfenstern
**VORHER:** 160 HP, 3 Phasen. P1: Solar Beam Pierce 16, Sun Flare A7 Burn 2, Golden Shell Block 22 Cleanse. P2 (Burrowing Sun, 2 Scarabs): Sand Tomb (Burrow, Scarab, Block 10), Emerge F20, Quicksand A7 Weak 1. P3 (Eclipse +3 Schaden, Lifesteal): Eclipse A11 Burn 2, Devour the Sun F24 Lifesteal. Problem: Fähigkeiten wirken wie „Wüstenboss mit Feuer“, die Sonnenscheibe auf dem Rücken spielt keine Rolle.
**NACHHER – Gimmick „Sun Dial + Radiance“:**
- **Sun Dial** (Unremovable, über dem Boss als kleine Sonnenbahn mit 4 Stationen): jeder ihrer Züge rückt eine Station weiter: **Dawn → Zenith → Dusk → Night**, dann wieder Dawn. Die Absicht passt immer zur Station, also lange vorher lesbar.
- **Radiance** (Unremovable Buff, 0–6): +1 Schaden auf jeden ihrer Angriffe pro Stapel, und ihre Sonnen-Angriffe geben Burn = halbe Radiance (aufgerundet, mind. 1). Sonnenscheibe auf dem Rücken leuchtet in 3 Stufen.
- **Shade (Gegenspiel, global):** Burn aus Sonnen-Angriffen landet nur, wenn der Treffer HP-Schaden macht. Block = Schatten.
- **Night = Fenster:** In der Night-Station versinkt die Sonne hinter ihrem Panzer: Radiance → 0, sie ist `sunless` (nimmt 30 % mehr Schaden bis Dawn).

**Phase 1 „Sunbearer“** (Zyklus 4):
- Dawn – **Rising Sun:** Block 12, Radiance +2.
- Zenith – **Solar Beam:** Pierce 12 (+Radiance), Burn.
- Dusk – **Sun Flare:** Area 6 (+Radiance), Burn.
- Night – **Sunset:** Angriff 8 auf den vordersten Helden, danach Sunless.
**Phase 2 „The Rolling Sun“** (bei 2/3, wie heute 2 Scarabs, jetzt **Sun-Rollers**, eigenes Symbol: Scarab rollt kleine Sonnenkugel): Zyklus bleibt. Bei Dawn: Radiance +1 **pro lebendem Sun-Roller** statt +2. Bei Night gräbt sie sich ein (Intangible) statt Sunless; dafür sind die Sun-Rollers in dieser Runde `sunless`. Dawn danach: **Emerge** F18 (+Radiance) statt Rising Sun-Block. → Gegenspiel: Roller töten = Sonne aushungern.
**Phase 3 „Eclipse“** (bei 1/3, heute schon Status `eclipse`): Die Sonnenscheibe wird schwarz, Sun Dial bleibt auf **Eclipse** stehen. Restliche Radiance wird zu Eclipse-Stapeln (mind. 2, Unremovable, vorhanden). Lifesteal wie heute. Countdown `corona` 3 → **Devour the Sun**: Area 12 + Lifesteal (heilt nur aus HP-Schaden, Block schützt also auch ihre Heilung). Zwischen den Devours abwechselnd Umbral Bite F14 Lifesteal und Black Corona A6.
**Neue Status:**
- `sundial` (Boss, flag, Unremovable): Tooltip EN: „Sun Dial: Dawn, Zenith, Dusk, Night. Khepri moves one step every turn. At Night the sun sets and Khepri is Sunless.“ Symbol: Halbkreis-Bahn mit Sonnenpunkt an aktueller Position.
- `radiance` (Boss, Zahl, Unremovable): Tooltip EN: „Radiance N: Khepri's attacks deal +N damage. Her sun attacks inflict Burn, but only on heroes who lose HP.“ Symbol: Sonnenscheibe mit N Strahlen. Animation beim Zuwachs: Scheibe pulsiert gold.
- `sunless` (flag): Tooltip EN: „Sunless: takes 30% more damage until the sun rises again.“ Symbol: graue Scheibe mit Mondsichel.
- `corona` (Boss, Zahl, Unremovable): Tooltip EN: „Corona N: Devour the Sun in N turns.“ Symbol: schwarze Scheibe mit Feuerring.
**Werte/Skalierung:** Radiance-Bonus wird wie Strength vor ×1,45 addiert (also effektiv +1,45 pro Stapel), Cap 6. Sun-Rollers: 2 (3–4 Helden: 3, Platzgrenze 5 beachten). ⚠ Zenith-Pierce bei 6 Radiance: (12+6)×1,45 ≈ 26 auf 2 Helden in Biom 1, später deutlich mehr. Prüfen gegen Ziel „Boss ist knapp schaffbar“.
**Wechselwirkungen:** Block-Weitergabe (Relay, Cover, Block-für-alle) ist Hauptgegenspiel, Templar/Thornwarden glänzt. Burn-Decks: Scorching-Sun-Affix gibt allen Burn, das Shade-Prinzip hilft dort nicht (Affix ≠ Sonnen-Angriff), Tooltip klar halten. Celestial-Heilung bleibt normal.
**Artwork:** Riesiger Skarabäus (Gold, Lapis-Blau, Türkis-Akzente, dunkle Kontur), hält mit den Vorderbeinen eine große Sonnenscheibe über dem Rücken. Scheibe leuchtet in 3 Radiance-Stufen (Strahlenkranz wächst). Night: Scheibe sinkt hinter den Panzer, Panzer glänzt matt. Eclipse: Scheibe schwarz mit orangem Korona-Ring, Augen rot. Sun Dial als kleine Bahn über dem Kopf.

---

# Elites

## Der Wütende Wald (The Raging Woods)

### Elder Thornwood → „Growth Rings“
**Rolle:** Tank/Bruiser
**VORHER:** 105 HP, Thorns 3. Zyklus: Root Smash F16 → Thorn Barrage A6 → Barkskin Block 18 + Thorns +1 (unbegrenzt). Gimmick = „noch mehr Thorns“, kaum anders als Bramble Golem und Cactus Warlord.
**NACHHER:** Der alte Baum wächst sichtbar Jahresringe. Thorns 2 fest, dazu **Growth Rings** (Start 1, max 3): jeder Ring +1 Thorns und +3 Schaden auf Root Smash.
- Zyklus 3: **Root Smash** F14 (+3 pro Ring) → **Thorn Barrage** A5 → **Barkskin** Block 16, +1 Ring.
- **Gegenspiel „Kindling“:** Tickt Burn auf ihm, verliert er 1 Ring (max. 1 pro Runde). **„Woodcutter“:** ein einzelner Treffer von mind. 10 % seiner max HP schält 1 Ring ab (max. 1 pro Heldenzug).
**Neuer Status** `growthRing` (Zahl, Unremovable): Tooltip EN: „Growth Rings N: +N Thorns, Root Smash deals +3N damage. A Burn tick or a single hit of X+ damage strips one ring.“ (X live berechnet). Symbol: Baumscheibe mit N Ringen, bernsteinfarben. Beim Abschälen: Rindenspäne-Partikel, kurzes Holzknacken (kein Schwebetext).
**Skalierung:** X = 10 % max HP (skaliert mit Team). Ringe fest.
⚠ 3 Ringe: Root Smash (14+9)×1,45 ≈ 33 Front im 1. Biom, bei 4 Helden ×1,42 ≈ 47. Hart, aber 2 Züge Vorwarnung. Ggf. +2 statt +3 pro Ring.
**Wechselwirkungen:** Thorns bestraft Spark Arrows und Servants leicht weiter (Thorns nur 2). Pyro/Burn-Decks haben ein klares Werkzeug.
**Artwork:** Alter knorriger Baum (Dunkelbraun, Moosgrün), auf der Brust eine abgesägte Stelle, die die Jahresringe zeigt und je Ring bernsteinfarben glüht; Dornenkranz am Kopf wird mit Ringen dichter. Brennend: kleine Glutpunkte an der Rinde.

### Bloodbloom Queen → „Bloodroot“
**Rolle:** Beschwörer/Heiler
**VORHER:** 92 HP. Royal Seedling (Sprout, Block 8), Royal Nectar heilt alle 10, Purifying Pollen (Cleanse), Pollen Burst Splash 9 Poison 2, Petal Storm A5. Gimmick generisch (heilen + beschwören).
**NACHHER:** Die Königin schlägt Wurzeln in einen Helden und trinkt sein Blut. Royal Nectar und Purifying Pollen entfallen; ihre Heilung hängt jetzt am Spielverhalten der Helden.
- Zyklus 4: **Bloodroot** (Block 8, wurzelt den Helden mit den meisten HP) → **Pollen Burst** Splash 9 Poison 2, Hauptziel = verwurzelter Held → **Royal Seedling** (Sprout, Block 8; wenn kein Platz: Petal Storm) → **Petal Storm** A5.
**Neuer Status** `bloodroot` (Helden-Debuff, Dauer 3 Züge, **reinigbar**): Tooltip EN: „Bloodroot: whenever the hero loses HP, the Bloodbloom Queen heals half of it.“ Symbol: rote Wurzel mit Blütenknospe. Animation (Regel 12): rote Wurzeln wachsen vom Boden an den Beinen des Helden hoch, ein Blütenblatt fällt; Klang: nasses Knarren. `DBF_COL` #c8203a. Heilung an der Königin als normaler grüner Heil-Schwebetext.
**Gegenspiel:** Block auf den verwurzelten Helden (kein HP-Verlust = keine Heilung), Cleanse, Taunt/Cover lenken Einzeltreffer weg. Poison-Ticks auf dem verwurzelten Helden heilen sie auch: Cleanse lohnt doppelt.
**Skalierung:** Solo ⚠: immer derselbe Held → 35 % statt 50 %. Bei 3–4 Helden 50 %.
**Wechselwirkungen:** Thornwarden-Tank zieht Treffer per Taunt weg; Relay/Block-für-Verbündete stark; Celestial-Heilung auf den Helden heilt nicht die Königin (nur HP-Verlust zählt).
**Artwork:** Große blutrote Blüte als Körper, Krone aus goldenen Staubgefäßen, Zepter; aus ihrem Fuß laufen dunkelrote Wurzelstränge über den Boden Richtung Helden (beim aktiven Bloodroot pulsieren sie zum Ziel).

### Briarblade Twins → „Entwined“
**Rolle:** Duo (2×52 HP)
**VORHER:** Bond: fällt einer, bekommt der andere +5 Str und heilt 30 %. Briarblade: Pierce 10 → F13 → Block 10 + Str 1. Thornblade: A5 → Back 11 → 7 + Poison 2. Problem: einfach erst einen, dann den anderen töten.
**NACHHER:** Die Zwillinge sind durch eine Ranke verbunden. Fällt einer, während der andere steht, wird er zum **Vine Seed** und wächst nach 2 Gegnerzügen mit 50 % HP nach. Beide innerhalb des Fensters töten beendet den Kampf. Der Überlebende bekommt **Grief** +2 Str, solange der Partner Samen ist (statt +5 Str und Heilung).
- Zyklen unverändert.
**Neue Status:**
- `entwined` (beide, flag, Unremovable): Tooltip EN: „Entwined: if one twin falls while the other still stands, it regrows from a seed after 2 turns with half HP. Defeat both to end it.“ Symbol: zwei verschlungene Ranken.
- `vineSeed` (Samen, Zahl, Unremovable): Tooltip EN: „Vine Seed N: regrows in N turns.“ Technisch über vorhandenes `regrow`/`regrowIn`.
**Gegenspiel:** Schaden gleichmäßig verteilen, AoE, gezielter Doppel-Kill. Koop: zwei Helden nehmen je einen Zwilling.
**Skalierung:** Fenster 2 Züge, Solo 3 Züge ⚠ (Solo hat weniger Schaden pro Runde).
**Artwork:** Zwei Ranken-Duellanten (grün/rotbraun), zwischen ihren Handgelenken spannt sich eine leuchtend grüne Ranke über das Feld (Linie folgt den Positionen). Samen: Dornenkapsel mit Blattzähler.

### Bramble Golem → „Bramble Grip“
**Rolle:** Tank
**VORHER:** 96 HP, Thorns 2. Thorn Hug F14 + Taunt, Bramble Burst Splash 8, Regrowth (Heal 12, Block 8, Cleanse) oder Bark Bash. Zu nah am Elder Thornwood.
**NACHHER:** Thorns entfällt. Der Golem packt den vordersten Helden; das Team muss ihn befreien.
- Zyklus 3: **Thorn Hug** F10 + Taunt, packt das Ziel (Gripped) → **Bramble Burst** Splash 8 → **Crush**: hält er noch einen Helden: F16 auf den Gepackten; sonst **Regrowth** (Heal 12, Block 8, Cleanse).
- Solange Gripped: Gepackter nimmt zu Beginn jedes Gegnerzugs 4 Schaden.
- **Befreien:** Der Golem muss insgesamt X Schaden nehmen (Schwelle über Status am Golem), dann lässt er los und wird Vulnerable 1.
**Neue Status:**
- `bGrip` (Golem, Zahl, Unremovable): Tooltip EN: „Bramble Grip N: holds a hero. N more damage breaks the grip and leaves the Bramble Golem Vulnerable.“ Symbol: Dornenfaust.
- `gripped` (Helden-Debuff, Unremovable, endet mit dem Griff): Tooltip EN: „Gripped: held by the Bramble Golem. Takes 4 damage at the start of each enemy turn.“ Animation: Dornenranken schnüren sich um den Helden, ziehen kurz an; Klang: Knarzen + Dornenkratzen. `DBF_COL` #5a8a2a.
**Skalierung:** X = 15 % max HP des Golems. 4 Schaden ×1,45 × mult.
**Gegenspiel:** Rettungsaktion im Team; Solo befreit sich der Held selbst. Taunt-Helden werden gezielt gepackt (gut, sie halten es aus).
**Artwork:** Wandelnder Dornbusch (Dunkelgrün, Ocker-Dornen), überlange rechte Arm-Ranke als Greif-„Hand“; beim Griff hält sie sichtbar einen Rankenkokon. Bruch: Ranke reißt, Splitter.

## Die Ewige Nacht (The Eternal Night)

### Vampire Lord → „Blood Chalice“
**Rolle:** Bruiser/Sauger
**VORHER:** 88 HP, Lebensraub auf allen Schaden. Drain Bite 13, Blood Feast A4×3, Bat Swarm (Block 10, Vampire Bat).
**NACHHER:** Lebensraub heilt nicht mehr sofort, sondern füllt einen **Kelch**. Alle 4 Züge trinkt er.
- Zyklus 4: **Drain Bite** 13 → **Blood Feast** A4×3 → **Bat Swarm** (Block 10, Bat; Fledermaus-Treffer füllen ebenfalls den Kelch) → **Drink Deep**: heilt den Kelchinhalt, Block 10; ab 20 getrunkenen Punkten zusätzlich +1 Str.
- **Spill:** Ein einzelner Treffer von mind. 10 % seiner max HP verschüttet die Hälfte des Kelchs.
**Neuer Status** `chalice` (Zahl, Unremovable, max 40 % max HP): Tooltip EN: „Blood Chalice N: stores the blood it drains. Drink Deep heals the Vampire Lord by N. A single hit of X+ damage spills half.“ Symbol: Kelch mit Füllstand. Verschütten: Kelch kippt, rote Spritzer (Partikel, kein Text).
**Gegenspiel:** Block (nur HP-Schaden füllt), große Treffer zum Verschütten, Fledermäuse töten.
**Skalierung:** X = 10 % max HP. Blood-Moon-Affix: dessen Heilung fließt ebenfalls in den Kelch statt sofort (sonst doppelt).
**Artwork:** Hagerer Vampir in Dunkelrot/Schwarz mit hohem Kragen, hält einen goldenen Kelch, dessen rote Füllung in 3 Stufen sichtbar steigt; Fledermausflügel-Umhang.

### Lich King → „Phylactery“
**Rolle:** Fluch-Magier
**VORHER:** 90 HP. Curse of Ages (Block 9, 2 Hex-Karten), Soul Burst Splash 11, Frost Nova A7 Weak 1.
**NACHHER:** Zum Kampfbeginn steht hinter ihm ein **Phylactery** (Objekt-Einheit, 30 Basis-HP, Armored 4, keine Aktionen). Solange es steht, kann der Lich nicht sterben: bei 0 HP wird er **Hollow** (1 Runde Intangible), danach steht er mit 30 % HP wieder auf.
- Zerbricht das Phylactery: Lich verliert den Schutz, wird Vulnerable 2, **alle von ihm erzeugten Hex-Karten verschwinden aus allen Decks** („The curse lifts“, großer Moment).
- Zyklus wie bisher.
**Neue Status:**
- `phylactery` (Objekt, flag, Unremovable): Tooltip EN: „Phylactery: holds the Lich King's soul. While it stands, he rises again. Breaking it lifts his curses.“ Symbol: Seelengefäß mit grüner Flamme.
- `undying` (Lich, flag, Unremovable): Tooltip EN: „Undying: rises again with 30% HP while the Phylactery stands.“
**Gegenspiel:** Zielpriorität: viele Treffer gegen Armor sind schwach, also große Einzeltreffer aufs Gefäß; oder den Lich zweimal niederringen und Hex aushalten. Hex-Last bestraft Warten.
**Skalierung:** Phylactery-HP wie Gegner-HP skaliert (×1,75 × PARTY_HP × mult). ⚠ Aufstehen unbegrenzt, solange das Gefäß steht; falls Teams es ignorieren, wird der Kampf zäh, das ist Absicht.
**Artwork:** Skelettkönig in eisblau/violett, zerfranster Mantel, Krone mit Frostzacken. Phylactery: kleiner Steinsockel mit grünem Seelengefäß, dünner Seelenfaden zum Lich.

### Necromancer → „Bone Ward“
**Rolle:** Beschwörer
**VORHER:** 84 HP, Diener fliehen bei Tod. Raise Dead (Bones, Block 8), Unholy Renewal (Cleanse), Dark Mending 7 + heilt alle 10, Soul Drain Splash 7 Weak 1.
**NACHHER:** Die Knochen schützen ihn: Solange mind. ein Raised Bones steht, geht **die Hälfte jedes Treffers** auf den Necromancer an seine Bones (vorderster zuerst).
- Zyklus: Raise Dead, wenn < 2 Bones (3–4 Helden: < 3); sonst abwechselnd Dark Mending und Soul Drain.
**Neuer Status** `boneWard` (flag, Unremovable): Tooltip EN: „Bone Ward: while Raised Bones stand, half of every hit on the Necromancer strikes his Bones instead.“ Symbol: Totenschädel mit Schildrand. Animation: kurzer grüner Kettenstrich vom Necromancer zum getroffenen Skelett, Knochensplitter.
**Gegenspiel:** Dilemma: erst Bones töten (er ruft neu) oder ihn direkt mit doppeltem Aufwand (dann fliehen alle). AoE doppelt gut, Poison/Burn-Ticks umgehen den Ward ganz.
**Artwork:** Robe in Schwarz/Giftgrün, Knochenstab; um ihn kreisen Knochensplitter; grüne Fäden verbinden ihn mit jedem Skelett.

### Phantom Duelist → „En Garde“
**Rolle:** Assassine
**VORHER:** 80 HP, jede 2. Runde Intangible. Intangible: Lunge Pierce 15 / Flurry 5×3; sonst Riposte Back 7 + Block 12.
**NACHHER:** Phasing bleibt, bekommt Regeln für beide Seiten:
- **Phantom-Runde (Intangible):** `enGarde`: jeder Treffer gegen ihn wird mit 3 Schaden an den Angreifer beantwortet (max. 3 Konter pro Heldenzug).
- **Feste Runde:** `exposed`: nimmt 25 % mehr Schaden. Zu Beginn seines festen Zugs **fordert** er den Helden heraus, der ihn in der letzten Runde am meisten getroffen hat: `challenged`, seine nächste Attacke zielt auf diesen Helden (Taunt geht weiter vor).
- Zyklus wie bisher.
**Neue Status:**
- `enGarde` (flag, Unremovable): „En Garde: every hit against the Phantom Duelist is answered with 3 damage to the attacker.“ Symbol: gekreuzte Rapiere.
- `exposed` (flag, Unremovable): „Exposed: takes 25% more damage.“ Symbol: Rapier mit Riss.
- `challenged` (Helden-Debuff, endet nach seinem Angriff): „Challenged: the Phantom Duelist's next attack targets the hero.“ Animation: Handschuh-Schlag (weißer Wisch) + Rapier-Salut-Glanz; Klang: Klingenklirren. `DBF_COL` #8ad8ff.
**Gegenspiel:** Burst in festen Runden, in Phantom-Runden blocken statt angreifen. Taunt schützt den Herausgeforderten.
⚠ Spark Arrows / Multi-Hit in Phantom-Runden teuer; Konter-Cap verhindert Selbst-KO.
**Artwork:** Halbtransparenter Fechter (Mondblau, silberne Klinge), in Phantom-Runden Körper leicht durchscheinend mit Nebelschweif; fest: kräftige Farben, Riss im Brustpanzer leuchtet.

## Die Zersplitterten Gipfel (The Shattered Peaks)

### Iron Juggernaut → „Boiler Pressure“
**Rolle:** Front-Brecher
**VORHER:** 110 HP. Steamroll F18 → Grind 7 + Block 14 → Piston Punch Pierce 10 Brittle 1.
**NACHHER:** Kessel-Druck baut sich auf, entlädt sich, dann muss er ablassen.
- Zyklus 5: **Grind** 7 + Block 14 → **Piston Punch** Pierce 10 Brittle 1 → **Steamroll** F18 → **Full Steam!** Pierce 18 (trifft die vorderen 2 Helden) → **Venting**: kein Angriff, Block 0, `overheated` (Vulnerable 2), Druck 0.
- **Pressure** +1 pro Zug (0–3), jeder Punkt +3 Schaden auf Angriffe.
- **Gegenspiel Ice:** jeder Ice-Stapel auf ihm senkt den Druck um 1; Frozen verschiebt den ganzen Zyklus. Venting = großes Burst-Fenster.
**Neue Status:**
- `pressure` (Zahl, Unremovable): „Pressure N: attacks deal +3N damage. At 3 the boiler blows: Full Steam, then it must vent. Ice cools it down.“ Symbol: Manometer, Nadel nach N.
- `overheated` (flag): „Overheated: venting steam, takes no action and is Vulnerable.“ Animation: große Dampfwolke.
⚠ Full Steam: (18+9)×1,45 ≈ 39 pro Ziel im 1. Biom. Zwei Züge Vorwarnung, Block ist Pflicht.
**Artwork:** Zwergische Kriegsmaschine (Eisen, Messing, Kupfernieten), großes Manometer auf der Brust, Kamin auf dem Rücken mit wachsender Dampfwolke, bei 3 Druck glühen die Nähte rot.

### Granite Titan → „Stone Plates“
**Rolle:** Tank
**VORHER:** 118 HP, Armor 3. Earthquake A7 → Titan Fist F16 → Stone Skin Block 16 + Bulwark 30 %.
**NACHHER:** Rüstung als Platten, die man abschlagen kann.
- Start 4 **Stone Plates** = Armored 4. Ein einzelner Treffer von mind. X Schaden (vor Rüstung) bricht eine Platte. Bei 0 Platten: `crumbling` (+25 % Schaden genommen).
- Titan Fist +2 Schaden pro Platte („weight of the mountain“).
- Stone Skin: Block 16, **+1 Platte** (statt Bulwark).
**Neuer Status** `stonePlates` (Zahl, Unremovable): „Stone Plates N: every hit deals N less damage. A single hit of X+ damage cracks a plate.“ Symbol: Steinplatte mit Riss. Bruch: Platte fällt sichtbar ab, Steinpartikel.
**Skalierung:** X = 12 × Biom-Faktor (Heldenschaden skaliert nicht mit Teamgröße, daher feste Zahl). ⚠ Multi-Hit-Decks leiden doppelt (Armor + kein Bruch): Gegenpol zum Rune-Shaman im selben Biom.
**Artwork:** Riesiger Steingolem (Grau, Orange-Glutfugen), 4 separate Platten auf Schultern/Brust; jede fehlende Platte zeigt glühendes Inneres.

### Dwarf Thane → „Shield Wall“
**Rolle:** Anführer hinter der Linie
**VORHER:** 96 HP. War Horn (Pebble Golem + alle Str 1), Shield Throw Pierce 11 + Block alle 6, Hammerfall F15.
**NACHHER:** Steht ein Verbündeter vor ihm, nimmt er von Einzeltreffern 50 % weniger Schaden. AoE, Zufallstreffer und DoT-Ticks ignorieren die Wand.
- Zyklus wie bisher; War Horn ruft 1 Pebble (3–4 Helden: 2).
- Wand gebrochen (niemand vorne): einmalig `lastStand` +2 Str.
**Neuer Status** `shieldWall` (flag, Unremovable): „Shield Wall: while an ally stands in front of the Dwarf Thane, single-target hits deal 50% less damage to him. Area and random hits ignore it.“ Symbol: Turmschild mit Rune. Animation: Runenlinie vom Schild zu den Golems.
**Gegenspiel:** Front aufräumen oder mit AoE/Spark Arrows/DoT durchziehen.
**Artwork:** Zwergenfürst (Rotbart, Goldkrone, Hammer, Turmschild), Schild mit leuchtender Rune; Kriegshorn am Gürtel.

### Storm Rune-Shaman → „Storm Runes“
**Rolle:** Lade-Magier
**VORHER:** 86 HP. Gather Storm (1/2): 6 + Block 10 + Str 1 → Static Charge (2/2): Pierce 8 Brittle 1 + Block alle 4 → Lightning Storm A6×4.
**NACHHER:** Ladung sichtbar als Runensteine; das Team kann sie erden.
- Gather Storm +2 Runen, Static Charge +1 Rune.
- **Lightning Storm:** Runen + 1 Blitze, je 6 auf zufällige Helden; danach 0 Runen.
- **Erden:** je Y Treffer, die er in einer Runde nimmt, verliert er eine Rune.
**Neuer Status** `stormRunes` (Zahl, Unremovable, max 4): „Storm Runes N: Lightning Storm strikes N+1 times. Every Y hits the Storm Rune-Shaman takes in a round ground one rune.“ Symbol: Runenstein mit Blitz. Erdung: Rune fällt, Funken.
**Skalierung:** Y = 2 + Heldenzahl. Multi-Hit/Spark Arrows/Servants glänzen.
**Artwork:** Zwergenschamane (Blau, Weiß-Bart, Stab mit Kugel), Runensteine kreisen um den Stab und leuchten nacheinander auf.

## Die Sengende Wüste (The Scorching Sands)

### Colossal Sandworm → „Tremor“
**Rolle:** Front-Fresser
**VORHER:** 112 HP. Burrow (Block 10, Intangible) → Emerge & Devour F17 Lebensraub → Sand Quake A9.
**NACHHER:** Beim Eingraben markiert er einen Helden (`tremor`). Emerge & Devour zielt auf diesen Helden (Taunt übernimmt). Wird der Biss komplett geblockt, **würgt** er: `choking`, setzt nächsten Zug aus, Vulnerable 2.
**Neue Status:**
- `tremor` (Helden-Marker, endet nach dem Biss): „Tremor: the Colossal Sandworm bursts out under the hero next turn. Block the whole bite to make it choke.“ Animation: Sandring pulsiert unter dem Helden; Klang: Grollen. `DBF_COL` #d8b060.
- `choking` (flag): „Choking: skips its next turn.“
**Gegenspiel:** Block auf den markierten Helden (Block-für-Verbündete, Relay), Taunt.
**Artwork:** Riesiger Sandwurm (Ocker, Rostrot), runder Zahnmaul-Ring; Würgen: Schild steckt im Maul.

### Scarab Queen → „Egg Clutch“
**Rolle:** Brut-Beschwörer
**VORHER:** 94 HP. Hatch Brood (Block 10 + Scarab), Acid Spray Splash 9 Poison 2, Royal Mandible 8 + Block 14 + alle Str 1.
**NACHHER:** Sie legt **2 Eier** (je 6 Basis-HP, keine Aktion), die nach 2 Zügen schlüpfen. Lebt die Königin beim Schlüpfen, schlüpft ein Royal Scarab (+1 Str). Stirbt sie, zerfallen die Eier.
**Neuer Status** `scarabEgg` (Zahl, Unremovable): „Scarab Egg N: hatches into a Scarab in N turns.“ Symbol: goldenes Ei mit Riss. Risse werden pro Zug mehr.
**Gegenspiel:** AoE, Spark Arrows, kleine Treffer räumen Eier ab.
**Artwork:** Gekrönter Käfer (Türkis-Gold), Hinterleib als Eiersack; Eier golden mit pulsierenden Adern.

### Cactus Warlord → „Bristling“
**Rolle:** Dornen-Krieger
**VORHER:** 104 HP, Thorns 3. Whirling Scimitars A6 → Spine Lance Pierce 12 → Desert Fury F7×2.
**NACHHER:** Thorns startet bei 2, **jeder Treffer gegen ihn +1 Thorns** (max 8). Whirling Scimitars verschießt alle Stacheln: A4 + 1 pro Thorn über 2, danach Thorns 2.
**Neuer Status** `bristling` (flag, Unremovable): „Bristling: every hit against the Cactus Warlord grows 1 Thorns (max 8). Whirling Scimitars sheds them as extra damage.“ Symbol: Kaktus mit gesträubten Stacheln.
**Gegenspiel:** Wenige große Treffer, Block vor dem Volley (Absicht zeigt live den Schaden).
⚠ 4 Helden: max 8 schnell erreicht, Volley A10 × 1,45 ≈ 15 auf jeden.
**Artwork:** Kaktuskrieger (Grün, Sand, rote Blüte als Krone), Stacheln in 3 Stufen dichter; zwei Krummsäbel.

### Mirage Djinn → „Mirages“
**Rolle:** Täuscher
**VORHER:** 84 HP, jede 2. Runde Intangible. Sandstorm Curse Splash 10 Weak 1 Brittle 1 Block 6; Intangible: Mirage Strike Back 18 / Sand Blast A6×2. Zu nah am Phantom Duelist.
**NACHHER:** Phasing entfällt. Zum Start und jeden 3. Zug **Shimmer**: erzeugt Mirages (1 + 1 pro 2 Helden, Platzgrenze 5) und tauscht mit einer den Platz. Mirages haben 1 HP, keine Aktion, und verschwinden bei Treffer (Treffer verpufft, „Illusion!“ als echtes Einmal-Ereignis erlaubt). Erkennung: nur der echte Djinn wirft einen Schatten.
- Mirage Strike Back 18 nur, solange eine Mirage lebt; sonst Sandstorm Curse.
**Neuer Status** `shimmer` (flag, Unremovable): „Shimmer: hides among Mirages. Only the real Djinn casts a shadow.“
**Notiz für den Umsetzer:** Mirages zeigen im Tooltip dieselben Status/Absicht wie der Djinn (sonst verrät der Hover alles).
**Gegenspiel:** AoE, Spark Arrows, Zufallstreffer; aufmerksam auf Schatten achten.
**Artwork:** Blau-goldener Djinn mit Rauchschweif; Mirages flimmern leicht (Hitzeflimmern), kein Schatten.

---

## Offene Fragen
1. Malgrath: sind Karten-Verbote für den Nutzer okay, oder lieber „Bonus fürs Gehorchen“ statt Strafe?
2. Vaelor Solo: 2 Schichten statt 3 einverstanden?
3. Event-Elites (Hollow Crown Demon, Crystal Giant) und Furious Blacksmith mit überarbeiten?
4. Morrgan: erzeugte Token-Karten nur halb zählen?
5. Mirage Djinn: Schatten als einziges Erkennungszeichen fair genug?

## Notiz für den Umsetzer
- Neue Mechaniken als Statussymbole (Regel 11), Helden-Debuffs mit `DBF_FX`/`DBF_COL`/Klang (Regel 12), feste Mechaniken in `LOCKED_BUFFS` (Regel 14).
- Nach Umbau: `tools/gegnerliste.py` neu laufen lassen und Projekt-Dok `into-the-abyss/gegnerliste.md` aktualisieren (Regel 15).
- Sim-Bot (`tools/sim_bot.js`) muss Malgraths Dekrete, Vaelors Schichten und Mirages kennen.
- Neue Statussymbole (growthRing, chalice, pressure, stonePlates, stormRunes, radiance, sundial, corona, decree, condemned …) müssen in die Status-Kachel passen (innen ca. 19×18 px, Regel 11b): mit `tests/stfit_measure.py` prüfen, Korrektur über `ST_FIT` in `ev2/c30/stfit.js`.
- Alle Artwork-Ideen: flach, kräftige Farben, dunkle Kontur, Glanz sehr dezent (Regel 1b), keine großflächigen Glanzlichter auf Krone/Panzer/Sonnenscheibe.
- Bauen nur mit `flock /tmp/build.lock sh -c 'sh tools/build.sh'`, Tests nur auf privater Kopie der game.html.
