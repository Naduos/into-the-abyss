# Druide (mage/druid): neue Raven- und Spider-Karten – Entwurf

Stand 06.12., Entwurf ohne Einbau. Vorschau mit echtem `makeCard` (Karten zur Laufzeit per `c3Add`):
- `/tmp/druidnew/raven_spider.png` – alle 9 Karten, jeweils Normal- und Form-Zustand nebeneinander
- `/tmp/druidnew/raven_spider_variants.png` – normal, Upgrade, Foil, Foil+Upgrade
- `/tmp/druidnew/raven_spider_arts.png` – Kartenbilder groß
- Quellen: `/tmp/druidnew/rs/arts.py` (SVG-Bilder, fertig zum Übernehmen), `/tmp/druidnew/rs/render.py` (Kartendefinitionen im JS-Block), Texte aller Varianten + Gem-Proben `/tmp/druidnew/rs/texts.json`

Alle Karten: **Klasse mage, Subklasse Druid** (`spec:'druid'`), Bonus in Form immer als `cnd(cndOn('spirit', …), …)` unten (grau, in Form grün). Namen geprüft: keine Dopplung im Spiel und mit dem parallelen Bear/Deer-Entwurf (`/tmp/druidnew/py`). Bild-IDs `a2r*`/`a2s*`, kollisionsfrei. Glanzlinien nach Regel 1b sehr dezent (Breite 0.9, Deckkraft .35).

## Raven Spirit (Karten ziehen/Wissen/Omen)

| Key | Name | Subklasse | Seltenheit | Kosten | Typ | Text (normal) | Upgrade |
|---|---|---|---|---|---|---|---|
| `c3_illomen` | Ill Omen | Druid | Common | 1 | Skill (lila) | Apply 2 Vulnerable. / In Raven Spirit: draw 1 card. | Vulnerable 3 |
| `c3_shroudfeath` | Shroud of Feathers | Druid | Common | 1 | Block (blau), any hero | Gain 6 Block. / In Raven Spirit: the target also draws 1 card. | 9 Block |
| `c3_augury` | Augury | Druid | Rare | 1 | Skill (lila) | Draw 2 cards. / In Raven Spirit: gain 1 Energy and draw 1 more. | Draw 3 |
| `c3_talons` | Shadow Talons | Druid | Rare | 2 | Attack (rot) | Deal 6 damage twice. / In Raven Spirit: draw 1 card per hit. | 8 damage per hit |

