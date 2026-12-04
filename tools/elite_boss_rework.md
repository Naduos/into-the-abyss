# Elite- und Boss-Rework (Entwurf)

Stand: 04.12.2026, nur Entwurf, nichts am Spiel geändert. Quelle der VORHER-Werte: `tools/gegnerliste.py` (Build vom 04.12.) und `BIOME_ELITES`, `BIOME_BOSSES`, `BOSS_PHASES`, `SMITH`, `EV_*`, `HUNT_FIGHTS` in der gebauten HTML.

**Werte-Konvention (wie Gegnerliste):** alle Zahlen sind Basiswerte im 1. Biom. Im Spiel kommen dazu: Aktionsstärke Elite/Boss ×1,45 (`MV`), Biom-Faktor `e.mult`, Einzelziel-Schaden × `PARTY_DMG` (1/2/3/4 Helden: 0,72/1/1,18/1,42), HP × `ENEMY_HP_MULT` 1,75 × `PARTY_HP` (0,38/1/1,8/2,7). Malgrath zusätzlich `MVk` (heute +15 %).
**Schwellen-Konvention:** HP-basierte Schwellen (Bruch, Griff, Spill …) als „% max HP“, skalieren dadurch automatisch mit Heldenzahl und Biom (wie heute die Aegis). Treffer-Zähler skalieren mit der Heldenzahl (angegeben). Foil/Upgrade der Helden verdoppelt nie Gegner-Schwellen.
**Leitidee (Regel 17b):** Jeder Elite/Boss hat genau **ein** Gimmick, das (1) als eigenes Statussymbol mit Zahl sichtbar ist, (2) eine klare Gegenspiel-Möglichkeit hat, die jede Klasse irgendwie bedienen kann, und (3) sich von den anderen Elites des Bioms abhebt. Alle Gimmick-Status sind **Unremovable** (`LOCKED_BUFFS`, Tooltip-Zusatz „Unremovable“), außer ausdrücklich anders markiert.

## Entscheidungen Nutzer (04.12.)
- Nachtrag 04.12. (Event-Gegner + offene Fragen): Alle Event-Gegner freigegeben wie entworfen, mit einer Änderung: **Furious Blacksmith** bekommt Grudge, aber OHNE Schadenssenkung. Hired Blades: kein Bonus-Gold. **Mirage Djinn:** Intangible, solange seine Mirages stehen, HP 112 (statt 155 ohne Phasing). **Morrgan:** jede Karte zählt voll (Token-Karten nicht halb). Thane-Bart: offen (rot laut Entwurf).
- Alle 4 Bosse und alle 16 Elites: **freigegeben wie entworfen**, mit zwei Ergänzungen (unten eingearbeitet):
  - **Bloodbloom Queen:** ihre Pflanzen greifen IMMER den Helden mit Bloodroot an; ihre Beschwörungen bleiben erhalten.
  - **Dwarf Thane:** beschwört Tanks (Schildträger/Golems) vor sich, die die Shield Wall bilden.
- Malgrath: Strafe fürs Widersetzen bleibt (wie entworfen). Vaelor solo: wie entworfen (2 Schichten). Djinn: Schatten als Erkennung reicht.
- Neu beauftragt: Event-Gegner (Abschnitt unten) und Schwierigkeits-Abgleich für alle (Ziel ±10 %).

## Schwierigkeits-Abgleich (Ziel ±10 %)
**Methode (Überschlag, ersetzt keine Sim):** Referenz 2 Helden, Biom 1, Basiswerte (alle Multiplikatoren gelten vorher wie nachher und kürzen sich heraus).
- **D** = Schaden pro Gegnerzug, gemittelt über den Zyklus: Area ×2, Splash ×1,5, Pierce ×1,5 (Ziel + dahinter halb), Poison/Burn n ≈ n(n+1)/2 pro Ziel, Weak/Brittle/Vulnerable ≈ 2 pro Ziel, Hex-Karte ≈ 2, Thorns mit 3 Heldentreffern pro Runde, Schaden von Dienern mitgezählt.
- **EHP** = HP + Block + Heilung über 6 Runden (Bosse 9), minus Schwächefenster (Vulnerable, Sunless, Exposed …). Intangible/Phasing als Zeitfaktor.
- **Gegenspiel „mittel“:** Teams nutzen das Gegenspiel etwa zur Hälfte (z. B. Bruch in 45 % der Zyklen, Spill in 40 %).
- **Gesamt** ≈ (D nachher / D vorher) × (EHP nachher / EHP vorher) − 1.
- Werte in den NACHHER-Abschnitten sind bereits darauf justiert; Ergebnis-Tabelle am Ende. **Notiz für den Umsetzer:** nach dem Einbau mit `tools/sim.js` je Gegner vorher/nachher 200 Kämpfe (2 und 4 Helden), Ziel: Siegquote und verlorene HP ±10 %.

**Verteilung der Gegenspiel-Arten** (damit nicht jedes Gimmick „große Treffer“ belohnt):

| Gegenspiel | Gegner |
|---|---|
| Große Einzeltreffer | Granite Titan, Vampire Lord (Spill), Elder Thornwood (Nebenweg) |
| Gebündelter Schaden pro Runde | Hollow Crown Demon |
| Viele kleine Treffer / Zufallstreffer | Storm Rune-Shaman, Mirage Djinn, Scarab Queen (Eier), Vaelor (Schichten), Falcon Spirit |
| Wenige Treffer (Mehrfachtreffer bestraft) | Cactus Warlord, Phantom Duelist (Phantom-Runden) |
| Einzelziel statt Area | Crystal Giant |
| Block / Schutz eines Verbündeten | Colossal Sandworm, Bloodbloom Queen, Khepri, Furious Blacksmith, Wolf Spirit, Poachers |
| Burn / Ice / Debuff | Elder Thornwood (Burn), Iron Juggernaut (Ice) |
| Ziel-Priorität (Nebenziel zuerst) | Lich King, Necromancer, Dwarf Thane, Bramble Golem, Serpent Spirit, Master of the House |
| Rhythmus / Fenster nutzen | Briarblade Twins, Phantom Duelist, Iron Juggernaut, Khepri, Vaelor, Spirit of the Bear |
| Regel-Entscheidung | Malgrath |

---

# Bosse

## Morrgan the Shapeshifter
**Biom:** The Raging Woods **Rolle:** Boss, Rhythmus-Störer
**VORHER:** 135 HP, Passiv Restless (`interrupt`): nach N gespielten Karten des Teams unterbricht er, führt seine Absicht aus und verwandelt sich. Formen: Wolf Back 4×3, Bär Front 12 + Block 14 (heilt 15 %), Schlange Splash 5 + Poison 3 + Weak 1 (Poison auf alle), Falke 6×2 + Brittle 1 (Stärke). Jede Verwandlung stärker.
**NACHHER (nur Feinschliff, Kern bleibt):**
1. **Nächste Form vorher zeigen:** Der Zähler `shiftctr` zeigt neben `n/L` das Symbol der nächsten Form. Tooltip ergänzt: „Next form: Bear.“
2. **Verwandlungs-Fenster:** Direkt nach der Verwandlung 1 Runde `shifting` (flag, Unremovable): nimmt 20 % mehr Schaden.
   - Tooltip EN: „Shifting: still changing shape. Takes 20% more damage until its next turn.“
   - Symbol: Tierpfote, halb in Blätter zerfallend, orange-grün. Kurzer Blatt-Wirbel beim Anlegen.
