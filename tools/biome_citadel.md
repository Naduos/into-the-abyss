# Neues Biom: The Clockwork Citadel (Entwurf)

Stand: 06.12.2026, **Rev. 3 nach Nutzer-Entscheidungen 06.12. morgens** (Juggernaut heißt „The Steam Dreadnought“, Great Clock: Chime −1 + neue Werte, Buddy nur Citadel, Marionettist/Gegner/Archimedes angenommen, Events Pawnbroker/Steam Tram/Replicator/Fortune Engine angenommen, neuer Event-Elite **The Conductor**, Szenenbilder für alle Events, Brass Grandmaster nicht gewählt). Rev. 2: Hydra raus → Marionettist, Boss als Gnom. **Nur Entwurf, kein Code.** Grundlage: `CLAUDE.md` (Regel 11, 14, 15, 16, 17b, Checkliste „Neues Biom“), `tools/elite_boss_rework.md`, Gegnerliste (Build vom 06.12.), `AFFIXES`/`AFX`/`BIOMES`/`EVENT_TYPES` in der gebauten HTML.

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
  normals:[16 Keys unten], elites:['juggernaut','marionettist','gearworktwins','greatclock']   // juggernaut = Key, Anzeigename „The Steam Dreadnought“ (4.1)}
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

### Rust [Nutzer, Rev. 4 06.12.] – `rust`
- **Regel:** Jede Rust-Stufe **negiert eine ganze Block-Gabe**: das nächste Mal, wenn die Einheit Block erhielte (egal wie viel; alle Blockwerte dieser einen Gabe inkl. Gems/Buffs), gibt es keinen Block und 1 Rust wird verbraucht. Ein `gainBlock`-Aufruf = eine Gabe (Block zweimal = 2 Gaben, Block für ALLE = pro Held eine Gabe). Ausnahme: Holy Retribution (+1 Block des Thornwarden) ist keine eigene Gabe. Max `rustMax` = 2 (+1 ab Biom-Stufe 2).
- **Quellen:** Affix: zu Rundenbeginn 1 Rust auf einen zufälligen Helden (ab Biom-Stufe 2 auf zwei Helden, rng, Koop-sicher). Gegner: Rust Alchemist (Corroding Mist alle Helden 1, Acid Flask 1), Spring-Heel Stalker (Rusty Shiv 1), Archimedes Grabber Arm (Haul In, 1 Rust auf den herangezogenen Helden; thematisch: die ölige Greifzange hält ihn fest und verklemmt seine Panzerung).
- **Entfernen:** Cleanse entfernt alle Rust (ein Debuff). Jeder Burn-Tick entfernt 2 Rust (bleibt: Gegenspiel).
- **Balance-Begründung:** alt: bis 3 Rust fraß je Held ~3 Block/Runde (Team ≈ 6/Runde). Neu: 1 Stufe = 1 ganze Gabe (≈ 6 bis 8 Block, Stoneskin-Niveau) pro Runde auf einem Helden, bei 3 bis 4 Helden seltener je Held. Vergleichbar, aber punktueller; Cap verhindert Anhäufen bei Helden ohne Block.
- **Status:** `rust` (Debuff, Zahl = Stufen, reinigbar). Tooltip EN: „Rust N: the next N times you would gain Block, you gain none instead. Cleanse removes Rust, and every Burn tick removes 2.“
  Affix-Text: „At the start of each round, a random hero gets 1 Rust (max 2). Each Rust cancels one whole Block gain.“
- **Symbol:** Schraubenmutter, halb orange-braun zerfressen. `DBF_COL` `#c0602a`. Verbrauch: Rost bröckelt am Helden und am Statussymbol (kurzer Puls), Schwebetext „Rusted!“ (Fehlschlag), Klang Kratzen.

### Steam Vents [Nutzer] – `steamVents`
- **Regel:** Alle 2 Runden (Runde 2, 4, 6 …) zu Rundenbeginn, vor dem Heldenzug, schießt ein Dampfstoß aus dem Bodengitter zwischen den Fronten: trifft den **vordersten Helden** und den **vordersten Gegner** für **5 % ihrer max HP** (+1 % pro Biom-Stufe; mind. 1). **Ignoriert Block** (sonst wirkungslos bei 5 %). Taunt lenkt nicht um – es zählt die Position.
- **Status/Anzeige (Regel 11):** Kein Schwebetext außer der Schadenszahl. Auf dem Bodengitter in der Mitte ein kleines Manometer-Symbol mit Countdown-Zahl (2 → 1 → Stoß). Eine Runde vorher glüht das Gitter orange und zischt leise. Auf dem Affix-Icon dieselbe Zahl.
  Tooltip EN: „Steam Vents: in N rounds, steam bursts between the front lines. The frontmost hero and the frontmost enemy take damage equal to X% of their max HP. Ignores Block.“
  Affix-Text: „Every 2nd round, a burst of steam hits the frontmost hero and the frontmost enemy for X% of their max HP. Ignores Block.“
- **Symbol:** Bodengitter (3 Stäbe) mit weißer Dampfsäule. `AFX_COL.steamVents = '#e8e8e0'`.
- **Gegenspiel:** Rotation/Positionswechsel (wo möglich), Heilung auf den Front-Helden; trifft genauso den Gegner-Tank (Elites/Bosse als einzige Einheit vorne kassieren es jedes Mal).
- **Elites:** The Steam Dreadnought verliert durch einen Dampfstoß **1 Pressure** (der Kessel bläst mit ab) – kleine, sichtbare Synergie.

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

## 4. Elites (4) – Rev. 3 (Nutzer-Entscheidungen 06.12. morgens) + Event-Elite The Conductor (7.8)

Referenz (2 Helden, Basiswerte, Methode wie `elite_boss_rework.md`): The Steam Dreadnought (ex Iron Juggernaut) D 15,8 / EHP 126 → D×EHP ≈ 1990. Ziel aller neuen Elites ±10 % davon **bei „mittel“ gespieltem Team**. Kampflänge für alle Rechnungen: 8 Gegnerzüge.

**Gegenspiel-Verteilung im Biom** (jede Elite belohnt etwas anderes):
| Elite | Gegenspiel |
|---|---|
| The Steam Dreadnought (ex Iron Juggernaut) | Ice / Rhythmus (Venting-Fenster) |
| The Grand Marionettist **(neu, ersetzt Brass Hydra)** | Cleanse + Block auf den Verbündeten (Koop-Schutz) |
| Gearwork Twins | Zug-Ausfall (Freeze/Stun) / Ziel-Priorität |
| The Great Clock | Viele Einzeltreffer, jede Runde |
| *The Conductor (Event-Elite, Steam Tram)* | *Angriffs-Timing: in der Brückenrunde nicht angreifen* |

### 4.1 The Steam Dreadnought (ex Iron Juggernaut) – wechselt aus den Bergen **[Nutzer 06.12. morgens: Name „The Steam Dreadnought“, Messing-Design, Mechanik bleibt]**
- **Anzeigename:** **The Steam Dreadnought** (ersetzt „Iron Juggernaut“ überall: Gegnername, Elite-Intro, Glossar, Gegnerliste, Tooltips, Sim-Ausgaben). Intern bleibt der Key `juggernaut` (Saves, Sim, Tests, `EBA_ART.juggernaut`).
- **Texte EN (neu):**
  - `name`: „The Steam Dreadnought“
  - `desc`: „A brass war engine on legs. Boiler pressure builds each turn until Full Steam, then it must vent. Ice cools the boiler.“ (alt: „Boiler pressure builds …“ ohne ersten Satz; die alte Bergfassung „A dwarven war machine. Crushes the front line.“ entfällt ganz.)
  - Elite-Intro/Untertitel (falls Elites einen haben): „The Steam Dreadnought. Its boiler has never been allowed to cool.“
  - Status-Tooltips: `pressure` und `overheated` nennen keinen Namen und bleiben wortgleich; einziger Zusatz bei aktivem Steam-Vents-Affix: „Steam Vents also release 1 pressure.“
- **Werte unverändert** (HP 125, Zyklus 5: Grind 7 + Block 14 → Piston Punch Pierce 8 Brittle 1 → Steamroll F14 → Full Steam! Pierce 12 → Venting: keine Aktion, `overheated` Vulnerable 2, Druck 0). Pressure 0–3, +2 Schaden pro Punkt, je Ice-Stapel −1 Druck, Frozen verschiebt den Zyklus.
- **Citadel-Synergie:** Steam-Vents-Dampfstoß senkt Pressure um 1. Rust trifft seinen Grind-Block.
- **Optik [Nutzer]:** Messing-Design statt Eisengrau: Rumpf und Panzerplatten aus poliertem Messing mit Kupfer-Nieten, Zahnrad-Emblem auf der Brust statt Zwergenrune, Manometer und Kamin bleiben, Kamin mit Messingring. Zustände wie bisher (Nadel, Dampfwolke, glühende Nähte bei 3, Venting-Dampf).
- ⚠ Generator-Text (`elites2.js` ~Z. 530) sagt „+3 Schaden pro Punkt“, Code/Tooltip +2 → beim Umzug korrigieren.
- **Schwierigkeit:** ≈ 0 % (Referenz für alle Citadel-Elites).
- **Notiz für den Umsetzer:** Name in **allen** Fundstellen tauschen (`ELITES`-Eintrag `name:'Iron Juggernaut'`, alte Gipfel-Definition mit `desc:'A dwarven war machine…'`, Kommentare egal); `tools/gegnerliste.py` neu laufen lassen; Tests, die nach dem Namen „Iron Juggernaut“ suchen, auf Key `juggernaut` umstellen. Kein neuer Key, keine Save-Migration.

