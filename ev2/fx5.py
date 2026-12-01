# 29.11. nachmittags: Tote ohne Energie, HUD über Effekten, Paladin-Ruhe neu, Eisblock, Sound-Mix + Limiter,
# Thief-Münzen, Chainweaver-Kettenglieder, Stormweaver gelb, Barbar rot, Barbar-Kartenbilder, Street-Fighter-Karten
import re

# ---------- CSS
s = s.replace('</head>', """<style>
.unit.player.dead .energy{visibility:hidden}
.unit.player .bars,.unit.player .statuses,.unit.player .energy{position:relative;z-index:30}   /* HUD liegt über Effekten */
.frzshell{position:absolute;left:-7%;right:-7%;top:-5%;bottom:-3%;pointer-events:none;z-index:6;animation:frzGrow .55s cubic-bezier(.2,.8,.3,1) both;filter:drop-shadow(0 0 6px rgba(143,232,255,.55))}
.frzshell svg{width:100%;height:100%;animation:none!important;overflow:visible}
.frzshell .frzglint{animation:frzGlint 3.2s ease-in-out .6s infinite}
.frzshell.frzout{animation:frzOut .32s ease-in forwards}
@keyframes frzGrow{0%{clip-path:inset(100% -10% -10% -10%);opacity:.4}100%{clip-path:inset(-10% -10% -10% -10%);opacity:1}}
@keyframes frzOut{to{opacity:0;transform:scale(1.08);filter:brightness(2) drop-shadow(0 0 10px #bff4ff)}}
@keyframes frzGlint{0%,70%{transform:translateX(-60px);opacity:0}78%{opacity:.85}92%,100%{transform:translateX(70px);opacity:0}}
.gx-scoin{position:fixed;left:0;top:0;margin:-9px 0 0 -9px;pointer-events:none;filter:drop-shadow(0 0 4px rgba(255,210,80,.85)) drop-shadow(0 1px 1px #000)}
</style></head>""", 1)
rep(".unit.enemy:has(.s-frozen) .sprite{filter:hue-rotate(160deg) saturate(.6) brightness(1.2) drop-shadow(0 0 8px #8fe8ff)}",
    ".unit.enemy:has(.s-frozen) .sprite>svg{filter:saturate(.45) brightness(1.12) sepia(.15) hue-rotate(160deg) saturate(1.4)}")

# ---------- Paladin-Ruhe-Moment: kurzer Lichtkegel, Strahlenkranz an der Klinge, fallende Lichtfunken (alles hinter dem HUD)
i = s.index("    let tx = 22, ty = -100, by = 0;\n    if(svg){ const vb = svg.viewBox.baseVal, b = AX.box(h); tx = ((102 - vb.x)")
j = s.index("    return null; },\n  barbarian(h){", i)
s = s[:i] + r"""    let tx = 22, ty = -100;
    if(svg){ const vb = svg.viewBox.baseVal, b = AX.box(h); tx = ((102 - vb.x) / vb.width - .5) * b.w; ty = ((-14 - vb.y) / vb.height - .5) * b.h; }
    const shaft = AX.put(h, `<i style="position:absolute;left:-17px;bottom:-6px;width:34px;height:92px;border-radius:17px 17px 6px 6px;background:linear-gradient(rgba(255,240,200,0),rgba(255,232,170,.3) 50%,rgba(255,248,222,.7));filter:blur(3px);transform-origin:50% 100%"></i>`, {dx:tx, dy:ty + 8, z:24});
    shaft.firstChild.animate([{transform:'scaleY(0)', opacity:0}, {transform:'scaleY(0)', opacity:0, offset:.22}, {transform:'scaleY(1)', opacity:1, offset:.36, easing:'ease-out'}, {transform:'scaleY(1)', opacity:.75, offset:.7}, {transform:'scaleY(.5)', opacity:0}], {duration:D, fill:'both'});
    setTimeout(() => shaft.remove(), D + 100);
    const k = 'pr' + (++SVG_UID), ray = (a, L, w) => `<path d="M${-w} 0 L0 ${-L} L${w} 0Z" transform="rotate(${a})" fill="url(#${k})"/>`;
    const rays = `<svg viewBox="-56 -56 112 112" width="104" height="104"><defs><radialGradient id="${k}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="52"><stop offset="0" stop-color="#fffbe8"/><stop offset=".35" stop-color="#ffe9a8" stop-opacity=".85"/><stop offset="1" stop-color="#ffd76a" stop-opacity="0"/></radialGradient><radialGradient id="${k}c"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#fff2c4" stop-opacity=".8"/><stop offset="1" stop-color="#ffd76a" stop-opacity="0"/></radialGradient></defs>${Array.from({length:16}, (_, i) => ray(i * 22.5, i % 2 ? 30 : 52, i % 2 ? 1.6 : 2.4)).join('')}<circle r="18" fill="url(#${k}c)"/></svg>`;
    AX.icon(h, rays, [{transform:'scale(.2) rotate(0deg)', opacity:0}, {transform:'scale(.2) rotate(0deg)', opacity:0, offset:.32}, {transform:'scale(1) rotate(22deg)', opacity:1, offset:.46, easing:'ease-out'}, {transform:'scale(.92) rotate(50deg)', opacity:.85, offset:.74}, {transform:'scale(.5) rotate(70deg)', opacity:0}], D, {dx:tx, dy:ty + 10, z:26});
    AX.sparks(h, ['#fff6d0', '#ffd76a', '#ffe9a8'], 10, {dx:tx, dy:ty + 12, dir:Math.PI / 2, spread:3.2, dist:56, sz:4, shape:'glint', grav:16, delay:Math.round(D * .42), dur:1400});
""" + s[j:]