3. **Stärkezuwachs deckeln:** „Each transform is stronger“ auf max. 4 Stufen. ⚠ Beim Umsetzen prüfen, wie die Steigerung heute gerechnet wird.
4. **HP 135 → 142** (gleicht das Shifting-Fenster aus).
**Gegenspiel:** Karten-Zählung planen, Form vorhersehen, Shifting-Runde für Burst.
**Koop:** `shiftLimit()` skaliert bereits mit Heldenzahl. ⚠ Erzeugte 0-Kosten-Token (Spark Arrows, Spirit Cards) füllen das Limit sehr schnell; Vorschlag (offen): zählen nur halb.
**Schwierigkeit:** D gleich. EHP: Shifting −5 %, HP +5 % → **≈ 0 %**.
**Artwork:** unverändert; optional Form-Vorschau als kleine Tier-Glyphe über dem Zähler.

## Malgrath, the Hollow King → „Der Hohle König gibt Befehle“
**Biom:** The Eternal Night **Rolle:** Boss, Regel-Setzer
**VORHER:** 130 HP (+15 % Schaden/Block), 3 Phasen (66,7 % / 33,3 %). P1: Sovereign's Edge F15, Dread Command 10 + Brittle 1, Iron Will Block 20 + Str 2 + Cleanse. P2 (Wrath, +3 Str, 2 Shadow Imps): Call the Shadows, Hellfire A6×2 Burn 2, Molten Cleave Pierce 15. P3 (Desperation, Block 30, Lifesteal): Gathering Doom Block 25 + Str 3 → Cataclysm A19. Problem: generischer Phasen-Ritter.
**NACHHER – Gimmick „Royal Decree“:** Leere Rüstung, bewegt von einer verfluchten Krone. Zu Beginn jeder Heldenrunde verkündet er ein **Dekret** (Schriftrolle über dem Kopf, eigenes Symbol neben der Absicht). Jeder Held entscheidet: gehorchen (eingeschränkt) oder widersetzen (frei, aber Condemned).

| Dekret | Regel für diese Heldenrunde | ab Phase |
|---|---|---|
| Decree of Silence | Play no Skills. | 1 |
| Decree of Steel | Play no Block cards. | 1 |
| Decree of Fealty | Attack only the Hollow King. (Angriffe auf Heralds = Widerstand) | 2 |
| Decree of Haste | Play at least 3 cards. | 2 |

**Neue Status:**
- `decree` (Malgrath, flag, Unremovable): Tooltip EN je Dekret, z. B. „Royal Decree: Decree of Silence. Heroes who play a Skill this turn become Condemned.“ Symbol: rote Schriftrolle mit Kronensiegel, Siegelfarbe je Dekret.
- `condemned` (Helden-Debuff, Unremovable, stapelt; +1 pro Held und Runde beim ersten Verstoß): „Condemned N: defied the Hollow King. His Royal Execution strikes the hero N times.“ Symbol: zerbrochenes Siegel. Animation: Siegelwachs-Tropfen, roter Ketten-Ring; Klang: Siegelstempel + Kettenklirren. `DBF_COL` #c8283a.
**Absichten-Zyklus**
- **Phase 1 „The Court“** (Zyklus 3): Sovereign's Edge F13 → Dread Command 9 + Brittle 1 → **Royal Execution**: trifft jeden Condemned-Helden einmal pro Stapel mit 4 (Einzeltreffer, Taunt lenkt NICHT um, Block wirkt), danach Condemned 0. Niemand Condemned: „The court is silent“: Block 20 + Str 1.
- **Phase 2 „Wrath“** (+3 Str, 2 Shadow Imps als **Heralds of the Crown**): Solange ein Herald lebt, gelten **zwei** Dekrete. Zyklus 3: Hellfire A6×2 Burn 2 → Molten Cleave Pierce 15 → Royal Execution (4 pro Stapel). Call the Shadows nur, wenn < 2 Heralds.
- **Phase 3 „The Crown Cracks“** (Block 30, Lifesteal): Dekrete enden, Krone zerspringt. Gathering Doom (Block 25, Str 3) → **Cataclysm** A16 **+3 pro Condemned-Stapel im Team** (Condemned wird beim Phasenwechsel nicht gelöscht).
- `MVk` 1,15 → **1,10**.
**Gegenspiel:** gehorchen, wenn die Hand es zulässt; gezielt einen robusten Helden widersetzen lassen. P2: Heralds töten, aber Fealty verbietet genau das (Kern-Dilemma).
**Koop/Solo:** jeder Held nur für sich verantwortlich. ⚠ Solo nur jede 2. Runde ein Dekret.
**Wechselwirkungen:** Taunt lenkt Execution nicht um. Cover (Deadeye) normal. Relay/Radius zählen nur für den spielenden Helden. Servant-Aktionen sind keine gespielten Karten. Spark Arrows zählen als gespielte Karten; zufällige Treffer auf Heralds zählen nie als Verstoß.
**Schwierigkeit:** D 20,7 → 22,4 (+8 %, Execution ersetzt die Iron-Will-Pause). EHP: Iron Will fällt weg (−9 %), Gehorsam drosselt Heldenschaden (+7 %), MVk 1,10 (−4 % D) → **≈ +2 %**. ⚠ spielerabhängig; Sim-Bot braucht Dekret-Logik (gehorchen, wenn höchstens 1 Karte verloren geht).
**Artwork:** Leere Plattenrüstung (Schwarzblau, violettes Innenleuchten), kein Kopf, schwebende goldene Krone mit rotem Kern. Rechts Zepter-Schwert, links die entrollte Dekret-Schriftrolle. P3: Krone mit leuchtendem Sprung, Rüstungsteile schweben leicht getrennt.

