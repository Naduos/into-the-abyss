# Kartenänderungen 30.11. (Fable-Auftrag): Werte, Mechaniken, neue Karten
import re as _re, os as _os
_D = '/home/claude/ev2/c30/'
_files = [f for f in ['changes.js', 'alog.js', 'mech.js', 'cards.js', 'art.js', 'fx.js', 'ko.js', 'tb3.js', 'save.js', 'focus.js', 'hpthr.js', 'value.js', 'duel.js', 'melody.js', 'melody2.js', 'kopv.js', 'names.js', 'runstats.js', 'prismatic.js', 'enemyopen.js', 'enemycap.js', 'celwrath.js', 'hsgloss.js', 'glossscroll.js', 'glossalpha.js', 'gemdrag.js', 'discard.js', 'campfauna.js', 'staticarmor.js', 'constel.js', 'uifix3.js', 'gemalt.js', 'radiantfx.js', 'dawngem.js', 'collectgem.js', 'celtxt.js', 'cndtgt.js', 'celhot.js', 'celcalm.js', 'statusbar.js', 'cleansepv.js', 'netfix.js', 'fieldgap.js', 'dicetop.js', 'cull.js', 'execfx.js', 'reverie_art.js', 'reverie.js', 'dreamfx.js', 'lucky_art.js', 'lucky.js', 'jackpot.js', 'acolyte_art.js', 'acolyte.js', 'nbcombo_art.js', 'nbcombo.js', 'lbscore.js', 'leaderboard.js', 'brawlcol.js', 'comeatme.js', 'stfit.js', 'smilpause.js', 'hswstatic.js', 'tune.js', 'radiusrule.js', 'radiusenergy.js', 'hiccup.js', 'evscene.js', 'madeprev.js', 'gemtext.js', 'evbanner.js', 'protgem.js', 'hsdeckfit.js', 'gemcr.js', 'wrathprev.js', 'gadapt_gems.js'] if _os.path.exists(_D + f)]
_files.insert(0, 'chain_hits.js')   # 15.12.: Woven Retort: +1 Treffer je Resonating-Karte (ganz innen in stats, damit Edelsteine die Trefferzahl sehen)
_files += [f for f in ['elites2.js'] if _os.path.exists(_D + f)]   # 04.12.: Elite-Rework (Mechanik der 16 Elites)
_files += [f for f in ['khepri_bg.js', 'bosses2.js', 'eventfoes2.js'] if _os.path.exists(_D + f)]   # Boss-Rework 04.12.
_files += [f for f in ['enrage.js'] if _os.path.exists(_D + f)]   # 05.12.: Enrage (alle 3 Runden +10 % Gegnerschaden)
_files += [f for f in ['embrace2.js'] if _os.path.exists(_D + f)]   # 05.12.: Crimson Embrace pro Held + Vampir-Status
_files += [f for f in ['affixused.js'] if _os.path.exists(_D + f)]   # 05.12.: Restless Dead ausgegraut nach Ausloesen
_files += ['idolpv.js', 'aegishist.js', 'choosepv.js']   # 05.12.: Pop-Idol Cheer-Verlust-Vorschau nur beim Hover
_files += ['enemyart.js']   # 05.12.: neue Gegnerfiguren – Laufzeit (Zustaende, Links); Figuren selbst in c30/eart ueber ev2/enemyart.py
_files += ['mgscroll.js']   # 07.12.: Malgrath – Schriftrolle verbrennt in lila Geisterfeuer beim Uebergang in Phase 3 (nur Optik + Klang)
_files += ['bossphase.js']   # 08.12.: Phasenwechsel aller Bosse weich (Leuchten blendet ueber, Blitze additiv, Bildwechsel ueberblendet)
_files += ['bannerwait.js']   # 08.12.: Banner erst nach dem Event-Ergebnisfenster (HP-Animation lag ueber dem Conductor-Banner)
_files += ['svguniq.js']   # 06.12.: eigene SVG-IDs je Figur im Kampffeld (gleiche Gegner doppelt -> sonst schwarze Umrisse)
_files += ['avfit.js']   # 06.12.: fitAvatar (Glossar-Subklassenliste): Figurenrahmen mit clip-path, Fuesse buendig (Tidecaller war winzig)
_files += ['prismdeck.js']   # 05.12.: Prismatic-Deck-Effekte aller prismatischen Edelsteine + Text unter dem normalen Effekt
_files += ['notoken.js']   # 06.12.: Token-Karten (Spark Arrow) nie in Belohnungs-/Shop-/Zufallspools
_files += ['cardplus.js']   # 05.12.: langer Kartentext: Mindestschrift, Ausblendverlauf, "+" und Voll-Tooltip beim Hover
_files += ['ferrycoin.js']   # 06.12.: Muenze des Faehrmanns (Nacht-Event) – Dreh-Animation + Klang beim Ausloesen
_files += ['roomfade.js']   # 06.12.: Blende bei Event -> Lagerfeuer/Karawanen-Laden
_files += ['uifix.js']   # 06.12.: UI-Pruefung (Fuse-Knopf Seltenheitswort lesbar, Gegnernamen auf heller Wueste lesbar)
_files += ['aspect.js']   # 06.12.: schmale Seitenverhaeltnisse (4:3, 16:10 ...): Buehne waechst in die Hoehe statt schwarzer Balken
_files += ['floatfx.js']   # 06.12.: Schwebetext nur fuer Schaden/Heilung/Fehlschlag/Einmal-Ereignisse, sonst Animation (Regel 11)
_files += ['evfix.js']   # 06.12.: Event-Pruefung: Forge-Text, Optionskarten (Forge/Anomaly/Buddy/Gilde), Event-Fenster passt immer auf den Schirm
_files += ['citadel.js', 'citadel_bg.js', 'citadel_camp.js']   # 06.12.: Clockwork Citadel Phase 1 (Rahmen, Hintergrund, Lagerfeuer); citadel_affix.js/citadel_elites.js folgen
_files += [f for f in ['citadel_affix.js', 'citadel_elites.js'] if _os.path.exists(_D + f)]
_files += ['eliteatk.js']   # 06.12.: Angriffs-Animationen Elites/Bosse/Event-Elites (Koerper/Waffe, Projektil, Treffer im Thema)
_files += ['citadel_fx.js']   # 06.12.: Citadel Phase 2 – Angriffs-/Todes-Animationen, Klaenge, Rust-Absicht der Citadel-Gegner
_files += ['enemyfx.js']   # 06.12.: Angriffs-/Todes-Animationen normale Gegner (Wald/Nacht/Berge/Wueste), Diener, Event-Gegner
_files += [f for f in ['citadel_p3.js', 'citadel_boss.js', 'citadel_p3atk.js'] if _os.path.exists(_D + f)]   # 06.12.: Citadel Phase 3 (Elites, Boss, Animationen)
_files += ['formreset.js']   # 07.12.: Formation nach dem Kampf wieder wie vor dem Kampf (Haul, Swap, Push/Pull)
_files += ['biomefade.js']   # 07.12.: Biom-Intro deckt sofort (kein Aufblitzen des Kampfbildschirms)
_files += [f for f in ['citadel_evart.js', 'citadel_fortune_art.js', 'citadel_events.js', 'citadel_conductor.js'] if _os.path.exists(_D + f)]   # 06.12.: Citadel Phase 4 (Events, Conductor)
_files += ['mapthemes.js']   # 06.12.: Wegwahl im Biom-Thema fuer Wald/Nacht/Berge/Wueste (Hintergrund, Deko, Stempel, Tuer-Rahmen, Raum-Plaketten)
_files += ['drunken.js']   # 06.12.: Drunk Master – 14 DoT-Utility-Karten (Dodge, temporaere max HP, Sage's Fumes), Startdeck, Poison-/Burn-Gem-Gewicht; Quelle tools/drunken_wip/
_files += ['lowhp.js']   # 20.12.: Zielmodus 'Lowest HP' (ax.lowHp): Bottle Smash trifft immer den Gegner mit den wenigsten HP, auch gegen das Drunk-Master-Passiv
_files += ['spiritbond.js']   # 20.12.: Status Spirit Bond (Druid) in der Buff-Leiste + Fix: verstaerkte erzeugte Karten werden markiert
_files += ['sf_gold_art.js', 'sf_gold.js']   # 07.12.: Street Fighter at Night, Gold-Spielweise (14 Karten, Protection Money, Bribed)
_files += ['sf_bribe2_art.js', 'sf_bribe2.js']   # 01.01.: Street Fighter at Night: Settle Out of Court, Breach of Contract
_files += ['noscroll.js']   # 06.12.: keine Scrollbalken, kein horizontales Scrollen
_files += ['aimfx.js']   # 06.12.: Ziel-Hervorhebung beim Zielen (alle Gegner/Helden, lokal); Grimhorn-Sonderlogik ersetzt
_files += ['popidol_sup_art.js', 'popidol_sup.js']   # 07.12.: Pop Idol Support-Karten + Timed Spotlight (sgSpotT)
_files += ['hitcounter.js']   # 08.12.: Team-Trefferzaehler (Pille unter dem Gegner: Great Clock, Storm Rune-Shaman, Cactus Warlord)
_files += ['wolfcards.js']   # 07.12.: Druid Wolf-Angriffe (Snapping Jaws, Wild Leap, Howling Rush, Bloodmoon Fangs)
_files += ['spiritcards.js']   # 07.12.: Druid Spirit-Karten (Bear/Deer/Raven/Spider, 15 Karten) + Crippling Bite (Thorn Whip), Front-Hero-Ziel, White Hart
_files += ['primal_art.js', 'primal.js']   # 06.12.: Primal Calling + 5 Primal Cards (Druid), Auswahl-Dialog, Fading
_files += ['spiritfade.js']   # 07.12.: Spirit-Karten zeigen Fading (verschwinden am Zugende, wie bisher)
_files += ['pctfix.js']   # 21.12.: Forbidden One ganzzahlig (+2% je 4 Corruption)
_files += ['kwspace.js']   # 21.12.: Hover-Keyword nach Zeilenende (VulnerableSingle enemy), Fading-Tooltip auf Spirit-Karten
_files += ['roles.js']   # 07.12.: Rollen-Tags Rift/Druide
_files += ['sb_lock.js']   # 07.12.: Soulbinder-Klasse ausgegraut (Rework in progress), Heldenwahl + Glossar
_files += ['recap.js']   # 07.12.: Run-Recap-Bildschirm (Sieg/Niederlage), Tracking S.rs.rm; alter Statschirm ueber Full stats
_files += ['escnomenu.js']   # 07.12.: Esc oeffnet im Hauptmenue kein Pausenmenue
_files += ['resumehand.js']   # 07.12.: Resume Turn zeigt wieder die eigene Hand (zuletzt gewaehlter eigener Held)
_files += ['gripinc.js']   # 08.12.: Gripped-Schaden in der Schadensvorschau des Helden
_files += ['ventprev.js']   # 08.12.: Steam Vents (Citadel-Affix) in der Schadensvorschau: Incoming-Anzeige (ignoriert Block, Totenkopf) + HP-Leiste Held/Gegner
_files += ['rockprev.js']   # 08.12.: Rockslide (Peaks-Affix) in der Schadensvorschau wie Steam Vents
_files += ['gemgrove.js']   # 08.12.: Grove-Gem +25 %
_files += ['gem_vals.js', 'gem_bp.js', 'gem_opener.js', 'gem_finale.js']   # 09.12.: Edelsteine Blood Pact (ab Uncommon), Opener und Finale (ab Rare) + Prismatic-Deckeffekte; gem_bp.js zuerst (Helfer gm3*)
_files.insert(_files.index('prismatic.js') + 1 if 'prismatic.js' in _files else len(_files), 'gem_icons_1209.js')   # 09.12.: Symbole Gamble/Blood Pact/Finale/Opener + Statussymbole (Grafiker), nach prismatic.js (Motiv auch auf Prismatic-Steinen)
_files.insert(_files.index('gem_icons_1209.js') + 1, 'gem_icons_1209b.js')   # 09.12.: Symbole Overture/Echo/Bulwark/Warding/Second Wind/Stoneskin + Statussymbole (Grafiker), direkt nach gem_icons_1209.js
_files += ['guardtip.js']   # 08.12.: Guard max 50 % in Tooltip/Keyword
_files += ['blinkstrike.js']   # 08.12.: Blink Strike Assassinate + Kopie bei Kill
_files += [f for f in ['ev_art_0812.js', 'ev_0812.js'] if _os.path.exists(_D + f)]   # 08.12.: Events Fairy Ring, Sleepless Bell (+ Bell Warden), Glass Storm; Art-Datei vor der Logik
_files += ['ev_optart_1208.js']   # 08.12.: Options-Bilder der aelteren Events neu (Grafiker), Liste tools/evoptart_2026-12-08.md
_files.insert(0, 'art_0912.js')   # 09.12.: Kartenbilder Lucid Nightmare, Harvest of Dawn, Eclipse (Grafiker); ganz vorn, damit CARD_ART vor den Karten steht
_files += ['cards_0912.js']   # 09.12.: Lucid Nightmare, Harvest of Dawn (ersetzt Eternal Starlight), Eclipse (Celestial)
_files += ['evoptfx.js']   # 08.12.: Auswahl-Animationen aller Event-Optionen + Hover auf Optionskarten (Grafiker), Liste tools/evoptanim_2026-12-08.md
_files += ['hardart.js']   # 07.12.: Hart-Modus Grafik: HARD_ICON (16 Passiv-Symbole), Bleed-Debuff-Animation + Klang auf Helden; vor hardmode.js
_files += ['dbfaudit.js']   # 08.12.: Debuff-Audit Regel 12: fehlende DBF_FX/Klaenge (Shaken, Fearful, Taunted, Shutdown, c3-Debuffs), Gegner-Debuffs auf Helden mit Animation + Klang
_files += ['thornfree.js']   # 20.12.: Thorns nie Unremovable
_files += ['celcurse.js']   # 09.12.: Celestial Wrath-Fassungen aller Schutz-/Buff-Karten (Exposed, Forsaken, Sealed u.a.), Kopfzeilen weg, 'In Wrath'-Zeilen entdoppelt
_files += ['floatfx2.js']   # 06.12.: Schwebetexte Teil 2: 139 Muster -> Animation statt Text (Mapping FX2_MAP), muss die aeusserste floatText-Huelle bleiben
_files += ['evlinecolor.js']   # 08.12.: Event-Optionskarten Zeilenfarben (gut/schlecht/Belohnung/neutral), Schalter AUS (EV_LINE_COLORS / localStorage abyssEvColors)
_files += ['elitebanner.js']   # 08.12.: keine Banner bei Elite-Gegnern (nur Bosse), zentral in banner(), Report tools/elitebanner_2026-12-08.md
_files += ['histfull.js']   # 08.12.: Fight History vollstaendig (Schaden ausserhalb Aktionen, Bleed, Auslaufen, Beschwoerungen), Bericht tools/fighthistory_2026-12-08.md
_files += ['gem_gamble.js']   # 09.12.: Gamble-Edelstein (alle Klassen, ab Rare): Wert der Karte rollt 50-150 % bis 100-200 %, Bereich auf Karte/Vorschau, Prismatic-Deckeffekt (Eintrag in prismdeck.js); braucht gem_icons_1209.js fuer Symbol/Farbe
_files += ['gem_overture.js', 'gem_echo.js', 'gem_bulwark.js', 'glad_bulwark.js', 'gem_warding.js', 'gem_secondwind.js', 'gem_stoneskin.js']   # 09.12.: sechs Edelsteine Overture, Echo, Bulwark, Warding, Second Wind, Stoneskin (+ Prismatic-Deckeffekte); nach gem_gamble.js (gm3-Helfer aus gem_bp.js), vor gemnames.js; Symbole aus gem_icons_1209b.js
_files += ['gem_exec.js']   # 09.12.: Execution-Edelstein (Nightblade) Epic Assassinate / Legendary +10 % / Prismatic +20 % Schaden + Deckeffekt; nach gem_stoneskin.js (gm3-Helfer)
_files += ['gem_encore.js']   # 09.12.: Encore-Edelstein Epic 4 / Legendary 3 / Prismatic 2 + Prismatic-Deckeffekt (2 Cheer extra zu Kampfbeginn); nach gem_overture.js (gmPdIc)
_files += ['gem_spirit.js']   # 09.12.: Spirit-Edelstein Epic 1 / Legendary 2 / Prismatic 3 Spirit-Karten + Prismatic-Deckeffekt (Runde 1 extra Spirit-Karte); nach gem_overture.js (gmPdIc)
_files += ['gem_halo.js', 'gem_plunder.js', 'gem_sfdel.js']   # 09.12.: Halo Epic/Legendary/Prismatic + Deckeffekt, Plunder Legendary/Prismatic + Deckeffekt, Soulforger-Gems (Kinship, Masterwork) entfernt + Altspielstand-Ersatz; nach gem_overture.js (gm3/gmPdIc)
_files += ['gem_icons_1211.js', 'gem_status.js', 'gem_flurry.js']   # 11.12.: Status-Gems Bolster/Malice/Resonance + Flurry (+ Prismatic-Deckeffekte, Symbole); nach gem_overture.js (gmCol), gem_icons_1209.js (GI9_*)
_files.insert(_files.index('gem_bp.js'), 'gem_status_fx.js')   # 11.12.: Status-%-Gems wirken VOR Blood Pact/Opener/Gamble (Reihenfolge: Flat-Gems -> Status-% -> Opener/BP/Gamble), Katalog + stats()-Huelle
_files.insert(_files.index('gem_vals.js'), 'dissrap2_art.js'); _files.insert(_files.index('gem_vals.js'), 'dissrap2.js')   # 17.12.: Diss Rapper 8 neue Karten (Clean Version, Triple Threat, Shots Fired, Royalties, Rap Sheet, Crew Love, Exposed, Hype Man); VOR den Edelstein-Huellen
_files += ['gemart.js']   # 09.12.: Gem-Bildeffekte (Grafiker): jeder Gem-Typ eigenes Motiv im freien Rand des Kartenbilds, feste Zonen je Reihenfolge, ersetzt ART_FX
_files += ['cardback.js']   # 09.12.: Kartenruecken (CARD_BACKS, cardBackEl, Stapel/Ziehen/Mischen/verdeckte Elite-Belohnung), Schalter CARDBACK_ON (Standard aus)
_files += ['cardback_rev.js']   # 22.12.: Wildwood, Moonveil, Clockwork, Sunscorch, Frostpeak, Royal Crest neu gezeichnet; direkt nach cardback.js
_files += ['cosm_art.js', 'cosm_cls_art.js', 'cosm_fr_art.js', 'cosm_fr_lvl.js']   # 21.12.: Kosmetik-Grafiken Level-Belohnungen (COSM_ICONS, COSM_FRAMES/cosmFrame, CAMP_DECO/cosmCampDeco), nur Daten/SVG
_files += ['foecleanse.js']   # 10.12.: Gegner-Markierungen mit Cleansable-Tooltip (Bloodroot, Quarry, Prey) von allen Cleanse-Wegen ganz entfernen
_files += ['herodebuffs.js']   # 10.12. Paket 6: Ice/Frozen, Mark, Deserves a Beating, Dream/Nightmare, Shutdown auf Helden (Grundlage der Echoes); heroDebuffTest
_files += ['crashrep.js']   # 10.12.: Absturz-/Haenger-Bericht (Worker-Waechter, Breadcrumbs, Option Send crash reports), Server tools/crashreport/
_files += ['finvote.js']   # 10.12.: Endboss Paket 1+2: Biom-Boss-Abstimmung als Event-Bildschirm, Raum-40-Abstimmung, Run-Zustand S.fin (Schalter FIN_ON, localStorage abyssFin)
_files += ['finsanctum.js']   # 10.12.: Endboss Paket 3: Sanctum of the Last Hope (Upgrade, Remove, Shop, Gem Bench, Ready)
_files += ['finbar.js']   # 10.12. Endboss Paket 10: Fortschritts-Coda (Sanctum-Perle + Augen-Raute) in der Run-Leiste, nur bei FIN_ON
_files += ['gem_icons_old.js']   # 11.12.: Symbole fuer alle 79 aelteren Gems ohne Motiv (Grund- und Klassen-Gems), Bauart wie gem_icons_1211.js, nach prismatic.js (auch auf Prismatic-Steinen)
_files += ['dthprev.js']   # 12.12.: Todesvorschau (Totenkopf) wie der echte Gegnerzug: DoT-Tod/Zwilling-Recalibrating zaehlen nicht, KO-Punch-/Zugende-Heilung vor den Treffern, Gift-Tod auch bei vollem Block
_files += ['klangrest.js']   # 25.12.: fehlende Klaenge (Rune, Kette, Gearheart, Ommathra-Sog); vor sndmix.js
_files += ['sndmix.js']   # 13.12.: Sound-Mix – aeusserster AUDIO.sfx-Wrapper (Pegel je Kategorie, Mitten-/Obertonschicht, Entschaerfung)
_files += ['svfx.js']   # 13.12.: Tidecaller-Diener Angriffs-Animationen je Art + Klang, Trefferframe-Sync, Feed/Frenzy-Puls (Grafiker)
_files += ['svgems.js']   # 13.12.: Summon-Karten: Edelsteine wie Einzelziel-Angriff (doppelt), Wirkung am Diener (sv.cr) + Tooltip
_files += ['svhits.js']   # 13.12.: Diener-Abzeichen zeigen Trefferzahl pro Rundenende (x2 Sleeper, Mutation >= 20, Apex)
_files += ['vulnicon.js']   # 15.12.: Vulnerable-Statussymbol neu (gesprungener Schild statt Fadenkreuz, Verwechslung mit Mark)
_files += ['statusicons2.js']   # 16.12.: 56 Statussymbole neu gezeichnet (Verwechslungen/Platzhalter), Bewertung /tmp/iconpass/bewertung.md
_files += ['anforge.js']   # 13.12.: Anomaly innen + Forge-Kartenwahl als eigene Event-Oberflaeche (Tabs, Risiko-Leiste); CSS + Basis-Patch am Dateiende
_files += ['ctrbadge.js']   # 16.12.: Zaehler-Plakette (Ereignis x N) + 'Now:'-Wert auf 23 Karten mit Pro-Ereignis-Bonus (Inventar /tmp/counter/inventar.md)
_files += ['intenticons.js']   # 16.12.: Gegner-Absichtssymbole neu (Runde 3, /tmp/intentneu3/icons.js), Huelle um intentHTML, SVG.atkKw_*
_files += ['intentplate.js']   # 16.12.: Absichts-Platten (Farbe je Kategorie, geteilte Platte, Boss-Sonderplatten, War Horn/Swaying); legt seine Huelle erst nach dem Laden als aeusserste
_files += ['golemtick.js']   # 21.12.: verbuendeter Golem: Dauer-Status laufen zu Rundenbeginn ab (nicht in S.party), Namensschild 'Bob'
_files += ['evgain.js']   # 22.12.: Event-Auswahl: HP-Leisten, Karten und Gems ploppen auf und fliegen ins Inventar (alte Fenster entfernt ev2/evgain_cut.py)
_files += ['pvmemo.js']   # 25.12.: Vorschau-Rechnungen gemerkt und in Haeppchen; muss nach allen simulatePlay-Huellen stehen
_js = '\n'.join(open(_D + f).read() for f in _files)
_js += '\n' + open(_D + 'rewardlog.js').read()   # Belohnungs-Protokoll + Gem-Hinweise (zuletzt: umhüllt execute)
_js += '\n' + open(_D + 'postready.js').read()   # Koop: mehrere eigene Helden nach dem Kampf, 'ready' wiederholen (03.12.)
_js += '\n' + open(_D + 'easystart.js').read()   # Leichterer Einstieg: Kampf 1 -30 %, Kampf 2 -15 % (03.12.)
_js += '\n' + open(_D + 'rune_fx.js').read()   # Rift: Runen-Animationen (Rune einsetzen, Gem-Auswurf), 03.12.
_js += '\n' + open(_D + 'runefuse.js').read()   # 06.12.: Runen-Fusion (5 gleiche Seltenheit -> 1 naechste) im Gem-Bildschirm
_js += '\n' + open(_D + 'ko_new.js').read()   # 07.12.: Knockout Champion Umbau (Ring Entrance, Kampfstile, 15 neue Karten; Quelle tools/knockout_rework.md)
_js += '\n' + open(_D + 'gem_status_ko.js').read()   # 11.12.: Status-Gems auf Knockout-Karten (Might/Guard aus der KOV-Tabelle)
_js += '\n' + open(_D + 'difficulty.js').read()   # 07.12.: Schwierigkeitswahl in der Heldenwahl (UI)
_js += '\n' + open(_D + 'easydiff.js').read()   # 07.12.: Easy wirksam (-20 % Gegner HP/Schaden, Lagerfeuer 40 %, freier Neuwurf)
_js += '\n' + open(_D + 'hardmode.js').read()   # 07.12.: Hard wirksam (+5 % HP/Schaden, Zusatzstaerken, Passive, Elite-/Boss-Zahlen, Intent-Zusaetze, Score-Faktor)
_js += '\n' + open(_D + 'hardmods.js').read()   # 07.12.: Hard-Modifier-Wirkungen (9 Stueck, S.diffMods)
_js += '\n' + open(_D + 'dotscale.js').read()   # 07.12.: Gegner-DoTs auf Helden +1 Stapel pro Biomstufe (enemyDotBonus)
_js += '\n' + open(_D + 'diffhud.js').read()   # 07.12.: Schwierigkeit + Modifiers sichtbar (Topbar, Recap-Kopf)
_js += '\n' + open(_D + 'fxtiers.js').read()   # 08.12.: Stufen-Animationen (Gem-Fusion Stufe fuer Stufe, Score-Aufbau im Recap, Score-Kachel klickbar), Standard AN (localStorage abyssFxTiers='0' = aus)
_js += '\n' + open(_D + 'enamefit.js').read()   # 08.12.: lange Gegnernamen einzeilig, Schrift passt sich an (kein Hochrutschen der Figur)
_js += '\n' + open(_D + 'ach_icons_1.js').read()   # 08.12.: Achievement-Symbole Nr. 1-55 (ACH_ICONS, Medaillen-Rahmen je Kategorie)
_js += '\n' + open(_D + 'ach_icons_2.js').read()   # 08.12.: Achievement-Symbole Nr. 56-110 (ACH_ICONS, Elites Rest, Subclasses, Secret; Generator /tmp/achicons2/gen.py)
_js += '\n' + open(_D + 'ach_icons_3.js').read()   # 13.12.: Symbole Nr. 111-119
_js += '\n' + open(_D + 'achievements.js').read()   # 08.12.: Achievements: System-Kern (ACH_DEFS noch leer), Hauptmenue-Knopf, Galerie, Einblendung; nur beobachtend
_js += '\n' + open(_D + 'ach_defs_core.js').read()   # 08.12.: Achievements Nr. 1-61 (Definitionen + Beobachter)
_js += '\n' + open(_D + 'ach_defs_spec.js').read()   # 08.12.: Achievements Nr. 62-110 (Klassen + Geheime, Agent B)
_js += '\n' + open(_D + 'ach_new.js').read()   # 13.12.: neue Achievements Nr. 111-119 (Elite-Bedingungen, Poachers, Bear Hug, Perfect Balance, Flurry of Blows)
_js += '\n' + open(_D + 'cardback_ui.js').read()   # 09.12.: Kartenruecken-UI: Reiter Card Backs im Achievement-Fenster, Freischaltung (CARD_BACK_UNLOCK), Equip im Toast, Symbol in der Heldenwahl; nach ach_defs_*
_js += '\n' + open(_D + 'netrejoin.js').read()   # 09.12.: Koop-Rejoin nach Reload: Gast fordert den Run per needsync an, wenn der Host ihn als bekannten Peer nicht schickt
_js += '\n' + open(_D + 'wrathfx.js').read()   # 09.12.: Celestial im Wrath: Handkarten mit Wrath-Wirkung gluehen (Glut-Korona am Rand, Funken), Erkennung per Textvergleich
_js += '\n' + open(_D + 'wrathart.js').read()   # 09.12.: Celestial: eigene Wrath-Kartenbilder (WRATH_ART), Ueberblendung synchron mit wrathfx; nach wrathfx.js
_js += '\n' + open(_D + 'gemnames.js').read()   # 09.12.: Gem-Namen: 2 ranghoechste Gems, feste Wortreihenfolge, neue Vorsaetze/Paarnamen, Doppelwort-Schutz; GEMNAMES.pick auch fuer gemart.js; spaet, damit alle Spec-Gems in GEM_TYPES stehen
_js += '\n' + open(_D + 'gemgloss.js').read()   # 09.12.: Gem-Glossar als sauberes Raster (General/Class, Subklassen-Gruppen, Marken, Wertelisten, Prismatic-Zeile, How gems work); spaet, damit alle GEM_TYPES/SPEC_GEMS/PD geladen sind
_js += '\n' + open(_D + 'hmark.js').read()   # 11.12.: Hunter's Mark: Text/Einschraenkung, Snare Field + Spotter's Call tragen den Edelstein (nach gemgloss.js)
_js += '\n' + open(_D + 'glossary_temple.js').read()   # 09.12.: Glossar im Tempel-Stil (Rahmen, Saeulen, Fackeln, Reiterleiste, Status-Gruppen); nach gemgloss.js, umhuellt showGlossary zuletzt
_js += '\n' + open(_D + 'ui_temple.js').read()   # 09.12.: Menues im Tempel-Stil (Menue-Audit): gemeinsames Tempel-Panel fuer #menu/#panel/.c3conf-box, Pause, Optionen, Join, How to play, Slots, Inventar, Belohnung, Fusion leer, Upgrade
_js += '\n' + open(_D + 'mainmenu2.js').read()   # 09.12.: Hauptmenue 2: Continue mit Run-Infos, Steintafel-Knoepfe, Spieler-Abzeichen (Kartenruecken + Name)
_js += '\n' + open(_D + 'ommathra_art.js').read()   # 10.12.: Endboss Ommathra Paket 9 – Grafik/Animationen/Klang als Bausteine (API am Dateikopf), nach mainmenu2.js (Menue-Auge-Narbe)
_js += '\n' + open(_D + 'ommathra.js').read()   # 10.12.: Endboss Paket 4: Ommathra-Grundgeruest (Boss, Locks, Phasen, Absichten P1/P3/P4, Finale); nach ommathra_art.js
_js += '\n' + open(_D + 'ommathra_mem.js').read()   # 10.12.: Endboss Paket 5: Memory (Quellen-Zaehlung, Lernen, Kristall-Reset, Fixation)
_js += '\n' + open(_D + 'ommathra_glitch.js').read()   # 10.12.: von Ommathra erinnerte Handkarten leuchten violett + kurzer Glitch; nach ommathra_mem.js
_js += '\n' + open(_D + 'ommathra_echo.js').read()   # 10.12.: Endboss Paket 7+8: Phase-2-Echoes (Spiegelbilder) + Hover; nach ommathra_glitch.js
_js += '\n' + open(_D + 'bal1214_a.js').read()   # 14.12.: Balance Gruppe A (Acolyte, Assassin, Barbar, Celestial), Mark of the Deep ab 100 Corruption, Anchor of Will einmal pro Run
_js += '\n' + open(_D + 'finrun.js').read()   # 10.12. Endboss Paket 11: Run-Ende (Zaehler fuer LB/Recap, Achievements fin_*, Menue-Narbe); nach ommathra.js
_js += '\n' + open(_D + 'flyshadow.js').read()   # 12.12.: Bodenschatten fuer schwebende Gegner
_js += '\n' + open(_D + 'standfix.js').read()   # 23.12.: Standhoehe der Gegner (einzige Korrekturstelle, Test tests/standhoehe_t.py)
_js += '\n' + open(_D + 'lesbar.js').read()   # 13.12.: Lesbarkeit im Kampf (Randlicht dunkle Biome, Eisblock, tote Helden ohne Energie, Block-Schild)
_js += '\n' + open(_D + 'critfx.js').read()   # 24.12.: ASSASSINATE! und CRIT! genau auf dem Treffer
_js += '\n' + open(_D + 'selfpv.js').read()   # 25.12.: Selbstschaden-Vorschau beim Ueberfahren/Ziehen (HP-Kosten, Selbst-Bleed)
_js += '\n' + open(_D + 'kui.js').read().replace('__KLILITA__', __import__('base64').b64encode(open(_D + 'kui_lilita.ttf', 'rb').read()).decode())   # 13.12.: Kampf-UI bemaltes Holz (Gegner-Namensschilder, Elite/Boss-Reiter, HUD-Knoepfe, End Turn), Schrift Lilita One (OFL) eingebettet
_fjs = open(_D + 'fonts.js').read()   # 13.12.: alle Schriften eingebettet (Nutzerwahl V2: Lilita fuer Titel, Nunito fuer Text, Logo Cinzel-Teilsatz, Biom-Schriften), Kartennamen-Anpassung
for _k, _f in (('NUNITO', 'nunito.woff2'), ('CINZEL', 'cinzel_logo.woff2'), ('IMFELL', 'imfell_sc.woff2'), ('PIRATA', 'pirata_one.ttf'), ('GERMANIA', 'germania_one.ttf'), ('ALADIN', 'aladin.ttf'), ('UNCIAL', 'uncial_antiqua.ttf')):
    _fjs = _fjs.replace('__F_' + _k + '__', __import__('base64').b64encode(open(_D + 'fonts/' + _f, 'rb').read()).decode())