### 4.2 The Grand Marionettist → „Strings“ **[Nutzer 06.12. morgens: angenommen, ersetzt Brass Hydra]**
**Idee:** Ein Uhrwerk-Puppenspieler hängt Fäden an die Helden und zwingt sie beim **Curtain Call**, auf den eigenen Verbündeten einzuschlagen. Gegenspiel: **Cleanse** schneidet die Fäden, **Block auf dem Verbündeten** fängt den erzwungenen Schlag ab. Koop pur: wer sich nicht reinigt, verletzt den Partner.
- **HP 128.** Eine Einheit, Key `marionettist`.
- **Strings** (`strings`, **Helden-Debuff, reinigbar**, Zahl = Stapel, max 4, keine Dauer): bleibt, bis gereinigt oder gerissen.
- **Puppet Master** (`puppetmaster`, Unremovable, am Marionettist): Bei 66,7 % und 33,3 % seiner max HP **reißen die Fäden**: jeder Held verliert 1 String (kurzes Reiß-FX, kein Schwebetext). Fallback für Teams ohne Cleanse: Druck machen.
- **Zyklus 3:**
  1. **Tangle** – Angriff 7 auf **2 zufällige Helden** (3–4 Helden: 3 Helden; Solo: Angriff 9 auf den Helden), jeder getroffene Held **+2 Strings**. Fäden zählen auch, wenn der Angriff geblockt wird.
  2. **Jig** – Front Attack 14, Block 8.
  3. **Curtain Call** – keine eigene Attacke: **Jeder Held mit Strings schlägt den Verbündeten mit den meisten HP** (nicht sich selbst; Gleichstand: der vordere) für **6 Schaden pro String**. Blockbar. Solo: der Held trifft sich selbst. Strings bleiben danach.
  - Absicht bei Curtain Call: Theatermasken-Icon am Marionettist, dazu an jedem Faden-Helden ein kleines Dolch-Symbol mit der Zahl und eine gestrichelte Linie zum Ziel-Verbündeten (Ziel wird beim Anzeigen festgelegt, damit Block geplant werden kann).
- **Regeln für den erzwungenen Schlag:** zählt als Gegner-Schaden (Quelle Marionettist): löst keine Helden-Kartenwirkungen, Lebensraub oder Thorns aus, gibt kein Rust (kein Angriff im Sinne des Affixes), Edelsteine wirken nicht. Weak auf dem Faden-Helden senkt den Schlag (−25 %), Vulnerable auf dem Ziel erhöht ihn – das bleibt lesbar und belohnt Debuff-Pflege.
- **Status EN:**
  - `strings`: „Strings N: at the Curtain Call, you strike the ally with the most HP for 6 damage per String. Alone, you strike yourself. Cleanse cuts all Strings.“ – Symbol: goldenes Holzkreuz (Marionetten-Spielkreuz) mit 3 herabhängenden Fäden, Zahl unten rechts. `DBF_COL` `#e8c050`. FX: 2–3 goldene Fäden fallen von oben auf den Helden und spannen sich kurz; Klang: gezupfte Saite (tief) + Holzklacken.
  - `puppetmaster`: „Puppet Master: pulls your Strings at the Curtain Call. At 2/3 and 1/3 of his HP, every hero's Strings snap by 1. Unremovable.“ – Symbol: Theatermaske (halb lachend, halb weinend) mit einem Faden.
- **Gegenspiel:**
  - Cleanse auf Faden-Helden (am wertvollsten direkt vor Curtain Call, also in Runde 2/5/8). Eigenes Cleanse geht, Cleanse auf Verbündete erst recht – absprechen.
  - Den Verbündeten mit den meisten HP gezielt blocken (Tank, Block-All-Karten). Der Tank „fängt“ den Schlag.
  - HP-Schwellen schnell erreichen (2 Snaps).
  - Weak auf sich selbst ist ausnahmsweise nicht schlimm – Weak-Cleanse kostet sonst Wert.
- **Optik (für den Grafiker, EINE Figur, nichts wächst aus dem Boden):** Hagere, über­lange Messing-Gestalt in rotem Frack mit Schwalbenschwanz, Zylinder mit Zahnrad-Hutband, Gesicht eine **Theatermaske aus Porzellan** (links lachend, rechts weinend; anders als die einfache Maske des Spring-Heel Stalkers). Vier dünne Gliederarme: die oberen zwei halten ein großes goldenes **Spielkreuz**, von dem leuchtend goldene Fäden **nach vorn oben in Richtung der Helden** laufen; die unteren zwei halten einen Taktstock und eine kleine Uhrwerk-Puppe (eine Mini-Version eines Helden in Grau). Steht auf zwei Stelzenbeinen mit Gelenkfedern, Brust ein offenes Spieluhr-Werk mit Walze.
  - **Zustände:** Fäden-Linien zu jedem Helden mit Strings (Dicke ~ Stapel, 1–4 Fäden). Curtain Call: Maske dreht sich auf die weinende Seite, Arme reißen das Kreuz hoch, kleiner roter Vorhang-Streifen fällt hinter ihm herab. Snap: Fäden reißen mit Funken, ausgefranste Enden hängen kurz. Unter 33 %: ein unterer Arm hängt schlaff, die Spieluhr-Walze läuft stotternd. Tod: Fäden fallen, Figur knickt wie eine Marionette ohne Fäden zusammen (Gelenke einzeln), Zylinder rollt.
- **Koop/Solo:**
  - Solo: Tangle 9 + Strings 2 auf den Helden, Curtain Call trifft ihn selbst (blockbar). Gegenspiel bleibt Cleanse/Block.
  - 2 Helden: die beiden treffen sich gegenseitig (das Ziel „meiste HP“ ist immer der andere).
  - 3–4 Helden: Tangle auf 3; mehrere Faden-Helden schlagen oft **denselben** Tank. ⚠ 3 × 6 × 2 = 36 Schaden auf einen Helden möglich – blockbar und angesagt, aber Tank-Pflicht. Sim prüfen; Fallback: Ziel = Verbündeter mit den meisten HP **ohne bereits zugewiesenen Schlag** (verteilt).
- **Schwierigkeit (2 Helden, 8 Züge, EHP 128 + Jig-Block ≈ 150):**
  - ohne Gegenspiel (Strings 2→3 durch Snaps gebremst): D ≈ 17,3 → D×EHP 2590 (**+30 %** ⚠)
  - mittel (pro Curtain Call ~1 String gereinigt/geblockt): D ≈ 13,5 → 2025 (**+2 %**)
  - gut (meist 0–1 String beim Call): D ≈ 12,4 → 1860 (**−7 %**)
  - ⚠ Teams ohne jede Cleanse-Karte: nur Block + Snaps → zwischen „mittel“ und „ohne“, ≈ +12 %. Siehe offene Frage 2.
- **Notiz für den Umsetzer:** Erster Gegner, der Helden „gegeneinander“ schlagen lässt: als Gegner-Angriff mit fremdem Ziel umsetzen (Quelle = Marionettist, Ziel = Verbündeter), nicht als Heldenaktion. Faden-Linien als Overlay zwischen Gegner- und Helden-Sprite. Sim-Bot: Cleanse vor Curtain Call priorisieren, Block auf den „meiste HP“-Helden.

### 4.3 Gearwork Twins → „In Sync“ **[Nutzer: bleibt]**
Unverändert gegenüber Rev. 1.
- **HP:** Tick **56**, Tock **56**.
- **Gemeinsamer Zyklus 3:** 1. **Pincer** – Tick Front Attack 9, Tock Back Attack 9 · 2. **Crossfire** – beide Piercing Attack 7 auf dasselbe Ziel · 3. **Mainspring** – beide Block 8, **Tempo +1**
- **Tempo** (`tempo`, geteilt, max 3): +2 Schaden pro Punkt auf alle gemeinsamen Angriffe.
- **Out of Sync** (`outOfSync`): Verliert ein Zwilling einen Zug (Frozen, mindStun/sgStun/dreamStun usw.), setzt der andere ebenfalls aus („Recalibrating“), Tempo 0, Zyklus rückt nicht weiter, beide +15 % Schaden genommen bis zum nächsten Zug.
- **Stirbt einer:** Überlebender `offBeat`: allein, eigene Hälfte des Zyklus, +2 Stärke, kein Tempo, kein Wiederbeleben.
- **Status EN:**
  - `inSync`: „In Sync: Tick and Tock only act together. If one loses a turn, the other falls out of sync and skips too. Unremovable.“
  - `tempo`: „Tempo N: their joint attacks deal +2 damage per point. Resets when they fall out of sync.“
  - `outOfSync`: „Out of Sync: skips this turn and takes 15% more damage until its next turn.“
  - `offBeat`: „Off Beat: its twin is gone. Acts alone every turn with +2 Strength.“
- **Optik:** wie Rev. 1 (Tick Kupfer/Tock Silber, Zifferblatt-Köpfe, Messinglinie; Zustände In Sync / Out of Sync / Off Beat).
- **Schwierigkeit:** ≈ −4 % (mittel), ohne Ice/Stun ≈ +3 %.

