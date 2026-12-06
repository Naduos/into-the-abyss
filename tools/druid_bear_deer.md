# Druide (Bear / Deer Spirit) + Thorn-Whip-Ersatz: Entwurf

Überklasse **Mage**, Subklasse **Druid** (`spec:'druid'`). Neue Karten per `c3Add({...}, 'mage', 'druid')` wie `ev2/c30/wolfcards.js`.
Vorschau (echter `makeCard`, nicht eingebaut):
- `/tmp/druidnew/bear_deer.png` (je Karte links normal, rechts in passender Spirit-Form; Grizzly Maul mit 10 Block)
- `/tmp/druidnew/bear_deer_variants.png` (normal / Upgrade / Foil / Foil+Upgrade)
- `/tmp/druidnew/bear_deer_arts.png` (Kartenbilder groß)
- Skript mit allen Definitionen + Vorschau-Hook: `/tmp/druidnew/py/render.py`, Bilder: `/tmp/druidnew/py/arts.py` (1:1 übernehmbar), Textauszug aller Varianten: `/tmp/druidnew/texts.json`

## Übersicht

| Karte | Key | Subklasse | Seltenheit | Kosten | Typ | Normal | In Spirit-Form |
|---|---|---|---|---|---|---|---|
| Crippling Bite (statt Thorn Whip) | `thornwhip` | Druid | Common | 1 | Attack | 6 Schaden | Wolf: +1 Weak (unverändert) |
| Ursine Swipe | `c3_ursswipe` | Druid | Common | 1 | Attack | 6 Schaden | Bear: +4 Block |
| Grizzly Maul | `c3_grizzmaul` | Druid | Rare | 2 | Attack | 8 Schaden | Bear: + eigener Block als Schaden |
| Great Bear's Roar | `c3_bearroar` | Druid | Epic | 2 | Block | 16 Block, Taunt 1 Zug | Bear: +3 Guard |
| Fawn's Blessing | `c3_fawnbless` | Druid | Common | 1 | Skill | Heilung 4 | Deer: am Ende des nächsten Zuges nochmal 3 |
| Hoof Strike | `c3_hoofstrike` | Druid | Common | 1 | Attack | 5 Schaden | Deer: heilt Helden mit niedrigsten HP um 3 |
| White Hart | `c3_whitehart` | Druid | Epic | 3 | Power | Zugende: niedrigster Held +3 HP | Deer: ALLE Helden stattdessen |

Varianten (aus der Vorschau gemessen, Foil = ×1,5 aufgerundet bzw. mind. +1):

| Karte | Normal | Upgrade | Foil | Foil+Upgrade |
|---|---|---|---|---|
| Crippling Bite | 6 | 9 | 9 | 14 |
| Ursine Swipe | 6 / Bear 4 Block | 9 / 5 | 9 / 6 | 14 / 8 |
| Grizzly Maul | 8 (+Block) | 11 | 12 | 17 |
| Great Bear's Roar | 16 Block, Guard 3 | 20, Guard 4 | 24, Guard 5 | 30, Guard 6 |
| Fawn's Blessing | 4 / 3 | 6 / 4 | 6 / 5 | 9 / 6 |
| Hoof Strike | 5 / 3 | 7 / 4 | 8 / 5 | 11 / 6 |
| White Hart | 3 | 4 | 5 | 6 |

## Karten

### Crippling Bite (Key bleibt `thornwhip`)
- **Subklasse:** Druid (Mage), **Common**, Kosten 1, Attack
- **Text:** `Deal 6 damage.` / grau-grün: `In Wolf Spirit: apply 1 Weak.`
- **Upgrade:** 9 damage (unverändert)
- **Änderung:** nur Name + Bild. Wirkung und Text unverändert, Key bleibt (Spielstände/Decks bleiben gültig).
- **Bild:** türkiser Geister-Wolfskopf beißt in eine Beinschiene, lila Weak-Pfeile, Blutstropfen.