_js += '\n' + _fjs
_js += '\n' + open(_D + 'runreset.js').read()   # 08.12.: Run-Zustaende (Totems, Embrace, Hydrated, Golem, Djinn …) beim neuen Run leeren; zuletzt einhaengen
_js += '\n' + open(_D + 'evlock.js').read()   # 13.12.: pro Klick genau eine Event-Aktion (Klicksperre + Host-Dedupe), zuletzt
_js += '\n' + open(_D + 'dyncards.js').read()   # 13.12.: Laufzeit-Karten (Buddy) in S.dynCards, Wiederaufbau nach Snapshot/Spielstand; cardD-Platzhalter statt Absturz
_js += '\n' + open(_D + 'waitov.js').read()   # 13.12.: Koop-Wartefenster (Waiting… is not done yet) bleibt stehen, nur Text wird getauscht; umhuellt postFlow/showOverlay/hideOverlay zuletzt
_js += '\n' + open(_D + 'gem_yellow.js').read()   # 13.12.: Zahlen, die ein Edelstein veraendert hat, im Kartentext GELB (nicht Upgrade-Gruen); aeusserster cardDesc-Wrapper
_js += '\n' + open(_D + 'sforge2.js').read()   # 14.12.: Soulforger Rework V2 Phase 1 (Threat-Snapshot, Prepare, Anticipation, Temper, Tailored Gifts, Passiv Soulforge)
_js += '\n' + open(_D + 'sbslots.js').read()   # 01.01.: Soulbinder-Tabellenkarten an der allgemeinen Edelstein-Kette (Slots in stats, Gem-Zeilen im Text); VOR den Kartentabellen
_js += '\n' + open(_D + 'sforge_cards_data.js').read() + '\n' + open(_D + 'sforge_cards_art.js').read() + '\n' + open(_D + 'sforge_cards.js').read()   # 14.12.: Soulforger Phase 2: Kartenpool (6 Soulbinder-Basis + 49 Soulforger), generiert aus kern.json
_js += '\n' + open(_D + 'sforge_gifts_art.js').read()   # 14.12.: Soulforger Phase 2: Bilder der 44 Tailored Gifts
_js += '\n' + open(_D + 'sforge_gifts.js').read()   # 14.12.: Soulforger Phase 2: 44 Tailored Gifts (nach sforge2.js)
_js += '\n' + open(_D + 'sforge_ui.js').read()   # 15.12.: Soulforger UI: Schild-Vorschau, Gift-Karten im Prepared-Tooltip, Zielvorschau, Ankunfts-Animation (nach sforge_gifts.js)
_js += '\n' + open(_D + 'sforge_ach.js').read()   # 14.12.: Soulforger-Achievements Foresight + Smith's Gift (Regel 21)
_js += '\n' + open(_D + 'sforge_gems.js').read()   # 14.12.: Soulforger Spec-Gems Quenching + Gilding (gems.md)
_js += '\n' + open(_D + 'rune_cards_data.js').read() + '\n' + open(_D + 'rune_cards_art.js').read()   # 15.12.: Runebinder Rework (Daten aus tools/rb_cards_gen.py)
_js += '\n' + open(_D + 'rune_core.js').read() + '\n' + open(_D + 'rune_auto.js').read() + '\n' + open(_D + 'rune_cards.js').read()   # 15.12.: Runebinder Kern (Imprint-Register, Passiv, Verbrauch) und Kartenpool
_js += '\n' + open(_D + 'rune_gems.js').read() + '\n' + open(_D + 'rune_gifts.js').read()   # 15.12.: Runebinder Spec-Gems Etching/Glyphwork, 2 Gifts
_js += '\n' + open(_D + 'rune_ui.js').read()   # 15.12.: Runebinder Anzeige (Plaketten, Menue Inscribe, Glossar, Animationen)
_js += '\n' + open(_D + 'rune_ach.js').read()   # 15.12.: Runebinder-Achievements Runic Overload + Eternal Edge (erst nach Freischaltung registriert)
_js += '\n' + open(_D + 'anomsnd.js').read()   # 14.12.: Anomaly-Transform: dezenter Klang (Ticken, Aufblitzen, Enthuellung), nur Besitzer
_js += '\n' + open(_D + 'goldfrom.js').read()   # 13.12.: Gold senden: Absender-Leiste "From" (eigene Helden), kein Zurueckspringen
_js += '\n' + open(_D + 'bal1214_c.js').read()   # 14.12.: Balance Agent C (Knight/Elementar-Mage/Gladiator/Sonstiges): Werte; zuletzt
_js += '\n' + open(_D + 'bal1214_d.js').read()   # 14.12.: Balance-Nachtrag (Step Into the Light, Warm-Up/Encore, Arcane Focus, Eldritch Restraint, Everyone Has a Price, Anchor of Will)
_js += '\n' + open(_D + 'chain_art.js').read() + '\n' + open(_D + 'chain_cards_data.js').read() + '\n' + open(_D + 'chain_cards_art.js').read()   # 15.12.: Chainweaver Rework: Bilder, Kartendaten (Generator tools/cw_cards_gen.py, tools/cw_art_gen.py)
_js += '\n' + open(_D + 'chain_gems.js').read()   # 15.12.: Chainweaver Spec-Gems Resonance/Anchor (VOR chain_core.js: Gem-Wert steckt im Kartenwert, danach skaliert Resonating)
_js += '\n' + open(_D + 'chain_core.js').read() + '\n' + open(_D + 'chain_links.js').read() + '\n' + open(_D + 'chain_cards.js').read()   # 15.12.: Chainweaver Soulbind-Register S.sb, Soul Mend, 44 Karten
_js += '\n' + open(_D + 'chain_misc.js').read() + '\n' + open(_D + 'chain_gifts.js').read()   # 15.12.: Chainweaver Status, Glossar, Klassendaten, Buddy, 2 Gifts
_js += '\n' + open(_D + 'chain_ui.js').read() + '\n' + open(_D + 'chain_resup.js').read() + '\n' + open(_D + 'chain_ach.js').read()   # 15.12.: Chainweaver Anzeige (Kanten-Plaketten, Soul-Mend-Leiste, Auswahlmenue, Animationen)
_js += '\n' + open(_D + 'passicons.js').read()   # 15.12.: 17 neue Passiv-Symbole (SVG pi_<id>, SPEC_PASSIVE_ICON), nach allen Chainweaver-/Spec-Definitionen
_js += '\n' + open(_D + 'rune_fly.js').read() + '\n' + open(_D + 'rune_preview.js').read() + '\n' + open(_D + 'dragsafe.js').read() + '\n' + open(_D + 'warcry.js').read() + '\n' + open(_D + 'vampall.js').read() + '\n' + open(_D + 'gm4str.js').read()   # 16.12.: Runebinder Imprint-Anzeige: Funkenflug, Verbrauchs-Animation, Hover-Vorschau (nach chain_ui.js wegen lkBuild/renderHand)
_js += '\n' + open(_D + 'nm_afx_icons.js').read() + '\n' + open(_D + 'nightmare.js').read() + '\n' + open(_D + 'nm_new.js').read() + '\n' + open(_D + 'nightmare_ui.js').read() + '\n' + open(_D + 'nm_icons.js').read() + '\n' + open(_D + 'nm_unlock.js').read() + '\n' + open(_D + 'nightmare_look.js').read() + '\n' + open(_D + 'nm_ach.js').read() + '\n' + open(_D + 'nm_ach_look.js').read() + '\n' + open(_D + 'nm_aura.js').read() + '\n' + open(_D + 'nm_backs.js').read()   # 15.12.: Nightmare (gesperrt, NM_LOCKED): Kern, 16 Affixe, Modifikatoren, Freischaltung, Lobby
_js += '\n' + open(_D + 'soulhist.js').read()   # 15.12.: Soulbinder-Effekte (Chainweaver, Runebinder, Soulforger) in der Fight History
_js += '\n' + open(_D + 'nm_prev.js').read()   # 15.12.: Nightmare-Affixe in Schadensvorschauen (Shattering in Incoming, Searing/Lacerating in DoT-Vorschau)
_js += '\n' + open(_D + 'gem_lines.js').read()   # 16.12.: fehlende Gem-Zeilen (Lightning, Status, Vampire, ...) auf Karten mit eigenem Text zentral ergaenzen
_js += '\n' + open(_D + 'dissrap2_gems.js').read()   # 17.12.: Edelstein-Regeln der neuen Diss-Rapper-Karten (Werte-Listen, canSocket, Blood-Pact-Normalisierung)
_js += '\n' + open(_D + 'enemyart2.js').read()   # 16.12.: Gegnerpass – 23 neue Gegnerkoerper (EA2 'gp_<key>', Citadel clockspider), Wolf-/Falken-Geist erben; Thistle/Oasis Bloom bleiben alt
_js += '\n' + open(_D + 'bossart5.js').read()   # 17.12.: neue Figuren der 5 Biom-Bosse (Morrgan/Malgrath/Vaelor v2, Khepri Entwurf 1 + Eclipse-Fluegel, Gearheart Entwurf 1), neue Tode, weicher Morrgan-Formwechsel
_js += '\n' + open(_D + 'histrecon.js').read()   # 16.12.: Kampfverlauf: Zustandsabgleich schliesst Luecken (HP, Block verbraucht, Stapel herunter), Bericht /tmp/histaudit/luecken.md
_js += '\nrbInstallStats();'
_js += '\n' + open(_D + 'gemgreen.js').read()
_js += '\n' + open(_D + 'prevfix.js').read()
_js += '\n' + open(_D + 'art_fix1218.js').read()
_js += '\n' + open(_D + 'art_fix1219.js').read()   # 19.12.: Kartenbilder Paket 2
_js += '\n' + open(_D + 'perf1218.js').read()   # 18.12.: weniger Ruckeln beim Kartenziehen   # 18.12.: neue Kartenbilder   # 18.12.: Incoming-Box mit Hex, Poison ohne Block, DoT-Totenkopf   # 18.12.: durch Edelsteine erhoehte Zahlen gruen   # 15.12.: Runebinder-stats-Wrapper zuletzt (aeusserster), nach Resonating
_js += '\n' + open(_D + 'txtstyle.js').read()   # 18.12.: einheitliche Wortwahl/Hervorhebung im Kartentext (ALL/all, per, +N, Keywords), aeusserster cardDesc-Wrapper
_js += '\n' + open(_D + 'multihero.js').read()   # 19.12.: Mehrere Helden: Plaketten, Shift+1-4, Auto-Wechsel, End-Turn-Rueckfrage
_js += '\n' + open(_D + 'incfix19.js').read()   # 19.12.: Bloodroot vor Sprout-Angriffen in der Helden-Schadensvorschau
_js += '\n' + open(_D + 'tutorial.js').read()   # 19.12.: Tutorial Ebene 1 (aus, solange TUT_ENABLED false)
_js += '\n' + open(_D + 'tips.js').read()   # 19.12.: Tutorial Ebene 2+3 (Tipps, Subklassen-Intro; aus, solange tutAvail() false)
_js += '\n' + open(_D + 'transitions.js').read()   # 20.12.: sanfte Bildschirm-Uebergaenge (Version 3: scrTrans/scrIn/scrPop, rein lokal)
_js += '\n' + open(_D + 'perf1220.js').read()   # 20.12.: Leistung 4 Helden Teil 2 (AX.box je Bild, soulHud nur bei Aenderung)
_js += '\n' + open(_D + 'tipscale.js').read()   # 20.12.: Status-Tooltips skalieren mit der Spielflaeche (so gross wie Keyword-Erklaerungen)
_js += '\n' + open(_D + 'spiritbond_gem.js').read()   # 20.12.: Spirit Bond nimmt Edelsteine (Bonus-Werte als Kartenwerte); ganz am Ende, nach gem_status_fx/gem_vals/bal1214_b
_js += '\n' + open(_D + 'valcards.js').read()   # 20.12.: Value-Gem auf weiteren Karten mit eigenem Code (Sonata, Sacrifice-Block, White Hart, Dreamcatcher, Reverberation, Heart of the Network, Sockel)
_js += '\n' + open(_D + 'gem_audit_fix.js').read()   # 21.12.: Gem-Audit: Sockel-Sperren fuer wirkungslose Gems
_js += '\n' + open(_D + 'gem_defer.js').read()   # 22.12.: Gem-Audit: Gems auf Karten, deren Schaden spaeter/woanders faellt (Bloodlust, Battle Adaptation, Barbed Knot ...), Sperren
_js += '\n' + open(_D + 'meta.js').read()   # 20.12.: Metaprogression Phase A (Talentbaum-Daten, Konto-XP/Level, Speicher, Start-Aktion, Achievement-XP); vor meta_ui.js
_js += '\n' + open(_D + 'meta_fx.js').read()   # 20.12.: Metaprogression Phase B (Wirkungen der allgemeinen Knoten)
_js += '\n' + open(_D + 'autoresume.js').read()   # 01.01.2027: Zugende zuruecknehmen, wenn sich Energie oder Hand aendern
_js += '\n' + open(_D + 'tierup.js').read() + '\n' + open(_D + 'shopguar.js').read()   # 01.01.2027: Verwandlungs-Animation (Gem Sense, Prospector, Keen Eye); Mindestangebot im Shop
_js += '\n' + open(_D + 'meta_cls.js').read()   # 20.12.: Metaprogression Phase C (Klassenknoten VC/MCR/CCR/SCR je Subklasse)
_js += '\n' + open(_D + 'meta_ui.js').read()   # 20.12.: Metaprogression UI (Talent-Bildschirm, Run-Ende)
_js += '\n' + open(_D + 'cosm.js').read()   # 21.12.: Kosmetik-System (Level-Belohnungen 26+, Cosmetics-Menue, Rahmen, Koop-Anzeige); nach meta_ui.js und cardback_ui.js
_js += '\n' + open(_D + 'cls_hidden.js').read() + '\n' + open(_D + 'cosm_cls.js').read()   # 22.12.: Nightmare-Achievement je Subklasse mit animiertem Profil-Icon
_js += '\n' + open(_D + 'pf_icons.js').read()   # 02.01.2027: Symbole des Spielerprofils
_js += '\n' + open(_D + 'camp_icons.js').read()   # 02.01.2027: Symbole der Lagerfeuer-Auswahl
_js += '\n' + open(_D + 'skins_list.js').read() + ''.join("\nSKIN_LIST.push({key:'%s'});" % k for k in __import__('os').environ.get('SKINTEST', '').split(',') if k) + '\n' + open(_D + 'skins.js').read() + '\n' + open(_D + 'skins_ui.js').read() + '\n' + open(_D + 'ach_reward.js').read() + '\n' + open(_D + 'ach_ring.js').read() + ''.join('\n' + open(_D + f'ach_hid_art{x}.js').read() for x in ('', '_a', '_b', '_c'))   # 01.01.2027: Character Skins; SKINTEST=templar_s1,... nimmt Skins nur in einen Test-Build
_js += '\n' + open(_D + 'cosmnet.js').read()   # 22.12.: Profilbild/Rahmen/Titel fuer andere (Bestenliste, Run-Details, Ergebnisbildschirm, Koop-Lobby)
_js += '\n' + open(_D + 'profil.js').read()   # 02.01.2027: Spielerprofil (eigene Seite, fremde Profile, weltweite Achievement-Zaehlung); nach cosm.js, skins_ui.js, cosmnet.js
_js += '\n' + open(_D + 'evart_1222.js').read()   # 22.12.: Event-Szenen, Optionsbilder, Armory-Schaetze und Lore neu gezeichnet; nach allen Event-Modulen
for _f in ('ev_0101_art_fnm.js', 'ev_0101_art_bureau.js', 'ev_0101.js', 'ev_0101_fx_fnm.js', 'ev_0101_fx_dc.js'):   # 01.01.2027: Events Magpie Queen, Midnight Portrait, Giant's Scales, Bureau of Corrections (Szenen, Regeln, Animationen)
    if _os.path.exists(_D + _f): _js += '\n' + open(_D + _f).read()
_js += '\n;EV0101_FXKEYS();'
if all(_os.path.exists(_D + _f) for _f in ('ev_derby_art.js', 'ev_derby.js', 'ev_derby_fx.js')):   # 01.01.2027: Event The Scarab Derby
    for _f in ('ev_derby_art.js', 'ev_derby.js', 'ev_derby_fx.js'): _js += '\n' + open(_D + _f).read()
_js += '\n' + open(_D + 'shopscene.js').read()   # 24.12.: Laden je Biom mit eigenem Haendler, Anordnung, Kauf-Animation; nach evart_1222.js, meta_fx.js
_js += '\n' + open(_D + 'shopview.js').read()   # 25.12.: Laeden aller Helden ansehen; nach shopscene.js
_js += '\n' + open(_D + 'hsbar.js').read()   # 25.12.: Scrollleiste in der Heldenwahl
for _f in ('biome_var.js', 'bgvar_fnm.js', 'bgvar_dc.js', 'campscene.js'): _js += '\n' + open(_D + _f).read()   # 22.12.: 3-4 Kampfhintergruende je Biom (Wald/Nacht/Berge, Wueste/Citadel), dazu Tram und The Deep; Auswahl je Kampf aus Run-Seed
import glob as _glob
for _f in [_D + 'evbg/kern.js'] + sorted(x for x in _glob.glob(_D + 'evbg/ev*.js')): _js += '\n' + open(_f).read()   # 27.12.: je Event-Kampf ein eigener Hintergrund, eine Szene je Datei
_js += '\nEVWALL.css();'
s = _re.sub(r'const BIOME_BG = \{\n  night:[\s\S]*?\n\};\nconst BIOME_FLOOR = \{[^\n]*', 'const BIOME_BG = {}, BIOME_FLOOR = {};', s, count=1)   # alte Hintergruende raus
_js += '\n' + open(_D + 'cardart_rev1.js').read()   # 22.12.: Kartenbilder ueberarbeitet Teil 1 (505); nach art_fix1218/1219 und wrathart.js, ganz am Ende
_js += '\n' + open(_D + 'cardart_rev2.js').read()   # 22.12.: Kartenbilder ueberarbeitet Teil 2 (486)
_js += "\n" + open(_D + "eart/rework_1222.js").read()   # 22.12.: Gegnerfiguren neu gezeichnet (vom Nutzer freigegeben); muss vor den Boss-Dateien stehen (nach bossart5.js)
for _f in 'abcde': _js += "\n" + open(_D + f"eart/rework_1223{_f}.js").read()   # 23.12.: 50 weitere Gegnerfiguren neu gezeichnet (vom Nutzer freigegeben)
_js += "\n" + open(_D + "eart/poach_rev.js").read()   # 22.12.: Wilderer (Brute, Marksman, Cutthroat, Hedge-Witch) neu
_js += "\n" + open(_D + "eart/boss_rev_mk.js").read()   # 22.12.: Bosse Malgrath, Khepri neu
_js += "\n" + open(_D + "eart/boss_rev_go.js").read()   # 22.12.: Bosse Gearheart (Arme, Reactor Core), Ommathra (Memory Shard) neu
_js += "\n" + open(_D + "kontur_fix.js").read()   # 22.12.: von Schatten uebermalte Umrisslinien nachziehen (erzeugt von tools/kontur_fix.py); bleibt hinter allen Bildmodulen
_js += '\n' + open(_D + 'gemshort.js').read()   # 26.12.: Kurztexte im Edelstein-Beutel, Tooltip rechts daneben
_js += '\n' + open(_D + 'scr_art.js').read() + '\n' + open(_D + 'screens1.js').read()   # 25.12.: Statistik, Gem Found, Aufwerten, Tutorial-Fenster neu (Szenen + Einkleidung, nur Anzeige)
_js += '\n' + open(_D + 'menurev.js').read()   # 23.12.: Hauptmenue neu (Szene, Auge im Schlund, Wesen am Rand, Knopfplatten, Licht); letztes Modul
_js += '\n' + open(_D + 'scr_art2.js').read() + '\n' + open(_D + 'screens2.js').read()   # 25.12.: Sieg/Niederlage, Punkte-Fenster, Rangliste, Biom-Intro, Beiwerk der Wegwahl (Szenen + Einkleidung, nur Anzeige)
exec(open('/home/claude/ev2/chain_cut.py').read())   # 15.12.: Chainweaver-Rework: alte Link-/Soulbind-Mechanik entfernt (Grundtext, vor dem Einfuegen der Module)
_scr = max(_re.finditer(r'<script>([\s\S]*?)</script>', s), key=lambda m: len(m.group(1)))
s = s[:_scr.end(1)] + '\n/* === C30 (30.11.) === */\n' + _js + '\n' + s[_scr.end(1):]
# 12.12.: Objekt-Ziele (Reactor Core, e.objOnly) zaehlen nicht als Gegner fuer alive()/rearmost()/Zufall; Anwaehlen per Klick/Drag bleibt moeglich
_al = "const alive = () => S.enemies.filter(e => !e.dead);"
assert s.count(_al) == 1, s.count(_al)
s = s.replace(_al, "const alive = () => S.enemies.filter(e => !e.dead && !e.objOnly);")
# 12.12.: Reactor Core trifft Flaechenschaden: AoE-Gruppe, iceAll, Blizzard erweitern gezielt um den Core (citAoe in citadel_boss.js)
for _o, _n in [("if(s.aoe) group = alive();", "if(s.aoe) group = window.citAoe ? citAoe() : alive();"),
               ("if(s.iceAll){ alive().forEach(e => applyStatus(e, 'ice', ice(s.iceAll)));", "if(s.iceAll){ (window.citAoe ? citAoe() : alive()).forEach(e => applyStatus(e, 'ice', ice(s.iceAll)));"),
               ("for(const e of alive()){ dealDamage(e, h.blizzardFx.dmg);", "for(const e of (window.citAoe ? citAoe() : alive())){ dealDamage(e, h.blizzardFx.dmg);")]:
    assert s.count(_o) == 1, _o
    s = s.replace(_o, _n)
s = s.replace("alive().find(e => e.el === uEl)", "S.enemies.find(e => !e.dead && e.el === uEl)").replace("alive().find(e => e.el === ue)", "S.enemies.find(e => !e.dead && e.el === ue)")
# 07.12.: Come and Get It (Knockout) – Schadensvorschau: Treffer entfernen kein Guard, geben +1 Guard (+Granite Chin)
_gl = "if(!h.guardLock) g--; }"
assert s.count(_gl) >= 2, s.count(_gl)
s = s.replace(_gl, "if(!h.guardLock) g--; else if(h.koComeR != null && h.koComeR >= S.round) g += 1 + (h.status.koGranite || 0); }")
# 19.12.: DoT-Tick in enemyTurn: der Tick-Schaden kann eine Boss-Reinigung ausloesen (c3BossCleanse an HP-Schwelle, z. B. Vaelor 50 %),
# die poison/burn loescht; danach machte poison--/burn-- bzw. burn += ... daraus NaN (Status kaputt, spaetere Stapel wirkungslos). Nur noch zaehlen, wenn noch vorhanden.
for _o, _n in [("S.actor = null; e.status.poison--; updateUnit(e);", "S.actor = null; if(e.status.poison > 0) e.status.poison--; updateUnit(e);"),
               ("S.actor = null; if(m2BurnKeeps()) e.status.burn +=", "S.actor = null; if(!(e.status.burn > 0)) {} else if(m2BurnKeeps()) e.status.burn +=")]:
    assert s.count(_o) == 1, (_o, s.count(_o))
    s = s.replace(_o, _n)
if _os.path.exists(_D + 'transitions.css'): s = s.replace('</head>', '<style>' + open(_D + 'transitions.css').read() + '</style></head>', 1)
if _os.path.exists(_D + 'c30.css'): s = s.replace('</head>', '<style>' + open(_D + 'c30.css').read() + '</style></head>', 1)
if _os.path.exists(_D + 'recap.css'): s = s.replace('</head>', '<style>' + open(_D + 'recap.css').read() + '</style></head>', 1)
if _os.path.exists(_D + 'difficulty.css'): s = s.replace('</head>', '<style>' + open(_D + 'difficulty.css').read() + '</style></head>', 1)
if _os.path.exists(_D + 'diffhud.css'): s = s.replace('</head>', '<style>' + open(_D + 'diffhud.css').read() + '</style></head>', 1)
if _os.path.exists(_D + 'leaderboard.css'): s = s.replace('</head>', '<style>' + open(_D + 'leaderboard.css').read() + '</style></head>', 1)
if _os.path.exists(_D + 'achievements.css'): s = s.replace('</head>', '<style>' + open(_D + 'achievements.css').read() + '</style></head>', 1)
if _os.path.exists(_D + 'cardback_ui.css'): s = s.replace('</head>', '<style>' + open(_D + 'cardback_ui.css').read() + '</style></head>', 1)
if _os.path.exists(_D + 'gemgloss.css'): s = s.replace('</head>', '<style>' + open(_D + 'gemgloss.css').read() + '</style></head>', 1)
if _os.path.exists(_D + 'ui_temple.css'): s = s.replace('</head>', '<style>' + open(_D + 'ui_temple.css').read() + '</style></head>', 1)   # 09.12.: Tempel-Panel (gemeinsame Klassen .tpl*)
if _os.path.exists(_D + 'glossary_temple.css'): s = s.replace('</head>', '<style>' + open(_D + 'glossary_temple.css').read() + '</style></head>', 1)
if _os.path.exists(_D + 'menufont.css'):
    import base64 as _b64
    s = s.replace('</head>', '<style>' + open(_D + 'menufont.css').read().replace('__ABYSSSERIF__', _b64.b64encode(open(_D + 'abyssserif.woff2','rb').read()).decode()) + '</style></head>', 1)
if _os.path.exists(_D + 'mainmenu2.css'): s = s.replace('</head>', '<style>' + open(_D + 'mainmenu2.css').read() + '</style></head>', 1)   # 09.12.: Hauptmenue 2 (nach menufont.css)
s = s.replace('</head>', '<style>' + open(_D + 'screens1.css').read() + '</style></head>', 1)   # 25.12.: screens1.js
s = s.replace('</head>', '<style>' + open(_D + 'menurev.css').read() + '</style></head>', 1)   # 23.12.: Hauptmenue neu (menurev.js)
s = s.replace('</head>', '<style>' + open(_D + 'screens2.css').read() + '</style></head>', 1)   # 25.12.: screens2.js
if _os.path.exists(_D + 'ommathra_art.css'): s = s.replace('</head>', '<style>' + open(_D + 'ommathra_art.css').read() + '</style></head>', 1)   # 10.12.: Ommathra-Glow, Einblendung, Blackout
if _os.path.exists(_D + 'ommathra_glitch.css'): s = s.replace('</head>', '<style>' + open(_D + 'ommathra_glitch.css').read() + '</style></head>', 1)   # 10.12.: erinnerte Handkarten (Glow/Glitch)
if _os.path.exists(_D + 'ommathra_echo.css'): s = s.replace('</head>', '<style>' + open(_D + 'ommathra_echo.css').read() + '</style></head>', 1)   # 10.12.: Echo-Absicht/Hover
# 06.12.: Citadel – Schrift, Lagerfeuer-/Shop-Hintergruende je Biom, Wind-Up-Vorschau in der Gegner-Absicht
R('family=Aladin&display=swap', 'family=Aladin&family=IM+Fell+English+SC&display=swap')
s, _n = _re.subn(r"const CAMPBG = \(\) => \{[\s\S]*?\n\};\nconst CAMP_FIRE = \(\) => \{[\s\S]*?\n\};\n", "", s); assert _n == 1   # alte Lagerfeuer-Szene raus, neu: c30/campscene.js
# 24.12.: Laden je Biom (shopscene.js): alte Regal-Szene samt Kapuzen-Haendler und ihren Bewegungen geloescht, Hintergrund und Klasse sms kommen aus SHOPX
_i = s.index('const SHOPBG = () => {'); _j = s.index('</svg>`;\n};', _i) + len('</svg>`;\n};'); s = s[:_i] + s[_j:]
import re as _re0
s = _re0.sub(r'\.shx-(?:orbglow|flick|eye|glint|spark)\{[^}]*\}\n?', '', s); s = _re0.sub(r'@keyframes shx(?:Flick|Blink|Spark)\{(?:[^{}]*\{[^}]*\})*\}\n?', '', s)
R("roomScreen.className = 'show shop shopx shx' + (carv ? ' carv' : '');", "roomScreen.className = 'show shop shopx shx sms' + (carv ? ' carv' : '');")
R("bg0.dataset.k !== (carv ? 'c' : 's')", "bg0.dataset.k !== (carv ? 'c' : 's_' + SHOPX.key())")
R("""data-k="${carv ? 'c' : 's'}">${carv ? CARAVANSHOPBG() : SHOPBG()}</div>""", """data-k="${carv ? 'c' : 's_' + SHOPX.key()}">${SHOPX.scene(SHOPX.key(), carv)}</div>""")
R("h.gems.length > 12 ? ', scroll ↓' : ''", "h.gems.length > 18 ? ', scroll ↓' : ''")
R("sr.classList.toggle('more', h.gems.length > 12)", "sr.classList.toggle('more', h.gems.length > 18)")
R('base + (e.status.strength || 0) + (e.status.eclipse || 0) - (e.status.shaken || 0)', 'base + (e.status.strength || 0) + (typeof citWindPend === "function" ? citWindPend(e) : 0) + (e.status.eclipse || 0) - (e.status.shaken || 0)')
# 20.12.: Leistung 4 Helden – updateUnit schreibt Energie-Kugeln/HP-/Block-Text nur bei Aenderung (vorher bei jedem Aufruf neu -> Stil-Neuberechnung + Beobachter)
R('box.innerHTML = `<div class="orbs">${h}</div>`;', '{ const v = `<div class="orbs">${h}</div>`; if(box.innerHTML !== v) box.innerHTML = v; }')
R("el.querySelector('.hptext').textContent = `${dHp}/${u.maxHp}`;", "{ const t = el.querySelector('.hptext'), v = `${dHp}/${u.maxHp}`; if(t.textContent !== v) t.textContent = v; }")
R("el.querySelector('.blockb span').textContent = dBl;", "{ const t = el.querySelector('.blockb span'), v = String(dBl); if(t.textContent !== v) t.textContent = v; }")
# 25.12.: Hover und Ziehen: erst messen, dann schreiben (keine erzwungenen Layouts je Mausbewegung)
R("box.style.top = Math.max(50, (r.top - sr.top) / k - 30 - Math.max(0, box.offsetHeight - 240)) + 'px';", "const bh0 = box.offsetHeight, bw0 = box.offsetWidth || w;   // einmal messen: Masse haengen nicht von der Lage ab\n  box.style.top = Math.max(50, (r.top - sr.top) / k - 30 - Math.max(0, bh0 - 240)) + 'px';")
R('{ const bh = box.offsetHeight, bw = box.offsetWidth || w;', '{ const bh = bh0, bw = bw0;')
R("DRAG.ghost.style.left = ev.clientX + 'px'; DRAG.ghost.style.top = ev.clientY + 'px';\n  const u = dragUnitAt(ev.clientX, ev.clientY);", "const u = dragUnitAt(ev.clientX, ev.clientY), hoch = aboveHand(ev.clientY);   // erst messen, dann schreiben\n  DRAG.ghost.style.left = ev.clientX + 'px'; DRAG.ghost.style.top = ev.clientY + 'px';")
R('!!u || (aboveHand(ev.clientY) && (DRAG.kind', '!!u || (hoch && (DRAG.kind')
R("function retrigger(el, cls){ if(PREVIEW) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }", "function retrigger(el, cls){ if(PREVIEW) return; if(el.classList.contains(cls)){ if(cls === 'hit' && el.classList.contains('shield') && !document.querySelector('.noshake')) return; el.classList.remove(cls); void (el instanceof HTMLElement ? getComputedStyle(el).animationName : el.offsetWidth); } el.classList.add(cls); }")   # 20.12.: Animation neu starten nur mit Stil-Neuberechnung statt erzwungenem Layout (Banner/Treffer kosteten im Ommathra-Finale je ein volles Layout)
# 07.12.: Hard – Morrgan Restless 1 Karte frueher (mind. 3); 20.12. Nutzer: Grundwert 6 statt 5 (1 Karte mehr bis zum Transform, Wald-Boss war Ausreisser)
R("const shiftLimit = () => 5 + 3 * Math.max(1, (S.heroes ? heroList().filter(h => !h.dead).length : 2));", "const shiftLimit = () => { const v = 6 + 3 * Math.max(1, (S.heroes ? heroList().filter(h => !h.dead).length : 2)); return ((S.difficulty === 'hard' || S.difficulty === 'nightmare') && S.runActive) ? Math.max(3, v - 1) : v; };")
R("const removeCost = h => REMOVE_COST + 25 * ((h && h.removals) || 0);", "let removeCost = h => Math.round((REMOVE_COST + 25 * ((h && h.removals) || 0)) * (typeof dmPriceMul === 'function' ? dmPriceMul() : 1));")   # Hard-Modifier Inflation
R("const campHeal = h => h && h.embrace", "let campHeal = h => h && h.embrace")   # 20.12.: Metaprogression: campHeal/removeCost muessen umhuellbar sein (meta_fx.js)
R("const shopRerollCost = p => 50 + 50 * ((p && p.shopRerolls) || 0);", "const shopRerollCost = p => Math.round((50 + 50 * ((p && p.shopRerolls) || 0)) * (typeof dmPriceMul === 'function' ? dmPriceMul() : 1));")   # Hard-Modifier Inflation
R("const evGemsBack = (h, c) => { const back = [...(c.gems || [])];", "const evGemsBack = (h, c) => { if(typeof dmOn === 'function' && dmOn('fragileGems')){ try { dmGemsLost(h, c); } catch(e){} return; } const back = [...(c.gems || [])];")   # Hard-Modifier Fragile Gems
# Mark: höchstens +30 %
_n0 = len(_re.findall(r'(\b[\w.]+)\.status\.mark / 100', s))
s = _re.sub(r'(\b[\w.]+)\.status\.mark / 100', r'Math.min(MARK_CAP, \1.status.mark) / 100', s)
R("""mk('Marks', `+${t.status.mark}%`);""", """mk('Marks', `+${Math.min(MARK_CAP, t.status.mark)}%`);""")
# Sperren mit Grund (Dauerprägung 1×/Kampf, kein Block, zu wenige Diener …)
R("""const axBlocked = (h, s) => !!(s && s.ax && s.ax.spend && (h.gold || 0) < s.ax.spend);""", """const axBlocked = (h, s) => !!(s && s.ax && s.ax.spend && (h.gold || 0) < s.ax.spend) || c30Blocked(h, s);""")
R("""    if(axBlocked(h, s)) toast(`Not enough Gold (${h.gold}/${s.ax.spend})`);""", """    if(axBlocked(h, s)){ const rr = c30BlockReason(h, s); toast(rr || `Not enough Gold (${h.gold}/${s.ax.spend})`); }""")
# Kampfverlauf: nur dieser Kampf, ohne Größenlimit (wird bei jedem Kampfstart geleert)
R("""S.history.push(e); if(S.history.length > 400) S.history.shift();""", """S.history.push(e);""")
# Enduring Thorns: 50 % (75 %) der Dornen bleiben
R("""  if(!h.status.enduring) delete h.status.thorns;""", """  if(!h.status.enduring) delete h.status.thorns; else if(h.status.thorns) h.status.thorns = Math.ceil(h.status.thorns * (h.status.enduring >= 2 ? .75 : .5));""")
R("""function plTeamTurnEnd(){ dmTeamTurnEnd(); for(const h of living()) if((h.status.enduring || 0) >= 2) applyStatus(h, 'thorns', bcpm(h, 'enduring', 2)); }""", """function plTeamTurnEnd(){ dmTeamTurnEnd(); }""")
# Shieldstrike: Text
R("""${x.eatBlock ? '' : ' Does not consume Block.'}`);""", """${x.eatBlock ? '' : x.halfBlock ? ' Then consume <b>50%</b> of your Block.' : ' Does not consume Block.'}`);""")
# ---- Teil 2: Haken für neue Mechaniken ----
R("""if((e.status.dream || 0) >= 4) v = Math.floor(v * 0.75); return e.status.weak ? Math.round(v * WEAK_MULT) : v; };""", """if((e.status.dream || 0) >= 4) v = Math.floor(v * 0.75); v = c3AtkMod(e, v); return e.status.weak ? Math.round(v * WEAK_MULT) : v; };""")
R("""  const hitSet = new Set();
  if(it.dmg){""", """  const hitSet = new Set();
  delete e.c3atkMul; const c3cancel = it.dmg && e.c3traps && e.c3traps.length ? await c3TrapsFire(e, it) : false;   // Fallen lösen vor dem Angriff aus
  if(e.dead){ checkHeroDeaths(); return; }
  if(it.dmg && !c3cancel){""")