# ---------- Eisblock (Frozen): facettierter Kristall statt Kästchen, bleibt solange eingefroren, zerspringt beim Auftauen
FRZ = r"""
function frzSvg(){ const k = 'fz' + (++SVG_UID), ns = 'vector-effect="non-scaling-stroke"';
  return `<svg viewBox="0 0 100 130" preserveAspectRatio="none"><defs><linearGradient id="${k}" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#effdff" stop-opacity=".7"/><stop offset=".45" stop-color="#98e0f6" stop-opacity=".34"/><stop offset="1" stop-color="#4aa6d6" stop-opacity=".55"/></linearGradient><clipPath id="${k}c"><path d="M9 127 L4 60 L11 27 L25 31 L33 9 L49 19 L61 4 L74 21 L88 15 L96 49 L92 127Z"/></clipPath></defs>
<path d="M9 127 L4 60 L11 27 L25 31 L33 9 L49 19 L61 4 L74 21 L88 15 L96 49 L92 127Z" fill="url(#${k})" stroke="#e4f9ff" stroke-width="1.6" stroke-linejoin="round" ${ns}/>
<path d="M11 27 L25 31 L29 53 L4 60Z" fill="#fff" opacity=".2"/><path d="M61 4 L74 21 L52 65Z" fill="#fff" opacity=".16"/><path d="M52 65 L96 49 L92 127 L70 127Z" fill="#2a7ab0" opacity=".14"/>
<path d="M4 60 L29 53 L33 9 M29 53 L52 65 L61 4 M52 65 L96 49 M52 65 L46 127 M29 53 L21 127 M74 21 L52 65 M88 15 L72 72 L92 127" stroke="#fff" stroke-opacity=".38" stroke-width="1" fill="none" ${ns}/>
<path d="M15 40 L19 104" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".55" ${ns}/><path d="M80 34 L84 62" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".45" ${ns}/>
<g clip-path="url(#${k}c)"><path class="frzglint" d="M30 0 L44 0 L24 130 L10 130Z" fill="#fff" opacity="0"/></g>
<path d="M1 127 Q14 117 28 124 Q40 114 54 123 Q68 115 82 123 Q92 118 99 127Z" fill="#f2fdff" opacity=".9"/></svg>`; }
function syncFrozen(u){ if(PREVIEW || !u || u.hero || !u.el) return; const sp = u.el.querySelector('.sprite'); if(!sp) return;
  const on = !!u.frozen && !u.dead, cur = sp.querySelector('.frzshell:not(.frzout)');
  if(on && !cur){ const d = document.createElement('div'); d.className = 'frzshell'; d.innerHTML = frzSvg(); if(FASTFWD) d.style.animation = 'none'; sp.appendChild(d); }
  else if(!on && cur){ if(FASTFWD || gxOff()){ cur.remove(); return; } cur.classList.add('frzout'); setTimeout(() => cur.remove(), 340);
    try { AX.sparks(u, ['#e8fbff', '#bff4ff', '#8fe8ff'], 10, {dist:56, sz:5, shape:'shard', spin:5, grav:60, dur:520}); AUDIO.sfx('dbf', {k:'brittle'}); } catch(e){} } }
"""
s = s.replace("function floatText(u, text, cls){", FRZ + "function floatText(u, text, cls){", 1)
rep("  const el = u.el; if(!el) return;\n  queueIncoming();", "  const el = u.el; if(!el) return;\n  try { syncFrozen(u); } catch(e){}\n  queueIncoming();")
old = s[s.index("  frozen(u, c, d){ const b = AX.box(u), el = AX.put(u, '<i class=\"ax-iceblock\"></i>'"):]
old = old[:old.index("DBF_FX.ice(u, c, d + 140); },") + len("DBF_FX.ice(u, c, d + 140); },")]
s = s.replace(old, "  frozen(u, c, d){ setTimeout(() => { try { syncFrozen(u); } catch(e){} }, d); AX.flash(u, '#bff4ff', {delay:d, b:1.4, r:12}); AX.ring(u, '#e8fbff', 90, {delay:d, dur:420, flat:true, at:'feet'}); DBF_FX.ice(u, c, d + 140); },", 1)
s = s.replace("""frozenIcon:`<svg width="18" height="18" viewBox="0 0 40 40"><rect x="5" y="5" width="30" height="30" rx="6" fill="#8fe8ff" stroke="#e8fbff" stroke-width="2.5"/><path d="M11 12 L18 10 M12 18 L16 16" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>`""",
 """frozenIcon:`<svg width="18" height="18" viewBox="0 0 40 40"><path d="M7 35 L5 17 L12 6 L22 10 L30 4 L36 14 L35 35Z" fill="#8fe0f8" stroke="#e8fbff" stroke-width="2" stroke-linejoin="round"/><path d="M5 17 L18 19 L22 10 M18 19 L24 36 M18 19 L36 14" stroke="#fff" stroke-opacity=".6" stroke-width="1.3" fill="none"/><path d="M10 14 L11 28" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M4 36 H37" stroke="#f2fdff" stroke-width="3" stroke-linecap="round"/></svg>`""", 1)
