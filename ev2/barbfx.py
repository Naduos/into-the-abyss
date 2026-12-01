# 29.11.: Barbar neu – Doppelaxt nach Nutzer-Vorlage (zwei sichelförmige, gravierte Stahlklingen, Dorn oben,
# lange dunkle Lederwicklung mit Stahlringen, Dorn-Knauf). Avatar, Avatar-Animation (Blut tropft von der Klinge,
# Glanz läuft alle 7 s über die Klingen), Ruhe-Moment (wirbelt die Axt einmal um die Hand), Angriff (Überkopf-Hieb
# mit Bogen-Spur, Klinge gräbt sich ein), Tod (Axt fliegt aus der Hand, dreht sich und bleibt im Boden stecken).
# Zusätzlich: Krit/Assassinate-Wackeln + Hit-Stop höchstens 1× pro 0,6 s, weitere Krits nur große Zahl.
import re

def axe(haft=178, blood=False, sheen=None, flat_scale=1):
    """Doppelaxt in lokalen Koordinaten: Klingenmitte (0,0), Stiel nach unten (+y)."""
    o = []
    hb = haft
    # Stiel + Lederwicklung
    o.append(f'<rect x="-3.4" y="8" width="6.8" height="{hb-6}" rx="2.2" fill="#3a2517" stroke="#140b05" stroke-width="1.6"/>')
    wr = ' '.join(f'M-3.3 {y} L3.3 {y-3.4}' for y in range(26, hb - 8, 5))
    o.append(f'<path d="{wr}" stroke="#7a5534" stroke-width="1.5"/>')
    o.append(f'<path d="M-1.6 12 V{hb-4}" stroke="#a07a52" stroke-width=".8" opacity=".45"/>')
    def ring(y, w=10, h=4):
        return f'<rect x="{-w/2}" y="{y}" width="{w}" height="{h}" rx="1.6" fill="#b8c0ca" stroke="#30363e" stroke-width="1.2"/><path d="M{-w/2+1.5} {y+1.2} H{w/2-1.5}" stroke="#eef2f6" stroke-width=".8"/>'
    o += [ring(9, 12, 5), ring(16, 10, 4), ring(hb * .55, 9, 4), ring(hb - 14, 10, 4), ring(hb - 8, 12, 6), ring(hb - 1, 9, 4)]
    o.append(f'<path d="M-4.2 {hb+3} L0 {hb+20} L4.2 {hb+3}Z" fill="#c3cad3" stroke="#30363e" stroke-width="1.3"/><path d="M0 {hb+4} V{hb+17}" stroke="#eef2f6" stroke-width=".9"/>')
    # Dorn oben
    o.append('<path d="M0 -44 L-4.6 -24 H4.6Z" fill="#c3cad3" stroke="#30363e" stroke-width="1.4"/><path d="M0 -41 L-1.4 -25" stroke="#f4f7fa" stroke-width="1"/>')
    o.append('<ellipse cx="0" cy="-22.5" rx="5.6" ry="3" fill="#9aa3ae" stroke="#30363e" stroke-width="1.2"/>')
    # Klingen
    blade = 'M6 -12 Q18 -12 25 -21 Q29 -26 33 -31 Q46 0 33 31 Q29 26 25 21 Q18 12 6 12Z'
    one = (f'<path d="{blade}" fill="#c3cad3" stroke="#262b32" stroke-width="2"/>'
           '<path d="M6 0 Q18 4 25 21 Q29 26 33 31 Q40 16 41 6 Q30 10 6 0Z" fill="#8f98a3" opacity=".55"/>'
           '<path d="M33 -31 Q46 0 33 31 Q40 0 33 -31Z" fill="#f2f5f8"/>'
           '<path d="M29 -24 Q38 0 29 24" stroke="#6e7782" stroke-width="1" fill="none" stroke-dasharray="2 2"/>'
           '<path d="M12 -3 Q17 -10 23 -6 Q27 -1 22 4 Q18 6 17 1 Q19 -2 21 0" stroke="#5b636d" stroke-width="1.2" fill="none" stroke-linecap="round"/>'
           '<path d="M10 -9 Q16 -9 21 -14 M10 9 Q16 9 21 14" stroke="#5b636d" stroke-width="1" fill="none"/>')
    o.append(f'<g>{one}</g><g transform="scale(-1 1)">{one}</g>')
    # Tülle mit Gravur
    o.append('<path d="M-6.5 -20 H6.5 L7.5 10 H-7.5Z" fill="#8f98a3" stroke="#262b32" stroke-width="1.6"/>'
             '<path d="M-5.5 -15 H5.5 M-6.5 5 H6.5" stroke="#4c545e" stroke-width="1.1"/>'
             '<path d="M0 -10 L3.4 -5 L0 0 L-3.4 -5Z" fill="#4c545e"/><circle cy="-5" r="1.3" fill="#e2bd52"/>'
             '<path d="M-4.5 -19 V8" stroke="#d6dce3" stroke-width="1" opacity=".7"/>')
    if sheen:
        o.append(f'<clipPath id="{sheen}"><path d="{blade}"/><path d="{blade}" transform="scale(-1 1)"/><path d="M-6.5 -20 H6.5 L7.5 10 H-7.5Z"/></clipPath>'
                 f'<g clip-path="url(#{sheen})"><path d="M-8 -40 L2 -40 L-10 40 L-20 40Z" fill="#fff" opacity=".7">'
                 '<animateTransform attributeName="transform" type="translate" values="-50 0;-50 0;70 0" keyTimes="0;.9;1" dur="7s" repeatCount="indefinite"/></path></g>')
    if blood:
        o.append('<path d="M38 10 Q37 22 33 31 Q31 27 30 22" stroke="#8a0c0c" stroke-width="3" fill="none" stroke-linecap="round" opacity=".9"/>'
                 '<path d="M-37 14 Q-36 22 -33 28" stroke="#8a0c0c" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".75"/>')
    return ''.join(o)