## Vaelor, the Aegis Colossus → „Der Bruch muss verdient werden“
**Biom:** The Shattered Peaks **Rolle:** Boss, Lade-Angriff mit Schutzschild
**VORHER:** 140 HP, Kette bei 50 %. Zyklus 3: Raise Aegis (Aegis 19/25, Angriff 8, halber Self-Cleanse) → Annihilation Beam Pierce 28/35 (nur solange Aegis) → Shield Bash F10×2 Brittle 1. Gebrochen: Staggered, Vulnerable 2. Problem: Aegis fällt fast immer in einer Heldenrunde, der Strahl feuert praktisch nie.
**NACHHER – „Layered Aegis + Charging Beam“:**
- **Schichten:** Raise Aegis erzeugt **3 Schichten** (unter 50 %: 4; solo 2/3), je **7 Basis-Punkte** (skaliert wie heute die Aegis: 2 Helden Biom 1 ≈ 18 pro Schicht). **Ein Treffer bricht höchstens eine Schicht**, Überschaden verfällt. Poison/Burn-Ticks zählen je als ein Treffer.
- **Zyklus 4:** Raise Aegis (Angriff 8, Self-Cleanse halb) → **Charging (1/2)**: stellt 1 gebrochene Schicht wieder her (nicht, wenn alle gebrochen) → **Annihilation Beam** Pierce 26 (unter 50 %: 32), nur solange mind. 1 Schicht hält, +4 pro stehender Schicht → Shield Bash F10×2 Brittle 1.
- **Echter Bruch:** alle Schichten weg → **Staggered**: Vulnerable 2 **und** der nächste Zug fällt aus.
**Status:**
- `aegis` (vorhanden): Schildsymbol mit 3–4 Ringsegmenten, Zahl = Punkte der aktuellen Schicht. „Aegis: N layers left, this layer absorbs X more damage. A single hit breaks at most one layer. Break them all before the Annihilation Beam fires!“
- `charging` (flag, Unremovable): „Charging: the Annihilation Beam fires next turn. Every layer still standing adds 4 damage.“ Symbol: Kristallauge mit Lichtsäule; Animation: Brustkristall lädt in 2 Stufen.
**Gegenspiel:** Mehrfachtreffer, Spark Arrows, Servants, DoT; ein Riesentreffer reicht nicht. Sonst Block auf die vorderen Helden.
**Wechselwirkungen:** Taunt hilft nicht gegen Pierce. Cover-Schuss zählt als Treffer. Mark erhöht Schaden, bricht aber nur eine Schicht.
**Schwierigkeit:** Bruch vorher ≈ 80 %, nachher ≈ 45 %; Strahl vorher ≈ 20 %, nachher ≈ 55 %. D 13,0 → 11,5 (längerer Zyklus, Staggered nimmt einen Zug), EHP 170 → 188 → **≈ −2 %**. Der Strahl wird zur echten Bedrohung, ohne dass der Kampf insgesamt schwerer wird.
**Artwork:** Steinkoloss (Hellblau-Grau), großer Rundschild; Aegis als cyanfarbene Ringsegmente vor dem Körper, die einzeln zersplittern. Kristallauge in der Brust. Staggered: kniend, Schild gesenkt.

## Khepri, the Sun Devourer → „Sonnenzyklus“
**Biom:** The Scorching Sands **Rolle:** Boss, Licht- und Schattenfenster
**VORHER:** 160 HP, 3 Phasen. P1: Solar Beam Pierce 16, Sun Flare A7 Burn 2, Golden Shell Block 22 Cleanse. P2 (2 Scarabs): Sand Tomb (Burrow, Scarab, Block 10), Emerge F20, Quicksand A7 Weak 1. P3 (Eclipse +3, Lifesteal): Eclipse A11 Burn 2, Devour the Sun F24 Lifesteal. Problem: die Sonnenscheibe spielt keine Rolle.
**NACHHER – „Sun Dial + Radiance“:**
- **Sun Dial** (Unremovable): jeder Zug rückt eine Station weiter: **Dawn → Zenith → Dusk → Night**. Die Absicht passt immer zur Station.
- **Radiance** (Unremovable, 0–6): +1 Schaden pro Stapel; Sonnen-Angriffe geben Burn = halbe Radiance (aufgerundet, mind. 1).
- **Shade:** Burn aus Sonnen-Angriffen landet nur, wenn der Treffer HP-Schaden macht. Block = Schatten.
- **Night = Fenster:** Radiance → 0, `sunless` (nimmt 30 % mehr Schaden bis Dawn).
**Phase 1 „Sunbearer“** (Zyklus 4): Dawn **Rising Sun** Block 16, Radiance +2 → Zenith **Solar Beam** Pierce 14 (+Radiance), Burn, danach Radiance +1 → Dusk **Sun Flare** Area 7 (+Radiance), Burn → Night **Sunset** Angriff 10 auf den vordersten Helden, danach Sunless.
**Phase 2 „The Rolling Sun“** (bei 2/3; 2 Scarabs als **Sun-Rollers**): Dawn: Radiance +1 **pro lebendem Sun-Roller** statt +2, statt Block **Emerge** F18 (+Radiance). Night: sie gräbt sich ein (Intangible), dafür sind die Sun-Rollers Sunless. → Roller töten = Sonne aushungern.
**Phase 3 „Eclipse“** (bei 1/3, Status `eclipse` vorhanden): Scheibe wird schwarz, Sun Dial bleibt auf **Eclipse**. Restliche Radiance → Eclipse-Stapel (mind. 2). Lifesteal nur aus HP-Schaden. Zyklus 3: **Umbral Bite** F20 Lifesteal → **Black Corona** A7 → **Devour the Sun** A18 Lifesteal; `corona` zählt bis Devour.
**Neue Status:** `sundial` (flag): „Sun Dial: Dawn, Zenith, Dusk, Night. Khepri moves one step every turn. At Night the sun sets and Khepri is Sunless.“ `radiance` (Zahl): „Radiance N: Khepri's attacks deal +N damage. Her sun attacks inflict Burn, but only on heroes who lose HP.“ `sunless` (flag): „Sunless: takes 30% more damage until the sun rises again.“ `corona` (Zahl): „Corona N: Devour the Sun in N turns.“
- **HP 160 → 172.**
**Koop:** Sun-Rollers 2 (3–4 Helden: 3, Platzgrenze 5). Block-Weitergabe ist Hauptgegenspiel. Scorching-Sun-Affix-Burn ist kein Sonnen-Angriff.
**Schwierigkeit:** D je Phase 15,2/25/30,5 → 15,4/24,9/28,3 (−3 %); EHP 215 → 213 → **≈ −4 %**.
**Artwork:** Skarabäus (Gold, Lapis, Türkis), Sonnenscheibe über dem Rücken, Strahlenkranz wächst mit Radiance. Night: Scheibe sinkt hinter den Panzer. Eclipse: schwarze Scheibe mit orangem Korona-Ring, rote Augen.

---

# Elites

## Der Wütende Wald (The Raging Woods)