Begründung:
- **Ill Omen**: Vulnerable 2 für 1 ist Common-Standard; das bedingte Ziehen ist der Raben-Bonus (wie Raven's Insight, nur kleiner). Nutzt das vorhandene `ax.ravenDraw`.
- **Shroud of Feathers**: wie Barkskin (6 Block, +3 Upgrade), Bonus kooperativ: der beschützte Held zieht 1 – passt zu Feathered Omen (ALL draw).
- **Augury**: außerhalb der Form schwach (Draw 2 für 1), in Rabenform praktisch kostenlos Draw 3. Über Raven's Insight (Uncommon, Draw 2 +1). *Auffällig stark bei Foil+Upgrade: Draw 5 (+1) und 1 Energie für 1.*
- **Shadow Talons**: 12 Schaden für 2 = Median Rare-2er (Ravenous Roots 12, Spider Swarm 12). In Rabenform +2 Karten. Mit Thousand Cuts/Spider-Gift beliebig mehr Treffer = mehr Ziehen (Handlimit begrenzt).

## Spider Spirit (Gift/Netz)

| Key | Name | Subklasse | Seltenheit | Kosten | Typ | Text (normal) | Upgrade |
|---|---|---|---|---|---|---|---|
| `c3_silksnare` | Silk Snare | Druid | Common | 1 | Skill (lila) | Apply 3 Poison. Apply 1 Weak. / In Spider Spirit: apply 3 more Poison. | Poison 4, +4 |
| `c3_twinfangs` | Twin Fangs | Druid | Uncommon | 1 | Attack (rot) | Deal 4 damage twice. / In Spider Spirit: apply 2 Poison per hit. | 5 damage per hit |
| `c3_cocoon` | Silken Cocoon | Druid | Rare | 2 | Block (blau), any hero | Gain 12 Block. / In Spider Spirit: apply 1 Weak to ALL enemies. | 16 Block |
| `c3_brood` | Broodmother | Druid | Epic | 2 | Skill (lila) | Transform your Spirit into Spider Spirit. Apply 5 Poison to ALL enemies. / If already in Spider Spirit: apply 3 more Poison to ALL enemies. | Poison 7 |
| `c3_widowkiss` | Widow's Kiss | Druid | Epic | 2 | Attack (rot) | Deal 8 damage. / In Spider Spirit: deal extra damage equal to the target's Poison. | 11 damage |

Begründung:
- **Silk Snare**: Spider Bite (4 Schaden + 3 Poison) als Skill-Gegenstück mit Weak (Netz); in Form 6 Poison.
- **Twin Fangs**: 8 Schaden für 1 (Uncommon leicht über Common-Schnitt 6–7). In Form zusammen mit dem Spirit-Passiv (1 Poison je Treffer) 6 Poison.
- **Silken Cocoon**: Thorn Armor (Uncommon, 10 Block + 3 zurück) als Maßstab, Rare 12 Block; Netz-Bonus Weak auf ALLE schützt die ganze Gruppe.
- **Broodmother** (Pflicht-Epic: 2 Energie, Gift, Transform): Toxic Web (Uncommon) macht 3 ALL + Weak für 2; Epic 5 ALL + Transform + Spider-Spirit-Karte (3 Poison). Der Bonus ersetzt die Spirit-Karte, die beim Wechsel in die gleiche Form nicht entsteht (`m2SetSpirit` bricht dann ab) – so ist die Karte in Spinnenform nicht schwächer.
- **Widow's Kiss**: Finisher für Gift-Decks. Bei ~10 Poison 18 Schaden für 2 (wie Murder of Crows mit 4–5 Handkarten). *Auffällig stark mit Venom Bloom (Gift verdoppeln) und Plague Garden: 30+ Schaden möglich – bewusst Epic; ggf. Deckel (z. B. max 30) erwägen.*

## Foil / Edelsteine (geprüft in der Vorschau)
- Foil: alle Karten unterscheiden sich (Ill Omen V3, Shroud 9 Block, Augury Draw 3, Talons 9/Treffer, Snare 5+5 Poison/Weak 2, Fangs 6/Treffer + 3 Poison per hit, Cocoon 18 Block + Weak 2, Brood 8 + 5, Widow 12). Keine Prozente, keine Schwellen.
- Gems: Damage, Knowledge, Protection, Poison wirken überall sichtbar; Damage auf Einzeltreffern (Widow's Kiss) verdoppelt (+4 bei Tier 2).

## Notiz für den Umsetzer
1. Neues Modul `ev2/c30/druidravenspider.js` nach Muster `wolfcards.js` (Bilder aus `/tmp/druidnew/rs/arts.py` als `CARD_ART` + `SVG['card_'+k]` + `CARDS[k].art`), Karten per `c3Add(…, 'mage', 'druid')` – Definitionen 1:1 aus dem JS-Block in `/tmp/druidnew/rs/render.py`.
2. `FOIL_FIELDS.ax.push('spiderP', 'spiderHitP', 'spiderWeak', 'broodP')`. `GEM_FLEX.pois.fields.push('spiderP')` – **`broodP` NICHT** in GEM_FLEX (sonst verdoppelt der Poison-Gem auf Broodmother auch den bedingten Bonus; Vorschau hatte es drin).
3. Wirkung (im Druiden-Nachlauf neben `ravenDraw`, Zeile ~8240 der gebauten HTML, oder als `C3H`):
   - `ravenDraw` (Ill Omen, Augury): vorhanden, nichts zu tun.
   - `ravenAlly`: in Raven Spirit `drawCards(recipient, n)`.
   - `ravenEn`: in Raven Spirit `c3Energy(h, n)` (respektiert `MAX_SAVED_ENERGY`).
   - `ravenHitDraw`: in Raven Spirit 1 Karte je tatsächlich ausgeführtem Treffer (inkl. Wiederholungen durch Thousand Cuts).
   - `spiderP`: in Spider Spirit zusätzliches Poison aufs Ziel (am besten in `m2StatsHook` auf `s.poison` addieren, dann zählen Spirit Bond/Gems normal).
   - `spiderHitP`: in Spider Spirit `s.poison += spiderHitP` (Poison auf Mehrfachangriffen wirkt pro Treffer, wie Spider Swarm).
   - `spiderWeak`: in Spider Spirit Weak auf ALLE Gegner.
   - `C3H.brood`: Form **vor** `m2SetSpirit` merken; war sie schon `spider` → `broodP` Poison auf ALLE. Danach `m2SetSpirit(h,'spider')`.
   - `C3H.widow`: in Spider Spirit vor dem Treffer `s.dmg += Gift des Ziels` (oder Zusatztreffer mit `c3OwnerHit`); bei `pre0` wirkt Strength/Vulnerable mit.
   - Spinnen-Passiv-Poison (1 je Treffer) bleibt unberührt.
4. Hover: Vulnerable, Weak, Poison, Energy, Spirit-Namen sind bestehende Begriffe – keine neuen Status/Glossar nötig. `cardKeywords` prüfen, dass Raven/Spider Spirit in den cnd-Zeilen verlinkt sind.
5. Tests: alle 4 Varianten × beide Formen spielen; Broodmother aus Spinnenform (Bonus, keine Spirit-Karte) und aus anderer Form (Spirit-Karte, kein Bonus); Shadow Talons mit Thousand-Cuts-Gem; Energie nie über 10.
6. Sim-Bot: neue Karten in die Druiden-Bewertung aufnehmen, Balance-Sim danach (Augury F+U und Widow's Kiss beobachten).

## Offene Fragen
1. Widow's Kiss: Bonus ungedeckelt lassen oder Deckel (z. B. max 30 extra)?
2. Augury Foil+Upgrade Draw 5 + Energie – ok, oder Upgrade lieber „Retain“ statt +1 Draw?
3. Broodmother: Bonus nur „if already in Spider Spirit“ (so entworfen) oder zusätzlich immer etwas Extra?
4. Silken Cocoon: Upgrade nur Block (+4) – oder lieber Weak 2 im Upgrade?
