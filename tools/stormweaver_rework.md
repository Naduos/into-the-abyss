# Stormweaver-Neuaufbau (Subklasse **Stormweaver**, intern `stormweaver`, Klasse Ranger): Übergabe für den Umsetzer (Entwurf 03.12., Stand nach Nutzerentscheiden 03.12.)

Nur Entwurf, kein Code. Alle Karten **Subklasse Stormweaver**, Key-Präfix `sw_`, `spec:'stormweaver'`. Alle bisherigen Stormweaver-Karten werden gelöscht (Löschliste und Übergangs-Hooks stehen in `tools/archer_rework.md`, Abschnitt A/D). Abgestimmt mit `archer_rework.md`: keine Namens- oder Key-Kollision, `sparkarrow` bleibt als Token, `sidestep`/`shot` sind gelöscht → Startdeck nutzt `ar_crouch`.

Kürzel Gems: **Val** Value (`damage`, ×2 bei Einzeltreffer), **Prot** Protection, **Know** Knowledge, **Vamp** Vampire, **Light** Lightning, **Cuts** Thousand Cuts, **Rad** Radius, **Gale** (Spec, Splash), **Flow** (Spec, +Momentum), **Surge** (Spec, Replay bei 5 Momentum), **Nimb** = neuer Spec-Edelstein Nimbus (s. 1.5). Ener/Inf/Haste/Retain/Foil wirken auf jede Karte und werden nicht extra genannt.
Build-Spalte: **S** = Spark Arrows, **T** = Thundercloud, **M** = Momentum/Brücke, **D** = Draw/Energie/Block-Hilfe.
Balance-Maßstab (Median aller Spec-Karten, Stand Build 03.12.): Angriff ≈ 5–6 Schaden/Energie (Quick Shot 6), Block ≈ 5,5/E (C), 6/E (U), Area ≈ 1,5–2 pro Ziel/E. Umrechnung: **1 Spark Arrow ≈ 5 Schaden**, **1 Thundercloud ≈ 1,5** (2 Zufallsschaden, verzögert), **1 Momentum ≈ 1**. ▲ = über Median, ▽ = unter, ⚠ = im Sim prüfen / Vorschlag des Entwurfs. **[N]** = vom Nutzer am 03.12. entschieden (nicht verwerfen).

**Bildrichtung (Nutzer 03.12.): Der Stormweaver ist ein ARCHER, kein Blitzmagier.** Fast alle Bilder zeigen Pfeil, Bogen, Köcher oder Sehne in Verbindung mit Blitz/Wolke. Alle Bildideen unten sind verschieden (Regel 1).

---
## 0. Entscheidungen Nutzer (03.12.)
- 16:14 (hat Vorrang vor den ⚠-Vorschlägen): Skyfall, Perfect Storm und Skybreaker OHNE Limit (kein Spend-up-to, kein keeps-max, kein Bolt-Deckel). Cloud Fortress max 40 Block. Cloud Surge bleibt ohne Once-per-turn.
- Nachtrag 15:39: Bei voller Hand gehen Sparks aus anderen Karten verloren. Die Karte, die Platz frei macht, zählt NICHT als 1/3. Keyword „Fading“ ok. Living Lightning: draw 1 je 2 gespielte Spark Arrows (statt je 1).
1. **Passiv Chain Lightning zählt pro Zug.** (bestätigt)
2. **Spark Arrow trifft einen zufälligen Gegner.** (bestätigt)
3. **Thundercloud-Deckel 100** statt 20. Entladung soll **schnell** auslösen, ohne Wartezeit (Vorgabe für Animation/Umsetzer, s. Notiz).
4. **Spark Arrows verschwinden am Zugende**, wenn nicht gespielt (gehen nicht ins Deck). **Hand voll → kein Spark Arrow**; der Chain-Zähler bleibt auf 3/3 stehen, und sobald durch das Spielen einer Karte Platz frei wird, entsteht der Arrow.
5. **10 Powers sind ok.**
6. **Static Barrage: 5 times. Forked Lightning: max +20.**
7. **Echo Bolt: max 5**, Upgrade erhöht das Max (nicht den Schaden).
8. **Call Lightning: max 20 Bolts**, Upgrade erhöht das Max.
9. **Rolling Thunder**: Upgrade = 3 Thundercloud pro Momentum (war im Entwurf nur Foil → jetzt Upgrade).
10. **Arc Flood: +3 damage, Kosten 1.** Upgrade angepasst (+5).
11. **Skybreaker: +4 damage per Thundercloud**, Upgrade +5.
12. **High Voltage: Upgrade = +2 damage** (statt Kosten).
13. **Cloud Surge: „Double your Thundercloud.“** (kein Max, kein Draw), Upgrade: Costs 0.
14. **Skyfall: Kosten 3.**
15. **Living Lightning neu** (alte Fassung ohne Upside, passte auch nicht mehr zu Punkt 4): Sparks ziehen Karten und bleiben in der Hand (s. Legendary).
16. Bilder: Archer-Motive (s. o.).

**Wolken-Ausreißer bei Deckel 100** (Vorschläge des Entwurfs, Nutzerentscheide bleiben): realistisch ohne Halten 10–15 Wolke/Zug, mit Lingering Clouds/Perfect Storm + Cloud Surge schnell 40–100. Deshalb einzelne Karten deckeln statt den Status:
- ⚠ **Skybreaker**: „Spend up to 15 Thundercloud“ (max +60 / Upgrade +75). Ohne Deckel bei 50 Wolke 206 Schaden für 3 E.
- ⚠ **Cloud Fortress**: „(max 30)“ Block. Ohne Deckel bei 50 Wolke 100 Block.
- ⚠ **Perfect Storm**: „keeps half (max 20)“. Sonst wächst die Wolke mit Cloud Surge jeden Zug weiter bis 100 (= 200 Zufallsschaden/Zug).
- ⚠ **Skyfall**: „strikes twice now (max 20 bolts each)“, analog zu Call Lightning [N]. Ohne Deckel bei 50 Wolke 200 Zufallsschaden.
- ⚠ **Cloud Surge** (ohne Max [N]): ist der Multiplikator hinter allen Ausreißern. Wenn die Deckel oben nicht gewollt sind, alternativ Cloud Surge „Once per turn“ geben. Im Sim prüfen.
- Call Lightning (max 20 [N]) und Forked Lightning (max +20 [N]) sind schon gedeckelt; Forked Lightning bei 20 Wolke 24 Schaden für 1 E ⚠ ▲ (Uncommon).

---
## 1. Kern

### 1.1 Passiv **Chain Lightning** (ersetzt den alten Text)
> Every 3rd card you play in a turn adds a Spark Arrow to your hand. Spark Arrows don't count.
> *Momentum (all Rangers): unveränderte Zeile.*

