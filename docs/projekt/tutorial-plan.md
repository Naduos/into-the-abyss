# Tutorial – Plan (Stand 19.12.2026: Ebene 1 (mit Belohnung, Gem und Kampf 2), 2 und 3 gebaut, alles hinter dem Schalter `TUT_ENABLED`/`window.TUT_FORCE`) – Kopie aus dem claude.ai-Projekt, 19.12.

Drei Ebenen: **1** geführter erster Kampf (~3 Min), **2** Tipps beim ersten Auftreten, **3** Subklassen-Intro beim ersten Spiel einer Subklasse.
Alle Mechanik-Angaben sind im Build vom 13.12. nachgeschlagen (`SPECS`, `GLOSS_STATUS`, Kartendaten, Gegnerdaten, `ROOM_TYPES`, `RARITY`). Was noch geprüft werden muss, ist mit **(prüfen)** markiert.
Spieltexte EN wörtlich. Gelbe Hover-Begriffe werden nicht erklärt, nur genannt (Darstellung über die vorhandene `KW_TERMS`-Hervorhebung). Keine „ · “.

## 1. Einstieg

- **Hauptmenü „How to play“** (`#tiTut`, heute `showTutorial()` = Textpanel mit Tabs `TPL_TUT`): öffnet künftig eine kleine Auswahl mit zwei Comic-Knöpfen: **„Play the tutorial“** (gelb, startet Ebene 1) und **„Read the manual“** (indigo, bisheriges Panel). Das Panel bleibt als Nachschlagewerk.
- **Allererster Spielstart:** Beim ersten `showTitle()` ohne `tutAsked` und ohne Spuren früherer Läufe (`abyssLog`, `abyssRunSave`, `dc-seen` leer) erscheint ein Dialog:
  Titel „Play the tutorial?“, Text „New to the Abyss? One short guided fight shows you the basics. It takes about 3 minutes.“, Knöpfe „Play tutorial“ / „No thanks“, Fußzeile „You can start it anytime from How to play.“
  Bestandsspieler werden nicht gefragt. `tutAsked` wird in beiden Fällen gesetzt.
- Ebene 1 nur im Solo-Modus. Im Koop-Menü (Host/Join) gibt es keinen Tutorial-Start.

## 2. Ebene 1 – geführter erster Kampf

### 2.1 Aufstellung (fest, unabhängig von Seed/Schwierigkeit)

| | Wert |
|---|---|
| Held | **Barbarian** (Subklasse Barbarian, Klasse knight), 70/70 HP, 5 Energy |
| Biom | **The Raging Woods** (`forest`), Hintergrund und Musik wie im Spiel, **kein Affix** |
| Vorne | **Dewdrop Lily** (`dewlily`, Healer), HP fest **9** (im Spiel 13–16) |
| Hinten | **Reed Archer** (`reedarcher`, Archer), HP fest **24** (im Spiel 14–18, für 2 Runden angehoben) |
| Schwierigkeit | Normal; `easyF`, Gruppenschaden (`GROUP_DMG`), Party-HP-Faktor und Schwierigkeitsmods für diesen Kampf aus: alle Zahlen exakt wie unten |

**Feste Absichten** (Skript ersetzt `e.ai`):

| Runde | Dewdrop Lily | Reed Archer |
|---|---|---|
| 1 | Petal Slap, 6 damage | Aimed Shot, 12 damage |
| 2 | – (tot) | Steady Aim (Buff: +2 Strength, 4 Block) |
| 3+ (nur Fehlerfall) | – | Aimed Shot, 12 (+2 Strength = 14) |

**Feste Ziehreihenfolge** (Startdeck des Barbarian, genau 10 Karten = 2 Hände):
- Hand Runde 1: Axe Cleave, Savage Roar, Deep Wound, Brace Yourself, Axe Cleave
- Hand Runde 2: Reckless Swing, Axe Cleave, Blood Feast, Blood Rush, Brace Yourself

Kartenwerte (Build 13.12.): Axe Cleave 1E Front Attack 9; Savage Roar 1E, Gegner −2 auf nächsten Angriff (Shaken), nächster eigener Angriff +3; Deep Wound 1E Front Attack 7 + 4 Bleed; Brace Yourself 2E 10 Block; Reckless Swing 1E Front Attack 14, verliert 4 HP; Blood Feast 1E Heal 5; Blood Rush 1E −5 HP, +1 Energy.

**Rechnung Runde 1:** Axe Cleave tötet die Lily (9 = 9 HP, Totenkopf in der Vorschau). Savage Roar: Archer-Schuss 12 → 10, Deep Wound 7+3 = 10 → Archer 24 → 14, 4 Bleed. Brace Yourself 10 Block → Vorschau am Helden 0. Energie 1+1+1+2 = 5. Eine Axe Cleave bleibt übrig (zeigt: Restkarten werden abgelegt).
**Runde 2:** Bleed tickt 4 → Archer 10 HP (prüfen: Tick-Zeitpunkt bei Gegnern; falls erst später, hat er 14 – Reckless Swing 14 tötet in beiden Fällen). Axe Cleave (9) zeigt keinen Totenkopf, Reckless Swing schon → Spieler lernt, die Vorschau zu lesen. Der Held kann im Tutorial nicht sterben (HP-Untergrenze 1, nur Sicherheitsnetz).

