/* ===== 08.12. Grafik + Klang der Events "The Fairy Ring", "The Sleepless Bell", "The Glass Storm" und des Event-Elites "Bell Warden" =====
   Logik: c30/ev_0812.js (Umsetzer). Absprache der Schluessel: tools/events_0812_keys.md.
   Stil: flach, kraeftige Farben, dunkle Kontur, Verlaeufe in 2–3 Stufen, Glanz nur als feine schwache Linie, Blick nach links.
   Inhalt (Vertrag tools/events_0812_keys.md):
     EV0812_ART.icons   Options-Bilder 64x64: fairyDance fairyOffer fairySwap bellSilence bellRing bellPray glassWalk glassStatue glassShelter
                        (dazu fairyLeave, bellLeave fuer die Weggehen-Knoepfe, falls gewuenscht)
     EV0812_ART.status  toll (Countdown), tollSoon (1 Runde, gluehend), tollIntent (laeutet jetzt), bwSilenced, hpFuneralToll (Hard-Passiv)
     EV0812_ART.fx      toll(p,cx,cy) Klangwellen, bellBreak(p,cx,cy) Staubring  (Zeichner fuer EATK_LIB.fx)
                        rise(u), dieWarden(u), dieDead(u), bellFall(u), shatter(h)  (laufen von selbst ueber Hooks, s. unten)
     EV0812_ART.sfx(k)  bellToll, bellCrack, bellFall, clapper, wardenDie, deadRise, deadDie, blockShatter
     EBA_ART.bellwarden(st)  {} | {swing:1} holt aus | {hurt:1} unter 50 % | {silenced:1} Laterne aus, gebeugt (19.12. neu: Kapuzen-Gloeckner) | {call:1} Laterne hoch | {dead:1} ohne Laterne (Tod)
     EBA_ART.thebell(st)     {} | {ring:1} schwingt gedaempft 1,5 s (SMIL) + Klangboegen | {cracked:1}/{crack:1|2} Risse | {broken:1} nur Gestell | {bellOnly:1}
     EBA_ART.restlessdead(st) {} | {rise:0..1} steigt aus dem Grab
   Hooks hier: summonMinion (Diener steigt auf), killEnemy (Todes-Animationen + Klaenge statt 'death'), AUDIO.sfx ('toll' im Glockenkampf -> Glocke),
   updateUnit (nur Diener-Bild + Signatur fuer EATK.restlessdead). Szenen: tools/entwurf_svg/events.py (Glasstatue 08.12. neu) -> tools/gen_ev0812_scenes.py. */