- Zähler **pro Zug** [N] (wie bisher `h.turnPlays % 3`), **Spark Arrows zählen nicht** (beim Zählen `token`-Karte `sparkarrow` überspringen).
- **Hand voll [N]:** Beim 3. Zähler und voller Hand (`MAX_HAND = 10`) entsteht kein Arrow. Der Zähler bleibt auf **3/3** stehen (Symbol leuchtet/pulsiert). Sobald eine Karte gespielt wird und dadurch Platz frei ist, entsteht der Arrow sofort, danach springt der Zähler auf 0/3. Am Zugende verfällt ein wartender Arrow mit dem Zähler (pro Zug).
- Statussymbol `swChain` (Regel 11) am Helden: „Chain 2/3“, Tooltip: „Every 3rd card you play this turn adds a Spark Arrow. If your hand is full, it waits for a free slot.“ + „Spark Arrows this turn: X“ (wird von vielen Karten gelesen). Kein Buff, stapelt nicht.
- `SPEC_PASSIVE_ICON` bleibt (`spark`).

### 1.2 Karte **Spark Arrow** (`sparkarrow`, bestehender Token, Werte ändern)
Attack, Common, 0 Energie, `random:true`, `exhaust:true`, `token:true`, **kein Mark mehr**, Schaden 4 → **5**.
> Deal 5 damage to a random enemy.
> Fading
> Vanish

- **Fading** = neues Hover-Keyword [N Punkt 4]: „Fading: if this card is still in your hand at the end of your turn, it vanishes.“ (Name ⚠ offen, s. Fragen; „Fleeting“ ist schon bei Gems belegt). Spark Arrows gehen nie ins Deck oder auf den Ablagestapel.
- Kein Upgrade, kein Foil, keine Edelsteine (erzeugte Karte). Wird von Powers verstärkt (Ion Tips, Supercharge, Arc Flood, Endless Storm-Foil). Zählt als Attack (Momentum bei Typwechsel, „Attacks this turn“). Trifft ein Ziel mit Lightning Rod/Branded statt zufällig. Auch `giftgale` (Soulforger) erzeugt ihn weiter.
- Bild: **Pfeil, dessen Schaft ein gezackter gelber Blitz ist**, weiß glühende Spitze, Funken an der Befiederung.

### 1.3 Build 1: **Spark Arrows**
Lange Züge, viele billige Karten, Spark Arrows erzeugen und **im selben Zug** verwerten (sie verfallen am Zugende). Zähler: „Spark Arrows you played this turn“, „Attacks you played this turn“, „cards you played this turn“, „Spark Arrows in your hand“. Karten mit Zählern zeigen den aktuellen Wert („Now: X“, wie früher Full Draw).

### 1.4 Build 2: **Thundercloud** (neu)
Der Stormweaver sammelt eine Gewitterwolke, vor allem über **Skills und Blocks**. Am Ende seines Zuges entlädt sie sich in vielen kleinen Blitzen. So verteidigt er sich und macht trotzdem Schaden; Payoffs lösen sie früher aus, halten sie fest oder geben sie als Einzelziel-Schaden aus.
Abgrenzung: kein Debuff am Gegner (≠ Infection, Whisper, Dream/Reverie), kein Würfel (≠ Luck), keine Folgekarten-Bedingung (≠ Combo), kein Schutz anderer (≠ Cover). Ressource liegt am Helden, zahlt pro Zug aus.

| Status | Art | Regel / Tooltip (EN) | Stapelregel (Regel 10) | Symbol / Animation |
|---|---|---|---|---|
| **Thundercloud** `swCloud` | Buff am Stormweaver | `Thundercloud ${n} (max 100): at the end of your turn, ${n} bolts each deal 2 damage to a random enemy. Then the cloud disperses.` | addiert, **Deckel 100** [N] | `swCloudIcon` graue Wolke mit gelbem Blitz. Entladung **schnell, ohne Wartezeit** [N]: alle Bolts in einem kurzen Schwall (Gesamtdauer ≤ ~0,6 s unabhängig von der Zahl; ab ~8 Bolts gebündelt, Schadenszahl pro Ziel zusammengefasst), Donnerklang einmal + Knistern |
| **Lightning Rod** `swRod` | Debuff, Dauer | `Lightning Rod ${n}: your Spark Arrows and Thundercloud bolts hit this enemy instead of a random one. ${n} turns.` Zahl = Züge | Züge addieren | `swRodIcon` Eisenpfeil mit Blitz. `DBF_FX`: Eisenpfeil bohrt sich vor dem Gegner in den Boden, Funke springt über; `DBF_COL` `#ffe24a`; Klang metallisches „Ting“ + Knistern |
| **Branded** `swBrand` | Debuff, Kampfdauer | `Branded ${n}: your Spark Arrows and Thundercloud bolts always hit this enemy and deal ${n} more damage to it. Lasts the whole fight. When this enemy dies, Branded moves to a random enemy.` | addiert | `swBrandIcon` goldenes Blitz-Brandzeichen. `DBF_FX`: glühendes Zeichen brennt sich ein; `DBF_COL` `#ffb03a`; Klang Zischen + Donnergrollen |

Hover-Begriffe (Regel 7, `GLOSS_STATUS` + `cardKeywords`/`c3kw` + `KW_TERMS`): **Spark Arrow(s)**, **Fading**, **Thundercloud**, **Lightning Rod**, **Branded**, **Chain Lightning**. Momentum gibt es schon.
Branded im Kartentext bleibt „Apply 2 Branded.“ (Hover-Begriff, Regel 7); der Tooltip oben ist dafür ausführlich und eindeutig formuliert („always hit this enemy“, „Lasts the whole fight“, Sprung beim Tod).
Lightning Rod und Branded sind **Brücken**: beide Builds feuern zufällig, beide lenken sie auf ein Ziel (Boss).

### 1.5 Edelsteine (Regel 13)
- Bestehend bleiben: **Flow** (+Momentum, jede Karte), **Gale** (Splash, Einzelziel-Angriffe), **Surge** (Replay bei 5 Momentum, jede Karte).
- **Neu: Nimbus** `nimbusgem` (spec `stormweaver`, minTier 2, Farbe `#c0cce0`, adj „Clouded“): `fx: t => You gain +${t-1} Thundercloud`. Wirkt auf jede Karte → gibt Build 2 einen eigenen Edelstein. In `SPEC_GEMS`, `PRISM_TYPES`, Paar-Namen eintragen. Prismatic-Stufe (Regel 13b, Vorlage `tools/prism_gems_plan.md`): Karte +5 Thundercloud; im Deck: „Fight start: gain 3 Thundercloud.“ (+3 je Kopie, max 9).
- Value auf Zähler-Angriffen wirkt pro Treffer (Echo Bolt, Grand Arc, Humming Quiver: ⚠ hoch, s. Karten). Value auf reinen Cloud/Spark-Skills: keine Wirkung → nicht anbieten (Regel 13: kein Edelstein ohne Wirkung; `C3_STATGEM_NONE`).
- Random-Angriffe (Static Barrage, Humming Quiver) und Area: kein Radius/Gale.

