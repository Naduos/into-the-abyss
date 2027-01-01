# 23.12.: Neue Heldenmodelle (ev2/c30/hero_rev). Laeuft in post29.py direkt nach art4.py: Modelle, Klang, Diener, Spotlights, Anschluss (hook.js).
_HR = '/home/claude/ev2/c30/hero_rev/'
# Ladefolge: Figuren mit gemeinsamen Helfern zuerst (deadeye -> stormweaver, rift; dissrapper -> melody, popidol; druid -> druid_b)
_hrf = ['druid', 'druid_b', 'deadeye', 'stormweaver', 'rift', 'dissrapper', 'melody', 'popidol', 'acolyte', 'assassin', 'barbarian', 'celestial', 'chainweaver', 'deathbringer', 'dreamweaver', 'drunkmaster',
        'elemental', 'gladiator', 'knockout', 'nightfighter', 'runebinder', 'soulforger', 'templar', 'thief', 'tidecaller']
_js = '\n'.join(open(_HR + k + '.js').read() for k in _hrf) + '\n'
# Character Skins (c30/skins_list.js): Skin-Dateien der eingetragenen Subklassen, vor den Angriffen (hero_atk), damit skinWear die Angriffshaltung genau einmal dazusetzt
_sk = sorted(set(_re.findall(r"^\s*\{key:'([a-z]+)_s\d+'", open('/home/claude/ev2/c30/skins_list.js').read() + '\n' + '\n'.join("{key:'%s'" % k for k in __import__('os').environ.get('SKINTEST', '').split(',')), _re.M)))
# 02.01.2027: Eine Skin-Datei laeuft erst beim ersten Zugriff auf eine ihrer Figuren (HR6.FIG, HR_ART); sonst 0,45 s laengerer Start und 41 MB mehr Speicher fuer alle. Namen und Texte (HERO_SKINS) stehen sofort bereit.
# Die Zugriffe sind nicht aufzaehlbar: Schleifen ueber alle Figuren laden nichts. Ob es einen Skin gibt, mit `key in HR6.FIG` fragen, nicht mit HR6.FIG[key].
if _sk:
    _js += """HR6.spaet = (spec, H, bau) => { const F = HR6.FIG, A = window.HR_ART = window.HR_ART || {}, forms = Object.keys(F).filter(k => (k === spec || k.startsWith(spec + '_')) && !/_s\\d/.test(k)).map(k => k.slice(spec.length));
  const K = [...new Set(H.flatMap(h => ['', ...forms].map(f => h.key + f)))]; (window.HERO_SKINS = window.HERO_SKINS || {})[spec] = H;
  const los = () => { for(const k of K) for(const o of [F, A]) if((Object.getOwnPropertyDescriptor(o, k) || {}).get) delete o[k]; if(!bau) return;
    const b = bau, V = forms.map(f => F[spec + f]).filter(g => g && g._hs).map(g => [g, g.solve, g._hs]); bau = null; for(const [g, , h] of V){ g.solve = h; delete g._hs; }   // Vorlage ohne Angriffshaltung, wie vor dem Laden von hero_atk; skinWear setzt sie genau einmal dazu
    HR6.scope('h' + spec + '_lade_');   // eigene Kennungen fuer Teile, die beim Laden entstehen
    try { b(); } catch(e){ console.warn('skin ' + spec, e); } for(const [g, s, h] of V){ g.solve = s; g._hs = h; } };
  for(const k of K) for(const o of [F, A]) Object.defineProperty(o, k, {configurable:true, enumerable:false, get(){ los(); return o[k]; }, set(v){ Object.defineProperty(o, k, {value:v, configurable:true, enumerable:true, writable:true}); }}); };
"""
    for _k in _sk:
        _t = open('/home/claude/ev2/c30/hero_skins/' + _k + '.js').read(); _m = _re.search(r"HERO_SKINS(?: \|\| \{\}\))?\." + _k + r" = (\[.*?\}\s*,?\s*\]);", _t, _re.S)
        _js += "HR6.spaet('" + _k + "', " + _m.group(1) + ", () => {\n" + _t + "\n});\n"
