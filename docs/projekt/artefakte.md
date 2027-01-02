# Artefakte zum Spiel (Nutzer 02.01.2027: „sollen immer up to date mit den spieldaten sein“)

| Artefakt | slug | Ordner nach dem Bau | Prüfung |
|---|---|---|---|
| Abyss Hub (https://claude.ai/artifact/7P9hCKL7L67U1PB5J3omxj) | `33ae8d5a-923b-476d-bc17-88ce60b4afc0` | `bilder/hub/seite` | `tests/hub_artefakt_t.py bilder/hub/seite` |
| Gift Codes | `93a3b7be-9dd8-421c-a33d-f4bd1111edd2` | `bilder/codes/index.html` | `tests/codes_artefakt_t.py <voller Pfad>` |
| Kartenanimationen | `edb24339-4a79-4b1c-8a65-432901615a49` | `bilder/kartenschau` | `kartenschau.md` |
| Helden-Skins | `cc00a3a9-e0a5-46b7-93e8-1504cf25ee34` | `bilder/skinschau` | `tests/skinschau_t.py bilder/skinschau bilder/skins/schau` |
| Talentbaum | `a6857ecb-ef66-4a9f-bfa0-aae891d404b3` | `bilder/talentbaum/index.html` | prüft sich beim Bau |

**Auffrischen** nach jeder Änderung an den Spieldaten auf `dev`, spätestens täglich abends (Zeitauftrag der Hauptsitzung):
1. Hat sich seit dem Commit unter „Stand“ nichts unter `ev2/` oder an den Bauwerkzeugen geändert, ist nichts zu tun.
2. Bauen, Kopie nehmen, `sh tools/artefakte.sh <kopie>`, Prüfungen aus der Tabelle (lange parallel, im Hintergrund).
3. Jedes Artefakt mit `publish_files` in seinen slug (vorher `get_artifact` für `base_version`), nie ein neues anlegen. Zugriffe (`mcp`, `db`) bleiben dabei erhalten.
4. „Stand“ unten anpassen.

**Neues Artefakt zum Spiel:** sofort ins Hub eintragen: `db_write` auf den Hub-slug, `set` auf `eintraege/<16 zufällige Hexzeichen>` mit `k` (kurzer Name für die Adresse), `name`, `text`, `url`, `gruppe` (`Aktuell` oder `Archiv`), `bild` (Name eines Bildes in `tools/hub_artefakt/bau.py`), `sort`. Liest es Spieldaten, kommt es auch in `tools/artefakte.sh` und in diese Tabelle. Der Nutzer kann Einträge im Hub auch selbst anlegen, ändern und entfernen; seine Änderungen nie überschreiben.

Stand: 02.01.2027, Release 0.9.43, Commit 38d73188 (Gift Codes, Helden-Skins; Kartenanimationen 1928e438).