---
## 2. Kartenzahl

Vergleich (Stand Build 03.12.): Nightblade 13/14/15/13/11, Plaguedoctor 11/13/10/11/8, Thief 12/12/11/12/9, Acolyte 11/11/10/10/8, Dreamweaver 12/12/12/12/9 → Ø 11,8 / 12,4 / 11,6 / 11,6 / 9,0 (56).
**Stormweaver neu: 12 C / 12 U / 12 R / 11 E / 9 L = 56.** (Deadeye neu laut archer_rework: 12/11/11/11/8.)
Typen: **21 Attack, 15 Skill, 10 Block, 10 Power** (10 Powers ok [N]). Builds: S 23, T 19, M/Brücke 14. Draw: Gust, Quickening, Live Current, Siphon Storm, Living Lightning; Energie: Siphon Storm, Live Current, Lightning Speed, Capacitor.

---
## 3. Karten

`cnd` = bedingte Zeile unten (Regel 6, `cnd(cndOn('…'), …)`). Foil = +50 % Grundwerte (aufgerundet), Schwellen/Deckel bleiben (Regel 8).

### Common (12)
| Key | Name | Build | Typ / Kosten / Ziel | Text (EN) | Upgrade | Foil (F / FU) | Gems | Bild | Balance |
|---|---|---|---|---|---|---|---|---|---|
| `sw_crackleshot` | **Crackle Shot** | S | Attack 1, Enemy | Deal 3 damage. Add 1 Spark Arrow to your hand. | 5 damage | 5 / 8 dmg | Val×2, Light×2, Vamp, Gale, Flow, Nimb | Pfeil im Flug mit blauer Funkenspur, ein Funke spaltet sich als kleiner Blitzpfeil ab | 3+5 = 8 ▲ leicht; Haupt-Generator, Spark zählt nicht fürs Passiv. **Startdeck ×2** |
| `sw_chainvolley` | **Chain Volley** | S | Attack 1, Enemy | Deal 2 damage 3 times.<br>`cnd` If you played a Spark Arrow this turn: hit 1 more time. | 3 damage per hit | 3 / 5 per hit | Val, Light, Vamp, Cuts, Flow, Nimb | Drei Pfeile auf Zickzackbahn, durch eine Blitzkette verbunden | 6 / 8 = Median. **Startdeck** |
| `sw_rapidfire` | **Rapid Fire** | S | Attack 1, Enemy | Deal 3 damage. +2 damage for every other Attack you played this turn. | +3 per Attack | 5 +3 / 5 +5 | Val×2, Light×2, Vamp, Gale, Flow, Nimb | Bogen mit Bewegungsunschärfe, vier Pfeile im Fächer gleichzeitig | Mit 2 Attacks davor 7 = Median, spät im Zug 11+ ▲ |
| `sw_sparkscreen` | **Spark Screen** | S | Block 1, Any hero | Gain 5 Block. Add 1 Spark Arrow to your hand. | 7 Block | 8 / 11 Block | Prot, Flow, Nimb | Rundschild aus im Kreis kreisenden Funkenpfeilen | 5 Block + Spark ≈ 10 ⚠ leicht stark. **Startdeck** |
| `sw_nocksparks` | **Nock Sparks** | S | Skill 1, Self only | Add 2 Spark Arrows to your hand. | Also: gain 1 Momentum. | 3 Spark Arrows | Know, Flow, Nimb | Hand legt zwei leuchtende Blitzpfeile gleichzeitig auf die Sehne | 10 Zufallsschaden/E ⚠ ▲; ohne Gems/Passiv-Zähler, zufällig verteilt |
| `sw_gatheringclouds` | **Gathering Clouds** | T/M | Skill 1, Self only | Gain 3 Thundercloud. Gain 1 Momentum. | 4 Thundercloud | 5 / 6 | Know, Flow, Nimb | Graue Wolken ballen sich um die obere Spitze eines aufgestellten Langbogens | ≈ 6 verzögert + Momentum = Median. **Startdeck** |
| `sw_rainshield` | **Rain Shield** | T | Block 1, Any hero | Gain 5 Block. You gain 2 Thundercloud. | 7 Block | 8 / 11 Block, 3 Thundercloud | Prot, Flow, Nimb | Lederschild mit steckenden Pfeilen, Regenwolke darüber | 5 Block + ≈3 ▲ leicht. **Startdeck** |
| `sw_downdraft` | **Downdraft** | T | Attack 1, Enemy | Deal 2 damage twice. Gain 1 Thundercloud per hit. | 3 damage per hit | 3 / 5 per hit | Val, Light, Vamp, Cuts, Flow, Nimb | Pfeil stürzt senkrecht im Fallwind, Wolkenfetzen hinter der Befiederung | 4 + ≈3 = 7 ≈ Median; Cuts verdoppelt auch die Wolke |
| `sw_gust` | **Gust** | D | Skill 0, Self only | Draw 1 card. | Also: gain 1 Momentum. | Draw 2 | Know, Flow, Nimb | Windstoß reißt Federn von einer Pfeilbefiederung, eine Karte wirbelt mit | 0-Kosten-Durchlauf, zählt fürs Passiv. Median. **Startdeck** |
| `sw_crackthunder` | **Crack of Thunder** | T | Attack 1, ALL enemies | Area Attack. Deal 3 damage.<br>`cnd` If you have 5+ Thundercloud: +2 damage. | 4 damage | 5 (+3) / 6 (+3), Schwelle 5 bleibt | Val, Light, Flow, Nimb | Pfeil schlägt in den Boden, Donner-Schallring breitet sich aus | Area 3/E = Median, mit Wolke ▲ |
| `sw_weatheredstance` | **Weathered Stance** | S | Block 1, Any hero | Gain 4 Block. +2 Block for every card you played this turn. | 6 Block base | 6 +3 / 9 +3 | Prot, Flow, Nimb | Bogenschütze im Sturm, Mantel flattert, Bogen schützend vor dem Körper | Als 3. Karte 8 ≈ Median, als 6. 14 ▲ – Lohn für lange Züge |
| `sw_galeshot` | **Gale Shot** | M/S | Attack 1, Enemy | Deal 5 damage.<br>`cnd` Spend 2 Momentum: add 1 Spark Arrow to your hand. | 7 damage | 8 / 11 dmg (Kosten 2 Momentum bleiben) | Val×2, Light×2, Vamp, Gale, Flow, Surge, Nimb | Pfeil reitet auf einer weißen Windspirale | 5 (+5) = Median + Momentum-Ventil. **Startdeck** |