R("""  const targets = [...hitSet].filter(h => !h.dead);""", """  delete e.c3atkMul; const targets = [...hitSet].filter(h => !h.dead);""")
R("""        let v = attackValue(e, it.dmg); if(m !== 1) v = Math.max(1, Math.round(v * m));""", """        let v = attackValue(e, it.dmg); if(m !== 1) v = Math.max(1, Math.round(v * m)); v = Math.round(v * c3GuardMul(e, h));""")
R("""hitSet.add(h); plOnHit(h, v, plB0, e);""", """hitSet.add(h); plOnHit(h, v, plB0, e); c3AfterHit(e, h);""")
R("""list.push(hitFor(afx(m === 1 ? attackValue(e, it.dmg) : Math.max(1, Math.round(attackValue(e, it.dmg) * m))), it));""", """list.push(hitFor(Math.round(c3GuardMul(e, h) * afx(m === 1 ? attackValue(e, it.dmg) : Math.max(1, Math.round(attackValue(e, it.dmg) * m)))), it));""")
R("""{ const keep = h.hand.filter(isRetain); h.discard.push""", """{ const keep = h.hand.filter(isRetain); c3Retained(keep); h.discard.push""")
R("""const has = ENEMY_DEBUFFS.filter(k => w.status[k])""", """const has = ENEMY_DEBUFFS.filter(k => w.status[k] && !(k === 'poison' && c3Sealed(w)))""")
R("""    ['poison','burn','ice','weak','vulnerable'].forEach(k => delete e.status[k]);
    e.frozen = false;""", """    ['poison','burn','ice','weak','vulnerable'].forEach(k => { if(!(k === 'poison' && c3Sealed(e))) delete e.status[k]; });
    e.frozen = false;""")
R("""const times = !now && h.status.mutation && sv.atk >= 20 ? 2 : 1;""", """const times = (h.status.mutation && sv.atk >= 20 ? 2 : 1) + (!now && h.status.c3apex && servantsOf(h).length === 1 ? (c3fx(h, 'c3apex') ? 2 : 1) : 0);""")
R("""const primary = s.atkType === 'front' ? AL[0] : s.atkType === 'back' ? AL[AL.length - 1]""", """const primary = s.ax && s.ax.c3 === 'portal' ? (k % 2 === 0 ? AL[0] : AL[AL.length - 1]) : s.atkType === 'front' ? AL[0] : s.atkType === 'back' ? AL[AL.length - 1]""")
R("""        for(const t of group){
          const left = alive().length;""", """        for(const t of group){ if(t.dead) continue;
          const left = alive().length;""")
R("""  checkHeroDeaths();
  if(allHeroesDead()){ await sleep(500); return defeat(); }
  if(!alive().length){ S.phase = 'won'; await sleep(600); return victory(); }""", """  checkHeroDeaths();
  if(S.c3depth && (allHeroesDead() || !alive().length)) return;      // verschachtelt gespielt (Ball Lightning, Paradox): Sieg/Niederlage prüft der äußere Aufruf
  if(allHeroesDead()){ await sleep(500); return defeat(); }
  if(!alive().length){ S.phase = 'won'; await sleep(600); return victory(); }""")
R("""  if(!h.dead) await axPost(h, c, s, d, killed, AX);""", """  if(anyCrit) KX.c3anyCrit = true;
  if(!h.dead) await axPost(h, c, s, d, killed, AX);""")
R("""last enemy|Targets/i""", """last enemy|Targets|Lifeline|linked|Pain Chain|Sigil|Trap|Static|Spark Arrow|Soul Weapon|created card|Servant/i""")
# ---- Testbericht 30.11. ----
# 1) Karten, deren Schaden erst beim Ausspielen entsteht (Block/Thorns als Schaden), sind Einzelziel-Angriffe mit Ziel; Angriffsart auch ohne Grundschaden
R("""  s.atkType = !s.dmg ? null :""", """  s.atkType = !s.dmg && !(s.kx && (s.kx.blockDmgPct || s.kx.thornsDmgPct || s.kx.thornAoe)) ? null :""")
R("""const needsTarget = s => (s.ax && s.ax.toBack) ? false : (s.ax && s.ax.needT) || s.fling""", """const needsTarget = s => (s.ax && s.ax.toBack) ? false : (s.ax && s.ax.needT) || (s.kx && (s.kx.blockDmgPct || s.kx.thornsDmgPct) && !s.dmg && !s.aoe && !s.random && s.atkType !== 'front' && s.atkType !== 'back') || s.fling""")
# 2) Mehrfachtreffer: Status pro Treffer steht im Text
for k, lbl, dk in [('poison','Poison','d.poison||0'),('burn','Burn','d.burn||0'),('ice','Ice','d.ice||0')]:
  R(f"""  if(s.{k}) L.push(`Apply ${{n(s.{k}, {dk})}} {lbl}.`);""", f"""  if(s.{k}) L.push(`Apply ${{n(s.{k}, {dk})}} {lbl}${{s.dmg && (s.hits > 1 || s.hitsMax > 1) ? ' per hit' : ''}}.`);""")
R("""  if(s.weak) L.push(`Apply ${n(s.weak, d.weak)} Weak.`);
  if(s.vuln) L.push(`Apply ${n(s.vuln, d.vuln)} Vulnerable.`);""", """  if(s.weak) L.push(`Apply ${n(s.weak, d.weak)} Weak${s.dmg && (s.hits > 1 || s.hitsMax > 1) ? ' per hit' : ''}.`);
  if(s.vuln) L.push(`Apply ${n(s.vuln, d.vuln)} Vulnerable${s.dmg && (s.hits > 1 || s.hitsMax > 1) ? ' per hit' : ''}.`);""")
# Bleed: einmal pro Ziel und Karte (Engine K.bled), Text bleibt ohne 'per hit'
# 2b) 08.12.: Night Hag (dreamFirst): erst Dream aufs Ziel (ggf. normaler Nightmare), dann Reality Distortion mit dem dann aktuellen Dream, dann der Treffer
R("""dreamDouble:!!d.dreamDouble,""", """dreamDouble:!!d.dreamDouble, dreamFirst:!!d.dreamFirst,""")
R("""bleed:true, dream:2, up:{dmg:3, dream:1}, upText:'+3 damage, +1 Dream'},""", """bleed:true, dreamFirst:true, dream:2, up:{dmg:3, dream:1}, upText:'+3 damage, +1 Dream'},""")
R("""const dPre = t.status.dream || 0;""", """if(s.dreamFirst && s.dream){ addDream(t, s.dream); if(t.dead){ killed = true; continue; } }
const dPre = t.status.dream || 0;""")
R("""if(s.dream && !t.dead) addDream(t, s.dream);""", """if(s.dream && !s.dreamFirst && !t.dead) addDream(t, s.dream);""")
R("""  if(s.dream) L.push(`Apply <b>${s.dream}</b> Dream${s.dmg && s.hits > 1 ? ' per hit' : ''}.`);""", """  if(s.dream && s.dreamFirst){ const _dl = `Apply ${n(s.dream, d.dream || 0)} Dream${s.dmg && s.hits > 1 ? ' per hit' : ''}.`, _di = L.findIndex(l => /^Deal /.test(l));
    if(_di >= 0){ L[_di] = L[_di].replace(/^Deal /, 'Then deal '); L.splice(_di, 0, _dl); } else L.push(_dl); }
  else if(s.dream) L.push(`Apply <b>${s.dream}</b> Dream${s.dmg && s.hits > 1 ? ' per hit' : ''}.`);""")
# 2c) 09.12.: Lucid Nightmare: Textzeile "Apply 1 Dream per Lucidity (max N)" im dreamFirst-Block (lnLine in c30/cards_0912.js)
R("""if(s.dream && s.dreamFirst){ const _dl = `Apply ${n(s.dream, d.dream || 0)} Dream""", """if((s.dream || (s.ax && s.ax.dwLnMax)) && s.dreamFirst){ const _dl = s.ax && s.ax.dwLnMax ? lnLine(c, s, d) : `Apply ${n(s.dream, d.dream || 0)} Dream""")
# 2d) 09.12.: Eternal Starlight (eternalstar) entfernt, ersetzt durch Harvest of Dawn
_n0 = len(s)
s = _re.sub(r"\n[ \t]*eternalstar:[ \t]*\{name:'Eternal Starlight'[^\n]*", '', s, count=1)
s = _re.sub(r"\n[ \t]*eternalstar: '',", '', s, count=1)
R("""'celoverg','eternalstar']""", """'celoverg']""")
s = _re.sub(r"\n[ \t]*eternalstar: `[^\n]*", '', s, count=1)   # altes CARD_ART
assert not _re.search(r"\beternalstar\b\s*[:'\]]", s.replace("['eternalstar', 'c3_antler'", '')), 'eternalstar Reste'
# 3) Spirit Bond: auch die Geisterkarte auf der Hand, Spinne +2 Poison
R("""    txt:(s, x) => [`Your next ${x.bond > 1 ? '<b class="up">2</b> Spirit Cards' : 'Spirit Card'} of this Spirit get${x.bond > 1 ? '' : 's'} a bonus: Wolf +1 Weak, +1 Vulnerable; Bear +8 Block; Deer +5 heal; Raven +1 draw.`]},""",
  """    txt:(s, x) => [`Your next ${x.bond > 1 ? '<b class="up">2</b> Spirit Cards' : 'Spirit Card'} of this Spirit (also one in your hand) get${x.bond > 1 ? '' : 's'} a bonus: Wolf +1 Weak, +1 Vulnerable; Bear +8 Block; Deer +5 heal; Raven +1 draw; Spider +2 Poison.`]},""")
R("""    if((M.bond[M.spirit] || 0) > 0){ M.bond[M.spirit]--; const e = {wolf:{weak:1, vuln:1}, bear:{block:8}, deer:{heal:5}, raven:{draw:1}}[M.spirit]; for(const k in e) b[k] = (b[k] || 0) + e[k]; }""",
  """    if((M.bond[M.spirit] || 0) > 0){ M.bond[M.spirit]--; const e = M2_BOND[M.spirit] || {}; for(const k in e) b[k] = (b[k] || 0) + e[k]; }""")
R("""  if(x.bond && M.spirit){ M.bond = M.bond || {}; M.bond[M.spirit] = (M.bond[M.spirit] || 0) + x.bond; }""",
  """  if(x.bond && M.spirit){ M.bond = M.bond || {}; let left = x.bond; const key = M2_SPIRITS[M.spirit].card, e = M2_BOND[M.spirit] || {};
    for(const c of h.hand){ if(left <= 0) break; if(c.key !== key || c.m2bond) continue; c.m2b = {...(c.m2b || {})}; for(const k in e) c.m2b[k] = (c.m2b[k] || 0) + e[k]; c.m2bond = 1; left--; if(!PREVIEW) floatText(h, `${CARDS[key].name} empowered`, 'status-f'); }
    if(left > 0) M.bond[M.spirit] = (M.bond[M.spirit] || 0) + left; if(!PREVIEW) renderHand(); }""")
R("""function m2GenSpirit(h, n = 1){""", """const M2_BOND = {wolf:{weak:1, vuln:1}, bear:{block:8}, deer:{heal:5}, raven:{draw:1}, spider:{poison:2}};   // Spirit Bond (Testbericht 30.11.: Spinne +2 Poison)
function m2GenSpirit(h, n = 1){""")
# 4) Avatar of Rage: einmal pro Zug auch, wenn man schon zu Zugbeginn unter 25 % ist
R("""First time each turn below 25% HP: heal 10.""", """Once per turn while below 25% HP: heal 10.""")
# ---- Gegner-Balance 30.11. nachmittags ----
# Tanks greifen etwas seltener an und blocken häufiger; alle anderen blocken 5–10 % häufiger
R("""    if(e.ecls === 'berserker' && m.dmg) x *= 2; if(m.if === 'hurt') x *= 1.5;""", """    if(e.ecls === 'berserker' && m.dmg) x *= 2; if(m.if === 'hurt') x *= 1.5;
    if(m.block || m.blockAllies || m.protect) x *= e.ecls === 'tank' ? 1.25 : 1.08;   // Block-Aktionen häufiger (Tanks deutlich)
    if(m.dmg && e.ecls === 'tank') x *= 0.9;                                          // Tanks greifen etwas seltener an""")
# Splash- und Area-Angriffe normaler Gegner (keine Elites/Bosse) −10 %
R("""  if(it.dmg) it.dmg = Math.max(1, Math.round(it.dmg * e.mult));""", """  if(it.dmg && !e.boss && !e.elite && ['aoe', 'splash'].includes(atkOf(it))) it.dmg *= 0.9;   // Splash/Area normaler Gegner −10 %
  if(it.dmg) it.dmg = Math.max(1, Math.round(it.dmg * e.mult));""")
# ---- 30.11. 15:30: normale Gegner −15 %, Elites/Bosse +35 % auf ihre Aktionen (Schaden, Block, Heilung, Aegis; nicht HP) ----
R("""  const it = {...roleIntent(e, e.ai(e))};
  if(!it.dmg) delete it.dmg;""", """  const it = {...roleIntent(e, e.ai(e))};
  if(!it.dmg) delete it.dmg;
  const MV = e.boss || e.elite ? 1.45 : 0.85;                         // Aktionsstärke: Elites/Bosse +45 %, normale Gegner −15 %""")
for a in ["Math.round(it.protect * e.mult)", "Math.round(it.blockAllies * e.mult)", "Math.round(it.healLow * e.mult * ENEMY_HEAL_MULT)", "Math.round(it.dmg * e.mult)", "Math.round(it.block * e.mult)", "Math.round(it.aegis * e.mult * ENEMY_HP_MULT", "Math.round(it.healAllies * e.mult * ENEMY_HEAL_MULT)", "Math.round(it.healSelf * e.mult * ENEMY_HEAL_MULT)"]:
  R(a, a.replace("e.mult", "e.mult * MV"))

# 30.11.: Foil bei Buff-Karten mit fester Zahl wirkt wirklich (eigener Foil-Text, Handler lesen c3fx)
R("""forEach(x => buffApply(x, s.buff.key, s.buff.n, s.buff.foil));""", """forEach(x => { buffApply(x, s.buff.key, s.buff.n, s.buff.foil); if(s.buff.fx){ x.c3fx = x.c3fx || {}; x.c3fx[s.buff.key] = 1; } });""")
# 30.11.: Gem-/Remove-Menü – Neuzeichnen (z. B. durch Netz-Updates) setzt die Scrollposition nicht mehr zurück
R("""  const deck = $('#gsDeck'); deck.innerHTML = '';""", """  const deck = $('#gsDeck'), gsKeep = deck.dataset.k === gsHero + ':' + gsMode ? deck.scrollTop : 0; deck.dataset.k = gsHero + ':' + gsMode; deck.innerHTML = '';""")
R("""    deck.appendChild(wrap);
  });
}
var GX_FX_SLOW = 1;""", """    deck.appendChild(wrap);
  });
  if(gsKeep) deck.scrollTop = gsKeep;
}
var GX_FX_SLOW = 1;""")
# 30.11.: Drunk Master – Absorb gibt Block in Höhe des Schadens (statt gegnerischen Block zu stehlen); Drunken Thief: +50 % mehr Block
R("""{id:'steal',    name:'Absorb',       text:'Damage that hits Block is stolen as your own Block.'}""", """{id:'steal',    name:'Absorb',       text:'Gain Block equal to the damage dealt, max 5 per hit.'}""")
R("""<i>Absorb</i>Damage that hits Block becomes your own Block.</span>""", """<i>Absorb</i>Gain Block equal to the damage dealt, max 5 per hit.</span>""")
R("""buffText:'Absorb gives you +1 Block for every Block it steals.'""", """buffText:'Absorb gives you 50% more Block, up to 7 per hit.'""")
R("""tip:n => `Drunken Thief: Absorb gives you +${n} Block for every Block it steals.`""", """tip:n => `Drunken Thief: Absorb gives you ${50 * n}% more Block, up to 7 per hit.`""")
s = s.replace("defensive (Absorb Block, pass on debuffs, heal)", "defensive (Absorb: Block equal to the damage, max 5 per hit, pass on debuffs, heal)")
R("""          const blockBefore = t.block;
          let dealt;""", """          const blockBefore = t.block, hpBefore = t.hp;
          let dealt;""")
R("""if(optHas('steal')){ const got = blockBefore - t.block; if(got > 0) gainBlock(h, got * (1 + (h.status.dmthief || 0))); }""",
  """if(optHas('steal')){ const got = Math.max(0, blockBefore - t.block) + Math.max(0, hpBefore - Math.max(0, t.hp)); if(got > 0) gainBlock(h, Math.min(h.status.dmthief ? 7 : 5, Math.round(Math.min(5, got) * (1 + .5 * (h.status.dmthief || 0))))); }""")
# 30.11. abends: Dornen verbrauchen keinen Guard-Stack; Guard max 60 %
R("""          if(t.passive && t.passive.thorns){ await sleep(90); dealDamage(h, t.passive.thorns); checkHeroDeaths(); if(h.dead) break; }""",
  """          if(t.passive && t.passive.thorns){ await sleep(90); S._thornHit = true; try { dealDamage(h, t.passive.thorns); } finally { S._thornHit = false; } checkHeroDeaths(); if(h.dead) break; }""")
R("""    if(!t.guardLock){ t.status.guard--; if(!t.status.guard) delete t.status.guard; }""", """    if(!t.guardLock && !S._thornHit){ t.status.guard--; if(!t.status.guard) delete t.status.guard; }   // Dornen-Schaden verbraucht keinen Stack""")
R("""const POWER_DMG = 4, FURY_NEED = 5, GUARD_PCT = 0.1, GUARD_MAX = 0.5;""", """const POWER_DMG = 4, FURY_NEED = 5, GUARD_PCT = 0.1, GUARD_MAX = 0.6;""")
R("""'Each stack: 10% less damage taken (max. 50%). Every hit taken removes 1 stack.'""", """'Each stack: 10% less damage taken (max. 60% at 6 stacks). Every hit taken removes 1 stack (Thorns damage does not).'""")
# Aufstellung: Tank > Berserker > Rest (zufällige Gruppen und Beschwörungen)
R("""  const t = list.filter(e => hasTauntKit(e) || e.ecls === 'tank').sort((a, b) => rank(b) - rank(a));   // Taunter und Tanks immer vorne
  return [...t, ...list.filter(e => !t.includes(e))];""", """  const t = list.filter(e => hasTauntKit(e) || e.ecls === 'tank').sort((a, b) => rank(b) - rank(a));   // Taunter und Tanks immer vorne
  const b = list.filter(e => !t.includes(e) && e.ecls === 'berserker').sort((a, b2) => rank(b2) - rank(a));   // dann Berserker
  return [...t, ...b, ...list.filter(e => !t.includes(e) && !b.includes(e))];""")
R("""  const front = ['tank', 'berserker'].includes(g.ecls || g.cls || MINIONS[kind].ecls);           // Tanks und Berserker ganz nach vorne, alle anderen direkt hinter den Beschwörer
  const at = S.enemies.indexOf(leader);
  const first = S.enemies.find(o => !o.dead) || leader;
  const idx = front ? S.enemies.indexOf(first) : at + 1;
  S.enemies.splice(idx, 0, g);                                  // Reihenfolge = Anzeige (links vorne, rechts hinten)
  const el = buildUnit(g, false);
  el.classList.add('summoned');
  if(front) first.el.before(el); else leader.el.after(el);""", """  const cls = g.ecls || g.cls || MINIONS[kind].ecls, isT = o => o.ecls === 'tank' || hasTauntKit(o);
  const front = cls === 'tank' || cls === 'berserker';                 // Tank > Berserker > Rest: Tank hinter die Tanks, Berserker hinter Tanks/Berserker, sonst hinter den Beschwörer
  const L = S.enemies.filter(o => !o.dead), lead = cls === 'tank' ? L.filter(isT) : L.filter(o => isT(o) || o.ecls === 'berserker');
  const after = front ? lead[lead.length - 1] : leader;
  const first = L[0] || leader;
  const idx = after ? S.enemies.indexOf(after) + 1 : S.enemies.indexOf(first);
  S.enemies.splice(idx, 0, g);                                  // Reihenfolge = Anzeige (links vorne, rechts hinten)
  const el = buildUnit(g, false);
  el.classList.add('summoned');
  if(after) after.el.after(el); else first.el.before(el);""")
# 30.11. abends: Shop – Preisfarbe folgt dem aktuellen Gold (z. B. nach Verkauf)
R("""    const w = document.createElement('div'); w.className = 'shop-item' + (it.sold ? ' sold' : h.gold < it.price ? ' poor' : '');""",
  """    const w = document.createElement('div'); w.className = 'shop-item' + (it.sold ? ' sold' : h.gold < it.price ? ' poor' : ''); if(!it.sold){ w.dataset.price = it.price; w.dataset.h = h.id; }""")
R("""    const w = document.createElement('div'); w.className = 'shop-item gemitem' + (it.sold ? ' sold' : h.gold < it.price ? ' poor' : '');""",
  """    const w = document.createElement('div'); w.className = 'shop-item gemitem' + (it.sold ? ' sold' : h.gold < it.price ? ' poor' : ''); if(!it.sold){ w.dataset.price = it.price; w.dataset.h = h.id; }""")
# 30.11. abends: Lagerfeuer – „Next hero“ nur für eigene Helden, die noch keine Option gewählt haben; Leave schließt auch die schon fertigen
R("""  const next = S.party.find(x => x !== h.id && mine(x) && S.post[x] && S.post[x].kind === 'camp' && !S.post[x].campDone && !S.post[x].ready);""",
  """  const next = S.party.find(x => x !== h.id && mine(x) && S.post[x] && S.post[x].kind === 'camp' && !S.post[x].campDone && !S.post[x].ready && !(S.post[x].restDone || S.post[x].upgradeDone || S.post[x].unsocketDone));""")
R("""  $('#campLeave').onclick = () => { S.postPick = null; dispatch({t:'campdone', h:h.id}); };""",
  """  $('#campLeave').onclick = () => { S.postPick = null; if(!next) S.party.filter(x => x !== h.id && mine(x) && S.post[x] && S.post[x].kind === 'camp' && !S.post[x].campDone && (S.post[x].restDone || S.post[x].upgradeDone || S.post[x].unsocketDone)).forEach(x => dispatch({t:'campdone', h:x})); dispatch({t:'campdone', h:h.id}); };""")
# 30.11. abends: Upgrade-Auswahl (Events, Forge) zeigt keine schon aufgewerteten / nicht aufwertbaren Karten
R("""  else sortCards(h.deck).forEach(card => {
    const ok = c.kind === 'upgrade' ? canUpgrade(card) : c.kind === 'foil' ? !card.foil : true;""", """  else sortCards(h.deck).filter(card => c.kind !== 'upgrade' || canUpgrade(card)).forEach(card => {
    const ok = c.kind === 'upgrade' ? canUpgrade(card) : c.kind === 'foil' ? !card.foil : true;""")
R("""    sortCards(h.deck).forEach(c => {
      const w = document.createElement('div'); w.className = 'ev-card';
      const el = makeCard(c); w.appendChild(el);
      if(ev.type === 'forge' && dec){""", """    sortCards(h.deck).filter(c => !(ev.type === 'forge' && dec) || canUpgrade(c)).forEach(c => {
      const w = document.createElement('div'); w.className = 'ev-card';
      const el = makeCard(c); w.appendChild(el);
      if(ev.type === 'forge' && dec){""")
R("""SVG[d.icon]}${d.flag ? '' : `<span>${d.show ? d.show(n, u) : n}</span>`}""", """SVG[d.iconFor ? d.iconFor(u) : d.icon]}${d.flag ? '' : `<span>${d.show ? d.show(n, u) : n}</span>`}""")
# 03.12. (Nutzerkorrektur): Drunk Master – Focus (Offensive) crittet auf Area-Karten IMMER (Area trifft immer dieselben Ziele); Text sagt es
R("""      soloCrit = optHas('solo') && !!pre && pre.length > 0 && pre.every(x => x === pre[0]);""",
  """      soloCrit = optHas('solo') && (!!s.aoe || (!!pre && pre.length > 0 && pre.every(x => x === pre[0])));""")
R("""      if(soloCrit) floatText(pre[0], 'Focus!', 'crit-f');""", """      if(soloCrit) floatText(pre ? pre[0] : h, 'Focus!', 'crit-f');""")
s = s.replace("If all hits land on the same enemy, every hit Crits.", "If all hits land on the same enemy, every hit Crits. Area cards always do.")
s = s.replace("<b>Focus</b> – if all hits land on the same enemy, every hit Crits.", "<b>Focus</b> – if all hits land on the same enemy, every hit Crits (Area cards always do).")
# 30.11. abends: Bosse – Phasenwechsel mit Animation; Phasen-Cleanse nicht direkt nach einem Cleanse
R("""    e.phase++; try { if(!PREVIEW) AUDIO.sfx('roar'); } catch(e){}""", """    e.phase++;                                                          // Klang kommt vom Kettenbruch (chainbrk)
    try { await c3BossPhaseFx(e); } catch(x){}""")
R("""    ['poison','burn','ice','weak','vulnerable'].forEach(k => { if(!(k === 'poison' && c3Sealed(e))) delete e.status[k]; });
    e.frozen = false; e.freezeCD = false; e.ccImmune = false;
    floatText(e, 'Cleansed!', 'heal-f'); updateUnit(e);""", """    if(!e._clLast){ c3BossCleanse(e); floatText(e, 'Cleansed!', 'heal-f'); e._clLast = true; }   // nie zwei Cleanses direkt nacheinander
    e.frozen = false; e.freezeCD = false; e.ccImmune = false;
    updateUnit(e);""")
# Vaelor: Debuff-Schaden (Gift, Burn, Bleed …) trifft zuerst das Aegis
R("""  if(t.status && t.status.vulnerable) amount = Math.round(amount * VULN_MULT);   // Vulnerable gilt auch für Gift, Burn usw.""",
  """  if(t.status && t.status.vulnerable) amount = Math.round(amount * VULN_MULT);   // Vulnerable gilt auch für Gift, Burn usw.
  if(t && !t.hero && t.status && t.status.aegis && amount > 0){ const ab = Math.min(t.status.aegis, amount); t.status.aegis -= ab; amount -= ab; if(S.actor && S.actor.hero) statAdd(S.actor, 'dmg', ab, 'shield');
    if(!t.status.aegis){ delete t.status.aegis; floatText(t, 'Aegis broken!', 'crit-f'); } else floatText(t, `Aegis −${ab}`, 'blk'); updateUnit(t); if(amount <= 0) return; }""")
# Vaelor: Aegis +5 %, Annihilation Beam +15 %
R("""      if(t % 3 === 1) return {aegis:low ? 24 : 18, atk:'normal', dmg:8, cleanseHalf:1, cleanseOwn:1, name:'Raise Aegis'};
      if(t % 3 === 2) return {atk:'pierce', dmg:low ? 30 : 24, needsAegis:true, name:'Annihilation Beam'};""", """      if(t % 3 === 1) return {aegis:low ? 25 : 19, atk:'normal', dmg:8, cleanseHalf:1, cleanseOwn:1, name:'Raise Aegis'};
      if(t % 3 === 2) return {atk:'pierce', dmg:low ? 35 : 28, needsAegis:true, name:'Annihilation Beam'};""")

# 30.11. abends: Knockout Champion neu (Counter Punch)
R("""PUNCH_HEAL = 0.35,""", """PUNCH_HEAL = 0.10,""")   # 01.12.: Champion's Blood heilt 10 % statt 35 %
R("const PUNCH_HP_PCT = 0.10, PUNCH_HEAL = 0.10, ", "let PUNCH_HEAL = 0.10; const PUNCH_HP_PCT = 0.10, ")   # 20.12.: Metaprogression Phase C: Knockout VC (Counter Punch heilt 15 %)
R("const hitFor = (v, it) => !h.status.invis || (it && !INVIS_SINGLE.has(atkOf(it) || 'normal')) ? v : evades ? 0 : Math.floor(v * 0.5);", "const hitFor = (v0, it) => { const v = mcPrevRed(h, v0); return !h.status.invis || (it && !INVIS_SINGLE.has(atkOf(it) || 'normal')) ? v : evades ? 0 : Math.floor(v * 0.5); };")   # 20.12.: Metaprogression Phase C: Vorschau eingehender Treffer mit Reduktions-Knoten (Deadeye/Dreamweaver SCR)
R("if(e.frozen || e.mindStun || e.intentDone || !e.intent) continue;", "if(e.frozen || e.mindStun || e.intentDone || !e.intent) continue; MC_INC_E = e;")
R("const pRaw = u.hero ? (u.spec === 'deathbringer' ? Math.ceil((st.poison || 0) / 2) : (st.poison || 0)) : Math.round(", "const pRaw = u.hero ? mcPoisonTick(u, u.spec === 'deathbringer' ? Math.ceil((st.poison || 0) / 2) : (st.poison || 0)) : Math.round(")   # Plaguedoctor VC/SCR in der Vorschau
R("return total + (h.status.intangible ? Math.min(1, h.status.poison || 0) : (h.status.poison || 0));", "{ const pz = mcPoisonTick(h, (h.status.poison || 0) > 0 ? (h.spec === 'deathbringer' ? Math.ceil(h.status.poison / 2) : h.status.poison) : 0); return total + (h.status.intangible ? Math.min(1, pz) : pz); }")
R("""const POWER_DMG = 4, FURY_NEED = 5, GUARD_PCT = 0.1, GUARD_MAX = 0.6;""", """const POWER_DMG = 4, FURY_NEED = 10, GUARD_PCT = 0.1, GUARD_MAX = 0.5;""")   # 08.12. (Nutzer): Guard max 50 %
R("""    if(s.fury){ gainFury(h, s.fury); await checkPunch(h); }""", """    if(s.fury){ gainFury(h, s.fury, 'card'); }   // Counter Punch feuert nur zu Beginn/Ende des eigenen Zugs""")
_n = s.count("gainFury(h, 1);"); assert _n == 2, _n
s = s.replace("gainFury(h, 1);", "gainFury(h, 1, 'hit');")
R("""  if(u.hero && u.spec === 'knockout'){ amount = Math.floor(amount * KO_BLOCK); if(amount <= 0) return; }   // Knockout Champion: nur 50 % Block""",
  """  if(u.hero && u.spec === 'knockout' && S.actor && S.actor.hero && S.actor !== u){ amount = Math.floor(amount * KO_BLOCK); if(amount <= 0) return; }   // Knockout Champion: Block von anderen Helden −50 %""")
R("""    if(S.round === 1){ const pc = h.draw.findIndex(c => CARDS[c.key].punchCard); if(pc >= 0) h.draw.push(h.draw.splice(pc, 1)[0]); }   // Knockout Punch startet auf der Hand""",
  """    if(S.round === 1) h.draw = h.draw.filter(c => !CARDS[c.key].punchCard);   // Counter Punch wird nie gezogen (liegt nur im Deck)""")
# 22.12.: stirbt ein Held am Rundenanfang (Counter Punch gegen Thorned u. a.), Niederlage bzw. Zugende wie sonst
R('''  if(heroList().every(x => x.turnDone)){ await sleep(600); return checkTeamDone(); }   // niemand''',
  '''  checkHeroDeaths(); for(const h of heroList()) if(h.dead) h.turnDone = true;
  if(allHeroesDead()){ await sleep(400); return defeat(); }
  if(heroList().every(x => x.turnDone)){ await sleep(600); return checkTeamDone(); }   // niemand''')
R('''go.disabled = !!done; if(slots.length > 1) go.textContent = done''', '''go.disabled = !!done; if(slots.length < 2) go.textContent = 'Continue'; else go.textContent = done''')
R('''localStorage.getItem(SEEN_KEY)) || []; }''', '''localStorage.getItem(SEEN_KEY)); return Array.isArray(o) ? o : []; }''')
R('''const storedSeen = () => { try { return JSON''', '''const storedSeen = () => { try { const o = JSON''')
R("""    h.guardLock = false;                                               // Unbreakable Will+: endet mit dem nächsten eigenen Zug""",
  """    h.guardLock = !!(h.koLockR != null && S.round <= h.koLockR);       // Unbreakable Will+: endet mit dem nächsten eigenen Zug; Standing Strong: 2 Züge""")
