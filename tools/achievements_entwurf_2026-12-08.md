# Achievements – Entwurf 08.12.2026

Status: **nur Entwurf**, nichts eingebaut. Mockups: `/tmp/ddraft/ach_galerie.png`, `/tmp/ddraft/ach_toast.png`.

## Konzept (aus dem Chat, verdichtet)
- Eigenes Modul `ev2/c30/achieve.js` (+ `achieve.css`), eingehängt in `c30.py`. **Nur beobachtend**: hüllt bestehende Funktionen ein (`const _x = f; f = function(){ const r = _x.apply(this, arguments); try { achCheck… } catch(e){} return r; }`), ändert nie `S` und sendet nichts übers Netz → koop-sicher, kein Desync.
- Koop: jeder Client wertet lokal. Subklassen-Achievements zählen nur für **eigene** Helden (`mine(id)` / Rolle); Team-Achievements (Boss, Koop) für alle Teilnehmer.
- Speicher: `localStorage['abyssAch']` = `{v:1, got:{id:ts}, prog:{id:n}, seen:{events:[], bosses:[], spirits:[]}}`. Später optional Cloudflare (KV/D1, Schlüssel = `abyssMe`), nur Upload, Konflikt = Vereinigung.
- Einblendung unten rechts, nur an ruhiger Stelle (nicht während Animation/`busy()`): Warteschlange, Anzeige nach Kampfende, auf Karte/Lager/Event-Ende. 4 s, kein Klang über Musik hinaus (leiser Glöckchen-Ton).
- Galerie im Menü (Knopf „Achievements“): Kacheln mit Symbol, Name, Beschreibung, Fortschrittsbalken, Belohnung; geheime als „???“ bis freigeschaltet. Filter nach Kategorie.
- Recap: neue Achievements des Laufs als eigene Zeile im Lauf-Recap (`ev2/c30/recap.js`).
- Metaprogression: Belohnungen rein kosmetisch oder **Startbonus-Option** (vor dem Lauf wählbar, 1 aktiv, kein Pflichtvorteil; im Leaderboard markiert).

Belohnungsarten: **KR** = Kartenrücken, **AR** = Avatar-Rahmen, **SB** = Startbonus-Option, **–** = nur Punkte.

## Liste (60 Stück: Fortschritt 5, Bosse/Elites 5, Subklassen 42, Events/Edelsteine 3, Koop 3, Geheim 2)
Hinweis: Mit „je 2 pro Subklasse“ (21 Subklassen = 42) passen die vom Chat genannten Kategoriengrößen (~10/~10/~8/~5/~5) nicht in 40–60. Die Kategorien sind hier gekürzt, weitere stehen unten als **Reserve** (siehe Offene Fragen).

### Fortschritt
| id | Name (EN) | Beschreibung (EN) | Bedingung technisch | Ziel | Belohnung |
|---|---|---|---|---|---|
| prog_firstwin | First Blood | Win your first fight. | Hülle `victory()`, `S.fightKind !== 'boss'` oder beliebig | 1 | – |
| prog_room10 | Into the Deep | Reach room 10. | `S.room >= 10` bei Raumwechsel (`showMap`-Hülle) | 1 | KR „Abyss Blue“ |
| prog_runwin | Out of the Abyss | Win a run. | Lauf-Ende mit Sieg (`S.teamEnding` Sieg-Zweig, im Recap prüfen) | 1 | AR „Gilded“ |
| prog_hard | No Mercy | Win a run on Hard. | wie oben und `S.difficulty === 'hard'` | 1 | AR „Obsidian“ |
| prog_cards | Card Shark | Play 1000 cards. | Summe `S.rs.h[id].cards` eigener Helden, bei Laufende aufaddiert | 1000 | KR „Ace“ |