### Uncommon (12)
| Key | Name | Build | Typ / Kosten / Ziel | Text (EN) | Upgrade | Foil | Gems | Bild | Balance |
|---|---|---|---|---|---|---|---|---|---|
| `sw_staticbarrage` | **Static Barrage** | S | Attack 2, Random | Deal 2 damage to a random enemy **5 times** [N].<br>`cnd` If you played 2+ Spark Arrows this turn: +1 damage per hit. | 6 times | 3 (+2) per hit; FU 6× | Val, Light, Vamp, Cuts, Flow, Nimb | Hagel aus vielen kleinen Blitzpfeilen, schräg von oben | 10 / 15 für 2 E ▽ / Median (Upgrade 12 / 18) |
| `sw_supercharge` | **Supercharge** | S | Skill 1, Self only | This turn, your Spark Arrows deal +3 damage. Add 1 Spark Arrow to your hand. | +4 damage | +5 / +6 | Know, Flow, Nimb | Blitz läuft einen Pfeilschaft entlang, Spitze glüht weiß auf | 8 + 3 je weiterem Spark; ab 2 Sparks ▲. Status `swSuper` (1 Zug, addiert) |
| `sw_groundingspike` | **Grounding Spike** | M | Skill 1, Enemy | Apply 2 Lightning Rod. Draw 1 card. | 3 Lightning Rod | 3 / 5 Lightning Rod | Know, Flow, Nimb | Eisenpfeil steckt im Boden, Blitz schlägt in ihn ein | Cantrip mit Zielsteuerung für beide Builds, Median |
| `sw_stormwall` | **Stormwall** | T | Block 2, ALL heroes | ALL heroes gain 5 Block. You gain 2 Thundercloud. | 7 Block each | 8 / 11 each, 3 Thundercloud | Prot, Flow, Nimb | Reihe in den Boden gesteckter Pfeile, dazwischen eine Wand aus Blitzen | Solo ▽ (5 für 2), zu viert 20 ▲ – Team-Block des T-Builds |
| `sw_forkedlightning` | **Forked Lightning** | T | Attack 1, Enemy | Deal 4 damage. +1 damage for every Thundercloud you have (max +20) [N]. | 6 damage | 6 / 9 (Deckel +20 bleibt) | Val×2, Light×2, Vamp, Gale, Flow, Nimb | Pfeilspitze, aus der sich ein gegabelter Blitz in drei Äste teilt | Verbraucht nichts. Bei 6 Wolke 10 ▲, bei 20 Wolke 24 für 1 E ⚠ ▲ |
| `sw_siphonstorm` | **Siphon Storm** | T/D | Skill 0, Self only | Spend 4 Thundercloud: gain 1 Energy and draw 1 card. | Spend 3 | Draw 2 (Kosten bleiben) | Know, Flow, Nimb | Offener Köcher saugt eine kleine Gewitterwolke ein | ≈ 6 Wolken-Schaden → 1 E + 1 Karte, fair |
| `sw_quickening` | **Quickening** | S/D | Skill 1, Self only | Draw 2 cards. Add 1 Spark Arrow to your hand. | Draw 3 | Draw 3 / 4 | Know, Flow, Nimb | Schützenauge mit Blitzreflex, ein Pfeil spiegelt sich in der Pupille | Draw 2 + Spark ▲ leicht |
| `sw_chargedair` | **Charged Air** | S→T | Block 1, Any hero | Gain 6 Block. You gain 1 Thundercloud for every Spark Arrow you played this turn. | 8 Block | 9 / 12 Block, 2 per Spark | Prot, Flow, Nimb | Gespannte Sehne, die Luft um sie knistert in kleinen Bögen | Brücke S→T. 6 + ≈3–5 ≈ Median/▲ |
| `sw_echobolt` | **Echo Bolt** | S | Attack 1, Enemy | Deal 3 damage. Repeat once for every Spark Arrow you played this turn **(max 5)** [N]. | **max 7** [N] | 5 dmg / 5 dmg max 7 (Deckel bleibt) | Val, Light, Vamp, Cuts, Gale, Flow, Nimb | Pfeil mit drei blassen Nachbildern hintereinander | 2 Sparks: 9, 5 Sparks: 18 ⚠ ▲ mit Value pro Treffer (6 Treffer) |
| `sw_galeforce` | **Gale Force** | M | Attack 2, ALL enemies | Area Attack. Deal 4 damage.<br>`cnd` Spend 2 Momentum: +3 damage. | 6 damage | 6 (+5) / 9 (+5) | Val, Light, Flow, Surge, Nimb | Sturmböe trägt eine flache Pfeilsalve über eine Gegnerreihe | Area 2/E, mit Momentum 3,5/E ▲ |
| `sw_splittingarrow` | **Splitting Arrow** | S | Attack 2, Enemy | Deal 4 damage twice. Add 1 Spark Arrow to your hand. | 5 damage per hit | 6 / 8 per hit | Val, Light, Vamp, Cuts, Gale, Flow, Nimb | Pfeil spaltet sich im Flug in zwei Blitzpfeile (Y-Form) | 8 + 5 = 13 / 2 E ≈ Median |
| `sw_cracklingaura` | **Crackling Aura** | S | Power 1 | Until the end of the fight: Whenever you play a Spark Arrow, gain 2 Block. | 3 Block | 3 / 5 Block | Inf | Schützen-Silhouette mit blauer Funkenhülle, Bogen über der Schulter | Defensive des S-Builds, ≈ 4–6 Block/Zug. Buff `swAura`, addiert |

