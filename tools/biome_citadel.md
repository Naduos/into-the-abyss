# Neues Biom: The Clockwork Citadel (Entwurf)

Stand: 06.12.2026, **Rev. 2 nach Nutzer-Feedback 06.12.** (Hydra raus → Marionettist, Juggernaut-Name, Great-Clock-Werte, Buddy-Event ins Citadel, 5 neue Event-Ideen, Boss als Gnom), **nur Entwurf, kein Code**. Grundlage: `CLAUDE.md` (Regel 11, 14, 15, 16, 17b, Checkliste „Neues Biom“), `tools/elite_boss_rework.md`, Gegnerliste (Build vom 06.12.), `AFFIXES`/`AFX`/`BIOMES`/`EVENT_TYPES` in der gebauten HTML.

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
  normals:[16 Keys unten], elites:['juggernaut','marionettist','gearworktwins','greatclock']   // juggernaut = Anzeigename neu (4.1)}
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

## 4. Elites (4) – Rev. 2 (Nutzer-Feedback 06.12.)

Referenz (2 Helden, Basiswerte, Methode wie `elite_boss_rework.md`): Iron Juggernaut D 15,8 / EHP 126 → D×EHP ≈ 1990. Ziel aller neuen Elites ±10 % davon **bei „mittel“ gespieltem Team**. Kampflänge für alle Rechnungen: 8 Gegnerzüge.

**Gegenspiel-Verteilung im Biom** (jede Elite belohnt etwas anderes):
| Elite | Gegenspiel |
|---|---|
| The Steam Dreadnought (ex Iron Juggernaut) | Ice / Rhythmus (Venting-Fenster) |
| The Grand Marionettist **(neu, ersetzt Brass Hydra)** | Cleanse + Block auf den Verbündeten (Koop-Schutz) |
| Gearwork Twins | Zug-Ausfall (Freeze/Stun) / Ziel-Priorität |
| The Great Clock | Viele Einzeltreffer, jede Runde |

### 4.1 Iron Juggernaut → neuer Name, wechselt aus den Bergen **[Nutzer: Optik + Mechanik bleiben, neuer Name]**
**Namensvorschläge** (alle im Spiel noch frei; „Colossus“ und „Titan“ sind schon vergeben, „Brass“ trägt schon der Brass Golem):
1. **The Steam Dreadnought** – **Favorit.** Klingt nach gepanzertem Dampf-Kriegsschiff auf Beinen, passt zu Kessel/Pressure/Venting, deutlich eigenständig.
2. **The Boilerclad Engine** – betont den Kessel (Pressure-Gimmick) direkt im Namen.
3. **The Brass Behemoth** – griffig, Messing-Optik, aber „Brass“ doppelt sich mit Brass Golem.
- Intern bleibt der Key `juggernaut` (Saves, Sim, Tests); nur Anzeigename, Gegnerliste und Glossar ändern sich.
- **Werte unverändert** (HP 125, Zyklus 5: Grind 7 + Block 14 → Piston Punch Pierce 8 Brittle 1 → Steamroll F14 → Full Steam! F12 auf vordersten + dahinter → Venting: keine Aktion, `overheated` Vulnerable 2, Druck 0). Pressure 0–3, +2 Schaden pro Punkt, je Ice-Stapel −1 Druck, Frozen verschiebt den Zyklus.
- **Citadel-Synergie:** Steam-Vents-Dampfstoß senkt Pressure um 1 (Tooltip-Satz nur bei aktivem Affix: „Steam Vents also release 1 pressure.“). Rust trifft seinen Grind-Block.
- **Optik [Nutzer: gefällt]:** Messing statt Eisengrau, Zahnrad-Emblem statt Zwergenrune, Manometer und Kamin bleiben. Zustände wie bisher.
- ⚠ Generator-Text (`elites2.js` ~Z. 530) sagt „+3 Schaden pro Punkt“, Code/Tooltip +2 → beim Umzug korrigieren.
- **Schwierigkeit:** ≈ 0 %.

### 4.2 The Grand Marionettist → „Strings“ **[Vorschlag, ersetzt Brass Hydra]**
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