# ---- Avatar
AV = ('<g class="idl-axe"><g transform="translate(118 24) rotate(12) scale(.7)">' + axe(blood=True, sheen='bxSheen') + '</g>'
      + ''.join(f'<path d="M0 -3 Q2.5 1 0 3 Q-2.5 1 0 -3Z" fill="#b01818" opacity="0"><animateTransform attributeName="transform" type="translate" values="{x} {y0};{x} {y0+66}" dur="{dur}s" begin="{b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.12;.8;1" dur="{dur}s" begin="{b}s" repeatCount="indefinite"/></path>'
                for x, y0, dur, b in [(136, 51, 1.7, 0), (139, 44, 2.1, .8), (96, 54, 2.4, 1.5)])
      + '</g>')
m = re.search(r'<path d="M28 144 L118 6".*?(?=<circle cx="38" cy="106")', s, re.S)
assert m and s.count('<path d="M28 144 L118 6"') == 1
s = s[:m.start()] + AV + '\n' + s[m.end():]

# ---- Angriffs-Symbol (gekürzter Stiel) und Gegenstände
ICON = '<svg viewBox="-50 -48 100 150" width="80" height="120">' + axe(haft=86) + '</svg>'
s = re.sub(r"(const AXS = \{\n?(?:.*\n)*?  axe:)`<svg viewBox=\"-40 -62 80 124\".*?</svg>`", lambda mm: mm.group(1) + '`' + ICON + '`', s, count=1)
assert ICON in s