### Elder Thornwood → „Growth Rings“
**Rolle:** Tank/Bruiser
**VORHER:** 105 HP, Thorns 3. Root Smash F16 → Thorn Barrage A6 → Barkskin Block 18 + Thorns +1 (unbegrenzt).
**NACHHER:** Thorns 2 fest, dazu **Growth Rings** (Start 1, max 3): je Ring +1 Thorns und +3 auf Root Smash.
- Zyklus 3: **Root Smash** F14 (+3 pro Ring) → **Thorn Barrage** A5 → **Barkskin** Block 18, +1 Ring.
- **Kindling:** Burn-Tick auf ihm → −1 Ring (max. 1 pro Runde). **Woodcutter:** einzelner Treffer ≥ 10 % seiner max HP → −1 Ring (max. 1 pro Heldenzug).
**Status** `growthRing` (Zahl, Unremovable): „Growth Rings N: +N Thorns, Root Smash deals +3N damage. A Burn tick or a single hit of X+ damage strips one ring.“ Symbol: Baumscheibe mit Ringen. Abschälen: Rindenspäne, Holzknacken.
**Schwierigkeit:** D 20,7 → 20,0, EHP 141 → 141 → **≈ −3 %**. ⚠ Root Smash mit 3 Ringen ≈ 33 (4 Helden ≈ 47), zwei Züge Vorwarnung.
**Artwork:** Knorriger Baum (Dunkelbraun, Moosgrün), abgesägte Stelle auf der Brust mit bernsteinfarben glühenden Ringen.

### Bloodbloom Queen → „Bloodroot“
**Rolle:** Beschwörer/Heiler
**VORHER:** 92 HP. Royal Seedling (Sprout, Block 8), Royal Nectar heilt alle 10, Purifying Pollen, Pollen Burst Splash 9 Poison 2, Petal Storm A5.
**NACHHER:** Royal Nectar und Purifying Pollen entfallen.
- Zyklus 4: **Bloodroot** (Block 8, wurzelt den Helden mit den meisten HP) → **Pollen Burst** Splash 7 Poison 2, Hauptziel = verwurzelter Held → **Royal Seedling** (Sprout, Block 8; ohne Platz Petal Storm) → **Petal Storm** A4.
- **Nutzer-Ergänzung:** Ihre Pflanzen (Sprouts) greifen **immer** den Helden mit Bloodroot an (Einzelziel; Taunt geht weiter vor). Beschwörungen bleiben wie bisher.
**Status** `bloodroot` (Helden-Debuff, 3 Züge, **reinigbar**): „Bloodroot: whenever the hero loses HP, the Bloodbloom Queen heals half of it. Her plants attack only the hero.“ Animation: rote Wurzeln an den Beinen, fallendes Blütenblatt; Klang: nasses Knarren. `DBF_COL` #c8203a.
**Gegenspiel:** Block/Taunt/Cover für den Verwurzelten, Cleanse, Sprouts töten.
**Solo:** ⚠ immer derselbe Held → 35 % statt 50 %.
**Schwierigkeit:** D 6,0 → 6,3, EHP 147 → 141, Sprouts-Fokus +2 % → **≈ +3 %**.
**Artwork:** Blutrote Blüte als Körper, Krone aus goldenen Staubgefäßen, Zepter; Wurzelstränge laufen zum verwurzelten Helden und pulsieren.

### Briarblade Twins → „Entwined“
**Rolle:** Duo (2×52 HP)
**VORHER:** Bond: fällt einer, +5 Str und 30 % Heilung für den anderen. Briarblade: Pierce 10 → F13 → Block 10 + Str 1. Thornblade: A5 → Back 11 → 7 + Poison 2.
**NACHHER:** Fällt ein Zwilling, während der andere steht, wird er **Vine Seed** und wächst nach 2 Gegnerzügen (solo 3) mit **60 % HP** nach. Der Überlebende hat **Grief** +3 Str, solange der Partner Samen ist. Zyklen unverändert.
**Status:** `entwined` (flag): „Entwined: if one twin falls while the other still stands, it regrows from a seed after 2 turns. Defeat both to end it.“ `vineSeed` (Zahl): „Vine Seed N: regrows in N turns.“ (über vorhandenes `regrow`).
**Gegenspiel:** Schaden verteilen, AoE, Doppel-Kill; im Koop je ein Held pro Zwilling.
**Schwierigkeit:** D 18,5 → 17,6, EHP 140 → 142 → **≈ −4 %**.
**Artwork:** Zwei Ranken-Duellanten, leuchtend grüne Ranke zwischen ihren Handgelenken. Samen: Dornenkapsel.

### Bramble Golem → „Bramble Grip“
**Rolle:** Tank
**VORHER:** 96 HP, Thorns 2. Thorn Hug F14 + Taunt, Bramble Burst Splash 8, Regrowth (Heal 12, Block 8, Cleanse) oder Bark Bash.
**NACHHER:** Thorns entfällt, **HP 112**.
- Zyklus 3: **Thorn Hug** F12 + Taunt, packt das Ziel → **Bramble Burst** Splash 10 → **Crush** F20 auf den Gepackten (falls er noch hält), sonst **Regrowth**.
- Gepackter nimmt zu Beginn jedes Gegnerzugs 6 Schaden. **Befreien:** 20 % seiner max HP Schaden am Golem → loslassen + Vulnerable 1.
**Status:** `bGrip` (Golem, Zahl): „Bramble Grip N: holds a hero. N more damage breaks the grip and leaves the Bramble Golem Vulnerable.“ `gripped` (Helden-Debuff, endet mit dem Griff): „Gripped: held by the Bramble Golem. Takes 6 damage at the start of each enemy turn.“ Animation: Dornenranken schnüren sich; Klang: Knarzen. `DBF_COL` #5a8a2a.
**Schwierigkeit:** D 16,2 → 15,5, EHP 136 → 132 → **≈ −7 %**.
**Artwork:** Wandelnder Dornbusch (Dunkelgrün, Ocker-Dornen), überlange Greif-Ranke, beim Griff ein Rankenkokon.

## Die Ewige Nacht (The Eternal Night)

### Vampire Lord → „Blood Chalice“
**VORHER:** 88 HP, Lebensraub auf allen Schaden. Drain Bite 13, Blood Feast A4×3, Bat Swarm (Block 10, Bat).
**NACHHER:** **HP 94.** Lebensraub füllt einen Kelch statt sofort zu heilen.
- Zyklus 4: **Drain Bite** 15 → **Blood Feast** A5×3 → **Bat Swarm** (Block 10, Bat; Fledermaus-Treffer füllen auch) → **Drink Deep**: Biss 12, dann heilt er den Kelchinhalt; ab 20 getrunkenen Punkten +1 Str.
- **Spill:** einzelner Treffer ≥ 10 % seiner max HP verschüttet die Hälfte.
**Status** `chalice` (Zahl, max 40 % max HP): „Blood Chalice N: stores the blood it drains. Drink Deep heals the Vampire Lord by N. A single hit of X+ damage spills half.“ Verschütten: Kelch kippt, rote Spritzer.
**Gegenspiel:** Block, große Treffer, Fledermäuse töten. Blood-Moon-Affix fließt ebenfalls in den Kelch.
**Schwierigkeit:** D 18,3 → 16,9, EHP 141 → 145 → **≈ −5 %**.
**Artwork:** Hagerer Vampir (Dunkelrot/Schwarz), goldener Kelch mit Füllung in 3 Stufen.

