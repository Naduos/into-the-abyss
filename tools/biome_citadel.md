# Neues Biom: The Clockwork Citadel (Entwurf)

Stand: 06.12.2026, **nur Entwurf, kein Code**. Grundlage: `CLAUDE.md` (Regel 11, 14, 15, 16, 17b, Checkliste „Neues Biom“), `tools/elite_boss_rework.md`, Gegnerliste (Build vom 06.12.), `AFFIXES`/`AFX`/`BIOMES`/`EVENT_TYPES` in der gebauten HTML.

**Werte-Konvention (wie Gegnerliste/Rework-Dok):** alle Zahlen sind Basiswerte im 1. Biom bei 1 Held, ohne Raum-Skalierung. Im Spiel kommen dazu: Aktionsstärke normale Gegner ×0,85, Elites/Bosse ×1,45, Biom-Faktor, `PARTY_DMG`, HP × `ENEMY_HP_MULT` × `PARTY_HP`, die normalen `up`-Stufen (`UP_ATK`, `UP_BLK`, `UP_HEAL`) und die Gruppengrößen-Faktoren. HP-Schwellen als „% max HP“, Treffer-Zähler skalieren mit der Heldenzahl, Foil/Upgrade verdoppeln nie Gegner-Schwellen.
**Alle Gimmick-Status sind Unremovable** (`LOCKED_BUFFS`, Tooltip-Zusatz „Unremovable“), außer ausdrücklich „reinigbar“.

Legende: **[Nutzer]** = vom Nutzer so entschieden, **[Vorschlag]** = zusätzlicher Entwurf zur Freigabe, ⚠ = Auffälligkeit/Risiko.

---

## 0. Biom-Rahmen

### BIOMES-Eintrag
```
citadel: {name:'The Clockwork Citadel', font:"'IM Fell English SC', serif", color:'#f0c070', glow:'#9a5a1a',
  sub:'The city never stops ticking. Every gear turns for its mad king.',
  affixes:['rust', 'steamVents', 'windUpKey'], minion:'drone', boss:'gearheart',
  normals:[16 Keys unten], elites:['juggernaut','brasshydra','gearworktwins','greatclock']}
```
- **Schrift:** `IM Fell English SC` (viktorianischer Buchdruck, passt zu Messing-Schildern). Alternative: `Rye`. Muss in den Google-Fonts-Link (`family=IM+Fell+English+SC`) – ⚠ Notiz für den Umsetzer: prüfen, ob die exe offline auf eingebettete Fonts angewiesen ist; dann wie die anderen Biom-Schriften einbetten.
- **Farbe:** Messing `#f0c070`, Glow Kupferbraun `#9a5a1a`.
- **Untertitel (Intro):** „The city never stops ticking. Every gear turns for its mad king.“
- **Intro-Screen:** Titel in Messing mit leichtem Dampf, der von unten durch die Schrift zieht; hinter dem Titel ein großes Zahnrad, das sich langsam dreht (1 Zahn pro Tick, mit hörbarem Tick).

### Neue Regel Biom-Reihenfolge [Nutzer]
**Notiz für den Umsetzer:** Die 4 Biome eines Runs werden zufällig aus dem Pool aller Biome (`BIOME_KEYS`, jetzt 5) gewählt, jedes höchstens einmal pro Run (Ziehen ohne Zurücklegen mit dem Run-Seed, `rng()` – Koop-synchron). Biom-Stufe (`S.biomeIdx`) bleibt die Position im Run (0–3), nicht der Biom-Typ; alle `AFX`-Werte und `up`-Stufen hängen weiter an der Position. Steht bereits in `CLAUDE.md` (06.12.). Folgen: Biom-Events mit Boss-Bezug müssen in jedem Biom-Slot funktionieren; die Klassenwahl-/Map-Vorschau darf keine feste Reihenfolge mehr anzeigen; Sim (`tools/sim.js`) muss Zufallsreihenfolge kennen.

---

## 1. Affixe (gelten wie alle Affixe im ganzen Biom)

Neue `AFX`-Werte (t = Biom-Stufe 0–3):
```
rustMax: 3 + t, rustBurn: 2, ventEvery: 2, vent: 5 + t (% max HP), windTurns: 4, windStr: 1, windStart: t >= 2 ? 1 : 0
```

### Rust [Nutzer] – `rust`
- **Regel:** Jede Angriffs-Aktion, die beim Ziel HP-Schaden macht (nach Block), gibt dem Ziel **1 Rust** – für Helden **und** Gegner. Mehrfachtreffer/Area: pro Ziel höchstens 1 Rust pro Karte bzw. Gegneraktion (sonst stapelt Area-Spam absurd). Max `rustMax` (3/4/5/6).
- **Wirkung:** In jeder Runde gehen die **ersten N Punkte Block** verloren, die die Einheit gewinnt (N = Rust). Danach normal. (Umsetzung: pro Einheit und Runde Zähler `rustEaten`; Block-Gewinn zieht erst davon ab.) Das ist bewusst anders als Brittle (pro Karte, nur Karten): Rust trifft jede Block-Quelle, aber nur einmal pro Runde.
- **Entfernen:** Cleanse entfernt alle Rust (zählt als ein Debuff). Jeder Burn-Tick entfernt **2 Rust** (`rustBurn`). Kein natürlicher Abbau, darum die Obergrenze.
- **Status:** `rust` (Debuff, Zahl = Stapel, reinigbar). Tooltip EN:
  „Rust N: the first N Block gained each round is lost. Cleanse removes Rust, and every Burn tick removes 2.“
  Affix-Text (`desc`): „Every attack that deals HP damage inflicts 1 Rust (max X) – on heroes and enemies. Rust eats the first Block gained each round.“
- **Symbol:** Eine Schraubenmutter, halb orange-braun zerfressen, drei Rostflecken; Kontur dunkelbraun. `DBF_COL` `#c0602a`. Animation (`DBF_FX`): orange Rostflocken bröckeln vom Ziel nach unten, kurzes Knistern; Klang: trockenes Kratzen + leises Metallknarzen.
- **Icon Affix-Leiste:** dieselbe Mutter. `AFX_COL.rust = '#d0783a'`.
- **Gegenspiel:** Cleanse-Karten werden wertvoll; Burn-Klassen entrosten Gegner (Nachteil) bzw. sich selbst (Vorteil). Tanks/Block-Decks leiden am meisten – gewollt, Biom-Thema „Rüstung rostet“. ⚠ Für Block-Helden (Thornwarden, Paladin) spürbar härter als Stoneskin/Iron Veins. Bei Rust 3 verliert ein Held ~3 Block pro Runde, also etwa so viel wie Stoneskin gibt – vertretbar.

### Steam Vents [Nutzer] – `steamVents`
- **Regel:** Alle 2 Runden (Runde 2, 4, 6 …) zu Rundenbeginn, vor dem Heldenzug, schießt ein Dampfstoß aus dem Bodengitter zwischen den Fronten: trifft den **vordersten Helden** und den **vordersten Gegner** für **5 % ihrer max HP** (+1 % pro Biom-Stufe; mind. 1). **Ignoriert Block** (sonst wirkungslos bei 5 %). Taunt lenkt nicht um – es zählt die Position.
- **Status/Anzeige (Regel 11):** Kein Schwebetext außer der Schadenszahl. Auf dem Bodengitter in der Mitte ein kleines Manometer-Symbol mit Countdown-Zahl (2 → 1 → Stoß). Eine Runde vorher glüht das Gitter orange und zischt leise. Auf dem Affix-Icon dieselbe Zahl.
  Tooltip EN: „Steam Vents: in N rounds, steam bursts between the front lines. The frontmost hero and the frontmost enemy take damage equal to X% of their max HP. Ignores Block.“
  Affix-Text: „Every 2nd round, a burst of steam hits the frontmost hero and the frontmost enemy for X% of their max HP. Ignores Block.“
- **Symbol:** Bodengitter (3 Stäbe) mit weißer Dampfsäule. `AFX_COL.steamVents = '#e8e8e0'`.
- **Gegenspiel:** Rotation/Positionswechsel (wo möglich), Heilung auf den Front-Helden; trifft genauso den Gegner-Tank (Elites/Bosse als einzige Einheit vorne kassieren es jedes Mal).
- **Elites:** Der Iron Juggernaut verliert durch einen Dampfstoß **1 Pressure** (der Kessel bläst mit ab) – kleine, sichtbare Synergie.