assert 'M7 35 L5 17 L12 6' in s

# ---------- Sound-Mix: Lautstärke je Sound/Kategorie (gemessen, auf Zielwerte gebracht), Gong leiser, Limiter
GAIN = r"""
  const SFX_DB = {gong:-12, heal:-5.5, block:4, socket:-4.5, reveal:-4.5, upgraded:-3.5, fuse:-4, poof:-3.5, hammer:-1.2, win:-3.5, defeat:-3.5, rumble:-10, roar:-1.3, rest:-4.3,
                  register:-3, sell:-3, shine:-2, nfpunch:8.5, death:2, coin:6, shuffle:8, whoosh:-2, rock:2.5, bump:1};
  const SFX_DB_K = {atk:{firepunch:-2.4, maul:-2.1, axe:-2.5, hammer:-.6, glove:-2.2, beam:-1.9, shadow:-1.8, fire:-1.7, rune:-1.7, ram:-.8, portal:-.7, poison:-.4, light:.2, zaparrow:.6, dream:.8,
                         tentacle:.9, drunk:1.2, arrow:1.4, vine:1.4, claw:2.4, bite:2.6, wind:2.7, spear:4, ice:2.5, dagger:3.5, peck:3.8, water:4.2, venom:6},
                    dbf:{binding:-4.4, sentence:-3.5, radiance:-1.4, hunted:-.9, mark:-.4, drained:1, poison:1.4, dream:1.6, paralyze:1.6, weak:1.7, scorch:1.8, burn:5, ice:5, brittle:6, owed:6},
                    dottick:{burn:9, poison:1}};
  function sfxGain(kind, o){ let db = SFX_DB[kind] || 0; const K = SFX_DB_K[kind]; if(K && o && o.k) db += K[o.k] || 0; if(kind === 'hit' && o && o.blocked) db += 8; return Math.pow(10, db / 20); }
  function sfx(kind, opt){"""
