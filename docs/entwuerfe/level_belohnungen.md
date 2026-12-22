# Entwurf: Level-Belohnungen ab Level 25 (nur Kosmetik)

Stand 21.12., **nur Entwurf, nichts eingebaut**. Grundlage: `vorschlaege_balance_meta.md` Abschnitt 4.
Bilder: `bilder/level_rewards/00_overview.png` … `11_lobby.png` (erzeugt mit `tools/level_rewards_draft/shoot.py` in einer privaten Kopie der gebauten HTML, echte Spielschrift, echtes Spielerlevel-Fenster und Hauptmenü).
Quellen der Mockups und aller Entwurfsgrafiken: `tools/level_rewards_draft/lr_art.js` (Rahmen, Symbole, Rücken, Deko, Marker, Tabelle), `lr_mock.js` (Bildschirme).

## Grundsätze
- Jedes Level von 26 bis 60 schaltet genau eine Sache frei, runde Level (30/40/50/60) zwei bis drei (neuer Rahmen + Titel).
- Nur Optik, keine Spielwirkung. Alles bleibt dauerhaft freigeschaltet (auch nach Talent-Reset).
- Ab 60 endlos: alle 10 Level ein Stern am Rahmen (max 5, Level 70 bis 110), dazu alle 10 Level ein neuer Titel (65, 75, 85 …).

## Belohnungstabelle

| Level | Art | Name | Beschreibung |
|--|--|--|--|
| 26 | Titel | Deepwalker | Has gone further down than most. |
| 27 | Profilsymbol | Ember Sigil | Flamme im Runenkreis (orange) |
| 28 | Kartenrücken | Sunken Lantern | Laterne an Kette im tiefen Wasser, Blasen, Seegras, Glimmen |
| 29 | Titel | Lanternbearer | Carries light where others stop. |
| **30** | **Rahmen Bronze + Titel** | **Ember-Sworn** | Bronzering mit 4 Dornen und kleiner Flamme oben |
| 31 | Profilsymbol | Moonfang | Sichelmond mit Wolfszahn |
| 32 | Titel | Gravewarden | Keeps the dead where they belong. |
| 33 | Profilsymbol | Rusted Key | Rostiger Schlüssel auf Türkis |
| 34 | Lagerfeuer-Deko | Hanging Lanterns | Laternenschnur zwischen zwei Pfählen, schwingt leicht |
| 35 | Titel | Tidebreaker | Has stood against the drowned tide. |
| 36 | Profilsymbol | Raven Skull | Rabenschädel, violettes Auge |
| 37 | Lagerfeuer-Deko | Company Standard | Kriegsbanner am Pfahl neben dem Feuer, Tuch bewegt sich im Wind (Ersatz für Wegwahl-Marker) |
| 38 | Kartenrücken | Ashen Moth | Aschgrauer Nachtfalter mit Glut-Augenflecken, Ascheflocken |
| 39 | Profilsymbol | Black Candle | Schwarze Kerze, violette Flamme |
| **40** | **Rahmen Silber + Titel** | **Moon-Sworn** | Silberring mit Nieten, Sichelmond oben, Seitenzacken |
| 41 | Titel | Oathless | Bound to no crown and no god. |
| 42 | Lagerfeuer-Deko | Bone Totems | Zwei Schädel-Totems mit Federn, Glut in den Augen |
| 43 | Profilsymbol | Broken Blade | Zerbrochenes Schwert |
| 44 | Titel | Hollow-Eyed | Has looked into the abyss too long. |
| 45 | Kartenrücken | Thornbound Tome | Angekettetes Buch mit Schloss und Dornenranken |
| 46 | Profilsymbol | Thorned Rose | Rote Rose mit Dornen |
| 47 | Kartenrücken | Will-o'-Wisp | Irrlicht über nebligem Sumpf, schwebt, blinzelt, Funken (Ersatz für Wegwahl-Marker) |
| 48 | Titel | Ashborn | Rose again from the embers. |
| 49 | Profilsymbol | Crowned Skull | Totenkopf mit Krone |
| **50** | **Rahmen Gold + Titel** | **Abyss-Sworn** | Goldring mit Krone oben, Flügelchen, violetter Stein unten (+ Level-Achievement) |
| 51 | Lagerfeuer-Deko | Raven Perch | Toter Baum, zwei Raben, einer blinzelt ab und zu |
| 52 | Profilsymbol | Watcher's Eye | Auge im Dreieck mit Strahlen |
| 53 | Titel | Bane of Crowns | Kings and queens of the deep fear this name. |
| 54 | Profilsymbol | Kraken Coil | Tentakel-Spirale |
| 55 | Profilsymbol | Shadow Wolf | Wolfskopf mit leuchtenden Augen vor blassem Mond (Ersatz für Wegwahl-Marker) |
| 56 | Profilsymbol | Shattered Hourglass | Gesprungene Sanduhr |
| 57 | Lagerfeuer-Deko | Spirit Wisps | Drei blasse Irrlichter kreisen ums Lager |
| 58 | Profilsymbol | Void Star | Schwarzer 8-Zack-Stern mit violettem Rand |
| 59 | Titel | Starless | Walks where no star shines. |
| **60** | **Rahmen Prismatic + Titel + Kartenrücken** | **Voidborn** / Voidborn Gate | Regenbogenring (Verlauf dreht langsam), Flügel, Stern oben; Rücken: Sternentor |
| 65, 75, 85, 95, 105 | Titel | the Unending, Deathless, Keeper of the Deep, Pale Sovereign, Eater of Stars | endlos |
| 70, 80, 90, 100, 110 | Stern am Rahmen | 1 bis 5 Sterne | kleine Goldsterne unten am Rahmen |
| 115, 125 … | Titel | the Eternal, the Eternal II, III … | endlos weiter |