### Wind-Up Key [Nutzer] – `windUpKey`
- **Regel:** Alle Gegner starten den Kampf **aufgezogen**: `windUp` 4 (Zahl = verbleibende Züge). Zu Beginn jedes eigenen Zuges: +1 Stärke, `windUp` −1. Bei 0 läuft der Schlüssel ab; **die gewonnene Stärke bleibt** (Vorschlag, siehe offene Frage 1). Ab Biom-Stufe 2 gibt der erste Tick +2 statt +1 (`windStart`), also max +5.
- **Gegenspiel:** Ein **ausgefallener Zug** (Frozen, Stun-Effekte, Choking, Staggered …) zählt `windUp` trotzdem herunter, gibt aber **keine** Stärke („the spring unwinds in vain“). Früh töten oder früh einfrieren lohnt sich.
- **Beschworene Gegner** (Drohnen, Eier …) starten mit `windUp` 2.
- **Status:** `windUp` (Buff, Unremovable, Zahl = Züge). Tooltip EN:
  „Wind-Up N: gains 1 Strength at the start of each of its next N turns. A skipped turn still winds down, but gives no Strength. Unremovable.“
  Affix-Text: „Enemies start wound up: +1 Strength at the start of each of their first 4 turns. Skipped turns give nothing.“
- **Symbol:** Messing-Aufziehschlüssel (Ovalgriff mit zwei Ohren), dreht sich beim Tick um 90°. Bei 0 verschwindet das Symbol (Stärke-Symbol bleibt). `AFX_COL.windUpKey = '#f0c070'`.
- **Optik:** Jeder Gegner bekommt im Kampf einen kleinen Messing-Schlüssel im Rücken (Overlay-Sprite, generisch), der sich pro Tick dreht und bei 0 stehen bleibt.
- ⚠ Erstes Affix, das nur Gegnern hilft (Blood Moon/Restless Dead haben Vorbilder). Stärke +4 auf jedem Gegner ist über einen langen Kampf deutlich – vergleichbar mit Witching Hour (+2 pro Treffer für alle ab Runde 4). Sim prüfen.

---

## 2. Diener (Minion)

### Drone – `drone` · Archer · 8–11 HP
- **Zap** – Angriff 5
- **Needle Drop** – Piercing Attack 4
- **Hover** – Block 4
- *Optik:* Fußballgroße Messingkugel mit zwei schnurrenden Propellern oben, ein grünes Linsenauge, unten eine kleine Nadelkanone. Schwebt leicht auf und ab (2 px). Tod: Propeller fliegen weg, Kugel fällt mit „Plonk“ und rollt aus dem Bild.
- Hinweis: erster Archer-Diener (Wald Healer, Gipfel Tank, Wüste Berserker, Nacht siehe `nightbat`).

---

## 3. Normale Gegner (16)

Je Rolle: erste Zeile = Nutzer-Vorschlag **[Nutzer]**, zweite = **[Vorschlag]** Zusatzvariante. Werte im Stil der anderen Biome (Biomstufe-neutral, `up`-Stufen wie gewohnt über die `K`-Bausteine).

### Tank
- **Brass Golem** `brassgolem` · Tank · 30–35 HP · Armor 2 **[Nutzer]**
  - **Brass Bulwark** – Block 8, Bulwark 20%
  - **Clang!** – Block 6, Taunt *(nur vorne)*
  - **Hammer Arm** – Front Attack 10
  - *Optik:* Breiter, kurzbeiniger Messingkörper wie ein Kessel, Nieten an allen Kanten, Rundkopf mit einem gelben Bullauge, rechter Arm ein Dampfhammer. Tod: Kessel platzt seitlich auf, Dampf, Kopf rollt.
- **Gatehouse Automaton** `gatehouse` · Tank · 28–33 HP **[Vorschlag]**
  - **Shutters Down** – Block 10
  - **Halt!** – Block 5, Taunt *(nur vorne)*
  - **Portcullis Slam** – Front Attack 9, Brittle 1
  - *Optik:* Wandelndes Stadttor: rechteckiger Eisenrumpf mit Fallgitter als Brust (fährt bei Block herunter), zwei rote Signallampen als Augen, Stummelbeine. Tod: Fallgitter kracht herunter, Lampen erlöschen.

### Berserker
- **Sawrunner** `sawrunner` · Berserker · 29–34 HP **[Nutzer]**
  - **Buzzsaw** – Front Attack 13
  - **Saw Frenzy** – Front Attack 4×3
  - **Rev Up** – Block 4, Stärke 1
  - *Optik:* Schlanker Zweibeiner (Strauß-Haltung), statt Armen zwei Kreissägen, Auspuff im Rücken mit Rußwölkchen. Tod: Sägen laufen aus, er kippt nach vorn, Sägeblatt rollt weg.
- **Piston Brute** `pistonbrute` · Berserker · 32–37 HP **[Vorschlag]**
  - **Piston Slam** – Front Attack 14
  - **Double Stroke** – Front Attack 7×2
  - **Ramrod** – Piercing Attack 11
  - *Optik:* Gorilla-artige Eisenmaschine, Fäuste auf zwei sichtbaren Kolben, Schornsteine auf den Schultern. Tod: Kolben blockieren, Dampf schießt aus den Gelenken, er sackt auf die Knie.

### Assassin
- **Clockwork Spider** `clockspider` · Assassin · 19–23 HP **[Nutzer]**
  - **Needle Bite** – Back Attack 12
  - **Wire Snare** – Back Attack 5, Weak 1 *(Abklingzeit 3)*
  - **Skitter into the Gears** – Block 4, verschwindet (Intangible) *(Abklingzeit 3)*
  - *Optik:* Kupferspinne, Körper ein offenes Uhrwerk (sichtbare Zahnräder drehen sich), 8 dünne Federbeine, Nadelstachel. Tod: Beine federn in alle Richtungen ab, Zahnräder kullern.
- **Spring-Heel Stalker** `springheel` · Assassin · 20–24 HP **[Vorschlag]**
  - **Spring Leap** – Back Attack 13
  - **Rusty Shiv** – Angriff 7, Rust 2
  - **Smoke Puff** – Block 4, verschwindet (Intangible) *(Abklingzeit 3)*
  - *Optik:* Dürre Gestalt in Mantel und Zylinder, Gesicht eine Porzellanmaske, Sprungfedern unter den Stiefeln. Tod: Federn schnellen ihn hoch, er zerfällt in der Luft in Mantel + Hut, die herunterfallen.

### Archer
- **Rivet Gunner** `rivetgunner` · Archer · 15–18 HP **[Nutzer]**
  - **Rivet Shot** – Angriff 12
  - **Through-Rivet** – Piercing Attack 11
  - **Rivet Spray** – Splash Attack 3
  - *Optik:* Kleiner Arbeiter-Automat mit Schweißerbrille, auf der Schulter ein Nietengewehr mit Trommelmagazin. Tod: Magazin verschießt sich ziellos (2–3 Nieten fliegen), er kippt um.
- **Steam Harpooner** `harpooner` · Archer · 16–19 HP **[Vorschlag]**
  - **Harpoon** – Angriff 12
  - **Chain Harpoon** – Piercing Attack 10
  - **Scattershot** – Splash Attack 4
  - *Optik:* Hafenarbeiter-Automat mit Dampf-Harpunenkanone, Kette um die Schulter, Ölzeug-Hut. Tod: Kanone löst ins Leere aus, Kette zieht ihn rückwärts aus dem Bild.

### Warlock
- **Rust Alchemist** `rustalchemist` · Warlock · 14–18 HP **[Nutzer]**
  - **Corroding Mist** – Rust 2, auf ALLE Helden
  - **Acid Flask** – Splash Attack 6, Rust 1
  - **Vial Toss** – Angriff 9
  - *Hinweis:* `rust` ist ein eigener Debuff und funktioniert auch ohne das Rust-Affix (gleicher Tooltip). Max-Stapel ohne Affix: 3 + Biom-Stufe.
  - *Optik:* Gebeugter Alchemist mit Gasmaske, Glaskolben mit orange-brauner Flüssigkeit am Gürtel, Mantel voller Rostflecken. Tod: Kolben zerbricht, orange Wolke, er sinkt in sich zusammen.
