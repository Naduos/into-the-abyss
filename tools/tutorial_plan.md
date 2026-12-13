# Tutorial – Plan (Stand 13.12.2026, noch nicht gebaut)

Drei Ebenen: **1** geführter erster Kampf (~3 Min), **2** Tipps beim ersten Auftreten, **3** Subklassen-Intro beim ersten Spiel einer Subklasse.
Alle Mechanik-Angaben sind im Build vom 13.12. nachgeschlagen (`SPECS`, `GLOSS_STATUS`, Kartendaten, Gegnerdaten, `ROOM_TYPES`, `RARITY`). Was noch geprüft werden muss, ist mit **(prüfen)** markiert.
Spieltexte EN wörtlich. Gelbe Hover-Begriffe werden nicht erklärt, nur genannt (Darstellung über die vorhandene `KW_TERMS`-Hervorhebung). Keine „ · “.

---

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

Kartenwerte (Build 13.12.): Axe Cleave 1E Front Attack 9; Savage Roar 1E War Cry, Gegner −2 auf nächsten Angriff (Shaken), nächster eigener Angriff +3; Deep Wound 1E Front Attack 7 + 4 Bleed; Brace Yourself 2E 10 Block; Reckless Swing 1E Front Attack 14, verliert 4 HP; Blood Feast 1E Heal 5; Blood Rush 1E −5 HP, +1 Energy.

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

### 2.4 Abschluss

Nach Schritt 15 kein Belohnungsbildschirm, sondern ein kleines Panel: „Tutorial complete“, Text „You're ready for the Abyss. More tips will pop up the first time you meet something new.“ Knöpfe **„Start a run“** (gelb, öffnet die Solo-Heldenwahl) und **„Main menu“** (indigo). `tutDone = true`.
Belohnung: spielerisch keine (es gibt keine Metaprogression, die man dafür vergeben sollte). Optional ein Achievement „First Steps“ – nur als Vorschlag (Regel 21, offene Frage).

## 3. Ebene 2 – Tipps beim ersten Auftreten

**Anzeige:** Standard „Tippkarte“ (oben rechts unter der HUD, schiebt sich herein): Holzschild „Tip“, 1–2 Sätze, Knopf „Got it“. Nicht modal, pausiert nichts, verschwindet nach 14 s oder per Klick. Ist das Bezugselement sichtbar, erscheint stattdessen eine kleine **Sprechblase am Element** (A). Höchstens eine Tippkarte gleichzeitig, weitere warten in einer Schlange (max. 1 neue pro Zug).
**Speicherung:** `localStorage['dc-tips'] = {v:1, seen:[ids], tutAsked, tutDone, intro:[specIds]}`, je Gerät/Browser = je Spieler. Kein `dispatch`, nichts im Spielzustand `S`, nichts im Run-Speicher.
**Koop:** Jeder Rechner prüft die Auslöser selbst und zeigt nur eigene Tipps (Held-bezogene Tipps nur für `mine(h)`). Niemand wartet auf einen Tipp, Abstimmungen laufen weiter.
**Optionen:** In `#mOpts` neue Zeile „Tips“ (Segment On/Off, `OPT.tips`, Standard On, gespeichert in `dc-options`) und Knopf „Reset tips“ (setzt `seen` und `intro` zurück, Bestätigung „All tips and hero intros will show again.“). Unterdrückt bei `PREVIEW`, `FASTFWD`, Spielstand-Wiederaufnahme (`C3SV.resuming`) und im Tutorial selbst.

