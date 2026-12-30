/* ===================== Lagerfeuer-Tiere (1.12.; Figuren 22.12. neu) =====================
   Während man am Feuer auf die anderen wartet (c3CampWait / .cpx-wait), ziehen ab und zu Tiere im Hintergrund vorbei.
   Rein kosmetisch und lokal: Math.random ist hier erlaubt, S wird nur gelesen (phase, biome), rng() wird nie benutzt.
   Ebene liegt IN der Lagerfeuer-SVG zwischen hinterer Baumreihe und vorderen Tannen (Tiefe), kein Klang. */
/* ===================== FAUNA (22.12.): gemeinsame Tierfiguren fuer Kampfhintergruende, Eventszenen und Lagerfeuer =====================
   Massstab ist der Steinbock (Windy Pass). Bauweise: Alle Teile eines Tiers werden erst als Kontur, dann als Flaeche gezeichnet (join),
   dadurch gehen Hals, Beine, Ohren und Fluegel ohne Trennkante in den Koerper ueber, auch in Bewegung.
   Blick nach rechts, Fuesse bei y 0. Aufruf: FAUNA.name({o:Kontur, sw:Konturbreite, pal:{..}, ...}) -> SVG-Gruppe ohne eigene Position.
   Bewegung nur ueber transform/opacity (SMIL); bei prefers-reduced-motion faellt sie weg. */
