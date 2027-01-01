# Metaprogression – Talentbaum (Entwurf 20.12.)

Bild: `bilder/meta/talentbaum_v3.png` (v3, 20.12.: alle Nachbarbereiche über Junctions verbunden)

## v5 (20.12., aktuell)
- Flat-Boni als **ein** Knoten je Art, Regel wie bei Gems: +1 pro Treffer bzw. je Ziel, bei Einzeltreffer bzw. einzelnem Helden doppelt (+2). Sharpen (Schaden), Bulwark (Block), Soothe (Heilung). Mehr gibt es nicht, also höchstens +2 bzw. +1 pro Treffer.
- Neue mittlere Knoten: Executioner (Gegner unter 25 % HP: +1 pro Treffer, Einzeltreffer +2), Drilled (zufällige Start-Block-Karte aufwerten), Practiced (zufällige Start-Skill aufwerten), neben Battle-Tested (Attack).
- Card Remove passiert nach dem Kampf (Deck-Fenster, 50 Gold + 25 je früherem Remove). Cheap Remove: −5 Gold (kleiner Knoten, 2×). Thrift (mittel): jedes weitere Remove nur +15 statt +25.
- Cleansing Fire hängt jetzt als Seitenast in Craft. 109 Punkte im Baum.

## v4 (20.12.) – fünf Bereiche
Bild: `bilder/meta/talentbaum_v4.png`, interaktiv: Artefakt „Talentbaum Entwurf“ (Quelle `docs/entwuerfe/talentbaum/index.html`, alle Knotentexte dort).
- Fünf Bereiche: **Vitality** (oben, geteilt in Leben links und Block rechts, je eigener Keystone: Hardy bzw. Steadfast), **Might**, **Fortune**, **Craft** (Name noch offen), **Support**.
- 107 Punkte im Baum, 25 vergebbar. Zwischen zwei mittleren oder großen Knoten immer ein kleiner. Keystones weit außen mit nur einem Zugang.
- Keine „erstes Mal pro Kampf“-Boni mehr. Ausnahmen: Runde 1 +1 Energie (Ambush) und Runde 1 Block (Brace) bzw. Karte.
- Flat-Boni als zwei eigenständige Notables statt „I/II“: Sharpen (+1 pro Treffer) und Precision (+1 bei Einzeltreffer) ergeben zusammen +2 Einzel, +1 pro Treffer. Block: Bulwark/Fortify, Heilung: Soothe/Focus.
- Reforge und Greater Reforge sind mittlere Knoten.
- Junctions: Vanguard (Block–Might), Plunder (Might–Fortune, nur Gold), Layaway (Fortune–Craft), Second Wind (Craft–Support), Lifebond (Support–Leben).
- Klassenknoten: 4 pro Klasse in Vitality, Might, Craft, Support (Texte im Artefakt).

## Grundregeln (v2, überholt)
- **Konto und Klassen:** Konto-Level gibt 1 Punkt pro Level, höchstens **25 Punkte**. Jede der 8 Klassen hat denselben Baum und darf alle Punkte verteilen, jede Klasse für sich.
- **Größe:** Im Baum stecken **76 Punkte**, man kann also gut ein Drittel nehmen.
- **Pro Bereich ein Weg nach außen:** Start, dann ein kleiner Knoten, dann eine Gabelung. Links geht es zum Notable, rechts zum Klassenknoten, in der Mitte laufen beide Äste in einem kleinen Knoten wieder zusammen. Von dort führt eine lange Speiche nach außen: klein, klein, **Notable 2**, klein, **Keystone**.
- **Keystones liegen weit außen** an den Enden der Speichen und haben nur einen Zugang. Von einem Keystone kommt man nie direkt zum nächsten. Bis zum Keystone kostet es mindestens 10 Punkte, also schafft man mit 25 Punkten höchstens 2 Keystones.
- **Zwischen zwei mittleren oder großen Knoten liegt immer ein kleiner** (automatisch geprüft).
- **Verbindungen:** Zwischen je zwei Nachbarbereichen liegt eine Junction (Kosten 2), erreichbar über klein – Junction – klein vom Klassenknoten des einen zum Notable des anderen Bereichs:
  - Vitality–Might: **Bloodlust** (+3 max HP, erste Heilung jedes Kampfes +2)
  - Might–Fortune: **Plunder** (+15 Gold nach jedem Elite, erster Angriff gegen Elites/Bosse +2 Schaden)
  - Fortune–Craft: **Layaway** (Shop-Freeze)
  - Craft–Vitality: **Second Wind** (Upgrade am Lagerfeuer heilt zusätzlich 8 HP)