- **Smog Weaver** `smogweaver` · Warlock · 15–18 HP **[Vorschlag]**
  - **Choking Smog** – Poison 1, auf ALLE Helden
  - **Soot Splash** – Splash Attack 6, Weak 1
  - **Gas Jet** – Angriff 9
  - *Optik:* Schlanke Gestalt aus Ofenrohren, Kopf ein Schornstein mit grünlichem Rauch, Hände wie Blasebälge. Tod: Rohre fallen auseinander, letzter grüner Rauchring steigt auf.

### Mage
- **Tesla Coil** `teslacoil` · Mage · 13–17 HP **[Nutzer]**
  - **Arc Storm** – Area Attack 5
  - **Lightning Arc** – Angriff 12
  - **Capacitor** – Block 6, Stärke 1
  - *Optik:* Hohe Kupferspule auf drei Beinen, oben eine Glaskugel mit violett-blauen Blitzen; bei Capacitor wird die Kugel heller. Tod: Kugel platzt, Funkenregen, Spule kippt.
- **Boiler Imp** `boilerimp` · Mage · 14–17 HP **[Vorschlag]**
  - **Scald** – Area Attack 5, Burn 1
  - **Steam Bolt** – Angriff 11
  - **Pressure Valve** – Block 7
  - *Optik:* Kleiner, runder Kessel mit Armen und frechem Kesselgesicht (Ofentür als Mund, Glut darin), Pfeife auf dem Kopf. Tod: Pfeife pfeift schrill, Kessel kippt, Glut erlischt.

### Summoner
- **Workmaster** `workmaster` · Summoner · 16–20 HP **[Nutzer]**
  - **Assemble Drone** – Block 4, beschwört Drone *(wenn Platz, Abklingzeit 2)*
  - **Wrench Throw** – Angriff 9
  - **Tune-Up** – Block 4, Stärke für alle Verbündeten 1
  - *Optik:* Vorarbeiter-Automat mit Lederschürze, Schweißerbrille hochgeschoben, Schraubenschlüssel in der Hand, Werkzeugkiste auf dem Rücken, aus der Drohnenteile ragen. Tod: Werkzeugkiste klappt auf, Teile fallen heraus.
- **Assembly Line** `assemblyline` · Summoner · 17–20 HP **[Vorschlag]**
  - **Print Drone** – beschwört Drone *(wenn Platz, Abklingzeit 2)*
  - **Spark Shower** – Area Attack 4
  - **Conveyor Slam** – Angriff 10
  - *Optik:* Fahrbares Fließband-Modul mit zwei Greifarmen und einem Stempel; auf dem Band liegt eine halbfertige Drohne. Tod: Band reißt, Greifarme erschlaffen.

### Healer
- **Oilcan Mechanic** `oilcan` · Healer · 14–17 HP **[Nutzer]**
  - **Oil Up** – heilt schwächsten Verbündeten 9, Cleanse (neuester Debuff, ganz) *(wenn jemand verletzt ist)*
  - **Grease the Gears** – Block 4, Cleanse (neuester Debuff, ganz) *(wenn ein Verbündeter Debuffs hat)*
  - **Spanner Tap** – Angriff 7
  - *Optik:* Kleiner, runder Automat in Form eines Ölkännchens (Tülle als Nase), Arme mit Schraubenschlüssel und Pinsel, tropft Öl. Tod: kippt um, Öllache breitet sich aus.
- **Steam Medic** `steammedic` · Healer · 15–18 HP **[Vorschlag]**
  - **Warm Steam** – heilt alle Verbündeten 4 *(ab Biom 3 zusätzlich Cleanse, wenn jemand verletzt ist)*
  - **Descale** – Block 3, Cleanse (Hälfte aller Debuffs) *(wenn ein Verbündeter Debuffs hat, Abklingzeit 3, ab Biom 2)*
  - **Bellows Puff** – Splash Attack 5
  - *Optik:* Hoher, schmaler Automat mit Blasebalg-Brust, Arztkoffer, Kopf mit Messing-Stethoskop und rotem Kreuz-Ventil. Tod: Blasebalg fällt ein, letzter Dampfstoß, Koffer springt auf.

**Notiz für den Umsetzer:** Angriffs-/Todes-Animationen je Gegner (Grafiker). Aufstellung wie gewohnt (Tanks vorne). Rust auf Gegnerattacken (`rust:n` im Move) braucht eine neue Move-Eigenschaft samt Intent-Symbol.

---

## 4. Elites (4)

Referenz (2 Helden, Basiswerte, Methode wie `elite_boss_rework.md`): Iron Juggernaut D 15,8 / EHP 126; Ziel aller neuen Elites ±10 % davon.

**Gegenspiel-Verteilung im Biom** (damit nicht alles „große Treffer“ belohnt):
| Elite | Gegenspiel |
|---|---|
| Iron Juggernaut | Ice / Rhythmus (Venting-Fenster) |
| Brass Hydra | Gebündelter Schaden auf ein Ziel pro Runde |
| Gearwork Twins | Zug-Ausfall (Freeze/Stun) / Ziel-Priorität |
| The Great Clock | Viele Einzeltreffer |

### 4.1 Iron Juggernaut → wechselt aus den Bergen **[Nutzer]**
- **Werte unverändert** (HP 125, Zyklus 5: Grind 7 + Block 14 → Piston Punch Pierce 8 Brittle 1 → Steamroll F14 → Full Steam! F12 auf vordersten + dahinter → Venting: keine Aktion, `overheated` Vulnerable 2, Druck 0). Pressure 0–3, +2 Schaden pro Punkt, je Ice-Stapel −1 Druck, Frozen verschiebt den Zyklus.
- **Neu im Citadel:** Steam-Vents-Dampfstoß auf ihn senkt Pressure um 1 (Tooltip-Satz ergänzen: „Steam Vents also release 1 pressure.“ – nur, wenn das Affix aktiv ist). Rust-Affix trifft seinen Grind-Block (gewollt: Gegenspiel für Nicht-Ice-Teams).
- **Optik-Anpassung:** Von „Zwergen-Kriegsmaschine“ zu Citadel-Kriegsmaschine: Messing statt Eisengrau als Hauptfarbe, Zahnrad-Emblem statt Zwergenrune auf der Brust, Manometer und Kamin bleiben. Gimmick-Zustände wie bisher (Dampfwolke wächst mit Pressure, Venting: weißer Dampf aus allen Fugen, Körper leicht rot).
- ⚠ **Gefunden:** Gegnerliste-Generator-Text (`elites2.js` Zeile ~530) sagt „+3 Schaden pro Punkt“, Code und Tooltip rechnen +2. Beim Umzug den Text auf +2 korrigieren.
- **Schwierigkeit:** ≈ 0 % (Vent-Synergie ≈ −2 %, durch Wind-Up-Affix ausgeglichen).

### 4.2 Brass Hydra → „Threaded Heads“ **[Nutzer-Idee, Werte Vorschlag]**
**Idee:** Ein Messing-Rumpf mit 3 mechanischen Köpfen an Schraubhälsen. Jeder Kopf ist ein **eigenes Ziel**. Ein Kopf, der bis Rundenende nicht ganz abgeschraubt ist (HP > 0), schraubt sich wieder fest: volle HP.
- **Einheiten:** Rumpf **80 HP** (die Elite; stirbt er, fallen alle Köpfe ab = Sieg). Köpfe je **18 HP** (eigene Einheiten, skalieren wie Gegner-HP). 1–2 Helden: 3 Köpfe, 3–4 Helden: 4 Köpfe (Platzgrenze 5 genau erreicht).
- **Gimmick `threaded` (an jedem Kopf):** Am Ende jeder Heldenrunde: jeder Kopf mit HP > 0 heilt auf volle HP („screws back on“, kleines Schraub-Wirbel-FX, kein Schwebetext außer Heilzahl). Kopf bei 0 → abgeschraubt: fällt scheppernd ab, der Rumpf erleidet **10 % seiner max HP** Schaden (Gewinde reißt) und ist **Vulnerable 1**.
- **Ersatzköpfe `spareHeads`** (Rumpf, Zahl): Start 1 (3–4 Helden: 2). Rumpf-Aktion **Spare Head** schraubt einen neuen Kopf mit 50 % HP an, nur wenn ein Kopf fehlt.
- **Köpfe (handeln jede Runde alle, feste Aktion je Kopf, unterscheidbar an Farbe):**
  - **Saw Head** (rot) – **Saw Bite**: Front Attack 6
  - **Furnace Head** (orange) – **Furnace Breath**: Area Attack 3, Burn 1
  - **Drill Head** (blau) – **Drill Lance**: Piercing Attack 5, Brittle 1
  - **Clamp Head** (grün, nur 3–4 Helden) – **Clamp**: Angriff 7, Weak 1
