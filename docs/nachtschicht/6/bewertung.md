# Gegner-Grafik Bewertung 19.12. (Nachtschicht, Agent 6)
Quelle: Kopie /tmp/night/6/game.html, alle Gegner als Raster gerendert (/tmp/night/6/scr/grid_full.png, Teile part0-5.png).
Massstab 1-5: 5 = Stil Citadel/Conductor/Gearheart/neuer Bell Warden (3-stufige Verlaeufe, Schattenflaechen, Glanzlinien, viele Details, Leerlauf-Animation), 1 = flach/einfarbig/blockig.
"A" = hat eigene Leerlauf-Animation im SVG.

## Wald (normal)
oakshield 4 | thornhide 4 | dewlily 4.5 | mossmender 4 | nightshade 4.5 | hexroot 3.5 | sunpetal 4.5 | thistle 4 | reedarcher 4.5 | pinesniper 4 | motherfern 4 | sporeshaman 4 | briarbrute 4 | bramblefist 4.5 | snapjaw 3.5 | thornstalker 4.5
## Nacht (normal)
bonebulwark 4.5 | gravewarden 4 | bloodacolyte 4 | plaguenurse 4 | gravehexer 4.5 | moaningwraith 2.5* | bonemage 4.5 | banshee 2.5* | skelarcher 4.5 | rotcrossbow 4 | necrophyte 4 | batmother 3.5 | ghoulravager 4 | bloodbat 3.5 | shade 2.5* | cryptstalker 4.5
(*) Geister: schlicht, wenig Tiefe – laut ev2/c30/enemyart2.js Z. 3 beim Gegnerpass 16.12. bewusst als alte Modelle BEHALTEN (zwei Reworks liegen abgeschaltet im Code: REWORK_1208C, GP). Daher nicht neu gezeichnet.
## Berge (normal)
granitesentinel 4 | dwarfshieldwall 4.5 | runecleric 4.5 | lichengolem 4 | obsidianhex 4 (A) | deephexer 4.5 | runepriest 4.5 | magmagolem 4 (A) | dwarfxbow 4.5 | boulderhurler 4 | golemshaper 4.5 | earthcaller 4 | dwarfslayer 4.5 | avalanchegolem 4 | crystalgolem 4 | cutthroat 4.5
## Wueste (normal)
cactusguard 4.5 | scarabshield 4 | oasisbloom 4 | aloehealer 3.5 | scorphexer 4 | dustdjinn 3.5 | suncactus 4.5 | dustdevil 3.5 | needlecactus 4.5 | scorpstinger 4 | broodworm 3.5 | scarabcaller 4.5 | saguarobrute 4 | sandworm 3.5 | burrower 4 | dunestalker 4
## Citadel (normal, alle mit A)
brassgolem 4.5 | gatehouse 4 | sawrunner 4.5 | pistonbrute 4.5 | clockspider 4.5 | springheel 4.5 | rivetgunner 4.5 | harpooner 4.5 | rustalchemist 4.5 | smogweaver 4.5 | teslacoil 4.5 | boilerimp 4.5 | workmaster 4.5 | assemblyline 4.5 | oilcan 4.5 | steammedic 4.5
## Diener / Beschwoerungen
sprout 3.5 | nightbat 3.5 | pebble 4.5 | scarab 3.5 | drone 4 (A) | dwarf shield-bearer 4.5 | restlessdead 4 | bones 4 | imp 4 | scarabegg 3.5 | sunroller 4 | royalscarab 4
## Elites
thornwood 4 | bloodbloom 4 | **briarblade 3 / thornblade 3 -> neu** | **bramblegolem 2.5 -> neu** | **vampirelord 3 -> neu** | **lichking 2.5 -> neu** | **phylactery 3 -> neu** | **necromancer 2.5 -> neu** | phantomduel 3.5 | juggernaut (Brass) 4 | granitetitan 3.5 | dwarfthane 5 | runeshaman 4.5 | colossalworm 4 | scarabqueen 4 | cactuswarlord 4.5 | miragedjinn 4 | grimhorn 4.5 | grimrider 4.5 | marionettist 5 (A) | ticktwin/tocktwin 4.5 (A) | greatclock 4.5 (A)
## Bosse
Morrgan (Wolf/Baer/Schlange/Falke) 4.5 (A) | Malgrath 4.5 (A) | Vaelor 4.5 (A) | Khepri 4.5 (A) | Gearheart + Arme + Reactor Core 5 (A) | Ommathra 5 | Conductor 5 (A)
## Event-Gegner
Bell Warden 5 (A) | The Bell 4.5 | Spirit of the Bear 4 | Hollow Crown Demon 4 | Crystal Giant 4 | Furious Blacksmith 4.5 | Master of the House 4 | Candle Imp 4 | Herald 4 | Wolf-/Falken-/Schlangengeist 4.5 | Poacher (4) 4.5 | Hired Blades (4) 4.5
## Alt-Bestand (vermutlich unerreichbar)
grunt, slimeling, wraith, warchief, colossus, witch, berserker, slimeking, twinfire/twinice, leech, shaman, hydra (3 Teile), slime, goblin, skeleton, bat, orc, rat, spider, cultist, archer, fireimp, ghoul, shellbeast, wisp, darkknight, gargoyle: 1-2.
Werden nur ueber die alten ELITES/pickElites gespawnt; spawnEnemies geht bei gesetztem S.biome immer nach spawnBiome. Nicht neu gezeichnet; koennten geloescht werden.

## Neu gezeichnet (alle unter 3,5, Elites mit allen Zustaenden)
Lich King (+ Phylactery), Necromancer, Vampire Lord, Bramble Golem, Briarblade + Thornblade -> /tmp/night/6/neu/*.js