### 4.4 The Great Clock → „Midnight“ **[Nutzer 06.12. morgens: Chime zieht nur 1 Hour ab, Werte Rev. 3 neu balanciert]**
**Idee:** Lebende Turmuhr. Ihre Stunden laufen jeden Zug ab; bei 0 schlägt **Midnight Toll** alle Helden. Das Team dreht die Uhr nur zurück, wenn es **in einer Runde genug Einzeltreffer** auf sie landet – und das jede Runde aufs Neue.
- **HP 116** (unverändert).
- **Hours** (`hours`, Zahl = verbleibende Stunden): **Start 2, max 3** (Rev. 2: Start 3, max 4). **Jeder Uhr-Zug −1, auch Chime** (Rev. 2: Chime −2). Nie unter 0.
- **Zurückdrehen [Nutzer, unverändert]:** In einer Heldenrunde **(3 + Heldenzahl) Einzeltreffer** auf die Uhr → **+1 Hour**, **höchstens 1× pro Runde**. Solo 4, 2 Helden 5, 3 Helden 6, 4 Helden 7. Zähler („3/5“) unter der Zahl, setzt sich am Rundenende auf 0 zurück. Zählt: jeder Treffer eines Einzelziel-Angriffs (Mehrfachtreffer einzeln). Zählt nicht: Area/Splash/Zufallsziel/DoT/Thorns.
- **Midnight Toll:** Steht Hours zu Beginn des Uhr-Zugs auf **0**, ersetzt **Midnight Toll** die Aktion: **Area Attack 22**, danach **Hours = 2** (Rev. 2: 3). Die Absicht zeigt den Toll, sobald Hours 0 erreicht (eine ganze Heldenrunde vorher). **Letzte Chance (bleibt):** schafft das Team in dieser Runde die Treffer, springt Hours auf 1 und der Toll fällt aus.
- **Zyklus 3 (normal):** 1. **Pendulum Swing** – Front Attack 15 · 2. **Cog Spit** – Splash Attack 9 · 3. **Chime** – Block 12 (Hours −1 wie jeder Zug). Ein Toll schiebt den Zyklus nicht weiter.
- **Warum Start 2 / max 3:** Mit Chime −1 verliert die Uhr pro Zyklus nur noch 3 statt 4 Stunden. Mit den alten Werten (Start 3, max 4) würde ein mittleres Team nur noch 0,64 Tolls kassieren (−8 %), ein gutes 0,11 (−22 %) – zu leicht. Start 2 / max 3 bringt „mittel“ exakt auf den alten Wert zurück.
- **Ablauf ohne Gegenspiel:** 2 → 1 → 0 → **Toll in Zug 3**, danach 2 → 1 → 0 → Toll in Zug 6 (2,0 Tolls in 8 Zügen, wie Rev. 2).
- **Ablauf perfekt (jede Runde zurückgedreht):** Hours pendelt 3 → 2 → 3 → 2, kein Toll. **Ein einziger verpatzter Zug** senkt das Niveau dauerhaft auf 1 (+1 −1 pro Runde gleicht nur aus, mehr als 1× pro Runde geht nicht). Ab dann muss **jede** Runde sitzen: der zweite Fehler bringt die Toll-Absicht, die „letzte Chance“ ist die allerletzte Rettung. Das ist die gewünschte Daueranspannung, nur früher im Kampf als in Rev. 2.

**Vorrechnung (Simulation 20 000 Kämpfe, 8 Uhr-Züge, 2 Helden, `/tmp/clk3/sim3.py`; Vergleich D×EHP mit Steam Dreadnought 1990, EHP ≈ 116 + Chime-Block ≈ 140):**
| Team-Qualität (Anteil Runden mit Rückdrehung) | Tolls pro Kampf | D | D×EHP vs. Dreadnought | Rev. 2 zum Vergleich |
|---|---|---|---|---|
| ohne Gegenspiel (0 %) | 2,0 | 18,1 | **+27 %** ⚠ | +27 % |
| schwach (40 %) | 1,27 | 15,5 | +9 % | +6 % |
| **mittel (50 %)** | **1,0** | **14,5** | **+2 %** | +2 % |
| **gut (75 %)** | **0,33** | 11,9 | −16 % ⚠ | −12 % |
| sehr gut (90 %) | 0,04 | 10,8 | −24 % | −22 % |
| perfekt (100 %) | 0 | 10,7 | −25 % | −25 % |

**Je Heldenzahl (gleiche Trefferquoten-Annahmen wie Rev. 2):**
| Helden | nötig/Runde | pro Held | ohne | mittel | gut | perfekt |
|---|---|---|---|---|---|---|
| 1 | 4 | 4 | 2,0 Tolls | 40 % → **1,27** | 70 % → 0,45 | 0 |
| 2 | 5 | 2,5 | 2,0 | 50 % → **1,0** | 80 % → 0,21 | 0 |
| 4 | 7 | 1,75 | 2,0 | 55 % → **0,87** | 90 % → 0,04 | 0 |
- **Fazit:** „mittel“ unverändert (≈ 1 Toll, +2 %), weiterhin anstrengend: schon nach dem ersten Fehler muss jede Runde sitzen. ⚠ „gut“ ist 4 Punkte leichter als in Rev. 2 (−16 %), weil man sich nach Fehlern wieder fangen kann; Alternative bei Bedarf: Toll 24 statt 22 (mittel +4 %, gut −15 %). ⚠ Solo bleibt pro Held die härteste Schwelle (1,27 Tolls mittel); Sim mit Solo-Bot prüfen.
- **Status EN (Rev. 3):**
  - `hours`: „Hours N: when the hours run out, Midnight Toll strikes all heroes. Loses 1 hour each turn. X single-target hits on the Great Clock in one round turn it back 1 hour (once per round). Unremovable.“ (X = 3 + Heldenzahl, als feste Zahl eingesetzt; der Chime-Halbsatz entfällt.)
  - Midnight Toll nutzt den normalen Intent mit Glocken-Icon (kein eigener Status).
- **Symbol:** Zifferblatt, Stundenzeiger auf (12 − Hours), darunter Zähler „k/X“ klein.
- **Optik:** wie Rev. 1 (Standuhr, Pendel als Waffe, Zifferblatt-Gesicht). Zustände: Zeiger auf 12 − Hours, Zurückdrehen = Zeiger rückwärts mit Ratschen, Hours 0 = Zifferblatt glüht rot + Gehäuse zittert + Glocke schwingt schon, Toll = Glockenschlag mit Schallringen, „Toll averted“ = Glocke stoppt mit dumpfem „Klonk“ (Schwebetext erlaubt: echtes Einmal-Ereignis). Chime: Glocke schlägt leise einmal (kein Toll-Effekt), Gehäusetüren klappen als Block zu.

---

## 5. Boss: Archimedes Gearheart, the Clockwork King **[Nutzer: angenommen (Gnom), Werte Vorschlag]**

**Boss-Intro-Satz (EN):** „Splendid, fresh test subjects! Do hold still. This will be *very* educational.“
Kurzbeschreibung fürs Intro: „Archimedes Gearheart, the Clockwork King“ – Untertitel: „The smallest mind in the city built all of it. Now he wants to see you take it apart.“
**Rev. 2 [Nutzer]:** Mechanik bleibt. Der Mensch in der Maschine ist jetzt ein **verrückter Gnom-Erfinder** (Name bleibt Archimedes Gearheart; Optik wird separat überarbeitet). Intro-Satz passt weiter; Untertitel an den Gnom angepasst (alt: „He built the city. Now he wants to see you take it apart.“). Optionaler Zusatz-Satz für das Intro-Bild (EN): „Don't mind the height. Mind the saw.“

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
- **Grabber Arm – Haul In** (zieht VOR Säge und Kanone; deren Absichten zeigen die Aufstellung danach; Rev. 4: dazu **1 Rust** auf den Helden): Angriff 6 auf den hintersten Helden und **zieht ihn ganz nach vorn** (die anderen rücken eine Position zurück). Status `hauled` (1 Zug, Flag): „Hauled: dragged to the front by the Grabber Arm.“ Mk II zusätzlich Weak 1. Solo: kein Zug, stattdessen Weak 1.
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
- **Archimedes (Rev. 2, Gnom):** Kleiner, verrückter **Gnom-Erfinder** mit riesiger Nase, wilden weißen Haarbüscheln an den Seiten, Lupenbrille mit mehreren klappbaren Linsen (eine grün leuchtend), viel zu große Messing-Krone aus Zahnrädern, grüner Gehrock mit hochgekrempelten Ärmeln, Werkzeuggürtel. Sitzt winzig im Cockpit (Kissenstapel, Hebel und Pedale, an die er kaum herankommt) in einem riesigen Messing-Kampfthron auf Raupenketten, Lehne mit Kesseln und zwei Schornsteinen. Vier Arme aus dem Thron: **Kreissäge** (rot lackiert), **Kanonenrohr** (schwarz mit Messingring), **Greifzange** (gelbe Warnstreifen), **Reparaturarm** (grün, mit Schweißbrenner und Ölkännchen).
- **Zustände:** Arm beschädigt = Funken aus dem Gelenk; zerstört = Stumpf mit Rauch, Sockel mit drehendem „Bau“-Zahnrad + Zahl; Mk II = Arm mit goldenen Nieten und blauem Leuchtstreifen. **P2:** grünlich-blaue Glaskuppel über dem Thron, Sprünge wachsen mit sinkendem Dome; Arme sind sichtbar angeschweißt (Schweißnähte glühen orange). **P3:** Kuppel zerbirst, Brust des Throns klappt auf, rot-oranger Reaktor pulsiert; ganze Figur blinkt rot im Takt des Countdowns (schneller bei 1–2), schwarzer Rauch aus den Schornsteinen, Archimedes lacht (kleine Animation, Kopf zurückgeworfen). Ice auf dem Core: Reifkristalle am Reaktor, Pulsieren verlangsamt sich.
- **Hintergrundwechsel:** P3 Kampfhintergrund mit roten Alarmlampen, die kreisen; Dampf wird rot angestrahlt.

### Koop-Skalierung
- HP aller Ziele über `PARTY_HP`; Schaden über `PARTY_DMG`.
- Solo: Grabber ohne Zug (Weak 1), Cannon trifft den Helden; Arm-Rotation unverändert.
- 3–4 Helden: Cannon trifft die zwei hintersten voll; Core-Kühlen und Meltdown-Aufschub 2× pro Runde.

### Schwierigkeit (Überschlag, 2 Helden)
D: P1 Ø 2 Arme ≈ 12 + 12,5 → ~21, P2 ~23, P3 ~18 + Meltdown (alle ~5 Züge A24×2 = 48 → ~10/Zug). EHP: Körper 150 + Dome-Fenster + Arm-Pflicht (P2 ≈ 50 % der Arm-HP nötig) ≈ 215. Vergleich Khepri (D 15,4/24,9/28,3, EHP 213) → **≈ +3 %**. Sim Pflicht.

---

