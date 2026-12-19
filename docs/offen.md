# Offene Punkte (Stand 19.12.2026, Umzug nach Claude Code)

Diese Liste ist der Einstieg für die nächste Sitzung. Erledigtes streichen, Neues ergänzen.

## Wartet auf Freigabe/Entscheidung des Nutzers
- **Gegner-Grafiken (Nachtschicht Punkt 6):** Lich King + Phylactery, Necromancer, Vampire Lord, Bramble Golem, Briarblade/Thornblade neu gezeichnet. Code: `docs/nachtschicht/6/neu/*.js`, Vergleiche `docs/nachtschicht/6/*_vergleich.png`, Übersicht `uebersicht.png`, Bericht `docs/nachtschicht/6_bericht.md`. Einbau: Dateien nach `ev2/c30/` kopieren, in `ev2/c30.py` nach night.js/forest.js einhängen (oder Blöcke ersetzen), `artguard --update`, bauen. Fragen: Geister (Moaning Wraith, Banshee, Phantom Shade, 2,5) bewusst behalten? ~28 alte unerreichbare Gegner-SVGs (grunt, slimeling, hydra …) löschen?
- **Balance (Punkt 7):** Bericht `docs/nachtschicht/7_bericht.md`, Grafik `7_siegquote.png`. 8 Wertvorschläge als Hypothesen, nichts geändert. Auffällig: Melody solo 0 Schaden (Designpunkt), Tidecaller/Executioner/Diss Rapper/Deathbringer/Pop Idol schwach, Thornwarden/Drunk Master stark; Boss 1 tötet 55 % der Bot-Läufe. Größerer Lauf (866 Läufe) liegt auf dem PC des Nutzers: `C:\Users\PS\Documents\into-the-abyss-sim` (start.bat, Ergebnisse in `out\`, Fortschritt `status.json`).
- **Tutorial (Punkt 8):** gebaut, aber `TUT_ENABLED = false` bis zur Freigabe. Plan: `docs/projekt/tutorial-plan.md` (bzw. `tools/tutorial_plan.md`), offene Fragen 1–5 dort am Ende.
- **Übergänge (Version 3, nur sanfte Blende):** Entwurf `/tmp/trans3/` (nicht im Repo, bei Bedarf neu bauen), Nutzer hat noch nicht freigegeben.
- **Karten-Fragen aus dem Kartenaudit (Punkt 4, `docs/nachtschicht/4_bericht.md`):** sf_soulaegis (Radius) und cw_guardiannetwork (Protection) – Gem sperren oder Textzeile? Drunkmaster-Gifts „Deal 2 damage 3 times“ verteilen auf mehrere Gegner ohne Text. Alte Gifts (giftsong, giftfury …) haben Upgrade = normal (nicht upgradebar?). db2_endless Foil 150 % gewollt?
- **Release:** alles seit 0.9 (Build 67) ist nur auf `dev`. Veröffentlichen nur auf ausdrückliche Ansage.

## Noch zu erledigen (technisch)
- **Ruckeln mit 4 Helden (Punkt 2) Rest:** Bosse + Ommathra-Finale nicht gemessen (Ommathra startet im Messskript nicht, eigener Startweg nötig). Bekannte Posten: soulHud baut bei jedem renderHand neu auf, renderHand läuft 3× je gespielter Karte, Layout-Lesungen in AX.box und fitEnemySide. Messwerkzeug: `docs/nachtschicht/2_bericht.md`.
- **Schadensvorschau (Punkt 3) Rest:** Flüche/Hex auf der Hand, HP-Lock/Undying, Event-Gegner, andere Raumstufen, Vorschau des eigenen Kartenschadens nicht geprüft. Audit-Werkzeug `tests/incaudit/` (Aufruf in der ersten Zeile von drv.py). Malgrath-Execution-Plakette zeigt die anstehende Haste-Verurteilung noch nicht.
- **Exe Fenstermodus (19.12.):** Fix als Patch für `main` bereit: `docs/patches/main_web_gd_fenstermodus.patch` (Bericht daneben). Beim nächsten Release vor `release.sh` auf `main` anwenden: `cd /home/claude/main && git apply /home/claude/dev/docs/patches/main_web_gd_fenstermodus.patch` (normales Update reicht, keine neue exe). Danach Nutzer testen lassen: F11 hin und her, Optionen Fullscreen/Window, maximiert → Fullscreen → Window, Neustart im Vollbild → Window; bei Problemen godot.log (Zeilen „display:“).
- Koop-Bedienung (Punkt 5) nur im Solo mit 4 Helden getestet, Koop nicht live.

## Hinweise für die Arbeit in Claude Code (PC)
- Projekt-Doks liegen jetzt auch im Repo: `docs/projekt/` (gegnerliste, events-uebersicht, buffs-mehrfach, nightmare-affixe, tutorial-plan). Änderungsverlauf: `arbeitsregeln-und-stand.md` im Repo-Wurzelordner. Bei Regel 10/15 diese Dateien pflegen.
- Nachtschicht-Berichte und Bilder: `docs/nachtschicht/`.
- Einrichtung unter Windows: `SETUP_WINDOWS.md`.

## Tutorial (pausiert 19.12.)
- Fertig: Ebene 1 in `ev2/c30/tutorial.js` (letztes Modul in c30.py), `TUT_ENABLED = false`, Test mit `window.TUT_FORCE = true`, Testskript /tmp/night/8/t4.py (ggf. nach tests/ kopieren).
- Fehlt: Ebene 2 (Tipps, Option Tips/Reset tips), Ebene 3 (Subklassen-Intros, Dreamweaver-Text mit 19.12.-Korrektur), Tempo 1.5x/2x und 1920x1080 testen, Freigabe + Plan-Fragen 1-5.
- Weiter: Plan docs/projekt/tutorial-plan.md; Bericht /tmp/night/8_bericht.md.
