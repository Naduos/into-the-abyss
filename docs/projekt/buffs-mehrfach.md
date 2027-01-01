# Buffs mehrfach spielen – wie jede Buffkarte stapelt

*Kopie aus dem claude.ai-Projekt (19.12.2026), mit eingearbeitetem Nachtrag vom 13./17.12. (Abschnitt ganz unten). Stand 17.12.2026. Neue Buffs hier eintragen (CLAUDE.md Regel 10).*

## Grundregeln

- **Zahlen-Buffs** (die Zahl auf der Karte ist ein Betrag: Block, Schaden, Heilung, Gift, Prozent …): Jede Kopie addiert ihre Zahl. Normal 5 + Upgrade 7 = 12. Foil-Kopien bringen ihre höhere Foil-Zahl mit.
- **Stufen-Buffs** (die Karte schaltet eine Regel ein, z. B. „unter 50 % HP …“, „alle 3 Blitzkarten …“): Die beste Stufe (Upgrade) gilt, die Wirkung wird mit der Zahl der Kopien multipliziert. Eine Foil-Kopie zählt als 1,5 Kopien. Beispiel: Unbound Berserker Normal + Upgrade = Upgrade-Wirkung ×2.
- **Sonderfälle**, bei denen „mehr“ etwas Bestimmtes heißt (Prozent behalten, Anzahl Ziele, Kosten …): eigene, unten beschriebene Regel. Nichts kann über sinnvolle Grenzen gehen (z. B. Schadensreduktion max. 75 %, Ovation min. 4 Stapel).
- **Schalter ohne Steigerung** (G.O.A.T.): Ist der Buff schon aktiv, zieht die Karte 2 Karten.
- Der Tooltip am Status zeigt „Played 2×“; bei Zahlen-Buffs „values added up“.
- **Foil:** Eine Foil-Kopie, die bei ihrer Karte nur −1 Energie bringt, stapelt wie eine normale Kopie.
- **Block-Powers und Edelsteine (09.12.):** Block- und Value-Edelsteine auf Powers, die wiederkehrend Block geben, erhöhen den Block jeder Auslösung (Block-Gem +2 je Stufe, Value +1), statt einmalig Block beim Ausspielen. Zwei Kopien addieren Grundwert und Gem-Bonus.
- **Bolster/Equilibrium (18./19.12.):** Prozent-Edelsteine, die auf alles wirken, erhöhen auch Strength/Might/Buff- und Debuff-Zahlen auf Karten; erhöhte Zahlen sind grün markiert.

## Für neue Buffs

Diese Regeln gelten automatisch für jeden neuen Buff (Arbeitsregel 18): Zahlen addieren sich, Schalter/Stufen multiplizieren die Wirkung mit der Zahl der Kopien, ohne sinnvolle Steigerung zieht eine weitere Kopie 2 Karten. Jeder neue Buff wird hier eingetragen.

## Test