R("""    if(!t.guardLock && !S._thornHit){ t.status.guard--; if(!t.status.guard) delete t.status.guard; }""",
  """    if(t.spec === 'knockout' && !S._thornHit) t.koGuardLost = (t.koGuardLost || 0) + 1;   // Last Resort zählt jeden Treffer in den Guard, auch wenn ein Buff (Standing Strong, Unbreakable Will) die Stacks hält
    if(!t.guardLock && !S._thornHit){ t.status.guard--; if(!t.status.guard) delete t.status.guard; }""")
R("""  if(u.hero && u.spec === 'knockout' && inCombat() && !all.fury && (u.vanished || []).some(c => CARDS[c.key].punchCard)) all.fury = '0';""",
  """  if(u.hero && u.spec === 'knockout' && inCombat() && !all.fury) all.fury = '0';""")
R("""    L.push(`At ${FURY_NEED} Fury: <b>${s.punchDmg}${s.punchRange ? `–${s.punchDmg + s.punchRange}` : ''}</b> (+10% Max HP)${s.punchHits > 1 ? ` ×${s.punchHits}` : ''} to the enemy with the most HP${s.punchExtra ? ` +${s.punchExtra} more` : ''}${s.punchRepeats > 1 ? `, ${s.punchRepeats}×` : ''}.${s.punchLeech ? ` Heal ${s.punchLeech}/hit.` : ''}`);""",
  """    L.push(`At ${FURY_NEED} Fury (start or end of your turn): deal <b>${s.punchDmg}${s.punchRange ? `–${s.punchDmg + s.punchRange}` : ''}</b> + 10% of your Max HP + 10% of the target's Max HP${s.punchHits > 1 ? ` ×${s.punchHits}` : ''} to the enemy that dealt you the most damage${s.punchExtra ? `, and ${s.punchExtra} more enem${s.punchExtra > 1 ? 'ies' : 'y'} nearby` : ''}${s.punchRepeats > 1 ? `. Triggers ${s.punchRepeats}×` : ''}.${s.punchLeech ? ` Heal ${s.punchLeech} per hit.` : ''}`, 'Never drawn – it fires on its own. +1 Max HP per hit.');""")
# Deckgröße: Counter Punch zählt nicht; nicht entfernbar
s = s  # keep

import re as _re2
_s0 = s
s = _re2.sub(r'(\b[a-z]\w*)\.deck\.length (<=|>) MIN_DECK', r'c3DeckLen(\1) \2 MIN_DECK', s)
print('deckLen repl', len(_re2.findall(r'c3DeckLen\(', s)))
R("""    if(gsMode === 'remove'){ ok = canRemove; action = () => askRemove(h, c); }""", """    if(gsMode === 'remove'){ ok = canRemove && !CARDS[c.key].punchCard; why = CARDS[c.key].punchCard ? 'Cannot be removed' : ''; action = () => askRemove(h, c); }""")
R("""const evRemoveCard = (h, cid) => { const c = h.deck.find(x => x.id === cid); if(!c || """, """const evRemoveCard = (h, cid) => { const c = h.deck.find(x => x.id === cid); if(!c || CARDS[c.key].punchCard || """)
R("""  if(s.deck.length > MIN_DECK){ const c = pick(s.deck); evRemoveCard(s, c.id); }""".replace('s.deck.length > MIN_DECK','c3DeckLen(s) > MIN_DECK'), """  if(c3DeckLen(s) > MIN_DECK){ const c = pick(s.deck.filter(x => !CARDS[x.key].punchCard)); evRemoveCard(s, c.id); }""")
R("""      if(!p || p.removed || !c || h.gold < removeCost(h) || c3DeckLen(h) <= MIN_DECK) return;""", """      if(!p || p.removed || !c || CARDS[c.key].punchCard || h.gold < removeCost(h) || c3DeckLen(h) <= MIN_DECK) return;""")
# 30.11. abends: weniger Schwebetexte – Status-Namen beim Auftragen (Symbol hüpft schon), siehe auch c3FloatMute
R("""  else floatText(u, (key === 'strength' ? `+${n} ` : '') + (STATUS_LABEL[key] || ({witching:'Witching Hour', overgrown:'Overgrown'})[key] || key[0].toUpperCase() + key.slice(1)), STATUS_CLS[key] || 'status-f');""",
  """  /* kein Schwebetext mehr: das Status-Symbol erscheint/hüpft selbst */""")
R("""else floatText(t, `Aegis −${ab}`, 'blk'); updateUnit(t);""", """updateUnit(t);""")
# 30.11. abends: Buddy-Gacha-Klänge (leise): Tick pro Seltenheit (höher je seltener), Treffer = kurzer Glanz-Akkord
R("""    shine(c, g, t){                                       // Glanz über seltener Karte""", """    gtick(c, g, t, o = {}){                               // Buddy-Gacha: eine Seltenheit leuchtet auf
      const p = (o && o.p) || 0, f = [660, 740, 830, 990, 1180][p] || 660, og = decayEnv(c, t, 0.002, 0.06, o && o.last ? 0.11 : 0.07);
      osc(c, 'triangle', f, t, t + 0.12).connect(og); og.connect(g.sfx);
    },
    ghit(c, g, t, o = {}){                                // Buddy-Gacha: Treffer
      const p = (o && o.p) || 0, base = 72 + p * 2;
      [0, 4, 7, 12].forEach((m, i) => { const tt = t + i * 0.045, og = decayEnv(c, tt, 0.004, 0.07, 0.8); osc(c, 'sine', hz(base + m), tt, tt + 0.9).connect(og); og.connect(g.sfx); og.connect(g.sfxRev); });
    },
    shine(c, g, t){                                       // Glanz über seltener Karte""")
# 30.11. abends: Auto-Leave nicht während der Buddy-Gacha-Animation (Knopf ist dabei gesperrt → wurde als „nichts mehr zu tun“ gewertet)
R("""    if(!S.runActive || busy() || PREVIEW || FASTFWD || menuOpen() ||""", """    if(!S.runActive || busy() || PREVIEW || FASTFWD || menuOpen() || (typeof evUi !== 'undefined' && evUi.animating) ||""")

# 30.11. abends: Phasenwechsel ohne Banner-Text (Zoom-Animation zeigt es), eigener Ketten-Klang
R("""    await banner(`Phase ${e.phase}: ${ph.name}`, ph.desc, 1900);""", """    /* kein Phasen-Banner mehr: Kettenbruch + Zoom zeigen den Wechsel */""")
R("""    gtick(c, g, t, o = {}){""", """    chainbrk(c, g, t){                                    // Boss-Kette reißt: Metall-Schnappen, Glieder klirren, Schloss fällt dumpf, tiefer Nachhall
      { const n = noiseSrc(c, t, t + 0.07), x = bp(c, 2000, 1.4), e = decayEnv(c, t, 0.001, 0.09, 0.06); n.connect(x); x.connect(e); e.connect(g.sfx); }
      [0, 0.06, 0.15, 0.27].forEach((d, i) => { const tt = t + 0.025 + d, f = [610, 540, 680, 500][i]; [1, 1.57].forEach(m => { const og = decayEnv(c, tt, 0.001, (0.045 - i * 0.007) / m, 0.16); osc(c, 'triangle', f * m, tt, tt + 0.22).connect(og); og.connect(g.sfx); og.connect(g.sfxRev); }); });
      { const tt = t + 0.42, o = osc(c, 'sine', 140, tt, tt + 0.32), og = decayEnv(c, tt, 0.003, 0.11, 0.24); o.frequency.exponentialRampToValueAtTime(68, tt + 0.22); o.connect(og); og.connect(g.sfx);
        const n = noiseSrc(c, tt, tt + 0.05), x = bp(c, 900, 1.5), ng = decayEnv(c, tt, 0.001, 0.05, 0.05); n.connect(x); x.connect(ng); ng.connect(g.sfx); }
      { const o = osc(c, 'sine', 64, t + 0.04, t + 1.4), og = decayEnv(c, t + 0.04, 0.08, 0.13, 1.1); o.frequency.exponentialRampToValueAtTime(42, t + 1.25); o.connect(og); og.connect(g.sfx); }
    },
    gtick(c, g, t, o = {}){""")
R("""  const SFX_LEN = {""", """  const SFX_LEN = {chainbrk:1.4, """)
# 30.11. abends: Retain-Edelstein (nur Rare, jede Karte): Karte bekommt Retain und bleibt in der Hand
R("""  foilgem:    {name:'Foil',""", """  retaingem:  {name:'Retain',        minTier:3, maxTier:3, noFleet:true, color:'#6a9ad8', adj:'Steady', fx:()=>`Card gains Retain (stays in your hand at the end of the turn)`},
  foilgem:    {name:'Foil',""")
R("""      case 'haste':      s.initiate = true; break;                  // Haste: startet immer in der Starthand""", """      case 'haste':      s.initiate = true; break;                  // Haste: startet immer in der Starthand
      case 'retaingem':  s.ax = {...(s.ax || {}), retain:1}; break;   // Retain-Gem""")
R("""  if(g.type === 'foilgem' && isFoil(c)) return 'Already Foil';""", """  if(g.type === 'foilgem' && isFoil(c)) return 'Already Foil';
  if(g.type === 'retaingem' && ((d.ax && d.ax.retain) || (c.upgraded && d.up && d.up.ax && d.up.ax.retain) || c.gems.some(x => x.type === 'retaingem'))) return 'Already has Retain';""")
# 30.11. abends: Schadensvorschau bei Boss-Ketten – Schaden ist gekappt (Wrapper wirkt auch in der Vorschau); erreicht der Treffer die Kette: zerbrochenes Schloss statt Schwert
R("""    const before = new Map(S.enemies.map(e => [e.id, {hp:e.hp, block:e.block || 0}]));""", """    const before = new Map(S.enemies.map(e => [e.id, {hp:e.hp, block:e.block || 0, cap:typeof c3BossCapHp === 'function' ? c3BossCapHp(e) : null}]));""")
R("""      out[e.id] = {hp:Math.max(0, b.hp - Math.max(0, e.hp)), block:e._pvBlk || 0, dead:!!e.dead || e.hp <= 0, redirect:target && targetId && target.id !== targetId}; }""",
  """      out[e.id] = {hp:Math.max(0, b.hp - Math.max(0, e.hp)), block:e._pvBlk || 0, dead:!!e.dead || e.hp <= 0, redirect:target && targetId && target.id !== targetId, chain:b.cap != null && e.hp <= b.cap}; }""")
R("""    x.min = Math.min(x.min, r.hp); x.max = Math.max(x.max, r.hp); x.blk = Math.max(x.blk, r.block); x.dead += r.dead ? 1 : 0; x.n++; };""",
  """    x.min = Math.min(x.min, r.hp); x.max = Math.max(x.max, r.hp); x.blk = Math.max(x.blk, r.block); x.dead += r.dead ? 1 : 0; x.n++; if(r.chain) x.chain = true; };""")
R("""    el.innerHTML = kind === 'broken'
      ? `<span class="ib">${INC_ICON.broken}<b>${x.blk}</b></span><span class="ir">${INC_ICON.hit}<b>${rng(x.min, x.max)}</b>${skull}</span>`
      : kind === 'safe' ? INC_ICON.safe + `<b>${x.blk}</b>` : INC_ICON.hit + `<b>${rng(x.min, x.max)}</b>${skull}`;""",
  """    const HI = x.chain ? INC_ICON.chainbrk : INC_ICON.hit; if(x.chain){ el.classList.add('chainprev'); el.dataset.tip = 'Reaches the next chain – the boss cannot drop below it with this hit'; }
    el.innerHTML = kind === 'broken'
      ? `<span class="ib">${INC_ICON.broken}<b>${x.blk}</b></span><span class="ir">${HI}<b>${rng(x.min, x.max)}</b>${skull}</span>`
      : kind === 'safe' ? INC_ICON.safe + `<b>${x.blk}</b>` : HI + `<b>${rng(x.min, x.max)}</b>${skull}`;""")
R("""const INC_ICON = {""", """const INC_ICON = {
  chainbrk:`<svg width="18" height="18" viewBox="0 0 24 24"><path d="M7.4 11 V7.4 a4.6 4.6 0 0 1 9 -1.4" fill="none" stroke="#12051c" stroke-width="3.6" stroke-linecap="round"/><path d="M7.4 11 V7.4 a4.6 4.6 0 0 1 9 -1.4" fill="none" stroke="#e8c060" stroke-width="2" stroke-linecap="round"/><path d="M4 10.5 H20 V20 Q20 22 18 22 H6 Q4 22 4 20Z" fill="#3a2a4e" stroke="#12051c" stroke-width="1.3"/><path d="M5.2 11.7 H18.8 V19.8 Q18.8 20.8 17.8 20.8 H6.2 Q5.2 20.8 5.2 19.8Z" fill="none" stroke="#e8c060" stroke-width="1.1"/><path d="M12.6 10.5 L11 14 L13.4 16 L11.6 22" fill="none" stroke="#12051c" stroke-width="2.2" stroke-linejoin="round"/><path d="M12.6 10.5 L11 14 L13.4 16 L11.6 22" fill="none" stroke="#d6a8ff" stroke-width="1" stroke-linejoin="round"/></svg>`,""")
# DoT-Vorschau auf der HP-Leiste beachtet die Boss-Ketten (jeder Tick einzeln gekappt, wie im echten Ablauf)
R("""  const burn = Math.min(hp, it1(!u.hero && st.burn && typeof m2BurnTick === 'function' ? m2BurnTick(u) : (st.burn || 0))), pois = Math.min(hp - burn, it1(pRaw)), bleed = Math.min(hp - burn - pois, it1(krDrIn(u, st.bleed || 0)));""",
  """  const bc = (h0, v) => { const c = !u.hero && typeof c3BossCapAt === 'function' ? c3BossCapAt(u, h0) : null; return c != null ? Math.min(v, h0 - c) : v; };   // Boss-Kette: ein Tick nicht unter die nächste Kette
  const burn = bc(hp, Math.min(hp, it1(!u.hero && st.burn && typeof m2BurnTick === 'function' ? m2BurnTick(u) : (st.burn || 0)))), pois = bc(hp - burn, Math.min(hp - burn, it1(pRaw))), bleed = bc(hp - burn - pois, Math.min(hp - burn - pois, it1(krDrIn(u, st.bleed || 0))));""")
# 30.11. abends: Taunt-Zusatzangriff im Intent mit dem normalen roten Angriffssymbol (kein Silberschwert, kein gestrichelter Rahmen)
R("""    parts.push(`<span class="ip atk taunted">${SVG.sword(.62)}${tx}</span>`);
    L.push([SVG.sword(.5), `Taunted: also attacks <b>${tn.name}</b> for <b>${tx}</b> damage`]);""",
  """    parts.push(`<span class="ip atk at-normal${e.status.weak ? ' weakened' : ''}">${ATK_SVG.normal(.95)}${tx}</span>`);
    L.push([ATK_SVG.normal(.5), `Taunted: also attacks <b>${tn.name}</b> for <b>${tx}</b> damage`]);""")
# 30.11. abends: Guardian's Oath – gebundener Verbündeter: halber Schaden an den Thornwarden, Angreifer bekommen dessen Thorns; Vorschau, Status, Schild
R("""  if(x.oath && r && r !== h){ r.kxOath = h.id; if(!PREVIEW){ floatText(r, "Guardian's Oath", 'blk'); try { plOathFx(h, r); } catch(e){} } }""",
  """  if(x.oath && r && r !== h){ r.kxOath = h.id; if(!PREVIEW){ try { plOathFx(h, r); } catch(e){} updateUnit(r); } }""")
R("""if(x.oath) L.push("<b class=\\"buffline\\">Until the end of the fight:</b> choose an ally – whenever it takes damage, the damage is split equally between it and the Thornwarden.");""",
  """if(x.oath) L.push("<b class=\\"buffline\\">Until the end of the fight:</b> protect an ally. You take half the damage it takes, and enemies that hit it take your Thorns.");""")
R("""  ['oathIcon', "Guardian's Oath", 'Damage the chosen ally takes is split equally between it and the Paladin.']);""",
  """  ['oathIcon', "Guardian's Oath", 'The Thornwarden protects an ally until the end of the fight: it takes half the damage the ally takes, and enemies that hit the ally take the Thornwarden\\'s Thorns.']);""")
R("""        if(st.thorns){ try { plThornFx(h, e); } catch(x){} dealDamage(e, plThornDmg(h)); }""",
  """        if(st.thorns){ try { plThornFx(h, e); } catch(x){} dealDamage(e, plThornDmg(h)); }
        { const ow = h.kxOath && S.heroes[h.kxOath];                     // Guardian's Oath: Angreifer des Geschützten bekommt die Thorns des Thornwarden
          if(ow && ow !== h && !ow.dead && ow.status.thorns && e.hp > 0){ try { plThornFx(ow, e); c3OathShieldHit(h); } catch(x){} dealDamage(e, plThornDmg(ow)); } }""")
R("""  let total = 0, g = h.status.guard || 0, pct = m2DrPct(h), bear = m2BearLeft(h); const hitsOut = [];""",
  """  h._incRaw = list.slice();                                                 // Guardian's Oath: Hälfte geht an den Thornwarden (wie plSplit)
  { const ow = h.kxOath && S.heroes[h.kxOath]; if(ow && ow !== h && !ow.dead) for(let i = 0; i < list.length; i++) if(list[i] > 1) list[i] = Math.ceil(list[i] / 2);
    if(!incomingFor._oath) for(const m of living()) if(m !== h && m.kxOath === h.id){ incomingFor._oath = true; try { incomingFor(m); } finally { incomingFor._oath = false; } (m._incRaw || []).forEach(v => { if(v > 1) list.push(Math.floor(v / 2)); }); } }
  let total = 0, g = h.status.guard || 0, pct = m2DrPct(h), bear = m2BearLeft(h); const hitsOut = [];""")
R("""    set('c3day', u.c3day && u.c3day.r === S.round ? u.c3day.n : 0);""",
  """    set('c3day', u.c3day && u.c3day.r === S.round ? u.c3day.n : 0);
    { const ow = u.kxOath && S.heroes[u.kxOath]; set('c3oath', !u.dead && ow && ow !== u && !ow.dead ? 50 : 0); try { c3OathShieldSync(u); } catch(x){} }""")
R("""dealDamage(sp.p, sp.b); try { plOathFx(sp.p, h, true); } catch(e){} }""", """dealDamage(sp.p, sp.b); try { plOathFx(sp.p, h, true); c3OathShieldHit(h); } catch(e){} }""")
# 02.12.: Mindestseltenheit – Wurf unter dem Minimum wird nicht mehr gleichverteilt, sondern fallend gewichtet neu gezogen (Legendary höchstens halb so oft wie Epic)
R("""const SPEC_GEM_CHANCE = 0.2;""",
  """const MINRAR_W = {2:[70, 30], 3:[60, 30, 10], 4:[50, 30, 14, 6], 5:[40, 28, 18, 11, 3]};   // Gewichte ab der Mindeststufe (Legendary <= Epic/2)
function minRarityRoll(minIdx){
  const w = MINRAR_W[RARITY_ORDER.length - minIdx]; if(!w) return RARITY_ORDER[RARITY_ORDER.length - 1];
  let x = rng() * w.reduce((a, b) => a + b, 0);
  for(let i = 0; i < w.length; i++){ x -= w[i]; if(x < 0) return RARITY_ORDER[minIdx + i]; }
  return RARITY_ORDER[minIdx];
}
const SPEC_GEM_CHANCE = 0.2;""")
R("""r = RARITY_ORDER[minIdx + Math.floor(rng() * (RARITY_ORDER.length - minIdx))];""", """r = minRarityRoll(minIdx);""")
# 30.11. abends: Kartenbelohnung – nie dieselbe Karte (auch nicht namensgleich) doppelt; Neu-Würfeln zeigt möglichst andere Karten als vorher
R("""function rewardChoices(heroId, n = 3, minRarity = null, kind = 'card'){   // kind: card | eliteCard | bossCard | 'arena' (Event: alte Chancen)""",
  """function rewardChoices(heroId, n = 3, minRarity = null, kind = 'card', exclude = []){   // kind: card | eliteCard | bossCard | 'arena' (Event: alte Chancen)""")
R("""    const pool = pool0.filter(k => CARDS[k].rarity === r && !picks.includes(k));
    if(pool.length) picks.push(pick(pool));
  }
  return picks;""",
  """    const nm = picks.map(k => CARDS[k].name), late = guard > 150;               // nach vielen Versuchen dürfen vorher gezeigte Karten wieder kommen
    const pool = pool0.filter(k => CARDS[k].rarity === r && !picks.includes(k) && !nm.includes(CARDS[k].name) && (late || !exclude.includes(k)));
    if(pool.length) picks.push(pick(pool));
  }
  return picks;""")
R("""h.rerolls--; p.cards = rewardChoices(h.id, 3, p.cardMin || null, p.cardKind || 'card');""",
  """h.rerolls--; p.cards = rewardChoices(h.id, 3, p.cardMin || null, p.cardKind || 'card', p.cards || []);""")
R("""  if(kind === 'bossCard'){ const leg = pool0.filter(k => CARDS[k].rarity === 'legendary'); if(leg.length) picks.push(pick(leg)); }""",
  """  if(kind === 'bossCard'){ const leg = pool0.filter(k => CARDS[k].rarity === 'legendary'), leg2 = leg.filter(k => !exclude.includes(k)); if(leg.length) picks.push(pick(leg2.length ? leg2 : leg)); }""")
# 30.11. abends: Debuff-Edelsteine auf Karten mit Schadens-Bonus ohne eigenen Angriff („Träger“): der Schaden, den die Karte erzeugt, trägt den Effekt
R("""    floatText(h, 'The Hour of Awakening!', 'crit-f'); S.actor = h;""", """    floatText(h, 'The Hour of Awakening!', 'crit-f'); S.actor = h; S._c3cc = c3CrGet(h, 'hourAwake');""")
R("""      if(!e.dead && e.status.dream && h.status.sleepingeyes) addDream(e, 1);
    }
    S.actor = null;""", """      if(!e.dead && e.status.dream && h.status.sleepingeyes) addDream(e, 1);
    }
    S.actor = null; S._c3cc = null;""")
R("""    if(h.status.spWolf && alive().length){ const e = pick(alive()); floatText(h, 'Spirit Wolf!', 'crit-f'); dealDamage(e, h.status.spWolf); if(e.hp <= 0) killEnemy(e); }""",
  """    if(h.status.spWolf && alive().length){ const e = pick(alive()); floatText(h, 'Spirit Wolf!', 'crit-f'); c3CrRun(c3CrGet(h, 'spWolf'), () => dealDamage(e, h.status.spWolf)); if(e.hp <= 0) killEnemy(e); }""")
R("""  if(d.spirit && h.status.spWolf && alive().length){ const e = pick(alive()); floatText(h, 'Spirit Wolf!', 'crit-f'); dealDamage(e, h.status.spWolf); if(e.hp <= 0) killEnemy(e); await sleep(200); }""",
  """  if(d.spirit && h.status.spWolf && alive().length){ const e = pick(alive()); floatText(h, 'Spirit Wolf!', 'crit-f'); c3CrRun(c3CrGet(h, 'spWolf'), () => dealDamage(e, h.status.spWolf)); if(e.hp <= 0) killEnemy(e); await sleep(200); }""")
R("""  if(x.dmDelayDmg){ (h.dmDelayed = h.dmDelayed || []).push({dmg:x.dmDelayDmg, hits:x.dmDelayHits || 1, opt:S.playOpt || 'plunder'});""",
  """  if(x.dmDelayDmg){ (h.dmDelayed = h.dmDelayed || []).push({dmg:x.dmDelayDmg, hits:x.dmDelayHits || 1, opt:S.playOpt || 'plunder', carry:s.carry || null});""")
R("""  const pa = S.actor; S.actor = h; const plundered = new Set();""", """  const pa = S.actor; S.actor = h; const plundered = new Set(); const ccPrev = S._c3cc; S._c3cc = c3CrAdd(c3CrAdd(null, ccPrev), q.carry);""")
R("""  S.actor = pa; if(!PREVIEW) refreshUI();""", """  S.actor = pa; S._c3cc = ccPrev; if(!PREVIEW) refreshUI();""")
# Kartentext + Einsetzen + Werte
# 22.12.: Gegner-Absicht zeigt je Debuff dessen eigenes Symbol statt des allgemeinen Debuff-Zeichens (Test tests/intent_debuff_t.py)
R("""    parts.push(`<span class="ip deb">${SVG.debuffIcon}</span>`);""", """    for(const [k, ic] of [['poison', 'poisonIcon'], ['burn', 'burnIcon'], ['weak', 'weakIcon'], ['brittle', 'brittleIcon'], ['vulnerable', 'vulnIcon'], ['hex', 'hexIcon']]) if(it[k]) parts.push(`<span class="ip deb">${SVG[ic] || SVG.debuffIcon}</span>`);""")
R("""function canSocket(c, g){""", """function canSocket(c, g){ const r0 = canSocket0(c, g); if(r0 && /^(Attacks only|No .* on this card)$/.test(r0) && c3CarryOk(c, g)) return ''; return r0; }
function canSocket0(c, g){""")
R("""  if(d.type === 'buff' && !c.tmp) L.push('<b class="vanishkw">Vanish</b>');""", """  if(s.carry) try { L.push(c3CarryLine(s).replace(/(\\d+(?:–\\d+)?)/g, '<b>$1</b>')); } catch(e){}
  if(d.type === 'buff' && !c.tmp) L.push('<b class="vanishkw">Vanish</b>');""")
# 30.11. abends: Arena-Event ist eine Abstimmung (alle Spieler wählen Easy/Medium/Hard/Leave; Gleichstand: vorsichtigere Wahl), statt Host-Entscheidung
R("""    btns = `<div class="evx-fights">${fights.map(f => `<button class="evx-fight" data-op="${f[0]}" ${dec ? '' : 'disabled'}><div class="door-ic">${f[1]}</div><b>${f[2]}</b><span>${f[3]}<br><em>${f[4]}</em></span></button>`).join('')}</div>${leaveBtn}`;
    note = hostNote;""",
  """    const AV = ev.avotes || {}, mySl = myRole(), pips = id => Object.keys(AV).filter(sl => AV[sl] === id).map(ev2Pip).join(''), multi = playerSlots().length > 1;
    btns = `<div class="evx-fights">${fights.map(f => `<button class="evx-fight${AV[mySl] === f[0] ? ' mine' : ''}" data-op="${f[0]}"><div class="ev2-top">${pips(f[0])}</div><div class="door-ic">${f[1]}</div><b>${f[2]}</b><span>${f[3]}<br><em>${f[4]}</em></span></button>`).join('')}</div><button class="evx-btn evx-avote${AV[mySl] === 'leave' ? ' mine' : ''}" data-op="leave">Leave<span class="ev2-bpips">${pips('leave')}</span></button>`;
    note = ev.tieWin ? `<div class="ev2-tiebanner"><span>Tie!</span> <b>${({easy:'Easy', medium:'Medium', hard:'Hard', leave:'Leave'})[ev.tieWin]}</b> wins <small>the more careful option</small></div>`
      : multi ? `<p class="evx-note">Vote together – ${playerSlots().filter(sl => AV[sl]).length}/${playerSlots().length} voted. On a tie, the more careful option wins.</p>` : '';""")
R("""  ui.querySelectorAll('.evx-fight').forEach(b => b.onclick = () => { if(dec) dispatch({t:'ev', op:'arena', tier:b.dataset.op}); });""",
  """  ui.querySelectorAll('.evx-fight, .evx-avote').forEach(b => b.onclick = () => { if(ev.tieWin) return; const m = me(); if(m) dispatch({t:'ev', op:'arena', h:m, tier:b.dataset.op}); });
  ui.classList.remove('ev2-tieing'); if(t === 'arena' && ev.tieWin){ ui.classList.add('ev2-tieing'); ui.querySelectorAll('.evx-fight, .evx-avote').forEach(b => b.classList.add(b.dataset.op === ev.tieWin ? 'ev2-tiewin' : 'ev2-tielose')); }""")
R("""  if(a.op === 'arena' && ev.type === 'arena'){
    S.arena = a.tier;""",
  """  if(a.op === 'arena' && ev.type === 'arena'){
    if(ev.resolving || !['easy', 'medium', 'hard', 'leave'].includes(a.tier)) return;
    if(a.h && S.roles[a.h]) (ev.avotes = ev.avotes || {})[S.roles[a.h]] = a.tier; else ev.avotes = Object.fromEntries(playerSlots().map(sl => [sl, a.tier]));
    const slots = playerSlots(); if(!slots.every(sl => ev.avotes[sl])) return;
    const cnt = {}; slots.forEach(sl => cnt[ev.avotes[sl]] = (cnt[ev.avotes[sl]] || 0) + 1);
    const top = Math.max(...Object.values(cnt)), best = ['leave', 'easy', 'medium', 'hard'].filter(k => cnt[k] === top), win = best[0];
    if(best.length > 1 && !PREVIEW && !FASTFWD){ ev.resolving = true; ev.tieWin = win; try { if(roomScreen.classList.contains('show')) showEvent(); } catch(e){} try { AUDIO.sfx('ghit', {p:1}); } catch(e){}
      await new Promise(r => setTimeout(r, 1900)); delete ev.tieWin; }
    ev.avotes = {}; ev.resolving = false;
    if(win === 'leave') return enterMap();
    a = {...a, tier:win};
    S.arena = a.tier;""")
# 30.11. abends: Dornenschaden zählt in den Stats (für den Helden mit den Dornen, eigene Zeile „Thorns“)
R("""const w = S.dotTick ? 'dot' : 'direct';""", """const w = S.dotTick ? 'dot' : S._thornDmg ? 'thorns' : 'direct';""")
R("""  const st = h.status;
  if(st.thorns) dealDamage(e, st.thorns);""", """  const st = h.status;
  if(st.thorns) c3ThornDmg(h, e, st.thorns);""")
R("""        if(st.thorns){ try { plThornFx(h, e); } catch(x){} dealDamage(e, plThornDmg(h)); }""", """        if(st.thorns){ try { plThornFx(h, e); } catch(x){} c3ThornDmg(h, e, plThornDmg(h)); }""")
R("""c3OathShieldHit(h); } catch(x){} dealDamage(e, plThornDmg(ow)); } }""", """c3OathShieldHit(h); } catch(x){} c3ThornDmg(ow, e, plThornDmg(ow)); } }""")
R("""      <div class="kw"><span class="kwi">${SVG.poisonIcon || ''}</span><div><b>Indirect (Poison, Burn) <span class="stx">${(det && det.dot) || 0}</span></b></div></div>`;""",
  """      ${(det && det.dot) ? `<div class="kw"><span class="kwi">${SVG.poisonIcon || ''}</span><div><b>Indirect (Poison, Burn, …) <span class="stx">${det.dot}</span></b></div></div>` : ''}
      ${(det && det.thorns) ? `<div class="kw"><span class="kwi">${SVG.thornsIcon || ''}</span><div><b>Thorns <span class="stx">${det.thorns}</span></b></div></div>` : ''}`;   // nur anzeigen, wenn der Held solchen Schaden gemacht hat (Nutzerwunsch 01.12.)""")
# 30.11. abends: Vanish/Banish-Karte, die selbst Karten zieht, wurde durch das Mischen der Ablage wieder gezogen – geht jetzt nicht mehr in die Ablage
# 01.12.: verallgemeinert – jede gespielte Karte ist „in der Schwebe“ (nicht Hand/Zug-/Ablagestapel), bis alle Effekte durch sind, Rest in c30/discard.js
R("""  h.hand.splice(i, 1); h.discard.push(c);""", """  h.hand.splice(i, 1); c3LimboIn(h, c);   // erst nach allen Effekten in die Ablage (sonst zieht „Draw“ bei leerem Stapel die Karte selbst wieder)""")
R("""  if(s.exhaust){ h.discard = h.discard.filter(x => x !== c); (h.vanished = h.vanished || []).push(c);""",
  """  if(s.exhaust || s.banish) c3LimboOut(h, c);
  if(s.exhaust){ h.discard = h.discard.filter(x => x !== c); h.draw = h.draw.filter(x => x !== c); h.hand = h.hand.filter(x => x !== c); (h.vanished = h.vanished || []).filter(x => x === c).length || (h.vanished = h.vanished || []).push(c);""")
# 30.11. abends: Buffs mehrfach spielen – Sonderregeln je Buff
R("""h.status.thorns = Math.ceil(h.status.thorns * (h.status.enduring >= 2 ? .75 : .5));""", """h.status.thorns = Math.ceil(h.status.thorns * c3EndKeep(h));""")
R("""s.exhaust = true; if(s.dmg) s.dmg = Math.round(s.dmg * (1 + 0.005 * (eh.corruption || 0)));""", """s.exhaust = true; if(s.dmg) s.dmg = Math.round(s.dmg * (1 + 0.02 * Math.floor((eh.corruption || 0) / 4) * bcp(eh, 'forbidden')));""")   # 21.12.: ganzzahlig, +2% je 4 Corruption (vorher 0,5% je Corruption)
R("""(h.spec === 'deadeye' ? (t.status.mark || 0) >= 20 : t === rearmost()))){ amount *= 2;""", """(h.spec === 'deadeye' ? (t.status.mark || 0) >= 20 : t === rearmost()))){ amount = Math.round(amount * (2 + (h.status.critBuff ? 0.5 * (bcp(h, 'critBuff') - 1) : 0)));""")
R("""m2SetSpirit(h, v); if(p.from === 'avatar' && (h.status.avatarWild || 0) >= 2) m2SpiritFx(h, v, 1); }""", """m2SetSpirit(h, v); if(p.from === 'avatar' && c3AvWildN(h) > 0) m2SpiritFx(h, v, c3AvWildN(h)); }""")
R("""  loseHP(e, Math.round(e.maxHp * (e.boss ? NIGHTMARE_BOSS_PCT : NIGHTMARE_PCT) * (dreamEaterOn() ? 2 : 1) * (e.nmBoost || 1)), 'crit-f');""",
  """  loseHP(e, Math.round(e.maxHp * (e.boss ? NIGHTMARE_BOSS_PCT : NIGHTMARE_PCT) * c3DEMult() * (e.nmBoost || 1)), 'crit-f');""")