### 2.2 Schritte

Spalten: **Auslöser** = wann die Blase erscheint (immer erst, wenn `busy()` false ist und Animationen fertig sind). **Fokus** = hervorgehoben, alles andere abgedunkelt/gesperrt. **Weiter** = Bedingung für den nächsten Schritt.

| # | Auslöser | Blase (EN, wörtlich) | Fokus / gesperrt | Weiter |
|---|---|---|---|---|
| 0 | Kampf aufgebaut, vor Runde 1 | „Welcome to the Abyss! Let's learn the basics in one short fight.“ | Mitte, alles gesperrt | Knopf „Let's go“ |
| 1 | nach 0 | „This is your Barbarian. If his HP drops to 0, he falls.“ | Held + HP-Leiste | Knopf „Next“ |
| 2 | nach 1 | „You get 5 Energy every turn. The blue number on a card is its Energy cost.“ | Energie-Kugeln (`.energy .orbs`) + Kostenkreis der 1. Karte | Knopf „Next“ |
| 3 | nach 2 | „Drag Axe Cleave up into the fight. It's a Front Attack, so it hits the enemy in front.“ | 1. Axe Cleave leuchtet, Ziehpfeil Karte → Lily; andere Karten, End Turn, Space gesperrt | Karte wird gezogen (`DRAG.active`) |
| 3b | während des Ziehens, Vorschau steht | „See the skull? This hit defeats the Lily. Let go!“ | Vorschau-Chip über der Lily (`.dmgprev.lethal`) | Lily tot |
| 4 | Lily tot | „Defeated! A defeated enemy never makes its move.“ | leerer Platz der Lily | Knopf „Next“ (nach 1 s) |
| 5 | nach 4 | „Enemies show their next move above their heads. The Archer will shoot you for 12. Hover the icon for details.“ | Absicht des Archers (`.intent`) | Maus über der Absicht (Tooltip offen), Ersatz: Knopf „Next“ nach 6 s |
| 6 | nach 5 | „Play Savage Roar to weaken that shot.“ | Savage Roar, Rest gesperrt | Karte gespielt |
| 7 | Savage Roar gespielt | „Now Deep Wound. Savage Roar makes it hit harder.“ | Deep Wound | Karte gespielt |
| 8 | Deep Wound gespielt | „Icons under the HP bars are buffs and debuffs. Hover one to see what it does.“ | Statusreihe des Archers (Shaken, Bleed) | Maus über einem Statussymbol, Ersatz „Next“ nach 6 s |
| 9 | nach 8 | „This number shows the damage coming at you: 10. Play Brace Yourself to block it.“ | Eingangsschaden am Helden (`.incoming`) + Brace Yourself | Karte gespielt |
| 10 | Block steht, Vorschau 0 | „Fully blocked! If a hit would defeat a hero, a skull shows up here.“ | Vorschau am Helden | Knopf „Next“ |
| 11 | nach 10 | „No Energy left. Press End Turn or Space. Unplayed cards are discarded, unused Energy is saved.“ | End Turn (`#endTurn`) | Aktion `end` |
| 12 | Gegnerzug läuft | keine Blase, Spieler schaut zu | alles gesperrt | Runde 2 beginnt |
| 13 | Runde 2, Hand gezogen | „New turn, new hand. This icon means the Archer buffs itself instead of attacking.“ | Absicht (Buff) | Knopf „Next“ |
| 14 | nach 13 | „Finish it! Drag cards toward the Archer and look for the skull.“ | ganze Hand frei, End Turn frei | Archer tot |
| 15 | Sieg | „Victory! That's every fight in a nutshell: read the moves, spend Energy, block what hurts.“ | Mitte | Knopf „Finish“ → Abschluss |

Fortschrittsanzeige im Schild der Blase: „Tutorial 3/12“ (nur zählende Schritte).

### 2.3 Fehlerfälle

- **Falsche Karte** (Schritte 3–9): gesperrte Karten sind grau, Klick/Drag startet nicht; Tastenkürzel 1–0 werden im Gate verworfen. Versucht der Spieler es trotzdem, wackelt die richtige Karte kurz und die Blase zeigt einmalig zusätzlich „Try the glowing card first.“
- **Drag abgebrochen** (Rechtsklick, Esc, Loslassen außerhalb): nichts passiert, Schritt bleibt.
- **End Turn zu früh:** Knopf und Space bis Schritt 11 gesperrt. In Schritt 14 erlaubt: endet der Zug ohne Kill, kommt Runde 3 (Aimed Shot 14) mit „Almost! The Archer is still standing. Finish it this turn.“ Ab dann frei spielen, gleiche Weiter-Bedingung.
- **Leerlauf:** 20 s ohne Aktion in einem Aktionsschritt → Zielkarte pulsiert stärker, Pfeil erscheint erneut. In Schritt 14 wird nach 20 s Reckless Swing hervorgehoben.
- **Esc-Menü** bleibt erreichbar; dort ist „Quit run“ ersetzt durch „Leave tutorial“.
- **Fenstergröße/Scroll:** Blase und Aussparung werden bei `resize` und nach jedem `refreshUI` neu ausgerichtet.
- **Neuladen mitten im Tutorial:** kein Speicherstand, Spiel startet im Hauptmenü, `tutDone` bleibt false.