### Rare (12)
| Key | Name | Build | Typ / Kosten / Ziel | Text (EN) | Upgrade | Foil | Gems | Bild | Balance |
|---|---|---|---|---|---|---|---|---|---|
| `sw_calllightning` | **Call Lightning** | T | Skill 2, Self only | Your Thundercloud strikes now **(max 20 bolts)** [N]. It does not disperse. | **max 30 bolts** [N] | Bolts deal 3 damage / FU 3 damage, max 30 | Know, Flow, Nimb | Bogen steil nach oben, abgeschossener Pfeil zieht einen Blitz aus der Wolke herab | Doppelt die Wolke: 10 Wolke 20, 20 Wolke 40 Schaden für 2 E ⚠ ▲; Upgrade 60 bei 30+ Wolke ⚠ |
| `sw_brewingtempest` | **Brewing Tempest** | T | Power 2 | Until the end of the fight: Whenever you play a Skill or Block, gain 1 Thundercloud. | Costs 1 | gain 2 | Inf | Dunkle Wolkenspirale über einem Bogenständer im Lager | Motor des T-Builds, ≈ 2–3 Wolke/Zug. `swBrew`, addiert |
| `sw_cloudburst` | **Cloudburst** | T | Attack 2, ALL enemies | Area Attack. Deal 4 damage. Gain 2 Thundercloud per enemy hit. | 6 damage | 6 / 9 dmg | Val, Light, Flow, Nimb | Wolkenbruch, aus dem statt Regen Pfeile prasseln | Gegen 4 Gegner 16 + 8 Wolke ⚠ ▲ |
| `sw_iontips` | **Ion Tips** | S | Power 2 | Until the end of the fight: Your Spark Arrows deal +2 damage. | Costs 1 | +3 | Inf | Bündel Pfeilspitzen in ionisiertem Violett | Bei 2–3 Sparks/Zug +4–6 Schaden. `swIon`, addiert |
| `sw_staticburst` | **Static Burst** | S | Attack 2, ALL enemies | Area Attack. Deal 2 damage. +2 damage for every Spark Arrow you played this turn. | +3 per Spark | 3 +3 / 3 +5 | Val, Light, Flow, Nimb | Zerbrechender Pfeil, Funkenexplosion mit Ringwelle | Area-Lohn des S-Builds; 3 Sparks: 8 an alle ▲ |
| `sw_pressuredrop` | **Pressure Drop** | T | Skill 1, Self only | Gain 2 Thundercloud. +1 Thundercloud for every Skill or Block you played this turn. | 4 base | 3 +2 / 6 +2 | Know, Flow, Nimb | Barometer, dessen Zeiger ein Pfeil ist, fällt in den roten Bereich | Früh 2–3, spät 5–6 Wolke ≈ Median/▲ |
| `sw_stormcoat` | **Stormcoat** | S | Block 2, Any hero | Gain 9 Block. +2 Block for every Spark Arrow in your hand. | 12 Block | 14 / 18 base, +3 | Prot, Flow, Nimb | Sturmmantel, im Saum stecken Blitzpfeile | 2 in der Hand: 13 / 2 E ≈ Median. Sparks verfallen am Zugende [N] → Block-Karte zuerst spielen, dann Sparks |
| `sw_lingeringclouds` | **Lingering Clouds** | T | Block 2, Self only | Gain 9 Block. Gain 2 Thundercloud. Your Thundercloud does not disperse at the end of this turn. | 12 Block | 14 / 18 Block, 3 Thundercloud | Prot, Flow, Nimb | Wolke verfängt sich an einem im Fels steckenden Pfeil | Wolke schlägt zweimal (nächster Zug) ⚠ ▲ bei großer Wolke (Deckel 100). Status `swLinger` (1 Zug, Symbol) |
| `sw_rollingthunder` | **Rolling Thunder** | M/T | Attack 2, Enemy | Deal 6 damage.<br>`cnd` Spend all Momentum: gain 2 Thundercloud per Momentum. | **3 per Momentum** [N] | 9 dmg / 9 dmg, 3 per Momentum | Val×2, Light×2, Vamp, Gale, Surge, Nimb | Donnerwalze rollt über einen Hügel und reißt Pfeile mit | 5 Momentum → 10 Wolke ≈ 15 ▲, Upgrade 15 Wolke ≈ 22 ⚠ ▲ (Deckel 100 greift nicht mehr) |
| `sw_livecurrent` | **Live Current** | S/D | Skill 0, Self only | Draw 1 card.<br>`cnd` If you played 2+ Spark Arrows this turn: gain 1 Energy. | Draw 2 | Draw 2 / 3 | Know, Flow, Nimb | Strom läuft durch einen Pfeilschaft in eine Energiekugel | Energie des S-Builds, 0 Kosten zählt fürs Passiv ▲ |
| `sw_hummingquiver` | **Humming Quiver** | S | Attack 1, Random | Deal 4 damage to a random enemy for every Spark Arrow in your hand (at least once). They stay in your hand. | 5 per hit | 6 / 8 per hit | Val, Light, Vamp, Cuts, Flow, Nimb | Summender Köcher mit Resonanzlinien | 3 in der Hand: 12 / 1 E ▲; Gegenpol zu „spielen“, vor den Sparks spielen |
| `sw_stormrhythm` | **Storm Rhythm** | M/T | Power 2 | Until the end of the fight: Whenever you gain Momentum, gain 1 Thundercloud. | Costs 1 | gain 2 | Inf | Trommel aus Wolken, zwei Pfeile als Schlegel | ≈ 2–3 Wolke/Zug bei Typwechseln. `swRhythm`, addiert |

