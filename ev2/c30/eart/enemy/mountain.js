/* === ENTWURF Biom „The Shattered Peaks“ (intern mountain): Körper golem, dwarf ===
   Normale Gegner: Granite Sentinel, Dwarf Shieldwall, Runesmith Cleric, Lichen Golem, Obsidian Hexstone, Deep Delver Hexer,
   Thunder Rune-Priest, Magma Golem, Dwarf Crossbowman, Boulder Hurler, Golem Shaper, Earthcaller, Dwarf Slayer, Avalanche Golem,
   Crystal Golem, Dwarf Cutthroat (+ Diener Pebble Golem).
   Design wie bisher: Golems aus Steinblöcken (Rumpf m, Arme/Kopf a, leuchtende Risse a2, Schlitzaugen e),
   Zwerge: Kittel (a), Gürtel mit Goldschnalle, jeder Zwerg mit eigenem Kopf (DWARF_LOOK, DWARF_HEAD – auch für die Elite-Zwerge).
   Kleine Eigenheiten: lichen = Moosflecken, crystal = Kristallzacken, avalanche = Schneekappe, magma = glühende Risse, obsidian = Splitterkanten. */
/* ---------- Zwergenköpfe (gemeinsam für normale Zwerge und Elites) ----------
   DWARF_HEAD.draw(H, id, o, x, y, s): H = Helfer (EA2 oder EBA), Ursprung = Augenlinie Mitte, s = Maßstab (normal 1, Elite 1.2).
   Bart wächst aus den Koteletten unter dem Helmrand, Oberkante umrahmt die Wangen; Schnurrbart sitzt auf dem Bart, Nase darüber.
   o: skin, beard, beardD, hair (Brauen/Haare, sonst Bartfarbe), W (halbe Gesichtsbreite), jaw ('round'|'square'|'long'),
      bst Bartform ('spade'|'long'|'fork'|'box'|'braid'|'twin'|'wild'|'short'), st Schnurrbart ('walrus'|'handle'|'droop'|'curl'|'thin'),
      nose ('bulb'|'broad'|'hook'|'long'|'button'|'crook'), brow ('bushy'|'angry'|'raised'|'uni'|'old'), eye {c, squint, patch, glow, old},
      helm ('dome'|'nasal'|'horned'|'crown'|'winged'|'cap'|'hood'|'mohawk'|'mitre'|'fur'|'miner'), hc/hcD Helmfarben, ring Ringfarbe,
      mouth ('grim'|'grin'|'snarl'|'none'), age (Falten 0–2), scar, tattoo. */
