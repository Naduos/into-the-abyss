/* ===== 10.12. Endboss Paket 1 + 2 (Entwurf: tools/endboss_entwurf.md, Abschnitt 1.1, 1.2, 12) =====
   Paket 1: Abstimmung nach jedem Biom-Boss als Event-Bildschirm (Szenenbild je Biom, 2 bebilderte Optionskarten, Auswahl-Animation,
            Stimm-Marker). Regel unveraendert: der Run endet nur, wenn ALLE "End the Run" waehlen (Aktion 'deeper', S.deeperVote).
   Paket 2: Run-Zustand S.fin (Endboss-Phase), Abstimmung nach Raum 40 "The Abyss Is Not Done" (eigene Szene), Zweig in victory():
            Leave = Sieg wie bisher, Descend = Sanctum of the Last Hope (PLATZHALTER) -> Endboss-Kampf (PLATZHALTER: Stellvertreter-Boss),
            Niederlage dort = Run verloren (S.fin.st 'lost', Lb: won=false -> kein Win-/Clear-Bonus, Raumpunkte bleiben).
   Schalter FIN_ON: AUS im Build (Raum 40 endet wie bisher mit Sieg). AN in Testkopien: localStorage 'abyssFin' = '1' (oder FIN_ON = true).
   Zustand S.fin = {st:'sanctum'|'boss'|'won'|'lost'|'left', ready:{slot:true}} (wird mit S gespeichert; Phase 'finsanctum').
   Haken (c30.py): Aktion 'deeper' (Animation + Zweig), neue Aktion 'finready', victory(): Raum-40-Boss ohne runWon solange finOpen(). */
let FIN_ON = (() => { try { return localStorage.getItem('abyssFin') === '1'; } catch(e){ return false; } })();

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