### Epic (11)
| Key | Name | Build | Typ / Kosten / Ziel | Text (EN) | Upgrade | Foil | Gems | Bild | Balance |
|---|---|---|---|---|---|---|---|---|---|
| `sw_arcflood` | **Arc Flood** | S | Skill **1** [N], Self only | Play all Spark Arrows in your hand. They deal **+3 damage** [N]. | +5 damage | +5 / +8 | Know, Flow, Nimb | Flut aus Blitzpfeilen bricht aus einem umgekippten Köcher | 3 Sparks: 24 für 1 E ▲ Epic; zählt alle als gespielt (Zähler!) – Zündkarte |
| `sw_skybreaker` | **Skybreaker** | T | Attack 3, Enemy | Deal 6 damage. Spend all Thundercloud: **+4 damage** [N] per Thundercloud spent. | **+5 per Thundercloud** [N] | 9 +4 / 9 +5 (Pro-Wolke-Wert nicht durch Foil erhöht) | Val×2, Light×2, Vamp, Gale, Flow, Surge | Riesiger Pfeil spaltet eine Gewitterwolke von unten | 10 Wolke: 46 statt ≈20 Zufall ▲. ⚠ Deckel 100: bei 50 Wolke 206 → Vorschlag „Spend up to 15 Thundercloud“ (max 66 / 81) |
| `sw_highvoltage` | **High Voltage** | T | Power 2 | Until the end of the fight: Your Thundercloud bolts deal +1 damage. | **+2 damage** [N] | +2 / +3 | Inf | Pfeil steckt in einem Hochspannungsmast, Blitze springen über | Bei 8 Bolts +8/Zug ▲, Upgrade +16. ⚠ mit großer Wolke (20 Bolts: +40/Zug) |
| `sw_galvanicflurry` | **Galvanic Flurry** | S | Attack 2, Enemy | Deal 3 damage 3 times. Counts as 3 cards for Chain Lightning. | 4 per hit | 5 / 6 per hit | Val, Light, Vamp, Cuts, Gale, Flow, Nimb | Wirbel aus drei Blitzpfeilen kreist um eine Bogensehne | 9 + sicherer Spark ≈ 14 / 2 E ▲. Passiv-Beschleuniger (zählt nur für Chain Lightning) |
| `sw_cloudsurge` | **Cloud Surge** | T | Skill 1, Self only | Double your Thundercloud. [N] | **Costs 0** [N] | Gain 2 Thundercloud, then double your Thundercloud. (F/FU) | Know, Flow, Nimb | Zwei Wolkentürme quellen übereinander, ein Pfeil schießt mitten hindurch | ⚠ ohne Max der Multiplikator aller Wolken-Ausreißer (s. Abschnitt 0). Ohne Halten ≈ +10–15 Wolke ▲ |
| `sw_staticward` | **Static Ward** | S | Block 2, ALL heroes | ALL heroes gain 3 Block for every Spark Arrow you played this turn (at least 6). | 4 per Spark | 5 / 6 per Spark, Minimum 6 bleibt | Prot, Flow, Nimb | Schutzgitter aus gekreuzten Blitzpfeilen über vier Köpfen | 3 Sparks: 9 je Held; zu viert ⚠ ▲ |
| `sw_cloudfortress` | **Cloud Fortress** | T | Block 2, Any hero | Gain Block equal to twice your Thundercloud (at least 8). ⚠ Vorschlag: „(at least 8, max 30)“ | at least 12 | 3× Thundercloud / at least 12 (Deckel bleibt) | Prot, Flow, Nimb | Burg aus Wolken, die Zinnen sind Pfeilspitzen | 10 Wolke = 20 Block ▲. ⚠ Deckel 100: 50 Wolke = 100 Block → max 30 vorgeschlagen |
| `sw_lightningspeed` | **Lightning Speed** | D/S | Skill 0, Self only | Gain 2 Energy. Add 1 Spark Arrow to your hand.<br>Vanish | Also: draw 1 card. | 2 Spark Arrows | Know, Flow, Nimb | Schütze als heller Blitzstreifen, Bogen in der Hand | Einmal-Energie, Median Epic |
| `sw_hurricanevolley` | **Hurricane Volley** | M/S | Attack 3, ALL enemies | Area Attack. Deal 3 damage 3 times.<br>`cnd` Spend 3 Momentum: add 3 Spark Arrows to your hand. | 4 per hit | 5 / 6 per hit | Val, Light, Cuts, Flow, Surge, Nimb | Trichter eines Hurrikans aus kreisenden Pfeilen | 9 an alle + 15 ≈ Median Epic |
| `sw_lightningspear` | **Lightning Spear** | M | Attack 2, Enemy | Deal 12 damage. Apply 3 Lightning Rod. | 16 damage | 18 / 24 dmg, 5 Lightning Rod | Val×2, Light×2, Vamp, Gale, Flow, Surge, Nimb | Überlanger Ballistenpfeil aus reinem Blitz | 6/E + Zielsteuerung ≈ Median |
| `sw_capacitor` | **Capacitor** | S/D | Power 2 | Until the end of the fight: When you play your 2nd Spark Arrow each turn, gain 1 Energy. | Costs 1 | gain 2 Energy ⚠ | Inf | Glaskolben-Kondensator, ein Pfeil steckt als Elektrode darin | +1 E/Zug bei Erfüllung ▲. `swCap`, Energie addiert je Kopie |

### Legendary (9) – jede für einen anderen Build oder Spielstil
| Key | Name | Spielweise | Typ / Kosten / Ziel | Text (EN) | Upgrade | Foil | Gems | Bild | Balance |
|---|---|---|---|---|---|---|---|---|---|
| `sw_endlessstorm` | **Endless Storm** | S-Motor | Power 3 | Until the end of the fight: Chain Lightning triggers on every 2nd card. | Costs 2 | Also: Spark Arrows deal +1 damage. | Inf | Endlose Blitzkette als Ouroboros: Pfeil beißt in die eigene Befiederung | +50 % Sparks. Zweite Kopie: 2 Sparks pro Auslösung. Hand-voll-Regel [N] gilt auch hier (Zähler 2/2 wartet) |
| `sw_perfectstorm` | **Perfect Storm** | T-Motor | Power 3 | Until the end of the fight: Your Thundercloud no longer disperses. At the end of your turn it strikes, then keeps half. ⚠ Vorschlag: „keeps half (max 20)“ | Costs 2 | keeps 75% | Inf | Auge eines Hurrikans von oben, ein Pfeil steckt genau im Zentrum | Steady State ≈ 2× Einkommen (≈ 20–30). ⚠ Deckel 100 + Cloud Surge: wächst jeden Zug weiter → max 20 behalten vorgeschlagen. Weitere Kopie +25 % (max 100 %) |
| `sw_livinglightning` | **Living Lightning** (neu [N]) | Pfeil-Motor (Draw + Hand) | Power 3 | Until the end of the fight: Whenever you play 2 Spark Arrows, draw 1 card. Your Spark Arrows no longer fade at the end of your turn. | Costs 2 | Also: gain 1 Thundercloud whenever you play a Spark Arrow. | Inf | Lebendiger grüner Blitz in Gestalt eines Falken, Pfeile als Schwungfedern | Sparks werden zu Gratis-Cantrips (3 Sparks/Zug = 3 Karten) und können für Stormcoat/Humming Quiver/Arc Flood gesammelt werden ▲ Legendary. Abgrenzung: Endless Storm = mehr Sparks, Shared Sky = Sparks fürs Team, Ion Tips = Schaden; Living Lightning = Sparks ziehen Karten und bleiben. Keine Endlosschleife (Sparks liegen nie im Deck, Handgrenze 10). Weitere Kopie: +1 Thundercloud pro Spark (Regel 10) |
| `sw_skyfall` | **Skyfall** | T-Finisher | Attack **3** [N], ALL enemies | Area Attack. Deal 6 damage. Your Thundercloud strikes twice now. Then it disperses. ⚠ Vorschlag: „strikes twice now (max 20 bolts each)“<br>Vanish | 9 damage | 9 / 14 | Val, Light, Flow, Nimb | Himmel reißt auf, eine Säule aus Blitzpfeilen fällt herab | 10 Wolke: 24 + 40 Zufall für 3 E ▲ Legendary. ⚠ Deckel 100: 50 Wolke = 200 → max 20 Bolts je Schlag |
| `sw_lightningrider` | **Lightning Rider** | Momentum-Hybrid | Skill 1, Self only | Spend all Momentum: add 1 Spark Arrow to your hand and gain 1 Thundercloud per Momentum.<br>Vanish | Costs 0 | 2 Thundercloud per Momentum | Know, Nimb | Reiter auf einem Blitzstrahl, Bogen voll gespannt | 8 Momentum = 8 Sparks + 8 Wolke ⚠; überzählige Sparks bei voller Hand s. Fragen |
| `sw_sharedsky` | **Shared Sky** | Koop | Power 3 | Until the end of the fight: At the start of your turn, every hero adds 1 Spark Arrow to their hand. | Costs 2 | You get 1 more. | Inf | Vier Blitzpfeile aus einer Wolke fliegen auf vier Helden zu | Solo ▽ (1 Spark/Zug), zu viert 20 Schaden/Zug ▲. Sparks der Mitspieler zählen nicht für seine Zähler |
| `sw_stormbrand` | **Stormcaller's Brand** | Boss/Einzelziel | Skill 1, Enemy | Apply 2 Branded.<br>Vanish | 3 Branded | 3 / 5 | Know, Flow, Nimb | Glühendes Brandzeichen in Form eines Blitzpfeils auf einem Hornpanzer | Lenkt beide Builds dauerhaft aufs Ziel; 3 Sparks + 8 Bolts × 2 = +22/Zug ▲. Text bleibt kurz, Tooltip Branded erklärt (1.4) |
| `sw_eyehurricane` | **Eye of the Hurricane** | Tank-Sturm | Block 2, Self only | Gain 14 Block. Until your next turn, whenever an enemy attacks you, gain 2 Thundercloud. | 18 Block | 21 / 27 Block, 3 Thundercloud | Prot, Flow, Nimb | Schütze kniet ruhig im Auge eines Wirbels, Pfeil angelegt | Mit Taunt der Mitspieler stark. Status `swEye` (bis nächster Zug, addiert) |
| `sw_grandarc` | **Grand Arc** | Combo-Kette | Attack 2, Enemy | Deal 2 damage. Repeat once for every card you played this turn (max 12). | 3 damage | 3 / 5 (Deckel bleibt) | Val, Light, Vamp, Cuts, Gale, Flow, Nimb | Riesiger Blitz-Halbbogen über dem ganzen Bild, kleine Pfeile reiten darauf | Spark Arrows zählen. 8 Karten: 18 / 27 (U); FU bis 65, Value pro Treffer ⚠ |