## 6. Neuer Elite für die Berge (Ersatz für den abgewanderten Iron Juggernaut, jetzt The Steam Dreadnought) **[Nutzer 06.12.: super, bleibt]**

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
- **Schwierigkeit:** beritten D ≈ Mammut 9,3 + 1,3 (Spotted) + Reiter 6 + Stärke ≈ 17; nach Reiter-Tod ≈ 18 bei +25 % Schaden genommen; nach Mammut-Tod ≈ 8. EHP 120 + Block ≈ 132. Ø ≈ 15,5 × 132 gegen Steam Dreadnought 15,8 × 126 → **≈ +3 %**.
- **Notiz für den Umsetzer:** Reiter-Sprite sitzt grafisch auf dem Mammut (Overlay mit eigener HP-Leiste darüber), logisch Slot 2. Bei Mammut-Tod springt die Figur in den eigenen Slot. `BIOMES.mountain.elites`: `juggernaut` → `grimhorn`.

---

## 7. Biom-Events – Rev. 3 **[Nutzer 06.12. morgens: angenommen]**

**Event-Pool Citadel (9):** 7.1 Tinkerer's Workshop (Boss-Bezug) · 7.2 Broken Automaton · 7.3 Time Vault · 7.4 Stopped Clock · 7.5 Build your Buddy · 7.6 Fortune Engine · 7.7 Pawnbroker of Hours · 7.8 Steam Tram (mit neuem Elite **The Conductor**) · 7.10 Replicator. **Nicht gewählt:** 7.9 Brass Grandmaster.

Alle mit Startbildschirm (Szenenbild), 2 Absätzen Story, Optionen als Bildkarten, Abstimmung (Host darf nicht überspringen) bzw. pro Held. HP-Verlust immer „Take damage equal to X% of your max HP“, mit der HP-Leisten-Animation der anderen Events (`evHurt`).

**Bild-Vorgaben für alle Event-Bilder (Grafiker):** Stil wie die bestehenden Event-Szenen und Kartenbilder: flach, kräftige Farben, dunkle Kontur, **sehr dezenter Glanz** (Regel 1b). Citadel-Palette: Messing `#f0c070`, Kupfer `#b8682a`, Grünspan `#3fa89a` als Akzent, amberes Licht, Dampf weiß-halbtransparent, Rost `#c0602a`. Optionskarten: ein klares Motiv mittig, wenig Hintergrund, lesbar in Kartengröße. Gold-/Edelstein-/Kartenmotive in der gewohnten Symbolsprache des Spiels.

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
- **Szenenbild (Startbildschirm):** Niedrige, vollgestopfte Werkstatt, Blick von der Tür aus. An der Decke vier Ketten, an jeder ein halbfertiger Riesenarm, leicht zuckend (Funken am Gelenk): links eine rote **Kreissäge**, daneben ein schwarzes **Kanonenrohr** mit Messingring, eine gelb-schwarz gestreifte **Greifzange**, rechts ein grüner **Reparaturarm** mit Schweißbrenner. Wände voller Blaupausen (dunkelblau mit weißen Linien); auf der größten eine Skizze eines Throns auf Raupenketten mit Zahnradkrone. Werkbank mit Gnom-Werkzeug in Miniaturgröße, eine winzige Trittleiter, eine kleine Lupenbrille. Vorne rechts die Tür mit Schild „PRIVATE – KEEP OUT – THIS MEANS YOU“. Licht: eine Hängelampe, amber, harte Schatten der Arme an der Wand.
- **Optionskarten:**
  - *Saw Prototype:* rote Kreissäge an der Kette, Zähne blitzen dezent, unten zwei Kupferspinnen-Beine, die ins Bild ragen.
  - *Cannon Prototype:* schwarzes Testrohr auf einem Holzgestell, Kreide-Zielscheibe an der Wand dahinter, Rauchwölkchen aus der Mündung.
  - *Grabber Prototype:* gelb-schwarze Greifzange, die einen runden Messing-Golemkopf (gelbes Bullauge) umklammert.
  - *Repair Prototype:* grüner Arm mit Schweißbrenner (kleine blaue Flamme) und daneben ein Ölkännchen, unten zwei Sägeblätter (Sawrunner-Andeutung).
  - *Leave:* die Tür mit dem PRIVATE-Schild, halb zugezogen, Lichtspalt.

### 7.2 The Broken Automaton – `automaton`, mode `vote`
- **Story:**
  1. „A huge automaton lies in the gutter, one arm torn off, steam leaking from its chest. Its eye flickers when you come close, and it whispers a single word: ‚Repair.‘“
  2. „It would take time and spare parts. Then again, its parts alone are worth a small fortune – and it is not the only thing in this alley that is watching you.“
- **Optionen:**
  - **Repair it** – „Every hero pays 40 gold (or removes one Common card from the deck as spare parts).“ / „It fights in front of you for 3 fights (Taunt, Armor 2). If it survives all 3, it leaves a Rare gem.“
  - **Scrap it** – „Every hero gains 60 gold and an Uncommon gem.“ / „Rust in the Joints: heroes start the next 2 fights with 2 Rust.“
  - **Reboot it** – „It wakes up wrong. Fight the Rogue Automaton.“ / „Victory: a card choice (at least Epic) for every hero.“
  - **Leave**
- **Event-Gegner Rogue Automaton** · 90–100 HP · *Faulty Wiring:* jede Runde zeigt die Absicht eine von 3 Aktionen (Front 12 / Area 6 / Block 15), führt aber mit 1/3 Chance die **nächste** in der Liste aus (Status `faulty`, Tooltip zeigt beide). ⚠ Zufall koop-synchron über `rng()`.
- **Szenenbild:** Enge Gasse bei Nacht, nasses Kopfsteinpflaster spiegelt eine Gaslaterne. Im Rinnstein liegt ein riesiger Automat (dreimal Heldengröße), an die Wand gelehnt, rechter Arm abgerissen (Kabel und Zahnräder hängen heraus, der Arm liegt daneben), Brustplatte offen, Dampf quillt heraus. Ein großes rundes Auge flackert amber. Im Dunkel am Gassenende mehrere kleine grüne Linsenaugen (Drohnen/Plünderer), nur angedeutet. Farben: kaltes Blaugrau der Nacht, warmes Laternen- und Augenlicht als Kontrast.
- **Optionskarten:**
  - *Repair it:* großer Schraubenschlüssel über einer Messing-Armplatte mit Verband/Klebeband, Ölkännchen daneben.
  - *Scrap it:* Haufen aus Zahnrädern, Schrauben und Goldmünzen, ein grüner Edelstein obenauf, orange Rostflecken.
  - *Reboot it:* großer Kipphebel-Schalter mit Funkenbogen, dahinter das Automatenauge, jetzt **rot** glühend.
  - *Leave:* Fußspuren auf nassem Pflaster, die aus dem Laternenlicht ins Dunkel führen.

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
- ⚠ „Remove the upgrade“ ist eine neue Event-Wirkung (prüfen). Alternative: „Lose 50 gold.“ (offene Frage aus Rev. 2, weiter offen).
- **Szenenbild:** Blick durch eine riesige runde Tresortür (dicke Stahlbolzen, Kurbelrad) in eine runde Kammer. Die Wände sind lückenlos mit Uhren bedeckt: groß, klein, rund, eckig, alle Zeiger auf verschiedenen Zeiten, einige laufen rückwärts. In der Mitte ein Steinsockel, darauf drei Sanduhren mit Messingrahmen: links **blauer** Sand (läuft nach oben), Mitte **weißer** Sand (steht still), rechts **goldener** Sand (läuft sehr schnell). Messingplakette am Sockel. Licht kommt von oben als Kegel auf den Sockel, Rest im Halbdunkel.
- **Optionskarten:**
  - *Hourglass of Yesterday:* Sanduhr mit blauem Sand, der nach oben rieselt, davor ein kleines grünes Herz (Heilung).
  - *Hourglass of Tomorrow:* Sanduhr mit goldenem Sand, kleine Aufwärtspfeile (Upgrade-Symbol des Spiels) steigen auf, Glas mit feinem Riss (Preis).
  - *Hourglass of Now:* Sanduhr mit weißem Sand, mittig ein gelber Blitz (Energie-Symbol).
  - *Leave it:* die Tresortür, halb geschlossen, Kurbelrad im Vordergrund.

### 7.4 The Stopped Clock – `stoppedclock`, mode `vote`
- **Story:**
  1. „In the middle of a silent square stands a clock tower, its hands frozen at one minute to midnight. Every automaton around it has stopped mid-step, like statues.“
  2. „A crank sticks out of the tower's base. Someone has also left a crowbar in the gears – and a very old clockwork keeper stands guard, still ticking.“
- **Optionen:**
  - **Wind it up** – „Every hero takes damage equal to 10% of their max HP.“ / „The city wakes up: enemies of the next 3 fights start without Wind-Up.“ (ohne Wind-Up-Affix: „enemies of the next 3 fights start with 1 less Strength“)
  - **Jam the gears** – „Every hero gains 50 gold.“ / „Enemies of the next 3 fights start with +1 Strength.“
  - **Fight the keeper** – „Fight the Clockwork Keeper.“ / „Victory: a Rare gem and a card choice for every hero.“
  - **Leave**
