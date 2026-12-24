# Kartenschau (Artefakt)

Seite, auf der man jede Karte jeder Klasse mit ihrer echten Animation ausspielt: https://claude.ai/artifact/WMQK3xs5sxLfyNfz1gp7e8 (slug `edb24339-4a79-4b1c-8a65-432901615a49`, privat beim Nutzer).

**Auffrischen (Nutzer 24.12.: „soll automatisch um neue Klassen etc. ergänzt werden“):** nach jeder Änderung auf `dev` an Klassen, Karten, Kartenbildern, Figuren oder Animationen, spätestens am Ende des Arbeitstags.
1. Bauen (`flock /tmp/build.lock sh -c 'sh tools/build.sh'`), Kopie der HTML nehmen. Nur geprüfter Stand, keine halben Entwürfe anderer Agenten.
2. `GAME=<kopie> python3 tools/anim_viewer.py /home/claude/dev/bilder/kartenschau`
3. `python3 tests/kartenschau_t.py bilder/kartenschau <geänderte Subklassen>` (ohne Angabe alle, rund 6 min). Muss „kartenschau ok“ melden.
4. Alle Dateien des Ordners mit `publish_files` in denselben slug (vorher `get_artifact` für `base_version`), nie ein neues Artefakt anlegen.
5. Zeile „Stand“ unten anpassen.

**Von selbst dabei:** Klassen, Subklassen, Karten, Seltenheiten, Bilder, Animationen (gelesen aus `SPECS`, `CARDS`, `CARD_ART`).
**Von Hand in `tools/anim_viewer/bridge.js`:** `FORMS` + `FORM` für Helden mit mehreren Formen oder Stufen (der Test meldet fehlende), `NEED` für Karten, die ohne Vorbedingung nichts tun (z. B. Schaden gleich Block).

Stand: 24.12.2026, Commit e658642f (Bloodstorm und die Barbarian-Überarbeitung folgen)
