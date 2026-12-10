# Knockout Champion – Stand 10.12. (Umbau nach Excel-Seite NADU NADU NADU, `tools/ko_nadu.json`)
Gilt vor allem darunter: Karten geben kaum noch Fury. Kampfstile (Namen unveraendert): Offensiv = 2 Fury je gewonnenem Might-Stapel, Defensiv = 1 Fury je gewonnenem Guard-Stapel (jede Quelle). Counter Punch nur mit gewaehltem Stil upgradebar (Offensiv +5 %/+10 % der Max HP des Ziels, Defensiv +5/+7 Schaden pro Guard). Werte je Variante stehen in `KOV` (`ev2/c30/ko_new.js`), Texte kommen aus den Kartendefinitionen in `ko.js`/`ko_new.js`. Der folgende Entwurf (07.12.) ist ueberholt.

# Knockout Champion – Umbau-Entwurf (06.12.)

Subklasse **Knockout Champion** (`knockout`), Überklasse Brawler. **Implementiert als Modul** `tools/knockout_wip/knockout_new.js` (nicht eingehaengt, nicht gebaut). Test: `tools/knockout_wip/inject.py` (private Kopie), Tests probe/analyze/t_new/t_flow/t_replay, Bericht siehe Testbericht (/tmp/kow/testbericht.md). Nutzeraenderungen eingearbeitet: Rope-a-Dope (+entferne 2 Debuffs, Upgrade Taunt 2 Zuege), Cover Up max 12, Showboat 2 Guard, Tough as Nails Heilung 3, Roaring Crowd 3 Might, Unleash Zielwahl bei 15 Fury, neue Epic-Power Muscle Memory. Einhaengen: ein Eintrag in ev2/c30.py nach Nutzer-ja.
Der Nutzer hat den Umbau ausdrücklich angesagt, die alte Sperre „Knockout Champion nicht ändern“ gilt dafür nicht mehr.

Bilder (echter Renderer `makeCard`, Stand Build 06.12.):
- `/tmp/korework/startcard.png`: Ring Entrance normal/Upgrade und eine Skizze des Auswahlfensters
- `/tmp/korework/new_normal.png`, `/tmp/korework/new_upgrade.png`: 14 neue Karten (blau = DEF, rot = OFF)
- `/tmp/korework/changed_off.png`, `/tmp/korework/changed_def.png`: bestehende Karten vorher/nachher
- Texte aller Varianten (N/U/F/FU, beide Stile) als JSON: `/tmp/korework/texts.json`
- Motive (54×54, flach, dunkle Kontur, dezenter Glanz): `tools/knockout_rework_arts.py` (`ARTS`-Dict, Schlüssel = Kartenschlüssel). Render-Vorlage: `tools/knockout_rework_render.py`

Kurz zu den Grundwerten: 1 Fury ≈ 2 Schaden (10 Fury = ein Counter Punch von ≈ 20), 1 Might = +4 Schaden auf den ersten Treffer, 1 Guard = 10 % weniger Schaden für einen Treffer (ab 6 Stacks gedeckelt bei 60 %). Bestehende KO-Commons liegen bei etwa 4–5 Wert pro Energie (Median Common-Skill laut Balance-Liste 4,0, Uncommon 6,4, Rare 5,0, Epic 5,4).

---

## 1. Die 11. Startkarte: Ring Entrance

| | |
|---|---|
| Subklasse | Knockout Champion |
| Seltenheit / Typ / Kosten | Common, Skill, 0 |
| Text (EN) | **Initiate.** Choose your fighting style for the rest of the run. Draw 1 card. **Banish.** (SELF ONLY) |
| Upgrade | Draw 2 cards |
| Foil / Foil+ | Draw 2 / Draw 3 (Foil zieht mehr Karten, die Kosten sinken nicht) |
| Bild | Boxermantel (rot-gold) zwischen zwei Scheinwerfern, links rot (Puncher), rechts blau (Hit-Me Man) |

Begründung: Die Karte kostet 0 und zieht 1 Karte nach, belegt also keinen Handplatz. Sie wird praktisch immer im ersten Kampf in Zug 1 gespielt, deshalb ist das Upgrade fast nie relevant. Es ist trotzdem sichtbar und unterscheidet sich.