### Lich King → „Phylactery“
**VORHER:** 90 HP. Curse of Ages (Block 9, 2 Hex), Soul Burst Splash 11, Frost Nova A7 Weak 1.
**NACHHER:** **HP 80.** Hinter ihm ein **Phylactery** (Objekt, 20 Basis-HP, Armored 2, keine Aktion). Solange es steht: bei 0 HP 1 Runde **Hollow** (Intangible), dann mit 30 % HP zurück. Zerbricht es: Vulnerable 2, **alle seine Hex-Karten verschwinden aus allen Decks**. Zyklus wie bisher.
**Status:** `phylactery`: „Phylactery: holds the Lich King's soul. While it stands, he rises again. Breaking it lifts his curses.“ `undying`: „Undying: rises again with 30% HP while the Phylactery stands.“
**Schwierigkeit:** D 12,5 → 12,1, EHP 108 → 114 → **≈ +3 %**.
**Artwork:** Skelettkönig (eisblau/violett), Frostkrone; Phylactery als Steinsockel mit grünem Seelengefäß und Seelenfaden.

### Necromancer → „Bone Ward“
**VORHER:** 84 HP, Diener fliehen bei Tod. Raise Dead, Unholy Renewal, Dark Mending 7 + heilt alle 10, Soul Drain Splash 7 Weak 1.
**NACHHER:** **HP 64.** Solange ein Raised Bones steht, gehen **40 % jedes Treffers** an die Bones (vorderster zuerst). Dark Mending heilt 6.
**Status** `boneWard`: „Bone Ward: while Raised Bones stand, 40% of every hit on the Necromancer strikes his Bones instead.“ Animation: grüner Kettenstrich, Knochensplitter.
**Gegenspiel:** Bones zuerst oder durchprügeln; AoE, Poison/Burn umgehen den Ward.
**Schwierigkeit:** D 16,9 → 17,8, EHP 115 → 111 → **≈ +5 %**.
**Artwork:** Robe in Schwarz/Giftgrün, kreisende Knochensplitter, grüne Fäden zu den Skeletten.

### Phantom Duelist → „En Garde“
**VORHER:** 80 HP, Intangible jede 2. Runde. Lunge Pierce 15 / Flurry 5×3; sonst Riposte Back 7 + Block 12.
**NACHHER:** **HP 96.** Phantom-Runde: `enGarde`, jeder Treffer → 3 Schaden an den Angreifer (max. 3 pro Heldenzug). Feste Runde: `exposed` (+25 % Schaden), er fordert den Helden heraus, der ihn zuletzt am meisten traf (`challenged`, Taunt geht vor).
**Status:** `enGarde`: „En Garde: every hit against the Phantom Duelist is answered with 3 damage to the attacker.“ `exposed`: „Exposed: takes 25% more damage.“ `challenged` (Helden-Debuff): „Challenged: the Phantom Duelist's next attack targets the hero.“ Animation: Handschuh-Wisch; Klang: Klingenklirren. `DBF_COL` #8ad8ff.
**Schwierigkeit:** D +7 %, EHP −4 % → **≈ +3 %**. ⚠ Multi-Hit in Phantom-Runden teuer.
**Artwork:** Halbtransparenter Fechter (Mondblau), Phantom-Runde mit Nebelschweif, fest mit leuchtendem Riss.

## Die Zersplitterten Gipfel (The Shattered Peaks)

### Iron Juggernaut → „Boiler Pressure“
**VORHER:** 110 HP. Steamroll F18 → Grind 7 + Block 14 → Piston Punch Pierce 10 Brittle 1.
**NACHHER:** **HP 125.** Pressure +1 pro Zug (0–3), je Punkt +2 Schaden.
- Zyklus 5: **Grind** 7 + Block 14 → **Piston Punch** Pierce 8 Brittle 1 → **Steamroll** F14 → **Full Steam!** F12 auf den vordersten Helden und den dahinter (voll) → **Venting**: keine Aktion, `overheated` (Vulnerable 2), Druck 0.
- Ice: je Ice-Stapel −1 Druck; Frozen verschiebt den Zyklus.
**Status:** `pressure`: „Pressure N: attacks deal +2N damage. At 3 the boiler blows: Full Steam, then it must vent. Ice cools it down.“ `overheated`: „Overheated: venting steam. Takes no action and is Vulnerable.“
**Schwierigkeit:** D 14,3 → 15,8, EHP 138 → 126 → **≈ 0 %**.
**Artwork:** Zwergische Kriegsmaschine, Manometer auf der Brust, Kamin mit wachsender Dampfwolke.

### Granite Titan → „Stone Plates“
**VORHER:** 118 HP, Armor 3. Earthquake A7 → Titan Fist F16 → Stone Skin Block 16 + Bulwark 30 %.
**NACHHER:** 4 **Stone Plates** = Armored 4. Einzeltreffer ≥ X (vor Rüstung) bricht eine Platte; 0 Platten: `crumbling` (+25 % Schaden). Titan Fist +2 pro Platte. Stone Skin: Block 16, +1 Platte.
**Status** `stonePlates`: „Stone Plates N: every hit deals N less damage. A single hit of X+ damage cracks a plate.“ X = 12 × Biom-Faktor.
**Schwierigkeit:** D 10,0 → 11,7, EHP 219 → 195 → **≈ +4 %**.
**Artwork:** Steingolem (Grau, Orange-Glutfugen), 4 separate Platten, fehlende zeigen glühendes Inneres.

### Dwarf Thane → „Shield Wall“
**VORHER:** 96 HP. War Horn (Pebble Golem + alle Str 1), Shield Throw Pierce 11 + Block alle 6, Hammerfall F15.
**NACHHER:** **HP 74.** Steht ein Verbündeter vor ihm, nehmen Einzeltreffer an ihm 50 % weniger Schaden; Area, Zufallstreffer und DoT ignorieren das.
- **Nutzer-Ergänzung:** **War Horn** beschwört Tanks vor ihm, abwechselnd **Pebble Golem** und **Dwarf Shield-Bearer** (Diener-Fassung des Dwarf Shieldwall, 12–15 HP, nur Block/Taunt + schwacher Schlag); 1 pro Horn, 3–4 Helden: 2. Höchstens 2 Wand-Tanks gleichzeitig. Sie stehen automatisch vorne (Tank-Aufstellung).
- Niemand mehr vorne: einmalig `lastStand` +2 Str.
**Status** `shieldWall`: „Shield Wall: while an ally stands in front of the Dwarf Thane, single-target hits deal 50% less damage to him. Area and random hits ignore it.“ Runenlinie vom Schild zu den Tanks.
**Gegenspiel:** Front aufräumen oder AoE/Spark Arrows/DoT.
**Schwierigkeit:** D 15,3 → 16,2, EHP 124 → 130 (zusätzliche Tanks, HP gesenkt) → **≈ +8 %**.
**Artwork:** Zwergenfürst (Rotbart, Goldkrone, Hammer, Turmschild mit Rune), Kriegshorn; Shield-Bearer als kleiner Zwerg mit großem Rundschild.

