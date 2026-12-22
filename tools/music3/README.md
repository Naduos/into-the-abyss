# Musik-Engine v3 (21.12.) – im Spiel (ersetzt die alte Oszillator-Musik)

Ziel: deutlich hochwertigere Musik als die alte Oszillator-Musik (`ev2/music2.py`, `ev2/c30/music2_songs.js`,
`music_citadel.js`), weiterhin ohne Audiodateien, alles prozedural in WebAudio (läuft in Chromium/WebView2).
Eingebaut am 21.12. nach Freigabe der Hörproben (Anbindung: siehe Abschnitt „Anbindung im Spiel“).

## Dateien

| Datei | Inhalt |
|---|---|
| `engine.js` | Kern: Sample-Synthese, Sample-Bank, Räume (Faltungshall), Notenformat, Compiler, Abspiel-Engine, Regie (Überblendung), Offline-Rendering |
| `instruments.js` | Instrumentenbibliothek (alle Biome) |
| `songs/title.js` | Titel/Menü (Leitmotiv vollständig) |
| `songs/citadel.js` | Citadel: `citadel_explore`, `citadel_fight`, `citadel_boss`, `citadel_boss3`, `citadel_camp` |
| `analyze.js` | Messungen im Browser (Spitze, LUFS nach BS.1770, Klick-Suche, PCM-Export) |
| `preview.html` | Vorschau im Browser (Knöpfe je Lied, Wechsel mit Überblendung) – einfach öffnen |
| `render.py` | Hörproben + Messungen (Playwright/Chromium, OfflineAudioContext -> MP3 192 kbps nach `bilder/musik/`) |

## Ansatz: "synthetische Samples"

1. **Einmal rechnen, oft abspielen.** Jedes Instrument wird beim Start je Stützton (meist alle 6 Halbtöne,
   Glocken je Oktave) in reinem JS berechnet und als `AudioBuffer` abgelegt. Gespielt wird per
   `AudioBufferSourceNode` mit `playbackRate` (±3 Halbtöne) → reicher Klang bei wenig CPU (2 Knoten pro Note,
   kurze Schläge nur 1 Knoten).
2. **Klangerzeugung** (`M3.gen`):
   - `sus` (Streicher, Chor, Orgel, Blech, Holz, Flächen): Ensemble aus Wavetable-Stimmen mit eigener Verstimmung,
     Vibrato, langsamer Drift, Panorama; Obertonkurven mit Korpus-/Formant-Resonanzen (Chor: Vokal-Formanten a/o/u/e,
     männlich/weiblich überblendet), Anstrich-/Anblas-Transient (`onset`-Tabelle), Bogen-/Atemrauschen, Orgel-Chiff,
     Pitch-Scoop beim Blech. **Exakt periodische Schleife**: alle Frequenzen und LFOs auf Vielfache von 1/L gerundet
     → nahtlose Loops ohne Überblendung, beliebig lange Haltetöne.
   - `modal` (Glocken, Celesta, Spieluhr, Harfe, Pizzicato, Pauken, Trommeln, Tamtam): Summe gedämpfter Moden,
     Doppelmoden für Schwebungen, Tonhöhen-Glide bei Fellen, Anschlagrauschen.
   - `ks` (Oud, Kanun, Bouzouki): erweitertes Karplus-Strong (Allpass-Feinstimmung, Chöre, Zupfstelle, Korpusfilter).
   - `fn` (freie Generatoren: Snare, Becken, Shaker).
3. **Raum**: `ConvolverNode` mit generierter Impulsantwort je Raum (`M3.ROOMS`: `hall` Kathedrale, `cave`, `open`
   Berge/Wüste mit Echo, `forest`, `room`, `title`), frequenzabhängiges Abklingen + frühe Reflexionen.
4. **Master** (`M3.masterChain`): EQ (Tiefen +1,5 dB, 320 Hz −1,5 dB, Höhen −1 dB), sanfte Sättigung,
   Kompressor (−20 dB, 2,2:1), Limiter, Soft-Clip (nie über −1 dBFS). Im Spiel Modus `'light'` (nur EQ + Kompressor),
   weil der AUDIO-Musikbus selbst Kompressor/Limiter hat.
5. **Humanisierung**: Zeit ±8 ms (Schlagwerk ±4 ms), Lautstärke ±5 %, Round-Robin bei Schlagwerk,
   Velocity-Schichten (Blech, Pauken, Trommeln: weich/hart mit eigener Klangfarbe).

## Leitmotiv "Abyss"