### Die beiden Stile (Text fürs Auswahlfenster)
Die Nutzer-Namen sind nur leicht geglättet: „Puncher“ statt „Punch“, damit beide Namen eine Person beschreiben.

**Super Duper Mega Puncher** (offensiv)
> Your Knockout cards that give a fixed amount of Fury give 1 more.

**Ultra Strong Hit-Me Man** (defensiv)
> Whenever you gain Guard, gain that much Fury. Your Knockout cards no longer give Fury.

Zusatzzeile unter beiden Optionen: *Both: every hit you take still gives 1 Fury.*

### Was sich an bestehenden Karten ändert

**Super Duper Mega Puncher:** Nur flache „Gain X Fury“-Werte bekommen +1. Der Wert wird direkt auf der Karte angezeigt.

| Karte | vorher → nachher |
|---|---|
| New Boxing-Gloves (C) | Gain 4 Fury → Gain **5** Fury |
| Your Mate Too! (U) | … Gain 2 Fury → Gain **3** Fury |
| I Am Strong (U) | Gain 5 Might. Gain 2 Fury → Gain **3** Fury |
| Stare Down (U, `ko_focus`) | Gain 1 Might. Gain 2 Fury … → Gain **3** Fury … |
| Again (U, Startdeck) | Gain 2 Might. Gain 4 Fury … → Gain **5** Fury … |
| Quick Jab (R) | Gain 3 Fury → **4** |
| Hard Choice (R) | Gain 2 Fury → **3** |
| Feint (R) | Gain 2 Fury → **3** |
| Double, No Triple (E) | Gain 2 Fury → **3** |
| Hit Me Baby+ (nur Upgrade) | Gain 4 Guard. Gain 2 Fury → Gain **3** Fury |
| Overcharge+ (nur Upgrade) | Gain 2 Might. Gain 2 Fury → Gain **3** Fury |
| Down With All of You+ (nur Upgrade) | Gain 2 Fury → **3** |
| **unverändert** (Fury pro X / bis X) | Transfer (2 Fury pro Stack), FURY FURY FURY (1 pro Karte), All Mighty (1 pro Might), Tricked You (pro Treffer), Last Resort (bis 10) |

**Ultra Strong Hit-Me Man:** Flache Fury-Zeilen werden gelöscht. Wo eine Karte dadurch leer würde oder ihr Upgrade wertlos würde, steht ein Ersatzvorschlag in **fett**.

| Karte | vorher → nachher |
|---|---|
| New Boxing-Gloves (C, Startdeck) | Gain 4 Fury → *(nur noch SELF ONLY, wie vom Nutzer vorgegeben, siehe Frage 1)* |
| Your Mate Too! | Splash … Gain 2 Fury → Splash … |
| I Am Strong | Gain 5 Might. Gain 2 Fury → Gain 5 Might |
| Stare Down | Gain 1 Might. Gain 2 Fury. Focus … → Gain 1 Might. Focus … |
| Again (Startdeck) | Gain 2 Might. Gain 4 Fury. Repeat → Gain 2 Might. Repeat |
| Quick Jab | Gain 1 Might. Gain 3 Fury. Repeat → Gain 1 Might. Repeat |
| Hard Choice | Gain 2 Fury. Choose 2 Might or 2 Guard → Choose 2 Might or 2 Guard |
| Feint | Gain 2 Fury. Ignores Block → Ignores Block |
| Double, No Triple | Gain 2 Fury. Repeats … → Repeats … |
| Hit Me Baby+ | Gain 4 Guard. Gain 2 Fury → **Gain 6 Guard** (sonst wäre das Upgrade wertlos) |
| Overcharge+ | Gain 2 Might. Gain 2 Fury … → **Gain 2 Guard.** Gain 2 Might … |
| Down With All of You+ | Gain 2 Fury wird gelöscht. Das Upgrade unterscheidet sich weiter über +4 statt +2 Might. |
| Transfer | Lose all Guard, gain 1 Might and 2 Fury per stack → Lose all Guard, gain 1 Might per stack |
| All Mighty | Gain 1 Fury for every Might → **Gain 1 Guard for every Might you have.** (Upgrade-Zeile bleibt) |
| FURY FURY FURY | every card a hero plays gives you 1 Fury → **… gives you 1 Guard.** |
| Last Resort | Gain Fury up to 10. Counter Punch hits ALL now → **Your Counter Punch fires now, even below 10 Fury, and hits ALL.** (Die Wirkung bleibt gleich, nur ohne „Gain Fury“, siehe Frage 3) |
| Tricked You | **unverändert**, denn die doppelte Fury pro Treffer ist Treffer-Fury und passt genau zum Hit-Me-Stil |