### Ursine Swipe (`c3_ursswipe`)
- **Subklasse:** Druid (Mage), **Common**, Kosten 1, Attack (Einzelziel)
- **Text:** `Deal 6 damage.` / grau-grün: `In Bear Spirit: gain 4 Block.`
- **Upgrade:** 9 damage, +5 Block (`up:{dmg:3, ax:{bearBlk:1}}`)
- **Def:** `dmg:6, ax:{bearBlk:4}` (nutzt vorhandenes `bearBlk`, Wirkung `s.block += x.bearBlk` in Bärenform)
- **Balance:** wie Thorn Whip (6 @1) plus kleiner Bärenbonus = Barkskin-Bonus (4). Erster Bear-Angriff, bisher hatte Bear keinen. Edelsteine: Schaden (Einzelziel, doppelt) und Block (`bearBlk` steht in `GEM_FLEX.blk`).

### Grizzly Maul (`c3_grizzmaul`)
- **Subklasse:** Druid (Mage), **Rare**, Kosten 2, Attack (Einzelziel)
- **Text:** `Deal 8 damage.` / grau-grün: `In Bear Spirit: deal additional damage equal to your Block.`
  Bei aktiver Bärenform steht der Block schon in der Hauptzahl, die grüne Zeile wird kurz: `In Bear Spirit: +10 damage from your Block.`
- **Upgrade:** 11 damage (`up:{dmg:3}`)
- **Def:** `dmg:8, ax:{bearMaul:1}`; Hook in `m2StatsHook` (siehe render.py): in Bärenform `s.dmg += h.block; s.maulOn = h.block`.
- **Balance:** Rare-Angriff 2E sonst ~12 (Ravenous Roots). Mit ~10 Block 18, also über Median, aber nur in Bärenform und mit eigenem Block (der Druide gibt Block meist anderen). **Auffällig (kann stark werden):** mit Primordial Guardian / Colossus / Ancient Forest 30+ Schaden für 2E. Notbremse: Bonus deckeln („max 15“) oder Kosten 3.
- Edelsteine: Schaden (Einzelziel, doppelt). Foil wirkt nur auf den Grundschaden, der Block-Anteil ist keine Schwelle und wird nicht verdoppelt.

### Great Bear's Roar (`c3_bearroar`)
- **Subklasse:** Druid (Mage), **Epic**, Kosten 2, Block (blau), Self only
- **Text:** `Gain 16 Block. Taunt all enemies for 1 turn.` / grau-grün: `In Bear Spirit: gain 3 Guard.`
- **Upgrade:** 20 Block, Guard 4 (`up:{block:4, ax:{bearGuard:1}}`)
- **Def:** `block:16, selfOnly:true, ax:{taunt:1, bearGuard:3}, c3kw:['Taunt','Guard']`
- **Balance:** Colossus Awakening (Epic 2E) 10 Block an alle + Form, Living Sanctuary (Epic 3E) 20 Block + Heilung. 16 Block + Taunt passt zum Tank-Bild des Bären. Guard 3 = 30 % weniger Schaden, Foil+Upgrade Guard 6 = 60 % = Obergrenze `GUARD_MAX` (wird nicht überschritten).
- Edelsteine: Block.

### Fawn's Blessing (`c3_fawnbless`)
- **Subklasse:** Druid (Mage), **Common**, Kosten 1, Skill, Any hero
- **Text:** `Heal 4 HP.` / grau-grün: `In Deer Spirit: at the end of your next turn, heal the target 3 HP again.`
- **Upgrade:** Heal 6, then 4 (`up:{heal:2, ax:{deerRegrow:1}}`)
- **Def:** `heal:4, allyTarget:true, ax:{deerRegrow:3}` (Wirkung wie `regrow`, nur in Hirschform)
- **Balance:** Nature's Touch heilt 5, Regrowth 3+3 (immer). Hier 4 sofort, in Deer 4+3 = 7. Leicht über Regrowth, dafür bedingt.
- Edelsteine: Heilung (auf `heal`).

