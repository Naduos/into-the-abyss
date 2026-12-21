# 21.12.: Musik-Engine v3 (synthetische Samples statt Oszillatoren). Ersetzt die alte Musik (music2.py, 06.12.).
# Quellen: tools/music3/ (engine.js, instruments*.js, songs/*.js; dort auch README, Vorschau, Render-Harness),
# Anbindung (Spielbereich -> Lied, Laden/Freigeben der Samples, Überblendung): c30/music3.js.
# AUDIO (game_before_clean.bak) behält nur noch Graph, Lautstärken und Soundeffekte; Musik hängt über AUDIO.state.onInit/onMusic ein.
_M3T = '/home/claude/dev/tools/music3/'
# Hall und Echo der alten Musik gibt es nicht mehr (Soundeffekte haben eigenen Hall: rev2)
R("""    const rev = ctx.createConvolver(); rev.buffer = impulse(ctx, 3.2, 2.6);
    const revOut = ctx.createGain(); revOut.gain.value = 0.55; rev.connect(revOut); revOut.connect(music);
    const dly = ctx.createDelay(2), fb = ctx.createGain(), dlf = ctx.createBiquadFilter(), dlOut = ctx.createGain();
    fb.gain.value = 0.33; dlf.type = 'lowpass'; dlf.frequency.value = 2400; dlOut.gain.value = 0.35;
    dly.connect(dlf); dlf.connect(fb); fb.connect(dly); dlf.connect(dlOut); dlOut.connect(music); dlOut.connect(rev);
""", "")
R("    return {master, music, sfx, rev, dly, sfxRev, comp, duck};", "    return {master, music, sfx, sfxRev, comp, duck};")
_m3core = ['engine.js', 'instruments.js', 'instruments_forest.js', 'instruments_night.js', 'instruments_mountain.js', 'instruments_desert.js']
_m3songs = ['songs/title.js', 'songs/citadel.js', 'songs/forest.js', 'songs/night.js', 'songs/mountain.js', 'songs/desert.js']
_rd = lambda f: open(f, encoding='utf-8').read()
# Kern (Engine + Instrumente) als Funktion: läuft im Hauptthread und, per toString, in den Web Workern der Sample-Berechnung (eine Kopie des Codes)
_m3js = 'function M3_CORE(){\n' + '\n'.join(_rd(_M3T + f) for f in _m3core) + '\n}\nM3_CORE();\n' + '\n'.join(_rd(_M3T + f) for f in _m3songs) + '\n' + _rd('/home/claude/ev2/c30/music3.js')
_m3s = max(_re.finditer(r'<script>([\s\S]*?)</script>', s), key=lambda m: len(m.group(1)))
s = s[:_m3s.end(1)] + '\n/* === MUSIC3 (21.12.) === */\n' + _m3js + '\n' + s[_m3s.end(1):]
