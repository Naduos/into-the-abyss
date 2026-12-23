# Alte Heldenfiguren, Partikel, Tode und Klaenge aus dem Grundtext entfernen ("Ersetzen heisst loeschen"); laeuft in post29.py auf s.
# Neue Figuren: ev2/c30/hero_rev (ev2/hero_rev.py, direkt danach). Hier bleiben nur die Angriffe von Pop Idol und die Symbole der Nightblade (ev2/art4/).
import re as _re
_A4 = '/home/claude/ev2/art4/'

def _a4rm(old, new=''):
    global s
    n = s.count(old)
    if n != 1: raise SystemExit('art4: %dx gefunden: %r' % (n, old[:90]))
    s = s.replace(old, new, 1)

def _a4cut(start, end, keep_end=False):
    global s
    if s.count(start) != 1: raise SystemExit('art4: Start %dx: %r' % (s.count(start), start[:90]))
    i = s.index(start); j = s.index(end, i + len(start))
    s = s[:i] + s[j + (0 if keep_end else len(end)):]

def _a4line(pat, what):                       # genau eine ganze Zeile (Regex ab Zeilenanfang) entfernen
    global s
    n = len(_re.findall(pat, s, _re.M))
    if n != 1: raise SystemExit('art4: %s %dx' % (what, n))
    s = _re.sub(pat, '', s, count=1, flags=_re.M)

# ---------- alte Modelle ----------
_a4cut('gladiator:`<svg width="150" height="176" viewBox="-6 -4 150 176">', '</svg>`,\n')
_a4cut('  // Knockout Champion: Boxer mit Glatze', '  // Street Fighter at Night:', keep_end=True)   # Knockout + Drunk Master
_a4cut('  // Street Fighter at Night: schlanker Anzugträger', '</svg>`,\n')
_a4rm('});\nSVG.brawler = SPEC_ART.knockout;\n\nconst HERO_ORDER', '});\n\nconst HERO_ORDER')
_a4cut('thief:`<svg width="124" height="164" viewBox="0 0 124 164">', '</svg>`,\n')
# Barbarian (17.12., Modell A2 in art4/barbarian.js): altes Grundmodell (Basis + Axt aus barbfx.py) und die alte Wutstufen-Erzeugung
# (warrior_fx.js + Haare/Bizeps aus barbhair.py) entfernen; krStageFx/krSwapFx und Symbole bleiben
_a4cut('barbarian:`<svg width="158" height="180" viewBox="-6 -8 158 180">', '</svg>`,\n')
_a4cut('/* Barbar: 4 Modelle je nach HP-Stufe', '/* ---------- Symbole ---------- */', keep_end=True)
_a4cut('/* ---------- Soulbinder-Modelle ---------- */\nconst soulArt = o =>', 'SVG.soulbinder = SPEC_ART.chainweaver;\n')   # Chainweaver, Runebinder, Soulforger
_a4cut('function acolyteArt(st){', "for(let i = 0; i <= 4; i++) SPEC_ART['acolyte_' + i] = acolyteArt(i);\n")
_a4rm('SPEC_ART.acolyte = SPEC_ART.acolyte_0;\nSPEC_ART.dreamweaver = `', 'SPEC_ART.dreamweaver = `')
_a4cut('SPEC_ART.dreamweaver = `<svg', 'SPEC_ART.tidecaller = `', keep_end=True)
_a4rm('SVG.eldritch = SPEC_ART.acolyte_2;\n\n/* ================== Gegner', '\n/* ================== Gegner')
_a4rm('SVG.ranger = SPEC_ART.deadeye; SVG.brawler = SPEC_ART.knockout; SVG.soulbinder = SPEC_ART.chainweaver; SPEC_ART.acolyte = SPEC_ART.acolyte_0; SVG.eldritch = SPEC_ART.acolyte_2;\nSVG.knight = SPEC_ART.templar; SVG.mage = SPEC_ART.elemental;',
      'SVG.ranger = SPEC_ART.deadeye;\nSVG.knight = SPEC_ART.templar;')
_a4rm('SVG.mage = SPEC_ART.elemental;\n/* ---------- Todesanimationen ---------- */')
# Partikel der alten Modelle
for _k in ['gladiator', 'barbarian', 'thief', 'chainweaver', 'runebinder', 'soulforger', 'acolyte_0', 'acolyte_1', 'acolyte_2', 'acolyte_3', 'acolyte_4', 'dreamweaver', 'knockout', 'nightfighter', 'drunkmaster']:
    _a4line(r'^  ' + _k + r':\s+(?:moteFx|orbitFx)\(.*\n', 'ART_ANIM.' + _k)