- **Rumpf-Zyklus 3:** **Tighten Bolts** (Block 6 für jeden Kopf) → **Tail Sweep** (Front Attack 8) → **Spare Head** (wenn Kopf fehlt und Ersatz da, sonst **Oil Hiss**: Block 12).
- **Status EN:**
  - `threaded` (Kopf): „Threaded: at the end of your round, if this head is not fully unscrewed, it screws itself back on and heals to full. Unremovable.“ Symbol: Schraube mit Gewinde und Kreispfeil, Messing.
  - `spareHeads` (Rumpf): „Spare Heads N: can screw on N new heads with half HP.“ Symbol: kleiner Kopf mit Plus.
  - Rumpf passiv `torn` (kein Status nötig; Vulnerable 1 normal).
- **Gegenspiel:** Pro Runde einen Kopf gemeinsam ganz abschrauben (Koop: absprechen!), Area verteilt sinnlos. Alternativ Köpfe ignorieren und den Rumpf hauen (mehr Schaden einstecken). Jeder abgerissene Kopf schadet dem Rumpf – Fokus lohnt doppelt.
- **Optik:** Liegender Messing-Drachenrumpf auf Gliederfüßen, Rücken mit Nieten und Ventilen. Hälse sind sichtbare Gewindestangen. Köpfe: Säge-Kiefer (rot), Ofenmaul mit Glut (orange), Bohrer-Schnauze (blau), Zangenmaul (grün). **Zustände:** Kopf beschädigt = halb herausgedreht (Gewinde sichtbar, schief); abgeschraubt = Hals endet in sprühendem Gewinde-Stumpf mit Funken; wieder festgeschraubt = Kopf dreht sich 1 Umdrehung zurück in Position. Rumpf unter 50 %: Dampf aus Rissen.
- **Schwierigkeit:** D alle Köpfe 6 + 8 + 9,5 = 23,5 + Rumpf Ø 2,7 ≈ 26 (hoch), fällt mit jedem Kopf um 6–9. Mit „mittel“ (1 Kopf in Runde 2, 1 in Runde 4) Ø D ≈ 17. EHP Rumpf 80 + Block + 2×Kopf-Bonusschaden → ≈ 118 (Köpfe zählen nicht, sind Wahl). **≈ +2 %**. ⚠ Teams, die Köpfe nie fokussieren: bis +25 %.
- **Notiz für den Umsetzer:** Köpfe als `summoned`-artige Einheiten ohne Flucht (dürfen nicht fliehen) mit Rumpf-Bindung (wie Eier der Scarab Queen). Heilen der Köpfe am Ende der **Helden**runde (nicht Gegnerrunde), damit Gift/Burn-Ticks im Gegnerzug nicht zählen. Head-Intents an den Köpfen anzeigen.

### 4.3 Gearwork Twins → „In Sync“ **[Nutzer-Idee, Werte Vorschlag]**
**Idee:** Zwei Uhrwerk-Fechter **Tick** und **Tock** greifen nur **gemeinsam im Takt** an (eine gemeinsame Absicht, auf beiden angezeigt, durch eine pulsierende Messing-Linie verbunden). Fällt einer aus (Zug verloren durch Frozen oder Stun-Effekte), kommt der andere aus dem Takt und setzt ebenfalls aus.
- **HP:** Tick **56**, Tock **56**.
- **Gemeinsamer Zyklus 3:**
  1. **Pincer** – Tick Front Attack 9, Tock Back Attack 9
  2. **Crossfire** – beide Piercing Attack 7 auf dasselbe Ziel
  3. **Mainspring** – beide Block 8, **Tempo +1**
- **Tempo** (`tempo`, beide teilen den Wert, max 3): +2 Schaden pro Punkt auf alle gemeinsamen Angriffe.
- **Out of Sync** (`outOfSync`, Flag): Verliert ein Zwilling einen Zug (Frozen, mindStun/sgStun/dreamStun usw., alles was den Zug überspringt), setzt der andere in diesem Gegnerzug ebenfalls aus („Recalibrating“-Absicht: keine Aktion), **Tempo fällt auf 0**, der Zyklus rückt nicht weiter. Beide nehmen bis zum nächsten Zug 15 % mehr Schaden.
- **Stirbt einer:** Der Überlebende wird `offBeat`: handelt allein, nutzt jede Runde seine eigene Hälfte des nächsten Zyklus-Schritts (Pincer 9 / Crossfire P7 / Mainspring Block 8), +2 Stärke („Rushed“), kein Tempo mehr. Kein Wiederbeleben (Unterschied zu Briarblade Twins!).
- **Status EN:**
  - `inSync`: „In Sync: Tick and Tock only act together. If one loses a turn, the other falls out of sync and skips too. Unremovable.“ Symbol: zwei ineinandergreifende Zahnräder (eins Kupfer, eins Silber).
  - `tempo`: „Tempo N: their joint attacks deal +2 damage per point. Resets when they fall out of sync.“ Symbol: Metronom, Pendel schlägt bei jeder Stufe weiter aus.
  - `outOfSync`: „Out of Sync: skips this turn and takes 15% more damage until its next turn.“ Symbol: zwei Zahnräder, auseinandergesprungen, roter Blitz dazwischen.
  - `offBeat`: „Off Beat: its twin is gone. Acts alone every turn with +2 Strength.“ Symbol: ein einzelnes Zahnrad mit Sprung.
- **Gegenspiel:** Ice/Stun auf **einen** Zwilling = zwei Züge gespart und Tempo zurückgesetzt (ccImmune verhindert Dauer-Freeze). Ohne Kontrolle: einen fokussieren, dann ist der Rest halb so stark. Koop: ein Held friert, der andere bursted im 15 %-Fenster.
- **Optik:** Zwei schlanke Uhrwerk-Fechter in Spiegelpose, Tick in Kupfer mit Degen rechts, Tock in Silber mit Degen links, Köpfe als kleine Uhrzifferblätter (Zeiger drehen sich synchron). **Zustände:** In Sync = beide Zeiger zeigen dieselbe Zeit, dünne Messinglinie zwischen den Brustzahnrädern; Out of Sync = Zeiger springen wild, Linie reißt mit Funken, beide taumeln; Off Beat = verbliebener Zwilling mit rot rotierendem Zeiger, zerrissene Linie hängt herab.
- **Schwierigkeit:** D Ø (18 + 21 + 0)/3 = 13 + Tempo Ø 2,7 → ≈ 15,7; EHP 112 + Block 16 je Zyklus ≈ 128. Mit „mittel“ (1 Out of Sync pro 4 Runden) ≈ **−4 %**. ⚠ Teams ohne Ice/Stun ≈ +3 %.