Startdeck-Rechnung pro Deckdurchlauf (nur Karten): Puncher +2 Fury (Gloves 5, Again 5). Hit-Me Man bekommt 12 Fury aus Guard (Iron Jaw 2, Grit 1, Provoke 2×2, Mouthguard 2×2, Standing Strong 1) und verliert 8 (Gloves, Again), netto also +4 Fury und zusätzlich die ganze Verteidigung. **Auffällig: Am Anfang ist Hit-Me Man klar stärker**, und Gloves liegt dort als tote 3-Kosten-Karte im Deck (Frage 1 und 2).

---

## 2. Neue Karten (14)

Alle Karten gehören zur Subklasse **Knockout Champion**. Es gibt keine Attack-Karten, die Klasse bleibt angriffslos. „Im anderen Stil“ beschreibt, was von der Karte übrig bleibt.
Varianten: N = normal, U = Upgrade, F = Foil, FU = Foil+Upgrade.

### Common

**Rope-a-Dope** (`ko_rope`) – Common, Skill, 1, **DEF**
- Text: *Taunt. Gain 2 Guard.* (SELF ONLY)
- U: 3 Guard | F: 3 Guard | FU: 5 Guard
- Begründung: Provoke kostet für dieselbe Wirkung 2. Taunt zieht Treffer an, also mehr Fury. Der Wert liegt bei etwa 5 pro Energie und damit leicht über dem Common-Median. Das ist vertretbar, weil Taunt ein Risiko ist. **Provoke wirkt daneben noch schwächer** (steht schon in der Balance-Liste).
- Im OFF-Stil: Taunt und Guard bringen Treffer-Fury und Schutz, die Karte bleibt brauchbar.
- Bild: Boxer lehnt in den rot-weiß-blauen Ringseilen und hält blaue Handschuhe vor das Gesicht.

**Cover Up** (`ko_cover`) – Common, Skill, 1, **DEF**
- Text: *Gain 1 Guard, then 2 Block per Guard you have (max 6 Block).*
- U: 2 Guard, max 9 Block | F: 2 Guard, max 9 | FU: 3 Guard, max 14
- Begründung: Das ist eine Block-Karte, die mit dem Guard-Aufbau wächst. Typisch sind 1 Guard und 6 Block, also etwa 7 Wert pro Energie. **Etwas über dem Median**, sie braucht aber vorher Guard. Im DEF-Stil kommt noch 1 Fury dazu.
- Im OFF-Stil: normaler Block, die Karte ist nicht tot.
- Bild: zwei blaue Handschuhe vor einem hellblauen Schild.

**Jump Rope** (`ko_jumprope`) – Common, Skill, 1, **OFF**
- Text: *Gain 2 Fury. Draw 1 card.*
- U: Draw 2 cards | F: Draw 2 | FU: Draw 3 (die Engine skaliert Fury bei Foil nicht, deshalb wächst das Ziehen)
- Begründung: etwa 7 Wert pro Energie, gleichauf mit Hand Wraps (1 Might + Draw 1). Im OFF-Stil gibt die Karte 3 Fury.
- Im DEF-Stil: bleibt eine reine Zieh-Karte (Draw 1 für 1 Energie). Schwach, aber sie zieht Guard-Karten.
- Bild: goldenes Springseil-Bogen mit Holzgriffen, Funkenstern in der Mitte.

### Uncommon

**Thick Skin** (`ko_skin`) – Uncommon, Power, 2, **DEF**
- Text: *At the start of your turn: gain 1 Guard.* (Vanish wie alle Powers)
- U: Kosten 1 | F: 2 Guard | FU: Kosten 1, 2 Guard
- Begründung: In 5 Zügen sind das 5 Guard, im DEF-Stil zusätzlich 5 Fury, für 2 Energie. Das liegt im Uncommon-Rahmen. Der Buff stapelt (n addiert sich), neuer Status `koSkin`. **Safety Net (Rare, 3 Energie, 2 Guard pro Runde) wirkt daneben schwach.**
- Im OFF-Stil: Dauerschutz.
- Bild: genietetes Lederstück mit blauem Schild und Naht.