### Hoof Strike (`c3_hoofstrike`)
- **Subklasse:** Druid (Mage), **Common**, Kosten 1, Attack (Einzelziel)
- **Text:** `Deal 5 damage.` / grau-grün: `In Deer Spirit: heal the hero with the lowest HP 3 HP.`
- **Upgrade:** 7 damage, heal 4 (`up:{dmg:2, ax:{deerLow:1}}`)
- **Def:** `dmg:5, ax:{deerLow:3}`
- **Balance:** Common-Angriff 1E leicht unter Median (5 statt 6), dafür kleine Heilung. Mit Deer-Passiv (+4 unter 50 % HP) bis 7 Heilung. Edelsteine: Schaden (Einzelziel, doppelt).

### White Hart (`c3_whitehart`)
- **Subklasse:** Druid (Mage), **Epic**, Kosten 3, Power (gelb)
- **Text:** `Until the end of the fight: At the end of your turn, heal the hero with the lowest HP 3 HP.` / grau-grün: `In Deer Spirit: heal ALL heroes instead.`
- **Upgrade:** Heal 4 (`up:{buffN:1}`)
- **Def:** `type:'buff', buff:{key:'whiteHart', n:3}`, buffText wie oben (Zahl wird vom Spiel ersetzt, Foil 5 / 6)
- **Balance:** Heart of the Forest (Legendary 5E): jedes Zugende 5 Heilung + 5 Block an ALLE. White Hart in Deer: 3 an ALLE (4 Helden = 12/Zug), sonst 3 an einen. Klar unter dem Legendary. **Auffällig:** in Deer zusammen mit dem Passiv (+4 unter 50 %) stark für lange Kämpfe; beobachten.
- Edelsteine: keine passende Gruppe (Heilung bei Powers nicht vorgesehen), also keine Edelstein-Plätze nötig.

## Notiz für den Umsetzer
- `CARDS.thornwhip.name = 'Crippling Bite'` in der Druiden-Definition ändern (nicht per Laufzeit-Patch), Bild `ARTS.thornwhip` aus arts.py als `CARD_ART.thornwhip`, evtl. vorhandenes `ART_V2.thornwhip` entfernen. Prüfen, ob „Thorn Whip“ in Texten/Doku/Gift-Listen/Sim-Bot erwähnt wird.
- Neue Felder: `FOIL_FIELDS.ax` += `bearGuard`, `deerRegrow`, `deerLow`. `bearMaul` ist ein Schalter (nicht foilen).
- Wirkungen im Druiden-Teil (neben `wolfWeak`/`bearBlk2`):
  - `bearMaul`: Stats-Hook wie in render.py (Vorschau und Spiel nutzen denselben Wert).
  - `bearGuard && M.spirit === 'bear'` → `applyStatus(h, 'guard', x.bearGuard)`.
  - `taunt` → `plTaunt(h, x.taunt)` (bisher Knight-Logik in `kx`, für den Druiden aufrufen; prüfen, dass der Taunt-Tooltip „his next turn“ passt).
  - `deerRegrow && M.spirit === 'deer'` → wie `regrow` in `recipient.m2later` eintragen.
  - `deerLow && M.spirit === 'deer'` → niedrigsten lebenden Helden heilen (Heilfunktion mit Passiv-Bonus, wie Antler Charge).
  - Power `whiteHart`: am Ende des Zuges des Druiden; `h.m2.spirit === 'deer'` → `living()` alle heilen, sonst niedrigste HP. Statussymbol + Glossar-Eintrag für den Buff anlegen, in `into-the-abyss/buffs-mehrfach.md` eintragen (stapelt: n addieren).
- Ursine Swipe: prüfen, dass `s.block` auf einem Angriff an den Spieler selbst geht.
- Sim-Bot: Bear-/Deer-Bedingungen bewerten; Balance-Sim für Grizzly Maul und White Hart.
- Alle 4 Varianten in den Bildern geprüft; Konsole ohne Fehler.