### Storm Rune-Shaman → „Storm Runes“
**VORHER:** 86 HP. Gather Storm 6 + Block 10 + Str 1 → Static Charge Pierce 8 Brittle 1 + Block alle 4 → Lightning Storm A6×4.
**NACHHER:** Gather Storm +2 Runen, Static Charge +2 (max 4). **Lightning Storm:** Area, Runen + 1 Treffer à 7, danach 0. **Erden:** je Y Treffer pro Runde gegen ihn −1 Rune (Y = 2 + Heldenzahl).
**Status** `stormRunes`: „Storm Runes N: Lightning Storm strikes N+1 times. Every Y hits the Storm Rune-Shaman takes in a round ground one rune.“
**Schwierigkeit:** D 22,9 → 22,8 → **≈ 0 %**. ⚠ Teams ohne Mehrfachtreffer bis +30 %.
**Artwork:** Zwergenschamane (Blau, weißer Bart), Runensteine kreisen um den Stab.

## Die Sengende Wüste (The Scorching Sands)

### Colossal Sandworm → „Tremor“
**VORHER:** 112 HP. Burrow (Block 10, Intangible) → Emerge & Devour F17 Lebensraub → Sand Quake A9.
**NACHHER:** Beim Eingraben markiert er einen Helden (`tremor`). **Emerge & Devour F19** zielt auf ihn (Taunt übernimmt). Komplett geblockt: `choking`, setzt aus, Vulnerable 2.
**Status:** `tremor` (Helden-Marker): „Tremor: the Colossal Sandworm bursts out under the hero next turn. Block the whole bite to make it choke.“ Sandring unter dem Helden, Grollen. `DBF_COL` #d8b060. `choking`: „Choking: skips its next turn.“
**Schwierigkeit:** D 11,7 → 12,3, EHP −5 % → **≈ 0 %**.
**Artwork:** Riesenwurm (Ocker, Rostrot), Zahnring; Würgen: Schild im Maul.

### Scarab Queen → „Egg Clutch“
**VORHER:** 94 HP. Hatch Brood (Block 10 + Scarab), Acid Spray Splash 9 Poison 2, Royal Mandible 8 + Block 14 + alle Str 1.
**NACHHER:** Legt **2 Eier** (je 6 Basis-HP, keine Aktion), Schlupf nach 2 Zügen; lebt sie dann, als Royal Scarab (+1 Str). Stirbt sie, zerfallen die Eier.
**Status** `scarabEgg`: „Scarab Egg N: hatches into a Scarab in N turns.“
**Schwierigkeit:** D 17,5 → 16,4, EHP 142 → 154 → **≈ +2 %**.
**Artwork:** Gekrönter Käfer (Türkis-Gold), Eiersack; goldene Eier mit Adern.

### Cactus Warlord → „Bristling“
**VORHER:** 104 HP, Thorns 3. Whirling Scimitars A6 → Spine Lance Pierce 12 → Desert Fury F7×2.
**NACHHER:** Thorns startet bei 2, **je 2 Treffer gegen ihn +1 Thorns** (max 6). Whirling Scimitars: A4 + 1 pro Thorn über 2, danach Thorns 2. Spine Lance Pierce 10, Desert Fury F6×2.
**Status** `bristling`: „Bristling: every second hit against the Cactus Warlord grows 1 Thorns (max 6). Whirling Scimitars sheds them as extra damage.“
**Schwierigkeit:** D 24,1 → 25,1 → **≈ +4 %**.
**Artwork:** Kaktuskrieger, Stacheln in 3 Stufen dichter, zwei Krummsäbel.

### Mirage Djinn → „Mirages“ (wie freigegeben)
**VORHER:** 84 HP, Intangible jede 2. Runde. Sandstorm Curse Splash 10 Weak 1 Brittle 1 Block 6; Intangible: Mirage Strike Back 18 / Sand Blast A6×2.
**NACHHER:** Phasing entfällt. Zum Start und jeden 3. Zug **Shimmer** (mit Sandstorm Curse): Mirages (1 + 1 pro 2 Helden, Platzgrenze 5), tauscht mit einer den Platz. Mirages: 1 HP, keine Aktion, verpuffen bei Treffer (Treffer verschwendet). Nur der echte wirft einen Schatten (Nutzer: reicht als Erkennung). Zyklus: Shimmer + Sandstorm Curse → Mirage Strike Back 18 → Sand Blast A6×2.
- **Balance-Ausgleich für das weggefallene Phasing: HP 84 → 155.** Phasing halbierte bisher die Schadensrunden; Mirages kosten aufmerksame Teams nur ≈ 0,6 Treffer pro Shimmer.
**Status** `shimmer`: „Shimmer: hides among Mirages. Only the real Djinn casts a shadow.“ „Illusion!“ beim Zerplatzen als Einmal-Ereignis.
**Notiz für den Umsetzer:** Mirages zeigen im Tooltip dieselben Status/Absicht wie der Djinn.
**Schwierigkeit:** D 22 → 21,7; EHP-Zeit vorher ≈ 180, nachher ≈ 170 → **≈ −7 %**. Alternative (offen): statt +71 HP „Intangible, solange eine Mirage steht“ bei HP 112.
**Artwork:** Blau-goldener Djinn mit Rauchschweif; Mirages flimmern, kein Schatten.

---

# Event-Gegner

Gefunden im Code (`ev2Fight`, `startFight('smith')`, Arena, Hired Blades). Elite-artig: Furious Blacksmith (Forge), Hollow Crown Demon (Dark Bargain), Crystal Giant (Crystal Golem: Smash it), Spirit Hunt (Bär einzeln, Wolf/Schlange/Falke als Gruppen), The Master of the House (Hollow Manor, Dachboden), Hired Blades (Karawane), Wilderer (Snared Stag). **Event-Bosse gibt es keine.** Arena medium/hard nutzt die Biom-Elites (einzeln bzw. zwei, `pickElites`). Escort, Haunt, Linger, Wait sind normale Gruppen und nicht Teil dieses Entwurfs.

### Furious Blacksmith (Forge) → „Grudge“
**Rolle:** Sonder-Elite, Eskalation
**VORHER:** 85 HP (letzte Fassung im Code). Zug 1 Stoke the Forge Str 3 + Block 8; dann Hammer Blow 13 → Molten Spray 5 + Burn 3 → Temper Block 12; jeder Zug +2 Str (stapelt).
**NACHHER:** Zum Kampfbeginn wird der Held mit den meisten Upgrades in diesem Forge-Besuch **Thief** (Gleichstand: zufällig). Alle Einzeltreffer des Schmieds gehen auf den Thief (Taunt geht vor). Eskalation bleibt. Hammer Blow 11, Molten Spray 4 + Burn 3.
**Status** `thief` (Helden-Marker, Unremovable, ganzer Kampf): „Thief: the Furious Blacksmith wants his hammer back. His single-target attacks hit the hero.“ Symbol: Hammer mit Ausrufezeichen. Animation: Funkenregen vom Amboss; Klang: Ambossschlag. `DBF_COL` #ff8a3a.
**Gegenspiel:** Taunt/Cover/Block für den Thief, schnell töten.
**Schwierigkeit:** D 12,7 → 11,7 (−8 %), Fokus auf einen Helden +≈ 10 % Risiko → **≈ +1 %**.
**Artwork:** Breiter Schmied (Lederschürze mit Glut, Rotbart), riesiger Hammer, Arme glühen mit wachsender Stärke.