**Showboat** (`ko_showboat`) – Uncommon, Skill, 2, **OFF**
- Text: *Your next Counter Punch hits 1 more time. Gain 2 Fury.* (bestehendes Feld `combo:1`)
- U: + Gain 1 Might | F: Kosten 1 (Engine-Standard) | FU: Kosten 1 und 1 Might
- Begründung: Vorbild ist das alte One-Two (Uncommon 2: Combo + 1 Might). Ein Combo-Treffer bringt etwa 16–20 Schaden. **Eher stark**, deshalb ist das Upgrade nur +1 Might und nicht −1 Kosten. Im OFF-Stil gibt die Karte 3 Fury.
- Im DEF-Stil: Der Combo-Treffer bleibt, die Karte ist voll brauchbar.
- Bild: roter Handschuh im Scheinwerferkegel mit zwei Sternen.

**Big Talk** (`ko_bigtalk`) – Uncommon, Skill, 1, **OFF**
- Text: *Gain 2 Fury.* / grau-grün: *If you have 10 or more Fury: gain 1 Energy.*
- U: + Draw 1 card | F: Kosten 0 (Engine-Standard, **siehe Frage 5**) | FU: Kosten 0 und Draw 1
- Begründung: Die Karte belohnt das Aufladen über 10 Fury hinaus (Overcharged-Schwellen 15/20). Mit erfüllter Bedingung kostet sie praktisch nichts. Etwa 8 Wert pro Energie, passend zum Uncommon-Skill-Median 6,4.
- Im DEF-Stil: Die Bedingung bleibt erreichbar, weil Guard im Zug Fury über 10 bringt.
- Bild: Sprechblase mit Flamme.

### Rare

**Turtle Up** (`ko_turtle`) – Rare, Skill, 2, **DEF**
- Text: *Gain 1 Guard, then double your Guard (max +6).*
- U: Kosten 1 | F: max +9 | FU: Kosten 1, max +9
- Begründung: Ähnlich wie I Knock You Out (Might verdoppeln), nur für Guard. Bei 3 Guard bringt die Karte +4, im DEF-Stil also +4 Fury. Die Deckelung verhindert Ausreißer. Rare-gerecht.
- Im OFF-Stil: guter Schutzschub.
- Bild: grüner Schildkrötenpanzer mit Sechsecken und blauem Rand.

**Tough as Nails** (`ko_nails`) – Rare, Power, 2, **DEF**
- Text: *Whenever a hit removes one of your Guard stacks: heal 2 HP.*
- U: heal 3 | F: heal 3 | FU: heal 5
- Begründung: Pro Kampf gehen etwa 8–12 Guard-Stacks verloren, das sind 16–24 Heilung. Passt zu Rare. Stapelt (Heilwert addiert sich). **Widerspricht sich mit Standing Strong / Come and Get It**: Solange Guard nicht abgebaut wird, heilt die Karte nicht. Das ist gewollt, eine Entscheidung zwischen Schutz und Heilung.
- Im OFF-Stil: funktioniert mit jedem Guard.
- Bild: zwei gekreuzte Nägel vor einem roten Herz.

**Roaring Crowd** (`ko_crowd`) – Rare, Skill, 2, **OFF**
- Text: *Your next Counter Punch hits 1 more enemy. Gain 3 Fury.* (bestehendes Feld `reach:1`)
- U: + Gain 1 Might | F: Kosten 1 | FU: Kosten 1 und 1 Might
- Begründung: 6 Wert aus Fury plus ein zusätzliches Ziel (≈ 16+) für 2 Energie, das sind etwa 22 und damit im Rare-Mittel (20). Im OFF-Stil gibt die Karte 4 Fury.
- Im DEF-Stil: Reach (und Might beim Upgrade) bleibt.
- Bild: drei Zuschauer mit erhobenen Armen und ein rotes Megafon.

### Epic