**Überspringen:** Comic-Knopf „Skip tutorial“ (indigo) oben rechts unter der HUD-Leiste, immer sichtbar. Rückfrage „Skip the tutorial? You can replay it anytime from How to play.“ → „Skip“ / „Keep playing“. Überspringen setzt `tutDone`.

### 2.3b Erweiterung 19.12.: Belohnung, Gem und zweiter Kampf (gebaut in `tutorial.js`)

Nach dem Sieg in Kampf 1 läuft der echte Belohnungsablauf (`victory` → `showReward` → `showGemScreen`) mit festen Inhalten. Alle Schutzmaßnahmen (kein Run-Speicher, keine Achievements, kein `abyssLog`) bleiben aktiv. Schilder „Tutorial x/21“.

| # | Schritt | Blase (EN) | Weiter |
|---|---|---|---|
| 15 | Sieg | „Victory! That's every fight in a nutshell: read the moves, spend Energy, block what hurts. Now for your rewards.“ Knopf „Next“ | Knopf, startet die echte `victory`-Logik |
| 16 | Belohnung | „Pick a card for your deck. The label under each card shows its rarity: rarer cards are stronger. Skip and Reroll are locked this time.“ Ring um das Angebot | Karte gewählt |
| 17 | Gem | „You found a gem! Drag it onto a glowing card to socket it. The gem on an Attack adds damage.“ Ring um den neuen Gem, Pfeil zu Axe Cleave | Gem gesockelt (Rückfrage des Spiels läuft normal) |
| 18 | Sockel | „Each card has 1 gem slot per rarity step. Only a Campfire can take a gem out again.“ | Next |
| 19 | Verschmelzen | „Found 3 gems of the same rarity? Fuse them in this tab into 1 gem of the next rarity.“ Ring um den Tab | Next |
| 20 | Leave | „All set. Press Leave to head into the next fight.“ | Kampf 2 beginnt (Leave ist bis zum Sockeln gesperrt) |
| 21 | Kampf 2 | „Your turn now. No more hints. Good luck!“ Knopf „Let's go“ | danach keine Sperren, Ringe oder Pfeile mehr |

Feste Inhalte: Kartenangebot Wild Charge (common), Bone Crusher (uncommon), Carnage (rare), keine Foils, Skip, Reroll, Fuse und Remove gesperrt (Ring/Schloss, `deny()`); Gem = Damage Stufe 2 („Value“, +2 Damage, doppelt auf Einzeltreffern, Axe Cleave 9 → 13). Die Ebene-2-Tipps `reward`, `rarity`, `gem_first`, `socket`, `fuse` gelten danach als gesehen (`markSeen`). Der Skip-Knopf rutscht auf dem Gem-Bildschirm nach unten links (sonst über „Leave“).

**Kampf 2** (Biom forest, kein Affix, keine Wegwahl, Stand 20.12.): Oakshield Sapling vorn 55 HP (Zug 1 Branch Bash 16, danach Swipe 13), Reed Archer hinten 30 HP (Aimed Shot 16, Zug 2 Steady Aim, ab Zug 3 Aimed Shot 18). Front-Angriffe treffen zuerst den Sapling, der Archer ist erst nach dessen Tod erreichbar. Erste Hand: gewählte Karte, gesockelte Karte, dann Brace Yourself, Axe Cleave, Deep Wound; der Rest des Decks in fester Reihenfolge. HP-Untergrenze 1: die Spielfunktion `ferryRevive` wird im Tutorial so umgebogen, dass der Held bei 0 HP mit 1 HP stehen bleibt (kein stiller HP-Sprung mehr). Abschluss nach dem Sieg: Panel „Tutorial complete“ (2.4).
Messung (Bots über `dispatch`, Wild Charge / Bone Crusher / Carnage, Gem auf der gewählten Karte): „gut“ (je Zug einmal Brace Yourself, dann beste Angriffe) 3 Runden und mindestens 40 von 70 HP bei allen drei Karten. „Nur Angriff“ (nie blocken): 3 / 2 / 2 Runden, mindestens 34 HP. „Erste spielbare Karte“: Wild Charge 5 Runden bei nur 3 HP, Bone Crusher und Carnage 3 Runden, 34 HP. Gem auf Axe Cleave: gut 4 Runden (30 HP), nur Angriff 3 Runden (34 HP), alle drei Kartenwahlen gleich.
Test: `tests/tutorial_l1.py` (Umgebung `BOT=good|dumb`, `OUT=/tmp/tut2/`).

### 2.4 Abschluss

