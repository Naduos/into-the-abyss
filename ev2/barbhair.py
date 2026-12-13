# Barbar: natürliche Haare, mit Wut Super-Saiyajin-Stacheln; runde Schultern (Deltamuskel, keine Spitzen); Bizeps wächst mit der Wut
R("""  const B = SPEC_ART.barbarian;
""", r"""  {
    const SK = '#d9a074', SO = '#6b3e22', HC = '#7a3d14';
    const capOld = '<path d="M52 34 Q48 10 70 12 Q94 10 88 36 Q84 22 70 22 Q58 22 52 34Z" fill="#7a3d14"/>';
    const lockOld = '<path d="M52 34 Q42 44 46 56 M88 36 Q98 46 94 58" stroke="#7a3d14" stroke-width="6" fill="none" stroke-linecap="round"/>';
    const shOld = '<ellipse cx="44" cy="66" rx="12" ry="10" fill="#d9a074" stroke="#6b3e22" stroke-width="2"/><ellipse cx="96" cy="66" rx="12" ry="10" fill="#d9a074" stroke="#6b3e22" stroke-width="2"/>';
    const armR = '<path d="M104 70 Q112 86 104 100" stroke="#d9a074" stroke-width="13" fill="none" stroke-linecap="round"/>';
    const f1 = v => (+v).toFixed(1);
    const HD = '#5e2a0c', HL = '#b56c34', HO = '#2a1004', HS = '#4a1e06';
    // Haaransatz (Stirn) – in allen Stufen gleich, rahmt das Gesicht
    const LINE = 'Q86 31 84 28 Q83 31 80.5 33.5 Q80 29 77 26.5 Q72 26 68 24.5 Q63 28 59 32.5 Q59 28 57.5 26.5 Q55 29 53 35';
    const front0 = `M52.5 38 Q51 28 55 22 C59 16 65 15 70 15.5 C77 15 84 17 87 24 Q89 30 87.5 38 ${LINE}Z`;
    const back0 = 'M70 13 C61 12.5 53 15 50 22 Q47.5 27 48.5 33 Q48.5 38 50.5 43 Q52 40 53 37.5 L87 37.5 Q88 40 89.5 43 Q91.5 38 91.5 33 Q92.5 27 90 22 C87 15 79 12.5 70 13Z';
    const strands0 = 'M60 18 Q56.5 22 57.5 26.5 M65.5 16.3 Q63 21 65 24.8 M76 16.4 Q80 20.5 79.5 27.5 M82 19 Q86 24 85.5 30';
    const locksN = '';
    const headAnchor = '<ellipse cx="70" cy="40" rx="17" ry="19" fill="#d9a074" stroke="#6b3e22" stroke-width="2"/>';
    // Stachel-Silhouette: Täler auf einem Kreis, Spitzen nach außen/oben
    const spikePath = (cx, cy, r, spikes, k, H, lean = 1) => { const P = (a, rr) => { const t = a * Math.PI / 180; return [cx + rr * Math.sin(t), cy - rr * Math.cos(t)]; };
      let d = '', tips = [];
      spikes.forEach(([a, f, hw], i) => { const [v1x, v1y] = P(a - hw, r), [v2x, v2y] = P(a + hw, r), t = a * Math.PI / 180;
        let dx = Math.sin(t) * (1 - k), dy = -Math.cos(t) * (1 - k) - k; const m = Math.hypot(dx, dy); dx /= m; dy /= m;
        const [bx, by] = P(a, r), l = H * f, tx = bx + dx * l + Math.sin(t) * l * .12 * lean, ty = by + dy * l;
        const c1x = v1x + (tx - v1x) * .45 - dy * hw * .05 * 0, c1y = v1y + (ty - v1y) * .45, c2x = v2x + (tx - v2x) * .45, c2y = v2y + (ty - v2y) * .45;
        const nx = -dy, ny = dx, bulge = hw * .09;
        d += (i ? ' L' : 'M') + f1(v1x) + ' ' + f1(v1y) + ` Q${f1(c1x - nx * bulge * r / 10)} ${f1(c1y - ny * bulge * r / 10)} ${f1(tx)} ${f1(ty)} Q${f1(c2x + nx * bulge * r / 10)} ${f1(c2y + ny * bulge * r / 10)} ${f1(v2x)} ${f1(v2y)}`;
        tips.push([bx, by, tx, ty]); });
      return { d, tips }; };
    const B0 = spikePath(70, 37, 17, [[-100, .6, 9], [-74, .9, 12], [-48, 1, 12], [-20, 1.1, 13], [8, 1.05, 13], [36, .95, 12], [62, .9, 12], [92, .6, 9]], .05, 6, 2.2);
    const F0 = spikePath(70, 36, 15.5, [[-64, .8, 13], [-34, 1, 15], [-4, 1.1, 16], [26, 1, 15], [56, .8, 14]], .1, 4.2, 2.5);
    const hairBack0 = `<g class="kr-hb"><path d="${B0.d} L84 44 L56 44Z" fill="${HD}" stroke="${HO}" stroke-width="1" stroke-linejoin="round"/></g>`;
    const hairN = `<g class="kr-hair"><path d="${F0.d.replace(/^M/, 'M53 35 Q51.8 31 ')} Q88.2 30 87 35 ${LINE}Z" fill="${HC}" stroke="${HO}" stroke-width="1" stroke-linejoin="round"/><path d="${F0.tips.map(([bx, by, tx, ty]) => `M${f1(bx + (70 - bx) * .25)} ${f1(by + 6)} Q${f1(bx)} ${f1(by)} ${f1(bx + (tx - bx) * .6)} ${f1(by + (ty - by) * .6)}`).join(' ')}" stroke="${HS}" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".8"/><path d="M60.5 21 Q68 17.5 77 19.5" stroke="${HL}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".6"/></g>`;
    const onHead = (a, r = 16.5) => { const t = a * Math.PI / 180; return [70 + r * Math.sin(t), 38 - r * Math.cos(t)]; };
    // Muskel-Arme: ein durchgehender Umriss je Arm (Schulter → Bizeps/Trizeps → Ellbogen → Unterarm), Muskeln wachsen mit der Wut
    const BG = [0, .9, 1.8, 2.8];
    const armGeo = b => ({
      fill:`M35 68 C27.5 ${f1(72 - b * .3)} ${f1(25.2 - b * .7)} ${f1(80)} 28 88 C${f1(27.2 - b * .45)} 92 ${f1(29.4 - b * .45)} 97 33.5 102 L42.5 101 C43.6 98 42.8 93 40.6 88 C${f1(45.6 + b)} ${f1(83)} ${f1(46 + b)} ${f1(73.5)} 45 69 Q40 73.5 35 68Z`,
      edge:`M35 68 C27.5 ${f1(72 - b * .3)} ${f1(25.2 - b * .7)} 80 28 88 C${f1(27.2 - b * .45)} 92 ${f1(29.4 - b * .45)} 97 33.5 102 M42.5 101 C43.6 98 42.8 93 40.6 88 C${f1(45.6 + b)} 83 ${f1(46 + b)} 73.5 45 69`,
      lines:`M38.6 86.6 Q${f1(42 + b * .5)} 86 ${f1(43.4 + b * .7)} 81.5 M34.6 75.5 Q${f1(33.2 - b * .2)} 81 34.4 86.5 M31.6 90.5 Q30.9 95 33 99.5`,
      hl:`M40.2 73.2 Q${f1(43.8 + b * .6)} 75 ${f1(44 + b * .6)} 79.5 M29.4 79 Q29 75.5 31.6 72.5`,
      vein:`M${f1(41.6 + b * .4)} 75 Q${f1(40.2 + b * .4)} 78.5 ${f1(42 + b * .4)} 82.5 M36.4 91 Q38 94.2 36.6 98`});
    const mirror = d => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => `${f1(140 - +x)} ${f1(66 + (+y - 66) * .88)}`);
    // Schulter: runder Deltamuskel über dem Bizeps-Ansatz, deckt die Rumpfkante; Kontur setzt tangential an der Rumpf-Oberkante an und läuft tangential in die Bizeps-Außenkante (keine Spitzen). kr-strap: Platz für den Gurt (art4), Schulterkontur liegt darüber
    const SH_L = 'M52.7 59.6 C46 61.1 34.5 62 30.3 71.4 Q33 76 39.5 75 Q43.5 74.6 48.3 73.4 L48.6 66 Q50.5 62.4 53.4 61 L52.7 59.6Z', SH_LO = 'M52.7 59.6 C46 61.1 34.5 62 30.3 71.4', SH_LC = 'M40.5 66.5 Q43.6 70.2 42.6 74';
    const mirS = d => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => `${f1(140 - +x)} ${f1(59.6 + (+y - 59.6) * .945)}`);   // rechts: Ansatz bleibt auf der Rumpf-Oberkante, Ende trifft den (gestauchten) rechten Bizeps
    const SH_D = SH_L + ' ' + mirS(SH_L), SH_O = SH_LO + ' ' + mirS(SH_LO), SH_C = SH_LC + ' ' + mirS(SH_LC);
    const SH_SH = 'M87.3 59.6 L94.3 60.95 L94 61 L93.5 72.9 L91.7 72.6 L91.4 65.6 Q89.5 62.25 86.6 60.9Z';   // Brustschatten des Rumpfs (rechts) läuft über den inneren Schulterteil weiter
    const PIT = [[46.1, 3.8], [46.1, 3.3], [46.8, 2.7], [47.2, 2.6]];   // Achsel: Rumpfkante + Bizeps-Innenkante enden unter der Schulter rund statt abgeschnitten
    window.krBicep = (st, fill) => { const G = armGeo(BG[st]);
      const arm = g => fill ? `<path d="${g.fill}" fill="${fill}"/>`
        : `<path d="${g.fill}" fill="${SK}"/><path d="${g.edge}" stroke="${SO}" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="${g.lines}" stroke="#a96d44" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="${g.hl}" stroke="#f3cba3" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".75"/>` + (st >= 2 ? `<path d="${g.vein}" stroke="#9a1a10" stroke-width="1" fill="none" opacity="${(.22 * st).toFixed(2)}"/>` : '');
      const R = {fill:mirror(G.fill), edge:mirror(G.edge), lines:mirror(G.lines), hl:mirror(G.hl), vein:mirror(G.vein)};
      const sh = fill ? `<path d="${SH_D}" fill="${fill}"/>` : `<g class="kr-sh"><path d="${SH_D}" fill="${SK}"/><path d="${SH_SH}" fill="#7a3e1c" opacity=".16"/><path d="${SH_C}" stroke="#a96d44" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".75"/><g class="kr-strap"></g><path d="${SH_O}" stroke="${SO}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M${PIT[st][0]} 76.5 L${PIT[st][0]} 73.6 M${f1(140 - PIT[st][0])} 75.7 L${f1(140 - PIT[st][0])} 72.9" stroke="${SO}" stroke-width="${PIT[st][1]}" fill="none" stroke-linecap="round"/></g>`;
      return `<g class="kr-bicep">${arm(G)}${arm(R)}</g>${sh}`; };
    const armL13 = '<path d="M36 70 Q28 92 38 104" stroke="#d9a074" stroke-width="13" fill="none" stroke-linecap="round"/>';
    const SPK = [0, 9, 15, 22];
    window.krHairSpikes = st => {
      const H = SPK[st], k = [0, .3, .45, .58][st];
      const BS = [[-96, .5, 9], [-72, .72, 12], [-46, .9, 12], [-18, 1, 13], [12, 1.02, 13], [40, .92, 12], [66, .74, 12], [92, .5, 9]];
      const FS = [[-66, .5, 13], [-36, .62, 15], [-4, .7, 16], [28, .64, 15], [60, .5, 14]];
      const B = spikePath(70, 37, 17, BS, k, H), F = spikePath(70, 36, 15.5, FS, k, H * .78);
      const back = B.d + ' L84 44 L56 44Z';
      const [fl] = onHead(-100, 16), front = F.d.replace(/^M/, 'M53 35 Q51.8 31 ') + ` Q88.2 30 87 35 ${LINE}Z`;
      const strands = F.tips.map(([bx, by, tx, ty]) => `M${f1(bx + (70 - bx) * .25)} ${f1(by + 6)} Q${f1(bx)} ${f1(by)} ${f1(bx + (tx - bx) * .7)} ${f1(by + (ty - by) * .7)}`).join(' ');
      const gid = 'krhg' + st, bid = 'krhb' + st, tipC = ['', '#9a4c1c', '#b8501e', '#ff8a2a'][st], btip = ['', '#6e3212', '#8a3412', '#d0441a'][st];
      const defs = `<defs><linearGradient id="${gid}" x1="0" y1="1" x2="0" y2="0"><stop offset=".35" stop-color="${HC}"/><stop offset="1" stop-color="${tipC}"/></linearGradient><linearGradient id="${bid}" x1="0" y1="1" x2="0" y2="0"><stop offset=".3" stop-color="${HD}"/><stop offset="1" stop-color="${btip}"/></linearGradient></defs>`;
      const glow = st === 3 ? ` style="filter:drop-shadow(0 0 1.6px #ff6a1a)"` : '';
      const sway = st >= 2 ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 -${st === 3 ? .7 : .35};0 0" dur="${st === 3 ? .5 : 1}s" repeatCount="indefinite"/>` : '';
      const sparks = st === 3 ? B.tips.filter((_, i) => i % 2).map(([, , x, y], i) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="1.1" fill="#ffc06a" opacity="0"><animate attributeName="cy" values="${f1(y)};${f1(y - 11)}" dur="1.3s" begin="${(i * .33).toFixed(2)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;0" dur="1.3s" begin="${(i * .33).toFixed(2)}s" repeatCount="indefinite"/></circle>`).join('') : '';
      const hlp = F.tips.slice(1, 4).map(([bx, by, tx, ty]) => `M${f1(bx - 2)} ${f1(by - 1)} Q${f1(bx - 2.5 + (tx - bx) * .4)} ${f1(by + (ty - by) * .45)} ${f1(bx - 1 + (tx - bx) * .75)} ${f1(by + (ty - by) * .75)}`).join(' ');
      return { back:`<g class="kr-hb kr-hb${st}"${glow}>${defs}<g>${sway}<path d="${back}" fill="url(#${bid})" stroke="${HO}" stroke-width="1" stroke-linejoin="round"/></g></g>`,
               front:`<g class="kr-hair kr-hair${st}"><g>${sway}<path d="${front}" fill="url(#${gid})" stroke="${HO}" stroke-width="1" stroke-linejoin="round"/><path d="${strands}" stroke="${HS}" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".8"/><path d="${hlp}" stroke="${st === 3 ? '#ffd090' : HL}" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".6"/></g>${sparks}</g>` };
    };
    window.krArtStage = (a, st) => { if(!st) return a; const H = krHairSpikes(st); return a.replace(hairBack0, H.back).replace(hairN, H.front).replace(krBicep(0), krBicep(st)); };
    let A = SPEC_ART.barbarian;
    if(![capOld, lockOld, shOld, armR, headAnchor].every(x => A.includes(x))) console.warn('barbhair anchors missing');
    A = A.replace(headAnchor, hairBack0 + headAnchor).replace(capOld, hairN).replace(lockOld, locksN).replace(shOld, '').replace(armR + '', krBicep(0)).replace(armL13, '');
    SPEC_ART.barbarian = A; try { SPEC_ART_BASE.barbarian = A; } catch(e){}
  }
  const B = SPEC_ART.barbarian;
""")
R("""    let a = B.replace(brows, browsS[st]).replace(eyes, eyesS[st]).replace(paint, paintS[st] + mouth[st]);""",
"""    let a = krArtStage(B, st).replace(brows, browsS[st]).replace(eyes, eyesS[st]).replace(paint, paintS[st] + mouth[st]);""")
R("""<ellipse cx="44" cy="66" rx="12" ry="10"/><ellipse cx="96" cy="66" rx="12" ry="10"/>""",
"""${krBicep(o > .15 ? 3 : 2, '#ff2a10')}""")

R("""    SPEC_ART['barbarian_' + st] = a;
  }
""", """    SPEC_ART['barbarian_' + st] = a;
  }
  { const mouth0 = '<path d="M64.5 51.2 Q70 52.6 75.5 51.2" stroke="#3a1a08" stroke-width="2" fill="none" stroke-linecap="round"/>';   // Grundzustand: Mund, keine blaue Bemalung
    SPEC_ART.barbarian = SPEC_ART.barbarian.replace(paint, mouth0); try { SPEC_ART_BASE.barbarian = SPEC_ART.barbarian; } catch(e){} }
""")
