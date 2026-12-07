"""Entwurf 07.12.: 6 neue Hard-Modifier-Symbole (Stil wie DIFF_MOD_ICON, viewBox 48) + Uebersicht.
Aufruf: python3 tools/entwurf_svg/mods.py  -> tools/entwurf_svg/mod_<id>.svg + /tmp/entwurf/mods.svg/png"""
import os, subprocess, html
D = os.path.dirname(os.path.abspath(__file__))
OW = lambda w=1.8: f'stroke="#0a0614" stroke-width="{w}" stroke-linejoin="round"'
O = OW()
def G(i, a, b, c=None):
    mid = f'<stop offset=".55" stop-color="{b}"/><stop offset="1" stop-color="{c}"/>' if c else f'<stop offset="1" stop-color="{b}"/>'
    return f'<linearGradient id="{i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{a}"/>{mid}</linearGradient>'
SH = lambda d: f'<path d="{d}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.2" stroke-linecap="round"/>'  # Glanz sehr dezent (Regel 1b)
SVG = lambda defs, body: f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48"><defs>{defs}</defs>{body}</svg>'

ICONS = {
 # verloeschendes Lagerfeuer, davor ein Herz mit Minus
 'restlessCamp': SVG(G('rcL', '#b07a4a', '#5a3218') + G('rcF', '#fff08a', '#ff9a2a', '#c8401a') + G('rcH', '#ff7a8a', '#e02a3a', '#8a0a1a'),
  f'''<path d="M6 40L30 31M6 31L30 40" stroke="#0a0614" stroke-width="6.4" stroke-linecap="round"/>
  <path d="M6 40L30 31M6 31L30 40" stroke="url(#rcL)" stroke-width="4" stroke-linecap="round"/>
  <path d="M18 33C11 31 11.5 24 15 20C15.5 24 17 25 18 25C17 20 19 14 23 11C22 17 26.5 21 25.5 27C25 30.5 22 33 18 33Z" fill="url(#rcF)" {O}/>
  <path d="M18.5 30.5C16 29.5 16.2 26.5 17.8 25C18.5 27 20 27 20.5 25.5C21.5 27.5 20.8 30 18.5 30.5Z" fill="#fff6c0" opacity=".8"/>
  <path d="M24 9Q27 5 25 1.5M28.5 13Q32 9.5 30.5 6" fill="none" stroke="#a49cb4" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>
  <path d="M37 46C30 41 26 36.5 26 31.5C26 28 28.6 25.5 31.6 25.5C33.6 25.5 35.4 26.6 37 28.4C38.6 26.6 40.4 25.5 42.4 25.5C45.4 25.5 48 28 48 31.5C48 36.5 44 41 37 46Z" fill="url(#rcH)" {O} transform="translate(-1.5 -1) scale(.98)"/>
  <path d="M32 33H41" stroke="#0a0614" stroke-width="4" stroke-linecap="round"/><path d="M32 33H41" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
  {SH('M29 29Q29.5 27.5 31 27')}'''),
 # zwei Karten im Faecher, dritter Platz nur gestrichelt
 'meagerSpoils': SVG(G('msA', '#ff8a7a', '#c82a2a', '#7a0e14') + G('msB', '#c88aff', '#7a3ac8', '#3a1068'),
  f'''<rect x="27" y="7" width="16" height="23" rx="2.5" fill="none" stroke="#c8c0dc" stroke-width="1.6" stroke-dasharray="3 2.4" transform="rotate(14 35 18.5)"/>
  <g transform="rotate(-14 14 28)"><rect x="5" y="15" width="17" height="25" rx="2.6" fill="url(#msA)" {O}/><path d="M9 21L18 21L13.5 34Z" fill="#ffd0c0" opacity=".75"/></g>
  <rect x="15.5" y="13" width="17" height="25" rx="2.6" fill="url(#msB)" {O}/>
  <circle cx="24" cy="25.5" r="5" fill="#e8d0ff" opacity=".7"/><circle cx="24" cy="25.5" r="2.2" fill="#3a1068"/>
  {SH('M18 30V16.5Q18 15.5 19 15.5')}
  <path d="M33 38L43 38" stroke="#0a0614" stroke-width="4.6" stroke-linecap="round"/><path d="M33 38L43 38" stroke="#ff5a44" stroke-width="2.4" stroke-linecap="round"/>
  <circle cx="38" cy="30" r="1.6" fill="#c8c0dc"/>'''),
 # eiserner Gegner-Schild mit rotem Hornschaedel
 'hardenedFoes': SVG(G('hfS', '#b4c4dc', '#5a6a8a', '#2a3248') + G('hfR', '#ff7a6a', '#c8201a', '#6a0610'),
  f'''<path d="M24 3L41 9V22C41 33 33.5 41 24 45C14.5 41 7 33 7 22V9Z" fill="url(#hfS)" {O}/>
  <path d="M24 7.5L37 12.3V22C37 30.5 31.5 37 24 40.5C16.5 37 11 30.5 11 22V12.3Z" fill="none" stroke="#dce6f6" stroke-opacity=".45" stroke-width="1"/>
  <circle cx="13" cy="12.5" r="1.3" fill="#2a3248"/><circle cx="35" cy="12.5" r="1.3" fill="#2a3248"/><circle cx="24" cy="40" r="1.3" fill="#2a3248"/>
  <path d="M15 14Q14.5 21 19 23M33 14Q33.5 21 29 23" fill="url(#hfR)" {OW(1.4)}/>
  <path d="M17 24C17 19 20 16.5 24 16.5C28 16.5 31 19 31 24C31 27 29.5 28.5 28.5 29V32.5H19.5V29C18.5 28.5 17 27 17 24Z" fill="url(#hfR)" {OW(1.5)}/>
  <path d="M20 23.5L23 25L20 26.5Z M28 23.5L25 25L28 26.5Z" fill="#ffd86a" stroke="#0a0614" stroke-width=".9" stroke-linejoin="round"/>
  <path d="M22 32.5V30.5M24 32.5V30.5M26 32.5V30.5" stroke="#0a0614" stroke-width="1"/>
  {SH('M10.5 20V11.5L15 10')}'''),
 # gehoerntes Boss-Herz mit Pluszeichen (mehr HP)
 'toweringBosses': SVG(G('tbH', '#ff8a9a', '#e0283a', '#7a0818') + G('tbN', '#f6ecd8', '#b4a084', '#6a5a44') + G('tbP', '#b4ff8a', '#3ab83a', '#14601a'),
  f'''<path d="M10 17Q3 11 5 2Q9.5 9 15.5 11.5Z M38 17Q45 11 43 2Q38.5 9 32.5 11.5Z" fill="url(#tbN)" {OW(1.5)}/>
  <path d="M24 44C12 36 5 29 5 20.5C5 14.5 9.5 10 15 10C18.8 10 21.8 12 24 15C26.2 12 29.2 10 33 10C38.5 10 43 14.5 43 20.5C43 29 36 36 24 44Z" fill="url(#tbH)" {O}/>
  <path d="M15.5 22L20.5 24.5L15.5 26Z M32.5 22L27.5 24.5L32.5 26Z" fill="#ffd86a" stroke="#0a0614" stroke-width="1" stroke-linejoin="round"/>
  <path d="M19.5 31.5Q24 29 28.5 31.5" fill="none" stroke="#0a0614" stroke-width="1.6" stroke-linecap="round"/>
  {SH('M9 19.5Q9.5 14.5 14 13.5')}
  <path d="M38 27V43M30 35H46" stroke="#0a0614" stroke-width="7.4" stroke-linecap="round"/>
  <path d="M38 27V43M30 35H46" stroke="url(#tbP)" stroke-width="4" stroke-linecap="round"/>'''),
 # Handkarte mit Sanduhr davor (erster Zug: weniger Karten)
 'slowStart': SVG(G('ssK', '#8ad0ff', '#2a7ad8', '#123a8a') + G('ssG', '#fff2b0', '#e8b84a', '#9a6a14') + G('ssW', '#d8a06a', '#6a3a18'),
  f'''<g transform="rotate(-10 18 22)"><rect x="5" y="5" width="22" height="31" rx="3" fill="url(#ssK)" {O}/>
  <rect x="8" y="8" width="16" height="25" rx="2" fill="none" stroke="#d0ecff" stroke-opacity=".5" stroke-width="1"/>
  <path d="M16 13V28M11 20.5H21" stroke="#d0ecff" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>
  {SH('M8 31V9Q8 8 9 8')}</g>
  <rect x="24" y="16.5" width="20" height="4" rx="1.5" fill="url(#ssW)" {OW(1.5)}/>
  <rect x="24" y="41" width="20" height="4" rx="1.5" fill="url(#ssW)" {OW(1.5)}/>
  <path d="M27 20.5H41Q41 27 35.5 30.8Q41 34.5 41 41H27Q27 34.5 32.5 30.8Q27 27 27 20.5Z" fill="#e6f2ff" fill-opacity=".85" {OW(1.5)}/>
  <path d="M29.5 23H38.5Q37.5 26.5 34 28.8Z" fill="url(#ssG)"/>
  <path d="M34 31V36" stroke="#e8b84a" stroke-width="1.2"/>
  <path d="M29.5 40.5Q34 35.5 38.5 40.5Z" fill="url(#ssG)"/>'''),
 # Totenschaedel, aus dem eine rote Rachenflamme mit Pfeil nach oben steigt
 'vengefulDead': SVG(G('vdS', '#f6f0e4', '#c4b8a0', '#7a6c54') + G('vdF', '#ffb06a', '#e8281e', '#7a0612'),
  f'''<path d="M30 21C27 16 29 10 33 5C33 9 36 10.5 37.5 9.5C37 6 39 3.5 41 2.5C40 7 45.5 11 44.5 17C44 20 41.5 22.5 37.5 23Z" fill="url(#vdF)" {OW(1.5)}/>
  <path d="M37 21L37 12M33.5 15L37 11.5L40.5 15" fill="none" stroke="#fff0c0" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M5 26C5 16 12 10 21 10C30 10 36 16 36 26C36 31 33.5 34 31 35.5V41.5H11V35.5C8.5 34 5 31 5 26Z" fill="url(#vdS)" {O}/>
  <path d="M10.5 25.5C10.5 22 13 21 15.5 21C18 21 19 23 18.5 26C18 28.5 16 29.5 13.5 29.5C11.5 29.5 10.5 28 10.5 25.5Z M30.5 25.5C30.5 22 28 21 25.5 21C23 21 22 23 22.5 26C23 28.5 25 29.5 27.5 29.5C29.5 29.5 30.5 28 30.5 25.5Z" fill="#2a0a12" stroke="#0a0614" stroke-width="1.2"/>
  <circle cx="15" cy="25.5" r="2" fill="#ff3a2a"/><circle cx="26" cy="25.5" r="2" fill="#ff3a2a"/>
  <path d="M20.5 30L19 33.5H22Z" fill="#2a0a12"/>
  <path d="M15 41.5V37.5M19 41.5V37.5M23 41.5V37.5M27 41.5V37.5" stroke="#0a0614" stroke-width="1.2"/>
  {SH('M8.5 22Q10 15 15.5 13')}'''),
}
NAMES = {'restlessCamp':('Restless Camp','x1.05'), 'meagerSpoils':('Meager Spoils','x1.10'), 'hardenedFoes':('Hardened Foes','x1.10'),
         'toweringBosses':('Towering Bosses','x1.15'), 'slowStart':('Slow Start','x1.05'), 'vengefulDead':('Vengeful Dead','x1.10')}