Nach Schritt 15 kein Belohnungsbildschirm, sondern ein kleines Panel: „Tutorial complete“, Text „You're ready for the Abyss. More tips will pop up the first time you meet something new.“ Knöpfe **„Start a run“** (gelb, öffnet die Solo-Heldenwahl) und **„Main menu“** (indigo). `tutDone = true`.
Belohnung: keine. Optional Achievement „First Steps“ – nur Vorschlag (offene Frage).

## 3. Ebene 2 – Tipps beim ersten Auftreten (gebaut: `ev2/c30/tips.js`, Test `tests/tutorial_tips.py`)

**Anzeige:** Form **C** = Tippkarte oben rechts unter der HUD (320 px, schiebt sich herein, Holzschild „Tip“, Knopf „Got it“, nicht modal, verschwindet nach 14 s). Form **A** = kleine Blase (300 px) am Element mit Spitze; sie verdeckt ihr Ziel nie. Gibt es keinen freien Platz neben dem Ziel, wird automatisch die Tippkarte genommen.
**Auslöser:** Alle 450 ms wird der Spielzustand/die Oberfläche geprüft (kein Wrapper um Spielfunktionen nötig, damit unabhängig von der Ladereihenfolge). Ein Tipp erscheint nur, wenn nichts animiert (`busy()` false, kein Banner, kein Ziehen), und wird beim Anzeigen als gesehen gespeichert. Verschwindet das Bezugselement, schließt sich die Blase.
**Limit:** höchstens 1 neuer Tipp pro Zug (im Kampf) bzw. pro Bildschirm (Belohnung, Lager, Shop …); weitere warten, bis ihre Bedingung wieder gilt. Nie bei `PREVIEW`, `FASTFWD`, `C3SV.resuming`, `window.__SIM`, im Tutorial selbst oder bei `OPT.tips` = 0.
**Speicherung:** `localStorage['dc-tips'] = {v:1, seen:[ids], tutAsked, tutDone, intro:[specIds]}`. Kein `dispatch`, nichts in `S`, nichts im Run-Speicher, kein Netz.
**Koop:** Jeder Rechner prüft die Auslöser selbst; Held-bezogene Tipps (Totenkopf, Energie, Handlimit, gefallen, Edelsteine, Umschalter) nur für eigene Helden (`mine`).
**Optionen:** `#mOpts` (Gruppe Gameplay, unter „Ask before ending turn“): Zeile „Tips“ (On/Off, `OPT.tips`, Standard On, in `dc-options`) und Zeile „Reset tips“ mit Knopf und Rückfrage „All tips and hero intros will show again.“ (leert `seen` und `intro`). Nur sichtbar, wenn der Schalter aktiv ist.

Gegenüber dem ersten Plan geänderte Texte (gegen die Spiellogik geprüft):
- `hand_limit`: Karten, die über das Limit gezogen würden, gehen nicht verloren, sie bleiben im Ziehstapel (`MAX_HAND`-Abbruch in `drawCards`). Neu: „You can only draw more after playing some.“
- `map`: Die Türen zeigen ihre Beschreibung immer, Hover ist nicht nötig. Neu: „Each door shows what waits behind it.“
- `reward`: Die Seltenheit steht als Text unter der Karte, nicht als Edelsteinfarbe. Neu: Skip gibt +1 Reroll Token, ein Token tauscht das Angebot. `rarity` verweist auf das Label unter der Karte.
- `socket`: Slots = Seltenheitsstufe (Common 1 bis Legendary 5). Edelsteine kommen nur am Lagerfeuer (Unsocket) wieder heraus.
- `campfire`: Die drei Optionen heißen Rest, Unsocket, Upgrade.
- `shop`: Gold gehört je Held (`h.gold`).
- `vote`: Mehrheit gewinnt, bei Gleichstand teils die Stimme des Hosts (`ev2VoteDone`).
- `boss_chain`: geprüft (`c3BossCapAt`: ein Treffer geht nie über die Kette hinaus).
- `unremovable`: Das Schloss ist nur sichtbar, solange eine Karte mit Buff-Bezug überfahren wird (`lockview`). Text sagt das.
- `taunt_enemy`: „until its next turn“ (Status `etaunt`).
- `coop_switch`: „The turn only ends when you press End Turn“ statt „all heroes act before the enemies“ (End-Turn-Rückfrage in multihero.js).
- `hero_fallen`: ergänzt „gets no rewards from this fight“.
- `hero_skull`: Totenkopf sitzt in der Schadensanzeige (`.incoming .dpk`), nicht über dem Helden. Text angepasst, ohne „he/him“.