rep("  function sfx(kind, opt){", GAIN)
rep("bus.gain.value = (0.9 + Math.random() * 0.2) * (kind === 'card' && opt === 'attack' ? 0.55 : 1);", "bus.gain.value = (0.9 + Math.random() * 0.2) * (kind === 'card' && opt === 'attack' ? 0.55 : 1) * sfxGain(kind, opt);")
rep("    for(const [k, o, t] of list){ if(k === 'hit') last.hitE = last.hitH = undefined; SFX[k](ctx, g, t, o); }",
    "    for(const [k, o, t] of list){ if(k === 'hit') last.hitE = last.hitH = undefined; const bg = ctx.createGain(); bg.gain.value = sfxGain(k, o); bg.connect(g.sfx); SFX[k](ctx, Object.assign({}, g, {sfx:bg}), t, o); }")
rep("    master.connect(comp); comp.connect(out);",
    "    const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.12;   // Limiter auf die Gesamtausgabe\n    master.connect(comp); comp.connect(lim); lim.connect(out);")

# ---------- Thief & Co.: Münzen fliegen vom Ziel zum Helden, wenn er im Kampf Gold bekommt
COIN = r"""
function gxStealCoins(h, n){
  if(gxOff() || !inCombat() || !h.el) return; const src = [h._lastTgt, S.actor && S.actor._lastTgt].find(x => x && x.el && x.el.isConnected && !x.hero);
  if(!src) return; const a = (src.el.querySelector('.sprite') || src.el).getBoundingClientRect(), b = (h.el.querySelector('.sprite') || h.el).getBoundingClientRect();
  const x0 = a.left + a.width / 2, y0 = a.top + a.height * .45, x1 = b.left + b.width / 2, y1 = b.top + b.height * .45, L = gxLayer('', 1800), k = Math.min(5, Math.max(1, Math.ceil(n / 6)));
  for(let i = 0; i < k; i++){ const c = document.createElement('i'); c.className = 'gx-scoin'; c.innerHTML = '<svg viewBox="-10 -10 20 20" width="18" height="18"><circle r="8.5" fill="#f2c14a" stroke="#8a5a10" stroke-width="1.6"/><circle r="5" fill="none" stroke="#c8902a" stroke-width="1.2"/><path d="M-3.5 -5 Q2 -7.5 4.5 -2" stroke="#fff6c0" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>'; L.appendChild(c);
    const jx = (Math.random() - .5) * 26, mx = (x0 + x1) / 2 + jx, my = Math.min(y0, y1) - 70 - Math.random() * 30;
    c.animate([{transform:`translate(${x0 + jx * .4}px,${y0}px) scale(.5)`, opacity:0}, {transform:`translate(${x0 + jx * .6}px,${y0 - 18}px) scale(1)`, opacity:1, offset:.14},
      {transform:`translate(${mx}px,${my}px) scale(1.05) rotate(180deg)`, opacity:1, offset:.55}, {transform:`translate(${x1}px,${y1}px) scale(.7) rotate(360deg)`, opacity:1, offset:.94}, {transform:`translate(${x1}px,${y1}px) scale(.3)`, opacity:0}],
      {duration:720, delay:i * 85, easing:'cubic-bezier(.4,0,.6,1)', fill:'both'});
    if(i === k - 1) setTimeout(() => { try { AUDIO.sfx('coin'); AX.flash(h, '#ffd84a', {b:1.12, r:10}); } catch(e){} }, 690 + i * 85); }
}
"""
s = s.replace("function floatText(u, text, cls){ if(PREVIEW) return;\n  if(!u.el) return;\n",
              COIN + "function floatText(u, text, cls){ if(PREVIEW) return;\n  if(!u.el) return;\n  if(cls === 'gold-f' && u.hero && /^\\+\\d/.test(text)){ try { gxStealCoins(u, parseInt(text.slice(1))); } catch(e){} }\n", 1)