- **Event-Gegner Clockwork Keeper** · 85–95 HP · *Pendulum:* abwechselnd **Tick** (Front Attack 12) und **Tock** (Splash 8); in jedem 2. Heldenzug **Exposed** (+25 % Schaden genommen), Status `pendulum` mit Richtungspfeil. Gegenspiel: Burst in die offene Runde.
- **Szenenbild:** Leerer Stadtplatz in Dämmerung, Pflaster mit Zahnrad-Mosaik. In der Mitte ein schlanker Uhrturm, Zifferblatt zeigt **11:59**, Zeiger stehen. Rundherum Automaten mitten in der Bewegung erstarrt: ein Straßenkehrer mit erhobenem Besen, eine Dame mit Hut im Schritt, ein Zeitungsjunge mit offenem Mund, ein Hund mitten im Sprung. Am Turmfuß eine große Handkurbel; daneben eine offene Wartungsklappe mit sichtbaren Zahnrädern, in denen ein Brecheisen steckt. Vor dem Turm der **Clockwork Keeper**: alter, gebeugter Wächter-Automat mit Grünspan, Pendel-Klinge als Brust, eine Laterne, er ist das Einzige, das sich bewegt (Pendel schwingt).
- **Optionskarten:**
  - *Wind it up:* große Messingkurbel mit kreisförmigem Pfeil, kleine Dampfwolke, ein rotes Tröpfchen (HP-Preis).
  - *Jam the gears:* Brecheisen zwischen zwei Zahnrädern, Münzen fallen heraus.
  - *Fight the keeper:* die Pendel-Klinge des Keepers im Schwung, Bewegungsbogen.
  - *Leave:* Zifferblatt mit 11:59, von hinten gesehen (Weggehen).

### 7.5 Build your Buddy → Citadel-Event (Uhrturm) – `buddy`, mode wie bisher **[Nutzer 06.12.: nur noch im Citadel, angenommen]**
- **Mechanik unverändert** (Seltenheit würfeln, mind. Uncommon; pro Stufe 1 Modifikation aus 2 + 1 Gem-Slot; Klassen-Mods aus `BUDDY_CLASS`; nach dem Würfeln kein Leave/Back).
- **Neue Story (EN, ersetzt die Fabrik):**
  1. „Halfway up the great clock tower, behind the pendulum, a cramped workshop clings to the wall. Tiny tools hang from every hook, all of them sized for very small hands, and the workbench still hums with a faint glow.“
  2. „A half-finished little machine stares up at you with one lit eye. Next to it, a note in frantic handwriting: BUILD YOUR OWN BUDDY! (Do NOT tell the King.)“
  - `desc`/`rules` bleiben gleich.
- **Szenenbild:** Enges Werkstatt-Kämmerchen im Uhrturm: im Hintergrund die Rückseite eines riesigen Zifferblatts (Ziffern spiegelverkehrt, amberes Licht fällt durch das milchige Glas), links schwingt das große Pendel vorbei (Bewegungsunschärfe-Bogen), Zahnräder an der Decke. Auf der Werkbank der kleine Buddy-Rohling (Messing, ein grünes Auge, ein Arm fehlt noch), Gnom-Werkzeug in Miniatur (Schraubenzieher, Lupenbrille, Ölkännchen) an Haken, der Zettel „BUILD YOUR OWN BUDDY! (Do NOT tell the King.)“ mit Reißzwecke. Bezug zu Archimedes, ohne ihn zu zeigen: eine winzige Zahnradkrone als Briefbeschwerer.
- **Optionskarten (bestehender Ablauf, nur Bildmotive neu im Citadel-Stil):**
  - *Start / Build:* Buddy-Rohling auf der Werkbank, Schraubenzieher daneben, Auge leuchtet grün.
  - *Seltenheits-Wurf:* kleines Messing-Glücksrad mit fünf Segmenten in den Seltenheitsfarben, Zeiger als Zahnrad.
  - *Modifikations-Karten:* bestehende Mod-Symbole aus `BUDDY_CLASS`, Rahmen mit Messingnieten.
  - *Gem-Slot:* Brustklappe des Buddys offen, leere Fassung mit Glanzpunkt.
- **Notiz für den Umsetzer:** `'buddy'` aus `EVENT_TYPES` (allgemeiner Pool) entfernen und in `BIOME_EVENTS.citadel` aufnehmen; `story` + Szenenbild tauschen, `biome:'citadel'` setzen. Prüfen: `c30.py` (~Z. 745, Buddy-Sonderlogik), `kind === 'buddy'`-Upgrade-Regel, Tests/Vorschau, die das Event direkt aufrufen. `events-uebersicht.md` anpassen (Regel 15).

### 7.6 The Fortune Engine – `fortune`, mode `hero` **[Nutzer: angenommen, einarmiger Bandit, explodiert bei 3× Rust]**
- **Story:**
  1. „In a dusty arcade stands a brass slot machine as tall as a door. A painted fortune teller smiles from its top, her smile cracked, and three reels wait behind a glass window in its chest. The lever is as long as your arm.“
  2. „A plate below the coin slot reads: ‚Every fortune is fair. Not every fortune is kind.‘ Orange rust creeps across the casing, and something inside it rattles like a loose bolt.“
- **Rules (EN):** „Every hero plays for themselves. The first pull costs 15 gold, each further pull costs 10 gold more. Every pull makes the machine rustier. Three Rust on the reels and it explodes.“
- **Optionskarten (pro Held, nach jedem Zug neu angezeigt):**
  - **Pull the lever** – „Pay X gold and pull.“ (X = aktueller Preis, live)
  - **Walk away** – „Keep what you have won.“
- **Walzen:** 3 Walzen, unabhängig, Zufall koop-synchron über `rng()` (pro Held eigene Folge). Symbole: **Coin, Gem, Card, Crown, Rust**. Pro Walze und Zug n:
  - Rust-Anteil **r(n) = 8 % + 7 % × (n − 1), max 50 %** (Zug 1: 8 %, 2: 15 %, 3: 22 %, 4: 29 %, 5: 36 %, 6: 43 %, ab 7: 50 %).
  - Rest (1 − r) verteilt: Coin 34 %, Gem 26 %, Card 26 %, Crown 14 %. (Zug 1 also: Coin 31,3 %, Gem 23,9 %, Card 23,9 %, Crown 12,9 %, Rust 8 %.)
- **Gewinnplan (steht als Messingplakette am Automaten, Biom-Slot 1; Gold-Werte und Preise × `evL([1, 1.2, 1.4, 1.6])`):**
| Ergebnis | Name EN | Gewinn | Gold-Äquivalent |
|---|---|---|---|
| 3 × Crown | „Jackpot!“ | Choose 1 of 3 Legendary cards | 170 |
| 3 × Coin | „Gold Rush“ | +120 gold | 120 |
| 3 × Gem | „Treasure“ | an Epic gem | 105 |
| 3 × Card | „Full House“ | Choose 1 of 3 Epic cards | 105 |
| 2 × Crown | „Royal Pair“ | a Rare gem | 70 |
| 2 × Gem | „Pair of Gems“ | an Uncommon gem | 40 |
| 2 × Card | „Pair of Cards“ | Choose 1 of 3 Uncommon cards | 40 |
| 2 × Coin | „Pair of Coins“ | +35 gold | 35 |
| 3 × Rust | „Boom!“ | Machine explodes: take damage equal to 15% of your max HP. No more pulls for you. | −30 (Annahme: 15 % HP ≈ 30 Gold Heilwert) |
| sonst (auch 2 × Rust) | „Nothing“ | – | 0 |
  Gold-Äquivalent = Shop-Preis (`PRICES`: Uncommon 40, Rare 70, Epic 105, Legendary 150; Kartenwahl Legendary +20 für die Auswahl). Das ist eine **Obergrenze** (zufällige Gems sind weniger wert als gewählte) – echte Erwartungswerte liegen eher darunter, also noch weniger ausnutzbar.