const FAUNA = window.FAUNA = (() => {
  const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches; let n = 0; const uid = () => 'fn' + (n++).toString(36);
  const f = v => Math.round(v * 100) / 100;
  /* Bewegung: Stuetzpunkte [Sekunde, Wert], weiche Uebergaenge; b = Versatz */
  const mv = (type, T, k, b = 0, ex = '') => calm ? '' : `<animateTransform attributeName="transform" type="${type}" values="${k.map(q => q[1]).join(';')}" keyTimes="${k.map(q => f(q[0] / T * 100) / 100 > 1 ? 1 : (q[0] / T).toFixed(4)).join(';')}" calcMode="spline" keySplines="${k.slice(1).map(() => '.42 0 .58 1').join(';')}" dur="${f(T)}s" begin="-${f(b)}s" repeatCount="indefinite"${ex}/>`;
  const op = (T, k, b = 0) => calm ? '' : `<animate attributeName="opacity" values="${k.map(q => q[1]).join(';')}" keyTimes="${k.map(q => (q[0] / T).toFixed(4)).join(';')}" dur="${T}s" begin="-${b}s" repeatCount="indefinite"/>`;
  const wrap = a => s => `<g>${a}${s}</g>`, attr = a => s => `<g ${a}>${s}</g>`;
  /* Baum aus Teilen {d, c, in:Innenzeichnung (auf die Form beschnitten), top:Linien darueber, w:Huelle fuer Bewegung, at:Lage, kids:[..]} */
  const node = (q, pass, o, sw) => { let s = '';
    if(q.d) if(!pass) s += `<path d="${q.d}" fill="${o}" stroke="${o}" stroke-width="${f(sw * 2)}" stroke-linejoin="round"/>`;
      else { s += `<path d="${q.d}" fill="${q.c}"/>`; if(q.in){ const i = uid(); s += `<clipPath id="${i}"><path d="${q.d}"/></clipPath><g clip-path="url(#${i})">${q.in}</g>`; } }
    if(!pass && q.under) s += q.under; if(pass && q.top) s += q.top;
    const k = (q.kids || []).map(x => node(x, pass, o, sw)).join(''); s = q.kf ? k + s : s + k;
    if(q.w) s = q.w(s); return q.at ? `<g transform="${q.at}">${s}</g>` : s; };
  const join = (L, o, sw = 1.8) => { L = L.filter(Boolean); return L.map(q => node(q, 0, o, sw)).join('') + L.map(q => node(q, 1, o, sw)).join(''); };
  const F = (d, c, a = 1) => `<path d="${d}" fill="${c}"${a < 1 ? ` opacity="${a}"` : ''}/>`, L = (d, c, w = 1.4, a = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${a < 1 ? ` opacity="${a}"` : ''}/>`;
  const C = (x, y, r, c, a = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"${a < 1 ? ` opacity="${a}"` : ''}/>`;
  const eye = (x, y, r, o) => C(x, y, r, o) + C(f(x + r * .35), f(y - r * .4), f(r * .36), '#fff', .9);
  const blink = (T, b) => op(T, [[0, 1], [T * .92, 1], [T * .93, 0], [T * .96, 0], [T * .97, 1], [T, 1]], b);

  /* ---- Beine: zwei Glieder, Huefte und Knie/Sprunggelenk. i = Nummer, H = Huellen {leg:(i,hx,hy), knee:(i,x,y)} ---- */
  const limb = (i, kind, hx, hy, len, w, c, H, x = {}) => { const k = kind === 'hind' ? [-1.35 * w, len * .56] : [0, len * .5];
    const up = kind === 'hind' ? `M${f(-2.5 * w)} -4C${f(-2.8 * w)} ${f(len * .2)} ${f(-2.5 * w)} ${f(len * .42)} ${f(-2.1 * w)} ${f(len * .56)}Q${f(-1.3 * w)} ${f(len * .66)} ${f(-.6 * w)} ${f(len * .56)}C${f(-.2 * w)} ${f(len * .4)} ${f(2.2 * w)} ${f(len * .24)} ${f(2 * w)} -4Z`
      : `M${f(-1.7 * w)} -4C${f(-1.6 * w)} ${f(len * .16)} ${f(-.9 * w)} ${f(len * .34)} ${f(-.8 * w)} ${f(len * .5)}Q0 ${f(len * .6)} ${f(.8 * w)} ${f(len * .5)}C${f(.9 * w)} ${f(len * .3)} ${f(1.7 * w)} ${f(len * .16)} ${f(1.7 * w)} -4Z`;
    const a = kind === 'hind' ? -.75 * w : -.72 * w, b = kind === 'hind' ? .75 * w : .72 * w, L2 = len - k[1], sh = kind === 'hind' ? .5 * w : 0;
    const lo = x.paw ? `M${f(a)} -1L${f(-.6 * w + sh)} ${f(L2 - 2.4)}Q${f(-.8 * w + sh)} ${f(L2)} ${f(-.3 * w + sh)} ${f(L2)}H${f(1.5 * w + sh)}Q${f(1.9 * w + sh)} ${f(L2 - 1.6)} ${f(.62 * w + sh)} ${f(L2 - 3.2)}L${f(b)} -1Q0 -${f(w)} ${f(a)} -1Z`
      : `M${f(a)} -1L${f(-.58 * w + sh)} ${f(L2 - 3.4)}L${f(-.85 * w + sh)} ${f(L2)}H${f(1 * w + sh)}L${f(.6 * w + sh)} ${f(L2 - 3.4)}L${f(b)} -1Q0 -${f(w)} ${f(a)} -1Z`;
    return {at:`translate(${hx} ${hy})`, w:H.leg && (s => H.leg(i, s)), d:up, c:x.up || c, in:x.inUp, kids:[{at:`translate(${f(k[0])} ${f(k[1])})`, w:H.knee && (s => H.knee(i, s)), d:lo, c:x.lo || c, in:x.hoof ? `<rect x="-20" y="${f(L2 - 3)}" width="40" height="5" fill="${x.hoof}"/>` : x.inLo}]}; };
  /* Schrittfolge fuer SMIL: cyc Sekunden, amp Grad, off Phase */
  const bend = u => Math.pow(Math.max(0, -Math.cos(u * 6.2832 + .35)), 1.2);
  const stride = (cyc, amp, off, kb = 34) => ({leg:(i, s) => { const p = off[i], v = []; for(let j = 0; j <= 8; j++) v.push([cyc * j / 8, f(amp * Math.sin((j / 8 + p) * 6.2832))]); return `<g>${mvL('rotate', cyc, v)}${s}</g>`; },
    knee:(i, s) => { const p = off[i], v = []; for(let j = 0; j <= 8; j++) v.push([cyc * j / 8, f(kb * bend(j / 8 + p))]); return `<g>${mvL('rotate', cyc, v)}${s}</g>`; }});
  const mvL = (type, T, k) => calm ? '' : `<animateTransform attributeName="transform" type="${type}" values="${k.map(q => q[1]).join(';')}" dur="${T}s" repeatCount="indefinite"/>`;
  const still = {};

  /* ===== Vierbeiner ===== */
  const deer = (q = {}) => { const o = q.o || '#14200f', p = {c:'#a86c38', s:'#7e4a24', lt:'#f0dcb8', far:'#6e4426', ant:'#e6cc9c', antF:'#bc9c6c', hoof:'#2c1c12', ...q.pal}, H = q.H || still, hd = H.head || (s => s), tl = H.tail || (s => s), er = H.ear || (s => s), stag = q.stag !== 0, sw = q.sw || 1.8;
    const ant = (d, c) => ({w:hd, under:L(d, o, 2.4 + sw * 2), top:L(d, c, 2.4)});
    return join([limb(0, 'hind', -10, -27, 27, 2.1, p.far, H, {hoof:p.hoof}), limb(1, 'front', 17.5, -27, 27, 2.1, p.far, H, {hoof:p.hoof})], o, sw)
      + join([stag && ant('M25 -63Q31 -69 30 -78Q30 -85 35 -90M30.500 -76Q36 -78 38 -84M29.500 -71Q35 -72 38 -76', p.antF),
        {w:hd, d:'M23 -62Q29 -70 32 -67Q31 -61 26 -58Z', c:p.s},
        {d:'M-23 -38Q-29 -41 -30 -34Q-28 -29 -22 -31Z', c:p.lt, w:tl},
        {d:'M-24 -33Q-24 -42 -12 -42Q0 -40 10 -43Q21 -43 21 -33Q21 -24 11 -22Q-2 -20.500 -13 -23Q-23 -24 -24 -33Z', c:p.c, in:F('M-26 -27Q-4 -21 24 -30V-14H-26Z', p.s, .75) + F('M-14 -24.500Q0 -20 12 -24Q0 -17 -14 -20Z', p.lt, .9) + (q.spots === 0 ? '' : F('M-27 -40Q-19 -40 -18 -32Q-19 -26 -26 -26Z', p.lt, .55))},
        {w:hd, d:'M4 -37Q12 -44 15 -57L27 -52Q26 -40 21 -31Q12 -24 4 -37Z', c:p.c, in:F('M28 -54Q24 -38 16 -26L26 -28Z', p.lt, .5) + F('M4 -30Q14 -30 20 -44L12 -24Z', p.s, .35)},
        limb(2, 'hind', -15.5, -27, 27, 2.2, p.c, H, {hoof:p.hoof}), limb(3, 'front', 11.5, -27, 27, 2.1, p.c, H, {hoof:p.hoof}),
        stag && ant('M21 -62Q14 -68 16 -78Q17 -86 24 -91M15.500 -77Q10 -79 8 -86M16 -71Q10 -72 7 -77', p.ant),
        {w:hd, d:'M14.500 -57Q14.500 -65 22 -65.500Q28 -65.500 31.500 -60L40 -55Q42.500 -50 37.500 -48.500L28 -47.500Q16 -48 14.500 -57Z', c:p.c, in:F('M26 -46Q32 -53 43 -52V-44H24Z', p.lt, .85), top:F('M37 -56.500L41 -54.600Q42 -52 40.500 -51.200Q38 -52.500 37 -56.500Z', o) + L('M33 -50.300L38.500 -50.800', o, 1) + eye(28, -58, 1.7, o)},
        q.big && {w:hd, top:L('M24.500 -61Q27.500 -63 30.500 -60.500', o, .8, .7) + F('M32 -59Q36 -57 38.500 -55.500L33 -54Q31 -56 32 -59Z', p.s, .45) + L('M17 -52Q15 -44 10 -38M20.500 -46Q19 -38 15.500 -32', p.s, 1.1, .75) + L('M22.500 -44l1.500 4M20.500 -39l1.500 4M18 -34.500l1.400 3.600', p.s, 1, .8)},
        {w:s => hd(er(s)), d:'M19 -61Q9 -68 3 -63Q7 -55.500 18 -56Z', c:p.c, in:F('M17 -60Q10 -63 6 -61.500Q10 -57.500 17 -57.500Z', '#e8b89a', .8)}], o, sw)
      + L('M-9.500 -29Q-11 -24 -13.500 -20M7.600 -30Q6.500 -26 8.600 -21', o, 1.5, .8)
      + (q.big ? L('M-20 -36Q-17 -31 -18 -26M-3 -25Q2 -24 6 -25M-1 -28.500Q3 -27.500 7 -29', p.s, 1.1, .8) + F('M-19 -40Q-8 -40.500 4 -40Q-6 -37 -18 -37.500Z', '#fff', .7) : '')
      + (q.spots === 0 ? '' : [[-13, -37], [-8, -34], [-3, -38], [-12, -31], [2, -35]].map(a => C(a[0], a[1], 1.4, p.lt, .75)).join('')); };

  const goat = (q = {}) => { const o = q.o || '#181c2a', p = {c:'#8c6c4c', s:'#6a4e34', lt:'#c8b090', far:'#5c4632', horn:'#c4ae88', hornF:'#8a7658', hoof:'#2e2018', ...q.pal}, H = q.H || still, hd = H.head || (s => s), sw = q.sw || 1.8;
    const horn = 'M31 -60Q30 -84 10 -87Q-3 -87 -9 -77Q3 -81 12 -77Q22 -72 23 -58Z', rid = L('M28 -72L22.500 -68M24 -80L18.500 -74M16 -85.500L13 -78M7 -86.500L6 -79.500', '#7a6748', 1.7);
    return join([limb(0, 'hind', -8, -25, 25, 2.3, p.far, H, {hoof:p.hoof}), limb(1, 'front', 16.5, -25, 25, 2.3, p.far, H, {hoof:p.hoof})], o, sw)
      + join([{w:s => hd(`<g transform="translate(4 0)">${s}</g>`), d:horn, c:p.hornF, in:rid}, {d:'M-20 -40Q-26 -45 -31 -43Q-31 -36 -20 -33Z', c:p.s, w:H.tail},
        {d:'M-23 -31Q-23 -41 -11 -40Q0 -38 9 -41Q21 -41 20 -30Q18 -20 8 -19Q-4 -17 -14 -20Q-22 -22 -23 -31Z', c:p.c, in:F('M-26 -25Q-4 -18 22 -27V-12H-26Z', p.s, .7) + F('M-16 -22Q-2 -17 10 -21Q0 -14 -16 -17Z', p.lt, .95)},
        {w:hd, d:'M4 -36Q12 -44 18 -57L32 -49Q30 -36 22 -27Q11 -22 4 -36Z', c:p.c, in:F('M33 -50Q30 -36 18 -24L30 -26Z', p.s, .45)},
        limb(2, 'hind', -14, -25, 25, 2.5, p.c, H, {hoof:p.hoof}), limb(3, 'front', 10.5, -25, 25, 2.4, p.c, H, {hoof:p.hoof}),
        {w:hd, d:horn, c:p.horn, in:rid}, {w:hd, d:'M37 -47Q38 -40 34 -35Q31 -40 31 -46Z', c:p.far},
        {w:hd, d:'M18 -54Q19 -62 26 -63Q32 -63 35 -58L42 -52Q44 -47 40 -46L31 -45Q21 -45 18 -54Z', c:p.hd || '#9c7c5a', in:F('M28 -43Q34 -51 45 -50V-42H28Z', p.lt, .55), top:F('M40 -53.500Q44 -51.500 43 -48.500L39.600 -49.600Z', o) + eye(31.5, -55.5, 1.6, o)},
        {w:hd, d:'M22 -57Q13 -61 8 -56Q13 -51 21 -53Z', c:p.c, in:F('M20 -56Q14 -58 10.500 -56Q15 -53.500 20 -54Z', '#caa088', .8)}], o, sw)
      + L('M-8 -27Q-9 -22 -11.500 -18M6.300 -28Q5.200 -24 7.400 -19', o, 1.5, .8); };

  /* Wolf, Fuchs, Fennek: k = 'wolf' | 'fox' | 'fennec' */
  const canine = (k, q = {}) => { const fx = k !== 'wolf', fn = k === 'fennec', o = q.o || '#14101a', H = q.H || still, hd = H.head || (s => s), sw = q.sw || 1.8;
    const p = {...(fn ? {c:'#e4b872', s:'#bc8a48', lt:'#fbf0da', far:'#a87a44', sock:'#c89858', ear:'#d8907a'} : fx ? {c:'#e0803a', s:'#b0561e', lt:'#fdf2e0', far:'#8e4218', sock:'#3a221c', ear:'#4a2a20'} : {c:'#8a90a4', s:'#5e6478', lt:'#d4d8e2', far:'#4c5164', sock:'#747a8e', ear:'#c09aa0'}), ...q.pal}, g = fx ? 22 : 25, w = fx ? 1.8 : 2.1;
    const leg = (i, kind, x, c) => limb(i, kind, x, -g - 1, g + 1, w, c, H, {paw:1, lo:fx ? p.sock : i < 2 ? p.far : p.c, up:c});
    const tail = fx ? {d:'M-20 -35Q-31 -42 -43 -34Q-54 -25 -54 -13Q-45 -10 -37 -17Q-28 -24 -20 -28Z', c:p.c, in:F('M-60 -30L-47 -27L-49 -22L-43 -20L-46 -8H-60Z', p.lt) + F('M-56 -10Q-40 -14 -20 -30V-8Z', p.s, .5)}
      : {d:'M-21 -37Q-33 -40 -39 -29Q-43 -20 -41 -10Q-37 -12 -35 -15Q-34 -13 -32 -12Q-30 -22 -20 -29Z', c:p.c, in:F('M-44 -16Q-34 -16 -22 -34L-26 -8H-44Z', p.s, .65)};
    const ear = fn ? ['M19 -45Q8 -58 8 -69Q23 -66 29 -50Z', 'M20 -49Q12 -58 11.500 -65Q21 -62 26 -51Z', 'M27 -48Q28 -62 36 -68Q38 -57 33 -46Z'] : fx ? ['M18.500 -46Q16 -55 18 -63Q26 -59 29 -49Z', 'M21 -50Q19.500 -55 20 -59.500Q24.500 -56 26 -50.500Z', 'M27 -49Q28 -57 32 -61Q35 -54 33 -47Z'] : ['M19 -48Q18 -56 20 -62Q27 -58 29 -51Z', 'M21.500 -51Q21 -55 21.700 -58Q25 -55.500 26 -52Z', 'M27 -51Q29 -57 32 -60Q34 -55 33 -49Z'];
    const head = fx ? 'M17 -44Q18 -52 27 -51.500Q32 -51 35 -46.500L46 -40.500Q47.500 -37.500 44 -36.500L34 -34.500Q30 -32 24 -32Q15 -35 17 -44Z' : 'M17 -46Q19 -54 28 -53.500Q33 -53 36.500 -47.500L45.500 -44Q48.500 -39.500 44.500 -38L36 -35.500Q31 -33 24 -34Q15 -38 17 -46Z';
    return join([leg(0, 'hind', -10, p.far), leg(1, 'front', 17.5, p.far)], o, sw)
      + join([{...tail, w:H.tail}, {w:hd, d:ear[2], c:p.s},
        {d:fx ? 'M-24 -30Q-24 -37 -13 -37Q2 -36 12 -39Q22 -39 22 -30Q21 -21 12 -19.500Q0 -22 -12 -21.500Q-23 -22 -24 -30Z' : 'M-25 -32Q-25 -40 -14 -40Q2 -39 12 -43Q23 -42 23 -31Q22 -20 12 -19Q0 -23.500 -12 -23.500Q-24 -23 -25 -32Z', c:p.c, in:F('M-27 -27Q0 -23 26 -29V-12H-27Z', p.s, .7) + (fx ? F('M6 -20Q18 -20 24 -32V-12H4Z', p.lt, .9) : F('M-20 -40Q0 -36 14 -44V-46H-20Z', p.s, .8))},
        {w:hd, d:fx ? 'M3 -36Q10 -44 18 -48L31 -38Q28 -27 20 -23Q9 -21 3 -36Z' : 'M1 -38Q8 -48 19 -51L32 -40Q30 -32 26 -29L25 -25L21 -26L18 -21L14 -24Q5 -26 1 -38Z', c:p.c, in:F(fx ? 'M36 -40Q26 -36 22 -28L16 -18L34 -18Z' : 'M36 -38Q28 -34 25 -28L17 -17L34 -18Z', p.lt, .95) + (fx ? '' : F('M0 -40Q10 -44 20 -52L14 -54L-2 -44Z', p.s, .8))},
        leg(2, 'hind', -16.5, p.c), leg(3, 'front', 11, p.c),
        {w:hd, d:ear[0], c:p.c, in:F(ear[1], p.ear)},
        {w:hd, d:head, c:p.c, in:F(fx ? 'M16 -34Q25 -40 33 -42Q40 -41.500 48 -40V-30H16Z' : 'M18 -34Q26 -41 35 -42L48 -41V-32H18Z', p.lt) + (fx ? '' : F('M29 -55H38V-46L35 -48.500Q31 -51 28 -51Z', p.s, .6)),
          top:C(45, fx ? -39.4 : -42.2, 1.9, o) + L(fx ? 'M36 -37L43 -37.800' : 'M36 -39L43.500 -40', o, 1.1) + (fx ? eye(31, -43.8, 1.6, o) : C(32, -46.2, 1.7, '#ffd45a') + C(32.4, -46.2, .95, o) + L('M29.600 -48.800L34.500 -47.200', o, 1.3))}], o, sw)
      + L('M-10 -26Q-11 -22 -13 -19M7.200 -28Q6 -24 8.200 -19', o, 1.4, .75); };

  /* Kamel: Schrittbeine, gemeinsame Kopf-Hals-Bewegung; load/rider wie bisher */
  const camel = (q = {}) => { const o = q.o || '#3a1c10', p = {c:'#cc8e4e', s:'#a4692f', lt:'#ecc48c', far:'#96602c', hoof:'#4e3018', ...q.pal}, H = q.walk ? stride(q.walk, 15, [.5, .75, 0, .25], 30) : (q.H || still), hd = H.head || (q.hd || (s => s)), sw = q.sw || 2, dr = q.drink;
    const lg = (i, kind, x, c) => limb(i, kind, x, -33, 33, 2.3, c, H, {hoof:p.hoof});
    const neck = dr ? 'M8 -47Q21 -52 30 -38Q34 -26 41 -17L49 -10Q46 -3 38 -6Q30 -12 25 -23Q19 -30 8 -28Z' : 'M8 -46Q19 -48 24 -57Q27 -66 32 -73L43 -68Q38 -58 37 -49Q34 -35 23 -29Q10 -27 8 -46Z';
    const head = dr ? 'M38 -17Q44 -22 50 -16L58 -5Q60 1 55 3Q50 4 46 -1Q37 -4 36 -10Q36 -14 38 -17Z' : 'M31 -72Q32 -80 40 -80Q46 -80 50 -76L59 -73Q62 -69 59 -66Q57 -63 52 -64L43 -65Q33 -64 31 -72Z';
    const face = dr ? eye(46, -11, 1.5, o) + L('M52 -.500L56.500 -1.500', o, 1.1) + C(56.6, -4.2, .9, o) : eye(43.5, -74, 1.6, o) + L('M41 -75.800Q43.500 -77.600 46.400 -75.400', o, 1.1) + C(58, -71, .9, o) + L('M52 -67L58.500 -67.600', o, 1.1);
    const ear = dr ? 'M40 -17Q36 -24 31 -23Q31 -17 37 -13Z' : 'M36 -78Q31 -85 28 -83Q29 -77 34 -74Z';
    return join([lg(0, 'hind', -9.5, p.far), lg(1, 'front', 19.5, p.far)], o, sw)
      + (q.tail || (s => s))(L('M-25 -45Q-33 -41 -32 -29', o, 5.6) + L('M-25 -45Q-33 -41 -32 -29', p.s, 2) + F('M-34.500 -31Q-32 -34 -29.500 -31L-31 -22Q-33 -21 -34 -23Z', o))
      + join([{w:hd, d:neck, c:p.c, in:dr ? F('M24 -20Q32 -8 40 -4L22 -2Z', p.s, .5) : F('M44 -68Q38 -50 28 -34L20 -26L42 -30Z', p.s, .5)},
        {d:'M-27 -38Q-28 -50 -17 -53Q-14 -64 -7 -65.500Q0 -65 4 -54Q13 -52 21 -48Q28 -40 23 -31Q12 -25 -6 -26Q-26 -26 -27 -38Z', c:p.c, in:F('M-30 -34Q-4 -26 28 -36V-20H-30Z', p.s, .7) + F('M-14 -55Q-12 -62 -6 -63Q-10 -60 -11 -54Z', p.lt, .5)},
        lg(2, 'hind', -17.5, p.c), lg(3, 'front', 12.5, p.c),
        {w:hd, d:head, c:p.c, in:dr ? F('M46 6Q48 -2 62 -4V8H44Z', p.lt, .7) : F('M50 -62Q50 -69 64 -71V-60H48Z', p.lt, .7), top:face}, {w:hd, d:ear, c:p.c}], o, sw)
      + L('M-10.500 -36Q-12 -30 -14.500 -25M8 -36Q6.800 -31 9 -25', o, 1.5, .7)
      + (q.load ? join([{d:'M-20.500 -50Q-17 -67 -7 -68.500Q3 -67.500 7 -52L8 -35Q-6 -31 -20 -36Z', c:q.load, in:F('M0 -70Q6 -50 6 -30H14V-70Z', '#000', .18) + L('M-20 -43Q-6 -39 8 -42', '#ffe0a0', 2, .9) + L('M-18 -47.500Q-6 -44 7 -46.500', '#ffe0a0', 1, .6)}], o, sw) : ''); };

  /* Eichhoernchen (sitzt und huepft) */
  const squirrel = (q = {}) => { const o = q.o || '#140c12', p = {c:'#c8703a', s:'#93481c', lt:'#f6e2c2', ...q.pal}, H = q.H || still, hd = H.head || (s => s), sw = q.sw || 1.5;
    return join([{w:H.tail, d:'M-3 -4Q-17 1 -22 -13Q-26 -28 -17 -37Q-7 -44 0 -36Q4 -28 -3 -26Q-9 -28 -10 -21Q-10 -13 -1 -11Z', c:p.c, in:F('M-28 -20Q-20 -2 -2 -6L-6 4H-28Z', p.s, .6) + L('M-17 -11Q-20 -24 -13 -33Q-9 -37 -5 -35', p.lt, 1.8, .3)}, {w:hd, d:'M11 -31Q12 -38 15.500 -40Q18 -35 16 -30Z', c:p.s}], o, sw)
      + join([{d:'M-8 -3Q-12 -14 -4 -20Q4 -26 10 -21Q14 -13 9 -4Q5 0 -3 0Q-7 0 -8 -3Z', c:p.c, in:F('M5 -22Q10 -12 3 0H16V-22Z', p.lt, .95) + F('M-12 -6Q-4 -1 6 -3V4H-12Z', p.s, .55)}, {d:'M-7 -1Q-7 -10 0 -10Q6 -9 5 -3L9 -2Q11 0 9 1H-5Q-7 1 -7 -1Z', c:p.c, in:F('M-8 -1H12V3H-8Z', p.s, .6)},
        {w:hd, d:'M2 -24Q2 -34 11 -34.500Q17 -34 20 -28L23 -25Q23.500 -21 19 -20Q11 -16.500 5 -18.500Q2 -20 2 -24Z', c:p.c, in:F('M8 -16Q12 -23 24 -23.500V-14H8Z', p.lt)  , top:C(22.6, -25, 1.3, o) + eye(14.5, -27.6, 1.9, o)}, {w:hd, d:'M4 -30Q1 -38 3.500 -42Q9 -39 11 -32Z', c:p.c, in:F('M5.500 -32Q4 -36.500 4.500 -39Q8 -36.500 9 -32.500Z', '#e8a888', .8)},
        {d:'M4 -16Q10 -13 14 -13.500Q16 -11.500 13.500 -10Q8 -8.500 3 -12Z', c:p.c}], o, sw) + L('M-3 -10Q4 -11 5 -4', o, 1.2, .7); };

  const lizard = (q = {}) => { const o = q.o || '#161c10', p = {c:'#94b64e', s:'#5e7e2e', lt:'#e4e09a', far:'#4e6826', ...q.pal}, H = q.H || still, hd = H.head || (s => s), sw = q.sw || 1.3;
    const lg = (i, x, y, c, fr) => ({at:`translate(${x} ${y})`, w:H.leg && (s => H.leg(i, s)), d:fr ? 'M-2.500 -1.500L3.500 2.500L1.500 5.600L6 6Q7.500 7.400 5.500 7.800L-1 7.600L-.800 4L-3.500 1Z' : 'M2.500 -1.500L-4 1.500L-2 5L-3.500 7.600L2.500 7.900Q3.800 6.600 1.800 5.900L.800 5.400L.500 3L3.500 1.500Z', c});
    return join([lg(0, -7, -6, p.far), lg(1, 8, -6.5, p.far, 1)], o, sw)
      + join([{w:H.tail, d:'M-9 -9Q-22 -9 -31 -4.500Q-39 0 -48 -3Q-38 3.500 -28 1Q-18 -2 -9 -2.500Z', c:p.c, in:F('M-50 0Q-28 1 -8 -5V6H-50Z', p.s, .65) + F('M-14 -10l3 5l-4 2ZM-21 -9l2.500 5l-4 1.500ZM-28 -7l2 4.500l-3.500 1Z', p.s, .8)},
        {d:'M-13 -6Q-10 -11 2 -10.500Q11 -11 14 -8Q15 -3.500 11 -2.500Q-2 -.800 -11 -2.500Z', c:p.c, in:F('M-16 -4Q0 -1.500 16 -5V2H-16Z', p.lt, .9) + F('M-8 -12l3 5.500l-4 2ZM-1 -12l3 5.500l-4 2ZM6 -12l3 5.500l-4 2Z', p.s, .8)},
        {w:hd, d:'M8 -9.500Q14 -14.500 20 -13Q28 -11 30 -7.500Q29 -4.500 22 -4Q12 -3 8 -4Z', c:p.c, in:F('M10 -3Q20 -7.500 32 -7V0H10Z', p.lt, .9), top:L('M21 -6.200Q26 -6 29 -7', o, .9) + C(19, -10.3, 2, '#ffd45a') + C(19.5, -10.3, 1, o)}, lg(2, -8, -4.5, p.c), lg(3, 7, -5, p.c, 1)], o, sw)
      + F('M-16.500 -8Q-12 -8.500 -8.500 -8.600V-4.200Q-12 -3.600 -16.500 -3.600Z', p.c); };   // Schwanzansatz ohne Trennkante

  /* ===== Voegel im Flug: Koerper seitlich, ferner Fluegel hinten, naher vorn; Arm und Hand getrennt beweglich =====
     fl = {T, up:[[t, Stauchung], ..]} fuer SMIL oder q.H.wing(i, s) / q.H.hand(i, s) */
  /* u = Hoehe der Schwingen: 1 oben, 0 Segeln, -1 unten; ergibt je Fluegel die Stauchung (i = 1: naher Fluegel) */
  const lift = (i, u) => f(i ? -.7 + (u > 0 ? 1.1 : .36) * u : .74 + (u > 0 ? .36 : 1.02) * u);
  const flap = (T, k, b) => ({wing:(i, s) => `<g>${mv('scale', T, k.map(([t, u]) => [t, `1 ${lift(i, u)}`]), b)}${s}</g>`,
    hand:(i, s) => `<g>${mv('rotate', T, k.map(([t, u], j) => { const pr = k[j ? j - 1 : k.length - 2][1]; return [t, f(Math.max(-1, Math.min(1, pr - u)) * -9)]; }), b)}${s}</g>`});
  const fly = (B, q, o, sw) => { const H = q.H || {}, wn = (i, s) => H.wing ? H.wing(i, s) : `<g transform="scale(1 ${lift(i, 0)})">${s}</g>`;
    const wing = i => { const W = B.wing, c = i ? B.c : B.far, z = i ? B.near : B.farAt; return {at:`translate(${z[0]} ${z[1]}) rotate(${i ? -(z[2] || 0) : z[2] || 0}) scale(${B.wz || 1})`, w:s => wn(i, s), d:W.arm, c, in:W.armIn && W.armIn(i ? B.fe : B.feF), kids:[{at:`translate(${W.piv[0]} ${W.piv[1]})`, w:H.hand && (s => H.hand(i, s)), d:W.hand, c, in:W.handIn && W.handIn(i ? B.fe : B.feF)}]}; };
    return join([wing(0)], o, sw) + join([...B.back, B.body, ...(B.front || []), wing(1)], o, sw) + (B.top || ''); };
  /* breite Schwinge mit Fingerfedern, zeigt nach oben, Vorderkante rechts; Handgelenk bei piv */
  const wRap = {piv:[-1, -21], arm:'M7 4Q11 -12 4 -25Q-6 -25 -11 -21Q-17 -12 -17 0Q-8 7 7 4Z', hand:'M5 -3Q5 -14 -5 -29Q-8 -28 -8.500 -23L-12 -27Q-15 -25 -14 -19L-18 -21.500Q-20 -19 -18 -13L-21.500 -13.500Q-22 -7 -14 1Q-4 6 5 -3Z',
    armIn:c => F('M-20 6Q-12 -8 -12 -26H-24V10Z', c) + L('M-7 4Q-3 -8 -5 -20M0 5Q4 -8 1 -22', c, 1.2, .7), handIn:c => F('M-6 -31L-3 -20Q-10 -6 -14 4L-26 0L-24 -32Z', c)};
  const eagle = (q = {}) => { const o = q.o || '#171a28', p = {c:'#7c5434', s:'#54351f', far:'#5e3e26', fe:'#4a2f1c', feF:'#3a2416', hd:'#f6eedc', hs:'#d4c4a4', bk:'#f0b030', ...q.pal};
    return fly({c:p.c, far:p.far, fe:p.fe, feF:p.feF, wz:1.28, wing:wRap, near:[-2, 0, 6], farAt:[3, -5, 14],
      back:[{d:'M-14 -3L-32 -8Q-33 -5 -31 -3.500Q-35 -2 -34 0Q-35 3 -31.500 4Q-32 7 -29 8L-12 5Z', c:p.tl || p.hd, in:F('M-36 4Q-22 3 -10 4V10H-36Z', p.hs) + L('M-32 -3.200L-18 -.500M-32 4L-18 2.500', p.hs, 1)}, {d:'M-7 5Q-10 9 -14 9Q-11 11 -7 10.500Q-1 11 3 6Z', c:p.bk}],
      body:{d:'M-20 1Q-12 -7 2 -8.500Q13 -9 18 -5Q20 1 13 5Q4 9 -8 7Q-16 5 -20 1Z', c:p.c, in:F('M-22 3Q0 6 20 0V12H-22Z', p.s, .8)},
      front:[{d:'M11 -8Q14 -14.500 22 -14.500Q29 -14 30 -8Q30 -2 23 1L20 4L17.500 1.500L13 3.500L12.500 -1L8 -1.500Z', c:p.hd, in:F('M10 0Q22 -1 30 -7V6H8Z', p.hs, .8)}, {d:'M28 -11.500Q36 -12 37 -4Q33.500 -6 29 -5Z', c:p.bk, in:F('M28 -7Q34 -8 38 -3H28Z', '#c07c14', .7)}],
      top:C(25, -9.4, 1.6, o) + C(25.5, -10, .5, '#fff', .9) + L('M22 -12L28.500 -10.400', o, 1.5)}, q, o, q.sw || 1.8); };
  const vulture = (q = {}) => { const o = q.o || '#34160e', p = {c:'#5c4238', s:'#3e2a24', far:'#46302a', fe:'#352420', feF:'#2a1b18', hd:'#dc9c84', hs:'#b46e5c', ruff:'#f0e2c8', bk:'#e8d0a0', ...q.pal};
    return fly({c:p.c, far:p.far, fe:p.fe, feF:p.feF, wz:1.28, wing:wRap, near:[-2, 0, 4], farAt:[3, -5, 12],
      back:[{d:'M-14 -3L-28 -6L-29 -2L-31 1L-28 5L-12 5Z', c:p.fe}, {d:'M12 -5Q18 -5 20 -1Q23 1 26 -2L29 2Q24 7 18 5Q12 4 12 -5Z', c:p.hd, in:F('M12 3Q22 5 30 1V9H12Z', p.hs, .8)}],
      body:{d:'M-20 1Q-12 -7 2 -8.500Q13 -9 17 -5Q19 1 13 5Q4 9 -8 7Q-16 5 -20 1Z', c:p.c, in:F('M-22 3Q0 6 20 0V12H-22Z', p.s, .8)},
      front:[{d:'M10 -8Q14 -11 17 -7.500Q20 -5.500 18.500 -2Q20 1 17 3Q15 6.500 11 5Q13 -1 10 -8Z', c:p.ruff}, {d:'M23 -3Q24 -7.500 29 -7Q33 -6 33 -2Q32 2 27.500 2.500Q23.500 2 23 -3Z', c:p.hd}, {d:'M32 -5Q38.500 -4 38 2.500Q35 1 32 .500Z', c:p.bk}],
      top:C(29.5, -3.6, 1.3, o) + L('M27 -5.800L31.500 -5', o, 1.2)}, q, o, q.sw || 1.8); };
  const crow = (q = {}) => { const o = q.o || '#0c0e18', p = {c:'#3e4668', s:'#262c46', far:'#2a304c', fe:'#222840', feF:'#1a1f34', bk:'#5a6078', ...q.pal};
    return fly({c:p.c, far:p.far, fe:p.fe, feF:p.feF, wing:{...wRap}, near:[-1, 0, 8], farAt:[3, -4, 14],
      back:[{d:'M-13 -3L-27 -7Q-31 -3 -30 1Q-30 6 -26 7L-11 4Z', c:p.s}],
      body:{d:'M-18 0Q-10 -6.500 2 -7.500Q12 -8 16 -5Q18 0 12 4Q4 7.500 -7 6Q-14 4.500 -18 0Z', c:p.c, in:F('M-20 2Q0 5 20 -1V10H-20Z', p.s, .8)},
      front:[{d:'M9 -7Q12 -13 19 -13Q25.500 -12.500 26 -7Q25.500 -1.500 19 1Q12 4 9 -7Z', c:p.c}, {d:'M24.500 -10Q31 -10.500 36.500 -5Q30 -3.500 24.500 -4Z', c:p.bk, in:L('M24 -7L36 -5.500', o, 1)}],
      top:C(21, -8.4, 1.7, '#e8ecff') + C(21.4, -8.4, 1, o)}, q, o, q.sw || 1.6); };
  const owlFly = (q = {}) => { const o = q.o || '#181008', p = {c:'#9c7a50', s:'#74562f', far:'#7a5c38', fe:'#6a4c2a', feF:'#553c22', lt:'#ead8b4', ...q.pal};
    return fly({c:p.c, far:p.far, fe:p.fe, feF:p.feF, wing:{piv:[-1, -19], arm:'M8 4Q12 -10 5 -23Q-7 -24 -13 -19Q-19 -10 -18 1Q-8 8 8 4Z', hand:'M6 -3Q8 -15 -2 -26Q-9 -29 -13 -23Q-17 -24 -18 -18Q-22 -17 -21 -11Q-22 -5 -14 2Q-4 6 6 -3Z', armIn:c => F('M-22 8Q-14 -6 -14 -24H-26V10Z', c) + L('M-6 -2Q1 -4 7 -1M-8 -10Q0 -12 8 -9', c, 1.8, .8), handIn:c => F('M-16 -30L-9 -14Q-10 -4 -14 6L-28 0Z', c) + L('M-8 -6Q-2 -8 5 -7M-9 -14Q-3 -17 3 -15', c, 1.8, .8)}, near:[-3, 0, 6], farAt:[1, -4, 12],
      back:[{d:'M-13 -3L-25 -5L-27 0L-25 5L-11 4Z', c:p.s}],
      body:{d:'M-18 0Q-10 -8 2 -9Q14 -9 17 -4Q18 3 11 6Q2 9 -8 7Q-15 5 -18 0Z', c:p.c, in:F('M-20 3Q0 5 20 -1V12H-20Z', p.lt, .85) + L('M-6 5q2 2 4 0M0 6q2 2 4 0M6 4.500q2 2 4 0', p.s, 1.2)},
      front:[{d:'M7 -6Q8 -16 18 -16.500Q28 -16 28 -5.500Q27 4 18 5Q8 4 7 -6Z', c:p.c, in:F('M14 -6Q14 -13.500 20.500 -13.500Q27 -13 27 -5.500Q26 2.500 20 2.500Q14 1.500 14 -6Z', p.lt)}, {d:'M9 -13L10 -22L17 -16Z', c:p.c}],
      top:C(18.6, -6.8, 2.5, '#ffd45a') + C(18.9, -6.8, 1.4, o) + C(24.6, -6.8, 2, '#ffd45a') + C(24.8, -6.8, 1.2, o) + F('M20.500 -4.500H23.700L22.400 -.500Z', '#e8a030') + L('M15.500 -9.800Q19 -11 21.600 -8.600Q24 -11 26.600 -9.400', p.s, 1.3)}, q, o, q.sw || 1.6); };
  /* Fledermaus von der Seite, Kopf voran: Schulter, Handgelenk (piv) und Fingerstrahlen; Schwanzhaut und Fuesse hinten */
  /* Fluegel schlagen weiter durch als beim Vogel: oben stehen beide als V */
  const batLift = (i, u) => f(i ? -.2 + (u > 0 ? .78 : .9) * u : .42 + (u > 0 ? .62 : .87) * u);
  const wBat = {piv:[5, -18], arm:'M6 3Q10 -8 8 -18L4 -22Q-6 -17 -18 -13Q-13 -5 -16 4Q-9 1 -6 6Q0 7 6 3Z', hand:'M3 0Q9 -15 1 -34Q-4 -25 -14 -26Q-11 -17 -23 -13Q-17 -4 -23 5Q-12 5 -2 4Z',
    armIn:c => L('M3 3L0 -8L5 -18M5 -18L-18 -13M0 -8L-6 6', c, 1.4, .75), handIn:c => L('M0 0L1 -34M0 0L-14 -26M0 0L-23 -13M0 0L-23 5', c, 1.3, .75)};
  const bat = (q = {}) => { const o = q.o || '#0c0714', p = {c:'#6a5280', s:'#4a3860', lt:'#8a72a0', m:'#46325e', mf:'#35264a', ey:'#ffd86a', ear:'#8a5c7c', ...q.pal}, T = q.T || .5, b = q.b || 0;
    /* Abschlag gestreckt, Aufschlag im Handgelenk angewinkelt */
    const H = q.H || {wing:(i, s) => calm ? `<g transform="scale(1 ${batLift(i, .55)})">${s}</g>` : `<g>${mv('scale', T, [[0, `1 ${batLift(i, 1)}`], [T / 2, `1 ${batLift(i, -1)}`], [T, `1 ${batLift(i, 1)}`]], b)}${s}</g>`,
      hand:(i, s) => `<g>${mv('rotate', T, [[0, '7'], [T / 2, '-24'], [T, '7']], b + T * .75)}${s}</g>`};
    const B = fly({c:p.m, far:p.mf, fe:p.c, feF:p.s, wz:1.24, wing:wBat, near:[1, 0, 8], farAt:[5, -4, 14],
      back:[{d:'M-10 -2L-24 1L-20 3.500L-25 6.500L-9 6Z', c:p.mf, in:L('M-9 2L-24 1M-9 4L-25 6.500', p.s, 1.2)}, {d:'M17 -11Q16.500 -21 21.500 -26Q26 -18 22.500 -10Z', c:p.s}],
      body:{d:'M-14 2Q-9 -6 3 -8Q13 -9 17 -4Q18 2 12 6Q9 9 6 7.500Q-6 9 -14 2Z', c:p.c, in:F('M-16 3Q0 6 19 0V12H-16Z', p.s, .8)},
      front:[{d:'M10 -7Q12 -14.500 20 -14.500Q25 -14.500 26.500 -10.500L29.300 -8.600Q31 -6 28.800 -3.800Q25.500 -1.200 22 0L20 3.500L17.500 1.500L14 4L13 0Q9.500 -2 10 -7Z', c:p.c, in:F('M12 3Q20 -4 34 -5V8H10Z', p.lt, .55)}, {d:'M11.500 -10Q5 -20 7.500 -29.500Q17.500 -24 19 -12.500Z', c:p.c, in:F('M12.800 -12Q8.600 -19 9.300 -25.500Q15.500 -20.500 16.800 -13Z', p.ear, .8)}],
      top:C(22.4, -8.8, 1.7, p.ey) + C(22.9, -8.8, .9, o) + C(29, -7.4, 1, o) + L('M29 -4.600Q26 -3.400 23.500 -4.600', o, .9) + F('M25.800 -4L26.500 -1.500L27.500 -4.300Z', '#f4ecdc')}, {H}, o, q.sw || 1.5);
    return q.H || calm ? B : `<g>${mv('translate', T, [[0, '0 1.500'], [T / 2, '0 -1.500'], [T, '0 1.500']], b)}${B}</g>`; };
  /* ferner Kleinvogel: reine Silhouette mit Kopf, Schnabel, Schwanz und schlagenden Fluegeln */
  const speck = (c, T = .8, b = 0) => { const w = i => `<g transform="translate(${i ? 0 : 1} -1)"><g>${mv('scale', T, [[0, '1 1'], [T * .45, '1 -.700'], [T, '1 1']], b)}<path d="M3 1Q3 -4 -3 -9Q-7 -7 -5 0Z"/></g></g>`; return `<g fill="${c}">${w(0)}<path d="M-6 0L-11 -2L-10.500 1.600L-5 1.500Q0 3 5 1Q7.500 .500 8 -.600L10.500 -1L8 -1.900Q6 -3.600 3.600 -2.200Q-1 -2.600 -6 0Z"/><g opacity=".85">${w(1)}</g></g>`; };

  /* 30.12. (Nutzer): nie im Bild wenden. Der Vogel fliegt ganz aus dem Bild, bleibt PA Sekunden weg und kommt gespiegelt auf etwas anderer Hoehe zurueck.
     cx/rx bestimmen nur noch, wo er beim Oeffnen der Szene ist, ry den sanften Auf- und Abtrieb. Breite der Szenen: 1280 */
  const circle = (s, T, cx, cy, rx, ry, b, z) => { if(calm) return `<g transform="translate(${cx} ${cy - ry}) scale(${z})">${s}</g>`;
    const M = 60 + 70 * z, v = 26 + 20 * z, W = 1280 + 2 * M, t1 = W / v, PA = 8, G = 2 * (t1 + PA), N = 12, k = [], h = [];
    for(const d of [1, -1]){ const t0 = d > 0 ? 0 : t1 + PA, y0 = cy - d * ry * .5; for(let i = 0; i <= N; i++){ const u = i / N; k.push(`${f(d > 0 ? W * u - M : 1280 + M - W * u)} ${f(y0 + Math.sin(u * 7.5 + (d > 0 ? 0 : 2)) * ry * .6)}`); h.push(((t0 + t1 * u) / G).toFixed(4)); } }
    k.push(k[0]); h.push(1); const x0 = Math.max(0, cx - rx * .6), an = f(b % 2 ? t1 + PA + (1280 + M - x0) / v : (x0 + M) / v);   // ungerades b: startet in Gegenrichtung (zwei Voegel im Bild fliegen nicht hintereinander her)
    return `<g><animateTransform attributeName="transform" type="translate" values="${k.join(';')}" keyTimes="${h.join(';')}" dur="${f(G)}s" begin="-${an}s" repeatCount="indefinite"/><g><animateTransform attributeName="transform" type="scale" calcMode="discrete" values="${z} ${z};${-z} ${z}" keyTimes="0;${((t1 + PA / 2) / G).toFixed(4)}" dur="${f(G)}s" begin="-${an}s" repeatCount="indefinite"/>${s}</g></g>`; };
  /* Flug auf einer weichen Bahn durch pts (q.open: von Rand zu Rand, sonst geschlossen): Figur schaut immer in Flugrichtung,
     dreht im Umkehrpunkt durch und neigt sich beim Steigen und Sinken. q.top: Figur von oben (Schmetterling), neigt nur den Kopf in Flugrichtung */
  const route = (s, pts, q) => { const n = pts.length, P = i => q.open ? pts[Math.max(0, Math.min(n - 1, i))] : pts[(i + n) % n], D = [], seg = q.open ? n - 1 : n, z = q.z || 1;
    for(let i = 0; i < seg; i++) for(let k = 0; k < 24; k++){ const t = k / 24, [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
      D.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); }
    D.push(P(seg)); const len = [0]; for(let i = 1; i < D.length; i++) len.push(len[i - 1] + Math.hypot(D[i][0] - D[i - 1][0], D[i][1] - D[i - 1][1]));
    const N = seg * 8, X = []; for(let i = 0, k = 0; i <= N; i++){ const l = len[len.length - 1] * i / N; while(k < D.length - 2 && len[k + 1] < l) k++; const u = (l - len[k]) / (len[k + 1] - len[k] || 1); X.push([0, 1].map(j => D[k][j] + (D[k + 1][j] - D[k][j]) * u)); }
    const at = i => q.open ? X[Math.max(0, Math.min(N, i))] : X[(i + N) % N], cl = (v, m) => Math.max(-m, Math.min(m, v));
    const M = X.map((x, i) => { const a = at(i - 1), b = at(i + 1), vx = b[0] - a[0], vy = b[1] - a[1], h = vx / (Math.hypot(vx, vy) || 1);
      return [`${f(x[0])} ${f(x[1])}`, q.top ? `${z}` : `${f(cl(h * 3.5, 1) * z)} ${z}`, q.top ? f(h * 68) : f(cl(Math.atan2(vy, Math.abs(vx)) * 40, 24))]; });
    if(calm){ const m = M[Math.round(N * .4)]; return `<g transform="translate(${m[0]}) scale(${m[1]}) rotate(${m[2]})">${s}</g>`; }
    const an = (ty, i) => `<animateTransform attributeName="transform" type="${ty}" values="${M.map(m => m[i]).join(';')}" dur="${f(q.T)}s" begin="-${f(q.b || 0)}s" repeatCount="indefinite"/>`;
    return `<g>${an('translate', 0)}<g${q.top ? ` transform="scale(${z})">` : `>${an('scale', 1)}`}<g>${an('rotate', 2)}${s}</g></g></g>`; };
  /* Segeln mit kurzen Schlagfolgen */
  const soar = (b = 0) => flap(8, [[0, .04], [2.4, -.06], [4.6, .04], [5, .85], [5.4, -.9], [5.85, .9], [6.25, -.9], [6.7, .85], [7.1, -.6], [7.6, .2], [8, .04]], b);

  /* ===== Voegel am Boden und auf dem Wasser ===== */
  const peck = (T, b, a, x, y) => s => `<g>${mv('rotate', T, [[0, `0 ${x} ${y}`], [T * .55, `0 ${x} ${y}`], [T * .62, `${a} ${x} ${y}`], [T * .67, `${f(a * .55)} ${x} ${y}`], [T * .72, `${a} ${x} ${y}`], [T * .8, `0 ${x} ${y}`], [T, `0 ${x} ${y}`]], b)}${s}</g>`;
  const legsB = (o, c, xs, y) => xs.map(x => L(`M${x} ${y}L${x - .6} -1M${x - .6} -1L${x + 3.4} -.300M${x - .6} -1L${x - 3} -.300`, o, 3.2) + L(`M${x} ${y}L${x - .6} -1M${x - .6} -1L${x + 3.4} -.300M${x - .6} -1L${x - 3} -.300`, c, 1.2)).join('');
  const raven = (q = {}) => { const o = q.o || '#0a0812', p = {c:'#3c3450', s:'#241e34', fe:'#2c2540', bk:'#5e5670', ey:'#ff5a62', lg:'#4a4258', ...q.pal}, hd = peck(q.T || 11, q.b || 0, 26, 8, -20), sw = q.sw || 1.6;
    return legsB(o, p.lg, [1, 5], -8) + join([{d:'M-13 -13L-29 -5Q-30 -2 -27 -1L-10 -5Z', c:p.s, in:L('M-28 -3L-12 -9', o, 1, .6)}, {d:'M-16 -11Q-10 -23 4 -26Q13 -26 14 -18Q14 -8 4 -5.500Q-8 -4 -16 -11Z', c:p.c, in:F('M-4 -5Q8 -8 15 -20V0H-6Z', p.s, .7)},
      {w:hd, d:'M0 -24Q2 -36 13 -37Q22 -36 22 -28Q21 -22 16 -17Q8 -9 0 -24Z', c:p.c, top:C(15.5, -30, 1.9, p.ey) + C(16, -30, .9, o)}, {w:hd, d:'M20 -33Q29 -34 34 -26.500Q27 -25 20.500 -25.500Z', c:p.bk, in:L('M20 -29L34 -27', o, 1)}, {w:hd, d:'M8 -20L10 -15L12 -18L14 -14L16.500 -18.500Z', c:p.c}], o, sw)
      + join([{d:'M-20 -8Q-14 -20 0 -22Q8 -21 6 -14Q0 -8 -10 -7L-24 -3Z', c:p.fe, in:L('M-20 -7Q-8 -10 2 -16M-14 -7.500Q-4 -11 5 -17', o, 1, .6)}], o, 1) ; };
  const pigeon = (q = {}) => { const o = q.o || '#1a1018', p = {c:'#8a7c98', s:'#665870', lt:'#b4a6c0', nk:'#5e8a86', bk:'#e0a050', lg:'#d8806a', ...q.pal}, hd = peck(q.T || 6, q.b || 0, 48, 5, -11), sw = q.sw || 1.4;
    return legsB(o, p.lg, [0, 3.5], -5) + join([{d:'M-9 -8L-19 -4.500Q-19 -2 -17 -1.500L-7 -3Z', c:p.s}, {d:'M-12 -6Q-7 -14 3 -15.500Q9 -15 9.500 -10Q9 -4 2 -3Q-7 -2 -12 -6Z', c:p.c, in:F('M-14 -5Q0 -4 10 -9V0H-14Z', p.s, .5)},
      {w:hd, d:'M1 -14Q3 -21 6 -23Q11 -25.500 14 -21.500Q15 -18 11.500 -16Q11 -11 7 -8Q0 -8 1 -14Z', c:p.c, in:F('M0 -10Q6 -16 13 -15.500V-6H0Z', p.nk, .85), top:C(10.6, -20.6, 1.4, '#ff9a4a') + C(10.8, -20.6, .75, o)}, {w:hd, d:'M13.200 -21.500L18.500 -19L13.500 -18.300Z', c:p.bk}], o, sw)
      + join([{d:'M-14 -5Q-9 -13 0 -13Q5 -12 3 -8.500Q-3 -4.500 -14 -5Z', c:p.lt, in:L('M-6 -11L-4.500 -5M-2.500 -12L-1 -6', p.s, 1.6)}], o, .8); };
  const duck = (q = {}) => { const o = q.o || '#14200f', kid = q.kid, p = {...(kid ? {c:'#f4d468', s:'#d0a43c', hd:'#f4d468', w:'#e0b84c', bk:'#e88a30'} : {c:'#cbb898', s:'#9c8462', hd:'#2f8a58', w:'#8a7050', bk:'#f0b030', sp:'#4a7ad0', br:'#7a4a30'}), ...q.pal}, sw = q.sw || 1.6;
    return `<g>${mv('translate', 3.4, [[0, '0 0'], [1.7, '0 1'], [3.4, '0 0']], q.b || 0)}` + L('M-22 6H-37M-18 9H-30M22 6.500H31', '#e8fbff', 1.6, .6)
      + join([{d:'M-19 -3Q-22 -10 -26 -12Q-18 -13.500 -12 -9.500Q-4 -12 4 -9.500Q10 -12 11 -16L20 -14Q21 -4 16 2Q10 7 -4 7Q-17 6 -19 -3Z', c:p.c, in:F('M-28 1Q0 5 22 -3V12H-28Z', p.s, .6) + (kid ? '' : F('M8 8Q12 -2 12 -12H24V8Z', p.br, .9))}, {d:'M9 -14Q8 -26 16 -27Q24 -26.500 24.500 -19Q24 -13.500 20 -12L19.500 -9.500H10Z', c:p.hd, in:kid ? '' : F('M6 -12.500H24V-9H6Z', '#f6f2e4'), top:eye(18.6, -20.6, 1.6, o)}, {d:'M23.500 -21Q28 -19.500 32 -17.500Q31.500 -14.500 27 -14.500L22.500 -15Z', c:p.bk, in:L('M23 -17.200L32 -16.600', '#a86a10', .9)}], o, sw)
      + join([{d:'M-15 -4Q-8 -10 2 -7.500Q8 -4 4 -.500Q-4 3 -13 .500L-18 -3Z', c:p.w, in:kid ? '' : F('M-9 -8L-5 4H1L-3 -9Z', p.sp, .9) + L('M-14 -1.500Q-6 0 3 -2', o, .9, .5)}], o, .9) + '</g>'; };
  const heron = (q = {}) => { const o = q.o || '#3a1c10', p = {c:'#f2ead8', s:'#c8bca4', w:'#8a9cb0', ws:'#5e7088', bk:'#f0a838', lg:'#c88a3a', ...q.pal}, sw = q.sw || 1.8, T = 12;
    const nk = s => `<g>${mv('rotate', T, [[0, '0 7 -34'], [6, '0 7 -34'], [6.5, '-6 7 -34'], [6.85, '62 7 -34'], [7.5, '62 7 -34'], [8.3, '0 7 -34'], [T, '0 7 -34']], 3)}${s}</g>`;
    return L('M-3 -26L-5 -13L-4 0M4 -26L6 -13L4 0', o, 4.6) + L('M-3 -26L-5 -13L-4 0M4 -26L6 -13L4 0', p.lg, 1.6)
      + join([{d:'M-12 -30L-27 -22Q-27 -19 -24 -19L-8 -24Z', c:p.ws}, {d:'M-18 -28Q-10 -40 4 -41Q14 -40 13 -31Q10 -22 -2 -21Q-13 -21 -18 -28Z', c:p.c, in:F('M-20 -26Q0 -20 14 -32V-14H-20Z', p.s, .7)},
        {w:nk, d:'M1 -37Q7 -43 7.500 -49Q6 -57 3 -62Q0 -72 8 -76L15 -72Q10 -68 12 -61Q16 -53 15.500 -46Q14 -35 9 -30Q2 -28 1 -37Z', c:p.c, in:L('M9 -62Q14 -50 10 -38', p.s, 2, .8)},
        {w:nk, d:'M8 -80.500Q0 -80 -9 -72.500Q-1 -76 8 -76Z', c:p.ws}, {w:nk, d:'M4 -74Q4 -81.500 12 -81.500Q18 -81 20 -76.500Q19 -71 13 -70Q6 -69 4 -74Z', c:p.c, in:F('M4 -83H18L16 -79Q9 -80 4 -77Z', p.ws), top:eye(14, -76.4, 1.4, o)}, {w:nk, d:'M18.500 -78.500L39 -73.500L18 -72.500Z', c:p.bk, in:L('M18 -75.300L38 -73.600', '#b87418', .9)}], o, sw)
      + join([{d:'M-23 -22Q-14 -35 0 -37Q9 -36 7 -30Q0 -23 -10 -22L-24 -18Z', c:p.w, in:F('M-26 -20Q-8 -22 6 -31V-14H-26Z', p.ws, .7) + L('M-16 -24Q-6 -27 3 -32', o, 1, .4)}], o, 1); };
  /* Eule sitzend, von vorn; Kopf dreht (Gesicht wandert), Krallen greifen um den Ast */
  const owl = (q = {}) => { const o = q.o || '#160f22', p = {c:'#7c6a90', s:'#584a6c', lt:'#b8a8c8', fc:'#d8cce0', ey:'#ffd45a', bk:'#f0a838', ...q.pal}, sw = q.sw || 1.6, T = 14, b = q.b || 0;
    const turn = a => mv('translate', T, [[0, '0 0'], [5, '0 0'], [5.5, `${a} .400`], [8.5, `${a} .400`], [9.1, `${-a} .400`], [12, `${-a} .400`], [12.6, '0 0'], [T, '0 0']], b);
    return join([{d:'M-5 -2L-6.500 6H-1L0 8L1 6H6.500L5 -2Z', c:p.s}, {d:'M-10.500 -2Q-14 -14 -9 -23H9Q14 -14 10.500 -2Q6 3 0 3Q-6 3 -10.500 -2Z', c:p.c, in:F('M-7 5Q-10 -10 0 -17Q10 -10 7 5Z', p.lt) + L('M-4.500 -10q2 2.400 4 0M.500 -10q2 2.400 4 0M-2 -6q2 2.400 4 0M-6 -5.500q1.500 2 3.500 .500M2.800 -5q2 1.500 3.200 -.500M-4 -1.500q2 2.400 4 0M.500 -1.500q2 2.400 4 0', p.s, 1.3)}, {d:'M-9 -19Q-16 -12 -12 0Q-9 3 -7.500 0Q-9 -9 -6 -17Z', c:p.s}, {d:'M9 -19Q16 -12 12 0Q9 3 7.500 0Q9 -9 6 -17Z', c:p.s}], o, sw)
      + [-4, 4].map(x => L(`M${x - 1.8} 2.500V5.200M${x} 2.500V5.800M${x + 1.8} 2.500V5.200`, o, 3) + L(`M${x - 1.8} 2.500V5.200M${x} 2.500V5.800M${x + 1.8} 2.500V5.200`, p.bk, 1.4)).join('')
      + join([{w:wrap(turn(1)), d:'M-10 -31Q-13 -37 -13.500 -43Q-8 -41 -5 -37.500H5Q8 -41 13.500 -43Q13 -37 10 -31Q13 -22 7 -17Q0 -13.500 -7 -17Q-13 -22 -10 -31Z', c:p.c, in:F('M-14 -45L-5 -36L0 -29L5 -36L14 -45V-50H-14Z', p.s, .55)}], o, sw)
      + `<g>${turn(2.6)}${F('M0 -31Q-3 -35 -7 -33Q-11 -29 -9 -23Q-6 -18 0 -20Q6 -18 9 -23Q11 -29 7 -33Q3 -35 0 -31Z', p.fc)}${C(-4.4, -26.6, 4, o)}${C(4.4, -26.6, 4, o)}<g>${C(-4.4, -26.6, 3, p.ey)}${C(4.4, -26.6, 3, p.ey)}${C(-4.4, -26.6, 1.6, o)}${C(4.4, -26.6, 1.6, o)}${C(-3.7, -27.4, .6, '#fff', .9)}${C(5.1, -27.4, .6, '#fff', .9)}${blink(7, b)}</g><path d="M-1.900 -23.500H1.900L0 -18.800Z" fill="${p.bk}" stroke="${o}" stroke-width=".900" stroke-linejoin="round"/></g>`; };
  const frog = (q = {}) => { const o = q.o || '#0e1a1c', p = {c:'#6cb45c', s:'#3f8246', lt:'#dcec9c', ey:'#ffd45a', ...q.pal}, sw = q.sw || 1.3;
    return join([{d:'M-9 -7Q-18 -7 -16 0Q-12 2 -6 .500ZM9 -7Q18 -7 16 0Q12 2 6 .500Z', c:p.s}, {d:'M-9 -8Q-9 -14 0 -14Q9 -14 9 -8Q10 0 0 .500Q-10 0 -9 -8Z', c:p.c, in:F('M-6 2Q-7 -8 0 -8Q7 -8 6 2Z', p.lt)}, {d:'M-12 -12Q-13 -17 -9 -18.500Q-9 -23 -5 -23Q-1.500 -23 -1.200 -19H1.200Q1.500 -23 5 -23Q9 -23 9 -18.500Q13 -17 12 -12Q9 -7 0 -7Q-9 -7 -12 -12Z', c:p.c, in:F('M-13 -11Q0 -8 13 -11V-4H-13Z', p.lt, .9), top:L('M-9 -12Q0 -8.500 9 -12', o, 1.1)},
      {d:'M-7 -5Q-9 -2 -9.500 0Q-7 1.500 -3.500 .800Q-4 -3 -4.500 -5ZM7 -5Q9 -2 9.500 0Q7 1.500 3.500 .800Q4 -3 4.500 -5Z', c:p.c}], o, sw) + `<g>${[-5, 5].map(x => C(x, -19.3, 2.4, p.ey) + `<ellipse cx="${x}" cy="-19.300" rx="1.500" ry="1" fill="${o}"/>`).join('')}${blink(6, 2)}</g>`; };

  /* ===== sitzend, dem Betrachter zugewandt ===== */
  /* Katze: hy = 1 -> Schwanz haengt ueber die Kante */
  const cat = (q = {}) => { const o = q.o || '#120a10', p = {c:'#3a2c38', s:'#251a24', lt:'#5a4856', ey:'#ffd25a', ear:'#8a5a60', ...q.pal}, sw = q.sw || 1.6, T = 9, tl = 'M8 -4Q17 -5 18 4Q18 11 16 16Q15 21 19 23';
    return `<g>${mv('rotate', 3.8, [[0, '-7 9 -4'], [1.9, '11 9 -4'], [3.8, '-7 9 -4']])}${L(tl, o, 4.4 + sw * 2)}${L(tl, p.c, 4.4)}</g>`
      + join([{d:'M-10 0Q-11 -9 -7 -17Q-6 -26 0 -26Q8 -25 11 -13Q15 -7 13 0Z', c:p.c, in:F('M5 0Q12 -8 6 -20L18 -14V2Z', p.s, .8) + F('M-5 -22Q-2 -10 -5 -4L-1 -4Q2 -14 1 -23Z', p.lt, .55)}, {d:'M-8 -6L-8.500 0Q-6 1.500 -3 0L-2.500 -8ZM-2 -7L-2 0Q1 1.500 3.500 0L3.500 -8Z', c:p.c},
        {w:wrap(mv('rotate', T, [[0, '0 -1 -24'], [4, '0 -1 -24'], [4.5, '-9 -1 -24'], [6.5, '-9 -1 -24'], [7, '0 -1 -24'], [T, '0 -1 -24']], q.b || 0)), d:'M-11 -31Q-12.500 -38 -11 -44Q-6.500 -42 -4.500 -39H2.500Q4.500 -42 9 -44Q10.500 -38 9 -31Q8 -23.500 -1 -23Q-10 -23.500 -11 -31Z', c:p.c, in:F('M-9.700 -36Q-10.500 -39 -9.800 -41.500Q-7 -40 -5.800 -37.500ZM7.700 -36Q8.500 -39 7.800 -41.500Q5 -40 3.800 -37.500Z', p.ear) + F('M-6 -24Q-5 -28.500 -1 -28.500Q3 -28.500 4 -24V-20H-6Z', p.lt, .6),
          top:`<g><ellipse cx="-5" cy="-31.500" rx="2.200" ry="2" fill="${p.ey}"/><ellipse cx="3" cy="-31.500" rx="2.200" ry="2" fill="${p.ey}"/><ellipse cx="-5" cy="-31.500" rx=".700" ry="1.700" fill="${o}"/><ellipse cx="3" cy="-31.500" rx=".700" ry="1.700" fill="${o}"/>${blink(5, 1)}</g>` + F('M-2.200 -28.500H.200L-1 -27Z', '#d88a8a') + L('M-7 -27.500L-14 -28.500M-7 -26.300L-13.500 -25M5 -27.500L12 -28.500M5 -26.300L11.500 -25', '#e8dce0', .6, .7)}], o, sw)
      + (q.collar ? L('M-7.300 -22.600Q-1 -19.400 5.800 -22.800', o, 4) + L('M-7.300 -22.600Q-1 -19.400 5.800 -22.800', q.collar, 2.2) + C(-1, -19.8, 1.5, q.collar) : '') + L('M-2.300 -6.500V-.500', o, 1.2, .8) + L('M7 -11Q13 -7 8 -1', o, 1.2, .5); };
  const foxSit = (q = {}) => { const o = q.o || '#14200f', p = {c:'#e48238', s:'#b4581e', lt:'#fdf2e0', sock:'#3a221c', ear:'#4a2a20', tip:'#fdf2e0', ...q.pal}, sw = q.sw || 1.7, T = 8;
    const hd = wrap(mv('rotate', T, [[0, '0 -4 -26'], [3.4, '0 -4 -26'], [3.9, '-9 -4 -26'], [5.6, '-9 -4 -26'], [6.1, '0 -4 -26'], [T, '0 -4 -26']], q.b || 0));
    const tw = wrap(mv('rotate', 4.6, [[0, '0 8 -3'], [2.3, '-7 8 -3'], [4.6, '0 8 -3']]));
    return join([{w:tw, d:'M4 -9Q17 -7 23 -14Q28 -20 34 -21Q39 -11 30 -3Q21 3 6 0Z', c:p.c, in:F('M27 -26L28 -16L32.500 -13L30.500 -8L36 -4L44 -26Z', p.tip) + F('M4 -1Q22 -2 34 -10V6H4Z', p.s, .55)}], o, sw)
      + join([{d:'M-12 0Q-13 -10 -10 -18Q-9 -28 -2 -28Q8 -26 12 -13Q15 -6 12 0Z', c:p.c, in:F('M4 0Q14 -8 7 -22L20 -14V2Z', p.s, .65) + F('M-11 -24Q-12 -12 -7 -7Q-1 -12 1 -25Z', p.lt)}, {d:'M-10 -8L-10.500 0Q-7.500 1.600 -4.500 0L-4 -9ZM-3 -8L-3 0Q0 1.600 3 0L3 -9Z', c:p.c, in:F('M-12 -5.500H4V3H-12Z', p.sock)},
        {w:hd, d:'M-15 -33Q-17 -43 -15 -49Q-9 -46.500 -7 -42H-1Q1 -46.500 7 -49Q9 -43 7 -33L9 -29.500L3 -26Q0 -20.500 -4 -20Q-8 -20.500 -11 -26L-17 -29.500Z', c:p.c, in:F('M-13.500 -38Q-14.500 -43 -13.400 -46Q-10 -43.500 -8.700 -40ZM5.500 -38Q6.500 -43 5.400 -46Q2 -43.500 .700 -40Z', p.ear) + F('M-18 -31Q-11 -32 -6 -27.500L-4 -32L-2 -27.500Q3 -32 10 -31L4 -18H-12Z', p.lt),
          top:`<g>${eye(-8.6, -33.2, 1.7, o)}${eye(.6, -33.2, 1.7, o)}${blink(6, 1)}</g>` + `<ellipse cx="-4" cy="-25" rx="2.200" ry="1.600" fill="${o}"/>` + L('M-4 -23.500V-22.500', o, 1)}], o, sw) + L('M-3.500 -8V-.500', o, 1.2, .8) + L('M7 -12Q13 -8 8 -1', o, 1.3, .55); };
  /* Fennek schaut ueber eine Kante: Kopf und Pfoten, unten offen (von der Duene verdeckt) */
  const fennecPeek = (q = {}) => { const o = q.o || '#3a1c10', p = {c:'#ecbe7a', s:'#c8924e', lt:'#fdf2dc', ear:'#d8846a', ...q.pal}, sw = q.sw || 2, tw = (s, T, a, x) => `<g>${mv('rotate', T, [[0, `0 ${x} -16`], [T * .7, `0 ${x} -16`], [T * .73, `${a} ${x} -16`], [T * .77, `0 ${x} -16`], [T * .8, `${a * .7} ${x} -16`], [T * .84, `0 ${x} -16`], [T, `0 ${x} -16`]])}${s}</g>`;
    return join([{d:'M-13 8Q-15 22 -14 40H14Q15 22 13 8Z', c:p.c, in:F('M-7 6Q-9 24 -6 42H6Q9 24 7 6Z', p.lt)}, {w:s => tw(s, 4.2, -7, -11), d:'M-17 -10Q-27 -28 -27 -46Q-11 -40 -3 -20Z', c:p.c, in:F('M-15 -16Q-23 -29 -23.500 -41Q-12 -35 -6.500 -21Z', p.ear) + F('M-16 -14Q-14 -24 -10 -30L-8 -20Z', p.lt, .7)}, {w:s => tw(s, 5.6, 7, 11), d:'M17 -10Q27 -28 27 -46Q11 -40 3 -20Z', c:p.c, in:F('M15 -16Q23 -29 23.500 -41Q12 -35 6.500 -21Z', p.ear) + F('M16 -14Q14 -24 10 -30L8 -20Z', p.lt, .7)},
      {d:'M-18 -8Q-18 -23 0 -24Q18 -23 18 -8L20 -2L12 4Q6 14 0 14.500Q-6 14 -12 4L-20 -2Z', c:p.c, in:F('M-22 -3Q-11 -8 -4 2L0 -6L4 2Q11 -8 22 -3L12 18H-12Z', p.lt) + F('M-4 -26L0 -8L4 -26Z', p.s, .5), top:`<g>${eye(-8.5, -5, 2.6, o)}${eye(8.5, -5, 2.6, o)}${blink(5, 2)}</g>` + `<path d="M-3 6.500Q0 5 3 6.500Q2 10 0 10Q-2 10 -3 6.500Z" fill="${o}"/>` + L('M0 10V11.500', o, 1.2)}], o, sw); };

  /* ===== Kleintiere ===== */
  const butterfly = (q = {}) => { const o = q.o || '#1a2414', c = q.c || '#ffd84a', s = q.s || '#e88a2a', sw = q.sw || 1, T = q.T || .46;
    const w = sd => `<g transform="scale(${sd} 1)"><g>${mv('scale', T, [[0, '1 1'], [T * .5, '.250 1.040'], [T, '1 1']])}` + join([{d:'M.500 0Q3 6 7 8.500Q11 8 10 3Q8 -.500 .500 -1Z', c:s, in:C(7, 5, 1.4, o, .7)}, {d:'M.500 0Q0 -8 8 -11.500Q14 -12 13 -5.500Q11 1 .500 .500Z', c, in:F('M8 -13Q12 -9 9 2L16 0V-14Z', o, .75) + C(11.4, -8, 1, '#fff') + C(11, -4.4, .8, '#fff') + L('M1 -.500Q5 -5 9 -8M1 -.300Q5 -2 9 -3', o, .5, .5)}], o, sw) + '</g></g>';
    return w(1) + w(-1) + L('M-.300 -4Q-1.500 -8 -3.500 -9.500M.300 -4Q1.500 -8 3.500 -9.500', o, .8) + `<path d="M-1.100 -4.500Q0 -6 1.100 -4.500L.900 5Q0 7 -.900 5Z" fill="${o}"/>`; };
  /* Skarabaeus schiebt seine Kugel (Mitte bei x 21, y -11) */
  const scarab = (q = {}) => { const o = q.o || '#2a120c', p = {c:'#2f8088', s:'#1c545e', lt:'#86ccc0', far:'#15363e', ...q.pal}, sw = q.sw || 1.3, T = .7;
    const lg = (x, y, a, d, far) => `<g>${mv('rotate', T, [[0, `${a} ${x} ${y}`], [T / 2, `${-a} ${x} ${y}`], [T, `${a} ${x} ${y}`]])}${L(d, o, 2.1)}${far ? '' : L(d, p.s, .7)}</g>`;
    return lg(-7, -5, 10, 'M-7 -5L-11 -4L-10 -.200', 1) + lg(1, -5, -10, 'M1 -5L-1 -3L.500 -.200', 1)
      + join([{d:'M9 -11Q15 -13 17.500 -8.500Q17.500 -4.500 12 -4L8 -4.500Z', c:p.s}, {d:'M2 -13.500Q10 -14 11.500 -7.500L10 -4H1Z', c:p.c, in:F('M0 -6.500Q7 -5 13 -8V0H0Z', p.s, .8)}, {d:'M-16 -4.500Q-16.500 -15.500 -4 -16Q3 -15 4.500 -7.500L4 -4Z', c:p.c, in:F('M-18 -6Q-6 -4.500 6 -8V0H-18Z', p.s, .85) + F('M-12 -9.500Q-10 -13.500 -4 -14Q-8 -12.500 -9.500 -9Z', p.lt, .7)}], o, sw)
      + L('M-14.500 -7Q-6 -11.500 4 -9M11 -7.500Q9.500 -12 7 -13', o, .9) + L('M17 -10.500L20 -13M17.500 -8L20.500 -9', o, 1.1) + C(14.3, -8.6, 1.3, '#ffd45a') + C(14.7, -8.6, .65, o)
      + lg(-11, -4.5, -10, 'M-11 -4.500L-15 -3L-14 0') + lg(-3, -4.5, 10, 'M-3 -4.500L-5.500 -2.500L-4 0') + lg(8, -4.5, -10, 'M8 -4.500L12.500 -3.500L14.500 -6.500'); };

  return {calm, lift, batLift, bend, mv, op, wrap, attr, join, stride, flap, soar, circle, route, speck, deer, goat, canine, camel, squirrel, lizard, eagle, vulture, crow, owlFly, bat, raven, pigeon, duck, heron, owl, frog, cat, foxSit, fennecPeek, butterfly, scarab, F, L, C, eye};
})();

/* Figuren kommen aus FAUNA; die Steuerung unten dreht die markierten Teile:
   data-leg (Huefte), data-knee (Knie), data-head, data-tail, data-wing (Schulter), data-hand (Handgelenk). Jedes Teil gibt es zweimal (Kontur, Flaeche). */
const CFA_H = {leg:(i, s) => `<g data-leg="${i}">${s}</g>`, knee:(i, s) => `<g data-knee="${i}">${s}</g>`, head:FAUNA.attr('data-head'), tail:FAUNA.attr('data-tail'),
  wing:(i, s) => `<g data-wing="${i}">${s}</g>`, hand:(i, s) => `<g data-hand="${i}">${s}</g>`};
const cfaQ = {o:'#120d14', H:CFA_H};
const CFA = {
  deer: {kind:'walk', sc:.6, speed:62, cyc:1.05, amp:17, knee:42, legOff:[.5, .75, 0, .25], head:[13, -33], tail:[-22, -35], graze:92,
    len:[380, 480], pauses:[1, 2], acts:['look', 'graze', 'look'], svg:() => FAUNA.deer({...cfaQ, stag:Math.random() < .55})},
  goat: {kind:'walk', sc:.6, speed:52, cyc:1, amp:16, knee:40, legOff:[.5, .75, 0, .25], head:[13, -34], tail:[-21, -37], graze:84,
    len:[320, 420], pauses:[1, 2], acts:['graze', 'look'], svg:() => FAUNA.goat(cfaQ)},
  wolf: {kind:'walk', sc:.66, speed:96, cyc:.62, amp:23, knee:46, legOff:[.5, 0, 0, .5], head:[10, -32], tail:[-21, -34], sniff:30,
    len:[520, 640], pauses:[0, 1], acts:['sniff', 'look'], bob:1.4, svg:() => FAUNA.canine('wolf', cfaQ)},
  fox: {kind:'walk', sc:.58, speed:98, cyc:.5, amp:24, knee:46, legOff:[.5, 0, 0, .5], head:[10, -31], tail:[-21, -31], sniff:30,
    len:[480, 600], pauses:[1, 1], acts:['sniff', 'look'], bob:1.2, svg:() => FAUNA.canine(S.biome === 'desert' ? 'fennec' : 'fox', cfaQ)},
  squirrel: {kind:'hop', sc:.62, hopT:.36, hopLen:26, hopH:11, head:[8, -20], tail:[-4, -7],
    len:[300, 420], pauses:[2, 3], svg:() => FAUNA.squirrel(cfaQ)},
  lizard: {kind:'scurry', sc:.68, speed:150, cyc:.22, amp:26, legOff:[.5, 0, 0, .5], head:[9, -6.5], tail:[-10, -5.5],
    len:[420, 560], pauses:[2, 3], svg:() => FAUNA.lizard(cfaQ)},
  crow: {kind:'fly', sc:.62, speed:150, flap:[.42, 1.4, .9], y:[275, 330], svg:() => FAUNA.crow(cfaQ)},
  owl: {kind:'fly', sc:.7, speed:120, flap:[.62, 1.3, 1.6], y:[280, 330], svg:() => FAUNA.owlFly(cfaQ)},
  bat: {kind:'fly', sc:.72, speed:150, flap:[.36, 1.7, .3], fold:-24, y:[285, 330], jitter:1, lift:FAUNA.batLift, svg:() => FAUNA.bat({...cfaQ, pal:{c:'#7c5c80', s:'#573e5e', lt:'#9a7c9c', m:'#533a58', mf:'#3e2a44'}})},
  eagle: {kind:'fly', sc:.86, speed:105, flap:[.95, 1.9, 4.5], y:[312, 330], svg:() => FAUNA.eagle(cfaQ)},
  vulture: {kind:'fly', sc:.86, speed:95, flap:[1, 1.6, 6], y:[312, 330], svg:() => FAUNA.vulture(cfaQ)}
};
/* Welche Tiere je Gebiet (Hintergrund bleibt der Nachtwald, die Bewohner wechseln) */
const CFA_SETS = {forest:['deer', 'squirrel', 'fox', 'owl', 'crow', 'wolf'], night:['bat', 'owl', 'wolf', 'crow', 'deer'],
  mountain:['goat', 'eagle', 'wolf', 'crow'], desert:['fox', 'lizard', 'vulture', 'crow']};
const CFA_DEF = ['deer', 'wolf', 'crow', 'squirrel', 'fox', 'owl'];
const cfaRnd = (a, b) => a + Math.random() * (b - a);

const CFA_ST = {on:false, layer:null, cur:null, last:null, next:0, raf:0};
function cfaDefs(){
  return `<defs>
    <filter id="cfaNight" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix type="saturate" values=".86"/><feComponentTransfer><feFuncR type="linear" slope=".92"/><feFuncG type="linear" slope=".88"/><feFuncB type="linear" slope=".9"/></feComponentTransfer><feGaussianBlur stdDeviation=".3"/></filter>
    <filter id="cfaRim" x="-20%" y="-30%" width="140%" height="160%"><feFlood flood-color="#9a94d0" flood-opacity=".55"/><feComposite in2="SourceAlpha" operator="in" result="c"/><feOffset dx=".6" dy="-1.1" result="o"/><feComposite in="o" in2="SourceAlpha" operator="out" result="rim"/><feGaussianBlur in="SourceGraphic" stdDeviation=".5" result="bl"/><feMerge><feMergeNode in="bl"/><feMergeNode in="rim"/></feMerge></filter>
  </defs>`;
}
/* Ebene in die Lagerfeuer-SVG einhängen: vor die vorderen Tannen, hinter Lagerdeko, Gras und Vignette */
function cfaLayer(){
  const svg = roomScreen.querySelector('.shx-bg[data-k="camp"] svg'); if(!svg) return null;
  let L = svg.querySelector('g.cfa-layer'); if(L) return L;
  const anchor = svg.querySelector('.cpx-gl'); if(!anchor) return null;
  L = document.createElementNS('http://www.w3.org/2000/svg', 'g'); L.setAttribute('class', 'cfa-layer'); L.innerHTML = cfaDefs();
  (svg.querySelector('g.czd-layer') || anchor).before(L); return L;   // hinter der Lagerdeko (26.12., Nutzer: Reh lief ueber die Deko); die Deko haengt sich immer direkt vor .cpx-gl, also davor
}
function cfaKill(){ if(CFA_ST.cur && CFA_ST.cur.el) CFA_ST.cur.el.remove(); CFA_ST.cur = null; if(CFA_ST.raf) cancelAnimationFrame(CFA_ST.raf); CFA_ST.raf = 0; }
function cfaStop(){ cfaKill(); CFA_ST.on = false; CFA_ST.layer = null; }

/* Bereiche (in SVG-Koordinaten), wo Helden/Feuer stehen – dort bleibt kein Tier stehen */
function cfaBlocked(L){
  try { const M = L.ownerSVGElement.getScreenCTM().inverse(), pt = L.ownerSVGElement.createSVGPoint(), out = [];
    roomScreen.querySelectorAll('.cpx-scene .cpx-fig, .cpx-scene .cpx-fire').forEach(el => { const r = el.getBoundingClientRect();
      pt.x = r.left; pt.y = r.top; const a = pt.matrixTransform(M); pt.x = r.right; const b = pt.matrixTransform(M); out.push([a.x - 30, b.x + 30]); });
    return out; } catch(e){ return []; }
}
function cfaSpawn(kind, shadow, o){
  o = o || {};
  const L = cfaLayer(); if(!L) return false;
  cfaKill();
  const A = CFA[kind];
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.setAttribute('class', 'cfa-a' + (shadow ? ' cfa-sh' : ''));
  g.setAttribute('filter', shadow ? 'url(#cfaRim)' : 'url(#cfaNight)');
  const ground = A.kind !== 'fly';
  g.innerHTML = (ground && !shadow ? `<ellipse class="cfa-gs" cx="0" cy="0" rx="${kind === 'squirrel' ? 14 : kind === 'lizard' ? 18 : 26}" ry="2.6" fill="#000" opacity=".32"/>` : '')
    + `<g class="cfa-bd">${A.svg()}</g>`;
  if(shadow) g.querySelectorAll('[fill="none"]').forEach(e => e.style.setProperty('fill', 'none', 'important'));   // Schattenriss fuellt sonst offene Linien (Geweih)
  L.appendChild(g);
  const q = s => g.querySelector(s), qa = s => [...g.querySelectorAll(s)], dir = o.dir || (Math.random() < .5 ? 1 : -1);
  const a = {kind, A, el:g, bd:q('.cfa-bd'), gs:q('.cfa-gs'), head:qa('[data-head]'), tail:qa('[data-tail]'),
    legs:qa('[data-leg]'), knees:qa('[data-knee]'), wings:qa('[data-wing]'), hands:qa('[data-hand]'), shadow, dir, t:0, ph:0, v:0, headA:0, x:0, y:0, act:null, actT:0};
  a.sc = A.sc * (shadow && ground ? .8 : 1) * cfaRnd(.94, 1.06);
  if(ground){
    a.y = shadow ? cfaRnd(519, 523) : cfaRnd(528, 533);
    const len = cfaRnd(A.len[0], A.len[1]), x0 = o.x != null ? (dir > 0 ? o.x : o.x - len) : cfaRnd(200, 1080 - len);
    a.x = dir > 0 ? x0 : x0 + len;
    // Zeitplan: Gehen / Pausen abwechselnd, Dauer aus Strecke
    const np = Math.round(cfaRnd(A.pauses[0], A.pauses[1] + .99) - .49), segs = [];
    const spd = A.kind === 'hop' ? A.hopLen / A.hopT * .62 : A.speed, mv = len / spd;
    const blk = shadow ? [] : cfaBlocked(L), xAt = c => a.x + dir * len * c;
    const cuts = Array.from({length:np}, () => { let c = cfaRnd(.25, .8);
      for(let i = 0; i < 16 && blk.some(b => xAt(c) > b[0] && xAt(c) < b[1]); i++) c = cfaRnd(.2, .85); return c; }).sort();
    let prev = 0;
    for(const c of cuts){ segs.push({mv:true, d:(c - prev) * mv}); segs.push({mv:false, d:A.kind === 'hop' ? cfaRnd(.9, 1.6) : A.kind === 'scurry' ? cfaRnd(.5, 1.1) : cfaRnd(1.6, 2.6), act:A.acts ? A.acts[Math.floor(Math.random() * A.acts.length)] : 'sit'}); prev = c; }
    segs.push({mv:true, d:(1 - prev) * mv + 1.2});
    a.segs = segs; a.T = segs.reduce((s, x) => s + x.d, 0);
  } else {
    a.speed = A.speed * cfaRnd(.92, 1.08);
    if(shadow){ a.dir = -1; a.x = 1340; } else a.x = o.x != null ? o.x : dir > 0 ? -60 : 1340;
    a.y0 = o.y != null ? o.y : cfaRnd(A.y[0], A.y[1]); a.T = 1420 / a.speed; a.fp = Math.random();
    a.flapUntil = A.flap[1]; a.glideUntil = 0; a.wk = 0; a.hk = 0;
  }
  CFA_ST.cur = a; CFA_ST.last = kind;
  let t0 = performance.now();
  const step = now => { const dt = Math.min(.1, (now - t0) / 1000); t0 = now;
    if(CFA_ST.cur !== a || !a.el.isConnected){ return; }
    a.t += dt;
    try { (ground ? cfaGround : cfaFly)(a, dt); } catch(e){ console.error(e); cfaKill(); return; }
    if(a.t >= a.T){ cfaKill(); return; }
    CFA_ST.raf = requestAnimationFrame(step); };
  CFA_ST.raf = requestAnimationFrame(step);
  return true;
}
const cfaSm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const cfaSet = (L, v) => L.forEach(e => e.setAttribute('transform', v));
function cfaGround(a, dt){
  const A = a.A; let acc = 0, seg = a.segs[a.segs.length - 1], segT = 0;
  for(const s of a.segs){ if(a.t < acc + s.d){ seg = s; segT = a.t - acc; break; } acc += s.d; }
  if(seg.act !== a.act){ a.act = seg.act; a.actT = 0; } a.actT += dt;
  const enter = cfaSm(a.t / .9), exit = cfaSm((a.t - (a.T - 1.3)) / 1.3);
  let yo = 0, rot = 0, sx = 1, sy = 1;
  if(A.kind === 'hop'){
    // Eichhörnchen: Sprünge, landet erst fertig, bevor es sich aufsetzt
    const flying = a.ph % 1 < .7;
    if(seg.mv || (a.ph % 1) > .02) a.ph += dt / A.hopT;
    if(!seg.mv && (a.ph % 1) < .06 && (a.ph % 1) > 0){ a.ph = Math.floor(a.ph); }
    const u = a.ph % 1;
    if(u < .7 && (seg.mv || a.ph % 1 > .02)){ const w = u / .7; yo = -Math.sin(Math.PI * w) * A.hopH; rot = -14 * Math.cos(Math.PI * w); a.x += a.dir * A.hopLen / (A.hopT * .7) * dt; }
    else if(u >= .7){ const w = (u - .7) / .3; sy = 1 - .1 * Math.sin(Math.PI * w); sx = 1 + .05 * Math.sin(Math.PI * w); }
    if(!seg.mv){ rot = -10 * cfaSm(a.actT / .25); }
    const flick = !seg.mv ? Math.pow(Math.max(0, Math.sin(a.actT * 7)), 4) * -22 : 0;
    cfaSet(a.tail, `rotate(${(rot * -.8 + flick + 6 * Math.sin(a.t * 3)).toFixed(1)} ${A.tail[0]} ${A.tail[1]})`);
    const hd = !seg.mv ? -6 + 8 * Math.sin(a.actT * 2.4) * cfaSm(a.actT / .6) : 0; a.headA += (hd - a.headA) * Math.min(1, dt * 8);
    cfaSet(a.head, `rotate(${a.headA.toFixed(1)} ${A.head[0]} ${A.head[1]})`);
    void flying;
  } else {
    const tv = seg.mv ? A.speed : 0;
    a.v += (tv - a.v) * Math.min(1, dt * (seg.mv ? 3.2 : 4.5));
    const mf = a.v / A.speed;
    a.x += a.dir * a.v * dt; a.ph += dt / A.cyc * mf;
    a.legs.forEach(l => l.setAttribute('transform', `rotate(${(A.amp * Math.sin(2 * Math.PI * (a.ph + A.legOff[+l.dataset.leg])) * mf).toFixed(1)})`));
    a.knees.forEach(l => l.setAttribute('transform', `rotate(${((A.knee || 0) * FAUNA.bend(a.ph + A.legOff[+l.dataset.knee]) * mf).toFixed(1)})`));
    yo = -Math.abs(Math.sin(2 * Math.PI * a.ph)) * (A.bob || .9) * mf;
    if(A.kind === 'scurry') rot = 0, sx = 1 + .02 * Math.sin(2 * Math.PI * a.ph * 2) * mf;
    // Kopf: beim Gehen leichtes Nicken, in Pausen umsehen / grasen / schnüffeln
    let hd = 2 * Math.sin(4 * Math.PI * a.ph) * mf;
    if(!seg.mv){ const k = cfaSm(a.actT / .5), T = a.actT;
      if(a.act === 'graze') hd = A.graze * cfaSm((T - .3) / .7) + 3 * Math.sin(T * 9) * cfaSm((T - 1) / .3) * (1 - cfaSm((seg.d - segT - .9) / -.01 || 0));
      else if(a.act === 'sniff') hd = A.sniff * k + 3 * Math.sin(T * 14) * k;
      else if(a.act === 'sit') hd = 0, yo = -1.2 * Math.sin(T * 9) * k;             // Eidechse: kleine Liegestütze
      else hd = -12 * k + 8 * Math.sin(T * 1.9) * k;
      if(segT > seg.d - .55) hd *= cfaSm((seg.d - segT) / .55); }
    a.headA += (hd - a.headA) * Math.min(1, dt * 6);
    cfaSet(a.head, `rotate(${a.headA.toFixed(1)} ${A.head[0]} ${A.head[1]})`);
    const flick = (!seg.mv && a.kind === 'deer') ? Math.pow(Math.max(0, Math.sin(a.actT * 5.5)), 6) * -28 : 0;
    const tw = A.kind === 'scurry' ? 9 * Math.sin(2 * Math.PI * a.ph) * mf : a.kind === 'wolf' || a.kind === 'fox' ? 5 * Math.sin(2 * Math.PI * a.ph) * mf + 2 * Math.sin(a.t * 2) : 0;
    cfaSet(a.tail, `rotate(${(flick + tw).toFixed(1)} ${A.tail[0]} ${A.tail[1]})`);
  }
  const sc = a.sc * (1 - .1 * (1 - enter) - .2 * exit), y = a.y - 7 * (1 - enter) - 14 * exit;
  a.el.setAttribute('transform', `translate(${a.x.toFixed(1)} ${y.toFixed(1)}) scale(${(a.dir * sc).toFixed(3)} ${sc.toFixed(3)})`);
  a.el.setAttribute('opacity', ((a.shadow ? .92 : 1) * enter * (1 - exit)).toFixed(3));
  a.bd.setAttribute('transform', `translate(0 ${yo.toFixed(2)}) rotate(${rot.toFixed(1)} 0 -8) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
  if(a.gs) a.gs.setAttribute('opacity', (.32 * (1 + yo / 30)).toFixed(2));
}
function cfaFly(a, dt){
  const A = a.A;
  a.x += a.dir * a.speed * dt;
  let y;
  if(a.shadow){ const x = a.x; y = 335 - 165 * cfaSm((x - 450) / 850); }
  else y = a.y0 + 9 * Math.sin(a.t * 1.25 + a.fp * 6) + (A.jitter ? 10 * Math.sin(a.t * 3.3) + 5 * Math.sin(a.t * 8.1 + 1) : 0);
  // Schlagen und Gleiten abwechselnd
  const [cyc, fl, gl] = A.flap;
  if(a.t > a.flapUntil && gl){ a.glideUntil = a.t + gl * cfaRnd(.7, 1.3); a.flapUntil = a.glideUntil + fl * cfaRnd(.7, 1.3); }
  const gliding = a.t < a.glideUntil;
  if(!gliding) a.ph += dt / (cyc * (A.jitter ? cfaRnd(.85, 1.15) : 1));
  /* a.wk = Hoehe der Schwingen (1 oben, 0 Segeln, -1 unten), a.hk = Handgelenk (haengt dem Arm nach) */
  const u = gliding ? .05 * Math.sin(a.t * 2) : .95 * Math.cos(2 * Math.PI * a.ph), h = gliding ? 0 : A.fold ? A.fold * (.36 - .64 * Math.sin(2 * Math.PI * a.ph)) : -9 * Math.sin(2 * Math.PI * a.ph), k = Math.min(1, dt * (gliding ? 5 : 22));
  a.wk += (u - a.wk) * k; a.hk += (h - a.hk) * k;
  a.wings.forEach(w => w.setAttribute('transform', `scale(1 ${(A.lift || FAUNA.lift)(+w.dataset.wing, a.wk)})`)); cfaSet(a.hands, `rotate(${a.hk.toFixed(1)})`);
  const bob = gliding ? 0 : 1.6 * Math.sin(2 * Math.PI * a.ph + 1.2);
  const vy = (y - (a.py == null ? y : a.py)) / Math.max(dt, .001); a.py = y;
  const pitch = /* + = Nase nach unten, auch gespiegelt */ Math.max(-12, Math.min(12, vy * .12));
  const fade = cfaSm(a.t / .4) * (1 - cfaSm((a.t - (a.T - .4)) / .4));
  a.el.setAttribute('transform', `translate(${a.x.toFixed(1)} ${(y + bob).toFixed(1)}) scale(${(a.dir * a.sc).toFixed(3)} ${a.sc.toFixed(3)}) rotate(${pitch.toFixed(1)})`);
  a.el.setAttribute('opacity', ((a.shadow ? .95 : 1) * fade).toFixed(3));
}
/* Steuerung: nur im Warte-Zustand am Feuer, sonst aufräumen */
function cfaActive(){
  return !FAUNA.calm && typeof roomScreen !== 'undefined' && !!roomScreen && roomScreen.classList.contains('cpx-wait') && roomScreen.classList.contains('show')
    && typeof S !== 'undefined' && S.phase === 'post';
}
function cfaPick(){
  let set = (typeof S !== 'undefined' && CFA_SETS[S.biome]) || CFA_DEF;
  const c = set.filter(k => k !== CFA_ST.last);
  return c[Math.floor(Math.random() * c.length)] || set[0];
}
setInterval(() => { try {
  if(!cfaActive()){ if(CFA_ST.on || CFA_ST.cur) cfaStop(); return; }
  const now = performance.now();
  if(!CFA_ST.on){ CFA_ST.on = true; CFA_ST.next = now + cfaRnd(6000, 12000); }
  const L = cfaLayer(); if(L !== CFA_ST.layer){ if(CFA_ST.cur) cfaKill(); CFA_ST.layer = L; }
  if(!L || CFA_ST.cur || now < CFA_ST.next || document.hidden) return;
  const k = cfaPick();
  if(cfaSpawn(k, Math.random() < .3)) CFA_ST.next = now + cfaRnd(15000, 25000);
} catch(e){} }, 400);
/* Nur für Aufnahmen/Tests: campFaunaTest('deer', true) */
window.campFaunaTest = (kind, shadow, o) => {
  if(!kind) return Object.keys(CFA);
  if(!CFA[kind] || !cfaActive()) return false;
  CFA_ST.on = true; CFA_ST.next = performance.now() + 60000; CFA_ST.layer = cfaLayer();
  return cfaSpawn(kind, !!shadow, o);
};
