# Character Skins im Spiel (01.01.2027)

## Einen Skin einbauen
1. Die Figur liegt fertig in `ev2/c30/hero_skins/<spec>.js` (Ablauf und Hinweise je Skin: `skins.md`).
2. Eine Zeile in `ev2/c30/skins_list.js` (`SKIN_LIST`): `{key:'templar_s1', unlock:{ach:'…'}}` oder `unlock:{key:'pack1'}`. Ohne `unlock` gehört er jedem.
3. Bauen. Die Skin-Datei kommt von selbst dazu (`ev2/hero_rev.py`), die Platzhalter dieser Subklasse verschwinden mit dem ersten Eintrag.
4. Der Build muss „artguard ok“ melden. „Anker ohne Treffer“ heißt: Die Skin-Datei ersetzt Teile der Vorlage per Textsuche und findet sie nach dem Verdichten nicht mehr; Suchtext anpassen, nicht den Wächter. Der Wächter sieht nur, was beim Start geladen wird, nicht das Innere der Skin-Dateien.
5. Prüfen, alles mit privater Kopie: `tests/skins_alle_t.py` (jeder eingetragene Skin: gesperrt, freigeschaltet, Kampf, Karten, Tod; `NUR=<spec>`), `tools/skin_schau/sichtbar.py x.html <spec>` (Teile, die nach dem Ausblenden nicht wiederkommen), `tests/skins_coop_t.py`, `tests/skins_ui_t.py`, Leistung im 4er-Koop.

**Stand 02.01.2027:** 121 Skins stehen in der Liste. Zwei je Klasse kommen aus Erfolgen (`unlock:{ach:'nmw_…'}` und `nmh_…`, Tabelle in `klassen-erfolge-versteckt.md`), die übrigen 73 sind gesperrt, jeder mit eigenem Schalter gleichen Namens (`unlock:{key:'templar_s2'}`), bis DLC oder Code sie öffnet.

**Laden:** Eine Skin-Datei läuft erst beim ersten Zugriff auf eine ihrer Figuren (`HR6.spaet` in `ev2/hero_rev.py`), sonst hätten alle Spieler 0,45 s längeren Start und 41 MB mehr Speicher. Namen und Texte stehen sofort bereit. Regeln dazu:
- Ob es einen Skin gibt, mit `key in HR6.FIG` fragen. `HR6.FIG[key]` und `HR_ART[key]` laden die Datei. Schleifen über alle Figuren sehen ungeladene Skins nicht.
- Nach dem Laden hängt an der Vorlage die Angriffshaltung (`B._hs` = ohne). In Skin-Dateien oben `BS = B._hs || B.solve` festhalten, nie erst beim Zeichnen `B.solve(c)` rufen, sonst wirkt sie doppelt. `tests/skins_alle_t.py` meldet das.
- Wer ein Teil ausblendet, setzt `op` in jedem Bild (`T.eyes.op = T.lid.op ? 0 : 1`), nie nur im Ja-Fall.

Ausprobieren ohne Eintrag: `SKINTEST=templar_s1,deadeye_s3 sh tools/leck/bau.sh /tmp/x/S.html`.

## Freischalten
- **Erfolg:** `unlock:{ach:'id'}`.
- **Schalter:** `unlock:{key:'pack1'}`, Name des Pakets in `SKIN_PACKS`. Ein Schalter geht auf durch einen eingelösten Code (`metaLoad().keys`) oder ein DLC (`steam:<Nummer>` in `SKIN_PACKS`; die Steam-Hülle meldet später die Liste in `window.ABYSS_DLC`). Mehrere Skins je Schalter möglich, Erfolg und Schalter zusammen auch (eines genügt).
- **Codes erzeugen:** `python3 tools/skin_codes.py dlc_all 1` (alle DLC-Skins) oder mit einem Schalter; Ablauf in `cloudflare/README.md`. Server und Eingabefeld sind seit 02.01.2027 an. Tests: `node tests/skin_codes_t.mjs`, `tests/skin_codes_ui_t.py`.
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

## Leistung mit Skins (02.01.2027, Windows, Host im 4er-Koop, alle vier mit Skin)
- Bilder über 20 ms, Prozent = `ue20 / bilder`, Median der ungestörten Durchgänge: 2,7 % ohne (13 Läufe), 3,5 % mit Skins (14 Läufe). Der Unterschied ist nicht gesichert (p = 0,08), die Läufe streuen von 1,0 bis 13,5 %. Das Ziel von 0,8 % verfehlt dieser Aufbau auch ohne Skins; in Ruhe nachmessen.
- Kein einzelner Skin fällt auf: Rechenzeit höchstens 0,063 ms je Bild, im Mittel 24 % mehr Formen und 17 % mehr Teile als das Original, keine Filter. Hauptfaden, Worker und Grafikprozess arbeiten je Bild nicht mehr als ohne Skins.
- Falle: Ein abgebrochener `koop4.py`-Lauf kann seinen Edge mit `PROFIL=…` offen lassen; jeder weitere Lauf liefert dann `{}`. Diesen Prozess beenden.