- **Wahrscheinlichkeit und Erwartungswert pro Zug** (`/tmp/fort/ev.py`, exakt gerechnet):
| Zug | Preis | Rust/Walze | 3 gleiche | Paar | nichts | Explosion (3 × Rust) | Explosion kumuliert | EV Gewinn | EV netto |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 15 | 8 % | 6,0 % | 50,6 % | 43,3 % | 0,05 % | 0,05 % | 27,4 | **+12,4** |
| 2 | 25 | 15 % | 4,7 % | 44,4 % | 50,5 % | 0,34 % | 0,4 % | 23,3 | **−1,7** |
| 3 | 35 | 22 % | 3,7 % | 38,4 % | 56,9 % | 1,06 % | 1,4 % | 19,4 | −15,6 |
| 4 | 45 | 29 % | 2,8 % | 32,6 % | 62,2 % | 2,44 % | 3,9 % | 15,6 | −29,4 |
| 5 | 55 | 36 % | 2,0 % | 27,2 % | 66,2 % | 4,67 % | 8,3 % | 11,9 | −43,1 |
| 6 | 65 | 43 % | 1,4 % | 22,1 % | 68,6 % | 7,95 % | 15,6 % | 8,2 | −56,8 |
| 7 | 75 | 50 % | 1,0 % | 17,4 % | 69,2 % | 12,5 % | 26,2 % | 4,4 | −70,6 |
| 8 | 85 | 50 % | 1,0 % | 17,4 % | 69,2 % | 12,5 % | 35,4 % | 4,4 | −80,6 |
- **Einzelergebnisse in %** (Zug 1 / 3 / 5 / 7):
| Ergebnis | Zug 1 | Zug 3 | Zug 5 | Zug 7 |
|---|---|---|---|---|
| Jackpot (3 Crown) | 0,21 | 0,13 | 0,07 | 0,03 |
| Gold Rush (3 Coin) | 3,06 | 1,87 | 1,03 | 0,49 |
| Treasure (3 Gem) | 1,37 | 0,83 | 0,46 | 0,22 |
| Full House (3 Card) | 1,37 | 0,83 | 0,46 | 0,22 |
| Royal Pair | 4,34 | 3,19 | 2,19 | 1,37 |
| Pair of Gems | 13,06 | 9,84 | 6,92 | 4,41 |
| Pair of Cards | 13,06 | 9,84 | 6,92 | 4,41 |
| Pair of Coins | 20,17 | 15,50 | 11,11 | 7,20 |
| Boom! | 0,05 | 1,06 | 4,67 | 12,50 |
| Nothing | 43,31 | 56,91 | 66,16 | 69,15 |
- **Ausnutzbarkeit (feste Zugzahl, Explosion beendet; Züge sind unabhängig, darum hilft auch „aufhören nach Gewinn“ nicht):** nach 1 Zug +12,4 · nach 2 Zügen **+10,8 (bestes Ergebnis)** · nach 3 Zügen −4,7 · nach 4 −33,7 · nach 5 −75,1 · nach 6 −127,3. **Maximaler erwarteter Gewinn ≈ 11 Gold-Äquivalent pro Held** – kein Exploit, aber ein lohnender erster Zug. Ab Zug 3 ist es reines Zocken; die wachsende Rost-Optik und die steigende Explosionsgefahr machen das sichtbar.
- **Warum spannend:** über die Hälfte der ersten Züge gewinnt etwas, 1 von 17 trifft „3 gleiche“, der Jackpot ist sichtbar, aber selten (≈ 1 : 480 im 1. Zug). Der Automat rostet sichtbar mit, und die Explosion ist die natürliche Bremse für Gierige.
- **Szenenbild:** Staubige Spielhalle mit gedimmten Gaslampen, im Hintergrund weitere kaputte Automaten unter Tüchern. In der Mitte der **Fortune Engine**: türhoher Messingschrank, oben eine gemalte **Wahrsagerin** (Halbbüste, Turban mit Zahnrad-Brosche, Porzellangesicht mit Riss durch das Lächeln), darunter ein Glasfenster mit **drei Walzen**, darunter Münzschlitz und Gewinnschale aus Kupfer. Rechts ein armlanger **Hebel mit roter Kugel**. Seitlich ein kleines **Rost-Manometer** (Nadel noch im grünen Bereich). Am Gehäuse erste orange Rostflecken, kleine Glühbirnen-Reihe um das Walzenfenster (einige kaputt). Messingplakette mit dem Spruch.
- **Animation beim Ziehen (Grafiker):** Hebel wird heruntergezogen (mit Federn-Ruck), Dampfstoß aus zwei Ventilen oben, Walzen drehen schnell (Bewegungsunschärfe, Symbole als Streifen), stoppen **nacheinander** links → Mitte → rechts mit „Klack“; Glühbirnen laufen im Kreis. Gewinn: Wahrsagerin hebt kurz die Augenbrauen, Glocke klingelt (Paar: 1×, 3 gleiche: Glockenspiel), Münzen/Edelstein/Karte fallen in die Schale. Jackpot: alle Lampen blinken gold, Konfetti aus Zahnrädern. Nothing: Lampen gehen kurz aus, „Plonk“. **Rost-Zustand pro Zug (0–6 Stufen):** Rostflecken wachsen, Manometer-Nadel wandert Richtung Rot, Walzen drehen ab Stufe 4 ruckelig, ab Stufe 6 tropft rostiges Wasser. 2 × Rust: Walzen knirschen, Funken, Nadel zuckt in den roten Bereich (Warnung). **Boom (3 × Rust):** Nadel schlägt an, Nieten springen ab, Gehäuse platzt in Dampf, Zahnrädern und Münzen auseinander, der Wahrsagerinnen-Kopf dreht sich und bleibt schief hängen; danach bleibt für diesen Helden das Wrack stehen (rauchend). HP-Leisten-Animation wie bei anderen Events.
- **Optionskarten:**
  - *Pull the lever:* der Hebel mit roter Kugel in Ziehbewegung, oben Preisschild (live).
  - *Walk away:* Tür der Spielhalle mit Klingel, Licht von draußen.
  - **Walzensymbole** (eigene kleine Bilder, auch für die Gewinnplakette): *Coin* (Messingmünze mit Zahnradrand), *Gem* (blauer, facettierter Edelstein), *Card* (Kartenrückseite mit Zahnrad-Emblem), *Crown* (Zahnradkrone wie die des Clockwork King), *Rust* (verrostete Schraubenmutter – gleiches Motiv wie das Rust-Statussymbol, damit es sofort lesbar ist).
- **Notiz für den Umsetzer:** pro Held eigener Zugzähler n und eigener Automaten-Zustand (Explosion beendet nur das Spiel dieses Helden, die anderen spielen an „ihrem“ Automaten weiter – im Bild bleibt der Automat für die anderen heil). Preis zieht vor dem Dreh ab; nicht genug Gold → „Pull“ ausgegraut. Gewinne sofort vergeben (Kartenwahl öffnet direkt). Wahrscheinlichkeiten genau wie oben (Tests: 100 000 Würfe gegen die Tabelle prüfen).

### 7.7 The Pawnbroker of Hours – `pawn`, mode `hero` (private Wahl) **[Nutzer: angenommen, Regeln präzisiert]**
- **Story:**
  1. „A narrow shop is wedged between two clock towers. Behind an iron grille, an ancient automaton polishes a monocle, surrounded by shelves of pawned things – swords, rings, and a surprising number of left boots.“
  2. „‚Leave something with me,‘ it rattles, ‚and time will make it better. Interest is paid in hours, not gold. Do come back.‘“
- **Rules (EN):** „Every hero may pawn one thing. It comes back after your next 4 fights – if you live that long.“
- **Optionen (pro Held), genaue Texte EN:**
  - **Pawn a card** – „Leave a card with the pawnbroker. Its gems return to your bag.“ / „After your next 4 fights, it comes back upgraded.“
    - Wählbar: nur Karten **ohne Upgrade** (nicht wählbare ausgegraut, Hinweis „Already upgraded“). Foil bleibt Foil.
  - **Pawn a gem** – „Leave a gem with the pawnbroker.“ / „After your next 4 fights, it comes back one tier higher.“ / „Prismatic gems can't be pawned.“
    - **Versteckte Regel (steht nirgends im Text, Überraschung) [Nutzer]:** Ein **Legendary**-Gem kommt als **Prismatic** zurück: gleicher Gem-Typ, falls dieser Typ eine Prismatic-Stufe hat; sonst ein **zufälliger Prismatic-Gem**. Schwebetext bei der Rückgabe erlaubt (echtes Einmal-Ereignis): „Prismatic!“.
    - Gems in Karten: Auswahl aus der Tasche und aus gesockelten Karten (gesockelte Gems verlassen dabei die Karte).
  - **Leave** – „Nothing to pawn today.“
  - **Gestrichen:** „Pawn an hour“ (Rare-Karte gegen Energie) und „+30 gold“ beim Karten-Pfand – nicht in der Nutzer-Beschreibung (siehe offene Frage 6).
- **Rückgabe:** „Fights“ = jeder abgeschlossene Kampfraum inkl. Event-, Elite- und Bosskampf. Nach dem 4. Kampf: Pfand kommt in Deck bzw. Tasche (kurzer Effekt am Helden, Pfandmarke zerfällt). Stirbt der Held endgültig oder endet der Run vorher: Pfand verloren.
- **Status (Regel 11):** `pawnTicket` (Run-Status am Helden, Zahl = verbleibende Kämpfe, nicht entfernbar). Tooltip EN: „Pawn Ticket N: your pawned card or gem comes back after N more fights.“ (bei Karten: „… comes back upgraded“, bei Gems: „… comes back one tier higher“).
- **Wert:** Karte 4 Kämpfe weg ≈ Upgrade (Schmiede-Äquivalent) zum Preis von Tempo; Gem +1 Stufe ≈ +30–45 Gold-Wert. Legendary → Prismatic ist bewusst ein großer, seltener Glücksfall (Legendary-Gems sind selten).
- **Szenenbild:** Schmaler, hoher Laden zwischen zwei Uhrturm-Mauern (links und rechts sieht man Turmziegel und je ein Zifferblatt-Rand). Über der Tür das Pfandleiher-Zeichen: **drei Messingkugeln**, hier als drei kleine Taschenuhren. Innen: Theke mit eisernem Gitterfenster, dahinter der **Pfandleiher-Automat** (sehr alt, Grünspan, lange dünne Finger, ein Monokel, das er mit einem Tuch poliert, Ärmelschoner). Regale bis zur Decke: Schwerter, Ringe, Helme, auffällig viele **linke Stiefel**, alle mit Pfandmarken an Schnüren; die Pfandmarken tragen kleine Zifferblätter statt Nummern. Warmes Lampenlicht, Staub in der Luft.
- **Optionskarten:**
  - *Pawn a card:* eine Spielkarte (Rückseite), an der eine Pfandmarke an einer Schnur hängt; auf der Marke ein kleines Zifferblatt mit „4“, über der Karte ein dezenter Upgrade-Pfeil.
  - *Pawn a gem:* ein Edelstein auf einem samtroten Kissen, Pfandmarke daneben, ein schwacher Schimmer in der nächsthöheren Seltenheitsfarbe (kein Regenbogen – Prismatic bleibt Überraschung).
  - *Leave:* Ladenglocke über der Tür, leicht schwingend.

### 7.8 The Steam Tram – `tram`, mode `vote` **[Nutzer: angenommen, Dach-Option neu mit Elite „The Conductor“]**
- **Story:**
  1. „A steam tram screeches to a halt beside you, its brass bell clanging. The driver's seat is empty, but the doors hiss open all the same.“
  2. „On the roof, a tall figure in a conductor's cap stands perfectly still, a lantern where its head should be. Far ahead, the tracks vanish into a tunnel. The tram will not wait long – it never does.“
- **Optionen:**
  - **Ride inside** – „All heroes heal 15% of their max HP.“ / „The tram carries you past the next room on the map: you skip it, and its reward.“ ⚠ Neu: **Raum überspringen** (nur der nächste normale Raum auf dem gewählten Pfad; Elite-, Boss- und Pflichträume nie).
  - **Tunnel!** – „Climb onto the roof. Every hero takes damage equal to 10% of their max HP.“ / „Then fight The Conductor. Victory: Elite rewards.“ (Schaden mit HP-Leisten-Animation wie bei anderen Events, danach direkt der Kampf.)
  - **Let it go** – kein Effekt.

