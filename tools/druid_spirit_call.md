# Druid – Primal Calling + 5 Primal Cards (Entwurf, nicht eingebaut)

Stand 06.12. Klasse **mage**, Subklasse **Druid** (`spec:'druid'`). Vorschau mit echtem `makeCard` auf einer Kopie der gebauten HTML:
- `/tmp/spiritcall/cards.png` – Grundkarte in 4 Varianten, eine ausgegraute Karte (Pack Frenzy in Bear Spirit), die 5 Primal Cards normal und upgegradet
- `/tmp/spiritcall/choice.png` – Auswahl-Mockup im echten Cataclysm-Layout (`#optPick.cataPick` > `.cata-inner` > `.cata-row` > `.cata-opt` + `.cata-key`), Spirit = Wolf, Grundkarte upgegradet
- `/tmp/spiritcall/arts.png` – die 6 neuen Bilder (54×54). SVG-Quelle: `/tmp/spiritcall/rs/arts.py`, Vorschau-Skript: `/tmp/spiritcall/rs/render.py` (enthält die Definitionen unten als lauffähiges `c3Add`)

## Vorbild Elemental Cataclysm – so funktioniert es heute (Code-Pfad)
1. `CARDS.ecataclysm` (gebaute HTML ~Z. 7606) hat `ax:{cata:1,…}`. In `stats()` (~Z. 4497) wird daraus `s.style = c.upgraded ? 'cataUp' : 'cata'`.
2. Klick auf die Karte → `playDispatch(a)` (~Z. 15250). Bei `st.style === 'cata'|'cataUp'` (~Z. 15284) wird statt sofort zu spielen ein Overlay gebaut: `div#optPick.cataPick` mit `h3` und `.cata-row`. Pro Option wird mit `CD_BUILD = true` eine echte Karte per `makeCard({key:'ecata_fire'|…, upgraded, gems, rune, foil, bonusDmg})` gerendert, in `.cata-opt` gepackt, darunter `.cata-key` (Zahl 1–3). Tasten 1–3, Esc oder Klick daneben bricht ab (`deselect()`).
3. Auswahl → `dispatch({...a, opt:'cFire'|'cIce'|'cLight'})`. Die Wahl läuft also als **normale Spielaktion** übers Netz; im Spiel-Code setzt der Play-Handler (~Z. 14086) `S.playOpt = a.opt`, `m2Pre` (~Z. 7869) baut daraus die Werte des gewählten Elements.
4. Die `ecata_*`-Karten sind reine Anzeige-Tokens (`custom, basic, token, noPool`) – sie kommen **nie in die Hand**. Cataclysm selbst hat **kein Vanish**.
5. Dasselbe Muster gibt es schon als Kopie: `sgMelPick` (Singer, ~Z. 25945).

**Unterschied zu unserem Fall:** Primal Calling legt die gewählte Karte wirklich in die Hand. Dafür gibt es schon das Muster für erzeugte Karten: `{...newCard(key), tmp:true, follow:true}` (wie `addTempCard(..., follow=true)`, ~Z. 4051). Markierung im Spiel: `tmp` → nie im Deck, verschwindet nach dem Ausspielen; `follow` → **behält die Kosten** und zeigt das Keyword **Vanish** als letzte Zeile (ohne `follow` wären tmp-Karten kostenlos – geprüft, Vorschau ohne `follow` zeigte Kosten 0).

## Karten