| id | Auslöser (Spielzustand/Funktion) | Text EN | Form |
|---|---|---|---|
| atk_types | erste Hand mit Back, Piercing, Splash oder Area Attack (`renderHand`, `CARDS[k].atk`) | „Not every attack hits the front. Hover the yellow attack word on a card to see who it hits.“ | A an der Karte |
| formation | erster Kampf mit 2+ Helden (`startFight`) | „Your heroes stand in a line. Enemy Back Attacks reach the hero at the back, so keep fragile heroes in mind.“ | Karte |
| taunt_enemy | erster Gegner mit Taunt-Absicht oder -Status (`rollIntent`, `status.taunt`) | „This enemy has Taunt. Your single-target attacks must hit it first.“ | A am Gegner |
| hero_skull | erstes Mal `incLethal(h)` true für eigenen Helden | „A skull over your hero means the incoming hits would defeat him. Block, heal or kill the attacker.“ | A am Helden |
| energy_saved | erster Zugbeginn mit mehr als 5 Energy | „Unused Energy carries over, up to 10.“ | A an den Kugeln |
| hand_limit | erste Hand mit 10 Karten | „Your hand is full. Cards you would draw now are lost.“ | Karte |
| power_card | erste Power-Karte in der Hand | „Power cards stay active for the whole fight.“ | A an der Karte |
| hero_fallen | erster eigener Held fällt (`h.dead`) | „A fallen hero returns after the fight. Your other heroes fight on.“ | Karte |
| map | erste Wegwahl (`showMap`) | „Pick your next room. Hover a door to see what waits behind it.“ (Koop-Gast: „The host picks the room. Click a door to show where you want to go.“) | A an den Türen |
| reward | erstes Belohnungs-Overlay (Kartenwahl, `#rerollBtn`/Skip) | „Pick one card for your deck or skip it for a Reroll Token. The gem color shows the card's rarity.“ (prüfen: Seltenheitsfarbe am Rahmen) | Karte |
| rarity | erste Rare-oder-besser-Karte im Angebot | „Common, Uncommon, Rare, Epic, Legendary: higher rarity means stronger cards and more gem slots.“ | Karte |
| gem_first | erster Edelstein im Inventar | „You found a gem! Open Inventory to socket it into a card.“ | A am Knopf `#invBtn` |
| socket | erstes Sockel-Fenster | „Each card has 1 gem slot per rarity step. Only a Campfire can take a gem out again.“ | Karte |
| fuse | erstmals 3 Gems gleicher Seltenheit | „You can fuse 3 gems of the same rarity into 1 of the next rarity.“ | A am Inventar |
| prismatic | erstmals 3 Legendary-Gems oder erster Prismatic-Gem | „Three Legendary gems fuse into a Prismatic gem, the strongest kind.“ | Karte |
| campfire | erste Lagerfeuer-Ansicht (`showCamp`) | „Each hero picks one: rest to heal, upgrade a card or take a gem out of a card.“ | Karte |
| upgrade_foil | erste Foil-Karte im Angebot oder erstes Upgrade | „Right-click any card to compare its upgrade and Foil versions. Foil cards are rare and stronger.“ | Karte |
| shop | erster Shop (`showShop`) | „Spend your gold on cards and gems. Gold is per hero.“ (prüfen: Gold je Held) | Karte |
| event | erstes Event (`showEvent`) | „Events are choices. Hover an option card to see what it does.“ | Karte |
| vote | erste Abstimmung im Koop (`ev2VoteHTML`, `mapVote`, `deeperVote`) | „Everyone votes here. The choice is made once all votes are in.“ (prüfen gegen Regel 17 und echte Logik je Abstimmung) | A an den Stimmen |
| elite | erster Elite-Kampf (`S.fightKind === 'elite'`) | „An Elite! Every Elite has its own trick. Hover its icons and intents before you strike.“ | A am Gegner |
| unremovable | erster Status mit Schloss (`st-lock`, `STATUS[k].locked`) | „The lock means this effect is Unremovable.“ | A am Symbol |
| boss_chain | erster Boss mit Ketten (`c3BossThr(e)`) | „The chains on the boss HP bar are phase locks. One hit can't push it past a chain, and breaking one starts a new phase.“ (prüfen: Phasenwechsel bei jeder Kette) | A an der HP-Leiste |
| deeper | erste Biom-Ende-Wahl (`showDeeperChoice`) | „You beat the biome! End the run with your victory or go deeper.“ | Karte |
| coop_switch | erster Kampf mit 2+ eigenen Helden | „Switch between your heroes with the buttons or Tab. All heroes act before the enemies move.“ | A am Umschalter |
| coop_join | erster Koop-Lauf als Gast | „You control the heroes your host gave you. Everyone plays at the same time.“ | Karte |