const DWARF_HEAD = (() => {
  const draw = (H, id, o, x, y, s = 1) => {
    const {P, C, E, line, hl, mix, lt, lg, rg, OL} = H, q = id + 'dh';
    const W = o.W || 18, sk = o.skin, skD = mix(sk, '#5a2a1a', .32), bd = o.beard, bdD = o.beardD || mix(bd, '#1a0e08', .45), hair = o.hair || bd;
    const hc = o.hc || '#b8bec8', hcD = o.hcD || mix(hc, '#1a1a22', .55), ring = o.ring || '#f0c040';
    const defs = `<defs>${rg(q + 's', lt(sk, .14), mix(sk, '#7a3a2a', .14), .4, .3, .85)}${lg(q + 'b', lt(bd, .18), bdD)}${lg(q + 'h', lt(hc, .32), hcD, false)}${lg(q + 'r', '#ffe490', '#b07a1a')}</defs>`;
    const SK = `url(#${q}s)`, BD = `url(#${q}b)`, HM = `url(#${q}h)`, RG = `url(#${q}r)`;
    let g = '';
    /* ---- Ohren (nur ohne geschlossenen Helm sichtbar) ---- */
    const ears = ['cap', 'mohawk', 'nasal', 'miner', 'winged', 'bald', 'shaved'].includes(o.helm);
    if(ears) g += [-1, 1].map(k => P(`M${k * (W - 1)} -6 Q${k * (W + 6)} -9 ${k * (W + 5)} -1 Q${k * (W + 4)} 4 ${k * (W - 1)} 3Z`, k < 0 ? lt(sk, .05) : skD, 1.5) + line(`M${k * (W + 1)} -4 Q${k * (W + 3.5)} -4 ${k * (W + 3)} 0`, skD, 1, .8)).join('');
    /* ---- Gesicht ---- */
    const jw = o.jaw === 'square' ? 2 : o.jaw === 'long' ? -2 : 0, cy = o.jaw === 'long' ? 20 : 17;
    g += P(`M${-W} -8 Q${-W} -27 0 -27 Q${W} -27 ${W} -8 L${W + jw} 8 Q${W - 2 + jw} ${cy} 0 ${cy + 1} Q${-W + 2 - jw} ${cy} ${-W - jw} 8Z`, SK, 2);
    g += `<path d="M${W - 5} -8 Q${W - 2} 2 ${W - 6} 10 L${W + jw} 8 L${W} -8Z" fill="${skD}" opacity=".35"/>`;
    /* Wangen: leicht gerötet, sitzen auf der Bart-Oberkante */
    g += E(-10, 6.5, 4.6, 3, mix(sk, '#e0604a', .35), 0, ' opacity=".55"') + E(10, 6.5, 4.6, 3, mix(sk, '#e0604a', .35), 0, ' opacity=".45"');
    /* ---- Bart ---- */
    const top = -7, ch = o.cheek || 8;           // Koteletten oben (unter dem Helmrand), Wangenlinie
    const inner = `L${W - 2.6} ${top} Q${W - 1} ${ch - 2} ${W - 6} ${ch + 1} Q${W - 10} ${ch + 2.5} ${5} ${ch + 1.5} Q2 ${ch + 2} 0 ${ch + 3} Q-2 ${ch + 2} -5 ${ch + 1.5} Q${-W + 10} ${ch + 2.5} ${-W + 6} ${ch + 1} Q${-W + 1} ${ch - 2} ${-W + 2.6} ${top}Z`;
    const L0 = `M${-W - 1.6} ${top}`, R0 = `${W + 1.6} ${top}`;
    const B = {
      spade: `${L0} Q${-W - 4} 14 ${-W - 3} 26 Q${-W - 1} 38 -12 42 Q-8 46 -4 43 Q0 47 4 43 Q8 46 12 42 Q${W + 1} 38 ${W + 3} 26 Q${W + 4} 14 ${R0}`,
      long:  `${L0} Q${-W - 3} 16 -14 30 Q-6 42 0 54 Q6 42 14 30 Q${W + 3} 16 ${R0}`,
      fork:  `${L0} Q${-W - 3} 16 ${-W + 1} 28 Q-14 38 -10 48 Q-6 40 0 32 Q6 40 10 48 Q14 38 ${W - 1} 28 Q${W + 3} 16 ${R0}`,
      box:   `${L0} Q${-W - 2.4} 12 ${-W - 1} 24 Q${-W + 2} 30 -8 30 L8 30 Q${W - 2} 30 ${W + 1} 24 Q${W + 2.4} 12 ${R0}`,
      braid: `${L0} Q${-W - 3} 14 ${-W + 1} 26 Q-10 34 -5 34 L5 34 Q10 34 ${W - 1} 26 Q${W + 3} 14 ${R0}`,
      twin:  `${L0} Q${-W - 3} 14 ${-W} 26 Q-14 34 -8 32 Q0 36 8 32 Q14 34 ${W} 26 Q${W + 3} 14 ${R0}`,
      wild:  `${L0} Q${-W - 5} 12 ${-W - 4} 24 L${-W - 1} 28 L${-W + 1} 36 L-10 34 L-7 42 L-3 37 L0 44 L3 37 L7 42 L10 34 L${W - 1} 36 L${W + 1} 28 L${W + 4} 24 Q${W + 5} 12 ${R0}`,
      big:   `${L0} Q${-W - 8} 10 ${-W - 7} 24 Q${-W - 5} 40 -6 44 Q0 46 6 44 Q${W + 5} 40 ${W + 7} 24 Q${W + 8} 10 ${R0}`,
      short: `${L0} Q${-W - 2} 10 ${-W + 1} 18 Q-8 25 0 25 Q8 25 ${W - 1} 18 Q${W + 2} 10 ${R0}`,
    };
    const bst = o.bst || 'spade';
    /* Zöpfe hinter dem Hauptbart (twin) bzw. davor (braid) */
    const braid = (bx, by, len, w) => { let t = ''; const n = Math.round(len / 6);
      for(let i = 0; i < n; i++){ const yy = by + i * 6, ww = w * (1 - i / n * .35); t += P(`M${bx - ww} ${yy} Q${bx} ${yy - 2} ${bx + ww} ${yy} Q${bx + ww + .6} ${yy + 4} ${bx} ${yy + 7} Q${bx - ww - .6} ${yy + 4} ${bx - ww} ${yy}Z`, BD, 1.4); }
      const ey = by + n * 6; return t + P(`M${bx - w * .7} ${ey - 1} L${bx + w * .7} ${ey - 1} L${bx + w * .6} ${ey + 3.4} L${bx - w * .6} ${ey + 3.4}Z`, RG, 1.2) + P(`M${bx - 2.6} ${ey + 3.2} Q${bx} ${ey + 9} ${bx + 2.6} ${ey + 3.2}Z`, BD, 1.2); };
    if(bst === 'twin') g += braid(-8, 30, 14, 4.6) + braid(8, 30, 14, 4.6);
    g += P(B[bst] + ' ' + inner, BD, 2.1);
    /* Strähnen */
    const strands = {spade:'M-11 18 Q-10 30 -8 38 M-3 16 Q-3 30 -2 40 M4 16 Q5 30 5 40 M11 18 Q11 30 9 38', long:'M-9 16 Q-7 30 -3 44 M0 16 V48 M9 16 Q7 30 3 44',
      fork:'M-12 18 Q-12 30 -10 42 M-4 16 Q-4 26 -2 32 M4 16 Q4 26 2 32 M12 18 Q12 30 10 42', box:'M-10 16 V26 M-3 15 V28 M4 15 V28 M10 16 V26',
      braid:'M-12 16 Q-11 24 -8 30 M-4 16 V30 M4 16 V30 M12 16 Q11 24 8 30', twin:'M-11 16 Q-10 24 -8 28 M0 16 V31 M11 16 Q10 24 8 28',
      big:'M-14 16 Q-14 30 -9 40 M-5 16 Q-5 32 -2 42 M5 16 Q5 32 2 42 M14 16 Q14 30 9 40', wild:'M-12 16 L-10 26 L-12 32 M-4 16 L-3 30 M4 16 L3 30 M12 16 L10 26 L12 32', short:'M-9 14 Q-8 19 -6 22 M0 14 V24 M9 14 Q8 19 6 22'}[bst];
    g += line(strands, bdD, 1.2, .7) + hl(`M${-W + 1} 4 Q${-W} 14 ${-W + 3} 22`, .22, 1);
    if(bst === 'braid') g += braid(0, 30, 16, 5.4);
    /* Bartringe an den Seiten (Koteletten-Zöpfchen) */
    if(o.sideRings) g += [-1, 1].map(k => P(`M${k * (W - 1)} 14 L${k * (W + 3)} 14 L${k * (W + 3)} 18 L${k * (W - 1)} 18Z`, RG, 1.1)).join('');
    /* ---- Mund (zwischen Schnurrbart und Bart) ---- */
    const mo = o.mouth || 'grim';
    if(mo === 'grin') g += P(`M-6 ${ch + 4} Q0 ${ch + 10} 6 ${ch + 4} Q0 ${ch + 6} -6 ${ch + 4}Z`, '#3a0e0a', 1.3) + P(`M-4.6 ${ch + 4.6} L4.6 ${ch + 4.6} L3.6 ${ch + 6.4} L-3.6 ${ch + 6.4}Z`, '#f4ecd8', 0);
    else if(mo === 'snarl') g += P(`M-5 ${ch + 5} Q0 ${ch + 3} 5 ${ch + 5} Q0 ${ch + 9} -5 ${ch + 5}Z`, '#3a0e0a', 1.3) + line(`M-3.4 ${ch + 5.2} L3.4 ${ch + 5.2}`, '#f4ecd8', 1.4);
    else if(mo === 'open') g += E(0, ch + 6, 3.6, 3.2, '#3a0e0a', 1.3);
    else if(mo === 'grim') g += line(`M-4 ${ch + 6.4} Q0 ${ch + 5} 4 ${ch + 6.4}`, OL, 1.6);
    /* ---- Schnurrbart (auf dem Bart, unter der Nase) ---- */
    const my = ch - 1, STA = {
      walrus: `M0 ${my} Q-7 ${my - 2} -13 ${my + 2} Q-16 ${my + 8} -12 ${my + 11} Q-10 ${my + 6} -4 ${my + 6} Q-1 ${my + 6} 0 ${my + 4.6} Q1 ${my + 6} 4 ${my + 6} Q10 ${my + 6} 12 ${my + 11} Q16 ${my + 8} 13 ${my + 2} Q7 ${my - 2} 0 ${my}Z`,
      handle: `M0 ${my} Q-8 ${my - 2} -14 ${my + 3} Q-18 ${my + 2} -19 ${my - 3} Q-22 ${my + 4} -15 ${my + 7} Q-8 ${my + 7} 0 ${my + 5} Q8 ${my + 7} 15 ${my + 7} Q22 ${my + 4} 19 ${my - 3} Q18 ${my + 2} 14 ${my + 3} Q8 ${my - 2} 0 ${my}Z`,
      droop:  `M0 ${my} Q-8 ${my - 2} -12 ${my + 3} Q-14 ${my + 12} -12 ${my + 22} Q-9 ${my + 14} -8 ${my + 7} Q-3 ${my + 6} 0 ${my + 4.4} Q3 ${my + 6} 8 ${my + 7} Q9 ${my + 14} 12 ${my + 22} Q14 ${my + 12} 12 ${my + 3} Q8 ${my - 2} 0 ${my}Z`,
      curl:   `M0 ${my} Q-7 ${my - 1.6} -11 ${my + 3} Q-12 ${my + 7} -15 ${my + 6} Q-12 ${my + 9.6} -8 ${my + 6} Q-3 ${my + 6} 0 ${my + 4.4} Q3 ${my + 6} 8 ${my + 6} Q12 ${my + 9.6} 15 ${my + 6} Q12 ${my + 7} 11 ${my + 3} Q7 ${my - 1.6} 0 ${my}Z`,
      thin:   `M0 ${my + 1} Q-6 ${my} -10 ${my + 3} Q-11 ${my + 5.4} -9 ${my + 5} Q-4 ${my + 4} 0 ${my + 4} Q4 ${my + 4} 9 ${my + 5} Q11 ${my + 5.4} 10 ${my + 3} Q6 ${my} 0 ${my + 1}Z`,
    };
    const st = o.st || 'walrus', stC = o.stC ? o.stC : lt(bd, .08);
    g += P(STA[st], stC, 1.6) + line(`M-3 ${my + 2} Q-7 ${my + 2} -10 ${my + 5} M3 ${my + 2} Q7 ${my + 2} 10 ${my + 5}`, bdD, 1, .6);
    if(st === 'droop' && o.stRings) g += [-1, 1].map(k => P(`M${k * 13.4} ${my + 15} L${k * 10.4} ${my + 15} L${k * 10.8} ${my + 18} L${k * 13} ${my + 18}Z`, RG, 1)).join('');
    /* ---- Nase (über dem Schnurrbart) ---- */
    const nc = o.noseC || mix(sk, '#d8503a', .3), nd = mix(nc, '#5a1a10', .3);
    const NO = {
      bulb:   () => E(-.6, ch - 3, 5.6, 4.8, nc, 1.7) + E(-2.4, ch - 5, 1.8, 1.2, '#fff', 0, ' opacity=".35"'),
      broad:  () => P(`M-2 ${ch - 11} Q-3 ${ch - 6} -7 ${ch - 3} Q-8 ${ch + 1} -3 ${ch} Q0 ${ch + 1.6} 3 ${ch} Q8 ${ch + 1} 7 ${ch - 3} Q3 ${ch - 6} 2 ${ch - 11}Z`, nc, 1.7) + C(-3.4, ch - 1.4, 1, nd, 0) + C(3, ch - 1.4, 1, nd, 0),
      hook:   () => P(`M1 ${ch - 12} Q-1 ${ch - 7} -6 ${ch - 2} Q-7 ${ch + 1} -3 ${ch + 1} Q0 ${ch + 1.4} 2.6 ${ch - .4} Q4 ${ch - 6} 3 ${ch - 12}Z`, nc, 1.7),
      long:   () => P(`M-1 ${ch - 12} Q-4 ${ch - 4} -5 ${ch - 1} Q-4 ${ch + 2.4} 0 ${ch + 2} Q4 ${ch + 2.4} 4 ${ch - 1} Q2 ${ch - 4} 1.4 ${ch - 12}Z`, nc, 1.7),
      button: () => E(-.4, ch - 2.4, 3.8, 3.2, nc, 1.6) + E(-1.6, ch - 3.6, 1.2, .8, '#fff', 0, ' opacity=".35"'),
      crook:  () => P(`M-1 ${ch - 12} Q-2 ${ch - 8} 1 ${ch - 6} Q-5 ${ch - 4} -5 ${ch - 1} Q-4 ${ch + 2} 0 ${ch + 1.6} Q5 ${ch + 2} 4.6 ${ch - 1.6} Q3 ${ch - 7} 2 ${ch - 12}Z`, nc, 1.7),
    };
    g += NO[o.nose || 'bulb']();
    /* ---- Augen ---- */
    const ey = 0, ex = o.ex || 7.6, ec = (o.eye && o.eye.c) || '#3a6ad8', EY = o.eye || {};
    const oneEye = (cx, k) => {
      if(EY.patch && k < 0) return '';
      if(EY.glow) return E(cx, ey, 4, 2.6, ec, 0, ' opacity=".35"') + E(cx, ey, 2.8, 1.9, ec, 1.3) + E(cx - .8, ey - .5, 1, .6, '#fff', 0, ' opacity=".8"');
      const ry = EY.squint && (EY.squint === k || EY.squint === 2) ? 1.3 : 2.9;
      return E(cx, ey, 3.3, ry, '#fbf4e4', 1.4) + (ry > 2 ? C(cx - 1, ey + .2, 1.9, ec, 0) + C(cx - 1.2, ey + .2, .9, OL, 0) + C(cx - 1.8, ey - .7, .5, '#fff', 0) : line(`M${cx - 2.6} ${ey} H${cx + 2.6}`, OL, 1.1))
        + (EY.old ? line(`M${cx - 3} ${ey + 3.6} Q${cx} ${ey + 5} ${cx + 3} ${ey + 3.6}`, skD, 1, .8) : ''); };
    g += oneEye(-ex, -1) + oneEye(ex, 1);
    if(EY.patch) g += line(`M${-W} -9 L${W * .3} ${-ey - 4} M${-W + 1} 3 L-2 -1`, '#1a1210', 1.6) + P(`M${-ex - 4.4} -3.4 Q${-ex} -5 ${-ex + 4.4} -3.4 L${-ex + 3.6} 3 Q${-ex} 5 ${-ex - 3.6} 3Z`, '#1e1614', 1.4);
    /* Falten */
    if(o.age) g += line(`M-3 -11 Q0 -12.6 3 -11 M-4 -14 Q0 -15.6 4 -14`, skD, 1, .7) + line(`M${-ex - 5} ${ey + 1} l-2.4 1.4 M${ex + 5} ${ey + 1} l2.4 1.4`, skD, 1, .8)
      + (o.age > 1 ? line(`M${-ex - 5} ${ey - 1.4} l-2.6 -.4 M${ex + 5} ${ey - 1.4} l2.6 -.4`, skD, 1, .8) : '');
    if(o.scar) g += line(`M${ex - 3} -8 L${ex + 3} 6`, '#a8403a', 1.6, .9) + line(`M${ex - 2} -5 l2.6 -.6 M${ex} 0 l2.6 -.6`, '#a8403a', 1, .8);
    if(o.tattoo) g += line('M0 -23 V-11 M0 -21 L-3.4 -17.6 M0 -21 L3.4 -17.6 M0 -15 L-3 -12.4 M0 -15 L3 -12.4', o.tattoo, 1.5, .85);
    /* ---- Helm / Kopfbedeckung ---- */
    const dome = (h = 30) => P(`M${-W - 2.4} -6 Q${-W - 2} ${-h} 0 ${-h - 1} Q${W + 2} ${-h} ${W + 2.4} -6Z`, HM, 2.1);
    const brim = (y0 = -9.6, y1 = -4.4, col) => P(`M${-W - 4.4} ${y0} H${W + 4.4} Q${W + 5.4} ${(y0 + y1) / 2} ${W + 4.4} ${y1} H${-W - 4.4} Q${-W - 5.4} ${(y0 + y1) / 2} ${-W - 4.4} ${y0}Z`, col || mix(hc, '#2a2a30', .25), 1.8)
      + [-W + 1, -W / 2.6, W / 2.6, W - 1].map(xx => C(xx, (y0 + y1) / 2, 1, mix(hc, '#000', .55), 0)).join('');
    const helms = {
      dome:   () => dome() + brim() + hl(`M${-W + 3} -16 Q${-W + 5} -25 -5 -28`, .3),
      nasal:  () => dome(31) + line(`M0 -31 V-9 M${-W + 2} -18 Q-8 -30 0 -31 Q8 -30 ${W - 2} -18`, mix(hc, '#000', .4), 1.4, .7) + brim(-10, -5)
                    + P('M-2.6 -6 H2.6 L2 3 Q0 4.4 -2 3Z', mix(hc, '#2a2a30', .2), 1.5) + hl(`M${-W + 3} -16 Q${-W + 5} -25 -5 -28`, .3),
      horned: () => [-1, 1].map(k => P(`M${k * (W - 1)} -18 Q${k * (W + 12)} -18 ${k * (W + 14)} -36 Q${k * (W + 7)} -26 ${k * (W - 2)} -26Z`, `url(#${q}hn)`, 1.8)
                    + line(`M${k * (W + 6)} -21 L${k * (W + 4)} -25 M${k * (W + 10)} -25 L${k * (W + 7)} -27`, '#a8906a', 1, .8)).join('') + dome() + brim() + hl(`M${-W + 3} -16 Q${-W + 5} -25 -5 -28`, .3),
      crown:  () => dome(26) + brim() + P(`M${-W + 2} -24 L${-W} -40 L-8 -31 L0 -44 L8 -31 L${W} -40 L${W - 2} -24Z`, RG, 1.8) + C(0, -28, 2.6, '#e8302a', 1.2)
                    + [[-W, -40], [0, -44], [W, -40]].map(([a, b]) => C(a, b, 2.1, '#e8302a', 1)).join('') + hl(`M${-W + 3} -14 Q${-W + 5} -21 -5 -24`, .3),
      winged: () => [-1, 1].map(k => P(`M${k * (W + 1)} -16 Q${k * (W + 8)} -30 ${k * (W + 4)} -42 Q${k * (W + 7)} -36 ${k * (W + 12)} -38 Q${k * (W + 10)} -32 ${k * (W + 15)} -30 Q${k * (W + 10)} -24 ${k * (W + 14)} -20 Q${k * (W + 8)} -18 ${k * (W + 1)} -12Z`, '#eef2f8', 1.6)
                    + line(`M${k * (W + 3)} -18 Q${k * (W + 7)} -26 ${k * (W + 6)} -36 M${k * (W + 4)} -16 Q${k * (W + 9)} -22 ${k * (W + 12)} -26`, '#9aa4b8', 1, .8)).join('') + dome(29) + brim() + C(0, -18, 3.6, RG, 1.3),
      cap:    () => P(`M${-W - 2} -6 Q${-W - 1} -26 0 -26 Q${W + 1} -26 ${W + 2} -6Z`, HM, 2) + line(`M0 -26 V-10`, hcD, 1.2, .7)
                    + P(`M${-W - 3.6} -12 Q0 -16 ${W + 3.6} -12 L${W + 3} -5 Q0 -8 ${-W - 3} -5Z`, mix(hc, '#000', .2), 1.8)
                    + (o.goggles ? [-1, 1].map(k => C(k * 7, -18, 4.4, '#c89030', 1.6) + C(k * 7, -18, 2.8, '#7ad0e0', 1) + C(k * 7 - 1, -19, .8, '#fff', 0, ' opacity=".8"')).join('') + line('M-2.6 -18 H2.6', OL, 1.6) : ''),
      hood:   () => P(`M${-W - 4} 2 Q${-W - 6} -22 0 -34 Q${W + 6} -22 ${W + 4} 2 Q${W + 1} -12 ${W - 3} -10 Q0 -15 ${-W + 3} -10 Q${-W - 1} -12 ${-W - 4} 2Z`, HM, 2)
                    + line(`M${-W - 1} -6 Q${-W} -20 0 -29 M6 -30 Q${W + 2} -22 ${W + 1} -8`, hcD, 1.2, .6),
      bald:   () => hl(`M-10 -22 Q-4 -26 2 -25`, .35, 1.2) + P(`M${-W + .6} -15 Q0 -18.6 ${W - .6} -15 L${W - .2} -11.4 Q0 -15 ${-W + .2} -11.4Z`, '#3a2a1a', 1.2)
                    + [-1, 1].map(k => C(k * 7.4, -15.6, 4.8, '#c89030', 1.6) + C(k * 7.4, -15.6, 3, '#7ad0e0', 1) + C(k * 7.4 - 1.2, -16.6, .9, '#fff', 0, ' opacity=".8"')).join('') + line('M-2.6 -15.6 H2.6', OL, 1.6),
      shaved: () => '',
      mohawk: () => P(`M${-W + .4} -10 Q${-W} -27 0 -28 Q${W} -27 ${W - .4} -10`, 'none', 0) + [-14, -9, -4, 1, 6].map((a, i) => P(`M${a - 3} ${-26 + Math.abs(i - 2) * 1.6} L${a - 1 - i * .8} ${-44 + Math.abs(i - 2) * 3} L${a + 3.4} ${-27 + Math.abs(i - 2) * 1.6}Z`, o.crest || '#ff7a1a', 1.5)).join('')
                    + P(`M-15 -24 Q0 -33 12 -24 Q0 -28 -15 -24Z`, o.crest || '#ff7a1a', 1.4) + line('M-9 -40 L-8 -30 M-1 -42 L0 -30', '#ffe0a0', 1, .5),
      mitre:  () => P(`M${-W - 2} -6 Q${-W - 2} -24 -8 -34 L0 -46 L8 -34 Q${W + 2} -24 ${W + 2} -6Z`, HM, 2.1) + brim(-10, -5, RG) + P('M0 -40 L5 -32 L0 -20 L-5 -32Z', mix(hc, '#000', .25), 1.3)
                    + line('M0 -36 V-24 M0 -34 L3 -31 M0 -28 L-3 -31', '#5ff0ff', 1.4) + hl(`M${-W + 2} -14 Q${-W + 3} -24 -8 -32`, .3),
      fur:    () => P(`M${-W - 4} -2 Q${-W - 6} -26 0 -30 Q${W + 6} -26 ${W + 4} -2 Q${W + 1} -10 ${W - 2} -8 Q0 -12 ${-W + 2} -8 Q${-W - 1} -10 ${-W - 4} -2Z`, HM, 2)
                    + line(`M${-W - 2} -14 l-3 2 M${-W} -22 l-3 0 M${W + 2} -14 l3 2 M${W} -22 l3 0 M-8 -28 l-1 -3 M2 -30 l0 -3 M10 -28 l1 -3`, hcD, 1.4, .9)
                    + P(`M${-W - 1} -14 Q0 -19 ${W + 1} -14 L${W} -8.6 Q0 -13.6 ${-W} -8.6Z`, '#2a3e6a', 1.6) + line('M-4 -16 L-1 -11 L1 -16 L4 -11', '#5ff0ff', 1.3) + C(-12, -12.5, 1.4, RG, .8) + C(12, -12.5, 1.4, RG, .8),
      miner:  () => dome(28) + brim() + P('M-5 -24 H5 V-14 H-5Z', '#5a4a3a', 1.6) + P('M-4 -22 H4 V-16 H-4Z', o.lamp || '#9affc0', 1) + `<circle cx="0" cy="-19" r="9" fill="${o.lamp || '#9affc0'}" opacity=".25"/>`,
    };
    const hdefs = `<defs>${lg(q + 'hn', '#f6ecd4', '#a8946a')}${lg(q + 'hb', mix(hc, '#000', .25), mix(hc, '#000', .6))}</defs>`;
    /* Kapuze: Rückteil hinter Kopf und Bart (bis auf die Schultern), Vorderteil als Rahmen über der Stirn */
    if(o.helm === 'hood' && !o.noBack) g = P(`M${-W - 7} 34 Q${-W - 10} -6 ${-W - 4} -22 Q0 -40 ${W + 4} -22 Q${W + 10} -6 ${W + 7} 34Z`, `url(#${q}hb)`, 2) + g;
    g += helms[o.helm || 'dome']();
    /* Augenbrauen über dem Helmrand (verbinden Helm und Gesicht) */
    const bc = o.hair || bd, by = -5;
    const BR = {
      bushy:  k => P(`M${k * 2.6} ${by + 1} Q${k * 6} ${by - 3} ${k * 12.4} ${by - 2.6} Q${k * 14} ${by + .6} ${k * 11.6} ${by + 2.2} Q${k * 7} ${by + 1.6} ${k * 2.6} ${by + 3}Z`, bc, 1.4),
      angry:  k => P(`M${k * 1.6} ${by + 3.6} L${k * 12.6} ${by - 2} L${k * 12} ${by + 1} L${k * 2.6} ${by + 5.6}Z`, bc, 1.4),
      raised: k => P(`M${k * 3} ${by + 1} Q${k * 7.6} ${by - 3.6} ${k * 12} ${by} L${k * 11} ${by + 2} Q${k * 7.6} ${by - 1} ${k * 3.4} ${by + 3}Z`, bc, 1.3),
      uni:    k => P(`M0 ${by + 1.4} Q${k * 6} ${by - 1.4} ${k * 12.6} ${by - .6} L${k * 12.2} ${by + 2.4} Q${k * 6} ${by + 2.4} 0 ${by + 4.4}Z`, bc, 1.4),
      old:    k => P(`M${k * 2.6} ${by + 1.6} Q${k * 7} ${by - 2} ${k * 12} ${by} Q${k * 16} ${by + 1} ${k * 18} ${by + 5} Q${k * 13} ${by + 3} ${k * 10} ${by + 3} Q${k * 6} ${by + 2.4} ${k * 2.6} ${by + 3.6}Z`, bc, 1.3),
    };
    g += BR[o.brow || 'bushy'](-1) + BR[o.brow || 'bushy'](1);
    return `<g transform="translate(${x} ${y}) scale(${s})">${defs}${hdefs}${g}</g>`;
  };
  return {draw};
})();