assert 'gxStealCoins(u, parseInt' in s
rep("function gxAtk(h, t){\n", "function gxAtk(h, t){\n  if(t && !t.hero) h._lastTgt = t;\n")

# ---------- Chainweaver: echte Kettenglieder
i = s.index("  chain:(L, hh) => `<svg width=\"${L}\" height=\"${hh}\">"); j = s.index("\n", i)
s = s[:i] + r"""  chain:(L, hh) => { const p = hh * 1.2, n = Math.ceil(L / p) + 1, cy = hh / 2; let ring = '', edge = '';
    for(let i = 0; i < n; i++){ const x = i * p;
      if(i % 2 === 0) ring += `<ellipse cx="${x}" cy="${cy}" rx="${p * .66}" ry="${hh * .36}" fill="none" stroke="#163432" stroke-width="${hh * .27}"/><ellipse cx="${x}" cy="${cy}" rx="${p * .66}" ry="${hh * .36}" fill="none" stroke="#8fd6cf" stroke-width="${hh * .15}"/><path d="M${x - p * .5} ${cy - hh * .3} Q${x} ${cy - hh * .44} ${x + p * .5} ${cy - hh * .3}" stroke="#effffd" stroke-width="${hh * .06}" fill="none" stroke-linecap="round"/>`;
      else edge += `<rect x="${x - p * .62}" y="${cy - hh * .1}" width="${p * 1.24}" height="${hh * .2}" rx="${hh * .1}" fill="#a8e4de" stroke="#163432" stroke-width="${hh * .07}"/><path d="M${x - p * .45} ${cy - hh * .04} H${x + p * .45}" stroke="#effffd" stroke-width="${hh * .05}" stroke-linecap="round"/>`; }
    return `<svg width="${L}" height="${hh}" style="overflow:visible;filter:drop-shadow(0 0 3px #5ff0e0)">${ring}${edge}</svg>`; },""" + s[j:]
rep("if(!o.fin) AX.streak(o.from || h, t, AXS.chain, {h:12, delay:d", "if(!o.fin) AX.streak(o.from || h, t, AXS.chain, {h:15, delay:d")

# ---------- Stormweaver: gelber Blitz-Einschlag
rep("band:() => ({c1:'#3a7aff', c2:'#d8f0ff', h:30}),", "band:() => ({c1:'#e0a020', c2:'#fff2b8', h:30}),")
rep("      AX.burst(t, '#8ac8ff', 58 * s, {delay:hd, n:10, r0:9, core:'#fff', dy:(o.n % 3 - 1) * 8});\n      AX.icon(t, AXS.zap,",
    "      AX.burst(t, '#ffd23a', 58 * s, {delay:hd, n:10, r0:9, core:'#fffbe0', dy:(o.n % 3 - 1) * 8});\n      AX.icon(t, AXS.zap.replace(/#bfe8ff/g, '#ffe680').replace(/#5aa0ff/g, '#ffb020'),")
rep("{cls:'ax-g', c:'#5aa0ff', delay:hd, z:26});\n      AX.sparks(t, ['#fff', '#bfe8ff', '#5aa0ff'], 7, {dist:46 * s, sz:3, delay:hd, dur:240});\n      AX.flash(t, '#8ac8ff', {delay:hd, b:1.8});",
    "{cls:'ax-g', c:'#ffc83a', delay:hd, z:26});\n      AX.sparks(t, ['#fff8d0', '#ffe066', '#ffb020'], 7, {dist:46 * s, sz:3, delay:hd, dur:240});\n      AX.flash(t, '#ffd23a', {delay:hd, b:1.35});")