/* ---------------------------------------------------------------- Optionsbilder (64x64, flach, dunkle Kontur) */
const BVIC = (() => {
  const O = '#1a0e14';
  const G = (id, a, b, c) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/>${c ? `<stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>` : `<stop offset="1" stop-color="${b}"/>`}</linearGradient>`;
  const RG = (id, a, b, op = 1) => `<radialGradient id="${id}"><stop offset="0" stop-color="${a}" stop-opacity="${op}"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient>`;
  const DF = `<defs>${G('bvStone', '#b8b6d0', '#6a6884', '#3c3a52')}${G('bvStoneD', '#6a6884', '#34324a')}${G('bvWood', '#d09a5c', '#8a5228', '#5a3018')}${G('bvGold', '#fff0a0', '#ffcf5a', '#b07818')}`
    + `${G('bvSky', '#fff2b8', '#ffd27a', '#ff9a4a')}${G('bvVoid', '#3a1a5a', '#14061e')}${G('bvRope', '#e8d0a0', '#b08a50')}${RG('bvGlowY', '#fff6c0', '#ffcf5a', .95)}${RG('bvGlowW', '#ffffff', '#ffe9a8', .85)}${G('bvPack', '#c88a50', '#8a5228', '#4a2a14')}</defs>`;
  const P = (d, f, w = 2.4, x = '') => `<path d="${d}" fill="${f}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${x}/>`;
  const L = (d, c, w = 2, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
  const C = (x, y, r, f, w = 2, a = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${w ? ` stroke="${O}" stroke-width="${w}"` : ''}${a}/>`;
  const gl = d => `<path d="${d}" stroke="#fff" stroke-width="1.3" fill="none" opacity=".32" stroke-linecap="round"/>`;
  const s64 = b => `<svg viewBox="0 0 64 64" width="64" height="64">${DF}${b}</svg>`;
  const o = {};
  /* Go Deeper: Steinstufen fuehren in neues Licht, Laterne am Rand */
  o.bvGo = s64(`${P('M6 10 H58 V54 H6Z', 'url(#bvVoid)')}${C(44, 40, 14, 'url(#bvGlowY)', 0)}`
    + P('M6 22 H22 V30 H6Z', 'url(#bvStone)') + P('M6 30 H30 V38 H6Z', 'url(#bvStone)') + P('M6 38 H38 V46 H6Z', 'url(#bvStone)') + P('M6 46 H46 V56 H6Z', 'url(#bvStoneD)')
    + gl('M8 24 H20 M8 32 H28 M8 40 H36')
    + L('M52 12 V20', '#5a3018', 2.4) + P('M47 20 H57 V32 Q52 36 47 32Z', 'url(#bvGold)', 2) + C(52, 26, 3, '#fff6c0', 0) + gl('M49 22 V30'));
  /* End the Run: Seil, Strickleiter nach oben, Tageslicht, Rucksack */
  o.bvEnd = s64(`${P('M4 4 H60 V60 H4Z', 'url(#bvSky)')}${C(32, 6, 16, 'url(#bvGlowW)', 0)}`
    + L('M24 4 V50 M40 4 V50', '#6a4a24', 3.6) + L('M24 4 V50 M40 4 V50', 'url(#bvRope)', 1.6)
    + [10, 18, 26, 34, 42].map(y => L(`M24 ${y} H40`, O, 4.4) + L(`M24 ${y} H40`, '#d09a5c', 2.4)).join('')
    + P('M8 56 Q8 40 18 38 Q28 40 28 56Z', 'url(#bvPack)', 2.2) + P('M13 46 H23 V52 H13Z', '#e8c070', 1.6) + L('M12 40 Q18 34 24 40', O, 2.2) + gl('M11 44 Q12 41 15 40'));
  /* Leave the Abyss: Leiter nach oben ins Tageslicht, Strahlen */
  o.bvLeave = s64(`${P('M4 4 H60 V60 H4Z', 'url(#bvSky)')}${C(32, 12, 22, 'url(#bvGlowW)', 0)}`
    + [0, 1, 2, 3, 4].map(i => L(`M32 12 L${(8 + i * 12).toFixed(0)} 44`, '#fff6c0', 1.6, ' opacity=".5"')).join('')
    + L('M24 6 V58 M40 6 V58', O, 5) + L('M24 6 V58 M40 6 V58', 'url(#bvWood)', 3)
    + [14, 24, 34, 44, 54].map(y => L(`M24 ${y} H40`, O, 4.4) + L(`M24 ${y} H40`, '#d09a5c', 2.4)).join('')
    + P('M4 56 Q18 48 32 54 Q46 48 60 56 V60 H4Z', '#3a2a40', 2));
  /* Descend Further: Felsvorsprung mit Sanctum-Licht, dahinter schwarze Tiefe mit goldenem Spalt */
  o.bvDesc = s64(`${P('M4 4 H60 V60 H4Z', 'url(#bvVoid)')}`
    + P('M24 22 Q32 18 40 22 Q32 26 24 22Z', '#14061e', 1.2) + L('M25 22 Q32 19 39 22', '#ffcf5a', 1.8)
    + L('M10 30 L14 36 M54 28 L50 36', '#6a4a9a', 1.6, ' opacity=".6"')
    + P('M4 44 Q16 40 30 42 Q46 40 60 44 V60 H4Z', 'url(#bvStone)', 2.2)
    + P('M18 44 V34 Q18 26 26 26 Q34 26 34 34 V44Z', 'url(#bvStoneD)', 2) + P('M22 44 V35 Q22 30 26 30 Q30 30 30 35 V44Z', 'url(#bvGlowY)', 0) + C(26, 36, 3.4, '#fff6c0', 0)
    + P('M36 44 H50 V48 H34Z', '#8a88a8', 1.6) + gl('M6 47 H20'));
  return o;
})();
Object.assign(EVI, BVIC);

/* ---------------------------------------------------------------- Szenenbilder (flach, 1280x720) */
const BVBG = (() => {
  const gear = (cx, cy, r, n, f, st) => { let d = ''; for(let i = 0; i < n * 2; i++){ const a = i * Math.PI / n, rr = i % 2 ? r : r * 1.14, a2 = a + Math.PI / n * .5; d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rr).toFixed(0)} ${(cy + Math.sin(a) * rr).toFixed(0)}L${(cx + Math.cos(a2) * rr).toFixed(0)} ${(cy + Math.sin(a2) * rr).toFixed(0)}`; } return `<path d="${d}Z" fill="${f}" stroke="${st}" stroke-width="5" stroke-linejoin="round"/>`; };
  const steps = (x, y, n, w, h, c1, c2) => { let s = ''; for(let i = 0; i < n; i++) s += `<path d="M${x + i * 26} ${y + i * h} h${w - i * 26} v${h} h-${w - i * 26}Z" fill="${i % 2 ? c1 : c2}" stroke="#0e0414" stroke-width="3" stroke-linejoin="round"/>`; return s; };
  const o = {};
  o.forest = () => { const R = evRand(901); let trees = '';
    for(let i = 0; i < 9; i++){ const x = 40 + i * 150 + R() * 40, h = 300 + R() * 160; trees += `<rect x="${x.toFixed(0)}" y="${(520 - h).toFixed(0)}" width="${(34 + R() * 20).toFixed(0)}" height="${h.toFixed(0)}" fill="#14281a"/><circle cx="${(x + 24).toFixed(0)}" cy="${(520 - h).toFixed(0)}" r="${(90 + R() * 50).toFixed(0)}" fill="${i % 2 ? '#1f4a24' : '#2a5e2c'}" opacity=".92"/>`; }
    return ev2Svg(`<linearGradient id="bvfS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a4a2a"/><stop offset=".6" stop-color="#3a7a2a"/><stop offset="1" stop-color="#a8ec7a"/></linearGradient><linearGradient id="bvfM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a4a9a" stop-opacity="0"/><stop offset="1" stop-color="#6a4a9a" stop-opacity=".55"/></linearGradient>`,
      `<rect width="1280" height="720" fill="url(#bvfS)"/>${trees}
       <path d="M0 520 Q320 490 640 520 Q960 490 1280 520 V720 H0Z" fill="#2e6a2a"/><path d="M0 590 Q360 560 700 590 Q1000 566 1280 596 V720 H0Z" fill="#245a24"/>
       <g transform="translate(250 540) rotate(-8)"><rect x="0" y="0" width="360" height="60" rx="16" fill="#8a5a30" stroke="#2a1608" stroke-width="5"/>
         <circle cx="60" cy="30" r="20" fill="#c8884a" stroke="#2a1608" stroke-width="3"/><circle cx="140" cy="30" r="20" fill="#9ab0c0" stroke="#2a1608" stroke-width="3"/><circle cx="220" cy="30" r="20" fill="#6aa83a" stroke="#2a1608" stroke-width="3"/><circle cx="300" cy="30" r="20" fill="#e0b040" stroke="#2a1608" stroke-width="3"/></g>
       <path d="M860 650 Q900 560 980 540 Q1100 520 1280 560 V720 H860Z" fill="#14281a"/><path d="M900 600 Q980 560 1060 570 L1280 580 V720 H900Z" fill="#0e0414"/>
       ${steps(960, 600, 4, 320, 28, '#8a88a8', '#a8a6c0')}
       <path d="M880 640 Q920 580 960 596 M1000 700 Q960 640 1010 610" stroke="#4a2c14" stroke-width="14" fill="none" stroke-linecap="round"/>
       <rect y="560" width="1280" height="160" fill="url(#bvfM)"/>${ev2Motes(R, 26, '#a8ec7a', 0, 1280, 120, 600)}`); };
  o.night = () => { const R = evRand(902); let st = '';
    for(let i = 0; i < 50; i++) st += `<circle cx="${(R() * 1280).toFixed(0)}" cy="${(R() * 300).toFixed(0)}" r="${(R() * 1.4 + .4).toFixed(1)}" fill="#fff" opacity="${(.3 + R() * .5).toFixed(2)}"/>`;
    return ev2Svg(`<linearGradient id="bvnS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05040f"/><stop offset="1" stop-color="#2a1a4a"/></linearGradient><radialGradient id="bvnM" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e8e0ff"/><stop offset="1" stop-color="#c8b4ff" stop-opacity="0"/></radialGradient><linearGradient id="bvnD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8a0ff"/><stop offset="1" stop-color="#5a3a9a" stop-opacity="0"/></linearGradient>`,
      `<rect width="1280" height="720" fill="url(#bvnS)"/>${st}
       <path d="M200 520 V210 Q200 90 330 90 Q460 90 460 210 V520Z" fill="#0e0a20" stroke="#5a3a9a" stroke-width="5"/><circle class="bv-moon" cx="330" cy="200" r="110" fill="url(#bvnM)"/><circle cx="330" cy="200" r="64" fill="#e8e0ff"/><circle cx="352" cy="184" r="12" fill="#c8b4ff"/>
       <path d="M0 520 H1280 V720 H0Z" fill="#14102a"/><path d="M0 520 H1280" stroke="#5a3a9a" stroke-width="4"/>
       <rect x="40" y="120" width="70" height="400" fill="#1a1436" stroke="#0a0618" stroke-width="4"/><rect x="1150" y="120" width="70" height="400" fill="#1a1436" stroke="#0a0618" stroke-width="4"/>
       <path d="M640 520 V320 Q640 240 720 240 Q800 240 800 320 V520Z" fill="#0a0618" stroke="#3a2a6a" stroke-width="4"/>
       <g><path d="M700 260 H820 V470 H700Z" fill="#241a48" stroke="#0a0618" stroke-width="5"/><path d="M690 250 L760 190 L830 250Z" fill="#241a48" stroke="#0a0618" stroke-width="5"/><path d="M700 470 H820 V520 H700Z" fill="#14102a" stroke="#0a0618" stroke-width="5"/></g>
       <path d="M940 520 V290 Q940 230 990 230 Q1040 230 1040 290 V520Z" fill="#0a0618"/><path d="M984 232 L976 520 L1000 520 L996 232Z" fill="#8a5aff" opacity=".85"/><path class="bv-crack" d="M966 520 L990 300 L1014 520Z" fill="url(#bvnD)" opacity=".7"/>
       <path d="M420 600 L470 560 L520 610 L580 570 L610 620 L560 650 L470 652Z" fill="#4a4a62" stroke="#0a0618" stroke-width="4" stroke-linejoin="round"/><path d="M470 560 L500 540 L520 610Z" fill="#6a6a88" stroke="#0a0618" stroke-width="3"/>
       <g transform="translate(170 640) rotate(-10)"><path d="M0 40 L20 -20 L50 20 L80 -30 L110 20 L140 -20 L160 40Z" fill="#8a6a2a" stroke="#0a0618" stroke-width="4" stroke-linejoin="round"/><path d="M6 36 L24 -8 L50 24 L80 -16 L110 24 L136 -8 L154 36Z" fill="#c8a040" opacity=".35"/><path d="M60 42 L68 6 M104 40 L96 10" stroke="#0a0618" stroke-width="3"/></g>
       ${ev2Motes(R, 18, '#c8b4ff', 0, 1280, 100, 480)}`); };
  o.mountain = () => { const R = evRand(903);
    return ev2Svg(`<linearGradient id="bvmS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a6a8a"/><stop offset="1" stop-color="#d8e2f0"/></linearGradient>`,
      `<rect width="1280" height="720" fill="url(#bvmS)"/>
       <path d="M0 420 L180 190 L300 330 L470 130 L640 340 L800 220 L980 360 L1120 200 L1280 380 V720 H0Z" fill="#8a9ab8" stroke="#3a4660" stroke-width="4" stroke-linejoin="round"/><path d="M470 130 L420 210 L470 190 L520 230Z M180 190 L150 240 L190 226 L220 250Z M1120 200 L1080 250 L1120 240 L1160 262Z" fill="#f4f8ff"/>
       <path d="M0 540 Q340 500 700 540 T1280 520 V720 H0Z" fill="#6a7a98" stroke="#3a4660" stroke-width="4"/><path d="M0 600 H1280 V720 H0Z" fill="#4a5878"/>
       <g transform="translate(300 250)"><path d="M0 330 V160 Q0 100 60 100 H200 Q250 100 250 160 V330Z" fill="#7a86a0" stroke="#2a3248" stroke-width="6"/><rect x="40" y="0" width="150" height="110" rx="36" fill="#8a96b0" stroke="#2a3248" stroke-width="6" transform="rotate(14 115 55)"/>
         <circle cx="140" cy="62" r="16" fill="#8a8a98" stroke="#2a3248" stroke-width="4"/><path d="M130 62 H150" stroke="#4a4a58" stroke-width="3"/>
         <path d="M240 150 Q330 130 340 260 Q330 340 240 330Z" fill="#9ac8e0" stroke="#2a3248" stroke-width="6"/><path d="M260 170 Q310 170 316 260 Q310 310 262 310Z" fill="#b8e4f4" opacity=".5"/>
         <path d="M20 330 H230 M10 250 H60 M200 200 H245" stroke="#2a3248" stroke-width="4"/><path d="M60 90 L40 60 M180 88 L210 56" stroke="#2a3248" stroke-width="5" stroke-linecap="round"/></g>
       <path d="M820 600 L860 540 L900 590 L940 536 L990 600 L1100 640 L1280 720 L760 720Z" fill="#0e1424" stroke="#2a3248" stroke-width="4" stroke-linejoin="round"/>
       ${steps(880, 604, 4, 300, 26, '#8a96b0', '#a8b4cc')}
       <path d="M660 600 L720 580 L760 640 L700 680Z" fill="#22283c"/>${ev2Motes(R, 34, '#ffffff', 0, 1280, 20, 640)}`); };
  o.desert = () => { const R = evRand(904);
    return ev2Svg(`<linearGradient id="bvdS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a6a"/><stop offset=".55" stop-color="#e0703a"/><stop offset="1" stop-color="#ffd27a"/></linearGradient><radialGradient id="bvdF" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#2a1608"/><stop offset="1" stop-color="#a8641a"/></radialGradient>`,
      `<rect width="1280" height="720" fill="url(#bvdS)"/>
       <path d="M0 440 Q260 380 520 430 T1040 410 T1280 440 V720 H0Z" fill="#d89a52" stroke="#8a4a14" stroke-width="3"/><path d="M0 520 Q320 470 640 520 T1280 500 V720 H0Z" fill="#e8b068"/>
       <g transform="translate(250 430)"><clipPath id="bvdC"><rect x="-130" y="-140" width="260" height="150"/></clipPath><g clip-path="url(#bvdC)"><circle cx="0" cy="40" r="120" fill="#ffd27a" stroke="#8a4a14" stroke-width="6"/><circle cx="0" cy="40" r="84" fill="#ffe9a8"/><path d="M-20 -80 L0 -20 L-30 20 L10 70 M40 -70 L60 -10" stroke="#8a4a14" stroke-width="5" fill="none" stroke-linejoin="round"/></g></g>
       <path d="M80 560 Q160 500 270 520 Q330 560 300 620 Q200 650 100 620Z" fill="#3a5a4a" stroke="#14281a" stroke-width="4"/><path d="M110 560 Q190 520 270 540" stroke="#8ac8a8" stroke-width="3" fill="none" opacity=".6"/><path d="M190 520 V640" stroke="#14281a" stroke-width="3"/>
       <ellipse cx="930" cy="590" rx="330" ry="90" fill="#c08040" stroke="#8a4a14" stroke-width="3"/><ellipse cx="930" cy="590" rx="250" ry="66" fill="#a8641a"/><ellipse cx="930" cy="590" rx="170" ry="44" fill="#8a4a14"/><ellipse cx="930" cy="590" rx="96" ry="26" fill="url(#bvdF)"/>
       <g transform="translate(870 586)">${steps(0, 0, 4, 120, 10, '#d8b070', '#e8c888')}</g>
       ${ev2Motes(R, 24, '#ffe9a8', 0, 1280, 160, 640)}`); };
  o.citadel = () => { const R = evRand(905); let sm = '';
    for(let i = 0; i < 5; i++) sm += `<circle class="ev-mote" cx="${(820 + i * 22 + R() * 20).toFixed(0)}" cy="${(300 - i * 46).toFixed(0)}" r="${(26 + i * 12).toFixed(0)}" fill="#8a8a92" opacity="${(.5 - i * .07).toFixed(2)}" style="animation-delay:-${i}s"/>`;
    return ev2Svg(`<linearGradient id="bvcS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1e14"/><stop offset="1" stop-color="#6a4a24"/></linearGradient>`,
      `<rect width="1280" height="720" fill="url(#bvcS)"/>
       <path d="M0 80 H1280 M0 180 H1280" stroke="#4a3418" stroke-width="10"/><path d="M160 0 V720 M480 0 V720 M800 0 V720 M1120 0 V720" stroke="#3a2a14" stroke-width="22"/>
       ${gear(380, 330, 190, 14, '#9a5a1a', '#2a1608')}${gear(380, 330, 100, 8, '#f0c070', '#2a1608')}<circle cx="380" cy="330" r="34" fill="#2a1608"/>
       ${gear(640, 520, 80, 10, '#c08840', '#2a1608')}
       <path d="M0 600 H1280 V720 H0Z" fill="#3a2a14" stroke="#1a1008" stroke-width="5"/>
       <g transform="translate(780 330)"><rect x="0" y="40" width="300" height="230" rx="20" fill="#7a5a2a" stroke="#1a1008" stroke-width="6"/><rect x="30" y="-10" width="46" height="70" fill="#5a3a1a" stroke="#1a1008" stroke-width="5"/><rect x="130" y="-30" width="46" height="90" fill="#5a3a1a" stroke="#1a1008" stroke-width="5"/>
         <circle cx="150" cy="150" r="56" fill="#f0c070" stroke="#1a1008" stroke-width="5"/><circle cx="150" cy="150" r="22" fill="#2a1608"/><path d="M20 250 H280" stroke="#1a1008" stroke-width="4"/></g>${sm}
       <g transform="translate(560 640)"><path d="M0 30 L26 -34 L52 30Z" fill="#a82a2a" stroke="#1a1008" stroke-width="4" stroke-linejoin="round"/><ellipse cx="26" cy="32" rx="40" ry="8" fill="#6a1a1a" stroke="#1a1008" stroke-width="3"/></g>
       <ellipse cx="1050" cy="660" rx="150" ry="36" fill="#0e0a06" stroke="#f0c070" stroke-width="6"/><ellipse cx="1050" cy="662" rx="116" ry="24" fill="#05030a"/>
       <path d="M1000 664 V720 M1100 664 V720" stroke="#f0c070" stroke-width="10"/><path d="M1000 690 H1100 M1000 716 H1100" stroke="#f0c070" stroke-width="8"/>`); };
  o.fin = () => { const R = evRand(906); let deb = '';
    const bits = [['M0 0 L26 -8 L34 10 L8 18Z', '#4a3a28'], ['M0 0 L18 -14 L30 4 L10 22Z', '#6a6a82'], ['M0 0 L24 -4 L22 22 L-4 18Z', '#a8641a'], ['M0 0 L30 6 L18 26 L-6 14Z', '#8a96b0'], ['M0 0 L12 -12 L24 0 L12 16Z', '#9a5a1a']];
    for(let i = 0; i < 11; i++){ const b = bits[i % 5]; deb += `<path class="bv-deb" d="${b[0]}" transform="translate(${(80 + R() * 1120).toFixed(0)} ${(60 + R() * 330).toFixed(0)}) scale(${(1.2 + R() * 1.6).toFixed(1)})" fill="${b[1]}" stroke="#0e0414" stroke-width="2.4" stroke-linejoin="round" style="animation-delay:-${(R() * 8).toFixed(1)}s"/>`; }
    let tent = ''; for(let i = 0; i < 5; i++){ const x = 120 + i * 190; tent += `<path d="M${x} 470 Q${x + 40} 380 ${x - 10} 300 Q${x - 50} 240 ${x + 20} 200" stroke="#3a1a5a" stroke-width="${16 - i}" fill="none" stroke-linecap="round" opacity=".35"/>`; }
    return ev2Svg(`<linearGradient id="bvxV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c0316"/><stop offset=".7" stop-color="#3a1a5a"/><stop offset="1" stop-color="#14061e"/></linearGradient>
       <radialGradient id="bvxL" cx=".5" cy="1" r=".6"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".85"/><stop offset=".5" stop-color="#ffcf5a" stop-opacity=".35"/><stop offset="1" stop-color="#ffcf5a" stop-opacity="0"/></radialGradient>
       <linearGradient id="bvxS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3a68"/><stop offset="1" stop-color="#1c1030"/></linearGradient>
       <radialGradient id="bvxB" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6c0"/><stop offset=".6" stop-color="#ffcf5a"/><stop offset="1" stop-color="#ffcf5a" stop-opacity="0"/></radialGradient>`,
      `<rect width="1280" height="720" fill="url(#bvxV)"/>${tent}
       <g transform="translate(215 400) scale(.95)"><ellipse rx="170" ry="60" fill="#14061e" opacity=".8"/><path class="bv-lid" d="M-130 0 Q0 -26 130 0 Q0 18 -130 0Z" fill="#05020a" stroke="#ffcf5a" stroke-width="2.2"/><path class="bv-slit" d="M-90 0 Q0 -8 90 0 Q0 6 -90 0Z" fill="#ffcf5a" opacity=".9"/></g>
       ${deb}
       <path d="M0 520 Q300 470 640 500 T1280 480 V720 H0Z" fill="url(#bvxS)" stroke="#0e0414" stroke-width="5"/>
       <ellipse cx="1000" cy="660" rx="460" ry="190" fill="url(#bvxL)"/>
       <g transform="translate(1005 470) scale(.72)"><path d="M-130 200 V70 Q-130 -40 0 -40 Q130 -40 130 70 V200Z" fill="#2a1840" stroke="#0e0414" stroke-width="6"/><path d="M-96 200 V76 Q-96 -6 0 -6 Q96 -6 96 76 V200Z" fill="#ffd27a" opacity=".25"/><path d="M-96 200 V76 Q-96 -6 0 -6 Q96 -6 96 76 V200Z" fill="none" stroke="#0e0414" stroke-width="4"/>
         <g class="bv-lant"><path d="M-6 -44 V-8" stroke="#0e0414" stroke-width="5"/><path d="M-22 -8 H22 V30 Q0 42 -22 30Z" fill="#ffcf5a" stroke="#0e0414" stroke-width="4" stroke-linejoin="round"/><circle cx="0" cy="12" r="10" fill="#fff6c0"/></g>
         <ellipse cx="0" cy="190" rx="100" ry="22" fill="url(#bvxB)" opacity=".9"/><ellipse cx="0" cy="190" rx="100" ry="22" fill="none" stroke="#0e0414" stroke-width="4"/></g>
       <path d="M760 720 L800 640 H1230 L1270 720Z" fill="#2a1840" stroke="#0e0414" stroke-width="5"/><path d="M800 640 H1230 M780 680 H1250" stroke="#0e0414" stroke-width="4"/><path d="M800 640 H1230 L1244 664 H786Z" fill="#ffe9a8" opacity=".3"/>
       ${ev2Motes(R, 20, '#ffe9a8', 800, 1220, 440, 640)}`); };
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
  const note = multi ? `Vote together – ${n}/${slots.length} voted. ${fin ? 'The run only ends if everyone chooses to leave.' : 'The run only ends if everyone chooses to end it.'}` : 'Choose for your group.';
  return `<div class="ev2-scroll"><div class="evx-main ev2-main"><div class="evx-kicker">${kick}</div><h1>${title}</h1><div class="evx-story">${T.p.map(p => `<p>${p}</p>`).join('')}</div>
    <div class="ev2-objs n2">${objs}</div><p class="evx-note">${note}</p></div></div>`;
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
  S.fin = {st:'sanctum', ready:{}}; S.phase = 'finsanctum'; S.post = {};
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
  if(a.h && S.roles[a.h]) S.fin.ready[S.roles[a.h]] = !S.fin.ready[S.roles[a.h]] || !!a.on;
  if(!playerSlots().every(sl => S.fin.ready[sl])) return refreshUI();
  return finStartBoss();
}
function finShowSanctum(){
  if(S.phase !== 'finsanctum' || !S.fin) return;
  hideAllScreens();
  const ui = bvScene('bv-fin bv-sanctum', 'fin', '#ffcf5a'), slots = playerSlots(), me = (S.party || []).find(mine), R = S.fin.ready || {}, myR = me ? R[S.roles[me]] : false, multi = slots.length > 1;
  const pips = slots.filter(sl => R[sl]).map(sl => `<span class="vpip" style="--vc:${voteColor(sl)}" title="${pName(sl)}">${(pName(sl) || '?').trim().charAt(0).toUpperCase()}</span>`).join('');
  const html = `<div class="ev2-scroll"><div class="evx-main ev2-main"><div class="evx-kicker">Placeholder</div><h1>Sanctum of the Last Hope</h1>
    <div class="evx-story"><p>One last rest before the deep. Prepare well.</p><p class="evx-rules">PLACEHOLDER: the real sanctum (upgrade, remove, shop, gems) is not built yet. Ready leads into a stand-in boss fight.</p></div>
    <div class="evx-btns"><button class="evx-btn pri bv-ready${myR ? ' mine' : ''}" id="bvReady">${myR ? 'Ready (click to undo)' : 'Ready'}<span class="ev2-bpips">${multi ? pips : ''}</span></button></div>
    <p class="evx-note">${multi ? `Everyone must be ready – ${slots.filter(sl => R[sl]).length}/${slots.length}.` : ''}</p></div></div>`;
  if(ui._h !== html){ ui.innerHTML = html; ui._h = html; }
  const b = $('#bvReady'); if(b) b.onclick = () => { if(me && !busy()) dispatch({t:'finready', h:me}); };
}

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
.bv-fin .evx-bg svg .bv-slit{animation:bvEye 9s ease-in-out 1.2s 1 both;transform-box:fill-box;transform-origin:center}
.bv-biome .evx-bg svg .bv-moon{animation:bvFlick 3.4s ease-in-out infinite}
@keyframes bvDrift{from{transform:translate(0,0) rotate(0)}to{transform:translate(10px,-14px) rotate(8deg)}}
@keyframes bvFlick{0%,100%{opacity:1}45%{opacity:.82}60%{opacity:.95}}
@keyframes bvEye{0%{transform:scaleY(1)}12%{transform:scaleY(3.2)}30%{transform:scaleY(1)}100%{transform:scaleY(1)}}
@media (prefers-reduced-motion:reduce){.bv-fin .evx-bg svg *{animation:none!important}}`; document.head.appendChild(st); }