### 4.4 The Great Clock → „Midnight“ **[Nutzer-Regel 06.12., Werte Vorschlag]**
**Idee:** Lebende Turmuhr. Ihre Stunden laufen jeden Zug ab; bei 0 schlägt **Midnight Toll** alle Helden. Das Team dreht die Uhr nur zurück, wenn es **in einer Runde genug Einzeltreffer** auf sie landet – und das jede Runde aufs Neue.
- **HP 116.**
- **Hours** (`hours`, Zahl = verbleibende Stunden): **Start 3, max 4.** Jeder Uhr-Zug **−1**, Chime **−2** (nie unter 0).
- **Zurückdrehen [Nutzer]:** In einer Heldenrunde **(3 + Heldenzahl) Einzeltreffer** auf die Uhr → **+1 Hour**, **höchstens 1× pro Runde** (alle Heldenzahlen gleich). Benötigt: **Solo 4 · 2 Helden 5 · 3 Helden 6 · 4 Helden 7.** Zähler (z. B. „3/5“) klein unter der Zahl; **setzt sich am Rundenende auf 0 zurück** (kein Ansparen). Zählt: jeder Treffer eines Einzelziel-Angriffs (Mehrfachtreffer einzeln). Zählt nicht: Area/Splash/Zufallsziel/DoT/Thorns.
- **Midnight Toll:** Steht Hours zu Beginn des Uhr-Zugs auf **0**, ersetzt **Midnight Toll** die Aktion: **Area Attack 22**, danach Hours = 3. Die Absicht zeigt den Toll schon, sobald Hours 0 erreicht (eine ganze Heldenrunde vorher). **Letzte Chance:** Schafft das Team in dieser Runde noch die Treffer, springt Hours auf 1 und der Toll fällt aus (die Uhr macht ihre normale Aktion, Absicht wechselt sichtbar zurück).
- **Zyklus 3 (normal):** 1. **Pendulum Swing** – Front Attack 15 · 2. **Cog Spit** – Splash Attack 9 · 3. **Chime** – Block 12, Hours −2. (Ein Toll schiebt den Zyklus nicht weiter.)
- **Ablauf ohne Gegenspiel:** Hours 3 → 2 → 1 → 0 (Chime) → **Toll in Zug 4**, wieder in Zug 8 usw.
- **Ablauf perfekt (jede Runde zurückgedreht):** pro Zyklus netto −1 (−4 + 3). Ab etwa Zug 9 steht die Uhr dauerhaft auf 0/1: **jede einzelne** Runde muss sitzen, sonst kommt der Toll. Genau die gewünschte Anspannung.

**Vorrechnung (Simulation 20 000 Kämpfe, 8 Uhr-Züge, `/tmp/clk/sim2.py`):**
| Team-Qualität (Anteil Runden mit Rückdrehung) | Tolls pro Kampf | D (2 Helden) | D×EHP vs. Juggernaut |
|---|---|---|---|
| ohne Gegenspiel (0 %) | 2,0 (Zug 4 + 8) | 18,1 | **+27 %** ⚠ |
| schwach (40 %) | 1,2 | 15,1 | +6 % |
| **mittel (50 %)** | **1,0** | **14,5** | **+2 %** |
| **gut (75 %)** | **0,5** | 12,5 | −12 % |
| sehr gut (90 %) | 0,1 | 11,1 | −22 % |
| perfekt (100 %) | 0 | 10,7 | −25 % |
(EHP ≈ 116 + Chime-Block ≈ 140.)

