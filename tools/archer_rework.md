# Archer-Umbau (Ranger, intern `ranger`): Übergabe für den Umsetzer (Entwurf 03.12.)

Status: **nur Entwurf**, nichts davon ist eingebaut. Grundlage: Nutzervorgaben A–D, Vorarbeit `/tmp/deadeye_analysis.md`, `/tmp/deadeye_pools.md`, `/tmp/card_proposals.md`, `/tmp/class_inventory.md`, Build `dev` vom 03.12.
Klasse im Code `ranger` (Anzeige „Ranger“, Rolle „Archer“). Subklassen: **Deadeye** (`deadeye`), **Stormweaver** (`stormweaver`), **Rift Architect** (`rift`).
Kosten im 5-Energie-System (so wie im Spiel angezeigt). „Standard“-Foil = Zahlen ×1,5 (mind. +1, Spielregel `applyFoil`); Schwellen, Obergrenzen-Schwellen und Prozent über 100 % ändert Foil nie (Regel 8).
Bezugswerte (Median pro Energie): Einzelziel 5 (C/U), 6 (R/E/L); Area 3 (C), 1,5–1,7 (U/R), 3 (E/L); Block 5 (C), 5,5 (U), 4,8 (R), 6,7 (E), 8,8 (L). Crit = ×2. ⚠ = im Sim prüfen, ▽ = eher schwach.

Gem-Kürzel: **Val** = Value (`damage`, bei Einzeltreffer-Angriffen doppelt, Regel 13), **Prot** Protection, **Know** Knowledge, **Ener** Energy, **Inf** Infinite, **Vamp** Vampire, **Light** Lightning, **Cuts** Thousand Cuts, **HM** Hunter's Mark (`markgem`), **DE** Deadeye-Gem (`snipergem`, umgebaut, s. 3.6), **CG** Cover-Gem (neu, s. 3.6). Allgemeine Angriffs-Gems (Burn, Ice, Poison) gelten wie immer für alle Angriffe und werden nicht einzeln aufgeführt.

---

## A) Löschliste (alle Archer-Karten)

124 Karten-Keys werden gelöscht (Stand Build 03.12., per `CARDS[k].char === 'ranger'` bzw. Spec ausgelesen):

- allgemein (36): `adrenaline`, `aimedshot`, `analyze`, `arrowhail`, `barrage`, `breach`, `camouflage`, `cascade`, `cataclysm`, `chainreaction`, `evasiveroll`, `execshot`, `finale`, `flare`, `focus`, `headshot`, `judgmentarrow`, `killzone`, `markshot`, `masterplan`, `overclock`, `perfectseq`, `pinpoint`, `reposition`, `ricochet`, `riftbolt`, `runeforge`, `scout`, `smokearrow`, `snipe`, `stormarrows`, `tactical`, `tempo`, `thunderquiver`, `tripleshot`, `zenith`
- allgemein (Basic) (2): `shot`, `sidestep`
- deadeye (27): `assassinarrow`, `bullseye`, `c3_headhunter`, `c3_killcorridor`, `c3_overwatch`, `c3_patienthunter`, `c3_predator`, `c3_steadyaim`, `c3_tracer`, `c3_weakspot`, `calmbreath`, `deadlyprec`, `deathvolley`, `doubletap`, `eagleeye`, `explodetip`, `ghillie`, `hawkeye`, `hunterblind`, `killorder`, `longshot`, `oneshot`, `painttarget`, `piercingshot`, `shrapnel`, `snipernest`, `spotter`
- deadeye (Basic) (1): `killshot`
- rift (27): `archvision`, `c3_blinkshot`, `c3_echoarrow`, `c3_gravitywell`, `c3_paradox`, `c3_portalbarrage`, `c3_runicanchor`, `c3_timeloop`, `c3_unstableportal`, `carverune`, `dimensiondoor`, `foldspace`, `glypharrow`, `glyphruin`, `phaseshot`, `riftbreaker`, `riftgate`, `riftshard`, `rifttear`, `runeblast`, `runecascade`, `runestorm`, `runeward`, `runicbulwark`, `runicstudy`, `tempostep`, `warpguard`
- rift (Basic) (1): `riftrelease`
- rift (custom) (1): `c3_riftecho`
- stormweaver (28): `arcarrow`, `c3_balllightning`, `c3_conductor`, `c3_discharge`, `c3_fulldraw`, `c3_groundcurrent`, `c3_livewire`, `c3_quivercount`, `c3_stormlord`, `chainbarrage`, `chargequiver`, `conductmark`, `endlessquiver`, `galvanize`, `ionarrows`, `overchargebow`, `reflexes`, `skyfury`, `staticrain`, `staticshot`, `stormcloak`, `stormlance`, `stormvolley`, `supercell`, `tempesteye`, `tempestvolley`, `thunderhead`, `thunderstep`
- stormweaver (Basic) (1): `sparkrelease`

**Bleibt bewusst:**
- `sparkarrow` (Token, `token:true`): wird vom Passiv **Chain Lightning** des Stormweavers erzeugt (`addTempCard(h,'sparkarrow',…)`) und von `giftgale`. Ohne ihn stürzt das Passiv ab. Nicht im Belohnungspool.
- Soulforger-Gifts `gifthunt`, `giftgale`, `giftrift` (`SOUL_CARDS`, `GIFT_BY_SPEC`, `GIFT_BY_CLASS.ranger`): gehören dem Soulforger (`char:'soulbinder'`), sind keine Archer-Karten. `gifthunt` (6 dmg, 10 Mark, 1 Momentum) passt zum neuen Deadeye. `giftrift` wirkt mit 0 Runen schwächer (4 dmg, 1 Momentum), stürzt aber nicht ab.
- `BUDDY_CLASS.deadeye/stormweaver/rift` (Buddy-Mods, keine Karten): bleiben. Rift-Mod „Rune Forge: create a Rune“ (`makeRune`) prüfen, ob sie ohne Rune-Forge-Karte läuft.
- `SPEC_GEMS`: siehe 3.6 (Deadeye) und D (Stormweaver/Rift).

**Bezüge, die beim Löschen mitgehen oder abgesichert werden müssen** (Fundstellen in der gebauten HTML, Quellen in `ev2/…`):
- Startdecks in `SPECS.ranger[*].starter` (alle drei) → neu über `ev2/c30/starters.js` (s. C.Startdeck, D).
- `COST_OVERRIDE.sidestep`, Kosten-Schleife `d.char === 'ranger'` mit Ausnahmen `chainreaction`/`explodetip` (~Z. 24498), `set('adrenaline',…)`, `set('skyfury',…)` (~Z. 24502–24505): `set` auf fehlende Keys absichern oder Zeilen löschen.
- `C3_FLEX_CARD` (`c3_steadyaim`, `c3_balllightning`, `c3_overwatch`, `c3_killcorridor`, `c3_unstableportal`), `C3_RADIUS_NONE`, `C3_STATGEM_NONE` (`c3_unstableportal`), `C3H.tracer`, `C3H.headhunter`, C3H-Hooks von Steady Aim, Weak Spot (`c3weakspot` in `detonateOn`), Echo Arrow/Rift Echo, Time Loop, Paradox, Ball Lightning, Full Draw, Storm Conductor (`c3cond`), Stormlord (`c3lord` in Chain Lightning, `c3Cps` muss 0 liefern).
- `C3_TRAPS.overwatch` / `.corridor` (alte Deadeye-Fallen): löschen, neue Fallen s. 3.4.
- `ART_V2[...]`, Leerzeilen-Tabellen (`spotter:''` usw.), `tools/card_arts*.js`.
- Quellen mit Bezügen (grep): `ev2/extra.js`, `ev2/artv2/ranger.js`, `ev2/artv2/thiefpd.js`, `ev2/c30/{cards,changes,mech,focus,tb3}.js`. Achtung: `focus` und `scout` sind auch andere Bezeichner (Druiden-Feld `ax.focus`, Event-Option `scout`, Icon `SVG.scout`): nur `CARDS.focus`/`CARDS.scout` löschen.
- Tests mit Archer-Keys (anpassen oder Key tauschen): `tests/discard_t.py`, `tests/duel_taunt_t.py`, `tests/sing_t.js`, `tests/evcoop2.py`, `tests/c3/{cost,t,d5,d6,d11,gt,kot,st,raw,foil}.js`, `tests/c3/fxvid.py`, `tests/c3/sheet2.py`.
- **Events:** keine Event-Logik referenziert Archer-Karten (die Treffer zu `scout` in `oasis` sind eine Event-Option, keine Karte).
- Sim-Bot (`tools/sim_bot.js`, `sim.js`): keine festen Archer-Keys, muss aber die neuen Mechaniken lernen (s. Notizen).