# ---------- Barbar: rotes Wut-Glühen statt Weißblitz
rep("AX.slash(t, 'rgba(255,150,80,.5)', {", "AX.slash(t, 'rgba(190,20,10,.5)', {")
rep("core:'rgba(255,236,210,.8)'});", "core:'rgba(255,90,40,.75)'});")
rep("      AX.sparks(t, ['#ffe2b0', '#fff', '#ff9a4a'], 6, {dy:-6,", "      AX.sparks(t, ['#ff6a3a', '#ff2a1a', '#ffb070'], 6, {dy:-6,")
rep("      AX.burst(t, '#ff6a3a', 48 * s, {delay:hd, dy:6}); AX.flash(t, '#ff8a4a', {delay:hd});",
    "      AX.burst(t, '#b01208', 50 * s, {delay:hd, dy:6, core:'#ff4a1a'}); AX.flash(t, '#ff1a0a', {delay:hd, b:1.08, r:16, dur:420}); AX.flash(h, '#ff2a12', {delay:d, b:1.05, r:14, dur:520});")

# ---------- Barbar-Kartenbilder mit der neuen Doppelaxt (axe() aus barbfx.py)
def A(tr, haft=100): return f'<g transform="{tr}">' + axe(haft=haft) + '</g>'
rep("""bigaxe:`<svg width="60" height="58" viewBox="0 0 60 58"><path d="M12 54 L40 12" stroke="#5b3a1e" stroke-width="6" stroke-linecap="round"/><path d="M32 2 Q60 4 56 32 Q46 22 32 24 Q38 14 32 2Z" fill="#c9d2dc" stroke="#3f4650" stroke-width="2"/><path d="M40 12 Q20 4 14 20 Q24 18 32 22Z" fill="#a8b2bc" stroke="#3f4650" stroke-width="2"/><path d="M44 30 l6 8 M48 26 l9 3" stroke="#c41a2a" stroke-width="2.5"/></svg>`""",
    "bigaxe:`<svg width=\"60\" height=\"58\" viewBox=\"0 0 60 58\">" + A("translate(36 16) rotate(32) scale(.29)", 112) + "<path d=\"M50 27 l3 7 M54 22 l5 3\" stroke=\"#c41a2a\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></svg>`")
rep("""axethrow:`<g transform="rotate(-30 18 34)"><path d="M18 22 V48" stroke="#6a3a1a" stroke-width="3.4"/><path d="M18 24 Q8 22 6 32 Q12 34 18 32Z" fill="#c8ccd4" stroke="#2a2e38" stroke-width="1.4"/></g><g transform="rotate(30 38 20)"><path d="M38 8 V34" stroke="#6a3a1a" stroke-width="3.4"/><path d="M38 10 Q48 8 50 18 Q44 20 38 18Z" fill="#c8ccd4" stroke="#2a2e38" stroke-width="1.4"/></g><path d="M4 12 Q14 4 24 10 M30 46 Q40 52 50 44" stroke="#ffb03a" stroke-width="1.6" stroke-dasharray="3 3" fill="none"/>`""",
    "axethrow:`<path d=\"M3 30 Q8 10 26 8 M28 48 Q46 46 51 26\" stroke=\"#ffb03a\" stroke-width=\"1.6\" stroke-dasharray=\"3 3\" fill=\"none\" stroke-linecap=\"round\"/>" + A("translate(15 33) rotate(-55) scale(.2)", 70) + A("translate(38 17) rotate(60) scale(.2)", 70) + "`")