**Was heißt „mittel/gut“ je Heldenzahl (Einzeltreffer pro Runde):**
| Helden | nötig/Runde | pro Held | mittel erreicht | gut erreicht | Einschätzung |
|---|---|---|---|---|---|
| 1 | 4 | 4 | ~40 % → 1,2 Tolls | ~70 % → 0,6 | am schwersten: braucht billige Angriffe/Mehrfachtreffer (z. B. 2 Twin-Strike-artige Karten) |
| 2 | 5 | 2,5 | ~50 % → 1,0 | ~80 % → 0,4 | Referenzfall |
| 4 | 7 | 1,75 | ~55 % → 0,9 | ~90 % → 0,1 | leichter pro Held, aber **alle** müssen mitmachen (Support/Tank auch) |
- **Fazit:** Midnight Toll zu verhindern verlangt konsequent **jede Runde** Einzeltreffer – schon ein „mittleres“ Team kassiert etwa 1 Toll (22 Area). Ein Team, das gezielt kleine Angriffe sammelt, schafft 0–1. Im Vergleich: mittel ≈ Juggernaut (+2 %), Marionettist (+2 %), Twins (−4 %). ⚠ Solo ist pro Held die härteste Schwelle (4) – wie vom Nutzer gewünscht gleich gedeckelt; Sim mit Solo-Bot prüfen.
- **Status EN (neu):**
  - `hours`: „Hours N: when the hours run out, Midnight Toll strikes all heroes. Loses 1 hour each turn, 2 on Chime. X single-target hits on the Great Clock in one round turn it back 1 hour (once per round). Unremovable.“ (X = 3 + Heldenzahl, im Tooltip als feste Zahl eingesetzt.)
  - Midnight Toll nutzt den normalen Intent mit Glocken-Icon (kein eigener Status).
- **Symbol:** Zifferblatt, Stundenzeiger auf (12 − Hours), darunter Zähler „k/X“ klein.
- **Optik:** wie Rev. 1 (Standuhr, Pendel als Waffe, Zifferblatt-Gesicht). Zustände: Zeiger auf 12 − Hours, Zurückdrehen = Zeiger rückwärts mit Ratschen, Hours 0 = Zifferblatt glüht rot + Gehäuse zittert + Glocke schwingt schon, Toll = Glockenschlag mit Schallringen, „Toll averted“ = Glocke stoppt mit dumpfem „Klonk“ (Schwebetext erlaubt: echtes Einmal-Ereignis).

---

## 5. Boss: Archimedes Gearheart, the Clockwork King **[Nutzer-Idee, Werte Vorschlag]**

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

## 6. Neuer Elite für die Berge (Ersatz Iron Juggernaut) **[Nutzer 06.12.: super, bleibt]**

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

## 7. Biom-Events (4 + Buddy + 5 Ideen) **[Vorschlag, Nutzer-Ideen]**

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

### 7.5 Build your Buddy → wird Citadel-Event (Uhrturm) – `buddy`, mode wie bisher **[Nutzer 06.12.]**
- **Mechanik unverändert** (Seltenheit würfeln, mind. Uncommon; pro Stufe 1 Modifikation aus 2 + 1 Gem-Slot; Klassen-Mods aus `BUDDY_CLASS`; nach dem Würfeln kein Leave/Back).
- **Neue Story (EN, ersetzt die Fabrik):**
  1. „Halfway up the great clock tower, behind the pendulum, a cramped workshop clings to the wall. Tiny tools hang from every hook, all of them sized for very small hands, and the workbench still hums with a faint glow.“
  2. „A half-finished little machine stares up at you with one lit eye. Next to it, a note in frantic handwriting: BUILD YOUR OWN BUDDY! (Do NOT tell the King.)“
  - `desc`/`rules` bleiben gleich.
- **Szenenbild:** Enges Werkstatt-Kämmerchen im Uhrturm: im Hintergrund die Rückseite eines riesigen Zifferblatts (Ziffern spiegelverkehrt, Licht fällt durch), links schwingt das große Pendel vorbei, Zahnräder an der Decke. Auf der Werkbank der kleine Buddy-Rohling (Messing, ein grünes Auge), Gnom-Werkzeug (Mini-Schraubenzieher, Lupenbrille) – Bezug zu Archimedes Gearheart, ohne ihn zu zeigen. Farben wie das Biom (Messing/Kupfer, amberes Licht).
- **Notiz für den Umsetzer:** Beim Einbau der Citadel `'buddy'` aus `EVENT_TYPES` (allgemeiner Pool) entfernen und in `BIOME_EVENTS.citadel` aufnehmen; `story` im Event-Eintrag + Szenenbild tauschen, `biome:'citadel'` setzen. Prüfen: `c30.py` (~Z. 745, Buddy-Sonderlogik), `kind === 'buddy'`-Upgrade-Regel, Tests/Vorschau, die das Event direkt aufrufen. `events-uebersicht.md` anpassen (Regel 15).
- ⚠ Folge: Da Biome zufällig gewählt werden, kommt Buddy nur noch in Runs mit Citadel (bisher in jedem Run möglich) – siehe offene Frage 5.

