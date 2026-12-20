# Aufgabe 5: Mehrere Helden
Neu: ev2/c30/multihero.js (eingehaengt in ev2/c30.py vor incfix19), Optionszeilen in c30.py + ui_temple.js.
Schon vorhanden: Tab (switchHero), Klick auf eigene Figur (onHeroClick), Heldenleiste #heroSwitch.
Neu: Plaketten (Energie blau, spielbare Karten lila), ausgegraut wenn fertig, Goldrand wenn bereit; Shift+1-4 (1-4 sind Kartentasten); Tab-Guard (Textfeld/Drag); Auto-Wechsel (OPT.autoHero, Standard an, 650 ms, nur beim Uebergang spielbar -> nicht mehr); End-Turn-Rueckfrage (OPT.endAsk, "Don't ask again"), eigener Dialog #mhDlg (#confirm sitzt im Gem-Screen). Nichts in S.
Offen: Koop nicht live getestet (kein S-Zugriff, nur DOM/OPT). Klick auf Figur bei selKind 'both' wechselt evtl. statt zu zielen (bestehendes Verhalten).

## Koop live 20.12.
Testskript `tests/coop_live.py` (wiederholbar): Host + 1-3 Gaeste als getrennte Chromium-Kontexte (eigener localStorage), echtes PeerJS-Protokoll des Spiels (`peerAdapter`). Signalserver lokal (`npm i peer` in /tmp/coopsrv, Port 9100; unpkg-PeerJS wird per Route durch die lokale `peerjs.min.js` plus Wrapper ersetzt, Spielcode unveraendert). Bot `sim_bot2.js` auf dem Host, Aktion von der Seite des Besitzers; nach jeder Aktion `STATE_HASH` Host = alle Gaeste, bei Phasenwechsel tiefer Zustandsvergleich, dazu Blenden-Pruefung (`scrBusy()`/`#scrTrans`). Aufruf: `GAME=/tmp/coop/g.html python3 tests/coop_live.py NAME "knight:templar:host,mage:celestial:g1" --rooms 8 --plan "3:reconnect:g1|5:boss" [--tips] [--god]`.

| Fall | erwartet | tatsaechlich | OK/Fehler |
|---|---|---|---|
| Lobby/Join 2 und 4 Spieler (PeerJS) | Slots g1..g3, Namen gleich | wie erwartet | OK |
| Heldenwahl (1 Held je Spieler, 2x2 Helden) | Zuteilung auf allen Seiten gleich | wie erwartet | OK |
| Kampf, End Turn, gleichzeitiges Spielen | Hash Host = Gast nach jeder Aktion | 0 Abweichungen in ~1400 Hashvergleichen | OK |
| Heldenwechsel (2 Helden je Spieler) | lokal, Hash unveraendert | wie erwartet | OK |
| Belohnung/Gems, Lagerfeuer, Shop, Event | gleicher Zustand | wie erwartet | OK |
| Wegwahl-Abstimmung (Gaeste stimmen, Host entscheidet) | alle sehen gleiche Stimmen | wie erwartet | OK |
| Deeper-Abstimmung: nur Host stimmt | Run wartet auf Gaeste | Phase bleibt `deeper` | OK |
| Boss-Raum (Gegner gleich), Biom-Ende | gleich | wie erwartet | OK |
| Reconnect (Peer weg) und Seite neu laden + neu beitreten, 2 und 4 Spieler, 2x2 | gleicher Slot, Helden wieder beim Gast, Zustand gleich | wie erwartet | OK |
| Tipps (`TUT_FORCE`) im Koop 2x2 | jeder nur eigene, kein Desync | Host sieht Templar-Intro, Gast Knockout-Intro, Gast-Tipp "map" nur beim Gast; Hash gleich | OK |
| Uebergaenge (Blende) | Gaeste nie blockiert, keine haengende Blende | kein Befund (Pruefung erst in den letzten Laeufen) | OK |
| intentDom nach Reconnect in Kartenphase | gleich | beim neu beigetretenen Gast leer (nur tote Gegner, unsichtbar) | Kosmetik, ignoriert |
| Seiten-Freeze nach Boss/Deeper bei Last (2 von ~8 Boss-Laeufen) | kein Freeze | Seiten antworteten > 120 s nicht; Rechner war zu dem Zeitpunkt bei Load ~80 und ohne freien RAM, nicht reproduzierbar | offen, Umgebung: CDP-Stapel der "eingefrorenen" Seiten zeigt nur normale Timer (tick/vis), keine Endlosschleife; Load ~75, RAM voll |

Fehler im Spiel: keiner gefunden. Anmerkung: 4 Spieler brauchen unter Last ~2 min je Raum (bekannte Bremse, siehe Punkt "Ruckeln"). Bilder: /tmp/coop/*.png (Host- und Gast-Sicht je Raum, `_host/_g1/_g2/_g3`).
