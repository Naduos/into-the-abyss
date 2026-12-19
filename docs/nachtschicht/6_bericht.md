# Bericht Agent 6 (Grafik) – Gegner mit veralteter Optik, 19.12.
Nichts gebaut, nichts committet, nichts in /home/claude/dev geaendert. Arbeit nur in /tmp/night/6/.

## Gefunden
- Alle ~170 erreichbaren Gegner bewertet: /tmp/night/6/bewertung.md (Raster: /tmp/night/6/scr/grid_full.png).
- Unter 3,5: Lich King 2.5, Necromancer 2.5, Bramble Golem 2.5, Vampire Lord 3, Phylactery 3, Briarblade/Thornblade 3 (alle Elites, alte Entwurfs-Generation in ev2/c30/eart/elite/night.js + forest.js, ohne Leerlauf-Animation).
- Geister (Moaning Wraith, Banshee, Phantom Shade) 2.5, aber laut ev2/c30/enemyart2.js Z. 3 beim Gegnerpass 16.12. bewusst als alte Modelle behalten. Nicht angefasst, Nutzer fragen.
- Alt-Bestand (grunt, slimeling, hydra, goblin, ... ~28 SVG-Schluessel) 1-2. Sie sind aber nur ueber die alten ELITES/pickElites erreichbar, bei gesetztem S.biome nie, also Kandidaten zum Loeschen.

## Neu gezeichnet (Ersatz-Code, gleiche Schnittstelle)
/tmp/night/6/neu/lichking.js (lichking + phylactery), necromancer.js, vampirelord.js, bramblegolem.js, briartwins.js
- Gleiche viewBox/Groesse, gleiche Zustaende (EBA_STATES), gleiche Teile pv('arm'/'head'/'back') mit gleichen Drehpunkten (Angriffs-Animation), gleiche Anker (soul/bone/vine, Verbindungslinien geprueft).
- Stil wie Bell Warden: 3-stufige Verlaeufe, Schattenflaechen, Glanzlinien, mehr Details. Leerlauf-Animation per SMIL, abschaltbar mit {anim:0}.
- node --check ok, keine //-Kommentare. Keine Konsolenfehler im Kampf.

## Bilder
- Uebersicht: /tmp/night/6/uebersicht.png (alt/neu + echte Kampfansicht alt|neu)
- Vergleich je Gegner, alle Zustaende: /tmp/night/6/{lichking,necromancer,vampirelord,bramblegolem,briartwins}_vergleich.png
- Kampf alt|neu, volle Groesse: /tmp/night/6/kampf_{night,forest,vamp}_alt_neu.png

## Einbau (spaeter, durch einen bauenden Agenten)
Variante A (einfach): die 5 Dateien nach ev2/c30/eart/elite/ kopieren und in ev2/c30.py direkt NACH night.js/forest.js einhaengen. Sie ueberschreiben EBA_ART.* und setzen SVG.lich/necromancer/vampire/bramble/b_briarblade/b_thornblade/b_phylactery.
Variante B (sauber): die Bloecke vampirelord/lichking/phylactery/necromancer in night.js und twin/briarblade/thornblade/bramblegolem in forest.js durch den Inhalt ersetzen.
Danach `python3 tools/artguard.py --update`, bauen, Elite-Kampf pruefen (Test-Skript: /tmp/night/6/scr/fight.py).

## Offen
- Geister neu? Der Nutzer hat sie bisher behalten, das sollte er entscheiden.
- Grenzfaelle 3.5 (nicht neu gezeichnet): Phantom Duelist, Granite Titan, Dust Djinn, Dust Devil, Brood Worm, Sandworm, Hexroot, Snapjaw, Aloe Healer, Sprout, Vampire Bat, Scarab, Scarab Egg, Bat Matriarch, Blood Bat.