**Granite Chin** (`ko_granite`) – Epic, Power, 3, **DEF**
- Text: *Whenever you gain Guard: gain 1 more.*
- U: Kosten 2 | F: 2 more | FU: Kosten 2, 2 more
- Begründung: Das ist der Motor des DEF-Stils, jede Guard-Karte bringt +1 Guard und damit +1 Fury. Die Karte darf sich nicht selbst auslösen. **Stark zusammen mit Thick Skin** (dann 2 Guard pro Zug); bei Foil+Thick Skin Foil im Sim prüfen.
- Im OFF-Stil: mehr Schutz pro Guard-Karte.
- Bild: grauer Steinkinn-Kopf mit Riss und blauer Schutzkante.

**Second Round** (`ko_round2`) – Epic, Skill, 3, **OFF**
- Text: *Gain 4 Fury. After your next Counter Punch, keep 4 Fury.*
- U: keep 6 | F: keep 6 | FU: keep 9 (der behaltene Wert bleibt **immer unter 10**, sonst feuert der Schlag sofort noch einmal)
- Begründung: 8 plus 8 Wert über zwei Schläge, also etwa 5,5 pro Energie wie der Epic-Median. Im OFF-Stil gibt die Karte 5 Fury.
- Im DEF-Stil: Die behaltene Fury bleibt (siehe Frage 4).
- Bild: goldene Ringglocke mit roter „2“.

**Unleash** (`ko_unleash`) – Epic, Skill, 2, **OFF**
- Text: *Gain 3 Fury.* / grau-grün: *If you have 15 or more Fury: your Counter Punch fires right now.*
- U: Kosten 1 | F: Kosten 1 | FU: Kosten 0 (**bei FU auf 0 Kosten prüfen**)
- Begründung: Löst den Schlag mitten im Zug aus, mit Overcharged-Bonus ab 15. Danach kann man im selben Zug erneut aufladen. Die Mechanik gibt es schon (`koFireOnce`). Das ist eine Tempo-Karte, vom Wert her epic-gerecht.
- Im DEF-Stil: Die Bedingung ist über Guard erreichbar.
- Bild: roter Handschuh sprengt eine Kette, orangefarbener Explosionsstern.

### Legendary

**Come and Get It** (`ko_comeget`) – Legendary, Skill, 4, **DEF**
- Text: *Taunt. Gain 6 Guard. Until your next turn: hits don't remove Guard and give you 1 Guard each.* **Vanish**
- U: Kosten 3 | F: 9 Guard | FU: Kosten 3, 9 Guard
- Begründung: Im DEF-Stil bei 4 Treffern: 6 Fury (Guard) + 4 (Treffer) + 4 (Guard pro Treffer) = 14 Fury, dazu 60 % Schadensreduktion für die ganze Runde. Wert etwa 60, Legendary-Mittel 69 bei 4,5 Kosten. Die Karte ist deutlich besser als Unbreakable Will (dort schon als schwach markiert).
- Im OFF-Stil: eine Runde fast unverwundbar mit voller Treffer-Fury.
- Bild: winkender blauer Handschuh vor rot-weißer Zielscheibe.

**Megaton Punch** (`ko_megaton`) – Legendary, Skill, 4, **OFF**
- Text: *Gain 6 Fury. Your next Counter Punch hits 1 more time per 5 Fury it fires with (max 2).* **Vanish**
- U: max 3 | F: max 3 | FU: max 4 (die Schwelle „per 5 Fury“ wird durch Foil nie verändert)
- Begründung: Bei 20 Fury gibt es +2 (U: +3) Treffer zusätzlich zum Overcharged-Bonus von 120 %. **Stark**, die Deckelung ist Pflicht. Im OFF-Stil gibt die Karte 7 Fury.
- Im DEF-Stil: Die Trefferzahl skaliert weiter mit der Fury aus Guard.
- Bild: dunkelroter Riesenhandschuh in einem gelb-orangen Explosionsstern.

---