## Knoten v2 (gleich für alle Klassen)
| Bereich | Weg | Knoten (Kosten) |
|---|---|---|
| Vitality | Innen | +1 Max HP (1) → Gabelung: Guard I (1) → **Stoneskin** (2), +1 Max HP (1) → **Klassenknoten** (2); Mitte +1 Max HP (1) |
| Vitality | Speiche | Mend I (1) → **Mender** (2) → +1 Max HP (1) → **Hardy** (3) |
| Might | Innen | Opening Blow (1) → Edge I (1) → **Honed Edge** (2), Battle Rush (1) → **Klassenknoten**; Mitte Bloodletting (1) |
| Might | Speiche | +1 Max HP (1) → **Quickdraw** (2, Runde 1: +1 Karte) → +1 Max HP (1) → **Ambush** (3) |
| Fortune | Innen | +10 Gold (1) → Bounty (1) → **Prospector** (2), +10 Gold (1) → **Klassenknoten**; Mitte +10 Gold (1) |
| Fortune | Speiche | Haggler (1, Shop −20 %, 01.01.2027) → **Wayfarer** (2) → +10 Gold (1) → **Spoils of War** (3) |
| Craft | Innen | Reroll (1) → Reforge I (1) → **Reforge II** (2), Warm Hearth (1) → **Klassenknoten**; Mitte Cheap Remove (1, Remove −10 Gold) |
| Craft | Speiche | +1 Max HP (1) → **Cleansing Fire** (2) → +1 Max HP (1) → **Purge** (3) |
| Junction V–M | | +1 Max HP (1) → **Bloodlust** (2, +3 max HP, erste Heilung jedes Kampfes +2) → +1 Max HP (1) |
| Junction F–C | | +5 Gold (1) → **Layaway** (2, Shop-Freeze) → +1 Max HP (1) |
| Junction M–F | | +1 Max HP (1) → **Plunder** (2) → +5 Gold (1) |
| Junction C–V | | +1 Max HP (1) → **Second Wind** (2) → +1 Max HP (1) |

Wirkungen der Knoten wie in v1 (siehe unten), soweit oben nicht anders angegeben.

## Knoten v1 (Wirkungen, Referenz)
| Bereich | Knoten | Kosten | Wirkung |
|---|---|---|---|
| Vitality | +1 Max HP (×2) | 1 | +1 max HP |
| Vitality | Guard I | 1 | Block-Karten auf **einen** Helden: +1 Block |
| Vitality | Mend I | 1 | Heilung auf **einen** Helden: +1 |
| Vitality | **Stoneskin** (Notable) | 2 | Block auf einen Helden +1 mehr (gesamt +2); Block auf mehrere: +1 je Held |
| Vitality | **Hardy** (Keystone) | 3 | Zu Beginn jedes Bioms: +3 max HP (für den Run) |
| Might | Opening Blow | 1 | Erster Angriff jedes Kampfes: +1 Schaden |
| Might | Edge I | 1 | Einzeltreffer-Angriffe: +1 Schaden |
| Might | Battle Rush | 1 | Elite- und Bosskämpfe: Runde 1 +1 Strength |
| Might | Bloodletting | 1 | Wer einen Gegner tötet, heilt 1 HP (einmal pro Zug) |
| Might | **Honed Edge** (Notable) | 2 | Einzeltreffer +1 mehr (gesamt +2); Mehrfachtreffer: +1 pro Treffer |
| Might | **Ambush** (Keystone) | 3 | Runde 1 jedes Kampfes: +1 Energie |
| Fortune | +10 Gold (×2) | 1 | +10 Startgold |
| Fortune | Bounty | 1 | +5 Gold nach jedem Elite |
| Fortune | **Prospector** (Notable) | 2 | Einmal pro Biom: der nächste gefundene Gem ist 1 Stufe höher |
| Fortune | **Spoils of War** (Keystone) | 3 | Erstes Elite jedes Bioms: +1 Gem, mindestens Rare |
| Craft | Reroll | 1 | Einmal pro Run: eine Kartenbelohnung neu würfeln |
| Craft | Reforge I | 1 | Run-Start: 1 Startkarte transformieren (1 aus 3, höchstens Uncommon) |
| Craft | Warm Hearth | 1 | Rasten am Lagerfeuer heilt 5 % mehr |
| Craft | **Reforge II** (Notable) | 2 | 2 weitere Startkarten transformieren (gesamt 3) |
| Craft | **Cleansing Fire** (Notable) | 2 | Lagerfeuer: zusätzlicher Knopf „Remove a card“ statt Rasten/Upgrade |
| Craft | **Purge** (Keystone) | 3 | 1 kostenloses Card Remove pro Biom |
| Vitality/Might | **Bloodlust** (Junction) | 2 | +3 max HP; die erste Heilung jedes Kampfes +2 |
| Might/Fortune | **Wayfarer** (Junction) | 2 | Event-Optionen „Take damage …“ verursachen 25 % weniger Schaden |
| Fortune/Craft | **Layaway** (Junction) | 2 | Shop: 1 Karte oder Gem einfrieren, erscheint im nächsten Shop wieder |
| Craft/Vitality | **Mender** (Junction) | 2 | Heilung auf einen Helden +1 mehr (gesamt +2); Heilung auf mehrere: +1 je Held |