/* Eigene Köpfe je Zwerg (Schlüssel = Palette): Kopfform, Nase, Brauen, Bart, Bartfarbe, Helm, Alter und Ausdruck */
const DWARF_LOOK = {
  shieldwall:{skin:'#e0a882', beard:'#8a5a32', W:19, jaw:'square', bst:'box', st:'walrus', nose:'broad', brow:'angry', helm:'nasal', hc:'#a8aeb8', mouth:'grim', age:1},
  cleric:    {skin:'#eab898', beard:'#b4b0a8', beardD:'#6a6660', W:17, jaw:'long', bst:'braid', st:'curl', nose:'long', brow:'old', helm:'mitre', hc:'#e2c262', mouth:'none', age:2, eye:{old:1, c:'#4a8ad8'}},
  delver:    {skin:'#caa486', beard:'#2c2626', beardD:'#0c0a0a', W:16, bst:'wild', st:'thin', nose:'hook', brow:'uni', helm:'miner', hc:'#8a7a5a', lamp:'#7affb0', mouth:'snarl', eye:{glow:1, c:'#5aff9a'}},
  thunder:   {skin:'#e8b090', beard:'#ecc458', beardD:'#9a6a1a', W:18, bst:'fork', st:'handle', nose:'bulb', brow:'raised', helm:'winged', hc:'#b8c0cc', mouth:'open', sideRings:1, eye:{c:'#3a8ae8'}},
  xbow:      {skin:'#e0a882', beard:'#5a3a22', W:17, bst:'short', st:'curl', nose:'button', brow:'bushy', helm:'cap', hc:'#9a6a3a', mouth:'grim', eye:{squint:-1, c:'#5a8a3a'}},
  shaper:    {skin:'#d89a76', beard:'#2a2424', beardD:'#0a0808', W:19.5, jaw:'square', bst:'twin', st:'droop', stRings:1, nose:'crook', brow:'bushy', helm:'bald', mouth:'grin', age:1, eye:{c:'#8a5a2a'}},
  slayer:    {skin:'#e0a882', beard:'#e08a34', beardD:'#8a4a12', W:18, bst:'big', st:'walrus', nose:'broad', brow:'angry', helm:'mohawk', crest:'#ff7a1a', mouth:'snarl', scar:1, tattoo:'#2a5ab0', eye:{c:'#3a6ad8'}},
  cutthroat: {skin:'#a48a72', beard:'#3a302c', beardD:'#100c0a', W:16.5, jaw:'long', bst:'short', st:'thin', nose:'long', brow:'angry', helm:'hood', hc:'#3a3640', hcD:'#16141a', noBack:1, mouth:'grim', eye:{glow:1, patch:1, c:'#ffd23a'}},
};