R("""  h.sgMel = poly ? [...act, opt].slice(-2) : [opt];""", """  h.sgMel = poly ? [...act, opt].slice(-(1 + c3Cps(h, 'sgPoly'))) : [opt];""")
R("""  const carry = h.status.sgMagnum ? (h.status.sgMagnum >= 2 ? h.energy : Math.min(5, h.energy)) : 0;""", """  const carry = h.status.sgMagnum ? Math.min(c3MagCarry(h), h.energy) : 0;""")
R("""const sgNeed = h => h.status.sgPlatinum ? 7 : 10;""", """const sgNeed = h => h.status.sgPlatinum ? Math.max(4, 10 - 3 * c3Cps(h, 'sgPlatinum')) : 10;""")
R("""function sgStarPer(h){ return h.status && h.status.sgStagePres ? 2 : 3; }""", """function sgStarPer(h){ return h.status && h.status.sgStagePres ? Math.max(1, 4 - c3Cps(h, 'sgStagePres')) : 4; }   /* Nutzer 05.12.: 1 Cheer mehr pro +1 Schaden */""")
R("""  const max = by && by.status && by.status.sgPrism ? 2 : 1;""", """  const max = by && by.status && by.status.sgPrism ? 1 + c3Cps(by, 'sgPrism') : 1;""")
R("""  return Math.max(1, n - (h.status.sgSuperstar ? 1 : 0));""", """  return Math.max(1, n - (h.status.sgSuperstar ? c3Cps(h, 'sgSuperstar') : 0));""")
R("""    if(t.status.sgShowGo) sgIdolCheer(t, c3fx(t, 'sgShowGo') ? 2 : 1);""", """    if(t.status.sgShowGo) sgIdolCheer(t, (c3fx(t, 'sgShowGo') ? 2 : 1) * c3Cps(t, 'sgShowGo'));""")
R("""  if(t.spec === 'popidol' && t.status.sgLegends && !t.sgLegUsed){ t.sgLegUsed = true; t.hp = c3fx(t, 'sgLegends') ? Math.min(t.maxHp, 10) : 1; const up = t.status.sgLegends >= 2; delete t.status.sgLegends;""",
  """  if(t.spec === 'popidol' && t.status.sgLegends){ t.sgLegUsed = true; t.hp = c3fx(t, 'sgLegends') ? Math.min(t.maxHp, 10) : 1; const up = c3LegUse(t);""")
R("""const sgIdolMax = h => h.status && h.status.sgChart ? 30 : 20;""", """const sgIdolMax = h => h.status && h.status.sgChart ? 20 + 10 * c3Cps(h, 'sgChart') : 20;""")
R("""(!now && h.status.c3apex && servantsOf(h).length === 1 ? (c3fx(h, 'c3apex') ? 2 : 1) : 0);""", """(!now && h.status.c3apex && servantsOf(h).length === 1 ? (c3fx(h, 'c3apex') ? 2 : 1) * c3Cps(h, 'c3apex') : 0);""")
R("""        if(half.has(t)) amount = Math.max(1, Math.round(amount * .5));""", """        if(half.has(t)) amount = Math.max(1, Math.round(amount * Math.min(1, .5 * c3Cps(h, 'koSplash'))));""")
R("""  if(h.status.koDown) delete h.status.koDown;""", """  if(h.status.koDown){ h.status.koDown--; if(h.status.koDown <= 0) delete h.status.koDown; }""")
R("""  if(src === 'hit'){ if(h.status.koTricked){ n *= 2; if(h.status.koTricked >= 2) applyStatus(h, 'power', 1); }""",
  """  if(src === 'hit'){ if(h.status.koTricked){ const L = (h.bcl && h.bcl.koTricked) || [{n:h.status.koTricked}]; n *= 1 + L.length; const up = L.filter(c => (c.n || 1) >= 2).length; if(up) applyStatus(h, 'power', up); }""")
R("""for(const e of alive().slice()) svHit(h, sv, e, sp); }""", """c3CrRun(c3CrGet(h, 'heartabyss'), () => { for(const e of alive().slice()) svHit(h, sv, e, sp); }); }""")
R("""if(sv.key === 'spawn' && h.status.heartabyss && alive().length){ const sp = Math.floor(dmg / 2);""", """if(sv.key === 'spawn' && h.status.heartabyss && alive().length){ const sp = Math.floor(dmg * .5 * c3Cps(h, 'heartabyss'));""")
R("""  return h.status.riches ? Math.min(h.status.riches, Math.floor(g / 25)) : Math.min(10, Math.floor(g / 50)); };""", """  return h.status.riches ? Math.min(h.status.riches, Math.floor(g / 25) * Math.max(1, ((h.bcl && h.bcl.riches) || []).length)) : Math.min(10, Math.floor(g / 50)); };""")
R("""const c = bcpi(h, 'endlessfury');""", """const c = Math.max(1, ((h.bcl && h.bcl.endlessfury) || []).length);""")
R("""${bc ? ` Played ${bc}× – effect ×${bc}.` : ''}""", """${bc ? (BUFF_LEVEL_KEYS[k] ? ` Played ${bc}×.` : ` Played ${bc}× – values added up.`) : ''}""")
R("""function krDrIn(t, amount){ return t.hero && t.status.ironless && amount > 0 ? Math.round(amount * (1 - t.status.ironless / 100)) : amount; }""",
  """function krDrIn(t, amount){ return t.hero && t.status.ironless && amount > 0 ? Math.round(amount * (1 - Math.min(75, t.status.ironless) / 100)) : amount; }   // Ironless mehrfach: höchstens 75 %""")
# 30.11. abends: Buffs mit eigenem Schaden tragen Debuff-Edelsteine (Embrace the Void, Haters)
R("""    for(const e of alive().slice()){ dealDamage(e, h.status.voidembrace); if(e.hp <= 0) killEnemy(e); }""",
  """    for(const e of alive().slice()){ c3CrRun(c3CrGet(h, 'voidembrace'), () => dealDamage(e, h.status.voidembrace)); if(e.hp <= 0) killEnemy(e); }""")
R("""const e = alive().length ? pick(alive()) : null; if(e) sgStrike(h, e, n); } } }""", """const e = alive().length ? pick(alive()) : null; if(e) c3CrRun(c3CrGet(h, 'sgHaters'), () => sgStrike(h, e, n)); } } }""")
# 30.11. abends: Counter Punch zielt auf meiste HP (Rest in c30/ko.js)
R("""to the enemy that dealt you the most damage""", """to the enemy with the most HP""")
# Lagerfeuer: Mitspieler, die noch wählen, zeigen „choosing…“
R("""<span class="cpx-done">✓ ${st}</span>` : ''}""", """<span class="cpx-done">✓ ${st}</span>` : (!cur && p.kind === 'camp' && !p.ready && !p.campDone ? '<span class="cpx-busy">choosing<i>.</i><i>.</i><i>.</i></span>' : '')}""")
# Lich King: keine Back Attacks mehr, stattdessen Splash + Fläche
R("""    desc:'Curses your decks with Hex and strikes the weakest link.',
    ai:e => [{hex:2, block:9, name:'Curse of Ages'}, {atk:'back', dmg:15, name:'Soul Spear'}, {atk:'aoe', dmg:7, weak:1, name:'Frost Nova'}][(e.turn - 1) % 3]},""",
"""    desc:'Curses your decks with Hex and blasts your whole line with death magic.',
    ai:e => [{hex:2, block:9, name:'Curse of Ages'}, {atk:'splash', dmg:11, name:'Soul Burst'}, {atk:'aoe', dmg:7, weak:1, name:'Frost Nova'}][(e.turn - 1) % 3]},""")
# Hollow King (Malgrath): +15 % Schaden und Block
R("""  if(it.dmg) it.dmg = Math.max(1, Math.round(it.dmg * e.mult * MV));
  if(it.block) it.block = Math.max(1, Math.round(it.block * e.mult * MV));""",
"""  const MVk = e.key === 'boss' ? 1.15 : 1;                            // Malgrath, the Hollow King: +15 % Schaden und Block
  if(it.dmg) it.dmg = Math.max(1, Math.round(it.dmg * e.mult * MV * MVk));
  if(it.block) it.block = Math.max(1, Math.round(it.block * e.mult * MV * MVk));""")
R("""  if(it.dmg) it.dmg = Math.max(1, Math.round(it.dmg * e.mult * MV * MVk));""", """  if(it.dmg) it.dmg = Math.max(1, Math.round(it.dmg * e.mult * MV * MVk * easyF()));""")
R("""* mult * ENEMY_HP_MULT * partyHpMult()));
  return {id:'e' + uid++""", """* mult * ENEMY_HP_MULT * partyHpMult() * easyF()));
  return {id:'e' + uid++""")
R("""const v = min === Infinity ? 0 : Math.max(1, Math.round(min * e.mult));""", """const v = min === Infinity ? 0 : Math.max(1, Math.round(min * e.mult * easyF()));""")
# Mehrtreffer: stirbt das Ziel, gehen die restlichen Treffer auf den nächsten Gegner (dahinter, sonst davor)
R("""            : pre ? (pre[k] && !pre[k].dead ? pre[k] : pick(AL)) : (enemyTarget && !enemyTarget.dead ? enemyTarget : pick(AL));""",
"""            : pre ? (pre[k] && !pre[k].dead ? pre[k] : c3NextTgt(pre[k], AL)) : (enemyTarget && !enemyTarget.dead ? enemyTarget : (enemyTarget = c3NextTgt(enemyTarget, AL)));""")
R("""    if(enemyTarget && enemyTarget.dead) enemyTarget = alive().length ? pick(alive()) : null;
    if(s.block){ gainBlock(recipient, s.block, true); await sleep(150); }""",
"""    if(enemyTarget && enemyTarget.dead) enemyTarget = alive().length ? c3NextTgt(enemyTarget, alive()) : null;
    if(s.block){ gainBlock(recipient, s.block, true); await sleep(150); }""")
# Mirage Djinn: tödlicher (greift jede Runde an)
R("""    ai:e => e.status.intangible ? [{atk:'back', dmg:13, name:'Mirage Strike'}, {atk:'aoe', dmg:7, name:'Sand Blast'}][(e.pAtk = (e.pAtk || 0) + 1) % 2] : {weak:1, brittle:1, block:8, name:'Sandstorm Curse'}},""",
"""    ai:e => e.status.intangible ? [{atk:'back', dmg:18, name:'Mirage Strike'}, {atk:'aoe', dmg:6, hits:2, name:'Sand Blast'}][(e.pAtk = (e.pAtk || 0) + 1) % 2] : {atk:'splash', dmg:10, weak:1, brittle:1, block:6, name:'Sandstorm Curse'}},""")
# The Sleeping One: 2× 10 auf ALLE (statt 1× 20)
R("""  sleeper:  {name:'The Sleeping One', depth:10, atk:20, upAtk:25, aoe:true, text:'At the end of your turn: hits ALL enemies for {a}.'},""",
"""  sleeper:  {name:'The Sleeping One', depth:10, atk:10, upAtk:13, aoe:true, hits:2, text:'At the end of your turn: hits ALL enemies twice for {a}.'},""")
R("""      if(d.aoe) for(const e of alive().slice()) svHit(h, sv, e, dmg);""",
"""      if(d.aoe) for(let q = 0; q < (d.hits || 1) && alive().length; q++){ for(const e of alive().slice()) svHit(h, sv, e, dmg); if(q + 1 < (d.hits || 1)) await sleep(200); }""")
R("""buff:{key:'awakening', n:20}, buffText:'At 20 Depth: spend it all and summon The Sleeping One (20 damage) for free.', buffTextUp:'At 20 Depth: spend it all and summon The Sleeping One (<b class="up">25</b> damage) for free.', up:{buffN:5}, upText:'The Sleeping One deals 25 damage'},""",
"""buff:{key:'awakening', n:10}, buffText:'At 20 Depth: spend it all and summon The Sleeping One (2× 10 damage to ALL) for free.', buffTextUp:'At 20 Depth: spend it all and summon The Sleeping One (2× <b class="up">13</b> damage to ALL) for free.', up:{buffN:3}, upText:'The Sleeping One deals 2× 13 damage'},""")
R("""summon:'sleeper', up:{summonUp:true}, upText:'The Sleeping One deals 25 damage'},""", """summon:'sleeper', up:{summonUp:true}, upText:'The Sleeping One deals 2× 13 damage'},""")
R("""The Sleeping One appears for free (${n} damage to ALL enemies at the end of his turn).""", """The Sleeping One appears for free (2× ${n} damage to ALL enemies at the end of his turn).""")
# Golem-Verbündeter: als Ziel für Block-/Heilkarten wählbar
R("""  if(DRAG.kind === 'hero') return living().find(t => t.el === uEl) || null;""",
"""  if(DRAG.kind === 'hero') return [...living(), allyGolem()].filter(Boolean).find(t => t.el === uEl) || null;""")
R("""    kind: needsTarget(st) ? 'enemy' : (heroTargetable(d) && living().length > 1) ? 'hero' : 'none'});""",
"""    kind: needsTarget(st) ? 'enemy' : (heroTargetable(d) && living().length + (allyGolem() ? 1 : 0) > 1) ? 'hero' : 'none'});""")
R("""  if(heroTargetable(d) && living().length > 1){ S.selected = S.selected === i ? null : i; S.selKind = S.selected === null ? null : 'hero'; return renderHand(); }""",
"""  if(heroTargetable(d) && living().length + (allyGolem() ? 1 : 0) > 1){ S.selected = S.selected === i ? null : i; S.selKind = S.selected === null ? null : 'hero'; return renderHand(); }""")
R("""  const heroT = !targeted && heroTargetable(d) && living().length > 1, healT = {}; let heal0 = null;""",
"""  const heroT = !targeted && heroTargetable(d) && living().length + (allyGolem() ? 1 : 0) > 1, healT = {}; let heal0 = null;""")
R("""    else if(heroT){ for(const u of living()){""", """    else if(heroT){ for(const u of [...living(), allyGolem()].filter(Boolean)){""")
# Golem behält Block bis nach dem Gegnerzug (verfällt wie bei Helden zu Rundenbeginn)
R("""  g.block = 0; g.status.taunt = 1;
  const t = tauntEnemy() || alive()[0];""", """  g.status.taunt = 1;
  const t = tauntEnemy() || alive()[0];""")
R("""  heroList().forEach(h => {
    plCounter(h);
    h.block = 0;""", """  { const g = allyGolem(); if(g){ g.block = 0; updateUnit(g); } }   // Golem-Verbündeter: Block verfällt wie bei Helden
  heroList().forEach(h => {
    plCounter(h);
    h.block = 0;""")
# Templar-Werte (30.11. spät): Celestial Fortress Dornen 5 → 3 (Upgrade 7 → 5)
R("""    if(u.status.celFort) applyStatus(u, 'thorns', bcpm(u, 'celFort', (u.status.celFort >= 2 ? 7 : 5)));""",
"""    if(u.status.celFort) applyStatus(u, 'thorns', bcpm(u, 'celFort', (u.status.celFort >= 2 ? 5 : 3)));""")
R("""Whenever you gain Block, gain 5 Thorns.', buffTextUp:'Whenever you Taunt, ALL heroes gain <b class="up">15</b> Block. Whenever you gain Block, gain <b class="up">7</b> Thorns.',""",
"""Whenever you gain Block, gain 3 Thorns.', buffTextUp:'Whenever you Taunt, ALL heroes gain <b class="up">15</b> Block. Whenever you gain Block, gain <b class="up">5</b> Thorns.',""")
R("""gaining Block gives ${n >= 2 ? 7 : 5} Thorns.`},""", """gaining Block gives ${n >= 2 ? 5 : 3} Thorns.`},""")
# Eternal Cycle: Spiritkarte wird wirklich gespielt (mit allen Buffs/Passiven)
R("""  if(x.cycle && M.spirit) await m2SpiritFx(h, M.spirit, x.cycle, !!x.cycleUp);""", """  if(x.cycle && M.spirit) await m2SpiritFx(h, M.spirit, x.cycle, !!x.cycleUp, true);""")
# Shop: immer genau 3 Karten (Zufallszahl wird weiter gezogen, damit der Zufallsablauf gleich bleibt)
R("""  const nc = rand(2, 4), ng = rand(2, 4);""", """  const nc = (rand(2, 4), 3), ng = rand(2, 4);""")
# Avatar of the Wild: Auslösungen spielen die Spiritkarte wirklich (wie Eternal Cycle), Auswahl wartet darauf
R("""function m2DoPick(h, v){
  const p = h.m2pick; if(!p) return; delete h.m2pick;""", """async function m2DoPick(h, v){
  const p = h.m2pick; if(!p) return; delete h.m2pick;""")
R("""if(p.from === 'avatar' && c3AvWildN(h) > 0) m2SpiritFx(h, v, c3AvWildN(h)); }""", """if(p.from === 'avatar' && c3AvWildN(h) > 0) await m2SpiritFx(h, v, c3AvWildN(h), false, true); }""")
R("""    case 'm2pick': { if(h && h.m2pick) m2DoPick(h, a.v); return; }""", """    case 'm2pick': { if(h && h.m2pick) return m2DoPick(h, a.v); return; }""")
# Counter Punch: Kartentext kürzer (passte nicht mehr auf die Karte)
R("""    L.push(`At ${FURY_NEED} Fury (start or end of your turn): deal <b>${s.punchDmg}${s.punchRange ? `–${s.punchDmg + s.punchRange}` : ''}</b> + 10% of your Max HP + 10% of the target's Max HP${s.punchHits > 1 ? ` ×${s.punchHits}` : ''} to the enemy with the most HP${""",
"""    L.push(`${s.punchBoth ? 'Offensive: ' : ''}At ${FURY_NEED} Fury: <b>${s.punchDmg}${s.punchRange ? `–${s.punchDmg + s.punchRange}` : ''}</b> damage + 10% of your Max HP${s.punchEhp ? ` + <b class="up">${s.punchEhp}%</b> of its Max HP` : ''}${s.punchGuard ? ` + <b class="up">${s.punchGuard}</b> per Guard you have` : ''} to the highest-HP enemy${s.punchHits > 1 ? ` ×${s.punchHits}` : ''}${""")
R("""'Never drawn – it fires on its own. +1 Max HP per hit.');""", """'+1 Max HP per hit.');""")
# 04.12.: Counter Punch zeigt Gift-/Debuff-Edelsteine (Poison, Burn, Ice) im Kartentext
R("""'+1 Max HP per hit.');""", """...c3PunchFxLines(s), '+1 Max HP per hit.');""")
R("""...c3PunchFxLines(s), '+1 Max HP per hit.');""", """...c3PunchFxLines(s), ...(s.punchBoth ? ['Defensive: <b>' + (isFoil(c) ? 15 : 10) + '</b> damage + 10% of your Max HP + <b class="up">1</b> per Guard you have.'] : []), '+1 Max HP per hit.');""")
# 10.12.: Counter Punch laesst sich nur mit gewaehltem Kampfstil upgraden (canUpgrade in c30/ko_new.js umgehuellt)
R("""const canUpgrade = c => !c.upgraded && !!upgradeKind(CARDS[c.key]);""", """let canUpgrade = c => !c.upgraded && !!upgradeKind(CARDS[c.key]);""")
# 04.12.: Upgrade-Buffkarte mit Edelstein: Zahl im Upgrade-Text ersetzen (vorher blieb der feste Upgrade-Text stehen)
R("""    else bt = s.buff.n !== d.buff.n && d.buffTextUp ? d.buffTextUp : s.buff.n !== d.buff.n ?""", """    else bt = s.buff.n !== d.buff.n && d.buffTextUp ? c3BuffUpText(c, s, d) : s.buff.n !== d.buff.n ?""")
# 11.12.: Value-Edelstein auf Spannen-Angriffen: Min und Max um denselben Wert (vorher Max +2x)
R("s.dmg += t*f; if(s.dmgMax) s.dmgMax += 2*t*f;", "s.dmg += t*f; if(s.dmgMax){ s.dmgMin += t*f; s.dmgMax += t*f; }")
# 04.12.: Edelstein-Zeilen, die im Text fehlten (Nimbus auf Stormweaver-Karten, Ward-Edelstein auf Imprint-Karten)
R("""  if(s.fury) L.push(`Gain <b>${s.fury}</b> Fury.`);""", """  if(s.fury) L.push(`Gain <b>${s.fury}</b> Fury.`);
  if(s.ax && s.ax.gemNimbus) L.push(`Gain <b class="up">${s.ax.gemNimbus}</b> Thundercloud.`);
  if(s.imprintWard && s.imprint) L.push(`Also Imprint a card: <b class="up">+${s.imprintWard}</b> Block.`);""")
# 01.12.: einheitlich „Counter Punch“ statt altem Namen „Knockout Punch“ (gleiche Mechanik)
R("""Your next Knockout Punch hits <b>${s.combo}</b>""", """Your next Counter Punch hits <b>${s.combo}</b>""")
R("""Your next Knockout Punch hits <b>${s.reach}</b>""", """Your next Counter Punch hits <b>${s.reach}</b>""")
R("""return 'Knockout Punch only'""", """return 'Counter Punch only'""")
# Pop Idol: Spotlight startet auf dem vordersten Verbündeten (nicht sie selbst)
R("""const o = living().filter(u => u !== h && u.spec !== 'popidol').sort((a, b) => b.maxHp - a.maxHp)[0]; if(o) sgSpotSet(o, h);""",
"""const o = formationLiving().filter(u => u !== h && !u.ally && u.spec !== 'popidol')[0]; if(o) sgSpotSet(o, h);""")
R("""The <span class="sgk">Spotlight</span> starts on the ally with the most HP. Whenever an enemy hits the Spotlight hero: <span class="sgk">+1 Cheer</span>.""", """She is always in the <span class="sgk">Spotlight</span>, and so is the frontmost ally. Whenever an enemy hits that ally: <span class="sgk">+1 Cheer</span>.""")   # 12.12.: Idol permanent im Spotlight
R("""Lies on one ally of the Pop Idol – at the start of the fight on the ally with the most HP.""", """The Pop Idol is always in the Spotlight. It also lies on an ally (2 with Prismatic Stage), at the start of the fight on the frontmost ally.""")   # 12.12.
R("""Every Spotlight hero gets her Star Power damage bonus; whenever an enemy hits one, she gains 1 Cheer.""", """Every Spotlight hero gets her Star Power damage bonus; whenever an enemy hits one of her allies in it, she gains 1 Cheer.""")   # 12.12.
# Koop: Desync-Bericht (Gast schickt die letzten Zustände an den Host, Host speichert sie zum Kopieren)
R("""      console.warn('Koop: Desync bei Aktion', d.hq, STATE_HASH[d.hq], d.hh);""", """      console.warn('Koop: Desync bei Aktion', d.hq, STATE_HASH[d.hq], d.hh); try { c3DsReport(d.hq, d.hh); } catch(e){}""")
R("""  listen('hello', msg => {                                         // bis zu drei Gäste""", """  listen('dsrep', msg => { try { c3DsGot(msg.data, msg.peer); } catch(e){} });
  listen('hello', msg => {                                         // bis zu drei Gäste""")
# Taunt: auch Splash-Angriffe treffen den Provokateur als Hauptziel (Nachbarn 50 %); Pierce wie gehabt
R("""const TAUNT_KEEPS = new Set(['aoe', 'splash']);""", """const TAUNT_KEEPS = new Set(['aoe']);""")
R("""    if(type === 'pierce'){ const j = L.indexOf(taunter); return [[taunter, 1], ...(L[j + 1] ? [[L[j + 1], 0.5]] : [])]; }
    return [[taunter, 1]];""", """    if(type === 'pierce'){ const j = L.indexOf(taunter); return [[taunter, 1], ...(L[j + 1] ? [[L[j + 1], 0.5]] : [])]; }
    if(type === 'splash'){ const j = L.indexOf(taunter); return [[taunter, 1], ...[L[j - 1], L[j + 1]].filter(Boolean).map(h => [h, 0.5])]; }
    if(type === 'front' || type === 'back') return [[taunter, 1]];
    return [[taunter, 1]];""")
R("""    const type = tauntH && atkOf(it) !== 'pierce' ? 'normal' : atkOf(it), v = intentValue(e, it.dmg), T = ATK_TYPES[type];""",
"""    const type = tauntH && !['pierce', 'splash'].includes(atkOf(it)) ? 'normal' : atkOf(it), v = intentValue(e, it.dmg), T = ATK_TYPES[type];""")
R("v = intentValue(e, it.dmg), T = ATK_TYPES[type];", "v = Math.max(0, intentValue(e, it.dmg) - mcRed(e)), T = ATK_TYPES[type];")   # 31.12.: Absicht zeigt die Talent-Minderung (Deadeye/Dreamweaver SCR)
# Heilung über Zeit stapelt: Astral Benediction addiert sich (vorher nur der höhere Wert)
R("""  if(x.bened){ recipient.status.bened = Math.max(recipient.status.bened || 0, x.bened); updateUnit(recipient); }""",
"""  if(x.bened){ if(!recipient.status.bened) recipient.m2bt = 0; recipient.status.bened = (recipient.status.bened || 0) + x.bened; updateUnit(recipient); }""")
# 22.12.: Prismatic Shadow (prismdeck.js): die ersten Angriffe je Kampf verbrauchen Invisible nicht
R("""if(invisAtk && !(s.ax && s.ax.keepInvis)){ delete h.status.invis;""", """if(invisAtk && !(s.ax && s.ax.keepInvis) && !pdShadeKeep(h)){ delete h.status.invis;""")
# 22.12.: Astral Benediction: die Heilung waechst wie der Schaden im Wrath alle 2 Zuege (m2bt = bisherige Ticks); vorher kam der Zuwachs nur mit einem zweiten Heal over Time an
R("""m2Heal(by, t, Math.max(1, Math.round(t.maxHp * t.status.bened / 100))); m2HealCount(by); }""", """m2Heal(by, t, Math.max(1, Math.round(t.maxHp * celBHNow(t) / 100))); t.m2bt = (t.m2bt || 0) + 1; m2HealCount(by); updateUnit(t); }""")
R("""      if(t.status.bened && t.m2tick % 2 === 0) v += Math.round(t.maxHp * t.status.bened / 100);\n""", "")
# Sanctified Shield: zweimal gespielt → Obergrenze addiert sich
R("""C3H.sanctshield = {post:async (h, c, s, d, K) => { const u = K.c3r || h; if(!u.dead){ u.c3sanct = {by:h.id, max:s.ax.c3q, r:S.round}; if(!PREVIEW) updateUnit(u); } }};""",
"""C3H.sanctshield = {post:async (h, c, s, d, K) => { const u = K.c3r || h; if(!u.dead){ const o = u.c3sanct && u.c3sanct.r === S.round ? u.c3sanct.max : 0; u.c3sanct = {by:h.id, max:s.ax.c3q + o, r:S.round}; if(!PREVIEW) updateUnit(u); } }};""")
# Weniger Schwebetexte: kein roter „NIGHTMARE!“-Text (Schädel-Animation zeigt es)
R("""  nightmareSkull(e);
  floatText(e, 'NIGHTMARE!', 'crit-f'); retrigger(e.el, 'hit');""", """  nightmareSkull(e);
  retrigger(e.el, 'hit');""")
# ===== Testbericht 3 (Edelsteine) =====
# Protection auf Angriffen: schlicht +X Block (keine Bedingungswerte)
R("""      case 'protection': if(!s.block && !s.blockAll && gemFlexHas(s, 'blk')){""", """      case 'protection': if(!s.block && !s.blockAll && !d.dmg && !d.dmgMin && !d.blockStrike && gemFlexHas(s, 'blk')){""")
# Protection-Edelstein: Block-Wert verdoppelt (2 x Stufe, Prismatic 12)
R("""gemFlexAdd(s, 'blk', t*f); break; } if(!s.block && s.blockAll) s.blockAll += t*f; else s.block += t*f; break;""", """gemFlexAdd(s, 'blk', 2*t*f); break; } if(!s.block && s.blockAll) s.blockAll += 2*t*f; else s.block += 2*t*f; break;""")
# Corruption-Edelstein bei 100: ALL-Block-Karten (Black Tide) bekommen ALL-Block (wird zum Flächenangriff)
R("""    case 'corruptgem': if(corruptionOf() >= 100){ if(s.dmg) s.dmg += 2 * (t - 1) * f; else s.block += 2 * (t - 1) * f; }""",
"""    case 'corruptgem': if(corruptionOf() >= 100){ if(s.dmg) s.dmg += 2 * (t - 1) * f; else if(s.blockAll && !s.block) s.blockAll += 2 * (t - 1) * f; else s.block += 2 * (t - 1) * f; }""")
# Radius auf Piercing-Angriffen: durchbohrt weitere Gegner dahinter
R("""          if(s.atkType === 'pierce'){ const j = AL.indexOf(primary); group = [primary, ...(AL[j + 1] ? [AL[j + 1]] : [])]; }""",
"""          if(s.atkType === 'pierce'){ const j = AL.indexOf(primary); group = [primary, ...AL.slice(j + 1, j + 2 + Math.max(0, s.extra || 0))]; }""")
R("""    if(s.extra && s.atkType === 'splash' && !(d.atk === 'splash' && s.extra === 2)) L.push(""",
"""    if(s.extra > 0 && s.atkType === 'pierce') L.push(`<b class="up">Pierces ${s.extra} more enem${s.extra > 1 ? 'ies' : 'y'} behind</b> (half damage).`);
    if(s.extra && s.atkType === 'splash' && !(d.atk === 'splash' && s.extra === 2)) L.push(""")
# Radius auf Splash-Angriffen (z. B. Whispers of R'lyeh): zu den beiden Nachbarn kommen weitere dazu
R("""  if(s.atkType === 'splash' && !s.extra) s.extra = 2;                // Splash ohne Zahl: beide Nachbarn""",
"""  if(s.atkType === 'splash' && d.atk === 'splash') s.extra = 2 + Math.max(0, (s.extra || 0) - (d.chain || 0));   // Splash-Karte: beide Nachbarn + Radius
  else if(s.atkType === 'splash' && !s.extra) s.extra = 2;                // Splash ohne Zahl: beide Nachbarn""")
R("""          else if(CARDS[c.key].atk === 'splash'){ const j = AL.indexOf(primary);""", """          else if(CARDS[c.key].atk === 'splash' && !(s.extra > 2)){ const j = AL.indexOf(primary);""")
# Lull-Edelstein: Gegner, die während der Karte einen Nightmare hatten (Dream schon zurückgesetzt), verlieren trotzdem Strength
R("""L.filter(e => (e.status.dream || 0) >= 7).forEach(e => { e.status.strength = (e.status.strength || 0) - x.gemLull;""",
"""L.filter(e => (e.status.dream || 0) >= 7 || (S._c3lull && S._c3lull.has(e))).forEach(e => { e.status.strength = (e.status.strength || 0) - x.gemLull;""")
# Summoning-Edelstein auf Beschwörungskarten: zählt die Depth vor dem Ausspielen (die Karte hat sie evtl. schon verbraucht)
R("""async function eldritchEffects(h, c, s, target){
  const enemy = target && !target.hero && !target.dead ? target : null;""", """async function eldritchEffects(h, c, s, target){
  const enemy = target && !target.hero && !target.dead ? target : null, _gsD0 = h.status.depth || 0;""")
R("""    if((h.status.depth || 0) < cost){ floatText(h, 'Not enough Depth', 'status-f'); break; }
    h.status.depth -= cost; summonServant(h, s.gemSummon);""", """    if((h.status.depth || 0) < cost && !(k === 0 && _gsD0 >= cost)){ floatText(h, 'Not enough Depth', 'status-f'); break; }
    h.status.depth = Math.max(0, (h.status.depth || 0) - cost); summonServant(h, s.gemSummon);""")
# Versionsnummer unten rechts im Hauptmenü (window.GAME_VER kommt aus release.sh)
R("""  <button class="ti-btn ti-sec ti-exit" id="tiExit">Exit</button>
""", """  <button class="ti-btn ti-sec ti-exit" id="tiExit">Exit</button>
  <div class="ti-ver">${(() => { const v = window.GAME_VER; return v ? `Version ${v.label}` : 'Dev build'; })()}</div>
""")

# Beenden: Run bleibt gespeichert
R("""menuConfirm('Quit Game?', S.mode === 'solo' ? 'Your current run will be lost and you return to the title screen.' : 'You leave the co-op game and return to the title screen.', 'Quit', quit);""",
"""menuConfirm('Quit Run?', S.mode === 'guest' ? 'You leave the co-op game and return to the title screen.' : (typeof c3SaveNow === 'function' && c3SaveNow(), 'Your run is saved. Continue it from the main menu.'), 'Quit', quit);""")
# Arcane Focus & Co.: Fokus-Ladungen (Wert, Anzahl Karten, Edelstein-Ladung) – c30/focus.js
R("""  if(M.focus){                                                          // Arcane Focus
    if(s.dmg){ MX.focusDmg = M.focus; M.focus = 0; }
    else if(s.block){ s.block += M.focus; M.focus = 0; } else if(s.blockAll){ s.blockAll += M.focus; M.focus = 0; }
    else if(s.heal){ s.heal += M.focus; M.focus = 0; } else if(s.healAll){ s.healAll += M.focus; M.focus = 0; }
  }""", """  if(M.focus || (M.focusQ && M.focusQ.length)) c3FocusTake(h, s, MX, M);   // Arcane Focus & Co.""")
R("""  if(x.focus) M.focus = (M.focus || 0) + x.focus;""", """  if(x.focus) c3FocusAdd(h, s, x);""")
# ===== 01.12.: Kartentyp „Buff“ heißt jetzt „Power“; der Status „Power“ (Brawler) heißt jetzt „Wind-Up“ =====
import re as _re3
def _windup(m):
    tail = s[m.end():m.end() + 40]
    if tail.startswith("', fx:() => 'Every hero upgrades"): return m.group(0)   # Djinn-Wunsch „Power“ bleibt
    return 'Wind-Up'