# ---------- alte Tode ----------
_a4rm("const DEATH_STYLE = {knockout:'stool', drunkmaster:'passout', nightfighter:'trash', templar:'kneel',", "const DEATH_STYLE = {templar:'kneel',")
_a4rm(" barbarian:'heavy', gladiator:'shield',\n  thief:'coins',", "\n ")
_a4rm(" rift:'rift', chainweaver:'chains', runebinder:'runes', soulforger:'anvil', acolyte:'ooze', dreamweaver:'sleep', tidecaller:'puddle'};",
      " rift:'rift', tidecaller:'puddle'};")
for _k in ['heavy', 'shield', 'anvil', 'ash', 'iceblock', 'scorch', 'coins', 'chains', 'runes', 'ooze', 'sleep', 'stool', 'trash', 'passout']:
    _m = _re.search(r'^  ' + _k + r': \{b:.*?\},\n(?=  [a-z0-9]+: \{|\};)', s, _re.M | _re.S)
    if not _m: raise SystemExit('art4: DEATH_PROPS.' + _k)
    s = s[:_m.start()] + s[_m.end():]
_a4rm("Object.assign(DEATH_STYLE, {elemental:'pyre', druid:'bloom',", "Object.assign(DEATH_STYLE, {druid:'bloom',")
_a4cut('DEATH_PROPS.pyre = {', 'DEATH_PROPS.bloom = {', keep_end=True)
for _l in ['#playerSide .unit.player.dead[data-death="sleep"] .sprite>svg{animation-duration:2.2s;animation-timing-function:ease-in-out}\n',
           '#playerSide .unit.player.dead[data-death="ash"] .sprite>svg{animation:dAsh 1.8s ease-in forwards}\n',
           '#playerSide .unit.player.dead[data-death="iceblock"] .sprite>svg{animation:dFreeze .8s ease-out forwards}\n',
           '#playerSide .unit.player.dead[data-death="ooze"] .sprite>svg{animation:dMelt 1.8s ease-in forwards}\n',
           '#playerSide .unit.player.dead[data-death="pyre"] .sprite>svg{animation:dAsh 1.9s ease-in forwards}\n',
           '#playerSide .unit.player.dead[data-death="pyre"] .deathprop{animation-delay:0s;animation-duration:.2s}\n']:
    _a4rm(_l)
_a4rm(',#playerSide .unit.player.dead[data-death="chains"] .sprite>svg{animation:dKneel', '{animation:dKneel')
_a4rm('#playerSide .unit.player.dead[data-death="iceblock"] .deathprop,#playerSide .unit.player.dead[data-death="stool"] .deathprop.dp-f{animation-delay:.2s}',
      '#playerSide .unit.player.dead[data-death="stool"] .deathprop.dp-f{animation-delay:.2s}')
for _d in ['heavy', 'stool', 'passout']:                                       # alle CSS-Zeilen des alten Barbaren- und Knockout-Tods
    _n = len(_re.findall(r'^[^\n]*data-death="' + _d + r'"[^\n]*\n', s, _re.M))
    if not _n: raise SystemExit('art4: %s-CSS' % _d)
    s = _re.sub(r'^[^\n]*data-death="' + _d + r'"[^\n]*\n', '', s, flags=_re.M)
for _kf in ['dAsh', 'dFreeze', 'dMelt', 'dHeavy', 'dSit', 'dFallR']:                 # Keyframes nur der entfernten Tode
    if len(_re.findall(r'animation[^;{}]*\b' + _kf + r'\b', s)) == 0:
        _a4line(r'^@keyframes ' + _kf + r'\{.*\n', '@keyframes ' + _kf)
    else: print('art4: %s noch benutzt, bleibt' % _kf)

# ---------- Thief: alte Gold-Aura (CSS-Münzen + Goldsack) ----------
_a4cut('const GOLD_SACK = big =>', '\nfunction greedHud(u)', keep_end=True)
_a4rm('function greedHud(u){ if(PREVIEW || !u || !u.el) return;               // Thief: goldene Münze mit dem Greed-Bonus pro Treffer\n  goldFx(u);\n',
      'function greedHud(u){ if(PREVIEW || !u || !u.el) return;               // Thief: goldene Münze mit dem Greed-Bonus pro Treffer\n')
_m = _re.search(r'/\* Thief: Gold-Aura \(alle 100 Gold[^\n]*\n\.sprite\{isolation:isolate\}\n[\s\S]*?\n@keyframes gorbB\{[^\n]*\n', s)
if not _m or _m.group(0).count('\n') > 16: raise SystemExit('art4: Gold-Aura-CSS')
s = s[:_m.start()] + '.sprite{isolation:isolate}\n' + s[_m.end():]