if __name__ == '__main__':
    os.makedirs('/tmp/entwurf', exist_ok=True)
    cells = []
    for i, (k, s) in enumerate(ICONS.items()):
        open(os.path.join(D, f'mod_{k}.svg'), 'w').write(s)
        x, y = 30 + (i % 3) * 300, 30 + (i // 3) * 250
        inner = s.replace('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48">', f'<svg x="{x+62}" y="{y+14}" viewBox="0 0 48 48" width="136" height="136">')
        n, f = NAMES[k]
        cells.append(f'<rect x="{x}" y="{y}" width="260" height="220" rx="14" fill="#1c1430" stroke="#6a4ab0" stroke-width="2"/>'
                     f'<rect x="{x+62}" y="{y+14}" width="136" height="136" rx="12" fill="#2a2044"/>{inner}'
                     f'<text x="{x+130}" y="{y+180}" text-anchor="middle" font-family="DejaVu Serif" font-size="22" font-weight="bold" fill="#f0e6ff">{n}</text>'
                     f'<text x="{x+130}" y="{y+206}" text-anchor="middle" font-family="DejaVu Sans" font-size="17" fill="#ffc86a">Score {f}</text>')
    big = f'<svg xmlns="http://www.w3.org/2000/svg" width="930" height="530"><rect width="930" height="530" fill="#0e0a1a"/>{"".join(cells)}</svg>'
    open('/tmp/entwurf/mods.svg', 'w').write(big)
    subprocess.run(['rsvg-convert', '/tmp/entwurf/mods.svg', '-o', '/tmp/entwurf/mods.png'], check=True)
    print('ok')