```
Frage:   1  5  b6  4 | 5        in d:  d4:1 a4:1 bb4:1.5 g4:.5 | a4:4
Antwort: b3 2  1   7 | 1        in d:  f4:1 e4:1 d4:1.5 c#4:.5 | d4:4
```
Aufstieg zur Quinte, Seufzer b6→5 (über die 4), dann Abstieg mit Leitton in den Grundton – "Blick hinab,
dann Fall". Harmonisierung im Titel: `Dm Gm/Bb | Asus4 A | Bb A7 | Dm` (A7 mit Quartvorhalt d→c#).
Varianten (frei nutzbar in allen Biomen):
- augmentiert (doppelte Notenwerte) für Chor/Blech-Höhepunkte, gern über dem Neapolitaner (bII: Eb in d, Db in c);
- synkopiert/verkürzt für Kampf-Themen (`c4:.75 g4:.75 ab4:1 f4:.5 g4:1`);
- in 7/8: `c4:1 g4:1 ab4:1.5 | f4:1 g4:2.5` (Boss Citadel);
- phrygische Antwort `eb db c | bb c` (Boss);
- Dur-Fassung `1 5 6 4 | 5`, Antwort `3 2 1 7 | 1` (Lagerfeuer);
- Umkehrung `1 ↓5 ↓#4 6 5` (unheimlich, Boss-Zwischenspiel).
Jedes Biom bringt das Motiv in seiner Klangfarbe mindestens einmal in explore, fight und boss.

## Notenformat (für Komponisten)

Ein Lied ist ein JS-Objekt, registriert mit `M3.defSong(name, song)`:
```js
M3.defSong('forest_explore', {
  bpm: 80, meter: 4,                 // meter = Schläge (Viertel) pro Takt; 7/8 = 3.5, 6/8 = 3 (Achtel = 0.5)
  room: 'forest', wet: 0.3, gain: 1, // Raum, Hallanteil, Pegelausgleich (siehe Messung)
  tracks: {                          // Spuren: Instrument + Mischung
    whistle: {inst: 'low_whistle', vol: 0.8, pan: -0.2, rev: 0.4, legato: 1, attack: 0.05, release: 0.3},
    drums:   {kit: {k: 'bodhran', t: 'bodhran_hi'}, vol: 0.7},   // Kit: Rasterkürzel -> Instrument
  },
  sections: {
    A: {bars: 8, chords: 'Dm | C | Bb | A7 | Dm:2 F:2 | C | Gm:3 A:1 | Dm',
        vol: {whistle: [0.6, 1]},    // Spurlautstärke je Abschnitt: Zahl oder [von, bis] (Rampe)
        parts: {
          whistle: 'mp d5:1 a5:1 bb5:1.5> g5:.5 | a5:4 | ...',     // Notenzeile
          harp:    {arp: {pat: '0 1 2 3 2 1', step: 0.5, n: 4, range: [55, 79]}},
          bass:    {bass: {pat: '1:2 5:1 8:1', lo: 36}},
          pad:     {pad: {n: 4, range: [52, 72], vel: 0.4}},
          drums:   {grid: {k: 'X..x..X.', t: '..o...o.'}, step: 0.5},
        }},
    A2: {from: 'A', parts: {whistle: null, fiddle: '...'}},          // Ableitung: übernimmt A, ändert Teile
  },
  form: ['I', 'A', 'B', 'A2', 'C'], loop: 'A',                       // Loop-Punkt (Name oder Index in form)
});
M3.layer('forest_boss', 'forest_boss3', {tracks: {...}, parts: {'*': (name, sec) => ({...})}});   // Phase 3 = gleiche Takte + Schichten
```
**Notenzeile** (Leerzeichen-getrennt):
- Ton `d4` (c4 = MIDI 60), Vorzeichen `#`/`b` (`bb3` = B-Dur-b, `f#2`), Akkord `d3+a3+f4`, Pause `r`.
- Dauer `:2` (in Vierteln; auch `:1.5`, `:.5`, `:1/3` für Triolen) – gilt weiter bis zur nächsten Angabe.
- Zusätze: `>` Akzent, `^` Marcato (kurz+laut), `.` staccato, `_` tenuto, `~` Bindebogen (gleicher Ton danach =
  Haltebogen über den Taktstrich), `%` Wirbel/Tremolo (Pauke), `@0.7` Lautstärke-Faktor.
- Dynamik `ppp pp p mp mf f ff fff` (gilt weiter). Taktstrich `|` wird geprüft (Warnung bei falscher Taktlänge).
- Teil als Objekt: `{notes, oct, tr, vel, at, rep}` (Oktave/Halbtöne verschieben, Einsatz in Schlägen, Wiederholung).
- `M3.transpose(str, n)` transponiert eine Notenzeile (Leitmotiv in andere Tonart).

