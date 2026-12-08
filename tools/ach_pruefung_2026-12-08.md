# Achievement-Pruefung 2026-12-08

Methode: Playwright auf Kopie der gebauten HTML, echte Aktionen (dispatch play/end/room/ev/start), Gegenproben knapp unter der Schwelle, Hard plus 8 Modifikatoren, Koop-Gast, Speichern/Laden. Skripte: tests/ach_real_*.py.

| Nr | id | Name | Spielerweg ok? | Gegenprobe ok? | Text passt? | Fix |
|---|---|---|---|---|---|---|
| 1 | gen_firstwin | First Steps | ok | ok | ok | - |
| 2 | gen_runwin | Out of the Abyss | ok | ok | ok | - |
| 3 | gen_10runs | Seasoned | ok | ok | ok | - |
| 4 | gen_allbiomes | Tour Guide | ok | ok | ok | - |
| 5 | gen_allbosses | Boss Hunter | ok | ok | ok | - |
| 6 | gen_allelites | Elite Slayer | ok | ok | ok | - |
| 7 | gen_1000cards | Card Shark | ok | ok | ok | - |
| 8 | gen_legfuse | Jeweler | ok | ok | ok | - |
| 9 | gen_prismatic | Prismatic | ok | ok | ok | - |
| 10 | gen_5foil | Shiny Collection | ok | ok | ok | - |
| 11 | gen_lean | Lean Machine | ok | ok | ok | - |
| 12 | gen_hoarder | Hoarder | ok | ok | ok | - |
| 13 | gen_allevents | Explorer | ok | ok | ok | - |
| 14 | gen_fullhouse | Full House | ok | ok | ok | - |
| 15 | gen_solo | Lone Wolf | ok | ok | ok | - |
| 16 | gen_nofall | Nobody Left Behind | ok | ok | ok | - |
| 17 | diff_normal | Initiate | ok | ok | ok | - |
| 18 | diff_hard | No Mercy | ok | ok | ok | - |
| 19 | diff_hard3 | Twisted Fate | ok | ok | ok | - |
| 20 | diff_everymod | Every Twist | ok | ok | ok | - |
| 21 | diff_5specs | Hardened Roster | ok | ok | ok | - |
| 22 | diff_allmods | All Twisted | ok | ok | ok | - |
| 23 | diff_bossnofall | Unshaken | ok | ok | ok | - |
| 24 | aby_win | Into the Deep | ok | ok | ok | - |
| 25 | aby_bosses | Abyssal Champion | ok | ok | ok | - |
| 26 | aby_solo | Lone Abyss | ok | ok | ok | - |
| 27 | aby_nofall | Flawless Descent | ok | ok | ok | - |
| 28 | aby_10elites | Abyssal Elite | ok | ok | ok | - |
| 29 | aby_four | Abyssal Fellowship | ok | ok | ok | - |
| 30 | aby_allspecs | Master of the Abyss | ok | ok | ok | - |
| 31 | boss_morrgan | Spirit-Bound | ok (nach Fix) | ok | ok | Fix: eigener Totem-Zaehler pro Run (S.totems wird im Spiel nicht zurueckgesetzt, Spielfehler offen) |
| 32 | boss_malgrath | Uncondemned | ok | ok | ok | - |
| 33 | boss_vaelor | Aegis Shattered | ok | ok | ok | - |
| 34 | boss_khepri | Eclipse Averted | ok | ok | ok | - |
| 35 | boss_gearheart | Disarmed | ok | ok | ok | - |
| 36 | el_thornwood | Kindling | ok | ok | Text korrigiert (Burn, ohne Schnitt durch Treffer) | Fix: Beschreibung angepasst |
| 37 | el_bloodbloom | Bloodless | ok | ok | ok | - |
| 38 | el_briar | Cut Both Ways | ok | ok | ok | - |
| 39 | el_bramble | Slipped the Grip | ok | ok | ok | - |
| 40 | el_vampire | Empty Chalice | ok | ok | ok | - |
| 41 | el_lich | Soul First | ok | ok | ok | - |
| 42 | el_necro | Bonebreaker | ok | ok | ok | - |
| 43 | el_duelist | Untouchable | ok | ok | ok | - |
| 44 | el_grimhorn | Dismounted | ok | ok | ok | - |
| 45 | el_titan | Bare Granite | ok | ok | ok | - |
| 46 | el_thane | Through the Wall | ok | ok | ok | - |
| 47 | el_runeshaman | Grounded | ok | ok | ok | - |
| 48 | el_sandworm | Choked | ok | ok | ok | - |
| 49 | el_scarabq | Scrambled | ok | ok | ok | - |
| 50 | el_cactus | Trimmed | ok | ok | ok | - |
| 51 | el_mirage | Seen Through | ok | ok | ok | - |
| 52 | el_dreadnought | Pressure Drop | ok | ok | ok | - |
| 53 | el_marionettist | Cut the Strings | ok | ok | ok | - |
| 54 | el_twins | In Perfect Time | ok | ok | ok | - |
| 55 | el_clock | Not Yet, Midnight | ok | ok | ok | - |
| 56 | el_blacksmith | Hammer Down | ok | ok | ok | - |
| 57 | el_demon | Starved | ok | ok | ok | - |
| 58 | el_giant | No Light Stored | ok | ok | ok | - |
| 59 | el_conductor | Mind the Gap | ok | ok | ok | - |
| 60 | el_bellwarden | Silence the Bell | ok | ok | ok | - |
| 61 | el_masterhouse | Lights Out | ok | ok | ok | - |
| 62 | sp_templar_1 | Bramble Wall | ok | ok | ok | - |
| 63 | sp_templar_2 | Living Bulwark | ok | ok | ok | - |
| 64 | sp_barbarian_1 | On the Edge | ok | ok | ok | - |
| 65 | sp_barbarian_2 | Skullsplitter | ok | ok | ok | - |
| 66 | sp_gladiator_1 | Crowd Pleaser | ok | ok | ok | - |
| 67 | sp_gladiator_2 | Champion of the Arena | ok | ok | "Hard" mehrdeutig (Schwierigkeit oder Gegnerstufe), Nutzer klaeren | - |
| 68 | sp_elemental_1 | In the Flow | ok | ok | ok | - |
| 69 | sp_elemental_2 | Deep Freeze | ok | ok | ok | - |
| 70 | sp_druid_1 | Call of the Wild | ok | ok | ok | - |
| 71 | sp_druid_2 | Stampede | ok | ok | ok | - |
| 72 | sp_celestial_1 | Wrath of Heaven | ok | ok | ok | - |
| 73 | sp_celestial_2 | Grounded Grace | ok | ok | ok | - |
| 74 | sp_thief_1 | Filthy Rich | ok | ok | ok | - |
| 75 | sp_thief_2 | Loaded Dice | ok | ok | ok | - |
| 76 | sp_assassin_1 | Blink and Gone | ok | ok | ok | - |
| 77 | sp_assassin_2 | Executioner | ok | ok | ok | - |
| 78 | sp_plague_1 | Pandemic | ok | ok | ok | - |
| 79 | sp_plague_2 | Plague Incarnate | ok | ok | ok | - |
| 80 | sp_deadeye_1 | Watcher's Judgment | ok | ok | ok | - |
| 81 | sp_deadeye_2 | Trapper | ok | ok | ok | - |
| 82 | sp_storm_1 | Live Wire | ok | ok | ok | - |
| 83 | sp_storm_2 | Gathering Storm | ok | ok | ok | - |
| 84 | sp_rift_1 | Portal Master | ok | ok | ok | - |
| 85 | sp_rift_2 | Runelord | ok | ok | ok | - |
| 86 | sp_ko_1 | Undisputed | ok | ok | ok | - |
| 87 | sp_ko_2 | Last Resort | ok | ok | ok | - |
| 88 | sp_drunk_1 | One More Round | ok | ok | ok | - |
| 89 | sp_drunk_2 | Firewater | ok | ok | ok | - |
| 90 | sp_street_1 | Debt Collector | ok | ok | ok | - |
| 91 | sp_street_2 | Payback Time | ok | ok | ok | - |
| 92 | sp_acolyte_1 | Embrace the Void | ok (nach Fix) | ok | Text im Final-MD "Void" weicht ab, Code sagt "100 Corruption" (Nutzer-OK) | Fix: Corruption aus h.corruption/corrRestore gelesen statt Status |
| 93 | sp_acolyte_2 | Sound Mind | ok (nach Fix) | ok | ok | Fix: gleiche Ursache (Feld h.corruption) |
| 94 | sp_dream_1 | Night Terrors | ok | ok | ok | - |
| 95 | sp_dream_2 | Lucid Dreamer | ok | ok | ok | - |
| 96 | sp_tide_1 | Leviathan | ok | ok | ok | - |
| 97 | sp_tide_2 | Deep Slumber | nur teilweise | ok | ok | - |
| 98 | sp_melody_1 | Perfect Pitch | ok | ok | ok | - |
| 99 | sp_melody_2 | Tuned Out | ok | ok | ok | - |
| 100 | sp_diss_1 | Love and Hate | nur teilweise | ok | ok | - |
| 101 | sp_diss_2 | Riot | ok | ok | ok | - |
| 102 | sp_pop_1 | Limelight | ok | ok | ok | - |
| 103 | sp_pop_2 | Guest Star | ok | ok | ok | - |
| 104 | sec_allcards | Seen It All | ok | ok | ok | - |
| 105 | sec_overkill | Overkill | ok | ok | ok | - |
| 106 | sec_thread | By a Thread | ok | ok | ok | - |
| 107 | sec_pacifist | Pacifist | ok | ok | ok | - |
| 108 | sec_nothing | Wish for Nothing | nur teilweise (Djinn-Route nicht echt gespielt) | ok | ok | - |
| 109 | sec_jammed | Jammed | nur teilweise (Replicator-Route nicht echt gespielt) | ok | ok | - |
| 110 | sec_broke | Broke and Proud | ok | ok | ok | - |