(() => {
const {OL, n, mix, lt, dk, lum, lg, rg, defs, P, C, E, limb, hl, shade, line, shadow, eye, glowEye, frown, tones, grp} = EA2;
const has = (Pl, k) => Pl.id.startsWith('ea2' + k + '_');

/* Steinblock mit abgeschrägten Ecken: helle Oberkante, dunkle rechte Seite */
const block = (x, y, w, h, fill, dark, c = 3.4, sw = 2.2) => {
  const p = `M${x + c} ${y} H${x + w - c} L${x + w} ${y + c} V${y + h - c} L${x + w - c} ${y + h} H${x + c} L${x} ${y + h - c} V${y + c}Z`;
  return P(p, fill, sw) + shade(`M${x + w - c * 1.6} ${y + 1.4} L${x + w - .8} ${y + c} V${y + h - c} L${x + w - c} ${y + h - .8} H${x + w - c * 1.6}Z`, dark, .45) +
    line(`M${x + c + 1} ${y + 1.8} H${x + w - c * 1.8}`, '#fff', 1, .22); };

/* ---------- Golem (Granite Sentinel, Lichen, Obsidian, Magma, Boulder Hurler, Earthcaller, Avalanche, Crystal, Pebble) ---------- */
EA2_BODY.golem = Pl => { const T = tones(Pl), id = Pl.id;
  const lichen = has(Pl, 'lichen'), crystal = has(Pl, 'crystal'), snow = has(Pl, 'avalanche'), magma = has(Pl, 'magma'), obs = has(Pl, 'obsidian');
  const M = `url(#${id}m)`, A = `url(#${id}a)`, MD = dk(Pl.d, .1), AD = mix(Pl.a, Pl.d, .55);
  const d = defs(lg(id + 'm', lt(Pl.m, .2), mix(Pl.m, Pl.d, .2)) + lg(id + 'a', lt(Pl.a, .2), mix(Pl.a, Pl.d, .2)));
  const legs = block(38, 108, 18, 34, M, MD) + block(64, 108, 18, 34, M, MD) + line('M42 124 h10 M68 128 h10', MD, 1.2, .6);
  const torso = `${P('M28 50 H92 L98 113 Q60 120 22 113Z', M, 2.6)}${shade('M80 50 H92 L98 113 Q90 115 84 116Z', MD, .45)}
    ${P('M34 56 H86 L84 64 H36Z', lt(Pl.m, .12), 0, ' opacity=".35"')}
    ${line('M40 64 L52 80 L46 96 M80 60 L72 78 L82 94 M60 98 L64 108', MD, 2.6)}${line('M40 64 L52 80 L46 96 M80 60 L72 78 L82 94', Pl.a2, magma ? 1.8 : 1.2, .9)}
    ${magma ? `${line('M40 64 L52 80 L46 96 M80 60 L72 78 L82 94', Pl.a2, 5, .25)}` : ''}${hl('M31 60 L28 92', .2, 1.1)}`;
  const arm = (x, flip) => block(x, 52, 20, 44, A, AD, 4) + block(x - 2, 92, 24, 16, M, MD, 4) + line(`M${x + 4} 70 h12 M${x + 3} 82 h8`, AD, 1.2, .7);
  const head = `${P('M44 22 H76 L80 50 H40Z', A, 2.2)}${shade('M70 22 H76 L80 50 H72Z', AD, .5)}${line('M46 25 H70', '#fff', 1, .22)}
    <rect x="44" y="31" width="13" height="6.4" rx="1.4" fill="#120a08"/><rect x="63" y="31" width="13" height="6.4" rx="1.4" fill="#120a08"/>
    <rect x="42" y="29" width="17" height="10.4" rx="3" fill="${Pl.e}" opacity=".22"/><rect x="61" y="29" width="17" height="10.4" rx="3" fill="${Pl.e}" opacity=".22"/>
    <rect x="45.4" y="32" width="10.4" height="4.6" rx="1" fill="${Pl.e}"/><rect x="64.2" y="32" width="10.4" height="4.6" rx="1" fill="${Pl.e}"/>${line('M47 33.4 h4 M65.8 33.4 h4', '#fff', 1, .6)}${line('M47 28 L56 31 M73 28 L64 31', OL, 2)}${line('M51 44 h18', OL, 2.4)}`;
  let extra = '';
  const moss = (x, y, k) => { const pts = [[0, 0, 3.6], [-4, 1, 2.8], [4, 1.2, 3], [-1.6, -2.6, 2.6], [2.4, -2.2, 2.4]].slice(0, k);
    return pts.map(([a, b, r]) => C(x + a, y + b, r + 1, OL, 0)).join('') + pts.map(([a, b, r]) => C(x + a, y + b, r, Pl.a2, 0)).join('') + pts.map(([a, b, r]) => C(x + a - .8, y + b - .8, r * .35, lt(Pl.a2, .45), 0)).join('') + line(`M${x - 3} ${y + 3.4} q3 4 6 0`, mix(Pl.a2, Pl.d, .5), 1.2, .8); };
  if(lichen) extra += moss(34, 60, 5) + moss(86, 102, 4) + moss(58, 101, 5) + moss(16, 58, 3) + moss(48, 23, 3) + moss(104, 70, 3);
  if(crystal) extra += [[32, 50, -20, 14], [40, 46, -6, 18], [88, 50, 20, 14], [80, 46, 6, 18], [60, 20, 0, 12]].map(([x, y, r, h]) => `<g transform="translate(${x} ${y}) rotate(${r})">${P(`M-4 0 L-3 -${h * .7} L0 -${h} L3 -${h * .7} L4 0Z`, lt(Pl.a, .3), 1.4)}${line(`M0 -${h} V0`, Pl.a2, .9, .6)}</g>`).join('');
  if(snow) extra += P('M42 24 Q44 15 52 18 Q58 13 64 18 Q72 14 78 23 L76 26 Q68 22 60 25 Q52 22 44 26Z', '#ffffff', 1.6) + P('M8 56 Q12 48 20 52 Q26 48 32 54 L30 57 Q20 53 10 58Z', '#ffffff', 1.4) + P('M88 56 Q92 48 100 52 Q106 48 112 54 L110 57 Q100 53 90 58Z', '#ffffff', 1.4);
  if(obs) extra += [[26, 70, -30], [94, 66, 30], [60, 50, 0]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">${P('M-3 0 L0 -9 L3 0Z', lt(Pl.m, .25), 1.2)}</g>`).join('');
  const dots = `<g fill="${Pl.a2}" opacity=".85">${C(34, 64, 2.4, Pl.a2, 0)}${C(86, 104, 2, Pl.a2, 0)}${C(58, 104, 2.4, Pl.a2, 0)}</g>`;
  return {svg:`${d}${shadow(60, 41)}${legs}${torso}${grp('ewf', arm(10), [20, 56])}${grp('ewb', arm(90), [100, 56])}${grp('edp', head, [60, 36])}${lichen ? '' : dots}${extra}`, f:[20, 100], b:[100, 100], h:[60, 20], pf:[20, 56], pb:[100, 56]}; };

/* ---------- Zwerg (Shieldwall, Runesmith Cleric, Deep Delver Hexer, Thunder Rune-Priest, Crossbowman, Golem Shaper, Slayer, Cutthroat) ---------- */
EA2_BODY.dwarf = Pl => { const T = tones(Pl), id = Pl.id, look = DWARF_LOOK[id.slice(3, -6)] || DWARF_LOOK.shieldwall, SKN = look.skin || SKN;
  const d = defs(lg(id + 'tu', lt(Pl.a, .16), mix(Pl.a, Pl.d, .4)) + lg(id + 'bd', lt(Pl.a2, .2), mix(Pl.a2, Pl.d, .3)) + rg(id + 'sk', lt(SKN, .15), mix(SKN, Pl.d, .2), .4, .35, .8) +
    lg(id + 'hm', '#d2d6de', '#6a707c') + lg(id + 'bt', '#5a3a22', '#24160c'));
  const TU = `url(#${id}tu)`, TD = mix(Pl.a, Pl.d, .5);
  const legs = `${P('M40 118 H56 V140 H40Z', TU, 1.8)}${P('M64 118 H80 V140 H64Z', TD, 1.8)}${P('M34 145 Q34 136 42 136 H56 V145Z', `url(#${id}bt)`, 1.8)}${P('M86 145 Q86 136 78 136 H64 V145Z', `url(#${id}bt)`, 1.8)}`;
  const body = `${P('M28 76 Q60 63 92 76 L93 122 H27Z', TU, 2.4)}${shade('M80 70 Q88 72 92 76 L93 122 H84Z', '#000', .22)}
    ${P('M27 105 H93 V114 H27Z', '#3a2616', 1.6)}${P('M53 103 H67 V116 H53Z', 'url(#ea2Gold)', 1.5)}${P('M57 107 H63 V112 H57Z', '#3a2616', 0, ' opacity=".6"')}
    ${line('M36 82 Q34 96 34 104 M84 82 Q86 96 86 104', TD, 1.2, .7)}${hl('M31 82 Q30 92 30 100', .2, 1)}`;
  /* Zweihand-Armbrust: vordere Hand am Schaft, hintere am Kolben/Abzug, beide Fäuste gleich über der Waffe */
  const two = Pl.two === 'crossbow' ? {at:[76, 101], rot:-4, s:.92, fs:1.25, skin:`url(#${id}sk)`, skinB:mix(SKN, Pl.d, .25)} : null;
  const g2 = two && EA2.grip2(Pl.two, two.at, two.rot, two.s);
  const arms = !two ? grp('ewf', limb('M31 80 Q19 88 17 101', 11, lt(Pl.a, .08)) + line('M20 92 l8 3', OL, 1.2, .6) + C(16, 104, 6.4, `url(#${id}sk)`, 1.8), [31, 80]) +
    grp('ewb', limb('M89 80 Q101 88 103 101', 11, TD) + line('M100 92 l-8 3', OL, 1.2, .6) + C(104, 104, 6.4, mix(SKN, Pl.d, .25), 1.8), [89, 80])
    : grp('ewf', limb(`M89 80 Q104 98 ${g2.b[0]} ${g2.b[1]}`, 11, TD) + limb(`M31 80 Q18 96 ${g2.f[0]} ${g2.f[1]}`, 11, lt(Pl.a, .08)) + line('M21 90 l8 3 M99 92 l-8 3', OL, 1.2, .6), two.at);
  const headSvg = DWARF_HEAD.draw(EA2, id, {...look, skin:SKN}, 60, 56, 1);
  return {svg:`${d}${shadow(60, 36)}${legs}${body}${arms}${headSvg}`, f:[16, 104], b:[104, 104], h:[60, 24], skin:`url(#${id}sk)`, two, pf:two ? two.at : [31, 80], pb:[89, 80]}; };
})();

/* ===== 08.12. Neu gezeichnet (Stil wie die neuen Poacher, Regel 17b): Pebble Golem ===== */
(() => {
const {OL, n, mix, lt, lg, defs, P, C, E, line, shadow, grp} = EA2;
/* Polygon mit abgerundeten Ecken (Felsbrocken) */
const rpoly = (pts, r) => { const k = pts.length; let s = '';
  for(let i = 0; i < k; i++){ const p = pts[i], a = pts[(i + k - 1) % k], b = pts[(i + 1) % k];
    const da = Math.hypot(a[0] - p[0], a[1] - p[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1]), ra = Math.min(r, da * .45), rb = Math.min(r, db * .45);
    s += (i ? ' L' : 'M') + n(p[0] + (a[0] - p[0]) * ra / da) + ' ' + n(p[1] + (a[1] - p[1]) * ra / da) + ` Q${n(p[0])} ${n(p[1])} ${n(p[0] + (b[0] - p[0]) * rb / db)} ${n(p[1] + (b[1] - p[1]) * rb / db)}`; }
  return s + 'Z'; };
/* Fels: dunkler Sockel (Schattenseite), Frontfläche nach oben-links versetzt, helle Kanten oben/links. Punkte im Uhrzeigersinn. */
const rock = (pts, T, r = 6, k = .8) => { const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  const inner = pts.map(([x, y]) => [cx + (x - cx) * k - 1.4, cy + (y - cy) * k - 1.8]);
  let e = ''; inner.forEach((p, i) => { const q = inner[(i + 1) % inner.length], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy), t = Math.min(.3, r * .9 / L);
    if(-dx / L < -.35 || dy / L < -.6) e += `M${n(p[0] + dx * t)} ${n(p[1] + dy * t)} L${n(q[0] - dx * t)} ${n(q[1] - dy * t)} `; });
  return P(rpoly(pts, r), T.sd, 2.4) + `<path d="${rpoly(inner, r * .8)}" fill="${T.sf}"/>` + (e ? line(e, T.edge, 1.5, .75) : ''); };
/* Rune / Runenaugen im Blau der Thane-Runen */
const RU = '#3a9cf0', RL = '#9ee0ff';
const rune = d => `<path d="${d}" stroke="${OL}" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
  + `<path d="${d}" stroke="${RU}" stroke-width="5.4" fill="none" opacity=".22" stroke-linecap="round" stroke-linejoin="round"/>`
  + `<path d="${d}" stroke="${RL}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const runeEye = (x, y, rot) => `<g transform="rotate(${rot} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="8.4" ry="5.6" fill="${RU}" opacity=".42"/>`
  + `<path d="M${x - 5.6} ${y + .4} Q${x} ${y - 4.8} ${x + 5.6} ${y + .4} Q${x} ${y + 3.6} ${x - 5.6} ${y + .4}Z" fill="#0e1622" stroke="${OL}" stroke-width="1"/>`
  + `<path d="M${x - 4.4} ${y + .4} Q${x} ${y - 3.4} ${x + 4.4} ${y + .4} Q${x} ${y + 2.6} ${x - 4.4} ${y + .4}Z" fill="${RU}"/>`
  + `<ellipse cx="${n(x - .3)}" cy="${y}" rx="2.8" ry="1.5" fill="${RL}"/><circle cx="${n(x - 1.3)}" cy="${n(y - .5)}" r=".6" fill="#fff"/></g>`;
/* Moos-/Flechtenpolster */
const moss = (pts, G) => pts.map(([x, y, r]) => E(x, y, r * 1.25 + 1.1, r * .8 + 1.1, OL, 0)).join('') + pts.map(([x, y, r]) => E(x, y, r * 1.25, r * .8, G, 0)).join('')
  + pts.map(([x, y, r]) => E(x - r * .35, y - r * .3, r * .5, r * .28, lt(G, .4), 0)).join('');

/* ---------- Pebble Golem (Diener des Dwarf Thane, Tank): kleiner Steingolem aus wenigen großen Brocken,
   Gorilla-Haltung mit breiten Schultern und schweren Fäusten, Runenaugen + Brust-Rune im Thane-Blau, Moos.
   Kopf (edp) = Todes-Teil, rollt weg. ---------- */
EA2_BODY.pebblet = Pl => { const id = Pl.id, st = Pl.m || '#aaa294', G = '#7aa83a';
  const d = defs(lg(id + 'f', lt(st, .12), mix(st, '#000', .12)) + lg(id + 'd', mix(st, '#000', .3), mix(st, '#000', .5)) + lg(id + 'bf', mix(st, '#000', .2), mix(st, '#000', .34)));
  const T = {sf:`url(#${id}f)`, sd:`url(#${id}d)`, edge:lt(st, .45)}, BK = {sf:`url(#${id}bf)`, sd:mix(st, '#000', .55), edge:mix(st, '#fff', .15)}, CR = mix(st, '#000', .55);
  const legs = rock([[37, 120], [48, 116], [57, 120], [58, 146], [34, 146], [35, 132]], BK, 5) + rock([[62, 119], [74, 116], [83, 121], [86, 146], [60, 146], [61, 132]], T, 5);
  const torso = rock([[30, 58], [46, 50], [62, 53], [78, 49], [95, 60], [93, 82], [86, 100], [74, 118], [56, 121], [44, 116], [34, 100], [29, 80]], T, 9, .82)
    + line('M38 68 L46 78 L41 88 M88 72 L81 82 L86 92 M62 112 L66 104', CR, 1.6, .85) + rune('M56 78 V98 M56 78 L66 84 L56 89 L66 98')
    + moss([[40, 106, 2], [44, 109.6, 1.4], [84, 102, 1.6]], '#c8c060');
  /* Kopf: Brauenfelsen schräg zur Mitte (wehrhaft), Nase mittig zwischen den Augen */
  const hx = 58, hy = 43;
  const head = rock([[42, 35], [50, 27], [62, 25], [73, 30], [77, 44], [72, 57], [60, 61], [47, 59], [40, 49]], T, 6)
    + P(`M${hx - 17} ${hy - 2} L${hx - 15} ${hy - 8} L${hx - 3} ${hy - 5} L${hx - 2} ${hy + .5} Q${hx - 9} ${hy - 2} ${hx - 17} ${hy - 2}Z`, mix(st, '#000', .22), 1.6)
    + P(`M${hx + 15} ${hy - 1} L${hx + 13} ${hy - 7} L${hx + 1} ${hy - 5} L${hx} ${hy + .5} Q${hx + 7} ${hy - 1.6} ${hx + 15} ${hy - 1}Z`, mix(st, '#000', .3), 1.6)
    + runeEye(hx - 9, hy + 4, 6) + runeEye(hx + 7, hy + 4, -6)
    + P(`M${hx - 1} ${hy + 1} L${hx + 2} ${hy + 9} Q${hx - 1} ${hy + 11} ${hx - 4} ${hy + 9}Z`, lt(st, .05), 1.4)
    + line(`M${hx - 7} ${hy + 15} Q${hx - 1} ${hy + 13.4} ${hx + 5} ${hy + 15}`, OL, 2.2)
    + moss([[52, 28, 3], [58, 26.4, 3.4], [64, 28.6, 2.4], [47.4, 31, 2]], G);
  /* Arme: Schulterbrocken, Oberarm, schwere Faust (Knöchelkerben vorn) */
  const front = rock([[13, 58], [20, 49], [33, 46], [43, 55], [40, 70], [30, 77], [17, 74]], T, 7) + rock([[15, 76], [24, 72], [33, 77], [31, 97], [22, 100], [15, 95]], T, 5)
    + rock([[3, 104], [12, 96], [27, 95], [35, 104], [35, 122], [28, 134], [12, 135], [3, 126]], T, 7, .78) + line('M5 110 L13 111 M4 118 L13 119 M5 126 L13 126.6', CR, 1.4, .8)
    + moss([[24, 48.4, 3], [30, 48.6, 2.4], [18.6, 51, 2]], G);
  const back = rock([[94, 70], [104, 68], [110, 74], [109, 94], [97, 95]], BK, 5) + rock([[91, 100], [99, 92], [112, 92], [119, 102], [118, 118], [110, 128], [96, 126], [90, 114]], BK, 7, .78)
    + rock([[84, 52], [92, 46], [104, 48], [112, 58], [106, 72], [90, 72]], BK, 7);
  const pebbles = C(26, 145, 2.6, T.sd, 1.3) + C(98, 145, 2.2, T.sd, 1.3) + C(104, 143, 1.6, T.sd, 1.1);
  return {svg:`${d}${shadow(60, 42)}${grp('ewb', back, [96, 62])}${legs}${torso}${grp('edp', head, [hx, hy + 4])}${pebbles}${grp('ewf', front, [28, 60])}`,
    f:[18, 118], b:[104, 112], h:[hx, hy - 16], pf:[28, 60], pb:[96, 62], noHands:1}; };
})();
EA2_ART_FIX.pebble = {body:'pebblet', scale:1.05};   /* 08.12.: größer (ca. 70 % der Körperhöhe des Dwarf Thane), vorher .62 */