| id | Auslöser (Zustand/Oberfläche) | Text EN | Form |
|---|---|---|---|
| atk_types | Hand mit Karte mit `atk` back, pierce, splash oder aoe | „Not every attack hits the front. Hover the yellow attack word on a card to see who it hits.“ | A an der Karte |
| formation | Kampf mit 2+ Helden | „Your heroes stand in a line. Enemy Back Attacks reach the hero at the back, so keep fragile heroes in mind.“ | C |
| taunt_enemy | lebender Gegner mit Status `etaunt` | „This enemy has Taunt. Your single-target attacks must hit it until its next turn.“ | A am Gegner |
| hero_skull | eigener Held mit Totenkopf in der Schadensanzeige | „A skull on the incoming damage means the hero would fall to those hits. Block, heal or defeat the attacker.“ | A am Schadensfeld |
| energy_saved | ab Runde 2 eigener Held mit mehr als 5 Energy | „Unused Energy carries over to the next turn, up to 10.“ | A an den Kugeln |
| hand_limit | eigene Hand mit 10 Karten | „Your hand is full at 10 cards. You can only draw more after playing some.“ | C |
| power_card | Power-Karte (Typ `buff`) in der Hand | „A Power card has a lasting effect: once played, it stays active for the whole fight.“ | A an der Karte |
| hero_fallen | eigener Held tot im Kampf | „A fallen hero gets no rewards from this fight, but is back for the next one. The other heroes fight on.“ | C |
| map | Wegwahl sichtbar | „Pick your next room. Each door shows what waits behind it.“ (Koop-Gast: „The host picks the room. Click a door to show where you want to go.“) | A an den Türen, sonst C |
| reward | Belohnung mit Kartenangebot | „Pick one card for your deck, or skip for +1 Reroll Token. A Reroll Token lets you swap the offered cards.“ | C |
| rarity | Angebot mit Rare oder besser | „The label under a card shows its rarity. Common, Uncommon, Rare, Epic, Legendary: higher rarity means stronger cards and more gem slots.“ | C |
| upgrade_foil | Angebot mit Foil-Karte | „Right-click any card to compare its upgraded and Foil versions. Foil cards are rare and stronger.“ | C |
| gem_first | Held hat einen Edelstein, Inventar-Knopf sichtbar | „You found a gem! Open the Inventory to socket it into a card.“ | A am Knopf `#invBtn` |
| socket | Sockel-Fenster (`#gemScreen`) offen | „A card has 1 gem slot per rarity step, up to 5 on Legendary. Gems stay in the card until you unsocket them at a Campfire.“ | C |
| fuse | 3 Edelsteine gleicher Stufe (`gxFuseGroups`) | „You can fuse 3 gems of the same rarity into 1 gem of the next rarity.“ | A am Inventar |
| prismatic | 3 Legendary-Gems oder erster Prismatic-Gem | „Three Legendary gems fuse into a Prismatic gem, the strongest kind. It also works in your deck while its card is in it.“ | C |
| campfire | Lagerfeuer-Ansicht (`.cpx`) | „Each hero picks one: rest to heal, upgrade a card or unsocket a gem.“ | C |
| shop | Shop-Ansicht (`.shopx`) | „Spend your Gold on cards and gems. Every hero has their own Gold.“ | C |
| event | Event-Ansicht (`.evx-ui`) | „Events are choices. Hover an option card to see what it does.“ | C |
| vote | Koop mit 2+ Spielern, Event-Abstimmung oder Biom-Ende-Wahl | „Everyone votes here. The option with the most votes wins once all votes are in.“ | C |
| elite | lebender Elite (kein Boss) | „An Elite! Every Elite has its own trick. Hover its icons and intents before you strike.“ | A am Gegner |
| unremovable | Statussymbol mit Klasse `locked` | „A lock means this effect is Unremovable. Hover a card that affects buffs to see the locks.“ | A am Symbol |
| boss_chain | Boss mit Kette an der HP-Leiste (`.bschain`) | „The chains on the boss HP bar are phase locks. One hit cannot push the boss past a chain, and breaking one starts a new phase.“ | A an der Kette |
| deeper | Biom-Ende-Wahl (`#dpGo`) | „You beat the biome! End the run with your victory, or go deeper into the next biome.“ | C |
| coop_switch | 2+ eigene Helden im Kampf | „Switch between your heroes with the buttons, Tab or Shift+1-4. The turn only ends when you press End Turn, so use every hero first.“ | A am Umschalter |
| coop_join | Koop-Gast im Kampf | „You control the heroes your host gave you. Everyone plays at the same time.“ | C |

## 4. Ebene 3 – Subklassen-Intro (gebaut, ebenfalls `tips.js`, Tabelle `INTRO`)

Auslöser: erste Heldenphase eines Kampfes mit einer eigenen Subklasse, deren id nicht in `intro` steht. Große Blase (420 px) am Helden (verdeckt ihn nicht), Titel = Passivname mit dem Passiv-Symbol (`passiveIconOf`), Knopf „Got it“, mehrere neue Subklassen nacheinander. Koop: nur eigene Helden. Es gibt 24 Intros (alle spielbaren Subklassen, auch die drei Soulbinder, die nicht mehr gesperrt sind); neue Subklassen brauchen einen Eintrag in `INTRO`, der Test `tests/tutorial_tips.py intros` meldet fehlende. Texte ohne „he/she/it“, Zahlen gegen die Passive im Build vom 19.12. geprüft.