#### Elite: The Conductor → „Low Bridge“ (Event-Elite, nur über die Steam Tram) **[Vorschlag]**
**Idee:** Der Schaffner-Automat hält auf dem Dach der rasenden Tram den Fahrplan ein. Alle 4 Runden rauscht die Tram unter einer **niedrigen Brücke** durch: Wer in dieser Runde **aufrecht kämpft** (Attack-Karten spielt), wird von der Brücke getroffen. Das Team muss den Angriffsrhythmus planen: angreifen in den freien Runden, in der Brückenrunde Block, Skills und Powers. Er selbst duckt sich dabei (großer Block). Gegenspiel unterscheidet sich von allen Citadel-Elites (Dreadnought: Ice/Fenster nutzen, Marionettist: Cleanse, Twins: Stun, Clock: viele Treffer) – hier: **gezielt nicht angreifen**.
- **HP 90.** Eine Einheit, Key `conductor`. Elite-Belohnungen (wie jede Elite).
- **Timetable** (`timetable`, am Conductor, Unremovable, Zahl = Runden bis zur Brücke): Start 3, −1 pro Runde. Bei „0“ ist **Brückenrunde** (Symbol wird rot mit „!“), danach wieder 3. Brückenrunden: Heldenrunde 4, 8, 12 …
- **Low Bridge** (`lowBridge`, auf **jedem Helden** nur während der Brückenrunde, Unremovable, keine Zahl): **Jede Attack-Karte, die der Held spielt, trifft ihn selbst für 5 Schaden. Ignoriert Block.** Skills, Block- und Power-Karten sind sicher. Zählt pro gespielter Attack-Karte (auch 0-Kosten). Schaden skaliert wie Elite-Angriffe (×1,45, Biom-Stufe, `PARTY_DMG`).
- **Zyklus 4 (fest an die Brücke gekoppelt):**
  1. **Ticket Punch** – Angriff 11, Vulnerable 1 (3–4 Helden: auf 2 Helden). Ziel: Held mit den meisten HP.
  2. **Brake Lever** – Front Attack 16.
  3. **Mind your Heads!** – Block 16. (Absicht zeigt zusätzlich das Brückensymbol: die nächste Heldenrunde ist die Brückenrunde.)
  4. **All Aboard!** – Area Attack 10 (nach der Brücke, wenn alle wieder aufstehen).
  - Die Brückenrunde ist die Heldenrunde **zwischen** „Mind your Heads!“ und „All Aboard!“ – sie ist also schon eine volle Runde vorher angesagt (Timetable 1 + Absicht).
- **Status EN:**
  - `timetable`: „Timetable N: the tram passes under a low bridge in N rounds. In that round, every Attack card a hero plays strikes that hero for X damage, ignoring Block. Unremovable.“ (X = aktueller Wert eingesetzt)
  - `lowBridge`: „Low Bridge: every Attack card you play this round strikes you for X damage. Ignores Block. Skills, Block and Power cards are safe. Unremovable.“
  - Symbol `timetable`: kleiner Fahrplan-Zettel mit Uhr, Zahl unten rechts; bei 0 rotes „!“. Symbol `lowBridge`: dunkler Steinbogen über einem geduckten Kopf, rot umrandet. Beide mit `tests/stfit_measure.py` prüfen.
  - Kein Debuff im Sinne von Regel 12 (Umgebung), aber eigener FX: siehe Optik.
- **Gegenspiel:**
  - In der Brückenrunde Block/Skills/Powers spielen, Angriffe in die Runden davor/danach legen (Energie sparen, wo die Klasse es kann).
  - Wer trotzdem angreift, zahlt bewusst HP – erlaubt, z. B. für einen Kill-Schlag. Keine harte Sperre.
  - Seine Block-16-Runde (Mind your Heads!) liegt direkt vor der Brücke: Brittle/Pierce in Runde 3 lohnen sich weniger, Burst in Runde 1–2 und 4 (nach der Brücke) mehr.
  - Koop: absprechen, wer in der Brückenrunde welchen Block für wen spielt (All Aboard! Area 10 folgt direkt danach).
- **Koop/Solo:** Solo: gleiche Regeln, Ticket Punch auf den Helden. 2 Helden: Referenz. 3–4 Helden: Ticket Punch auf 2 Helden; Low Bridge trifft jeden Helden einzeln (kein Teilen). Mehr Helden = mehr Absprache, gleiche Regel.
- **Schwierigkeit (2 Helden, 8 Züge, Methode wie oben, EHP = 90 + 2 × Block 16 = 122; in der Brückenrunde fehlt ein Teil des Helden-Schadens → EHP × 1,12 bei „mittel“, × 1,2 bei „gut“):**
  - ohne Gegenspiel (≈ 5 Attack-Karten in der Brückenrunde = 25 Schaden): D ≈ 18,7 → D×EHP 2280 (**+15 %** ⚠, Vergleich: Clock +27 %, Marionettist +30 %)
  - **mittel** (≈ 1 Attack-Karte in der Brückenrunde): D ≈ 13,7 × 137 = 1875 (**−6 %**)
  - gut (0 Attack-Karten): D ≈ 12,4 × 146 = 1810 (**−9 %**)
  - **mit dem Tunnel-Schaden vor dem Kampf** (10 % max HP pro Held ≈ +1,75 D über 8 Züge): mittel ≈ **+6 %**, gut ≈ +4 %. Die Event-Option als Ganzes liegt damit im Elite-Rahmen (±10 %); der Conductor allein ist bewusst etwas leichter, weil die Helden angeschlagen ankommen.
- **Optik (für den Grafiker, eine Figur):** Großer, schlanker Messing-Automat in **marineblauer Schaffner-Uniform** (Doppelreihe Messingknöpfe, rote Paspeln, Frack mit Schößen, die im Fahrtwind flattern – leichte Daueranimation). **Kopf = Signallaterne**: zylindrisches Glasgehäuse mit Messingdach, darin eine runde Linse als Gesicht, darauf eine **Schaffnermütze** mit Messingabzeichen (Tram-Rad). Rechte Hand: übergroße **Fahrkartenzange** (Lochzange), linke Hand: abgerissener **Bremshebel** mit roter Kugel als Schlagwaffe. Am Gürtel Taschenuhr an Kette, um den Hals eine Trillerpfeife. Steht breitbeinig auf einer Dachluke, Federn in den Knien (wippt mit dem Fahrtrhythmus).
  - **Zustände:** Linse **grün** = normal; **amber** + tief geduckt, Hand auf der Mütze = „Mind your Heads!“; **rot** = Brückenrunde. Brückenrunde: ein dunkler Steinbogen-Schatten zieht oben über das ganze Kampffeld, Ziegelstaub rieselt; spielt ein Held eine Attack-Karte, streift ihn der Bogen (kurzer Schlag-FX von oben, Steinsplitter, dumpfes „Tonk“, Schadenszahl). Ticket Punch: Lochzange schnappt, kleines Papierloch-Konfetti. All Aboard!: Pfiff, Dampfstoß aus dem Tram-Schornstein über alle Helden. Unter 50 % HP: Mütze schief, Sprung in der Laterne, ein Frackschoß abgerissen, Dampf aus dem Hals. **Tod:** der Fahrtwind reißt ihn rückwärts vom Dach, zuletzt fliegt die Mütze aus dem Bild, Pfiff mit Doppler-Effekt.
  - **Kampf-Hintergrund (Sonderfall, optional):** Tram-Dach mit Laufsteg und Geländer, Oberleitung mit Funken, Stadt zieht als Parallaxe vorbei (Messingtürme, Zahnräder), Rauch aus dem Schornstein nach hinten. Ohne Sonder-BG: Citadel-BG mit Fahrtlinien.
- **Szenenbild (Startbildschirm):** Hochbahn-Haltestelle aus Gusseisen, Abenddämmerung. Eine **Messing-Tram** (Seitenansicht, zwei Wagen, runde Fenster, Kuhfänger vorne, Glocke am Dach) hält mit Dampfwolke, die Türen offen, Fahrersitz leer. Auf dem Dach steht reglos der **Conductor** als Silhouette mit leuchtender grüner Laterne statt Kopf und Schaffnermütze. Weit hinten verschwinden die Gleise in einem dunklen **Tunnelportal** im Felsen unter dem Uhrturm. Funken an der Oberleitung.
- **Optionskarten:**
  - *Ride inside:* gelochte Fahrkarte vor einem gepolsterten Sitz, darauf ein kleines grünes Herz (Heilung), unten ein Pfeil, der über einen Map-Knoten springt.
  - *Tunnel!:* Blick vom Tram-Dach nach vorn auf das heranrasende Tunnelportal, zwei geduckte Helden-Silhouetten, Funken, orange-rot.
  - *Let it go:* Haltestellenschild „STOP“ aus Messing, die Tram fährt dahinter in einer Dampfwolke davon.
- **Notiz für den Umsetzer:** Conductor als Event-Elite (nicht in `BIOMES.citadel.elites`, nur über `tram`), Belohnung = `elite`-Rewards. `lowBridge` als Hook auf „Karte gespielt“ (`type === 'attack'`, nur in der Brückenrunde), Schaden ignoriert Block, Quelle = Conductor (keine Thorns/Lebensraub). UI-Hilfe: Attack-Karten in der Hand während der Brückenrunde mit kleinem Brückensymbol/rotem Rand markieren. Sim-Bot: in der Brückenrunde Attack-Karten zurückhalten (außer Kill). Event-Kampf „Tram Robbers“ + `tunnel`-Status aus Rev. 2 **entfallen** (keine Reste).

### 7.9 The Brass Grandmaster – `chess` **[Nutzer 06.12.: NICHT gewählt – nicht einbauen]**
Entwurf (Schach-Automat, kontert den meistgespielten Kartentyp, Gnom im Schrank) bleibt nur als Archiv in Rev. 2 (`git show HEAD~1:tools/biome_citadel.md`). Status `anticipate` entfällt.