### 1. Primal Calling – Druid – Legendary – 0 Energie – Skill (lila)
- **Text:** Choose a **Primal Card** and add it to your hand.
- **Upgrade:** Choose an **upgraded** Primal Card and add it to your hand.
- **Foil:** Choose a **Foil** Primal Card and add it to your hand.
- **Foil+Upgrade:** Choose an **upgraded Foil** Primal Card and add it to your hand.
- Kein Vanish (wie Cataclysm). Keine Edelsteine (0 Sockel, siehe Notiz).
- **Begründung Seltenheit Legendary:** Die Karte ist ein frei wählbarer Legendary-Effekt und ersetzt im Pool zwei Legendaries (Gaia's Embrace, Primordial Guardian). Als Epic würde sie die Legendary-Ebene des Druiden aushöhlen. Wie Cataclysm: eine Legendary mit Auswahl.
- **Balance:** 0 Energie, aber die Karte selbst tut nichts außer der Auswahl (kartenneutral: 1 Karte raus, 1 rein). Die Kosten bezahlt man mit der Primal Card.
- Benutzer-Text war „Gain one Powerful spirit card." – geändert, weil „Spirit Card" schon ein fester Begriff ist (`sp_wolf` usw., Spirit Wolf, Spirit Bond, Spirit Communion triggern darauf). Neuer Hover-Begriff **Primal Card** (gelb).

### 2. Pack Frenzy – Druid – Legendary (erzeugt) – 3 Energie – Attack (rot)
- **Text:** Deal 7 damage 4 times. Apply 1 Weak per hit.
  `cnd`-Zeile: Requires Wolf Spirit. / Vanish
- **Upgrade:** 9 damage per hit. **Foil:** 11 × 4, 2 Weak per hit. **Foil+Up:** 14 × 4, 2 Weak per hit.
- **Begründung:** Einzelziel. Wolf Spirit gibt +5 pro Treffer gegen Weak → ab Treffer 2 trifft es mit 12: 7+12+12+12 = **43** Schaden + 4 Weak für 3 Energie (upgegradet 51). Vergleich: Phantom Reaper (Legendary, 3) 24–32, Bloodmoon Fangs (Epic, 3) im Wolf 3×7 bis ~56 *mit* Gems. Ohne Gems liegt Pack Frenzy damit etwas über dem Durchschnitt – gewollt.
- **Auffällig:** Foil+Upgrade im Wolf ≈ 14+19×3 = 71 – hoch, aber Foil+Up ist bei allen Legendaries so.

### 3. Verdant Grace – Druid – Legendary (erzeugt) – 3 Energie – Skill (lila)
- **Text:** Heal ALL heroes 20 HP. Remove ALL debuffs from ALL heroes.
  `cnd`: Requires Deer Spirit. / Vanish
- **Upgrade:** Heal ALL 25. **Foil:** 30. **Foil+Up:** 38.
- **Begründung:** Nutzer-Vorgabe (Basis Gaia's Embrace: dort 4 Energie, 15 / 20). Jetzt 1 Energie billiger und +5 Heilung = der „stärker ohne Gems"-Aufschlag. Deer-Passiv (+4 bei Helden < 50 %) wirkt zusätzlich.

### 4. Ursine Bulwark – Druid – Legendary (erzeugt) – 3 Energie – Block (blau)
- **Text:** ALL heroes gain 25 Block. ALL heroes take 25% less damage for 2 turns.
  `cnd`: Requires Bear Spirit. / Vanish
- **Upgrade:** 35 Block, 35 %. **Foil:** 38 Block (25 %). **Foil+Up:** 53 Block, 35 %.
- **Begründung:** Nutzer-Vorgabe (Basis Primordial Guardian: dort 4 Energie, gleiche Werte). Vorteil = 1 Energie billiger. Foil wirkt wie bei Primordial nur auf Block (`drAll` steht nicht in `FOIL_FIELDS`) – Prozent bleibt also ohnehin ≤ 100 %.
- **Auffällig:** 3 Energie für 25 Block auf ALLE + 25 % DR ist im 4er-Koop sehr stark (Primordial war mit 4 Energie schon Spitzenklasse). Wenn zu stark: Kosten 3 lassen, Block 20.

### 5. Raven's Council – Druid – Legendary (erzeugt) – 2 Energie – Skill (lila)
- **Text:** ALL heroes draw 3 cards. ALL heroes gain 1 Energy.
  `cnd`: Requires Raven Spirit. / Vanish
- **Upgrade:** Draw 4. **Foil:** kostet 1 (Standard-Foil-Regel, weil `drawAll`/Energie nicht skaliert). **Foil+Up:** Draw 4, kostet 1.
- **Begründung:** Vergleich Grand Nexus (Rift, Legendary, 2 Energie: ALL +1 Energy, draw 2, Vanish). Raven's Council = Nexus +1 Karte für jeden. Kosten 2 statt 3, weil reine Zieh-Karten bei 3 Energie im Solo-Spiel schlechter wären als Raven's Insight (Uncommon). Solo: netto −1 Energie, +3 Karten.
- **Auffällig:** Im 4er-Koop sehr stark (12 Karten + 4 Energie im Team). Absichtlich, aber im Balance-Test beobachten.

### 6. Queen of Venom – Druid – Legendary (erzeugt) – 3 Energie – Skill (lila)
- **Text:** Apply 12 Poison. Apply 6 Poison to ALL enemies. (Ziel bekommt also 18)
  `cnd`: Requires Spider Spirit. / Vanish
- **Upgrade:** 16 + 8 (Ziel 24). **Foil:** 18 + 9. **Foil+Up:** 24 + 12.
- **Begründung:** Vergleich Hollow Death (Deathbringer-Legendary, 3): ~20 Poison + Sofortschaden; Toxic Web (Uncommon, 2): 3 Poison ALL + Weak; Neurotoxin (Rare, 2): 4. 18 aufs Ziel + 6 auf alle anderen ist „dicker Poison" mit Flächenanteil, ohne den Deathbringer zu übertreffen. Neurotoxin-Kombo (10+ Poison → Gegner setzt aus) wird direkt erreicht – gewollt.

## Regeln-Check
- Texte kurz, kein „it/they" für einen Helden, keine Mittelpunkte. „per hit" bei Pack Frenzy. Keine halben Werte (Foil gerundet, mind. +1).
- Bedingung „Requires X Spirit." steht unten als `cnd(…)`: grau, wenn der Spirit nicht passt, grün, wenn er passt (siehe choice.png: Wolf grün). Danach nur Vanish.
- Kartenfarbe nach Typ (Attack rot, Skill lila, Block blau). Alle Varianten unterscheiden sich (bei Raven über die Foil-Kosten).
- 6 eigene Bilder, keines kopiert, Glanz sehr dezent (Regel 1b). Gaia's Embrace/Primordial Guardian behalten ihre `ART_V2`-Bilder nicht für die neuen Karten.

## Notiz für den Umsetzer
1. **Karten anlegen** per `c3Add({...}, 'mage', 'druid')` wie in `/tmp/spiritcall/rs/render.py`. Erzeugte Karten: `custom, token, noPool` (nicht im Pool, kein eigenes Upgrade im Shop). Keys: `c3_primalcall`, `c3_spw_frenzy`, `c3_spd_grace`, `c3_spb_bulwark`, `c3_spr_council`, `c3_sps_venom`. Bilder aus `arts.py` nach `CARD_ART`/`SVG['card_'+k]`.
2. **Spielbarkeit:** `C3H.primreq = {need:(h,s) => h.m2 && h.m2.spirit === s.ax.spReq ? '' : 'Requires '+M2_SPIRITS[s.ax.spReq].name}`. Läuft über `c30BlockReason` → `axBlocked` → `.unplayable` in `renderHand` und Klick-Sperre in `onCardClick` (in der Vorschau geprüft: `axBlocked` = true in Bear Spirit). Der Spirit wird bei jeder Darstellung neu geprüft → nach einem Spirit-Wechsel wird die Karte sofort spielbar bzw. wieder grau. **Wichtig:** kein Feld `spirit:` auf den Karten setzen, sonst gelten sie als Spirit Cards (verfallen am Zugende, triggern Spirit Wolf usw.).
3. **Auswahl:** `stats()` setzt für `ax.c3 === 'primalcall'` einen `s.style = 'primal'`. In `playDispatch` (Hülle, wie `sgMelPick`) Overlay im Cataclysm-Layout mit 5 Karten (Titel „Primal Calling – choose a Primal Card"), Tasten 1–5, Esc bricht ab. Karten rendern mit `upgraded`/`foil` der Grundkarte, `tmp:true, follow:true`. Die Karte, deren Spirit gerade aktiv ist, zeigt ihre Bedingung schon grün. Für die grüne/graue Bedingung im Dialog **ohne** `CD_BUILD = true` rendern (mit `CD_BUILD` war alles grau).
4. **Ausführen (im Spiel-Code, nicht im Dialog):** `dispatch({...a, opt:'wolf'|'deer'|'bear'|'raven'|'spider'})`. Beim Ausspielen von Primal Calling `S.playOpt` lesen und `h.hand.push({...newCard(key), tmp:true, follow:true, ...(c.upgraded ? {upgraded:true} : {}), ...(c.foil ? {foil:true} : {})})`, gems leer. Bei voller Hand (`MAX_HAND`) wie `m2GenSpirit`: nichts erzeugen + Schwebetext. Ohne `opt` (Sim-Bot, Buddy, Nachspielen durch andere Effekte) Standard = aktueller Spirit.
5. **Foil der Grundkarte:** `applyFoil` würde einer 0-Kosten-Karte ohne Werte automatisch „draw 1" geben (`foilDraw`). Für `c3_primalcall` ausschalten – Foil heißt hier nur: erzeugte Karte ist Foil. Text abhängig von upgraded/foil (Vorschau nutzt eine `cardDesc`-Hülle; im Einbau besser als `c3txt` über die Karteninstanz).
6. **Keine Edelsteine:** Primal Calling und die 5 Primal Cards zeigen 0 Sockel und `canSocket` lehnt ab („Gems have no effect on this card"). Die Primal Cards kommen nie ins Deck, die Sperre gilt trotzdem für Gem-Effekte im Kampf. Spirit-Gem/Wild-Gem nicht betroffen.
7. **Effekte:** Verdant Grace nutzt `cleanseAll`, Ursine Bulwark `drAll/drT` (Status `guardian`) – prüfen, dass diese m2-Handler auch bei c3-Karten laufen (sie hängen an `s.ax`). Raven's Council: `drawAll` ist generisch (~Z. 5494), die Energie für ALLE neu (`c3Energy` wie `rfAllEnergy`). Queen of Venom: `poison` + `poisonAll`, `needT`.
8. **Hover-Begriff:** `GLOSS_STATUS` + `cardKeywords`: `['m2spiritIcon', 'Primal Card', 'A Legendary card bound to one Spirit. Only playable while you are in that Spirit. Vanishes after use.']`, `c3kw:['Primal Card']` auf allen 6 Karten.
9. **Gaia's Embrace / Primordial Guardian aus dem Druidenpool:** nicht löschen (alte Spielstände, Deck-Codes, Glossar-Verweise), sondern `noPool:true` setzen. Karten in laufenden Runs bleiben spielbar und behalten ihre Werte. Belohnungen, Shop, Events und Klassenwahl-Vorschau zeigen sie nicht mehr (`cardPool` filtert `noPool`, Z. ~36852). Im Quellcode sonst nur Bild-Einträge (`ART_V2`, `ev2/artv2/elemdruid.js`).
10. **Koop:** Dialog nur beim Besitzer (`playDispatch` läuft lokal), Ergebnis geht als `opt` in der Aktion übers Netz → alle Clients erzeugen dieselbe Karte, kein Zufall. Die erzeugte Karte bekommt ihre id über `newCard` im Spielcode (bei allen gleich).
11. **Sim-Bot:** wählt die Karte des aktuellen Spirits; spielt Primal Cards nur, wenn der Spirit passt.
12. Vor dem Einbau Balance-Sim (Druide Solo + 4er-Koop), besonders Ursine Bulwark und Raven's Council.

## Offene Fragen
1. Seltenheit der Grundkarte: **Legendary** vorgeschlagen – einverstanden, oder Epic?
2. Text: „Choose a Primal Card and add it to your hand." statt „Gain one Powerful spirit card." (weil „Spirit Card" schon belegt ist) – ok? Alternativ-Begriff statt „Primal Card"?
3. Namen: Primal Calling / Pack Frenzy / Verdant Grace / Ursine Bulwark / Raven's Council / Queen of Venom (alle ohne Dopplung; „Call of the Wild(s)" auch frei, aber zu nah an „Call of the Wolf/Bear/…", die den Spirit wechseln).
4. Sollen ungespielte Primal Cards am Zugende verfallen (wie Spirit Cards) oder wie andere erzeugte Karten im Kampf bleiben (Entwurf: **bleiben**, sonst wäre eine Karte für den falschen Spirit fast immer verloren)?
5. Raven's Council kostet 2 statt 3 (die anderen 3) – ok? Ursine Bulwark mit 3 Energie im Koop sehr stark – Block auf 20 senken?
6. Soll der Dialog nur die Karte des aktuellen Spirits erlauben, oder alle 5 (Entwurf: **alle 5** wählbar, wie gewünscht; falsche Karte wartet auf den Spirit-Wechsel)?
7. Sollen Spirit-Wechsel-Karten (Call of the …) im Dialog-Kontext erwähnt werden? Vorschlag: nein, Text bleibt kurz.

## Nutzer-Änderungen 06.12. 18:09
- Raven's Council: kostet 3 Energie (statt 2).
- Queen of Venom: "Apply 15 Poison. Apply 9 Poison to ALL other enemies." (Upgrade/Foil im Verhältnis neu ableiten.)
- Pack Frenzy: Upgrade gibt +1 Treffer (7×5) statt +2 Schaden.
