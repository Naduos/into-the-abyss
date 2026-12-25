# 25.12.: Banner, Boss-Auftritt, Phasenwechsel, Formwechsel, Beschwoerung, Affix-Ausloeser, Vanish/Banish/erzeugte Karte, Ziehen/Mischen, Aufwerten, Fusion (c30/restfx_art.js, restfx.js, restfx.css). Laeuft in post29.py hinter kampffx.py.
# Hier fallen die alten Fassungen weg, die in mehreren Schichten (fx4, affix, fxtone, ui2, anim, gx, misc2911) entstehen; Wartezeiten bleiben.
import re as _re6
def _cut(head, new, tail='\n}\n'):
    global s
    assert s.count(head) == 1, ('restfx', head, s.count(head)); a = s.index(head); b = s.index(tail, a) + len(tail); s = s[:a] + new + s[b:]
_cut("async function banner(text, sub = '', ms = 850){", """async function banner(text, sub = '', ms = 850){ if(PREVIEW) return;
  RFX.banner(text, sub, ms);
  await sleep(ms);
}
""")
_cut('async function gxBossIntro(sp, list){', """async function gxBossIntro(sp, list){
  const T = 3300 / (OPT.speed || 1);
  RFX.bossIntro(sp, list, T);
  setTimeout(() => { try { AUDIO.sfx('roar'); } catch(e){} }, .3 * T);
  await gxWait(T);
}
""")
_cut('function afxIconSvg(key){', '', '\n')
_cut('function afxPulse(col, soft){', """function afxPulse(col, soft){
  if(gxOff()) return; const ic = afxIc(); if(!ic) return;
  const now = performance.now(); if(soft && now - afxPulseT < 1500) return; afxPulseT = now;
  RFX.pulse(ic, soft);
}
""")
_cut('function afxFly(units, key, col, o = {}){', "function afxFly(units, key, col, o = {}){ return gxOff() ? 0 : RFX.afxFly(units, o); }\n")
_cut('function afxRocks(units){', "function afxRocks(units){ if(gxOff()) return 0; RFX.rocks(units); return 900; }\n")
_cut('function gxAffixFlash(label, col){', """function gxAffixFlash(label, col){
  if(gxOff()) return;
  RFX.affix(label, col);
}
""")
_cut('function gxShuffleFx(h, n){', "function gxShuffleFx(h, n){}      // Bewegung: c30/cardback.js mit RFX.shuffle\n"); s = s.replace('let gxShufT = 0;\n', '', 1)
_cut('function gxPoofFx(cardEl){', "function gxPoofFx(cardEl){ RFX.remove(cardEl); }\n")
_cut('function gxGemShape(col, size){', '')
_cut('function gxFuseFx(from, ng){', """function gxFuseFx(from, ng){      // Runen; Edelsteine: c30/fxtiers.js
  if(!ng || FASTFWD) return;
  const k = GX_FX_SLOW, W = innerWidth, H = innerHeight, cx = W / 2, cy = H * .46, sc = Math.min(W / 1280, H / 720) || 1, at = 800 * k, col = ng.rune ? RARITY[rfuseRar(ng)].color : gemColor(ng);
  const q = `#gsBag .gxt[data-id="${ng.id}"]`, tile = document.querySelector(q); if(tile) tile.style.opacity = '0';
  const fx = document.createElement('div'); fx.className = 'gxfx'; document.body.appendChild(fx); fx.innerHTML = '<div class="gxfx-dim"></div>';
  fx.firstChild.animate([{opacity:0}, {opacity:1, offset:.15}, {opacity:1, offset:.8}, {opacity:0}], {duration:2300 * k, fill:'forwards'});
  RFX.fuse(fx, from.map(f => ({x:f.x, y:f.y, html:f.g.rune || RUNE_TYPES[f.g.type] ? runeSVG(f.g, 46 * sc) : gemSVG(f.g, 40 * sc)})), cx, cy, sc, at);
  try { AUDIO.sfx('swirl', {d:.8}); } catch(e){} setTimeout(() => { try { AUDIO.sfx('fuse'); if(ng.rune) AUDIO.sfx('runefusestone'); } catch(e){} }, at);
  RFX.ringW(fx, cx, cy, 1.5 * sc, 620 * k, at);
  const big = document.createElement('div'); big.className = 'gxfx-new'; big.style.left = cx + 'px'; big.style.top = cy + 'px';
  big.innerHTML = `${ng.rune ? runeSVG(ng, 74 * sc) : gemSVG(ng, 64 * sc)}<div class="gxfx-lbl"><small style="color:${col}">${ng.rune ? rfuseName(rfuseRar(ng)) + ' Rune' : RARITY[gemRarity(ng)].name}</small><b>${ng.rune ? RUNE_TYPES[ng.type].name : `${ng.fleeting ? 'Fleeting ' : ''}${GEM_TYPES[ng.type].name} Gem`}</b></div>`; fx.appendChild(big);
  const tr = tile ? tile.getBoundingClientRect() : null, land = tr ? `translate(${tr.left + 25 - cx}px,${tr.top + tr.height / 2 - cy}px) translate(-50%,-50%) scale(.45)` : 'translate(-50%,-50%) scale(.8)', C = 'translate(-50%,-50%) ';
  big.animate([{transform:C + 'scale(.3) rotate(-30deg)', opacity:0, easing:'cubic-bezier(.15,.8,.3,1)'}, {transform:C + 'scale(1.4) rotate(5deg)', opacity:1, offset:.14}, {transform:C + 'scale(1.1)', opacity:1, offset:.22}, {transform:C + 'scale(1.15)', opacity:1, offset:.3}, {transform:C + 'scale(1.15)', opacity:1, offset:.72, easing:'cubic-bezier(.5,0,.6,1)'}, {transform:land, opacity:1, offset:.98}, {transform:land, opacity:0}], {duration:1500 * k, delay:at, fill:'both'});
  big.querySelector('.gxfx-lbl').animate([{opacity:0}, {opacity:0, offset:.15}, {opacity:1, offset:.28}, {opacity:1, offset:.62}, {opacity:0, offset:.72}, {opacity:0}], {duration:1500 * k, delay:at, fill:'both'});
  setTimeout(() => { fx.remove(); const t2 = document.querySelector(q); if(t2){ t2.style.opacity = ''; t2.animate([{transform:'scale(1.12)'}, {transform:'scale(.97)', offset:.5}, {transform:'none'}], {duration:320 * k, easing:'ease-out'}); } }, at + 1500 * k);
}
""")
# Aufwerten: Hammer bleibt; statt Aufleuchten und Lichtwellen ein Goldrahmen (Regel 1b)
_cut("    st.style.filter = `brightness(${1 + .16 * (n + 1)})", "    RFX.strike(L, hx, hy, sc / 1.5, k, big);\n  };\n", "\n  };\n")
_cut("    const old = st.firstChild; st.style.filter = '';", """    const old = st.firstChild;
    Object.assign(ne.style, {position:'absolute', left:'0', top:'0', margin:'0'}); st.appendChild(ne);
    ne.animate([{opacity:0}, {opacity:1}], {duration:150 * k, easing:'ease-out'}).onfinish = () => { if(old && old.parentNode === st) old.remove(); Object.assign(ne.style, {position:'', left:'', top:'', margin:''}); };
    RFX.forged(L, cx, cy, sc, k, ne); };
""", "{duration:1000 * k, fill:'forwards'}); };\n")
s = s.replace("AX.sparks(t, ['#e8c878', '#c8a050', '#f8e8b8'], 12, {dir:Math.PI, spread:1.2, dist:70, sz:9, shape:'dust', grow:true, dur:700});", "RFX.jet(t, 'sand');", 1)
_n6 = len(s)
s = _re6.sub(r'(?<![,>\w#.:\-(])(?:\.gx-shcard|\.gx-afx|\.afx-orb(?: svg)?|\.gxb-[a-z]+(?:\.[a-z]+)?(?: [a-z]+)?|\.gxl\.gxboss|\.gxpoof(?:-[a-z]+)?(?: \.card)?|\.gxup-(?:flash|ring|lbl|spark|wave|waveflash)|\.gxfx-(?:gem|ring|spark)(?:\.r2)?|\.gxfx-gem svg,\.gxfx-new svg)\{[^{}]*\}\n?', '', s)
_n6 -= len(s); assert _n6 > 3000, ('restfx css', _n6)
s = s.replace('.gxfx-new{', '.gxfx-new svg{display:block}\n.gxfx-new{', 1).replace(';filter:drop-shadow(0 0 18px var(--gc)) drop-shadow(0 0 6px #fff);opacity:0}', ';opacity:0}', 1).replace('.gxup-ham{position:absolute;width:220px;height:70px;filter:drop-shadow(0 10px 12px rgba(0,0,0,.7))}', '.gxup-ham{position:absolute;width:220px;height:70px}', 1)
for _r in (r'(?<![\w-])#banner(?:\.show| small)?\{[^{}]*\}\n?', r'(?<![\w-])#banner\{[^{}]*\}\n?', r'@keyframes banner\{(?:[^{}]*\{[^{}]*\})*\}\n?'): s = _re6.sub(_r, '', s)
s = s.replace('</head>', '<style id="rfxcss">\n' + open('/home/claude/ev2/c30/restfx.css', encoding='utf-8').read() + '</style></head>', 1)
# Faellt ein Zeichenmodul aus (oder nimmt ein Test es heraus), laeuft der Kampf ohne diese Bilder weiter, statt im Zug haengen zu bleiben
_LEER = "<script>\nif(!window.RFX) window.RFX = new Proxy({RM:matchMedia('(prefers-reduced-motion:reduce)'), fresh:() => [], pic:() => document.createElement('i'), put:() => document.createElement('i'), ringW:() => document.createElement('i')}, {get:(t, k) => t[k] || (() => 0)});\n</script>"
_i = s.rfind('</body>'); s = s[:_i] + ''.join('<script>\n' + open('/home/claude/ev2/c30/' + _f, encoding='utf-8').read() + '\n</script>' for _f in ('restfx_art.js', 'restfx.js')) + _LEER + s[_i:]
# Karte verlaesst die Hand fuer immer: Vanish zieht ins Fach, Banish verbrennt
_a = 'function c3LimboIn(h, c){ '; assert s.count(_a) == 1; s = s.replace(_a, _a + 'try { RFX.hold(h, c); } catch(e){} ', 1)
_a = 'if(s.exhaust || s.banish) c3LimboOut(h, c);'; assert s.count(_a) == 1; s = s.replace(_a, 'if(s.exhaust || s.banish){ c3LimboOut(h, c); try { RFX.leave(h, c, s); } catch(e){} }', 1)
