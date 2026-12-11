/* ===== 10.12. Endboss Paket 1 + 2 (Entwurf: tools/endboss_entwurf.md, Abschnitt 1.1, 1.2, 12) =====
   Paket 1: Abstimmung nach jedem Biom-Boss als Event-Bildschirm (Szenenbild je Biom, 2 bebilderte Optionskarten, Auswahl-Animation,
            Stimm-Marker). Regel unveraendert: der Run endet nur, wenn ALLE "End the Run" waehlen (Aktion 'deeper', S.deeperVote).
   Paket 2: Run-Zustand S.fin (Endboss-Phase), Abstimmung nach Raum 40 "The Abyss Is Not Done" (eigene Szene), Zweig in victory():
            Leave = Sieg wie bisher, Descend = Sanctum of the Last Hope (PLATZHALTER) -> Endboss-Kampf (PLATZHALTER: Stellvertreter-Boss),
            Niederlage dort = Run verloren (S.fin.st 'lost', Lb: won=false -> kein Win-/Clear-Bonus, Raumpunkte bleiben).
   Schalter FIN_ON: seit 0.8 AN im Build. AUS nur zum Testen: localStorage 'abyssFin' = '0' (dann endet Raum 40 wie frueher mit Sieg).
   Zustand S.fin = {st:'sanctum'|'boss'|'won'|'lost'|'left', ready:{slot:true}} (wird mit S gespeichert; Phase 'finsanctum').
   Haken (c30.py): Aktion 'deeper' (Animation + Zweig), neue Aktion 'finready', victory(): Raum-40-Boss ohne runWon solange finOpen(). */
let FIN_ON = (() => { try { return localStorage.getItem('abyssFin') !== '0'; } catch(e){ return true; } })();   // ab 0.8 (11.12.) AN; Abschalten nur zum Testen: localStorage 'abyssFin' = '0'

const finRoom = () => FIN_ON && (S.room || 0) >= ROOMS_PER_RUN;                 // Abstimmung nach Raum 40 aktiv?
const finOpen = () => finRoom() && !S.fin;                                      // Raum-40-Boss gerade besiegt, Abstimmung steht noch aus
const bvLock = {fx:false};

/* ---------------------------------------------------------------- Texte */
const BV_TXT = {
  forest:{p:["The forest falls silent. Morrgan's last shape dissolves into leaves, and the vines finally loosen their grip.", "Between the roots, a stair of old stone winds downward. The air rising from it is cold."]},
  night:{p:["The Hollow King's crown rolls across the floor and goes dark. For the first time, the moon above the crypt seems to flicker.", "Behind the throne, a sealed door has cracked open. Something below is breathing."]},
  mountain:{p:["The Aegis Colossus kneels and does not rise again. Its crystal eye fades to grey.", "Where its shield struck the ground, the mountain has split. A path leads down into the rock."]},
  desert:{p:["The sun disc cracks and sinks into the sand. Dusk settles over the dunes in a single breath.", "The sand drains away into a funnel, revealing a buried stair."]},
  citadel:{p:["The Clockwork King's machine grinds to a halt, and every gear in the city stops with it.", "A maintenance hatch hangs open. Brass ladders lead into the dark beneath the city."]},
  fin:{title:'The Abyss Is Not Done', kick:'The Last Door', p:["The last guardian falls, and for a moment the dark is perfectly quiet. Then the floor breathes. Far below, something vast turns its attention toward you.", "A narrow ledge leads to a small, lit sanctum at the edge of the deep. Beyond it there is only darkness, and whatever has been watching you all along."]}
};
const bvKey = () => finRoom() ? 'fin' : (BV_TXT[S.biome] ? S.biome : 'forest');
const bvOpts = fin => fin
  ? [{id:'end', name:'Leave the Abyss', icon:'bvLeave', lines:['End the run as a victory.']},
     {id:'go', name:'Descend Further', icon:'bvDesc', lines:['Rest at Sanctum of the Last Hope, then face what waits below. Falling there means losing the run.']}]
  : [{id:'go', name:'Go Deeper', icon:'bvGo', lines:['Descend into the next biome.']},
     {id:'end', name:'End the Run', icon:'bvEnd', lines:['Leave the abyss with your victory.']}];