### Bosse/Elites
| id | Name | Beschreibung | Bedingung | Ziel | Belohnung |
|---|---|---|---|---|---|
| boss_all5 | Crowned Slayer | Defeat every biome boss: Morrgan the Shapeshifter, Malgrath, the Hollow King, Vaelor, the Aegis Colossus, Khepri, the Sun Devourer and Archimedes Gearheart, the Clockwork King. | `victory()` mit `S.fightKind === 'boss'`, Boss-Key in `seen.bosses` (Set über Läufe) | 5 | AR „Five Crowns“ |
| boss_flawless | Flawless | Defeat a boss without any hero falling. | Boss-Sieg, `S.rs.h[*].falls` unverändert seit Kampfbeginn | 1 | KR „Halo“ |
| boss_fast | Blitz | Defeat a boss within 5 rounds. | Boss-Sieg, `S.round <= 5` | 1 | – |
| elite_10 | Elite Hunter | Defeat 10 elites. | `victory()` bei Elite-Kampf (`S.rs.kE` steigt) | 10 | SB „Hunter's Start: +1 card reward choice in the first elite fight“ |
| elite_grim | Tusk and Spear | Defeat Grimhorn & Rider after dismounting the rider. | Elite `grimhorn` besiegt, Rider-Absicht „Dismounted“ war gesetzt | 1 | – |

### Subklassen (je 2; Soulbinder ausgenommen, gesperrt)
Erstes Achievement je Subklasse: **„Win a boss fight with the X in your party.“** (Boss-Sieg, eigener Held mit `h.spec === …`). Belohnung jeweils **AR** im Klassenfarbton der Subklasse. Zweites = Mechanik:

| id | Subklasse (Klasse) | Name | Beschreibung (EN) | Bedingung technisch | Ziel | Belohnung |
|---|---|---|---|---|---|---|
| templar_boss / templar_thorns | Thornwarden (Knight) | Thornwarden Victor / Bramble Wall | Have 20 Thorns at once. | `krPost`-Hülle, `h.status.thorns >= 20` | 20 | KR „Thorns“ |
| barbarian_boss / barbarian_edge | Barbarian (Knight) | Barbarian Victor / On the Edge | Win a fight below 25% HP. | `victory()`, `h.hp < h.maxHp * 0.25`, `!h.dead` | 1 | – |
| gladiator_boss / gladiator_counter | Gladiator (Knight) | Gladiator Victor / Crowd Pleaser | Deal 40 damage with a single hit. | `krHit`-Hülle, Rückgabewert `>= 40`, `h.spec === 'gladiator'` | 40 | KR „Arena“ |
| elemental_boss / elemental_triad | Elemental Mage (Mage) | Elemental Victor / Perfect Storm | Trigger Elemental Instability 3 times in one fight. | Zähler am Doppelspiel-Flag (Feld beim Einbau mit `fn.py def` suchen) | 3 | – |
| druid_boss / druid_spirits | Druid (Mage) | Druid Victor / Call of the Wild | Win fights with all 5 Spirits. | `victory()`, aktiver Spirit in `seen.spirits` (über Läufe) | 5 | KR „Grove“ |
| celestial_boss / celestial_wrath | Celestial Mage (Mage) | Celestial Victor / Fallen Halo | Enter Wrath 3 times in one fight. | Wrath-Status-Wechsel aus→an zählen (`krPost`) | 3 | – |
| thief_boss / thief_gold | Thief (Assassin) | Thief Victor / Filthy Rich | Own 500 Gold. | `h.gold >= 500` nach jeder Aktion (`execute`-Hülle) | 500 | SB „Pickpocket: start with 50 Gold“ |
| assassin_boss / assassin_triple | Nightblade (Assassin) | Nightblade Victor / Three Shadows | Kill 3 enemies in one turn. | `killEnemy`-Hülle, Täter eigener Nightblade, Zähler je Zug | 3 | – |
| deathbringer_boss / deathbringer_plague | Plaguedoctor (Assassin) | Plaguedoctor Victor / Patient Zero | Put 50 Poison on one enemy. | `e.status.poison >= 50` nach eigener Karte | 50 | KR „Miasma“ |
| deadeye_boss / deadeye_bull | Deadeye (Ranger) | Deadeye Victor / Bullseye | Crit an enemy with 20 or more Mark 10 times. | `krHit`, Crit-Flag `K.crit` und `t.status.mark >= 20` | 10 | – |
| stormweaver_boss / stormweaver_sparks | Stormweaver (Ranger) | Stormweaver Victor / Live Wire | Get 3 Spark Arrows in one turn. | Zähler beim Hinzufügen der Spark Arrow (Karten-Key beim Einbau prüfen) | 3 | – |
| rift_boss / rift_runes | Rift Architect (Ranger) | Rift Architect Victor / Master Mason | Forge 10 Runes in one run. | Zähler je Rune-Forge-Wahl (`a.t === 'pick'` mit Rune-Kontext) | 10 | KR „Runes“ |
| knockout_boss / knockout_counter | Knockout Champion (Brawler) | Knockout Victor / Comeback Kid | Fire Counter Punch 3 times in one fight. | Zähler am Counter-Punch-Auslöser (Fury-Verbrauch auf 0) | 3 | – |
| drunkmaster_boss / drunkmaster_flurry | Drunk Kung Fu Master (Brawler) | Drunk Master Victor / One More Round | Play 8 Attacks in one turn. | `krPost`, `d.type === 'attack'`, Zähler je Zug | 8 | – |
| nightfighter_boss / nightfighter_debt | Street Fighter at Night (Brawler) | Night Fighter Victor / Debt Collector | Cash in 15 Deserves a Beating at once. | Stapel vor/nach Treffer eines Verbündeten vergleichen | 15 | KR „Neon“ |
| acolyte_boss / acolyte_void | Cthulhu's Acolyte (Eldritch) | Acolyte Victor / Embrace the Void | Reach 100 Corruption. | Korruptionswert des Helden `>= 100` | 100 | – |
| dreamweaver_boss / dreamweaver_night | Cthulhu's Dreamweaver (Eldritch) | Dreamweaver Victor / Night Terrors | Trigger Nightmare 3 times in one fight. | Zähler am Nightmare-Auslöser (Dream 10 verbraucht) | 3 | KR „Dream“ |
| tidecaller_boss / tidecaller_sleeper | Cthulhu's Tidecaller (Eldritch) | Tidecaller Victor / He Wakes | Summon The Sleeping One. | Servant-Beschwörung mit Typ Sleeping One | 1 | AR „Deep“ |
| melody_boss / melody_cue | Melody (Singer) | Melody Victor / Perfect Pitch | Give allies 10 Energy with Cue in one fight. | Zähler Cue-Energie je Kampf | 10 | – |
| dissrapper_boss / dissrapper_triple | Diss Rapper (Singer) | Diss Rapper Victor / Sold Out | Trigger Ovation, Shutdown and Tumult in one fight. | Hüllen um `sgOvation`, `sgShutdown`, `sgTumult`, Set je Kampf | 3 | KR „Mic“ |
| popidol_boss / popidol_star | Pop Idol (Singer) | Pop Idol Victor / Superstar | Reach 20 Cheer. | `sgS(h).cheer >= 20` bei `h.spec === 'popidol'` | 20 | – |