### 7.10 The Replicator – `replicator`, mode `hero` **[Nutzer: angenommen, wie Entwurf]**
- **Story:**
  1. „A machine the size of a wardrobe hums in an empty laboratory. Two glass chambers stand side by side, connected by a tangle of copper wire. A sign says: INSERT ORIGINAL. RECEIVE COPY. RESULTS MAY VARY.“
  2. „The left chamber is spotless. The right one is scorched black, and something inside it is still smoking.“
- **Rules:** „Every hero may use the machine once.“
- **Optionen (pro Held):**
  - **Careful copy** – „Pay 60 gold: copy a Common, Uncommon or Rare card. The copy has no gems and is not Foil.“
  - **Overclocked copy** – „Copy any card, upgrades and Foil included (no gems). 25% chance the machine jams: you lose the original instead (its gems return to your bag).“
  - **Recycle** – „Remove a card from your deck and gain 25 gold.“
  - **Leave**
- ⚠ Neu: **Karte kopieren** als Event-Wirkung.
- **Szenenbild:** Leeres Labor mit gekachelten Wänden (grünlich-weiß), Kabel an der Decke. In der Mitte die Maschine, so groß wie ein Kleiderschrank: zwei hohe **Glaskammern** mit Messingdeckeln, verbunden durch ein Gewirr aus Kupferdrähten und Spulen, oben zwei Tesla-Kugeln mit schwachem violetten Bogen dazwischen. **Linke Kammer** blitzsauber, innen ein leerer Kartenhalter; **rechte Kammer** innen schwarz verrußt, eine dünne Rauchfahne steigt auf. Schild „INSERT ORIGINAL. RECEIVE COPY. RESULTS MAY VARY.“ an der Front, darunter ein großer roter Knopf und ein Drehregler „SAFE – OVERCLOCK“.
- **Optionskarten:**
  - *Careful copy:* zwei identische Karten nebeneinander, kleine Goldmünze unten (Preis), sauberer blauer Lichtsaum.
  - *Overclocked copy:* eine Karte mit Blitzbogen, eine Ecke verkohlt und gerissen, Drehregler auf „OVERCLOCK“.
  - *Recycle:* Messing-Abfalleimer mit Zahnrad-Deckel, eine Karte halb darin, eine Münze springt heraus.
  - *Leave:* Laborschalter auf „OFF“.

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

## 11. Offene Fragen an den Nutzer (Stand Rev. 3)
**Erledigt 06.12. morgens:** Name Dreadnought (3), Clock-Regel Chime −1 (4), Buddy nur Citadel (5), Event-Auswahl (10), Marionettist und Gegner/Archimedes angenommen.
1. **Wind-Up Key:** Bleibt die gewonnene Stärke nach Ablauf (Vorschlag) oder geht sie wieder verloren? Nur Gegner (Vorschlag) oder auch Helden?
2. **Marionettist:** Bei 3–4 Helden: dürfen mehrere Faden-Helden denselben Tank schlagen (Vorschlag) oder verteilt?
3. **Great Clock Rev. 3:** Start 2 / max 3 / Toll 22 ok? „Gut“ ist jetzt −16 % (Rev. 2: −12 %); bei Wunsch Toll 24 (mittel +4 %, gut −15 %).
4. **The Conductor:** Gimmick „Low Bridge“ (in jeder 4. Runde kosten Attack-Karten 5 HP, ignoriert Block) ok? Tunnel-Schaden vor dem Kampf 10 % ok?
5. **Fortune Engine:** Explosion nur für den Helden, der sie auslöst (Vorschlag), oder Automat für alle kaputt? Explosionsschaden 15 % ok? Gewinnplan ok (bester erwarteter Gewinn ≈ +11 Gold pro Held nach 2 Zügen, danach negativ)?
6. **Pawnbroker:** Nur Karten ohne Upgrade verpfändbar (Vorschlag) oder bereits upgegradete Karten kommen als Foil zurück (Rev. 2)? „Pawn an hour“ (Rare-Karte gegen −1 Energie in 3 Kämpfen) und +30 Gold beim Karten-Pfand gestrichen – ok?
7. **Rust:** „erste N Block pro Runde gehen verloren“ oder härter „jede Block-Quelle −N“? Max-Stapel 3 + Stufe ok?
8. **Steam Vents:** Block ignorieren (Vorschlag) oder blockbar mit 10 %?
9. **Boss P3:** Reicht „vorher töten“ ohne Ice, oder zweites Kühlmittel? Meltdown verletzt ihn selbst (20 %) – ok?
10. **Time Vault:** „Upgrade entfernen“ als Preis oder lieber Gold?
11. **Schrift:** `IM Fell English SC` oder `Rye`?
12. **Event-Zahl:** Citadel hat jetzt 9 Events (andere Biome ~4). Alle in den Pool, oder pro Run zufällig 5–6 davon?

## 12. Notizen für den Umsetzer (gesammelt)
- Biom-Reihenfolge zufällig ohne Wiederholung (Abschnitt 0).
- **Brass Hydra gestrichen** [Nutzer]: Status `threaded`/`spareHeads` und Kopf-Einheiten entfallen ersatzlos (keine Reste anlegen).
- Neue Status: `rust`, `windUp`, `strings`, `puppetmaster`, `inSync`, `tempo`, `outOfSync`, `offBeat`, `hours`, `timetable`, `lowBridge`, `pawnTicket`, `dome`, `rebuild`, `meltdown`, `coolant`, `hauled`, `mounted`, `spotted`, `stampede`, `dismounted`, Event: `spinUp`, `clamped`, `faulty`, `pendulum` (`tunnel` und `anticipate` entfallen: Tram Robbers ersetzt, Brass Grandmaster nicht gewählt). Alle Gimmick-Status Unremovable außer `rust`, `spotted`, `strings` (reinigbar). Debuffs (`rust`, `spotted`, `strings`, `hauled`, `clamped`) brauchen `DBF_FX` + `DBF_COL` + Klang; Symbole mit `tests/stfit_measure.py` prüfen. Neue Buffs (`windUp`, `tempo`) in `buffs-mehrfach.md` (Projekt-Doc, Sync durch Hauptchat). Glossar/Hover-Keywords für Rust, Wind-Up, Steam Vents, Strings.
- Mehrteil-Gegner (Boss-Arme, Reactor Core, Reiter) brauchen Einheiten-Bindung ohne Flucht-Regel; Platzgrenze 5.
- **Steam Dreadnought [Nutzer]:** Key bleibt `juggernaut`, Anzeigename **„The Steam Dreadnought“** in allen Texten (Name, `desc`, Elite-Intro, Glossar, Gegnerliste, Tests per Key statt Name), Messing-Optik (4.1); `BIOMES.mountain.elites` → `grimhorn`, `BIOMES.citadel.elites` = `['juggernaut','marionettist','gearworktwins','greatclock']`; Generator-Text +3 → +2.
- Great Clock (Rev. 3): Hours Start 2, max 3, jeder Zug −1 (auch Chime), nach Toll 2; Rückdreh-Zähler pro Runde, Schwelle `3 + NH()`, Deckel 1×/Runde; Toll-Absicht bei Hours 0 und Rücknahme bei „letzter Chance“ (Hours → 1); Tooltip ohne Chime-Halbsatz.
- Buddy-Event: aus `EVENT_TYPES` in `BIOME_EVENTS.citadel` verschieben, Story/Szenenbild tauschen (7.5).
- Boss-Optik: Archimedes ist jetzt ein **verrückter Gnom-Erfinder** in der Maschine (Grafiker separat, Abschnitt 5).
- `gegnerliste.md` neu erzeugen (`tools/gegnerliste.py`), `events-uebersicht.md` um die Citadel-Events + Buddy-Umzug ergänzen (Regel 15), Sim 1/2/4 Helden für alle Elites/Boss (±10 %).
- Checkliste-Erinnerung an den Nutzer: offen bleiben Grafik (alle Gegner inkl. Marionettist, Boss-Zustände, Hintergründe, Lagerfeuer, Event-Szenenbilder), Musik/Ambient, Sim-Bot-Logik (Marionettist-Cleanse, Twins-Freeze, Clock-Einzeltreffer, Core-Ice), Koop-Test.
- **Neue Event-Wirkungen (Rev. 3):** Raum überspringen (`tram`), verzögerte Rückgabe mit Kampfzähler und Run-Status `pawnTicket` (`pawn`, inkl. versteckter Regel Legendary-Gem → Prismatic gleichen Typs, sonst zufälliger Prismatic; Prismatic nicht verpfändbar), Karte kopieren (`replicator`), Spielautomat mit Rost-Stufen pro Held und Explosion (`fortune`, Wahrscheinlichkeiten exakt nach 7.6, Testlauf 100 000 Würfe).
- **The Conductor** (7.8): Event-Elite nur über `tram`, Elite-Belohnungen; Hook „Attack-Karte gespielt in der Brückenrunde“ → Schaden am Spieler, ignoriert Block; Attack-Karten in der Hand in der Brückenrunde markieren. Tunnel-Schaden vorher über `evHurt` (HP-Leisten-Animation). Tram Robbers / Rattlejaw / `tunnel` aus Rev. 2 nicht anlegen.
- **Event-Bilder (Grafiker):** Szenenbild + alle Optionskarten je Event nach den Beschreibungen in 7.1–7.10; Fortune Engine zusätzlich Zieh-Animation, 6 Rost-Stufen, Explosion und 5 Walzensymbole.
- **Brass Grandmaster:** nicht gewählt – nichts anlegen.

## Nutzer-Entscheidungen 06.12. (09:15)
- Pawnbroker: nur Karten ohne Upgrade verpfändbar.
- Fortune Engine: Explosion zerstört nur den Automaten des jeweiligen Helden, die anderen spielen weiter.
- Citadel-Event-Pool (Nutzer 09:16): NUR Build your Buddy, Fortune Engine, Pawnbroker of Hours, Steam Tram, Replicator. Tinkerer's Workshop, Broken Automaton, Time Vault, Stopped Clock NICHT.