- Jede der 103 Buffkarten wurde im Kampf ausgespielt in den Kombinationen 1×, 2×, 3×, Upgrade, 2× Upgrade, Normal + Upgrade, Foil, Foil + Normal, Foil + Upgrade (927 Fälle). Status-Wert und Multiplikator stimmen in allen Fällen mit der Regel überein.
- Sonderfälle einzeln geprüft: Enduring Thorns (40 Thorns → 20/30/35, Upgrade 30, 2× Upgrade 38, Normal + Upgrade 35), Dream Eater (×2/×3/×4), Avatar of the Wild, Magnum Opus, Platinum, Stage Presence, Chart Topper, Superstar, The Forbidden One, Legends Never Die (2 Rettungen), Tricked You (Fury ×2/×3, +1 Power je Upgrade), Down With All of You (Zähler 2), G.O.A.T. (2. Kopie zieht 2).
- Behobene Fehler: Mehrere Singer-Buffs (Hype Train, Haters, Riot, Sustain, World Tour, Chart Topper) zählten doppelt (Wert schon addiert und zusätzlich mit der Kopienzahl multipliziert). Enduring Thorns, The Forbidden One, Avatar of the Wild (normale Kopien), Legends Never Die (2 normale Kopien wirkten wie ein Upgrade), Tricked You (dito) und 14 Schalter-Buffs brachten mit der 2. Kopie nichts.
- Nachtrag 02.12.: Die neuen Buffs (Plaguedoctor, Dreamweaver, Thief, Acolyte, Nightblade, Come At Me) sind aus dem Code abgeleitet; Many Mouths und Lucid Dreamer noch nicht im Spiel mehrfach getestet.
- Nachtrag 03.12.: Archer-Umbau. Alle alten Deadeye-, Stormweaver-, Rift- und allgemeinen Ranger-Buffs (u. a. Sniper's Nest, Predator's Patience, Storm Conductor, Stormlord, Master Plan) sind gelöscht. Die neuen Archer-Buffs unten stammen aus den Bugtests (tools/test_deadeye.md, tools/test_stormweaver.md, tools/test_rift.md); Einträge mit „nach Grundregel“ sind dort nicht eigens mehrfach getestet.
- Nachtrag 06.12.: Drunk Master (DoT-Karten), Street Fighter Gold-Stil, Knockout-Umbau und Pop-Idol-Support ergänzt (Abschnitte am Ende). Aus dem Code abgeleitet; Knockout-Buffs nicht einzeln mehrfach getestet.
- Nachtrag 06.12. abends: Druiden-Umbau. Feral Ascension ist gelöscht, White Hart neu (Deer Spirit). Soulbinder war gesperrt, alle Soulforger-Buffs (Scrap Armor, Smith's Oath, Soul Anvil) sind entfernt. (Historie: seit dem Rework 15.12. wieder spielbar, siehe Abschnitt Soulbinder.) Shared Spotlight heißt final so.
- Nachtrag 09.12.: Celestial Mage: Eclipse (neue Legendary, Skill mit Vanish) gibt den Kampf-Status `celEclipse`. Eternal Starlight ist gelöscht (ersetzt durch Harvest of Dawn, kein Buff). Aus dem Code abgeleitet, Quelle `ev2/c30/cards_0912.js`.
- Nachtrag 09.12. abends: Edelstein-Buffs Ward, Bulwark und Stoneskin (Abschnitt am Ende), getestet in `tests/gems5_t*.py` und im unabhängigen Gem-Test (/tmp/gems5_test/bericht.md).
- Nachtrag 10.12.: Bulwark-Werte auf 40/50/60/70 % gesenkt (vorher 40/60/80/100).
- Nachtrag 13.12.: Plaguedoctor (Wasting Sickness, Tainted, Endless Plague neu), Gladiator (Testudo, Unbreachable). Aus den Bugtests (/tmp/pdrework, /tmp/gladbuild) abgeleitet.
- Nachtrag 17.12.: Diss Rapper (Shots Fired, Royalties, Hype Man). Aus dem Einbau-Test (/tmp/dissimpl/tests.md) abgeleitet.
- **Ovation** (`sgOvation`): +50 % Schaden je Auslösung in derselben Runde, addiert sich (26.12.)
- Nachtrag 19.12.: Knockout: I Knock You Out verdoppelt Might/Guard um höchstens +15; der Fury-Bonus ab 15/20 ist kein Extra-Schlag mehr, sondern +60 %/+120 % Schaden auf dem Counter Punch.

## Acolyte

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **Abyssal Binding** | Costs 5 Sanity. Whenever your Sanity hits 0, gain 5 Block. 10: +1 Block 25: +1 Block 50: +1 Block 100: +2 Block | Werte addieren sich: 1× 5, 2× 10, 3× 15, Normal + Upgrade 5+5, Foil + Normal 8+5. |
| **Eldritch Restraint** | Costs ALL your Sanity. Whenever your Sanity hits 0, gain 3 Power. 100: +1 Power | Werte addieren sich: 1× 3, 2× 6, 3× 9, Normal + Upgrade 3+4, Foil + Normal 5+3. |
| **Embrace the Void** | Whenever you lose Sanity, deal 3 damage to ALL enemies. 100: +2 damage | Werte addieren sich: 1× 3, 2× 6, 3× 9, Normal + Upgrade 3+3, Foil + Normal 5+3. |
| **Mark of the Deep** | Whenever you gain Corruption, gain 1 Block. | Werte addieren sich: 1× 1, 2× 2, 3× 3, Normal + Upgrade 1+2, Foil + Normal 2+1. |
| **Regain Control** | Initiate. At the start of your turn: gain 5 Sanity and lose as much Corruption. | Werte addieren sich: 1× 5, 2× 10, 3× 15, Normal + Upgrade 5+6, Foil + Normal 8+5. |
| **The Forbidden One** | All your cards gain Vanish and deal +0.5% damage per Corruption. | Vanish auf allen Karten; +0,5 % Schaden pro Corruption pro Kopie (Foil-Kopie 0,75 %): 2× 1 %, 3× 1,5 %. |
| **Ceaseless Whisper** | At the start of your turn, draw 1 Whisper card from your draw pile. | Additiv: 2× = 2 Whisper-Karten, 3× = 3 zu Zugbeginn. |
| **Many Mouths** | Your Whisper cards whisper twice. | Jede Kopie fügt einen Whisper hinzu: 1× = 2 Whispers, 2× = 3, 3× = 4 je Whisper-Karte. |
| **The Choir Assembles** | Whispers cost no Sanity. | Ab 2× stellt jeder Whisper 1 Sanity wieder her, 3× = 2 Sanity (eine pro Zusatzkopie). |

## Barbar

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **Avatar of Rage** | HP thresholds 85%, 60%, 35% (Upgrade 90/65/40 %). Attacks +3 damage per threshold you are below. Once per turn while below 25% HP: heal up to 35% HP (Upgrade 40%). | Schaden pro Schwelle: Stufen-Buff (beste Stufe × Kopien, Foil ×1,5). Heilung (seit 03.12.): heilt bis zur untersten Schwelle, wächst nicht mit Kopien oder Foil. |
| **Berserker's Heart** | Below 50% HP: gain 1 Energy at the start of each turn. | Werte addieren sich: 1× 1, 2× 2, 3× 3, Normal + Upgrade 1+2, Foil + Normal 2+1. |
| **Blood Rage** | Below 50% HP, all your Attacks gain +5 damage. | Werte addieren sich: 1× 5, 2× 10, 3× 15, Normal + Upgrade 5+7, Foil + Normal 8+5. |
| **Blood-Soaked Frenzy** | Whenever you apply Bleed to yourself, your next Attack gains +4 damage per stack. | Werte addieren sich: 1× 4, 2× 8, 3× 12, Normal + Upgrade 4+5, Foil + Normal 6+4. |
| **Endless Fury** | Every time you lose HP, your next Attack gains +3 damage. The first time each turn you fall below 25% HP: gain 1 Energy. | Schaden-Bonus addiert sich (3 + 3 …); Energie beim ersten Fall unter 25 %: +1 pro Kopie. |
| **Ironless Berserker** | You can no longer gain Block. Instead you take 25% less damage from everything, including your own HP loss. | Schadensreduktion addiert sich (25 + 25 = 50 %), höchstens 75 %. |
| **Scent of Blood** | Your Attacks deal +3 damage per hit against Bleeding enemies. | Werte addieren sich: 1× 3, 2× 6, 3× 9, Normal + Upgrade 3+4, Foil + Normal 5+3. |
| **The Last Drop** | Once per turn, when you fall below 25% HP: remove all your Bleed, heal 15 HP and gain 2 Energy. Your Attacks gain Lifesteal 10%. | Stufen-Buff: beste Stufe × Kopien (Foil-Kopie ×1,5). |
| **Unbound Berserker** | Below 50% HP, your Attacks deal +25% damage. Below 25% HP, +50% instead. | Stufen-Buff: beste Stufe × Kopien (Foil-Kopie ×1,5). |
| **Unquenchable Blood** | You can no longer be healed by allies. Your own healing (also Lifesteal) is increased by 50%. | Werte addieren sich: 1× 50, 2× 100, 3× 150, Normal + Upgrade 50+75, Foil + Normal 75+50. |
| **Unrelenting Rage** | Whenever you lose HP, your next Attack gains +2 damage. | Werte addieren sich: 1× 2, 2× 4, 3× 6, Normal + Upgrade 2+3, Foil + Normal 3+2. |
| **Unstoppable** | The first time each turn you fall below 25% HP: gain 1 Energy, your next Attack gains +8 damage. | Werte addieren sich: 1× 1, 2× 2, 3× 3, Normal + Upgrade 1+2, Foil + Normal 2+1. |

## Deadeye (neu seit 03.12.)

Helden-Status des Deadeye (keine Karten-Buffs): **Cover** (Schuss auf den ersten Angreifer, Stapel addieren sich zu einem stärkeren Schuss, kein Höchstwert) und **Safeguard** (Block, wenn das Cover feuert, Stapel addieren sich). **Mark** auf Gegnern: Stapel addieren sich ohne Höchstwert, Schadensbonus max +30 %, −5 am Ende der Gegnerrunde. Fire Discipline (09.12.) gibt Cover und Safeguard nach Grundregel.

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **Hunter's Focus** | At the start of your turn, apply 5 Mark to the enemy with the most Marks. | Werte addieren sich (nach Grundregel). |
| **Crossfire** | Your Cover shots apply 8 Mark before they hit. | Werte addieren sich (nach Grundregel). |
| **Hunter's Rhythm** | Your first Crit each turn gives you 1 Energy. | +1 Energie pro Kopie beim ersten Crit. |
| **Brothers in Arms** | Whenever a Cover fires, the covered hero gains 2 Might. | Werte addieren sich (nach Grundregel). |
| **Trapper's Instinct** | Whenever one of your Traps triggers, apply 10 Mark to that enemy first and gain 1 Momentum. | Werte addieren sich (nach Grundregel). |
| **Firing Line** | At the start of your turn, ALL heroes gain 3 Cover. | Werte addieren sich (nach Grundregel). |
| **Steady Vigil** | Cover no longer fades at the start of your turn. Instead, it grows by 2. | Wachstum addiert sich (nach Grundregel). |
| **Eternal Vigil** | Each Cover fires 2 times instead of once. | 2 Schüsse; zweite Kopie oder Foil 3 Schüsse, höchstens 3. |
| **Endless Hunt** | Marks no longer fade. When a Marked enemy dies: move its Marks to a random enemy, draw 1 card. | Schalter; weitere Kopie nach Grundregel. |
| **Killing Ground** | At turn start: Trap the enemy with the most Marks (12 damage, Crit at 20+ Marks). | Fallenschaden addiert sich (+12 je Kopie, Fallen-Stapelregel). |

## Plaguedoctor

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **Heart of Venom** | Poisoning an enemy poisons you by 1. At 10 self-inflicted Poison: use it up, gain 2 Energy, draw 2. | Stufen-Buff: beste Stufe × Kopien (Foil-Kopie ×1,5). |
| **Plague Engine** | At the end of your turn, each Poisoned enemy gains 3 Poison (+2 more if you are Poisoned). | Werte addieren sich: 1× 3, 2× 6, 3× 9, Normal + Upgrade 3+5, Foil + Normal 5+3. |
| **Self-Inflicted Mutation** | When Poison is applied to you: +2 damage per hit. 10 self-inflicted Poison: double damage. | Werte addieren sich: 1× 2, 2× 4, 3× 6, Normal + Upgrade 2+3, Foil + Normal 3+2. |
| **Venom Lord** | Your attack hits apply 1 extra Poison. | Werte addieren sich: 1× 1, 2× 2, 3× 3, Normal + Upgrade 1+2, Foil + Normal 2+1. |
| **Venom Tolerance** | Until the end of the fight: at the end of each round in which you are Poisoned, heal 2 HP. | Werte addieren sich: 1× 2, 2× 4, 3× 6, Normal + Upgrade 2+3, Foil + Normal 3+2. |
| **Fever Pitch** | At the start of your turn, each Infected enemy gains 2 Virulence. | Werte addieren sich: 1× 2, 2× 4, 3× 6 Virulence je Infected-Gegner zu Zugbeginn. |
| **Herald of Pestilence** | Attack cards of every hero add 2 more Virulence to Infected enemies. | Werte addieren sich: 1× +2, 2× +4, 3× +6 Virulence pro Angriffskarte (teamweit). |
| **Endless Plague** | Nach einem Outbreak startet die Infection mit Virulence × Summe der Kopien neu. Kartentext: 100 % (Foil 150 %), ungebremst. | Kopien addieren ihren Anteil (Normal 100 %, Foil-Kopie 150 %). Normal + Foil = 250 %. Stapelregel nur im Status-Tooltip („Played 2×“). |
| **Wasting Sickness** (`dbWaste`, Legendary Power) | Infizierte Gegner machen X % weniger Schaden je Virulence, bis zur Obergrenze (Normal 30, Upgrade 40, Foil 45, Foil+Upgrade 60 %). | Obergrenze steigt nicht durch Kopien. Jede Kopie erhöht den Prozentsatz je Virulence um 1 % (Foil-Kopie zählt 1,5). Harte Grenze 75 %. Bleibt bis Kampfende, auch wenn der Wirker stirbt. Mehrere Plaguedoctors: der stärkere Wert zählt. Bolster und Equilibrium erhöhen den Prozentsatz je Virulence, nicht die Obergrenze. Gamble würfelt den Prozentsatz. |
| **Tainted** (`dbTaint`, Gegner-Debuff, Karte Tainted Edge) | Diese Runde legen Angriffskarten aller Helden auf den infizierten Gegner N statt 1 Virulence. Pro Karte und Ziel einmal. N: 3 / 4 / 5 / 6 (Normal / Upgrade / Foil / Foil+Upgrade). | Kopien (und Thousand Cuts) addieren N (3 + 4 = 7). Dauer: diese Runde, endet am Rundenende. Stärke im Tooltip. Malice und Equilibrium erhöhen N, Virulent legt zusätzlich Virulence. |

## Diss Rapper

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **G.O.A.T.** | Your Choose cards always do both sides. If already active: draw 2 cards instead. | Schalter ohne Steigerung: Ist der Buff schon aktiv, zieht die Karte stattdessen 2 Karten (steht auf der Karte). |
| **Haters Gonna Hate** | Whenever you gain Boo, a random enemy takes 2 damage. | Werte addieren sich: 1× 2, 2× 4, 3× 6, Normal + Upgrade 2+3, Foil + Normal 3+2. |
| **Hype Train** | Whenever you gain Cheer, a random hero gains 2 Block. | Werte addieren sich: 1× 2, 2× 4, 3× 6, Normal + Upgrade 2+3, Foil + Normal 3+2. |
| **Platinum Record** | Ovation and Shutdown need 3 fewer stacks. | 3 Stapel weniger pro Kopie: 1× 7, 2× 4 (Minimum 4). |
| **Riot Starter** | Tumult hits deal +2 damage, and Tumult only uses up half of your stacks. | Werte addieren sich: 1× 2, 2× 4, 3× 6, Normal + Upgrade 2+3, Foil + Normal 3+2. |
| **World Tour** | Gain 2 Cheer and 2 Boo at the start of each of your turns. | Werte addieren sich: 1× 2, 2× 4, 3× 6, Normal + Upgrade 2+3, Foil + Normal 3+2. |
| **Shots Fired** (`drShots`, Rare Power, neu 17.12., `ev2/c30/dissrap2.js`) | Legt der Held einem Gegner einen Debuff auf, bekommt ihn auch 1 weiterer zufälliger Gegner (Foil 2). Jede Kopie gibt +1 Boo (26.12.). | Zahlen addieren sich: jede Kopie erhöht die Zahl der Kopierziele (1 + 1 = 2). |
| **Royalties** (`drRoyal`, Epic Power) | Bei Ovation, Shutdown oder Tumult (auch über Encore) +1 Energie (Upgrade 2), höchstens 2 pro Zug. Foil zieht zusätzlich 1 Karte. | Energie je Auslösung addiert sich, die Grenze bleibt insgesamt 2 pro Zug (steht im Tooltip). |
| **Hype Man** (`drHypeMan`, Legendary Power) | Zu Zugbeginn verliert jeder Held 2 Stapel (Upgrade 3) eines zufälligen Debuffs, +1 Hype (Foil 2) je vollständig entferntem Debuff. Hype = Cheer-Seite. | Zahlen addieren sich: jede Kopie erhöht die Zahl der entfernten Stapel. |
| Applied-Zähler (`drAppl`) | Zählt die diese Runde angewandten Debuff-Stapel für Clean Version. Gesperrt, kein Buff, nur sichtbar mit Clean Version im Deck. | – |

## Dreamweaver

Seit 19.12.: Lingering Dreams erhöht Dream nur noch durch die Angriffe des Dreamweavers selbst.

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **A Thousand Sleeping Eyes** | Your attacks give enemies with Dream 1 more Dream. Every Nightmare draws you 1 card. Each effect: max 3 times per round. | Stufen-Buff: beste Stufe × Kopien (Foil-Kopie ×1,5). Die Grenze (3-mal je Effekt und Runde) steigt nicht mit Kopien. |
| **Dream Eater** | Dream stacks up to 20 (Nightmare at 20). Nightmares deal double damage. Reality Distortion steps become 6+, 12+ and 18+. | Nightmare-Schaden ×(1 + Kopien): 1× doppelt, 2× dreifach, 3× vierfach. Dream-Grenze bleibt 20. Upgrade-Kopie: jeder Nightmare zieht 1 Karte pro Kopie. |
| **Dreamcatcher** | Whenever an enemy has a Nightmare, heal ALL heroes 3 HP. | Werte addieren sich: 1× 3, 2× 6, 3× 9, Normal + Upgrade 3+5, Foil + Normal 5+3. |
| **The Hour of Awakening** | Delayed. From next round on, at the start of each of your turns, deal 18 damage to ALL enemies (each hit triggers Lingering Dreams). | Werte addieren sich: 1× 18, 2× 36, 3× 54, Normal + Upgrade 18+24, Foil + Normal 27+18. |
| **Dream Within a Dream** | Whenever you play a Dreamcopy, deal 3 damage to a random enemy and gain 3 Block. | Werte addieren sich: 1× 3, 2× 6, 3× 9 Schaden und Block je Dreamcopy. |
| **Lucid Dreamer** | If you have 4 or more Lucidity: whenever you play a Dreamcopy, draw 1 card. | Werte addieren sich: 1× 1, 2× 2, 3× 3 Karten je Dreamcopy. Schwelle 4 Lucidity, mit Foil 3 (Foil verdoppelt die Schwelle nie). |

## Druide

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **Avatar of the Wild** | At the start of each of your turns, choose the Spirit you transform into (this generates its Spirit Card as usual). | Automatische Auslösungen der Spiritkarte = (1 bei mindestens einer Upgrade-Kopie) + 1 je weitere Kopie. 1× Normal 0, 2× Normal 1, Upgrade 1, 2× Upgrade 2, Normal + Upgrade 2. |
| **Heart of the Forest** | At the end of each of your turns, ALL heroes heal 5 HP and gain 5 Block. | Werte addieren sich: 1× 5, 2× 10, 3× 15, Normal + Upgrade 5+7, Foil + Normal 8+5. |
| **Plague Garden** | At the start of each of your turns, apply 2 Poison to ALL enemies. | Werte addieren sich: 1× 2, 2× 4, 3× 6, Normal + Upgrade 2+3, Foil + Normal 3+2. |
| **Spirit Communion** | Whenever you would generate a Spirit Card, generate 2 copies instead. | Spiritkarten: 1 + Kopien Exemplare (1× 2, 2× 3). Upgrade-Bonus der Spiritkarten einmal. |
| **Spirit Bond** | Karte Spirit Bond: die nächsten 1 (Upgrade 2) gespielten Spirit Cards (jeder Spirit) bekommen den Bonus ihres Spirits (Wolf Weak/Vuln, Bear Block, Deer Heal, Raven Draw, Spider Poison). | Zahl addiert; jede gespielte Spirit Card verbraucht 1; Werte = je Feld das Maximum der gespielten Bonds (Gems/Upgrade/Foil); gilt nur im aktuellen Kampf; nicht entfernbar. |
| **Spirit Wolf** | Whenever you play a Spirit Card, deal 7 damage to a random enemy. | Werte addieren sich: 1× 7, 2× 14, 3× 21, Normal + Upgrade 7+9, Foil + Normal 11+7. |
| **Web of Life** | At the start of each enemy turn, heal ALL heroes 25% of the Poison on ALL enemies combined. | Werte addieren sich: 1× 25, 2× 50, 3× 75, Normal + Upgrade 25+40, Foil + Normal 38+25. |
| **White Hart** (neu 06.12., Epic, 3 Energie) | At the end of your turn, the hero with the fewest HP heals 3 HP (Upgrade 4). In Deer Spirit: ALL heroes heal instead. Status `whiteHart`. | Werte addieren sich: 1× 3, 2× 6, 3× 9 (im Deer Spirit an alle Helden). |

## Drunk Master

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **Bottomless Gourd** | Your attacks deal +2 damage per hit. | Werte addieren sich: 1× 2, 2× 4, 3× 6, Normal + Upgrade 2+2, Foil + Normal 3+2. |
| **Drunken Thief** | Absorb gives you 50% more Block. | Werte addieren sich: 1× 1, 2× 2, 3× 3, Normal + Upgrade 1+1, Foil + Normal 1+1. |
| **Ehh, He Touched Me** | Whenever an enemy hit removes Block from you: apply 1 Poison to a random enemy per Block removed. | Werte addieren sich: 1× 1, 2× 2, 3× 3, Normal + Upgrade 1+1, Foil + Normal 2+1. |
| **Hiccup Combo** (Status, seit 03.12.) | Attack: repeats whenever an ally plays a card this turn (max 5, Upgrade 6). Spark Arrows der Verbündeten zählen mit. | Jede gespielte Hiccup Combo zählt ihre eigenen Wiederholungen (max je Karte); Status zeigt Rest und gewählten Offensive-Modus. |

## Elemental Mage

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **Avatar of the Elements** | Fire cards apply 2 more Burn, Ice cards 2 more Ice, and every 3rd Lightning card gains +1 hit. | Stufen-Buff: beste Stufe × Kopien (Foil-Kopie ×1,5). |
| **Eternal Flame** | Burn on enemies no longer decreases – it grows by 2 each turn instead. | Burn wächst um 2 pro Kopie und Runde (2× +4, 3× +6). |
| **Infinite Circuit** | Whenever a Lightning card hits the same enemy 4 times in one turn, your next Lightning card gains +2 hits. | Stufen-Buff: beste Stufe × Kopien (Foil-Kopie ×1,5). |
| **Storm Engine** | Every 3rd Lightning card you play gains +3 hits. | Stufen-Buff: beste Stufe × Kopien (Foil-Kopie ×1,5). |
| **Thermal Shock** | Whenever you apply Ice to an enemy, also apply 1 Burn per Ice stack. | Werte addieren sich: 1× 1, 2× 2, 3× 3, Normal + Upgrade 1+1, Foil + Normal 2+1. |

## Nightblade

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **Hunter's Mark** | Until the end of the fight: your Back Attacks deal 8 more damage. | Werte addieren sich: 1× 8, 2× 16, 3× 24, Normal + Upgrade 8+11, Foil + Normal 12+8. |
| **Open Season** | Whenever one of your Back Attack cards hits a Vulnerable enemy, gain 4 Block (once per card). | Werte addieren sich: 1× 4, 2× 8, 3× 12, Normal + Upgrade 4+6, Foil + Normal 6+4. |
| **Steel Cadence** | Whenever you play a Follow up card, the last enemy takes 3 damage. | Werte addieren sich: 1× 3, 2× 6, 3× 9 Schaden je Follow-up-Karte. |
| **Endless Edge** | Your Follow up cards always count as Combo and deal 3 more damage. | Werte addieren sich: 1× 3, 2× 6, 3× 9 Zusatzschaden. |
| **Flawless Sequence** | The first time each turn a Combo effect works, draw 1 card and gain 1 Energy. | Energie bleibt bei 1 je Zug; gezogene Karten addieren sich: 1× 1, 2× 2, 3× 3 (einmal pro Zug). |

## Gladiator

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **Arena Veteran** | Your first Attack each turn deals +3 damage. | Werte addieren sich: 1× 3, 2× 6, 3× 9, Normal + Upgrade 3+5, Foil + Normal 5+3. |
| **Colosseum Champion** | Whenever you kill an enemy: gain 10 Block, your next Attack deals +10 damage. | Stufen-Buff: beste Stufe × Kopien (Foil-Kopie ×1,5). |
| **Counterhit** | Whenever you are attacked and still have Block after the hit, deal damage equal to your remaining Block back to the attacker. | Werte addieren sich: 1× 100, 2× 200, 3× 300, Normal + Upgrade 100+150, Foil + Normal 100+100. |
| **Gladiator's Endurance** | Whenever you take damage while you have Block, gain 3 Block at the start of your next turn. | Werte addieren sich: 1× 3, 2× 6, 3× 9, Normal + Upgrade 3+5, Foil + Normal 5+3. |
| **Iron Gladiator** | Whenever you gain Block, your next Attack gains +2 damage. | Werte addieren sich: 1× 2, 2× 4, 3× 6, Normal + Upgrade 2+4, Foil + Normal 3+2. |
| **King of the Arena** | Whenever you gain Block, your next Attack gains +2 damage. Whenever you deal Attack damage, gain 3 Block. Whenever you kill an enemy, gain 1 Energy. | Stufen-Buff: beste Stufe × Kopien (Foil-Kopie ×1,5). |
| **Master of Combat** | Every third Attack you play gains Crit and +10 damage. | Stufen-Buff: beste Stufe × Kopien (Foil-Kopie ×1,5). |
| **Prize Fighter** | Whenever an Attack with your Counterstrike bonus kills an enemy, gain 10 Gold. | Werte addieren sich: 1× 10, 2× 20, 3× 30, Normal + Upgrade 10+15, Foil + Normal 15+10. |
| **Unbreakable Champion** | The first time each turn you fall below 50% HP: gain 20 Block and 1 Energy. | Stufen-Buff: beste Stufe × Kopien (Foil-Kopie ×1,5). |
| **Unbreachable** (`gunbreach`, Legendary Power, 3 Energie) | Behaltener Block bis Kampfende (`gBwkPerm`), Obergrenze 30 / 40 / 45 / 60 (Foil 45 / 60). Sofort-Block 10 / 13 / 15 / 20. | Obergrenzen addieren sich (30 + 40 = 70). Tooltip: „Played 2x: keep up to 70 Block“. Radius-Gem: Mitspieler erhalten den Status mit gleicher Stärke, Summe mit eigenen Kopien. |
| **Testudo** (`gtestudo`, Rare Block, 2 Energie) | Nutzt `gmBwk`, behält 50 % (Foil 75 %) des Blocks für einen Zug. | Höchster Wert gilt, keine Addition (2× Testudo bleibt bei 50 %). Testudo und Bulwark-Gem: der größere Wert. |

Zu Zugbeginn gilt: behalten wird max(floor(Block × Prozent), min(Block, Obergrenze)). Der Block wächst nicht über die Obergrenze hinaus.

## Knockout

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **Down With All of You** | Your next Counter Punch hits ALL enemies. If it is already a Splash Attack: it hits ALL enemies for the rest of the fight and you gain 2 Power. | Zähler: so viele nächste Counter Punches treffen ALLE, wie Kopien gespielt wurden. |
| **Tricked You** | You gain double Fury for every hit you take. | Fury pro erlittenem Treffer ×(1 + Kopien): 1× doppelt, 2× dreifach. +1 Power pro Upgrade-Kopie. |
| **Your Mate Too!** | Your Counter Punch becomes a Splash Attack. Gain 2 Fury. | Splash-Ziele nehmen 50 % pro Kopie (2× = voller Schaden, höchstens 100 %). Fury pro Ausspielen wie gedruckt. |

## Melody

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **Anthem** | ALL heroes gain 1 Might. Vanish | Werte addieren sich: 1× 1, 2× 2, 3× 3, Normal + Upgrade 1+1, Foil + Normal 2+1. |
| **Magnum Opus** | Up to 5 unspent Cheer carry over to the next round. | Übertrag: 5 Cheer pro Kopie (1× 5, 2× 10, 3× 15). Mit einer Upgrade-Kopie: aller Cheer. |
| **Metronome** | Gain 1 Cheer at the start of each round. | Werte addieren sich: 1× 1, 2× 2, 3× 3, Normal + Upgrade 1+2, Foil + Normal 2+1. |
| **Polyphony** | You can have 2 Melodies active at once. | Aktive Melodien = 1 + Kopien (1× 2 Melodien, 2× alle 3). |
| **Sustain** | Your overhealing becomes Block (max 6 per heal). | Werte addieren sich: 1× 6, 2× 12, 3× 18, Normal + Upgrade 6+10, Foil + Normal 9+6. |

## Pop Idol

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **Chart Topper** | Your max Cheer is 30. Gain 1 Cheer at the start of each of your turns. | Max Cheer 20 + 10 pro Kopie (1× 30, 2× 40, 3× 50). Cheer pro Zug: beste Stufe × Kopien (Normal 1, Upgrade 2). |
| **Legends Never Die** | Once per fight: instead of dying, survive with 1 HP, fill your Cheer to max and take the Spotlight. | Eine Rettung pro Kopie (2 Kopien = 2× überleben). Upgrade-Kopien werden zuerst verbraucht (mit 15 Block). |
| **Prismatic Stage** | The Spotlight can be on 2 heroes. | Spotlight auf 1 + Kopien Helden (1× 2, 2× 3, 3× 4). |
| **Stage Presence** | Star Power gives +1 damage per 2 Cheer instead of 3. | Cheer pro +1 Star Power: 1× 2, 2× 1 (Minimum 1). |
| **Superstar** | Encore costs 1 less Cheer. Whenever you Encore, draw 1. | Encore kostet 1 Cheer weniger pro Kopie (mindestens 1). Zieht 1 Karte pro Encore (Foil 2). |
| **The Show Must Go On** | You no longer lose Cheer when hit. Gain 1 Cheer whenever an enemy hits you. | Kein Cheer-Verlust bei Treffern; +1 Cheer pro Treffer pro Kopie (Foil +2). |

## Rift Architect (neu seit 03.12.)

Helden-Status: **Portal** (Ladungen addieren sich, max 9), **Time Fold** (wartende Effekte, max 4). Runen sind keine Buffs.

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **Runic Resonance** | Whenever you play a card with a Rune, gain 1 Momentum. | Werte addieren sich. |
| **Perpetual Engine** | At the start of your turn, gain 2 Momentum. | Werte addieren sich. |
| **Kinetic Insight** | Whenever you spend Momentum, draw 1 card. | Werte addieren sich. |
| **Living Runes** | Whenever you play a card with a Rune, draw 1 card (max 2 per turn, Upgrade 3). | Obergrenzen addieren sich (Normal + Upgrade = 5 pro Zug). |
| **Open Rift** | At the start of your turn, the hero with the fewest Portal gains 1 Portal. | Werte addieren sich. |
| **Infinite Corridor** | Relay no longer uses up Portal. | Stufen-Buff (beste Stufe); ab der 2. Kopie zusätzlich +2 Block je weiterer Stufe bei Relay. |
| **Keystone** | Your cards with a Rune have Relay. | Stufen-Buff (beste Stufe); ab der 2. Kopie +1 Momentum je weiterer Stufe. |
| **Kinetic Bulwark** | At the end of your turn, ALL heroes gain Block equal to your Momentum. | Werte addieren sich (Block = Momentum × Kopien). |
| **Relay Beacon** (Status) | Die 2. Relay-Karte im Zug wirkt mit +50 %. | Schalter. |
| **Event Horizon / Blueprint** (Zug-Status) | siehe Karte | Werte addieren sich. |

## Soulbinder (Chainweaver, Runebinder, Soulforger)

Seit dem Rework (15.12.) sind alle drei Subklassen wieder spielbar. Die Power-Karten geben Status für den Rest des Kampfes (Vanish am Ende). Quellen: `ev2/c30/chain_misc.js`, `rune_ui.js`, `sforge_cards.js`, Kartendaten `*_cards_data.js`.

Status-Zahl `n` = Stapel der Power-Karte. Stapeln heißt: Werte addieren sich, außer wo „Stufe“ steht.

**Chainweaver (`cw`)** – Soulbind-Mechanik, Soul Mend, Soul Essence.

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **Steady Weave** (uncommon) | Wenn ein Soulbind abschließt, erhält der Held, der die Karte gespielt hat, Block. | Werte addieren sich (Status `cwSteady`). |
| **Taut Weave** (rare) | Deine Soulbinds geben mehr Resonating (Werte je Variante, siehe Karte). | Werte addieren sich (Status `cwTaut`, %). |
| **Overflowing Grace** (rare) | Heilung über max HP wird zu Block. | Multiplikator: Zahl der Stapel („n times as much“, Status `cwGrace`). |
| **Guardian Network** (epic) | Jedes Soul Mend gibt zusätzlich Block (Status `cwGuard`). | Werte addieren sich. |
| **Soul Retribution** (epic) | 50 % (bzw. 75 %) der geheilten HP werden als Schaden an den vorderen Gegner gegeben (Status `cwRetri`). | Werte addieren sich (%). |
| **Ever-Turning Spindle** (epic) | Zu Beginn jeder Runde +1 Soul Essence (Status `cwSpindle`). | Werte addieren sich. |
| **The Living Weave** (legendary) | Wenn ein Soulbind abschließt, erhalten ALLE Helden Block (Status `cwLiving`). | Werte addieren sich. |
| **Heart of the Network** (legendary) | Soul Mend heilt mehr HP (Werte je Variante, Status `cwHeart`). | Werte addieren sich. |

Weitere Status ohne Karte: `cwBast` (Bastion of Threads, Block je abgeschlossenem Soulbind), `cwSurv` (Unseverable, flag, 1 Überleben pro Runde). Die Power-Status `cwGuard`, `cwRetri`, `cwGrace`, `cwHeart`, `cwSpindle`, `cwTaut`, `cwSteady`, `cwLiving`, `cwSurv` sind `locked` (nicht entfernbar).

**Runebinder (`rb`)** – Imprint, Runic Infusion, Edge, Fortify, Mending, Prime.

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **Greater Inscription** (rare) | Edge aus Runic Infusion macht mehr Schaden (Werte je Variante, Status `rbGreater`). | Werte addieren sich. |
| **Enduring Glyphs** (rare) | Edge, Fortify und Mending, die du anwendest, erhalten Ladungen (max 5, Status `rbEndure`). | Werte addieren sich. |
| **Runic Preservation** (rare) | Das erste Mal je Runde, dass ein Edge, Fortify oder Mending im Team genutzt wird, behält die Ladung (Status `rbPres`). | Mehr Kopien: die ersten 2 Nutzungen je Runde (Zahl addiert sich). |
| **Runic Convergence** (epic) | Der erste Imprint je Runde wird auch auf eine andere passende Karte derselben Hand übertragen (Status `rbConv`). | Mehr Kopien: die ersten 2 Imprints je Runde. |
| **Living Script** (epic) | Wenn ein Imprint im Team keine Ladung mehr hat, wird ein zufälliger Imprint (nicht Echo) auf eine andere passende Karte übertragen (Status `rbLiving`). | Max 3 × Stapel Übertragungen je Runde. |
| **Master Engraver** (legendary) | Runic Infusion wendet Edge auf weitere Angriffe an (Werte je Variante, Status `rbMaster`). | Werte addieren sich. |

Prime (`rbPrime`) ist kein Buff, sondern der Status „Primed“ eines Imprints für die nächste passende Karte. Weitere Status: `rbGreater`, `rbEndure`, `rbMaster`, `rbPres`, `rbConv`, `rbLiving` (`RB_STATUS`, werden bei Kampfende gelöscht).

**Soulforger (`sf`)** – Threat, Prepare, Anticipation, Tailored Gifts. Gifts zählen nicht als Buffs.

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **Forge Routine** (rare) | Soulforge tempert zusätzlich die Preparations des geschützten Helden (Status `sfRoutine`). | Ab 2. Kopie: „grants 2 more Block“ (Werte addieren sich). |
| **Spiteforged** (epic) | Jeder Held, der Prepared Block erhält, bekommt zusätzlich Thorns pro Runde (Werte je Variante, Status `sfSpite`). | Werte addieren sich. |
| **Master of Contingencies** (legendary) | Ein Anticipation-Effekt löst am höchsten Schwellwert einmal mehr aus (Status `sfMoC`). | Stapel: weitere Auslösungen (`sfMoCf`, Prozent addieren sich). |
| **Nothing Wasted** (legendary) | Nach jedem Feindzug wird ein Prozentsatz des Rest-Blocks als Prepared Block gegeben, mit Maximum (Werte je Variante, Status `sfNW`). | Prozent und Maximum addieren sich. |
| **Soul Attunement** (legendary) | Erhält ein Held ein Tailored Gift, bekommt er Block (Werte je Variante, Status `sfAtt`). | Werte addieren sich. |
| **Undying Forge** (legendary) | Jede Runde wird für den geschützten Helden ein Tailored Gift vorbereitet (Defensiv bei In Danger, sonst Offensiv; Foil-Variante als Foil-Gift) (Status `sfUndying`). | Ab 2. Kopie zusätzliche Gifts pro Runde. |

Weitere Status: `sfTitan` (Titan's Protection, locked) und `sfSurvive` (Against All Odds, locked).



## Stormweaver (neu seit 03.12.)

Status: **Thundercloud** (Ressource, addiert, max 100), **Lightning Rod** (Debuff mit Dauer, Züge addieren sich), **Branded** (Debuff für den Kampf, Bonus-Schaden addiert, springt beim Tod), **Supercharge** (1 Zug, Schaden addiert), **Lingering Clouds** (1 Zug, Regel), **Eye of the Hurricane** (bis zum nächsten Zug, Wolke je Angriff addiert).

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **Crackling Aura** | Whenever you play a Spark Arrow, gain 2 Block. | Werte addieren sich. |
| **Brewing Tempest** | Whenever you play a Skill or Block, gain 1 Thundercloud. | Werte addieren sich. |
| **Ion Tips** | Your Spark Arrows deal +2 damage. | Werte addieren sich. |
| **Storm Rhythm** | Whenever you gain Momentum, gain 1 Thundercloud. | Werte addieren sich. |
| **High Voltage** | Your Thundercloud bolts deal +1 damage (Upgrade +2). | Werte addieren sich. |
| **Capacitor** | When you play your 2nd Spark Arrow each turn, gain 1 Energy. | Werte addieren sich. |
| **Endless Storm** | Chain Lightning triggers on every 2nd card. | Jede weitere Kopie +1 Spark Arrow pro Auslösung. |
| **Perfect Storm** | Your Thundercloud no longer disperses. At the end of your turn it strikes, then keeps half. | 50 % behalten; jede weitere Kopie +25 %, höchstens 100 %. |
| **Living Lightning** | Whenever you play 2 Spark Arrows, draw 1 card. Spark Arrows no longer fade. | Jede weitere Kopie: +1 Thundercloud pro gespieltem Spark Arrow (Foil-Kopie zählt als 1). |
| **Shared Sky** | At the start of your turn, every hero adds 1 Spark Arrow to their hand. | Spark Arrows pro Held addieren sich. |

## Street Fighter

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **Nice Suit!** | Gain 5 Block at the start of each of your turns. | Werte addieren sich: 1× 5, 2× 10, 3× 15, Normal + Upgrade 5+7, Foil + Normal 8+5. |
| **Pyramid Scheme** | Gain 1 Energy at the start of each of your turns. Every enemy gets 5 Deserves a Beating each turn. | +1 Energie und 5 Deserves a Beating pro Kopie und Zug. |
| **Stock Market Genius** | Initiate. +3 Gold per cashed-in Deserves a Beating stack (max 30 per fight). | Werte addieren sich: 1× 30, 2× 60, 3× 90, Normal + Upgrade 30+45, Foil + Normal 45+30. |

## Thief

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **Fat Purse** | Gain 4 Block at the start of each of your turns. | Werte addieren sich: 1× 4, 2× 8, 3× 12, Normal + Upgrade 4+6, Foil + Normal 6+4. |
| **Riches to Power** | Greed grants +1 damage per hit for every 25 Gold instead (max +20 at 500 Gold). | Rate und Deckel wachsen: 1× +1 pro 25 Gold (max +20), 2× +2 pro 25 Gold (max +40), Normal + Upgrade max +50. |
| **The Golden Empire** | Gain 2 Gold per card played. +1 damage per hit per 50 Gold, +2 more at 200+ Gold. | Werte addieren sich: 1× 2, 2× 4, 3× 6, Normal + Upgrade 2+3, Foil + Normal 3+2. |
| **Sore Loser** | Whenever you roll 1 or 2, deal 5 damage to a random enemy and gain 5 Block. | Werte addieren sich: 1× 5, 2× 10, 3× 15 Schaden und Block. |
| **Hot Dice** | Whenever you hit a Jackpot, deal 8 damage to ALL enemies. | Werte addieren sich: 1× 8, 2× 16, 3× 24. |
| **Shared Fortune** | Whenever you hit a Jackpot, ALL heroes gain 1 Energy. | Werte addieren sich: 1× 1, 2× 2, 3× 3 Energie für alle Helden (Foil zusätzlich 1 Karte ziehen). |
| **Lady Luck** | Whenever you roll a 1, it counts as a 6. | Stufen-Buff: ab 2 Kopien zählt auch eine 2 als 6. |

## Thornwarden

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **Avatar of the Guardian** | Taunts last 1 turn longer. You gain 50% more Block. Whenever an ally takes damage, gain 5 Thorns. Whenever you are hit, heal 5 HP. | Stufen-Buff: beste Stufe × Kopien (Foil-Kopie ×1,5). |
| **Celestial Fortress** | Whenever you Taunt, ALL heroes gain 10 Block. Whenever you gain Block, gain 3 Thorns. | Stufen-Buff: beste Stufe × Kopien (Foil-Kopie ×1,5). |
| **Divine Bastion** | Whenever you gain Block, heal yourself for 20% of it. | Werte addieren sich: 1× 20, 2× 40, 3× 60, Normal + Upgrade 20+30, Foil + Normal 30+20. |
| **Enduring Thorns** | At the start of your turn you keep 50% of your Thorns. | Jede Kopie halbiert den Thorns-Verlust, eine Upgrade-Kopie zählt doppelt. 1× 50 %, 2× 75 %, 3× 87,5 %, Upgrade 75 %, 2× Upgrade 93,75 %, Normal + Upgrade 87,5 %. Foil: 1 Energie billiger, sonst gleich. |
| **Retribution Incarnate** | Whenever you gain Thorns, gain 50% more. Your Thorns deal double damage. Gain 5 Thorns at the start of each turn. | Stufen-Buff: beste Stufe × Kopien (Foil-Kopie ×1,5). |
| **Retributive Aura** | Your Thorns deal 50% more damage. | Werte addieren sich: 1× 50, 2× 100, 3× 150, Normal + Upgrade 50+75, Foil + Normal 75+50. |
| **Thorned Halo** | Whenever you gain Block, gain Thorns equal to 25% of it. | Werte addieren sich: 1× 25, 2× 50, 3× 75, Normal + Upgrade 25+40, Foil + Normal 38+25. |
| **Unbreakable Faith** | Whenever you fall below 50% HP (once per turn): gain 15 Block and 10 Thorns. | Stufen-Buff: beste Stufe × Kopien (Foil-Kopie ×1,5). |

## Tidecaller

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **Abyssal Commander** | Servants you summon gain +3 attack. All your Servants gain +3 attack now. | Werte addieren sich: 1× 3, 2× 6, 3× 9, Normal + Upgrade 3+4, Foil + Normal 5+3. |
| **Abyssal Instincts** | Whenever you summon a Servant, it gains +2 attack. | Werte addieren sich: 1× 2, 2× 4, 3× 6, Normal + Upgrade 2+3, Foil + Normal 3+2. |
| **Abyssal Mutation** | Whenever a Servant attacks, it gains +2 attack. From 20 attack, it attacks twice. | Werte addieren sich: 1× 2, 2× 4, 3× 6, Normal + Upgrade 2+3, Foil + Normal 3+2. |
| **Apex Predator** | While you have exactly 1 Servant, it attacks one more time each turn. | Mit genau 1 Diener: +1 Angriff pro Kopie (Foil +2). |
| **Heart of the Abyss** | Drowned Spawns also deal 50% of their attack to ALL enemies. Your Drowned Spawns gain +3 attack now. | Drowned Spawns treffen ALLE mit 50 % ihres Angriffs pro Kopie (2× = 100 %). „+3 Angriff jetzt“ wirkt bei jeder Kopie. |
| **The Awakening** | At 20 Depth: spend it all and summon The Sleeping One (20 damage) for free. | Angriffswert der Sleeping One addiert sich (20 + 20 = 40); sie erscheint weiterhin einmal. |

## Brawler (alle Subklassen)

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **Come At Me** | Whenever an enemy attacks the hero, that enemy gains 1 Vulnerable. | Werte addieren sich: 1× 1, 2× 2, 3× 3 Vulnerable pro Angriff (Mehrfachtreffer einer Aktion zählen 1×, Taunt-Zusatzangriff extra). Foil-Kopie 2. |
| **Safety Net** | Gain 2 Guard at the start of each of your turns. | Werte addieren sich: 1× 2, 2× 4, 3× 6, Normal + Upgrade 2+2, Foil + Normal 3+2. |

## Archer (alle Subklassen)

Die allgemeinen Archer-Karten (seit 03.12.: Loose Arrow, Hunter's Crouch, Twin Arrows, Scout Ahead, Leather Guard, Heavy Draw, Volley, Field Dressing) enthalten keine Power-Karte. Die alte Ranger-Karte Master Plan ist gelöscht.

## Drunk Master (Ergänzung 06.12.)

Quelle: `ev2/c30/drunken.js`. Zahlen addieren sich, außer bei Iron Liver (Obergrenze) und Thousand-Cup Sage (Obergrenze 75 %).

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **Prickly Drunk** | Trifft ein Gegner mit Poison den Helden, gibt er 3 Poison zurück; mit Burn 3 Burn. Status `dmzPrickly`. | Zahlen addieren sich: 2 Kopien geben 6 Poison bzw. Burn je Treffer. |
| **Tipsy Insight** | Zu Rundenbeginn 1 Extrakarte, solange ein Gegner Poison oder Burn hat. Status `dmzInsight`. | Zahlen addieren sich: 2 Kopien ergeben 2 Extrakarten. |
| **Leeching Fumes** | Ticken Poison und Burn in einer Runde beim selben Gegner, heilt der Held 6 HP, einmal pro Runde. Status `dmzLeech`. | Zahlen addieren sich: 2 Kopien heilen 12 HP. |
| **Iron Liver** | Rundenbeginn: 1 Heldendebuff entfernen, dann 1 Block je 2 Poison und Burn auf ALLEN Gegnern. Status `dmzLiver`, Zahl = Obergrenze (12, Upgrade 16). | Obergrenze addiert sich (2 Kopien: 24). Debuff-Entfernung und Block werden mit der Kopienzahl multipliziert, Block höchstens bis zur Obergrenze. |
| **Thousand-Cup Sage** | 2 Schaden 6×, je Treffer 1 Poison. Gegner mit DoT machen bis zum nächsten eigenen Zug 25 % weniger Schaden an allen Helden. Status `dmzSage`. | Jede Kopie addiert 25 %, höchstens 75 %. Stapelt mit Weak. |

## Street Fighter Gold-Stil (neu 06.12.)

Quelle: `ev2/c30/sf_gold.js`.

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **On the Take** | Bestochene Gegner nehmen 2 mehr Schaden je Treffer von jedem Helden. Status `sfTake`. | Zahlen addieren sich: 2 Kopien ergeben +4 je Treffer. |
| **Payroll** | Rundenbeginn: 5 Gold zahlen, ein zufälliger Gegner erhält 1 Bribed. Status `sfPayroll`. | Zahlen addieren sich: 2 Kopien ergeben 2 Bribed je Runde, Goldkosten bleiben bei 5. |
| **Kingpin** | Bestochene Gegner (keine Bosse oder Elites) greifen statt eines Helden einen anderen Gegner an. Status `sfKingpin`. | Stufen-Buff (Schalter, Maximum). Der Schaden wird mit der Kopienzahl multipliziert (×2 bei zwei Kopien). |
| **Hired Muscle** | 15 Gold zahlen (Foil 10), der nächste Angriff des Ziels wird zweimal gespielt. Status `sfMuscle`. | Jede Kopie zahlt eigene 15 Gold und fügt +1 Wiederholung hinzu (Status addiert sich). |
| **Breach of Contract** (Debuff, `sf_bribe2.js`, 01.01.) | 10 Gold zahlen, 2 Bribed (Foil 3). Solange das Ziel Bribed ist, erhält es bei jedem Angriff 5 (Upgrade 8) Deserves a Beating. Status `sfFine`, endet mit Bribed. | Zahlen addieren sich: 2 Kopien ergeben 4 Bribed und 10 Deserves a Beating je Angriff. |

## Knockout (Ergänzung 06.12.)

Quelle: `ev2/c30/ko_new.js`. Standard-Buff-Pfad (Zahlen addieren), außer Megaton und Second Round mit Obergrenze.

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **Tough as Nails** | Verliert ein Treffer einen Guard-Stapel, heilt der Held 3 HP je Stapel. Status `koNails`. | Zahlen addieren sich: 2 Kopien heilen 6 HP je verlorenem Guard. |
| **Granite Chin** | Gewinnt der Held Guard, erhält er 1 Guard mehr. Status `koGranite`. | Zahlen addieren sich: 2 Kopien geben +2 Guard je Gewinn. |
| **Muscle Memory** | Gewinnt der Held Power, erhält er 1 Power mehr. Status `koMuscle`. | Zahlen addieren sich: 2 Kopien geben +2 Power je Gewinn. |
| **Second Round** | Nach dem nächsten Konter behält der Held 4 Fury. Status `koKeep`, Obergrenze 9. | Zahlen addieren sich bis 9 Fury. |
| **Megaton Punch** | Der nächste Konter trifft 1 Mal mehr je 5 Fury, höchstens 2 (Upgrade 3). Status `koMega`. Seit 18.12. mit Verzögerung (Upgrade: erst nächste Runde). | Zahlen addieren sich. Die Trefferzahl ist durch Fury/5 begrenzt, nicht durch die Kopienzahl. |

## Pop Idol (Ergänzung 06.12.)

Quelle: `ev2/c30/popidol_sup.js`, Tests `/tmp/idolsup/testbericht.md`.

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **Fan Favorite** | Greift ein Spotlight-Held an, erhält die Idol 1 Cheer, höchstens 3 je Runde. Status `sgFanFav`. | Zahlen addieren sich: 2 Kopien geben +2 Cheer je Angriff, Obergrenze 5 je Runde. |
| **Afterglow** | Endet ein Timed Spotlight, erhält der Held 6 Block und zieht 1 Karte im nächsten Zug. Status `sgAfterglow`. | Zahlen addieren sich: 2 Kopien geben 9 Block und 2 Karten. |
| **Residency** | Solange die Idol die Schwelle an Cheer hat (15, Upgrade 10), laufen Timed Spotlights nicht ab. Status `sgResid`. | Stufe nimmt das Minimum. Jede weitere Kopie senkt die Schwelle um 2 (2 Kopien: 13, Upgrade 8). |
| **Crowd Goes Wild** | Der erste Angriff je Spotlight-Held und Runde wird für 4 Cheer nochmals gespielt. Status `sgCrowd`. | Stufe nimmt das Minimum. Jede weitere Kopie senkt die Kosten um 1 (2 Kopien: 3). |
| **Star Maker** | Das Ziel ist bis Kampfende im Spotlight, der Star-Power-Bonus wird verdoppelt. Schalter `sgStarMade`, Unremovable. | Schalter: eine zweite Kopie setzt nur denselben Status, kein Stapeln. |
| **Timed Spotlight** (Status `sgSpotT`) | Zählt für N weitere Runden als Spotlight, endet zu Rundenbeginn. | Runden addieren sich (im Test bestätigt). |
| **Shared Spotlight** (Key `sgmeetsplit`) | Treffer auf Spotlight-Helden werden unter allen Spotlight-Helden geteilt, die 20 % weniger Schaden nehmen (Upgrade/Foil 30 %, Foil+Upgrade 45 %). Status `sgShare`. | Prozentwert nimmt das Maximum, addiert sich nicht. |

## Celestial Mage (neu 09.12.)

Quelle: `ev2/c30/cards_0912.js`.

| Karte | Wirkung (1×) | Mehrfach |
|---|---|---|
| **Eclipse** (Status `celEclipse`, Legendary Skill, Vanish) | Heilt 10 HP (Upgrade 14). Im Wrath: Schaden aus umgewandelten Heilungen heilt den lebenden Helden mit den wenigsten HP um 40 % davon (Upgrade 60 %, Foil 60 %, Foil+Upgrade 90 %). Radiant-Burn-Ticks zählen nicht. Zählt nicht als Heileffekt. Endet mit dem Kampf. | Prozente addieren sich (40 + 40 = 80 %), höchstens 100 %. |

## Edelstein-Buffs (neu 09.12.)

Quellen: `ev2/c30/gem_warding.js`, `gem_bulwark.js`, `gem_stoneskin.js`. Diese Buffs kommen von Edelsteinen, nicht von Power-Karten; „mehrfach“ heißt hier: die Karte bzw. mehrere Karten mit diesem Edelstein mehrfach spielen.

| Buff | Wirkung (1×) | Mehrfach |
|---|---|---|
| **Ward** (Status `gmWard`, Edelstein Warding ab Uncommon) | Wehrt den nächsten Debuff auf den Helden ab (Schwebetext „Blocked“). Ausgenommen: gesperrte Mechaniken (`STATUS.locked`, `LOCKED_BUFFS`) und Elite-Markierungen wie spotted, mounted, stampede – die kommen durch und verbrauchen kein Ward. Selbst zugefügte Debuffs werden nicht abgewehrt. Seit 10.12. wehrt Ward auch die cleansebaren Gegner-Debuffs Bloodroot, Quarry, Prey, Strings, Bleed und Rust ab. Uncommon/Rare 1 Ward, Epic 1 Ward + 3 Block, Legendary 2 Ward + 3 Block, Prismatic 2 Ward + 5 Block. | Ward-Stapel addieren sich (je Stapel 1 abgewehrter Debuff). Prismatic-Deckeffekt: die ersten n Debuffs je Kampf auf die Party werden abgewehrt (n = Kopien, max 3). |
| **Bulwark** (Status `gmBwk`, Edelstein Bulwark nur auf Block-Karten, ab Rare) | Zu Beginn des nächsten Zugs bleiben Rare 40 % / Epic 50 % / Legendary 60 % / Prismatic 70 % des Blocks erhalten (seit 10.12., vorher 40/60/80/100). | Höchster Wert gilt, kein Addieren. Auf einen Mitspieler gespielt bekommt nur er Bulwark (31.12.), außer die Karte gibt auch dem Spieler Block (Kindred Shield, Mirror Shard). Prismatic-Deckeffekt: 10 % Block behalten je Kopie (max 3 = 30 %); zählt als weitere Quelle, der höchste Wert gilt. |
| **Stoneskin** (Status `gmSkin`, Edelstein Stoneskin ab Epic, alle Karten) | Bis zum nächsten eigenen Zug Epic 10 % / Legendary 15 % / Prismatic 20 % weniger Schaden. Wird je Treffer nach Vulnerable und Veil, vor Guard verrechnet (Vorschau = echter Schaden). | Werte addieren sich, höchstens 50 % aus dieser Quelle. Zusammen mit Veil/Ironless/Wings (eigener Deckel 75 %) multiplikativ, also nie 100 %. Prismatic-Deckeffekt: 5 % weniger Schaden je Kopie (max 3). |