---

## 7b. Fünf neue Event-Ideen **[Vorschlag, 06.12.]**
Geprüft gegen alle bestehenden Events (forge, arena, anomaly, campfire, spring, altar, hunt, stag, bargain, manor, ferry, embrace, mine, guild, golem, avalanche, armory, oasis, djinn, caravan, quicksand) und die Citadel-Entwürfe 7.1–7.5: keine Dopplung. Neu im Spielsystem sind jeweils markiert (⚠ neue Wirkung). Werte mit `evL([…])` = Biom-Stufe 1–4.

### 7.6 The Fortune Engine – `fortune`, Citadel, mode `hero` (Preis pro Held steigend wie `anomaly`)
- **Story:**
  1. „In a dusty arcade, a brass fortune teller sits inside a glass booth, her painted smile cracked. Three reels spin in her chest, and a lever as long as your arm waits beside her.“
  2. „A plate below the coin slot reads: ‚Every fortune is fair. Not every fortune is kind.‘ Somewhere inside her, a bell is waiting to ring.“
- **Rules:** „Every hero spins for themselves. The first spin costs 20 gold, every further spin 15 gold more. Spin as often as you dare.“
- **Ablauf:** 3 Walzen, je 4 Symbole (Coin, Gem, Card, Rust), gleichverteilt, Zufall koop-synchron über `rng()`.
  - **3 gleiche (6 %):** Coin: +`evL([100, 120, 140, 160])` gold · Gem: ein Epic gem · Card: choose 1 of 3 Epic cards · **Rust:** „Rust Jackpot: start your next 2 fights with 4 Rust.“
  - **2 gleiche (56 %, nicht Rust):** Coin: +30 gold · Gem: ein Uncommon gem · Card: choose 1 of 3 Uncommon cards. (2× Rust: nichts.)
  - **sonst:** nichts („The bell stays silent.“)
- **Bild-Idee:** Glaskabine mit Messing-Wahrsagerin (Turban mit Zahnrad-Brosche), drei Walzen in der Brust sichtbar, roter Hebel; Optionskarten = je ein Walzensymbol.
- **Warum spannend:** Persönliches Zocken mit sichtbar steigendem Preis; jeder Held entscheidet selbst, wann Schluss ist. Rust-Jackpot verbindet es mit dem Biom-Affix.

### 7.7 The Pawnbroker of Hours – `pawn`, Citadel, mode `hero` (private Wahl)
- **Story:**
  1. „A narrow shop wedged between two clock towers. Behind the counter, an ancient automaton polishes a monocle, surrounded by shelves of pawned things – swords, rings, and a surprising number of left boots.“
  2. „‚Leave something with me,‘ it rattles, ‚and time will make it better. Interest is paid in hours, not gold. Do come back.‘“
- **Rules:** „Every hero may pawn one thing. Pawned things come back after your 4th fight from now (the biome boss counts) – if you live that long.“
- **Optionen (pro Held):**
  - **Pawn a card** – „Remove a card from your deck now (its gems return to your bag) and gain 30 gold. It comes back upgraded. If it was already upgraded, it comes back Foil.“
  - **Pawn a gem** – „Hand over a gem (up to Epic). It comes back one tier higher.“
  - **Pawn an hour** – „Choose 1 of 3 Rare cards now. Your next 3 fights start with 1 less Energy.“
  - **Leave** – kein Effekt.