# ---- Angriff: Überkopf-Hieb mit Bogen-Spur, Drehpunkt am Stielende, Klinge gräbt sich ein
old = re.search(r"  barbarian:\{ cols:\(\) => \['#ff6a3a', '#ffb070'\].*?\} \},\n", s, re.S)
assert old
NEW = r"""  barbarian:{ cols:() => ['#ff6a3a', '#ffb070'], snd:'axe', band:() => ({c1:'#7a4a22', c2:'#ff7a2a', y:'feet', h:26, cls:'rough'}),
    core(h, t, o){ const s = o.big ? 1.25 : 1, m = o.n % 2 ? -1 : 1, d = o.delay, hd = d + 200;
      // Axt holt hoch über dem Ziel aus und fällt beschleunigt herab (Drehpunkt am Stielende), steckt kurz, löst sich
      AX.icon(t, AXS.axe, [{transform:`translate(${82 * m}px,-34px) rotate(${78 * m}deg) scale(${s})`, opacity:0},
        {transform:`translate(${84 * m}px,-30px) rotate(${64 * m}deg) scale(${s})`, opacity:1, offset:.2, easing:'cubic-bezier(.6,0,1,.7)'},
        {transform:`translate(${86 * m}px,-22px) rotate(${-58 * m}deg) scale(${s})`, opacity:1, offset:.5},
        {transform:`translate(${86 * m}px,-21px) rotate(${-55 * m}deg) scale(${s})`, opacity:1, offset:.82},
        {transform:`translate(${90 * m}px,-26px) rotate(${-42 * m}deg) scale(${s})`, opacity:0}], 420, {delay:d, z:27, origin:'50% 92%'});
      AX.slash(t, 'rgba(255,150,80,.5)', {ang:m > 0 ? -38 : 38, flip:m > 0, len:130 * s, th:12, dx:18 * m, dy:-36, delay:d + 120, dur:190, core:'rgba(255,236,210,.8)'});
      AX.icon(t, AXS.crack, [{transform:`scaleX(.1) scale(${s})`, opacity:1}, {transform:`scaleX(1) scale(${s})`, opacity:1, offset:.25}, {transform:`scaleX(1) scale(${s})`, opacity:0}], 560, {at:'feet', delay:hd, z:4});
      AX.sparks(t, ['#ffe2b0', '#fff', '#ff9a4a'], 6, {dy:-6, dir:-Math.PI / 2, spread:2.2, dist:38 * s, sz:4, shape:'shard', grav:40, delay:hd, dur:420});
      AX.sparks(t, ['#8a6a4a', '#6a5040', '#a08060'], 7, {at:'feet', dir:-Math.PI / 2, spread:2.8, dist:40 * s, sz:18, shape:'dust', grow:true, delay:hd, dur:540});
      AX.burst(t, '#ff6a3a', 48 * s, {delay:hd, dy:6}); AX.flash(t, '#ff8a4a', {delay:hd}); AX.knock(t, 0, {y:8 * s, delay:hd, dur:210}); } },
"""
s = s[:old.start()] + NEW + s[old.end():]

# AX.put: optionaler Drehpunkt (origin)
if "o.origin" not in s:
    i = s.index('  icon(t, html, kf, dur, o = {}){ return AX.go(AX.put(t, html, o), kf, dur, o); },')
    s = s.replace('  icon(t, html, kf, dur, o = {}){ return AX.go(AX.put(t, html, o), kf, dur, o); },',
                  '  icon(t, html, kf, dur, o = {}){ const e = AX.put(t, html, o); if(o.origin) e.style.transformOrigin = o.origin; return AX.go(e, kf, dur, o); },', 1)

# ---- Ruhe-Moment: wirbelt die Axt einmal um die Hand, danach Glanz an den Klingen
old = re.search(r"  barbarian\(h\)\{ .*?return null; \},\n", s, re.S)
assert old
NEW = r"""  barbarian(h){                                                       // Barbar: wirbelt die Doppelaxt einmal um die Hand, Klingen blitzen auf
    const sp = AX.sp(h), svg = sp && sp.querySelector('svg'), g = svg && svg.querySelector('g.idl-axe');
    if(g){ g.style.transformBox = 'view-box'; g.style.transformOrigin = '102px 101px';
      g.animate([{transform:'translateY(0) rotate(0deg)'}, {transform:'translateY(-5px) rotate(-22deg)', offset:.22, easing:'cubic-bezier(.5,0,.6,1)'},
        {transform:'translateY(-7px) rotate(348deg)', offset:.62, easing:'ease-out'}, {transform:'translateY(-2px) rotate(366deg)', offset:.74}, {transform:'translateY(0) rotate(360deg)'}], {duration:1700}); }
    if(sp) sp.animate([{transform:'rotate(0)'}, {transform:'rotate(-1.5deg)', offset:.22}, {transform:'rotate(1.5deg)', offset:.6}, {transform:'rotate(0)'}], {duration:1700, composite:'add'});
    let dx = 34, dy = -64;
    if(svg){ const vb = svg.viewBox.baseVal, b = AX.box(h); dx = ((118 - vb.x) / vb.width - .5) * b.w; dy = ((24 - vb.y) / vb.height - .5) * b.h; if(sp.closest('.flip') || getComputedStyle(svg).transform.includes('-1')) dx = -dx; }
    AX.sparks(h, ['#ffffff', '#dfe6ee', '#c7ced7'], 4, {dx, dy, dist:16, sz:5, shape:'glint', delay:1250, dur:520}); return null; },
"""
s = s[:old.start()] + NEW + s[old.end():]