s = _re3.sub(r"(?<!Star )(?<!Arcane )(?<!Riches to )\bPower\b(?!\s+cards?\b)", _windup, s)   # „Power card(s)“ = Kartentyp, nie Status (02.12.)
R("""const TYPE_NAME = {attack:'Attack', block:'Block', skill:'Skill', curse:'Curse', buff:'Buff'};""",
  """const TYPE_NAME = {attack:'Attack', block:'Block', skill:'Skill', curse:'Curse', buff:'Power'};   // interner Typ bleibt 'buff' (01.12.)""")
s = s.replace("'Buff cards are played once per fight and last until it ends. Might:", "'Power cards are played once per fight and last until it ends. Might:")
s = s.replace("All Buff cards have Vanish.", "All Power cards have Vanish.")
R("""Return the last non-Buff card you played this turn to your hand.""", """Return the last non-Power card you played this turn to your hand.""")
s = s.replace("'Your Buff cards cost 1 less (min 1).'", "'Your cards that give buffs cost 1 less (min 1).'")
s = s.replace("'Drive: Buff cards cost 1 less. Her buffs give +1 stack.'", "'Drive: cards that give buffs cost 1 less. Her buffs give +1 stack.'")
s = s.replace("'Melody\\'s Buff cards cost 1 less (min 1). Buffs she gives to heroes have +1 stack.'", "'Melody\\'s cards that give buffs cost 1 less (min 1). Buffs she gives to heroes have +1 stack.'")
s = s.replace("drive:['Buff cards cost 1 less.', 'Her buffs give +1 stack.']", "drive:['Cards that give buffs cost 1 less.', 'Her buffs give +1 stack.']")
s = s.replace("'+1 per enemy hit taken. At 5 the Knockout Punch hits the enemy with the most HP (start of turn, or right away through Fury cards).'", "'+1 per enemy hit taken. At 10 the Counter Punch fires at the enemy with the most HP (start or end of turn). Max 10 unless Overcharged.'")
# Strength: hält bis zum Kampfende (Glossar + Tooltip, 01.12.)
R("""  ['strengthIcon','Strength','Attacks deal this much extra damage.'],""", """  ['strengthIcon','Strength','Attacks deal this much extra damage. It lasts until the end of the fight.'],""")
R("""tip:n => `Strength: attacks deal ${n} more damage.`},""", """tip:n => `Strength: attacks deal ${n} more damage. It lasts until the end of the fight.`},""")
# ===== 01.12. (2): Might (Helden-Buff) wird Strength (wie bei Gegnern); danach heißt Wind-Up (Status 'power') „Might“ =====
# 1) Code: Status-Schlüssel 'might' → 'strength'
s = _re3.sub(r"\n[ \t]*might:\s*\{icon:'strengthIcon',[^\n]*", "", s)                     # STATUS.might entfällt (STATUS.strength gilt)
s = s.replace("might:'Might', ", "")                                                          # STATUS_LABEL
s = s.replace("mark:'crit-f', might:'crit-f',", "mark:'crit-f', strength:'crit-f',")
s = _re3.sub(r"'might'", "'strength'", s)
s = _re3.sub(r"\.might\b", ".strength", s)
# doppelte Zählung vermeiden: Helden-Strength wird jetzt im Treffer (früher Might) gezählt
R("""dmHitAdd(h, s) + (h.hero ? h.status.strength || 0 : 0);""", """dmHitAdd(h, s);""")
R("""if(o.buffs){ amount += a.status.strength || 0; if(a.status.strength) amount += a.status.strength; }""", """if(o.buffs){ amount += a.status.strength || 0; }""")
R("""(b.status.strength || 0) + (b.status.power || 0) * 0 - ((a.status.strength || 0))""", """(b.status.strength || 0) - ((a.status.strength || 0))""")
# Glossar: Might-Eintrag weg; Power-Karten bekommen einen eigenen Eintrag
R("""  ['strengthIcon','Might (Buff)','Power cards are played once per fight and last until it ends. Might: attacks deal extra damage per hit.'],""",
  """  ['buffIcon','Power cards','Power cards are played once per fight and last until it ends (they Vanish).'],""")
# 2) Texte: „Might“ → „Strength“
s = _re3.sub(r"\bMight\b", "Strength", s)
# 3) Wind-Up (Status 'power') heißt jetzt Might
s = _re3.sub(r"Wind-Up(?! Key)", "Might", s)   # der Affix „Wind-Up Key“ (Citadel) behaelt seinen Namen

# 01.12.: Counterattack 2 Energie, 10 Schaden, +8 mit Block (Upgrade 14 / +10); Sponsor's Favor 10 Gold
R("""gcounterattack:{name:'Counterattack',       rarity:'common', cost:1, type:'attack', dmg:6, kx:{hasBlockAdd:4}, up:{dmg:3, kx:{hasBlockAdd:1}}, upText:'9, or 14 with Block',""",
  """gcounterattack:{name:'Counterattack',       rarity:'common', cost:2, type:'attack', dmg:10, kx:{hasBlockAdd:8}, up:{dmg:4, kx:{hasBlockAdd:2}}, upText:'14, or 24 with Block',""")
R("""ax:{spend:15}, kx:{nextDmg:8}, up:{block:4, kx:{nextDmg:2}}, upText:'16 Block, +10'},""", """ax:{spend:10}, kx:{nextDmg:8}, up:{block:4, kx:{nextDmg:2}}, upText:'16 Block, +10'},""")
# 01.12.: normale Gegner skalieren nur noch so schnell wie Elites
R("""  if(kind === 'normal') return 1 + a * 0.08 + b * 0.035;""", """  if(kind === 'normal') return 1 + a * 0.06 + b * 0.03;                 // wie Elites (vorher 0,08 / 0,035)""")

s = s.replace("Damage gems widen the range.", "Value gems widen the range.")
# Radius auf Front-/Back-Angriffen: Nachbarn halb (wie Splash) + Text (vorher voller Schaden ohne Text)
R("""          if(s.atkType === 'splash' && t !== group[0]) amount = Math.max(1, Math.round(amount * 0.5));   // Splash: Nachbarn halb (mind. 1)""",
  """          if((s.atkType === 'splash' || ((s.atkType === 'front' || s.atkType === 'back') && s.extra > 0)) && t !== group[0]) amount = Math.max(1, Math.round(amount * 0.5));   // Splash/Radius: Nachbarn halb (mind. 1)""")
R("""    if(s.extra > 0 && s.atkType === 'pierce') L.push(""", """    if(s.extra > 0 && (s.atkType === 'front' || s.atkType === 'back')) L.push(`<b class="up">Also hits ${s.extra} nearby enem${s.extra > 1 ? 'ies' : 'y'}</b> (half damage).`);
    if(s.extra > 0 && s.atkType === 'pierce') L.push(""")

# 01.12.: "Once per fight" gibt es nicht mehr – nur noch Vanish (gilt je Karte, nicht für alle Kopien)
R("""fx:t=>`Card triggers ${t===4?'twice':(t-2)+' times'}, costs +1, Vanish (once per fight)`},""", """fx:t=>`Card triggers ${t===4?'twice':(t-2)+' times'}, costs +1, Vanish`},""")
s = s.replace("', card becomes Once per fight'", "', card gains Vanish'")
R("""// Wirkungstext eines Edelsteins (Fleeting: Zahlen verdoppelt + "Once per fight")""", """// Wirkungstext eines Edelsteins (Fleeting: Zahlen verdoppelt + Vanish)""")
R("""    if(gx.gemRune) L.push('Once per fight: create a random <b class="up">Rune</b>.');""", """    if(gx.gemRune) L.push('Create a random <b class="up">Rune</b> (first time this card is played each fight).');""")
R("""  if(s.exhaust && d.type !== 'buff' && !c.tmp) L.push('<i class="dur">Once per fight.</i>');""", """  if(s.exhaust && d.type !== 'buff' && !c.tmp) L.push('<b class="vanishkw">Vanish</b>');""")
R("""if(!c.tmp) floatText(h, 'Once per fight', 'status-f'); }""", """}""")
R("""Waits while you have 5 Servants. Once per fight.'],""", """Waits while you have 5 Servants.'],""")
R("""['buffIcon','Power cards','Power cards are played once per fight and last until it ends (they Vanish).']""", """['buffIcon','Power cards','Power cards last until the end of the fight. They Vanish when played.']""")
R("""double effect, but the card can then only be played once per fight.""", """double effect, but the card gains Vanish.""")
R("""double effect, card becomes Once per fight.');""", """double effect, the card gains Vanish.');""")
R("""Its gems are lost. Once per fight.`""", """Its gems are lost. Only one card after each fight.`""")
R("""fx:() => 'Once per fight: create a random Rune'},""", """fx:() => 'Create a random Rune (first time the card is played each fight)'},""")
R("""  if(x.gemRune && h.runeGemFight !== S.fight){ h.runeGemFight = S.fight;""", """  if(x.gemRune && c && c.runeGemFight !== S.fight){ c.runeGemFight = S.fight;""")
s = s.replace("buffText:'Once per fight: instead of dying, survive with 1 HP,", "buffText:'The first time you would die: survive with 1 HP instead,")
s = s.replace("buffTextUp:'Once per fight: instead of dying, survive with 1 HP,", "buffTextUp:'The first time you would die: survive with 1 HP instead,")
R("""  if(d.type === 'buff') add('Vanish');
  if(c.replayTax) add('Played again');""", """  if(d.type === 'buff' || (s.exhaust && !c.tmp)) add('Vanish');
  if(c.replayTax) add('Played again');""")
import re as _re2
_left = [m.start() for m in _re2.finditer(r'(?i)once (per|a) (fight|combat)', s)]
print('once-per-fight left:', len(_left), [s[i-60:i+30] for i in _left][:6])

R("""  if(s.returnOnKill && killed && h.discard.includes(c)){""", """  c3LimboDiscard(h, c);   // jetzt erst in die Ablage
  if(s.returnOnKill && killed && h.discard.includes(c)){""")
R("""if(c){ const o = L.find(h => [h.hand, h.draw, h.discard, h.deck, h.vanished].some(a => a && a.includes(c))); if(o) return o; }""",
  """if(c){ const o = L.find(h => [h.hand, h.draw, h.discard, h.deck, h.vanished, h.c3lim].some(a => a && a.includes(c))); if(o) return o; }""")
R("""(eh.hand.includes(c) || eh.draw.includes(c) || eh.discard.includes(c) || (eh.vanished || []).includes(c))""", """(eh.hand.includes(c) || eh.draw.includes(c) || eh.discard.includes(c) || (eh.vanished || []).includes(c) || (eh.c3lim || []).includes(c))""")
R("""function combatCards(h){ return [...(h.hand || []), ...(h.draw || []), ...(h.discard || [])]; }""", """function combatCards(h){ return [...(h.hand || []), ...(h.draw || []), ...(h.discard || []), ...(h.c3lim || [])]; }""")
R("""for(const pile of [h.hand, h.draw, h.discard, h.vanished || [], h.deck]){""", """for(const pile of [h.hand, h.draw, h.discard, h.vanished || [], h.c3lim || [], h.deck]){""")
# ---- Prismatic (Stufe 6, geheim): Daten in c30/prismatic.js, hier nur Ersetzungen ----
R("""const gemRarity = g => g.rune ? 'rare' : RARITY_ORDER[g.tier - 1];""", """const gemRarity = g => g.rune ? (typeof runeRarOf === 'function' ? runeRarOf(g) : 'rare') : g.tier >= 6 ? 'prismatic' : RARITY_ORDER[g.tier - 1];""")
R("""const gemFits = (t, tier) => GEM_TYPES[t].minTier <= tier && (!GEM_TYPES[t].maxTier || GEM_TYPES[t].maxTier >= tier);""", """const gemFits = (t, tier) => GEM_TYPES[t].minTier <= tier && (!GEM_TYPES[t].maxTier || GEM_TYPES[t].maxTier >= tier) && (tier < 6 || !!GEM_TYPES[t].prism);""")
R("""      if(gs.some(g => g.tier !== tier || g.rune)) return;   // Legendary → neuer Legendary
      const nt2 = Math.min(5, tier + 1);
      h.gems = h.gems.filter(g => !gs.includes(g));
      const types = GEM_ORDER.filter(t => gemFits(t, nt2));
      const nt = pick(types); const ng = {id:uid++, type:nt, tier:nt2, fleeting:!GEM_TYPES[nt].noFleet && rng() < FLEET_CHANCE};""", """      if(tier >= 6 || gs.some(g => g.tier !== tier || g.rune)) return;   // Prismatic lässt sich nicht weiter verschmelzen
      const nt2 = tier + 1;
      h.gems = h.gems.filter(g => !gs.includes(g));
      const nt = prismFuseType(gs, nt2); const ng = {id:uid++, type:nt, tier:nt2, fleeting:!!GEM_TYPES[nt].onlyFleet || (!GEM_TYPES[nt].noFleet && rng() < FLEET_CHANCE)};
      if(!gs.every(g => g.type === nt)) gemForDeck(h, ng);   // 02.01. Nutzer: passt wie ein gefundener Gem immer in eine Karte; nur 3 gleiche behalten ihren Typ""")
R("""case 'cuts':       s.repeats += (t-3); s.cost += 1; s.exhaust = true; break;""", """case 'cuts':       s.repeats += (Math.min(t, 5) - 3); s.cost += (t >= 6 ? 0 : 1); s.exhaust = true; break;""")
R("""if(!x.rune) (g[x.tier] = g[x.tier] || []).push(x);""", """if(!x.rune && x.tier < 6) (g[x.tier] = g[x.tier] || []).push(x);""")
R("""they become <b>1 random gem of the next rarity</b> (3 Legendary → 1 new Legendary).""", """they become <b>1 gem of the next rarity</b>: 3 identical gems keep their type, otherwise it is a random one that fits your deck (3 Legendary → ???).""")
R("""Fuse 3 gems of one rarity into 1 of the next (3 Legendary → 1 new Legendary).""", """Fuse 3 gems of one rarity into 1 of the next – 3 identical gems keep their type (3 Legendary → ???).""")
R("""Fuse → 1 ${tr >= 5 ? 'new' : 'random'} <b style="color:${RARITY[RARITY_ORDER[Math.min(tr, 4)]].color}">${RARITY[RARITY_ORDER[Math.min(tr, 4)]].name}</b> gem</button>""", """Fuse → 1 ${tr >= 5 ? '<b class="pz-txt">???</b>' : `<b style="color:${RARITY[RARITY_ORDER[tr]].color}">${RARITY[RARITY_ORDER[tr]].name}</b>`} gem</button>""")
R("""<div class="socket full" style="--sr:${gemColor(g)}" title=""", """<div class="socket full${g.tier >= 6 ? ' prism' : ''}" style="--sr:${gemColor(g)}"${g.tier >= 6 ? ` data-pz="${g.type}"${g.fleeting ? ' data-pzf="1"' : ''}` : ''} title=""")
R("""<div class="gmini${g.fleeting ? ' fleet' : ''}" style""", """<div class="gmini${g.fleeting ? ' fleet' : ''}${g.tier >= 6 ? ' prism' : ''}" style""")
R("""<small style="color:${col}">${RARITY[gemRarity(gem)].name} gem</small>""", """<small style="color:${col}">${prismRarHTML(gem)} gem</small>""")
R("""${x.g.rune ? 'Rune' : RARITY[gemRarity(x.g)].name + ' gem'}</small>""", """${x.g.rune ? 'Rune' : prismRarHTML(x.g) + ' gem'}</small>""")

# Run-Statistik: Event-Selbstschaden (evHurt) mitzählen
R("""const v = Math.min(n, h.hp - 1); if(v > 0){ h.hp -= v;""", """const v = Math.min(n, h.hp - 1); if(v > 0){ h.hp -= v; rsTaken(h, v);""")

# ---- Celestial: Wrath +50 % Schaden (Passiv), Astral Benediction im Wrath ----
_CELP = " Deals +50% damage while in Wrath. Does not apply to percentage heals."
R("""heal over time becomes damage over time. Cleanse and Block stay the same.',
    starter:['holyspark'""", """heal over time becomes damage over time. Cleanse and Block stay the same.""" + _CELP + """',
    starter:['holyspark'""")
R("""heal over time becomes damage over time. Cleanse and Block stay the same.'],""", """heal over time becomes damage over time. Cleanse and Block stay the same.""" + _CELP + """'],""")
R("""          mk('Weak');
          const blockBefore = t.block, hpBefore = t.hp;""", """          mk('Weak');
          amount = celWrathMul(h, amount);                                   // Celestial im Wrath: +50 % (nur feste Werte)
          mk('Wrath', '+50%');
          const blockBefore = t.block, hpBefore = t.hp;""")
R("""dealDamage(e, 8 * x.gemHalo); if(e.hp <= 0) killEnemy(e); } }""", """dealDamage(e, celWrathMul(h, 8 * x.gemHalo)); if(e.hp <= 0) killEnemy(e); } }""")
R("""push({n:x.hot || Math.round(tgt.maxHp * x.hotPct / 100), left:x.hotT, by:h.id});""", """push({n:x.hot ? celWrathMul(h, x.hot) : Math.round(tgt.maxHp * x.hotPct / 100), left:x.hotT, by:h.id});""")
R("""push({n:x.gemHot, left:2, by:h.id}); m2DotStatus(e); floatText(e, 'Radiant Burn'""", """push({n:celWrathMul(h, x.gemHot), left:2, by:h.id}); m2DotStatus(e); floatText(e, 'Radiant Burn'""")
R("""const RS_DOT = /^(poison|burn|bleed|scorch|toxin|radiance)$/i;""", """const RS_DOT = /^(poison|burn|bleed|scorch|toxin|radiance|benedBurn)$/i;""")
R("""/crit/.test(cls || '') ? 'Nightmare' : 'Damage';""", """/crit/.test(cls || '') ? (S._dotSrc || 'Nightmare') : 'Damage';""")

# Static Armor (Elemental Mage): Rueckschlag ueber saRetaliate (Blitz-Boni, Stats, Aufschluesselung)
R("""  if(st.armShock){ dealDamage(e, rand(h.m2shMin || 1, st.armShock)); delete st.armShock; updateUnit(h); }""", """  if(st.armShock) saRetaliate(h, e);""")

# Build your Buddy: nach dem Wuerfeln (Heldenwahl/Modifikationen) kein Leave und kein Back mehr - die Karte muss fertig gebaut werden
R("""'Continue building'}</button></span>${leaveBtn}`;""", """'Continue building'}</button></span>${roll || done ? leaveBtn : ''}`;""")
R("""<button class="evx-btn" id="evmClose">${done ? 'Close' : 'Back'}</button></div>
        <div class="evm-scroll">${buddyHTML(ev, dec)}</div></div>`;""", """${done ? '<button class="evx-btn" id="evmClose">Close</button>' : ''}</div>
        <div class="evm-scroll">${buddyHTML(ev, dec)}</div></div>`;""")
R("""  if(EV2[ev.type]) return ev2Action(a);
  if(a.op === 'leave'){""", """  if(EV2[ev.type]) return ev2Action(a);
  if(a.op === 'leave' && ev.type === 'buddy' && ev.stage !== 'roll' && ev.stage !== 'done') return;   // Buddy: nach dem Wuerfeln nicht mehr verlassbar
  if(a.op === 'leave'){""")

# 26.12. (Nutzer): Eigenschaden durch Karten toetet nie, der Held bleibt bei 1 HP (selfDmg-Karten, Blood-Pact-Gems, Wuerfel). Gift/Burn/Bleed an sich selbst bleibt normal
R("""  t.hp = Math.max(0, t.hp - amount); retrigger(t.el, 'hit'); floatText(t, '-' + amount, cls);""", """  if(selfHP.on === t){ amount = Math.min(amount, Math.max(0, t.hp - 1)); if(!amount) return; }
  t.hp = Math.max(0, t.hp - amount); retrigger(t.el, 'hit'); floatText(t, '-' + amount, cls);""")
R("""    if(r === 1) loseHP(h, 5, 'dmg');""", """    if(r === 1) selfHP(h, 5);""")
R("""async function axDice(h, lvl){""", """function selfHP(h, n){ const p = selfHP.on; selfHP.on = h; try { loseHP(h, n, 'dmg'); } finally { selfHP.on = p; } }
async function axDice(h, lvl){""")
# 26.12. (Nutzer: Helden ziehen laggt): Zugbild einmal je Bild und nur per translate bewegen, Figur darin steht still, Platz nur bei Wechsel umfaerben
R("""document.body.appendChild(D.ghost); el.classList.add('hs-dragging'); }
    D.ghost.style.left = ev.clientX + 'px'; D.ghost.style.top = ev.clientY + 'px';
    el.querySelectorAll('.hs-slot.over').forEach(x => x.classList.remove('over'));
    const t = slotAt(ev.clientX, ev.clientY); if(t) t.classList.add('over');""", """D.ghost.querySelectorAll('[data-hr]').forEach(x => x.removeAttribute('data-hr')); D.ghost.style.cssText = 'left:0;top:0;will-change:translate'; document.body.appendChild(D.ghost); el.classList.add('hs-dragging'); }
    D.px = ev.clientX; D.py = ev.clientY; try { HR6.ruhe(300); } catch(e){}
    if(!D.q) D.q = requestAnimationFrame(() => { if(!D || !D.ghost) return; D.q = 0; D.ghost.style.translate = D.px + 'px ' + D.py + 'px';
      const t = slotAt(D.px, D.py); if(t !== D.over){ if(D.over) D.over.classList.remove('over'); D.over = t; if(t) t.classList.add('over'); } });""")
# 26.12. (Nutzer): Fury aus dem Guard des Rundenbeginns (Safety Net, Thick Skin, Come At Me) loest den Counter Punch nicht sofort aus, sondern erst am Zugende (Pruefung in startdelay.py)
R("""    if(h.status.toughen) applyStatus(h, 'guard', h.status.toughen);""", """    { const f0 = h.status.fury || 0; if(h.status.toughen) applyStatus(h, 'guard', h.status.toughen); if(h.spec === 'knockout') h.koGuardF = Math.max(0, (h.status.fury || 0) - f0); }""")
# HP-Leiste: DoT-Vorschau rechnet wie loseHP (Ironless, Intangible, Vulnerable, Aegis); Radiant bekommt den von Burn/Gift/Bleed verbrauchten Aegis mitgeteilt
R("""  const it1 = v => st.intangible ? Math.min(v, 1) : v;              // Intangible: höchstens 1""", """  let dpAg = !u.hero ? (st.aegis || 0) : 0;                         // wie loseHP: Ironless, Intangible (max. 1), Vulnerable (+33 %), dann Aegis
  const it1 = v => { v = krDrIn(u, v); if(v <= 0) return 0; if(st.intangible) v = Math.min(v, 1); if(st.vulnerable) v = Math.round(v * VULN_MULT); const a = Math.min(dpAg, v); dpAg -= a; return v - a; };""")
R("""it1(krDrIn(u, st.bleed || 0))));
  const lethal = burn + pois + bleed >= hp && hp > 0;""", """it1(st.bleed || 0)));
  u._dpAegUsed = !u.hero ? (st.aegis || 0) - dpAg : 0;
  const lethal = burn + pois + bleed >= hp && hp > 0;""")
R("""      let n = rbTickAmount(u, burn); const h0""", """      let n = rbTickAmount(u, u._dpAegUsed || 0); const h0""")

# ===== Koop-Reconnect, Version, Protokoll (01.12.) =====
R("""me:Math.random().toString(36).slice(2, 10), mySlot:null""", """me:(() => { const mk = () => Math.random().toString(36).slice(2, 10); try { let m = localStorage.getItem('abyssMe'); if(!m || !/^[a-z0-9]{4,12}$/.test(m)){ m = mk(); localStorage.setItem('abyssMe', m); } return m; } catch(e){ return mk(); } })(), mySlot:null""")
R("""    const free = GUEST_SLOTS.find(sl => !slotConnected(sl)); if(!free) return;
    NET.guests[msg.peer] = {slot:free, me:d.me, name:cleanName(d.name), ready:false};""", """    const vr = netHelloCheck(msg.peer, d); if(vr === 'stop') return;
    const free = vr && vr.slot && !slotConnected(vr.slot) ? vr.slot : GUEST_SLOTS.find(sl => !slotConnected(sl)); if(!free){ netFull(d); return; }
    NET.guests[msg.peer] = {slot:free, me:d.me, name:cleanName(d.name), ready:!!(vr && vr.ready)};
    alog('coop: player connected, seat ' + free);""")
R("""      sendSync(d.me); toast(`${pName(free)} joined – give them heroes under Menu → Players.`); playersChanged();""", """      const back = netRestoreHeroes(d.me, free);
      sendSync(d.me); toast(back || (vr && vr.rejoin) ? `${pName(free)} is back.` : `${pName(free)} joined – give them heroes under Menu → Players.`); playersChanged();""")
R("""NET.g.emit('hello', {me:NET.me, name:myName()}).catch(() => {}); return; }   // noch nicht aufgenommen""", """NET.g.emit('hello', {me:NET.me, name:myName(), build:netBuild(), label:netLabel()}).catch(() => {}); return; }   // noch nicht aufgenommen""")
R("""const hello = () => NET.g && NET.g.emit('hello', {me:NET.me, name:myName()}).catch(() => {});""", """const hello = () => NET.g && NET.g.emit('hello', {me:NET.me, name:myName(), build:netBuild(), label:netLabel()}).catch(() => {});""")
R("""    if(!msg.data || !msg.data.tokens) return;
    if(!msg.data.tokens[NET.me]){""", """    if(!msg.data || !msg.data.tokens) return;
    if(netVerMismatch(msg.data)) return;
    if(!msg.data.tokens[NET.me]){""")
R("""  listen('bye', msg => { if(msg.peer === NET.hostPeer) hostLeft(); });""", """  listen('reject', msg => { if(!NET.hostPeer || msg.peer === NET.hostPeer) netRejected(msg.data); });
  listen('bye', msg => { if(msg.peer === NET.hostPeer) hostLeft(); });""")
R("""      peers: () => [], connected: () => !peer.disconnected,""", """      kick: p => { const c = conns.get(p); if(c){ conns.delete(p); try { c.close(); } catch(e){} } },
      peers: () => [], connected: () => !peer.disconnected,""")
R("""      console.warn('Koop: Desync bei Aktion', d.hq, STATE_HASH[d.hq], d.hh);""", """      console.warn('Koop: Desync bei Aktion', d.hq, STATE_HASH[d.hq], d.hh); alog('coop: desync at action ' + d.hq + ', reloading run from host');""")
R("""  if(e.code === 'version') return `Your game version differs from the host's (host: version ${e.host}). Restart the game so it updates, then try again.`;""", """  if(e.code === 'version') return `Version mismatch with the host – please restart the game to update, then try again.`;""")
R("""      <button class="mbtn" id="mBack">Back</button>
    </div>
    <div id="mConfirm" """, """      <div class="orow"><span>Send crash reports</span><div class="seg" id="optCrash"><button data-v="1">On</button><button data-v="0">Off</button></div></div>
      <div class="orow"><span>Diagnostics</span><button class="mbtn" id="optLog" onclick="alogExport()">Save log</button></div>
      <button class="mbtn" id="mBack">Back</button>
    </div>
    <div id="mConfirm" """)
# 19.12.: Mehrere Helden: zwei Optionen (Auto-Wechsel, Rueckfrage bei End Turn), nur lokal (OPT), nichts im Sync
R("""      <div class="orow"><span>Show hotkeys on cards</span><div class="seg" id="optKeys"><button data-v="1">On</button><button data-v="0">Off</button></div></div>""", """      <div class="orow"><span>Show hotkeys on cards</span><div class="seg" id="optKeys"><button data-v="1">On</button><button data-v="0">Off</button></div></div>
      <div class="orow"><span>Auto-switch hero</span><div class="seg" id="optAutoHero"><button data-v="1">On</button><button data-v="0">Off</button></div></div>
      <div class="orow"><span>Ask before ending turn</span><div class="seg" id="optEndAsk"><button data-v="1">On</button><button data-v="0">Off</button></div></div>
      <div class="orow" data-tip="After you end your turn, you can act again as soon as your Energy or your hand changes."><span>Reopen turn on changes</span><div class="seg" id="optReopen"><button data-v="1">On</button><button data-v="0">Off</button></div></div>""")
# 01.12.: Boss-Phasenwechsel (Ketten-Schwelle) würfelt den Intent NICHT sofort neu – der gezeigte Intent bleibt und wird ausgeführt,
# der neue Phasen-Intent kommt beim normalen Würfeln am Ende des Gegnerzugs (turn = 0 → erster Phasenzug). Gilt für Malgrath und Khepri.
R("""    e.turn = 0; rollIntent(e);""", """    e.turn = 0; updateUnit(e);""")

# 06.12.: High Roller wuerfelt ueber thRoll (Luck = 2 Wuerfel/hoeherer zaehlt, Rigged, Lady Luck, Hot Streak, Jackpot-Folgen, Sore Loser)
R("""  const r = 1 + Math.floor(rng() * 6);
  diceAnim(h, r); histNote(`🎲 rolled a ${r}`); await sleep(900);""", """  const r = (await thRoll(h)).r; await sleep(PREVIEW ? 0 : 500);""")
# 01.12.: High Roller (Thief, Epic) war in der Grundfassung zu schwach (Gold-Gewinn 20 < Kosten 25): Basis spend 20, Verlust 8 HP, Gold-Gewinn 30; Upgrade bleibt darueber
R("""spec:'thief', cost:1, type:'skill', ax:{spend:25, dice:1}, selfOnly:true, up:{ax:{spend:-10, dice:1}}, upText:'Spend 15 Gold, better odds'},""", """spec:'thief', cost:1, type:'skill', ax:{spend:20, dice:1}, selfOnly:true, up:{ax:{spend:-5, dice:1}}, upText:'Spend 15 Gold, better odds'},""")
R("""'Roll a die: <b>1</b> lose 5 HP; <b>2–3</b> gain 20 Gold; <b>4–5</b> draw 3, gain 1 Energy; <b>6</b> gain 20 Gold, draw 3, gain 2 Energy.' : 'Roll a die: <b>1–2</b> lose 10 HP; <b>3–4</b> gain 20 Gold; <b>5</b> draw 3, gain 2 Energy; <b>6</b> gain 20 Gold, draw 3, gain 2 Energy.'""", """'Roll a die: <b>1</b> lose 5 HP; <b>2–3</b> gain 30 Gold; <b>4–5</b> draw 3, gain 1 Energy; <b>6</b> gain 30 Gold, draw 3, gain 2 Energy.' : 'Roll a die: <b>1–2</b> lose 8 HP; <b>3–4</b> gain 30 Gold; <b>5</b> draw 3, gain 2 Energy; <b>6</b> gain 30 Gold, draw 3, gain 2 Energy.'""")
R("""    if(r <= 2) loseHP(h, 10, 'dmg');
    else if(r <= 4){ h.gold += 20; histGold(h, 20); floatText(h, '+20 Gold', 'gold-f'); axCnt(); }""", """    if(r <= 2) selfHP(h, 8);
    else if(r <= 4){ h.gold += 30; histGold(h, 30); floatText(h, '+30 Gold', 'gold-f'); axCnt(); }""")
R("""    else { h.gold += 20; histGold(h, 20); drawCards(h, 3); h.manaTurn = (h.manaTurn || 0) + 2; h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + 2); floatText(h, 'JACKPOT! +20 Gold, +2 Energy', 'gold-f'); axCnt(); }
  } else {""", """    else { h.gold += 30; histGold(h, 30); drawCards(h, 3); h.manaTurn = (h.manaTurn || 0) + 2; h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + 2); floatText(h, '+30 Gold, +2 Energy', 'gold-f'); axCnt(); }
  } else {""")
R("""    else if(r <= 3){ h.gold += 20; histGold(h, 20); floatText(h, '+20 Gold', 'gold-f'); axCnt(); }
    else if(r <= 5){ drawCards(h, 3); h.manaTurn = (h.manaTurn || 0) + 1;""", """    else if(r <= 3){ h.gold += 30; histGold(h, 30); floatText(h, '+30 Gold', 'gold-f'); axCnt(); }
    else if(r <= 5){ drawCards(h, 3); h.manaTurn = (h.manaTurn || 0) + 1;""")
R("""    else { h.gold += 20; histGold(h, 20); drawCards(h, 3); h.manaTurn = (h.manaTurn || 0) + 2; h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + 2); floatText(h, 'JACKPOT! +20 Gold, +2 Energy', 'gold-f'); axCnt(); }
  }
  checkHeroDeaths(); updateUnit(h);""", """    else { h.gold += 30; histGold(h, 30); drawCards(h, 3); h.manaTurn = (h.manaTurn || 0) + 2; h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + 2); floatText(h, '+30 Gold, +2 Energy', 'gold-f'); axCnt(); }
  }
  checkHeroDeaths(); updateUnit(h);""")

# Gegner-Limit: Slime King teilt sich nur, soweit Platz ist (höchstens 5 Gegner)
R("""    for(let k = 0; k < 2; k++){
      const m = makeEnemy(MINIONS.slimeling, e.mult);""", """    for(let k = 0; k < 2 && alive().length < MAX_ENEMIES; k++){
      const m = makeEnemy(MINIONS.slimeling, e.mult);""")

# Duel geht vor Taunt (Gladiator): Ziel/Anzeige des Duellgegners (Basis-Zielwahl atkTargets wird in duel.js umhuellt)
R("""const h = tauntHero(); if(!h || e.dead) return;""", """const h0 = tauntHero(), h = h0 && c3TauntTgt(e); if(!h || e.dead) return;""")
R("""const tx = tauntExtra(e); if(tx){ const tn = tauntHero();""", """const tx = tauntExtra(e); if(tx){ const tn = c3TauntTgt(e);""")
# Curtain Call (Marionettist) ist kein Angriff: kein Taunt-Zusatzschlag/-pfeil
R("""const tauntExtra = e => !e.dead && e.intent && !e.intent.dmg && tauntHero()""", """const tauntExtra = e => !e.dead && e.intent && !e.intent.dmg && !(e.elk === 'marionettist' && e.intent.elx === 'curtain') && tauntHero()""")
# Zielpfeile: gleiche Ziele zu einem Pfeil zusammenlegen (mit Zahl), z.B. Tangle/Mehrfachtreffer auf denselben Helden
R("""  if(!list.length) return;
  const st = $('#stage'), sr = st.getBoundingClientRect(), k = stageScale();""", """  if(!list.length) return;
  const arrN = new Map(); { const merged = []; for(const x of list){ const key = x[0].id + '|' + x[1]; if(arrN.has(key)) arrN.set(key, arrN.get(key) + 1); else { arrN.set(key, 1); merged.push(x); } } list = merged; }
  const st = $('#stage'), sr = st.getBoundingClientRect(), k = stageScale();""")
