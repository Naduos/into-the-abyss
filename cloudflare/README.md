# Leaderboard-Backend (Cloudflare Worker + D1, kostenlos)

Datenbank: D1 `into-the-abyss-leaderboard` (ID `4cf6854d-6d97-4605-8369-453353f7e985`), Tabelle `runs` ist angelegt.
Der Worker-Code liegt fertig in `leaderboard-worker.js` (eine Datei, keine Abhängigkeiten). Der Server rechnet den Score selbst aus den Kampfdaten neu aus und ignoriert den Client-Score.

## Einmalig im Dashboard einrichten (ca. 5 Minuten)
1. https://dash.cloudflare.com anmelden, links **Workers & Pages** öffnen (legt beim ersten Mal die workers.dev-Subdomain an).
2. **Create** > **Create Worker**, Name: `into-the-abyss-leaderboard`, **Deploy** (Hello-World-Vorlage), dann **Edit code**.
3. Den gesamten Inhalt der Vorlage löschen und den kompletten Inhalt von `cloudflare/leaderboard-worker.js` einfügen, **Deploy**.
4. Worker öffnen > **Settings** > **Bindings** > **Add** > **D1 database**: Variablenname exakt `DB`, Datenbank `into-the-abyss-leaderboard`, speichern (deployt neu).
5. Worker öffnen > **Settings** > **Domains & Routes**: workers.dev muss aktiviert sein. Die URL (`https://into-the-abyss-leaderboard.<name>.workers.dev`) kopieren und an Claude geben.
6. Claude trägt sie im Spiel als `LB_URL` ein (`ev2/c30/leaderboard.js`, oberste Zeile), baut und pusht.

Test im Browser: `<URL>/top?players=1` muss `{"ok":true,"players":1,"difficulty":"normal","rows":[]}` zeigen.

## Schnittstelle
- `GET /top?players=1..4&difficulty=normal&limit=50`: Rangliste (Rang, Namen, Klassen, Schwierigkeit, Punkte, Datum, run_id).
- `POST /submit` (JSON): `players, names[], classes[], difficulty, fl[[raum,typ,zuege]], ol[raum], deaths, won, version, run_id`. Antwort `{ok, score, rank}`.
- Prüfungen: Spielerzahl 1 bis 4, Namen gesäubert (max. 16 Zeichen, keine HTML-/Steuerzeichen), Boss nur in Raum 10/20/30/40, Räume einmalig, Sieg nur mit Boss, `run_id` einmalig (409), höchstens 10 Läufe pro Stunde je IP (Hash, 429), Schwierigkeit Easy/Hard noch gesperrt.

- `POST /redeem` (JSON): `code, pid` (Spieler-Kennung, 20 Zeichen). Löst einen Geschenk-Code für Skins ein, Antwort mit den Schaltern (`SKIN_PACKS`), die der Code öffnet. Noch nicht auf dem Server; das Code-Feld im Spiel ist bis dahin aus (`SKIN_CODES = false` in `ev2/c30/skins_ui.js`).

## Geschenk-Codes einrichten (einmalig, erst nach Freigabe)
1. `python3 tools/skin_codes.py --tabellen` gibt das SQL für die Tabellen `gift_codes`, `gift_uses`, `gift_tries` aus, in der D1-Konsole ausführen.
2. Worker neu hochladen (wie unten bei „Formel oder Worker ändern“).
3. Codes erzeugen: `python3 tools/skin_codes.py <schalter> <anzahl>`. Klartext und SQL landen in `geheim/` (nie im Git); das SQL in der D1-Konsole ausführen.
4. `SKIN_CODES = true` setzen und bauen. Prüfung: `node tests/skin_codes_t.mjs`.

## Punkteformel (Quelle: `ev2/c30/lbscore.js`, identisch im Spiel und im Worker)
Kampf: `Basis(Akt 100/150/210/280, +4 % je Raum im Akt) x Typ (normal 1, Elite 1,6, Boss 2,5) x Zeitfaktor`. Zeitfaktor = `1 + 0,5 x (Schnittzüge - gebrauchte Züge) / Schnittzüge`, begrenzt auf 0,8 bis 1,3. Event, Lagerfeuer, Shop: 50 % eines normalen Kampfes. Tod: -120 (insgesamt höchstens 40 % der Punkte). Sieg +500, alle 4 Akte +1000 extra. Schwierigkeitsfaktor Easy 0,7 / Normal 1 / Hard 1,4 (Easy/Hard noch nicht freigeschaltet).
Schnittzüge je Akt (normal / Elite / Boss): 3,5 4 4,5 5 / 4,5 5 5,5 6 / 7 8 9 10 (Akt 1 aus Sim, Rest geschätzt, nach echten Runden nachjustieren).

## Formel oder Worker ändern
1. `ev2/c30/lbscore.js` ändern, dann `python3 tools/lb_sync.py` (bettet die Formel in `leaderboard-worker.js` ein).
2. `node tests/lb_t.mjs` (Formel- und Worker-Test mit lokaler SQLite statt D1).
3. Neuen Inhalt von `leaderboard-worker.js` im Dashboard einfügen und deployen. Das Spiel danach neu bauen (`tools/build.sh`).
Testeinträge entfernen: in der D1-Konsole `DELETE FROM runs WHERE names LIKE '%TEST%';`.
