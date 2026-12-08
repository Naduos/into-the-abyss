# Event-Optionen: Auswahl-Animationen (08.12., Grafiker)

Code: `ev2/c30/evoptfx.js` (Motor + Rezepte `R['<event>.<option>']`, Klaenge `snd()`), eingehaengt in `c30.py` nach `ev_optart_1208.js`.
Ablauf: Klick, Aktion laeuft auf allen Clients, Animation (0,7 bis 1,8 s) spielt vor der Wirkung, danach Ergebnis-Anzeige. Nie in PREVIEW/FASTFWD, eigener Zufall (keine Spiel-RNG).
Hover (alle Event-Optionskarten und Arena-Tueren): Bild hebt sich 6 px, leichtes Glimmen in Event-Farbe (`#evofxCss`).
Videos: /tmp/evoptfx/all.mp4, einzeln /tmp/evoptfx/<name>.mp4, Uebersicht /tmp/evoptfx/sheet.png, Hover /tmp/evoptfx/hover.mp4.

28 Events im Code (18 EV2-Biom-Events, Djinn, Ferry, 4 Citadel, 4 allgemeine). "vorher" = Animation beim Auswaehlen vor dem 08.12.

| Event | Option (Stufe) | vorher | jetzt |
|---|---|---|---|
| Heartwood Spring | Wellspring / Heartwood / Pruning | nein | neu: Quelle spritzt + Heilfunken / Herzschlag-Ringe + Blaetter / Schnitt + fallende Blaetter |
| Bloodroot Altar | Thin Cut, Deep Cut, Open Vein, Heart's Blood | ja (gxBloodFx) | unveraendert |
| Bloodroot Altar | Walk away | nein | neu: Verlassen (Wind, Lichtpunkte) |
| Spirit Hunt | Wolf / Bear / Serpent / Falcon (1. und 2. Jagd) | nein | neu: Krallenhiebe / Bodenstoss + Wackeln / Schlangenwirbel / Federn |
| Spirit Hunt | Leave / Move on | nein | neu: Verlassen |
| Snared Stag | Free / Trophy / Rob / Leave | nein | neu: Seil reisst + Lichtgeist / Muenzen + Edelstein / Klingen kreuzen / Verlassen |
| Fairy Ring | Join the Dance | nur Karten-Upgrade danach | neu: Feenreigen (Lichtkreis, Bluetenblaetter), danach Upgrade wie bisher |
| Fairy Ring | Leave an Offering / Trade with the Fae / Step around | nein | neu: Muenze wird Edelstein / zwei Karten tauschen / Verlassen |
| Dark Bargain | Lesser / Greater / Crowned Pact | nein | neu: Rauch + Fluchrunen (1/3/5), Krone mit Goldstrahlen |
| Dark Bargain | Decline | nein | neu: roter Zorn, Wackeln |
| Hollow Manor | 4 Tueren (Candle, Glint, Scratch, Music Box), Stockwerk 1 und 2 | nein | neu: Tuer schwingt auf, Licht + Kerzenfunken / Muenzen / Kratzer + Staub / Noten |
| Hollow Manor | Climb to the attic / Leave | nein | neu: Fledermaeuse / Verlassen |
| Ferryman's Toll | Copper / Silver / Golden Coin | ja (ferryCoinFx) | unveraendert |
| Crimson Embrace | A Taste / The Embrace / Refuse | nein | neu: Bluttropfen in den Kelch / dazu Fledermaeuse + roter Puls / Verlassen |
| Sleepless Bell | Silence the Bell | nein | neu: Glocke schwingt aus, Schall zieht sich zusammen |
| Sleepless Bell | Ring it Louder | nein (nur Wackeln + Ton) | neu: Glockenzug, tiefe Schallwellen, Graeber beben (altes Wackeln entfernt) |
| Sleepless Bell | Pray for the Dead | ja (bellPrayFx) | unveraendert |
| Sleepless Bell | Slip past | nein | neu: Verlassen |
| Collapsing Mine | Dig on (Stufe 1 bis 5) | ja (Hacke, Fund, Einsturz) | unveraendert |
| Collapsing Mine | Take the cart / Leave | nein | neu: Muenzen fliegen zu den Helden / Verlassen |
| Guildhall Donation | A few coins, small stack, generous gift, Empty the purse | nein | neu: Muenzen fliegen hoch (blockiert nicht) |
| Crystal Golem | Feed it / Smash it / Leave | nein | neu: Kristallglimmen / Zerspringen + Wackeln / Verlassen |
| Crystal Golem | Edelstein fuettern (Stufe 2) | nein | neu: Edelstein fliegt ein, Kristallsplitter |
| Avalanche | Dig through / Wait it out / Long road | nein | neu: Schaufel + Schneebrocken / Schneefall, Sanduhr dreht / Fussspuren im Schnee |
| Abandoned Armory | 8 Schaetze | ja (gxArmoryFx) | unveraendert |
| Oasis at Dusk | Rest / Fill waterskins / Forage / Scout / Pray / Linger (Stunde 4) / Move on | nein | neu: Wasserringe + Heilung / Tropfen / fallende Blaetter / Fernrohr-Lichtkegel / Strahlen + Herzen / Dunst + Sandwirbel / Verlassen |
| Djinn's Three Wishes | 10 Wuensche (Riches ... More Wishes) | nein | neu: violetter Rauchwirbel + Wunsch-Effekt (Muenzen, Funken, Foil-Funken, Herzen, Karten, Edelsteine, Windstreifen, Schildring, Ketten, Doppelring) |
| Djinn's Three Wishes | Undo (Freedom-Stufe) / Keep everything / No more wishes | nein | neu: Rauch zieht sich zurueck / Rauch verweht |
| Stranded Caravan | Escort / Rob them / Pass by | nein | neu: Staubwolken / Muenzregen / Verlassen |
| Quicksand | Rope / Pull / Sacrifice / Don't help | nein | neu: Seil fliegt / Herausziehen + Sand / Karte versinkt im Strudel / Sand weht |
| Quicksand | Call for help / Struggle alone (allein) | nein | neu: Seil + Muenzen gehen / Sand weht |
| Glass Storm | Walk into the Storm | nur Foil-Enthuellung danach | neu: Glassturm fegt ueber die Helden, Karte bekommt Foil-Schimmer, danach Enthuellung wie bisher |
| Glass Storm | Break the Statue | nein | neu: Risse, Statue zerspringt, 2 Edelsteine fliegen zum Helden |
| Glass Storm | Shelter behind the Dunes | nein | neu: Sandsturm zieht oben vorbei, Heilfunken |
| Fortune Engine | Pull the lever | ja (Walzen) | unveraendert |
| Fortune Engine | Walk away | nein | neu: Dampf |
| Pawnbroker of Hours | Pawn a card / Pawn a gem / Leave | nein | neu: Uhrzeiger laeuft einmal herum / Verlassen |
| Replicator | Careful / Overclocked / Recycle / Leave | ja (citRepAnim) | unveraendert |
| Steam Tram | Ride inside / Let it go | nein | neu: Dampf, Glocke, Fahrtstreifen + Heilung / Dampf zieht ab |
| Steam Tram | Tunnel! | ja (tramFx) | unveraendert |
| The Forge | Swing the hammer (Werkbank oeffnen) | nein (Upgrade selbst: ja) | neu: Funkenregen (blockiert nicht) |
| The Arena | Easy / Medium / Hard | nein | neu: Ring + Jubel-Konfetti, Hard mit Wackeln |
| The Anomaly | Enter the rift | nein (Verwandlung: ja) | neu: Riss-Wirbel saugt Funken ein |
| Build your Buddy | Roll | ja (Gacha) | unveraendert |
| Build your Buddy | Held waehlen / Modifikation waehlen | nein | neu: Funken am Portrait / Schweissfunken an der Vorschau (blockiert nicht) |