| Subklasse (Klasse) | Titel | Text EN |
|---|---|---|
| Thornwarden (knight) | Holy Retribution | Every non-Attack card the Thornwarden plays gives 1 Block and 2 Thorns until the next turn. Play a few Skills and every enemy that hits the Thornwarden pays for it. |
| Barbarian (knight) | Bloodied Fury | The lower the Barbarian's HP, the harder the Attacks hit: +2 damage below 75% HP, +4 more below 50%, and every Attack Crits below 25% HP. The bonuses stack. Cards like Reckless Swing cost HP on purpose, Blood Feast heals it back. |
| Gladiator (knight) | Counterstrike | At the end of your turn, 33% of your Block turns into bonus damage for the first Attack of the next turn. End your turn with 12 Block and that first hit deals +3. |
| Elemental Mage (mage) | Elemental Instability | Every card has an element: Fire, Ice or Lightning. Play all 3 elements in one turn and the next elemental card this turn is played twice. Once per turn. (Die Form-Aussage „Kostenform zeigt das Element“ aus dem Plan ist im Passiv nicht belegt und entfällt.) |
| Druid (mage) | Spirits of the Wild | Each fight starts with a random Spirit. At the start of every round, and whenever you change Spirit, you get its free Spirit Card. The Wolf, for example, adds +5 damage against Weak enemies. |
| Celestial Mage (mage) | Wrath of the Fractured Halo | Trigger 3 healing effects in one turn to enter Wrath for the rest of the turn. In Wrath your heals hurt enemies instead, and your damage is +50%. |
| Thief (assassin) | Greed | The Thief deals +1 damage per hit for every 50 Gold owned, up to +10 at 500 Gold. Every coin you spend makes the Thief a little weaker. |
| Nightblade (assassin) | Shadow Kill | Whenever the Nightblade defeats an enemy, the Nightblade becomes Invisible: single-target enemy attacks deal no damage until the next turn, and the next Attack hits 50% harder. Every fight starts with the Nightblade Invisible. Chain your kills. |
| Plaguedoctor (assassin) | Contagion | When a poisoned enemy dies, its Poison spreads to the nearest enemy. Stack Poison high on one target and let it jump. Poison on the Plaguedoctor deals only 50% damage. |
| Deadeye (ranger) | Dead Center | Each Mark makes the enemy take +1% damage from every hit. Against enemies with 20 or more Marks, the Deadeye's Crit cards Crit. All Archers gain Momentum whenever they play a different card type than the previous card. (Die Traps-Aussage entfällt, im Passiv nicht belegt.) |
| Stormweaver (ranger) | Chain Lightning | Every 3rd card the Stormweaver plays in a turn adds a Spark Arrow to the hand. Spark Arrows don't count. Mix card types for Momentum, then fire the arrows. |
| Rift Architect (ranger) | Runecraft | Every card has a Rune slot. Rune Forge starts each fight in the hand: choose 1 of 3 Runes to change what a card does. Mix card types for Momentum. |
| Knockout Champion (brawler) | Counter Punch | Every hit the Knockout Champion takes gives 1 Fury, even a Poison, Burn or Bleed tick. At 10 Fury at the start or end of the turn, Counter Punch fires on its own: 10 damage plus 10% of max HP against the enemy with the most HP, and it heals. At 15 Fury it hits 60% harder, at 20 Fury 120% harder. |
| Drunk Kung Fu Master (brawler) | Tipsy Flurry | All attacks hit random enemies, so they shine when few foes are left. Some cards let you choose Offensive or Defensive when you play them. |
| Street Fighter at Night (brawler) | Collect the Debt | Every hit puts Deserves a Beating on the target. When an ally attacks that target, the stack pays out: bonus damage, Block for all heroes, and Payback for the Street Fighter, which adds damage to every hit next turn. His finishers spend all Payback. (Solo: + „Works best with allies.“) |
| Cthulhu's Acolyte (eldritch) | Eldritch Vigor | Corruption lasts the whole run and gives +1 damage per hit for every 20. It also drains Sanity each turn, and at 0 Sanity the Acolyte loses the turn and all Energy. Keep both in balance. |
| Cthulhu's Dreamweaver (eldritch) | Lingering Dreams | Attacks that hit an enemy with Dream add +1 Dream. At 4 Dream the enemy deals 25% less damage, at 7 it takes 25% more, and at 10 a Nightmare removes 20% of its max HP (10% for bosses), ignoring Block. |
| Cthulhu's Tidecaller (eldritch) | Pressure of the Deep | The Tidecaller starts every fight with 3 Depth, and gains 1 each turn and whenever an enemy dies. Spend it on Servants that fight on their own: a Spawn costs 2, The Sleeping One 10. |
| Melody (singer) | Melody | Her cards cost Cheer instead of Energy. Cheer comes when allies play cards, and unused Cheer is lost each round. Pick a Melody every round on the bar above her HP. With fewer than 3 allies she gets +3 Cheer per missing ally each round. (Solo: + „Works best with allies.“) |
| Chainweaver (soulbinder) | Soul Network | At the start of each round, 2 pairs of cards in the team's hands are Soulbound. Whenever a Soulbind completes, the Chainweaver gains 1 Soul Essence. Soul Mend is a free action next to the hand that heals any hero for 2 HP. |
| Runebinder (soulbinder) | Runic Infusion | At the start of each round, 2 Attacks in the team's hands get Edge. Imprint is a temporary enhancement on a card: it uses 1 charge each time the card is played and ends with the fight. |
| Soulforger (soulbinder) | Soulforge | At the start of each round, the hero with the highest Incoming Damage compared to max HP gets 5 Block, and 3 more if that hero is In Danger. Prepare: the effect happens at the start of the next round. |
| Diss Rapper (singer) | Hype & Diss | Buffing a hero gives +1 Cheer, debuffing an enemy +1 Boo. 10 Cheer starts an Ovation, 10 Boo a Shutdown, and 5 of each a Tumult. |
| Pop Idol (singer) | Star Power | Every card she plays gives +1 Cheer, up to 3 per turn. Every 4 Cheer, her attacks deal +1 damage per hit, and so do the attacks of every hero in the Spotlight. Unblocked hits cost her 4 Cheer, so protect her. |