(ids der Boss-Achievements: `<spec>_boss`, Name „<Subklasse> Victor“, Beschreibung „Win a boss fight with the <Subklasse> in your party.“ – „Knockout Victor“ / „Drunk Master Victor“ / „Night Fighter Victor“ sind gekürzte Namen.)

### Events/Edelsteine
| id | Name | Beschreibung | Bedingung | Ziel | Belohnung |
|---|---|---|---|---|---|
| ev_explorer | Explorer | Visit 15 different events. | Event-Start (`a.t === 'ev'` bzw. `S.event`), Typ in `seen.events` (über Läufe; 28 Events vorhanden) | 15 | KR „Map“ |
| ev_wishes | Careful What You Wish For | Complete The Djinn's Three Wishes. | Event `djinn` abgeschlossen | 1 | – |
| gem_jeweler | Jeweler | Socket a gem with three gems already on the card. | Sockel-Aktion, `c.gems.length >= 3` danach (max. Slots beim Einbau prüfen) | 1 | SB „Jeweler: start with a random common gem“ |

### Koop
| id | Name | Beschreibung | Bedingung | Ziel | Belohnung |
|---|---|---|---|---|---|
| coop_full | Full House | Win a boss fight with 4 heroes. | Boss-Sieg, `S.party.length === 4`, Mehrspieler (`S.mode !== 'solo'`) | 1 | AR „Fellowship“ |
| coop_band | The Band | Win a fight with Melody, Diss Rapper and Pop Idol in your party. | `victory()`, alle drei Specs in `heroList()` | 1 | KR „Stage“ |
| coop_together | Nobody Left Behind | Win a run in co-op without any hero falling. | Lauf-Sieg, Summe `S.rs.h[*].falls === 0`, Mehrspieler | 1 | AR „Unbroken“ |

