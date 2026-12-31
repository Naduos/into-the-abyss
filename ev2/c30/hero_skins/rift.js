/* ===== Skins Rift Architect: rift_s1 Variante, rift_s2 Thema, rift_s3 Prestige. ENTWURF 31.12., nicht eingehaengt =====
   Braucht hero_rev/core.js, deadeye.js (HR6.rng) und rift.js. Bewegung, Gelenke, Clips, Sehne und Portal-Steuerung kommen aus HR6.FIG.rift, hier stehen nur Zeichnung und zusaetzliche lose Teile.
   Teilenamen (data-hp), Drehpunkte, Handpunkte und Bogenmasse (Griff 0,0, Sehne bei x -9.6, y +-56) wie in der Vorlage. Doku: docs/projekt/skins.md
   Augenpunkte fuer spaeter wie die Vorlage: [60.4, 48.8] [77.8, 48.2] */
(() => { const HR = HR6, B = HR.FIG.rift, Q = HR.rng; if(!B || !Q) return;
const {n, lt, dk, F, P, L, C, EL, sd, hl, at, grad, form, seg, on, add, rot, ang, chain, part, reg} = HR, J = B.J, LN = '#0f0a12', W2 = Math.PI * 2, hid = {op:0};
const SK = '#e6bd9f', LU = 23, LF = 21, LUl = 20, LFl = 18, z01 = v => Math.max(0, Math.min(1, v));

/* ---------- Gemeinsames ---------- */
const pkt = p => p.map(n).join(' '), nix = l => l.split(' ').map(k => part(k, '')).join('');
/* Kristalle in den Farben des Skins: E.cd dunkle Facette, E.cl helle Kante; Verlauf ID_C */
const kit = E => ({crys:(h, w = .46) => form(`M0 ${-h} L${n(h * w)} ${n(-h * .22)} L0 ${h} L${n(-h * w)} ${n(-h * .22)}Z`, 'url(#ID_C)', F(`M0 ${-h} L${n(h * w)} ${n(-h * .22)} L0 ${h}Z`, E.cd, .42) + L(`M${n(-h * w)} ${n(-h * .22)} L0 ${n(h * .02)} L${n(h * w)} ${n(-h * .22)} M0 ${n(h * .02)} V${h}`, E.cl, 1, .55), h > 7 ? 1.6 : 1.3),
  spike:(x, y, a, l, w, sw = 1.8) => at(x, y, a, 1, form(`M${-w} 2 L${n(-w * .86)} ${n(-l * .56)} L${n(w * .1)} ${-l} L${w} ${n(-l * .42)} L${w} 2Z`, 'url(#ID_C)', F(`M${n(w * .1)} ${-l} L${n(w * .12)} 3 H${w + 2} V${-l}Z`, E.cd, .4) + L(`M${n(-w * .5)} ${n(-l * .3)} L${n(-w * .45)} ${n(-l * .54)} L${n(-w * .1)} ${n(-l * .78)}`, '#fff', 1, .45), sw)),
  /* sechskantige Saeule: heller Streifen links, Mittelflaeche, dunkle Flanke rechts, kurze stumpfe Spitze */
  prisma:(x, y, a, l, w, sw = 1.8) => { const p = -l + w * 1.05, q = -l + w * 1.45, m = n(w * .34); return at(x, y, a, 1, form(`M${-w} 3 L${-w} ${n(p)} L${n(-w * .28)} ${-l} L${n(w * .3)} ${-l} L${w} ${n(q)} L${w} 3Z`, 'url(#ID_C)', F(`M${n(-w * .28)} ${-l} L${n(-w * .4)} ${n(q)} V4 H${-w - 1} V${-l}Z`, E.cl, .5) + F(`M${n(w * .3)} ${-l} L${m} ${n(q + w * .3)} V4 H${w + 1} V${-l}Z`, E.cd, .62) + L(`M${-w} ${n(p)} L${n(-w * .4)} ${n(q)} L${m} ${n(q + w * .3)} L${w} ${n(q)}`, E.cl, 1.1, .8), sw)); }});
/* Gesicht der Vorlage: Hals, Kopfform, Leuchtaugen, Lider, Nase, Brauen, zwei Muender. o.sh = Schatten der Haare, o.br = Brauen */
const FACE = 'M50.4 45 Q51 29 67 27.4 Q83 28.4 85.6 43.6 L85 54 Q81.6 62.6 76 67.4 Q70.6 70 65.4 68.6 Q57.4 64.6 53.4 57.6 Q50.8 52 50.4 45Z', AU = [[60.4, 48.8, -1], [77.8, 48.2, 1]], AD = 'M-5.6 .8 Q-1.6 -3.8 5.8 -2 Q5 2.8 .4 3.6 Q-3.8 3.4 -5.6 .8Z';
const hals = form('M56 57 Q57 67 53 74 Q65 81 78 74 Q75 67 75.4 61Z', SK, sd('M54 60 Q64 72 78 66 V74 Q66 77 52 72Z', .34), 2);
const gesicht = o => form(FACE, 'url(#ID_f)', F(o.sh || 'M48 26 H88 V42 Q80 36 71 38 Q61 40 57 48 Q56 57 51 63Z', dk(SK, .5), .26) + F('M52 56 Q58 66 66 67.6 Q74 68 79 61 L84 54 Q82 66 72 71 H56Z', dk(SK, .4), .2), 2.1)
  + part('eyeD', AU.map(([x, y, m]) => at(x, y, 3 * m, [m, 1], form(AD, '#efeef4', C(.4, .2, 2.7, o.iris) + C(.4, .2, 1.3, '#120c1c'), 1.2) + L('M-6.4 1 Q-2 -4.8 6.4 -2.6', LN, 2.1))).join(''), hid)
  + part('eyes', AU.map(([x, y, m]) => `<circle cx="${x}" cy="${y}" r="10" fill="url(#ID_G)" fill-opacity=".8"/>` + at(x, y, 3 * m, [m, 1], form(AD, 'url(#ID_E)', '', 1.2) + L('M-6.4 1 Q-2 -4.8 6.4 -2.6', LN, 2.1))).join(''))
  + part('lid', AU.map(([x, y]) => EL(x, y, 6.2, 4.5, dk(SK, .08)) + L(`M${n(x - 6.2)} ${y} Q${x} ${n(y + 4.4)} ${n(x + 6.2)} ${n(y - .4)}`, LN, 1.8)).join(''), hid)
  + F('M69.4 47 L74 57.8 Q72.4 60.4 68.2 59.4 Q69 53 69.4 47Z', dk(SK, .3), .42) + L('M70 48.8 L74 57.4 Q73 60 69.4 59.2', '#7c4a3c', 1.4)
  + part('brow', P('M52.6 43.8 Q58.6 39.4 66.6 44.4 L66 46.4 Q59 43 53.4 45.6Z', o.br, 1) + P('M72.6 44 Q79 38.8 85.6 42 L85 44 Q79 42.2 73.4 46Z', o.br, 1))
  + part('mth', L('M65.8 63.4 Q71 62.6 76.4 62.8', '#7c3c3c', 1.9)) + part('mth2', L('M65.6 62.6 Q71.6 65.6 77.4 60.8', '#7c3c3c', 1.9), hid) + L('M68.6 66.4 Q71 67 73.6 66.2', dk(SK, .4), 1, .7);
/* Seine Stirnfransen wie in der Vorlage, von der rechten Schlaefe zur linken Wange: damit bleibt er in jedem Skin zu erkennen */
const FR = 'Q80 36.6 75.6 35 Q76 39 72.6 42.4 Q70.4 37.4 66 37 Q66.4 41.6 61 45 Q60.6 40.6 58.6 40.4 Q55 45 54.6 52 L51 59';
/* Rechte Hand: offene Schale und zeigender Finger; c = Haut oder Handschuh, cuff = Bund */
const haende = (c, cuff) => { const st = (l, w) => l.map(d => L(d, LN, w + 2.8)).join('') + l.map(d => L(d, c, w)).join('');
  return {cup:st(['M-4.6 -1 Q-10.4 -2.6 -11.6 -8.4', 'M-3 -1.6 Q-7.4 -4.4 -7.4 -10'], 3.2) + st(['M4.4 -1 Q8.6 -3.4 8.2 -8'], 3.4) + form('M-7.4 -2 Q0 -4.4 6.8 -2.4 Q8 3.4 4.4 8.4 L-4 8.6 Q-8.4 3.4 -7.4 -2Z', c, sd('M0 -6 Q4 2 0 10 H10 V-6Z', .2) + L('M-5 1.6 Q0 -.4 4 1.8', dk(c, .35), 1, .7), 1.7) + cuff,
    point:st(['M-2 -3 L-5.4 -13'], 3.3) + form('M-7 -3.6 Q-2 -7 4.4 -5.4 Q7.8 -2 6.4 3.6 L4.4 8.4 L-4 8.6 Q-8.6 3 -7 -3.6Z', c, sd('M0 -8 Q4 2 0 10 H10 V-8Z', .2) + L('M1.4 -5.4 V-.4 M4.6 -4.6 V0', dk(c, .6), 1.1, .85), 1.7) + P('M-6.4 1 Q-2 -2.4 2.8 -.6 Q3.6 2 .8 2.6 Q-3 2.6 -6 3.6Z', c, 1.2) + cuff}; };
/* Portalring: ganzer Rand (Rueckseite mit) und vordere Haelfte */
const ring = (c, w, x = '') => `<ellipse rx="55" ry="11.6" fill="none" stroke="${c}" stroke-width="${w}"${x}/>`, bogen = (c, w, x = '') => `<path d="${c === LN ? 'M-55 0' : 'M-55 -1 V0'} A55 11.6 0 0 0 55 0${c === LN ? '' : ' V-1'}" fill="none" stroke="${c}" stroke-width="${w}"${x}/>`;
/* Schatten laengs der Unterseite eines Gliedes, laeuft an Ellbogen und Knie ohne Kante weiter */
const unten = (q, s, c, o, a = -.5, b = .74) => F(`M${q(a, .3 * s)} L${q(b, .3 * s)} L${q(b, 1.5 * s)} L${q(a, 1.5 * s)}Z`, c, o);
const RP = [0, 1, 2, 3, 4, 5];
/* Zusammensetzen in der Reihenfolge der Vorlage; x* = eigene Teile an festen Stellen */
const bau = (id, o) => { const z = k => o[k] || '', E = o.ef, {crys} = kit(E), H = o.hand;
  const mini = k => part('m' + k, EL(0, 0, 13, 4.4, E.pd) + EL(0, 0, 7, 2, E.pm) + `<ellipse rx="13" ry="4.4" fill="none" stroke="${LN}" stroke-width="4"/><ellipse rx="13" ry="4.4" fill="none" stroke="${E.tr}" stroke-width="1.9"/>`, hid), miniF = k => part('m' + k + 'f', `<path d="M-13 0 A13 4.4 0 0 0 13 0" fill="none" stroke="${LN}" stroke-width="4"/><path d="M-13 0 A13 4.4 0 0 0 13 0" fill="none" stroke="${E.cl}" stroke-width="1.9"/>`, hid);
  const ray = `<rect x="0" y="-2" width="40" height="4" fill="${E.t}" fill-opacity=".3"/><rect x="0" y="-.7" width="40" height="1.4" fill="${E.w}"/>`;
  const s = `<defs>${o.defs}${grad('ID_f', [[0, SK], [1, '#c08c70']])}${grad('ID_C', E.cr)}${grad('ID_G', [[0, E.h, .9], [.35, E.m, .4], [1, E.t, 0]], 1, 1)}${grad('ID_E', E.au)}${grad('ID_P', E.po, 1, 1)}</defs><clipPath id="ID_clip"><path d="M-120 -160 H260 V148 H112 Q92 157 62 157 Q32 157 12 148 H-120Z"/></clipPath>`
    + `<g class="a3-sh">${part('shad', EL(62, 158, 56, 6, '#000', 0, ' opacity=".3"'))}</g>`
    + part('port', EL(0, 0, 58, 13, '#000', 0, ' opacity=".35"') + `<ellipse rx="70" ry="22" fill="url(#ID_G)" fill-opacity=".4"/>` + EL(0, 0, 55, 11.6, 'url(#ID_P)') + z('tief') + `<g transform="scale(1 .21)">${part('gal', o.gal)}</g>` + z('nah') + o.rand + part('rimg', o.rimg))
    + RP.map(i => part('ru' + i, `<circle r="7" fill="url(#ID_G)" fill-opacity=".8"/>` + L(o.runen[i], E.w, 1.6), hid)).join('') + part('wave', `<ellipse rx="55" ry="11.6" fill="none" stroke="${E.h}" stroke-width="2"/>`, hid)
    + `<g clip-path="url(#ID_clip)">` + z('xHint') + part('cape0', z('cape0')) + part('cape1', z('cape1')) + z('xCape') + o.bein('L') + o.bein('R') + z('xBein') + part('collB', z('collB')) + [0, 1, 2].map(i => [0, 1, 2].map(j => part(`s${i}${j}`, o.haar && o.haar[i] ? o.haar[i][j].svg : '')).join('')).join('')
    + part('torso', o.torso + part('core', o.kern, hid) + z('torso2')) + part('lapL', z('lapL')) + part('lapR', z('lapR')) + z('xLap') + z('xArmL') + part('armL', o.arm(LUl, 1, 1)) + part('foreL', o.fore(LFl, 1, 1)) + part('pauL', at(0, 0, 0, [-1, 1], o.pau(1)))
    + part('sg', ray) + part('sg2', ray) + part('bow', o.bow) + part('bgl', z('bgl')) + part('handL', o.faust) + z('xArmR') + part('armR', o.arm(LU, -1, 0)) + part('pauR', o.pau(0))
    + (o.kragenVorn ? part('head', o.head) + part('collF', o.collF) : part('collF', o.collF) + part('head', o.head)) + z('xHead') + part('foreR', o.fore(LF, -1, 0)) + part('hrA', H.cup) + part('hrB', H.point, hid) + `</g>` + part('portF', o.portF) + mini('A') + mini('B')
    + part('hglow', `<circle r="20" fill="url(#ID_G)" fill-opacity=".75"/>`) + part('ringB', `<path d="M-14 0 A14 4 0 0 1 14 0" fill="none" stroke="${E.tr}" stroke-width="1.4"/>`) + part('cr', o.stein || crys(12)) + part('ringF', `<path d="M-14 0 A14 4 0 0 0 14 0" fill="none" stroke="${E.cl}" stroke-width="1.6" stroke-dasharray="5 2.6"/>`) + [0, 1, 2].map(i => part('dt' + i, C(0, 0, 2, LN) + C(0, 0, 1.3, '#fff'))).join('') + miniF('A') + miniF('B')
    + [0, 1, 2, 3].map(i => part('sh' + i, o.splitter ? crys(8.6, .42) : '')).join('') + part('hexL', `<path d="M0 -18 L15.6 -9 V9 L0 18 L-15.6 9 V-9Z M0 -18 V18 M-15.6 -9 L15.6 9 M15.6 -9 L-15.6 9" fill="none" stroke="${E.cl}" stroke-width="1.2" stroke-opacity=".9"/>`, hid) + RP.map(i => part('hx' + i, crys(6.4, .5), hid)).join('')
    + RP.map(i => Q.bar('pl' + i, E.w, 1.7, E.t)).join('') + part('pdot', `<circle r="8" fill="url(#ID_G)"/>` + C(0, 0, 2, '#fff'), hid) + part('peye', `<circle r="16" fill="url(#ID_G)" fill-opacity=".7"/>` + crys(7, .5), hid) + part('mon', o.mon, hid)
    + part('flash', `<circle r="30" fill="url(#ID_G)"/>` + F('M0 -20 Q1.4 -1.4 20 0 Q1.4 1.4 0 20 Q-1.4 1.4 -20 0 Q-1.4 -1.4 0 -20Z', '#fff'), hid);
  return s.replace(/ID_/g, id + '_'); };
const rest = () => { const c = {t:0, ph:0}; B.breath(c, 1); return c; };
/* Die Portalkante schneidet alles unter y 148 ab: beim Hocken bleibt die Bogenhand deshalb auf ihrer Hoehe, beim Versinken kippt das untere Ende nach innen ueber die Oeffnung */
const bogen0 = c => { const v = k => c[k] || 0, sk = v('sink'), k = z01(sk / 12), ba = v('ba') + 26 * k * (1 - z01((sk - 34) / 20)); if(c.bfr) return c;
  const H = HR.body(J, c).torso, y = on(H, [117, 93])[1] + v('ly') + 20 * Math.sin((ba + H.a * .4) * Math.PI / 180) - 93.2; return y > 0 || k ? {...c, ba, ly:v('ly') - Math.max(0, y) * (1 - k)} : c; };
/* zusatz: Umfaerbung der Teile, die der Angriff eigens zeichnet (gear in hero_atk/ranger.js): hrC = Hand an der Sehne, [alte Farbe, neue Farbe] fuer Haut, Bund und Naht */
const sehne = (haut, bund, naht) => ({hrC:[['#e6bd9f', haut], ['#2a1f44', bund], ['#c89aff', naht]]});
/* hero_atk haengt seinen Zusatz an solve (altes als _hs): haengt er schon am Skin, wird die Vorlage ohne ihn gerufen */
function skin(key, zeich, o = {}){ const f = {...B, key, zusatz:o.zusatz, lag:{...B.lag, ...(o.lag || {})}, solve(c){ c = bogen0(c); const T = (this && this._hs && B._hs || B.solve)(c); if(o.extra) o.extra(T, c, k => c[k] || 0); return T; }}; f.svg = () => Q.pose(zeich(), f.solve(rest()));
  for(const k of ['_hd', '_fc', '_bk', '_hq', 'html', '_hs']) delete f[k]; const art = reg(f); if(typeof window !== 'undefined') (window.HR_ART = window.HR_ART || {})[key] = art; }
/* Eigene Straehnen oder Seile an ein Teil t haengen (Kopf oder Rumpf), Ausschlag am je Glied */
const strang = (T, c, t, H, am) => { const v = k => c[k] || 0, ph = c.ph * W2, cz = Math.max(-13, Math.min(13, v('hair'))); H.forEach((h, i) => { const f = ph - i * .9; chain(T, {p:t.p, P:t.P, a:t.a * .5}, 's' + i, h.map(q => q.p), [0, 1, 2].map(j => Math.sin(f - j) * am[j] - cz * [.7, .5, .6][j] + v('hup') * [12, 9, 8][j])); let b = null; h.forEach((q, j) => { const w = T['s' + i + j]; w.P = b ? on(b, q.p) : on(t, q.p); b = w; }); }); };

/* =====================================================================================================================
   1 Variante: Faultline Surveyor. Derselbe Architekt als Vermesser des Smaragdrisses: geschlossener Reisemantel mit doppelter Pelerine und Bronzekante, zurueckgekaemmtes Haar mit gruener Straehne, Bronzereif, aus dem Ruecken gewachsene sechskantige Smaragdsaeulen, geschwungener Bronzebogen mit Smaragdkristallen
   ===================================================================================================================== */
{ const EM = '#0f7a50', EMd = '#04291f', EMl = '#4cc98c', BZ = '#cf8f48', BZd = '#6e3f18', BZl = '#f6d096', IN = '#143a33', HA = '#2f2a3c', HAd = '#120f1a', HAl = '#5f5878', g = k => `url(#ID_${k})`, sg = (d, o = .3) => F(d, '#02180f', o);
const E = {h:'#e4fff0', m:'#5ff0a4', t:'#16b86c', w:'#f2fff7', tr:'#8dffc0', cd:'#034a2e', cl:'#e2fff0', pd:'#04251a', pm:'#1fb873', cr:[[0, '#e6ffef'], [.36, '#43dc8c'], [1, '#0a7446']], au:[[0, '#ffffff'], [.5, '#c4ffdf'], [1, '#3fdc92']], po:[[0, '#eafff0'], [.16, '#5ff0a4'], [.42, '#128a58'], [.78, '#06392a'], [1, '#02170f']]}, {crys, spike, prisma} = kit(E);
/* Bronzekante laengs einer Linie: dunkler Grund, Bronze, schmales Licht */
const kante = (d, w = 4) => L(d, LN, w + 2.8) + L(d, BZ, w) + L(d, BZl, 1, .55);
const lb = s => { const f = d => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${x} ${n(+y * s)}`), pr = (x, y, a, l, w) => prisma(x, y * s, s > 0 ? 180 - a : a, l, w);
  return pr(12, -21, 66, 17, 3.8) + pr(11, -34, 46, 25, 4.8)
    + form(f('M-3.6 -7 L4.4 -7 Q17.4 -21 14 -36 Q11 -47.6 -2 -52 Q-7.6 -54.4 -6.6 -60.6 L-13.6 -57 Q-14 -50 -8 -47.4 Q4 -43 6 -34.4 Q8 -21 -3.6 -7Z'), g('b'), sg(f('M-4 -5 Q10 -21 7.4 -35 Q5 -44 -8 -48 L-16 -50 L-6 -44 L4 -34 L4 -21 L-6 -6Z'), .28) + L(f('M3.6 -10 Q14 -22 11.4 -35.6 Q8.6 -45 -3 -49.6'), BZl, 1.3, .7), 2.1); };
const opt = {ef:E, splitter:1,
  defs:grad('ID_a', [[0, '#159062'], [.5, EM], [1, '#07442f']]) + grad('ID_t', [[0, '#1ba46d'], [1, '#0b6542']]) + grad('ID_k', [[0, '#0a4a35'], [1, '#031c15']]) + grad('ID_b', [[0, BZl], [.36, BZ], [1, '#84501f']]) + grad('ID_h', [[0, HAl], [.4, HA], [1, HAd]]),
  gal:[0, 90, 180, 270].map(a => at(0, 0, a, 1, `<path d="M4 0 Q14 -22 42 -16 Q30 -10 24 2 Q14 8 4 0Z" fill="#9dffc8" fill-opacity=".5"/><path d="M8 6 Q28 4 34 24" fill="none" stroke="#dcffec" stroke-width="2.4" stroke-opacity=".55" stroke-linecap="round"/>` + C(30, -26, 1.8, '#fff') + C(18, 20, 1.4, '#fff') + C(40, 4, 1.5, '#e2fff0'))).join(''),
  rand:ring(LN, 9) + ring('#7a4a20', 5.6) + ring(BZ, 2.6), rimg:ring(E.tr, 1.2),
  portF:bogen(LN, 9) + bogen('#9c6228', 5.8) + bogen(BZl, 1.2, ' transform="translate(0 -2)" stroke-opacity=".5"') + bogen(EMd, 2.6, ' stroke-dasharray="10 7"') + bogen('#58e8a0', 1.4, ' stroke-dasharray="10 7"'),
  runen:['M0 -4 V4 M0 -4 L3 -1 L0 1', 'M-2.4 -4 V4 M2.4 -4 V4 M-2.4 -1.6 L2.4 1.6', 'M0 -4 V4 M-3 -2 L0 1 L3 -2', 'M-2 -4 L2 0 L-2 4', 'M0 -4 L3 0 L0 4 L-3 0Z', 'M-2.4 4 V-4 L2.4 0 L-2.4 1.4'],
  /* Rockschoesse hinten */
  cape0:form('M48 94 Q32 110 16 120 Q2 128 -10 128 L0 137 L-5 143.4 Q18 148 38 145 L62 100Z', g('k'), L('M46 100 Q30 120 8 130 M52 104 Q40 124 24 140', '#021710', 1.7, .8) + kante('M48 94 Q32 110 16 120 Q2 128 -10 128 L0 137 L-5 143.4 Q18 148 38 145', 6), 2.4),
  cape1:form('M80 94 Q94 108 102 124 Q106 132 114 137 L106 142 L108 147 Q92 149 76 145 L66 98Z', g('k'), L('M82 100 Q94 118 100 140', '#021710', 1.6, .8) + kante('M80 94 Q94 108 102 124 Q106 132 114 137 L106 142 L108 147 Q92 149 76 145', 6), 2.4),
  bein:s => { const h = J['hip' + s], k = J['kn' + s], a = J['an' + s]; return part('thigh' + s, seg(h, k, 9, 8, IN, {sh:-1})) + part('shank' + s, seg(k, a, 8.6, 7, '#5a3a22', {join:1, sh:-1, bulge:1.06, in:q => F(`M${q(.3, 1.4)} L${q(.3, -1.4)} L${q(.46, -1.4)} L${q(.46, 1.4)}Z`, BZ) + L(`M${q(.3, 1.4)} L${q(.3, -1.4)} M${q(.46, 1.4)} L${q(.46, -1.4)}`, LN, 1.2)})); },
  /* geschlossener Mantel: linke Haelfte unten, rechte daruebergeschlagen */
  lapL:form('M62 99 L81 98 Q89 116 93 142 L74.6 146.4 Q71 128 62 116Z', g('a'), sg('M60 96 H72 Q80 122 80 148 H66Z', .26) + L('M79 104 Q85 120 88 138', EMd, 1.7, .9) + kante('M93 140.4 L75.4 144.6 Q72 128 62 114', 4), 2.3),
  lapR:form('M43 98 Q35 118 29 142 L49 147 Q55 128 68 116 L68 100Z', g('a'), sg('M62 96 Q56 120 44 150 H54 L70 118 V96Z', .2) + L('M48.6 104 Q41 121 37 139 M56 106 Q51 120 47.6 130', EMd, 1.7, .9) + kante('M68 98 V115 Q55 127 48.4 145.2 L29 140.4', 4), 2.3) + C(61, 111, 2.4, g('b'), 1.3),
  /* Rumpf mit der Mitte der Pelerine: darunter kommt an den Seiten nie eine Luecke */
  torso:form('M42 82 Q43 71 62 69 Q82 68 91 77 Q92 92 81 106 Q62 112 45.6 106 Q39.6 94 42 82Z', g('a'), sg('M78 64 Q88 90 72 116 H100 V64Z', .3), 2.3) + [94].map(y => C(58, y, 2.5, g('b'), 1.3) + C(74, y, 2.5, g('b'), 1.3)).join('')
    + form('M44.6 98.4 Q62 105.6 82 98.4 L81.4 106.4 Q62 113 45 106.4Z', '#4a2c16', L('M47 100.4 Q62 106.8 80 100.4', '#8a5a30', 1.1), 2) + at(64, 105.6, 0, 1, form('M-9 -5 H9 L11 0 L9 5 H-9 L-11 0Z', g('b'), sd('M1 -7 H13 V7 H1Z', .2), 1.8)) , kern:at(64, 105.4, 0, 1, F('M0 -7.4 L4.2 0 L0 7.4 L-4.2 0Z', '#fff', .75)), torso2:'',
  arm:(l, s, a) => Q.lim(l, a ? 8 : 8.8, a ? 7.4 : 8, EM, {sh:0, in:q => unten(q, s, '#02180f', .22) + L(`M${q(.08, -.6 * s)} L${q(.7, -.58 * s)}`, EMl, 1.3, .6)}),
  fore:(l, s, a) => Q.lim(l, a ? 7 : 7.8, a ? 6.4 : 7, EM, {join:1, sh:0, in:q => F(`M${q(.5, 1.4)} L${q(.5, -1.4)} L${q(1.6, -1.4)} L${q(1.6, 1.4)}Z`, BZ) + unten(q, s, '#02180f', .22, .3, 1.6) + L(`M${q(.5, 1.4)} L${q(.5, -1.4)}`, LN, 1.5) + L(`M${q(.78, 1.4)} L${q(.78, -1.4)}`, BZd, 1.6)}),
  /* Pelerine: je Schulter ein Fluegel, der dem Arm folgt */
  pau:() => form('M14 -11 Q-4 -12 -12.6 -3 Q-16.6 3 -17.4 10 L-8 14.6 L-3 22.6 Q8 23.6 17 23 L20 0Z', g('t'), sg('M8 -14 Q14 8 6 34 H24 V-14Z', .16) + L('M4 -2 Q1 8 1 20', EMd, 1.7, .85) + kante('M-18 8.4 L-7 13 L-2.2 20.8 Q8 21.8 18 21.2', 4), 2.3),
  xBein:part('klu', prisma(48, 62, -66, 45, 6) + prisma(54, 56, -43, 53, 7) + prisma(84, 60, 26, 48, 6.4) + prisma(86, 70, 46, 24, 4.8)),
  collF:form('M37.6 85 Q38 73 53 68 Q58 76 67.4 79 Q77 76 81 68 Q95 71.6 98 84 L84 89 L67.6 103.6 L51.6 89.6Z', g('t'), sg('M74 66 Q84 86 74 104 H102 V66Z', .18) + kante('M37.6 83 L52.4 87.6 L67.6 101.2 L83.4 87.2 L98 82', 4.2), 2.3)
    + form('M52 66.6 Q66 76.6 81.6 66.6 L82.6 73.6 Q67 84.6 50.6 73.6Z', g('b'), sd('M70 66 V86 H86 V66Z', .22) + L('M52.4 70 Q66.6 80 82 70', BZd, 1.2, .8), 2) + at(67.4, 83.4, 0, 1, crys(8.6, .62)),
  bow:lb(1) + lb(-1) + form('M-4 -10.6 Q1 -13 5.4 -10.6 V10.6 Q1 13 -4 10.6Z', '#4a2c16', L('M-4 -7.6 H5.4 M-4 7.6 H5.4', BZ, 2), 1.9), bgl:crys(7.4, .52), faust:Q.fist('#5a3a22', LN), hand:haende(SK, form('M-5.4 6.2 L5.2 5.8 L6 12 L-6 12.4Z', g('b'), L('M-5.4 9.2 L5.4 8.8', BZd, 1.2), 1.7)),
  /* Kopf: Kamm aus Smaragden hinten, Haar zurueckgekaemmt mit gruener Straehne, Bronzereif */
  head:form('M50 32 Q40 46 42 62 Q46 74 57 72 L60 40Z', g('h'), '', 2) + hals + gesicht({sh:'M48 26 H88 V41 Q80 35.6 70 35.8 Q60 38 57.4 47 Q56 56 51 62Z', iris:'#1c7a50', br:HAd})
    + form('M84 33 ' + FR + ' Q43 52 43.4 40 L37 37 L43.6 31 L38.6 24 L48 22 L46 14 L56.6 14.6 L58 7.4 L67 11 L74 5.6 L78 11.6 L87 11 L87.4 19 Q92.6 29 91 42 Q90.4 49 88 53 Q87.6 42 84 33Z', g('h'), L('M48 22 Q48.6 34 47.8 50 M56.6 14.6 Q51 26 51 42 M78 11.6 Q80 18 79 22 M87.4 19 Q89 32 88.4 45', '#0c0912', 1.5, .8) + F('M67 11 Q57 17 56 33 L61 46 Q66 42 66 36 Q63.4 20 74 5.6Z', '#17a868') + L('M68 12 Q60.6 19 60.4 40', '#8dffc0', 1.3, .7), 2.3)
    + form('M43 35 Q54 23.6 69 22.4 Q83 22.4 91.6 30 L91 35.6 Q81 28.6 69.4 28.8 Q55 30 43.8 41.4Z', g('b'), sd('M74 22 V42 H94 V22Z', .2) + L('M45.6 36.6 Q56 26.6 69 25.2', BZl, 1.1, .6), 2) + at(69.4, 25.6, 0, 1, crys(7.6, .62)) + C(48.4, 32.8, 5.8, g('b'), 1.9) + C(48.4, 32.8, 3, '#36d88a', 1.2),
  mon:prisma(-14, 0, -32, 18, 4) + prisma(14, 0, 30, 20, 4.4) + prisma(-5, 1, -8, 31, 5.4) + prisma(6, 1.4, 12, 24, 5) + form('M-20 3 Q-14 -3 -6 -1.6 Q0 -4.4 8 -1.4 Q16 -3 21 3 Q0 6 -20 3Z', '#6a4220', sd('M0 -6 V8 H24 V-6Z', .3), 1.8)};
skin('rift_s1', () => bau('ri1', opt), {zusatz:sehne(SK, BZ, BZd), extra(T, c, v){ const H = T.torso; T.klu = {p:[66, 74], P:on(H, [66, 74]), a:H.a}; const y = v('shy') * (1 - v('gat')) * (1 - z01(v('suck') * 1.5)); T.sh0.P = [T.sh0.P[0] - 17 * y, T.sh0.P[1]]; }}); }

/* =====================================================================================================================
   2 Thema: Lost Cosmonaut. Vor Jahren durch die Schleuse gegangen und nie zurueckgekehrt: orangefarbener Raumanzug, runder Helm mit hochgeklapptem Goldvisier und Sprung im Glas, Tornister mit Tanks, gerissene Rettungsleine, Bogen aus Solarpaneelen, zu seinen Fuessen eine Luftschleuse voller Sterne
   ===================================================================================================================== */
{ const OR = '#f27a2a', ORd = '#a33c12', ORl = '#ffb066', WE = '#eef2f5', WEd = '#93a1b0', GR = '#5f6d7e', NA = '#142340', NAl = '#2d4a7c', GO = '#f7bd3a', HA = '#3a2e4c', HAd = '#17101f', CY = '#7fe6ff', g = k => `url(#ID_${k})`, so = (d, o = .3) => F(d, '#5c1404', o);
const E = {h:'#e8fbff', m:'#7fd8ff', t:'#4a7dff', w:'#f4fcff', tr:'#9fe9ff', cd:'#1c1a7c', cl:'#e6f6ff', pd:'#060b20', pm:'#2f55c4', cr:[[0, '#f0f8ff'], [.4, '#8fa6ff'], [1, '#3a34c0']], au:[[0, '#ffffff'], [.5, '#cdf4ff'], [1, '#5cc8ff']], po:[[0, '#3f62d8'], [.3, '#1d2f86'], [.7, '#0b1238'], [1, '#040614']]}, {crys} = kit(E);
/* Rippenschlauch */
const schlauch = (d, w = 4.4) => L(d, LN, w + 2.6) + L(d, '#b9c4cf', w) + `<path d="${d}" fill="none" stroke="${GR}" stroke-width="${w}" stroke-dasharray="1.6 2.6"/>`;
/* Metallmanschette quer ueber ein Glied */
const mans = (q, a, b, c = WE) => F(`M${q(a, 1.4)} L${q(a, -1.4)} L${q(b, -1.4)} L${q(b, 1.4)}Z`, c) + L(`M${q(a, 1.4)} L${q(a, -1.4)} M${q(b, 1.4)} L${q(b, -1.4)}`, LN, 1.4);
/* Rettungsleine: drei Glieder, am Ende der offene Karabiner */
const LEINE = (() => { const p = [[30, 98], [15, 106], [2, 97], [-9, 103]], m = [[23, 106], [8.6, 104], [-3, 94]]; return [0, 1, 2].map(i => { const d = `M${pkt(p[i])} Q${pkt(m[i])} ${pkt(p[i + 1])}`; return {p:p[i], svg:(i ? '' : C(30, 98, 4.4, '#8593a2', 1.7)) + L(d, LN, 5) + L(d, WE, 2.6) + `<path d="${d}" fill="none" stroke="${OR}" stroke-width="2.6" stroke-dasharray="3 5"/>` + (i === 2 ? at(p[3][0], p[3][1], -24, .8, L('M1 0 H-4 M-4 0 Q-6 -5.4 -11 -5 Q-16.6 -4 -16.6 0 Q-16 4.6 -11 5 L-8 4.6', LN, 5) + L('M1 0 H-4 M-4 0 Q-6 -5.4 -11 -5 Q-16.6 -4 -16.6 0 Q-16 4.6 -11 5 L-8 4.6', '#c8d2dc', 2.4)) : '')}; }); })();
const lb = s => { const f = d => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${x} ${n(+y * s)}`), pan = (d, gi) => form(f(d), g('s'), L(f(gi), '#8fc4ff', 1.2, .8), 2);
  return pan('M11 -12 L28 -14.6 L29 -31 L12.6 -30Z', 'M19.6 -11 L20.8 -33 M10 -21 L30 -22.8') + pan('M12.6 -33.6 L27.6 -36.6 L21.6 -53 L7.4 -46.6Z', 'M20 -33 L14.6 -52 M9 -40.4 L26 -45.4')
    + form(f('M-3.6 -7 L4.4 -7 L13 -19 L13 -34 L6 -47 L-7.4 -58 L-13 -54.6 L0 -43.6 L6.6 -32 L6.6 -20.6Z'), g('w'), sd(f('M-4 -5 L8 -20 L8 -33 L1 -45 L-14 -56 L-16 -50 L2 -30Z'), .2) + F(f('M4 -24.4 H16 V-29 H4Z'), OR) + L(f('M4 -24.4 H16 M4 -29 H16'), LN, 1.2), 2); };
const HX_ = 67, HY_ = 41, kreis = r => `M${HX_ - r} ${HY_} A${r} ${r} 0 1 1 ${HX_ + r} ${HY_} A${r} ${r} 0 1 1 ${HX_ - r} ${HY_}Z`;
const sterne = l => l.map(([x, y, r]) => C(x, y, r, '#fff')).join('');
const opt = {ef:E,
  defs:grad('ID_o', [[0, '#ff9a48'], [.5, OR], [1, '#c4511a']]) + grad('ID_w', [[0, '#ffffff'], [.55, WE], [1, '#aab7c4']]) + grad('ID_g', [[0, '#8e9cab'], [1, '#4a5766']]) + grad('ID_s', [[0, '#3f7fd8'], [1, '#16306e']]) + grad('ID_v', [[0, '#fff0b0'], [.4, GO], [1, '#b06d14']]) + grad('ID_i', [[0, '#35638c'], [.6, '#1a3558'], [1, '#0d1a30']]) + grad('ID_h', [[0, '#6b5a88'], [.4, HA], [1, HAd]]),
  /* Luftschleuse: Sternenhimmel, Drehfeld aus Sternen, Stahlring mit Riegeln, vorn Warnstreifen */
  tief:F('M-44 -2 Q-20 -9 4 -5 Q24 -2 40 -6 Q30 3 6 3 Q-20 4 -44 -2Z', '#8a5cff', .45) + F('M-30 -2 Q-10 -6 10 -3 Q-6 2 -30 -2Z', '#8fd8ff', .5),
  gal:[0, 90, 180, 270].map(a => at(0, 0, a, 1, C(30, -26, 2.4, '#fff') + C(18, 20, 1.8, '#cfeaff') + C(42, 6, 2, '#fff') + C(12, -40, 1.6, '#ffe9b0') + C(44, -16, 1.4, '#fff'))).join(''),
  rand:ring(LN, 10.6) + ring('#8593a2', 7) + ring('#c9d3dc', 2.4, ' transform="translate(0 -1.4)"'), rimg:ring(CY, 1.3, ' transform="scale(.93 .86)"'),
  portF:bogen(LN, 11) + bogen(GO, 7.4) + bogen('#1b1a22', 7.4, ' stroke-dasharray="7.4 7.4" stroke-dashoffset="3"') + bogen(CY, 1.3, ' transform="scale(.93 .82)"') + [[-55, 0], [55, 0], [0, 11.6]].map(([x, y]) => form(`M${x - 4.4} ${n(y - 5)} H${n(x + 4.4)} V${n(y + 5)} H${n(x - 4.4)}Z`, g('w'), sd(`M${x} ${n(y - 6)} h7 v12 h-7Z`, .18), 1.8) + C(x, y, 1.6, GR)).join(''),
  runen:['M-3 -3 L0 1 L3 -2 L2 4', 'M-3 3 L-2 -3 L2 -1 L3 3', 'M0 -4 V4 M-4 0 H4', 'M-3 -2 L1 -4 L3 0 L-1 4', 'M-3 4 L0 -4 L3 4 M-2 1 H2', 'M-3 0 L0 -3 L3 0 L0 3Z'],
  /* Tornister mit zwei Tanks */
  xCape:part('pack', form('M24 100 V56 Q24.6 47 31 47 Q37 47 38 56 H96 Q97 48 102 48.6 Q106 50 106 58 V100 Q106 109 98 109 H34 Q24 109 24 100Z', g('w'), sd('M30 40 H40 V112 H30Z', .1) + F('M20 68 H112 V73 H20Z', OR) + L('M20 68 H112 M20 73 H112', LN, 1.2) + L('M37.6 54 V112 M96.6 54 V112', WEd, 1.6) + sd('M20 92 H112 V114 H20Z', .16), 2.4) + form('M27.4 48 V43 H34.6 V48Z', g('g'), '', 1.7)),
  cape0:'', cape1:'', haar:[LEINE],
  bein:s => { const h = J['hip' + s], k = J['kn' + s], a = J['an' + s]; return part('thigh' + s, seg(h, k, 12, 10.6, OR, {sh:0, in:q => unten(q, -1, '#5c1404', .26) + L(`M${q(.62, 1)} Q${q(.72, .3)} ${q(.64, -.4)}`, ORd, 1.5, .8)})) + part('shank' + s, seg(k, a, 10.8, 9.4, OR, {join:1, sh:0, bulge:1.06, in:q => mans(q, .02, .22) + F(`M${q(.52, 1.5)} L${q(.52, -1.5)} L${q(1.8, -1.5)} L${q(1.8, 1.5)}Z`, WE) + L(`M${q(.52, 1.4)} L${q(.52, -1.4)}`, LN, 1.5) + unten(q, -1, '#3a2030', .2, .24, 1.6)})); },
  /* Taschen an der Huefte */
  lapR:form('M35 104 L50 106 L48.6 122 Q41 123.4 33 121Z', g('w'), sd('M43 100 H54 V126 H43Z', .14) + L('M34 111 L50 112.6', LN, 1.5) + F('M39 107.6 h6 v7 h-6Z', OR), 2),
  lapL:form('M78 106 L91 103.6 L94 118 Q87 121.4 80 121.6Z', g('g'), sd('M87 100 H98 V126 H88Z', .2) + L('M78.6 112 L93 109.6', LN, 1.5), 2),
  torso:form('M38.6 84 Q40 71 62 69 Q84 68 94 79 Q96.6 94 88 108 Q64 116 42 108 Q34.6 96 38.6 84Z', g('o'), so('M80 64 Q92 90 76 118 H102 V64Z', .28) + L('M46 90 Q48 98 52 102 M88 92 Q86 99 82 102', ORd, 1.6, .8), 2.4)
    + form('M41 103.4 Q64 110 88.6 103.4 L88 111 Q64 118 41.6 111Z', g('w'), sd('M66 100 V118 H92 V100Z', .16) + L('M43 107.4 Q64 114.4 87 107.4', WEd, 1.2), 2)
    + schlauch('M55 98 Q44 104 38 92') + schlauch('M80 98 Q91 103 94 92')
    + form('M52 86 Q52 83.4 55 83.4 H81 Q84 83.4 84 86 V101 Q84 104 81 104 H55 Q52 104 52 101Z', g('w'), sd('M74 78 H84 V104 H74Z', .12), 2.1) + F('M55.4 87.6 H70.4 V99.6 H55.4Z', NA) + L('M57 94 H60 L62 89.8 L64.4 97.4 L66.2 93.6 H69', '#7dffb0', 1.5) + C(77, 98.6, 2.4, '#36c46c', 1.3)
    + C(77, 90.6, 3.8, '#ff4a3a', 1.6) , kern:C(77, 90.6, 3, '#fff'), torso2:'',
  arm:(l, s, a) => Q.lim(l, a ? 9 : 10, a ? 8.6 : 9.4, OR, {sh:0, in:q => unten(q, s, '#5c1404', .28) + L(`M${q(.42, .9)} Q${q(.52, .2)} ${q(.46, -.5)}`, ORd, 1.5, .8)}),
  fore:(l, s, a) => Q.lim(l, a ? 8.4 : 9.4, a ? 7.4 : 8.2, OR, {join:1, sh:0, in:q => mans(q, .04, .26) + mans(q, .74, 1.6, '#c3ced8') + unten(q, s, '#5c1404', .24, .3, 1.6)}),
  /* Schulterkugel mit Missionsabzeichen (rechts) */
  pau:k => form('M-13.4 4 Q-15 -8 -3 -11 Q10 -12 14 -1 Q14 10 5 14 Q-8 15 -13.4 4Z', g('o'), so('M4 -14 Q9 2 0 18 H18 V-14Z', .24) + hl('M-9.4 -2.6 Q-7 -7.6 -2 -8.6', 1.6, .4), 2.3) + (k ? L('M-11.6 6 Q-3 12.4 7 9.6', WE, 2.6) : at(-5.6, 3.4, 0, .9, C(0, 0, 7, NA, 1.8) + F('M0 -5.4 L1.4 -1.6 L5.2 -1.4 L2.2 .9 L3.3 4.6 L0 2.5 L-3.3 4.6 L-2.2 .9 L-5.2 -1.4 L-1.4 -1.6Z', '#fff'))),
  kragenVorn:1,
  collF:form('M47 71.6 Q67 84.8 87 71.6 L90 77.4 Q67 91.4 44 77.4Z', g('w'), sd('M70 66 V94 H96 V66Z', .16), 2.2) + [[52.4, 78.6], [67, 82], [81.6, 78.6]].map(([x, y]) => C(x, y, 1.9, GR, 1.1)).join(''),
  bow:lb(1) + lb(-1) + form('M-4.4 -11 H6 V11 H-4.4Z', g('g'), F('M-6 -8.4 H8 V-5.6 H-6Z M-6 5.6 H8 V8.4 H-6Z', OR), 1.9), bgl:'', faust:Q.fist('#dce3ea', LN), hand:haende('#e4eaef', form('M-6.4 6 L6.2 5.6 L7 12 L-7 12.4Z', g('g'), L('M-6 9.2 L6 8.8', '#c9d3dc', 1.4), 1.7)),
  /* Kopf im Helm: Glas, Gesicht, Haar, Sprung, Schale mit Ohrkapseln, Goldvisier hochgeklappt */
  head:L('M41 20 L33 3', LN, 4.6) + L('M41 20 L33 3', '#c8d2dc', 2) + C(33, 2.4, 3, '#ff4a3a', 1.6)
    + form(kreis(31), g('i'), sterne([[43, 50, 1.2], [47, 62, 1], [92, 58, 1.2], [93, 36, 1]]) + hals + gesicht({sh:'M48 26 H88 V43 Q80 37 71 39 Q61 41 57 48 Q56 57 51 63Z', iris:'#3a6aa8', br:HAd})
      + form('M84 36 Q79 39 75 37 Q75.6 41 71.6 43.4 Q70 39 66 38.4 Q65 42.6 60.6 45 Q60 41 58 41 Q55 46 54.6 53 L51.4 58.6 Q45 51 45.4 41 L41 40 L45.6 34 Q47 24 55 19 Q66 11 80 16 Q91 21 91.4 34 L95 37 L90.8 40 Q91 47 88.6 52 Q87.6 43 84 36Z', g('h'), sd('M80 10 Q92 26 88 52 H98 V10Z', .3) + L('M56 22 Q50 32 50 48 M66 18 Q59 26 57 38 M77 18 Q71 26 70.6 36 M85 22 Q82 28 82 34', '#120b1c', 1.5, .8), 2.2)
      + L('M41 48 Q40.6 36 46 27', '#e8faff', 2.2, .4) + L('M97 32 L88 31 L83.4 24 M88 31 L82 36.6 L82.6 41 M88 31 L86.6 26 M82 36.6 L77 36', '#e8faff', 1.2, .9), 2)
    + form(kreis(34.6) + kreis(28.6), g('w'), '', 0).replace('<path ', '<path fill-rule="evenodd" ') + `<path d="${kreis(34.6)}" fill="none" stroke="${LN}" stroke-width="2.3"/><path d="${kreis(28.6)}" fill="none" stroke="${LN}" stroke-width="1.9"/>`
    + form('M32.4 33 A35.6 35.6 0 0 1 101.6 33 Q102 37.6 97.4 37 Q90 21.6 67 20.4 Q44 21.6 36.6 37 Q32 37.6 32.4 33Z', g('v'), F('M40 30 Q50 14 68 13 L70 9 Q46 10 37 28Z', '#fff', .3) + sd('M82 0 Q94 16 96 40 H106 V0Z', .16), 2.2)
    + [[34, -1], [100, 1]].map(([x, m]) => at(x, 43, 0, [m, 1], form('M-5 -9 Q-5 -11 -3 -11 H2 Q6 -10 6 0 Q6 10 2 11 H-3 Q-5 11 -5 9Z', g('o'), so('M1 -14 H8 V14 H1Z', .22), 2) + C(.6, 0, 3.4, WE, 1.4))).join(''),
  /* Was bleibt: der leere Helm mit gesprungenem Glas, darin Sterne */
  mon:at(0, -14, -24, 1, C(0, 0, 18, g('w'), 2.3) + form('M-12.6 1 A13 13 0 1 1 13.4 1 A13 13 0 1 1 -12.6 1Z', '#0a1230', F('M-12 4 Q-2 -6 12 -2 Q4 6 -12 4Z', '#6a4cff', .5) + sterne([[-5, -5, 1.3], [4, 5, 1.2], [7, -5, 1], [-6, 7, 1], [1, -1, 1.1]]) + L('M13 6 L5 4 L1 9 M5 4 L4 -3', '#e8faff', 1.2, .9), 1.9) + form('M-18.4 -5 A19 19 0 0 1 18.4 -5 L13.6 -1.6 Q8 -12 0 -12 Q-8 -12 -13.6 -1.6Z', g('v'), '', 2)) + form('M-19 1 Q0 5.6 19 1 L19.6 3.4 Q0 8 -19.6 3.4Z', '#26303e', '', 1.4)};
skin('rift_s2', () => bau('ri2', opt), {zusatz:sehne('#e4eaef', '#aab6c2', '#c9d3dc'), extra(T, c, v){ const H = T.torso; T.pack = {p:[65, 80], P:on(H, [65, 80]), a:H.a}; strang(T, c, H, [LEINE], [4, 7, 9]); const u = 1 - z01(v('sink') / 50); if(u < 1) [0, 1, 2].forEach(j => { const t = T['s0' + j]; t.sx = t.sy = Math.max(.02, u); t.P = [T.s00.P[0] + (t.P[0] - T.s00.P[0]) * u, T.s00.P[1] + (t.P[1] - T.s00.P[1]) * u]; }); }}); }

/* =====================================================================================================================
   3 Prestige: Keystone Regent. Baumeister des Palasts zwischen den Welten: Gewand und Brustplatte wie aus weissem Marmor mit Goldadern, Schultern als ionische Voluten, hoher Kragen aus zwei Marmorbogen, koenigsblauer Samtmantel mit breiter Goldkante, Saphir als Schlussstein, Bodenrosette aus Gold in Blau
   ===================================================================================================================== */
{ const MA = '#f5f2ec', MAd = '#a9a5b8', GO = '#e3b04a', GOd = '#7a5218', GOl = '#fff0bc', BL = '#1e3fae', BLd = '#0a1650', BLl = '#5b80ea', HA = '#2b2844', HAd = '#0e0c1a', g = k => `url(#ID_${k})`, sb = (d, o = .3) => F(d, '#050a2c', o), sm = (d, o = .2) => F(d, '#2a2650', o);
const E = {h:'#eaf4ff', m:'#7fb2ff', t:'#2f62f0', w:'#fff6d6', tr:GO, cd:'#0a1a70', cl:'#e4eeff', pd:'#071040', pm:'#2f58d8', cr:[[0, '#e2efff'], [.36, '#4f86ff'], [1, '#1530a8']], au:[[0, '#ffffff'], [.5, '#cfe4ff'], [1, '#5c98ff']], po:[[0, '#9cc4ff'], [.2, '#3560e0'], [.6, '#142a8c'], [1, '#070f40']]}, {crys} = kit(E);
/* Goldkante laengs einer Linie (in der Form beschnitten): dunkle Innenlinie, Gold, Lichtlinie */
const gold = (d, w = 3) => L(d, '#4a2f10', w * 2 + 1.8) + L(d, GO, w * 2 - .2) + L(d, GOl, 1, .7);
/* Marmoraderung: weiche graue Begleitader, goldene Hauptader, duenne Zweige */
const maser = (d, z) => `<g transform="translate(2.4 -5)">${L(d, '#b9b3c8', 1.4, .55)}</g>` + L(d, '#e8c16a', 2.6, .45) + L(d, '#d09a30', 1.4) + (z ? L(z, '#d09a30', 1) : '');
const ader = (d, w = 1.5) => L(d, '#c98f2c', w + .8, .35) + L(d, '#dca63c', w);
const lb = s => { const f = d => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${x} ${n(+y * s)}`), d = f('M-3.8 -8 L5.4 -8 Q20 -22 15 -38 Q10.6 -50 -4 -54.4 L-13.4 -60 Q-14 -51 -8 -47.2 Q3 -42.6 5 -35 Q7.6 -21 -3.8 -8Z');
  return form(d, g('m'), sm(f('M-6 -6 L-2 -8 Q10 -21 8 -35 Q5 -44 -8 -49 L-18 -50 L-4 -40 L2 -34 L3 -22Z'), .2) + L(f('M6 -10 Q16.4 -23 12.4 -37 Q8.6 -47 -4 -51'), '#4a2f10', 3.6) + L(f('M6 -10 Q16.4 -23 12.4 -37 Q8.6 -47 -4 -51'), GO, 2), 2.1)
    + form(f('M2 -48.6 L-8 -49.6 L-14.4 -61 L-2 -57.6 Q5 -55 8.6 -47Z'), g('g'), '', 1.8) + form(f('M7 -26 L18.6 -25 L18.4 -31 L7 -31.6Z'), g('g'), '', 1.7); };
/* Volute: Schneckenlinie aus Halbkreisen */
const schnecke = 'M8 7.4 A12 12 0 1 1 -14 1.6 M-14 1.6 A11 11 0 0 0 8.6 .6 A8.6 8.6 0 0 0 -8.6 0 A6.4 6.4 0 0 0 4 1.6 A4 4 0 0 0 -3.6 1.4';
const KL = 'M42 84 Q26 64 26 43 Q26.6 22 42.6 5 Q41 24 45 38 Q49 54 57 70Z', KR = 'M92 84 Q106.6 64 106 43 Q105.4 22 91 5 Q93 24 89.4 38 Q86 54 78 70Z';
const rosette = [...Array(8)].map((_, i) => at(0, 0, i * 45, 1, `<path d="M0 -6 Q13 -24 0 -44 Q-13 -24 0 -6Z" fill="#3f74f0" fill-opacity=".55" stroke="${GO}" stroke-width="3"/>`) + at(0, 0, i * 45 + 22.5, 1, C(0, -40, 4.6, GO) + C(0, -40, 2, '#fff6d6'))).join('') + `<circle r="50" fill="none" stroke="${GO}" stroke-width="2.4"/>` + C(0, 0, 8, GO) + C(0, 0, 4, '#fff');
const opt = {ef:E,
  defs:grad('ID_m', [[0, '#ffffff'], [.55, MA], [1, '#d3cedb']]) + grad('ID_g', [[0, GOl], [.35, '#efc461'], [.6, '#c98f2e'], [.72, '#f0cc74'], [1, '#8a5c1c']]) + grad('ID_b', [[0, '#1a3596'], [.5, BL], [1, '#0d1c66']]) + grad('ID_k', [[0, '#2a50c8'], [.45, '#1a3796'], [1, BLd]]) + grad('ID_h', [[0, '#5a5688'], [.4, HA], [1, HAd]]),
  gal:rosette, rand:ring(LN, 10.4) + ring(MA, 7) + ring('#b9b3c6', 1.4, ' transform="translate(0 1.6)"'), rimg:ring(GO, 1.8),
  portF:bogen(LN, 11) + bogen(MA, 7.6) + bogen('#cfc9d8', 2.4, ' transform="translate(0 2.4)"') + bogen(GO, 2) + [[-40, 8], [0, 11.6], [40, 8]].map(([x, y]) => form(`M${x} ${n(y - 5.4)} L${x + 6} ${n(y)} L${x} ${n(y + 5.4)} L${x - 6} ${n(y)}Z`, g('g'), '', 1.7)).join(''),
  runen:['M-3 4 V-1 Q-3 -4 0 -5 Q3 -4 3 -1 V4', 'M0 -5 L-3 4 M0 -5 L3 4 M-2 1 H2', 'M-3 -4 H3 M-3 4 H3 M-1.6 -4 V4 M1.6 -4 V4', 'M0 -5 L4 0 L0 5 L-4 0Z', 'M-4 3 Q0 -7 4 3 M-4 3 H4', 'M0 -4.6 V4.6 M-4 -2.3 L4 2.3 M4 -2.3 L-4 2.3'],
  /* Samtmantel mit Schleppe */
  cape0:form('M47 72 Q34 92 22 112 Q9 132 -11 139.4 Q-16 144.6 -8 145.4 L12 146 Q30 148.6 52 148 L66 80Z', g('k'), L('M46 88 Q34 114 8 138 M54 94 Q44 124 28 146', '#071038', 1.8, .75) + L('M42 84 Q30 106 14 124', BLl, 1.3, .4) + gold('M47 72 Q34 92 22 112 Q9 132 -11 139.4 Q-16 144.6 -8 145.4 L12 146 Q30 148.6 52 148', 2.6), 2.4),
  cape1:form('M84 74 Q98 96 105 116 Q110 132 121 138.6 Q125.6 144 118 145.4 L106 147 Q92 149 76 148 L66 82Z', g('k'), L('M86 90 Q97 116 104 140', '#071038', 1.7, .75) + gold('M84 74 Q98 96 105 116 Q110 132 121 138.6 Q125.6 144 118 145.4 L106 147 Q92 149 76 148', 2.6), 2.4),
  bein:s => nix(`thigh${s} shank${s}`),
  xBein:part('bahn', form('M54 98 L50 147.6 Q64 150.6 79 147.6 L76 98Z', g('b'), sb('M66 96 L70 158 H88 V96Z', .3) + gold('M56 156 V128 Q57.6 116 64.6 110 Q71.6 116 73.2 128 V156', .9), 2.2)),
  lapR:form('M41 98 Q33 120 26 143 Q40 149 54.4 148.6 Q59.6 126 63 101Z', g('m'), sm('M56 98 Q50 126 42 154 H64 V98Z', .12) + L('M48 104 Q39 124 33 146', MAd, 1.6, .7) + maser('M24 134 Q30 130 33 124 Q37 120 40 121 Q46 118 48 110 Q51 104 56 102', 'M33 124 Q34 118 38.6 113 M40 121 Q43 128 50 129') + gold('M63 101 Q59.6 126 54.4 148.6 Q40 149 26 143', 2.4), 2.3),
  lapL:form('M65 101 Q69 126 74.4 148.6 Q87 149 100 142.6 Q93 117 84 97.6Z', g('m'), sm('M84 96 Q94 122 98 152 H110 V96Z', .14) + L('M80 104 Q86 124 90 145', MAd, 1.6, .7) + maser('M70 128 Q76 128 79 134 Q84 138 88 136 Q95 137 101 144', 'M79 134 Q80 141 77 148 M88 136 Q90 129 88 122') + gold('M65 101 Q69 126 74.4 148.6 Q87 149 100 142.6', 2.4), 2.3),
  torso:form('M43 82 Q45 71 62 69 Q81 68 90.4 77 Q90.6 91 80 104 Q62 110 47 104 Q41 93 43 82Z', g('m'), sm('M77 64 Q87 88 71 114 H100 V64Z', .16) + maser('M42 92 Q48 90 50 94 Q53 98 60 97', '') + maser('M78 98 Q81 92 86 92', ''), 2.3)
    + form('M56 71 H79.6 L73.4 97 L67.6 103 L61.8 97Z', g('b'), gold('M56 71 L61.8 97 L67.6 103 L73.4 97 L79.6 71', 1.5), 1.9)
    + form('M59.6 82 Q67.6 85.6 75.6 82 L72 96 L67.6 101 L63.2 96Z', g('C'), F('M67.6 80 L77 80 L72 98 L67.6 103Z', E.cd, .42) + L('M61 85.6 L67.6 89.4 L74.4 85.6 M67.6 89.4 V100', E.cl, 1.1, .6), 1.9), kern:F('M60.6 83.4 Q67.6 86.4 74.6 83.4 L71.4 95.6 L67.6 99.6 L63.8 95.6Z', '#fff', .75),
  xLap:part('gurt', form('M40.4 95.4 Q62 103 85 95 L85.6 104.4 Q62 113 40.6 105Z', g('g'), sd('M68 94 V114 H90 V94Z', .14) + L('M42 100.6 Q62 108.4 85 100', GOd, 1.3, .8), 2.2) + form('M63.6 95.4 L71.6 104 L63.6 114 L55.6 104Z', g('m'), sm('M63.6 94 V116 H74 V94Z', .16) + L('M63.6 95.4 L71.6 104 L63.6 114 L55.6 104Z', GO, 3.4), 2) + form('M63.6 100 L67.4 104.2 L63.6 109 L59.8 104.2Z', g('C'), '', 1.3)),
  arm:(l, s, a) => Q.lim(l, a ? 7.8 : 8.4, a ? 6.8 : 7.2, BL, {sh:0, in:q => unten(q, s, '#050a2c', .3) + L(`M${q(.08, -.6 * s)} L${q(.7, -.58 * s)}`, BLl, 1.3, .6)}),
  fore:(l, s, a) => Q.lim(l, a ? 6.8 : 7.4, a ? 5.8 : 6.2, BL, {join:1, sh:0, in:q => F(`M${q(1.6, 1.4)} L${q(.16, 1.4)} L${q(.3, 0)} L${q(.16, -1.4)} L${q(1.6, -1.4)}Z`, MA) + L(`M${q(.16, 1.4)} L${q(.3, 0)} L${q(.16, -1.4)}`, LN, 5) + L(`M${q(.16, 1.4)} L${q(.3, 0)} L${q(.16, -1.4)}`, GO, 2.8) + unten(q, s, '#12123a', .24, .3, 1.6)}),
  /* Schulter: ionische Volute */
  pau:() => form('M16 -10 Q4 -14 -4 -12.4 Q-15.6 -9 -15.6 2 Q-14.6 13.6 -3.4 14.4 Q6 14 9 7 L17 8Z', g('m'), sm('M-16 6 Q-8 12 2 10 Q8 6 8 -2 L18 -4 V18 H-18Z', .14) + L(schnecke, '#4a2f10', 3.8) + L(schnecke, GO, 2.2), 2.3),
  collB:[KL, KR].map((d, i) => form(d, g('m'), (i ? F('M92 84 Q100 64 98 43 Q97 26 91 8 L84 30 L76 72Z', '#20409c') : F('M42 84 Q34 64 35 43 Q36 26 42.6 8 L52 34 L60 72Z', '#20409c')) + (i ? ader('M103 36 L100.4 44 L103 52 L99.6 60') : ader('M29 36 L32 44 L29.4 52 L33.6 61')) + (i ? L('M92 84 Q100 64 98 43 Q97 26 91 8', LN, 4.4) + L('M92 84 Q100 64 98 43 Q97 26 91 8', GO, 2.2) : L('M42 84 Q34 64 35 43 Q36 26 42.6 8', LN, 4.4) + L('M42 84 Q34 64 35 43 Q36 26 42.6 8', GO, 2.2)) + L(d, '#4a2f10', 4.4) + L(d, GO, 2.8), 2.3)).join(''),
  collF:form('M48.6 75 Q50 69 54.6 66.4 Q58 74 67.6 78 Q77 74 80.6 66.4 Q86 69 87.4 75 Q80 83 67.6 85 Q56 83 48.6 75Z', g('b'), sb('M70 66 V98 H96 V66Z', .22) + gold('M48.6 75 Q56 83 67.6 85 Q80 83 87.4 75', 1.6), 2.1),
  bow:lb(1) + lb(-1) + form('M-4.2 -11 Q1 -13.4 6 -11 V11 Q1 13.4 -4.2 11Z', g('b'), F('M-6 -12 H8 V-8 H-6Z M-6 8 H8 V12 H-6Z', GO) + L('M-6 -8 H8 M-6 8 H8', LN, 1.2), 1.9), bgl:'', faust:Q.fist('#22409e', LN), hand:haende(SK, form('M-5.4 6 L5.2 5.6 L6 12 L-6 12.4Z', g('g'), L('M-5.4 9.2 L5.4 8.8', GOd, 1.2), 1.7)),
  head:hals + gesicht({sh:'M48 26 H88 V41 Q80 35.6 70 36 Q60 38 57.4 47 Q56 56 51 62Z', iris:'#2c50b0', br:HAd})
    + form('M84 33 ' + FR + ' Q43.6 51 44 40 L39 37.6 L44.6 32 Q45.6 22 54 17.4 L52 12.4 L60 13.6 Q64 9.6 70 9.4 L76 5.8 L79 10.4 Q92.6 17 91.6 33 Q91.8 43 89 51.6 Q88 42 84 33Z', g('h'), L('M56 17 Q49 24 47.6 36 M53 24 Q49.6 36 50 48 M80 10.8 Q90 18 88.6 44 M66 32 Q64 36 63 40 M76 31 Q79 32 80.6 34', '#0a0814', 1.5, .8) + hl('M56 21 Q59.6 17 64 15.4', 1.4, .3), 2.3)
    + form('M43.6 34.6 Q53 24.4 63.6 22 L68.4 5 L73 21.8 Q83.6 22.6 92 29.6 L91.2 35.4 Q81.4 28 69 28 Q55 29.6 43.8 40.4Z', g('g'), sd('M69 2 V40 H94 V2Z', .14), 2) + at(68.6, 24, 0, 1, crys(7.2, .62)),
  /* Was bleibt: ein gebrochener Saeulenstumpf mit Goldadern */
  mon:form('M-12 2 L-10.6 -18 L-5 -24 L-1 -19 L4 -29 L8 -21 L10.6 -22 L12 2Z', g('m'), sm('M2 -32 V6 H16 V-32Z', .18) + L('M-5.4 0 V-18 M0 0 V-17 M5.6 0 V-20', MAd, 1.5, .8) + ader('M-10 -12 L-3 -9 L1 -14 L9 -8'), 2.1) + form('M-16 4 V-3 Q-16 -5 -14 -5 H14 Q16 -5 16 -3 V4 Q0 7 -16 4Z', g('g'), '', 1.9) + at(22, 0, 24, 1, form('M-5 4 L-4 -4 L3 -5 L5.6 3Z', g('m'), ader('M-3 0 L4 -1', 1.2), 1.7)) + at(-23, 1, -14, 1, form('M-4 3 L-3 -3 L3 -2 L4.6 3Z', g('m'), '', 1.6))};
skin('rift_s3', () => bau('ri3', opt), {zusatz:sehne(SK, GO, GOd), extra(T, c, v){ const p = c.ph * W2, H = T.torso; T.gurt = {p:[62, 100], P:on(H, [62, 100]), a:H.a * .5}; T.bahn = {p:[64, 100], P:[(T.lapR.P[0] + T.lapL.P[0]) / 2 + 1, (T.lapR.P[1] + T.lapL.P[1]) / 2 - 2], a:-v('cloth') * .8 + .8 * Math.sin(p - 1.4)}; }}); }
if(typeof window !== 'undefined') (window.HERO_SKINS = window.HERO_SKINS || {}).rift = [
  {key:'rift_s1', name:'Faultline Surveyor', kind:'variant', text:'He measures every crack in the world, then widens it.', note:4.7},
  {key:'rift_s2', name:'Lost Cosmonaut', kind:'theme', text:'Mission control stopped calling. Something else picked up.', note:4.8},
  {key:'rift_s3', name:'Keystone Regent', kind:'prestige', text:'Every world has a door. He laid the threshold.', note:4.8}];
})();