const EV0812_ART = (() => {
const {pv, anc, OL, n, mix, lt, dk, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, svg, uid} = EBA;
const rad = a => a * Math.PI / 180;
const O = '#1a0e14';
const s64 = b => `<svg viewBox="0 0 64 64" width="64" height="64">${b}</svg>`;
const L = (d, c, w = 2, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
const PP = (d, f, w = 2.4, x = '') => `<path d="${d}" fill="${f}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${x}/>`;
const CC = (x, y, r, f, w = 2, a = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${w ? ` stroke="${O}" stroke-width="${w}"` : ''}${a}/>`;
const G = (id, a, b, c, vert = true) => `<linearGradient id="${id}" x1="0" y1="0" x2="${vert ? 0 : 1}" y2="${vert ? 1 : 0}"><stop offset="0" stop-color="${a}"/>${c ? `<stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>` : `<stop offset="1" stop-color="${b}"/>`}</linearGradient>`;
const RG = (id, a, b, op = 1) => `<radialGradient id="${id}"><stop offset="0" stop-color="${a}" stop-opacity="${op}"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient>`;
const glint = d => `<path d="${d}" stroke="#fff" stroke-width="1.3" fill="none" opacity=".4" stroke-linecap="round"/>`;
const spark4 = (x, y, r, c = '#fff6c0') => `<path d="M${x} ${y - r} L${n(x + r * .25)} ${n(y - r * .25)} L${x + r} ${y} L${n(x + r * .25)} ${n(y + r * .25)} L${x} ${y + r} L${n(x - r * .25)} ${n(y + r * .25)} L${x - r} ${y} L${n(x - r * .25)} ${n(y - r * .25)}Z" fill="${c}"/>`;
/* Pilz (Fliegenpilz-Form, pink): Fuss bei x,y, Groesse s */
const shroom = (x, y, s, cap = '#ff6ac8', dots = true) => `<path d="M${n(x - 3.4 * s)} ${y} Q${n(x - 3 * s)} ${n(y - 7 * s)} ${n(x - 2.4 * s)} ${n(y - 9 * s)} L${n(x + 2.4 * s)} ${n(y - 9 * s)} Q${n(x + 3 * s)} ${n(y - 7 * s)} ${n(x + 3.4 * s)} ${y}Z" fill="#f4ead8" stroke="${O}" stroke-width="${n(1.6 * s)}" stroke-linejoin="round"/>`
  + `<path d="M${n(x - 9 * s)} ${n(y - 8 * s)} Q${n(x - 9 * s)} ${n(y - 18 * s)} ${x} ${n(y - 18 * s)} Q${n(x + 9 * s)} ${n(y - 18 * s)} ${n(x + 9 * s)} ${n(y - 8 * s)} Q${x} ${n(y - 10.5 * s)} ${n(x - 9 * s)} ${n(y - 8 * s)}Z" fill="${cap}" stroke="${O}" stroke-width="${n(1.8 * s)}" stroke-linejoin="round"/>`
  + (dots ? CC(n(x - 4 * s), n(y - 13 * s), n(1.5 * s), '#fff', 0) + CC(n(x + 3 * s), n(y - 15 * s), n(1.2 * s), '#fff', 0) + CC(n(x + 5.5 * s), n(y - 11 * s), n(1 * s), '#fff', 0) : '')
  + `<path d="M${n(x - 6.5 * s)} ${n(y - 11 * s)} Q${n(x - 5 * s)} ${n(y - 15.5 * s)} ${n(x - 1 * s)} ${n(y - 16.5 * s)}" stroke="#fff" stroke-width="${n(.9 * s)}" fill="none" opacity=".45" stroke-linecap="round"/>`;
const coin = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${n(r * .42)}" fill="#b8862a" stroke="${O}" stroke-width="1.6"/><ellipse cx="${x}" cy="${n(y - r * .2)}" rx="${r}" ry="${n(r * .42)}" fill="#ffd23a" stroke="${O}" stroke-width="1.6"/><ellipse cx="${x}" cy="${n(y - r * .2)}" rx="${n(r * .55)}" ry="${n(r * .2)}" fill="none" stroke="#c8902a" stroke-width="1"/>`;
const gemS = (cx, cy, r, c) => `<path d="M${cx} ${cy - r} L${cx + r} ${n(cy - r * .2)} L${cx} ${cy + r} L${cx - r} ${n(cy - r * .2)}Z" fill="${c}" stroke="${O}" stroke-width="2"/><path d="M${cx - r} ${n(cy - r * .2)} H${cx + r} M${cx} ${cy - r} L${n(cx - r * .35)} ${n(cy - r * .2)} L${cx} ${cy + r} L${n(cx + r * .35)} ${n(cy - r * .2)}Z" stroke="#fff" stroke-width="1" fill="none" opacity=".4"/>`;
/* Glocke (Options-Bilder): Mitte oben x,y, Breite w */
const bellIc = (x, y, w, id, body = '#e8b040') => { const h = w * 1.05;
  return `<path d="M${n(x - w * .18)} ${y} Q${n(x - w * .34)} ${y} ${n(x - w * .36)} ${n(y + h * .35)} Q${n(x - w * .4)} ${n(y + h * .75)} ${n(x - w * .56)} ${n(y + h * .9)} L${n(x + w * .56)} ${n(y + h * .9)} Q${n(x + w * .4)} ${n(y + h * .75)} ${n(x + w * .36)} ${n(y + h * .35)} Q${n(x + w * .34)} ${y} ${n(x + w * .18)} ${y}Z" fill="url(#${id})" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`
    + `<path d="M${n(x - w * .58)} ${n(y + h * .9)} Q${x} ${n(y + h * 1.02)} ${n(x + w * .58)} ${n(y + h * .9)} L${n(x + w * .56)} ${n(y + h * .98)} Q${x} ${n(y + h * 1.1)} ${n(x - w * .56)} ${n(y + h * .98)}Z" fill="#a8701c" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`
    + L(`M${n(x - w * .37)} ${n(y + h * .5)} Q${x} ${n(y + h * .58)} ${n(x + w * .37)} ${n(y + h * .5)}`, '#8a5a14', 1.6)
    + glint(`M${n(x - w * .24)} ${n(y + h * .12)} Q${n(x - w * .3)} ${n(y + h * .4)} ${n(x - w * .36)} ${n(y + h * .72)}`); };

/* ================================================================ Options-Bilder (64x64) */
const defsI = `<defs>${G('e8gold', '#ffe27a', '#e8a838', '#a8681c')}${G('e8gold2', '#ffd860', '#c88a28')}${G('e8glass', '#e8fbff', '#7ad8f0', '#2a8ab0')}${G('e8sand', '#f8d08a', '#d8964a')}${G('e8sky', '#ff9a4a', '#c8502a')}`
  + `${G('e8stone', '#9a98b4', '#5a5874')}${G('e8violet', '#a87ae0', '#5a2e9a')}${G('e8night', '#2a1e4a', '#120c24')}${G('e8grass', '#3a8a3a', '#1a4a1e')}${RG('e8fglow', '#d8ffb0', '#8affc8', .9)}${RG('e8cglow', '#fff0a0', '#ffb030', .9)}${RG('e8pglow', '#ffc8f0', '#ff6ac8', .8)}</defs>`;
const evi = {
  /* Fairy Ring: Join the Dance – leuchtende Fussspuren im Pilzring */
  fairyDance:s64(defsI + `<ellipse cx="32" cy="42" rx="29" ry="15" fill="url(#e8grass)" stroke="${O}" stroke-width="2.4"/><ellipse cx="32" cy="42" rx="22" ry="10" fill="url(#e8fglow)" opacity=".8"/>`
    + [[-22, 0], [-11, -8], [11, -8], [22, 0]].map(([dx, dy]) => shroom(32 + dx, 42 + dy + 1, .5)).join('')
    + `<g fill="#f4ffe0" stroke="${O}" stroke-width="1.5"><path d="M20 47 q-2 -6 2 -7 q4 0 3 6 q-1 3 -3 3 q-2 0 -2 -2z" transform="rotate(-30 22 45)"/><path d="M31 38 q-2 -6 2 -7 q4 0 3 6 q-1 3 -3 3 q-2 0 -2 -2z" transform="rotate(20 33 36)"/><path d="M40 47 q-2 -6 2 -7 q4 0 3 6 q-1 3 -3 3 q-2 0 -2 -2z" transform="rotate(60 42 45)"/></g>`
    + `<g fill="#f4ffe0"><circle cx="20" cy="38" r="1.1"/><circle cx="23" cy="37.4" r="1"/><circle cx="34" cy="29" r="1.1"/><circle cx="37" cy="30" r="1"/><circle cx="47" cy="42" r="1.1"/><circle cx="48" cy="45" r="1"/></g>`
    + [[-25, 9], [-14, 13.5], [14, 13.5], [25, 9]].map(([dx, dy], i) => shroom(32 + dx, 42 + dy, .5 + (i % 2) * .08)).join('')
    + spark4(12, 16, 3.4, '#eaffd0') + spark4(52, 14, 2.8, '#ffc8f0') + spark4(32, 10, 2.4, '#eaffd0') + `<path d="M20 26 q4 -8 10 -4 M36 20 q6 -6 10 0" stroke="#eaffd0" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-dasharray="2 3" opacity=".9"/>`),
  /* Fairy Ring: Leave an Offering – Goldmuenzen auf einem Pilz */
  fairyOffer:s64(defsI + `<circle cx="32" cy="34" r="22" fill="url(#e8cglow)" opacity=".55"/>`
    + `<path d="M23 60 Q24 44 27 38 L37 38 Q40 44 41 60Z" fill="#f4ead8" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><path d="M27 46 Q32 48 37 46" stroke="#c8b8a0" stroke-width="1.4" fill="none"/>`
    + `<path d="M6 38 Q6 16 32 15 Q58 16 58 38 Q32 32 6 38Z" fill="#ff6ac8" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/><path d="M8 38 Q32 33 56 38 Q32 42 8 38Z" fill="#c83a98" stroke="${O}" stroke-width="2"/>`
    + CC(15, 29, 2.6, '#fff', 0) + CC(48, 30, 2.2, '#fff', 0) + CC(42, 22, 1.6, '#fff', 0) + glint('M12 30 Q15 22 23 19')
    + coin(26, 22, 7) + coin(38, 20, 6.4) + coin(32, 14, 6.8) + spark4(48, 9, 3) + spark4(15, 12, 2.2)),
  /* Fairy Ring: Trade with the Fae – zierliche Feenhand mit Karte */
  fairySwap:s64(defsI + `<circle cx="34" cy="26" r="22" fill="url(#e8pglow)" opacity=".5"/>`
    + `<g transform="rotate(14 36 24)"><rect x="25" y="5" width="22" height="31" rx="3" fill="#5a2e86" stroke="${O}" stroke-width="2.4"/><rect x="28" y="8" width="16" height="25" rx="2" fill="#7a46b0" stroke="#ffd860" stroke-width="1.4"/><path d="M36 13 L41 20.5 L36 28 L31 20.5Z" fill="#ffd860" stroke="${O}" stroke-width="1.4"/><circle cx="36" cy="20.5" r="1.6" fill="#5a2e86"/></g>`
    + `<path d="M6 60 Q10 48 20 44 L28 38 Q31 36 32 39 Q32 41 29 43 L34 40 Q37 38 38 41 L33 46 Q38 44 39 47 Q39 49 35 50 Q31 54 26 55 Q18 58 14 62Z" fill="#d8f0e0" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>`
    + `<path d="M24 40 Q23 30 27 27 Q29 28 28 33 L27 41Z" fill="#d8f0e0" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`
    + L('M29 43 L26 45 M33 46 L29 48', '#7ab89a', 1.2) + `<path d="M14 48 Q2 40 4 28 Q12 34 18 44Z" fill="#c8f0ff" stroke="${O}" stroke-width="1.6" opacity=".85"/><path d="M12 52 Q0 54 0 44 Q8 44 14 50Z" fill="#ffc8f0" stroke="${O}" stroke-width="1.6" opacity=".85"/>`
    + spark4(52, 42, 3.2, '#ffe0f4') + spark4(56, 10, 2.4) + spark4(15, 20, 2.2, '#eaffd0')),
  /* Fairy Ring: Step around the ring – Stiefelspur macht einen Bogen um den Ring */
  fairyLeave:s64(defsI + `<ellipse cx="22" cy="30" rx="17" ry="8" fill="url(#e8fglow)" opacity=".6"/>` + [[-13, 3], [-6, -3], [6, -3], [13, 3], [0, 6]].map(([dx, dy]) => shroom(22 + dx, 32 + dy, .42)).join('')
    + `<path d="M8 50 Q30 60 44 46 Q54 34 48 18" stroke="#c8a878" stroke-width="2" fill="none" stroke-dasharray="1 5" stroke-linecap="round"/>`
    + `<g fill="#6a4a2a" stroke="${O}" stroke-width="1.4"><ellipse cx="13" cy="52" rx="2.6" ry="4" transform="rotate(70 13 52)"/><ellipse cx="27" cy="55" rx="2.6" ry="4" transform="rotate(95 27 55)"/><ellipse cx="40" cy="50" rx="2.6" ry="4" transform="rotate(130 40 50)"/><ellipse cx="49" cy="38" rx="2.6" ry="4" transform="rotate(165 49 38)"/></g>`
    + `<path d="M50 24 L48 14 M45 18 L48 13 L52 17" stroke="#ffe8a0" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  /* Sleepless Bell: Silence the Bell – Glocke, Kloeppel durchgestrichen */
  bellSilence:s64(defsI + `<path d="M32 4 V10" stroke="${O}" stroke-width="5"/><path d="M32 4 V10" stroke="#8a6a3a" stroke-width="2.4"/>` + bellIc(32, 10, 40, 'e8gold')
    + `<path d="M32 46 V52" stroke="${O}" stroke-width="4.4"/><ellipse cx="32" cy="54" rx="5" ry="5.4" fill="#5a5e6a" stroke="${O}" stroke-width="2"/>`
    + `<path d="M12 58 L52 12" stroke="${O}" stroke-width="8.4" stroke-linecap="round"/><path d="M12 58 L52 12" stroke="#e8483a" stroke-width="4.6" stroke-linecap="round"/>`
    + `<path d="M54 28 q4 4 0 8 M58 24 q7 8 0 16" stroke="#c8b8e8" stroke-width="2" fill="none" stroke-linecap="round" opacity=".35"/>`),
  /* Sleepless Bell: Ring it Louder – Hand zieht am Glockenseil, Klangwellen */
  bellRing:s64(defsI + `<path d="M32 0 V48" stroke="${O}" stroke-width="5.6" fill="none"/><path d="M32 0 V48" stroke="#d8b878" stroke-width="3" fill="none" stroke-dasharray="3 2.4"/>`
    + `<path d="M28 46 Q32 44 36 46 L37 54 Q32 56 27 54Z" fill="#c8302a" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M28 54 L27 61 M31 55 L31 62 M34 55 L35 62 M36.5 54 L38 60" stroke="${O}" stroke-width="3.6" stroke-linecap="round"/><path d="M28 54 L27 61 M31 55 L31 62 M34 55 L35 62 M36.5 54 L38 60" stroke="#e8483a" stroke-width="1.8" stroke-linecap="round"/>`
    + `<path d="M14 44 L22 30 L30 34 L24 48Z" fill="#6a3aa8" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><path d="M14 44 L24 48" stroke="#ffd86a" stroke-width="1.6"/>`
    + `<path d="M24 22 Q24 18 28 18 L37 18 Q40 18 40 21 L40 33 Q40 36 37 36 L28 36 Q23 36 23 32Z" fill="#e8c8a0" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><path d="M28 22.5 H40 M28 27 H40 M28 31.5 H40" stroke="#9a7450" stroke-width="1.3"/><path d="M24 24 Q20 26 22 31 Q25 33 28 30 L28 24Z" fill="#e8c8a0" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`
    + `<path d="M46 14 q5 6 0 12 M51 10 q9 10 0 20 M56 6 q12 14 0 28" stroke="#ffd86a" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M16 12 q-4 5 0 10 M11 8 q-8 9 0 18" stroke="#ffd86a" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".8"/>`),
  /* Sleepless Bell: Pray for the Dead – Kerze auf einem Grabstein */
  bellPray:s64(defsI + `<path d="M4 62 Q32 54 60 62Z" fill="#2a3a2a" stroke="${O}" stroke-width="2"/>`
    + `<path d="M14 60 V28 Q14 12 32 12 Q50 12 50 28 V60Z" fill="url(#e8stone)" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/><path d="M44 18 Q48 24 48 30 V58" stroke="#3a3854" stroke-width="3" fill="none" opacity=".5"/>`
    + `<path d="M32 22 V40 M25 28 H39" stroke="#3a3854" stroke-width="3.4" stroke-linecap="round"/><path d="M18 26 Q19 18 26 15" stroke="#fff" stroke-width="1.3" fill="none" opacity=".35"/>`
    + `<path d="M18 54 Q16 48 20 46 M46 56 Q49 50 45 47" stroke="#4a8a3a" stroke-width="2" fill="none"/>`
    + `<circle cx="32" cy="42" r="14" fill="url(#e8cglow)" opacity=".75"/><rect x="27.5" y="44" width="9" height="15" rx="1.5" fill="#f4ecd8" stroke="${O}" stroke-width="2"/><path d="M36.5 46 Q38 50 36.5 53" stroke="#f4ecd8" stroke-width="2.2" fill="none"/><path d="M36.5 46 Q38 50 36.5 53" stroke="${O}" stroke-width=".8" fill="none" opacity=".6"/>`
    + `<path d="M32 44 V41" stroke="${O}" stroke-width="1.4"/><path d="M32 30 Q37 36 34.5 40 Q32 43 29.5 40 Q27 36 32 30Z" fill="#ffb030" stroke="${O}" stroke-width="1.6"/><path d="M32 35 Q34 38 32.6 40 Q31.2 40.6 31 39 Q30.6 37 32 35Z" fill="#fff4b0"/>`),
  /* Sleepless Bell: Slip past – Schleichende Fussspuren am Grabhuegel vorbei, Mond */
  bellLeave:s64(defsI + `<circle cx="48" cy="14" r="9" fill="#f4f0ff" stroke="${O}" stroke-width="2"/><circle cx="45" cy="12" r="2" fill="#d8d0f0"/>`
    + `<path d="M4 44 Q18 32 30 44Z" fill="#3a3456" stroke="${O}" stroke-width="2"/><path d="M12 42 V34 Q12 30 16 30 Q20 30 20 34 V42Z" fill="url(#e8stone)" stroke="${O}" stroke-width="1.8"/><path d="M16 32 V38 M14 34.5 H18" stroke="#3a3854" stroke-width="1.4"/>`
    + `<g fill="#c8b8e8" stroke="${O}" stroke-width="1.3"><ellipse cx="24" cy="57" rx="2.4" ry="3.6" transform="rotate(80 24 57)"/><ellipse cx="35" cy="53" rx="2.4" ry="3.6" transform="rotate(70 35 53)"/><ellipse cx="44" cy="47" rx="2.4" ry="3.6" transform="rotate(55 44 47)"/></g>`
    + `<path d="M50 40 L59 33 M54 31 L59 32.6 L58 38" stroke="#ffe8a0" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  /* Glass Storm: Walk into the Storm – Silhouette im Splittersturm */
  glassWalk:s64(defsI + `<rect x="2" y="2" width="60" height="60" rx="10" fill="url(#e8sky)" stroke="${O}" stroke-width="2.4"/>`
    + `<path d="M2 40 Q20 30 40 36 Q52 40 62 34 V52 Q62 62 52 62 H12 Q2 62 2 52Z" fill="url(#e8sand)" stroke="${O}" stroke-width="2"/>`
    + `<path d="M6 18 Q30 12 58 20 M4 28 Q28 22 60 30" stroke="#ffe0b0" stroke-width="1.6" fill="none" opacity=".6"/>`
    + `<path d="M28 56 L30 42 L26 30 Q27 22 33 22 Q38 23 37 30 L35 40 L40 56 L36 56 L32 46 L32 56Z" fill="#3a1e2a" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="32" cy="17" r="5" fill="#3a1e2a" stroke="${O}" stroke-width="1.6"/><path d="M37 27 L44 22" stroke="#3a1e2a" stroke-width="4" stroke-linecap="round"/>`
    + [[12, 14, 20], [50, 12, -30], [18, 40, 60], [48, 44, 10], [10, 30, -50], [55, 30, 70], [40, 8, 40], [22, 22, 0]].map(([x, y, a], i) => `<path d="M0 -${4 + i % 3} L2 0 L0 ${4 + i % 3} L-2 0Z" transform="translate(${x} ${y}) rotate(${a})" fill="${i % 2 ? '#c8f4ff' : '#7ad8f0'}" stroke="${O}" stroke-width="1.2"/>`).join('')
    + spark4(44, 34, 2.6) + spark4(16, 50, 2)),
  /* Glass Storm: Break the Statue – Glasfaust mit Riss, Edelsteine fallen heraus */
  glassStatue:s64(defsI + `<path d="M14 54 L12 32 Q12 24 18 22 L20 14 Q22 10 26 11 L28 8 Q32 5 36 8 L38 10 Q43 9 44 14 L45 18 Q51 19 51 26 L50 40 Q48 50 40 54Z" fill="url(#e8glass)" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`
    + `<path d="M20 14 L22 30 M28 8 L30 28 M38 10 L38 28 M45 18 L44 30" stroke="#2a7aa0" stroke-width="1.6" fill="none" opacity=".7"/><path d="M14 36 Q24 30 34 36" stroke="#2a7aa0" stroke-width="1.6" fill="none" opacity=".7"/>`
    + `<path d="M34 6 L30 18 L36 24 L28 36 L34 44 L30 56" stroke="${O}" stroke-width="2.4" fill="none" stroke-linejoin="round"/><path d="M30 18 L24 20 M36 24 L42 22 M28 36 L22 40" stroke="${O}" stroke-width="1.4" fill="none"/>`
    + glint('M16 30 Q16 24 20 22') + glint('M40 12 L41 18')
    + gemS(50, 54, 6, '#ff5a8a') + gemS(10, 50, 5, '#5aff9a') + `<path d="M40 58 l2 -3 l2 3 l-2 2z M20 58 l2 -3 l2 3 l-2 2z" fill="#c8f4ff" stroke="${O}" stroke-width="1"/>` + spark4(56, 44, 2.6)),
  /* Glass Storm: Shelter behind the Dunes – Tuch ueber einer Duene, darunter Schutz */
  glassShelter:s64(defsI + `<rect x="2" y="2" width="60" height="60" rx="10" fill="url(#e8sky)" stroke="${O}" stroke-width="2.4"/>`
    + `<path d="M2 50 Q14 22 40 26 Q56 30 62 44 V52 Q62 62 52 62 H12 Q2 62 2 52Z" fill="url(#e8sand)" stroke="${O}" stroke-width="2.2"/>`
    + `<path d="M14 40 Q26 22 44 30 L50 46 Q40 40 30 42 Q20 44 14 40Z" fill="#3a8ad8" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 38 Q30 30 42 34 M24 42 Q34 36 46 40" stroke="#ffd860" stroke-width="1.6" fill="none"/>`
    + `<path d="M44 30 L50 46 M14 40 L12 46" stroke="#5a3a1a" stroke-width="2.4" stroke-linecap="round"/><path d="M14 40 Q26 22 44 30" stroke="#fff" stroke-width="1.2" fill="none" opacity=".35"/>`
    + `<circle cx="30" cy="50" r="7" fill="#ffd8a0" opacity=".35"/><path d="M24 50 Q30 44 36 50" stroke="#fff4d8" stroke-width="2" fill="none" stroke-linecap="round"/>`
    + `<path d="M6 12 q6 -2 12 0 M42 10 q6 -2 12 0 M30 16 q5 -2 10 0" stroke="#ffe0b0" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>`
    + [[10, 22, 30], [54, 18, -20], [36, 8, 70]].map(([x, y, a]) => `<path d="M0 -3.4 L1.6 0 L0 3.4 L-1.6 0Z" transform="translate(${x} ${y}) rotate(${a})" fill="#7ad8f0" stroke="${O}" stroke-width="1"/>`).join(''))
};
/* ================================================================ Bell Warden (Event-Elite), 172x220, Boden y=212
   19.12. neu: Kapuzen-Glöckner (Schiefer-Indigo, rote Stola, Messing), Laterne am Hakenstab (hinten), Läutehammer (vorn), Handglocken am Gürtel.
   Leerlauf (SMIL, aus bei anim:0/dead): Laterne pendelt, Flamme flackert, Gürtelglocken schwingen, Kopf atmet. */
const CL = ['#7484b4', '#424e84', '#1e2446'], MN = ['#544a78', '#2f284c', '#17122a'], RDs = ['#e0545e', '#a02a3a', '#561424'], WDh = ['#b08050', '#6e4a2a', '#3a2414'];
const SK = ['#e4ded4', '#b2a99c', '#766c62'], IR = ['#a4aab8', '#5c6070', '#2a2c36'], BRS = ['#ffe6a0', '#d6a040', '#8a5a18'];
const spl = (vals, dur, beg = 0, extra = '') => `values="${vals}" dur="${dur}s" begin="${beg}s" repeatCount="indefinite" calcMode="spline" keySplines="${vals.split(';').slice(1).map(() => '.45 0 .55 1').join(';')}"${extra}`;
/* Geometrie: Stab (unten b, oben t), Hand auf dem Stab, Ellbogen, Haken, Laternenmitte; auch für die Todes-Animation */
const bwGeo = (st = {}) => { const sil = st.silenced, call = st.call && !sil;
  const g = call ? {b:[130, 186], t:[136, 14], f:.68, e:[129, 90]} : sil ? {b:[118, 210], t:[146, 54], f:.52, e:[121, 116]} : {b:[130, 210], t:[138, 38], f:.6, e:[127, 112]};
  g.h = [g.b[0] + (g.t[0] - g.b[0]) * g.f, g.b[1] + (g.t[1] - g.b[1]) * g.f];
  g.hk = [g.t[0] + 17, g.t[1] - 1]; g.l = [g.hk[0], g.hk[1] + 24]; g.lean = sil ? 4 : 0; return g; };
/* Laterne, Mitte 0,0 (Ring oben bei y=-22): Messingkappe, Glas, Eisengitter, Kerze */
const bwLan = (id, lit, hurt, an) => {
  const fl = lit ? `<g transform="translate(0 3)"><g>${an ? `<animateTransform attributeName="transform" type="scale" ${spl('1 1;1.1 .9;.94 1.08;1.04 .96;1 1', 1.3)}/>` : ''}`
      + `<path d="M0 -9 Q4.4 -2 1.8 2 Q0 3.4 -1.8 2 Q-4.4 -2 0 -9Z" fill="#ffb428" stroke="${OL}" stroke-width=".9"/><path d="M0 -4 Q1.8 -.6 .8 1.4 Q0 2 -.8 1.4 Q-1.8 -.6 0 -4Z" fill="#fff4b8"/></g></g>` : '';
  return (lit ? `<circle cx="0" cy="0" r="34" fill="url(#${id}lg)">${an ? `<animate attributeName="opacity" ${spl('.8;1;.85;.95;.8', 1.7)}/>` : ''}</circle>` : '')
    + `<circle cx="0" cy="-21" r="3" fill="none" stroke="${OL}" stroke-width="3"/><circle cx="0" cy="-21" r="3" fill="none" stroke="${BRS[1]}" stroke-width="1.4"/>`
    + P('M-5 -12 L5 -12 L2.6 -18.4 L-2.6 -18.4Z', `url(#${id}b)`, 1.5) + P('M-10.5 -13.4 L10.5 -13.4 L9.5 -9 L-9.5 -9Z', `url(#${id}b)`, 1.5)
    + P('M-9 -9 L9 -9 L10 10 L-10 10Z', `url(#${id}gl)`, 1.8)
    + `<path d="M3 4 L3 10 L-3 10 L-3 4Z" fill="#f2ead6" stroke="${OL}" stroke-width=".9"/>` + fl
    + line('M-4.4 -9 L-5 10 M4.4 -9 L5 10 M-9.5 .5 L9.5 .5', IR[2], 1.4, .85)
    + (hurt ? line('M6 -8 L2 -2 L6 3 M2 -2 L-1 -4', '#2a1a10', 1) : '')
    + P('M-12 9 L12 9 L9.5 15.5 L-9.5 15.5Z', `url(#${id}b)`, 1.5) + C(0, 18, 2.2, BRS[2], 1.2)
    + hl('M-6.6 -6 L-7.2 6', .22, 1); };
const bwLanDefs = (id, lit) => lg(id + 'b', BRS[0], BRS[1], false, BRS[2]) + rg(id + 'gl', lit ? '#fff6c8' : '#6a6a7c', lit ? '#ffb440' : '#262634', .45, .4, .8) + glowG(id + 'lg', '#ffc04a', .6);
/* kleine Handglocke an Schnur, hängt bei x,y */
const bwHb = (id, x, y, s, an, beg) => `<g transform="translate(${x} ${y})"><g>${an ? `<animateTransform attributeName="transform" type="rotate" ${spl('-9 0 0;9 0 0;-9 0 0', 1.9, beg)}/>` : ''}`
  + line(`M0 0 L0 ${n(7 * s)}`, '#3a2414', 1.4)
  + P(`M${n(-3 * s)} ${n(7 * s)} Q${n(-4.4 * s)} ${n(8 * s)} ${n(-4.6 * s)} ${n(12 * s)} Q${n(-5 * s)} ${n(15 * s)} ${n(-6.6 * s)} ${n(16.4 * s)} L${n(6.6 * s)} ${n(16.4 * s)} Q${n(5 * s)} ${n(15 * s)} ${n(4.6 * s)} ${n(12 * s)} Q${n(4.4 * s)} ${n(8 * s)} ${n(3 * s)} ${n(7 * s)}Z`, `url(#${id}b)`, 1.5)
  + C(0, n(17.6 * s), n(1.5 * s), IR[1], 1) + hl(`M${n(-2.6 * s)} ${n(9 * s)} L${n(-3.6 * s)} ${n(14 * s)}`, .25, .9) + '</g></g>';
EBA_ART.bellwarden = (st = {}) => { const id = uid('bw', st), sil = st.silenced, hurt = st.hurt, call = st.call && !sil, dead = st.dead, sw = st.swing && !sil && !call, an = st.anim !== 0 && !dead;
  const G = bwGeo(st);
  const d = defs(lg(id + 'c', CL[0], CL[1], false, CL[2]) + lg(id + 'cd', CL[1], CL[2]) + lg(id + 'm', MN[0], MN[1], false, MN[2]) + lg(id + 'r', RDs[0], RDs[1], false, RDs[2])
    + lg(id + 'k', SK[0], SK[1], false, SK[2]) + lg(id + 'i', IR[0], IR[1], false, IR[2]) + lg(id + 'w', WDh[0], WDh[1], false, WDh[2]) + bwLanDefs(id, !sil) + glowG(id + 'eg', sil ? '#9a9aa8' : '#ffc850', .85));
  /* Hakenstab (hinter der Figur) + hinterer Arm + Laterne */
  const [bx, by] = G.b, [tx, ty] = G.t;
  const staffD = `M${bx} ${by} L${tx} ${ty} Q${tx + 1} ${ty - 12} ${tx + 9} ${ty - 12} Q${tx + 18} ${ty - 12} ${tx + 17} ${ty - 2}`;
  const staff = `<path d="${staffD}" stroke="${OL}" stroke-width="6.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${staffD}" stroke="url(#${id}i)" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    + C(tx, ty, 2.6, BRS[1], 1.2) + C(n(bx + (tx - bx) * .3), n(by + (ty - by) * .3), 2.2, BRS[1], 1.1);
  const lantern = dead ? '' : `<g transform="translate(${G.hk[0]} ${G.hk[1]})"><g>${an ? `<animateTransform attributeName="transform" type="rotate" ${spl(sil ? '-2 0 0;2 0 0;-2 0 0' : '-6 0 0;6 0 0;-6 0 0', 3.4)}/>` : ''}<g transform="translate(0 24)">${bwLan(id, !sil, hurt, an)}</g></g></g>`
    + (sil && !dead ? `<path d="M${G.l[0]} ${G.l[1] - 24} q-4 -8 0 -14 q4 -6 -1 -12" stroke="#9a96a8" stroke-width="2" fill="none" stroke-linecap="round" opacity=".55"/>` : '');
  const bSh = [108, 88], [ex, ey] = G.e, [hx_, hy_] = G.h;
  const backArm = limb(`M${bSh[0]} ${bSh[1]} L${ex} ${ey} L${n(hx_)} ${n(hy_)}`, 8, `url(#${id}cd)`)
    + C(hx_, hy_, 4.6, SK[1], 1.4) + line(`M${n(hx_ - 3.4)} ${n(hy_ - 1)} L${n(hx_ + 3.4)} ${n(hy_ - 1)} M${n(hx_ - 3.4)} ${n(hy_ + 1.8)} L${n(hx_ + 3.4)} ${n(hy_ + 1.8)}`, SK[2], .8);
  /* Robe (A-Linie, Saum ausgefranst) */
  const hem = hurt ? 'L130 204 L122 197 L117 206 L106 195 L98 206 L90 197 L80 206 L71 195 L62 205 L54 197 L44 204' : 'L130 204 L119 199 L108 205 L96 199 L84 205 L72 199 L60 205 L50 200 L44 204';
  const robe = P(`M60 86 Q86 79 112 86 L119 140 Q124 176 130 204 ${hem} Q47 172 53 140Z`, `url(#${id}c)`, 2.4)
    + shade(`M102 86 L112 86 L119 140 Q124 176 130 204 L114 202 Q108 150 102 86Z`, CL[2], .45)
    + line('M62 150 Q58 176 56 198 M108 150 Q112 176 116 198', CL[2], 1.4, .7) + hl('M61 100 Q55 140 51 182', .14)
    + (hurt ? line('M58 160 L64 168 L60 176', CL[2], 1.5) + line('M110 132 L106 142 L110 148', CL[2], 1.3) : '');
  /* Stola (rot, Messing-Glockenstickerei, Fransen) */
  const stoleEnd = (x0, x1, y) => line(`M${x0 + 1} ${y} L${x0 + 1} ${y + 6} M${(x0 + x1) / 2} ${y} L${(x0 + x1) / 2} ${y + 7} M${x1 - 1} ${y} L${x1 - 1} ${y + 6}`, BRS[1], 1.3);
  const miniBell = (x, y) => P(`M${x - 1.6} ${y - 3} Q${x - 2.4} ${y + 1} ${x - 3.4} ${y + 2.4} L${x + 3.4} ${y + 2.4} Q${x + 2.4} ${y + 1} ${x + 1.6} ${y - 3}Z`, BRS[1], .9);
  const stole = P('M70 92 L80 92 L79 186 L68 184Z', `url(#${id}r)`, 1.8) + P('M88 92 L98 92 L100 184 L89 186Z', `url(#${id}r)`, 1.8)
    + line('M71 176 L79 177 M89 177 L99 176', BRS[1], 1.4) + stoleEnd(68, 79, 186) + stoleEnd(89, 100, 186)
    + miniBell(74, 166) + miniBell(94, 166) + shade('M94 92 L98 92 L100 184 L96 185Z', RDs[2], .45);
  /* Gürtel, Schnalle, Handglocken, Schlüsselring */
  const belt = P('M53 124 Q84 131 117 124 L117 132 Q84 139 53 132Z', '#4a3020', 1.8) + line('M53 128 Q84 135 117 128', '#7a5232', 1, .7)
    + P('M78 127 L88 127.6 L88 137 L78 136.4Z', `url(#${id}b)`, 1.4) + `<rect x="81" y="130" width="4" height="4" fill="#4a3020"/>`
    + bwHb(id, 60, 131, 1, an, 0) + (hurt ? line('M73 134 L73 139', '#3a2414', 1.4) : bwHb(id, 73, 134, .85, an, -.7))
    + line('M104 134 Q106 142 103 147', '#c8b070', 1.2) + C(103, 150, 4.4, 'none', 2.6) + `<circle cx="103" cy="150" r="4.4" fill="none" stroke="${BRS[1]}" stroke-width="1.3"/>`
    + P('M100 153 L99 162 L102 162 L102 159 L104 159 L104 157 L102 157 L102 153Z', `url(#${id}b)`, 1) + P('M106 152 L109 160 L111 159 L110 157 L112 156 L111 154 L109 155 L108 151Z', `url(#${id}b)`, 1);
  /* Schulterumhang (gezackt, Messingsaum) + Glocken-Spange */
  const mHem = hurt ? 'L120 98 L113 106 L108 99 L103 112 L96 103 L90 113 L84 103 L78 111 L72 102 L66 112 L62 100 L55 107 L50 97' : 'L120 98 L113 105 L107 99 L101 110 L95 102 L89 111 L83 102 L77 110 L71 101 L65 109 L61 99 L55 105 L50 97';
  const mantle = P(`M58 76 Q84 66 110 76 Q118 84 120 98 ${mHem} Q50 84 58 76Z`, `url(#${id}m)`, 2.2)
    + line('M57 80 Q84 70 111 80', BRS[1], 1.3, .8) + shade('M100 74 Q112 78 118 92 L113 104 L107 98 Q106 84 100 74Z', MN[2], .5)
    + P('M79 76 Q84 70 89 76 Q90 82 93 84 L75 84 Q78 82 79 76Z', `url(#${id}b)`, 1.4) + C(84, 86, 1.8, BRS[2], 1);
  /* Stiefel */
  const boots = P('M56 203 L78 203 L80 212 L50 212 Q48 206 56 203Z', '#241a22', 1.8) + P('M94 203 L114 203 Q120 205 121 212 L92 212Z', '#1c141a', 1.8)
    + line('M53 209 L78 209 M94 209 L119 209', '#3a2c36', 1, .8);
  /* Kopf in der Kapuze (Nase mittig zwischen den Augen, Wurzel auf Augenhöhe) */
  const hx = 82, hy = sil ? 54 : 50, tilt = sil ? 12 : call ? -7 : 0;
  const hoodOut = `M${hx - 19} ${hy + 28} Q${hx - 25} ${hy - 2} ${hx - 17} ${hy - 20} Q${hx - 7} ${hy - 35} ${hx + 10} ${hy - 33} Q${hx + 24} ${hy - 31} ${hx + 34} ${hy - 42} Q${hx + 33} ${hy - 22} ${hx + 27} ${hy - 8} Q${hx + 25} ${hy + 14} ${hx + 25} ${hy + 30}Z`;
  const opening = `M${hx - 15} ${hy + 24} Q${hx - 18} ${hy - 4} ${hx - 10} ${hy - 16} Q${hx} ${hy - 24} ${hx + 10} ${hy - 16} Q${hx + 18} ${hy - 4} ${hx + 15} ${hy + 24}`;
  const eyes = sil ? line(`M${hx - 8.6} ${hy - 1} Q${hx - 5.5} ${hy + 1} ${hx - 2.4} ${hy - 1} M${hx + 2.4} ${hy - 1} Q${hx + 5.5} ${hy + 1} ${hx + 8.6} ${hy - 1}`, OL, 1.4)
    : `<g>${an ? `<animate attributeName="opacity" ${spl('.85;1;.85', 2.6)}/>` : ''}${glow(hx - 5.5, hy - 2, 7.5, id + 'eg')}${glow(hx + 5.5, hy - 2, 7.5, id + 'eg')}</g>`
      + E(hx - 5.5, hy - 2, 2.6, 1.9, '#ffd060', 1) + E(hx + 5.5, hy - 2, 2.6, 1.9, '#ffd060', 1) + C(hx - 6.2, hy - 2, 1, '#5a2a08', 0) + C(hx + 4.8, hy - 2, 1, '#5a2a08', 0);
  const mouth = call ? P(`M${hx - 4.6} ${hy + 12} Q${hx} ${hy + 10.4} ${hx + 4.6} ${hy + 12} Q${hx + 4} ${hy + 18.6} ${hx} ${hy + 18.6} Q${hx - 4} ${hy + 18.6} ${hx - 4.6} ${hy + 12}Z`, '#2a1018', 1.3) + line(`M${hx - 3} ${hy + 12.6} L${hx + 3} ${hy + 12.6}`, '#e8e0d0', 1.2)
    : line(`M${hx - 5.4} ${hy + 13.4} Q${hx} ${hy + (sil ? 15.4 : 12)} ${hx + 5.4} ${hy + 13.4}`, OL, 1.5) + line(`M${hx - 3} ${hy + 11.8} L${hx - 3} ${hy + 15} M${hx} ${hy + 11.6} L${hx} ${hy + 15} M${hx + 3} ${hy + 11.8} L${hx + 3} ${hy + 15}`, SK[2], .9);
  const head = `<g transform="rotate(${tilt} ${hx} ${hy + 20})"><g>${an ? `<animateTransform attributeName="transform" type="translate" ${spl('0 0;0 1.2;0 0', 3.6)}/>` : ''}`
    + P(hoodOut, `url(#${id}m)`, 2.4) + shade(`M${hx + 14} ${hy - 30} Q${hx + 26} ${hy - 32} ${hx + 34} ${hy - 42} Q${hx + 33} ${hy - 22} ${hx + 27} ${hy - 8} Q${hx + 25} ${hy + 14} ${hx + 25} ${hy + 30} L${hx + 17} ${hy + 28} Q${hx + 22} ${hy} ${hx + 14} ${hy - 30}Z`, MN[2], .5)
    + `<path d="${opening}Z" fill="#120a16"/>`
    /* Gesicht */
    + P(`M${hx - 11} ${hy - 11} Q${hx} ${hy - 16} ${hx + 11} ${hy - 11} L${hx + 10.4} ${hy + 6} Q${hx + 7.4} ${hy + 19} ${hx} ${hy + 21} Q${hx - 7.4} ${hy + 19} ${hx - 10.4} ${hy + 6}Z`, `url(#${id}k)`, 2)
    + shade(`M${hx - 10} ${hy + 3} Q${hx - 6} ${hy + 7} ${hx - 7} ${hy + 13} Q${hx - 10} ${hy + 9} ${hx - 10} ${hy + 3}Z`, SK[2], .55) + shade(`M${hx + 10} ${hy + 3} Q${hx + 6} ${hy + 7} ${hx + 7} ${hy + 13} Q${hx + 10} ${hy + 9} ${hx + 10} ${hy + 3}Z`, SK[2], .55)
    + E(hx - 5.5, hy - 2, 4.4, 3.4, SK[2], 0) + E(hx + 5.5, hy - 2, 4.4, 3.4, SK[2], 0) + eyes
    + line(`M${hx - 10.4} ${hy - 6.6} L${hx - 2} ${hy - 4} M${hx + 10.4} ${hy - 6.6} L${hx + 2} ${hy - 4}`, '#3a2c38', 2.2)
    + P(`M${hx} ${hy - 3} L${hx - 2.6} ${hy + 7} Q${hx} ${hy + 9} ${hx + 2.6} ${hy + 7}Z`, SK[1], 1.2) + mouth
    + (hurt ? line(`M${hx + 7} ${hy + 4} L${hx + 9} ${hy + 10}`, '#9a3040', 1.1) : '')
    /* Haarsträhnen + Schatten unter der Kapuze */
    + line(`M${hx - 11} ${hy - 9} Q${hx - 16} ${hy - 2} ${hx - 14} ${hy + 12} M${hx - 9} ${hy - 12} Q${hx - 14} ${hy - 6} ${hx - 13} ${hy + 4} M${hx + 11} ${hy - 9} Q${hx + 16} ${hy - 2} ${hx + 14} ${hy + 12}`, '#dcd8e4', 1.5)
    + shade(`M${hx - 11} ${hy - 11} Q${hx} ${hy - 16} ${hx + 11} ${hy - 11} L${hx + 11} ${hy - 5} Q${hx} ${hy - 10} ${hx - 11} ${hy - 5}Z`, '#120a16', .5)
    /* Kapuzenrand mit Messingsaum */
    + `<path d="${opening}" stroke="${OL}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="${opening}" stroke="${MN[0]}" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="${opening}" stroke="${BRS[1]}" stroke-width="1" fill="none" opacity=".85"/>`
    + (hurt ? line(`M${hx + 20} ${hy - 20} L${hx + 15} ${hy - 13} L${hx + 21} ${hy - 9}`, MN[2], 1.4) : '')
    + hl(`M${hx - 14} ${hy - 18} Q${hx - 6} ${hy - 29} ${hx + 6} ${hy - 29}`, .16) + '</g></g>';
  /* Läutehammer (vorderer Arm): Holzstiel, Eisentrommel mit Messingbändern */
  const ham = (x, y, ang) => `<g transform="translate(${x} ${y}) rotate(${ang})">`
    + `<path d="M0 10 L0 -46" stroke="${OL}" stroke-width="8" stroke-linecap="round"/><path d="M0 10 L0 -46" stroke="url(#${id}w)" stroke-width="4.6" stroke-linecap="round"/>`
    + C(0, 12, 3.2, BRS[1], 1.3) + P('M-3.2 -3 L3.2 -3 L3.2 7 L-3.2 7Z', '#3a2418', 1.1) + line('M-3.2 -1 L3.2 1 M-3.2 2.4 L3.2 4.4', '#6a4a30', .9)
    + P('M-17 -63 L17 -63 Q20.4 -54 17 -45 L-17 -45 Q-20.4 -54 -17 -63Z', `url(#${id}i)`, 2.2)
    + E(-18.4, -54, 3, 9.4, IR[0], 1.8) + E(18.4, -54, 3, 9.4, IR[1], 1.8)
    + P('M-12.6 -63.6 L-8.6 -63.6 L-8.6 -44.4 L-12.6 -44.4Z', `url(#${id}b)`, 1.2) + P('M8.6 -63.6 L12.6 -63.6 L12.6 -44.4 L8.6 -44.4Z', `url(#${id}b)`, 1.2)
    + P('M-4.4 -46.4 L4.4 -46.4 L3.6 -42 L-3.6 -42Z', `url(#${id}b)`, 1.1)
    + P('M-1.6 -59 Q-2.6 -55 -4 -51 L4 -51 Q2.6 -55 1.6 -59Z', BRS[1], .9)
    + hl('M-15 -60 L-1 -60', .2, 1) + '</g>';
  /* vorderer Arm mit weitem Ärmel */
  const fSh = [64, 88], fEl = sil ? [56, 120] : sw ? [46, 84] : [50, 116], fHd = sil ? [54, 150] : sw ? [56, 62] : [54, 104];
  const dx = fHd[0] - fEl[0], dy = fHd[1] - fEl[1], L0 = Math.hypot(dx, dy), ux = dx / L0, uy = dy / L0, px = -uy, py = ux;
  const q = (f, w) => [n(fEl[0] + dx * f + px * w), n(fEl[1] + dy * f + py * w)], [a1, a2, a3, a4] = [q(.35, 5), q(.8, 10), q(.8, -10), q(.35, -5)];
  const cuff = P(`M${a1} L${a2} Q${q(.86, 0)} ${a3} L${a4}Z`, `url(#${id}cd)`, 1.8) + line(`M${a2} Q${q(.86, 0)} ${a3}`, BRS[1], 1.2, .85);
  const frontArm = limb(`M${fSh[0]} ${fSh[1]} L${fEl[0]} ${fEl[1]} L${n(fEl[0] + dx * .5)} ${n(fEl[1] + dy * .5)}`, 9, `url(#${id}cd)`) + line(`M${fSh[0] - 2} ${fSh[1] + 2} L${fEl[0] - 2} ${fEl[1]}`, CL[0], 1.2, .5) + cuff;
  const hammer = sil ? ham(fHd[0], fHd[1] + 4, 168) : ham(fHd[0], fHd[1] + 3, sw ? 12 : -24);
  const fist = C(fHd[0], fHd[1], 5, SK[1], 1.5) + line(`M${fHd[0] - 4} ${fHd[1] - 1.4} L${fHd[0] + 4} ${fHd[1] - 1.4} M${fHd[0] - 4} ${fHd[1] + 1.6} L${fHd[0] + 4} ${fHd[1] + 1.6}`, SK[2], .8);
  const body = `<g transform="rotate(${G.lean} 86 206)">${pv('back', bSh[0], bSh[1], staff + backArm + lantern)}${robe}${stole}${belt}${mantle}${pv('head', 82, 78, head)}${pv('arm', fSh[0], fSh[1], frontArm + hammer + fist)}</g>`;
  return svg(180, 230, d + shadow(88, 212, 50, 6) + boots + body + anc('lantern', G.l[0], G.l[1]) + anc('club', 30, 40), '0 0 172 220');
};
EBA_STATES.bellwarden = [['Normal', {}], ['holt aus (swing)', {swing:1}], ['Glocke läutet', {call:1}], ['unter 50 %', {hurt:1}], ['Silenced (Glocke zerstört)', {silenced:1}], ['Silenced, unter 50 %', {silenced:1, hurt:1}]];

/* ================================================================ The Bell (Ziel, greift nicht an), 160x210, Boden y=204 */
const BZ = ['#ffe89a', '#e0a440', '#8a5418'], WD = ['#8a6a4a', '#5a4030', '#2e2018'];
const bellBody = (id, crack, hard) => { const x = 80;
  return P(`M${x - 18} 52 Q${x - 34} 52 ${x - 36} 84 Q${x - 38} 124 ${x - 52} 144 L${x + 52} 144 Q${x + 38} 124 ${x + 36} 84 Q${x + 34} 52 ${x + 18} 52Z`, `url(#${id}bz)`, 2.6)
    + shade(`M${x + 18} 52 Q${x + 34} 52 ${x + 36} 84 Q${x + 38} 124 ${x + 52} 144 L${x + 36} 144 Q${x + 26} 120 ${x + 26} 84 Q${x + 26} 60 ${x + 14} 54Z`, BZ[2], .35)
    + P(`M${x - 55} 144 Q${x} 154 ${x + 55} 144 L${x + 54} 152 Q${x} 163 ${x - 54} 152Z`, `url(#${id}rim)`, 2.2)
    + line(`M${x - 35} 72 Q${x} 78 ${x + 35} 72 M${x - 36} 78 Q${x} 84 ${x + 36} 78`, BZ[2], 1.6, .9)
    + line(`M${x - 44} 134 Q${x} 142 ${x + 44} 134`, BZ[2], 1.6, .9)
    /* Relief: Totenkopf mit Halbmond (Friedhofsglocke) */
    + P(`M${x - 9} 100 Q${x - 10} 88 ${x} 87 Q${x + 10} 88 ${x + 9} 100 Q${x + 7} 106 ${x + 4} 106 L${x + 4} 110 L${x - 4} 110 L${x - 4} 106 Q${x - 7} 106 ${x - 9} 100Z`, BZ[1], 1.6)
    + E(x - 4, 97, 2.6, 3, BZ[2], 1) + E(x + 4, 97, 2.6, 3, BZ[2], 1) + P(`M${x} 101 L${x - 1.4} 104 L${x + 1.4} 104Z`, BZ[2], .8)
    + `<path d="M${x - 22} 118 A10 10 0 1 0 ${x - 14} 104 A8 8 0 1 1 ${x - 22} 118Z" fill="${BZ[1]}" stroke="${OL}" stroke-width="1.3"/>`
    + spark4(x + 20, 112, 4, BZ[1]).replace('/>', ` stroke="${OL}" stroke-width="1"/>`)
    + hl(`M${x - 26} 62 Q${x - 30} 90 ${x - 34} 120`, .3, 1.3)
    + (crack >= 1 ? line(`M${x + 14} 144 L${x + 10} 130 L${x + 16} 122 L${x + 10} 110`, OL, 2) + line(`M${x + 10} 130 L${x + 4} 126`, OL, 1.2) : '')
    + (crack >= 2 ? line(`M${x - 30} 146 L${x - 26} 128 L${x - 32} 116 L${x - 26} 98 L${x - 30} 84`, OL, 2.2) + line(`M${x - 26} 128 L${x - 18} 124 M${x - 32} 116 L${x - 38} 112`, OL, 1.3)
      + P(`M${x + 30} 145 L${x + 36} 138 L${x + 42} 146Z`, '#1a1014', 1.4) : '')
    + (hard ? `<path d="M${x - 46} 146 Q${x} 152 ${x + 46} 146" stroke="#ff4a6a" stroke-width="2" fill="none" opacity=".75"/>` : ''); };
const bellClapper = (id, sw) => `<g transform="rotate(${n(-sw * .5)} 80 60)"><path d="M80 60 L80 150" stroke="${OL}" stroke-width="5"/><path d="M80 60 L80 150" stroke="${IR[1]}" stroke-width="2.4"/>${E(80, 154, 8, 9, `url(#${id}cl)`, 2)}</g>`;
EBA_ART.thebell = (st = {}) => { const id = uid('tb', st), sw = st.swing || 0, crack = st.crack || (st.cracked ? 1 : 0);
  const d = defs(lg(id + 'bz', BZ[0], BZ[1], false, BZ[2]) + lg(id + 'rim', BZ[1], BZ[2]) + lg(id + 'w', WD[0], WD[1], false, WD[2]) + lg(id + 'cl', IR[0], IR[2]) + glowG(id + 'gw', '#ffd86a', .45));
  if(st.bellOnly) return svg(160, 210, d + `<g>${bellClapper(id, 0)}${bellBody(id, Math.max(crack, 2), st.hard)}</g>`, '0 0 160 210');
  const post = x => P(`M${x - 6} 30 L${x + 6} 30 L${x + 7} 202 L${x - 7} 202Z`, `url(#${id}w)`, 2.2) + line(`M${x - 2} 40 L${x - 2} 70 M${x + 2} 110 L${x + 2} 150`, WD[2], 1, .7);
  const frame = shadow(80, 204, 70, 6) + post(20) + post(140)
    + P('M4 22 L156 22 L156 36 L4 36Z', `url(#${id}w)`, 2.4) + line('M20 30 L40 30 M100 28 L130 28', WD[2], 1, .7)
    + P('M27 60 L50 36 L56 36 L31 66Z', `url(#${id}w)`, 1.8) + P('M133 60 L110 36 L104 36 L129 66Z', `url(#${id}w)`, 1.8)
    + P('M8 196 L32 196 L34 204 L6 204Z', WD[1], 1.8) + P('M128 196 L152 196 L154 204 L126 204Z', WD[1], 1.8)
    + [12, 148].map(x => C(x, 29, 2, IR[0], 1)).join('');
  const yokeBroken = P('M66 36 L76 36 L72 48 L68 44 L64 50Z', `url(#${id}w)`, 1.8) + P('M84 36 L96 36 L95 46 L90 42 L86 48Z', `url(#${id}w)`, 1.8) + line('M70 50 L68 58 M92 48 L94 56', WD[2], 1.4);
  if(st.broken) return svg(160, 210, d + frame + yokeBroken + P('M70 196 L90 196 L92 204 L68 204Z', '#3a2a20', 1.4), '0 0 160 210');
  const rope = `<path d="M118 36 Q122 110 116 196" stroke="${OL}" stroke-width="5" fill="none"/><path d="M118 36 Q122 110 116 196" stroke="#c8a878" stroke-width="2.6" fill="none" stroke-dasharray="3 2"/>`
    + E(116, 198, 10, 4, '#b8946a', 1.6);
  const swingA = st.ring && st.anim !== 0 ? `<animateTransform attributeName="transform" type="rotate" dur="1.5s" fill="freeze" values="0 80 40;12 80 40;-10 80 40;7 80 40;-5 80 40;3 80 40;-1.5 80 40;0 80 40" keyTimes="0;.1;.26;.42;.58;.74;.88;1" calcMode="spline" keySplines="${Array(7).fill('.4 0 .6 1').join(';')}"/>` : '';
  const bell = `<g class="sbBell" transform="rotate(${n(sw)} 80 40)">${swingA}` + P('M62 36 L98 36 L94 46 L66 46Z', `url(#${id}w)`, 2) + P('M74 44 L86 44 L86 54 L74 54Z', IR[1], 1.6)
    + bellClapper(id, sw) + bellBody(id, crack, st.hard) + '</g>';
  const waves = st.ring ? [0, 1, 2].map(i => `<path d="M${n(18 - i * 12)} ${70 + i * 4} q${-10 - i * 3} 30 0 ${60 - i * 8} M${n(142 + i * 12)} ${70 + i * 4} q${10 + i * 3} 30 0 ${60 - i * 8}" stroke="#ffd86a" stroke-width="${3 - i * .6}" fill="none" stroke-linecap="round" opacity="${(.9 - i * .25).toFixed(2)}">${st.anim !== 0 ? `<animate attributeName="opacity" values="0;${(.9 - i * .25).toFixed(2)};0" dur=".75s" begin="${(i * .12).toFixed(2)}s" repeatCount="2"/>` : ''}</path>`).join('') : '';
  return svg(160, 210, d + frame + rope + bell + waves + anc('bell', 80, 100), '0 0 160 210');
};
EBA_STATES.thebell = [['Glocke', {}], ['läutet', {swing:12, ring:1, anim:0}], ['angeschlagen (cracked)', {cracked:1}], ['fast zerbrochen', {crack:2}], ['zerstört (Gestell)', {broken:1}]];

/* ================================================================ Restless Dead (Diener), 112x150, Boden y=142 */
const RD = ['#b8d0b8', '#7a9a86', '#3e5a4e'], SH_ = ['#f0ecdc', '#c8c0a8', '#8a826c'];
EBA_ART.restlessdead = (st = {}) => { const id = uid('rd', st), rise = st.rise == null ? 1 : Math.max(0, Math.min(1, st.rise));
  const d = defs(lg(id + 's', RD[0], RD[1], false, RD[2]) + lg(id + 'h', SH_[0], SH_[1], false, SH_[2]) + glowG(id + 'eg', '#9affe8', .85) + lg(id + 'dt', '#6a4a32', '#2a1a10')
    + `<clipPath id="${id}cp"><rect x="-20" y="-40" width="160" height="${n(182 - (rise < 1 ? 6 : 0))}"/></clipPath>`);
  const dy = n((1 - rise) * 128);
  /* Leichentuch-Koerper, gebeugt nach links */
  const body = P('M40 70 Q56 60 74 66 Q84 96 86 138 L36 138 Q34 100 40 70Z', `url(#${id}h)`, 2.2)
    + line('M44 82 Q60 78 80 86 M40 100 Q60 94 84 104 M38 118 Q58 112 86 122', SH_[2], 1.4, .8) + shade('M74 66 Q84 96 86 138 L76 138 Q74 100 70 68Z', SH_[2], .4)
    + P('M36 138 L40 130 L46 138 L52 128 L58 138 L64 130 L70 138 L76 128 L86 138Z', SH_[1], 1.4)
    + C(52, 92, 2.4, '#5a4030', 0, ' opacity=".6"') + C(70, 112, 3, '#5a4030', 0, ' opacity=".5"');
  const backArm = limb('M72 72 Q84 86 80 100', 5, `url(#${id}s)`) + line('M78 100 L80 106 M81 100 L84 105 M76 101 L76 107', RD[2], 1.8);
  /* Kopf: eingefallen, Kapuze aus Leichentuch, Nase mittig zwischen den Augen */
  const head = P('M36 56 Q34 30 54 28 Q72 30 72 52 Q70 64 54 68 Q40 66 36 56Z', `url(#${id}h)`, 2.2)
    + P('M42 54 Q40 38 54 37 Q66 38 66 52 Q64 62 54 64 Q44 62 42 54Z', `url(#${id}s)`, 1.8)
    + E(49, 48, 4, 3.6, RD[2], 1) + E(59, 48, 4, 3.6, RD[2], 1) + glow(49, 48, 7, id + 'eg') + glow(59, 48, 7, id + 'eg') + C(48.4, 48, 1.7, '#d8fff4', 0) + C(58.4, 48, 1.7, '#d8fff4', 0)
    + P('M54 48 L52 54 L56 54Z', RD[2], .9)
    + P('M47 57 Q54 55 61 57 L60 62 Q54 64 48 62Z', '#1a1410', 1.3) + line('M50 57 L50 60 M53 56.6 L53 59 M57 56.6 L57 60', '#e8e0c8', 1.2)
    + line('M44 42 L52 45 M64 42 L56 45', RD[2], 1.6) + hl('M40 44 Q42 34 50 31', .22);
  /* vorderer Arm greift nach vorn (links), Knochenfinger */
  const frontArm = limb('M44 74 Q30 84 18 82', 5.4, `url(#${id}s)`) + P('M40 72 Q32 84 30 90 L40 92 Q44 82 48 76Z', `url(#${id}h)`, 1.4)
    + line('M18 82 L9 77 M18 82 L8 82 M18 83 L10 88 M19 80 L14 73', RD[2], 3.6) + line('M18 82 L9 77 M18 82 L8 82 M18 83 L10 88 M19 80 L14 73', RD[0], 1.6);
  const fig = `<g transform="translate(0 ${dy})">${pv('back', 72, 72, backArm)}${body}${pv('head', 54, 66, head)}${pv('arm', 44, 74, frontArm)}</g>`;
  /* Grab: Erdhuegel davor, aufgebrochene Kruste, Grabkreuz dahinter */
  const cross = P('M90 142 L90 92 L84 92 L84 84 L90 84 L90 76 L98 76 L98 84 L104 84 L104 92 L98 92 L98 142Z', `url(#${id}dt)`, 1.8);
  const k = Math.min(1, rise * 3), mound = P(`M10 144 Q16 ${n(132 - k * 4)} 30 ${n(134 - k * 6)} Q44 ${n(128 - k * 4)} 58 ${n(132 - k * 6)} Q74 ${n(128 - k * 4)} 86 ${n(134 - k * 4)} Q98 136 102 144Z`, `url(#${id}dt)`, 2)
    + [[22, 132, 4], [40, 128, 3], [66, 128, 3.4], [84, 132, 3]].map(([x, y, r]) => P(`M${x - r} ${y + 2} L${x} ${y - r} L${x + r} ${y + 1}Z`, '#7a5a3a', 1.1)).join('')
    + (rise < 1 ? line('M30 136 L36 130 L42 134 M60 134 L66 128 L72 132', '#140c06', 1.4) : '');
  return svg(112, 150, d + shadow(56, 144, 44, 5) + cross + `<g clip-path="url(#${id}cp)">${fig}</g>` + mound, '0 0 112 150');
};
EBA_STATES.restlessdead = [['Restless Dead', {}], ['steigt auf 0.3', {rise:.3}], ['steigt auf 0.7', {rise:.7}]];

/* ================================================================ Statussymbole (viewBox 0 0 40 40, 18 px wie CONDUCTOR_FX.timetable) */
const K = '#0a0614';
const sbell = (body, lip, x = 20, y = 7, w = 22) => `<path d="M${x - 4} ${y} Q${x - 9} ${y} ${x - 9.5} ${y + 9} Q${x - 10} ${y + 17} ${x - w / 2 - 1} ${y + 20} L${x + w / 2 + 1} ${y + 20} Q${x + 10} ${y + 17} ${x + 9.5} ${y + 9} Q${x + 9} ${y} ${x + 4} ${y}Z" fill="${body}" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/>`
  + `<path d="M${x - w / 2 - 2} ${y + 20} H${x + w / 2 + 2} V${y + 24} H${x - w / 2 - 2}Z" fill="${lip}" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/><path d="M${x} ${y - 4} V${y}" stroke="${K}" stroke-width="3"/>`
  + `<path d="M${x - 6} ${y + 4} Q${x - 7} ${y + 10} ${x - 8} ${y + 15}" stroke="#fff" stroke-width="1.2" fill="none" opacity=".4" stroke-linecap="round"/>`;
const icons = {
  /* Toll k = Runden bis zum Laeuten (3/2 ruhig, 1 gluehend, 0 = laeutet jetzt) */
  toll:k => { const hot = k <= 1, now = k === 0, body = now ? '#ff6a3a' : hot ? '#ffb030' : '#e8b040', lip = now ? '#a8281a' : '#a8701c';
    return `<svg width="18" height="18" viewBox="0 0 40 40">${hot ? `<circle cx="20" cy="20" r="17" fill="${now ? '#ff4a3a' : '#ffb030'}" opacity=".28"/>` : ''}${sbell(body, lip)}`
      + `<circle cx="20" cy="34" r="3.4" fill="#5a5e6a" stroke="${K}" stroke-width="1.8"/>`
      + (hot ? `<path d="M5 12 Q2 18 5 24 M35 12 Q38 18 35 24" stroke="${now ? '#ffe0c0' : '#ffe8a0'}" stroke-width="2.6" fill="none" stroke-linecap="round"/>` : '')
      + (now ? `<path d="M1.5 9 Q-2 18 1.5 27 M38.5 9 Q42 18 38.5 27" stroke="#ffe0c0" stroke-width="2.2" fill="none" stroke-linecap="round"/>` : '') + '</svg>'; },
  /* Silenced (Warden nach Zerstoerung der Glocke): Glocke grau, Kloeppel weg, Schalldaempfer-Strich */
  silenced:() => `<svg width="18" height="18" viewBox="0 0 40 40"><circle cx="20" cy="20" r="17.5" fill="#2a2438" stroke="#9a7ae0" stroke-width="2.6"/>${sbell('#9a96a8', '#5a566a', 20, 8, 20)}`
    + `<path d="M8 32 L32 8" stroke="${K}" stroke-width="6" stroke-linecap="round"/><path d="M8 32 L32 8" stroke="#c8a8ff" stroke-width="3" stroke-linecap="round"/></svg>`,
  /* Hard-Passiv des Bell Warden (HARD_ICON-Stil, 16 px): Totenglocke mit Schaedel-Relief, roter Schall */
  hard:() => `<svg width="16" height="16" viewBox="0 0 40 40"><path d="M3 10 Q0 17 3 24 M37 10 Q40 17 37 24" stroke="#ff4a5a" stroke-width="2.6" fill="none" stroke-linecap="round"/>${sbell('#8a5ac8', '#4a2a7a', 20, 6, 24)}`
    + `<path d="M15.5 17 Q15 11 20 11 Q25 11 24.5 17 Q24 20 22.5 20 V22 H17.5 V20 Q16 20 15.5 17Z" fill="#f0e8d8" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/><circle cx="18.2" cy="16" r="1.4" fill="#c81a2a"/><circle cx="21.8" cy="16" r="1.4" fill="#c81a2a"/>`
    + `<circle cx="20" cy="34" r="3.6" fill="#c81a2a" stroke="${K}" stroke-width="1.8"/></svg>`
};

/* Vertrag: Status 16x18 (viewBox 0 0 40 46, Bild um 3 nach unten), Hard-Passiv 16x16 (viewBox 0 0 40 40) */
const s46 = v => v.replace('width="18" height="18" viewBox="0 0 40 40">', 'width="16" height="18" viewBox="0 0 40 46"><g transform="translate(0 3)">').replace(/<\/svg>$/, '</g></svg>');
const status = {toll:s46(icons.toll(3)), tollIntent:s46(icons.toll(0)), tollSoon:s46(icons.toll(1)), bwSilenced:s46(icons.silenced()), hpFuneralToll:icons.hard()};

/* ================================================================ Klaenge (WebAudio ueber den Sfx-Bus, Pegel wie citSfx/p3Sfx) */
function sfx(kind){
  let A = null; try { A = citAud(); } catch(x){} if(!A) return; const c = A.ctx, t = c.currentTime + .01, out = A.g.sfx;
  const noise = (dur, type, f, q, pk, a, dec, at = 0) => { const nn = citNoise(c, t + at, dur), x = c.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q || 1; const g = citEnv(c, t + at, a, pk, dec); nn.connect(x); x.connect(g); g.connect(out); };
  const tone = (f, dur, type, pk, at = 0, f2) => { const os = c.createOscillator(); os.type = type; os.frequency.setValueAtTime(f, t + at); if(f2) os.frequency.exponentialRampToValueAtTime(f2, t + at + dur); const g = citEnv(c, t + at, .004, pk, dur); os.connect(g); g.connect(out); if(A.g.sfxRev) g.connect(A.g.sfxRev); os.start(t + at); os.stop(t + at + dur + .1); };
  switch(kind){
    /* tiefe Friedhofsglocke: Grundton G2 mit glockentypischen (unharmonischen) Teiltoenen, obere Teiltoene leise, langer Ausklang */
    case 'bellToll': for(const [r, a, d] of [[.5, .9, 3.2], [1, 1, 2.8], [1.19, .45, 2.2], [1.5, .3, 1.8], [2, .22, 1.5], [2.52, .1, 1.1], [3.01, .06, .9]]) tone(98 * r, d, 'sine', .2 * a);
      noise(.18, 'bandpass', 700, 1.4, .14, .002, .16); tone(55, .5, 'sine', .25, 0, 42); break;
    /* Glocke reisst: dumpfer Schlag, Scheppern (gedaempft), Knacken */
    case 'bellCrack': tone(92, .9, 'sine', .22, 0, 80); tone(133, .7, 'triangle', .08, 0, 118); noise(.25, 'bandpass', 1400, 2.5, .2, .001, .22); noise(.12, 'bandpass', 2600, 3, .1, .001, .1, .12); break;
    /* Glocke schlaegt auf: tiefer Aufprall, verstimmter Nachklang, Holz bricht */
    case 'bellFall': tone(62, .5, 'sine', .38, 0, 34); noise(.45, 'lowpass', 700, .8, .32, .002, .42); tone(147, 1.4, 'sine', .1, .02, 139); tone(174, 1.2, 'sine', .07, .02, 168); noise(.2, 'bandpass', 1100, 3, .14, .002, .18, .08); break;
    /* Kloeppelschlag: Eisen trifft, kurzer tiefer Glockenhauch */
    case 'clapper': tone(110, .4, 'sine', .22, 0, 92); tone(220, .35, 'triangle', .05, .01, 200); noise(.12, 'bandpass', 1200, 2, .16, .001, .1); break;
    /* Waechter stirbt: absteigendes Stoehnen (gefiltert), Laterne klirrt leise, dumpfer Fall */
    case 'wardenDie': { const os = c.createOscillator(), f = c.createBiquadFilter(), g = citEnv(c, t, .08, .1, 1.1); os.type = 'sawtooth'; os.frequency.setValueAtTime(180, t); os.frequency.exponentialRampToValueAtTime(70, t + 1.1); f.type = 'lowpass'; f.frequency.value = 520; os.connect(f); f.connect(g); g.connect(out); os.start(t); os.stop(t + 1.3); }
      tone(660, .35, 'triangle', .04, .45, 620); noise(.08, 'bandpass', 2200, 3, .06, .001, .07, .45); tone(70, .4, 'sine', .3, .7, 40); noise(.3, 'lowpass', 600, .8, .22, .002, .28, .7); break;
    /* Untoter steigt auf: Erde bricht (tiefes Rumpeln, Kruemel) */
    case 'deadRise': tone(48, .9, 'sine', .3, 0, 36); noise(.9, 'lowpass', 420, .8, .26, .1, .8); for(let i = 0; i < 5; i++) noise(.05, 'bandpass', 900 + i * 120, 3, .1, .001, .05, .15 + i * .12); break;
    /* Untoter zerfaellt: Knochen klappern leise, Erde rieselt */
    case 'deadDie': for(let i = 0; i < 4; i++) noise(.04, 'bandpass', 1300 + i * 140, 4, .12, .001, .04, i * .07); noise(.6, 'lowpass', 600, .7, .18, .05, .55, .2); tone(60, .4, 'sine', .2, .2, 40); break;
    /* Block zerspringt (Klangwelle): gedaempftes Glas, kein hoher Ton */
    case 'blockShatter': noise(.18, 'bandpass', 1800, 2, .14, .001, .16); noise(.12, 'bandpass', 1100, 3, .1, .001, .1, .04); tone(240, .2, 'triangle', .05, 0, 170); break;
  }
}

/* ================================================================ Laufzeit-Animationen (nur Anzeige, Koop-sicher) */
const spd = () => Math.max(1, +((typeof OPT !== 'undefined' && OPT.speed) || 1));
const gfxOn = () => { try { return !PREVIEW && !(typeof FASTFWD !== 'undefined' && FASTFWD) && !(typeof gxOff === 'function' && gxOff()); } catch(x){ return false; } };
const LIB = () => window.EATK_LIB;
const sprite = u => u && u.el && u.el.querySelector('.sprite > svg');
const isWarden = u => !!u && (u.elk === 'bellwarden' || u.key === 'b_bellwarden');
const isBell = u => !!u && (u.elk === 'thebell' || u.key === 'b_thebell');
const isDead = u => !!u && (u.key === 'b_restlessdead' || u.elk === 'restlessdead');
const TMP = new WeakMap();   // Diener -> kurzzeitiger Zustand {rise}, nur Anzeige
/* Nur der Diener bekommt hier seine Signatur (Warden/Glocke zeichnet ev_0812.js: bwApply); Signatur 'restlessdead…' -> EATK.restlessdead */
function applyDead(u, force){
  if(!u || !u.el || u.hero || (typeof PREVIEW !== 'undefined' && PREVIEW)) return; const sp = u.el.querySelector('.sprite'); if(!sp) return;
  const tmp = TMP.get(u), st = tmp && tmp.rise != null ? {rise:tmp.rise} : {}, cur = sp.querySelector(':scope > svg'), sig = 'restlessdead' + JSON.stringify(st);
  if(cur && cur.dataset.eaSig === sig && !force) return;
  const t = document.createElement('div'); t.innerHTML = EBA_ART.restlessdead(st); const nu = t.firstElementChild; if(!nu) return;
  nu.dataset.eaSig = sig; if(cur){ nu.style.cssText = cur.style.cssText; cur.replaceWith(nu); } else sp.prepend(nu); }
const tween = (ms, fn) => new Promise(res => { const d = ms / spd(), t0 = performance.now(); const step = () => { const p = Math.min(1, (performance.now() - t0) / d); try { fn(p); } catch(x){} if(p < 1) requestAnimationFrame(step); else res(); }; step(); });
const wait = ms => new Promise(r => setTimeout(r, ms / spd()));
const ease = x => x * x * (3 - 2 * x);
/* Klon eines Sprite-Bilds als feste Ebene (Tod: das Original blendet das Spiel aus) */
function ghost(u, str){ const s = sprite(u); if(!s) return null; const r = s.getBoundingClientRect(); const d = document.createElement('div');
  d.style.cssText = `position:fixed;left:${r.x}px;top:${r.y}px;width:${r.width}px;height:${r.height}px;z-index:9990;pointer-events:none;transform-origin:50% 96%`;
  d.innerHTML = str; const g = d.firstElementChild; if(g){ g.setAttribute('width', r.width); g.setAttribute('height', r.height); g.style.cssText = 'width:100%;height:100%;overflow:visible'; }
  document.body.appendChild(d); s.style.opacity = '0'; return d; }

/* Klangwellen der Glocke ueber das Feld, Block zerspringt beim Eintreffen der Welle */
const waveSvg = (p, x, y, R) => { let o = ''; for(let i = 0; i < 3; i++){ const q = Math.max(0, Math.min(1, (p - i * .14) / .7)); if(q <= 0 || q >= 1) continue; const r = 30 + q * R, op = (1 - q) * .9;
    o += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * .62)}" fill="none" stroke="${K}" stroke-width="${n(7 - i)}" opacity="${n(op * .55)}"/><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * .62)}" fill="none" stroke="#ffd86a" stroke-width="${n(4 - i)}" opacity="${n(op)}"/>`
      + `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r * .96)}" ry="${n(r * .58)}" fill="none" stroke="#fff4c8" stroke-width="1" opacity="${n(op * .5)}"/>`; }
  return o; };
/* Block-Schale des Helden zerspringt (Sechseck-Splitter wie die Block-Schale des Spiels, blau) */
function shatter(h){ const L = LIB(); if(!L || !gfxOn()) return; const b = L.box(h); if(!b) return; const x = b.cx, y = b.y + b.h * .5, R = Math.max(30, b.w * .5);
  L.fx(560, p => { const k = ease(Math.min(1, p / .9)), op = 1 - Math.max(0, (p - .5) / .5); let o = '';
    for(let i = 0; i < 6; i++){ const a = (i / 6) * Math.PI * 2 - Math.PI / 2, a2 = a + Math.PI / 3, dx = Math.cos(a + Math.PI / 6) * k * 26, dy = Math.sin(a + Math.PI / 6) * k * 20 + k * k * 30;
      o += `<path d="M${n(x + dx)} ${n(y + dy)} L${n(x + dx + Math.cos(a) * R)} ${n(y + dy + Math.sin(a) * R * 1.1)} L${n(x + dx + Math.cos(a2) * R)} ${n(y + dy + Math.sin(a2) * R * 1.1)}Z" fill="#5aa8ff" fill-opacity=".28" stroke="#9ad0ff" stroke-width="2.4" opacity="${n(op)}" transform="rotate(${n(k * (i % 2 ? 24 : -24))} ${n(x + dx)} ${n(y + dy)})"/>`; }
    return o + (p < .25 ? `<circle cx="${n(x)}" cy="${n(y)}" r="${n(R * (.6 + p * 2))}" fill="#c8e4ff" opacity="${n(.35 * (1 - p * 4))}"/>` : ''); });
  L.burst(x, y, {n:10, cols:['#5aa8ff', '#9ad0ff', '#e8f4ff'], shape:'shard', spd:70, size:4, grav:90, life:520});
  sfx('blockShatter'); }
/* Laeuten (Vertrag): Zeichner fuer EATK_LIB.fx, p 0..1 ueber 1,5 s, Mittelpunkt der Glocke. Die Glocke selbst schwingt im Bild ({ring:1}, SMIL).
   Die Wellen laufen ueber das ganze Feld (Radius bis 1100 px); Ton: AUDIO.sfx('toll') wird im Glockenkampf auf den tiefen Glockenklang umgeleitet. */
const tollDraw = (p, cx, cy) => waveSvg(p, cx, cy, 1100);
/* Diener steigt aus dem Grab (sp = Sprite muss schon im DOM sein) */
async function rise(u){ if(!u || !u.el) return; if(!gfxOn()){ TMP.delete(u); applyDead(u, 1); return; }
  const L = LIB(); TMP.set(u, {rise:0}); applyDead(u, 1); sfx('deadRise');
  const s0 = sprite(u), b = s0 && s0.getBoundingClientRect();
  if(L && b){ L.burst(b.x + b.width * .5, b.y + b.height * .88, {n:14, cols:['#6a4a32', '#4a3020', '#8a6a4a'], shape:'chip', spd:60, size:4, grav:160, dir:-90, spread:140, life:700});
    try { L.shake(2, 300); } catch(x){} }
  await tween(950, p => { TMP.set(u, {rise:Math.round(ease(p) * 20) / 20}); applyDead(u); });
  TMP.delete(u); applyDead(u, 1); }
/* Tod des Dieners: sinkt zurueck ins Grab, Erde rieselt */
function dieDead(u){ sfx('deadDie'); if(!gfxOn()) return; const s = sprite(u); if(!s) return; const r = s.getBoundingClientRect();
  const d = ghost(u, EBA_ART.restlessdead({})); if(!d) return; const sv = d.firstElementChild; const L = LIB();
  if(L) L.burst(r.x + r.width * .5, r.y + r.height * .85, {n:10, cols:['#6a4a32', '#e8e4d8', '#8a6a4a'], shape:['chip', 'grain'], spd:44, size:3.4, grav:120, dir:-90, spread:120, life:600});
  tween(800, p => { const k = ease(p); const t = document.createElement('div'); t.innerHTML = EBA_ART.restlessdead({rise:1 - k}); const nu = t.firstElementChild; nu.setAttribute('width', r.width); nu.setAttribute('height', r.height); nu.style.cssText = 'width:100%;height:100%;overflow:visible'; d.replaceChildren(nu); d.style.opacity = String(p > .75 ? 1 - (p - .75) / .25 : 1); }).then(() => d.remove()); }
/* Tod des Waechters: Laterne faellt und rollt, Flamme erlischt, Figur kippt nach hinten und loest sich in indigoblauen Rauch auf */
function dieWarden(u){ sfx('wardenDie'); if(!gfxOn()) return; const s = sprite(u); if(!s) return; const r = s.getBoundingClientRect(), sc = r.width / 172;
  const st = {}; if(u.status && u.status.bwSilenced > 0) st.silenced = 1; if(u.hp < u.maxHp * .5) st.hurt = 1;
  const d = ghost(u, EBA_ART.bellwarden(Object.assign({}, st, {dead:1}))); if(!d) return;
  const sx = r.width / 172, sy = r.height / 220, Gw = bwGeo(st), ra = Gw.lean * Math.PI / 180, ox = Gw.l[0] - 86, oy = Gw.l[1] - 206, lx = r.x + (86 + ox * Math.cos(ra) - oy * Math.sin(ra)) * sx, ly = r.y + (206 + ox * Math.sin(ra) + oy * Math.cos(ra)) * sy;
  const ln = document.createElement('div'); ln.style.cssText = `position:fixed;left:${lx - 14 * sx}px;top:${ly - 24 * sy}px;width:${28 * sx}px;height:${46 * sy}px;z-index:9991;pointer-events:none;transform-origin:50% 80%`;
  /* Laterne: eigenes kleines Bild (gleiche Form wie an der Figur) */
  ln.innerHTML = `<svg viewBox="-14 -24 28 46" width="100%" height="100%" overflow="visible">${lanternSvg(!st.silenced)}</svg>`;
  document.body.appendChild(ln); const L = LIB();
  ln.animate([{transform:'translate(0,0) rotate(0)'}, {transform:`translate(${-6 * sc}px,${60 * sc}px) rotate(-30deg)`, offset:.35}, {transform:`translate(${-40 * sc}px,${66 * sc}px) rotate(-200deg)`, offset:.7}, {transform:`translate(${-70 * sc}px,${66 * sc}px) rotate(-280deg)`, opacity:0}], {duration:1500 / spd(), easing:'ease-out', fill:'forwards'});
  setTimeout(() => { if(L) L.burst(lx, ly + 60 * sc, {n:6, cols:['#9a96a8', '#c8c4d8'], shape:'puff', spd:20, size:4, grav:-30, life:700}); }, 520 / spd());
  d.animate([{transform:'rotate(0)', opacity:1, filter:'none'}, {transform:'rotate(-6deg) translateY(4px)', opacity:1, offset:.25}, {transform:'rotate(58deg) translate(10px,6px)', opacity:1, offset:.6, filter:'brightness(.8)'}, {transform:'rotate(76deg) translate(14px,10px)', opacity:0, filter:'brightness(.6) blur(2px)'}], {duration:1500 / spd(), easing:'cubic-bezier(.5,0,.7,1)', fill:'forwards'});
  setTimeout(() => { if(L){ L.burst(r.x + r.width * .7, r.y + r.height * .8, {n:12, cols:[CL[1], CL[0], MN[2]], shape:'puff', spd:36, size:6, grav:-60, life:900}); try { L.shake(3, 200); } catch(x){} } }, 900 / spd());
  setTimeout(() => { d.remove(); ln.remove(); }, 1700 / spd()); }
const lanternSvg = lit => { const id = 'bwlx' + (lit ? 1 : 0); return `<defs>${bwLanDefs(id, lit)}</defs>` + bwLan(id, lit, false, false); };
/* Vertrag: bellBreak(p, cx, cy) = Zeichner (Staubring am Boden, 1,1 s); die fallende Glocke zeigt bellBreak(u) im Tod-Hook */
const bellBreakDraw = (p, cx, cy) => { const k = ease(Math.min(1, p / .8)), op = 1 - Math.max(0, (p - .55) / .45), gy = cy + 70;
  return `<ellipse cx="${n(cx)}" cy="${n(gy)}" rx="${n(40 + k * 120)}" ry="${n(10 + k * 26)}" fill="#c8a878" opacity="${n(.35 * op)}"/><ellipse cx="${n(cx)}" cy="${n(gy)}" rx="${n(40 + k * 120)}" ry="${n(10 + k * 26)}" fill="none" stroke="${K}" stroke-width="2" opacity="${n(.4 * op)}"/>`; };
/* Glocke zerstoert: Joch reisst, Glocke faellt, schlaegt auf und kippt, Bronzesplitter, Staub */
function bellBreak(u){ sfx('bellCrack'); if(!gfxOn()) return; const s = sprite(u); if(!s) return; const r = s.getBoundingClientRect(), sc = r.width / 160, L = LIB();
  const fr = ghost(u, EBA_ART.thebell({broken:1})); if(!fr) return;
  const bl = document.createElement('div'); bl.style.cssText = `position:fixed;left:${r.x}px;top:${r.y}px;width:${r.width}px;height:${r.height}px;z-index:9991;pointer-events:none;transform-origin:50% 72%`;
  bl.innerHTML = EBA_ART.thebell({bellOnly:1}); const bs = bl.firstElementChild; bs.setAttribute('width', r.width); bs.setAttribute('height', r.height); bs.style.cssText = 'width:100%;height:100%;overflow:visible';
  document.body.appendChild(bl);
  if(L) L.burst(r.x + r.width * .5, r.y + 40 * sc, {n:8, cols:['#8a6a4a', '#5a4030'], shape:'splinter', spd:50, size:4, grav:150, life:600});
  const drop = 46 * sc;
  bl.animate([{transform:'translateY(0) rotate(0)'}, {transform:'translateY(-4px) rotate(-3deg)', offset:.12}, {transform:`translateY(${drop}px) rotate(4deg)`, offset:.42, easing:'ease-out'}, {transform:`translateY(${drop - 6 * sc}px) rotate(-2deg)`, offset:.52}, {transform:`translateY(${drop}px) rotate(18deg)`, offset:.78}, {transform:`translateY(${drop + 4 * sc}px) rotate(22deg)`, opacity:0}],
    {duration:1700 / spd(), easing:'cubic-bezier(.55,0,1,.45)', fill:'forwards'});
  setTimeout(() => { sfx('bellFall'); if(L){ const gx = r.x + r.width * .5, gy = r.y + r.height * .95; L.burst(gx, gy, {n:16, cols:['#c8a878', '#8a7a68', '#5a4a3a'], shape:'puff', spd:70, size:6, grav:-10, dir:-90, spread:200, life:800});
      L.burst(gx, gy - 20 * sc, {n:10, cols:['#ffe89a', '#e0a440', '#8a5418'], shape:'shard', spd:80, size:4, grav:160, life:640}); try { L.shake(5, 320); } catch(x){} } }, 720 / spd());
  fr.animate([{opacity:1}, {opacity:1, offset:.75}, {opacity:0}], {duration:1800 / spd(), fill:'forwards'});
  setTimeout(() => { fr.remove(); bl.remove(); }, 1900 / spd()); }

/* ================================================================ Einbau (Grafik-Seite; Figuren/Status setzt ev_0812.js aus EV0812_ART) */
/* Angriffs-Bewegung des Dieners (Warden: EATK.bellwarden in ev_0812.js) */
(() => { const A = window.EATK; if(!A) return;
  const m = o => Object.assign({t:'melee', up:30, down:-40, lunge:34, lean:10, snd:'atk:claw', trail:'#9affe8'}, o);
  A.restlessdead = {moves:{
    single:m({imp:{cols:['#b8d0b8', '#7a9a86', '#9affe8'], shape:'chip', n:7, spd:40, size:3.4, claws:'#c8ffe8'}}),
    multi:m({lunge:30, lean:8, imp:{cols:['#b8d0b8', '#7a9a86'], shape:'chip', n:5, spd:36, size:3, claws:'#c8ffe8', clawN:2}}),
    block:{t:'guard', up:20, shell:{kind:'hex', col:'#9affe8', n:8}, snd:'block'},
    buff:{t:'power', col:'#9affe8', cols:['#9affe8', '#e8e4d8'], snd:'warcry'}}};
})();
/* Diener: eigenes Bild + Signatur; neu beschworene steigen aus dem Grab */
{ const _uu = updateUnit; updateUnit = function(u){ const r = _uu.apply(this, arguments); try { if(u && !u.hero && !u.dead && isDead(u)) applyDead(u); } catch(x){} return r; }; }
{ const _sm = summonMinion;
  summonMinion = async function(){ const before = new Set(S.enemies || []); const r = await _sm.apply(this, arguments);
    try { if(!(typeof PREVIEW !== 'undefined' && PREVIEW)) for(const o of (S.enemies || [])) if(!before.has(o) && isDead(o)) rise(o); } catch(x){ console.error('ev0812 rise', x); }
    return r; }; }
/* Klang: im Glockenkampf 'toll' -> tiefe Friedhofsglocke; 'chime' direkt nach dem Tod der Glocke entfaellt (eigener Riss-/Fall-Klang); Standard-'death' bei eigenen Todes-Animationen stumm */
let MUTE = 0, BROKE = 0;
{ const _sfx = AUDIO.sfx; AUDIO.sfx = function(nm){
    try { if(MUTE && nm === 'death') return;
      if(nm === 'toll' && (S.enemies || []).some(isBell)){ sfx('bellToll'); return; }
      if(nm === 'chime' && performance.now() - BROKE < 400) return; } catch(x){}
    return _sfx.apply(this, arguments); }; }
{ const _ke = killEnemy;
  killEnemy = function(e){ const mine = !!e && !e.dead && (isWarden(e) || isBell(e) || isDead(e));
    if(!mine) return _ke.apply(this, arguments);
    MUTE++; let r; try { r = _ke.apply(this, arguments); } finally { MUTE--; }
    try { if(e.dead && !(typeof PREVIEW !== 'undefined' && PREVIEW)){ if(isWarden(e)) dieWarden(e); else if(isBell(e)){ BROKE = performance.now(); bellBreak(e); } else dieDead(e); } } catch(x){ console.error('ev0812 death', x); }
    return r; }; }
const fx = {toll:tollDraw, bellBreak:bellBreakDraw, rise, dieWarden, dieDead, bellFall:bellBreak, shatter};

return {icons:evi, status, fx, sfx, applyDead, rad, O, s64, L, PP, CC, G, RG, glint, spark4, shroom, coin, gemS, bellIc};
})();