/* ---------------------------------------------------------------- Optionsbilder (64x64, freigestellt, dunkle Kontur, Stil wie EVI der Events) */
const BVIC = (() => {
  const O = '#140a1a';
  const G = (id, st, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${st.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
  const RG = (id, st, cx = .5, cy = .5, r = .5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${st.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
  const P = (d, f, w = 2.2, x = '') => `<path d="${d}" fill="${f}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${x}/>`;
  const L = (d, c, w = 2, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
  const hl = d => `<path d="${d}" stroke="#fff" stroke-width="1.1" fill="none" opacity=".22" stroke-linecap="round"/>`;
  const s64 = (defs, b) => `<svg viewBox="0 0 64 64" width="64" height="64"><defs>${defs}</defs>${b}</svg>`;
  const o = {};
  /* Go Deeper: Torbogen im Fels, Stufen fuehren hinab in violettes Licht */
  o.bvGo = s64(G('bvgR', [[0, '#8a7ca8'], [1, '#3e3458']]) + G('bvgS', [[0, '#c8c0dc'], [1, '#7a7096']]) + RG('bvgL', [[0, '#e0c8ff'], [.45, '#8a5ad8'], [1, '#2a1048']], .5, .85, .7),
    P('M6 58 V26 Q6 6 32 6 Q58 6 58 26 V58Z', 'url(#bvgR)', 2.4)
    + P('M14 58 V28 Q14 14 32 14 Q50 14 50 28 V58Z', 'url(#bvgL)', 2)
    + P('M14 58 L22 50 H42 L50 58Z', 'url(#bvgS)', 1.8) + P('M22 50 L26 44 H38 L42 50Z', '#a89ec0', 1.6) + P('M26 44 L28.5 39 H35.5 L38 44Z', '#7a6e98', 1.4) + P('M28.5 39 L30 35.5 H34 L35.5 39Z', '#5a4e7a', 1.2)
    + L('M10 24 Q12 12 24 9', '#fff', 1.1, ' opacity=".2"') + L('M20 52 H44', '#fff', 1, ' opacity=".25"')
    + `<circle cx="32" cy="31" r="1.4" fill="#fff" opacity=".7"/><circle cx="27" cy="25" r=".9" fill="#fff" opacity=".5"/><circle cx="37" cy="23" r="1" fill="#fff" opacity=".5"/>`);
  /* End the Run: Siegesbanner auf dem Felsen vor der aufgehenden Sonne */
  o.bvEnd = s64(RG('bveSun', [[0, '#fff8d8'], [.6, '#ffd870'], [1, '#ffb040']]) + G('bveRock', [[0, '#9a8aa8'], [1, '#4a3e5a']]) + G('bveFlag', [[0, '#ff6a5a'], [1, '#b02a3a']], 1, 0) + G('bveGold', [[0, '#ffe9a0'], [1, '#c88a24']]),
    `<circle cx="38" cy="34" r="20" fill="#ffcf5a" opacity=".18"/>` + P('M22 40 A17 17 0 0 1 56 40Z', 'url(#bveSun)', 2.2)
    + L('M14 26 L10 22 M39 16 V11 M54 22 L58 18', '#ffcf5a', 2.2)
    + P('M4 58 L14 42 L24 46 L34 36 L46 44 L60 40 V58Z', 'url(#bveRock)', 2.4) + hl('M16 45 L23 48 M35 39 L44 45')
    + P('M25 43 V9', 'none', 3.4) + L('M25 43 V9', '#e8c070', 1.6) + `<circle cx="25" cy="8" r="2.6" fill="url(#bveGold)" stroke="${O}" stroke-width="1.6"/>`
    + P('M26 11 Q35 8 44 12 Q40 16 44 21 Q35 17 26 21Z', 'url(#bveFlag)', 2) + P('M31 13.6 L32.4 16.2 L35.2 16.4 L33 18 L33.8 20.6 L31 19 L28.6 20.6 L29.2 18 L27.4 16.4 L30 16.2Z', '#ffe27a', .9)
    + hl('M28 12.6 Q34 10.4 40 12.6'));
  /* Leave the Abyss: Leiter aus der Tiefe in eine helle Oeffnung mit Tageslicht */
  o.bvLeave = s64(G('bvlSky', [[0, '#fffbe0'], [.6, '#ffe08a'], [1, '#ffb85a']]) + G('bvlRock', [[0, '#5a4a72'], [1, '#22163a']]) + G('bvlWood', [[0, '#e0aa66'], [1, '#8a5428']], 1, 0) + G('bvlRay', [[0, '#fff6c8', .75], [1, '#fff6c8', 0]]),
    P('M2 62 V20 Q8 6 32 4 Q56 6 62 20 V62Z', 'url(#bvlRock)', 2.4)
    + P('M14 22 Q20 8 32 8 Q44 8 50 22 Q44 28 32 28 Q20 28 14 22Z', 'url(#bvlSky)', 2.2)
    + `<path d="M17 22 L8 62 H56 L47 22Z" fill="url(#bvlRay)" opacity=".55"/>`
    + L('M24 60 L27 14 M40 60 L37 14', O, 4.6) + L('M24 60 L27 14 M40 60 L37 14', 'url(#bvlWood)', 2.6)
    + [20, 29, 38, 47, 56].map(y => { const k = (60 - y) / 46 * 3; return L(`M${(24 + k).toFixed(1)} ${y} H${(40 - k).toFixed(1)}`, O, 4) + L(`M${(24 + k).toFixed(1)} ${y} H${(40 - k).toFixed(1)}`, '#d89a58', 2.2); }).join('')
    + `<circle cx="32" cy="16" r="3" fill="#fff" opacity=".7"/>` + hl('M8 22 Q12 12 22 9'));
  /* Descend Further: Sanctum-Laterne am Abgrund, darunter oeffnet sich in der Tiefe ein goldenes Auge */
  o.bvDesc = s64(RG('bvdDeep', [[0, '#3a1a5a'], [1, '#0a0412']], .5, .7, .7) + RG('bvdIris', [[0, '#fff2b0'], [.55, '#ffc23a'], [1, '#b06a10']]) + G('bvdRock', [[0, '#8a7aa8'], [1, '#3a2e52']]) + RG('bvdGlow', [[0, '#ffe9a8', .9], [1, '#ffcf5a', 0]]) + G('bvdLamp', [[0, '#fff0a8'], [1, '#e0962a']]),
    P('M4 30 Q32 20 60 30 Q62 52 48 60 Q32 64 16 60 Q2 52 4 30Z', 'url(#bvdDeep)', 2.2)
    + `<g opacity=".95">${P('M14 50 Q32 36 50 50 Q32 60 14 50Z', '#1a0a26', 2)}<ellipse cx="32" cy="49.6" rx="7.4" ry="6.2" fill="url(#bvdIris)"/><path d="M32 44 Q33.6 49.6 32 55.2 Q30.4 49.6 32 44Z" fill="${O}"/>${L('M16 49 Q32 39 48 49', '#ffcf5a', 1, ' opacity=".55"')}</g>`
    + P('M2 32 L2 20 Q10 16 22 18 L28 24 L26 32 Q14 36 2 32Z', 'url(#bvdRock)', 2.2) + hl('M5 21 Q12 19 20 20')
    + `<circle cx="17" cy="11" r="12" fill="url(#bvdGlow)" opacity=".8"/>`
    + L('M17 18 V4 M10 4 H24', O, 2.6) + L('M10 4 H24', '#8a6a3a', 1.2)
    + P('M12 8 H22 L21 17 Q17 20 13 17Z', 'url(#bvdLamp)', 1.8) + P('M11 8 H23 L21 5.6 H13Z', '#6a4a2a', 1.4) + `<circle cx="17" cy="12.4" r="2.2" fill="#fff" opacity=".85"/>`
    + `<circle cx="40" cy="26" r=".9" fill="#ffe9a8" opacity=".5"/><circle cx="52" cy="34" r=".8" fill="#ffe9a8" opacity=".4"/>`);
  return o;
})();
Object.assign(EVI, BVIC);

/* ---------------------------------------------------------------- Szenenbilder (1280x720). Mitte oben liegt die UI: Motive links, rechts und im unteren Band.
   Besiegter Boss = echtes Gegnerbild (SVG[key]), gedaempft/entsaettigt; dazu der Abstieg ("Go Deeper"). */
const BVBG = (() => {
  const K = '#0e0414';
  const st = s => s.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('');
  const lin = (id, s, x2 = 0, y2 = 1, x1 = 0, y1 = 0) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${st(s)}</linearGradient>`;
  const rad = (id, s, cx = .5, cy = .5, r = .5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${st(s)}</radialGradient>`;
  const f0 = v => (+v).toFixed(0), f1 = v => (+v).toFixed(1);
  const boss = (k, x, y, s, a = '') => { let v = ''; try { v = SVG[k] || ''; } catch(e){} return `<g transform="translate(${x} ${y}) scale(${s})"${a}>${v}</g>`; };
  /* Laubwolke: erst alle Kreise mit Kontur, dann Fuellung drueber -> eine geschlossene Silhouette */
  const crown = (R, cx, cy, w, h, n, fill, hi, sw = 6) => { const c = []; for(let i = 0; i < n; i++) c.push([cx + (R() - .5) * w, cy + (R() - .5) * h, 40 + R() * 46]);
    return c.map(q => `<circle cx="${f0(q[0])}" cy="${f0(q[1])}" r="${f0(q[2])}" fill="${fill}" stroke="${K}" stroke-width="${sw}"/>`).join('') + c.map(q => `<circle cx="${f0(q[0])}" cy="${f0(q[1])}" r="${f0(q[2])}" fill="${fill}"/>`).join('')
      + c.filter((_, i) => i % 3 === 0).map(q => `<path d="M${f0(q[0] - q[2] * .5)} ${f0(q[1] - q[2] * .35)} Q${f0(q[0])} ${f0(q[1] - q[2] * .8)} ${f0(q[0] + q[2] * .45)} ${f0(q[1] - q[2] * .45)}" stroke="${hi}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".45"/>`).join(''); };
  const rays = (x, y, list, id) => list.map(([a, sp, len, op]) => { const r = a * Math.PI / 180, s = sp * Math.PI / 180;
    return `<path d="M${x} ${y} L${f0(x + Math.cos(r - s) * len)} ${f0(y + Math.sin(r - s) * len)} L${f0(x + Math.cos(r + s) * len)} ${f0(y + Math.sin(r + s) * len)}Z" fill="url(#${id})" opacity="${op}"/>`; }).join('');
  const leaves = (R, n, x0, x1, y0, y1, cols) => { let s = ''; for(let i = 0; i < n; i++){ const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), r = R() * 360, sc = .7 + R() * .9;
    s += `<path class="ev-mote" d="M0 -7 Q6 -2 0 8 Q-6 -2 0 -7Z" transform="translate(${f0(x)} ${f0(y)}) rotate(${f0(r)}) scale(${f1(sc)})" fill="${cols[i % cols.length]}" stroke="${K}" stroke-width="1.4" style="animation-delay:-${f1(R() * 9)}s;opacity:${f1(.55 + R() * .4)}"/>`; } return s; };
  const grass = (R, x0, x1, y, h, col, n) => { let d = ''; for(let i = 0; i < n; i++){ const x = x0 + (x1 - x0) * i / n + R() * 10, hh = h * (.5 + R() * .7), b = (R() - .5) * 18;
    d += `M${f0(x - 5)} ${y} Q${f0(x + b * .4)} ${f0(y - hh * .6)} ${f0(x + b)} ${f0(y - hh)} Q${f0(x + 2 + b * .3)} ${f0(y - hh * .5)} ${f0(x + 5)} ${y}Z`; } return `<path d="${d}" fill="${col}" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/>`; };
  /* Treppe in die Tiefe (Perspektive): nahe Stufe unten breit und hell, jede weitere schmaler, hoeher, dunkler */
  const stair = (cx, y, w, n, cTop, cDark, h = 22, k = .8) => { let s = '', ww = w, yy = y, hh = h;
    const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
    const parts = []; for(let i = 0; i < n; i++){ parts.push([ww, yy, hh, mix(cTop, cDark, i / n)]); yy -= hh * .95; ww *= k; hh *= k; }
    for(let i = n - 1; i >= 0; i--){ const [a, b, c, col] = parts[i], d = c * .45;
      s += `<path d="M${f0(cx - a / 2)} ${f0(b)} L${f0(cx - a / 2 * .96)} ${f0(b - c)} H${f0(cx + a / 2 * .96)} L${f0(cx + a / 2)} ${f0(b)}Z" fill="${col}" stroke="${K}" stroke-width="${f1(Math.max(1.6, 3.4 * a / w))}" stroke-linejoin="round"/>`
        + `<path d="M${f0(cx - a / 2)} ${f0(b)} H${f0(cx + a / 2)} V${f0(b + d)} H${f0(cx - a / 2)}Z" fill="${mix(col, '#000000', .45)}" stroke="${K}" stroke-width="${f1(Math.max(1.4, 3 * a / w))}" stroke-linejoin="round"/>`
        + (i < 3 ? `<path d="M${f0(cx - a / 2 * .9)} ${f0(b - c * .78)} H${f0(cx - a / 2 * .3)}" stroke="#fff" stroke-width="2" opacity=".14" stroke-linecap="round"/>` : ''); }
    return s; };
  const breath = (cx, cy, rx, ry, col, op, n = 3) => '<defs>' + rad('bvBr' + col.slice(1), [[0, col, 1], [1, col, 0]]) + '</defs>' + Array.from({length:n}, (_, i) => `<ellipse class="bv-breath" cx="${cx}" cy="${f0(cy - i * ry * 1.4)}" rx="${f0(rx * (1 + i * .4))}" ry="${f0(ry * (1.4 + i * .3))}" fill="url(#bvBr${col.slice(1)})" opacity="${f1(op * 2.2 * (1 - i * .25))}" style="animation-delay:-${f1(i * 1.7)}s"/>`).join('');
  const art = (fn, st, key) => { try { if(typeof EBA_ART !== 'undefined' && EBA_ART[fn]) return EBA_ART[fn](st); } catch(e){} try { return SVG[key] || ''; } catch(e){ return ''; } };
  const fern = (x, y, s, flip, col) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${[[-70, 130], [-45, 150], [-20, 160], [8, 150], [30, 120]].map(([a, l]) => { const r = a * Math.PI / 180, ex = Math.sin(r) * l, ey = -Math.cos(r) * l;
      return `<path d="M0 0 Q${f0(ex * .3)} ${f0(ey * .7)} ${f0(ex)} ${f0(ey)} Q${f0(ex * .55 + 14)} ${f0(ey * .5)} 0 0Z" fill="${col}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`; }).join('')}</g>`;
  const DES = (id, s, b = 1) => `<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%"><feColorMatrix type="saturate" values="${s}"/><feComponentTransfer><feFuncR type="linear" slope="${b}"/><feFuncG type="linear" slope="${b}"/><feFuncB type="linear" slope="${b}"/></feComponentTransfer></filter>`;
  const o = {};

  /* ===== Wald: Morrgan zerfaellt zu Laub, zwischen den Wurzeln des Uralt-Baums fuehrt eine Treppe hinab ===== */
  o.forest = () => { const R = evRand(911);
    let far = '', mid = '';
    for(let i = 0; i < 16; i++){ const x = i * 86 + R() * 40, h = 150 + R() * 110; far += `<path d="M${f0(x)} 500 L${f0(x - 34)} 500 L${f0(x - 6)} ${f0(500 - h * .55)} L${f0(x - 24)} ${f0(500 - h * .55)} L${f0(x)} ${f0(500 - h)} L${f0(x + 24)} ${f0(500 - h * .55)} L${f0(x + 6)} ${f0(500 - h * .55)} L${f0(x + 34)} 500Z" fill="#2f6a4a" opacity=".55"/>`; }
    for(let i = 0; i < 11; i++){ const x = 40 + i * 120 + R() * 50, h = 220 + R() * 140; mid += `<path d="M${f0(x)} 530 L${f0(x - 48)} 530 L${f0(x - 10)} ${f0(530 - h * .5)} L${f0(x - 36)} ${f0(530 - h * .5)} L${f0(x)} ${f0(530 - h)} L${f0(x + 36)} ${f0(530 - h * .5)} L${f0(x + 10)} ${f0(530 - h * .5)} L${f0(x + 48)} 530Z" fill="#1c4a34" stroke="#0c2418" stroke-width="3" stroke-linejoin="round"/>`; }
    const defs = lin('bfS', [[0, '#071a16'], [.45, '#16402e'], [.8, '#4c8a52'], [1, '#9ad47a']])
      + rad('bfSun', [[0, '#fff4c0', .9], [.35, '#e8f0a0', .35], [1, '#c8e070', 0]])
      + lin('bfRay', [[0, '#fff8d0', .55], [1, '#fff8d0', 0]], 1, 1)
      + lin('bfBark', [[0, '#3a2414'], [.5, '#5a3a20'], [1, '#2a180c']], 1, 0)
      + lin('bfGround', [[0, '#3a7a3a'], [1, '#1c4422']])
      + rad('bfHole', [[0, '#3a8ab8'], [.35, '#0e2a3e'], [1, '#03070c']], .5, .55, .6)
      + lin('bfMist', [[0, '#9ad0ff', 0], [.6, '#9ad0ff', .22], [1, '#9ad0ff', 0]])
      + lin('bfFade', [[0, '#fff'], [.45, '#fff'], [1, '#fff', .05]], 1, 0) + `<mask id="bfMask" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#bfFade)"/></mask>`
      + lin('bfFloor', [[0, '#a8ec7a', 0], [1, '#3a6a2a', .5]]);
    return ev2Svg(defs, `<rect width="1280" height="720" fill="url(#bfS)"/>
      <ellipse cx="330" cy="250" rx="520" ry="340" fill="url(#bfSun)"/>
      ${far}<ellipse cx="640" cy="500" rx="900" ry="60" fill="#9ad47a" opacity=".18"/>${mid}
      ${rays(300, -40, [[58, 4, 900, .22], [68, 3, 900, .16], [78, 5, 950, .2], [92, 3, 900, .12], [50, 2.5, 900, .12]], 'bfRay')}
      <path d="M0 540 Q200 500 420 520 Q700 548 900 516 Q1100 492 1280 520 V720 H0Z" fill="url(#bfGround)" stroke="${K}" stroke-width="4"/>
      <!-- Uralt-Baum rechts: Stamm mit Hoehle zwischen den Wurzeln, Treppe hinab -->
      <path d="M760 720 Q800 640 880 600 Q960 560 990 470 Q1010 300 1000 0 H1280 V720Z" fill="url(#bfBark)" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M1060 0 Q1074 200 1050 420 M1150 0 Q1140 260 1160 480 M1230 60 Q1220 300 1240 560" stroke="#2a180c" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>
      <path d="M1022 40 Q1030 240 1016 420" stroke="#8a6040" stroke-width="4" fill="none" opacity=".35" stroke-linecap="round"/>
      <path d="M900 720 V640 Q900 540 1010 530 Q1120 540 1120 640 V720Z" fill="url(#bfHole)" stroke="${K}" stroke-width="7"/>
      ${stair(1010, 716, 200, 7, '#a8b8bc', '#0a1a22', 28, .78)}
      ${breath(1010, 600, 70, 26, '#bfe4ff', .14)}
      <path d="M880 720 Q890 620 940 570 Q980 540 1010 538 Q960 560 930 620 Q916 670 924 720Z" fill="url(#bfBark)" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M1140 720 Q1136 620 1090 570 Q1060 544 1010 538 Q1074 534 1120 566 Q1180 620 1190 720Z" fill="url(#bfBark)" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M830 700 Q870 640 920 600 M1150 620 Q1190 660 1230 720" stroke="#8a6040" stroke-width="4" fill="none" opacity=".35" stroke-linecap="round"/>
      <path d="M900 640 Q900 540 1010 530 Q1120 540 1120 640" stroke="#1a0e08" stroke-width="16" fill="none" opacity=".5"/>
      <path d="M944 560 q-4 30 6 52 M1080 556 q8 26 0 60 M1012 534 q-6 24 2 40" stroke="#4a8a34" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="950" cy="612" r="5" fill="#6aa83a" stroke="${K}" stroke-width="2"/><circle cx="1080" cy="616" r="5" fill="#6aa83a" stroke="${K}" stroke-width="2"/>
      ${crown(R, 1200, 40, 300, 120, 9, '#1a4a2a', '#5aa05a')}
      <!-- Stamm links -->
      <path d="M0 0 H150 Q130 200 140 380 Q150 470 210 540 Q120 520 80 560 Q40 520 0 540Z" fill="url(#bfBark)" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M40 0 Q50 200 44 420 M100 0 Q90 220 104 440" stroke="#2a180c" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/><path d="M124 20 Q114 220 124 400" stroke="#8a6040" stroke-width="4" fill="none" opacity=".35" stroke-linecap="round"/>
      ${crown(R, 90, 20, 360, 120, 9, '#1e522e', '#64a85a')}
      <!-- Morrgan zerfaellt -->
      <ellipse cx="320" cy="672" rx="190" ry="20" fill="#0a1a0e" opacity=".55"/>
      <g mask="url(#bfMask)">${boss('wolfform', 150, 448, 1.18)}</g>
      ${leaves(R, 26, 360, 560, 470, 660, ['#6aa83a', '#a8c84a', '#d8a03a', '#4a8a3a'])}${leaves(R, 18, 480, 760, 300, 520, ['#8ac04a', '#d8a03a', '#a8c84a'])}
      <ellipse cx="640" cy="600" rx="170" ry="30" fill="#c8f08a" opacity=".14"/>
      ${[[600, 612, '#e8d0ff'], [634, 626, '#fff0a0'], [700, 604, '#e8d0ff'], [740, 630, '#fff0a0'], [668, 640, '#ffb0c8']].map(([x, y, c]) => `<path d="M${x} ${y + 16} V${y}" stroke="#2a5a2a" stroke-width="3"/><circle cx="${x}" cy="${y}" r="6" fill="${c}" stroke="${K}" stroke-width="2.2"/><circle cx="${x}" cy="${y}" r="2" fill="#e8a83a"/>`).join('')}
      <path d="M500 650 q20 -26 50 -14 q16 18 -6 30 q-30 8 -44 -16Z" fill="#6a7a6a" stroke="${K}" stroke-width="3.4"/><path d="M512 640 q12 -10 26 -8" stroke="#fff" stroke-width="2" opacity=".18" fill="none" stroke-linecap="round"/><path d="M506 650 q20 -8 40 -2" stroke="#5a9a3a" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${leaves(R, 10, 80, 1240, 120, 500, ['#6aa83a', '#a8c84a'])}
      <rect y="560" width="1280" height="160" fill="url(#bfFloor)"/>
      ${fern(40, 724, 1, false, '#1e4a26')}${fern(560, 730, .8, true, '#1a4222')}${fern(760, 730, .7, false, '#1e4a26')}${fern(1250, 730, .9, true, '#173a1e')}
      ${ev2Motes(R, 22, '#e8ff9a', 0, 1280, 260, 660)}`); };

  /* ===== Nacht: leere Ruestung des Hollow King verweht, die Krone liegt am Boden, hinter dem Thron eine aufgebrochene Tuer ===== */
  o.night = () => { const R = evRand(912); let stars = '', tiles = '';
    for(let i = 0; i < 40; i++) stars += `<circle cx="${f0(150 + R() * 230)}" cy="${f0(90 + R() * 300)}" r="${f1(R() * 1.3 + .4)}" fill="#fff" opacity="${f1(.3 + R() * .5)}"/>`;
    for(let i = 0; i <= 16; i++){ const x = -400 + i * 130; tiles += `<path d="M640 470 L${x} 720" stroke="#120c24" stroke-width="2.4"/>`; }
    for(const y of [492, 522, 562, 616, 690]) tiles += `<path d="M0 ${y} H1280" stroke="#120c24" stroke-width="2.4"/>`;
    const win = (x, w) => `<path d="M${x} 470 V200 Q${x} ${200 - w * .9} ${x + w / 2} ${200 - w * 1.1} Q${x + w} ${200 - w * .9} ${x + w} 200 V470Z" fill="url(#bnSky)" stroke="${K}" stroke-width="6"/>`;
    const pillar = x => `<path d="M${x - 44} 720 V60 H${x + 44} V720Z" fill="url(#bnPil)" stroke="${K}" stroke-width="5"/><path d="M${x - 56} 60 H${x + 56} V30 H${x - 56}Z M${x - 56} 470 H${x + 56} V500 H${x - 56}Z" fill="#2e2450" stroke="${K}" stroke-width="4"/><path d="M${x - 30} 80 V460" stroke="#6a5aa0" stroke-width="4" opacity=".35" stroke-linecap="round"/>`;
    const defs = lin('bnWall', [[0, '#0a0718'], [1, '#1e1638']]) + lin('bnSky', [[0, '#141040'], [1, '#3a2a7a']]) + rad('bnMoon', [[0, '#f4f0ff'], [.4, '#c8b8ff', .5], [1, '#8a70e0', 0]])
      + lin('bnPil', [[0, '#3a2e5e'], [.5, '#2a2048'], [1, '#18122e']], 1, 0) + lin('bnFloor', [[0, '#2a2048'], [1, '#100a1e']]) + lin('bnShaft', [[0, '#d8ccff', .28], [1, '#d8ccff', 0]])
      + rad('bnDoor', [[0, '#f0d8ff'], [.3, '#b47aff'], [.75, '#4a1a8a'], [1, '#14082a']], .5, .3, .8) + rad('bnSpill', [[0, '#b47aff', .5], [1, '#b47aff', 0]])
      + lin('bnGold', [[0, '#c8a860'], [1, '#6a5020']]) + DES('bnDes', .3, .7)
      + lin('bnFadeV', [[0, '#fff', 0], [.35, '#fff', .55], [1, '#fff', .9]]) + `<mask id="bnMask" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#bnFadeV)"/></mask>`
      + `<clipPath id="bnNoCrown"><rect x="-20" y="80" width="300" height="260"/></clipPath>`;
    return ev2Svg(defs, `<rect width="1280" height="720" fill="url(#bnWall)"/>
      ${Array.from({length:8}, (_, r) => Array.from({length:12}, (_, c) => `<rect x="${c * 116 + (r % 2) * 58 - 58}" y="${r * 60}" width="112" height="56" rx="4" fill="#1a1432" stroke="#0a0618" stroke-width="2" opacity=".6"/>`).join('')).join('')}
      ${win(170, 200)}${stars}<circle cx="290" cy="220" r="160" fill="url(#bnMoon)"/><circle cx="290" cy="220" r="56" fill="#efeaff" stroke="#8a78d0" stroke-width="3"/><circle cx="270" cy="206" r="10" fill="#d0c4f4"/><circle cx="304" cy="236" r="7" fill="#d0c4f4"/>
      <path d="M270 470 V0 M170 330 H370" stroke="${K}" stroke-width="8"/>
      ${win(560, 160)}<path d="M640 470 V0" stroke="${K}" stroke-width="7"/>
      <path d="M0 470 H1280 V720 H0Z" fill="url(#bnFloor)"/>${tiles}<path d="M0 470 H1280" stroke="#4a3a80" stroke-width="3"/>
      <path d="M170 470 L370 470 L620 720 L120 720Z" fill="url(#bnShaft)"/>
      <!-- Thron -->
      <path d="M540 470 V380 H740 V470Z" fill="#241a44" stroke="${K}" stroke-width="5"/><path d="M520 470 H760 V500 H520Z M500 500 H780 V530 H500Z" fill="#2e2452" stroke="${K}" stroke-width="4"/><path d="M506 506 H774" stroke="#5a4a90" stroke-width="2" opacity=".6"/>
      <!-- aufgebrochene Tuer rechts -->
      <path d="M880 530 V250 Q880 150 1010 150 Q1140 150 1140 250 V530Z" fill="#2e2452" stroke="${K}" stroke-width="7"/>
      <path d="M910 530 V262 Q910 184 1010 184 Q1110 184 1110 262 V530Z" fill="url(#bnDoor)" stroke="${K}" stroke-width="4"/>
      ${stair(1030, 528, 150, 7, '#9a88c8', '#1a0e30', 24, .8)}
      <path d="M910 530 V262 Q910 190 960 186 L960 556 L910 530Z" fill="#3a2c62" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M924 300 L948 298 M924 380 L948 380 M924 460 L948 462" stroke="#5a4a90" stroke-width="4" opacity=".6"/>
      <path d="M1110 262 Q1110 200 1072 188 L1180 150 L1180 580 L1110 530Z" fill="#2e2452" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M1130 220 V540 M1158 200 V556" stroke="#4a3a80" stroke-width="4" opacity=".6"/><circle cx="1124" cy="380" r="7" fill="#8a70c0" stroke="${K}" stroke-width="2.4"/>
      <path d="M960 190 L966 262 L956 330 L968 420 L962 530" stroke="#f0d8ff" stroke-width="2.4" fill="none" opacity=".7"/>
      <ellipse cx="1012" cy="560" rx="200" ry="40" fill="url(#bnSpill)"/>${breath(1030, 470, 60, 26, '#c8a0ff', .16)}
      ${pillar(80)}${pillar(1230)}
      <!-- Malgrath: hohle Ruestung verweht, Krone am Boden -->
      <ellipse cx="300" cy="690" rx="150" ry="18" fill="#05030c" opacity=".6"/>
      <g mask="url(#bnMask)" filter="url(#bnDes)" opacity=".85"><g transform="translate(170 378) scale(1.04)"><g clip-path="url(#bnNoCrown)">${art('malgrath', {phase:3}, 'boss')}</g></g></g>
      ${breath(310, 470, 90, 30, '#8a60d8', .12, 3)}
      <g transform="translate(530 668) rotate(-24) scale(.9)"><ellipse cx="0" cy="18" rx="56" ry="9" fill="#05030c" opacity=".6"/><path d="M-44 14 L-50 -28 L-24 -8 L0 -40 L24 -8 L50 -28 L44 14Z" fill="url(#bnGold)" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M-44 14 H44 V24 H-44Z" fill="#8a6a28" stroke="${K}" stroke-width="3.4"/><circle cx="0" cy="-6" r="8" fill="#3a1a2a" stroke="${K}" stroke-width="3"/><circle cx="-24" cy="2" r="4.6" fill="#2a1a3a" stroke="${K}" stroke-width="2"/><circle cx="24" cy="2" r="4.6" fill="#2a1a3a" stroke="${K}" stroke-width="2"/><path d="M-38 8 L-40 -14" stroke="#fff" stroke-width="2" opacity=".14" stroke-linecap="round"/></g>
      ${ev2Motes(R, 20, '#c8b4ff', 0, 1280, 200, 640)}`); };

  /* ===== Berge: Vaelor kniet erloschen, sein Schildschlag hat den Berg gespalten, ein Pfad fuehrt in den Fels ===== */
  o.mountain = () => { const R = evRand(913);
    const range = (y, amp, n, col, line, snow) => { let d = `M0 720 V${y}`, caps = ''; const pts = [];
      for(let i = 0; i <= n; i++){ const x = i * 1280 / n, yy = y - (i % 2 ? amp * (.6 + R() * .5) : amp * R() * .25); pts.push([x, yy]); d += ` L${f0(x)} ${f0(yy)}`; }
      pts.forEach((p, i) => { if(i % 2 && i < pts.length - 1){ const v = pts[i + 1]; caps += `<path d="M${f0(p[0])} ${f0(p[1])} L${f0(v[0])} ${f0(v[1])} L${f0(v[0])} ${f0(v[1] + 70)} Q${f0(p[0] + (v[0] - p[0]) * .3)} ${f0(p[1] + 120)} ${f0(p[0] + (v[0] - p[0]) * .08)} ${f0(p[1] + 30)}Z" fill="#1a2238" opacity=".22"/><path d="M${f0(p[0])} ${f0(p[1] + 8)} L${f0(p[0] + (v[0] - p[0]) * .25)} ${f0(p[1] + (v[1] - p[1]) * .55)} L${f0(p[0] + (v[0] - p[0]) * .18)} ${f0(p[1] + (v[1] - p[1]) * .8)}" stroke="${line}" stroke-width="2.4" fill="none" opacity=".5"/>`; } });
      if(snow) pts.forEach((p, i) => { if(i % 2 && i < pts.length - 1){ const a = pts[i - 1], b = pts[i + 1], t = .3; caps += `<path d="M${f0(p[0])} ${f0(p[1])} L${f0(p[0] + (b[0] - p[0]) * t)} ${f0(p[1] + (b[1] - p[1]) * t)} L${f0(p[0] + (b[0] - p[0]) * t * .5)} ${f0(p[1] + (b[1] - p[1]) * t * .7)} L${f0(p[0])} ${f0(p[1] + (b[1] - p[1]) * t * .5)} L${f0(p[0] + (a[0] - p[0]) * t * .6)} ${f0(p[1] + (a[1] - p[1]) * t * .8)} L${f0(p[0] + (a[0] - p[0]) * t)} ${f0(p[1] + (a[1] - p[1]) * t)}Z" fill="${snow}" stroke="${line}" stroke-width="3" stroke-linejoin="round"/>`; } });
      return `<path d="${d} L1280 720Z" fill="${col}" stroke="${line}" stroke-width="4" stroke-linejoin="round"/>${caps}`; };
    const defs = lin('bmS', [[0, '#3a5a8a'], [.55, '#8ab0d8'], [1, '#e8f0fa']]) + rad('bmSun', [[0, '#fffbe8'], [.3, '#ffeec0', .45], [1, '#ffe0a0', 0]])
      + lin('bmRay', [[0, '#fff8e0', .5], [1, '#fff8e0', 0]], 1, 1) + lin('bmRock', [[0, '#8a96b4'], [1, '#4a5674']]) + lin('bmFore', [[0, '#6a7694'], [1, '#2a3048']])
      + lin('bmChasm', [[0, '#0a1020'], [.7, '#162a48'], [1, '#2a4a7a']]) + lin('bmHaze', [[0, '#e8f0fa', 0], [1, '#e8f0fa', .55]]) + DES('bmDes', .25, .8);
    return ev2Svg(defs, `<rect width="1280" height="720" fill="url(#bmS)"/>
      <circle cx="1080" cy="120" r="260" fill="url(#bmSun)"/><circle cx="1080" cy="120" r="44" fill="#fffbe8" opacity=".95"/>
      ${range(300, 170, 12, '#a8b8d4', '#6a7a9a', '#f6faff')}<rect y="200" width="1280" height="320" fill="url(#bmHaze)" opacity=".7"/>
      ${range(400, 140, 9, '#7a8aac', '#3a4660', '#eef4ff')}<rect y="330" width="1280" height="240" fill="url(#bmHaze)" opacity=".45"/>
      ${rays(1080, 120, [[140, 3, 1100, .18], [152, 2, 1100, .14], [164, 3.5, 1100, .16], [128, 2, 1000, .1]], 'bmRay')}
      <path d="M0 520 Q300 480 640 500 Q960 520 1280 490 V720 H0Z" fill="url(#bmRock)" stroke="#2a3248" stroke-width="5"/>
      <path d="M0 524 Q300 484 640 504 Q960 524 1280 494" stroke="#f2f6ff" stroke-width="7" fill="none" opacity=".8" stroke-linecap="round"/>
      <!-- Spalt mit Pfad rechts -->
      <path d="M700 720 L760 600 L800 640 L850 560 L880 600 L930 520 L990 560 L1040 500 L1090 540 L1130 520 L1180 720Z" fill="url(#bmChasm)" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
      ${stair(950, 712, 260, 7, '#b8c4dc', '#0e1830', 30, .78)}
      <path d="M860 720 L880 640 L920 600 L930 520 M1040 500 L1060 580 L1090 620 L1110 720" stroke="${K}" stroke-width="5" fill="none" stroke-linejoin="round"/>
      ${[[900, 610], [1060, 590], [1000, 540]].map(([x, y], i) => `<path d="M${x} ${y} l6 -14 l6 14 l-6 8Z" fill="#8ae8ff" stroke="${K}" stroke-width="2" opacity="${.7 - i * .15}"/>`).join('')}
      ${breath(950, 570, 60, 22, '#d8f0ff', .12)}
      <path d="M620 720 L700 600 L760 600 L700 720Z M1180 720 L1150 600 L1230 560 L1280 600 V720Z" fill="url(#bmFore)" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M1160 606 L1226 572 L1270 600" stroke="#f2f6ff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".9"/>
      <!-- Vaelor kniend, erloschen -->
      <ellipse cx="330" cy="684" rx="220" ry="22" fill="#1a2234" opacity=".55"/>
      <path d="M330 690 L370 600 L404 640 L440 610 L470 700Z" fill="#5a6684" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M370 600 L404 640 L392 700 L350 700Z" fill="#3a4460" opacity=".6"/><path d="M366 612 L360 640" stroke="#fff" stroke-width="2" opacity=".18" stroke-linecap="round"/><path d="M372 604 L386 618 L404 640" stroke="#f2f6ff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>
      <g filter="url(#bmDes)" transform="translate(130 354) scale(1.2)">${art('vaelor', {layers:0, stagger:1}, 'aegis')}</g>
      <circle cx="${f0(130 + 116 * 1.2 * 269 / 240)}" cy="${f0(354 + 162 * 1.2 * 300 / 268)}" r="15" fill="#7a7e8a" stroke="${K}" stroke-width="3"/><path d="M${f0(130 + 116 * 1.2 * 269 / 240) - 6} ${f0(354 + 162 * 1.2 * 300 / 268) - 6} l5 3" stroke="#fff" stroke-width="2" opacity=".2" stroke-linecap="round"/>
      <path d="M0 720 V690 Q160 676 320 700 Q480 690 600 720Z" fill="url(#bmFore)" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
      ${ev2Motes(R, 40, '#ffffff', 0, 1280, 40, 680)}`); };

  /* ===== Wueste: Khepris Sonne zerbricht und sinkt, der Kaefer liegt halb im Sand, ein Sandtrichter gibt eine Treppe frei ===== */
  o.desert = () => { const R = evRand(914);
    const defs = lin('bdS', [[0, '#1e1438'], [.35, '#5a2a5a'], [.62, '#d0603a'], [.8, '#ffb060'], [1, '#ffe0a0']]) + rad('bdSunG', [[0, '#fff0b0', .9], [.35, '#ffb050', .45], [1, '#ff7a3a', 0]])
      + rad('bdSun', [[0, '#fff6c8'], [.6, '#ffd060'], [1, '#e89a30']]) + lin('bdDune1', [[0, '#e8a060'], [1, '#b8683a']]) + lin('bdDune2', [[0, '#f0b878'], [1, '#c87a44']]) + lin('bdDune3', [[0, '#d89458'], [1, '#8a4a28']])
      + rad('bdPit', [[0, '#0e0604'], [.55, '#3a1e0e'], [1, '#a8642e']]) + DES('bdDes', .45, .72) + lin('bdKShell', [[0, '#34447a'], [1, '#141a34']]) + `<clipPath id="bdNoSun"><rect x="-60" y="112" width="400" height="260"/></clipPath>`
      + `<clipPath id="bdSunClip"><rect x="0" y="0" width="1280" height="470"/></clipPath>`;
    let streak = ''; for(let i = 0; i < 7; i++){ const a = i / 7 * Math.PI * 2; streak += `<path d="M${f0(1000 + Math.cos(a) * 230)} ${f0(610 + Math.sin(a) * 62)} Q${f0(1000 + Math.cos(a + .7) * 140)} ${f0(610 + Math.sin(a + .7) * 40)} ${f0(1000 + Math.cos(a + 1.3) * 60)} ${f0(610 + Math.sin(a + 1.3) * 16)}" stroke="#7a4220" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"/>`; }
    return ev2Svg(defs, `<rect width="1280" height="720" fill="url(#bdS)"/>
      ${Array.from({length:30}, () => `<circle cx="${f0(R() * 1280)}" cy="${f0(R() * 220)}" r="${f1(R() * 1.2 + .4)}" fill="#fff" opacity="${f1(.2 + R() * .5)}"/>`).join('')}
      <circle cx="300" cy="470" r="300" fill="url(#bdSunG)"/>
      <g clip-path="url(#bdSunClip)"><circle cx="300" cy="476" r="120" fill="url(#bdSun)" stroke="#8a3a14" stroke-width="6"/>
        <path d="M262 360 L284 404 L258 432 L296 470 M336 362 L324 400 L348 430" stroke="#8a3a14" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="M230 400 Q260 376 300 372" stroke="#fff" stroke-width="3" fill="none" opacity=".25" stroke-linecap="round"/></g>
      <path d="M0 470 Q200 440 420 462 Q700 490 900 450 Q1100 420 1280 450 V720 H0Z" fill="url(#bdDune1)" stroke="#6a3418" stroke-width="4"/>
      <path d="M420 462 Q560 430 700 470 Q640 500 520 500 Q470 486 420 462Z M900 450 Q1040 420 1180 440 Q1100 480 980 476Z" fill="#a85a30" opacity=".45"/>
      <path d="M420 462 Q560 430 700 470 M900 450 Q1040 420 1180 440" stroke="#ffd8a0" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round"/>
      <g transform="translate(1120 360)" opacity=".9"><path d="M-30 100 L0 0 L30 100Z" fill="#c87a44" stroke="#6a3418" stroke-width="4" stroke-linejoin="round"/><path d="M0 0 L30 100 L10 100Z" fill="#8a4a28"/></g>
      <path d="M0 560 Q240 510 520 540 Q760 570 1000 520 Q1160 496 1280 520 V720 H0Z" fill="url(#bdDune2)" stroke="#6a3418" stroke-width="4"/>
      <path d="M0 560 Q240 510 520 540 Q420 580 260 584 Q100 590 0 600Z" fill="#c07a44" opacity=".5"/><path d="M0 560 Q240 510 520 540" stroke="#ffe0a8" stroke-width="3.4" fill="none" opacity=".55" stroke-linecap="round"/>
      <path d="M520 540 Q760 570 1000 520 Q900 566 760 584 Q620 580 520 540Z" fill="#c07a44" opacity=".35"/>
      ${Array.from({length:7}, (_, i) => `<path d="M${f0(560 + i * 34)} ${f0(600 + (i % 3) * 30)} q14 -6 28 0" stroke="#a8642e" stroke-width="2.4" fill="none" opacity=".5" stroke-linecap="round"/>`).join('')}
      <!-- Sandtrichter mit Treppe -->
      <ellipse cx="1000" cy="610" rx="250" ry="70" fill="url(#bdPit)" stroke="#6a3418" stroke-width="5"/>${streak}
      <path d="M902 600 V556 H930 V600Z M1070 600 V556 H1098 V600Z" fill="#c8945a" stroke="${K}" stroke-width="4"/><path d="M894 556 H938 V546 H894Z M1062 556 H1106 V546 H1062Z" fill="#e0b070" stroke="${K}" stroke-width="3.4"/>
      <path d="M906 600 L930 578 H1070 L1094 600Z" fill="#3a1e0e" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
      ${stair(1000, 668, 190, 6, '#e0b478', '#2a140a', 22, .8)}
      <path d="M916 566 H920 M916 576 H924 M1080 566 H1086 M1080 580 H1084" stroke="#6a3a18" stroke-width="3"/>
      ${Array.from({length:5}, (_, i) => `<path class="ev-mote" d="M${f0(820 + i * 90)} ${f0(560 + (i % 2) * 18)} q10 20 ${f0(30 - i * 15)} 40" stroke="#ffd8a0" stroke-width="2.4" fill="none" opacity=".5" style="animation-delay:-${i * 1.7}s" stroke-linecap="round"/>`).join('')}
      <!-- Khepri besiegt: auf dem Ruecken, Beine eingeknickt, Leuchten erloschen, Panzer gerissen, halb im Sand -->
      <g filter="url(#bdDes)">
        <ellipse cx="236" cy="662" rx="190" ry="26" fill="#6a3418" opacity=".35"/>
        ${[[150, 598, 'M0 0 L-30 -46 L-12 -76 L4 -70', 1], [222, 590, 'M0 0 L-8 -58 L22 -84 L30 -74', 1], [298, 596, 'M0 0 L30 -44 L14 -74 L2 -70', 1], [118, 604, 'M0 0 L-34 -24 L-46 -50', .8], [330, 604, 'M0 0 L36 -22 L46 -44', .8]].map(([x, y, d, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="${d}" stroke="${K}" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#2c3a68" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`).join('')}
        <path d="M96 604 Q100 700 232 702 Q364 700 370 604Z" fill="url(#bdKShell)" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M112 616 Q130 680 232 686 Q336 680 354 616" stroke="#c8963a" stroke-width="4" fill="none" opacity=".7"/>
        <circle cx="232" cy="632" r="16" fill="#7a6e50" stroke="${K}" stroke-width="3.4"/><path d="M228 617 L236 630 L228 640 L236 648" stroke="${K}" stroke-width="3" fill="none" stroke-linejoin="round"/>
        <path d="M150 614 L166 632 L158 648 M306 612 L290 630 L300 646 M190 640 L200 626" stroke="${K}" stroke-width="3.4" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="M100 604 Q232 572 366 604 Q232 618 100 604Z" fill="#3e4c7a" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M160 596 Q166 606 160 612 M232 590 V612 M304 596 Q298 606 304 612" stroke="${K}" stroke-width="2.6" fill="none" opacity=".6"/>
        <g transform="translate(86 630) rotate(28)"><ellipse rx="40" ry="31" fill="#9aa4a8" stroke="${K}" stroke-width="5"/>
          <path d="M-22 -4 Q-14 2 -6 -4 M6 -4 Q14 2 22 -4" stroke="${K}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
          <path d="M-10 -30 Q-24 -48 -44 -46 M10 -30 Q8 -52 -6 -62" stroke="${K}" stroke-width="4" fill="none" stroke-linecap="round"/>
          <path d="M-26 -14 Q-18 -24 -6 -26" stroke="#fff" stroke-width="2" fill="none" opacity=".16" stroke-linecap="round"/></g>
      </g>
      <path d="M40 676 Q110 640 190 662 Q250 640 330 664 Q400 650 440 690 V720 H40Z" fill="#d89458" stroke="#6a3418" stroke-width="4" stroke-linejoin="round"/>
      <path d="M0 660 Q120 636 260 652 Q380 664 470 680 Q560 700 600 720 H0Z" fill="url(#bdDune3)" stroke="#6a3418" stroke-width="5"/>
      <path d="M20 656 Q130 640 260 656" stroke="#ffe0a8" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"/>
      ${[[392, 626, 20], [420, 650, -30], [452, 612, 50], [510, 660, 10]].map(([x, y, r]) => `<path d="M0 0 L16 -6 L12 8 L-2 10Z" transform="translate(${x} ${y}) rotate(${r})" fill="#e8b04a" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/>`).join('')}
      <g transform="translate(640 600)"><path d="M-30 40 V-20 L-14 -34 L4 -22 L10 -40 L30 -26 V40Z" fill="#d8a868" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M-30 -4 H30 M-30 18 H30" stroke="#8a5a2a" stroke-width="3"/><path d="M14 -24 V40" stroke="#a87a44" stroke-width="6" opacity=".5"/><path d="M-50 44 Q0 24 50 44Z" fill="#e8b068" stroke="#6a3418" stroke-width="3"/></g>
      <path d="M600 720 Q760 660 900 690 Q1100 720 1280 680 V720Z" fill="url(#bdDune3)" stroke="#6a3418" stroke-width="5"/>
      ${ev2Motes(R, 30, '#ffe9a8', 0, 1280, 260, 680)}`); };

  /* ===== Citadel: Archimedes' Maschine steht still, die Uhr ist stehengeblieben, eine Wartungsluke fuehrt unter die Stadt ===== */
  o.citadel = () => { const R = evRand(915);
    const gear = (cx, cy, r, n, f, op = 1) => { let d = ''; for(let i = 0; i < n * 2; i++){ const a = i * Math.PI / n, rr = i % 2 ? r : r * 1.16, a2 = a + Math.PI / n * .55; d += `${i ? 'L' : 'M'}${f0(cx + Math.cos(a) * rr)} ${f0(cy + Math.sin(a) * rr)}L${f0(cx + Math.cos(a2) * rr)} ${f0(cy + Math.sin(a2) * rr)}`; }
      return `<g opacity="${op}"><path d="${d}Z" fill="${f}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><circle cx="${cx}" cy="${cy}" r="${f0(r * .55)}" fill="none" stroke="${K}" stroke-width="4" opacity=".5"/><circle cx="${cx}" cy="${cy}" r="${f0(r * .2)}" fill="${K}"/></g>`; };
    let city = ''; for(let i = 0; i < 18; i++){ const x = i * 74 + R() * 30, w = 50 + R() * 40, h = 120 + R() * 200; city += `<path d="M${f0(x)} 520 V${f0(520 - h)} H${f0(x + w)} V520Z" fill="#3a2430" opacity=".8"/>${R() > .5 ? `<path d="M${f0(x + w * .3)} ${f0(520 - h)} V${f0(520 - h - 40)} H${f0(x + w * .3 + 12)} V${f0(520 - h)}Z" fill="#3a2430" opacity=".8"/>` : ''}${R() > .4 ? `<rect x="${f0(x + w * .4)}" y="${f0(520 - h * .6)}" width="8" height="10" fill="#ffc870" opacity=".55"/>` : ''}`; }
    let smoke = ''; for(const [x0, y0] of [[404, 392], [466, 392]]) for(let i = 0; i < 4; i++) smoke += `<circle class="ev-mote" cx="${f0(x0 + i * 10)}" cy="${f0(y0 - i * 26)}" r="${f0(8 + i * 6)}" fill="#8a7e7c" opacity="${f1(.42 - i * .07)}" style="animation-delay:-${f1(i * 1.4 + x0 / 100)}s"/>`;
    const defs = lin('bcS', [[0, '#140c18'], [.5, '#3a1e28'], [.85, '#a8582a'], [1, '#e89a4a']]) + rad('bcGlow', [[0, '#ffc870', .6], [1, '#ff8a3a', 0]]) + lin('bcBrass', [[0, '#f0c070'], [.5, '#c08838'], [1, '#7a4a1a']])
      + lin('bcTower', [[0, '#4a3038'], [1, '#2a1a22']], 1, 0) + lin('bcFloor', [[0, '#4a3226'], [1, '#1c120e']]) + rad('bcShaft', [[0, '#ffb050', .55], [.4, '#4a2412', .9], [1, '#080404']], .5, .8, .7)
      + rad('bcClock', [[0, '#fff4d8'], [1, '#e8c890']]) + DES('bcDes', .55, .78) + lin('bcHaze', [[0, '#e89a4a', 0], [1, '#e89a4a', .35]]);
    return ev2Svg(defs, `<rect width="1280" height="720" fill="url(#bcS)"/>
      <ellipse cx="640" cy="520" rx="760" ry="200" fill="url(#bcGlow)"/>
      ${gear(150, 200, 120, 12, '#4a2c22', .5)}${gear(1150, 330, 90, 10, '#4a2c22', .45)}${city}
      <rect y="380" width="1280" height="160" fill="url(#bcHaze)"/>
      <!-- Uhrturm rechts, Uhr steht -->
      <path d="M1090 520 V160 L1160 90 L1230 160 V520Z" fill="url(#bcTower)" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M1076 166 H1244 L1160 74Z" fill="#5a3a34" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="1160" cy="236" r="56" fill="url(#bcBrass)" stroke="${K}" stroke-width="5"/><circle cx="1160" cy="236" r="44" fill="url(#bcClock)" stroke="${K}" stroke-width="3"/>
      ${Array.from({length:12}, (_, i) => { const a = i * Math.PI / 6; return `<path d="M${f0(1160 + Math.cos(a) * 36)} ${f0(236 + Math.sin(a) * 36)} L${f0(1160 + Math.cos(a) * 41)} ${f0(236 + Math.sin(a) * 41)}" stroke="${K}" stroke-width="${i % 3 ? 2 : 3.4}"/>`; }).join('')}
      <path d="M1160 236 L1142 214 M1160 236 L1186 246" stroke="${K}" stroke-width="4.4" stroke-linecap="round"/><circle cx="1160" cy="236" r="4" fill="${K}"/>
      <path d="M1124 220 L1150 250 L1140 270" stroke="#6a4a2a" stroke-width="2" fill="none" opacity=".6"/>
      <path d="M1120 330 H1200 V420 H1120Z" fill="#1a1016" stroke="${K}" stroke-width="4"/><path d="M1160 330 V420" stroke="${K}" stroke-width="3"/>
      <!-- Rohre -->
      <path d="M0 360 H90 Q110 360 110 380 V520" stroke="${K}" stroke-width="22" fill="none"/><path d="M0 360 H90 Q110 360 110 380 V520" stroke="url(#bcBrass)" stroke-width="14" fill="none"/>
      <path d="M0 520 H1280 V720 H0Z" fill="url(#bcFloor)" stroke="${K}" stroke-width="5"/>
      ${[560, 610, 676].map(y => `<path d="M0 ${y} H1280" stroke="#2a1a14" stroke-width="3"/>`).join('')}
      ${Array.from({length:14}, (_, i) => `<path d="M${i * 100 + 40} 520 L${i * 130 - 140} 720" stroke="#2a1a14" stroke-width="3"/>`).join('')}
      <!-- Wartungsluke -->
      <path d="M840 640 L880 560 H1100 L1140 640Z" fill="url(#bcBrass)" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M866 630 L896 572 H1084 L1114 630Z" fill="url(#bcShaft)" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M940 630 L954 572 M1040 630 L1026 572" stroke="${K}" stroke-width="9"/><path d="M940 630 L954 572 M1040 630 L1026 572" stroke="#e8b860" stroke-width="5"/>
      ${[584, 598, 614].map((y, i) => `<path d="M${951 - i * 3.6} ${y} H${1029 + i * 3.6}" stroke="${K}" stroke-width="7"/><path d="M${951 - i * 3.6} ${y} H${1029 + i * 3.6}" stroke="#e8b860" stroke-width="3.6"/>`).join('')}
      <path d="M880 560 L900 420 H1080 L1100 560" fill="#8a5a28" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><path d="M906 548 L922 440 H1058 L1074 548Z" fill="#6a4220" stroke="${K}" stroke-width="3"/>
      <circle cx="990" cy="494" r="22" fill="url(#bcBrass)" stroke="${K}" stroke-width="4"/><path d="M976 494 H1004 M990 480 V508" stroke="${K}" stroke-width="4"/>
      <path d="M910 430 H1060" stroke="#fff" stroke-width="2" opacity=".14"/>
      <ellipse cx="990" cy="640" rx="160" ry="20" fill="#ffb050" opacity=".12"/>${breath(990, 576, 50, 14, '#ffd8a0', .12)}
      <!-- Archimedes' Maschine still -->
      <ellipse cx="250" cy="690" rx="200" ry="20" fill="#0a0604" opacity=".6"/>
      <g filter="url(#bcDes)">
        <path d="M398 448 V412 H422 V448Z M460 448 V412 H484 V448Z" fill="#6a6260" stroke="${K}" stroke-width="5"/><path d="M392 412 H428 V402 H392Z M454 412 H490 V402 H454Z" fill="#8a807a" stroke="${K}" stroke-width="4"/>
        <path d="M340 604 V472 Q340 446 366 446 H494 Q520 446 520 472 V604Z" fill="url(#bcBrass)" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
        ${[480, 520, 560].map(y => `<path d="M344 ${y} H516" stroke="${K}" stroke-width="3" opacity=".4"/>`).join('')}${[356, 504].map(x => [470, 500, 540, 580].map(y => `<circle cx="${x}" cy="${y}" r="3.4" fill="${K}" opacity=".55"/>`).join('')).join('')}
        ${gear(430, 528, 40, 9, '#7a5a3a')}
        <path d="M350 470 Q356 454 372 452" stroke="#fff" stroke-width="2" fill="none" opacity=".14" stroke-linecap="round"/>
        <path d="M150 604 V568 H330 V604Z" fill="#7a4a24" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M216 568 V500 Q216 484 232 484 H300 Q316 484 316 500 V568Z" fill="#5a2a2a" stroke="${K}" stroke-width="5"/><path d="M228 560 V504 H304 V560" stroke="#3a1818" stroke-width="3" fill="none"/>
        <path d="M206 568 H326 V580 H206Z" fill="#6a3030" stroke="${K}" stroke-width="4"/>
        <path d="M200 500 Q190 424 266 410 Q336 418 334 480" fill="#4a5258" fill-opacity=".55" stroke="${K}" stroke-width="5"/><path d="M212 486 Q214 438 262 426" stroke="#fff" stroke-width="2" fill="none" opacity=".12" stroke-linecap="round"/>
        <circle cx="334" cy="484" r="7" fill="#5a5450" stroke="${K}" stroke-width="3"/>
        <path d="M120 604 L140 540 H206 L214 604Z" fill="#8a6a44" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
        <circle cx="172" cy="566" r="16" fill="#cfc6b4" stroke="${K}" stroke-width="4"/><path d="M172 566 L162 576" stroke="${K}" stroke-width="3" stroke-linecap="round"/>
        ${[[150, 592], [172, 592], [194, 592]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#3a2a2a" stroke="${K}" stroke-width="2.4"/>`).join('')}
        <path d="M150 540 L136 500 M188 540 L210 506" stroke="${K}" stroke-width="5" stroke-linecap="round"/><circle cx="136" cy="500" r="6" fill="#5a3030" stroke="${K}" stroke-width="2.6"/><circle cx="210" cy="506" r="6" fill="#5a3030" stroke="${K}" stroke-width="2.6"/>
        <path d="M110 604 H540 V632 H110Z" fill="#6a4a2a" stroke="${K}" stroke-width="5"/>
        <path d="M106 640 Q106 632 130 632 H520 Q544 632 544 656 Q544 690 512 690 H136 Q106 690 106 662Z" fill="#2e2a30" stroke="${K}" stroke-width="6"/>
        ${[150, 210, 270, 330, 390, 450, 500].map(x => `<circle cx="${x}" cy="661" r="17" fill="#5a5660" stroke="${K}" stroke-width="4"/><circle cx="${x}" cy="661" r="5" fill="${K}"/>`).join('')}
      </g>${smoke}
      ${gear(120, 700, 70, 10, '#5a3a24')}${gear(560, 726, 56, 9, '#4a2e1e')}
      ${ev2Motes(R, 22, '#ffc870', 0, 1280, 200, 660)}`); };

  /* ===== Raum 40: das Sanctum-Tor in einem letzten Mauerstueck, rechts franst die Mauer aus und bricht ab; dahinter nur Void
     (violett-schwarze Verlaeufe, drei Ebenen feiner treibender Staub-/Lichtpartikel fuer Tiefe) ===== */
  o.fin = () => { const R = evRand(916);
    const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
    /* Void-Partikel: --dx/--dy Driftweg, --o0/--o1 Helligkeit (nur transform/opacity) */
    const dust = (n, x0, x1, y0, y1, r0, r1, cols, o0, o1, dur, dx, dy, glow) => { let s = '';
      for(let i = 0; i < n; i++){ const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), r = r0 + R() * (r1 - r0), c = cols[i % cols.length], a = o0 + R() * (o1 - o0);
        const st = `--dx:${f0(dx[0] + R() * (dx[1] - dx[0]))}px;--dy:${f0(dy[0] + R() * (dy[1] - dy[0]))}px;--o0:${(a * .35).toFixed(2)};--o1:${a.toFixed(2)};animation-duration:${f1(dur[0] + R() * (dur[1] - dur[0]))}s;animation-delay:-${f1(R() * 30)}s`;
        s += glow ? `<g class="bv-vd" style="${st}"><circle cx="${f0(x)}" cy="${f0(y)}" r="${f1(r * 3.2)}" fill="url(#bxDot${i % cols.length})"/><circle cx="${f0(x)}" cy="${f0(y)}" r="${f1(r)}" fill="${c}"/></g>`
                  : `<circle class="bv-vd" cx="${f0(x)}" cy="${f0(y)}" r="${f1(r)}" fill="${c}" style="${st}"/>`; } return s; };
    /* Mauer: Steinlagen von unten nach oben; das rechte Ende jeder Lage bricht unregelmaessig ab (oben frueher als unten) */
    const CH = 38, edge = []; let wall = '', loose = '';
    const ENDS = [604, 586, 548, 522, 504, 474, 458, 440, 418, 396, 366, 322, 262, 160];
    for(let i = 0; i < 14; i++){ const y = 590 - (i + 1) * CH, E = ENDS[i] + (R() - .5) * 30, xs = -30; edge.push([E, y]);
      let x = xs - (i % 2) * 42;
      while(x < E){ const w = 74 + R() * 16, x2 = Math.min(x + w, E), last = x + w >= E, d = Math.hypot((x + x2) / 2 - 210, y - 380) / 520, c = mix('#5e4884', '#1c1230', Math.min(1, d * .9 + R() * .08));
        const q = last ? [x2 - 6 - R() * 10, x2, y + 8 + R() * 8, x2 - 10 - R() * 8, y + CH * .55, x2 - 2] : null;
        const p = last ? `M${f0(x)} ${y} H${f0(q[0])} L${f0(q[1])} ${f0(q[2])} L${f0(q[3])} ${f0(q[4])} L${f0(q[5])} ${y + CH} H${f0(x)}Z` : `M${f0(x)} ${y} H${f0(x2)} V${y + CH} H${f0(x)}Z`;
        wall += `<path d="${p}" fill="${c}" stroke="${K}" stroke-width="3.6" stroke-linejoin="round"/>`;
        /* Bruchkante: kaltes violettes Randlicht aus dem Void */
        if(last) wall += `<path d="M${f0(q[0] - 2)} ${y + 3} L${f0(q[1] - 3)} ${f0(q[2])} L${f0(q[3] - 2)} ${f0(q[4])} L${f0(q[5] - 4)} ${y + CH - 3}" stroke="#a88ae0" stroke-width="2.2" fill="none" opacity=".5" stroke-linecap="round" stroke-linejoin="round"/>`;
        if(x2 - x > 30) wall += `<path d="M${f0(x + 6)} ${y + 5} H${f0(x2 - 10)}" stroke="${mix('#9a84c0', '#3a2a52', Math.min(1, d))}" stroke-width="2.2" opacity=".5" stroke-linecap="round"/>`;
        x = x2; }
    }
    /* lose Steine, die sich von der Bruchkante loesen und ins Nichts treiben (je weiter weg, desto kleiner und dunkler) */
    const hidden = (x, y) => (x > 240 && x < 1040 && y > 128 && y < 280) || (x > 392 && x < 888 && y > 280 && y < 516);
    for(let j = 0, tries = 0; j < 14 && tries < 400; tries++){ const ei = Math.floor(R() * 14), [E, y] = edge[ei], k = R(), x = E + 20 + k * 260, yy = y + (R() - .5) * 50 + k * 30, sc = 1 - k * .6, w = 30 + R() * 30, h = 18 + R() * 14;
      if(hidden(x, yy) || hidden(x + w * sc, yy + h * sc) || yy > 690) continue; j++; const ro = f0((R() - .5) * 50);
      loose += `<g class="bv-deb" style="animation-delay:-${f1(R() * 9)}s;animation-duration:${f1(8 + R() * 6)}s"><path d="M0 0 L${f0(w)} ${f0(-3 + R() * 6)} L${f0(w - 3)} ${f0(h)} L${f0(2 + R() * 6)} ${f0(h - 2)}Z" transform="translate(${f0(x)} ${f0(yy)}) rotate(${ro}) scale(${(sc).toFixed(2)})" fill="${mix('#4a3670', '#1a1030', k)}" stroke="${K}" stroke-width="3" stroke-linejoin="round" opacity="${(1 - k * .5).toFixed(2)}"/><path d="M4 3 L${f0(w - 5)} 3" transform="translate(${f0(x)} ${f0(yy)}) rotate(${ro}) scale(${(sc).toFixed(2)})" stroke="#a88ae0" stroke-width="2.4" stroke-linecap="round" opacity="${(.45 - k * .3).toFixed(2)}"/></g>`; }
    const lamp = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="74" fill="url(#bxLampG)"/><path d="M-22 -52 H8" stroke="${K}" stroke-width="6" stroke-linecap="round"/><path d="M-20 -60 V-44" stroke="${K}" stroke-width="5" stroke-linecap="round"/><g class="bv-lant"><path d="M0 -52 V-30" stroke="${K}" stroke-width="4"/><path d="M-16 -30 H16 L13 12 Q0 20 -13 12Z" fill="url(#bxLamp)" stroke="${K}" stroke-width="3.4" stroke-linejoin="round"/><path d="M-19 -30 H19 L13 -39 H-13Z M-12 12 H12 L8 20 H-8Z" fill="#4a3060" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><path d="M-6 -24 V6 M6 -24 V6" stroke="#b07a2a" stroke-width="1.6" opacity=".6"/><circle cy="-8" r="6.4" fill="#fffbe8"/></g></g>`;
    const dotCols = ['#d8c8ff', '#b89aff', '#ffe2a8'];
    const defs = rad('bxV', [[0, '#1e1030'], [.45, '#120a1e'], [1, '#040208']], .62, .5, .75)
      + rad('bxNeb', [[0, '#5a2a8a', .55], [.5, '#3a1a5e', .2], [1, '#1a0a2a', 0]]) + rad('bxNeb2', [[0, '#2a1a5a', .5], [1, '#0a0614', 0]]) + rad('bxDeep', [[0, '#000', 0], [.6, '#000', 0], [1, '#000', .75]], .6, .5, .7)
      + dotCols.map((c, i) => rad('bxDot' + i, [[0, c, .45], [1, c, 0]])).join('')
      + lin('bxStone', [[0, '#62498a'], [1, '#2e1e48']]) + rad('bxIn', [[0, '#fff8e0'], [.35, '#ffe08a'], [.75, '#ffb848'], [1, '#c8761c']], .5, .7, .7)
      + rad('bxWarm', [[0, '#ffd880', .55], [.45, '#ffb050', .16], [1, '#ff9a3a', 0]]) + rad('bxLampG', [[0, '#ffe9a8', .55], [1, '#ffcf5a', 0]]) + lin('bxLamp', [[0, '#fff0a8'], [1, '#e0962a']])
      + lin('bxLedge', [[0, '#5e4878'], [.25, '#3a2a52'], [1, '#160e24']]) + rad('bxPool', [[0, '#fff6c8'], [.6, '#ffcf5a'], [1, '#c88a2a']]);
    return ev2Svg(defs, `<rect width="1280" height="720" fill="url(#bxV)"/>
      <!-- Void: weiche violett-schwarze Schleier, sonst nichts -->
      <ellipse class="bv-neb" cx="930" cy="300" rx="520" ry="260" fill="url(#bxNeb)" opacity=".7"/>
      <ellipse class="bv-neb" cx="1120" cy="560" rx="380" ry="200" fill="url(#bxNeb2)" opacity=".8" style="animation-delay:-9s"/>
      <ellipse class="bv-neb" cx="700" cy="620" rx="420" ry="160" fill="url(#bxNeb)" opacity=".35" style="animation-delay:-16s"/>
      ${dust(70, 440, 1280, 40, 720, .5, 1, ['#8a7ab0', '#a898d0', '#6a5a90'], .25, .7, [26, 44], [-30, 30], [-36, -10])}
      ${dust(34, 480, 1280, 60, 700, 1, 1.7, ['#c8b8f0', '#9a86d0', '#e0d0ff'], .35, .8, [18, 30], [-50, 40], [-60, -20])}
      <rect width="1280" height="720" fill="url(#bxDeep)"/>
      ${dust(9, 560, 1260, 120, 680, 1.6, 2.4, dotCols, .5, .9, [14, 22], [-70, 50], [-80, -30], 1)}
      <!-- letzter Halt: Mauerstueck mit Tor, rechts ausgefranst -->
      ${wall}
      ${loose}
      ${dust(14, 420, 760, 120, 600, .7, 1.4, ['#b8a0e0', '#8a74b8'], .4, .8, [10, 18], [40, 110], [-30, 20])}
      <ellipse cx="220" cy="470" rx="420" ry="330" fill="url(#bxWarm)"/>
      <path d="M0 760 V556 Q160 534 330 546 Q470 556 540 590 L574 606 L558 632 L570 660 L540 690 L552 718 L524 760Z" fill="url(#bxLedge)" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M16 560 Q170 540 330 552 Q460 562 530 594" stroke="#ffd880" stroke-width="4" fill="none" opacity=".4" stroke-linecap="round"/>
      <path d="M520 606 L506 646 L520 682 M470 600 L462 650 M60 620 H140 M200 660 H300 M360 610 H420" stroke="${K}" stroke-width="3.4" fill="none" opacity=".45" stroke-linecap="round"/>
      <g class="bv-deb" style="animation-duration:11s"><path d="M592 640 l20 -6 l6 15 l-18 5Z" fill="#2e2244" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/></g>
      <g class="bv-deb" style="animation-duration:13s;animation-delay:-5s"><path d="M606 700 l13 -3 l3 11 l-12 2Z" fill="#221a34" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/></g>
      <path d="M70 562 V320 Q70 196 210 186 Q350 196 350 320 V562Z" fill="url(#bxStone)" stroke="${K}" stroke-width="7"/>
      ${[[74, 360], [74, 440], [74, 520], [316, 360], [316, 440], [316, 520]].map(([x, y]) => `<path d="M${x} ${y} H${x + 30}" stroke="${K}" stroke-width="3" opacity=".45"/>`).join('')}
      <path d="M96 300 Q112 220 190 204 M120 214 L104 238 M300 214 L318 238" stroke="${K}" stroke-width="3" fill="none" opacity=".4"/>
      <path d="M108 562 V332 Q108 232 210 226 Q312 232 312 332 V562Z" fill="url(#bxIn)" stroke="${K}" stroke-width="5"/>
      <ellipse cx="210" cy="540" rx="80" ry="16" fill="url(#bxPool)" stroke="${K}" stroke-width="3.4"/><path d="M160 538 Q200 532 236 536" stroke="#fffbe8" stroke-width="2" fill="none" opacity=".7" stroke-linecap="round"/>
      <path d="M196 226 L210 196 L224 226" fill="#ffcf5a" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><circle cx="210" cy="200" r="5" fill="#fff6c8" stroke="${K}" stroke-width="2.4"/>
      <path d="M86 320 Q92 230 180 208" stroke="#fff" stroke-width="2.4" fill="none" opacity=".14" stroke-linecap="round"/>
      <path d="M50 562 H370 V586 H50Z" fill="#4a3266" stroke="${K}" stroke-width="5"/><path d="M30 586 H390 V610 H30Z" fill="#3a2652" stroke="${K}" stroke-width="5"/><path d="M56 568 H364" stroke="#ffd880" stroke-width="2.4" opacity=".4"/>
      <path d="M108 562 L40 760 H460 L312 562Z" fill="#ffd880" opacity=".12"/>
      ${lamp(30, 456, .95)}${lamp(400, 470, .95)}
      ${ev2Motes(R, 20, '#ffe9a8', 40, 480, 240, 640)}`); };
  return o;
})();
for(const k in BVBG) EVBG2['bv_' + k] = BVBG[k];

/* ---------------------------------------------------------------- Bildschirm */
function bvHtml(fin, key){
  const T = BV_TXT[key], opts = bvOpts(fin), me = (S.party || []).find(mine), slots = playerSlots(), multi = slots.length > 1, V = S.deeperVote || {};
  const myV = me ? V[S.roles[me]] : null, n = slots.filter(sl => V[sl]).length;
  const pips = id => slots.filter(sl => V[sl] === id).map(sl => `<span class="vpip" style="--vc:${voteColor(sl)}" title="${pName(sl)}">${(pName(sl) || '?').trim().charAt(0).toUpperCase()}</span>`).join('');
  const objs = opts.map(o => ev2Obj(o, `vote${myV === o.id ? ' mine' : ''}`, multi ? pips(o.id) : '')).join('');
  const title = fin ? T.title : `${(BIOMES[S.biome] || {}).name || 'The Biome'} Cleared`, kick = fin ? T.kick : 'The Descent';
  const note = multi ? `Vote together – ${n}/${slots.length} voted. ${fin ? 'The run only ends if everyone chooses to leave.' : 'The run only ends if everyone chooses to end it.'}` : '';
  return `<div class="ev2-scroll"><div class="evx-main ev2-main"><div class="evx-kicker">${kick}</div><h1>${title}</h1><div class="evx-story">${T.p.map(p => `<p>${p}</p>`).join('')}</div>
    <div class="ev2-objs n2">${objs}</div>${note ? `<p class="evx-note">${note}</p>` : ''}</div></div>`;
}
function bvScene(cls, key, ac){
  const cls0 = 'show event evx ev2 evx-bossvote ' + cls; if(roomScreen.className !== cls0) roomScreen.className = cls0;
  roomScreen.style.setProperty('--ac', ac);
  if(!roomScreen.querySelector(`.evx-bg[data-t="bv_${key}"]`)) roomScreen.innerHTML = `<div class="evx-bg" data-t="bv_${key}">${EVBG2['bv_' + key]()}</div><div class="evx-shade"></div><div class="ev2-over"></div><div class="evx-ui"></div>`;
  return roomScreen.querySelector('.evx-ui');
}
function bvShow(){
  if(bvLock.fx) return;
  const fin = finRoom(), key = bvKey(), first = !roomScreen.classList.contains('evx-bossvote');
  const ui = bvScene(fin ? 'bv-fin' : 'bv-biome', key, fin ? '#ffcf5a' : ((BIOMES[S.biome] || {}).color || '#ffd35a'));
  const html = bvHtml(fin, key);
  if(ui._h !== html){
    const had = ui._h ? new Set([...ui.querySelectorAll('.vpip')].map(el => (el.closest('[data-v]') || {dataset:{}}).dataset.v + '|' + el.title)) : null;
    ui.innerHTML = html; ui._h = html;
    if(had) ui.querySelectorAll('.vpip').forEach(el => { if(had.has((el.closest('[data-v]') || {dataset:{}}).dataset.v + '|' + el.title)) el.style.animation = 'none'; });
  }
  const me = (S.party || []).find(mine), myV = me ? (S.deeperVote || {})[S.roles[me]] : null;
  roomScreen.querySelectorAll('.ev2-obj.vote').forEach(b => b.onclick = () => { if(!b.disabled && me && !busy() && myV !== b.dataset.v) dispatch({t:'deeper', h:me, go:b.dataset.v === 'go'}); });
  if(fin && first && !PREVIEW && !FASTFWD) try { EVOFX.snd('bell'); } catch(e){}
}
showDeeperChoice = function(){
  S.phase = 'deeper'; S.deeperVote = S.deeperVote || {}; refreshUI();
  hideAllScreens(); bvShow();
};

/* ---------------------------------------------------------------- Auswahl-Animation (bei der Aufloesung, auf jedem Client) */
{ const R = EVOFX.R;
  R['bossvote.go'] = c => { const d = 1300, m = c.o; c.dim(.45, 0, d);
    c.rise({s:100, n:16, shape:'petal', cols:['#ffe9a8', '#fff', c.ac], x:m.x, y:m.y - 10, w:140, spd:-220, size:5, life:1100, grav:420, stagger:300, spin:5});
    c.glow(m.x, m.y, 150, 'rgba(255,207,106,.8)', 100, 1000, .6); c.ring(m.x, m.y, 20, 140, c.ac, 5, 0, 800); c.snd(0, 'whoosh'); c.snd(250, 'rift'); return d; };
  R['bossvote.end'] = c => { const d = 1200, m = c.o; c.dim(.3, 0, d); c.wash('rgba(255,236,170,1)', .35, 0, d);
    c.rays(m.x, m.y - 40, 8, 'rgba(255,240,180,.9)', 260, 0, d, false, 0);
    c.rise({s:150, n:14, shape:'mote', cols:['#fff6c0', '#fff'], x:m.x, y:m.y + 20, w:120, spd:260, size:4, life:900, grav:-80, stagger:300}); c.snd(0, 'leave'); c.snd(300, 'chime'); return d; };
  R['bossvote.fin.end'] = c => { const d = 1400, m = c.o; c.dim(.25, 0, d); c.wash('rgba(255,240,190,1)', .4, 0, d);
    c.rays(m.x, m.y - 60, 10, 'rgba(255,244,200,.9)', 320, 0, d, false, 0); c.glow(m.x, m.y, 170, 'rgba(255,240,180,.9)', 0, 1100, .6);
    c.rise({s:150, n:16, shape:'mote', cols:['#fff6c0', '#fff'], x:m.x, y:m.y + 20, w:140, spd:280, size:4, life:1000, grav:-90, stagger:400}); c.snd(0, 'leave'); c.snd(300, 'chime'); return d; };
  R['bossvote.fin.go'] = c => { const d = 1800, m = c.o; c.dim(.6, 0, d, '10,2,24'); c.pulse();
    c.glow(m.x, m.y, 200, 'rgba(255,207,90,.8)', 100, 1200, .55);
    c.draw(500, 1200, (g, p) => { g.globalAlpha = Math.sin(Math.min(1, p) * Math.PI) * .8; const y = c.H * .3; g.translate(c.W / 2, y); g.fillStyle = '#ffcf5a'; g.beginPath(); g.moveTo(-170, 0); g.quadraticCurveTo(0, -40 * Math.sin(p * Math.PI), 170, 0); g.quadraticCurveTo(0, 14 * Math.sin(p * Math.PI), -170, 0); g.fill(); });
    c.ring(m.x, m.y, 30, 220, 'rgba(255,207,90,.8)', 5, 0, 900); c.shake(4, 500, 600); c.snd(0, 'rift'); c.snd(700, 'bell'); return d; };
}
async function bvResolveFx(end){
  if(PREVIEW || FASTFWD || (typeof C3SV !== 'undefined' && C3SV.resuming)) return;
  const fin = finRoom(), id = end ? 'end' : 'go', el = roomScreen.querySelector(`.ev2-obj[data-v="${id}"]`);
  bvLock.fx = true;
  try { await EVOFX.play('bossvote', (fin ? 'fin.' : '') + id, {el, v:id}); } catch(e){} finally { bvLock.fx = false; }
}

/* ---------------------------------------------------------------- Run-Zustand S.fin */
function finLeave(){ if(finRoom()) S.fin = {st:'left', ready:{}}; }
function finDescend(){            // aus der 'deeper'-Aktion: true = Zweig uebernommen
  if(!finRoom()) return false;
  S.fin = {st:'sanctum', ready:{}}; S.phase = 'finsanctum'; fin3Init();   // S.fin.st = 'sanctum' steht, bevor der Bildschirm erscheint (Hook fuer die Run-Rauten)
  hideAllScreens(); hideEventScreens(); refreshUI(); finShowSanctum(); return true;
}
function finEndRun(){             // Boss in Raum >= 40 besiegt, ohne offene Abstimmung
  if(S.fin && S.fin.st === 'boss') S.fin.st = 'won';
  return runWon();
}
function finStartBoss(){
  S.fin.st = 'boss'; S.fin.ready = {};
  return startFight('boss');      // PLATZHALTER: Stellvertreter-Boss des vierten Bioms, bis Ommathra (Paket 4) existiert
}
function finReadyAct(a){
  if(S.phase !== 'finsanctum' || !S.fin) return;
  if(a.op) return fin3Act(a);                 // Upgrade/Remove im Sanctum (c30/finsanctum.js)
  if(a.h && S.roles[a.h]) S.fin.ready[S.roles[a.h]] = !S.fin.ready[S.roles[a.h]] || !!a.on;
  if(!playerSlots().every(sl => S.fin.ready[sl])) return refreshUI();
  return finStartBoss();
}
function finShowSanctum(){ return fin3Show(); }      // Bildschirm: c30/finsanctum.js

/* Haken */
{ const _pf = postFlow; postFlow = function(){ if(S.phase === 'finsanctum'){ if(busy() || menuOpen()) return; return finShowSanctum(); } return _pf.apply(this, arguments); }; }
{ const _ss = c3SnapScreen; c3SnapScreen = function(){ const r = _ss.apply(this, arguments); try { if(S.phase === 'finsanctum') finShowSanctum(); } catch(e){} return r; }; }
{ const _em = enterMap; enterMap = function(){
    if(finOpen() && S.deeperFor !== S.room){ S.post = {}; return showDeeperChoice(); }      // nach dem Raum-40-Boss: Abstimmung statt Karte
    return _em.apply(this, arguments); }; }
{ const _df = defeat; defeat = function(){ try { if(S.fin && S.fin.st === 'boss') S.fin.st = 'lost'; } catch(e){} return _df.apply(this, arguments); }; }
{ const _rr = resetRunState; resetRunState = function(){ try { delete S.fin; } catch(e){} return _rr.apply(this, arguments); }; }

/* Optik */
{ const st = document.createElement('style'); st.id = 'bvCss'; st.textContent = `
.evx-bossvote .evx-main h1{text-shadow:0 2px 14px rgba(0,0,0,.7)}
.bv-fin .evx-bg svg .bv-deb{animation:bvDrift 9s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center}
.bv-fin .evx-bg svg .bv-lant{animation:bvFlick 2.6s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 0}
.bv-fin .evx-bg svg .bv-vd{animation:bvVoid 24s ease-in-out infinite alternate}
.bv-fin .evx-bg svg .bv-neb{animation:bvNeb 22s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center}
.evx-bossvote .evx-bg svg .bv-breath{animation:bvBreath 5.2s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
@keyframes bvDrift{from{transform:translate(0,0) rotate(0)}to{transform:translate(10px,-14px) rotate(8deg)}}
@keyframes bvFlick{0%,100%{opacity:1}45%{opacity:.82}60%{opacity:.95}}
@keyframes bvVoid{0%{transform:translate(0,0);opacity:var(--o0)}50%{opacity:var(--o1)}100%{transform:translate(var(--dx),var(--dy));opacity:var(--o0)}}
@keyframes bvNeb{from{transform:scale(1) translate(0,0);opacity:.55}to{transform:scale(1.08) translate(-18px,8px);opacity:.9}}
@keyframes bvBreath{0%,100%{opacity:.05;transform:translateY(0) scale(.92)}50%{opacity:.22;transform:translateY(-10px) scale(1.06)}}
@media (prefers-reduced-motion:reduce){.evx-bossvote .evx-bg svg *{animation:none!important}}`; document.head.appendChild(st); }
