K = '#0a0614'   # dunkle Kontur
SW = 'stroke="' + K + '" stroke-width="2" stroke-linejoin="round"'
S1 = 'stroke="' + K + '" stroke-width="1.5" stroke-linejoin="round"'

def coin(x, y, r=6, fill='#ffcf3a', rim='#b8860b'):
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" {SW}/>'
            f'<circle cx="{x}" cy="{y}" r="{r*0.6:.1f}" fill="none" stroke="{rim}" stroke-width="1.2"/>'
            f'<path d="M{x-r*0.55:.1f} {y-r*0.2:.1f} Q{x-r*0.4:.1f} {y-r*0.6:.1f} {x:.1f} {y-r*0.65:.1f}" stroke="#fff6c0" stroke-width="1" fill="none" opacity=".8"/>')

def stack(x, y, n=3, w=14):
    out = ''
    for i in range(n):
        yy = y - i * 4
        out += (f'<rect x="{x}" y="{yy}" width="{w}" height="5" rx="2" fill="#ffcf3a" {S1}/>'
                f'<path d="M{x+3} {yy+1.5} H{x+w-4}" stroke="#fff6c0" stroke-width=".9" opacity=".7"/>')
    return out

def note(x, y, rot=0, w=22, h=12):
    return (f'<g transform="rotate({rot} {x+w/2} {y+h/2})"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="1.5" fill="#5ac46a" {S1}/>'
            f'<rect x="{x+2.5}" y="{y+2.5}" width="{w-5}" height="{h-5}" fill="none" stroke="#2a7a3a" stroke-width="1"/>'
            f'<circle cx="{x+w/2}" cy="{y+h/2}" r="{h*0.22:.1f}" fill="#c8f0b0" stroke="#2a7a3a" stroke-width="1"/></g>')

def glove(x, y, s=1.0, col='#d83a3a', hi='#ff8a7a', rot=0):
    """Boxhandschuh, Faust nach rechts"""
    return (f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">'
            f'<rect x="-14" y="-5" width="9" height="12" rx="2" fill="#f4f0e8" {SW}/>'
            f'<path d="M-6 -9 Q-6 -14 2 -14 H8 Q16 -14 16 -4 V4 Q16 12 6 12 H-2 Q-7 12 -7 6Z" fill="{col}" {SW}/>'
            f'<path d="M-6 -2 Q-1 -4 3 0" stroke="{K}" stroke-width="1.5" fill="none"/>'
            f'<path d="M3 -11 Q10 -11 12 -6" stroke="{hi}" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>')

def fist(x, y, s=1.0, skin='#ffcf9a', sleeve='#2a2a3a', rot=0):
    return (f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">'
            f'<rect x="-16" y="-6" width="10" height="12" fill="{sleeve}" {SW}/>'
            f'<rect x="-8" y="-9" width="20" height="18" rx="5" fill="{skin}" {SW}/>'
            f'<path d="M-2 -9 V-3 M4 -9 V-3 M10 -8 V-3" stroke="{K}" stroke-width="1.4"/>'
            f'<path d="M-5 -6 Q-2 -8 1 -6" stroke="#fff" stroke-width="1.2" fill="none"/></g>')

def bg(col):
    return f'<circle cx="27" cy="27" r="24" fill="{col}"/>'

def env(x, y, w=24, h=16, col='#f0e4c8', rot=0):
    return (f'<g transform="rotate({rot} {x+w/2} {y+h/2})"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="1.5" fill="{col}" {SW}/>'
            f'<path d="M{x} {y} L{x+w/2} {y+h*0.6} L{x+w} {y}" fill="none" stroke="{K}" stroke-width="1.5"/></g>')

ROPES = ('<path d="M0 16 Q27 20 54 16" stroke="#c0392b" stroke-width="2.6" fill="none"/>'
         '<path d="M0 26 Q27 30 54 26" stroke="#e8e8f0" stroke-width="2.6" fill="none"/>'
         '<path d="M0 36 Q27 40 54 36" stroke="#2a6ad8" stroke-width="2.6" fill="none"/>')