- ⚠ Neu: **verzögerte Rückgabe** (Run-Flag pro Held mit Kampfzähler; Endet der Run vorher, ist das Pfand verloren – Text im Tooltip). „Fights“ zählt Kampfräume, Event-Kämpfe zählen mit.
- **Bild-Idee:** Pfandleihe mit Gitterfenster, Automat mit Monokel, Regale voller Pfandmarken mit Uhren statt Zahlen; Optionskarten: Karte mit Pfandmarke, Edelstein mit Pfandmarke, Sanduhr mit Pfandmarke.
- **Warum spannend:** Erstes Event mit Belohnung **in der Zukunft** – man schwächt sich jetzt bewusst für später (Karte fehlt 4 Kämpfe lang). Strategisch, gut im Koop zu besprechen.

### 7.8 The Steam Tram – `tram`, Citadel, mode `vote`, Kampf-Option mit Gimmick
- **Story:**
  1. „A steam tram screeches to a halt beside you, its brass bell clanging. The driver's seat is empty, but the doors hiss open all the same.“
  2. „On the roof, three masked figures are already prying open the cargo hatch. The tram will not wait long – it never does.“
- **Optionen:**
  - **Ride inside** – „All heroes heal 15% of their max HP.“ / „The tram carries you past the next room on the map: you skip it, and its reward.“ ⚠ Neu: **Raum überspringen** (Map-Funktion; Boss-/Elite-Pflichtraum nie überspringbar, nur der nächste normale Raum auf dem gewählten Pfad).
  - **Fight on the roof** – „Fight the Tram Robbers on a moving tram.“ / „Victory: +`evL([60, 75, 90, 105])` gold and an Uncommon gem for every hero.“
  - **Let it go** – kein Effekt.
- **Event-Kampf „Tram Robbers“ (Gimmick, Regel 17b):** 2 Spring-Heel Stalker + **Rattlejaw, the Coupling Cutter** (Berserker, 80–90 HP: Hacksaw F12 / Uncouple: Block 10, Strength 1 / Cargo Toss Splash 7).
  - **Tunnel!** (`tunnel`, Umgebungsstatus am Kampffeld, Unremovable): jeden **3. Rundenende** rast die Tram durch einen Tunnel: **jede Einheit (Helden und Gegner) ohne Block** nimmt Schaden in Höhe von 15 % ihrer max HP. Countdown-Symbol (Tunnelbogen mit Zahl) wie bei Steam Vents. Tooltip EN: „Tunnel in N rounds: everyone without Block takes damage equal to 15% of their max HP.“
  - Gegenspiel: Block zum richtigen Zeitpunkt halten; Gegnern den Block wegschlagen (Brittle/Pierce/Rust), damit der Tunnel sie trifft.
- **Bild-Idee:** Messing-Tram von der Seite auf Hochgleisen, Dampf aus dem Schornstein, drei maskierte Gestalten auf dem Dach; Optionskarten: Fahrkarte (Ride), Dach mit Brecheisen (Fight), Haltestellen-Schild (Let it go).
- **Warum spannend:** Echte Weg-Entscheidung (Raum sparen + heilen vs. Kampf um Beute), Kampf mit Umgebungs-Gimmick, das Block-Timing belohnt.

### 7.9 The Brass Grandmaster – `chess`, Citadel, mode `vote`, Kampf-Option mit Gimmick
- **Story:**
  1. „In the back of a smoky café sits a turbaned automaton behind a chessboard, its hand hovering over a pawn. A crowd of clockwork patrons falls silent as you enter.“
  2. „It has never lost a game. Some say there is someone small hidden inside the cabinet. Nobody has ever dared to look.“
- **Optionen:**
  - **Challenge him** – „Fight the Brass Grandmaster.“ / „Victory: every hero chooses 1 of 3 Epic cards and gets a Rare gem.“
  - **Study his games** – „Every hero pays 40 gold and upgrades 1 card of their choice.“
  - **Peek inside the cabinet** – „50%: a hidden gnome flees and drops a Rare gem for every hero. 50%: he was not alone – fight 2 Workmasters.“ (Victory: normale Kampfbelohnung.)
  - **Leave**