rep("""skullsplit:`<path d="M10 22 Q10 8 24 8 V44 Q10 44 10 30Z" fill="#f0e8d8" stroke="#5a4a3a" stroke-width="1.8"/><path d="M30 8 Q44 8 44 22 V30 Q44 44 30 44Z" fill="#f0e8d8" stroke="#5a4a3a" stroke-width="1.8"/><circle cx="18" cy="24" r="3.4" fill="#2a1a12"/><circle cx="36" cy="24" r="3.4" fill="#2a1a12"/><path d="M27 2 V52" stroke="#c8ccd4" stroke-width="3"/><path d="M27 2 L34 8 L27 12" fill="#c8ccd4" stroke="#2a2e38"/>`""",
    "skullsplit:`<path d=\"M8 26 Q8 12 24 12 V50 Q8 50 8 34Z\" fill=\"#f0e8d8\" stroke=\"#5a4a3a\" stroke-width=\"1.8\"/><path d=\"M30 12 Q46 12 46 26 V34 Q46 50 30 50Z\" fill=\"#f0e8d8\" stroke=\"#5a4a3a\" stroke-width=\"1.8\"/><circle cx=\"16\" cy=\"30\" r=\"3.6\" fill=\"#2a1a12\"/><circle cx=\"38\" cy=\"30\" r=\"3.6\" fill=\"#2a1a12\"/><path d=\"M24 22 l-4 3 M30 22 l4 3\" stroke=\"#8a1010\" stroke-width=\"1.6\"/>" + A("translate(26 13) rotate(-90) scale(.22)", 80) + "`")
rep("""decapitate:`<path d="M27 4 Q50 6 50 28 Q40 22 27 22Z" fill="#c8ccd4" stroke="#2a2e38" stroke-width="2"/><path d="M30 8 Q46 10 46 24" stroke="#fff" stroke-width="1.4" fill="none"/><path d="M27 4 V52" stroke="#5a3a1a" stroke-width="4"/><path d="M6 44 Q16 36 26 44" stroke="#c8141a" stroke-width="3" fill="none"/><path d="M8 48 l2 4 M14 46 l1 5 M20 47 l-1 5" stroke="#c8141a" stroke-width="2"/>`""",
    "decapitate:`<path d=\"M4 38 Q24 30 44 44\" stroke=\"rgba(255,200,180,.55)\" stroke-width=\"2.4\" fill=\"none\" stroke-linecap=\"round\"/>" + A("translate(31 17) rotate(-38) scale(.27)", 92) + "<path d=\"M6 46 Q16 38 26 46\" stroke=\"#c8141a\" stroke-width=\"3\" fill=\"none\"/><path d=\"M8 50 l2 3 M14 48 l1 5 M20 49 l-1 4\" stroke=\"#c8141a\" stroke-width=\"2\"/>`")

# ---------- Street Fighter at Night
rep("briefcasebonk:{name:'Briefcase Bonk',       rarity:'uncommon', spec:'nightfighter', cost:2, type:'attack', atk:'front', dmg:18, exhaust:true, up:{dmg:6}, upText:'+6 damage'},",
    "briefcasebonk:{name:'Briefcase Bonk',       rarity:'uncommon', spec:'nightfighter', cost:2, type:'attack', atk:'front', dmg:18, exhaust:true, up:{dmg:6, consumeOwed:true, owedGold:1}, upText:'+6 damage, cashes in Deserves a Beating: +1 Gold per stack'},")
