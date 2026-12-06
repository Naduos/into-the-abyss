O = 'stroke="#0a0614" stroke-width="2" stroke-linejoin="round"'
G = 'stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".3"'

def glove(x, y, col='#e83a2a', s=1.0, flip=False):
    """Boxhandschuh, Mittelpunkt ca. (x, y)."""
    t = f'translate({x} {y}) scale({-s if flip else s} {s})'
    return (f'<g transform="{t}"><path d="M-9 -2 Q-10 -11 -1 -11 Q9 -11 10 -2 Q11 7 3 9 H-6 Q-10 7 -9 -2Z" fill="{col}" {O}/>'
            f'<path d="M-6 9 H4 V14 H-6Z" fill="#f4f0e8" {O}/><path d="M-9 -1 Q-14 -2 -13 3 Q-12 7 -8 5" fill="{col}" {O}/>'
            f'<path d="M-5 -7 Q-1 -9 4 -8" {G}/></g>')

ARTS = {
# Ring Entrance: Robe im Doppel-Scheinwerfer (rot = Puncher, blau = Hit-Me Man)
'ko_entrance': f'<circle cx="27" cy="27" r="24" fill="#1a1428"/><path d="M4 6 L20 48 H2Z" fill="#ff4a3a" opacity=".55"/><path d="M50 6 L34 48 H52Z" fill="#3a8aff" opacity=".55"/>'
    f'<path d="M18 16 Q27 10 36 16 L40 46 H14Z" fill="#d82a3a" {O}/><path d="M27 14 V46" stroke="#0a0614" stroke-width="1.6"/><path d="M21 15 L27 24 L33 15" fill="#ffd24a" {O} stroke-width="1.6"/>'
    f'<path d="M15 38 H39" stroke="#ffd24a" stroke-width="3"/><path d="M20 20 Q19 28 19 34" {G}/><circle cx="4" cy="6" r="3" fill="#ffe6a0" {O} stroke-width="1.4"/><circle cx="50" cy="6" r="3" fill="#ffe6a0" {O} stroke-width="1.4"/>',
# Rope-a-Dope: Boxer lehnt in den Seilen, blauer Handschuh vor dem Kopf
'ko_rope': f'<circle cx="27" cy="27" r="24" fill="#16223a"/><path d="M4 18 H50" stroke="#e83a2a" stroke-width="3.4"/><path d="M4 29 H50" stroke="#f4f0e8" stroke-width="3.4"/><path d="M4 40 H50" stroke="#2a6aff" stroke-width="3.4"/>'
    f'<rect x="3" y="12" width="5" height="34" rx="1.5" fill="#8a8aa0" {O}/><circle cx="31" cy="20" r="8" fill="#f0c090" {O}/><path d="M24 28 Q31 26 38 28 L40 46 H22Z" fill="#c82a3a" {O}/>'
    + glove(22, 22, '#2a7aff', .8) + glove(40, 24, '#2a7aff', .8, True),
# Cover Up: zwei blaue Handschuhe vor einem Schild
'ko_cover': f'<circle cx="27" cy="27" r="24" fill="#122a3a"/><path d="M27 6 L45 12 V26 Q45 40 27 48 Q9 40 9 26 V12Z" fill="#4ab0ff" {O}/><path d="M14 14 L27 10" {G}/>'
    + glove(19, 27, '#1a4ad8', .85) + glove(35, 27, '#1a4ad8', .85, True),
# Jump Rope: Springseil-Bogen mit Holzgriffen und Funken
'ko_jumprope': f'<circle cx="27" cy="27" r="24" fill="#3a1410"/><path d="M12 38 Q27 -6 42 38" stroke="#ffd24a" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M12 38 Q27 -6 42 38" stroke="#0a0614" stroke-width="5.6" fill="none" opacity=".35"/>'
    f'<path d="M12 38 Q27 -6 42 38" stroke="#ffd24a" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="8" y="37" width="8" height="12" rx="3" fill="#c86a2a" {O}/><rect x="38" y="37" width="8" height="12" rx="3" fill="#c86a2a" {O}/>'
    f'<path d="M27 26 L29 31 L34 31 L30 34 L32 39 L27 36 L22 39 L24 34 L20 31 L25 31Z" fill="#ff6a2a" {O} stroke-width="1.5"/><path d="M10 40 V46" {G}/>',
# Thick Skin: genietetes Lederstueck mit blauem Guard-Schild
'ko_skin': f'<circle cx="27" cy="27" r="24" fill="#2a1a12"/><path d="M8 14 Q27 6 46 14 Q50 30 46 42 Q27 50 8 42 Q4 30 8 14Z" fill="#a8683a" {O}/>'
    + ''.join(f'<circle cx="{x}" cy="{y}" r="2.2" fill="#d8d8e0" {O} stroke-width="1.2"/>' for x, y in ((12, 17), (42, 17), (12, 39), (42, 39)))
    + f'<path d="M27 15 L37 19 V27 Q37 35 27 40 Q17 35 17 27 V19Z" fill="#4ab0ff" {O}/><path d="M22 21 L27 19" {G}/><path d="M10 28 Q14 26 18 28 M36 28 Q40 26 44 28" stroke="#6a3a1a" stroke-width="1.4" fill="none" stroke-dasharray="2 2"/>',
# Showboat: Scheinwerferkegel, roter Handschuh, Sterne
'ko_showboat': f'<circle cx="27" cy="27" r="24" fill="#1e1430"/><path d="M20 4 H34 L46 48 H8Z" fill="#fff2a8" opacity=".35"/><ellipse cx="27" cy="46" rx="17" ry="4" fill="#fff2a8" opacity=".5"/>'
    + glove(27, 28, '#e83a2a', 1.15)
    + f'<path d="M10 14 l2 4 4 1 -4 2 -2 4 -2 -4 -4 -2 4 -1Z" fill="#ffd24a" {O} stroke-width="1.2"/><path d="M44 12 l2 4 4 1 -4 2 -2 4 -2 -4 -4 -2 4 -1Z" fill="#ffd24a" {O} stroke-width="1.2"/>',
# Big Talk: Sprechblase mit Flamme
'ko_bigtalk': f'<circle cx="27" cy="27" r="24" fill="#2a1418"/><path d="M8 10 H46 Q50 10 50 14 V34 Q50 38 46 38 H22 L12 47 L14 38 H8 Q4 38 4 34 V14 Q4 10 8 10Z" fill="#f4f0e8" {O}/>'
    f'<path d="M27 14 Q35 22 31 28 Q36 27 35 21 Q41 28 35 34 H19 Q13 28 19 21 Q19 26 23 28 Q19 20 27 14Z" fill="#ff5a2a" {O} stroke-width="1.6"/><path d="M8 14 H20" {G}/>',
# Turtle Up: Schildkroetenpanzer mit Sechsecken, blauer Rand
'ko_turtle': f'<circle cx="27" cy="27" r="24" fill="#10281e"/><path d="M6 36 Q6 10 27 10 Q48 10 48 36Z" fill="#2aa86a" {O}/><path d="M4 36 H50" stroke="#4ab0ff" stroke-width="4" stroke-linecap="round"/>'
    f'<path d="M21 18 H33 L37 25 L33 32 H21 L17 25Z" fill="#8ae05a" {O} stroke-width="1.6"/><path d="M17 25 L10 25 M37 25 L44 25 M21 18 L17 12 M33 18 L37 12 M21 32 L18 36 M33 32 L36 36" stroke="#0a0614" stroke-width="1.6"/><path d="M12 22 Q16 15 24 13" {G}/>'
    f'<circle cx="48" cy="40" r="5" fill="#8ae05a" {O} stroke-width="1.6"/>',
# Tough as Nails: zwei gekreuzte Naegel vor rotem Herz
'ko_nails': f'<circle cx="27" cy="27" r="24" fill="#2a1420"/><path d="M27 44 Q8 32 9 20 Q10 11 18 11 Q24 11 27 17 Q30 11 36 11 Q44 11 45 20 Q46 32 27 44Z" fill="#e83a4a" {O}/>'
    f'<path d="M14 40 L40 12" stroke="#0a0614" stroke-width="6" stroke-linecap="round"/><path d="M14 40 L40 12" stroke="#c8ccd8" stroke-width="3.6" stroke-linecap="round"/><rect x="36" y="7" width="9" height="4" rx="1" transform="rotate(45 40 9)" fill="#c8ccd8" {O} stroke-width="1.5"/>'
    f'<path d="M14 12 L40 40" stroke="#0a0614" stroke-width="6" stroke-linecap="round"/><path d="M14 12 L40 40" stroke="#c8ccd8" stroke-width="3.6" stroke-linecap="round"/><rect x="9" y="7" width="9" height="4" rx="1" transform="rotate(-45 13 9)" fill="#c8ccd8" {O} stroke-width="1.5"/><path d="M14 20 Q15 15 19 14" {G}/>',
# Roaring Crowd: Reihe Zuschauerkoepfe mit Armen hoch, Megafon
'ko_crowd': f'<circle cx="27" cy="27" r="24" fill="#2a1a10"/>'
    + ''.join(f'<path d="M{x-4} 40 L{x-7} 26 M{x+4} 40 L{x+7} 26" stroke="#0a0614" stroke-width="4.4" stroke-linecap="round"/><path d="M{x-4} 40 L{x-7} 26 M{x+4} 40 L{x+7} 26" stroke="{c}" stroke-width="2.4" stroke-linecap="round"/><circle cx="{x}" cy="35" r="5" fill="{c}" {O} stroke-width="1.6"/><path d="M{x-7} 48 Q{x} 38 {x+7} 48Z" fill="{c}" {O} stroke-width="1.6"/>'
              for x, c in ((12, '#ffb03a'), (27, '#ff6a4a'), (42, '#ffd24a')))
    + f'<path d="M18 8 L32 4 V20 L18 16Z" fill="#e83a2a" {O} stroke-width="1.6"/><rect x="13" y="9" width="6" height="6" rx="1" fill="#c8ccd8" {O} stroke-width="1.6"/><path d="M36 8 Q40 12 36 16 M39 5 Q45 12 39 19" stroke="#ffd24a" stroke-width="2" fill="none" stroke-linecap="round"/>',
# Granite Chin: Steinkinn mit Riss, blaue Schutzkante
'ko_granite': f'<circle cx="27" cy="27" r="24" fill="#1a2030"/><path d="M10 10 H44 V26 Q44 46 27 47 Q10 46 10 26Z" fill="#8a8e9e" {O}/><path d="M16 14 H38" {G}/>'
    f'<path d="M16 32 Q27 38 38 32" stroke="#0a0614" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M15 20 H23 M31 20 H39" stroke="#0a0614" stroke-width="3" stroke-linecap="round"/>'
    f'<path d="M34 10 L30 18 L35 22 L31 28" stroke="#3a3e4e" stroke-width="1.6" fill="none"/><path d="M10 26 Q10 46 27 47 Q44 46 44 26" stroke="#4ab0ff" stroke-width="2.6" fill="none" opacity=".9"/>'
    f'<rect x="14" y="40" width="7" height="5" rx="1" fill="#6a6e7e" {O} stroke-width="1.4"/>',
# Second Round: Ringglocke mit roter 2
'ko_round2': f'<circle cx="27" cy="27" r="24" fill="#2a1a0a"/><path d="M10 34 Q10 12 27 12 Q44 12 44 34Z" fill="#ffc83a" {O}/><rect x="7" y="33" width="40" height="6" rx="2" fill="#c8901a" {O}/><circle cx="27" cy="9" r="3.4" fill="#c8901a" {O} stroke-width="1.6"/>'
    f'<text x="27" y="32" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="18" fill="#e83a2a" stroke="#0a0614" stroke-width="1.4">2</text><path d="M15 26 Q16 18 23 15" {G}/>'
    f'<path d="M4 20 Q2 27 4 34 M50 20 Q52 27 50 34" stroke="#ffd24a" stroke-width="2" fill="none" stroke-linecap="round"/>',
# Unleash: gesprengte Kette, roter Handschuh bricht durch
'ko_unleash': f'<circle cx="27" cy="27" r="24" fill="#300a10"/><path d="M27 6 L31 18 L44 14 L36 24 L48 32 L34 32 L36 46 L27 36 L18 46 L20 32 L6 32 L18 24 L10 14 L23 18Z" fill="#ff8a2a" {O} stroke-width="1.6"/>'
    f'<rect x="3" y="21" width="10" height="6" rx="3" fill="none" stroke="#0a0614" stroke-width="4"/><rect x="3" y="21" width="10" height="6" rx="3" fill="none" stroke="#b8bccc" stroke-width="2"/>'
    f'<rect x="41" y="21" width="10" height="6" rx="3" fill="none" stroke="#0a0614" stroke-width="4"/><rect x="41" y="21" width="10" height="6" rx="3" fill="none" stroke="#b8bccc" stroke-width="2"/>'
    + glove(27, 26, '#e83a2a', 1.0),
# Come and Get It: winkender blauer Handschuh vor Zielscheibe
'ko_comeget': f'<circle cx="27" cy="27" r="24" fill="#10203a"/><circle cx="27" cy="27" r="19" fill="#e83a2a" {O}/><circle cx="27" cy="27" r="13" fill="#f4f0e8" {O} stroke-width="1.6"/><circle cx="27" cy="27" r="7" fill="#e83a2a" {O} stroke-width="1.6"/>'
    + glove(27, 26, '#2a7aff', 1.05)
    + f'<path d="M6 10 Q10 6 14 8 M48 10 Q44 6 40 8" stroke="#ffd24a" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
# Megaton Punch: riesiger Handschuh in Explosionsstern
'ko_megaton': f'<circle cx="27" cy="27" r="24" fill="#2a0a08"/><path d="M27 2 L32 15 L46 8 L40 21 L53 26 L40 32 L47 46 L33 39 L27 52 L21 39 L7 46 L14 32 L1 26 L14 21 L8 8 L22 15Z" fill="#ffd24a" {O} stroke-width="1.6"/>'
    f'<path d="M27 10 L30 19 L39 15 L35 23 L44 27 L35 31 L39 39 L30 35 L27 44 L24 35 L15 39 L19 31 L10 27 L19 23 L15 15 L24 19Z" fill="#ff6a2a"/>'
    + glove(27, 25, '#d81a2a', 1.25),
}