Hinweis: Executioner/Deathbringer o. ä. gibt es im Build nicht als eigene Subklasse (`deathbringer` ist der Plaguedoctor). Alle 24 in `SPECS` spielbaren Subklassen sind abgedeckt.

## 5. UI-Konzept

Passend zu den Comic-Knöpfen (`kui.js`: Indigo `#3d3270`, Kontur `#0d0a1c` 2.5 px, harter Schatten 4/4 px, ungleiche Ecken 9/4/9/4, Lilita One) und den Holzschildern (`WOOD`-Verlauf, Kontur `#1c1008`):
- **Sprechblase:** dunkle Indigo-Fläche (`#2a2350`) mit dicker dunkler Kontur, harter versetzter Schatten, Ecken 12/5/12/5, Spitze (Dreieck mit Kontur) zum Ziel. Text Inter 15 px hell (`#f4efff`), Hover-Begriffe gelb wie auf Karten. Oben links schräg aufgesetztes **Holzschild** wie die Elite-Reiter: „Tutorial 3/12“, „Tip“ oder Passivname. Knöpfe: „Next“/„Got it“ gelb (PRI), „Skip“ indigo (SEC).
- **Platzierung (20.12.):** `tutFindSpot` in `tutorial.js` (auch von `tips.js` genutzt): Titelzeilen, HP-Leisten, Absichten, Statusreihen, Energie, Namensschilder, Knöpfe, Handkarten, die HUD-Leiste (y < 56) und das Ziel selbst sind harte Hindernisse (inklusive Holzschild, das 16 px nach oben ragt). Gesucht wird per Raster die freie Stelle, die dem Ziel am nächsten liegt; Belohnung (unten mittig) und Gem-Bildschirm (linke Spalte) haben feste ruhige Plätze. Die Messsonde `tests/ovl_probe.js` prüft in allen Tests die Überdeckung (Ziel: 0 px).
- **Hervorhebung:** Abdunklung `rgba(8,6,18,.6)` mit Aussparung um das Ziel (SVG-Maske, folgt dem Element), Ziel mit pulsierendem gelbem Rand (`#ffc93c`, außen dunkle Kontur). Gesperrte Karten grau. Zieh-Hinweis: gestrichelter Comic-Pfeil von der Karte zum Ziel, leicht wippend.
- Animationen nur `transform`/`opacity`, dezent; Einblenden 180 ms Pop (scale .9 → 1). Leiser Klang beim Erscheinen (vorhandener UI-Klick-Ton).
- **Ebene 2:** Tippkarte = dieselbe Blase ohne Abdunklung, kleiner (max. 320 px). **Ebene 3:** Blase 420 px mit Passiv-Symbol links.

## 6. Technische Umsetzung (grob)

Neue Module `ev2/c30/tutorial.js` + CSS (Ebene 1) und `ev2/c30/tips.js` (Ebene 2+3, gemeinsamer Blasen-Renderer), in `c30.py` **als letzte** einhängen (Wrapper müssen außen liegen).