**Akkorde**: `Dm`, `Bb`, `A7`, `Gm/Bb`, `Fmaj7`, `Esus4`, `C#dim`, `Bbadd9`, `C5`, `Dm7b5`, `A7sus4`, `Ebmaj9` …
Takte mit `|`, mehrere Akkorde im Takt gleich verteilt oder mit `:Schläge`, `%` = wie voriger Takt.

**Generatoren** (folgen den Akkorden des Abschnitts oder `chords` im Teil):
- `pad: {n, range: [lo, hi], vel, rhythm?, art?, top?}` – Stimmführung: kleinste Bewegungen, vollständiger Akkord,
  keine verdoppelte Terz, kein Matsch in der Tiefe; gemeinsame Töne werden gehalten.
- `bass`/`fig: {pat: '1:2 5:1 8:1', lo}` – Stufen `1` (Basston/Slash-Bass), `3 5 7 8 9 2 4 6 b7 b6 b2 10 12`, `r`;
  `'` Oktave höher, `,` tiefer; Muster beginnt je Akkord neu.
- `arp: {pat: '0 1 2 3 2 1', step, n, range, cont?, hold?, ring?}` – Indizes in den stimmgeführten Akkord, `0+`
  Oktave höher, `b` Basston, `r` Pause, `>` Akzent (z. B. `'0> 1 2 0> 1 2 0> 1'` = 3+3+2).
- `grid: {kürzel: 'X..x..o.'}, step` – Schlagwerk-Raster: `X` laut, `x` normal, `o` Ghost, `R` Wirbel, `f` Vorschlag,
  `.` Pause; kürzere Muster wiederholen sich; Kürzel = Kit-Eintrag oder direkt Instrumentname.
- Funktion `(ctx) => Teil` für alles Weitere (`ctx.chords`, `ctx.beats`, `ctx.meter`).

Kompilieren prüft Taktlängen, Akkordlängen und fehlende Spuren (`M3.compile(song).warnings`).

## Instrumente (`instruments.js`)

| Name | Art | Umfang (MIDI) | Einsatz |
|---|---|---|---|
| `strings` | Streicherensemble (7 Stimmen, stereo) | 36–96 | Flächen, Melodien, Bässe |
| `strings_trem` | Tremolo-Streicher | 36–96 | Spannung, Nacht, Boss |
| `spic` | Spiccato (kurz) | 36–96 | Kampf-Ostinati, 8tel-Bässe |
| `pizz` | Pizzicato-Ensemble | 36–90 | Walking Bass, Uhrwerk, Walzer |
| `cello` | Solo-Cello | 36–76 | Melodie (Titel, Lagerfeuer) |
| `violin`, `fiddle` | Solo-Violine / keltische Fiedel | 55–93 | Melodie (Wald: fiddle) |
| `harp` | Konzertharfe | 31–96 | Arpeggien (Titel, Wald) |
| `celesta`, `musicbox` | Celesta / Spieluhr | 60–108 | Titel, Nacht (Spieluhr) |
| `bell`, `tubular` | Kirchenglocke / Röhrenglocken | 33–88 / 55–84 | Glockenschläge, Turmuhr |
| `choir_ah`, `choir_oo`, `choir_oh` | gemischter Chor (Vokale a/u/o) | 40–86 | Flächen, Melodie |
| `choir_male`, `choir_male_ah` | Männerchor (o/a) | 36–66 | Mönchschor, Berge |
| `organ`, `organ_soft`, `organ_reed` | Plenum / Gedackt+Flöte mit Tremulant / Trompetenzunge | 24–96 | Citadel |
| `horns`, `horn_solo`, `brass` | Hornsatz / Solohorn / Posaunen+Trompeten (weich/hart) | 34–82 | Blech |
| `flute`, `low_whistle`, `ney`, `clarinet` | Holz | 50–96 | Wald (low_whistle), Wüste (ney) |
| `oud`, `kanun`, `bouzouki` | Zupfinstrumente (KS) | 40–91 | Wüste (oud, kanun), Wald (bouzouki) |
| `pad`, `drone` | Synth-Fläche / tiefer Drone | 30–90 / 24–60 | Untergrund |
| `timp` | Pauke (gestimmt, 2 Schichten) | 36–57 | alle |
| `gran_cassa`, `taiko`, `taiko_rim`, `snare`, `cymbal`, `tamtam`, `boom` | Orchester-/Film-Schlagwerk | – | Kampf/Boss (taiko: Berge) |
| `bodhran`, `bodhran_hi` | Rahmentrommel | – | Wald |
| `darb_doum`, `darb_tek`, `darb_ka`, `frame` | Darbuka, Daf | – | Wüste |
| `tick`, `anvil`, `shaker` | Uhrwerk, Amboss, Shaker | – | Citadel, Berge |

