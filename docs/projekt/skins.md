# Skins (3 je Subklasse)

Auftrag des Nutzers (31.12.2026): je Subklasse drei Skins auf Grundlage des Modells der Subklasse: 1 Variante (sehr ähnlich, leicht andere Kleidung und Farben), 2 Thema (gleicher Charakter, anderes Kostüm, Frisur, Elemente, klares Thema), 3 Prestige (edel, wertvoll, geheimnisvoll). Selbst benoten, mindestens 4,7. Gezeigt wird alles in einem Artefakt „Skins“ mit Knöpfen für die Animationen, Rückmeldung im eigenen Thread. **Nichts ist im Spiel eingebaut**, das erst nach dem OK des Nutzers.

## Ablage
- `ev2/c30/hero_skins/<spec>.js`: Figuren `<spec>_s1`, `<spec>_s2`, `<spec>_s3` (Formen: `<spec>_s2_wrath` usw.), registriert wie die Vorlagen in `ev2/c30/hero_rev/`. Teilenamen (`data-hp`), Gelenkpunkte und Proportionen der Vorlage bleiben, damit Angriffe und Kartenanimationen später auch mit Skin laufen.
- `window.HERO_SKINS[spec] = [{key, name, kind:'variant'|'theme'|'prestige', text, note}]` in derselben Datei, daraus baut sich die Schau.
- `tools/skin_schau/`: Quelle des Artefakts. Slug und Ablauf unten eintragen, sobald es hochgeladen ist.

## Stand
| Subklasse | Skins | Stand |
|---|---|---|
| Thornwarden (templar) | | in Arbeit |

Artefakt: noch nicht hochgeladen.