| Zweck | Hook (Build 13.12.) |
|---|---|
| Start/Ende | Wrapper um `showTutorial` (Auswahl), Erststart-Frage in `showTitle`; Ende → `resetRunState()` + `showTitle()` bzw. Solo-Heldenwahl (`showSoloSelect`) |
| Lauf aufbauen | `dispatch({t:'start', seed, roles, party:['knight'], specs:{knight:'barbarian'}, mode:'solo'})`, dann direkt `startFight('normal')` statt Wegwahl; Flag `TUT.on` (eigenes Objekt, nicht in `S`) |
| Gegner | Wrapper um `spawnEnemies(kind)`: bei `TUT.on` Liste aus `makeEnemy` für `dewlily`, `reedarcher`, danach `hp/maxHp` fest setzen, `ai` durch Skript ersetzen; `S.affix` leer; `S.groupMult = 1`; Reihenfolge prüfen (wer ist „vorne“, `tauntersFirst`) |
| Absichten | `rollIntent(e)` ruft `e.ai(e)` → Skript liefert pro `e.turn` den Zug (`K.atk`/`K.buff`-Form wie `MONSTERS`) |
| Ziehen | nach Heldenaufbau `h.draw` in fester Reihenfolge setzen (`drawCards` zieht vom **Ende** des Arrays, also umgekehrt eintragen), Mischen im Tutorial aus |
| Eingabe sperren | äußerster Wrapper um `dispatch(a)`: nur erlaubte `a.t`/Karten-id je Schritt; zusätzlich CSS-Klasse an `#hand .card`, `#endTurn` |
| Schritt-Prüfung | nach jedem `refreshUI()` und Queue-Leerlauf (`busy()` false) Bedingung auswerten; `DRAG.active` für Schritt 3, `S.enemies[i].dead`, `S.round`, Handlänge, Energie |
| Vorschau | `dmgPreviewStart` (Totenkopf `.dmgprev.lethal`), `incomingFor(h)`/`incLethal(h)` |
| Tooltips erkannt | `mouseenter` auf `.intent` / `.statuses` (bzw. vorhandenes `showTip`) |
| Speichern aus | Run-Speicher (`C3_SAVE_KEY = 'abyssRunSave'`) im Tutorial nicht schreiben; Achievements, Run-Statistik (`S.rs`, `abyssLog`) und Sammlung (`dc-seen`) im Tutorial aus |
| Tipps | gebaut als Zustands-/DOM-Prüfung alle 450 ms in `tips.js` (statt Wrapper): `S.phase`, `#hand .card`, `#roomScreen`-Klassen (`map`, `cpx`, `shopx`, `evx-ui`), `#overlay`, `#gemScreen`, `.status.locked`, `.bschain`, `gxFuseGroups` |
| Optionen | `#mOpts`: Zeile `optTips` + Knopf `optTipsReset`; `OPT.tips` in `dc-options` |

Blasen-Renderer: `tutBubble({anchor, text, buttons, plate, dim})` positioniert per `getBoundingClientRect` (Skalierung aus `aspect.js` beachten), eigene Ebene über `#overlay`-z-index, `pointer-events` nur auf Blase/Aussparung.
Hinweis 19.12.: In `ev2/c30/multihero.js` gibt es jetzt eine End-Turn-Rückfrage (#mhDlg) – im Tutorial unterdrücken.

## 8. Risiken

- **Koop:** Tipps nie über `dispatch`/Netz, nie auf andere warten (Desync über `noteHash`). Ebene 1 nur solo.
- **Speichern/Laden:** `abyssRunSave` darf durch das Tutorial nie überschrieben werden. Beim Wiederaufnehmen (`C3SV.resuming`) keine Tipps. Offener Run beim Tutorial-Start: Hinweis „Your saved run stays safe.“ (prüfen, ob `resetRunState` ihn anfasst).
- **Spielgeschwindigkeit:** Blasen erst nach `busy()` false + kurzer Puffer; nie feste Zeiten. FASTFWD/PREVIEW unterdrücken alles.
- **Balance-Änderungen** an Startkarten oder Lily/Archer brechen die Rechnung → feste HP/Absichten im Skript und ein Test, der die Kartenwerte prüft.
- **Wrapper-Reihenfolge:** Modul muss zuletzt laden.
- **Viele Tipps auf einmal:** Schlange, max. 1 neuer Tipp pro Zug.

## 9. Testplan

1. Playwright, private Kopie: Tutorial per echtem UI durchspielen (Klicks/Drag), je Schritt Screenshot; prüfen: Reihenfolge, Werte (Lily 9, Archer 24, Absichten 6/12), gesperrte Karte startet nicht, End Turn vor Schritt 11 wirkungslos, Sieg nach Runde 2, `tutDone` gesetzt, `abyssRunSave` unverändert, keine Achievements/`abyssLog`-Einträge.
2. Fehlerpfade: falsche Karte, abgebrochener Drag, Runde 3 ohne Kill, Skip mit Rückfrage, Neuladen mitten drin.
3. Geschwindigkeit 1×, 1.5×, 2×; 1280×720 und 1920×1080; Blase überdeckt nie das Ziel.
4. Tipps: je Auslöser einmal, kein zweites Mal; Schalter Off; Reset; Schlange.
5. Koop: beide sehen nur eigene Tipps, kein Desync.
6. Ebene 3: alle Subklassen, Text passt in die Blase.
7. Text-Prüfung: keine „ · “, Pronomen-Regel, Hover-Begriffe gelb.

## Notiz für den Umsetzer
- Erst Blasen-Renderer + Ebene 1, dann Ebene 2/3. Texte als Daten (Array).

## Offene Fragen (an den Nutzer, nicht selbst entscheiden – Vorschlag umsetzen, im Bericht nennen)
1. „How to play“: Auswahl Tutorial/Handbuch wie vorgeschlagen, oder startet der Knopf direkt das Tutorial?
2. Achievement „First Steps“ gewünscht?
3. Zweiter Kampf mit 2 Helden, oder reicht der Tipp?
4. Tippkarte oben rechts oder unten links?
5. Fester Held Barbarian ok?
