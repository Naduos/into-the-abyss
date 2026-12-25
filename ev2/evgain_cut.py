# 22.12.: alte Event-Ergebnisfenster ausbauen (ersetzt durch ev2/c30/evgain.js). Laeuft in post29.py ganz spaet auf dem fertigen Text (s); greift nur, wenn evgain.js in c30.py eingehaengt ist.
import re as _re
def _evgain_cut(s):
    def _cut(t, a, b, new='', keep=False):
        assert t.count(a) == 1, (t.count(a), a[:80]); i = t.index(a); j = t.index(b, i + len(a)); return t[:i] + new + t[j + (0 if keep else len(b)):]
    # Waffenkammer, Einsturz, Blutopfer, Ergebnisfenster samt Themen-Partikeln
    s = _cut(s, '/* Waffenkammer: der genommene Schatz fliegt', '/* Mine eingestürzt: HP-Leisten', keep=True)
    s = _cut(s, '/* Mine eingestürzt: HP-Leisten', '/* Blutopfer (Bloodroot Altar)', keep=True)
    s = _cut(s, '/* Blutopfer (Bloodroot Altar)', '/* ---------- Event-Ergebnis-Fenster', keep=True)
    s = _cut(s, '/* ---------- Event-Ergebnis-Fenster', 'const gxEvLater', '''/* Event-Ergebnisse: Anzeige in ev2/c30/evgain.js; GXS = Schnappschuss vorher, GXE = zeigen (Dauer in ms), gxWait = darauf warten */
var gxSnap = () => [], gxEvShow = () => 0, gxArmoryFx = () => {}, gxRockFx = () => {};
''', keep=True)
    s = _cut(s, 'let gxEvUntil = 0;', '\n};\n', '''let gxEvUntil = 0;                                                     // solange steht eine Anzeige (Banner und automatisches Weitergehen warten darauf)
const GXE = (sn, cfg) => { try { const T = gxEvShow(sn, cfg) || 0; if(T) gxEvUntil = performance.now() + T; return T; } catch(e){ console.error(e); return 0; } };
''')
    # Anomalie-Fenster
    s = _cut(s, 'function anomalyFx(oldC, newC){', '\n}\n', 'function anomalyFx(){}   // evgain.js\n')
    # Stile
    s, _n = _re.subn(r'(?m)^(?:#anomFx|\.gx(?:ar|rk|bl|ev)\b)[^\n]*\n|^@keyframes af(?:Pulse|Flash|Reveal)[^\n]*\n', '', s); assert _n > 50, _n
    # Module: Banner warten auf die neue Anzeige, Reste der alten raus
    _a = "        const L = typeof gxEvLayer !== 'undefined' ? gxEvLayer : null, w = gxEvUntil - performance.now();"; assert s.count(_a) == 2
    s = s.replace(_a, "        const w = gxEvUntil - performance.now();").replace("if(L && L.isConnected && w > 0)", "if(w > 0 && document.querySelector('body > .evofx'))")
    _b = "await new Promise(r => setTimeout(r, Math.min(w, 6000)))"; assert s.count(_b) == 2   # 26.12.: endet frueher, wenn die Karte weggeklickt wird
    s = s.replace(_b, "for(const _t = performance.now(); gxEvUntil > performance.now() && performance.now() - _t < 8000;) await new Promise(r => setTimeout(r, 60))")
    s = _cut(s, 'const _anFx = anomalyFx;', '  return r; };\n')
    s, _n = _re.subn(r"(?m)^  try \{ (?:if\(typeof gxEvLayer|const a = document\.getElementById\('anomFx'\))[^\n]*\n|^GXT\.\w+ = [^\n]*\n", '', s); assert _n == 4, _n
    for _x in ('gxEvLayer', 'GXT[', 'GXT.', 'gxPart(', 'gxBloodFx', 'GX_ROCK', 'anomFx'): assert _x not in s, _x
    return s
if 'const EVGAIN = (' in s: s = _evgain_cut(s); print('evgain_cut: alte Event-Fenster entfernt')