### Hollow Crown Demon (Dark Bargain) → „Hunger“
**VORHER:** 110 HP. Nur Front-Angriffe, 9 + 3 pro Zug, ab Zug 2 +1 Str (Claw → Rend → Crush → Devour → Unmake).
**NACHHER:** **Hunger** +1 pro Zug; Angriff = Front 11 + 4 pro Hunger, keine Stärke mehr. Nimmt er in einer Runde mind. 15 % seiner max HP Schaden, sinkt Hunger um 2.
**Status** `hunger` (Zahl, Unremovable): „Hunger N: attacks deal +4N damage. Taking X+ damage in a round lowers Hunger by 2.“ Symbol: hohle Krone mit Zahnreihe (Lore-Faden zu Malgrath).
**Gegenspiel:** gebündelter Burst pro Runde.
**Schwierigkeit:** D 17,3 → 17,0 → **≈ −2 %**.
**Artwork:** Gehörnter Dämon (Dunkelrot, Schwarz), hohle goldene Krone über den Hörnern, violettes Glimmen in der Brust wächst mit Hunger.

### Crystal Giant (Smash it) → „Stored Light“
**VORHER:** 78–90 HP, Armor 3. Crystal Fist F11 ↔ Refract Splash 6.
**NACHHER:** Armor 3 bleibt. Jeder Area-Treffer gegen ihn speichert 2 **Light**; Refract: Splash 5 + Light, danach 0. Crystal Fist F9.
**Status** `storedLight` (Zahl, Unremovable): „Stored Light N: every Area hit against the Crystal Giant stores 2 Light. Refract adds N damage.“ Symbol: Prisma mit Strahl.
**Gegenspiel:** Einzelziel-Schaden oder Area direkt nach Refract. Einziger Gegner, der Area bestraft.
**Schwierigkeit:** D 10,0 → 10,5 → **≈ +5 %**.
**Artwork:** Halb vergrabener Kristallriese (Eisblau, Violett), Kristallnadeln, die mit Light von innen hell werden.

### Spirit of the Bear (Spirit Hunt) → „Thick Hide“
**VORHER:** 80–92 HP, Tank. Crushing Paw F12 → Stand Your Ground Block 14 + Taunt → Maul F12 + Block 6.
**NACHHER:** Block verfällt nicht. **Maul** verbraucht den ganzen Block: 8 + halber verbrauchter Block. Crushing Paw F10.
**Status** `thickHide` (flag, Unremovable): „Thick Hide: Block does not expire. Maul spends all Block and deals half of it as extra damage.“
**Schwierigkeit:** D 8,0 → 7,7, EHP 126 → 136 → **≈ +4 %**.
**Artwork:** Geisterbär (Türkis-Grün, halbtransparente Ränder, Moos im Fell), Block als sichtbarer Fellschild.

### Wolf Spirit (3 Thorn Stalker, 70 % HP) → „Pack Hunt“
**VORHER:** Backstab 12, Poison Barb 7 + Poison 2, Fade into Leaves.
**NACHHER:** Zu Rundenbeginn wird ein Held **Prey** (niedrigste HP; Taunt übernimmt). Jeder weitere Wolfsangriff auf ihn in derselben Runde +2 (0/+2/+4). Backstab 10, Poison Barb 6 + Poison 2.
**Status** `prey` (Helden-Marker, 1 Runde): „Prey: the wolves hunt the hero. Each wolf attack after the first deals 2 more damage.“ Animation: drei Krallenspuren; Klang: Heulen. `DBF_COL` #b8c8d8.
**Schwierigkeit:** **≈ +5 %**.
**Artwork:** Thorn Stalker bekommen einen geisterhaften Wolfsschimmer (türkiser Umriss) als Spirit-Variante.

### Serpent Spirit (2 Nightshade + Spore Shaman) → „Coiling Venom“
**VORHER:** Nightshade: Toxic Bloom Poison 2 auf alle, Venom Splash 6 + Poison 1, Thorn Bolt 9. Spore Shaman: Sprouts, Spore Cloud A3 + Poison 1, Fungal Bolt 9.
**NACHHER:** Der Spore Shaman wird **Serpent Heart**: solange er lebt, verfällt Poison auf den Helden nicht. Toxic Bloom Poison 1.
**Status** `coilingVenom` (flag, Unremovable): „Coiling Venom: while the Serpent Heart lives, Poison on heroes does not decay.“
**Schwierigkeit:** **≈ 0 %** ⚠ (DoT-Schätzung grob).
**Artwork:** Spore Shaman mit geisterhafter Schlange um den Körper.

### Falcon Spirit (2 Reed Archer + Pinecone Sniper) → „Updraft“
**VORHER:** Reed Archer: Aimed Shot 12, Piercing Reed 10, Steady Aim. Sniper: Shot 11, Needle Pierce 10, Cone Burst Splash 4.
**NACHHER:** Jede 2. Runde **Take Wing**: der erste Treffer gegen jeden Falken weicht aus („Dodged“ als Schwebetext erlaubt). Aimed Shot 10, Pinecone Shot 10.
**Status** `updraft` (flag, Unremovable): „Updraft: dodges the next hit.“ Symbol: Feder mit Windbogen.
**Schwierigkeit:** EHP +20 %, D −10 % → **≈ +8 %**.
**Artwork:** Schützen mit geisterhaften Falkenflügeln am Rücken.

### The Master of the House (Hollow Manor, Dachboden)
**VORHER:** Phantom Duelist mit HP ×1,3 + 2 Shadow Imps.
**NACHHER:** Neuer Phantom Duelist (En Garde, Exposed, Challenge). Die Imps werden **Candle Imps**: solange einer lebt, dauert die Phantom-Runde 2 statt 1 Runde. HP-Faktor ×1,3 → **×1,1** (Basis-HP ist schon auf 96 gestiegen).
**Status** `candleLight` (Imp, flag, Unremovable): „Candle Imp: while it burns, the Master of the House stays a phantom for 2 turns.“
**Gegenspiel:** Imps zuerst ausblasen, dann Burst in festen Runden.
**Schwierigkeit:** **≈ +4 %**.
**Artwork:** Imps mit Kerzenflamme auf dem Kopf.

