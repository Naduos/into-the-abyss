/* === Barbarian (ENTWURF art4): behutsamer Stil-Angleich an Plaguedoctor/Nightblade (dunkle Kontur, Verläufe, weiche Schatten, Glanz sehr dezent),
   Ruhe-Moment (tief einatmen, ausatmen, Axt fester packen), Tod „a4barb“ (Wut verglüht, Körper zerfällt zu Asche, Axt bleibt im Boden stecken).
   Grunddesign, Wutstufen (barbarian_1..3) und Axt bleiben; alle Stufen laufen durch dieselbe Nachbearbeitung. Noch NICHT eingehängt. === */
(() => {
const OL = '#26120a';                                   // dunkle Kontur (braun-schwarz, wie Plaguedoctor/Nightblade)
const lgd = (id, stops, x2 = .8, y2 = 1, x1 = .2) => `<linearGradient id="${id}" x1="${x1}" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const DEFS = '<defs><linearGradient id="b4Skin" gradientUnits="userSpaceOnUse" x1="44" y1="40" x2="96" y2="150"><stop offset="0" stop-color="#efbf92"/><stop offset=".5" stop-color="#d9a074"/><stop offset="1" stop-color="#b8784a"/></linearGradient>' +
  lgd('b4Head', [[0, '#f0c093'], [.55, '#d9a074'], [1, '#bf7f50']]) + lgd('b4Leg', [[0, '#dca277'], [1, '#a86e46']], 1, .2, 0) +
  lgd('b4Fur', [[0, '#9a6c40'], [1, '#5e3e1e']], .5) + lgd('b4Boot', [[0, '#7a5232'], [1, '#3e2614']], .5) + lgd('b4Belt', [[0, '#5a3a1e'], [1, '#2e1a0a']], .5) + '</defs>';

/* Balancierter Ausschnitt <g …>…</g> ab Startmarke */
function grab(s, start){ const i = s.indexOf(start); if(i < 0) return null; let d = 0, k = i; const re = /<g[\s>]|<\/g>/g; re.lastIndex = i;
  for(let m; (m = re.exec(s));){ d += m[0] === '</g>' ? -1 : 1; if(!d){ k = m.index + 4; return [i, k]; } } return null; }

const LEGS = '<rect x="52" y="112" width="15" height="40" rx="6" fill="#c98d62"/><rect x="73" y="112" width="15" height="40" rx="6" fill="#c98d62"/>';
const BOOTS = '<path d="M48 146 h22 v11 h-24Z M70 146 h24 l2 11 h-26Z" fill="#6e4a2c"/>';
const WRAP = '<path d="M48 146 h22 M70 146 h24" stroke="#d9c3a0" stroke-width="3" stroke-dasharray="3 3"/>';
const TORSO = '<path d="M46 62 Q70 52 94 62 L92 108 L48 108Z" fill="#d9a074" stroke="#6b3e22" stroke-width="2"/>';
const STRAP = '<path d="M46 62 L92 104" stroke="#5a3a1e" stroke-width="5"/>';
const BELT = '<path d="M44 104 H96 L92 112 H48Z" fill="#4a2e16"/>';
const CLOTH = 'fill="#8a6038" stroke="#4a2e16" stroke-width="2"/>';
const SHADOW = '<ellipse cx="70" cy="164" rx="48" ry="7" fill="#000" opacity=".4"/>';
const SH_OLD = 'M58 55 Q50 57 46 61 Q38 63 36 72 Q42 76 50 70Z M82 55 Q90 57 94 61 Q102 63 104 72 Q98 76 90 70Z';
const SH_BLOCK = `<path d="${SH_OLD}" fill="#d9a074"/><path d="M46 61 Q38 63 36 72 M94 61 Q102 63 104 72" stroke="#6b3e22" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M41 67 Q44 71 43 75 M99 67 Q96 71 97 75" stroke="#a96d44" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
/* Neue Schulter: nur der runde Deltamuskel außen (innen endet sie an der Rumpfkante, liegt nie über dem Gurt, keine Spitze zum Hals), Außenkontur läuft tangential in die Bizeps-Außenkante (35,68 → 30.3,71.4), Unterkante ohne Kontur deckt den Bizeps-Ansatz */
const mir = d => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => `${(140 - +x).toFixed(1)} ${(66 + (+y - 66) * .88).toFixed(1)}`);
const SH_L = 'M47.6 61.1 Q36 61.6 30.3 71.4 Q33 76 39.5 75 Q43.5 74.6 46.6 73.4 Q45.6 66.5 47.6 61.1Z', SH_LO = 'M47.6 61.1 Q36 61.6 30.3 71.4', SH_LC = 'M40.5 66.5 Q43.6 70.2 42.6 74';
const SH_NEW = SH_L + ' ' + mir(SH_L);
const HANDL = '<circle cx="38" cy="106" r="7" fill="#d9a074" stroke="#6b3e22" stroke-width="1.5"/>';
const HANDR = '<circle cx="103" cy="101" r="7" fill="#d9a074" stroke="#6b3e22" stroke-width="1.5"/>';

function restyle(a){
  if(!a || a.includes('b4-up') || ![LEGS, TORSO, HANDR, SHADOW].every(x => a.includes(x))){ if(a && !a.includes('b4-up')) console.warn('barbarian art4: Anker fehlen'); return a; }
  /* 0) Schultern: altes Dreieck raus, neue Schulter nach dem Bizeps (deckt dessen Ansatz) */
  const bi = grab(a, '<g class="kr-bicep">');
  if(a.includes(SH_BLOCK) && bi){ const sh = `<g class="b4-sh2"><path d="${SH_NEW}" fill="#d9a074"/><path d="${SH_LO} ${mir(SH_LO)}" stroke="#6b3e22" stroke-width="2" fill="none" stroke-linecap="round"/>` +
      `<path d="${SH_LC} ${mir(SH_LC)}" stroke="#a96d44" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".75"/><!--b4strap--></g>`;
    a = a.slice(0, bi[1]) + sh + a.slice(bi[1]); a = a.replace(SH_BLOCK, ''); a = a.split(`<path d="${SH_OLD}"/>`).join(`<path d="${SH_NEW}"/>`); }
  else console.warn('barbarian art4: Schulter-Anker fehlen');
  /* 1) Gruppen für Ruhe/Tod */
  a = a.replace(SHADOW, SHADOW.replace('<ellipse', '<ellipse class="b4-sh"'));
  a = a.replace(LEGS, `<g class="b4-lo"><rect x="52" y="112" width="15" height="40" rx="6" fill="url(#b4Leg)" stroke="${OL}" stroke-width="1.8"/><rect x="73" y="112" width="15" height="40" rx="6" fill="url(#b4Leg)" stroke="${OL}" stroke-width="1.8"/>` +
    '<path d="M55 120 Q57 132 55 144 M76 120 Q78 132 76 144" stroke="#9a5e36" stroke-width="1.2" fill="none" opacity=".55"/>');
  a = a.replace(WRAP, WRAP + '</g>');
  a = a.replace(BOOTS, `<path d="M48 146 h22 v11 h-24Z M70 146 h24 l2 11 h-26Z" fill="url(#b4Boot)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>`);
  a = a.replace(TORSO, '<g class="b4-up">' + TORSO +
    '<path d="M84 60.5 Q94 62 94 62 L92 108 L80 108 Q88 86 84 60.5Z" fill="#7a3e1c" opacity=".16"/><ellipse cx="70" cy="58.5" rx="11" ry="3.2" fill="#7a3e1c" opacity=".22"/>');
  a = a.replace(/<\/svg>\s*$/, '</g></svg>');
  /* Kopf: von den Haaren hinten bis vor Rötung (Stufe 2/3) bzw. Glutfunken */
  const hs = a.indexOf('<g class="kr-hb'); if(hs >= 0){
    const rest = a.slice(hs), m = rest.search(/<g opacity="[\d.]+" fill="#ff2a10">|<circle cx="40" cy="120"|<\/g><\/svg>\s*$/);
    if(m > 0) a = a.slice(0, hs) + '<g class="b4-head">' + rest.slice(0, m) + '</g>' + rest.slice(m); }
  a = a.replace(HANDL, `<g class="b4-handL">${HANDL}</g>`).replace(HANDR, `<g class="b4-handR">${HANDR}<path d="M98.6 97.4 Q103 96.4 107.2 98 M98.4 101 Q103 100 107.6 101.6" stroke="#9a5a32" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".8"/></g>`);
  /* 2) Stil: dunkle Kontur, Verläufe, Riemen mit Nieten, Gürtelschnalle, Glanz dezent */
  a = a.replace('<ellipse cx="70" cy="40" rx="17" ry="19" fill="#d9a074"', '<ellipse cx="70" cy="40" rx="17" ry="19" fill="url(#b4Head)"');
  a = a.split('fill="#d9a074"').join('fill="url(#b4Skin)"');
  a = a.replace(/stroke="#6b3e22" stroke-width="2"/g, `stroke="${OL}" stroke-width="2.3"`).replace(/stroke="#6b3e22" stroke-width="1.8"/g, `stroke="${OL}" stroke-width="2"`)
       .replace(/stroke="#6b3e22" stroke-width="1.5"/g, `stroke="${OL}" stroke-width="1.8"`).replace(/stroke="#6b3e22"/g, `stroke="${OL}"`);
  const strapNew = `<path d="M46 62 L92 104" stroke="${OL}" stroke-width="7.2"/><path d="M46 62 L92 104" stroke="#6a4224" stroke-width="5"/><path d="M47 60.6 L93 102.6" stroke="#8a5a32" stroke-width="1" opacity=".7"/>` +
    '<circle cx="59.8" cy="74.6" r="1.4" fill="#9aa2ac" stroke="#1a1c20" stroke-width=".7"/><circle cx="78.2" cy="91.4" r="1.4" fill="#9aa2ac" stroke="#1a1c20" stroke-width=".7"/>';
  a = a.replace(STRAP, strapNew).replace('<!--b4strap-->', strapNew);
  a = a.replace(BELT, `<path d="M44 104 H96 L92 112 H48Z" fill="url(#b4Belt)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<rect x="64.5" y="104.2" width="11" height="7.6" rx="1.6" fill="#8e96a0" stroke="#15171b" stroke-width="1.2"/><rect x="67.4" y="106.4" width="5.2" height="3.2" rx=".8" fill="#2e1a0a"/><path d="M65.8 105.6 H70" stroke="#dfe4ea" stroke-width=".7" opacity=".45"/>`);
  a = a.replace(CLOTH, `fill="url(#b4Fur)" stroke="${OL}" stroke-width="2"/>`);
  a = a.replace(/stroke="#262b32"/g, 'stroke="#121418"').replace(/stroke="#30363e"/g, 'stroke="#15181d"');
  a = a.replace('<path d="M-8 -40 L2 -40 L-10 40 L-20 40Z" fill="#fff" opacity=".7">', '<path d="M-8 -40 L2 -40 L-10 40 L-20 40Z" fill="#fff" opacity=".22">');   // Klingenglanz sehr dezent
  a = a.replace(/fill="#f2f5f8"/g, 'fill="#dde3e9"').replace(/stroke="#f3cba3" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".75"/g, 'stroke="#f6d2ae" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".5"');
  a = a.replace('<circle cx="63" cy="40" r="2" fill="#1a1010"/><circle cx="77" cy="40" r="2" fill="#1a1010"/>',
    '<circle cx="63" cy="40" r="2.1" fill="#1a1010"/><circle cx="77" cy="40" r="2.1" fill="#1a1010"/><circle cx="63.6" cy="39.4" r=".6" fill="#fff" opacity=".8"/><circle cx="77.6" cy="39.4" r=".6" fill="#fff" opacity=".8"/>');
  a = a.replace(/stroke="#2a1004" stroke-width="1"/g, 'stroke="#1e0a02" stroke-width="1.35"');                 // Haar-Kontur etwas kräftiger
  return a.replace(/(<svg[^>]*>)/, '$1' + DEFS);
}
for(const k of ['barbarian', 'barbarian_1', 'barbarian_2', 'barbarian_3']){
  if(SPEC_ART[k]) SPEC_ART[k] = restyle(SPEC_ART[k]);
  try { if(SPEC_ART_BASE[k]) SPEC_ART_BASE[k] = restyle(SPEC_ART_BASE[k]); } catch(e){} }

/* ---------- Ruhe-Moment: tief einatmen (Brust hebt sich, Schultern steigen), schnaubend ausatmen, Axt fester packen ---------- */
IDLE.barbarian = function(h){
  const up = a3Q(h, '.b4-up'), head = a3Q(h, '.b4-head'), hand = a3Q(h, '.b4-handR'), axe = a3Q(h, '.idl-axe'); if(!up) return null;
  const D = 2600;
  a3An(up, 70, 110, [{transform:'none'}, {transform:'translateY(-1.8px) scale(1.03,1.045)', offset:.3}, {transform:'translateY(-1.8px) scale(1.03,1.045)', offset:.4}, {transform:'translateY(.4px) scale(.995,.99)', offset:.56}, {transform:'none', offset:.7}, {transform:'none'}], D);
  if(head) a3An(head, 70, 58, [{transform:'none'}, {transform:'rotate(-3deg)', offset:.3}, {transform:'rotate(-3deg)', offset:.4}, {transform:'rotate(1deg) translateY(.6px)', offset:.56}, {transform:'none', offset:.7}, {transform:'none'}], D);
  if(hand) a3An(hand, 103, 101, [{transform:'none'}, {transform:'none', offset:.64}, {transform:'scale(.86,.92)', offset:.72}, {transform:'scale(1.04)', offset:.78}, {transform:'scale(.9,.94)', offset:.84}, {transform:'none'}], D);
  if(axe) a3An(axe, 103, 101, [{transform:'none'}, {transform:'none', offset:.64}, {transform:'rotate(-5deg)', offset:.72}, {transform:'rotate(1deg)', offset:.8}, {transform:'none', offset:.9}, {transform:'none'}], D);
  /* Ausatmen: zwei kleine Atemwölkchen aus der Nase */
  a3Later(h, D * .42, () => {
    const pf = a3Add(h, [0, 1].map(i => `<ellipse cx="${72 + i * 3}" cy="47" rx="2.6" ry="1.8" fill="#f2ece6" opacity="0"/>`).join(''), 'b4-puff', '.b4-head'); if(!pf) return;
    [...pf.children].forEach((c, i) => { c.style.transformBox = 'fill-box'; c.style.transformOrigin = 'center';
      c.animate([{transform:'translate(0,0) scale(.5)', opacity:0}, {transform:`translate(${4 + i * 2}px,${2 + i}px) scale(1.2)`, opacity:.42, offset:.25}, {transform:`translate(${13 + i * 4}px,${5 + i * 2}px) scale(2.1)`, opacity:0}], {duration:1100, delay:i * 90, easing:'ease-out', fill:'both'}); });
    a3Kill(pf, 1500); });
  return 'breath'; };

/* ---------- Tod: Wut verglüht, Körper zerfällt von oben zu Asche, Axt fällt und bleibt im Boden stecken ---------- */
DEATH_STYLE.barbarian = 'a4barb';
/* Requisiten (SMIL) erst starten, wenn die CSS-Animation des Modells wirklich läuft – sonst laufen Axt/Asche dem Körper davon */
try { const _sd = syncDeath; syncDeath = function(u, el){ const prev = el.dataset.death || '', r = _sd.apply(this, arguments);
  if(el.dataset.death === 'a4barb' && prev !== 'a4barb'){ const sp = el.querySelector('.sprite'), sv = sp && sp.querySelector(':scope > svg'), P = sp ? [...sp.querySelectorAll('.deathprop > svg')] : [];
    P.forEach(s => { try { s.pauseAnimations(); s.setCurrentTime(0); } catch(e){} });
    let go = 0; const start = () => { if(go++) return; P.forEach(s => { try { s.setCurrentTime(0); s.unpauseAnimations(); } catch(e){} }); };
    if(sv) sv.addEventListener('animationstart', start, {once:true}); setTimeout(start, 600); }
  return r; }; } catch(e){}
/* Beim Tod springt das Modell von der Wutstufe aufs Grundmodell: kein Überblenden (krSwapFx), sonst liegt das alte Modell über dem Zerfall */
try { const _ks = krSwapFx; krSwapFx = function(spr, old){ const el = spr && spr.closest('.unit'), h = el && heroList().find(x => x.el === el);
  if(h && h.dead){ try { old && old.remove(); } catch(e){} return; } return _ks.apply(this, arguments); }; } catch(e){}
{ const T = {crack:.12, show:.3, drop:1.5, land:1.68, top:2.55, cool:.62, w0:1.07, w1:2.05, pile:1.75};
  const rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  const sm = a3Smil, smT = a3SmilT;
  /* Axt aus dem Modell übernehmen (ohne Blutstropfen), in Figur-Koordinaten */
  const base = SPEC_ART_BASE.barbarian || SPEC_ART.barbarian, r = grab(base, '<g class="idl-axe">');
  let axe = r ? base.slice(r[0], r[1]) : '';
  axe = axe.replace(/<path d="M0 -3 Q2\.5 1 0 3 Q-2\.5 1 0 -3Z"[\s\S]*?<\/path>/g, '').replace('<g class="idl-axe">', '<g>').replace('<g transform="translate(118 24) rotate(12) scale(.7)">', '<g transform="scale(.7)">')
           .replace(/id="bxSheen"/, 'id="b4dSheen"').replace(/url\(#bxSheen\)/, 'url(#b4dSheen)');
  const LG = 160;                                         // Bodenlinie (Figur)
  /* Axt: ab T.show statt der Modell-Axt sichtbar (noch in der Hand), bei T.drop rutscht sie ab, der Dorn fährt in den Boden, kurzes Nachwippen */
  const L0 = 126.6, PX = 91.7, PY = 147.8, fall = T.land - T.drop, dW = fall + .6, kt = (a, d) => a.map(x => (x / d).toFixed(3)).join(';');
  /* Umkippen (T.top → T.hit): die Axt kippt nach vorn rechts zum Betrachter und bleibt flach liegen. 3D-Drehung, projiziert (Tiefe k),
     zerlegt in rotate(α) scale(s1 s2) rotate(β) für SMIL; Dorn zieht sich dabei aus dem Boden (Drehpunkt wandert nach hinten). */
  const K = .3, PHI = 50 * Math.PI / 180, d12 = 12 * Math.PI / 180, HF = [108, 168];
  const v3 = (x, y, z) => [x, y, z], dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2], crs = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const nrm = u => { const l = Math.hypot(...u); return u.map(x => x / l); }, P = v => [v[0], -v[1] + v[2] * K];
  const rod = (v, ax, th) => { const c = Math.cos(th), s2 = Math.sin(th), d = dot(ax, v), cr = crs(ax, v); return [0, 1, 2].map(i => v[i] * c + cr[i] * s2 + ax[i] * d * (1 - c)); };
  /* Start: aufrecht (12°). Ende: liegt flach, Stiel schräg nach vorn rechts, Klingen flach auf dem Boden (Klingenachse in die Tiefe) */
  const hd0 = v3(Math.sin(d12), Math.cos(d12), 0), bl0 = v3(Math.cos(d12), -Math.sin(d12), 0), hd1 = v3(Math.cos(PHI), 0, Math.sin(PHI)), bl1 = v3(Math.sin(PHI), 0, -Math.cos(PHI));
  const M0 = [bl0, hd0, crs(bl0, hd0)], M1 = [bl1, hd1, crs(bl1, hd1)];            // Zeilen = Achsen
  const Rm = [0, 1, 2].map(i => [0, 1, 2].map(j => M1[0][i] * M0[0][j] + M1[1][i] * M0[1][j] + M1[2][i] * M0[2][j]));   // R = M1ᵀ·M0
  const TH = Math.acos(Math.max(-1, Math.min(1, (Rm[0][0] + Rm[1][1] + Rm[2][2] - 1) / 2))), AX3 = nrm([Rm[2][1] - Rm[1][2], Rm[0][2] - Rm[2][0], Rm[1][0] - Rm[0][1]]);
  const PE = [PX - 2.5, PY + 11.7], ph1 = P(hd1), PF = [HF[0] - L0 * ph1[0], HF[1] - L0 * ph1[1]];
  const dec = (A, prev) => {   // A = [[a,b],[c,d]] → α, s1, s2, β (Zweig nahe am Vorgänger)
    const [[a, b], [c, d]] = A, E = (a + d) / 2, F = (a - d) / 2, G = (c + b) / 2, H = (c - b) / 2, Q = Math.hypot(E, H), R2 = Math.hypot(F, G);
    const a1 = Math.atan2(G, F), a2 = Math.atan2(H, E); let al = (a2 + a1) / 2 * 180 / Math.PI, be = (a2 - a1) / 2 * 180 / Math.PI, s1 = Q + R2, s2 = Q - R2;
    if(prev){ let best = null; for(const k of [-2, -1, 0, 1, 2]) for(const m of [-1, 0, 1]){ const A2 = al + k * 180, B2 = be + k * 180 + m * 360, cost = Math.abs(A2 - prev[0]) + Math.abs(B2 - prev[3]);
        if(!best || cost < best[0]) best = [cost, A2, B2]; } al = best[1]; be = best[2]; }
    return [al, s1, s2, be]; };
  const ease = u => u * u, NS = 9, keys = [];
  for(let i = 0; i <= NS; i++){ const u = i / NS, th = TH * ease(u), hd = rod(hd0, AX3, th), bl = rod(bl0, AX3, th), cx = P(bl), cy = P(hd).map(x => -x);
    const A = [[cx[0], cy[0]], [cx[1], cy[1]]], ph = P(hd), w = ease(u), H0 = [PE[0] + L0 * P(hd0)[0], PE[1] + L0 * P(hd0)[1]];
    const head = [a3Lerp(H0[0], HF[0], w), a3Lerp(H0[1], HF[1], w)];          // Kopf fällt auf geradem Weg, Drehpunkt folgt
    keys.push({t:u, T:[head[0] - L0 * ph[0], head[1] - L0 * ph[1]], d:dec(A, keys.length ? keys[keys.length - 1].d : [12, 1, 1, 0])}); }
  const tp = .45, tb = .3, dTp = tp + tb, kts = keys.map(k => (k.t * tp / dTp).toFixed(3)).concat([(tp + .1) / dTp, (tp + .2) / dTp, 1].map(x => x.toFixed(3))).join(';');
  const last = keys[keys.length - 1], bob = (f, j) => keys.map(f).concat([f(last, 1), f(last, 2), f(last, 0)]).join(';');
  const f1 = x => x.toFixed(2);
  const vT = bob((k, j) => `${f1(k.T[0])} ${f1(k.T[1] - (j === 1 ? 3 : 0))}`), vA = bob((k, j) => f1(k.d[0] + (j === 1 ? -2 : j === 2 ? .6 : 0))), vS = bob(k => `${f1(k.d[1])} ${f1(k.d[2])}`), vB = bob(k => f1(k.d[3]));
  const axeFall = `<g clip-path="url(#b4dGnd)"><g opacity="0">${sm('opacity', '0;1', .01, T.show)}<g transform="translate(${PX} ${PY})">` +
    smT('translate', `${PX} ${PY};${PE[0]} ${PE[1]}`, fall, T.drop, ' calcMode="spline" keyTimes="0;1" keySplines=".55 0 1 .6"') + smT('translate', vT, dTp, T.top, ` keyTimes="${kts}"`) +
    `<g transform="rotate(12)">${smT('rotate', '12;12;16;10.5;13.2;12', dW, T.drop, ` keyTimes="${kt([0, fall, fall + .12, fall + .28, fall + .44, dW], dW)}"`)}${smT('rotate', vA, dTp, T.top, ` keyTimes="${kts}"`)}` +
    `<g>${smT('scale', vS, dTp, T.top, ` keyTimes="${kts}"`)}<g>${smT('rotate', vB, dTp, T.top, ` keyTimes="${kts}"`)}<g transform="translate(0 -${L0})">${axe}</g></g></g></g></g></g></g>`;
  /* Aufprall beim Umfallen: Staub entlang der liegenden Axt */
  const thit = T.top + tp, dust2 = [[.15, 0], [.4, .04], [.65, .02], [.9, .06]].map(([q, b], i) => { const x = a3Lerp(PF[0], HF[0], q) + (i % 2 ? 6 : -4), y = a3Lerp(PF[1], HF[1], q) + 3;
    return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="3" ry="1.8" fill="#8a7a68" opacity="0">${sm('opacity', '0;.45;0', .7, thit + b)}${sm('rx', `3;${8 + i}`, .7, thit + b)}${sm('cy', `${f1(y)};${f1(y - 5)}`, .7, thit + b)}</ellipse>`; }).join('');
  /* Erdriss + Erdbrocken + Staub beim Einschlag */
  const lx = 89;
  const mound = `<g transform="translate(${lx} ${LG})"><g transform="scale(0)">${smT('scale', '0 0;1.15 1.2;1 1', .22, T.land)}<path d="M-17 1.5 Q-12 -3.4 -6 -2.6 Q0 -5 6 -2.6 Q12 -3.6 17 1.5 Q0 4 -17 1.5Z" fill="#4a3424" stroke="#1a100a" stroke-width="1.3"/><path d="M-9 -1.4 Q0 -3.4 9 -1.4" stroke="#7a5c40" stroke-width="1" fill="none" opacity=".6"/></g></g>`;
  const clods = [[-1, .9], [1, 1], [-.5, 1.4], [.6, 1.3], [-1.4, .7], [1.3, .75]].map(([sx, k], i) => `<rect x="-1.6" y="-1.6" width="${2.6 + (i % 3) * .6}" height="${2.4 + (i % 2) * .6}" rx=".6" fill="${i % 2 ? '#5a4030' : '#3e2c1e'}" stroke="#140c06" stroke-width=".6" opacity="0">` +
    sm('opacity', '0;1;1;0', .62, T.land, ' keyTimes="0;.05;.75;1"') + smT('translate', `${lx} ${LG - 2};${(lx + sx * 9 * k).toFixed(1)} ${(LG - 13 * k).toFixed(1)};${(lx + sx * 15 * k).toFixed(1)} ${LG + 1}`, .5, T.land, ' calcMode="spline" keyTimes="0;.45;1" keySplines=".2 .6 .5 1;.5 0 1 1"') + `</rect>`).join('');
  const dust = [[-1, 0], [1, .05], [-.4, .1], [.5, .12], [0, .03]].map(([sx, b], i) => `<ellipse cx="${lx + sx * 6}" cy="${LG - 2}" rx="3" ry="2" fill="#8a7a68" opacity="0">${sm('opacity', '0;.5;0', .8, T.land + b)}${sm('rx', `3;${9 + i}`, .8, T.land + b)}${sm('ry', `2;${5 + i % 2}`, .8, T.land + b)}${sm('cx', `${lx + sx * 6};${lx + sx * 20}`, .8, T.land + b)}${sm('cy', `${LG - 2};${LG - 7 - i}`, .8, T.land + b)}</ellipse>`).join('');
  /* Glutrisse (Wut verglüht), verschwinden bevor die Asche-Kante sie erreicht */
  const cracks = ['M64 66 L68 74 L65 80 L70 88', 'M78 64 L75 71 L80 78', 'M58 92 L63 97 L61 103', 'M84 90 L80 96 L83 102', 'M31 80 L35 86 L32 93', 'M109 76 L105 83 L108 90',
    'M62 27 L66 32 L64 37', 'M77 46 L74 50 L76 54', 'M56 118 L60 124 L58 131', 'M80 116 L83 122 L80 128'];
  const crackG = `<g opacity="0" style="filter:drop-shadow(0 0 1.6px #ff5a14)">${sm('opacity', '0;1;.75;1;0', T.w0 - .02 - T.crack, T.crack, ' keyTimes="0;.25;.5;.7;1"')}` +
    cracks.map(d => `<path d="${d}" stroke="#ff6a1a" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#ffd28a" stroke-width=".8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('') + '</g>';
  /* Asche-Flocken + Glut an der Zerfallskante (Kante läuft von oben nach unten) */
  const yTop = 14, yBot = 158, span = (y) => y < 58 ? [54, 86] : y < 108 ? [30, 110] : y < 138 ? [46, 96] : [50, 92];
  const flakes = [...Array(72)].map((_, i) => { const y = yTop + rnd(i, 1) * (yBot - yTop), [x0, x1] = span(y), x = x0 + rnd(i, 2) * (x1 - x0);
    const b = (T.w0 + (y - yTop) / (yBot - yTop) * (T.w1 - T.w0) - .04).toFixed(2), d = (1 + rnd(i, 3) * .7).toFixed(2), s = (1.7 + rnd(i, 4) * 1.8).toFixed(1);
    const dx = (-8 + rnd(i, 5) * 22).toFixed(1), dy = (-(16 + rnd(i, 6) * 26)).toFixed(1), rot = Math.round(rnd(i, 7) * 360), ember = i % 2 === 0;
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><rect x="${-s / 2}" y="${-s / 2}" width="${s}" height="${(s * .7).toFixed(1)}" rx=".4" transform="rotate(${rot})" fill="${ember ? '#ff8a2a' : '#6a625c'}" opacity="0">` +
      sm('opacity', '0;1;.85;0', d, b, ' keyTimes="0;.08;.6;1"') + (ember ? sm('fill', '#ffb04a;#ff5a14;#5a524c', d * .5, b) : '') +
      smT('translate', `0 0;${dx} ${dy}`, d, b, ' additive="sum" calcMode="spline" keyTimes="0;1" keySplines=".2 .7 .4 1"') + `</rect></g>`; }).join('');
  /* Aschehaufen mit verglimmender Glut */
  const pile = `<g transform="translate(66 ${LG})"><g transform="scale(0 0)">${smT('scale', '0 0;1 1', .7, T.pile, ' calcMode="spline" keyTimes="0;1" keySplines=".3 .6 .4 1"')}` +
    `<path d="M-24 1.5 Q-20 -4 -13 -4.5 Q-9 -9 -2 -8.4 Q4 -11 9 -7 Q15 -7.6 19 -3 Q24 -1.6 25 1.5 Q0 5 -24 1.5Z" fill="#5c5450" stroke="#1c1816" stroke-width="1.3"/>` +
    `<path d="M-15 -3 Q-8 -6.4 -1 -6 M3 -7.6 Q9 -6 14 -4" stroke="#8a827c" stroke-width="1" fill="none" opacity=".7"/>` +
    [[-9, -4, 0], [4, -6.5, .25], [13, -3, .5], [-17, -1.2, .7]].map(([x, y, b]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="#ff7a2a" opacity="0" style="filter:drop-shadow(0 0 1.2px #ff5a14)">${sm('opacity', '0;1;.4;.9;.3;0', 1.6 + b, T.pile + .3 + b)}</circle>`).join('') +
    `</g></g>`;
  const smoke = [0, 1, 2].map(i => `<ellipse cx="${62 + i * 8}" cy="${LG - 6}" rx="3" ry="2.4" fill="#7a726c" opacity="0">${sm('opacity', '0;.35;0', 1.6, T.pile + .5 + i * .35)}${sm('cy', `${LG - 6};${LG - 36}`, 1.6, T.pile + .5 + i * .35)}${sm('rx', '3;8', 1.6, T.pile + .5 + i * .35)}</ellipse>`).join('');
  const W = (s) => `<g transform="translate(2 8)">${s}</g>`;   // Figur- → Requisiten-Koordinaten (Barbar-ViewBox -6 -8 158 180)
  DEATH_PROPS.a4barb = {
    b:W(`<ellipse cx="72" cy="164" rx="40" ry="6" fill="#000" opacity=".35">${sm('rx', '40;30', .8, 1.6)}</ellipse>`),
    f:W(`<defs><clipPath id="b4dGnd"><rect x="-60" y="-80" width="300" height="${LG + 80 + 1.5}">${sm('height', `${LG + 81.5};${LG + 200}`, .25, T.top)}</rect></clipPath></defs>${crackG}${axeFall}${mound}${pile}${flakes}${clods}${dust}${dust2}${smoke}`) };
}
})();
