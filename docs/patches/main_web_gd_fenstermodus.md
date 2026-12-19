# Fenster/Vollbild-Fehler (exe, Windows) – Analyse

## Ausgeschlossen
- Seite: Mit nachgebautem `window.ipc` getestet (Playwright, `/tmp/win/ipc_test.py`). F11 und die Options-Buttons schicken jedes Mal die richtige `display`-Nachricht, nach einem Reload kommt nur `windowed`/der gespeicherte Wert. Kein späterer Code überschreibt `OPT.display`; `setDisplay`/`applyOptions` gibt es nur einmal (nicht umhüllt).
- IPC: Vollbild kam bei einem Standardwert `windowed` per IPC zustande, also funktioniert der Kanal.
- Build 67 hat gegenüber 66 nichts im Godot-Teil geändert.

## Vermutete Ursache (Godot 4.4.1, platform/windows/display_server_windows.cpp)
- WM_WINDOWPOSCHANGED (ca. Z. 5590–5606): Liegt die Außenkante eines nicht maximierten Fensters genau auf dem Bildschirm, setzt Godot selbst `wd.fullscreen = true`.
- `window_set_size`/`window_set_position` brechen still ab, wenn `wd.fullscreen || wd.maximized` (Z. 2061/2202).
- `window_set_mode(WINDOWED)` (Z. 2366–2420): stellt die beim Betreten gemerkte Größe `pre_fs_rect` wieder her. Fehlt sie, nimmt es wd.width × wd.height bei (0,0), also wieder Bildschirmgröße. Danach greift die Erkennung erneut, und der letzte Aufruf von `_update_window_style` setzt wieder den randlosen Vollbild-Stil (WS_POPUP).
  Folge: Das Fenster sieht weiter wie Vollbild aus, hat keinen Rahmen zum Ziehen, und F11 bzw. die Optionen ändern nichts (beim Betreten wird wegen `!wd.fullscreen` übersprungen, beim Verlassen kommt es wieder in Bildschirmgröße zurück). Das passt genau zur Meldung.
- web.gd prüfte das Ergebnis nicht. Unsere size/position-Aufrufe liefen ins Leere.
- Wodurch das Fenster beim Nutzer anfangs bildschirmgroß wurde, ließ sich ohne Windows nicht klären (z. B. eine gemerkte große Fenstergröße oder ein Wechsel von Bildschirm/DPI).

## Fix (nur web.gd, Patch /tmp/win/web.gd.patch)
- Vollbild nur aus einem normalen Fenster, das kleiner als der Bildschirm ist. Sonst erst Fenster 1280×720 bzw. die gemerkte Größe, einen Frame warten, dann FULLSCREEN. So speichert Godot eine brauchbare Rückkehrgröße.
- Fenster: vorher `max_size` = 95 % der nutzbaren Fläche setzen (Windows begrenzt dann die Wiederherstellung). Danach MODE_WINDOWED, einen Frame warten, Ergebnis prüfen. Hängt es noch fest: MAXIMIZED, dann WINDOWED als Ausweg. Danach Größe/Position aus dem Speicher (an den Bildschirm angepasst) oder 1280×720 zentriert, dann `max_size` zurücksetzen.
- `_save_window` speichert nie eine bildschirmgroße Fenstergröße. `_restore_window` passt die Werte an den Bildschirm an.
- Diagnosezeile `display: … mode a -> b size= pos= screen=` im Godot-Log (%APPDATA%\Godot\app_userdata\Into the Abyss\logs\godot.log).
- Geprüft: Godot 4.4.1 headless, Skript lädt (`--check-only`), `tests/web_net_test.gd` OK, Rauchtest `tests/win_disp_test.gd` (nur in /tmp/win/godot) OK. Unter Windows nicht getestet.

## Auslieferung
web.gd steckt in der pck, also reicht ein normales Update (`release.sh` ohne --full). Eine neue exe ist nicht nötig.