## Offene Fragen
1. Grizzly Maul ohne Deckel lassen oder „max 15“ ergänzen?
2. White Hart: Name so kurz okay (lang „Spirit of the White Hart“ wurde zu klein dargestellt)?
3. Great Bear's Roar: Taunt beim Druiden gewollt (macht den Mage in Bärenform zum Tank)?
4. Thorn-Whip-Bild: soll das alte Dornenbild für eine spätere Dornen-Karte aufgehoben werden?
5. Namensnähe: Gegner-Angriff „Maul“ existiert, „Grizzly Maul“ ist trotzdem eindeutig. Okay?

## Ersatz für Grizzly Maul (Nutzerwunsch 06.12.: defensive Team-Schildkarte statt Angriff)
Alle: **Subklasse Druid (Mage)**, **Rare**, Typ Block (blau), Zielt auf alle Helden. Nicht eingebaut. Vorschau (echter `makeCard`): `/tmp/grizzrep/options.png` (normal / Bear Spirit / Upgrade), `/tmp/grizzrep/foil.png`, `/tmp/grizzrep/arts.png`; Defs + Bilder: `/tmp/grizzrep/py/render.py`, `/tmp/grizzrep/py/arts_g.py`, Texte: `/tmp/grizzrep/texts.json`.

| Variante | Key | Kosten | Normal | Bear Spirit | Upgrade | Foil / Foil+Up |
|---|---|---|---|---|---|---|
| A Mother Bear's Shelter | `c3_grz_shelter` | 2 | ALL heroes gain 7 Block. | Front hero +8 Block | 9 / +10 | 11/+12, 14/+15 |
| B Thornfur Mantle | `c3_grz_thornfur` | 2 | ALL heroes gain 6 Block. | ALL heroes gain 2 Thorns | 8 / 3 | 9/3, 12/5 |
| C Ironfur Huddle | `c3_grz_huddle` | 1 | ALL heroes gain 4 Block. | ALL heroes gain 2 Guard | 5 / 3 | 6/3, 8/5 |

Balance-Bezug: Spirit Bulwark (Rare 2E) 6 an alle; Ancient Forest (Rare 3E) 12 an alle + Bear 5 an alle; Colossus (Epic 2E) 10 an alle + Form; Primordial Guardian (Ultimate) 25 an alle + 25 % DR 2 Züge.
- **A** (Empfehlung): 7 an alle knapp über Spirit Bulwark, Bear-Bonus nur auf einen Helden (Front-Tank) – passt zu Roar (Taunt) ohne zweite Tank-Karte zu sein. Edelsteine: Block (`blockAll`, `bearFront` in `GEM_FLEX.blk`).
- **B**: etwas weniger Block, dafür Thorns an alle (hält bis zum nächsten eigenen Zug). Stark gegen Mehrfachtreffer/Schwärme. Edelsteine: Block.
- **C**: 1E, 16 Block gesamt bei 4 Helden ist für Rare günstig; Guard 2 = 20 % auf die nächsten 2 Treffer je Held. **Auffällig:** klar schwächer als Primordial, aber 1E + Guard an alle ist effizient; Foil+Up Guard 5 = 50 % (unter `GUARD_MAX` 60 %). Notbremse: Guard 1 / Upgrade 2.

Notiz für den Umsetzer (nach Wahl des Nutzers):
- Alten `c3_grizzmaul` samt Stats-Hook (`bearMaul`) streichen; Key der gewählten Variante neu, Bild aus `arts_g.py`.
- Neue ax-Felder in `FOIL_FIELDS.ax` (`bearFront` / `bearThAll` / `bearGdAll`). Wirkung nur bei `M.spirit === 'bear'`: A `gainBlock(frontHero(), x.bearFront)`, B `applyStatus(u, 'thorns', n)` für `living()`, C `applyStatus(u, 'guard', n)` für `living()`.
- A: prüfen, ob `Front` als Hover-Begriff in `KW_TERMS` erkannt wird (sonst eintragen). B/C: `c3kw` Thorns/Guard.
- Sim-Bot: Bear-Bedingung bewerten.