## Ergebnis
- 110 Achievements geprueft: 101 ok, 5 nur teilweise ueber echten Spielerweg verifiziert (sec_nothing, sec_jammed, sp_diss_1, sp_tide_2; sp_gladiator_2 Text mehrdeutig), 3 Fehler behoben (sp_acolyte_1, sp_acolyte_2, boss_morrgan), 1 Text korrigiert (el_thornwood).
- Final-MD: sp_acolyte_1 steht dort noch als "maximum Void", Code/Anzeige "100 Corruption". Zeile 44 (el_thornwood) im Final-MD noch alter Text.

## Befunde
1. Corruption ist das Heldenfeld h.corruption (0..100, waehrend Gaze/Verwandlung h.corrRestore), kein Status. Achievements lasen status.corruption und waren unfreischaltbar. Behoben mit bCor().
2. S.totems wird im Spiel zwischen Runs nicht zurueckgesetzt (Spielfehler, nicht angefasst). boss_morrgan zaehlt nun eigene Totems pro Run.
3. el_thornwood: Text sprach von Burn-Entfernen anders als die Bedingung. Beschreibung angepasst.
4. sp_gladiator_2: "Hard" kann Schwierigkeit oder Gegnerstufe heissen, bitte klaeren.

## Abyssal (Faktor >= 2.5)
Erreichbar nur auf Hard (Faktor 1.5) mit Modifikatoren. Solo: alle 8 moeglichen Modifikatoren ergeben x2.67, mit Lone Wolves (ab 2 Helden) x2.94. Ohne mehrere Modifikatoren nicht erreichbar. diff_allmods braucht mindestens 2 Helden.

## Leistung (30 Bot-Kaempfe)
DOM-Knoten 3844 auf 6101 (waechst mit Kaempfen, pruefenswert), localStorage gesamt 406 auf 15052 Zeichen, Achievement-Eintrag 76 auf 956. Ereignis-Emit 0,0035 ms, Kampf mit Bot ca. 1,3 s. Keine JS-Fehler. Heap nicht messbar.

## Medaille/Popup
Medaille im Kampf sichtbar, ohne Ueberlappung bei 1280 und 1920; Popup im Kampf fliegt zur Medaille. Bilder /tmp/achtest/medaille_kampf_1280.png, medal_1920.png, popup_kampf_1280.png, detail_sammel.png.
