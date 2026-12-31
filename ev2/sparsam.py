# 26.12. (Nutzer: Ruckler unter 2 %): muss als letztes laufen, sparsam.js ist die aeusserste Huelle um stats, makeCard, updateUnit und renderHand
# :has() an body, Buehne, Einheit und Hand liess den Browser bei jedem eingefuegten Bild alles pruefen: durch Klassen ersetzt (setzt sparsam.js)
for _a, _b in (('body:has(>.gxfx)', 'body.h-gxfx'), ('#stage:has(>#gemScreen.gx-dragging)', '#stage.h-gxd'), ('#stage:has(>#roomScreen.show .evm .ev2-cgrid)', '#stage.h-evg')): assert _a in s, _a; s = s.replace(_a, _b)
assert 'body:has(' not in s and '#stage:has(' not in s and '#hand:has(' not in s, ':has() an body/Buehne/Hand vermeiden, siehe sparsam.js'
for _a, _b in (("const el = makeCard(c); el._kern = svgSig(el.outerHTML);", "const stu = window.handStumpf && handStumpf(c, h, newIds), el = stu || makeCard(c); if(!stu) el._kern = svgSig(el.outerHTML);"),
               ("if(el !== still) showKeywords(el, el._card);", "if(el !== still) (window.kwDanach || showKeywords)(el, el._card);")): assert s.count(_a) == 1, (s.count(_a), _a); s = s.replace(_a, _b)
# 27.12.: Regeln in den updateUnit-Huellen laufen sofort, nur der Zeichenteil wird aufgeschoben (sparsam.js, UU_LEICHT)
import re as _re
_m = _re.findall(r"if\(u\) rageSpaet\(u\);\s*const el = u\.el; if\(!el\) return;", s); assert len(_m) == 1, len(_m); s = s.replace(_m[0], _m[0] + ' if(window.UU_LEICHT) return;')
_i = s.rfind('</body>'); s = s[:_i] + '<script>\n' + open('/home/claude/ev2/c30/runde1230.js', encoding='utf-8').read() + '\n</script>\n<script>\n' + open('/home/claude/ev2/c30/changelog.js', encoding='utf-8').read() + '\n</script>\n<script>\n' + open('/home/claude/ev2/c30/nebel.js', encoding='utf-8').read() + '\n</script>\n<script>\n' + open('/home/claude/ev2/c30/sparsam.js', encoding='utf-8').read() + '\n</script>\n<script>\n' + open('/home/claude/ev2/c30/aufraeumen.js', encoding='utf-8').read() + '\n</script>\n<script>\n' + open('/home/claude/ev2/c30/frisch.js', encoding='utf-8').read() + '\n</script>' + s[_i:]
# 31.12.: nach dem Neuladen (frisch.js) bleibt die Seite vom ersten Bild an dunkel, bis das Ziel steht
assert s.count('<head>') == 1; s = s.replace('<head>', "<head><script>try{if(sessionStorage.getItem('abyssFrisch'))document.documentElement.classList.add('frisch')}catch(e){}</script><style>html.frisch{background:#07060a}html.frisch body{visibility:hidden}</style>", 1)
