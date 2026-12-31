# Skins (3 je Subklasse)

Auftrag des Nutzers (31.12.2026): je Subklasse drei Skins auf Grundlage des Modells der Subklasse: 1 Variante (sehr ähnlich, leicht andere Kleidung und Farben), 2 Thema (gleicher Charakter, anderes Kostüm, Frisur, Elemente, klares Thema), 3 Prestige (edel, wertvoll, geheimnisvoll). Selbst benoten, mindestens 4,7. Gezeigt wird alles in einem Artefakt „Skins“ mit Knöpfen für die Animationen, Rückmeldung im eigenen Thread. **Nichts ist im Spiel eingebaut**, das erst nach dem OK des Nutzers.

## Ablage
- `ev2/c30/hero_skins/<spec>.js`: Figuren `<spec>_s1`, `<spec>_s2`, `<spec>_s3` (Formen: `<spec>_s2_wrath` usw.), registriert wie die Vorlagen in `ev2/c30/hero_rev/`. Teilenamen (`data-hp`), Gelenkpunkte und Proportionen der Vorlage bleiben, damit Angriffe und Kartenanimationen später auch mit Skin laufen.
- `window.HERO_SKINS[spec] = [{key, name, kind:'variant'|'theme'|'prestige', text, note}]` in derselben Datei, daraus baut sich die Schau.
- `tools/skin_schau.py` + `tools/skin_schau/`: Quelle des Artefakts „Helden-Skins“ (https://claude.ai/artifact/SC5rXd9cWvCaYJQzi96a9R, slug `cc00a3a9-e0a5-46b7-93e8-1504cf25ee34`, privat beim Nutzer). Neue Dateien in `hero_skins/` erscheinen von selbst.

## Schau auffrischen (nach jeder fertigen Subklasse)
1. `GAME=<geprüfte Kopie der Spieldatei> python3 tools/skin_schau.py /home/claude/dev/bilder/skinschau` (halbfertige Dateien draußen lassen: `NUR=templar,…`)
2. `python3 tests/skinschau_t.py bilder/skinschau bilder/skins/schau` muss „skinschau ok“ melden, die Bilder ansehen.
3. Alle Dateien mit `publish_files` in denselben slug (vorher `get_artifact` für `base_version`), nie ein neues Artefakt. Hat sich am Spiel nichts geändert, genügen `index.html`, `figs.js`, `skins.js`, `bridge2.js`.
Der Skin vertritt auf der Kampfbühne die Figur der Subklasse (`bridge2.js`, `wear`), alle Karten laufen damit ohne Anpassung. Stufen wie die Dornen stehen in `STAGE` (index.html).

## Stand
| Subklasse | Skins | Stand |
|---|---|---|
| Thornwarden (templar) | Briarwood Warden 4,7 / Hivekeeper 4,8 / Vesper Saint 4,8 | fertig, in der Schau, Rückmeldung offen |
| Gladiator (gladiator) | Harbor Champion 4,7 / Colosseum Chef 4,8 / Jade Ancestor 4,8 | fertig, in der Schau, Rückmeldung offen. Beim Einhängen ansehen: goldene Sternscheibe über dem Schild beim Fangen und bei Aegis Cataclysm |

Einbau ins Spiel erst nach Freigabe. Dafür nötig: `HRH.keyOf` (hook.js) und `HATK.reg` (hero_atk) kennen nur die Grundfigur, Leistung im 4er-Koop messen.