### 4.4 The Great Clock → „Midnight“ **[Nutzer]**
**Idee:** Eine lebende Turmuhr. Ihre Zeiger zeigen, **in wie vielen Zügen** der Riesenschlag **Midnight Toll** kommt. **Alle 3 Einzeltreffer** auf die Uhr drehen sie **1 Zug zurück** [Nutzer].
- **HP 116.**
- **Hours** (`hours`, Zahl = Züge bis Midnight Toll): Start **4**, max **6**. Jeder Uhr-Zug −1 (Chime −2). Bei 0 ersetzt **Midnight Toll** die Absicht, danach Hours = 4.
- **Zurückdrehen:** Jeder Treffer auf die Uhr aus einem Einzelziel-Angriff zählt (jeder Treffer eines Mehrfachtreffers einzeln; Area/Splash/Zufall/DoT nicht). Je **3** Treffer: Hours +1. **Höchstens 1× pro Runde** (3–4 Helden: 2×), sonst stoppt ein Mehrfachtreffer-Team die Uhr für immer. Zähler 0/3 sichtbar unter der Zahl (wie Storm Runes).
- **Zyklus 3 (normal):**
  1. **Pendulum Swing** – Front Attack 14
  2. **Cog Spit** – Splash Attack 8
  3. **Chime** – Block 12, Hours −2 (statt −1)
  - **Midnight Toll** (bei Hours 0) – Area Attack 20, danach Hours 4. Absicht zeigt den Schlag eine Runde vorher als Glocke mit roter Zahl.
- **Status EN:**
  - `hours`: „Hours N: Midnight Toll strikes in N turns. Every 3 single-target hits on the Great Clock turn it back 1 turn (once per round). Unremovable.“ Symbol: Zifferblatt, Stundenzeiger zeigt auf die jeweilige Position (N Stunden vor 12), Zähler-Punkte darunter.
  - Midnight Toll nutzt den normalen Intent mit Glocken-Icon (kein eigener Status).
- **Gegenspiel:** Mehrfachtreffer und viele kleine Angriffe drehen zurück; Block für den Toll stapeln. Perfektes Spiel verschiebt den Toll auf ~Runde 12 (Netto −1 Stunde pro Zyklus), d. h. er kommt praktisch nie – das ist der Gewinn fürs Gegenspiel (wie Vaelors Strahl).
- **Optik:** Hohe Standuhr aus dunklem Holz mit Messingbeschlägen auf zwei kurzen Uhrwerk-Beinen, Pendel als Waffe (schwingt beim Angriff heraus), Zifferblatt als Gesicht mit Augen in der 10 und 2. **Zustände:** Zeiger stehen sichtbar auf (12 − Hours); beim Zurückdrehen dreht der Zeiger rückwärts mit Ratschen-Geräusch; Hours 1 = Zifferblatt glüht rot, Gehäuse zittert; Midnight Toll = Glockenschlag, Schallwellen-Ringe über das ganze Feld; Chime = kleines Glockenspiel, goldene Noten.
- **Schwierigkeit:** ohne Gegenspiel Zyklus T1 F14, T2 Spl 12, T3 Block, T4 Toll A20×2 → D ≈ 16,5; „mittel“ (Toll jeden ~6. Zug) D ≈ 13,5. EHP 116 + Block ≈ 140 → **≈ −5 %**.

---

## 5. Boss: Archimedes Gearheart, the Clockwork King **[Nutzer-Idee, Werte Vorschlag]**

**Boss-Intro-Satz (EN):** „Splendid, fresh test subjects! Do hold still. This will be *very* educational.“
Kurzbeschreibung fürs Intro: „Archimedes Gearheart, the Clockwork King“ – Untertitel: „He built the city. Now he wants to see you take it apart.“

### Ziele
| Ziel | Basis-HP | Rolle |
|---|---|---|
| **Gearheart** (Thron/Körper, Boss) | **150** | HP-Locks bei 66,7 % / 33,3 % |
| **Saw Arm** | 24 | Frontangriff |
| **Cannon Arm** | 22 | trifft hintere Reihen |
| **Grabber Arm** | 22 | zieht Helden nach vorn |
| **Repair Arm** | 18 | heilt Arme |
- 5 Ziele = Platzgrenze. Arme skalieren wie Gegner-HP (`PARTY_HP`, Biom), keine Fluchtregel.
- **Jede Runde benutzt er 2 Arme**; die Absicht erscheint am jeweiligen Arm, der Körper zeigt „2 arms“ mit beiden Mini-Symbolen.

### Arm-Aktionen (Basis; Mk II = verbessert neu gebaut)
- **Saw Arm – Buzzsaw:** Front Attack 12 (Mk II 15)
- **Cannon Arm – Back-Row Shell:** Angriff 10 auf den **hintersten** Helden, Splash auf seinen Nachbarn (halb). Taunt lenkt nicht um. 3–4 Helden: zwei hinterste voll. Mk II 13. Solo: trifft den einen Helden.
- **Grabber Arm – Haul In:** Angriff 6 auf den hintersten Helden und **zieht ihn ganz nach vorn** (die anderen rücken eine Position zurück). Status `hauled` (1 Zug, Flag): „Hauled: dragged to the front by the Grabber Arm.“ Mk II zusätzlich Weak 1. Solo: kein Zug, stattdessen Weak 1.
- **Repair Arm – Patch Up:** heilt den am stärksten beschädigten Arm um 10 und gibt ihm Block 6; ist ein Arm im Neubau, −1 Runde Neubau. Ist alles heil: Block 10 für den Körper. Mk II heilt 14.
- **Fehlt ein geplanter Arm:** Körper nutzt **Steam Jet** (Angriff 8) als Ersatz.

### Phase 1 „Test Run“ (100 %–66,7 %)
- Arm-Rotation (4): **Saw + Cannon → Grabber + Saw → Cannon + Repair → Grabber + Cannon**. (Grabber vor Saw: der hergezogene Held frisst die Säge – Combo sichtbar über die Absicht.)
- **Neubau:** Zerstörter Arm → leerer Sockel mit Status `rebuild 3` am Körper (Zahl = Runden, pro Arm ein Symbol). Bei 0: Arm erscheint als **Mk II** (+30 % max HP, Werte oben). Nur einmal Mk II, danach wieder Mk II.
- Körper hat in P1 keine eigene Aktion (außer Ersatz Steam Jet).

### Phase 2 „The Upgrade“ (66,7 %–33,3 %)
- Beim Lock: **Nur die noch lebenden Arme** werden an den Thron geschweißt (kein Neubau mehr, leere Sockel bleiben leer). → Arme am Ende von P1 zerstören lohnt sich doppelt.
- **Shield Dome** (`dome`, Zahl in %): Körper nimmt **Dome %** weniger Schaden. Dome = 90 % × (aktuelle Arm-HP gesamt ÷ max Arm-HP aller 4 Arme). Sinkt also nur durch Schaden an Armen; Repair Arm hebt ihn wieder (Heilung = Dome hoch → Priorität!). Alle Arme tot = Dome 0 und zerbricht sichtbar.
- Arme bekommen **Overclocked** +2 Schaden. Weiter 2 Arme pro Runde (Rotation wie P1, fehlende übersprungen); jeder **3. Zug** zusätzlich Körper: **Dome Pulse** Area Attack 6.
- Status EN: „Shield Dome N%: Gearheart takes N% less damage. It is powered by his arms – damage to the arms weakens it. Unremovable.“ Symbol: Glaskuppel mit Sprüngen, Zahl = %.

### Phase 3 „Self-Destruct“ (33,3 %–0)
- Beim Lock: Dome erlischt. Der **Repair Arm** wird abgerissen (falls lebend), an seiner Stelle erscheint der **Reactor Core** (eigenes Ziel, nimmt keinen Schaden, nur Ice; Platzgrenze bleibt 5).
- **Meltdown** (`meltdown`, Zahl = Züge): Start **5**, −1 pro Boss-Zug. Bei 0: **Meltdown** – Area Attack 24 und Burn 2 auf alle Helden, **der Körper nimmt 20 % seiner max HP Schaden**, danach Meltdown = 3. (Kein Selbstmord-Sieg, keine Sofort-Niederlage; der Schlag ist hart, aber mit Block überlebbar.)
- **Kühlen:** Je **4 Ice** auf dem Reactor Core: Meltdown +1 (max 1× pro Runde, 3–4 Helden 2×, max 5). Core-Ice verfällt danach.
- Körper-Zyklus 2: **Spark Spray** Area 6 → **Flail** Front 14. Übrige Arme: **1 Arm pro Runde** (Rotation).
- Status EN:
  - `meltdown`: „Meltdown N: the reactor explodes in N turns. Cool the Reactor Core with Ice to delay it. Unremovable.“ Symbol: Atom-/Reaktorsymbol in Rot mit Zahl.
  - Reactor Core `coolant` (Zahl 0/4): „Reactor Core: immune to damage. Every 4 Ice cools it and delays the Meltdown by 1 turn.“