---
## 4. Redundanz-Tabelle (Karte → Rolle)

| Karte | Rolle |
|---|---|
| Crackle Shot | Spark-Generator als billiger Angriff |
| Chain Volley | Mehrfachtreffer, kleiner Spark-Lohn |
| Rapid Fire | Lohn pro **Attack** im Zug |
| Spark Screen | Spark-Generator als Block |
| Nock Sparks | reiner Spark-Generator (Skill) |
| Gathering Clouds | Wolke + Momentum (Skill) |
| Rain Shield | Block + Wolke |
| Downdraft | Wolke aus Treffern |
| Gust | 0-Kosten-Durchlauf (Passiv-Zähler) |
| Crack of Thunder | Area, Wolken-Schwelle |
| Weathered Stance | Block pro **Karte** im Zug |
| Gale Shot | Momentum-Ventil → Spark |
| Static Barrage | Zufalls-Mehrfachtreffer, 2-Spark-Schwelle |
| Supercharge | Spark-Verstärkung für einen Zug |
| Grounding Spike | Lightning Rod + Draw |
| Stormwall | Team-Block + Wolke |
| Forked Lightning | Schaden pro Wolke, ohne Verbrauch |
| Siphon Storm | Wolke → Energie + Karte |
| Quickening | Draw + Spark |
| Charged Air | Brücke S→T (Sparks gespielt → Wolke) |
| Echo Bolt | Treffer pro **Spark** im Zug |
| Gale Force | Area + Momentum-Spender |
| Splitting Arrow | Mehrfachtreffer + Spark (2 E) |
| Crackling Aura | Block pro Spark (Power) |
| Call Lightning | Wolke sofort auslösen |
| Brewing Tempest | Wolken-Motor (Skill/Block) |
| Cloudburst | Area → Wolke pro Ziel |
| Ion Tips | Spark-Schaden dauerhaft |
| Static Burst | Area pro Spark |
| Pressure Drop | Wolke pro Skill/Block im Zug |
| Stormcoat | Block pro Spark **in der Hand** |
| Lingering Clouds | Wolke einen Zug halten |
| Rolling Thunder | Momentum → Wolke |
| Live Current | Energie des S-Builds |
| Humming Quiver | Schaden pro Spark **in der Hand** |
| Storm Rhythm | Momentum → Wolke (Power) |
| Arc Flood | alle Sparks auf einmal |
| Skybreaker | Wolke → Einzelziel-Finisher |
| High Voltage | Bolt-Schaden dauerhaft |
| Galvanic Flurry | Passiv-Beschleuniger |
| Cloud Surge | Wolke verdoppeln |
| Static Ward | Team-Block pro Spark |
| Cloud Fortress | Block aus Wolke |
| Lightning Speed | Einmal-Energie |
| Hurricane Volley | Area + Momentum → 3 Sparks |
| Lightning Spear | Einzelziel + Lightning Rod |
| Capacitor | Energie pro Zug (Power) |
| Endless Storm | Passiv schneller (L) |
| Perfect Storm | Wolke bleibt (L) |
| Living Lightning | Sparks ziehen Karten und bleiben über Züge (L) |
| Skyfall | Area-Finisher Wolke (L) |
| Lightning Rider | Momentum → Sparks + Wolke (L) |
| Shared Sky | Koop-Sparks (L) |
| Stormcaller's Brand | Dauer-Zielsteuerung (L) |
| Eye of the Hurricane | Wolke aus erlittenen Angriffen (L) |
| Grand Arc | Treffer pro **Karte** im Zug (L) |

**Bewusste Staffelungen:** Zähler-Karten nutzen absichtlich verschiedene Zähler: Rapid Fire (Attacks), Echo Bolt/Static Burst (Sparks), Weathered Stance/Grand Arc (alle Karten), Stormcoat/Humming Quiver (Sparks in der Hand; mit Living Lightning auch über Züge sammelbar). Spark-Verstärker: Supercharge (1 Zug, U) ↔ Ion Tips (dauerhaft, R) ↔ Arc Flood (Sofort-Burst, E). Spark-Legendaries: Endless Storm (mehr Sparks) ↔ Shared Sky (Team) ↔ Living Lightning (Sparks = Draw + Halten). Momentum-Brücken je Build: Gale Shot/Hurricane Volley (→ Sparks), Rolling Thunder/Storm Rhythm (→ Wolke), Lightning Rider (beides, L). Zielsteuerung: Grounding Spike (Skill, kurz) ↔ Lightning Spear (Angriff) ↔ Stormcaller's Brand (dauerhaft, L).

---
## 5. Startdeck (10, Format `ev2/c30/starters.js`)
```js
['ranger', 'stormweaver', ['sw_crackleshot','sw_crackleshot','sw_chainvolley','sw_galeshot','sw_gust','sw_gatheringclouds','sw_sparkscreen','sw_rainshield','ar_crouch','ar_crouch']],
```
4 Attacks, 2 Skills, 4 Blocks. Zeigt: Spark-Erzeugung (Crackle Shot, Spark Screen, Passiv), Spark-Lohn (Chain Volley), Momentum (Typwechsel, Gathering Clouds, Gale Shot gibt es für einen Spark aus), Thundercloud als Vorschau (Gathering Clouds, Rain Shield). `ar_crouch` aus `archer_rework.md` (ersetzt `sidestep`). Ersetzt das Übergangs-Startdeck aus archer_rework D.

