# Bericht 4: Kartenaudit 19.12. (Basis Build von dev, 1369 CARDS, 1368 ohne Fluchtest-Sonderfall, je 4 Varianten)
Skripte: /home/claude/dev/tests/cardaudit/ (run_all.sh, art_audit.py, gem_marker.py) plus verbesserte tests/allcards_*.py und tests/gem_text_all.py. Rohdaten /tmp/night/ac/ , /tmp/night/ca_gem_marker.json , /tmp/gem_text_all.json

| Karte/Fall | erwartet | tatsaechlich | Ergebnis |
|---|---|---|---|
| Bilder aller Karten | vorhanden, nicht leer, eindeutig | 1369 ok, 0 Duplikate, 0 leer | OK |
| Text/Wirkung 1368 Karten x4 (Schaden, Block, Heilung, Ziehen, Energie, Status) | Text = Wirkung | keine echte Abweichung (Rest = Passive, Bedingungen, Zufall, Virulence/Infektion) | OK |
| Foil/Upgrade verschieden, Prozent, Schwellen, " · ", per hit, Vanish-Ende | Regeln 4-8 | ok; Gifts brauchen sfv-Variante (Testfehler behoben) | OK |
| Textueberlauf (echter Renderer) | keiner | Living Script `rb_livingscript` (Runebinder) Foil + Foil/Upgrade: "+more" | Fehler, behoben |
| Edelstein-Zeilen Diss Rapper Power `drshots`, `drroyal`, `drhypeman` | Gem im Text | Block/Draw/Energy/Ward/Twice/Cheer/Stoneskin wirkten, fehlten aber im Text | Fehler, behoben |
| Protection auf Karten mit Block fuer ALL heroes (`rb_rallyingglyph`, `rb_lightenedload`, `rb_spreadingscript`, `rb_wakingglyphs` Runebinder; `cw_soothingweb`, `cw_livingweave` Chainweaver) | Text zeigt 6 Block | Wirkung da, Text fehlte | Fehler, behoben |
| Flurry auf Area-Angriffen (`sf_forgesparks`, `sf_overforge` Soulforger; `rb_glyphburst` Runebinder; `cw_networkpulse`, `cw_threadstorm` Chainweaver) | "twice" im Text | fehlte | Fehler, behoben |
| Radius auf `cw_unspool` (Chainweaver, nur Block) | gesperrt (Regel 13) | sockelbar, ohne Wirkung | Fehler, behoben (gesperrt; Text-Zeile nur noch bei Schaden) |
| Edelstein aendert Zahl, Zahl farbig markiert (98.7k Faelle) | immer | 0 unmarkiert | OK |
| Edelstein ohne Text- UND Stats-Aenderung | keine | nach Fixes 0 echte Faelle (Rest: `sf_soulaegis` Radius, `cw_guardiannetwork` Protection: siehe offen) | siehe offen |

## Offen (nicht eindeutig)
1. `sf_soulaegis` (Soulforger) Radius und `cw_guardiannetwork` (Chainweaver) Protection: Marker meldet Text unveraendert; Wirkung nicht einzeln geprueft. Umsetzer: Karte mit Gem in echtem Kampf pruefen, ggf. sperren oder Textzeile.
2. Drunkmaster-Gifts `sf_gift_dm_off`/`sf_gift_dm_def` (Drunkmaster): "Deal 2 damage 3 times" trifft real verteilt auf die 3 Gegner (Hauptziel nur 0-2 Treffer). Vermutlich Passiv, Text sagt nichts davon. Entscheidung Nutzer.
3. Old Gifts (giftsong, giftfury ... sp_bear u.a.) und `sf_gift_tc_def`: Upgrade identisch zu normal (nicht upgradebar? Absicht pruefen).
4. Counter-Punch/Knockout: Cuts ist per GCR_LOCK gesperrt ("Nothing left to repeat"); Test angepasst, Entwurf unveraendert (Knockout Champion nicht anfassen).
5. `db2_endless` (Deathbringer) Foil 150 % (kein Wahrscheinlichkeitswert, Absicht).
6. Kampfprobe "wirkungslos" (51 Faelle: poisonextract, toxiceruption, frozenecho, starbound, c3_tripwire, gshieldstrike, summon*, broodmother ...): Bedingungs-/Zeitverzoegerte Effekte, Text und Stats aendern sich; Wirkung im Probekampf nicht ausloesbar, nicht als Fehler gewertet.

Commits (dev): f2096f3, 38702f9, a1c07ed, plus tests/cardaudit run_all/README, Hype/Stoneskin-Nachtrag.
Bilder: /tmp/night/4_vorher_rb_livingscript.png, 4_nachher_rb_livingscript.png, 4_vorher_dr_gems.png, 4_nachher_dr_gems.png, 4_vorher_blockall_flurry.png, 4_nachher_blockall_flurry.png