## 4. Ebene 3 – Subklassen-Intro

Auslöser: erster Kampfbeginn (`startFight` → `startRound`) mit einer eigenen Subklasse, deren id nicht in `intro` steht. Große Blase am Helden, Titel = Passivname mit `SPEC_PASSIVE_ICON`, Knopf „Got it“. Mehrere neue Subklassen → nacheinander. Koop: nur eigene Helden. Soulbinder (gesperrt) entfällt.

| Subklasse (Klasse) | Titel | Text EN |
|---|---|---|
| Thornwarden (knight) | Holy Retribution | Every non-Attack card you play gives the Thornwarden 1 Block and 2 Thorns until his next turn. Play a few Skills and every enemy that hits him pays for it. |
| Barbarian (knight) | Bloodied Fury | The lower his HP, the harder he hits: +2 damage below 75%, +4 more below 50%, and every Attack Crits below 25%. Watch the chain on his HP bar. Cards like Reckless Swing cost HP on purpose, Blood Feast heals it back. |
| Gladiator (knight) | Counterstrike | Half of his unused Block at the end of the round is added to his first Attack next turn. Keep 12 Block and his next first hit deals +6. |
| Elemental Mage (mage) | Elemental Instability | The shape of a card's Energy cost shows its element: flame, ice crystal or lightning star. Play all 3 elements in one turn and your next elemental card this turn is played twice. |
| Druid (mage) | Spirits of the Wild | Each fight starts with one of your Spirits. Every round, and whenever the Spirit changes, you get its free Spirit Card. With the Wolf, for example, Weak enemies take +5 damage. |
| Celestial Mage (mage) | Wrath of the Fractured Halo | Trigger 3 healing effects in one turn to enter Wrath for the rest of the turn. In Wrath your heals hurt enemies instead, with +50% damage. |
| Thief (assassin) | Greed | The Thief deals +1 damage per hit for every 50 Gold he carries, up to +10. Every coin you spend makes him a little weaker. |
| Nightblade (assassin) | Shadow Kill | Whenever the Nightblade kills an enemy, he becomes Invisible. Chain your kills to stay out of reach and make your next attack hit harder. |
| Plaguedoctor (assassin) | Contagion | When a poisoned enemy dies, its Poison spreads to the nearest enemy. Stack it high on one target and let it jump. Poison on the Plaguedoctor himself deals only 50% damage. |
| Deadeye (ranger) | Dead Center | Mark enemies: each Mark adds +1% damage taken. At 20 or more Marks, his Crit cards Crit. He also sets Traps that go off when an enemy attacks (prüfen: genauer Auslöser). Like every Archer he gains Momentum when he switches card types. |
| Stormweaver (ranger) | Chain Lightning | Every 3rd card he plays in a turn adds a Spark Arrow to his hand. Mix card types for Momentum, then fire the arrows. |
| Rift Architect (ranger) | Runecraft | Every card has a Rune slot. Rune Forge starts each fight in his hand: pick 1 of 3 Runes and socket it to change what a card does. |
| Knockout Champion (brawler) | Counter Punch | Every hit he takes gives 1 Fury. At 10 Fury his Counter Punch fires at the enemy with the most HP. He starts with only 60 max HP, but his punches make him tougher. |
| Drunk Kung Fu Master (brawler) | Tipsy Flurry | All her attacks hit random enemies, so they shine when few foes are left. Some cards let her choose Offensive or Defensive when she plays them. |
| Street Fighter at Night (brawler) | Collect the Debt | Every hit puts Deserves a Beating on the target. When an ally attacks it, the stack pays out: bonus damage, Block for all heroes and Payback for him. His finishers spend that Payback. |
| Cthulhu's Acolyte (eldritch) | Eldritch Vigor | Corruption grows over the whole run and gives +1 damage per hit for every 20. It also drains Sanity each turn, and at 0 he loses his turn. Keep both in balance. |
| Cthulhu's Dreamweaver (eldritch) | Lingering Dreams | Any hero's attack on an enemy with Dream adds +1 Dream. At 4 it deals less damage, at 7 it takes more, and at 10 a Nightmare tears off 20% of its max HP. |
| Cthulhu's Tidecaller (eldritch) | Pressure of the Deep | He gains Depth every turn and whenever an enemy dies. Spend it on Servants that fight on their own: a Spawn costs 2, The Sleeping One 10. |
| Melody (singer) | Melody | Her cards cost Cheer instead of Energy. She gains Cheer when allies play cards, and unused Cheer is lost each round. Pick a Melody every round on the bar above her HP. |
| Diss Rapper (singer) | Hype & Diss | Buff a hero for Cheer, debuff an enemy for Boo. 10 Cheer starts an Ovation, 10 Boo a Shutdown, 5 of each a Tumult. |
| Pop Idol (singer) | Star Power | Every card she plays gives Cheer, up to 3 per turn. Every 4 Cheer, she and every hero in the Spotlight deal +1 damage per hit. Unblocked hits cost her 4 Cheer, so protect her. |

