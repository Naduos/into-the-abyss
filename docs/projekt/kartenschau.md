# Kartenschau (Artefakt)

Seite, auf der man jede Karte jeder Klasse und jeden Angriff jedes Gegners mit der echten Animation abspielt, vor jedem Hintergrund: https://claude.ai/artifact/WMQK3xs5sxLfyNfz1gp7e8 (slug `edb24339-4a79-4b1c-8a65-432901615a49`, privat beim Nutzer).

**Auffrischen (Nutzer 24.12.: „soll automatisch um neue Klassen etc. ergänzt werden“):** nach jeder Änderung auf `dev` an Klassen, Karten, Kartenbildern, Figuren, Gegnern, Hintergründen oder Animationen, spätestens am Ende des Arbeitstags.
1. Bauen (`flock /tmp/build.lock sh -c 'sh tools/build.sh'`), Kopie der HTML nehmen. Nur geprüfter Stand, keine halben Entwürfe anderer Agenten.
2. `GAME=<kopie> python3 tools/anim_viewer.py /home/claude/dev/bilder/kartenschau`
3. `python3 tests/kartenschau_t.py bilder/kartenschau <geänderte Subklassen>` (ohne Angabe alle, rund 6 min). Muss „kartenschau ok“ melden. Gegner geändert: `python3 tests/kartenschau_gegner_t.py bilder/kartenschau [biom,…] [--bilder <ordner>]` (alle rund 3 min, einzelne mit `GEGNER=malgrath,…`), muss „gegnerschau ok“ melden.
4. Alle Dateien des Ordners mit `publish_files` in denselben slug (vorher `get_artifact` für `base_version`), nie ein neues Artefakt anlegen.
5. Zeile „Stand“ unten anpassen.

**Von selbst dabei:** Klassen, Subklassen, Karten, Seltenheiten, Bilder, Animationen (gelesen aus `SPECS`, `CARDS`, `CARD_ART`); Follow-up-, Spirit- und andere Spezialkarten, Gifts; Biome, Gegner, Diener, Elites, Bosse mit Phasen und ihre Angriffe (`BIOMES`, `BT`, `BE`, `MINIONS`, `BIOME_BOSSES`, `BOSS_PHASES`, Angriffe aus `moves` bzw. über viele Züge aus `ai`); Hintergründe (`BIOME_VARS`).
**Von Hand in `tools/anim_viewer/bridge.js`:** Event-Gegner mit eigener Vorlage (wie `SMITH`, `EV_DEMON`) in `FL`, Sonderbühnen in `BGX`, `FORMS` + `FORM` für Helden mit mehreren Formen oder Stufen (der Test meldet fehlende), `NEED` für Karten, die ohne Vorbedingung nichts tun (z. B. Schaden gleich Block).

Stand: 31.12.2026, Commit e4578d45 (0.9.41): Kartenwerte und Texte, Counter Punch, Figuren- und Animationskern, Mirage Djinn; alle Karten und Gegner geprüft. Skins sind nicht enthalten (noch nicht im Spiel)
