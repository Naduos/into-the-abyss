/* ===== Beschwoerungen des Tidecallers (Servants), Bilder neu, ENTWURF 23.12. (nicht eingehaengt) =====
   Sieben Arten, Grundidee wie bisher, gezeichnet wie die Heldenmodelle 6 (kraeftige Farben, dunkle Kontur, sehr wenig Glanz). Braucht core.js nicht.
   Masse wie bisher: 34 x 34 in der Kachel .servant (36 x 36, rund). viewBox 0 0 54 54, alles liegt im Kreis r = 26 um 27,27; rechts unten sitzt die Zahl, dort steht nichts Wichtiges.
   Keine IDs (die Bilder stehen mehrfach im Dokument) und keine clipPaths: Schatten sind von Hand in die Form gelegt, die Kontur kommt zuletzt.
   Zustaende (Klassen an .servant, setzt der Haken unten): sv-pow = naechster Angriff verstaerkt (Augen gluehen rot), sv-hot = Exploder platzt am naechsten Zugende (Risse gluehen, schnelleres Pumpen).
   Einhaengen: nach svfx.js und svhits.js laden, dann SERVANTS6.install() rufen. */
const SERVANTS6 = (() => {
const O = '#140c18', n = v => +v.toFixed(2);
const F = (d, c, op) => `<path d="${d}" fill="${c}"${op ? ` fill-opacity="${op}"` : ''}/>`;
const L = (d, c, w, op) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${op ? ` stroke-opacity="${op}"` : ''}/>`;
const P = (d, c, w = 2.2) => `<path d="${d}" fill="${c}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const C = (x, y, r, c, w = 0, op) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"${op ? ` fill-opacity="${op}"` : ''}${w ? ` stroke="${O}" stroke-width="${w}"` : ''}/>`;
const E = (x, y, a, b, c, w = 0) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"${w ? ` stroke="${O}" stroke-width="${w}"` : ''}/>`;
/* Form: Flaeche, Innenzeichnung, zuletzt die Kontur */
const S = (d, c, inner = '', w = 2.4) => F(d, c) + inner + L(d, O, w);
const g = (cls, s) => `<g class="${cls}">${s}</g>`, pow = s => g('sv-p', s);
const bg = (a, b) => g('sv-bg', C(27, 27, 26.4, a) + C(27, 21, 19, b, 0, .55));
/* Wasser im unteren Rand der Kachel */
const sea = (c, hi) => F('M6.4 43 Q9.8 39.8 13.2 43 T20 43 T26.8 43 T33.6 43 T40.4 43 T47.6 43 A26.2 26.2 0 0 1 6.4 43Z', c) + L('M8 42 Q10.4 40.4 13.2 43 T20 43 T26.8 43 T33.6 43 T40.4 43 T46 42', O, 4.2) + L('M8 42.8 Q10.4 41.2 13.2 43.8 T20 43.8 T26.8 43.8 T33.6 43.8 T40.4 43.8 T46 42.8', hi, 1.7);
const teeth = (l, dy) => l.map(([x, y, w, h]) => `M${n(x - w / 2)} ${y} L${n(x + dy)} ${n(y + h)} L${n(x + w / 2)} ${y}Z`).join('');

const ART = {
  /* Drowned Spawn: kleiner Anglerfisch, riesiges Maul, Leuchtkoeder */
  spawn: [bg('#0b3038', '#17606a'),
    g('sv-tail', S('M13 27 L3.4 18.6 Q7.2 28 3.8 37.6 L13 34Z', '#1f8478', L('M11 29 L6.4 25.4 M11 32 L6.6 33.6', '#0e4a48', 1.4)))
    + g('sv-lure', L('M24 14 Q25 4.6 34 4.4 Q40.6 4.8 41.4 9', O, 4.6) + L('M24 14 Q25 4.6 34 4.4 Q40.6 4.8 41.4 9', '#1f8478', 1.7) + C(41.6, 10.6, 6, '#e6ff7a', 0, .28) + C(41.6, 10.6, 3.5, '#efff9a', 1.7))
    + S('M8.6 30 C8.6 19 17 12 28 12.2 C39.6 12.4 47.6 20 47.4 31 C47.2 41 38 46.6 27 46.4 C16 46.2 8.6 40.6 8.6 30Z', '#35b3a0',
      F('M8.6 30 C8.6 40.6 16 46.2 27 46.4 C38 46.6 47.2 41 47.4 31 C44 39 36 41 27.6 41 C18 41 11.6 37.6 8.6 30Z', '#1f8478') + L('M13.4 23 Q17.4 16.6 25 15.4', '#a4eede', 1.5, .6))
    + E(42.6, 22, 4, 5, '#f4ffe0', 1.8) + C(44, 22.4, 2, O) + C(31.6, 21.6, 7, '#f4ffe0', 2.1) + C(34, 22, 3.3, O) + C(32.8, 20.6, 1, '#fff') + pow(C(34, 22, 3.3, '#ff3a2a') + C(44, 22.4, 2, '#ff3a2a'))
    + P('M19.6 32.6 Q33 32.6 47 28.8 Q47.6 42 34 43 Q23 43 19.6 32.6Z', '#4a1024', 2.2) + F(teeth([[25, 33, 4.6, 5], [31, 32.7, 4.6, 5.4], [37, 32, 4.6, 5.2], [42.6, 30.8, 4, 4.8]], 0) + teeth([[28.4, 42, 4, -4.4], [34, 42.4, 4.2, -4.6], [39.6, 41.2, 4, -4.4]], 0), '#f8fff0')
    + L('M19.6 32.6 Q33 32.6 47 28.8', O, 2.2) + S('M15 33 Q8.6 38 12.6 43 Q18.4 42.4 20.4 37.4Z', '#58cdb8', L('M14.6 40 L16.8 36.6', '#1f8478', 1.3), 2), sea('#1a6e92', '#7fdcf2')],
  /* Abyssal Guardian: gepanzerte Krabbenschale mit Wachauge, zwei Scheren */
  guardian: [bg('#0c1838', '#24427e'),
    P('M16 12.4 L12.4 5.6 L21 8.6Z M38 12.4 L41.6 5.6 L33 8.6Z', '#dfeaff', 1.8)
    + S('M5.6 33 C5 17 14 6.4 27 6.4 C40 6.4 49 17 48.4 33 Q27 42.6 5.6 33Z', '#4672bc',
      F('M34 7.4 C43.6 10.4 49 20 48.4 33 Q42 36 35 37.2 Q43 23 34 7.4Z', '#2d4d8c') + L('M10 32 Q9.6 17 21 9 M44 32 Q44.4 17 33 9', '#1c3260', 2) + L('M9.4 22 Q12 14 18 10.6', '#b4d0ff', 1.5, .55))
    + S('M5.4 31.6 Q27 41.4 48.6 31.6 L48 37.6 Q27 47.4 6 37.6Z', '#e0ab3e', F('M30 36.6 Q40 35.6 48.6 31.6 L48 37.6 Q40 41.4 30 42.2Z', '#a8741e') + [13, 27, 41].map(x => C(x, x === 27 ? 39.4 : 37, 1.4, '#6a430c')).join(''), 2.2)
    + g('sv-claw', S('M8 47.4 Q3.8 41.6 7.4 35.6 Q9.4 33 11.4 34 L12.4 41 L16.4 34.2 Q20.4 36.4 20.2 41.4 Q19.6 48 13.6 49.4 Q10.2 49.4 8 47.4Z', '#8fb4f0', F('M8 47.4 Q10.2 49.4 13.6 49.4 Q19.6 48 20.2 41.4 Q20.2 39.6 19.4 38 Q17.6 44.6 12 45.4 Q8.6 45.2 6.4 43.6 Q6.8 45.8 8 47.4Z', '#4a70b4') + L('M8.6 39 Q8.8 37 9.6 36.2', '#dce8ff', 1.3, .7), 2.1))
    + g('sv-claw2', S('M46 47.4 Q50.2 41.6 46.6 35.6 Q44.6 33 42.6 34 L41.6 41 L37.6 34.2 Q33.6 36.4 33.8 41.4 Q34.4 48 40.4 49.4 Q43.8 49.4 46 47.4Z', '#8fb4f0', F('M46 47.4 Q43.8 49.4 40.4 49.4 Q34.4 48 33.8 41.4 Q33.8 39.6 34.6 38 Q36.4 44.6 42 45.4 Q45.4 45.2 47.6 43.6 Q47.2 45.8 46 47.4Z', '#4a70b4'), 2.1))
    + P('M14.6 22.6 Q28 9.6 42 22 Q28.6 34 14.6 22.6Z', '#1a1020', 1.8) + F('M17.4 22.5 Q28 12.8 39.4 22.1 Q28.6 31 17.4 22.5Z', '#ffd257') + g('sv-look', C(30, 22, 5.6, '#f09a1e') + E(30.6, 22, 1.9, 5.4, O) + C(28.6, 19.6, 1, '#fff6d0') + pow(C(30, 22, 5.4, '#ff3a2a') + E(30.6, 22, 1.7, 5.2, '#3a0408')))
    + L('M14.6 22.6 Q28 9.6 42 22', O, 2.6)],
  /* Leviathan: Seeschlange baeumt sich aus den Wellen, Rachen offen */
  leviathan: [bg('#123a5c', '#3f8fb8'),
    S('M6 42 Q5.4 31.6 11 31.6 Q16.4 32 16.6 43 L7 44Z', '#1c6a86', L('M8.2 38 Q9 34.8 11 34.6', '#5cc0cc', 1.4, .7), 2.2)
    + g('sv-neck', P('M18 12 L12.4 6.4 L12.2 13.6 L5.8 14.8 L10.4 20.4 L5.4 25.8 L14 27Z', '#ff9a3c', 2) + L('M16 15 L13.6 10 M14.4 18.6 L9.4 16.8 M14 22.6 L9.6 24', '#b8501a', 1.3)
      + S('M13.4 22 C10.6 32 14 38 12.6 47 L33 47 C30.6 40 29 35 31.4 28Z', '#2b93a8', F('M31.4 28 C29 35 30.6 40 33 47 L25.6 47 C24 40 22.6 35 24.6 28Z', '#e8dcae') + L('M24 32.4 L29.4 33 M24.2 37 L30 37.4 M25 41.4 L31 41.6', '#a08a54', 1.4) + F('M13.4 22 C10.6 32 14 38 12.6 47 L16.6 47 C17.6 38 14.6 32 17 24Z', '#1c6a86'))
      + P('M28 18.6 L47.6 18.4 L43.6 28 L28 25.6Z', '#6a1424', 1.6)
      + S('M27 21.6 L30.4 24.4 L44 26.6 Q46.4 29 42.6 31.2 C36 33.6 26 33.6 20 30Z', '#1c6a86', F('M22 29.6 C28 32.6 36 32.6 42.6 30.4 L43.8 28.4 Q34 30 24 27Z', '#e8dcae'), 2.2)
      + S('M12.6 21 C12.2 10.6 21.6 4.8 31 7.4 Q34 8.4 36.4 11 L47.4 14.4 Q50.4 17.6 47.6 20.2 L33 20.6 L28.4 23.6 C22 28 13.2 28.4 12.6 21Z', '#2b93a8', F('M12.6 21 C13.2 28.4 22 28 28.4 23.6 L33 20.6 L47.6 20.2 L48.6 18.4 Q38 18.4 31 17.6 C24 22.6 17 24.6 12.6 21Z', '#1c6a86') + L('M18 12.6 Q22 8.8 27.6 8.8', '#9ae4ea', 1.4, .6) + C(45.2, 16.4, .9, O))
      + F(teeth([[35.4, 20.6, 3, 4.6], [40, 20.4, 3, 4], [44.8, 20.2, 3.2, 5]], 0) + teeth([[37.4, 26.4, 2.8, -3.4], [42, 27, 2.8, -3.6]], 0), '#fffbe6')
      + P('M24.6 12.6 Q29.6 10.4 34.4 14.6 Q29.6 17.8 24.6 12.6Z', '#ffe04a', 1.7) + E(30.4, 13.9, 1, 1.9, O) + pow(F('M25.4 12.9 Q29.6 11.4 33.4 14.5 Q29.6 16.8 25.4 12.9Z', '#ff3a2a'))), sea('#1f7ab4', '#a4ecff')],
  /* The Sleeping One: riesiger Schaedel, geschlossene gluehende Augen, Tentakelbart, kleine Schwingen */
  sleeper: [bg('#0a2a26', '#1c5c4c'),
    P('M14 26 L4.6 15.4 Q2.4 22.6 3.8 30 L7.6 28.4 L8.6 35 L14 33Z M40 26 L49.4 15.4 Q51.6 22.6 50.2 30 L46.4 28.4 L45.4 35 L40 33Z', '#3f9c8a', 2) + L('M12.6 28 L6.6 20.4 M41.4 28 L47.4 20.4', '#1c5a50', 1.3)
    + g('sv-ten', ['M14.6 31 Q9 38 12.6 43.6 Q15.6 46.4 17.6 43', 'M39.4 31 Q45 38 41.4 43.6 Q38.4 46.4 36.4 43'].map(d => L(d, O, 8.4) + L(d, '#2a7a50', 4.6)).join(''))
    + S('M8.6 23 C7.6 10.6 16 3.8 27 3.8 C38 3.8 46.4 10.6 45.4 23 C45 29.6 41 34 35 34.6 L19 34.6 C13 34 9 29.6 8.6 23Z', '#4db06e',
      F('M35.4 6 C43.4 9.6 46 16 45.4 23 C45 29.6 41 34 35 34.6 L29 34.6 C40 30 41.6 16 35.4 6Z', '#2a7a50') + L('M27 5.6 Q25 9.6 27 13.6 M19.4 7.4 Q21.8 10 20.4 13.8 M34.6 7.4 Q32.2 10 33.6 13.8', '#1c5a3c', 1.8) + L('M12.6 17 Q14 11 18 8.6', '#c4f4c8', 1.4, .5))
    + F('M11.8 23.4 Q13 17.2 19 17.4 Q25 17.8 25.6 23.6 Q23.6 30 18.6 30 Q13.4 29.6 11.8 23.4Z M42.2 23.4 Q41 17.2 35 17.4 Q29 17.8 28.4 23.6 Q30.4 30 35.4 30 Q40.6 29.6 42.2 23.4Z', '#1c5a3c')
    + L('M11.6 19.6 Q17.6 12.8 24.8 17 M42.4 19.6 Q36.4 12.8 29.2 17', O, 2.4)
    + g('sv-dream', L('M13.6 22.6 Q18.4 28.4 24 23.4 M40.4 22.6 Q35.6 28.4 30 23.4', '#7dffb0', 5, .28) + L('M13.6 22.6 Q18.4 28.4 24 23.4 M40.4 22.6 Q35.6 28.4 30 23.4', '#b8ffd0', 2.3) + pow(L('M13.6 22.6 Q18.4 28.4 24 23.4 M40.4 22.6 Q35.6 28.4 30 23.4', '#ff4a34', 2.6)))
    + g('sv-ten2', ['M22 32 Q17.6 39 20.6 45.4 Q22.4 48.4 24.4 46', 'M32 32 Q36.4 39 33.4 45.4 Q31.6 48.4 29.6 46', 'M27 32 Q25.4 39 27 47.4'].map(d => L(d, O, 7.8)).join('') + ['M22 32 Q17.6 39 20.6 45.4 Q22.4 48.4 24.4 46', 'M32 32 Q36.4 39 33.4 45.4 Q31.6 48.4 29.6 46'].map(d => L(d, '#2a7a50', 4)).join('') + L('M27 32 Q25.4 39 27 47.4', '#4db06e', 4) + [[20.4, 37], [20.2, 41.4], [33.6, 37], [33.8, 41.4], [26.6, 38], [26.8, 42.4]].map(([x, y]) => C(x, y, .95, '#c4f4c8')).join(''))],
  /* Abyssal Assassin: schlanker Hai im Sprung, Rueckenflosse und Brustflosse als Klingen, roter Schal */
  assassin: [bg('#1c1034', '#46307a'),
    g('sv-tail', S('M12 30 L3.6 16.4 Q3 25 6.6 31.4 Q3.4 36.6 5.6 43 L14.6 34.6Z', '#5a3f9c', F('M6.6 31.4 Q3.4 36.6 5.6 43 L14.6 34.6 L12 32Z', '#3a2670')))
    + S('M20 19 Q18.4 9.6 26 3 Q28.6 11.4 35.6 17.6Z', '#dfe2f4', F('M26 3 Q28.6 11.4 35.6 17.6 L29.6 18 Q24.6 11.6 26 3Z', '#9298be'), 2.2)
    + g('sv-scarf', P('M31 19 Q24 12.6 18.6 15 Q14.6 16.8 10.4 13.4 Q11 19.4 15.4 20.6 Q12.6 23 9.6 22 Q13 27 18.6 25.4 Q24 23 30 26Z', '#d8323a', 1.9))
    + S('M9.6 32.6 C14 22 25 16.4 36 16.6 C44 17 49.6 21 51.4 27.2 C48.6 30.6 44.4 33 39.4 34.4 C29 37 17.6 37 9.6 32.6Z', '#7a58c8',
      F('M9.6 32.6 C17.6 37 29 37 39.4 34.4 C44.4 33 48.6 30.6 51.4 27.2 C42 29 32 32.4 22 32.6 C17 32.8 13 32.8 9.6 32.6Z', '#cdc2ee') + L('M22 22.4 Q28 19 34 18.8', '#c0a8f4', 1.4, .55))
    + P('M28.4 16.8 Q24.8 26 28.4 36.2 L33.6 35.6 Q29.8 26 33.6 16.4Z', '#d8323a', 1.9)
    + S('M31.6 33.6 Q31.4 42.4 20.4 49 Q37 49.4 41.6 33.4Z', '#dfe2f4', F('M20.4 49 Q37 49.4 41.6 33.4 L37.6 33.6 Q34.6 44.6 20.4 49Z', '#9298be'), 2.2)
    + P('M38.4 30 Q45 29.8 50.4 27.4 Q46 32.6 40.6 33.2Z', '#3a0a1c', 1.6) + F(teeth([[41.6, 29.9, 2.3, 2.5], [44.6, 29.5, 2.3, 2.4], [47.4, 28.7, 2, 1.9]], 0), '#fff')
    + P('M37.2 20.6 L45.4 24.6 Q41 27 37.8 24.6Z', '#ff4a4a', 1.7) + C(41.4, 24, 1.1, '#fff2d0') + pow(C(41.2, 23.8, 5, '#ff3a2a', 0, .4) + F('M37.8 21.4 L44.4 24.6 Q41 26.4 38.2 24.2Z', '#ffd23a'))],
  /* Abyssal Exploder: aufgeblasener Kugelfisch mit Stacheln und Lunte */
  exploder: [bg('#3a0e14', '#7c2a1e'),
    g('sv-puff', P('M12.6 28 L4 21.6 Q6.6 29 4 36.4 L12.6 33Z', '#ffb23a', 2)
      + [...Array(11)].map((_, i) => { const a = (-62 + i * 32.7) * Math.PI / 180, q = (r, t) => `${n(27.6 + Math.cos(a + t) * r)} ${n(30 + Math.sin(a + t) * r)}`; return i === 7 || i === 10 ? '' : P(`M${q(13, -.3)} L${q(24, 0)} L${q(13, .3)}Z`, '#ffd457', 1.4); }).join('')
      + g('sv-fuse', L('M25 15 Q22 8.6 28.6 7.4', O, 4.8) + L('M25 15 Q22 8.6 28.6 7.4', '#c8b48a', 2) + P('M32 1.8 L33.4 5.4 L37.6 5 L34.8 8.2 L37 11.8 L32.8 10.6 L29.8 13.4 L29.8 9.2 L26.2 7 L30.2 5.8Z', '#ffe45a', 1.6) + C(32, 7.8, 1.7, '#fff'))
      + S('M12 30 C12 20.6 18.6 14.4 27.6 14.4 C36.8 14.4 43.4 20.6 43.4 30 C43.4 39.6 36.8 45.6 27.6 45.6 C18.6 45.6 12 39.6 12 30Z', '#f2701e',
        F('M12 30 C12 39.6 18.6 45.6 27.6 45.6 C36.8 45.6 43.4 39.6 43.4 30 C40 36 34 37.6 28 37.6 C21 37.6 15 35.6 12 30Z', '#ffd9a0') + F('M12.6 33 C14.6 41.4 20 45.6 27.6 45.6 C24 43 17 40.6 15.6 33.6Z', '#c0481a') + L('M16.4 23.6 Q19.4 18.2 25 17.2', '#ffd0a0', 1.5, .6))
      + g('sv-crk', L('M15 31 L18.6 33.4 L17.6 37 L21.4 39.6 M38.4 19 L36.4 21.4 L39.4 23.6', '#fff07a', 1.9))
      + P('M19.6 23.4 L29 27.4 Q27 32.6 22.6 31.6 Q19 29.6 19.6 23.4Z M41.6 23 L33.6 27.4 Q35 32 38.6 31.2 Q41.8 29 41.6 23Z', '#fffbe6', 1.8) + C(25.4, 28.6, 1.7, O) + C(37.6, 28.2, 1.6, O) + pow(C(25.4, 28.6, 1.8, '#ff2a1a') + C(37.6, 28.2, 1.7, '#ff2a1a')) + L('M18.4 21.6 L29.4 26.4 M42.6 21.2 L33.2 26.4', O, 3)
      + P('M23.6 36.6 Q31 33.4 38.4 36 L37.4 40.4 Q31 42 24.8 40.6Z', '#fffbe6', 1.8) + L('M24.4 38.4 H37.8 M28.4 35.6 V40.8 M33.4 35.4 V40.8', O, 1.2))],
  /* Abyssal Healer: sanfte Qualle, weisses Kreuz im Schirm, korallenrote Fangarme */
  healer: [bg('#0e3a4a', '#2c8c94'),
    g('sv-ten', ['M14 27 Q9 34 13 39.6 Q16 44 12.6 47', 'M41 27 Q46 34 42 39.6 Q39.6 43 41.6 46', 'M21 28 Q17 36 20.6 41 Q23 46 20.4 50', 'M34 28 Q38 36 34.4 41 Q32 46 34.6 49.6'].map((d, i) => L(d, O, i < 2 ? 5.6 : 6.8) + L(d, i < 2 ? '#8ff0dc' : '#ff8f86', i < 2 ? 2.2 : 3.2)).join('') + L('M27.6 28 Q24.6 36 27.6 42 Q30 46.6 27.6 50.6', O, 6.8) + L('M27.6 28 Q24.6 36 27.6 42 Q30 46.6 27.6 50.6', '#ffc0b0', 3.2))
    + g('sv-bell', S('M6.4 26 C6 12 15.6 4 27.6 4 C39.8 4 49 12 48.6 26 Q45 31.4 41.4 27.4 Q37.8 32.4 34.4 28 Q31 32.8 27.6 28 Q24 32.8 20.6 28 Q17 32.4 13.6 27.4 Q9.8 31.4 6.4 26Z', '#5fdcc2',
        F('M36 5.6 C45 9.4 49 16 48.6 26 Q45 31.4 41.4 27.4 Q37.8 32.4 34.4 28 Q31 32.8 27.6 28 C39 26 42.6 16 36 5.6Z', '#2c9c92') + L('M10.6 20 Q12 11.4 19.6 8', '#e8fff6', 1.6, .6))
      + P('M24.8 6.6 H30.2 V10 H33.6 V15.4 H30.2 V18.8 H24.8 V15.4 H21.4 V10 H24.8Z', '#ffffff', 1.9) + L('M17.6 22.4 Q20 25.4 22.8 22.8 M34 22.8 Q36.8 25.4 39.2 22.4', O, 2.1) + L('M26.4 24.2 Q28.4 26 30.4 24.2', O, 1.6) + E(15.6, 25.2, 1.9, 1.1, '#ff9a90') + E(40.8, 25.2, 1.7, 1.1, '#ff9a90'))]
};
/* Verkleinerung um die Mitte, damit auch in Bewegung nichts ueber den Rand der runden Kachel geht (tests: groesster Abstand 26.7 von 28.6) */
const FIT = {spawn:.94, guardian:.92, leviathan:.93, sleeper:1, assassin:.93, exploder:.9, healer:.96};
const svg = k => { const [b, m, w] = ART[k]; return `<svg class="sv6 sv6-${k}" width="34" height="34" viewBox="0 0 54 54">${b}<g transform="translate(${n(27 - 27 * FIT[k])} ${n(27 - 27 * FIT[k])}) scale(${FIT[k]})">${m}</g>${w || ''}</svg>`; };
/* Kleine ruhige Bewegung, nur transform und opacity. Jede Schleife beginnt in der Ruhelage: das Spiel baut die Kacheln bei jeder Aenderung neu auf. */
const CSS = `.sv6{display:block;overflow:visible}.sv6 g{transform-box:view-box}.sv6 .sv-p,.sv6 .sv-crk{opacity:0}.sv-pow .sv6 .sv-p,.sv-hot .sv6 .sv-crk{opacity:1}.svfx-spin .sv6 .sv-bg{display:none}
.sv6-spawn .sv-lure{transform-origin:24px 14px;animation:sv6a 2.6s ease-in-out infinite}.sv6-spawn .sv-tail,.sv6-assassin .sv-tail{transform-origin:14px 31px;animation:sv6b 1.8s ease-in-out infinite}
.sv6-guardian .sv-look{animation:sv6look 5.2s ease-in-out infinite}.sv6-guardian .sv-claw{transform-origin:14px 48px;animation:sv6b 2.8s ease-in-out infinite}.sv6-guardian .sv-claw2{transform-origin:40px 48px;animation:sv6a 2.8s ease-in-out infinite}
.sv6-leviathan .sv-neck{transform-origin:22px 47px;animation:sv6c 3.4s ease-in-out infinite}.sv6-assassin .sv-scarf{transform-origin:30px 21px;animation:sv6a 1.5s ease-in-out infinite}
.sv6-sleeper .sv-dream{animation:sv6glow 3.8s ease-in-out infinite}.sv6-sleeper .sv-ten2{transform-origin:27px 32px;animation:sv6c 3.8s ease-in-out infinite}
.sv6-exploder .sv-puff{transform-origin:27px 30px;animation:sv6puff 1.9s ease-in-out infinite}.sv-hot .sv6-exploder .sv-puff{animation-duration:.75s}.sv6-exploder .sv-fuse{transform-origin:25px 15px;animation:sv6a .9s ease-in-out infinite}
.sv6-healer .sv-bell{transform-origin:27px 28px;animation:sv6bell 2.6s ease-in-out infinite}.sv6-healer .sv-ten{transform-origin:27px 27px;animation:sv6c 2.6s ease-in-out infinite}
@keyframes sv6a{0%,100%{transform:rotate(0)}30%{transform:rotate(5deg)}75%{transform:rotate(-5deg)}}@keyframes sv6b{0%,100%{transform:rotate(0)}30%{transform:rotate(-7deg)}75%{transform:rotate(6deg)}}@keyframes sv6c{0%,100%{transform:rotate(0)}30%{transform:rotate(2.6deg)}75%{transform:rotate(-2.6deg)}}
@keyframes sv6look{0%,46%,100%{transform:translate(0,0)}54%,70%{transform:translate(-4.4px,0)}78%,92%{transform:translate(2.6px,.4px)}}@keyframes sv6glow{0%,100%{opacity:1}50%{opacity:.5}}@keyframes sv6puff{0%,100%{transform:scale(1)}50%{transform:scale(1.045)}}@keyframes sv6bell{0%,100%{transform:scale(1)}45%{transform:scale(1.03,.94)}}
@media (prefers-reduced-motion:reduce){.sv6 g{animation:none!important}}`;
function style(){ if(document.getElementById('sv6css')) return; const s = document.createElement('style'); s.id = 'sv6css'; s.textContent = CSS; document.head.appendChild(s); }
/* Im Spiel: Bilder tauschen, Zustandsklassen setzen, Auftauchen, Zurueckkehren in die Tiefe. Das Spiel baut die Kacheln staendig neu auf: laufende Bewegungen werden deshalb je Diener (sv.id) gemerkt und nach dem Neuaufbau an derselben Stelle fortgesetzt.
   Beim Weggehen sinkt erst der Diener weg, danach rutschen die uebrigen zusammen, so liegt nie einer ueber dem anderen. */
const OUT = 230, SLIDE = 260, RISE = 540;
function install(){ style(); for(const k in ART) SERVANT_ART[k] = svg(k);
  const quiet = () => (typeof FASTFWD !== 'undefined' && FASTFWD) || PREVIEW || matchMedia('(prefers-reduced-motion:reduce)').matches, _hud = servantHud, _fl = flingServant;
  flingServant = function(h, sv){ if(sv && sv.atk && !SERVANTS[sv.key].heal && !sv.blk) sv._svOut = true; return _fl.apply(this, arguments); };   /* fliegt selbst los (svfx.js) */
  const run = (c, m, now) => { if(!m || now - m.t0 >= m.dur) return; const a = c.animate(m.kf, {duration:m.dur, easing:m.ease, composite:m.add || 'replace', fill:'backwards'}); a.currentTime = now - m.t0; };
  servantHud = function(u, el){ const live = u && el && !quiet() && inCombat(), M = u && u._sv6, old = live && M ? M.list : null, now = performance.now(), had = new Map();
    try { if(old){ const row = el.querySelectorAll('.servants .servant'); if(row.length === old.length) old.forEach((s, i) => had.set(s.id, row[i].getBoundingClientRect())); } } catch(e){}
    const r = _hud.apply(this, arguments);
    try { if(!u || !el) return r; const list = (u.servants || []).slice(), cells = el.querySelectorAll('.servants .servant'); if(cells.length !== list.length) return r;
      list.forEach((s, i) => { cells[i].classList.toggle('sv-pow', s.next > 0); cells[i].classList.toggle('sv-hot', s.timer === 1); });
      if(!live){ if(u._sv6) u._sv6 = null; return r; }
      const st = M ? M.st : {}, ids = new Set(list.map(s => s.id)), gone = (old || []).filter(s => !ids.has(s.id) && !s._svOut && !(s.key === 'exploder' && s.timer <= 0) && had.has(s.id));
      if(old && had.size === old.length) list.forEach((s, i) => { const a = had.get(s.id), c = cells[i], b = c.getBoundingClientRect(), k = b.width / (c.offsetWidth || 36) || 1;
        if(!a){ if(!old.some(x => x.id === s.id)) st[s.id] = {t0:now, dur:RISE, ease:'ease-out', kf:[{transform:'translateY(9px) scale(.5)', opacity:0}, {transform:'translateY(9px) scale(.5)', opacity:0, offset:.32}, {transform:'translateY(-2px) scale(1.06)', opacity:1, offset:.78}, {transform:'none', opacity:1}]}; return; }
        const dx = (a.left - b.left) / k; if(old.length === list.length || Math.abs(dx) < 1.5) return; const w = gone.length ? OUT : 0, d = w + SLIDE;
        st[s.id] = {t0:now, dur:d, ease:'linear', add:'add', kf:[{transform:`translateX(${dx}px)`, offset:0}, {transform:`translateX(${dx}px)`, offset:w / d, easing:'cubic-bezier(.3,0,.2,1)'}, {transform:'translateX(0)', offset:1}]}; });
      list.forEach((s, i) => { const m = st[s.id], c = cells[i], q = c.closest('.svcell') || c; if(m && m.add) run(q, m, now); else { run(c, m, now); const z = q.querySelector('.svt'); if(z) run(z, m, now); } }); for(const id in st) if(now - st[id].t0 >= st[id].dur) delete st[id];
      gone.forEach(s => { const b = had.get(s.id); if(!b.width) return; const d = document.createElement('div'); d.innerHTML = SERVANT_ART[s.key]; const q = d.firstChild; q.setAttribute('width', b.width); q.setAttribute('height', b.height); q.style.cssText = `position:fixed;left:${b.left}px;top:${b.top}px;z-index:30;pointer-events:none`; document.body.appendChild(q);
        const a = q.animate([{transform:'none', opacity:1}, {transform:'translateY(9px) scale(.5)', opacity:0}], {duration:OUT, easing:'ease-in', fill:'forwards'}); a.onfinish = a.oncancel = () => q.remove(); setTimeout(() => q.remove(), OUT + 400); });
      u._sv6 = {list, st}; } catch(e){ console.warn('sv6', e); }
    return r; }; }
return {ART, svg, CSS, style, install, keys:Object.keys(ART)};
})();
if(typeof window !== 'undefined') window.SERVANTS6 = SERVANTS6;