R("""    if(m !== 1) html += `<text x="${x2}" y="${y2 - 46}" text-anchor="middle" fill="#ff8a8a" font-size="16" font-weight="800" font-family="Inter,sans-serif">½</text>`;""", """    const nn = arrN.get(h.id + '|' + m) || 1, lab = (m !== 1 ? '½' : '') + (nn > 1 ? '\\u00d7' + nn : '');
    if(lab) html += `<text x="${x2}" y="${y2 - 46}" text-anchor="middle" fill="#ff8a8a" font-size="${nn > 1 ? 20 : 16}" font-weight="800" font-family="Inter,sans-serif">${lab}</text>`;""")
R("""    const tn = tauntHero();
    parts.push""", """    const tn = c3TauntTgt(e);
    parts.push""")
R("""Taunted: also attacks <b>${tn.name}</b>""", """${c3DuelTaunter(e) ? 'Duel' : 'Taunted'}: also attacks <b>${tn.name}</b>""")
R("""const tauntH = tauntH0 && !TAUNT_KEEPS.has(atkOf(it)) ? tauntH0 : null;""", """const duelH = c3DuelTaunter(e), tauntH = !TAUNT_KEEPS.has(atkOf(it)) ? (duelH || tauntH0) : null;""")
R("""`Taunted: <b>${T.name}</b> on""", """`${duelH ? 'Duel' : 'Taunted'}: <b>${T.name}</b> on""")
R("""if(tx && taunter === h)""", """if(tx && (c3DuelTaunter(e) || taunter) === h)""")
# 06.12.: Sonderschaden ausserhalb von it.dmg (Marionettist Curtain Call) in der Helden-Schadensvorschau: Hook incExtraHits(e, h) -> Liste roher Treffer
R("""if(tx && (c3DuelTaunter(e) || taunter) === h) list.push(hitFor(tx));""", """if(tx && (c3DuelTaunter(e) || taunter) === h){ const tx2 = c3TauntPrev(e, tx); if(tx2) list.push(hitFor(tx2)); }   // Taunt-Schlag nach noch liegenden Fallen
    try { if(typeof incExtraHits === 'function') for(const xv of incExtraHits(e, h)) list.push(hitFor(xv)); } catch(x){}""")
R("""(u.hero ? !!et : !!tauntHero())""", """(u.hero ? !!et : !!tauntHero() && !c3DuelTaunter(u))""")
# 19.12.: Treffer, die VOR der Gegneraktion fallen (Bramble-Grip-Tick), stehen vor dem Angriff in der Trefferliste (Guard-Reihenfolge)
R("""    const afx = v => { if(e.status.overgrown)""", """    try { if(typeof incPreHits === 'function') for(const xv of incPreHits(e, h)) list.push(hitFor(xv)); } catch(x){}
    const afx = v => { if(e.status.overgrown)""")

# Thief Lucky Streak: Wuerfe vor Schaden/Block der Karte; Schadensvorschau zeigt Bereich
R("""const KX = krPre(h, c, s, d, target, recipient);""", """const KX = krPre(h, c, s, d, target, recipient); await thRollPhase(h, c, s, d, KX, recipient);""")
R("""const rnd = !!(s.dmgMax || s.hitsMax || s.random || s.bonusRange || h.spec === 'drunkmaster' || S.affix === 'sandstorm');""", """const rnd = !!(s.dmgMax || s.hitsMax || s.random || s.bonusRange || h.spec === 'drunkmaster' || S.affix === 'sandstorm' || (s.ax && (s.ax.thRoll || s.ax.c3 === 'thAllIn')) || (typeof c3PvOpts === 'function' && c3PvOpts(s)));""")
R("""(typeof c3PvOpts === 'function' && c3PvOpts(s)));""", """(typeof c3PvOpts === 'function' && c3PvOpts(s)) || (typeof gamHas === 'function' && gamHas(s)));""")   # 09.12.: Gamble-Karten: Vorschau mit mehreren Wuerfen (Bereich)
# Acolyte: Whisper-Karten bleiben am Zugende auf der Hand
R("""const isRetain = c => !c.tmp && (() => { try { const s = stats(c); return !!(s.ax && s.ax.retain); } catch(e){ return false; } })();""", """const isRetain = c => (typeof swKeepSpark === 'function' && swKeepSpark(c)) || (!c.tmp && (() => { try { const s = stats(c); return !!(s.ax && s.ax.retain) || acHasWh(c); } catch(e){ return false; } })());""")
# Kartentexte kuerzen (Textfeld-Ueberlauf 02.12.)
exec(open('/home/claude/ev2/ovtext.py').read())
R("""    const rr = ['rare', 'rare', 'rare', 'epic', 'legendary'][Math.floor(rng() * 5)];
    const opts = pool.filter(k => CARDS[k].rarity === rr""", """    let rr = ['rare', 'rare', 'rare', 'epic', 'legendary'][Math.floor(rng() * 5)]; if(!(S.biomeIdx > 0) && rr === 'legendary') rr = 'epic';   // erstes Biom: Shop max. Epic
    const opts = pool.filter(k => CARDS[k].rarity === rr""")
# 01.01.2027 Nutzer: jeder Shop hat mindestens 1 Rare Gem (ab Biom 3 Epic) und 1 Epic-Karte; ersetzt die alte Rare-Garantie (shopguar.js)
s, _n = _re.subn(r"  const RI = r => RARITY_ORDER\.indexOf\(r\);[^\n]*\n  if\(!cards\.some[\s\S]*?\n  \}\n(?=  const offers)", "  shopGuarantee(h, pool, cards, gems, price);\n", s, count=1); assert _n == 1, 'shopGuarantee'
# ---- Gem-Hinweise mit Namen (02.12.) ----
R("""    if(s.makeRune){ const rn = rollRune(); h.gems.push(rn); updateCounters(); }""", """    if(s.makeRune){ const rn = rollRune(); h.gems.push(rn); rwShowGem(h, rn); updateCounters(); }""")
R("""      h.gems.push(ng); updateCounters();
    }""", """      h.gems.push(mfxGemUp(h, ng)); rwShowGem(h, ng); updateCounters();
    }""")
for _t in ('3', '5'): R("tier:%s}; h.gems.push(g); bonus.push(gemTitle(g)); }" % _t, "tier:%s}; h.gems.push(mfxGemUp(h, g)); bonus.push(gemTitle(g)); }" % _t)   # 01.01.2027: Gem Sense / Prospector auch hier
R("""h.gems.push(g); floatText(h, 'Gem!', 'gold-f');""", """h.gems.push(g); rwShowGem(h, g);""")
R("""h.gems.push(rn); if(!PREVIEW) floatText(h, '+1 Rune', 'gold-f'); updateCounters(); }""", """h.gems.push(rn); rwShowGem(h, rn); updateCounters(); }""")

# Dirty Money: +2 Schaden pro 20 Gold (goldAmt), Maximum verdoppelt (20 / Upgrade 24); Greedy Strike bleibt bei +1
R("""ax:{goldPer:20, goldMax:10, loseGold:20}, up:{dmg:2, ax:{goldMax:2}}, upText:'8 damage, max +12'}""", """ax:{goldPer:20, goldAmt:2, goldMax:20, loseGold:20}, up:{dmg:2, ax:{goldMax:4}}, upText:'8 damage, max +24'}""")
R("""L.push(`<b>+1</b> damage for every <b>${x.goldPer}</b> Gold you own""", """L.push(`<b${x.goldAmt > b('goldAmt') ? ' class="up"' : ''}>+${x.goldAmt || 1}</b> damage for every <b>${x.goldPer}</b> Gold you own""")
R("""a += Math.min(x.goldMax || 99, Math.floor(g / x.goldPer));""", """a += Math.min(x.goldMax || 99, Math.floor(g / x.goldPer) * (x.goldAmt || 1));""")

# 03.12.: Stormweaver-Umbau (ev2/c30/storm.js): Chain Lightning, Ziele (Rod/Branded), HUD-Zaehler
R("""    if(h.spec === 'stormweaver' && h.turnPlays % 3 === 0) addTempCard(h, 'sparkarrow', 1);   // Chain Lightning""", """    if(h.spec === 'stormweaver') swAfterPlay(h, c, s, d);   // Chain Lightning, Zaehler""")
R("""? Array.from({length:hits}, () => pick(alive())) : null;   // Ziele vorher würfeln""", """? Array.from({length:hits}, () => swPick(c, alive())) : null;   // Ziele vorher würfeln""")
R("""      if(u.spec === 'stormweaver'){ const n = (u.turnPlays || 0) % 3; html += `<div class="rh-spark" data-tip="Chain Lightning: ${n}/3 cards this turn – every 3rd card adds a Spark Arrow.">${SVG.spark.replace(/width="58" height="52"/, 'width="16" height="14"')}<b>${n}/3</b></div>`; }""", """      if(u.spec === 'stormweaver'){ html += swChainHud(u); }""")
R("""const pre = (s.random || h.spec === 'drunkmaster') && !s.aoe ?""", """const pre = (s.random || h.spec === 'drunkmaster' || (s.ax && s.ax.lowHp)) && !s.aoe ?""")   # 20.12.: Lowest-HP-Karten loesen ihr Ziel immer vorab auf (auch ohne Passiv)
# 04.12.: Momentum-Symbol (Ranger): Farbe wie der Kartentyp (Attack rot, Skill lila, Block blau, Power gelb), Rune-Typwechsel kommt ueber cardD
R("""const lt = u.lastType, kind = lt === 'attack' ? 'atk' : lt === 'block' ? 'blk' : lt ? 'skl' : 'none';""", """const lt = u.lastType, kind = lt === 'attack' ? 'atk' : lt === 'block' ? 'blk' : lt === 'buff' ? 'pwr' : lt ? 'skl' : 'none';""")
R("""const icon = {atk:SVG.sword(.3), blk:SVG.shield(.3), skl:RHUD_MAGIC, none:''}[kind];""", """const icon = {atk:SVG.sword(.3), blk:SVG.shield(.3), skl:RHUD_MAGIC, pwr:RHUD_POWER, none:''}[kind];""")
R("""const name = {atk:'an Attack', blk:'a Block card', skl:'a Skill', none:'nothing yet'}[kind];""", """const name = {atk:'an Attack', blk:'a Block card', skl:'a Skill', pwr:'a Power', none:'nothing yet'}[kind];""")
R("""(red = Attack, blue = Block, green = Skill).""", """(red = Attack, purple = Skill, blue = Block, yellow = Power).""")
R("""const RHUD_MAGIC = """, """const RHUD_POWER = `<svg width="16" height="16" viewBox="0 0 40 40"><path d="M20 3 L25 15 L38 16 L28 25 L31 37 L20 30 L9 37 L12 25 L2 16 L15 15Z" fill="#fff3c0"/></svg>`;
const RHUD_MAGIC = """)
# Nutzer 05.12.: Schaden/Debuffs der Mage-Ruestungen (Static/Flame/Frost Armor) zaehlen fuer den Helden (Statistik, Leaderboard)
R("""if(st.staticArmor) dealDamage(e, st.maxRange ? st.staticArmor : rand(1, st.staticArmor));""", """if(st.staticArmor) c3As(h, () => dealDamage(e, st.maxRange ? st.staticArmor : rand(1, st.staticArmor)));""")
R("""if(st.staticArmor){ dealDamage(e, st.maxRange ? st.staticArmor : rand(1, st.staticArmor)); }""", """if(st.staticArmor){ c3As(h, () => dealDamage(e, st.maxRange ? st.staticArmor : rand(1, st.staticArmor))); }""")
R("""if(st.flameArmor) applyStatus(e, 'burn', st.flameArmor);""", """if(st.flameArmor) c3As(h, () => applyStatus(e, 'burn', st.flameArmor));""", 2)
R("""if(st.frostArmor) applyStatus(e, 'ice', st.frostArmor);""", """if(st.frostArmor) c3As(h, () => applyStatus(e, 'ice', st.frostArmor));""", 2)
# Nutzer 05.12.: Dornen-Eigenschaden bei Einzelziel-Karten nur fuer das gerade anvisierte Ziel zeigen
R("""  const hurt = {};                                                   // eigener Schaden""", """  const hurt = {}, hurtBy = {};                                      // eigener Schaden""")
R("""if(r[e.id]) add(e.id, r[e.id]); addHurt(r);""", """if(r[e.id]) add(e.id, r[e.id]); addHurt(r); if(r._hurt){ const o = hurtBy[e.id] || (hurtBy[e.id] = {}); for(const k in r._hurt) o[k] = Math.max(o[k] || 0, r._hurt[k] || 0); }""")
R("""    const st = u.el.querySelector('.hudstack'); if(st) st.prepend(el); else u.el.appendChild(el); }
  for(const e of alive()){""", """    if(targeted){ const by = {}; for(const eid in hurtBy) by[eid] = hurtBy[eid][u.id] || 0; el.dataset.by = JSON.stringify(by); el.style.display = 'none'; }
    const st = u.el.querySelector('.hudstack'); if(st) st.prepend(el); else u.el.appendChild(el); }
  if(targeted) c3HurtSync();
  for(const e of alive()){""")
# Nutzer 05.12.: Fractured Halo Farben getauscht (Focused rot, Unstable gold)
R("""triggers Wrath.', M2_ART.haloIcon('#ffd24a')]""", """triggers Wrath.', M2_ART.haloIcon('#ff5a3a')]""")
R("""needed for Wrath.', M2_ART.haloIcon('#ff5a3a')]""", """needed for Wrath.', M2_ART.haloIcon('#ffd24a')]""")
# Nutzer 04.12.: kein roter Schwebetext beim Diener-Beschwoeren
R("""  floatText(h, `${sv.name}!`, 'crit-f');""", """""")
# 04.12.: Boss-Rework (Quell-Patches fuer ev2/c30/bosses2.js)
exec(open('/home/claude/ev2/bosses2.py').read())
# 04.12.: Event-Gegner (Quell-Patches fuer ev2/c30/eventfoes2.js)
exec(open('/home/claude/ev2/eventfoes2.py').read())
# 05.12.: Neue Gegnerfiguren (ev2/c30/eart), alte Koerper/Waffen/Elite-/Boss-Bilder raus
exec(open('/home/claude/ev2/enemyart.py').read())
R("""\n/* Einbau: art-Korrekturen der Entwürfe übernehmen""", '\n' + open(_D + 'eart/rework_1208.js').read() + """\n/* Einbau: art-Korrekturen der Entwürfe übernehmen""")   # 08.12.: Steingolems neu gezeichnet, einzeln abschaltbar (REWORK_1208)
R("""\n/* Einbau: art-Korrekturen der Entwürfe übernehmen""", '\n' + open(_D + 'eart/rework_1208b.js').read() + """\n/* Einbau: art-Korrekturen der Entwürfe übernehmen""")   # 08.12.: Teil 2 (Granite Titan, Crystal Giant, Steam Dreadnought, Dust Djinn, Brood Worm, Sandworm Ravager, Dust Devil), einzeln abschaltbar (REWORK_1208B)
R("""\n/* Einbau: art-Korrekturen der Entwürfe übernehmen""", '\n' + open(_D + 'eart/rework_1208c.js').read() + """\n/* Einbau: art-Korrekturen der Entwürfe übernehmen""")   # 08.12.: Teil 2b Geister/Fledermaeuse/Bones/Imp neu gezeichnet, einzeln abschaltbar (REWORK_1208C)
R("""\n/* Einbau: art-Korrekturen der Entwürfe übernehmen""", '\n' + open(_D + 'eart/rework_1208d.js').read() + """\n/* Einbau: art-Korrekturen der Entwürfe übernehmen""")   # 08.12.: Teil 4 Mirage Djinn, Colossal Sandworm, Hollow Crown Demon, Cactus Warlord, Khepri, Scarab Egg/Sun-Roller/Royal Scarab, Restless Dead, einzeln abschaltbar (REWORK_1208D)
R("""\n/* Einbau: art-Korrekturen der Entwürfe übernehmen""", '\n' + open(_D + 'eart/rework_1208e.js').read() + """\n/* Einbau: art-Korrekturen der Entwürfe übernehmen""")   # 08.12.: Teil 3B Phantom Duelist, Master of the House, Candle Imp, Herald, Blood Acolyte, Oilcan, Boiler Imp, Piston Brute, Rust Alchemist, einzeln abschaltbar (REWORK_1208E)
R("""\n/* Einbau: art-Korrekturen der Entwürfe übernehmen""", '\n' + open(_D + 'eart/rework_1219.js').read() + """\n/* Einbau: art-Korrekturen der Entwürfe übernehmen""")      # 19.12.: Nachtschicht-Grafiken Lich King/Phylactery, Necromancer, Vampire Lord, Bramble Golem, Briar Twins (Nutzer freigegeben)
exec(open('/home/claude/ev2/citadel_enemies.py').read())   # 06.12.: Clockwork Citadel Phase 2 (16 Gegner + Drone)

# 06.12.: Spark Arrow (Token, char ranger ohne spec) im Glossar nur unter Stormweaver, nicht bei jedem Ranger
R("""const all = Object.keys(CARDS).filter(k => CARDS[k].char === hid && !CARDS[k].custom && (!CARDS[k].spec || CARDS[k].spec === spid));""", """const all = Object.keys(CARDS).filter(k => CARDS[k].char === hid && !CARDS[k].custom && (!CARDS[k].spec || CARDS[k].spec === spid) && !(k === 'sparkarrow' && spid !== 'stormweaver'));""")
R("""const pool = Object.keys(CARDS).filter(k => !CARDS[k].custom && (!sub ||""", """const pool = Object.keys(CARDS).filter(k => !CARDS[k].custom && !(k === 'sparkarrow' && sub && sub.split(':')[1] !== 'stormweaver') && (!sub ||""")

# 06.12.: Runen-Fusion – Aktion 'runefuse' im Reduzierer (Logik in c30/runefuse.js, rfuseApply)
R("""    case 'fuse': {                                     // 3 Edelsteine""", """    case 'runefuse': return rfuseApply(h, a);
    case 'fuse': {                                     // 3 Edelsteine""")

# 06.12.: Oberflaechen-Pruefung (Bereich 6): Texte, Plural, Mittelpunkt
R("""Servants with 20+ attack attack twice at the end of his turn.""", """From 20 attack, Servants attack twice.""")
R("""Servants with 20+ attack attack twice at the end of your turn.""", """From 20 attack, Servants attack twice.""")
R("""<h3>Choose one <span>· each hero for themselves</span></h3>""", """<h3>Choose one <span>(each hero for themselves)</span></h3>""")
R("""The heroes recover fully. ${ROOMS_PER_RUN - S.room} rooms to go.""", """The heroes recover fully. ${ROOMS_PER_RUN - S.room} room${ROOMS_PER_RUN - S.room === 1 ? '' : 's'} to go.""")
R("""ignored for ${S.hydrated} fights`""", """ignored for ${S.hydrated} fight${S.hydrated === 1 ? '' : 's'}`""")
R("""`${h.name}: ${h.deck.length} cards`""", """`${h.name}: ${h.deck.length} card${h.deck.length === 1 ? '' : 's'}`""")
R("""`Run – ${S.fight || 0} fights`""", """`Run – ${S.fight || 0} fight${(S.fight || 0) === 1 ? '' : 's'}`""")
R("""<div class="gt-only">${t.skillDebuff ? 'Attacks and Skills that hit enemies' : 'Attacks only'}""", """<div class="gt-only">${t.skillDebuff ? 'Works on Attacks and Skills that hit enemies' : 'Works on Attacks only'}""")
# 06.12.: Plural bei Zahl 1 (Zaehltexte aus Kartenwerten)
R("""Your next ${n(x.sentN, b('sentN'))} attacks against""", """Your next ${n(x.sentN, b('sentN'))} attack${c30pl(x.sentN)} against""")
R("""for ${m2v(x.scorchT, b('scorchT'))} turns.`]}""", """for ${m2v(x.scorchT, b('scorchT'))} turn${c30pl(m2v(x.scorchT, b('scorchT')))}.`]}""")
R("""gain ${m2v(x.lnHits, b('lnHits'))} hits.`]}""", """gain ${m2v(x.lnHits, b('lnHits'))} hit${c30pl(m2v(x.lnHits, b('lnHits')))}.`]}""")
R("""refreshed – ${tgt.m2scT} turns`""", """refreshed – ${tgt.m2scT} turn${c30pl(tgt.m2scT)}`""")
R("if(clsOf(h.id) === 'eldritch' && eldritchTurnStart(h)) continue;", "if(typeof hdbTurnSkip === 'function' && hdbTurnSkip(h)) continue;\nif(clsOf(h.id) === 'eldritch' && eldritchTurnStart(h)) continue;")   # 10.12. Paket 6: eingefrorener Held setzt den Zug aus
exec(open('/home/claude/ev2/aimfx.py').read())   # 06.12.: cardHitGroup/tauntPeek gemeinsam fuer playCard + aimfx.js
exec(open('/home/claude/ev2/music3.py').read())   # 21.12.: Musik-Engine v3 (ersetzt die alte Oszillator-Musik von 06.12.)
# 09.12.: Starlight Constellation +50 % (8 -> 12 pro empowered Tick)
R("recipient.status.constel = (recipient.status.constel || 0) + 8;", "recipient.status.constel = (recipient.status.constel || 0) + (x.constelV || 12);")
R("v += (t.status.constel || 8);", "v += (t.status.constel || 12);")
R("""'3rd'} heal-over-time tick on the target heals <b>8</b> more.`""", """'3rd'} heal-over-time tick on the target heals <b${(x.constelV || 12) > 12 ? ' class="up"' : ''}>${x.constelV || 12}</b> more.`""")

# 10.12.: Endboss Paket 1+2 (c30/finvote.js): Aktion 'deeper' mit Aufloese-Animation + Raum-40-Zweig, Aktion 'finready', victory() ohne runWon solange Abstimmung offen
R("""      if(end) return runWon();
      return enterMap();
    }""", """      await bvResolveFx(end);
      if(end){ finLeave(); return runWon(); }
      if(finDescend()) return;
      return enterMap();
    }
    case 'finready': return finReadyAct(a);""")
R("""if(wasBoss && S.room >= ROOMS_PER_RUN) return runWon();""", """if(wasBoss && S.room >= ROOMS_PER_RUN && !finOpen()) return finEndRun();""")
R("""The heroes recover fully. ${ROOMS_PER_RUN - S.room} room${ROOMS_PER_RUN - S.room === 1 ? '' : 's'} to go.""", """${finOpen() ? 'The heroes recover fully. Something stirs below.' : `The heroes recover fully. ${ROOMS_PER_RUN - S.room} room${ROOMS_PER_RUN - S.room === 1 ? '' : 's'} to go.`}""")
# 11.12.: Killing Rhythm / Dance of Death: fest eingeschriebene Zahlen als Datenwerte (ax.rhythmE, rhythmD, danceE), damit Gems sie erfassen (c30/gem_vals.js)
R("""'If you played <b>3+</b> cards this turn: gain <b>2</b> Energy, Invisible, Follow up.')); L.push(cnd(cndOn('cardsLess', 3), 'Else: draw <b>2</b> cards.')); }""", """`If you played <b>3+</b> cards this turn: gain <b>${x.rhythmE || 2}</b> Energy, Invisible, Follow up.`)); L.push(cnd(cndOn('cardsLess', 3), `Else: draw <b>${x.rhythmD || 2}</b> cards.`)); }""")
R("""if(AX.prior >= 3){ s.energy = (s.energy || 0) + 2; s.invis = true; } else s.draw = (s.draw || 0) + 2; }""", """if(AX.prior >= 3){ s.energy = (s.energy || 0) + (x.rhythmE || 2); s.invis = true; } else s.draw = (s.draw || 0) + (x.rhythmD || 2); }""")
R("""if(x.danceDiv) L.push(`Gain <b>1</b> Energy for every""", """if(x.danceDiv) L.push(`Gain <b>${x.danceE || 1}</b> Energy for every""")
R("""if(e) s.energy = (s.energy || 0) + e; }""", """if(e) s.energy = (s.energy || 0) + e * (x.danceE || 1); }""")
# 13.12.: Glossar Back Attack: Taunt lenkt um (Logik + Texte in ev2/tauntback.py; die Texte vom 12.12. entfallen)
R('Always hits the enemy at the back – no target needed.', 'Hits the enemy at the back, no target needed. Taunt redirects it.')
exec(open('/home/claude/ev2/tauntback.py').read())   # 13.12.: Back Attacks folgen Taunt (Spieler + Gegner)
exec(open('/home/claude/ev2/goldrad.py').read())   # 13.12.: Siegesgold fuer alle Helden gleich
# 13.12.: Schriften komplett eingebettet (c30/fonts.js) -> kein Abruf von Google Fonts mehr
s = _re.sub(r'<link[^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>\s*', '', s)
assert 'fonts.googleapis' not in s and 'fonts.gstatic' not in s, 'Google-Fonts-Verweis uebrig'
# 13.12.: Anomaly/Forge-Oberflaeche (c30/anforge.js): Forge mit offener Kartenwahl laeuft wie Anomaly innen ueber showEventWork
s = s.replace('</head>', '<style>' + open(_D + 'anforge.css').read() + '</style></head>', 1)
# 26.12. (Nutzer): Forge: nur der Host wertet auf; Anfragen von Gaesten dazu verwirft der Host
R("if(a.t === 'start' || !a.h || S.roles[a.h] !== g.slot) return;", "if(a.t === 'start' || !a.h || S.roles[a.h] !== g.slot) return;\n    if(a.t === 'ev' && (a.op === 'forge' || a.op === 'forgeview' || a.op === 'smithgo')) return;")
R("if(ev.type === 'anomaly' && ev.entered) return showEventWork(ev);", "if((ev.type === 'anomaly' && ev.entered) || (typeof anfForgeOn === 'function' && anfForgeOn(ev))) return showEventWork(ev);")
# 15.12.: Buddy-Event Koop-Desync: Wuerfel-Marke aus dem Spiel-Seed statt Uhrzeit (alte Spielstaende mit Zahl bleiben gueltig, nur Animations-Marke)
R("ev.rolled = Date.now();", "ev.rolled = 'b' + (_seed >>> 0);")
# 16.12.: Battle Adaptation: Auswahl-Optionen mit Gem-Werten (c30/gadapt_gems.js)
R("""<b>${k + 1}. ${o.name}</b><span>${o.text}</span></button>`).join('')}
    </div>`;
  $('#stage').appendChild(box);
  const done = id =>""", """<b>${k + 1}. ${o.name}</b><span>${glAdaptTxt(st, o)}</span></button>`).join('')}
    </div>`;
  $('#stage').appendChild(box);
  const done = id =>""")

def _RO(a, b):
    global s
    if s.count(a) == 1: s = s.replace(a, b)   # Altfassung evtl. schon ersetzt (Zweitfassung)
# 19.12.: Lingering Dreams nur noch durch die Angriffe des Dreamweavers selbst (andere Helden stapeln Dream nicht mehr hoch)
_n0 = s.count("t.status.dream && !dreamTouched.has(t) && living().some(x => x.spec === 'dreamweaver')")
s = s.replace("t.status.dream && !dreamTouched.has(t) && living().some(x => x.spec === 'dreamweaver')", "t.status.dream && !dreamTouched.has(t) && h && h.spec === 'dreamweaver'")
_n1 = s.count("if(e.status.dream && living().some(x => x.spec === 'dreamweaver')) addDream(e, 1);")
s = s.replace("if(e.status.dream && living().some(x => x.spec === 'dreamweaver')) addDream(e, 1);", "if(e.status.dream && h && h.spec === 'dreamweaver') addDream(e, 1);")
s = s.replace("Whenever ANY hero\\'s attack hits an enemy that has Dream, it gains +1 Dream (once per card).", "Whenever your attack hits an enemy that has Dream, it gains +1 Dream (once per card).")
assert _n0 == 1 and _n1 == 2, (_n0, _n1)
# 16.12.: Lightning-Edelstein: Filtertext "Cards that deal damage" statt "Attacks only" (T.onlyLabel; Filter selbst unveraendert, attackOnly + canSocket0 lassen Karten mit direktem Schaden zu)
_RO("""${t.attackOnly ? `<div class="gt-only">Attacks only${t.noAoe""", """${t.attackOnly ? `<div class="gt-only">${t.onlyLabel || 'Attacks only'}${t.noAoe""")
_RO("""${T.attackOnly ? '<span class="gt-only"> (Attacks only' + (T.noAoe""", """${T.attackOnly ? '<span class="gt-only"> (' + (T.onlyLabel || 'Attacks only') + (T.noAoe""")
R("""(t.skillDebuff ? 'Attacks and single-target Skills' : 'Attacks only') + (t.noAoe ? ' (not ALL-enemy)' : '') : ''].filter(Boolean)""", """(t.onlyLabel || (t.skillDebuff ? 'Attacks and single-target Skills' : 'Attacks only')) + (t.noAoe ? ' (not ALL-enemy)' : '') : ''].filter(Boolean)""")
# 16.12.: Gegner-Cleanse (Heiler: cleanse/cleanseHalf) entfernt nur entfernbare Debuffs (Schloss/Unremovable bleibt, z. B. Duel)
R("""const n = o => ENEMY_DEBUFFS.reduce((s, k) => s + (o.status[k] || 0), 0);""", """const n = o => ENEMY_DEBUFFS.reduce((s, k) => s + (sbLocked(o, k) ? 0 : (o.status[k] || 0)), 0);""")
R("""const has = ENEMY_DEBUFFS.filter(k => w.status[k] && !(k === 'poison' && c3Sealed(w))).sort(""", """const has = ENEMY_DEBUFFS.filter(k => w.status[k] && !(k === 'poison' && c3Sealed(w)) && !sbLocked(w, k)).sort(""")
# 22.12.: Bleed tickt wie Burn zum eigenen Zugstart (Helden: startTeamTurn, Gegner: enemyTurn) statt zum Rundenbeginn (warrior.js krBleedTick)
R("""h.status.burn--; updateUnit(h); }
  if(burned) await sleep(400);""", """h.status.burn--; updateUnit(h); }
  for(const h of living()) if(krBleedTick(h)) burned = true;
  if(burned) await sleep(400);""")
R("""    if(m2EnemyTick(e)){ killEnemy(e); await sleep(300); continue; }
    if(e.mindStun){""", """    if(krBleedTick(e)){ await sleep(350); if(e.hp <= 0){ killEnemy(e); await sleep(300); continue; } if(e.boss) await checkBossPhase(e); }
    if(m2EnemyTick(e)){ killEnemy(e); await sleep(300); continue; }
    if(e.mindStun){""")
# 24.12.: Leistung: keine Attribut-Auswahl auf style mehr (sonst prueft der Browser bei jeder Stilaenderung jeder Figur alle Regeln)
_i = s.index('function gxBuffBump(u, sb){'); _j = s.index("ic.animate([{transform:'none'}", _i); assert _j - _i < 1400; s = s[:_j] + 'ic._bmp = ' + s[_j:]   # statusbar.js bricht sie gezielt ab
# Eigene Klasse fuer den HUD: die Regel "#hud.idle …>*:not(#menuBtn)" machte bei jedem Wechsel von .idle an einem Helden dessen ganze Figur (bis 1000 Teile) neu berechnungspflichtig
R("#hud.idle .fightLbl,#hud.idle>div:nth-child(2),#hud.idle>div:last-child>*:not(#menuBtn){", "#hud.hudidle .fightLbl,#hud.hudidle>div:nth-child(2),#hud.hudidle>div:last-child>*:not(#menuBtn){")
R("$('#hud').classList.toggle('idle', !S.runActive);", "$('#hud').classList.toggle('hudidle', !S.runActive);")
R("$('#hud').classList.add('idle'); document.body", "$('#hud').classList.add('hudidle'); document.body")
# Heldenleiste: gleiche Helden -> nur Klassen und Beschriftung nachziehen; ausserhalb des Heldenzugs nur unsichtbar schalten. Der Neubau (rund 3000 SVG-Teile) kostete je Kartenwechsel und Rundenbeginn 30 bis 80 ms
R("""  if(list.length < 2){ box.innerHTML = ''; return; }
  box.innerHTML = list.map((x, k) => `<button class="hsw """, """  const B = [...box.children], art = x => x.spec && SPEC_ART[x.spec] ? SPEC_ART[x.spec] : SVG[clsOf(x.id)];
  if(list.length < 2){ if(!B.length || box._off) return; if(!S.runActive || !S.enemies || !S.enemies.length){ box.innerHTML = ''; return; }
    box._off = 1; box.style.opacity = 0; box.style.transform = 'translateX(-400px)'; B.forEach(b => { b.classList.remove('mh-spent', 'mh-ready'); b.querySelectorAll('.mhb,.cwhd').forEach(e => e.remove()); }); return; }
  if(box._off){ box._off = 0; box.style.opacity = box.style.transform = ''; }
  if(B.length === list.length && B.every((b, i) => b.dataset.id === String(list[i].id) && b._art === art(list[i]))){
    B.forEach((b, i) => { const x = list[i], n = heroLabel(x.id); b.classList.toggle('on', S.active === x.id); b.classList.toggle('done', !!x.turnDone); if(b._lab !== n){ b._lab = n; b.title = `Show ${n}'s hand (Tab switches heroes)`; b.querySelector(':scope > span').innerHTML = n; } }); return; }
  box.innerHTML = list.map((x, k) => `<button class="hsw """)