Neue Instrumente: `M3.defInst(name, {type, roots, sr, layers, rr, poly, gain, attack, release, ...})`.
Pegel so wählen, dass `mf` mittig im Umfang etwa so laut ist wie `strings`; `poly` begrenzt gleichzeitige
Ausklänge je Spur (CPU). Speicher: `sr` so niedrig wie klanglich möglich (22050 für dunkle Klänge, 16000 Drone).

## Anbindung im Spiel (Stand 21.12.)

- **Quellen = diese Dateien.** `ev2/music3.py` (Patch, am Ende von `c30.py`) fügt `engine.js`, `instruments*.js` (als Funktion `M3_CORE`),
  `songs/{title,citadel,forest,night,mountain,desert}.js` und `ev2/c30/music3.js` (Anbindung) in das Hauptskript ein.
  Neues Biom/neue Lieddatei: in `music3.py` (`_m3core`/`_m3songs`) eintragen, `MUS2_ROLE` in `music3.js` ergänzt sich über die Biomliste dort.
- **AUDIO** (`game_before_clean.bak`) enthält nur noch Graph, Lautstärken (`volumes`) und Soundeffekte. Musik hängt über `AUDIO.state.onInit/onMusic` ein;
  Musikregler/Stummschalten wirken über `g.music` wie vorher. Alte Lieder/Instrumente/Sequenzer sind gelöscht.
- **Regie**: `new M3.Director(ctx, A.g.music, {realtime: false, master: 'light'})`, getaktet von `music3.js` (120 ms, Hintergrund-Tab 6 s Vorlauf, im
  Schnellvorlauf pausiert, danach `m3Catch` überspringt verpasste Takte). Rollen: `explore` (Karte/Shop/Event/Belohnung), `fight` (Kampf, Elite, setzt ohne Intro ein),
  `boss`, `boss3` (ab Phase 3, taktgleich per `link`), `camp`. Titel = `AUDIO.music('title')`.
- **Pegel**: `M3_ROLE_K` in `music3.js` (Titel/Erkundung/Kampf/Boss ×2,1 = +6,4 dB, Lagerfeuer ×1,15), gemessen durch den echten Spielgraph:
  −10 bis −12 LUFS (alte Musik −6 bis −12), Spitze ≤ −1,2 dBFS, kein Clipping.
- **Samples**: Berechnung in 2 Web Workern (`M3.remote`, derselbe Code per `M3_CORE.toString()`), Ersatz ohne Worker: 6-ms-Häppchen. Fertige Samples sofort als
  AudioBuffer (Rohdaten frei). Geladen werden Titel (beim Start nach 1,5 s) und das aktuelle Biom (explore zuerst); alles andere gibt ein 4-s-Aufräumer frei
  (`MX.unload`), solange es kein laufendes Lied braucht. Fehlt etwas, spielt das alte Lied weiter und die Regie wechselt, sobald alles da ist.
- **Test**: `GAME=… python3 tests/music3_t.py [biome] [mitschnitt.webm]` (alle Rollen je Biom, Pegel, Speicher, Fehler).

## Hinweise für die Biom-Agenten (Wald, Nacht, Berge, Wüste)

- Datei `songs/<biom>.js`, Lieder `<biom>_explore`, `_fight`, `_boss`, `_boss3` (per `M3.layer`), `_camp`.
- Längen: explore 2,5–3,5 min (A/B/C + Variationen, Loop-Punkt nach dem Intro), fight ~2 min (mehrere Teile, treibend,
  nicht nervig: Ruhe-Inseln einbauen), boss ≥ 1:30 (eigene Gimmick-Färbung), camp ~2 min ruhig.
- Leitmotiv mindestens einmal je Lied (Varianten oben). Tonart frei, aber je Biom eine Grundtonart für alle Rollen.
- Taktlängen werden geprüft: `node -e "…M3.compile(M3.SONGS[n]).warnings"`, Hörprobe `python3 tools/music3/render.py song <name>`,
  Mischung je Spur `render.py stems <name>` (Melodie ~3–6 LU über Begleitung), Pegel `song.gain` auf ≈ −16 LUFS.
- CPU: dichte Lieder (Boss Phase 3) bei ≤ ~12 % Offline-Faktor halten (`render.py cpu <name>`): `pad n` klein, kurze
  Schläge mit `poly`, keine unnötigen Wirbel.