### Geheim (Galerie zeigt „???“)
| id | Name | Beschreibung | Bedingung | Ziel | Belohnung |
|---|---|---|---|---|---|
| sec_onehp | By a Thread | Win a fight with exactly 1 HP. | `victory()`, eigener Held `hp === 1` | 1 | KR „Thread“ |
| sec_brokethief | Broke and Proud | Defeat a boss as the Thief with 0 Gold. | Boss-Sieg, Thief `gold === 0` | 1 | – |

### Reserve (nicht in den 60, bei Wunsch tauschen)
- prog_biome2 „Halfway Down“ – Clear 2 biomes (`S.biomeIdx >= 2`).
- prog_runs10 „Regular“ – Start 10 runs (`startRun`-Hülle).
- boss_morrgan, boss_malgrath, boss_vaelor, boss_khepri, boss_gearheart – Einzel-Boss-Achievements statt `boss_all5`.
- ev_forest „Deep Roots“ – Visit all 5 forest events (The Heartwood Spring, The Bloodroot Altar, The Spirit Hunt, The Snared Stag, The Fairy Ring).
- gem_foil „Shiny“ – Have 5 Foil cards in your deck.
- coop_mixed „United Front“ – Win a run with 4 different classes.
- sec_energy „Overcharged“ – End a turn with 10 Energy (`MAX_SAVED_ENERGY`).
- sec_firstfall „Too Soon“ – Lose the run in the first fight.

## Notiz für den Umsetzer
- Hooks vorhanden (in der gebauten HTML geprüft): `victory`, `killEnemy`, `krPost`, `krPre`, `krHit`, `krOnHit`, `krTurnStart`, `krFightEnd`, `execute` (Aktionen `a.t`: start, play, end, ev, pick, rest, campup, unsocket …), `startRun`, Laufzähler `S.rs` (`rsNew`: fights, kN, kE, kB, events, shops, camps, h[id].cards/falls).
- Felder mit „beim Einbau suchen“ (Elemental Instability, Spark Arrow, Rune Forge, Counter Punch, Nightmare, Servants, Cue, Korruption) mit `python3 tools/fn.py def …` nachschlagen; wenn kein sauberer Haken existiert, nur dann einen eigenen Zähler in der Hülle führen.
- Alle Prüfungen in `try/catch`, nie in `PREVIEW` oder bei `FASTFWD` zählen (Bot-Sims ausschließen).
- Toast-Mockup zeigt die Lage über Draw/Discard; im Kampf überdeckt er dort die Stapel-Zähler teilweise und unten rechts den End-Turn-Knopf → im Kampf nur zwischen Zügen/nach Kampfende einblenden oder rechts über Höhe der Gegner-Namen setzen. Toast nicht während `busy()`; Galerie-Knopf im Hauptmenü neben Leaderboard. Neue Symbole 54×54 im Kartenstil, Glanz sehr dezent (Regel 1b).
- Abgefragte Namen exakt aus dem Code (08.12.): Bosse wie oben, Elite „Grimhorn & Rider“, Event „The Djinn's Three Wishes“, Spec-Namen aus `SPECS`.

## Offene Fragen
1. 40–60 vs. 2 pro Subklasse: so lassen (60, gekürzte Kategorien) oder auf ~70 mit Reserve erweitern?
2. Startbonus-Optionen im Leaderboard getrennt werten oder ganz ausschließen?
3. Achievements auch im Solo-Modus für Koop-Kategorie (Bots/mehrere eigene Helden) – nein (Vorschlag) oder ja?
4. Soulbinder: nach dem Rework 6 Achievements nachreichen?
5. Cloudflare-Sync jetzt mit einplanen oder erst nach lokalem Start?