# ---------- Celestial Mage: altes Modell (celArt), Partikel, Höllenportal-Tod (Klang 'hellportal' in fx4.py, alter Ruhe-Moment in idle.py gestrichen) ----------
_a4cut('const celArt = wrath => `<svg', 'SPEC_ART.celestial_wrath = celArt(true);\n')
_a4line(r"^  celestial: moteFx\(.*\n", 'ART_ANIM.celestial')
_a4rm("Object.assign(DEATH_STYLE, {druid:'bloom', celestial:'hellportal'});", "Object.assign(DEATH_STYLE, {druid:'bloom'});")
_a4cut('DEATH_PROPS.hellportal = {', '`};\n')
for _l in ['#playerSide .unit.player.dead[data-death="hellportal"] .sprite>svg{animation:dPortal 3s ease-in forwards}\n',
           '#playerSide .unit.player.dead[data-death="hellportal"] .deathprop{animation-delay:0s;animation-duration:.2s}\n',
           '#playerSide .deathprop .hpHands{animation:hpHands 3s linear forwards}#playerSide .deathprop .hpPortal{animation:hpOpen .45s ease-out both}\n']:
    _a4rm(_l)
for _kf in ['hpHands', 'hpOpen', 'dPortal']:
    _a4line(r'^@keyframes ' + _kf + r'\{.*\n', '@keyframes ' + _kf)

# ---------- Archer (Deadeye, Stormweaver, Rift Architect): altes rangerArt, Partikel, Tode bow/wind/rift (Klänge in fx4.py gestrichen;
#            art3-Modelle/-Ruhe/-Tode a3arrow/a3cloak/a3split und idle.py-Ruhe direkt im Quelltext gelöscht) ----------
_a4cut('/* ---------- Ranger-Modelle ---------- */\nconst rangerArt = o =>', 'SVG.ranger = SPEC_ART.deadeye;\n')
for _k in ['deadeye', 'rift', 'stormweaver']:
    _a4line(r'^  ' + _k + r':\s+(?:moteFx|orbitFx)\(.*\n', 'ART_ANIM.' + _k)
_a4rm("  assassin:'smoke', deathbringer:'grave', deadeye:'bow', stormweaver:'wind',\n  rift:'rift', tidecaller:'puddle'};",
      "  assassin:'smoke', deathbringer:'grave'};")
for _k in ['bow', 'wind', 'rift']:
    _m = _re.search(r'^  ' + _k + r': \{b:.*?\},\n(?=  [a-z0-9]+: \{|\};)', s, _re.M | _re.S)
    if not _m: raise SystemExit('art4: DEATH_PROPS.' + _k)
    s = s[:_m.start()] + s[_m.end():]
_a4rm('#playerSide .unit.player.dead[data-death="rift"] .sprite>svg{animation:dRift 1.4s ease-in forwards}\n')
_a4line(r'^@keyframes dRift\{.*\n', '@keyframes dRift')

# ---------- Druid (04.12.): altes Magier-Modell, Partikel (ART_ANIM.druid) und alter Blüten-Tod 'bloom' (Klang in fx4.py, Ruhe-Moment in idle.py gestrichen) ----------
_a4cut('SPEC_ART.druid = `<svg width="150" height="176" viewBox="-13 -8 150 176">', '/* Energiekosten der Elementkarten', keep_end=True)
_a4rm('#playerSide .unit.player.dead[data-death="bloom"] .sprite>svg{animation-duration:1.1s}\n')

# ---------- Tidecaller (04.12.): altes Grundmodell, Partikel (ART_ANIM.tidecaller), alter Pfützen-Tod 'puddle' (Klang in fx4.py gestrichen;
#            art3-Modell robed.js, art3-Ruhe und art2/tidecaller.js direkt im Quelltext gelöscht; Tod a3flood + Klang jetzt in art4/tidecaller*) ----------
_a4cut('SPEC_ART.tidecaller = `<svg width="150" height="176" viewBox="-13 -8 150 176">', '</svg>`;\n')
_a4line(r'^  tidecaller:\s+orbitFx\(.*\n', 'ART_ANIM.tidecaller')
_m = _re.search(r'^  puddle: \{b:.*?\},\n(?=  [a-z0-9]+: \{|\};)', s, _re.M | _re.S)
if not _m: raise SystemExit('art4: DEATH_PROPS.puddle')
s = s[:_m.start()] + s[_m.end():]
_a4rm('#playerSide .unit.player.dead[data-death="puddle"] .sprite>svg{animation:dSink 1.6s ease-in forwards}\n')
if not _re.findall(r'animation[^;{}]*\bdSink\b', s): _a4line(r'^@keyframes dSink\{.*\n', '@keyframes dSink')

# ---------- Angriffe, die auf die Klasse zugeschnitten sind (Figuren: ev2/hero_rev.py) ----------
_js = '\n'.join(open(_A4 + k + '.js').read() for k in ['popidol', 'assassin'])
_scr = max(_re.finditer(r'<script>([\s\S]*?)</script>', s), key=lambda m: len(m.group(1)))
s = s[:_scr.end(1)] + '\n/* === ART4: Angriffe Pop Idol, Nightblade === */\n' + _js + '\n' + s[_scr.end(1):]
s = s.replace('</head>', '<style>' + '\n'.join(open(_A4 + k + '.css').read() for k in ['popidol']) + '</style></head>', 1)
print('art4 ok')
