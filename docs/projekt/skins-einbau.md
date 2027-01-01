# Character Skins im Spiel (01.01.2027)

## Einen Skin einbauen
1. Die Figur liegt fertig in `ev2/c30/hero_skins/<spec>.js` (Ablauf und Hinweise je Skin: `skins.md`).
2. Eine Zeile in `ev2/c30/skins_list.js` (`SKIN_LIST`): `{key:'templar_s1', unlock:{ach:'…'}}` oder `unlock:{key:'pack1'}`. Ohne `unlock` gehört er jedem.
3. Bauen. Die Skin-Datei kommt von selbst dazu (`ev2/hero_rev.py`), die Platzhalter dieser Subklasse verschwinden mit dem ersten Eintrag.
4. Der Build muss „artguard ok“ melden. „Anker ohne Treffer“ heißt: Die Skin-Datei ersetzt Teile der Vorlage per Textsuche und findet sie nach dem Verdichten nicht mehr (bekannt: `deadeye.js` bei `r="14" fill="url(#ID_G)"`, dazu `hal2` und `translate(66 0)`); Suchtext anpassen, nicht den Wächter.
5. Prüfen: Hinweis „Beim Einhängen“ der Subklasse in `skins.md`, Karten im Kampf ansehen, Leistung im 4er-Koop, `tests/skins_coop_t.py`, `tests/skins_ui_t.py`.

Ausprobieren ohne Eintrag: `SKINTEST=templar_s1,deadeye_s3 sh tools/leck/bau.sh /tmp/x/S.html`. Die Skin-Datei einer Subklasse kommt immer ganz in die Spieldatei: nicht eingetragene Skins vor dem Release aus der Datei nehmen.

## Freischalten
- **Erfolg:** `unlock:{ach:'id'}`.
- **Schalter:** `unlock:{key:'pack1'}`, Name des Pakets in `SKIN_PACKS`. Ein Schalter geht auf durch einen eingelösten Code (`metaLoad().keys`) oder ein DLC (`steam:<Nummer>` in `SKIN_PACKS`; die Steam-Hülle meldet später die Liste in `window.ABYSS_DLC`). Mehrere Skins je Schalter möglich, Erfolg und Schalter zusammen auch (eines genügt).
- **Codes erzeugen:** `python3 tools/skin_codes.py pack1 20` schreibt 20 Codes nach `geheim/` (gitignored) und das SQL für die Datenbank. Server: `/redeem` im Leaderboard-Worker, **noch nicht online**. Danach `SKIN_CODES = true` in `ev2/c30/skins_ui.js`, dann erscheint das Eingabefeld. Test: `node tests/skin_codes_t.mjs`.
- Der Besitz wird nur auf dem Rechner des Spielers geprüft: Wer die Spieldatei ändert, kann sich Skins selbst freischalten.

## Aufbau
- `skins.js`: Besitz, Auswahl (`metaLoad().skins`), Anlegen (`skinWear`), Koop. Jede Subklasse gibt es im Team nur einmal, deshalb vertritt der Skin die Figur unter ihrem Namen; Karten, Treffer, Tode und Porträts brauchen keinen Sonderfall. Menüs: eigene Auswahl (`skinOwn`), Run: Skins der Spieler aus der Start-Aktion (`skins:{held:id}`, damit auch in Spielstand und beim Nachkommen).
- Neue Anzeigestelle: im Menü und im Run reicht `SPEC_ART[spec]`. Nur wo der Skin eines anderen Spielers vor dem Run zu sehen ist: `skinSvg(spec, id)`.
- Zwischenspeicher, die sich eine Figur nach Namen merken, brauchen `skinTag(name)` im Schlüssel.
- `skins_ui.js`: Menü im Cosmetics-Fenster, Knopf in der Heldenauswahl.

## Klassen-Erfolge und Vorschau (01.01.2027)
- Skin für den Nightmare-Sieg: `{key:'barbarian_s1', unlock:{ach:'nmw_barbarian'}}`, für den versteckten Erfolg `nmh_barbarian`. Belohnungstext und Belohnungskasten (`ev2/c30/ach_reward.js`) lesen das von selbst.
- Skins mit Formen oder Stufen wechseln in der Vorschau alle 10 Sekunden (`skinShow`, `SKIN_FORMS`, `SKIN_STAGES` in `ev2/c30/skins_ui.js`). Neue Subklasse mit Formen dort eintragen.
- Die Figuren im Kasten sind so groß, dass der größte gemessene Ausschlag aller Skins und Formen hineinpasst (halbe Breite höchstens 60 % der Figurenhöhe, 9 % über den Kopf hinaus). Ein Skin, der weiter ausschlägt, würde am Rahmen abgeschnitten.