_js += '\n'.join(open(_HR + k + '.js').read() for k in ['snd', 'dreamweaver_snd', 'servants', 'spotlight', 'hook']) + '\nSERVANTS6.install();\n'
_scr = max(_re.finditer(r'<script>([\s\S]*?)</script>', s), key=lambda m: len(m.group(1)))
s = s[:_scr.end(1)] + '\n/* === HERO_REV (23.12.): neue Heldenfiguren === */\n' + _js + '\n' + s[_scr.end(1):]
# Geruest und Tiergeister vor das Hauptskript: M2_ART (Karten, Symbole) greift schon beim Laden auf die Geisterkoepfe zu
_i = s.rindex('<script>', 0, _scr.start(1) + 1); s = s[:_i] + '<script>\n' + open(_HR + 'core.js').read() + '\nHR6.run();\n' + open(_HR + 'spirits.js').read() + '\n</script>\n' + s[_i:]
s = s.replace('</head>', '<style>' + open(_HR + 'hook.css').read() + '</style></head>', 1)
# Figur im Kampf: Bauen, Formwechsel, Zustaende
_i = s.index("    if(el.dataset.art !== artKey){\n"); _j = s.index("    m2Vis(u, el); m2Hud(u);", _i); _k = s.rindex("    const artKey = ", 0, _i)
s = s[:_k] + """    if(!HRH.art(u, el) && el.dataset.art !== u.key){   // Figuren ohne Subklasse (Golem)
      el.dataset.art = u.key; const spr = el.querySelector('.sprite'), tag = spr.querySelector('.regrowTag'); spr.innerHTML = svgUid(SVG[u.key]); spr.appendChild(tag); }
""" + s[_j:]
# Tod: nur noch HRH.death (hook.js); alte Tode samt Requisiten raus. Diener- und Partikelbilder der alten Figuren ebenso.
_i = s.index("const DEATH_STYLE = {"); _j = s.index("function syncDeath(u, el){", _i); _k = s.index("\n}\n", _j) + 3
s = s[:_i] + "const syncDeath = (u, el) => HRH.death(u, el);\n" + s[_k:]
_i = s.index("const SERVANT_ART = {"); _j = s.index("\n};\n", _i) + 4; s = s[:_i] + "const SERVANT_ART = {};   // c30/hero_rev/servants.js\n" + s[_j:]
_i = s.index("const moteFx = ("); _j = s.index("\n};\n", s.index("const ART_ANIM = {", _i)) + 4; s = s[:_i] + s[_j:]
s, _n = _re.subn(r"^for\(const k in ART_ANIM\) if[^\n]*\n", "", s, flags=_re.M); assert _n == 1
# Klang der Clips
R("    dottick(c, g, t, o = {}){", "    hrev(c, g, t, o = {}){ HRS.render(c, g, t, o); },\n    dottick(c, g, t, o = {}){")
# ---------- Druide: Verwandlung statt Begleiter. Alter Begleiter (.m2spirit), Geister-Masken und alte Geisterbilder raus, Koepfe aus spirits.js ----------
def _hcut(a, b, keep_end=False):
    global s
    if s.count(a) != 1: raise SystemExit('hero_rev: Anker %d x %r' % (s.count(a), a[:70]))
    i = s.index(a); j = s.index(b, i); s = s[:i] + s[j if keep_end else j + len(b):]
def _hline(rx, n=1):
    global s
    s, k = _re.subn(rx, '', s, flags=_re.M)
    if k != n: raise SystemExit('hero_rev: Zeile %d x %r' % (k, rx[:70]))
_i = s.index('  A.spirit = {\n'); _j = s.index('\n', s.index('  A.spiritIcon = ', _i)) + 1
s = s[:_i] + "  A.spirit = {}; SP6.KEYS.forEach(k => { A.spirit[k] = () => SP6.head(k); }); A.spiritIcon = (k, w = 40) => SP6.icon(k, w);   // Koepfe: c30/hero_rev/spirits.js\n" + s[_j:]
_hcut('function m2Vis(u, el){', '\n}\n')
R("    m2Vis(u, el); m2Hud(u);", "    m2Hud(u);")
s = s.replace("(h.el.querySelector('.m2spirit') || h.el)", "(h.el.querySelector('.sprite') || h.el)")
R("h.el.querySelector('.m2spirit'); if(g){", "h.el.querySelector('.m2spi'); if(g){")
_hline(r'^\.m2spirit[^\n]*\n', s.count('\n.m2spirit')); _hline(r'^\.m2aura[^\n]*\n', s.count('\n.m2aura'))
for _kf in ['m2float', 'm2sin', 'm2sout', 'm2tng', 'm2wisp']: _hline(r'^@keyframes ' + _kf + r'\{[^\n]*\n', s.count('\n@keyframes ' + _kf + '{'))
R("  if(fight && u.spec === 'celestial'){", """  if(fight && u.spec === 'druid' && M.spirit){
    const k = M.spirit, rv = k === 'raven', us = rv && M.ravenUsed;
    html = `<div class="m2spi${us ? ' used' : ''}" style="--c:${SP6.COL[k].m}">${SP6.icon(k, 22)}${rv && !us ? '<i></i>' : ''}</div>`;
    tip = `${M2_SPIRITS[k].name}: ${M2_SPIRITS[k].fx}` + (rv ? (us ? ' Already drew a card this round.' : ' Has not drawn this round yet.') : '');
  }
  if(fight && u.spec === 'celestial'){""")
# CSS der alten Tode, Unsichtbarkeit der neuen Figuren
_hline(r'^#playerSide \.unit\.player\.dead \.sprite>svg\{filter:grayscale[^\n]*\n'); _hline(r'^\.deathprop[^\n]*\n', 2); _hline(r'^#playerSide \.unit\.player \.deathprop svg[^\n]*\n')
_hline(r'^#playerSide \.unit\.player\.dead\[data-death="(?:kneel|smoke)"\][^\n]*\n', 2)
for _kf in ['dpIn', 'dFall', 'dKneel', 'dVanish']: _hline(r'^@keyframes ' + _kf + r'\{[^\n]*\n')
_hline(r'^\.unit\.stealthed[^\n]*\n', s.count('\n.unit.stealthed'))
print('hero_rev ok')