## Notiz für den Umsetzer
- Stilwahl run-weit am Helden speichern (Vorbild `sgRun(h)` von Headphones/Favourite Song). Auswahl über den bestehenden Optionsdialog (wie `DRUNK_OPTS.koHard`). Am Helden ein **Unremovable**-Statussymbol für den gewählten Stil anzeigen (Regel 11 und 14).
- OFF: in `stats()` für `spec === 'knockout'`, wenn `s.fury > 0` und die Karte nicht in {ko_transfer, ko_fff, ko_mighty, ko_tricked, ko_lastresort} ist: `s.fury += 1` (nach Upgrade und Foil). Der neue Wert erscheint so automatisch im Text.
- DEF: `s.fury = 0` für Knockout-Karten. Ersatztexte und Logik für All Mighty, FFF, Transfer und Last Resort (`kolast` ohne `gainFury`, `koFireOnce` ohne Fury-Prüfung). Hit Me Baby+ und Overcharge+ bekommen +2 Guard. Down With All of You+: Die Fury-Zeile steht offenbar nicht über `s.fury` im Text (in der Vorschau nur per Regex entfernt), bitte im echten Code prüfen.
- DEF-Mechanik: Hook in `applyStatus(h, 'guard', n>0)` → `gainFury(h, n, 'guard')`. Gilt für jede Guard-Quelle, auch Karten anderer Helden und Edelsteine (siehe Frage 6). Granite Chin hängt am selben Hook und darf sich nicht selbst auslösen.
- Neue `cndOn`-Schlüssel: `'fury'` mit Schwelle n (Big Talk 10, Unleash 15).
- Neue Status/Buffs: `koSkin` (stapelt), `koNails` (stapelt), `koGranite` (stapelt), `koKeep` (Second Round), `koMega` (Megaton), Lock+Guard pro Treffer (Come and Get It, wie `kolock` plus Treffer-Hook). Jeweils eintragen in Glossar, `STATUS_LABEL` und `into-the-abyss/buffs-mehrfach.md`.
- Edelsteine (Regel 13): Die neuen Karten nutzen Standardfelder (`guard`, `fury`, `power`, `combo`, `reach`, `taunt`, `draw`), damit greifen die allgemeinen Edelsteine. Den Fury-Spec-Edelstein auf allen Fury-Karten erlauben.
- Startdeck: `ko_entrance` als 11. Karte in `sp.starter` aufnehmen und `noUpgrade` nicht setzen, weil es ein Upgrade gibt.
- Alle Varianten testen (N/U/F/FU in beiden Stilen) und mit Ingame-Bild belegen.

## Offene Fragen
1. **New Boxing-Gloves im DEF-Stil** ist eine tote 3-Kosten-Karte im Startdeck. Bleibt das so (Nutzer-Vorgabe)? Alternativ könnte sie im DEF-Stil „Draw 1 card“ bekommen oder 0 kosten.
2. **Stilbalance:** Hit-Me Man ist im Startdeck deutlich stärker (+4 Fury netto plus Schutz gegenüber +2 beim Puncher). Offensiv +2 statt +1, oder Guard→Fury nur für Guard aus Karten?
3. **Last Resort im DEF-Stil:** Nur umformulieren (Wirkung gleich) oder wirklich Fury streichen? Ohne Fury feuert die Karte nicht und wäre tot.
4. **Second Round im DEF-Stil:** Zählt „keep X Fury“ als Fury-Erzeugung? Der Vorschlag lässt es stehen.
5. **Foil bei Fury-Karten:** Die Engine skaliert `fury` bei Foil nicht, deshalb wird stattdessen die Karte billiger. Big Talk Foil kostet so 0 und gibt ab 10 Fury +1 Energie, also Energie aus dem Nichts. Vorschlag: `fury` für Knockout in die Foil-Skalierung aufnehmen (2→3), dann bleiben die Kosten. Das würde auch Gloves, Again usw. betreffen.
6. **Guard von Mitspielern und Edelsteinen:** Gibt das im DEF-Stil auch Fury? Der Vorschlag sagt ja, das gibt dem Stil Koop-Gefühl.
7. **Fury-Edelstein im DEF-Stil:** „Gain +1 Fury“ zählt als Karte, die Fury gibt. Streichen oder in +1 Guard umwandeln (wirkt dann gleich)?
8. **Tricked You** bleibt in beiden Stilen unverändert. Einverstanden?
9. Wenn Ring Entrance vor dem Ausspielen entfernt wird (Event, Shop): Soll es einen Standardstil geben oder eine Abfrage beim nächsten Kampf?
10. Last Resort läuft schon heute über den Kartenrand (SELF ONLY abgeschnitten), der DEF-Text ist genauso lang. Den Text kürzen?
