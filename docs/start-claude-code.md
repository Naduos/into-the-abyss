# Erste Sitzung in Claude Code (nach dem Umzug)

Einmalig, nach `SETUP_WINDOWS.md`. Diesen Text als erste Nachricht in die neue Claude-Code-Sitzung (WSL, Ordner `/home/claude/dev`) kopieren:

---
Wir sind von der claude.ai-Cloud in Claude Code auf meinem PC (WSL) umgezogen. Lies CLAUDE.md, docs/offen.md und SETUP_WINDOWS.md. Prüfe dann die Umgebung, ohne etwas zu veröffentlichen:
1. `git -C /home/claude/dev status` und `git -C /home/claude/main status` (beide aktuell mit origin?), Verknüpfungen `/home/claude/ev2`, `/home/claude/dev-wt`, `/home/claude/into-the-abyss` und Ordner `/home/claude/abyss` (Release-Arbeitskopie, Version wie `main/source/godot/version.json`).
2. Bauen mit `flock /tmp/build.lock sh -c 'sh tools/build.sh'` – muss mit `smoke ok` und `artguard ok` enden.
3. Ein Test: `python3 tools/render_card.py smite` und einen Kurztest aus `tests/` (z. B. `tests/cardback_persist_t.py`).
4. Sim-Probe: `node tools/sim.js /home/claude/src/game.html 70000 1 knight 0 /tmp/sim_probe.json` (kurzer Lauf), danach `nproc` nennen.
5. Godot: `godot --version` (4.4.1) und ob die Windows-Exportvorlagen da sind (nur für Releases).
Berichte kurz, was läuft und was fehlt, und repariere Fehlendes. Danach machen wir mit den offenen Punkten aus docs/offen.md weiter.
---

## Was sich gegenüber der Cloud ändert
- Kein claude.ai-Projekt: Projekt-Doks liegen in `docs/projekt/` (CLAUDE.md Regel 20).
- Keine stündlichen Prüfungen nötig: die Sitzung läuft auf dem PC, solange er wach ist.
- Viele Kerne: Sims und Tests dürfen parallel laufen (Builds weiter nur mit `flock`).
- Bilder: Claude speichert Screenshots nach `/tmp/…png`; im Windows-Explorer unter `\\wsl$\Ubuntu-24.04\tmp\`.