- ⚠ Ice ist an Gems/Klassen gebunden. Ohne Ice ist das Gegenspiel „vorher töten“: P3 = 50 Basis-HP in 5 Zügen, für 2 Helden ≈ 88 HP → schaffbar. Zur Not ein weiteres Kühlmittel (offene Frage 4).

### Optik
- **Archimedes:** Hagerer alter Erfinder mit wilden weißen Haaren, Monokel-Lupe vor dem rechten Auge (grün leuchtend), Messing-Krone aus Zahnrädern, grüner Gehrock. Sitzt in einem riesigen Messing-Kampfthron auf Raupenketten, Lehne mit Kesseln und zwei Schornsteinen. Vier Arme aus dem Thron: **Kreissäge** (rot lackiert), **Kanonenrohr** (schwarz mit Messingring), **Greifzange** (gelbe Warnstreifen), **Reparaturarm** (grün, mit Schweißbrenner und Ölkännchen).
- **Zustände:** Arm beschädigt = Funken aus dem Gelenk; zerstört = Stumpf mit Rauch, Sockel mit drehendem „Bau“-Zahnrad + Zahl; Mk II = Arm mit goldenen Nieten und blauem Leuchtstreifen. **P2:** grünlich-blaue Glaskuppel über dem Thron, Sprünge wachsen mit sinkendem Dome; Arme sind sichtbar angeschweißt (Schweißnähte glühen orange). **P3:** Kuppel zerbirst, Brust des Throns klappt auf, rot-oranger Reaktor pulsiert; ganze Figur blinkt rot im Takt des Countdowns (schneller bei 1–2), schwarzer Rauch aus den Schornsteinen, Archimedes lacht (kleine Animation, Kopf zurückgeworfen). Ice auf dem Core: Reifkristalle am Reaktor, Pulsieren verlangsamt sich.
- **Hintergrundwechsel:** P3 Kampfhintergrund mit roten Alarmlampen, die kreisen; Dampf wird rot angestrahlt.

### Koop-Skalierung
- HP aller Ziele über `PARTY_HP`; Schaden über `PARTY_DMG`.
- Solo: Grabber ohne Zug (Weak 1), Cannon trifft den Helden; Arm-Rotation unverändert.
- 3–4 Helden: Cannon trifft die zwei hintersten voll; Core-Kühlen und Meltdown-Aufschub 2× pro Runde.

### Schwierigkeit (Überschlag, 2 Helden)
D: P1 Ø 2 Arme ≈ 12 + 12,5 → ~21, P2 ~23, P3 ~18 + Meltdown (alle ~5 Züge A24×2 = 48 → ~10/Zug). EHP: Körper 150 + Dome-Fenster + Arm-Pflicht (P2 ≈ 50 % der Arm-HP nötig) ≈ 215. Vergleich Khepri (D 15,4/24,9/28,3, EHP 213) → **≈ +3 %**. Sim Pflicht.

---

## 6. Neuer Elite für die Berge (Ersatz Iron Juggernaut) **[Vorschlag]**

### Grimhorn & Rider → „Mounted“
**Idee:** Ein Zwergen-Reiter auf einem gepanzerten Berg-Mammut. Zwei Ziele, aber im Gegensatz zu den Zwillingen ist es eine **Reihenfolge-Entscheidung mit Preis**: Reiter zuerst → Mammut wird wild; Mammut zuerst → langsam, aber sicher. Unterscheidet sich von Granite Titan (große Treffer), Dwarf Thane (Front aufräumen, Schadensreduktion) und Storm Rune-Shaman (viele Treffer).
- **Einheiten:** **Grimhorn** (Mammut) **84 HP**, steht vorne. **Brann Frostbeard** (Reiter) **36 HP**, sitzt auf dem Rücken: Position dahinter (Front-Angriffe treffen das Mammut, Pierce/Back/Area erreichen den Reiter).
- **Gimmick `mounted`:** Solange beide leben, zielt der Reiter für das Mammut: Er markiert zu Beginn jedes Zyklus einen Helden als **Spotted** (2 Züge, reinigbar). Alle Einzelangriffe des Mammuts gehen auf den Spotted-Helden (Taunt geht vor) und machen +4 Schaden.
- **Mammut-Zyklus 3 (beritten):** **Trample** Front Attack 12 (auf Spotted, +4) → **Tusk Sweep** Splash Attack 8 → **Bellow** Block 12, Reiter Block 8.
- **Reiter-Zyklus 3 (beritten):** **Spot Prey** – Angriff 6, Spotted auf das Ziel (wählt den Helden mit den wenigsten HP) → **Spear Toss** Piercing Attack 8 → **War Horn** Stärke 1 für beide.
- **Reiter stirbt zuerst → `stampede`** (Mammut): +3 Stärke, keine Bellow mehr, jede Runde zufällig **Trample** (Front 12) oder **Gore** (Front 6×2), **nimmt 25 % mehr Schaden** (Panik).
- **Mammut stirbt zuerst → `dismounted`** (Reiter): fällt herunter, setzt 1 Zug aus, Vulnerable 2, danach eigener Zyklus mit +2 Stärke („Vengeance“): Spear Toss → **Axe Chop** Front 10 → **Shield Up** Block 10.
- **Status EN:**
  - `mounted`: „Mounted: Brann aims for Grimhorn. Grimhorn's single-target attacks hit the Spotted hero and deal 4 more damage. Unremovable.“ Symbol: Sattel mit kleinem Zwergenhelm darüber.
  - `spotted` (Helden-Debuff, reinigbar, Dauer): „Spotted N: the rider has marked you. Grimhorn's attacks seek you out and deal 4 more damage. Lasts N turns.“ Symbol: Fernrohr-Linse mit rotem Kreuz. `DBF_COL` `#e0503a`, FX: roter Lichtkegel von oben, Klang: kurzes Horn-Signal.
  - `stampede`: „Stampede: its rider is gone! Attacks wildly with +3 Strength and takes 25% more damage. Unremovable.“ Symbol: Mammutkopf mit rotem Wutzeichen.
  - `dismounted`: „Dismounted: lost his mammoth. Skips his next turn, then fights on with +2 Strength. Unremovable.“ Symbol: leerer Sattel, umgekippt.
- **Gegenspiel:** Cleanse auf Spotted lenkt die Angriffe zufällig; Taunt fängt sie ab; Reihenfolge wählen: Reiter (36 HP, über Pierce/Area erreichbar) schnell töten und den Ansturm mit Block auffangen, oder Mammut zuerst und das Aussetzen + Vulnerable nutzen.
- **Optik (für den Grafiker):** Mammut im Flach-Stil: dichtes rostbraunes Fell mit Schneeresten auf dem Rücken, lange geschwungene Elfenbein-Stoßzähne mit eisernen Ringen, Stirnpanzer aus Stahlplatten mit eingeschlagener blauer Zwergenrune, kleine dunkle Augen, Stampfer-Füße mit Eisenreifen. Auf dem Rücken ein Holzsattel mit Fellen und zwei Fackelhaltern. Reiter: stämmiger Zwerg mit eisblauem, geflochtenem Bart (Frostbeard), Hörnerhelm, Kettenhemd, Wurfspeer in der rechten, Rundschild mit Mammutkopf in der linken Hand, Horn am Gürtel. **Zustände:** Spotted-Linie (dünner roter Strahl vom Reiter zum Ziel), Bellow = Atemwolke und Schneegestöber; Stampede = Mammut aufgebäumt, rote Augen, leerer Sattel schief; Dismounted = Reiter steht neben dem Mammut-Kadaver (oder allein), Helm verrutscht.
- **Koop:** 3–4 Helden: Spotted auf 2 Helden (Mammut wechselt zwischen ihnen). Solo: Spotted sinnlos → stattdessen Spot Prey gibt Vulnerable 1.
- **Schwierigkeit:** beritten D ≈ Mammut 9,3 + 1,3 (Spotted) + Reiter 6 + Stärke ≈ 17; nach Reiter-Tod ≈ 18 bei +25 % Schaden genommen; nach Mammut-Tod ≈ 8. EHP 120 + Block ≈ 132. Ø ≈ 15,5 × 132 gegen Juggernaut 15,8 × 126 → **≈ +3 %**.
- **Notiz für den Umsetzer:** Reiter-Sprite sitzt grafisch auf dem Mammut (Overlay mit eigener HP-Leiste darüber), logisch Slot 2. Bei Mammut-Tod springt die Figur in den eigenen Slot. `BIOMES.mountain.elites`: `juggernaut` → `grimhorn`.

