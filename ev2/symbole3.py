# 24.12.: Symbole neu (c30/symbole3.js): 15 Biom-Affixe, 24 Klassen, 4 Passive. Setzt die neuen Schluessel fest in SPECS/AFFIXES ein und
# streicht die alten Zeichnungen, die danach niemand mehr nutzt. Laeuft in post29.py nach allen Klassen-Skripten.
import re as _re
def _s3(rx, to, n=1):
    global s
    s, _k = _re.subn(rx, to, s)
    if _k < 1 or (n and _k != n): raise SystemExit('symbole3: %d x %s' % (_k, rx[:90]))
_S3_CLS = 'templar barbarian gladiator elemental druid celestial thief assassin deathbringer deadeye stormweaver rift knockout drunkmaster nightfighter chainweaver runebinder soulforger acolyte dreamweaver tidecaller melody dissrapper popidol'.split()
for _c in _S3_CLS: _s3(r"(\{id:'%s', name:[^\n]{0,60}? color:'#\w+', icon:)'\w+'(, tag:)" % _c, r"\1'ci_%s'\2" % _c)
for _c in 'naturesHealing verdantBloom overgrowth bloodMoon restlessDead witchingHour stoneskin rockslide ironVeins scorchingSun sandstorm shiftingSands'.split():
    _s3(r"(\b%s:\s*\{\s*name:(?:'[^'\n]*'|\"[^\"\n]*\"),\s+icon:)'\w+'(,)" % _c, r"\1'afx_%s'\2" % _c)
# alte Zeichnungen, die nur diese Stellen nutzten
for _c in 'm2elem m2druid m2halo skullflask markeye briefcase soulthread soulforge tentacle dreammoon summonglyph'.split():
    _s3(r"\n[ \t]*%s:[ ]*`<svg[^`]*</svg>`,?" % _c if _c not in ('m2elem', 'm2druid', 'm2halo') else r"\n[ \t]*%s:[ ]*`<svg(?:[^`$]|\$\{[^}]*\})*</svg>`,?" % _c, '\n')
_s3(r"\nSVG\.skullIcon = '[^'\n]*';", '')
# 65 aeltere Statussymbole (c30/statusicons3.js): alte Fassungen im Grundspiel raus, Cleanse im Glossar mit eigenem Symbol
_S3_STR = r"(?:`(?:[^`$]|\$(?!\{)|\$\{(?:[^{}`]|\{[^}]*\}|`(?:[^`$]|\$\{[^}]*\})*`)*\})*`|'[^'\n]*')"
for _c in 'avatarEl awakening commander constel corrupt depth heartForest heartabyss hot hourAwake hymn immortal infCircuit instinct invis momentum paybackNext paybackNow plagueGarden plan regrow scorch sleepingeyes thermal veil'.split():
    _s3(r"\n[ \t]*%sIcon:[ ]*%s,?(?=\n)" % (_c, _S3_STR), '')
_i = s.index('\n  mutationIcon:`<svg'); _j = s.index("</svg>`,\n", _i); s = s[:_i] + s[_j + 8:]
_s3(r"\['hotIcon', 'Cleanse'", "['cleanseIcon', 'Cleanse'")
_i = s.rfind('</body>'); s = s[:_i] + '<script>\n' + ''.join(open('/home/claude/ev2/c30/' + _f, encoding='utf-8').read() + '\n' for _f in ('symbole3.js', 'statusicons3.js')) + '</script>' + s[_i:]
# Fassung der neuen Symbole: Ring bzw. Kachel ist selbst der Rahmen, daher kein zweiter Kreis und die volle Groesse
s = s.replace('</head>', """<style>
#stage .bl-affix,.bl-affix.bl-affix{border:0!important;background:none}
#stage .bl-affix.bl-affix svg,.bl-affix.bl-affix svg{width:30px!important;height:30px!important}
.hs-passive .sp-pic{border:0;background:none;overflow:visible}
.hs-passive .sp-pic svg{width:36px!important;height:36px!important;margin:-3px}
.gs-ic svg{width:28px!important;height:28px!important}
#lbWin .lb-ci{border:0!important;background:none!important;border-radius:6px}
#lbWin .lb-ci svg,#lbWin .ck-pl .lb-ci svg{width:100%!important;height:100%!important}
</style></head>""", 1)