## Klassenknoten (4 pro Klasse, je einer pro Bereich, golden hervorgehoben)
Wirken für alle 3 Subklassen der Klasse. Werte vorläufig, Balance per Sim.

| Klasse | Vitality | Might | Fortune | Craft |
|---|---|---|---|---|
| Knight | Kampfstart: 4 Block | Angriffe mit Kosten 2+: +2 Schaden | +15 Gold nach Elite/Boss | Run-Start: 1 zufällige Startkarte upgraden |
| Mage | Erstes Mal unter 50 % HP pro Kampf: 6 Block | Area-Angriffe +1 Schaden | Einmal pro Biom: Kartenbelohnung mit 4 statt 3 Karten | Runde 1: +1 Karte ziehen |
| Assassin | Erster Gegnertreffer pro Kampf −3 Schaden | Erster Angriff jedes Zuges: +1 Poison | +3 Gold pro Kill (max 15 pro Kampf) | Runde 1: 1 Karte Retain |
| Ranger | Kampfstart: 3 Block | Pierce-Angriffe +1 Schaden auf das zweite Ziel | Einmal pro Biom: Shop −15 % | Run-Start: 1 Startkarte bekommt einen Common-Gem |
| Brawler | Kampfstart: 1 Guard | Jeder 3. Angriff pro Zug: +2 Schaden | +20 Gold pro Boss | Erste Attack jedes Kampfes kostet 1 weniger |
| Soulbinder | Kampfstart: 2 Block je lebendem Verbündeten | Erster Angriff auf ein gebundenes Ziel +2 | +1 max HP pro Elite-Kill (max +4 pro Run) | Run-Start: 1 Startkarte bekommt einen Common-Gem |
| Eldritch | Erstes Mal unter 30 % HP pro Kampf: heile 5 | Erster Angriff jedes Kampfes: +1 Weak | Einmal pro Biom: Event mit 1 zusätzlicher Option (Gold) | Runde 1: +1 Karte ziehen |
| Singer | Kampfstart: 2 Block für alle Helden | Erste Karte jedes Zuges: +1 Schaden/Heilung | +10 % Gold aus Kämpfen | Erste Skill jedes Kampfes kostet 1 weniger |

## XP
- Run-XP = Score / Teiler. Hard, Nightmare und Modifikatoren geben dadurch automatisch mehr.
- Niederlage: XP halbiert. Neuer Knopf „Retire run“ nach jedem Biom-Boss: Der Run endet freiwillig mit voller XP.
- Achievements geben XP: leicht 1×, mittel 2×, schwer 3× eine Grundmenge. Steht bei der Belohnung im Achievement-Fenster.
- Level-Kurve steigend, Level 25 nach etwa 40–60 Runs.

## Technik (Plan)
- Neues Modul `ev2/c30/meta.js` (localStorage `abyssMeta`: xp, level, perks je Klasse).
- Bildschirm „Talents“ im Hauptmenü und in der Heldenwahl.
- Die Knoten jedes Helden reisen in der `start`-Aktion mit, damit Koop synchron bleibt.
- XP am Run-Ende (Score) und bei Achievements.
- Rangliste: Runs mit Talenten bekommen eine Kennzeichnung (Meta-Level).

## Abnahme beim Einbau (Nutzer 20.12., Pflicht)
1. **Jeder Knoten einzeln auf jeder der 8 Klassen getestet:** Wirkt er, und tut er genau das, was im Text steht? Dazu ein Testskript (`tests/meta_nodes_t.py`) mit einer Matrix Knoten × Klasse und einem Vorher/Nachher-Messwert je Fall. Die Klassenknoten werden zusätzlich mit allen 3 Subklassen geprüft.
2. **Optisch ansprechend:** gut gestaltet, im Stil des Spiels, nichts überlappt (Knoten, Texte, Linien, Tooltips). Prüfung mit Bildern bei 1280×720 und 1920×1080 und mit einer automatischen Überlappungsmessung wie bei den Tutorial-Blasen.
3. **Funktional:**
   - Der Bildschirm ist dort, wo man ihn sucht: im Hauptmenü und in der Heldenwahl.
   - Ein Klick auf einen erreichbaren Knoten aktiviert ihn, deutlich sichtbar durch Farbe, Leuchten und eine kurze Animation.
   - Ein erneuter Klick entfernt den Punkt wieder. Das geht nur, wenn kein anderer aktiver Knoten davon abhängt, sonst gibt es einen Hinweis.
   - Freie und gesetzte Punkte sind immer sichtbar. Beim Drübermausen zeigt jeder Knoten einen Tooltip mit Wirkung und Kosten.

## Später
- Kosmetik bei bestimmten Leveln (Kartenrücken, Avatar-Rahmen).
