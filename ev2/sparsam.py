# 26.12. (Nutzer: Ruckler unter 2 %): muss als letztes laufen, sparsam.js ist die aeusserste Huelle um stats, makeCard, updateUnit und renderHand
# :has() an body, Buehne, Einheit und Hand liess den Browser bei jedem eingefuegten Bild alles pruefen: durch Klassen ersetzt (setzt sparsam.js)
for _a, _b in (('body:has(>.gxfx)', 'body.h-gxfx'), ('#stage:has(>#gemScreen.gx-dragging)', '#stage.h-gxd'), ('#stage:has(>#roomScreen.show .evm .ev2-cgrid)', '#stage.h-evg')): assert _a in s, _a; s = s.replace(_a, _b)
assert 'body:has(' not in s and '#stage:has(' not in s and '#hand:has(' not in s, ':has() an body/Buehne/Hand vermeiden, siehe sparsam.js'
for _a, _b in (("const el = makeCard(c); el._kern = svgSig(el.outerHTML);", "const stu = window.handStumpf && handStumpf(c, h, newIds), el = stu || makeCard(c); if(!stu) el._kern = svgSig(el.outerHTML);"),
               ("if(el !== still) showKeywords(el, el._card);", "if(el !== still) (window.kwDanach || showKeywords)(el, el._card);")): assert s.count(_a) == 1, (s.count(_a), _a); s = s.replace(_a, _b)
# 27.12.: Regeln in den updateUnit-Huellen laufen sofort, nur der Zeichenteil wird aufgeschoben (sparsam.js, UU_LEICHT)
import re as _re
_m = _re.findall(r"if\(u\) rageSpaet\(u\);\s*const el = u\.el; if\(!el\) return;", s); assert len(_m) == 1, len(_m); s = s.replace(_m[0], _m[0] + ' if(window.UU_LEICHT) return;')
_i = s.rfind('</body>'); s = s[:_i] + '<script>\n' + open('/home/claude/ev2/c30/runde1230.js', encoding='utf-8').read() + '\n</script>\n<script>\n' + open('/home/claude/ev2/c30/changelog.js', encoding='utf-8').read() + '\n</script>\n<script>\n' + open('/home/claude/ev2/c30/nebel.js', encoding='utf-8').read() + '\n</script>\n<script>\n' + open('/home/claude/ev2/c30/sparsam.js', encoding='utf-8').read() + '\n</script>\n<script>\n' + open('/home/claude/ev2/c30/aufraeumen.js', encoding='utf-8').read() + '\n</script>\n<script>\n' + open('/home/claude/ev2/c30/wechsel.js', encoding='utf-8').read() + '\n</script>' + s[_i:]
# 31.12.: Seitenwechsel gegen Speicherwachstum (wechsel.js). Der Kopf laeuft vor allem anderen; Huelle und Lader stecken als Daten in der HTML, tools/build_web.py (Release) macht daraus web/index.html, g1/ und g2/
import base64 as _b64
_h = '/home/claude/ev2/huelle/'; _rh = lambda n: open(_h + n, encoding='utf-8').read(); _kopf = _rh('kopf.js'); assert '</script' not in _kopf
assert s.count('<head>') == 1; s = s.replace('<head>', '<head><script>\n' + _kopf + '\n</script>', 1)
_i = s.rfind('</body>'); s = s[:_i] + '<script>window.HUELLE_HTML={"huelle":"' + _b64.b64encode(_rh('huelle.html').encode()).decode() + '","lader":"' + _b64.b64encode(_rh('lader.html').encode()).decode() + '"}</script>' + s[_i:]
for _a, _b in (('const GODOT = !!(window.ipc && window.ipc.postMessage);', 'const GODOT = !!((window.__ipc || window.ipc) && (window.__ipc || window.ipc).postMessage);'), ('try { window.ipc.postMessage(JSON.stringify(Object.assign({cmd}, data))); }', 'try { (window.__ipc || window.ipc).postMessage(JSON.stringify(Object.assign({cmd}, data))); }'),
               ('function music(name, opt){', 'function music(name, opt){ if(window.__stumm) return;'), ('function sfx(kind, opt){', 'function sfx(kind, opt){ if(window.__stumm) return;')): assert s.count(_a) == 1, (s.count(_a), _a); s = s.replace(_a, _b)