Hinweis Solo: Street Fighter und Melody leben von Verbündeten; mit nur einem Helden ergänzt die Blase „Works best with allies.“ (Melody bekommt solo laut Passiv +3 Cheer je fehlendem Verbündeten – dann stattdessen: „Playing alone? You get +3 Cheer each round for every missing ally.“)

## 5. UI-Konzept

Passend zu den Comic-Knöpfen (Entwurf B, `kui.js`: Indigo `#3d3270`, Kontur `#0d0a1c` 2.5 px, harter Schatten 4/4 px, ungleiche Ecken 9/4/9/4, Lilita One) und den Holzschildern (`WOOD`-Verlauf, Kontur `#1c1008`):
- **Sprechblase:** dunkle Indigo-Fläche (`#2a2350`) mit dicker dunkler Kontur, harter versetzter Schatten, Ecken 12/5/12/5, Spitze (Dreieck mit Kontur) zum Ziel. Text Inter 15 px hell (`#f4efff`), Hover-Begriffe gelb wie auf Karten. Oben links schräg aufgesetztes **Holzschild** wie die Elite-Reiter: „Tutorial 3/12“, „Tip“ oder Passivname. Knöpfe in der Blase: „Next“/„Got it“ gelb (PRI), „Skip“ indigo (SEC).
- **Hervorhebung:** Abdunklung `rgba(8,6,18,.6)` mit Aussparung um das Ziel (SVG-Maske, folgt dem Element), Ziel mit pulsierendem gelbem Rand (`#ffc93c`, außen dunkle Kontur). Gesperrte Karten grau. Zieh-Hinweis: gestrichelter Comic-Pfeil von der Karte zum Ziel, leicht wippend.
- Animationen nur `transform`/`opacity`, dezent; Einblenden 180 ms Pop (scale .9 → 1). Leiser Klang beim Erscheinen (vorhandener UI-Klick-Ton).
- **Ebene 2:** Tippkarte = dieselbe Blase ohne Abdunklung, kleiner (max. 320 px). **Ebene 3:** Blase 420 px mit Passiv-Symbol links.
- Entwurfsbild: `/tmp/tut/bubble_mock.png` (Attrappe über eine echte Kampfszene gelegt, kein Spielcode; die Szene ist ein zufälliger Wüstenkampf, nicht die geplante Wald-Aufstellung).

## 6. Technische Umsetzung (grob)

Neue Module `ev2/c30/tutorial.js` + `tutorial.css` (Ebene 1) und `ev2/c30/tips.js` (Ebene 2+3, gemeinsamer Blasen-Renderer), in `c30.py` **als letzte** einhängen (Wrapper müssen außen liegen).