---

## B) Neue allgemeine Archer-Karten (alle drei Subklassen)

Subklasse: **alle Archer** (Deadeye, Stormweaver, Rift Architect), `char:'ranger'`, ohne `spec`. Bewusst ohne Marks, Crit, Momentum-Text (Momentum aus Typwechsel gibt es trotzdem durch das Klassenpassiv).

| Key | Name | Selt. | Typ / Kosten / Ziel | Text (EN) | Upgrade | Foil | Gems | Bild | Balance |
|---|---|---|---|---|---|---|---|---|---|
| `ar_loosearrow` | **Loose Arrow** | Common (`basic`) | Attack 1, Enemy | Deal 6 damage. | 9 damage | Standard (9 / FU 14) | Val×2, Vamp, Light | Einzelner Pfeil mit Bewegungsstreifen, grüne Federn | Basis-Schlag, Median 6. |
| `ar_crouch` | **Hunter's Crouch** | Common (`basic`) | Block 1, Any hero | Gain 5 Block. | 8 Block | Standard (8 / FU 12) | Prot | Kniende Silhouette hinter rundem Lederschild | Basis-Block, Median 5. |
| `ar_twinarrows` | **Twin Arrows** | Common | Attack 1, Enemy | Deal 3 damage twice. | 4 damage per hit | Standard | Val, Cuts, Vamp, Light | Zwei parallele Pfeile, dicht nebeneinander | 6 = Median, gut für Gems pro Treffer. |
| `ar_scoutahead` | **Scout Ahead** | Common | Skill 1, Self only | Draw 2 cards. | Draw 3 cards | Costs 0 (Draw 2 / FU 3) | Know | Fernglas auf Felskante, Pfad im Tal | Reines Ziehen für 1 Energie. |
| `ar_leatherguard` | **Leather Guard** | Common | Block 1, Any hero | Gain 4 Block. Draw 1 card. | 6 Block | Standard (6 / FU 9 Block) | Prot, Know | Lederarmschiene mit Nieten | Wie früher Tactical Retreat. |
| `ar_heavydraw` | **Heavy Draw** | Uncommon | Attack 2, Enemy | Deal 12 damage. | 16 damage | Standard (18 / FU 24) | Val×2, Vamp, Light, Cuts | Langbogen bis zum Ohr gespannt, Sehne glüht weiß | 6/E, leicht über U-Median. |
| `ar_volley` | **Volley** | Uncommon | Attack 2, Area | Area Attack. Deal 4 damage. | 6 damage | Standard | Val, Light | Pfeilbogen-Regen über einem Hügel | Area 2/E ⚠ leicht über U-Median (1,5–1,7), dafür ohne Zusatz. |
| `ar_fielddressing` | **Field Dressing** | Uncommon | Block 2, Any hero | Gain 9 Block. The hero heals 3 HP. | 12 Block | Standard (14 Block, 5 HP) | Prot | Verbandsrolle mit grünem Blatt auf Leder | 4,5/E Block + kleine Heilung ≈ Median. |

---

## C) Deadeye neu (Subklasse **Deadeye**, intern `deadeye`, Klasse Ranger)

### C.1 Mechaniken

**Passiv „Dead Center“ (angepasst)** – `SPECS.ranger[deadeye].passive`:
> The Deadeye's Crit cards Crit against enemies with 20 or more Marks. His Cover shots and Traps with Crit follow the same rule.
> (Momentum-Zeile für alle Ranger bleibt unverändert.)