ARTS = {
# ================= Konzept A: Wager =================
# Ringside Bet: Wettschein vor den Ringseilen, Münzstapel
'sg_ringside':
 bg('#3a1430') + ROPES +
 '<g transform="rotate(-10 22 26)"><path d="M10 10 H34 V42 L31 40 L28 42 L25 40 L22 42 L19 40 L16 42 L13 40 L10 42Z" fill="#fff8e8" '+SW+'/>'
 '<path d="M14 16 H30 M14 21 H27 M14 26 H30" stroke="#8a6a4a" stroke-width="1.4"/>'
 '<rect x="14" y="30" width="10" height="6" fill="#ffcf3a" stroke="'+K+'" stroke-width="1"/></g>'
 + stack(34, 44, 4, 14),
# Showboat Jab: roter Handschuh im Scheinwerferkegel mit Stern
'sg_showboat':
 bg('#1a1a3a') +
 '<path d="M40 0 L18 50 H54 V0Z" fill="#fff6a0" opacity=".22"/>'
 + glove(26, 30, 1.15) +
 '<path d="M45 10 L47 15 L52 15 L48 18 L50 23 L45 20 L40 23 L42 18 L38 15 L43 15Z" fill="#ffe07a" '+S1+'/>'
 '<path d="M6 22 H12 M5 30 H11 M6 38 H12" stroke="#ffb0a0" stroke-width="2" stroke-linecap="round"/>',
# Hedge Your Bet: blauer Handschuh als Deckung vor Münzhaufen
'sg_hedge':
 bg('#14283a') + coin(16, 40, 7) + coin(28, 42, 7) + coin(22, 34, 6) +
 glove(30, 22, 1.2, '#2a6ad8', '#8ac0ff', -70) +
 '<path d="M44 8 Q50 18 46 30" stroke="#8ac0ff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>',
# Back Your Partner: zwei Handschuhe stoßen zusammen, Münze dazwischen
'sg_backpartner':
 bg('#2a1a3a') +
 glove(16, 30, 1.0, '#d83a3a', '#ff8a7a') +
 '<g transform="translate(54 0) scale(-1 1)">' + glove(16, 30, 1.0, '#2a6ad8', '#8ac0ff') + '</g>'
 + coin(27, 12, 6) +
 '<path d="M20 8 L16 4 M34 8 L38 4 M27 3 V0" stroke="#ffe07a" stroke-width="1.8" stroke-linecap="round"/>',
# Double or Nothing: zwei Münzen, eine heil, eine zerbrochen, Doppelpfeil
'sg_doubleornot':
 bg('#3a2a10') + coin(17, 22, 10) +
 '<path d="M30 30 A10 10 0 0 1 46 26 L40 33 L44 37 L34 42 A10 10 0 0 1 30 30Z" fill="#8a8a9a" '+SW+'/>'
 '<path d="M44 38 A10 10 0 0 1 36 44 L41 39Z" fill="#6a6a7a" stroke="'+K+'" stroke-width="1.4"/>'
 '<path d="M12 40 Q22 50 34 46" stroke="#ffe07a" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
 '<path d="M34 46 L30 43 M34 46 L31 50" stroke="#ffe07a" stroke-width="2.4" stroke-linecap="round"/>',
# Rope-a-Dope: Ringseile durchgebogen, blauer Handschuh lehnt hinein
'sg_ropeadope':
 bg('#1a2a3a') +
 '<rect x="2" y="6" width="6" height="44" rx="2" fill="#c8c8d8" '+SW+'/>'
 '<path d="M8 14 Q30 26 54 14" stroke="#c0392b" stroke-width="3" fill="none"/>'
 '<path d="M8 26 Q30 40 54 26" stroke="#e8e8f0" stroke-width="3" fill="none"/>'
 '<path d="M8 38 Q30 50 54 38" stroke="#2a6ad8" stroke-width="3" fill="none"/>'
 + glove(34, 24, 1.1, '#2a6ad8', '#8ac0ff', 200) +
 '<path d="M42 6 l3 4 M48 10 l-4 2" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
# Fighting for the Purse: Geldsack, Handschuh schlägt nach oben
'sg_purse':
 bg('#2a1a10') +
 '<path d="M14 24 Q8 34 12 44 Q20 50 30 46 Q36 38 30 24Z" fill="#c8964a" '+SW+'/>'
 '<path d="M15 24 L28 24 L26 18 L17 18Z" fill="#a8743a" '+SW+'/>'
 '<path d="M14 18 Q22 14 29 18" stroke="#ffcf3a" stroke-width="2" fill="none"/>'
 '<path d="M19 30 V42 M16 33 H22 Q24 36 19 36 Q14 36 16 39 H23" stroke="#5a3a1a" stroke-width="1.8" fill="none"/>'
 + glove(40, 20, 1.0, '#d83a3a', '#ff8a7a', -60) +
 '<path d="M12 28 Q12 34 14 38" stroke="#f0d090" stroke-width="1.4" fill="none"/>',
# Odds Against: Kreidetafel mit Quote und Blitz
'sg_odds':
 bg('#1a2a24') +
 '<rect x="6" y="8" width="42" height="30" rx="2" fill="#8a5a2a" '+SW+'/>'
 '<rect x="9" y="11" width="36" height="24" fill="#24302a" stroke="'+K+'" stroke-width="1"/>'
 '<path d="M13 16 V30 M17 16 L21 30 M21 16 L17 30" stroke="#f0f0e0" stroke-width="1.8" stroke-linecap="round"/>'
 '<path d="M26 23 H30" stroke="#f0f0e0" stroke-width="1.8"/>'
 '<path d="M36 14 L31 25 H36 L33 34 L42 21 H37 L40 14Z" fill="#ffe07a" stroke="'+K+'" stroke-width="1.3"/>'
 + coin(14, 45, 5) + coin(26, 46, 5) + coin(38, 45, 5),
# Title Shot: goldener Titelgürtel mit Fadenkreuz
'sg_titleshot':
 bg('#3a1414') +
 '<path d="M2 26 Q27 20 52 26 V36 Q27 30 2 36Z" fill="#2a2a3a" '+SW+'/>'
 '<ellipse cx="27" cy="30" rx="13" ry="11" fill="#ffcf3a" '+SW+'/>'
 '<ellipse cx="27" cy="30" rx="8" ry="6.5" fill="#d83a3a" stroke="#8a5a0a" stroke-width="1.6"/>'
 '<path d="M27 21 V39 M16 30 H38" stroke="#fff6c0" stroke-width="1.2"/>'
 '<path d="M18 23 Q22 20 27 20" stroke="#fff6c0" stroke-width="1.4" fill="none"/>'
 '<circle cx="27" cy="30" r="17" fill="none" stroke="#ff6a4a" stroke-width="1.8" stroke-dasharray="5 4"/>',
# Fixed Fight: Ringglocke mit Klebeband-Kreuz, Umschlag
'sg_fixedfight':
 bg('#2a1430') +
 '<path d="M12 30 Q12 12 27 12 Q42 12 42 30 Z" fill="#ffcf3a" '+SW+'/>'
 '<rect x="9" y="30" width="36" height="5" rx="1.5" fill="#c8960a" '+SW+'/>'
 '<path d="M16 16 L38 32 M38 16 L16 32" stroke="#e8e0d0" stroke-width="4"/>'
 '<path d="M16 16 L38 32 M38 16 L16 32" stroke="#a89a80" stroke-width="1" />'
 '<path d="M17 20 Q20 15 25 15" stroke="#fff6c0" stroke-width="1.4" fill="none"/>'
 + env(24, 36, 22, 14, '#f0e4c8', -12) + note(8, 38, 10, 18, 10),
# Bet the House: Haus, Münzstapel davor geschoben
'sg_betthehouse':
 bg('#2a1a2a') +
 '<path d="M8 26 L24 12 L40 26 V44 H8Z" fill="#c86a4a" '+SW+'/>'
 '<path d="M5 28 L24 10 L43 28" stroke="'+K+'" stroke-width="4" fill="none" stroke-linecap="round"/>'
 '<path d="M5 28 L24 10 L43 28" stroke="#8a3a2a" stroke-width="2" fill="none" stroke-linecap="round"/>'
 '<rect x="19" y="32" width="9" height="12" fill="#5a3a1a" '+S1+'/><rect x="12" y="29" width="6" height="6" fill="#ffe07a" '+S1+'/>'
 + stack(36, 46, 4, 14) +
 '<path d="M30 40 H35 M31 36 H35" stroke="#ffe07a" stroke-width="1.6" stroke-linecap="round"/>',
# Bookmaker: offenes Wettbuch, Bleistift, Münze
'sg_bookmaker':
 bg('#14283a') +
 '<path d="M6 16 Q16 12 27 16 V44 Q16 40 6 44Z" fill="#fff8e8" '+SW+'/>'
 '<path d="M27 16 Q38 12 48 16 V44 Q38 40 27 44Z" fill="#f0e8d0" '+SW+'/>'
 '<path d="M10 22 H23 M10 27 H21 M10 32 H23 M31 22 H44 M31 27 H42" stroke="#8a6a4a" stroke-width="1.3"/>'
 '<g transform="rotate(35 38 34)"><rect x="35" y="22" width="5" height="22" fill="#ffb03a" '+S1+'/><path d="M35 44 L37.5 49 L40 44Z" fill="#f0d0a0" '+S1+'/></g>'
 + coin(14, 38, 5),
# Spread the Winnings: Münzregen aus Mitte zu drei Händen
'sg_spread':
 bg('#3a2a10') +
 '<path d="M27 27 L27 4 L32 20 L50 12 L36 26 L52 34 L34 32 L40 50 L27 36 L14 50 L20 32 L2 34 L18 26 L4 12 L22 20Z" fill="#ffe07a" opacity=".45"/>'
 + coin(27, 26, 8) + coin(10, 14, 4.5) + coin(44, 14, 4.5) + coin(12, 42, 4.5) + coin(42, 42, 4.5),
# Championship Bout: großer goldener Handschuh mit Krone
'sg_bout':
 bg('#2a1430') +
 '<path d="M27 27 m-22 0 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0" fill="none" stroke="#ffcf3a" stroke-width="1.5" stroke-dasharray="2 4"/>'
 + glove(26, 32, 1.35, '#ffcf3a', '#fff6c0') +
 '<path d="M14 12 L18 4 L23 10 L27 2 L31 10 L36 4 L40 12Z" fill="#ffcf3a" '+SW+'/>'
 '<circle cx="27" cy="9" r="1.6" fill="#d83a3a"/>',

# ================= Konzept B: Bribes =================
# Shakedown: Hand packt Kragen, Münzen fallen
'sg_shakedown':
 bg('#2a1414') +
 '<path d="M10 8 L20 22 L27 16 L34 22 L44 8 L48 50 H6Z" fill="#3a3a4a" '+SW+'/>'
 '<path d="M20 22 L27 16 L34 22 L27 30Z" fill="#f0f0f0" stroke="'+K+'" stroke-width="1.5"/>'
 '<path d="M27 30 L24 46 L27 50 L30 46Z" fill="#c0392b" '+S1+'/>'
 + fist(36, 16, 0.9, '#ffcf9a', '#c0392b', 200) +
 coin(10, 44, 4) + coin(46, 40, 4) + coin(40, 50, 3.5) +
 '<path d="M6 14 l-3 -3 M48 26 l4 -2" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
# Grease the Palm: offene Hand, Münze, Öltropfen
'sg_grease':
 bg('#1e2a14') +
 '<path d="M8 40 Q8 30 16 30 H38 Q44 30 44 26 Q44 22 48 22 Q50 30 46 36 Q40 44 28 44 H8Z" fill="#ffcf9a" '+SW+'/>'
 '<path d="M14 30 Q14 24 20 24 M22 30 Q22 22 28 22 M30 30 Q30 23 36 23" stroke="'+K+'" stroke-width="1.6" fill="none"/>'
 + coin(24, 14, 7) +
 '<path d="M36 6 Q32 14 36 16 Q40 14 36 6Z" fill="#3a3a2a" '+S1+'/><path d="M35 12 Q35 14 36 14" stroke="#c8c8a0" stroke-width="1"/>',
# Velvet Rope: zwei goldene Pfosten, rotes Samtseil
'sg_velvet':
 bg('#1a1a3a') +
 '<rect x="8" y="16" width="6" height="28" rx="2" fill="#ffcf3a" '+SW+'/><rect x="40" y="16" width="6" height="28" rx="2" fill="#ffcf3a" '+SW+'/>'
 '<circle cx="11" cy="14" r="4" fill="#ffcf3a" '+SW+'/><circle cx="43" cy="14" r="4" fill="#ffcf3a" '+SW+'/>'
 '<rect x="4" y="44" width="14" height="4" rx="1" fill="#c8960a" '+S1+'/><rect x="36" y="44" width="14" height="4" rx="1" fill="#c8960a" '+S1+'/>'
 '<path d="M14 20 Q27 38 40 20" stroke="'+K+'" stroke-width="6" fill="none"/>'
 '<path d="M14 20 Q27 38 40 20" stroke="#c0392b" stroke-width="3.6" fill="none"/>'
 '<path d="M18 24 Q24 31 30 30" stroke="#ff8a7a" stroke-width="1" fill="none"/>'
 '<path d="M10 18 V40" stroke="#fff6c0" stroke-width="1" opacity=".8"/>',
# Generous Tip: Trinkgeldglas mit Scheinen
'sg_tip':
 bg('#2a1a3a') +
 '<path d="M12 16 H42 L39 48 H15Z" fill="#c8f0ff" fill-opacity=".35" '+SW+'/>'
 '<rect x="10" y="12" width="34" height="5" rx="1.5" fill="#c8f0ff" fill-opacity=".5" '+S1+'/>'
 + note(14, 30, -20, 18, 10) + note(22, 34, 15, 18, 10) + coin(28, 44, 4) +
 note(30, 2, 25, 18, 10) +
 '<path d="M16 20 L18 44" stroke="#fff" stroke-width="1.4" opacity=".8"/>',
# Collection Day: Kalenderblatt mit rotem Kreis, Münze
'sg_collection':
 bg('#1a2a3a') +
 '<rect x="8" y="10" width="32" height="34" rx="2" fill="#fff8e8" '+SW+'/>'
 '<rect x="8" y="10" width="32" height="8" fill="#c0392b" '+SW+'/>'
 '<path d="M15 6 V13 M33 6 V13" stroke="'+K+'" stroke-width="2.6" stroke-linecap="round"/>'
 '<path d="M13 24 h4 M21 24 h4 M29 24 h4 M13 30 h4 M21 30 h4 M13 36 h4 M21 36 h4 M29 36 h4" stroke="#8a8a9a" stroke-width="2"/>'
 '<circle cx="31" cy="30" r="5" fill="none" stroke="#d83a3a" stroke-width="2"/>'
 + coin(42, 42, 7),
# Hush Money: Umschlag mit Schein, Finger vor den Lippen (Schweige-Wellen)
'sg_hush':
 bg('#24143a') + env(8, 20, 30, 20, '#f0e4c8', -8) + note(20, 12, -25, 20, 10) +
 '<path d="M42 16 V40" stroke="'+K+'" stroke-width="6" stroke-linecap="round"/><path d="M42 16 V40" stroke="#ffcf9a" stroke-width="3.6" stroke-linecap="round"/>'
 '<path d="M47 22 Q50 27 47 32 M50 18 Q55 27 50 36" stroke="#c8a0ff" stroke-width="1.6" fill="none"/>',
# Paid Off the Ref: gestreiftes Schiedsrichterhemd, Pfeife, Münze in der Tasche
'sg_paidref':
 bg('#2a2a2a') +
 '<path d="M10 14 L20 8 H34 L44 14 L48 26 L40 28 V48 H14 V28 L6 26Z" fill="#f4f4f0" '+SW+'/>'
 '<path d="M17 10 V48 M24 8 V48 M31 8 V48 M38 10 V48" stroke="#1a1a1a" stroke-width="3"/>'
 '<path d="M20 8 L27 15 L34 8" fill="none" stroke="'+K+'" stroke-width="1.6"/>'
 '<circle cx="27" cy="22" r="3" fill="#c8c8d8" '+S1+'/><path d="M27 19 V14" stroke="#ffb03a" stroke-width="1.2"/>'
 + coin(35, 36, 5.5),
# Hired Muscle: gespannter Bizeps mit Preisschild
'sg_hired':
 bg('#3a1a14') +
 '<path d="M8 44 L16 30 Q20 18 30 16 Q40 14 42 22 Q44 30 36 30 L30 30 L22 44Z" fill="#ffcf9a" '+SW+'/>'
 '<path d="M24 22 Q30 18 36 20" stroke="#fff" stroke-width="1.4" fill="none"/>'
 '<path d="M36 30 Q38 24 34 20" stroke="'+K+'" stroke-width="1.3" fill="none"/>'
 '<path d="M38 34 L50 34 L50 46 L38 46 L34 40Z" fill="#ffe07a" '+SW+'/><circle cx="37.5" cy="40" r="1.4" fill="'+K+'"/>'
 '<path d="M30 30 Q34 36 36 40" stroke="'+K+'" stroke-width="1" fill="none"/>'
 '<path d="M41 38 H47 M41 42 H46" stroke="#8a6a1a" stroke-width="1.3"/>',
# On the Take: Hand unter dem Tisch nimmt Umschlag
'sg_onthetake':
 bg('#1a1a2a') +
 '<rect x="2" y="16" width="50" height="7" rx="1" fill="#8a5a2a" '+SW+'/>'
 '<path d="M10 23 V48 M44 23 V48" stroke="#5a3a1a" stroke-width="4"/>'
 + env(18, 30, 20, 13, '#f0e4c8', 8) +
 '<path d="M6 44 Q14 40 20 40 H28 Q30 42 28 44 H20" fill="#ffcf9a" '+S1+'/>'
 '<path d="M48 32 Q42 34 36 34" stroke="#ffcf9a" stroke-width="4" stroke-linecap="round"/>'
 '<path d="M26 8 V13 M23 10 L26 13 L29 10" stroke="#c8a0ff" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
# Everyone Has a Price: großes Preisschild mit Schnur um ein Horn
'sg_price':
 bg('#2a1414') +
 '<path d="M4 50 Q6 24 22 12 Q16 30 18 50Z" fill="#c8b8a0" '+SW+'/>'
 '<path d="M10 40 Q12 30 18 22" stroke="#fff6e0" stroke-width="1.2" fill="none"/>'
 '<path d="M19 22 Q28 22 30 18" stroke="#c8a060" stroke-width="1.6" fill="none"/>'
 '<path d="M28 12 L48 12 L50 32 L30 32 L26 22Z" fill="#ffe07a" '+SW+'/><circle cx="30" cy="22" r="1.8" fill="'+K+'"/>'
 '<path d="M36 17 V28 M33.5 19 H39 Q40 22 36 22 Q32 22 33.5 25.5 H39.5" stroke="#8a5a0a" stroke-width="1.6" fill="none"/>',
# Make It Rain: Scheine fallen aus einer Wolke
'sg_makeitrain':
 bg('#14283a') +
 '<path d="M8 18 Q8 10 16 10 Q18 4 26 5 Q32 2 36 8 Q46 7 46 15 Q48 20 42 21 H12 Q8 21 8 18Z" fill="#5a5a7a" '+SW+'/>'
 '<path d="M14 12 Q18 9 22 10" stroke="#a8a8c8" stroke-width="1.4" fill="none"/>'
 + note(6, 26, -25, 16, 9) + note(22, 30, 15, 16, 9) + note(36, 25, -10, 16, 9) + note(12, 40, 20, 16, 9) + note(32, 42, -15, 16, 9),
# Payroll: Klemmbrett mit Lohntüten
'sg_payroll':
 bg('#2a2a14') +
 '<rect x="10" y="8" width="30" height="40" rx="2" fill="#a8743a" '+SW+'/>'
 '<rect x="14" y="13" width="22" height="31" fill="#fff8e8" stroke="'+K+'" stroke-width="1.2"/>'
 '<rect x="19" y="5" width="12" height="6" rx="1.5" fill="#c8c8d8" '+S1+'/>'
 '<path d="M17 19 H33 M17 24 H30 M17 29 H33 M17 34 H28" stroke="#8a6a4a" stroke-width="1.3"/>'
 + env(30, 30, 18, 12, '#c8a060', 0) + env(32, 38, 18, 12, '#d8b070', 0) + coin(41, 26, 4),
# Kingpin: Fedora, Zigarre, Goldring
'sg_kingpin':
 bg('#1a1a1a') +
 '<ellipse cx="27" cy="26" rx="23" ry="6" fill="#3a3a4a" '+SW+'/>'
 '<path d="M12 25 Q12 8 27 8 Q42 8 42 25Z" fill="#4a4a5a" '+SW+'/>'
 '<path d="M27 9 Q25 14 27 18" stroke="'+K+'" stroke-width="1.6" fill="none"/>'
 '<path d="M12.5 20 H41.5 V24 H12.5Z" fill="#c0392b" stroke="'+K+'" stroke-width="1.4"/>'
 '<path d="M16 13 Q20 9 25 10" stroke="#8a8aa0" stroke-width="1.4" fill="none"/>'
 '<rect x="24" y="38" width="20" height="5" rx="2" fill="#8a5a2a" '+S1+' transform="rotate(-15 34 40)"/>'
 '<circle cx="46" cy="36" r="2" fill="#ff6a3a"/><path d="M47 33 Q50 28 47 24" stroke="#c8c8d8" stroke-width="1.2" fill="none" opacity=".8"/>'
 '<circle cx="14" cy="42" r="6" fill="none" stroke="'+K+'" stroke-width="4"/><circle cx="14" cy="42" r="6" fill="none" stroke="#ffcf3a" stroke-width="2.4"/>'
 '<path d="M10 36 L14 32 L18 36 L14 39Z" fill="#c83aff" '+S1+'/>',
# Hostile Takeover: Aktenkoffer kracht in einen Turm mit fallender Kurve
'sg_takeover':
 bg('#2a1430') +
 '<rect x="30" y="10" width="16" height="38" fill="#6a6a8a" '+SW+'/>'
 '<path d="M33 15 h3 M40 15 h3 M33 21 h3 M40 21 h3 M33 27 h3 M40 27 h3" stroke="#ffe07a" stroke-width="2"/>'
 '<path d="M30 30 L36 34 L32 38 L38 42" stroke="'+K+'" stroke-width="1.6" fill="none"/>'
 '<g transform="rotate(-20 18 34)"><rect x="4" y="26" width="26" height="18" rx="2" fill="#5a3a1a" '+SW+'/>'
 '<path d="M12 26 V22 H22 V26" fill="none" stroke="'+K+'" stroke-width="2.4"/><rect x="15" y="32" width="4" height="4" fill="#ffcf3a" '+S1+'/>'
 '<path d="M7 29 H20" stroke="#a87a4a" stroke-width="1.2"/></g>'
 '<path d="M30 28 l-3 -4 M30 34 l-5 0 M30 40 l-3 4" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>'
 '<path d="M36 50 L40 44 L44 48 L50 40" stroke="#d83a3a" stroke-width="2" fill="none"/>',
}

