# 05.12.: Neue Gegnerfiguren (art4-Stil) eingebaut – Normale Gegner, Elites, Bosse, Beschwörungen.
# Quellen: ev2/c30/eart/enemy/*.js (aus tools/enemy_art_draft), ev2/c30/eart/elite/*.js (aus tools/elite_art_draft).
# Weitere Figuren-Dateien (z. B. Event-Gegner events.js): einfach nach ev2/c30/eart/elite/ kopieren – jede dort liegende,
# nicht in _EB_ORDER genannte .js-Datei wird automatisch nach den Biomen und vor links.js geladen.
# Laufzeit (Zustände, Verbindungslinien, Thane-Diener vorn): ev2/c30/enemyart.js (in c30.py nach eventfoes2.js).
# Event-Gegner (events.js): alter Schmied hier gestrichen, alte Wilderer-/Dämon-Körper direkt in data.js entfernt.
# Hier: alte Körper/Waffen/Elite-/Boss-Bilder streichen (nicht doppelt im Build), neue Figuren vor den ersten enemyArt-Aufrufen laden.
import re as _re, os as _os
_EA = '/home/claude/ev2/c30/eart/'
_EA_ORDER = ['common.js', 'forest.js', 'night.js', 'mountain.js', 'desert.js', 'citadel.js']
_EB_ORDER = ['common.js', 'bosses.js', 'forest.js', 'night.js', 'mountain.js', 'desert.js', 'summons.js']
_eb_extra = sorted(f for f in _os.listdir(_EA + 'elite') if f.endswith('.js') and f not in _EB_ORDER and f != 'links.js')
_ea_js = '\n'.join(open(_EA + 'enemy/' + f).read() for f in _EA_ORDER)
_eb_js = '\n'.join(open(_EA + 'elite/' + f).read() for f in _EB_ORDER + _eb_extra + ['links.js'])
_glue0 = r"""
/* Einbau: art-Korrekturen der Entwürfe übernehmen, enemyArt -> enemyArt2 (Körper ohne neue Figur, z. B. Event-Wilderer, bleiben auf BODY) */
for(const [k, f] of Object.entries(EA2_ART_FIX)) if(BIOME_ENEMIES[k]) Object.assign(BIOME_ENEMIES[k].art, f);
function eaArt(art){ if(!art || (!EA2_BODY[art.body] && !BODY[art.body])) return '<svg width="124" height="150" viewBox="-2 -12 124 162"></svg>'; return enemyArt2(art); }
const eaMini = (svg, w, h) => (svg || '').replace(/width="[\d.]+" height="[\d.]+"/, `width="${w}" height="${h}"`);
"""
# 1) alte Körper und Waffen raus, neue Figuren-Module an ihre Stelle (vor BIOME-Templates, die enemyArt beim Laden aufrufen)
_a = s.index('\nconst BODY = {'); _b = s.index('\nconst WPN = {', _a); _c = s.index('\nWPN.twinBlades = WPN.sword;', _b)
_n0 = _c - _a
s = s[:_a] + '\nconst BODY = {};\nconst WPN = {};\n/* === GEGNER-FIGUREN (art4-Stil, 05.12.): ev2/c30/eart === */\n' + _ea_js + '\n' + _eb_js + '\n' + _glue0 + s[_c:]
# 2) enemyArt -> neue Figuren
_m = _re.search(r'function enemyArt\(art\)\{\n.*?\n\}\n', s, _re.S); assert _m and _m.end() - _m.start() < 4000, 'enemyArt'
s = s[:_m.start()] + 'function enemyArt(art){ return eaArt(art); }\n' + s[_m.end():]
R("const BODY_FLY = {ghost:1, bat:1, djinn:1, whirl:1};", "const BODY_FLY = EA2_BODY_FLY;   // Dust Devil steht auf dem Boden")
R("['phantom','vampire'].includes(p.art)", "['phantom'].includes(p.art)")   # Vampire Lord steht auf dem Boden
R("const BIOME_BOSS_T = {morrgan:SHIFTER_BOSS, malgrath:BOSS, vaelor:AEGIS_BOSS, khepri:KHEPRI_BOSS};", "const BIOME_BOSS_T = {morrgan:SHIFTER_BOSS, malgrath:BOSS, vaelor:AEGIS_BOSS, khepri:KHEPRI_BOSS};\nebaInstall();")
R("""return SVG.boss.replace('width="230" height="252"', 'width="64" height="70"');""", """return eaMini(SVG.boss, 64, 70);""")
R("""['hard', SVG.boss.replace('width="230" height="252"', 'width="64" height="70"'),""", """['hard', eaMini(SVG.boss, 64, 70),""")
# 3) alte Elite-/Boss-/Diener-Bilder im SVG-Objekt streichen (werden von ebaInstall gesetzt)
_old = ['bramble', 'vampire', 'lich', 'bones', 'juggernaut', 'necromancer', 'phantom', 'aegis', 'wolfform', 'bearform', 'serpentform', 'hawkform', 'imp', 'boss', 'smith']
_n1 = 0
for _k in _old:
    _r = _re.compile(r'\n' + _k + r':`<svg width="(\d+)" height="\d+"[^`]*`')
    _hits = [m for m in _r.finditer(s) if int(m.group(1)) >= 90]
    assert len(_hits) == 1, (_k, len(_hits))
    _h = _hits[0]; assert '${' not in _h.group(0), _k
    _n1 += _h.end() - _h.start(); s = s[:_h.start()] + '\n' + _k + ":''" + s[_h.end():]
print('enemyart: alte Koerper/Waffen %d Zeichen, alte Elite/Boss-Bilder %d Zeichen ersetzt, Zusatzdateien %s' % (_n0, _n1, _eb_extra))