Code: Bedingung in der Crit-Zeile (`h.spec === 'deadeye' ? mark >= 20`) bleibt, `critBuff` (alter Sniper's Nest) fällt für den Deadeye weg. Neue Ausnahmen gibt es nur gezielt: **Lock On** (nächste Crit-Karte), **Rooftop Perch** gibt nur noch +50 % Schaden auf Cover-Schüsse, kein Crit [Nutzer 03.12.]. Ein dauerhaftes „crittet immer“ gibt es nicht mehr. `SPEC_PASSIVE_ICON.deadeye = 'markIcon'` bleibt.

**Mark (geändert, gilt für alle Helden):**
- +1 % Schaden pro Mark auf jeden Treffer, höchstens +30 % (`MARK_CAP = 30` gibt es schon).
- Stapel über 30 zählen nur für Detonate. **Kein Höchststand** (Nutzer 03.12.: Mark stapelt unendlich).
- **Abbau:** Am Ende der Gegnerrunde (nachdem alle Gegner gehandelt haben) verliert jeder Gegner 5 Mark. So zählen alle Marks des Heldenzugs noch für Cover-Schüsse und Fallen in der Gegnerrunde. Kein Schwebetext, nur die Zahl am Symbol sinkt (Regel 11).
- **Detonate X** (bestehend): Schaden = Marks × X × (1 + min(Marks, 30)/100), danach sind die Marks weg. **Fix:** `detonateOn` rechnet heute `(1 + n/100)` ohne Deckel → auf `min(n, MARK_CAP)` ändern.
- Tooltip `STATUS.mark`: ``Mark ${n}: this enemy takes +${Math.min(n,30)}% damage from every hit (max +30%). Marks above 30 only count for Detonate. Loses 5 Mark at the end of the enemies' turn.``
- Schadensvorschau (Z. ~11597 und ~26784 „Marks on the target add +1% each.“) → „Marks on the target add +1% each (max +30%).“

**Momentum (Ranger-Passiv, unverändert):** +1 bei Typwechsel, max 10, bleibt den Kampf über. Deadeye-Karten: wenige Extra-Quellen (Light Feet, Nock and Draw, Spring Snare, Camouflage Net, Marked for Death, Trapper's Instinct, Overdrive) und Spender (Finishing Shot, Double Tap, Lock On, Rhythm of the Hunt).

**Trap (bestehendes System `C3_TRAPS`/`c3SetTrap`, Thief und Deadeye) – Regel für den Deadeye:**
- Eine Falle liegt **auf einem Gegner** (Symbolreihe über dem Gegner, gibt es schon). Sie löst **unmittelbar vor dem nächsten Angriff dieses Gegners** aus (egal wen er angreift), danach ist sie verbraucht. Absichten ohne Angriff lösen nicht aus, die Falle bleibt bis zum Kampfende liegen.
- Fallenschaden ist ein Treffer des Deadeye: +% durch Mark, Crit nur wenn im Text „Crit“ steht und das Ziel 20+ Marks hat. Kein Attack, kein Momentum, Edelsteine nur über Value (`C3_FLEX_CARD`, `c3n`).
- **Gleiche Falle auf demselben Gegner addiert ihre Zahlen** (Regel 10), statt sie wie bisher zu ersetzen. Umsetzung: Feld `stack:true` an den neuen Deadeye-Fallen, `c3SetTrap` addiert `n`/`m` (Thief-Fallen bleiben wie sie sind). Verschiedene Fallen liegen nebeneinander und lösen in Legereihenfolge aus.
- Stirbt der Gegner durch die Falle, fällt sein Angriff aus. „Its attack deals 50% less“ über das vorhandene `e.c3atkMul` (gilt nur für diesen einen Angriff).
- **Reihenfolge:** zuerst Fallen am Angreifer, dann Cover am angegriffenen Helden.
- Keyword `Trap` hat schon Glossar und Hover. Jede neue Fallenart braucht ein eigenes Fallen-Symbol in `C3_TRAPS[key]` (Auslöse-Effekt `c3TrapFireFx` vorhanden). Kein Debuff, also kein `DBF_FX`.

**Cover (neu, Helden-Buff `deCover`, Icon `deCoverIcon`: grünes Fadenkreuz vor Schild):**
- Ein Held mit Cover X: Wenn ihn **zum ersten Mal ein Gegner angreift**, schießt der Deadeye **vor** dem Angriff einmal auf diesen Gegner, Schaden X. Danach ist das Cover **ganz verbraucht**.
- Mehrere Cover-Karten **addieren** sich zu einem stärkeren Schuss (nicht zu mehr Schüssen). Kein Höchstwert (⚠ s. Fragen).
- Zählt jeder Angriff, der den Helden trifft: Einzelziel, Area (wenn er darunter ist), Zufall (wenn er tatsächlich gewählt wird). Trifft ein Area-Angriff zwei Helden mit Cover, feuern beide Cover auf denselben Angreifer.
- Der Schuss ist ein Treffer des Deadeye: +% durch Mark (max 30 %), Vulnerable zählt, **Crit (×2), wenn das Ziel in dem Moment 20+ Marks hat** (Passiv). Block des Gegners fängt ab. Kein Attack, kein Momentum, keine Edelsteine, kein Might/Strength, zählt nicht für „your first Crit each turn“ (Hunter's Rhythm).
- Stirbt der Angreifer durch den Schuss, fällt **diese** Angriffsaktion aus.
- **Dauer:** Unverbrauchtes Cover verfällt zu Beginn des nächsten Zuges des Deadeye (Ausnahme: Steady Vigil). Ist der Deadeye tot, feuert kein Cover mehr.
- **Mehrere Deadeyes:** Cover verschiedener Deadeyes auf einem Helden addiert sich, der Schuss gilt als Schuss des Deadeye mit dem größten Anteil (Gleichstand: wer zuerst gab).
- **Eternal Vigil (Legendary):** Jedes Cover schießt 2-mal auf jeden Angreifer (Text: „Each Cover shoots 2 times per attacker.“), jeder volle Schuss mit vollem Wert. Weitere Kopie +1, höchstens 3. Foil-Kopie: 3.
- Tooltip: ``Cover ${n}: the first time an enemy attacks this hero, the Deadeye shoots it first for ${n} damage. Then Cover is used up. Crits against enemies with 20+ Marks. Fades at the start of the Deadeye's next turn.`` (mit Eternal Vigil: „fires ${k} times“; mit Steady Vigil: „does not fade, grows by ${g}“).
- Animation: beim Erhalt ein grüner Fadenkreuz-Ring, der sich über dem Helden zusammenzieht. Beim Feuern: Einzelschuss aus `ATK_DEFS.deadeye` vom Deadeye zum Angreifer, kurzer Zielblitz am Angreifer, danach Schadenszahl. Klang: `arrow` + kurzes „Klick“.

**Safeguard (neu, Helden-Buff `deSafeguard`, Icon: kleiner blauer Schild mit grünem Punkt):** der Verbündete, der den Schuss auslöst, wird gebufft.
- Safeguard X: Wenn das Cover dieses Helden feuert, bekommt der Held **sofort X Block** (vor dem Angriff), dann ist Safeguard verbraucht. Stapelt additiv. Verfällt zusammen mit dem Cover (bei Steady Vigil bleibt es ebenfalls). Bei Eternal Vigil nur beim ersten Schuss.
- Tooltip: ``Safeguard ${n}: when this hero's Cover fires, the hero gains ${n} Block first. Then Safeguard is used up.``
- Weiterer Verbündeten-Buff: **Brothers in Arms** (Might beim Feuern). Might = vorhandener Status `power`.

**Cover in der Schadensvorschau (genau):**
1. Neue Planfunktion (z. B. `deCoverPlan()`), läuft bei jeder Änderung von Cover, Marks, Block, HP oder Absichten. Sie geht die Gegner in **Aktionsreihenfolge** durch. Für jede Angriffsabsicht: Ziele über `atkTargets(e, it)`. Hat ein Ziel noch ungeplantes Cover, wird der Schuss diesem Gegner zugeordnet: `shot = round(Cover × (1 + min(Mark,30)/100) × (Crit ? 2 : 1))`, Crit nach Passiv/Rooftop Perch, Gegner-Block zieht ab. Vorher Fallen-Vorschau (`c3AtkMod`, `C3_TRAPS[k].prev`) und Fallenschaden einrechnen.
2. **Gegner-HP-Balken:** zusätzliches Vorschau-Segment wie in `dotPreview` (gestreift, grün-orange) mit dem Schussschaden. Tooltip an der Absicht: „Cover shot: −X (Crit)“.
3. **Tödlich:** Ist `shot ≥ HP` (nach Block), bekommt das Absichtssymbol ein Fadenkreuz mit Totenkopf und ist durchgestrichen („Dies to Cover“). Dieser Angriff zählt dann in `incomingFor(h)` für **keinen** Helden mehr.
4. **Safeguard** senkt in `incomingFor` den erwarteten Schaden des gedeckten Helden um X (nur bei dem Angriff, bei dem das Cover feuert).
5. **Zufallsangriffe:** nur einplanen, wenn der gedeckte Held das einzige mögliche Ziel ist. Sonst Hinweis „Cover: ?“ ohne Abzug.
6. Marks-Abbau (−5) passiert erst nach der Gegnerrunde, die Vorschau nutzt also die aktuellen Marks.

### C.2 Neue Status, Keywords, Glossar

| Begriff | Art | Stapelregel (Regel 10) | Zeile für `buffs-mehrfach.md` |
|---|---|---|---|
| **Cover** `deCover` | Helden-Buff, Zahl = Schussschaden | additiv, ein Schuss | `Cover (Deadeye): additiv, jede Karte erhöht den einen Schuss.` |
| **Safeguard** `deSafeguard` | Helden-Buff | additiv | `Safeguard (Deadeye): additiv, Block beim Cover-Schuss.` |
| Mark (geändert) | Debuff | additiv, max 50, −5 pro Gegnerrunde, Wirkung max +30 % | `Mark: Abbau 5 pro Runde, Wirkung bis 30, Rest nur Detonate.` |
| Hunter's Focus, Crossfire, Hunter's Rhythm, Brothers in Arms, Trapper's Instinct, Firing Line, Steady Vigil, Eternal Vigil, Endless Hunt, Killing Ground | Powers | Zahlenteil additiv je Kopie (`bcp()`), Regelteil gilt einfach (Eternal Vigil: +1 Schuss je Kopie, max 3) | je eine Zeile, siehe Kartentabellen |

Hover/Glossar (Regel 7): `GLOSS_STATUS` + `cardKeywords`/`c3kw` + `KW_TERMS` für **Cover**, **Safeguard**; Mark-Tooltip aktualisieren; Trap, Detonate, Crit, Momentum, Might, Weak gibt es schon. Icons im Kachelrahmen prüfen (`ST_FIT`). Cover und Safeguard sind keine Debuffs, also kein `DBF_FX`.

### C.3 Kartenzahl und Verteilung

Vergleich (ohne Token/Custom, Build 03.12.): Nightblade 12/11/12/12/9, Plaguedoctor 11/13/10/11/8, Thief 12/12/11/12/9, Acolyte 11/10/10/10/8, Dreamweaver 12/11/12/11/8 → Ø 11,6/11,4/11,0/11,2/8,4.
**Deadeye neu: 12 Common, 11 Uncommon, 11 Rare, 11 Epic, 8 Legendary = 53 Karten** (+ 8 allgemeine Archer-Karten).

| | C | U | R | E | L | Summe |
|---|---|---|---|---|---|---|
| Attack | 5 | 4 | 3 | 2 | 3 | 17 |
| Skill | 4 | 5 | 2 | 5 | 2 | 18 |
| Block | 3 | 2 | 2 | 1 | 0 | 8 |
| Power | 0 | 0 | 4 | 3 | 3 | 10 |

Builds: **Jäger** (Mark, Crit, Detonate, Momentum, Fallen) 34 Karten, **Cover** 19 Karten; Draw/Energie in beiden (Spotter's Glass, Nock and Draw, Covering Signal, Read the Field, Ghillie Suit, Hunter's Rhythm, Lock On, Rhythm of the Hunt, Overdrive, Endless Hunt, Deadly Precision). Viele Crit-Karten: Steady Shot, Finishing Shot, Double Tap, Return Fire, Deadly Precision, Volley of Death, Glancing Round, Headshot, Watcher's Verdict + Crit-Fallen (Spring Snare, Bear Trap, Killing Ground) + alle Cover-Schüsse.
Hinweis: Attacks sind mit 32 % weniger als früher (54 %), weil Fallen und Cover in der Gegnerrunde Schaden machen.

### C.4 Kartentabellen

Spalte „Build“: J = Jäger (Mark/Crit/Detonate/Momentum/Trap), C = Cover, U = Hilfe (Block/Draw/Energie). Alle Karten **Subklasse Deadeye**, Key-Präfix `de_`. `cnd` = bedingte Zeile unten (Regel 6).

#### Common (12)

| Key | Name | Build | Typ / Kosten / Ziel | Text (EN) | Upgrade | Foil | Gems | Bild | Balance |
|---|---|---|---|---|---|---|---|---|---|
| `de_tagshot` | **Tag Shot** | J | Attack 1, Enemy | Deal 5 damage. Apply 10 Mark. | 7 damage | Standard (8 dmg, 15 Mark) | Val×2, HM×2, DE, Vamp, Light | Pfeil mit rotem Stoffband steckt in Zielscheibe | = alter Marking Shot, Median. **Startdeck.** |
| `de_steadyshot` | **Steady Shot** | J | Attack 1, Enemy | Deal 5 damage. Crit. | 7 damage | Standard | Val×2, HM×2, DE, Vamp, Light | Ruhiger Bogenarm, rotes Fadenkreuz auf der Pfeilspitze | 5 ▽ ohne Marks, 12 mit 20 Marks (Crit + 20 %). **Startdeck.** |
| `de_finishing` | **Finishing Shot** | J | Attack 1, Enemy | Deal 4 damage. Crit. Spend all Momentum: +2 damage per Momentum. | +3 damage per Momentum | Standard (6 dmg, +3 / FU +5) | Val×2, HM×2, DE | Pfeil mit goldener Spur durchschlägt drei Ringe | 5 Momentum: 14, mit Crit 28 ⚠ Spitze für Common, verbraucht aber alles Momentum. **Startdeck.** |
| `de_spotglass` | **Spotter's Glass** | J | Skill 0, Enemy | Apply 5 Mark. Draw 1 card. | 8 Mark | Standard (8 / FU 12 Mark) | Know | Messing-Monokular mit rotem Lichtreflex | Alter Scout's Eye mit −2 Mark (Abbau gleicht es aus). **Startdeck.** |
| `de_lightfeet` | **Light Feet** | J/U | Block 1, Any hero | Gain 6 Block. Gain 1 Momentum. | 8 Block | Standard | Prot | Lederstiefel mit Federn mitten im Sprung | 6 Block = Median + Momentum. **Startdeck.** |
| `de_overwatch` | **Overwatch** | C | Skill 1, Any hero | The hero gains 7 Cover. | 10 Cover | Standard (11 / FU 15) | Val, CG, Ener, Inf | Grünes Fadenkreuz schwebt über einer Verbündeten-Silhouette | 7, mit Crit 17, nur wenn der Held angegriffen wird; Median+ wegen Bedingung. **Startdeck.** |
| `de_sandbag` | **Sandbag Wall** | C | Block 1, Any hero | Gain 5 Block. The hero gains 4 Cover. | 7 Block, 5 Cover | Standard (8 Block, 6 Cover) | Prot, CG | Sandsackmauer mit Schießscharte | Block-Median + kleines Cover. |
| `de_sentry` | **Sentry Shot** | J/C | Attack 1, Enemy | Deal 5 damage. Apply 5 Mark. Gain 4 Cover. | 7 damage, 5 Cover | Standard | Val×2, HM×2, CG, Vamp | Pfeil fliegt aus einem Wachturmfenster | Brücke zwischen beiden Builds, Median+. |
| `de_bellwire` | **Bell Wire** | J | Skill 1, Enemy | Trap. When triggered: the enemy takes 7 damage and gets 10 Mark. | 10 damage | Standard (11 dmg, 15 Mark) | Val, Inf | Gespannter Draht mit kleiner Messingglocke | Tag Shot als Falle, Marks kommen in der Gegnerrunde für Cover-Crits. |
| `de_nockdraw` | **Nock and Draw** | U/J | Skill 0, Self only | Draw 1 card. Gain 1 Momentum. | Draw 2 cards | Draw 2 (FU 3) | Know | Hand zieht Pfeil aus dem Köcher | 0-Kosten-Durchlauf + Momentum. |
| `de_doublenock` | **Double Nock** | J | Attack 1, Enemy | Deal 3 damage twice. Apply 4 Mark per hit. | 4 damage per hit | Standard | Val, HM, Cuts, Light | Zwei Pfeile gleichzeitig auf einer Sehne | 6 dmg + 8 Mark, Gems pro Treffer. |
| `de_lowprofile` | **Low Profile** | U/J | Block 1, Any hero | Gain 6 Block. Apply 5 Mark to a random enemy. | 8 Block | Standard | Prot | Kapuze im hohen Gras, nur Augen sichtbar | Block-Median + kleiner Mark. |

#### Uncommon (11)

| Key | Name | Build | Typ / Kosten / Ziel | Text (EN) | Upgrade | Foil | Gems | Bild | Balance |
|---|---|---|---|---|---|---|---|---|---|
| `de_painttarget` | **Paint Target** | J | Skill 1, Enemy | Apply 20 Mark. | 25 Mark | Standard (30 / FU 38) | Ener, Inf | Roter Farbkreis auf einer Rüstung, Pinsel daneben | Macht ein Ziel sofort critbar. |
| `de_piercinground` | **Piercing Round** | J | Attack 2, Enemy | Deal 8 damage. Detonate 1. | 11 damage | Standard | Val×2, HM×2, DE | Pfeil mit glühender Sprengkapsel | Einfacher Detonator: bei 20 Marks 8×1,2 + 24 ≈ 34, verbraucht die Marks (≈ alte Execution Shot). |
| `de_huntvolley` | **Hunter's Volley** | J | Attack 2, Area | Area Attack. Deal 3 damage. Apply 5 Mark to ALL enemies. | 5 damage | Standard | Val, HM, Light | Fünf rote Pfeile fächern sich auf | Area 1,5/E = Median + Gruppen-Mark. |
| `de_doubletap` | **Double Tap** | J | Attack 1, Enemy | Deal 4 damage twice. Crit. Spend 3 Momentum: +3 damage per hit. | 5 damage per hit | Standard (Schwelle 3 bleibt) | Val, HM, Cuts, Light, DE | Zwei Einschusslöcher dicht nebeneinander im Holzschild | 8 / Crit 16; mit Momentum 14 / Crit 28 ⚠ leicht hoch, kostet 3 Momentum. |
| `de_springsnare` | **Spring Snare** | J | Skill 1, Enemy | Trap. When triggered: the enemy takes 10 damage – Crit if it has 20+ Marks. Gain 2 Momentum. | 14 damage | Standard (15 dmg, 3 Momentum) [Nutzer 03.12.: 10 dmg] | Val, Inf | Federschlinge schnellt aus dem Laub | Momentum kommt in der Gegnerrunde, Spender im nächsten Zug. |
| `de_spottercall` | **Spotter's Call** | C | Block 1, Any hero | Gain 5 Block. Apply 10 Mark to every enemy that intends to attack the hero. | 7 Block, 15 Mark | Standard | Prot | Signalhorn mit roten Ausrufezeichen | Bereitet Cover-Crits vor. ⚠ gegen große Gruppen (bis 40 Mark gesamt). |
| `de_watchtower` | **Watchtower** | C | Skill 2, ALL heroes | ALL heroes gain 4 Cover and 3 Safeguard. | 5 Cover, 4 Safeguard | Standard (6/5, FU 8/6) | Val, CG | Holzturm mit Suchscheinwerfer | Solo ▽ (4 Cover für 2), zu viert 16 Cover + Block. |
| `de_returnfire` | **Return Fire** | C | Attack 2, Enemy | Deal 7 damage. Crit.<br>`cnd` If one of your Cover shots fired since your last turn: +7 damage. | 9 damage, +9 | Standard | Val×2, HM×2, DE | Zwei gekreuzte Leuchtspuren | 3,5/E ▽ ohne, 7/E mit Bedingung, Crit dazu. |
| `de_signal` | **Covering Signal** | C | Skill 1, Any hero | The hero gains 3 Cover and 5 Safeguard. Draw 1 card. | 4 Cover, 7 Safeguard | Standard | Know, CG | Grüne Signalflagge über einem Schild | Durchlauf + Schutz für den, der angegriffen wird. |
| `de_readfield` | **Read the Field** | U/J | Skill 0, Self only | Gain 1 Energy for every enemy with 20+ Marks (max 2). | Also: Draw 1 card. | max 3 (Obergrenze, keine Schwelle) | Ener | Landkarte mit roten Kreuzen und Kompass | Bis 2 Energie für 0. ⚠ zusammen mit Gruppen-Marks. |
| `de_camonet` | **Camouflage Net** | U | Block 2, ALL heroes | ALL heroes gain 4 Block. Gain 1 Momentum. | 6 Block each | Standard | Prot | Tarnnetz mit Blättern über einer Gruppe | Solo ▽ (4 für 2), zu viert 16. |

#### Rare (11)

| Key | Name | Build | Typ / Kosten / Ziel | Text (EN) | Upgrade | Foil | Gems | Bild | Balance |
|---|---|---|---|---|---|---|---|---|---|
| `de_markeddeath` | **Marked for Death** | J | Skill 2, ALL enemies | Apply 15 Mark to ALL enemies. Gain 1 Momentum. | Costs 1 | Standard (23 Mark) | Ener, Inf | Totenkopf-Schablone über drei Silhouetten | Einzige reine Gruppen-Mark-Karte, Vorbereitung für Area/Detonate. |
| `de_deadlyprec` | **Deadly Precision** | J | Attack 2, Enemy | Deal 15 damage. Crit.<br>`cnd` If it Crits: draw 2 cards. | 20 damage | Standard (Draw bleibt 2) | Val×2, HM×2, DE | Pfeil spaltet einen anderen Pfeil im Zentrum | 5/E, mit 20 Marks 24 + 2 Karten. |
| `de_blastarrow` | **Blast Arrow** | J | Attack 2, Enemy | Deal 6 damage. Detonate 1. Then apply 10 Mark. | 9 damage, 15 Mark | Standard | Val×2, HM×2 | Explosion, aus der rote Splitter fliegen | Detonate-Schleife: zündet und lädt nach. |
| `de_huntfocus` | **Hunter's Focus** | J | Power 2 | Until the end of the fight: At the start of your turn, apply 5 Mark to the enemy with the most Marks. | Costs 1 | apply 8 | – | Auge mit roter Iris und Konzentrationsringen | Hebt den Abbau von 5 genau auf. Stapelt +5 je Kopie. |
| `de_snarefield` | **Snare Field** | J | Skill 2, ALL enemies | Set a Trap on ALL enemies. When triggered: the enemy gets 15 Mark and you gain 1 Momentum. | Costs 1 | Standard (23 Mark, 2 Momentum) | Ener, Inf | Wiese voller kleiner Fußschlingen | Marks erst beim Angriff, dafür vor dem Cover-Schuss (Crit). |
| `de_rooftop` | **Rooftop Perch** | C | Block 2, Self only | Gain 9 Block. Until your next turn, your Cover shots deal 50% more damage. | 12 Block | Standard (14 / FU 18 Block) | Prot | Silhouette auf Dachkante vor großem Mond | Block 4,5/E ▽, dafür +50 % auf Cover-Schüsse [Nutzer 03.12.]. |
| `de_crossfire` | **Crossfire** | C | Power 2 | Until the end of the fight: Your Cover shots apply 8 Mark before they hit. | Costs 1 | apply 12 | – | Zwei rote Fadenkreuze schneiden sich | Treibt Angreifer über 20 Marks → Crit. Stapelt +8 je Kopie. |
| `de_suppress` | **Suppressing Fire** | C | Attack 2, Area | Area Attack. Deal 4 damage. Apply 1 Weak to ALL enemies. ALL heroes gain 2 Cover. | 5 damage, 3 Cover | Standard | Val, HM, Light | Kugelfächer über einer Mauerkante | Area 2/E ⚠ leicht über Rare-Median (1,7), dazu Weak + Cover. |
| `de_huntrhythm` | **Hunter's Rhythm** | U/J | Power 2 | Until the end of the fight: Your first Crit each turn gives you 1 Energy. | Costs 1 | Also: draw 1 card | – | Herzschlaglinie in Form eines Pfeils | ≈ alte Predator's Patience (war Epic). Cover-Schüsse zählen nicht. Stapelt +1 Energie je Kopie. |
| `de_brothers` | **Brothers in Arms** | C | Power 2 | Until the end of the fight: Whenever a Cover fires, the covered hero gains 2 Might. | Costs 1 | 3 Might | – | Zwei verschränkte Unterarme vor einer Zielscheibe | Buff für den Verbündeten, der den Schuss auslöst (+8 nächster Treffer). Stapelt +2 je Kopie. |
| `de_ghillie` | **Ghillie Suit** | U | Block 2, Any hero | Gain 10 Block. At the start of your next turn: gain 1 Energy. | 13 Block | Standard (15 / FU 20 Block) | Prot | Tarnanzug aus Moos und Zweigen | 5/E Block + 1 Energie später (≈ alter Runic Anchor). |

#### Epic (11)

| Key | Name | Build | Typ / Kosten / Ziel | Text (EN) | Upgrade | Foil | Gems | Bild | Balance |
|---|---|---|---|---|---|---|---|---|---|
| `de_deathvolley` | **Volley of Death** | J | Attack 3, Random | Deal 3 damage to a random enemy 5 times. Crit. Apply 5 Mark per hit. | 4 damage per hit | Standard | Val, HM, Cuts, Light | Fünf Pfeile regnen in einer Spirale | Marks pro Treffer schalten den Crit mitten in der Salve frei. |
| `de_lockon` | **Lock On** | J | Skill 0, Self only | Your next Crit card this turn Crits.<br>`cnd` Spend 3 Momentum: gain 2 Energy.<br>Vanish | Also: Draw 1 card. | Draw 1 card (FU Draw 2), Energie bleibt 2 | Ener (Know nach Upgrade) | Zielrahmen rastet mit hellem Klick ein | Umgeht Dead Center genau einmal, gilt nicht für Cover. |
| `de_rhythmhunt` | **Rhythm of the Hunt** | J/U | Skill 1, Self only | Spend all Momentum: draw 1 card for every 2 Momentum spent (max 5). | Costs 0 | Also: gain 1 Energy | Know | Trommel, geschlagen mit zwei Pfeilen | Momentum → Karten, max 5 (Obergrenze bleibt). |
| `de_beartrap` | **Bear Trap** | J | Skill 2, Enemy | Trap. When triggered: the enemy takes 14 damage – Crit if it has 20+ Marks. Its attack deals 50% less. | 18 damage | Standard (21 / FU 27), 50 % bleibt | Val, Inf | Rostiges Tellereisen mit Zähnen | 7/E verzögert + halbiert einen Angriff. ⚠ gegen Bosse. |
| `de_trapinstinct` | **Trapper's Instinct** | J | Power 2 | Until the end of the fight: Whenever one of your Traps triggers, apply 10 Mark to that enemy first and gain 1 Momentum. | Costs 1 | apply 15 | – | Hand knüpft Schlinge, rotes Auge darüber | Macht jede Falle zum Crit-Auslöser. Stapelt +10 Mark/+1 Momentum je Kopie. |
| `de_guardian` | **Guardian Angel** | C | Skill 2, Any hero | The hero gains 12 Cover and 8 Safeguard. | 16 Cover | Standard (18/12, FU 24/12) | Val, CG, Ener | Zielfernrohr mit Engelsflügeln | Großer Einzelschutz: 12 Cover mit Crit ≈ 31 + 8 Block. |
| `de_firingline` | **Firing Line** | C | Power 3 | Until the end of the fight: At the start of your turn, ALL heroes gain 3 Cover. | Costs 2 | 5 Cover | – | Raster aus roten Punkten in einem Ring | Dauerhafter Koop-Schutz. Stapelt +3 je Kopie. |
| `de_steadyvigil` | **Steady Vigil** | C | Power 2 | Until the end of the fight: Cover no longer fades at the start of your turn. Instead, it grows by 2. | Costs 1 | grows by 3 | – | Laterne auf einer Mauer bei Nacht | Cover sammelt sich über Züge ⚠ mit Watcher's Verdict. Stapelt +2 je Kopie. |
| `de_bulwark` | **Hunter's Bulwark** | C | Block 3, Any hero | Gain 12 Block. +1 Block for every Cover on ALL heroes (max +16). | 16 Block | Standard (18 Block), max bleibt 16 | Prot | Schild aus gebündelten Pfeilschäften | 12–28 Block ≈ Epic-Median (6,7/E) im Mittel. |
| `de_glancing` | **Glancing Round** | C/J | Attack 3, Enemy | Deal 15 damage. Crit.<br>`cnd` If it Crits: ALL heroes gain 5 Cover. | 19 damage | Standard | Val×2, HM×2, DE, CG | Kugel prallt mit Funken von einer Stahlplatte ab | 5/E + Team-Cover bei Crit. |
| `de_markedpack` | **Marked Pack** | J | Skill 2, Enemy | Copy the target's Marks to ALL other enemies (max 25 each). | Costs 1 | max 35 each (Obergrenze) | Ener, Inf | Rotes Zeichen springt wie Funken von Wolf zu Wolf | Vorbereitung für Grand Detonation und Area-Crits ⚠. |

#### Legendary (8)

| Key | Name | Build | Typ / Kosten / Ziel | Text (EN) | Upgrade | Foil | Gems | Bild | Balance |
|---|---|---|---|---|---|---|---|---|---|
| `de_headshot` | **Headshot** | J | Attack 4, Enemy | Deal 25 damage. Crit.<br>`cnd` If the target has 30+ Marks: the Crit deals triple damage. | 30 damage | Standard (36 / FU 45), Schwelle 30 bleibt | Val×2, HM×2, DE | Pfeil durch ein Helmvisier, rotes Fadenkreuz | 20 Marks: 62, 30+ Marks: 94 ⚠ höchster Einzelschlag, aber unter altem One Shot (~150). Belohnt Marks über 30. |
| `de_granddet` | **Grand Detonation** | J | Attack 4, Area | Area Attack. Deal 8 damage. Detonate 2 on ALL enemies.<br>Vanish | 12 damage | Standard | Val, HM, Light | Kettenexplosion entlang der Gegnerreihe | 3 Gegner mit je 20 Marks ≈ 100 gesamt ⚠. |
| `de_verdict` | **Watcher's Verdict** | C | Attack 4, Enemy | Deal 16 damage. Crit. Remove all Cover from ALL heroes: +1 damage per Cover removed (max +250).<br>Vanish | 20 damage | Standard (24 dmg), max bleibt 250 | Val×2, HM×2, DE | Goldenes Auge auf dunkelblauem Grund | Abwehr gegen Burst: max 40, Crit ≈ 104 ⚠. |
| `de_eternalvigil` | **Eternal Vigil** | C | Power 3 | Until the end of the fight: Each Cover shoots 2 times per attacker. | Costs 2 | shoots 3 times per attacker | – | Auge im Fadenkreuz mit Sonnenstrahlen | Hebt das Limit auf 2 (2. Kopie oder Foil: 3, nie mehr). ⚠ gegen viele Angreifer. |
| `de_overdrive` | **Overdrive** | J/U | Skill 1, Self only | Set your Momentum to 10. Draw 2 cards.<br>Vanish | Costs 0 | Draw 3 cards | Know | Glühender Pfeil auf gespanntem Bogen, Funkenregen | Mit Finishing Shot: +20, Crit 48 ⚠. |
| `de_endlesshunt` | **Endless Hunt** | J | Power 3 | Until the end of the fight: Marks no longer fade. Whenever a Marked enemy dies, its Marks move to a random enemy and you draw 1 card. | Costs 2 | draw 2 cards | – | Wolfsfährte, die im Kreis läuft | Hebt den Abbau auf. Zahlenteil (Draw) stapelt +1 je Kopie. |
| `de_killground` | **Killing Ground** | J | Power 3 | Until the end of the fight: At the start of your turn, set a Trap on the enemy with the most Marks. When triggered: 12 damage – Crit if it has 20+ Marks. | Costs 2 | 18 damage | – | Lichtung mit Fallen im Kreis, rotes Licht | Fallen-Motor. Liegt die Falle noch, wächst sie (+8, Trap-Stapelregel) ⚠. Stapelt +8 je Kopie. |
| `de_nomansland` | **No Man's Land** | C | Skill 3, ALL | ALL heroes gain 8 Cover. Apply 20 Mark to ALL enemies.<br>Vanish | 10 Cover | Standard (12 Cover, 30 Mark) | Val, CG | Stacheldraht vor rot glühenden Augen | Ein Abwehrzug: alle Cover-Schüsse critten sofort. |

### C.5 Startdeck Deadeye (10, Format `ev2/c30/starters.js`)

```js
['ranger', 'deadeye', ['ar_loosearrow','ar_loosearrow','de_tagshot','de_steadyshot','de_finishing','de_spotglass','de_overwatch','de_lightfeet','ar_crouch','ar_crouch']],
```
Inhalt: **Mark** (Tag Shot, Spotter's Glass: zusammen 15 → mit Hunter's-Mark-Edelstein oder 2 Zügen 20+), **Crit** (Steady Shot, Finishing Shot), **Momentum** (Light Feet + Typwechsel, Finishing Shot gibt es aus), **Cover** (Overwatch). 5 Attacks, 3 Blocks, 2 Skills (alter Starter: 4/4/2).
Spotter's Glass 5 + Tag Shot 10 = 15 (Nutzer 03.12.: 5 Mark, weil 0 Kosten): Crit mit Steady Shot frühestens im zweiten Zug.

### C.6 Edelsteine (Regel 13)

- `markgem` (Hunter's Mark, +Mark pro Treffer, nur Angriffe): bleibt.
- `snipergem` (heute „+4/+6 gegen den hintersten Gegner“) passt nicht mehr → **umbauen**: `+${t>=5?6:4} damage per hit against enemies with 20+ Marks`, Name „Deadeye“, minTier 4.
- **Neu `covergem`** („Watchful“, minTier 2, auch für Nicht-Angriffe): `+${2*(t-1)} Cover` für den Ziel-Helden, bei Karten ohne Helden-Ziel für den Deadeye. Nur auf Karten mit Cover erlaubt (Overwatch, Sandbag Wall, Sentry Shot, Watchtower, Covering Signal, Guardian Angel, Glancing Round, No Man's Land), sonst wirkungslos.
- **Value** muss neu auf Cover-, Safeguard- und Fallenwerte wirken (Fallen über `C3_FLEX_CARD.c3n` gibt es schon), sonst wäre der Edelstein ohne Wirkung.
- Powers: keine Gems (wie bisher).
- Regel 13b: `covergem` und der umgebaute `snipergem` brauchen, falls sie eine Prismatic-Stufe haben, eine „im Deck“-Fähigkeit (Vorlage `tools/prism_gems_plan.md`). Vorschlag: covergem „At the start of each fight, ALL heroes gain 3 Cover.“, snipergem „Your first Crit each fight deals +5 damage.“

### C.7 Redundanz-Prüfung (Zusatz Nutzer)

| Karte | Rolle (einmalig) |
|---|---|
| Tag Shot | Schaden + Einzel-Mark (Grundbaustein) |
| Steady Shot | billigster reiner Crit-Schuss |
| Finishing Shot | Spender „all Momentum“ als Angriff |
| Spotter's Glass | 0-Kosten-Mark + Draw |
| Light Feet | Block + Momentum |
| Overwatch | reines Einzel-Cover |
| Sandbag Wall | Block + kleines Cover auf Verbündeten |
| Sentry Shot | Angriff + Mark + Selbst-Cover (Brücke) |
| Bell Wire | Falle: Schaden + Mark |
| Nock and Draw | 0-Kosten-Durchlauf + Momentum |
| Double Nock | Mehrfachtreffer-Mark (Gems pro Treffer) |
| Low Profile | Block + Zufalls-Mark |
| Paint Target | großer Einzel-Mark ohne Schaden |
| Piercing Round | einfacher Detonator |
| Hunter's Volley | Area-Schaden + Gruppen-Mark |
| Double Tap | Mehrfach-Crit + Spender „3 Momentum“ |
| Spring Snare | Falle → Momentum |
| Spotter's Call | Block + Mark auf Angreifer (Cover-Crit-Vorbereitung) |
| Watchtower | Team-Cover + Safeguard |
| Return Fire | Payoff „Cover hat gefeuert“ |
| Covering Signal | Safeguard + Draw |
| Read the Field | Energie aus Marks |
| Camouflage Net | Team-Block + Momentum |
| Marked for Death | reiner Gruppen-Mark |
| Deadly Precision | Crit → Draw |
| Blast Arrow | Detonate + Nachladen |
| Hunter's Focus | Mark-Motor (gleicht Abbau aus) |
| Snare Field | Gruppen-Falle → Mark |
| Rooftop Perch | Cover-Crit ohne Marks |
| Crossfire | Cover-Schuss legt Mark |
| Suppressing Fire | Area + Weak + Team-Cover |
| Hunter's Rhythm | Energie aus Crit |
| Brothers in Arms | Might für den gedeckten Helden |
| Ghillie Suit | Block + Energie im nächsten Zug |
| Volley of Death | Zufalls-Salve, Crit schaltet mitten drin frei |
| Lock On | einmaliger Crit ohne Marks |
| Rhythm of the Hunt | Momentum → Karten |
| Bear Trap | Falle: großer Schaden + Angriff halbieren |
| Trapper's Instinct | Fallen-Motor (Mark + Momentum beim Auslösen) |
| Guardian Angel | großes Einzel-Cover + Safeguard |
| Firing Line | Cover-Motor jeden Zug |
| Steady Vigil | Cover bleibt und wächst |
| Hunter's Bulwark | Block aus Cover |
| Glancing Round | Crit → Team-Cover |
| Marked Pack | Marks kopieren |
| Headshot | Crit-Finisher, nutzt 30+ Marks |
| Grand Detonation | Area-Detonate-Finisher |
| Watcher's Verdict | Cover verbrauchen für Burst |
| Eternal Vigil | Cover feuert öfter |
| Overdrive | Momentum auf Maximum |
| Endless Hunt | Marks bleiben, wandern beim Tod |
| Killing Ground | automatische Fallen jeden Zug |
| No Man's Land | Team-Cover + Gruppen-Mark auf einmal |

Ergebnis: Keine Rolle ist doppelt belegt. **Bewusste Staffelungen** (gleiche Richtung, klar andere Stärke/Nebenwirkung): Overwatch (C, nur Cover) ↔ Guardian Angel (E, mit Safeguard, ~doppelter Wert); Bell Wire (C, ein Ziel, Schaden) ↔ Snare Field (R, alle, ohne Schaden, Momentum); Marked for Death (R, nur Mark) ↔ No Man's Land (L, Mark + Team-Cover, Vanish); Hunter's Focus (R, Mark-Zufuhr) ↔ Endless Hunt (L, kein Abbau + Weitergabe). Ersetzt wurden beim Prüfen: Covering Signal (war fast gleich Sandbag Wall), Rooftop Perch und Hunter's Bulwark (waren drei Varianten „Block + Cover“), Execution Arrow (dritte „Schaden + Detonate“), Apex Predator (Name existiert, dazu doppelt mit Hunter's Focus), Scout's Instinct (gleich Scout Ahead).

---

## D) Stormweaver und Rift Architect: Übergang

Beide verlieren alle Karten (Stormweaver wird separat neu entworfen). Übergangs-Startdeck (gleich für beide), nur allgemeine Archer-Karten:
```js
['ranger', 'stormweaver', ['ar_loosearrow','ar_loosearrow','ar_loosearrow','ar_twinarrows','ar_heavydraw','ar_crouch','ar_crouch','ar_crouch','ar_leatherguard','ar_scoutahead']],
['ranger', 'rift',        ['ar_loosearrow','ar_loosearrow','ar_loosearrow','ar_twinarrows','ar_heavydraw','ar_crouch','ar_crouch','ar_crouch','ar_leatherguard','ar_scoutahead']],
```
5 Attacks, 4 Blocks, 1 Skill, Schaden ≈ altem Starter. Belohnungspool = nur die 6 allgemeinen Pool-Karten (Problem, s. Frage 6).

**Hooks, die ohne Karten weiterlaufen müssen (Umsetzer prüft):**
- Stormweaver **Chain Lightning** (`h.spec === 'stormweaver' && h.turnPlays % 3 === 0` → `addTempCard(h,'sparkarrow', 1 + c3Cps(h,'c3lord'))`): braucht `CARDS.sparkarrow` (bleibt) und `c3Cps` mit fehlendem `c3lord` = 0.
- `c3Sparks`, Ball-Lightning-Feld `h.c3ball`, Storm Conductor `h.status.c3cond`, Static (`c3static`, `c3StaticBurst`, `staticarmor.js`): nur Lesezugriffe, sollten leer laufen.
- Rift **Runecraft**: Rune-Slot-UI auf allen Karten, `runesInDeck(h)` = 0 → ok. Passivtext nennt „Rune Forge (in his starting deck)“ → Text anpassen (Vorschlag: „Runes come from his Rift cards.“ bis zum Neuentwurf) oder Satz streichen.
- `SPEC_GEMS.stormweaver` (`flowgem`, `galegem`, `surgegem`) und `SPEC_GEMS.rift` (`riftgem`, `foldgem`, `runegem`): prüfen, ob sie auf den Übergangskarten noch wirken. `riftgem` (+pro Rune) und `runegem` sind mit 0 Runen wirkungslos → bis zum Neuentwurf aus den Belohnungen nehmen (Regel 13).
- `GIFT_BY_SPEC`, `BUDDY_CLASS`, Avatar, Todes-Animation, `ATK_DEFS`, Rollen bleiben.
- Sim-Bot: Übergangsdecks einmal durchlaufen lassen (Absturztest, keine Balance).

---

## Notiz für den Umsetzer
- Nichts einbauen, bevor der Nutzer den Entwurf freigibt. Dann: löschen (A), allgemeine Karten (B), Deadeye (C), Starter (C.5, D) in `ev2/c30/starters.js` ergänzen, bauen, alle `<script>` mit `node --check` prüfen (Regel 19).
- Jede neue Karte (61) braucht ein **eigenes** Bild in `CARD_ART` (54×54, kräftige Farben, dunkle Kontur, Glanzlinien) → Grafiker, Ideen in der Spalte „Bild“. Neue Fallenarten brauchen eigene Fallen-Symbole, Cover/Safeguard eigene Status-Icons.
- Neue Statussymbole (Cover, Safeguard) mit `tests/stfit_measure.py` prüfen, Korrektur über `ST_FIT` (Regel 11b). Kartenbilder mit sehr dezentem Glanz (Regel 1b).
- Parallel arbeitende Agenten: bauen nur mit `flock /tmp/build.lock sh -c 'sh tools/build.sh'`, testen auf privater Kopie.
- Alle Varianten als Ingame-Bild prüfen (normal, Upgrade, Foil, Foil+Upgrade, Regel 8) mit `makeCard`.
- Kosten der neuen Karten direkt im 5-Energie-Maßstab setzen (`costConverted`), sonst rechnet die Kosten-Schleife für `char:'ranger'` (Z. ~24498) sie noch einmal um.
- Mark-Abbau, Mark-Max 50 und der Detonate-Deckel gelten für **alle** Helden, die Marks legen (Gems, Buddy-Mods, `gifthunt`, Gegner-Fähigkeiten falls vorhanden) – grep `'mark'` / `markAll`.
- Neue Powers in Projekt-Dok `into-the-abyss/buffs-mehrfach.md` eintragen (Tabelle C.2). Das Dok liegt im claude.ai-Projekt, nicht im Repo.
- Sim-Bot (`tools/sim_bot.js`): Cover (auf den Helden, der angegriffen wird), Fallen vor Angreifer, Mark-Abbau, Momentum-Spender erst ab 3+ Momentum spielen; danach Balance-Sim Deadeye solo und zu viert.
- Checkliste Subklasse (Nutzer erinnern): Kartenbilder, Startdeck, Passivtext, Hover-Keywords, Status + Glossar, Spec-Gems, Sim-Bot, Balance-Test sind betroffen. Avatar, Rollen, Buddy, Gift, Angriffs-/Todes-Animation bleiben.

## Entscheidungen Nutzer (03.12.)
- 16:02: Rooftop Perch +50 % Cover-Schaden statt Crit. Deadeye bekommt als 2. Rolle **Support** (Rollenanzeige Klassenwahl). Deadly Precision 15, Headshot 25, Grand Detonation Detonate 2, Watcher's Verdict max +250, Killing Ground 12 Schaden. Cover-Auslösung braucht eine schnelle, cleane, coole Animation.
- Mark: kein Höchststand (unendlich). Cover: keine Obergrenze. Spotter's Glass: 5 Mark (Upgrade 8). Überklasse heißt im Spiel **Archer** (statt Ranger), interne Keys bleiben.

## Offene Fragen (Rest)
1. **Mark-Höchststand 50:** einverstanden, oder kein Höchststand (dann Detonate deutlich stärker)?
2. **Cover ohne Obergrenze:** ein Held kann z. B. 40 Cover sammeln (Crit ≈ 100). Deckel bei 30 einführen?
3. **Startdeck:** Spotter's Glass mit 8 Mark (20 erst im 2. Zug) oder 10 Mark (Crit im 1. Zug möglich)?
4. **Eternal Vigil:** Standard 2 Schüsse, Foil/zweite Kopie 3. Passt der Wert?
5. **Mehrere Deadeyes in einer Gruppe:** Cover zusammenlegen (so im Entwurf) oder getrennt schießen lassen?
6. **Stormweaver/Rift Übergang:** Ihr Belohnungspool hat nur 6 Karten. Für die Zwischenzeit Belohnungen aus allen Klassen-Karten erlauben, oder die beiden Subklassen in der Heldenwahl sperren?
7. **Rune Forge:** Wirklich löschen (Runecraft ist dann ohne Wirkung) oder als Übergangskarte für den Rift behalten?
8. **Bezeichnung:** Die Klasse heißt im Spiel „Ranger“, die Rolle „Archer“. Soll die Klasse in „Archer“ umbenannt werden?