- **Event-Gegner Brass Grandmaster** · 95–105 HP · **Anticipation** (`anticipate`, Unremovable): Er liest, welchen Kartentyp das Team in der **letzten** Heldenrunde am häufigsten gespielt hat, und kontert in seinem nächsten Zug – die Absicht ist also bereits sichtbar:
  - meist **Attack** → **Fortify**: Block 20, Thorns 3.
  - meist **Block** → **Breakthrough**: Piercing Attack 14, Brittle 1.
  - meist **Skill/Power** oder Gleichstand → **Gambit**: Area Attack 7, Weak 1.
  - Status EN: „Anticipation: counters the card type your team played most last round. Attacks: he fortifies. Block: he breaks through. Skills or Powers: he strikes everyone. Unremovable.“ Symbol: Schachspringer mit Auge.
  - Gegenspiel: Typen bewusst mischen/wechseln; im Koop absprechen („diese Runde blocken wir, nächste schlagen wir“). Runde nach Fortify mit Brittle/Pierce arbeiten.
- **Bild-Idee:** „Mechanischer Türke“: Automat mit Turban und Pfeife hinter einem Schrank mit Schachbrett, kleine Klappe am Schrank einen Spalt offen (zwei Gnom-Augen leuchten). Optionskarten: Schachkönig, Buch mit Partien, offene Schrankklappe, Tür.
- **Warum spannend:** Kampf, der das eigene Spielmuster gegen das Team wendet – anders als alle bisherigen Event-Gegner. Gnom-Anspielung auf Archimedes.

### 7.10 The Replicator – `replicator`, Citadel (passt auch allgemein), mode `hero`
- **Story:**
  1. „A machine the size of a wardrobe hums in an empty laboratory. Two glass chambers stand side by side, connected by a tangle of copper wire. A sign says: INSERT ORIGINAL. RECEIVE COPY. RESULTS MAY VARY.“
  2. „The left chamber is spotless. The right one is scorched black, and something inside it is still smoking.“
- **Rules:** „Every hero may use the machine once.“
- **Optionen (pro Held):**
  - **Careful copy** – „Pay 60 gold: copy a Common, Uncommon or Rare card. The copy has no gems and is not Foil.“
  - **Overclocked copy** – „Copy any card, upgrades and Foil included (no gems). 25% chance the machine jams: you lose the original instead (its gems return to your bag).“
  - **Recycle** – „Remove a card from your deck and gain 25 gold.“
  - **Leave**
- ⚠ Neu: **Karte kopieren** (gibt es als Event-Wirkung noch nicht; nur Kampf-Kopien in die Hand). Legendary-Kopien über „Overclocked“ bewusst möglich, aber mit Risiko.
- **Bild-Idee:** Zwei Glaskammern mit Kupferspulen, Blitzbogen dazwischen, rechte Kammer verrußt; Optionskarten: zwei identische Karten, Karte mit Blitz und Rissen, Mülltonne mit Zahnrad.
- **Warum spannend:** Deckbau-Kern (die eine Lieblingskarte verdoppeln) mit klarer Risiko-Abwägung; jeder Held für sich.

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

## 11. Offene Fragen an den Nutzer (Stand Rev. 2)
1. **Wind-Up Key:** Bleibt die gewonnene Stärke nach Ablauf (Vorschlag) oder geht sie wieder verloren? Nur Gegner (Vorschlag) oder auch Helden?
2. **Marionettist:** Ok, dass Helden ohne Cleanse nur über Block + Fäden-Reißen (66/33 %) gegensteuern (≈ +12 %)? Alternative: zusätzlich „jede gespielte Skill-Karte schneidet 1 eigenen String“. Und bei 3–4 Helden: dürfen mehrere Faden-Helden denselben Tank schlagen (Vorschlag) oder verteilt?
3. **Juggernaut-Name:** The Steam Dreadnought (Favorit), The Boilerclad Engine oder The Brass Behemoth?
4. **Great Clock:** Werte ok (Start 3, max 4, Toll 22 Area, Toll alle 4 Züge ohne Gegenspiel)? „Letzte Chance“ (Toll fällt aus, wenn in der Toll-Runde noch zurückgedreht wird) ok?
5. **Build your Buddy:** Nur noch im Citadel heißt: in Runs ohne Citadel gibt es Buddy gar nicht mehr. So gewollt?
6. **Rust:** „erste N Block pro Runde gehen verloren“ oder härter „jede Block-Quelle −N“? Max-Stapel 3 + Stufe ok?
7. **Steam Vents:** Block ignorieren (Vorschlag) oder blockbar mit 10 %?
8. **Boss P3:** Reicht „vorher töten“ ohne Ice, oder zweites Kühlmittel? Meltdown verletzt ihn selbst (20 %) – ok?
9. **Time Vault:** „Upgrade entfernen“ als Preis oder lieber Gold?
10. **Neue Events 7.6–7.10:** Welche sollen rein? Drei bringen neue Wirkungen (verzögerte Rückgabe, Raum überspringen, Karte kopieren). Mit Buddy hätte die Citadel dann bis zu 10 Events – Vorschlag: 4 Basis (7.1–7.4) + Buddy + 2–3 der neuen.
11. **Schrift:** `IM Fell English SC` oder `Rye`?