---
## 6. Neue Status für `into-the-abyss/buffs-mehrfach.md` (Regel 10)
| Status | Typ | Mehrfach |
|---|---|---|
| Thundercloud `swCloud` | Buff (Ressource) | addiert, **max 100** |
| Lightning Rod `swRod` | Debuff, Dauer | Züge addieren |
| Branded `swBrand` | Debuff, Kampf | Bonus-Schaden addiert |
| Supercharge `swSuper` | Buff, 1 Zug | +Schaden addiert |
| Crackling Aura `swAura` | Power | Block addiert |
| Brewing Tempest `swBrew` | Power | Wolke je Skill/Block addiert |
| Ion Tips `swIon` | Power | Spark-Schaden addiert |
| Storm Rhythm `swRhythm` | Power | Wolke je Momentum addiert |
| High Voltage `swVolt` | Power | Bolt-Schaden addiert |
| Capacitor `swCap` | Power | Energie addiert (Auslöser bleibt der 2. Spark) |
| Lingering Clouds `swLinger` | Buff, 1 Zug | Regel; Karte gibt zusätzlich immer Wolke |
| Eye of the Hurricane `swEye` | Buff, bis nächster Zug | Wolke je Angriff addiert |
| Endless Storm `swEndless` | Power | 1. Kopie: jede 2. Karte; jede weitere: +1 Spark pro Auslösung |
| Perfect Storm `swPerfect` | Power | 50 % behalten, jede weitere +25 % (max 100 %) |
| Living Lightning `swLiving` | Power | Draw 1 je 2 gespielte Sparks (Zähler über den Kampf) + Sparks bleiben (Regel, nicht stapelbar); jede weitere Kopie: +1 Thundercloud pro gespieltem Spark (Foil-Kopie zählt als 1 Thundercloud) |
| Shared Sky `swShared` | Power | Sparks pro Held addiert |
| Chain-Zähler `swChain` | Anzeige (kein Buff) | – |

---
## Notiz für den Umsetzer
- Löschung und Übergangs-Hooks laut `archer_rework.md` (A, D). Alte Stormweaver-Status (`c3static`, `c3cond`, `c3lord`, `c3ball`) entfallen; Chain-Lightning-Hook auf neue Regel umbauen (Sparks nicht zählen, `swEndless` lesen).
- **Hand voll (Nutzer 03.12.):** Chain Lightning erzeugt bei `hand.length >= MAX_HAND` keinen Arrow, setzt ein Flag „wartet“ (Symbol `swChain` zeigt 3/3 bzw. 2/2 bei Endless Storm). Nach jeder gespielten Karte: wenn Flag gesetzt und Platz frei → Arrow erzeugen, Zähler auf 0. Flag am Zugende löschen.
- **Fading (Nutzer 03.12.):** Am Zugende (vor dem Ablegen der Hand) alle `sparkarrow` in der Hand entfernen (Vanish-Animation, nicht auf Ablage/Deck). Ausnahme: Living Lightning aktiv (`swLiving`) → Sparks bleiben in der Hand (wie Retain). Hover-Keyword `Fading` anlegen (Name s. Fragen).
- **Thundercloud-Entladung schnell (Nutzer 03.12.):** keine Wartezeit vor/zwischen den Bolts; ganzer Schwall ≤ ~0,6 s, auch bei 100 Bolts (bündeln, Schaden pro Ziel zusammenfassen). Deckel `swCloud` = 100.
- Zähler pro Zug am Helden führen: gespielte Karten, Attacks, Spark Arrows, Skills/Blocks (für Rapid Fire, Weathered Stance, Pressure Drop, Grand Arc …); Werte live auf der Karte anzeigen.
- Thundercloud-Entladung am Zugende **vor** den Gegnern; Lightning Rod/Branded haben Vorrang vor Zufall. Bolts sind Treffer des Stormweavers (Weak/Vulnerable gelten), aber keine Attack (kein Momentum, keine Edelsteine außer High Voltage).
- Neuer Edelstein Nimbus (1.5), Value auf Cloud/Spark-Skills sperren.
- Die ⚠-Deckel aus Abschnitt 0 erst nach Nutzer-OK einbauen.
- Checkliste Subklasse (Nutzer erinnern!): 55 neue Kartenbilder (Archer-Motive laut Bildspalte, alle verschieden; Platzhalter in `/tmp/sw/mk.py`), Spark-Arrow-Bild neu (Blitz-Pfeil), Startdeck, Passivtext + `SPEC_PASSIVE_ICON`, Hover-Keywords (inkl. Fading), Status + Glossar, `DBF_FX`/`DBF_COL`/Klang für Lightning Rod und Branded, Wolken-Entladungs-Animation (schnell), Spec-Gems, Soulforger-Gift `giftgale` (Text ohne Mark prüfen), `BUDDY_CLASS`, Sim-Bot (Sparks im selben Zug spielen, Stormcoat/Humming Quiver vorher, Wolke vor Call Lightning/Skybreaker aufbauen), Balance-Sim solo und zu viert, alle 4 Varianten testen (Regel 8).
- Vorschau-Render: `/tmp/sw/render.py` + `/tmp/sw/mk.py`, alle Karten `/tmp/sw/renderall.py` + `/tmp/sw/mkall.py` → `/tmp/stormweaver_{common,uncommon,rare,epic,legendary}.png` (private Kopie, nicht ins Repo).

## Offene Fragen
1. **⚠ Wolken-Deckel** (Abschnitt 0): Skybreaker „up to 15“, Cloud Fortress „max 30“, Perfect Storm „keeps half (max 20)“, Skyfall „max 20 bolts each“ übernehmen? Oder stattdessen nur Cloud Surge „Once per turn“?
2. **Keyword-Name** für „verfällt am Zugende“: „Fading“ (Vorschlag) oder anders? („Fleeting“ ist bei Gems belegt.)
3. **Hand voll bei anderen Karten** (Crackle Shot, Nock Sparks, Lightning Rider, Hurricane Volley): überzählige Sparks einfach verloren (Vorschlag, wie bei anderen erzeugten Karten) oder auch warten wie beim Passiv?
4. **Wartender Chain-Arrow**: Die Karte, die den Platz frei macht, zählt sie schon als 1/3 für die nächste Kette? Vorschlag: ja.
5. **Living Lightning neu** ok? (Draw pro Spark + Sparks bleiben über Züge.) Alternative falls zu stark: nur „draw 1 card“ für die ersten 3 Sparks pro Zug.
6. Forked Lightning (+20) und High Voltage-Upgrade (+2) sind mit großer Wolke deutlich über Median – nach Sim nachjustieren?