---

## 7. Biom-Events (4) **[Vorschlag, Nutzer-Ideen]**

Alle mit Startbildschirm (Szenenbild), 2 Absätzen Story, Optionen als Bildkarten, Abstimmung (Host darf nicht überspringen) bzw. pro Held. HP-Verlust immer „Take damage equal to X% of your max HP“.

### 7.1 The Tinkerer's Workshop (Boss-Bezug, wie Spirit Hunt) – `workshop`, mode `vote`, mehrfach wie `hunt`
- **Story:**
  1. „Behind a door marked PRIVATE – KEEP OUT – THIS MEANS YOU, you find the King's old workshop. Blueprints cover every wall, and four half-finished arms hang from chains, twitching.“
  2. „They are prototypes for something much bigger. If you break them now, whatever they were meant for will never work quite right.“
- **Rules:** „Fight a prototype to sabotage the matching arm of the Clockwork King. You can fight as many as you dare.“
- **Optionen (Bildkarten):**
  - **The Saw Prototype** – „A runaway saw arm and 2 Clockwork Spiders.“ / „Reward: a card choice.“ / „Sabotage: the King's Saw Arm starts with 30% less HP and needs 4 rounds to rebuild.“
  - **The Cannon Prototype** – „A test cannon and 2 Rivet Gunners.“ / „Reward: double gold.“ / „Sabotage: the Cannon Arm deals 3 less damage.“
  - **The Grabber Prototype** – „A grabber prototype and a Brass Golem.“ / „Reward: a Rare gem.“ / „Sabotage: the Grabber Arm can't pull heroes forward.“
  - **The Repair Prototype** – „A repair rig and 2 Sawrunners.“ / „Reward: a card choice (at least Rare).“ / „Sabotage: the Repair Arm heals half as much.“
  - **Leave / Move on**
- **Event-Gegner (je mit Gimmick, Regel 17b):**
  - **Runaway Saw** · 70–80 HP · Front Attack 10 / Front 5×2 · *Spinning Up:* +3 Schaden pro Zug (Status `spinUp`); jeder verlorene Zug (Freeze/Stun) setzt ihn auf 0.
  - **Test Cannon** · 60–70 HP · *Calibrating:* markiert einen Helden „In the Crosshairs“ (1 Zug), nächster Zug Schuss Angriff 18 auf ihn; hat er beim Schuss mind. 10 Block, verfehlt der Schuss ganz („Off target“-Schwebetext erlaubt, Fehlschlag). Dazwischen Splash 5.
  - **Grabber Prototype** · 65–75 HP · *Clamp:* packt den vordersten Helden (Status `clamped`, der Held kann nur den Grabber angreifen); 20 % max HP Schaden am Grabber in einer Runde lassen ihn los. Squeeze 5 pro Gegnerzug, solange er hält.
  - **Repair Rig** · 45–55 HP · *Patch Loop:* heilt jede Runde den am stärksten verletzten Verbündeten um 15 % von dessen max HP; heilt sich nie selbst. Ziel-Priorität.
- **Notiz für den Umsetzer:** Sabotage als Run-Flag (`S.sabotage.saw` …) lesen, wenn Gearheart gespawnt wird. Erscheint das Citadel nach dem Event nicht mehr (nur ein Citadel pro Run, Event nur im Citadel) – passt automatisch.

### 7.2 The Broken Automaton – `automaton`, mode `vote`
- **Story:**
  1. „A huge automaton lies in the gutter, one arm torn off, steam leaking from its chest. Its eye flickers when you come close, and it whispers a single word: ‚Repair.‘“
  2. „It would take time and spare parts. Then again, its parts alone are worth a small fortune – and it is not the only thing in this alley that is watching you.“
- **Optionen:**
  - **Repair it** – „Every hero pays 40 gold (or removes one Common card from the deck as spare parts).“ / „It fights in front of you for 3 fights (Taunt, Armor 2). If it survives all 3, it leaves a Rare gem.“
  - **Scrap it** – „Every hero gains 60 gold and an Uncommon gem.“ / „Rust in the Joints: heroes start the next 2 fights with 2 Rust.“
  - **Reboot it** – „It wakes up wrong. Fight the Rogue Automaton.“ / „Victory: a card choice (at least Epic) for every hero.“
  - **Leave**
- **Event-Gegner Rogue Automaton** · 90–100 HP · *Faulty Wiring:* jede Runde zeigt die Absicht eine von 3 Aktionen (Front 12 / Area 6 / Block 15), führt aber mit 1/3 Chance die **nächste** in der Liste aus (Status `faulty`, Tooltip zeigt beide). Gegenspiel: Block für beide Fälle, Cleanse/Stun nicht nötig. ⚠ Zufall ist koop-synchron über `rng()`.

### 7.3 The Time Vault – `timevault`, mode pro Held (wie `armory`)
- **Story:**
  1. „Deep under the citadel, a round vault door stands open. Inside, hundreds of clocks tick on the walls – each one showing a different time, and none of them the right one.“
  2. „On a pedestal lie three hourglasses. A brass plate reads: ‚One per visitor. Time is not free.‘“
- **Rules:** „Every hero chooses one hourglass. Choices are private.“
- **Optionen (pro Held):**
  - **Hourglass of Yesterday** – „Heal 40% of your max HP.“ / „Remove the upgrade from one random upgraded card.“
  - **Hourglass of Tomorrow** – „Upgrade 2 random cards.“ / „Take damage equal to 15% of your max HP.“
  - **Hourglass of Now** – „Gain 1 extra Energy on the first turn of your next 3 fights.“
  - **Leave it** – kein Effekt.
- ⚠ „Remove the upgrade“ ist eine neue Event-Wirkung (prüfen, ob es so etwas gibt). Alternative: „Lose 50 gold.“

### 7.4 The Stopped Clock – `stoppedclock`, mode `vote`
- **Story:**
  1. „In the middle of a silent square stands a clock tower, its hands frozen at one minute to midnight. Every automaton around it has stopped mid-step, like statues.“
  2. „A crank sticks out of the tower's base. Someone has also left a crowbar in the gears – and a very old clockwork keeper stands guard, still ticking.“
- **Optionen:**
  - **Wind it up** – „Every hero takes damage equal to 10% of their max HP.“ / „The city wakes up: enemies of the next 3 fights start without Wind-Up.“ (ohne Wind-Up-Affix: „enemies of the next 3 fights start with 1 less Strength“ bzw. Alternative „−10 % HP“)
  - **Jam the gears** – „Every hero gains 50 gold.“ / „Enemies of the next 3 fights start with +1 Strength.“
  - **Fight the keeper** – „Fight the Clockwork Keeper.“ / „Victory: a Rare gem and a card choice for every hero.“
  - **Leave**
- **Event-Gegner Clockwork Keeper** · 85–95 HP · *Pendulum:* abwechselnd **Tick** (Front Attack 12, Pendel schwingt nach links) und **Tock** (Splash 8, Pendel rechts). Zwischen Tick und Tock ist er **Exposed** (+25 % Schaden genommen) auf der Seite, wo das Pendel nicht ist – vereinfacht: in jedem 2. Heldenzug Exposed (Status `pendulum`, Pendel-Symbol mit Richtung). Gegenspiel: Burst in die offene Runde (Rhythmus).

---

## 8. Lagerfeuer-Szene (`CAMPBG`) – mechanische Hintergrundtiere

Szene: Kleiner Hinterhof zwischen Messingrohren, Feuer in einem umgebauten Ofenkessel (Glut hinter Gitter), über den Dächern drehen sich große Zahnräder, Dampf zieht vorbei, Gaslaternen. Ebenen wie im Wald: hintere Dachreihe, Tiere, vordere Rohre/Kisten.