## 12. Notizen für den Umsetzer (gesammelt)
- Biom-Reihenfolge zufällig ohne Wiederholung (Abschnitt 0).
- **Brass Hydra gestrichen** [Nutzer]: Status `threaded`/`spareHeads` und Kopf-Einheiten entfallen ersatzlos (keine Reste anlegen).
- Neue Status: `rust`, `windUp`, `strings`, `puppetmaster`, `inSync`, `tempo`, `outOfSync`, `offBeat`, `hours`, `dome`, `rebuild`, `meltdown`, `coolant`, `hauled`, `mounted`, `spotted`, `stampede`, `dismounted`, Event: `spinUp`, `clamped`, `faulty`, `pendulum`, `tunnel`, `anticipate`. Alle Gimmick-Status Unremovable außer `rust`, `spotted`, `strings` (reinigbar). Debuffs (`rust`, `spotted`, `strings`, `hauled`, `clamped`) brauchen `DBF_FX` + `DBF_COL` + Klang; Symbole mit `tests/stfit_measure.py` prüfen. Neue Buffs (`windUp`, `tempo`) in `buffs-mehrfach.md` (Projekt-Doc, Sync durch Hauptchat). Glossar/Hover-Keywords für Rust, Wind-Up, Steam Vents, Strings.
- Mehrteil-Gegner (Boss-Arme, Reactor Core, Reiter) brauchen Einheiten-Bindung ohne Flucht-Regel; Platzgrenze 5.
- Juggernaut: Key bleibt `juggernaut`, Anzeigename nach Nutzerwahl (Favorit „The Steam Dreadnought“); `BIOMES.mountain.elites` → `grimhorn`, `BIOMES.citadel.elites` = `['juggernaut','marionettist','gearworktwins','greatclock']`; Generator-Text +3 → +2.
- Great Clock: Rückdreh-Zähler pro Runde, Schwelle `3 + NH()`, Deckel 1×/Runde für alle Heldenzahlen; Toll-Absicht bei Hours 0 und Rücknahme bei „letzter Chance“.
- Buddy-Event: aus `EVENT_TYPES` in `BIOME_EVENTS.citadel` verschieben, Story/Szenenbild tauschen (7.5).
- Boss-Optik: Archimedes ist jetzt ein **verrückter Gnom-Erfinder** in der Maschine (Grafiker separat, Abschnitt 5).
- `gegnerliste.md` neu erzeugen (`tools/gegnerliste.py`), `events-uebersicht.md` um die Citadel-Events + Buddy-Umzug ergänzen (Regel 15), Sim 1/2/4 Helden für alle Elites/Boss (±10 %).
- Checkliste-Erinnerung an den Nutzer: offen bleiben Grafik (alle Gegner inkl. Marionettist, Boss-Zustände, Hintergründe, Lagerfeuer, Event-Szenenbilder), Musik/Ambient, Sim-Bot-Logik (Marionettist-Cleanse, Twins-Freeze, Clock-Einzeltreffer, Core-Ice), Koop-Test.