- Keine grellen hohen Töne (Regel "Klänge dezent"): Melodien selten über c6, Becken sparsam, Tick/Shaker leise.
- **Kein Rauschteppich (22.12.)**: Atem-/Bogenrauschen (`noise.amp`) deutlich unter dem Ton halten (Holz ≤ ~0,05, Streicher ≤ ~0,02),
  Wind-/Feuer-Ebenen leise, schmalbandig und mit Böen-Lücken (`am`-Tiefe ≥ 0,9), Rauschen nie als lauter Dauerteppich.
  Instrumentnamen sind global: nie denselben Namen in zwei Biomen (sonst überschreibt das zuletzt geladene, z. B. `fire` → Wald nutzt `f_fire`).
  Messung vorher/nachher: `bilder/musik/rauschen/messung.md`.

## Messwerte (21.12., `render.py all` / `cpu`, Chromium headless, 44,1 kHz)

| Lied | Länge (Loop ab) | Spitze | Lautheit (integriert) | Kurzzeit 10/90 % | Loop-Übergang |
|---|---|---|---|---|---|
| `title` | 2:40 (0:15) | −2,2 dBFS | −15,9 LUFS | −23 / −13 | kein Klick |
| `citadel_explore` | 3:08 (0:13) | −1,7 dBFS | −16,2 LUFS | −21 / −12 | kein Klick |
| `citadel_fight` | 1:42 (0:07) | −1,6 dBFS | −15,6 LUFS | −20 / −14 | kein Klick |
| `citadel_boss` | 1:33 (0:06) | −1,6 dBFS | −14,9 LUFS | −18 / −13 | kein Klick |
| `citadel_boss3` | 1:33 (0:06) | −1,5 dBFS | −14,5 LUFS | −17 / −13 | kein Klick |
| `citadel_camp` | 2:00 (0:00) | −5,2 dBFS | −17,9 LUFS | −19 / −17 | kein Klick |

- **Übersteuerung**: keine (Soft-Clip begrenzt hart auf −1 dBFS, real ≤ −1,5 dBFS).
- **Lautheit**: −14,5 … −17,9 LUFS (Boss bewusst etwas lauter, Lagerfeuer leiser); Ausgleich über `song.gain`.
  Zum Vergleich die alten Lieder (gleiche Messung): Titel −11,6, Citadel −12,9, Kampf −10,1, Boss −9,5, Ambient −18,9 LUFS
  → beim Einbau `Director`-Lautstärke so wählen, dass die neue Musik im Spiel etwa 3–4 dB unter dem alten Pegel liegt
  oder den Musikregler-Standard anpassen (die alte Musik war deutlich lauter und stärker komprimiert).
- **Klickfreiheit**: Hochfrequenz-Energie (2. Ableitung, 5-ms-Fenster) am Loop-Punkt nicht höher als im übrigen Stück;
  Haltetöne sind exakt periodisch (keine Schleifen-Naht), Noten enden immer mit Hüllkurve.
- **CPU** (Offline-Faktor = Rechenzeit / Audiodauer, entspricht etwa der Last des Audio-Threads; gleiche Maschine, gleiche Zeit):
  neu: Titel 0,06, Erkundung 0,05, Kampf 0,08, Boss Phase 3 0,13 (bei fremder Last bis 0,29) –
  alt: Titel 0,12, Citadel 0,12, Kampf 0,18, Boss Phase 3 0,34. Die neue Engine braucht also etwa **halb so viel**
  wie die alte. Hauptthread (Einplanen, taktweise): 0,07 % im Echtzeit-Test (20 s Boss Phase 3).
  Während einer Überblendung laufen zwei Lieder (kurzzeitig doppelte Last).
- **Speicher (Samples)**: Titel 46 MB, Citadel komplett 99 MB, beides zusammen 105 MB (29 Instrumente);
  die ganze Bibliothek 139 MB (wird nie ganz geladen). Berechnung aller Citadel+Titel-Samples ≈ 2,7 s
  (Node, ein Kern; im Browser in Häppchen verteilt). Instrumente anderer Biome mit `M3.unload` freigeben.
- **Hörproben**: `/home/claude/dev/bilder/musik/neu_*.mp3` (volle Länge + 20 s nach dem Loop-Punkt),
  `neu_wechsel_*.mp3` (Überblendungen Erkundung→Kampf, Boss→Phase 3, Kampf→Lagerfeuer), `neu_demo_instrumente.mp3`
  (jedes Instrument solo), `alt_*.mp3` (alte Fassungen, je 60 s).