| Zweck | Hook (Build 13.12.) |
|---|---|
| Start/Ende | Wrapper um `showTutorial` (Auswahl), Erststart-Frage in `showTitle`; Ende → `resetRunState()` + `showTitle()` bzw. Solo-Heldenwahl (`showSoloSelect`) |
| Lauf aufbauen | `dispatch({t:'start', seed, roles, party:['knight'], specs:{knight:'barbarian'}, mode:'solo'})`, dann direkt `startFight('normal')` statt Wegwahl; Flag `TUT.on` (eigenes Objekt, nicht in `S`) |
| Gegner | Wrapper um `spawnEnemies(kind)`: bei `TUT.on` Liste aus `makeEnemy` für `dewlily`, `reedarcher`, danach `hp/maxHp` fest setzen, `ai` durch Skript ersetzen; `S.affix` leer; `S.groupMult = 1`; Reihenfolge prüfen (wer ist „vorne“, `tauntersFirst`) |
| Absichten | `rollIntent(e)` ruft `e.ai(e)` → Skript liefert pro `e.turn` den Zug (`K.atk`/`K.buff`-Form wie `MONSTERS`) |
| Ziehen | nach Heldenaufbau `h.draw` in fester Reihenfolge setzen (`drawCards` zieht vom **Ende** des Arrays, also umgekehrt eintragen), Mischen im Tutorial aus |
| Eingabe sperren | äußerster Wrapper um `dispatch(a)`: nur erlaubte `a.t`/Karten-id je Schritt; zusätzlich CSS-Klasse an `#hand .card`, `#endTurn` |
| Schritt-Prüfung | nach jedem `refreshUI()` und Queue-Leerlauf (`busy()` false) Bedingung auswerten; `DRAG.active` für Schritt 3, `S.enemies[i].dead`, `S.round`, Handlänge, Energie |
| Vorschau | `dmgPreviewStart` (Totenkopf `.dmgprev.lethal`), `incomingFor(h)`/`incLethal(h)` (Helden-Vorschau, Tipp hero_skull) |
| Tooltips erkannt | `mouseenter` auf `.intent` / `.statuses` (bzw. vorhandenes `showTip`) |
| Speichern aus | Run-Speicher (`C3_SAVE_KEY = 'abyssRunSave'`) im Tutorial nicht schreiben; Achievements (`achAdd`-Prüfungen), Run-Statistik (`S.rs`, `abyssLog`) und Sammlung (`dc-seen`) im Tutorial aus |
| Tipps | Wrapper um `startFight`, `startRound`, `renderHand`, `rollIntent`, `showMap`, `showCamp`, `showShop`, `showEvent`, `showDeeperChoice`, `showInventory`, Belohnungs-Overlay (`showOverlay` mit `#rerollBtn`), `ev2VoteHTML`; Statussymbol-Render (`st-lock`), `c3BossThr` |
| Optionen | `#mOpts`: Zeile `optTips` + Knopf `optTipsReset`; `OPT.tips` in `dc-options` |

Blasen-Renderer: `tutBubble({anchor, text, buttons, plate, dim})` positioniert per `getBoundingClientRect` (Skalierung aus `aspect.js` beachten), eigene Ebene über `#overlay`-z-index, `pointer-events` nur auf Blase/Aussparung.

## 7. Aufwand (Umsetzer-Sitzungen, grob)

| Teil | Umfang | Aufwand |
|---|---|---|
| Blasen-Renderer + CSS (gemeinsam) | ~200 Zeilen | 0,5 Tag |
| Ebene 1 (Aufbau, Skript, Gate, 16 Schritte, Fehlerfälle, Abschluss, Menü) | ~600 Zeilen | 1,5–2 Tage |
| Ebene 2 (26 Tipps, Schlange, Speicher, Optionen) | ~350 Zeilen | 1 Tag |
| Ebene 3 (21 Intros) | ~120 Zeilen | 0,5 Tag |
| Tests + Bilder (siehe 9) | | 1 Tag |

## 8. Risiken