### Hired Blades (Karawane: „Rob them“)
**VORHER:** Ein normaler Biom-Elite mit anderem Namen.
**NACHHER:** Der Elite bekommt **Well Paid**: startet mit Block = 10 % max HP und trägt einen **Purse**. Bei 25 % HP lässt er ihn fallen (Bonus-Gold, offen) und wird `desperate` (+2 Str). HP −8 %.
**Status** `wellPaid` (flag, Unremovable): „Well Paid: starts with Block. At 25% HP drops the purse and becomes Desperate.“
**Schwierigkeit:** **≈ 0 %**.
**Artwork:** Goldener Geldbeutel am Gürtel des jeweiligen Elites (Overlay).

### Poachers (Snared Stag)
**VORHER:** Brute, Marksman, Cutthroat, Hedge-Witch (4 bei „Rob them“, 3 bei der Rückkehr), normale Klassenmuster.
**NACHHER:** Der Marksman markiert zu Kampfbeginn und alle 3 Züge einen Helden als **Quarry** (2 Züge): alle Einzeltreffer der Wilderer gehen auf ihn, +3. Stirbt der Marksman, endet Quarry. Aimed Shot 10.
**Status** `quarry` (Helden-Debuff, 2 Züge): „Quarry: the poachers target the hero and deal 3 more damage.“ Animation: Fadenkreuz aus Schnüren; Klang: Sehnen-Zupfen. `DBF_COL` #c8a050.
**Schwierigkeit:** **≈ +5 %** (bleibt Normalkampf).

### Arena (medium/hard)
Keine eigenen Gegner. **Notiz für den Umsetzer:** Bei „hard“ (zwei Elites) Kombinationen ausschließen, deren Gimmicks sich stapeln: Necromancer + Lich King, Mirage Djinn + Scarab Queen (Platzgrenze 5), Dwarf Thane + Granite Titan.

---

## Ergebnis-Tabelle Schwierigkeit (Überschlag, 2 Helden, Biom 1)

| Gegner | D vorher → nachher | EHP vorher → nachher | Gesamt |
|---|---|---|---|
| Morrgan | gleich | −5 % / +5 % HP | ≈ 0 % |
| Malgrath | 20,7 → 22,4 | −2 % | ≈ +2 % |
| Vaelor | 13,0 → 11,5 | 170 → 188 | ≈ −2 % |
| Khepri | −3 % | 215 → 213 | ≈ −4 % |
| Elder Thornwood | 20,7 → 20,0 | 141 → 141 | ≈ −3 % |
| Bloodbloom Queen | 6,0 → 6,3 | 147 → 141 | ≈ +3 % |
| Briarblade Twins | 18,5 → 17,6 | 140 → 142 | ≈ −4 % |
| Bramble Golem | 16,2 → 15,5 | 136 → 132 | ≈ −7 % |
| Vampire Lord | 18,3 → 16,9 | 141 → 145 | ≈ −5 % |
| Lich King | 12,5 → 12,1 | 108 → 114 | ≈ +3 % |
| Necromancer | 16,9 → 17,8 | 115 → 111 | ≈ +5 % |
| Phantom Duelist | +7 % | −4 % | ≈ +3 % |
| Iron Juggernaut | 14,3 → 15,8 | 138 → 126 | ≈ 0 % |
| Granite Titan | 10,0 → 11,7 | 219 → 195 | ≈ +4 % |
| Dwarf Thane | 15,3 → 16,2 | 124 → 130 | ≈ +8 % |
| Storm Rune-Shaman | 22,9 → 22,8 | gleich | ≈ 0 % (⚠ bis +30 % ohne Multi-Hit) |
| Colossal Sandworm | 11,7 → 12,3 | −5 % | ≈ 0 % |
| Scarab Queen | 17,5 → 16,4 | 142 → 154 | ≈ +2 % |
| Cactus Warlord | 24,1 → 25,1 | gleich | ≈ +4 % |
| Mirage Djinn | 22 → 21,7 | 180 → 170 (Zeit) | ≈ −7 % |
| Furious Blacksmith | 12,7 → 11,7 | gleich, Fokus-Risiko | ≈ +1 % |
| Hollow Crown Demon | 17,3 → 17,0 | gleich | ≈ −2 % |
| Crystal Giant | 10,0 → 10,5 | gleich | ≈ +5 % |
| Spirit of the Bear | 8,0 → 7,7 | 126 → 136 | ≈ +4 % |
| Wolf / Serpent / Falcon Spirit | | | +5 % / 0 % / +8 % |
| Master of the House | | | ≈ +4 % |
| Hired Blades / Poachers | | | 0 % / +5 % |

Alle innerhalb ±10 %, im Mittel ≈ +1 %. Größte Unsicherheit: Malgrath (Spielerverhalten), Serpent Spirit (DoT), Rune-Shaman (deckabhängig), Mirage Djinn (wie oft Teams den Schatten übersehen).

## Offene Fragen
1. Morrgan: Sollen erzeugte Token-Karten nur halb zählen?
2. Mirage Djinn: HP 155 (wie freigegeben, ohne Phasing) oder Alternative „Intangible, solange Mirages stehen“ mit HP 112?
3. Hired Blades: Bonus-Gold beim Purse gewünscht (Ökonomie)?
4. Arena hard: Kombinations-Ausschlüsse so in Ordnung?
5. Dwarf Shield-Bearer: neuen Diener anlegen (eigenes Bild) oder vorhandenen Dwarf Shieldwall als Diener nutzen?

## Notiz für den Umsetzer
- Neue Mechaniken als Statussymbole (Regel 11), Helden-Debuffs mit `DBF_FX`/`DBF_COL`/Klang (Regel 12), feste Mechaniken in `LOCKED_BUFFS` (Regel 14).
- Neue Statussymbole müssen in die Status-Kachel passen (innen ca. 19×18 px, Regel 11b): `tests/stfit_measure.py`, Korrektur über `ST_FIT` in `ev2/c30/stfit.js`.
- Artwork: flach, kräftige Farben, dunkle Kontur, Glanz sehr dezent (Regel 1b); pro Gegner vorher/nachher als Bild zur Freigabe zeigen (Regel 17b).
- Nach dem Umbau: `tools/gegnerliste.py` neu erzeugen, Projekt-Dok `into-the-abyss/gegnerliste.md` aktualisieren (Regel 15); Event-Gegner → `into-the-abyss/events-uebersicht.md` anpassen.
- Sim-Bot (`tools/sim_bot.js`) braucht Logik für Dekrete, Schichten, Mirages, Grip-Befreiung, Thief/Prey/Quarry.
- Schwierigkeit per Sim prüfen (Methode oben), Ziel ±10 %.
- Im Code gibt es zwei `SMITH`-Fassungen (alte mit Thorns 2); vor dem Umbau prüfen, welche gilt, und die tote entfernen.
- Bauen nur mit `flock /tmp/build.lock sh -c 'sh tools/build.sh'`, Tests nur auf privater Kopie der game.html.