| Tier | Palette | Bewegung |
|---|---|---|
| **Wind-Up Sparrows** (Aufzieh-Vögel) | Messing, rote Brust | hüpfen in 3er-Sprüngen über einen Dachfirst, picken, Schlüssel im Rücken dreht sich; wenn er abläuft, bleiben sie mitten im Hüpfer stehen, einer zieht den anderen wieder auf |
| **Clockwork Cat** (mechanische Katze) | Kupfer, grüne Augen | schleicht auf einem Rohr entlang, setzt sich, putzt die Pfote (kleine Funken), Schwanz aus Gliedern pendelt |
| **Brass Butterflies** (Messing-Schmetterlinge) | Messing, blaue Emaille | 2–3 flattern im Zickzack nach oben, Flügel aus Zahnrad-Segmenten blitzen leicht (sehr dezent) |
| **Gear Mouse** (Zahnrad-Maus) | Zinngrau | huscht am Boden von Kiste zu Kiste, Schwanz ist ein kleines Zahnrad, das beim Laufen rollt; stoppt, schnuppert, weiter |
| **Steam Owl** (Dampf-Eule) | Dunkelbronze, gelbe Linsen | sitzt auf einem Schornstein, dreht den Kopf in 3 Ticks um 180°, stößt aus dem Schnabel ein Dampfwölkchen aus |
| **Clockwork Tortoise** (Uhrwerk-Schildkröte) | Grünspan, Zifferblatt-Panzer | kriecht sehr langsam einmal über die ganze Breite, Zeiger auf dem Panzer laufen schneller als sie |
| **Tin Hound** (Blechhund, optional) | Zinn, rote Nase | trabt vorbei, bleibt stehen, wedelt (Schwanz als Feder), läuft weiter |

**Ruhe-Moment:** Ein Funke springt aus dem Kessel auf ein Zahnrad, das kurz anläuft und eine kleine Spieluhr-Melodie (3 Töne) spielt.

---

## 9. Hintergründe

- **Kampf (`BIOME_BG`):** Platz einer Messingstadt. Hinten Silhouetten von Türmen mit Kupferdächern, ein großer Uhrturm in der Mitte im Dunst, riesige Zahnräder in den Fassaden drehen sich langsam (unterschiedliche Richtungen), Rohre mit Ventilen, die ab und zu Dampf ablassen. Farben: Messing/Ocker, Kupfer, Grünspan-Türkis als Akzent, Himmel rauchig-amber. Partikel: treibender Dampf (weiß, halbtransparent), seltene Funken, Ruß-Flocken.
- **Boden (`BIOME_FLOOR`):** genietete Eisenplatten, in der Mitte zwischen den Fronten das **Bodengitter** des Steam-Vents-Affixes (bei anderen Affixen kalt und dunkel).
- **Boss-Phase 3:** rote, kreisende Alarmlampen, Dampf rot angestrahlt.
- **Karte/Map:** Blaupausen-Optik: dunkelblaues Papier mit weißen Linien, Pfade als technische Linien, Raum-Icons als Messing-Plaketten: Kampf = gekreuzte Schraubenschlüssel, Elite = Zahnrad mit Schädel, Event = Fragezeichen auf Zahnrad, Lagerfeuer = Kessel mit Flamme, Shop = Münze mit Zahnrad-Rand, Boss = Krone aus Zahnrädern.
- **Shop/Händler-Deko:** Händler ist ein Verkaufsautomat mit Gesicht (Münzschlitz-Mund), Ware hängt an Haken auf einem Förderband; Kasse klingelt mechanisch.

## 10. Musik und Ambient
- **Musik:** ~100 BPM, Grundpuls ein trockenes Metronom-Ticken; Melodie auf Spieluhr/Celesta, darunter tiefes Blech (Tuba, Posaune) und eine Drehorgel-artige Harmonie; Percussion aus Amboss und Schraubenschlüssel-Klängen. Kampf: gleiche Motive, schneller (120 BPM), Pauken + Dampfpfeifen-Akzente. Boss: Thema in Moll, P3 mit Alarmsirene im Rhythmus des Countdowns.
- **Ambient:** gleichmäßiges Uhrticken (leise), Dampfzischen in unregelmäßigen Abständen, entferntes Hämmern, alle ~20 s ein ferner Glockenschlag, gelegentlich Zahnrad-Quietschen.

---

## 11. Offene Fragen an den Nutzer
1. **Wind-Up Key:** Bleibt die gewonnene Stärke nach Ablauf (Vorschlag) oder geht sie wieder verloren (Feder entspannt sich, schwächer)? Und nur Gegner (Vorschlag) oder auch Helden?
2. **Rust:** Wirkt „erste N Block pro Runde gehen verloren“ wie gewünscht, oder lieber „jede Block-Quelle −N“ (deutlich härter)? Max-Stapel 3 + Stufe ok?
3. **Steam Vents:** Block ignorieren (Vorschlag), oder normal blockbar mit höherem Wert (z. B. 10 %)?
4. **Boss P3:** Reicht „vorher töten“ als Gegenspiel für Teams ohne Ice, oder soll ein zweites Kühlmittel dazu (z. B. Block, der an den Core „abgegeben“ wird)? Soll Meltdown ihn wirklich selbst verletzen (20 %)?
5. **Great Clock:** Deckel „höchstens 1× pro Runde zurückdrehen“ (2× bei 3–4 Helden) ok? Ohne Deckel steht die Uhr bei Mehrfachtreffer-Teams für immer still.
6. **Brass Hydra:** 4. Kopf bei 3–4 Helden (füllt die Platzgrenze) oder immer 3?
7. **Berge-Elite Grimhorn & Rider:** passt die Richtung (Reihenfolge-Entscheidung)? Alternativ-Ideen wären ein Lawinen-Riese mit Schneelast (Burn schmilzt sie) – ähnelt aber dem Juggernaut-Prinzip.
8. **Time Vault:** „Upgrade entfernen“ als Preis ok oder lieber Gold?
9. **Schrift:** `IM Fell English SC` oder `Rye`?

## 12. Notizen für den Umsetzer (gesammelt)
- Biom-Reihenfolge zufällig ohne Wiederholung (Abschnitt 0).
- Neue Status: `rust`, `windUp`, `threaded`, `spareHeads`, `inSync`, `tempo`, `outOfSync`, `offBeat`, `hours`, `dome`, `rebuild`, `meltdown`, `coolant`, `hauled`, `mounted`, `spotted`, `stampede`, `dismounted`, Event: `spinUp`, `clamped`, `faulty`, `pendulum`. Alle Gimmick-Status Unremovable außer `rust`, `spotted` (reinigbar). Debuffs (`rust`, `spotted`, `hauled`, `clamped`) brauchen `DBF_FX` + `DBF_COL` + Klang; Symbole mit `tests/stfit_measure.py` prüfen. Neue Buffs (`windUp`, `tempo`) in `buffs-mehrfach.md` eintragen (Projekt-Doc, Sync durch Hauptchat). Glossar/Hover-Keywords für Rust, Wind-Up, Steam Vents.
- Mehrteil-Gegner (Hydra-Köpfe, Boss-Arme, Reactor Core, Reiter) brauchen Einheiten-Bindung ohne Flucht-Regel; Platzgrenze 5 beachten.
- Juggernaut: `BIOMES.mountain.elites` → `grimhorn`, `BIOMES.citadel.elites` enthält `juggernaut`; Generator-Text +3 → +2 korrigieren.
- `gegnerliste.md` neu erzeugen (`tools/gegnerliste.py`) und `events-uebersicht.md` um die 4 Events ergänzen (Regel 15), Sim 1/2/4 Helden für alle Elites/Boss (±10 %).
- Checkliste-Erinnerung an den Nutzer: Kartenbilder sind hier nicht betroffen; offen bleiben Grafik (alle Gegner, Boss-Zustände, Hintergründe, Lagerfeuer), Musik/Ambient, Sim-Bot-Logik (Hydra-Fokus, Twins-Freeze, Clock-Mehrfachtreffer, Core-Ice), Koop-Test.