rep("briefcaseswing:{name:'Briefcase Swing',     rarity:'epic', spec:'nightfighter', cost:3,", "briefcaseswing:{name:'Briefcase Swing',     rarity:'epic', spec:'nightfighter', cost:2,")
rep("sellsavings:  {name:'Selling All Savings',  rarity:'epic', spec:'nightfighter', cost:7,", "sellsavings:  {name:'Selling All Savings',  rarity:'epic', spec:'nightfighter', cost:6,")
rep("finalnotice:  {name:'Final Notice',         rarity:'legendary', spec:'nightfighter', cost:5,", "finalnotice:  {name:'Final Notice',         rarity:'legendary', spec:'nightfighter', cost:3,")
rep("consumeOwed:!!d.consumeOwed,", "consumeOwed:!!d.consumeOwed, owedGold:d.owedGold||0,")
rep("  if(s.consumeOwed) L.push('Cashes in Deserves a Beating.');", "  if(s.consumeOwed) L.push('Cashes in Deserves a Beating.' + (s.owedGold ? ` +<b>${s.owedGold}</b> Gold per stack.` : ''));")
rep("  h._consumeOwed = s.consumeOwed;\n", "  h._consumeOwed = s.consumeOwed; h._owedGold = s.owedGold || 0;\n")
rep("  floatText(t, `Paid in full! +${n}`, 'crit-f');\n", "  floatText(t, `Paid in full! +${n}`, 'crit-f');\n  if(h._owedGold && h.hero){ const g = n * h._owedGold; h.gold += g; histGold(h, g); floatText(h, `+${g} Gold`, 'gold-f'); updateCounters(); }   // Briefcase Bonk+\n")
# Effekt-Kompressor nur noch als sanfter Spitzenfänger (vorher drückte er alle Pegel zusammen, Einzel-Lautstärken wirkten kaum)
rep("sfxComp.threshold.value = -26; sfxComp.knee.value = 14; sfxComp.ratio.value = 3.5;", "sfxComp.threshold.value = -18; sfxComp.knee.value = 10; sfxComp.ratio.value = 2.5;")
rep("const sfxOut = ctx.createGain(); sfxOut.gain.value = 0.9;", "const sfxOut = ctx.createGain(); sfxOut.gain.value = 0.62;")
rep("""executioner:`<path d="M27 50 V14" stroke="#3a2a1a" stroke-width="4"/><path d="M27 8 Q8 6 6 24 Q16 28 27 24Z" fill="#8a8e98" stroke="#1a1e28" stroke-width="2"/><path d="M27 8 Q46 6 48 24 Q38 28 27 24Z" fill="#8a8e98" stroke="#1a1e28" stroke-width="2"/><path d="M10 22 Q16 20 20 22 M34 22 Q38 20 44 22" stroke="#c81a2a" stroke-width="2" fill="none"/>`""",
    "executioner:`<circle cx=\"27\" cy=\"17\" r=\"17\" fill=\"#c81a0a\" opacity=\".22\"/>" + '<g transform="translate(27 15) scale(.27)">' + axe(haft=118, blood=True) + '</g>' + "<path d=\"M38 22 l1 6 M16 24 l-1 5\" stroke=\"#b01010\" stroke-width=\"1.6\" stroke-linecap=\"round\"/>`")
# Münz-Klimpern für fliegende Gold-Münzen: kurzer Anschlag + unharmonische Plattenschwingungen (Münze), kleiner Nachhüpfer, pro ankommender Münze
rep("    coin(c, g, t){", """    coinclink(c, g, t, o = {}){                          // eine Münze klimpert (kurz, metallisch, nicht glockig)
      const one = (t0, f, v) => {
        const n = noiseSrc(c, t0, t0 + 0.02), x = bp(c, 2400, 1.2), ng = decayEnv(c, t0, 0.001, 0.03 * v, 0.006); n.connect(x); x.connect(ng); ng.connect(g.sfx);
        [[1, .04], [1.59, .024], [2.14, .012]].forEach(([r, a]) => { const og = decayEnv(c, t0, 0.0006, a * v, rnd(0.035, 0.06)); osc(c, 'sine', f * r, t0, t0 + 0.12).connect(og); og.connect(g.sfx); });
      };
      const f = rnd(1250, 1550); one(t, f, 1); one(t + rnd(0.04, 0.06), f * rnd(1.01, 1.04), 0.3);
    },
    coin(c, g, t){""")
rep("lpf.type = 'lowpass'; lpf.frequency.value = 3600;", "lpf.type = 'lowpass'; lpf.frequency.value = kind === 'coinclink' ? 4200 : 3600;")
rep("  const SFX_DB = {gong:-12,", "  const SFX_DB = {coinclink:-5, gong:-12,")
rep("    if(i === k - 1) setTimeout(() => { try { AUDIO.sfx('coin'); AX.flash(h, '#ffd84a', {b:1.12, r:10}); } catch(e){} }, 690 + i * 85); }",
    "    setTimeout(() => { try { if(i === 0 || i === k - 1) AUDIO.sfx('coinclink'); if(i === k - 1) AX.flash(h, '#ffd84a', {b:1.12, r:10}); } catch(e){} }, 680 + i * 85); }")