Zählung: 19 Titel (13 bis Level 60 + 6 endlos, dazu der vorhandene „Abyss-Touched“ aus dem Level-25-Achievement), 4 Rahmen + 5 Sterne, 13 Profilsymbole (+ 1 Start-Symbol „Abyss Eye“), 5 Kartenrücken, 5 Lagerfeuer-Deko. Wegwahl-Marker gestrichen (Nutzer 21.12.: es gibt keine richtige Map).
Kartenrücken-Themen sind bewusst anders als die vorhandenen 12 (`abyss`, `hard`, `grove`, `moon`, `citadel`, `desert`, `peaks`, `crest`, `astral`, `crystal`, `maelstrom`, `omma`); „Hollow Crown“ und „Eye of the Deep“ aus dem alten Vorschlag fallen weg (zu nah an Royal Crest bzw. It That Remembers).

## XP-Bedarf und Zeitaufwand
Heute (`meta.js`): ab 25 kostet Level l→l+1 `3*(75+14l) + 150*(l-24)`. Damit braucht Level 26 schon 1430 XP und Level 60 insgesamt 170 490 XP, also **rund 1100 Runs** nach Level 25. Das ist für eine Belohnungsleiste zu steil.
Annahme: ein Run gibt im Schnitt ~150 XP (Level 25 = 6200 XP nach 40–60 Runs, spätere Spieler spielen mehr Hard).

**Vorschlag:** ab 25 kostet Level l→l+1 `500 + 15*(l-25)` XP (glatte Zehner), höchstens 1200.

| Level | XP für dieses Level (neu) | Summe (neu) | Runs seit Level 25 (≈150 XP/Run) | heute: Summe |
|--|--|--|--|--|
| 26 | 500 | 6 700 | 3 | 7 630 |
| 30 | 560 | 8 860 | 18 | 15 270 |
| 35 | 640 | 11 900 | 38 | 29 140 |
| 40 | 710 | 15 310 | 61 | 47 810 |
| 45 | 790 | 19 100 | 86 | 71 280 |
| 50 | 860 | 23 260 | 114 | 99 550 |
| 55 | 940 | 27 800 | 144 | 132 620 |
| 60 | 1010 | 32 710 | 177 | 170 490 |
| 70 | 1160 | 43 660 | 250 | 260 630 |
| 80–110 | 1200 | +12 000 je 10 Level | +80 je Stern | – |

Pro Level also 3 bis 7 Runs, ein Stern nach 60 alle ~80 Runs. Der Übergang ist glatt (Level 24→25 kostet 440, 25→26 dann 500). Die Bilder (Spielerlevel-Fenster) rechnen schon mit der neuen Kurve.