- **Koop:** Tipps dürfen nie über `dispatch`/Netz laufen und nie auf andere warten (sonst Desync über `noteHash`). Ebene 1 nur solo. Gast-Rechner sehen eigene Tipps auch dann, wenn der Host sie abgeschaltet hat (gewollt).
- **Speichern/Laden:** Replay-Speicher (`abyssRunSave`) darf durch das Tutorial nie überschrieben werden (laufender echter Run des Spielers!). Beim Wiederaufnehmen (`C3SV.resuming`) keine Tipps feuern. Ein offener Run beim Tutorial-Start: Hinweis „Your saved run stays safe.“ (prüfen, ob `resetRunState` ihn anfasst).
- **Spielgeschwindigkeit:** `OPT.speed` 1–2×: Blasen erst nach `busy()` false + kurzer Puffer; nie auf feste Zeiten bauen. FASTFWD/PREVIEW unterdrücken alles.
- **Balance-Änderungen** an Startkarten oder Lily/Archer brechen die Rechnung. Darum feste HP/Absichten im Skript und ein Test, der die Kartenwerte (9/7+4/10/14) prüft.
- **Wrapper-Reihenfolge:** viele bestehende Hüllen um `dispatch`, `startFight`, `dmgPreviewStart`; Modul muss zuletzt laden.
- **Viele Tipps auf einmal** (z. B. erster Elite-Kampf mit Unremovable und Taunt): Schlange, max. 1 neuer Tipp pro Zug.
- **exe (WebView2):** localStorage wird schon für `dc-options` genutzt, sollte also bleiben (prüfen nach Update der exe).

## 9. Testplan

1. `tests/tut1_t.py` (Playwright, private Kopie der HTML): Tutorial per echtem UI durchspielen (Klicks/Drag), je Schritt Screenshot `/tmp/tut_shots/NN.png`; prüfen: Reihenfolge, Werte (Lily 9, Archer 24, Absichten 6/12), gesperrte Karte startet nicht, End Turn vor Schritt 11 wirkungslos, Sieg nach Runde 2, `tutDone` gesetzt, `abyssRunSave` unverändert, keine Achievements/`abyssLog`-Einträge.
2. Fehlerpfade: falsche Karte, abgebrochener Drag, Runde 3 ohne Kill, Skip mit Rückfrage, Neuladen mitten drin.
3. Geschwindigkeit 1×, 1.5×, 2×; Auflösung 1280×720 und 1920×1080; Blase überdeckt nie das Ziel.
4. Tipps: je Auslöser einmal feuern, kein zweites Mal; Schalter Off; Reset; Schlange bei mehreren Auslösern.
5. Koop: Host + Gast in zwei Browser-Kontexten, beide sehen nur eigene Tipps, kein Desync (Hash gleich), keine Wartezeit.
6. Ebene 3: alle 21 Subklassen starten, Intro-Bild je Subklasse, Text passt in die Blase.
7. Text-Prüfung: keine „ · “, Pronomen-Regel, Hover-Begriffe gelb.
8. Ein Spieltest mit jemandem, der das Spiel nicht kennt (Zeit messen, Ziel ≤ 3,5 Min).

## Notiz für den Umsetzer
- Erst Blasen-Renderer + Ebene 1 bauen und mit Bildern abnehmen lassen, dann Ebene 2/3.
- Schritt-Texte und Tipp-Tabelle als Daten (Array) anlegen, damit der Nutzer Texte leicht ändern kann.
- Bilder jeder sichtbaren Änderung nach `/tmp/…png` (CLAUDE.md).

## Offene Fragen
1. „How to play“: Auswahl Tutorial/Handbuch wie vorgeschlagen, oder startet der Knopf direkt das Tutorial und das Handbuch wandert in die Optionen?
2. Achievement „First Steps“ für das abgeschlossene Tutorial gewünscht?
3. Soll das Tutorial einen zweiten Kampf mit 2 Helden (Formation, Heldenwechsel) bekommen, oder reicht dafür der Tipp in Ebene 2?
4. Tippkarte oben rechts oder unten links über der Hand?
5. Fester Held Barbarian ok, obwohl seine Passive (Bloodied Fury) im Tutorial nicht vorkommt? Sie kommt dann als Ebene-3-Intro im ersten echten Barbarian-Lauf.