R("""  box.querySelectorAll('.hsw').forEach(b => b.onclick = ev => { ev.stopPropagation(); switchHero(b.dataset.id); });""", """  box.querySelectorAll('.hsw').forEach((b, i) => { b._art = art(list[i]); b._lab = heroLabel(list[i].id); b.onclick = ev => { ev.stopPropagation(); if(!box._off) switchHero(b.dataset.id); }; });""")
R('<button id="vBack" style="display:none">', '<button id="vBack" class="vb0" style="display:none">')
R("b.style.display = fn ? '' : 'none'; if(fn) b.innerHTML = `← ${label || 'Back'}", "b.style.display = fn ? '' : 'none'; b.classList.toggle('vb0', !fn); if(fn) b.innerHTML = `← ${label || 'Back'}")
_i = s.rfind('</body>'); s = s[:_i] + '<script>\n' + open(_D + 'nightmarefx.js').read() + '\n</script>' + s[_i:]   # 23.12.: Dream und Nightmare auf Gegnern (Mond, Auge, Tentakel); eigenes Skript hinter dem Hauptskript, braucht DBF_FX und HRS
_i = s.rfind('</body>'); s = s[:_i] + '<script>\n' + open(_D + 'dbffx.js').read() + open(_D + 'dbffx2.js').read() + '\n</script>' + s[_i:]   # 24.12.: Auftragen von Debuffs als Moment an der Figur; braucht FROSTICE.sil, HRS, DBF_FX (nach nightmarefx.js)
_i = s.rfind('</body>'); s = s[:_i] + '<script>\n' + open(_D + 'lightfx.js').read() + '\n</script>' + s[_i:]   # 22.12.: Lichteffekte (Quellen, Strahlen, Lichtkante, Schatten); eigenes Skript hinter allem anderen
R("handHover = c.id; showKeywords(el, c); });", "handHover = c.id; kwGleich(el, c); });")
R("const bh0 = box.offsetHeight, bw0 = box.offsetWidth || w;", "const [bh0, bw0] = window.kwMass ? kwMass(box, w, list) : [box.offsetHeight, box.offsetWidth || w];")
# Reine Auffrischungen der Hand einmal je Bild (handtakt.js)
R("  renderHand(); try { showBlackMarket();", "  (window.handSpaet || renderHand)(); try { showBlackMarket();")
R("  renderHand();\n  for(const e of S.enemies) if(e.boss && !e.dead) await checkBossPhase(e);", "  handSpaet();\n  for(const e of S.enemies) if(e.boss && !e.dead) await checkBossPhase(e);")
R("  if(s.drawAll){ for(const x of living()) if(x !== h) drawCards(x, s.drawAll); drawCards(h, s.drawAll); }\n  renderHand(); heroList()", "  if(s.drawAll){ for(const x of living()) if(x !== h) drawCards(x, s.drawAll); drawCards(h, s.drawAll); }\n  handSpaet(); heroList()")
R("if(u) setTimeout(() => syncRage(u), 0);", "if(u) rageSpaet(u);")
R("function updateUnit(u){ if(PREVIEW) return;", "const RAGE_Q = new Set(); function rageSpaet(u){ if(!RAGE_Q.size) setTimeout(() => { const L = [...RAGE_Q]; RAGE_Q.clear(); L.forEach(syncRage); }, 0); RAGE_Q.add(u); }\nfunction updateUnit(u){ if(PREVIEW) return;")
R("\n  renderHand();\n  const recipient = (target", "\n  handSpaet(); if(!PREVIEW) await sleep(0);   // Browser zwischendurch zeichnen lassen\n  const recipient = (target")
# 25.12.: Ausspielen fluessiger: unveraenderte Handkarten bleiben stehen (nur Faecher, Tastenziffer und Zustand nachziehen) statt die ganze Hand neu zu bauen; Klick und Ziehen lesen ihren Platz aus der Hand
# 26.12.: Hand kartenweise pruefen (handtakt.js)
_m = __import__('re').findall(r"if\((h\.turnDone \|\|[^\n]{10,600}?)\) el\.classList\.add\('unplayable'\);", s); assert len(_m) == 1, ('handsperre', len(_m)); s = s.replace('if(' + _m[0] + ") el.classList.add('unplayable');", "if(handSperre(h, c)) el.classList.add('unplayable');")
R("function renderHand(newIds = []){", "const handSperre = (h, c) => !!(" + _m[0] + ");\nfunction renderHand(newIds = []){")
R("  const margin = Math.min(-7, (790 - n*140) / (2*Math.max(n,1)));", "  if(window.HAND_GLEICH && !newIds.length) return;\n  const margin = Math.min(-7, (790 - n*140) / (2*Math.max(n,1)));")
R("    const el = makeCard(c);\n    const off = i - (n-1)/2;\n", "    const el = makeCard(c); el._kern = svgSig(el.outerHTML);\n    const off = i - (n-1)/2, platz = () => { const k = [...hand.children].filter(e => e._card).indexOf(el); return k < 0 ? i : k; };\n")
R("onCardClick(i); });\n    el.addEventListener('pointerdown', ev => dragDown(ev, i));", "onCardClick(platz()); });\n    el.addEventListener('pointerdown', ev => dragDown(ev, platz()));")
R("oldEls[k]._card === els[k]._card && !oldEls[k]._out)) return;", "oldEls[k]._card === els[k]._card && !oldEls[k]._out)){ els.forEach(e => { e._weg = true; }); return; }")
R("el.classList.add('keephov'); showKeywords(el, el._card); } });", "el.classList.add('keephov'); if(el !== still) showKeywords(el, el._card); } });")
R("if(!el.isConnected){ if(tries < 20) fitCardDesc(el, tries + 1); return; }", "if(!el.isConnected){ if(tries < 20 && !el._weg) fitCardDesc(el, tries + 1); return; }", 2)   # verworfene Vergleichskarten nicht 20 Bilder lang verfolgen
R("  hand.innerHTML = ''; hideLinkGhost();\n", """  const altK = new Map(); oldEls.forEach(e => { if(e._card && e._kern && !e._out) altK.set(e._card, e); }); let still = null;
  els.forEach((el, k) => { const o = altK.get(el._card); if(!o || newIds.includes(el._card.id)) return;
    if(o._kern !== el._kern){ if(o.classList.contains('playing')) el.classList.add('playing'); return; }
    for(const f of ['unplayable', 'spectate', 'selected', 'dragging']) if(o.classList.contains(f) !== el.classList.contains(f)) o.classList.toggle(f);
    const p0 = o.style.margin + o.style.getPropertyValue('--r'); o.style.margin = el.style.margin; for(const v of ['--r', '--y']) if(o.style.getPropertyValue(v) !== el.style.getPropertyValue(v)) o.style.setProperty(v, el.style.getPropertyValue(v));
    const a = o.querySelector(':scope > .ckey'), b = el.querySelector(':scope > .ckey'); if(a && b){ if(a.textContent !== b.textContent) a.textContent = b.textContent; } else if(a) a.remove(); else if(b) o.appendChild(b);
    if(old && old.length === sig.length && kwFor === o && p0 === o.style.margin + o.style.getPropertyValue('--r')) still = o;
    el._weg = true; els[k] = o; });
  { const da = new Set(els); [...hand.childNodes].forEach(e => { if(!da.has(e)) e.remove(); }); let z = hand.firstChild; els.forEach(el => { if(z === el) z = z.nextSibling; else hand.insertBefore(el, z); }); } hideLinkGhost();
""")
R("  els.forEach(el => { hand.appendChild(el); if(handHover", "  els.forEach(el => { if(handHover")
# 30.12. Speicherleck: die Kartenlisten eines Aufbaus haengen an den Klick-Hoerern der Karten. Jede Hand hielt so die vorige fest und diese die davor (Kette bei jedem Heldenwechsel)
R("  const kh = els.find(el => el.classList.contains('keephov'));", "  let kh = els.find(el => el.classList.contains('keephov'));")
R("hideKeywords(); hideLinkGhost(); } }));\n", "hideKeywords(); hideLinkGhost(); } kh = null; }));\n")
R("  hand._sig = sig;\n", "  hand._sig = sig; els.length = oldEls.length = 0; altK.clear(); still = null;\n")
_i = s.rfind('</body>'); s = s[:_i] + '<script>\n' + open(_D + 'takt.js').read() + '\n</script>' + s[_i:]   # 25.12.: gemeinsamer 30er-Takt fuer Dauerbewegung, die der Haupt-Thread zeichnet
_i = s.rfind('</body>'); s = s[:_i] + '<script>\n' + open(_D + 'handtakt.js').read() + '\n</script>' + s[_i:]   # 25.12.: Hand und Stichwort-Tafel ohne doppelte Arbeit
_i = s.rfind('</body>'); s = s[:_i] + '<script>\n' + open(_D + 'camprest.js').read() + '\n</script>' + s[_i:]   # 24.12.: Lagerfeuer-Moment (Rasten, Entsockeln, Verbessern); umhuellt postFlow ganz aussen
# 25.12.: Edelsteine: dunkler Aussenrand, Facetten als Flaechen statt weisser Linien ueber dem Motiv (auch klein lesbar)
R("""stroke="${r}" stroke-width="${size>24?2.5:3.5}" stroke-linejoin="round" ${g.fleeting""", """stroke="#120a1c" stroke-width="${size>24?6:7}" stroke-linejoin="round"/><path d="M7 15 L14 6 H26 L33 15 L20 35Z" fill="${c}" ${g.fleeting ? 'fill-opacity=".75"' : ''} stroke="${r}" stroke-width="${size>24?2.6:3.4}" stroke-linejoin="round" ${g.fleeting""")
R("""    <path d="M7 15 H33 M14 6 L17 15 L20 35 L23 15 L26 6" stroke="rgba(255,255,255,.5)" stroke-width="1.2" fill="none"/><path d="M14 6 L17 15 H7Z" fill="rgba(255,255,255,.4)"/></svg>`;""", """    <path d="M14.4 7.300L16.800 15H8.700Z" fill="rgba(255,255,255,.42)"/><path d="M14.400 7.300H25.600L23.200 15H16.800Z" fill="rgba(255,255,255,.2)"/><path d="M8.700 15H16.800L20 33Z" fill="rgba(255,255,255,.08)"/><path d="M31.300 15H23.200L20 33Z" fill="rgba(14,4,30,.34)"/><path d="M25.600 7.300L31.300 15H23.200Z" fill="rgba(14,4,30,.14)"/></svg>`;""")
s = s.replace('</head>', '<style>' + open(_D + 'screens3.css').read() + '</style></head>', 1)   # 25.12.: screens3.js
_i = s.rfind('</body>'); s = s[:_i] + '<script>\n' + open(_D + 'screens3.js').read() + '\n</script>' + s[_i:]   # 25.12.: Heldenwahl und Koop-Lobby neu (nur Anzeige), eigene Options-Symbole
_i = s.rfind('</body>'); s = s[:_i] + '<script>\n' + open(_D + 'leicht.js').read() + '\n</script>' + s[_i:]   # 25.12.: weniger Elemente im Kampf (Titelbild und geschlossene Fenster ausgelagert, Heldenleiste als Bilder); nach allen Huellen von showTitle und renderHeroSwitch
for _m in ('siegnetz.js',): _i = s.rfind('</body>'); s = s[:_i] + '<script>\n' + open(_D + _m).read() + '\n</script>' + s[_i:]   # 26.12.: siegnetz: Sieg nach jeder Aktion pruefen
# 26.12.: Forge: Schmied erst nach der Upgrade-Anzeige (smithgo.js)
R("      hideEventScreens();\n      await banner('The blacksmith is back!'", "      if(!window.__SIM && !PREVIEW){ ev.smith = 1; return; }\n      hideEventScreens();\n      await banner('The blacksmith is back!'")
# 26.12.: Funken der Elementar-Anzeige: Leuchten liegt auf Symbol und Funken einzeln, nicht auf beiden zusammen. Sonst rechnete der Browser den Filter in jedem Bild neu
R(".m2el.on{filter:drop-shadow(0 0 4px currentColor)}", ".m2el.on>svg{filter:drop-shadow(0 0 4px currentColor)}.m2el.on .m2p{filter:drop-shadow(0 0 4px currentColor);will-change:transform,opacity}")
for _m in ('figmal.js', 'smithgo.js', *(['forgereveal.js'] if _os.path.exists(_D + 'forgereveal.js') else [])): _i = s.rfind('</body>'); s = s[:_i] + '<script>\n' + open(_D + _m).read() + '\n</script>' + s[_i:]   # 26.12.: Heldenfiguren im Nebenprozess zeichnen
_i = s.rfind('</body>'); s = s[:_i] + '<script>\n' + open(_D + 'figbild.js').read() + '\n</script>' + s[_i:]   # 26.12.: ruhende Helden aus gespeicherten Bildern
_i = s.rfind('</body>'); s = s[:_i] + '<script>\n' + open(_D + 'wandbild.js').read() + '\n</script>' + s[_i:]   # 26.12.: Kampfhintergrund in eigenem Thread (WebGL-Worker)
_i = s.rfind('</body>'); s = s[:_i] + '<script>\n' + open(_D + 'vorzeichnen.js').read() + '\n</script>' + s[_i:]   # 26.12.: Unschärfen und Verlaufslinien beim Start einmal zeichnen
_i = s.rfind('</body>'); s = s[:_i] + '<script>\n' + open(_D + 'sanbar.js').read() + '\n</script>' + s[_i:]   # 26.12.: Sanity-Leiste des Acolyten neu
# zufallsziel (26.12.): Schadensvorschau: zufaellig gewaehlte Gegner (Tumult u. a.) bekommen nie einen sicheren Totenkopf, nur "?"; sobald ein Zufallsziel vorkommt, 12 Verlaeufe statt einem
for _a, _b in (
  ("const pick = a => a[Math.floor(rng()*a.length)];", "const pick = a => { const x = a[Math.floor(rng()*a.length)]; if(PREVIEW && window.PV_RT && a.length > 1 && S.enemies && S.enemies.includes(x)) PV_RT.add(x.id); return x; };"),
  ("const tt = tauntEnemy(); if(target && s.dmg", "window.PV_RT = new Set(); const tt = tauntEnemy(); if(target && s.dmg"),
  ("dead:!!e.dead || e.hp <= 0, redirect:", "dead:!!e.dead || e.hp <= 0, rt:!!(window.PV_RT && PV_RT.has(e.id)), redirect:"),
  ("  const seeds = rnd ? Array.from({length:12}, (_, k) => (_seed + 7919 * (k + 1)) | 0) : [null];", "  const S12 = () => Array.from({length:12}, (_, k) => (_seed + 7919 * (k + 1)) | 0); let seeds = rnd ? S12() : [null], zz = false;"),
  ("x.dead += r.dead ? 1 : 0; x.n++;", "x.dead += r.dead ? 1 : 0; x.n++; if(r.rt) x.rt = zz = true;"),
  ("  for(const sd of seeds){\n    if(targeted){", "  for(let si = 0; si < seeds.length; si++){ const sd = seeds[si];\n    if(targeted){"),
  ("' + kind + (x.dead === x.n ? ' lethal' : '');", "' + kind + (x.dead === x.n && !x.rt ? ' lethal' : '');"),
  ("const skull = x.dead === x.n ? `", "const skull = x.dead === x.n && !x.rt ? `"),
): assert s.count(_a) == 1, ('zufallsziel', s.count(_a), _a); s = s.replace(_a, _b)
_a = "    if(tok !== pvToken) return;\n  }\n  if(tok !== pvToken || !DRAG.active) return;"; assert s.count(_a) == 1, ('zufallsziel', s.count(_a))
s = s.replace(_a, "    if(tok !== pvToken) return;\n    if(sd == null && zz){ for(const o of [res, hurt, hurtBy, healT]) for(const k in o) delete o[k]; heal0 = null; seeds = S12(); si = -1; }   /* Zufallsziel entdeckt: mit mehreren Verlaeufen neu */\n  }\n  if(tok !== pvToken || !DRAG.active) return;")
# shopsparsam (26.12.): im Laden entsteht bei jeder Aktion (auch der Mitspieler) nur neu, was sich geaendert hat; Karten und Gem-Angebote bleiben stehen
for _a, _b in (
  ("  roomScreen.className = 'show shop shopx shx sms' + (carv ? ' carv' : '');", "  const vw = !mine(h.id) || !!(p.ready || p.readySent || p.shopDone), ui1 = roomScreen.querySelector('.shx-ui'), same = !!(ui1 && ui1._sk && ui1._sk[0] === h && ui1._sk[1] === p && ui1._sk[2] === vw && ui1._sk[3] === carv && roomScreen.classList.contains('show') && roomScreen.classList.contains('sms') && ui1.querySelector('#shopCards') && ui1.querySelector('.shx-sell'));\n  if(!same) roomScreen.className = 'show shop shopx shx sms' + (carv ? ' carv' : '');"),
  ("  ui.innerHTML = `<div class=\"shx-head\"><div><div class=\"shx-kick\">${carv ?", "  const shHtml = `<div class=\"shx-head\"><div><div class=\"shx-kick\">${carv ?"),
  ("  const cr = $('#shopCards'), gr = $('#shopGems'), sr = $('#shopSell');", "  if(same){ const t = document.createElement('template'); t.innerHTML = shHtml; ui.querySelector('.shx-sell').replaceWith(t.content.querySelector('.shx-sell')); } else ui.innerHTML = shHtml;\n  ui._sk = [h, p, vw, carv];\n  const shPut = (row, i, it, k, mk) => { const sig = [k, it.price, it.full, !!it.sold, h.gold < it.price, !!it.lay].join('|'), o = row.children[i]; if(same && o && o._sig === sig && o._it === it){ o.querySelectorAll('.mfx-lay').forEach(e => e.remove()); o.classList.remove('mfx-frozen'); return; } const w = mk(); w._sig = sig; w._it = it; if(o) o.replaceWith(w); else row.appendChild(w); };\n  const cr = $('#shopCards'), gr = $('#shopGems'), sr = $('#shopSell');"),
  ("  sh.cards.forEach((it, i) => {\n    const w = document.createElement('div'); w.className = 'shop-item'", "  sh.cards.forEach((it, i) => shPut(cr, i, it, it.key + (it.foil ? '*' : ''), () => {\n    const w = document.createElement('div'); w.className = 'shop-item'"),
  ("    cr.appendChild(w);\n  });\n  if(!sh.cards.length)", "    return w;\n  }));\n  while(cr.children.length > sh.cards.length) cr.lastElementChild.remove();\n  if(!sh.cards.length)"),
  ("  sh.gems.forEach((it, i) => {\n    const w = document.createElement('div'); w.className = 'shop-item gemitem'", "  sh.gems.forEach((it, i) => shPut(gr, i, it, it.gem.id + it.gem.type + it.gem.tier, () => {\n    const w = document.createElement('div'); w.className = 'shop-item gemitem'"),
  ("    gr.appendChild(w);\n  });\n", "    return w;\n  }));\n  while(gr.children.length > sh.gems.length) gr.lastElementChild.remove();\n"),
  ("  ui.querySelectorAll('.card').forEach(c => { try { fitCardDesc(c); } catch(e){} });\n  ui.scrollTop = keep;", "  ui.querySelectorAll('.card').forEach(c => { if(c._shf) return; c._shf = 1; try { fitCardDesc(c); } catch(e){} });\n  if(!same) ui.scrollTop = keep;"),
  ("if(pr && !w.classList.contains('sold')) pr.insertAdjacentHTML('afterbegin', LOCK); });", "if(pr && !w.classList.contains('sold') && !pr.querySelector('.shs-lk')) pr.insertAdjacentHTML('afterbegin', LOCK); });"),
): assert s.count(_a) == 1, ('shopsparsam', s.count(_a), _a); s = s.replace(_a, _b)
# ziehfluessig (26.12.): gezogene Karte als eigene Ebene verschieben (kein Layout, kein Neuzeichnen je Mausbewegung); Schadensvorschau rechnet in Haeppchen
for _a, _b in (
  ("  DRAG.ghost.style.left = ev.clientX + 'px'; DRAG.ghost.style.top = ev.clientY + 'px';", "  DRAG.ghost.style.translate = ev.clientX + 'px ' + ev.clientY + 'px';"),
  ("  document.body.appendChild(g); DRAG.ghost = g;\n", "  g.style.left = g.style.top = '0'; g.style.willChange = 'translate'; g.style.translate = DRAG.x + 'px ' + DRAG.y + 'px';\n  document.body.appendChild(g); DRAG.ghost = g;\n"),
  ("  dmgPreviewClear(); const tok = pvToken;\n", "  dmgPreviewClear(); const tok = pvToken; let pvT = performance.now(); const pvLuft = async () => { if(performance.now() - pvT > 5){ await new Promise(r => setTimeout(r, 0)); pvT = performance.now(); } return tok === pvToken; };\n"),
  ("if(targeted){ for(const e of alive()){ const r = await simulatePlay(", "if(targeted){ for(const e of alive()){ if(!await pvLuft()) return; const r = await simulatePlay("),
  ("else if(heroT){ for(const u of [...living(), allyGolem()].filter(Boolean)){ const r = await simulatePlay(", "else if(heroT){ for(const u of [...living(), allyGolem()].filter(Boolean)){ if(!await pvLuft()) return; const r = await simulatePlay("),
  ("else { const r = await simulatePlay(h.id, c.id, null, sd);", "else { if(!await pvLuft()) return; const r = await simulatePlay(h.id, c.id, null, sd);"),
): assert s.count(_a) == 1, ('ziehfluessig', s.count(_a), _a); s = s.replace(_a, _b)
# tumultvorschau (26.12.): je mehr Treffer, desto teurer jeder Verlauf (mal Gegner, mal 12). Nach 60 ms Rechenzeit genuegen die bisherigen Verlaeufe, mindestens 3
for _a, _b in (
  ("const tok = pvToken; let pvT = performance.now();", "const tok = pvToken; let pvZ = 0, pvT = performance.now();"),
  ("if(performance.now() - pvT > 5){ await", "const pvD = performance.now() - pvT; if(pvD > 5){ pvZ += pvD; await"),
  ("    if(sd == null && zz){ for(const o of [res", "    if(sd != null && si >= 2 && pvZ > 60) break;\n    if(sd == null && zz){ for(const o of [res"),
): assert s.count(_a) == 1, ('tumultvorschau', s.count(_a), _a); s = s.replace(_a, _b)
# spannevorschau (02.01., Nutzer): die Vorschau wuerfelte 3 bis 12 Verlaeufe; fielen sie gleich aus (Lightning-Gem), stand ein fester Wert da. Zwei Verlaeufe rechnen jetzt den kleinsten und den groessten Wurf,
# und wuerfelt eine Karte erst im Ablauf (weitergegebener Lightning-Gem), wird sie ebenfalls als Zufall behandelt
for _a, _b in (
  ("const rand = (a,b) => Math.floor(rng()*(b-a+1))+a;", "const PVR = {ext:{}, m:0, used:false};\nconst rand = (a,b) => { const v = Math.floor(rng()*(b-a+1))+a; if(!PREVIEW || !(b > a)) return v; PVR.used = true; return PVR.m ? (PVR.m < 0 ? a : b) : v; };"),
  ("    if(seed != null) _seed = seed;\n    const h = S.heroes[heroId]; const i = h ?", "    if(seed != null) _seed = seed; PVR.m = seed != null && PVR.ext[seed] || 0; PVR.used = false;\n    const h = S.heroes[heroId]; const i = h ?"),
  ("    PREVIEW = false;\n  }\n  return out;\n}\nlet pvToken", "    PREVIEW = false; PVR.m = 0;\n  }\n  Object.defineProperty(out, '_wurf', {value:PVR.used});\n  return out;\n}\nlet pvToken"),
  ("const S12 = () => Array.from({length:12}, (_, k) => (_seed + 7919 * (k + 1)) | 0);", "const S12 = () => { const lo = (_seed + 104729) | 0, hi = (_seed + 224737) | 0; PVR.ext = {[lo]:-1, [hi]:1}; return [lo, hi, ...Array.from({length:12}, (_, k) => (_seed + 7919 * (k + 1)) | 0)]; };"),
  ("x.n++; if(r.rt) x.rt = zz = true;", "x.n++; if(r.rt) x.rt = zz = true;"),
  ("const r = await simulatePlay(h.id, c.id, e.id, sd); if(r[e.id])", "const r = await simulatePlay(h.id, c.id, e.id, sd); if(r._wurf) zz = true; if(r[e.id])"),
  ("const r = await simulatePlay(h.id, c.id, null, sd); for(const id in r)", "const r = await simulatePlay(h.id, c.id, null, sd); if(r._wurf) zz = true; for(const id in r)"),
  ("if(sd != null && si >= 2 && pvZ > 60) break;", "if(sd != null && si >= 4 && pvZ > 60) break;"),
): assert s.count(_a) == 1, ('spannevorschau', s.count(_a), _a); s = s.replace(_a, _b)
# lagersymbole (02.01., Nutzer): Rest, Unsocket und Upgrade mit neuen Symbolen
for _a, _b in (
  ('<div class="ci">${campFireSVG}</div><b>Rest</b>', "<div class=\"ci\">${campIc('rest')}</div><b>Rest</b>"),
  ("<div class=\"ci\">${gemSVG({type:'damage', tier:3}, 56)}</div><b>Unsocket</b>", "<div class=\"ci\">${campIc('unsocket')}</div><b>Unsocket</b>"),
  ("<div class=\"ci\">${SVG.anvil || SVG.hammer || gemSVG({type:'protection', tier:5}, 56)}</div><b>Upgrade</b>", "<div class=\"ci\">${campIc('upgrade')}</div><b>Upgrade</b>"),
): assert s.count(_a) == 1, ('lagersymbole', s.count(_a), _a); s = s.replace(_a, _b)
# lobbyname (26.12.): im Koop stand der eigene lange Name in der Statuszeile ueber den Rand hinaus; "You are Player 2" genuegt, der Name steht in der Spielerliste
s, _n = __import__('re').subn(r"SLOT_NAME\[me\]\s*\+\s*\(myName\(\)\s*\?\s*` \(\$\{myName\(\)\}\)`\s*:\s*''\)", "SLOT_NAME[me]", s); assert _n == 1, ('lobbyname', _n)
# rerollregel (26.12., Nutzer): wer in diesem Kampf gererollt hat, bekommt fuers Skippen keinen Token; nach dem Reroll erscheint keine in dieser Belohnung schon gezeigte Karte wieder (auch nicht gleichen Namens)
for _a, _b in (
  ("else { h.rerolls++; }", "else if(!p.rr){ h.rerolls++; }"),
  ("h.rerolls--; p.cards = rewardChoices(h.id, 3, p.cardMin || null, p.cardKind || 'card', p.cards || []);", "h.rerolls--; p.rr = true; p.seen = (p.seen || []).concat(p.cards || []); p.cards = rewardChoices(h.id, 3, p.cardMin || null, p.cardKind || 'card', p.seen);"),
  ("const picks = []; let guard = 0;\n", "const picks = []; let guard = 0; const exN = L => new Set(L.map(k => CARDS[k] && CARDS[k].name)), exA = exN(exclude), exL = exN(exclude.slice(-3)), neuK = k => !exA.has(CARDS[k].name), nichtEben = k => !exL.has(CARDS[k].name);   /* reicht der Vorrat nicht mehr, gilt nur noch die letzte Auswahl als gesperrt */\n"),
  ("leg2 = leg.filter(k => !exclude.includes(k)); if(leg.length) picks.push(pick(leg2.length ? leg2 : leg)); }", "leg2 = leg.filter(neuK), leg3 = leg.filter(nichtEben); if(leg.length) picks.push(pick(leg2.length ? leg2 : leg3.length ? leg3 : leg)); }"),
  ("late = guard > 150;", "late = guard > 150, spaet = guard > 250;"),
  ("(late || !exclude.includes(k)));", "(late ? spaet || nichtEben(k) : neuK(k)));"),
  ('<button class="skip" id="ovBtn">Skip<small>+1 Reroll Token</small></button>', '<button class="skip" id="ovBtn">Skip${p.rr ? \'\' : \'<small>+1 Reroll Token</small>\'}</button>'),
): assert s.count(_a) == 1, ('rerollregel', s.count(_a), _a); s = s.replace(_a, _b)
# nmblock (26.12.): Nightmare (volle Dream-Stapel) trifft wie normaler Schaden erst Aegis und Block, dann die HP; auch auf Helden
for _a, _b in (
  ("function nightmare(e){\n", """function nmHit(t, amount, cls){
  const st = t.status || {}, v = st.vulnerable ? VULN_MULT : 1; let f = Math.round(amount * v); if(st.intangible) f = Math.min(f, 1);
  const ae = !t.hero && st.aegis ? Math.min(st.aegis, f) : 0, bl = Math.min(t.block || 0, f - ae), ab = ae + bl; if(!(ab > 0)) return loseHP(t, amount, cls);
  if(ae){ st.aegis -= ae; if(!st.aegis){ delete st.aegis; floatText(t, 'Aegis broken!', 'crit-f'); } }
  t.block -= bl; if(PREVIEW) t._pvBlk = (t._pvBlk || 0) + bl;
  if(S.actor && !!t.hero !== !!S.actor.hero) statAdd(S.actor, 'dmg', ab, 'shield');
  histAdd(t, 'absorbed', ab);
  if(f > ab) return loseHP(t, Math.max(1, Math.round((f - ab) / v)), cls);
  retrigger(t.el, 'hit'); floatText(t, 'Blocked', 'blk'); updateUnit(t);
}
function nightmare(e){
"""),
  ("loseHP(e, Math.round(e.maxHp * (e.boss ? NIGHTMARE_BOSS_PCT : NIGHTMARE_PCT)", "nmHit(e, Math.round(e.maxHp * (e.boss ? NIGHTMARE_BOSS_PCT : NIGHTMARE_PCT)"),
  ("the Dream is consumed and it loses 20% of its max HP (bosses 10%), ignoring Block.", "the Dream is consumed and it takes damage equal to 16% of its max HP (bosses 8%)."),
  ("Nightmare – Dream consumed, loses 20% of its max HP (bosses 10%), ignoring Block.", "Nightmare – Dream consumed, takes damage equal to 16% of its max HP (bosses 8%)."),
  ("NIGHTMARE_PCT = 0.2, NIGHTMARE_BOSS_PCT = 0.1,", "NIGHTMARE_PCT = 0.16, NIGHTMARE_BOSS_PCT = 0.08,"),
  ("deal double damage (40% of max HP, bosses 20%)", "deal double damage (32% of max HP, bosses 16%)"),
  ("Nightmare – loses 20% of its max HP (bosses 10%).", "Nightmare – takes damage equal to 16% of its max HP (bosses 8%)."),
  ("${de ? 40 : 20}% of its max HP (bosses ${de ? 20 : 10}%)", "${de ? 32 : 16}% of its max HP (bosses ${de ? 16 : 8}%)"),
): assert s.count(_a) == 1, ('nmblock', s.count(_a), _a); s = s.replace(_a, _b)
# schlafaugen (26.12.): A Thousand Sleeping Eyes loest je Effekt hoechstens 3-mal pro Runde aus (Dream je Gegner gezaehlt, Karten je Nightmare), egal wie viele Kopien liegen
for _a, _b, _n in (
  ("function nightmare(e){\n", "const EYES_CAP = 3;\nfunction eyesOk(h, k){ if(!h.eyesN || h.eyesN.r !== S.round) h.eyesN = {r:S.round, dream:0, draw:0}; return h.eyesN[k] < EYES_CAP && !!++h.eyesN[k]; }\nfunction nightmare(e){\n", 1),
  ("if(x.status.sleepingeyes){ drawCards(", "if(x.status.sleepingeyes && eyesOk(x, 'draw')){ drawCards(", 1),
  ("h.status.sleepingeyes && !eyesTouched.has(t)){", "h.status.sleepingeyes && !eyesTouched.has(t) && eyesOk(h, 'dream')){", 1),
  ("e.status.dream && h.status.sleepingeyes) addDream(", "e.status.dream && h.status.sleepingeyes && eyesOk(h, 'dream')) addDream(", 1),
  ("e.status.dream && h && h.status.sleepingeyes) addDream(", "e.status.dream && h && h.status.sleepingeyes && eyesOk(h, 'dream')) addDream(", 1),
  ("Every Nightmare draws you 1 card.', buffTextUp:", "Every Nightmare draws you 1 card. Each effect: max 3 times per round.', buffTextUp:", 1),
  ("Every Nightmare draws you 1 card and gives 1 Energy.'", "Every Nightmare draws you 1 card and gives 1 Energy. Each effect: max 3 times per round.'", 1),
  ("every Nightmare draws you 1 card (upgraded: +1 Energy too).", "every Nightmare draws you 1 card (upgraded: +1 Energy too). Each effect works at most 3 times per round.", 1),
): assert s.count(_a) == _n, ('schlafaugen', s.count(_a), _a); s = s.replace(_a, _b)
# kwspalten (26.12.): passen die Begriffs-Kaesten nicht untereinander ins Bild, stehen sie in zwei Spalten
for _a, _b in (
  ("const w = 250, right = (r.right - sr.left) / k + 20, left = (r.left - sr.left) / k - w - 20;", "let w = 250, right = (r.right - sr.left) / k + 20, left = (r.left - sr.left) / k - w - 20;"),
  ("const toRight = right + w < 1270;\n  box.style.left", "let toRight = right + w < 1270;\n  box.style.left"),
  ("const [bh0, bw0] = window.kwMass ? kwMass(box, w, list) : [box.offsetHeight, box.offsetWidth || w];", "let [bh0, bw0] = window.kwMass ? kwMass(box, w, list) : [box.offsetHeight, box.offsetWidth || w];\n  if(bh0 > 708 && list.length > 2){ box.classList.add('kw2'); w = 510; const li = (r.left - sr.left) / k - 24, re = 1276 - right; toRight = re >= w || re >= li; left = li - w + 4; box.style.left = (toRight ? right : Math.max(4, left)) + 'px'; bh0 = box.offsetHeight; bw0 = box.offsetWidth || w; }"),
): assert s.count(_a) == 1, ('kwspalten', s.count(_a), _a); s = s.replace(_a, _b)
s = s.replace('</head>', '<style>#kwPanel.kw2{display:block;width:510px;columns:2;column-gap:10px}#kwPanel.kw2 .kw{break-inside:avoid;margin-bottom:5px}</style></head>', 1)   # kwspalten
_i = s.rfind('</body>'); s = s[:_i] + '<script>\n' + open(_D + 'heldhover.js').read() + '\n</script>' + s[_i:]   # 26.12.: Hover-Fläche der Helden bleibt am Platz