## Systeme (neu)
- **Profilsymbol**: runde Scheibe 64×64 (Hintergrundverlauf + Motiv, dunkle Kontur). Ersetzt auf der Spielerkarte im Hauptmenü den kleinen Kartenrücken. Start-Symbol für alle: „Abyss Eye“.
- **Avatar-Rahmen**: Ring um das Profilsymbol (kein Rahmen, Bronze, Silber, Gold, Prismatic). Prismatic: Verlauf dreht sich langsam (nur transform), Schein pulsiert leicht (opacity). Sterne ab 60 sitzen unten am Ring, Gold/Prismatic verlieren dann ihren unteren Stein.
- **Titel**: Text unter dem Namen (kursiv, Gold #e8b860). Einer aktiv.
- **Appearance-Fenster** (Klick auf das Profilsymbol): Reiter Symbol, Frame, Title, Card back (der bisherige Kartenrücken-Dialog `cbOpenTab` zieht als Reiter hierher). Gesperrte Einträge grau mit „Lv N“, Vorschau der Spielerkarte rechts.
- **Spielerlevel-Fenster**: rechts Umschalter „Talent trees / Level rewards“. Rewards zeigt oben „Next reward at level N“ + „Next big reward“, darunter 35 Kacheln (26–60, 7×5; erhalten = grüner Haken, nächste = Gold-Leuchten, gesperrt = blass), unten Hinweis zu Sternen/Titeln nach 60. Links unter „How to earn XP“: aktuelles Aussehen + „Change“. Ab Level 25 steht in der Talentpunkt-Box „All talent points earned. Levels now unlock cosmetic rewards.“
- **Lagerfeuer-Deko**: ein Stück aktiv, steht hinten in der Lagerfeuer-Szene (hinter Helden und Tieren, nie über Knöpfen). Animationen nur transform/opacity.

## Einbauplan (Dateien)
1. `ev2/c30/meta.js`: Kurve ab 25 (`metaXpStep`, Zweig `l >= META_MAX_PTS`), Tabelle `META_COSMETIC` (aus `lr_art.js` `TABLE`), Speicher `d.look = {sym, frame, title, camp, back}` im Meta-Spielstand. Freischaltung rein aus `d.lvl` ableiten (nichts extra speichern), Achievements `meta_lvl50` / `meta_lvl60` in `META_LVL_ACH`.
2. Neues Modul `ev2/c30/cosmetic.js` (Einhängen in `c30.py`): `PROFILE_SYMBOLS`, `AVATAR_FRAMES`, `frameSvg`, `symInFrame`, `TITLES`, `CAMP_DECOR`, `MAP_MARKERS` (Kunst aus `lr_art.js` übernehmen), Appearance-Fenster (Stil `muFrame`).
3. `ev2/c30/cardback.js`: erledigt: 5 Einträge `sunken`, `moth`, `tome`, `wisp`, `gate` mit Feld `lvl` (siehe unten). Regel 22: Rücken überall prüfen (Stapel, Ziehen/Mischen, verdeckte Belohnung, Abstimmungs-Marker).
4. `ev2/c30/mainmenu2.js` (`mm2Badge`, `mm2BadgeBack`): `.mm2-back` zeigt Symbol im Rahmen statt Rücken, Klick öffnet Appearance; Titelzeile unter `#tiName`.
5. `ev2/c30/meta_ui.js` (`muOpenLevel`): Umschalter + Reward-Ansicht, Look-Box links, Text der Talentpunkt-Box ab 25.
6. Lagerfeuer: Deko-Ebene im Lagerfeuer-Bildschirm (hinter `CAMPBG`-Tieren). 
7. Run-Ende (`rewardlog.js` / XP-Anzeige): Zeile „Level 37: Campfire decor Company Standard“ bei Level-Up, Vorschau der nächsten Belohnung.
8. Tests: Freischaltung je Level (Grenzen 25/26/60/61/70), Speichern/Laden von `look`, Koop-Anzeige, Bilder in 1280/1920.

## Koop-Anzeige
- Beim Beitreten schickt jeder Client neben dem Namen `{lvl, sym, frame, stars, title}` (klein, nur Anzeige). Der Host prüft nichts, keine Spielwirkung.
- Lobby (Bild 11): Bereit-Liste mit Symbol im Rahmen, Name, „Lv N“, Titel; Team-Plätze unten mit Symbol, Name und Titel unter dem Heldennamen.
- Lagerfeuer im Koop: jeder Spieler sieht seine eigene Deko (Nutzer 21.12.).

## Achievement-Vorschläge (Regel 21, nur mit Zustimmung)
- „Abyss-Sworn“: Reach player level 50. (ohne XP, wie die anderen Level-Achievements)
- „Voidborn“: Reach player level 60.
- „Unending“: Reach player level 100.

## Offene Fragen
1. Neue Kurve ab 25 (`500 + 15·(l-25)`, Deckel 1200, Level 60 nach ~180 Runs) übernehmen, oder heutige steile Kurve lassen (Level 60 nach ~1100 Runs)?
2. Profilsymbol statt Kartenrücken auf der Spielerkarte (Rücken zieht ins Appearance-Fenster) – einverstanden?
3. Rahmen nur um das Profilsymbol, oder zusätzlich um Heldenporträts (Heldenwahl, Kampf-Kopfzeile, Run-Ende)? Im Kampf wird es eng (nichts darf überlappen), Vorschlag: nur Profilsymbol.
4. Koop: Wegwahl-Marker und Lagerfeuer-Deko vom Host, oder jeder Spieler seine eigene (dann mehrere Marker nebeneinander)?
5. Sollen Spieler unter Level 25 die Leiste schon sehen (Vorfreude) oder erst ab 25?
6. Rückwirkend: Spieler, die schon über 25 sind, bekommen mit der neuen Kurve sofort ihre Stufen – gewollt?

## Grafiken (Stand 21.12., eingebaut als Daten, Freischaltung macht `cosm.js`)
Überarbeitet nach Nutzer-Feedback (Symbole und Deko „hochwertiger“): Schattierungsflächen, eigener Szenen-Hintergrund je Symbol, Feuer-Randlicht bei der Deko.
- `ev2/c30/cosm_art.js` (in `c30.py` nach `cardback.js`):
  - `COSM_ICONS` = {id:{name, lvl, c, bg, art}}, Ausgabe `cosmIconSvg(id, size)`. IDs: `abyss_eye` (Start, lvl 0), `ember` 27, `moonfang` 31, `key` 33, `raven` 36, `candle` 39, `blade` 43, `rose` 46, `crowned` 49, `watcher` 52, `kraken` 54, `wolf` 55, `hourglass` 56, `voidstar` 58.
  - `COSM_FRAMES` (none/bronze 30/silver 40/gold 50/prism 60) und `cosmFrame(tier, stars, size, {shape:'round'|'portrait', ratio, inner})`; `cosmIconInFrame(id, tier, stars, size)`. Portrait-Rahmen wird über das Heldenbild gelegt (viewBox -12 -18, Innenmaß 100 × 100·ratio).
  - `CAMP_DECO` = {id:{name, lvl, desc, layer:'back', svg(u)}} in Szenen-Koordinaten 1280×720. IDs: `lanterns` 34, `standard` 37, `totems` 42, `ravens` 51, `wisps` 57. Lage richtet sich nach dem Feuer (es wandert mit der Heldenzahl): Pfähle/Totems/Banner/Irrlichter in den Lücken Feuer–Held, Raben-Baum hinter dem Feuer; `cosmCampDeco` misst `.cpx-fire` und setzt bis ~5 s nach. Prüfung aller Dekos × 1–4 Helden × Wald/Citadel × 1280/1920: `tools/cosm_draft/camp_check.py` (keine Deko auf Held, Namensschild, Kopfleiste, Fenster). Einhängen: `cosmCampDeco(svgDerLagerfeuerSzene, id)` (vor `.cpx-gl`, also hinter Feuerschein, Tieren, vorderen Tannen und Helden; leere id entfernt). Vorschau: `cosmCampDecoPreview(id, w)`.
  - Animationen nur transform/opacity (Laternen schwingen, Banner weht, Augen glimmen, Rabe neigt Kopf, Irrlichter schweben, Prismatic-Rahmen dreht).
- Kartenrücken in `cardback.js` (`CARD_BACKS`, Feld `lvl`): `sunken` 28, `moth` 38, `tome` 45, `wisp` 47, `gate` 60, alle animiert. `cardback_ui.js`: `cbOwned` gibt Rücken mit `lvl` ab diesem Spielerlevel frei (`cosmLvlOwned(lvl)` falls vorhanden, sonst `metaLoad().lvl`), Hinweis „Reach player level N.“.
- Bilder: `bilder/cosmetics/` (icons_vorher_nachher, icons_klein, frames, camp_deko_wald, camp_deko_citadel, camp_deko_uebersicht, ersatz, cardbacks, cardbacks_anim.gif, cardbacks_kampf_gate). Werkzeuge: `tools/cosm_draft/`.

## Frühe Belohnungen Level 2–25 (22.12., Grafiken eingebaut, Titel als Daten)
Nutzer 22.12.: Schon 1–25 gibt es Kosmetik, zusätzlich zum Talentpunkt; gleicher Qualitätsmaßstab, nur weniger pompös (schmale Rahmen ohne Lichtlauf, ruhige Rücken, niedrige Deko, Symbole fast ohne Animation).
Jedes Level 2–25 genau eine Sache. Bilder: `bilder/cosmetics_early/` (uebersicht, icons, frames, cardbacks + _anim.gif, camp_woodpile/camp_cairns, steigerung, cardbacks_kampf_*). Galerie-Skript `tools/cosm_draft/g_early.js`.

| Lv | Art | Name | Schlüssel |
|--|--|--|--|
| 2 | Profilsymbol | Oak Leaf | `COSM_ICONS.leaf` |
| 3 | Titel | Wanderer | `COSM_EARLY_TITLES` |
| 4 | Profilsymbol | Red Tonic | `flask` |
| 5 | Titel | Firekeeper | |
| 6 | Profilsymbol | Oakwood Shield | `shield` |
| 7 | Titel | Pathfinder | |
| 8 | Lagerfeuer | Woodpile (Holzstapel + Hackklotz mit Axt) | `CAMP_DECO.woodpile` |
| 9 | Profilsymbol | Brass Compass | `compass` |
| 10 | Rahmen Eisen | Ironbound | `COSM_FRAMES.iron` (early:1) |
| 11 | Titel | Delver | |
| 12 | Profilsymbol | Glowcap | `glowcap` |
| 13 | Titel | Shieldmate | |
| 14 | Profilsymbol | Iron Helm | `helm` |
| 15 | Kartenrücken | Wayfarer's Knot (Kleeblattknoten, Glimmen, Glühwürmchen) | `CARD_BACKS.knot` |
| 16 | Titel | Relic Hunter | |
| 17 | Profilsymbol | Lucky Coin | `coin` |
| 18 | Lagerfeuer | Rune Cairns (Steinmänner, Rune glimmt langsam) | `CAMP_DECO.cairns` |
| 19 | Titel | Nightwatch | |
| 20 | Rahmen Kupfer | Verdigris (Patina, zwei Blätter oben) | `COSM_FRAMES.copper` (early:1) |
| 21 | Profilsymbol | Night Owl (blinzelt selten) | `owl` |
| 22 | Titel | Battle-Scarred | |
| 23 | Profilsymbol | Jade Scarab | `scarab` |
| 24 | Titel | Beastslayer | |
| 25 | Kartenrücken + Titel | Sleeping Fox (atmet, Ohr zuckt) + Abyss-Touched (wie bisher) | `CARD_BACKS.fox` |

- Titel stehen als `COSM_EARLY_TITLES = [{lvl, name, desc}]` in `cosm_art.js`; einhängen (Belohnungsliste, `cosmTitleDef`, Auswahl) macht `cosm.js`.
- Rahmen mit `early:1`: Ring schmaler (6,2 statt 8,6), keine Lichtläufe, Eisen 4 Nieten + kleine Platte, Kupfer Patina-Flecken + 2 Blätter.
- Deko: gleiche Platzierung wie die späten (Lücken Feuer/Held, `cosmCampDeco` misst das Feuer), `camp_check.py` (liest jetzt alle `CAMP_DECO`-Einträge) ok für 1–4 Helden, Wald/Citadel, 1280/1920.