I = lambda body: '<svg width="22" height="22" viewBox="0 0 40 40">' + body + '</svg>'
ICONS = {
 'sgWagerIcon': I('<circle cx="20" cy="20" r="16" fill="#d83a3a" stroke="'+K+'" stroke-width="2.2"/>'
   '<path d="M20 4 V10 M20 30 V36 M4 20 H10 M30 20 H36 M9 9 L13 13 M27 27 L31 31 M31 9 L27 13 M9 31 L13 27" stroke="#fff" stroke-width="2.6"/>'
   '<circle cx="20" cy="20" r="8" fill="#ffcf3a" stroke="'+K+'" stroke-width="1.6"/>'),
 'sgBribedIcon': I('<rect x="4" y="10" width="32" height="22" rx="2" fill="#f0e4c8" stroke="'+K+'" stroke-width="2"/>'
   '<path d="M4 10 L20 23 L36 10" fill="none" stroke="'+K+'" stroke-width="1.8"/>'
   '<circle cx="28" cy="27" r="7" fill="#ffcf3a" stroke="'+K+'" stroke-width="1.6"/><circle cx="28" cy="27" r="3.6" fill="none" stroke="#b8860b" stroke-width="1.2"/>'),
 'sgProtIcon': I('<path d="M20 3 L35 9 V20 Q35 31 20 37 Q5 31 5 20 V9Z" fill="#3a3a5a" stroke="'+K+'" stroke-width="2"/>'
   '<circle cx="20" cy="20" r="9" fill="#ffcf3a" stroke="'+K+'" stroke-width="1.6"/><circle cx="20" cy="20" r="5" fill="none" stroke="#b8860b" stroke-width="1.2"/>'),
}