# ---- Tod: Axt fliegt aus der Hand, dreht sich und bleibt neben ihm im Boden stecken
DAX = ('<clipPath id="bxDie"><rect x="-40" y="-60" width="240" height="222"/></clipPath><g><g clip-path="url(#bxDie)"><g opacity="0"><animate attributeName="opacity" values="0;1" dur=".01s" begin=".18s" fill="freeze"/>'
       '<animateTransform attributeName="transform" type="translate" values="112 40;118 -8;124 4;128 84;130 150" keyTimes="0;.25;.5;.8;1" calcMode="spline" keySplines=".3 .6 .6 1;.4 0 .6 1;.6 0 1 1;.5 0 1 1" dur=".9s" begin=".18s" fill="freeze"/>'
       '<g><animateTransform attributeName="transform" type="rotate" values="12;-150;-330;-500;-530;-524;-530" keyTimes="0;.3;.6;.8;.9;.95;1" dur="1.25s" begin=".18s" fill="freeze"/>'
       '<g transform="scale(.62)">' + axe(haft=178) + '</g></g></g></g>'
       '<g opacity="0" fill="#7a6248"><animate attributeName="opacity" values="0;.75;0" dur="1s" begin="1.06s" fill="freeze"/>'
       + ''.join(f'<circle cx="{x}" cy="{y}" r="{r}"><animate attributeName="r" values="{r*.3};{r}" dur="1s" begin="1.06s" fill="freeze"/></circle>' for x, y, r in [(116, 156, 7), (130, 152, 9), (144, 156, 6), (124, 160, 5)]) +
       '</g><path d="M118 160 l-6 4 M132 160 l2 6 M142 159 l6 3" stroke="#3a2a1a" stroke-width="2" opacity="0"><animate attributeName="opacity" values="0;1" dur=".1s" begin="1.06s" fill="freeze"/></path></g>')
old = re.search(r'  heavy: \{b:`<ellipse cx="75" cy="168" rx="66" ry="8" fill="#000" opacity=".4"/><g transform="translate\(18 120\) rotate\(-24\)">.*?</g>`,\n    f:`.*?`\},\n', s, re.S)
assert old
s = s[:old.start()] + ('  heavy: {b:`<ellipse cx="75" cy="168" rx="66" ry="8" fill="#000" opacity=".4"/>' + DAX + '`,\n    f:`' +
     '<g fill="#a89070" opacity="0">${[60, 90, 120].map((x, i) => `<circle cx="${x}" cy="160" r="${6 + i % 2 * 3}"/>`).join(\'\')}<animate attributeName="opacity" values="0;.6;0" dur="1.2s" begin=".6s" fill="freeze"/></g>`},\n') + s[old.end():]
# In-Hand-Axt beim Tod sofort weg (sie fliegt als eigenes Teil davon), Deathprop ohne Einblend-Verzögerung
s = s.replace('#playerSide .unit.player.dead[data-death="heavy"] .sprite>svg{animation-name:dHeavy;animation-duration:1s}',
              '#playerSide .unit.player.dead[data-death="heavy"] .sprite>svg{animation-name:dHeavy;animation-duration:1s}\n#playerSide .unit.player.dead[data-death="heavy"] .sprite>svg .idl-axe{visibility:hidden}\n#playerSide .unit.player.dead[data-death="heavy"] .deathprop{animation-delay:0s;animation-duration:.05s}', 1)
assert '.sprite>svg .idl-axe{visibility:hidden}' in s
# Tod-Klang: schwerer Fall, dann dumpfes Einschlagen der Axt (kein heller Ring)
rep("        heavy:() => { thud(t, 0.6); thud(t + 0.3, 0.35); ring(t + 0.32, [600, 1500], 0.06, 0.3); },",
    "        heavy:() => { thud(t, 0.6); thud(t + 0.3, 0.35); thud(t + 1.06, 0.4); ring(t + 1.07, [240, 560], 0.05, 0.22); },")

# ---- Krit/Assassinate: Wackeln + Hit-Stop höchstens 1× pro 0,6 s, weitere nur große Zahl
rep("  u._bigHit = performance.now(); u._bigA = assn;\n",
    "  u._bigHit = performance.now(); u._bigA = assn;\n  if(performance.now() - (window.GX_SHAKE_T || 0) < 600) return;   // innerhalb 0,6 s: nur die große Zahl\n  window.GX_SHAKE_T = performance.now();\n")
