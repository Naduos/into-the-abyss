/* === Melody (Modell 16.12.): Blütenfee-Sängerin im Stil der art4-Figuren (Pop Idol / Runebinder).
   Spitze Ohren, goldenes Langhaar mit Blütenkranz, Kleid aus Fuchsien-Blütenblättern (grün mit rosa Spitzen),
   große schillernde Flügel mit Notenlinien, Glockenblumen-Mikro in der Hand, Note über der offenen Hand.
   Schwebt (Füße über dem Boden), Kopf auf Höhe der übrigen Helden, Maßstab K wie Pop Idol.
   Idle: CSS (melody.css), alle Perioden teilen 8 s -> nahtlos. Ruhe-Momente A (Triller) / B (Pirouette). Tod a4melody.
   Klänge (Tod a4melody, Ruhe mltrill/mltwirl): melody_snd.py. Ersetzt das alte Modell (früher art3/singers.js, singer/avatars.js) und den Tod sgfairy. === */
const MLD4 = (() => {
  const {sv, lg} = A3, f1 = v => (+v).toFixed(1);
  const OL = '#1a0f24', K = 1.14, HS = .8, HO = [62, 70];
  const P = (d, fill, sw = 1.7, x = '') => `<path d="${d}" fill="${fill}" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"${x}/>`;
  const limb = (d, w, col) => `<path d="${d}" stroke="${OL}" stroke-width="${w + 2.6}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const gl = (d, o = .45, w = .9) => `<path d="${d}" stroke="#fff" stroke-width="${w}" fill="none" opacity="${o}" stroke-linecap="round"/>`;
  const hs = g => `<g transform="translate(${HO[0]} ${HO[1]}) scale(${HS}) translate(${-HO[0]} ${-HO[1]})">${g}</g>`;
  const hp = (x, y) => [HO[0] + (x - HO[0]) * HS, HO[1] + (y - HO[1]) * HS];
  /* Blüte (5 Blätter) */
  const bloom = (x, y, r, c, cc = '#ffe066') => { let s = ''; for(let i = 0; i < 5; i++){ const a = -Math.PI / 2 + i * Math.PI * 2 / 5; s += `<circle cx="${f1(x + Math.cos(a) * r * .62)}" cy="${f1(y + Math.sin(a) * r * .62)}" r="${f1(r * .5)}" fill="${c}"/>`; }
    return `<g stroke="${OL}" stroke-width=".8">${s}</g><g>${(() => { let t = ''; for(let i = 0; i < 5; i++){ const a = -Math.PI / 2 + i * Math.PI * 2 / 5; t += `<circle cx="${f1(x + Math.cos(a) * r * .62)}" cy="${f1(y + Math.sin(a) * r * .62)}" r="${f1(r * .5 - .4)}" fill="${c}"/>`; } return t; })()}</g><circle cx="${x}" cy="${y}" r="${f1(r * .32)}" fill="${cc}" stroke="${OL}" stroke-width=".6"/>`; };
  const leaf = (x, y, a, s, fill) => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${s})" d="M0 0 Q3 -3 7 0 Q3 3 0 0Z" fill="${fill}" stroke="${OL}" stroke-width="${f1(.8 / s)}" stroke-linejoin="round"/>`;
  /* Noten (wie SGN, aber mit Kontur im Figurstil) */
  const note1 = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M3 6V-13Q9 -11 10 -5" stroke="${OL}" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M3 6V-13Q9 -11 10 -5" stroke="${c}" stroke-width="1.8" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="6.5" rx="4.2" ry="3.1" fill="${c}" stroke="${OL}" stroke-width="1.3" transform="rotate(-20 0 6.5)"/><ellipse cx="-1" cy="5.6" rx="1.4" ry=".8" fill="#fff" opacity=".7" transform="rotate(-20 -1 5.6)"/></g>`;
  const note2 = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M2 6V-12L12 -15V3" stroke="${OL}" stroke-width="3.6" fill="none" stroke-linejoin="round"/><path d="M2 -12L12 -15V-10.6L2 -7.6Z" fill="${OL}"/><path d="M2 6V-12L12 -15V3" stroke="${c}" stroke-width="1.8" fill="none" stroke-linejoin="round"/>
    <ellipse cx="-1" cy="6.5" rx="4" ry="3" fill="${c}" stroke="${OL}" stroke-width="1.3" transform="rotate(-20 -1 6.5)"/><ellipse cx="9" cy="3.5" rx="4" ry="3" fill="${c}" stroke="${OL}" stroke-width="1.3" transform="rotate(-20 9 3.5)"/></g>`;
  const fermata = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 3 Q-9 -8 0 -8 Q9 -8 9 3" stroke="${OL}" stroke-width="4.2" fill="none" stroke-linecap="round"/><path d="M-9 3 Q-9 -8 0 -8 Q9 -8 9 3" stroke="${c}" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="0" cy="1" r="2.4" fill="${c}" stroke="${OL}" stroke-width="1.2"/></g>`;
  /* Glockenblumen-Mikro: Stiel (x0,y0)->(x1,y1), Blütenkelch öffnet sich in Stielrichtung */
  const bell = (x0, y0, x1, y1, pre) => { const a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI;
    return `<g class="ml-bell"><path d="M${x0} ${y0} Q${f1((x0 + x1) / 2 - 1.6)} ${f1((y0 + y1) / 2)} ${x1} ${y1}" stroke="${OL}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M${x0} ${y0} Q${f1((x0 + x1) / 2 - 1.6)} ${f1((y0 + y1) / 2)} ${x1} ${y1}" stroke="#4aa83a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <g transform="translate(${x1} ${y1}) rotate(${f1(a)})">${leaf(-1, 0, 150, .9, '#6cc85a')}<path d="M-.6 -2.6 Q2 -4.4 4.6 -4.6 Q6.6 -6.6 8.6 -5.2 Q8 -3.6 7.8 -2.2 Q9.2 0 7.8 2.2 Q8 3.6 8.6 5.2 Q6.6 6.6 4.6 4.6 Q2 4.4 -.6 2.6Z" fill="url(#${pre}Bell)" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M1 -1.6 Q4 -3 6.4 -3.4" stroke="#fff" stroke-width=".8" fill="none" opacity=".6" stroke-linecap="round"/><ellipse cx="7.9" cy="0" rx="1.3" ry="3.2" fill="#3a2a8a" opacity=".55"/><g class="ml-bellglow"><circle cx="9.4" cy="0" r="1.1" fill="#fff6c8"/><path d="M8.6 0 H10.4" stroke="#ffe066" stroke-width=".9" stroke-linecap="round"/></g></g></g>`; };

  function build(){
    const pre = 'mlA', u = n => `url(#${pre}${n})`;
    const C = {dr:['#dcfbb4', '#4cae48'], dr2:['#8ed672', '#24723a'], pet:['#e4fcc4', '#7ad064', '#ff9ccc'], hr:['#fff3b0', '#eba640'], hrB:['#f2cf6c', '#b87420'], gem:'#7af0c8', sash:'#ffd04a'};
    const defs = lg(pre + 'Sk', '#ffe8d6', '#f4c2a4') + lg(pre + 'SkD', '#f6d0b8', '#e0a888') + lg(pre + 'Hr', ...C.hr) + lg(pre + 'HrB', ...C.hrB) + lg(pre + 'Dr', ...C.dr) + lg(pre + 'Dr2', ...C.dr2) + lg(pre + 'Gold', '#fff0a0', '#c88a1a')
      + `<linearGradient id="${pre}Pet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.pet[0]}"/><stop offset=".62" stop-color="${C.pet[1]}"/><stop offset="1" stop-color="${C.pet[2]}"/></linearGradient>`
      + `<linearGradient id="${pre}Wg" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#f4fffc" stop-opacity=".94"/><stop offset=".45" stop-color="#8ee6ff" stop-opacity=".66"/><stop offset="1" stop-color="#ffaee2" stop-opacity=".66"/></linearGradient>`
      + `<linearGradient id="${pre}Wg2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4fffc" stop-opacity=".92"/><stop offset=".5" stop-color="#9cf0d2" stop-opacity=".64"/><stop offset="1" stop-color="#c4b0ff" stop-opacity=".62"/></linearGradient>`
      + lg(pre + 'Bell', '#d4dcff', '#6a6ae0')
      + `<radialGradient id="${pre}Iris" cx=".5" cy=".3" r=".75"><stop offset="0" stop-color="#e0fff4"/><stop offset=".55" stop-color="#26b49a"/><stop offset="1" stop-color="#0a4a44"/></radialGradient>`
      + `<radialGradient id="${pre}Gem" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="${C.gem}"/><stop offset="1" stop-color="#1a6a5a"/></radialGradient>`
      + `<radialGradient id="${pre}Aura"><stop offset="0" stop-color="#fff6c0" stop-opacity=".5"/><stop offset=".5" stop-color="#c8f4a0" stop-opacity=".16"/><stop offset="1" stop-color="#c8f4a0" stop-opacity="0"/></radialGradient>`
      + `<clipPath id="${pre}WcU"><path d="M60 84 C50 66 30 42 17 48 C8 54 16 72 31 79 C42 83 52 86 60 88Z"/></clipPath>`;
    /* ---------- Flügel (links gezeichnet, rechts gespiegelt) ---------- */
    const staff = [0, 1, 2, 3, 4].map(i => { const o = (i - 2) * 2.7; return `M${f1(60 + o * .5)} ${f1(86 + o * .3)} Q${f1(38 + o * .6)} ${f1(68 + o * 1.1)} ${f1(14 + o * .2)} ${f1(52 + o * 1.2)}`; }).join(' ');
    const wingU = `<path d="M60 84 C50 66 30 42 17 48 C8 54 16 72 31 79 C42 83 52 86 60 88Z" fill="${u('Wg')}" stroke="${OL}" stroke-width="1.6" stroke-opacity=".75" stroke-linejoin="round"/>
      <g clip-path="${u('WcU')}"><path d="${staff}" stroke="#ffffff" stroke-width=".7" fill="none" opacity=".55"/>
        <ellipse cx="34" cy="68.6" rx="2" ry="1.4" fill="#fff" opacity=".7" transform="rotate(-20 34 68.6)"/><path d="M35.8 68.2 V61" stroke="#fff" stroke-width=".7" opacity=".7"/>
        <ellipse cx="25" cy="58.6" rx="2" ry="1.4" fill="#fff" opacity=".55" transform="rotate(-20 25 58.6)"/><path d="M26.8 58.2 V51.4" stroke="#fff" stroke-width=".7" opacity=".55"/></g>
      ${gl('M22 50.6 Q14 54 19 64', .8, 1.1)}`;
    const wingL = `<path d="M60 90 C48 94 31 103 30 115 C31 124 43 121 50 112 C55 105 58 97 60 92Z" fill="${u('Wg2')}" stroke="${OL}" stroke-width="1.5" stroke-opacity=".75" stroke-linejoin="round"/>
      <path d="M58 93 Q46 102 36 114 M56 96 Q48 108 44 117" stroke="#fff" stroke-width=".7" fill="none" opacity=".5"/>${gl('M33 112 Q32 118 37 119', .7, 1)}`;
    const wingHalf = cls => `<g class="${cls}"><g class="ml-wingLo">${wingL}</g><g class="ml-wingUp">${wingU}</g></g>`;
    const wings = `<g class="ml-wings av-skip">${wingHalf('ml-wingL')}<g transform="translate(124 0) scale(-1 1)">${wingHalf('ml-wingR')}</g></g>`;
    /* ---------- Haare hinten (Körper-Koordinaten): lang, golden, gewellt, Spitzen eingedreht ---------- */
    /* bodenlang (länger als die ganze Figur): fällt hinter Körper und Beinen bis unter die Füße, Spitzen eingedreht */
    const hairLong = `${P('M45.6 50 Q36.4 64 40.4 80 Q34 94 38.6 107 Q32.4 121 36.2 135 Q32.6 145 37.4 151.6 Q40.8 155.6 44.6 152.8 Q42.4 148.4 46 145.4 Q46.8 151.4 51.6 151 Q49.6 145 51.8 138.6 L53.6 98 L70.4 98 L72.2 138.6 Q74.4 145 72.4 151 Q77.2 151.4 78 145.4 Q81.6 148.4 79.4 152.8 Q83.2 155.6 86.6 151.6 Q91.4 145 87.8 135 Q91.6 121 85.4 107 Q90 94 83.6 80 Q87.6 64 78.4 50Z', u('HrB'), 1.8)}
        <path d="M42.4 70 Q39.4 82 41.8 92 Q38 101 40.8 110 Q36.6 122 39.6 134 Q37.2 142 40.4 149 M47 84 Q45.6 98 47 112 Q45 126 47.6 140 M81.6 70 Q84.6 82 82.2 92 Q86 101 83.2 110 Q87.4 122 84.4 134 Q86.8 142 83.6 149 M77 84 Q78.4 98 77 112 Q79 126 76.4 140" stroke="#a86818" stroke-width="1" fill="none" opacity=".55" stroke-linecap="round"/>
        ${gl('M44.6 62 Q41.4 72 43.4 80 M80.4 62 Q83.4 70 81.8 78 M39.4 118 Q37.8 126 39.2 132', .5, 1.3)}`;
    /* ---------- Kopf (Kopf-Koordinaten, wird um 62/70 auf .8 verkleinert) ---------- */
    const eye = (x, m, cls) => { const X = dx => f1(x + m * dx);
      return `<g class="${cls}"><path d="M${X(-3.8)} 51.6 Q${X(0)} 47.2 ${X(4)} 50.6 Q${X(.6)} 55.4 ${X(-3.8)} 51.6Z" fill="#fff"/><circle cx="${X(.3)}" cy="51.5" r="2.6" fill="${u('Iris')}"/><circle cx="${X(.3)}" cy="51.8" r="1.05" fill="#06221e"/>
        <circle cx="${X(1.2)}" cy="50.5" r=".85" fill="#fff"/><circle cx="${X(-.7)}" cy="52.8" r=".4" fill="#fff" opacity=".8"/>
        <path d="M${X(-4)} 51.4 Q${X(0)} 47 ${X(4.2)} 50.4 L${X(5.4)} 49" stroke="${OL}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${X(3.2)} 49.6 L${X(4.6)} 47.6" stroke="${OL}" stroke-width=".9" stroke-linecap="round"/></g>`; };
    const ears = `${P('M47.6 46 L36.6 38.6 Q38.4 50.4 48.4 55Z', u('Sk'), 1.5)}<path d="M46 47.6 L40.4 43.4 Q41.4 49.4 46.6 52" stroke="#e0a088" stroke-width="1" fill="none"/>
      ${P('M76.4 46 L87.4 38.6 Q85.6 50.4 75.6 55Z', u('Sk'), 1.5)}<path d="M78 47.6 L83.6 43.4 Q82.6 49.4 77.4 52" stroke="#e0a088" stroke-width="1" fill="none"/>`;
    const faceP = 'M47 47 Q46.4 32 62 30.6 Q77.6 32 77 47 Q76.8 58 69.6 65 Q62 70 54.4 65 Q47.2 58 47 47Z';
    const face = `${P(faceP, u('Sk'), 2)}
      <g class="ml-eyes">${eye(55, -1, 'ml-eyeL')}${eye(69, 1, 'ml-eyeR')}</g>
      <g class="ml-eyesC" opacity="0"><path d="M51.4 51.4 Q55 54 58.6 51.4 M65.4 51.4 Q69 54 72.6 51.4" stroke="${OL}" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M51.4 51.4 L50.2 50.4 M72.6 51.4 L73.8 50.4" stroke="${OL}" stroke-width="1" stroke-linecap="round"/></g>
      <path d="M51.4 45.4 Q54.6 43.6 58 45 M66 45 Q69.4 43.6 72.6 45.4" stroke="#b07a2a" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      <path d="M62 53.6 Q61.2 56.4 62.6 57" stroke="#c8866a" stroke-width="1" fill="none" stroke-linecap="round"/>
      <ellipse cx="51.8" cy="57.2" rx="2.6" ry="1.3" fill="#ff7a9a" opacity=".4"/><ellipse cx="72.2" cy="57.2" rx="2.6" ry="1.3" fill="#ff7a9a" opacity=".4"/>
      <g class="ml-mouth"><path d="M59.6 60.2 Q62 59.4 64.4 60.2 Q64 63.8 62 64 Q60 63.8 59.6 60.2Z" fill="#a8284e" stroke="${OL}" stroke-width=".9" stroke-linejoin="round"/><path d="M60.6 62.6 Q62 61.8 63.4 62.6 Q62.8 63.6 62 63.6 Q61.2 63.6 60.6 62.6Z" fill="#ff8aa0"/></g>
      <g class="ml-mouthO" opacity="0"><ellipse cx="62" cy="62" rx="2.2" ry="2.9" fill="#a8284e" stroke="${OL}" stroke-width=".9"/><ellipse cx="62" cy="63.4" rx="1.3" ry="1" fill="#ff8aa0"/></g>`;
    const bangs = `${P('M45.4 52 Q41 28 62 26.4 Q83 28 78.6 52 Q77.2 43 73 38.4 Q69.6 43.6 64.4 42.2 Q63.6 38 61 35.2 Q57.4 41.6 51.8 42.6 Q48.6 44.4 45.4 52Z', u('Hr'), 1.9)}
        ${P('M46.4 44 Q41.4 58 43.6 72 Q42 80 45.6 87 Q49.4 79.6 48.8 70 Q48.2 58 50.8 47Z', u('Hr'), 1.5)}${P('M77.6 44 Q82.6 58 80.4 72 Q82 80 78.4 87 Q74.6 79.6 75.2 70 Q75.8 58 73.2 47Z', u('Hr'), 1.5)}
        ${gl('M50 34 Q56 29.6 63 29.4 M68 30.4 Q73 32 75.6 36', .85, 1.5)}<path d="M66 38 Q70.6 37 73.4 39.4 M53.6 40 Q57 38.6 59.6 36.6" stroke="#c88a2a" stroke-width=".9" fill="none" opacity=".7"/>`;
    const crown = `<g class="ml-crown">${leaf(44.6, 37.6, -150, 1.1, '#6cc85a')}${leaf(79.4, 37.6, -30, 1.1, '#6cc85a')}${leaf(57.6, 27, -110, 1, '#6cc85a')}${leaf(66.4, 27, -70, 1, '#6cc85a')}
          ${bloom(47.8, 33.4, 4.2, '#ffb4d8')}${bloom(55, 28.2, 4.4, '#ffffff', '#ffd04a')}${bloom(62.4, 25.6, 5, '#ffc8e4')}${bloom(69.8, 28.2, 4.4, '#dccbff', '#ffe066')}${bloom(76.4, 33.4, 4.2, '#fff4b0', '#ff9c5a')}</g>`;
    const head = `<g class="ml-headG"><g class="ml-head">${hs(`${ears}${face}${bangs}${crown}`)}</g></g>`;
    const headBack = hs(P('M44.4 56 Q36.6 24 62 22.6 Q87.4 24 79.6 56Z', u('HrB'), 1.8));
    /* ---------- Körper ---------- */
    /* Runder Blattschuh wie beim alten Modell (Fuß-Koordinaten: Öffnung über dem Beinende 0/0, Kappe zeigt in Beinrichtung +y), rosa Blütenknopf vorn –
       beide Füße gleich, rechts entlang des angewinkelten Beins gedreht */
    const shoe = `${P('M-3.6 -1.8 H3.6 V1.4 Q3.6 6 0 7 Q-3.6 6 -3.6 1.4Z', u('Dr'), 1.3)}<path d="M-3 .2 Q0 1.2 3 .2" stroke="#2e7a34" stroke-width=".7" fill="none" opacity=".7"/>${gl('M-2.2 1.8 Q-2.2 4.2 -.8 5.2', .55, .8)}
      <circle cx="0" cy="-.4" r="1.35" fill="#ffd0e8" stroke="${OL}" stroke-width=".7"/><circle cx="-.4" cy="-.8" r=".4" fill="#fff" opacity=".8"/>`;
    const legs = `<g class="ml-legs">${limb('M58.8 112 L58.4 131.4', 4.3, u('Sk'))}<g transform="translate(58.4 131.4)">${shoe}</g>
      <g class="ml-legR">${limb('M65 112 Q66.6 123 71.4 127.6', 4.3, u('Sk'))}<g transform="translate(71.4 127.6) rotate(-46)">${shoe}</g></g></g>`;
    const torso = `<path d="M59.4 66 H64.6 V76.4 Q62 77.6 59.4 76.4Z" fill="${u('Sk')}" stroke="${OL}" stroke-width="1.5"/>
      ${P('M55.8 75 Q62 73.2 68.2 75 Q70 84 68.8 93 Q62 95.6 55.2 93 Q54 84 55.8 75Z', u('Dr'), 1.7)}
      <path d="M56.8 77.4 Q59 81.4 62 81.8 Q65 81.4 67.2 77.4" stroke="#2e7a34" stroke-width="1" fill="none" opacity=".8"/>${gl('M57.4 79 Q56.6 85 57.2 90', .5, 1)}
      <path d="M58 86 Q62 88 66 86 M58.4 89.6 Q62 91.2 65.6 89.6" stroke="#2e7a34" stroke-width=".8" fill="none" opacity=".5"/>
      <g class="ml-gem"><path d="M62 78.6 L64.4 81.4 L62 84.4 L59.6 81.4Z" fill="${u('Gem')}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M61.2 80 L62 79.2" stroke="#fff" stroke-width=".7" opacity=".9"/></g>
      ${P('M57 75.4 Q50.4 73.4 47.8 79.4 Q52.4 82.6 57 79.8Z', u('Pet'), 1.3)}${P('M67 75.4 Q73.6 73.4 76.2 79.4 Q71.6 82.6 67 79.8Z', u('Pet'), 1.3)}
      <path d="M56 76.8 Q52.2 77.2 49.8 79.4 M68 76.8 Q71.8 77.2 74.2 79.4" stroke="#2e7a34" stroke-width=".7" fill="none" opacity=".7"/>`;
    const sash = `<path d="M55.4 92.6 Q62 95.2 68.6 92.6" stroke="${OL}" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M55.4 92.6 Q62 95.2 68.6 92.6" stroke="${u('Gold')}" stroke-width="1.9" fill="none" stroke-linecap="round"/>
      <g class="ml-bow">${P('M57 93.4 Q52.6 90.4 52.4 93.4 Q52.6 96.6 57 93.8Z', u('Gold'), 1)}${P('M57 93.6 Q55.6 98 53.8 100.6 Q56 100.4 57.8 97.6Z', u('Gold'), .9)}<circle cx="57.2" cy="93.6" r="1.3" fill="#ffe680" stroke="${OL}" stroke-width=".8"/></g>`;
    const skirt = `<g class="ml-skirt">${P('M55 92 Q45 100 40.6 116 Q45 119.6 49 116.6 Q52.6 121.6 57.4 118 Q62 122.6 66.6 118 Q71.4 121.6 75 116.6 Q79 119.6 83.4 116 Q79 100 69 92Z', u('Dr2'), 1.6)}
          ${P('M56 92.4 Q46.4 101 44.6 115 Q49.6 119.4 54.8 114.4 Q57 103 60.6 93.6Z', u('Pet'), 1.5)}${P('M63.4 93.6 Q67 103 69.2 114.4 Q74.4 119.4 79.4 115 Q77.6 101 68 92.4Z', u('Pet'), 1.5)}
          ${P('M58.8 93.8 Q56.2 104 57.4 116.8 Q62 121.4 66.6 116.8 Q67.8 104 65.2 93.8Z', u('Pet'), 1.5)}
          <path d="M52.4 98 Q49 106 48.6 113 M62 96 V117 M71.6 98 Q75 106 75.4 113" stroke="#2e7a34" stroke-width=".8" fill="none" opacity=".55"/>
          ${gl('M50.4 101 Q47.8 106 47.4 111 M60 98 Q59 104 59.4 110', .55, 1)}</g>`;
    /* Arme: links Mikro am Mund, rechts offene Hand mit schwebender Note */
    const hand = (x, y, r = 3) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r * 1.08)}" fill="${u('Sk')}" stroke="${OL}" stroke-width="1.1"/>`;
    const armL = `<g class="ml-armL">${limb('M56.6 78.4 Q55 86.6 47 89', 3.8, u('SkD'))}<path d="M55.4 81.4 Q54.4 85.6 51 87.6" stroke="#d0907a" stroke-width=".8" fill="none" opacity=".6" stroke-linecap="round"/>${limb('M47 89 Q47.8 82.4 51.6 77', 3.4, u('Sk'))}<path d="M45.2 88 Q45.6 90.8 48.4 90.6" stroke="${OL}" stroke-width=".8" fill="none" stroke-linecap="round"/>${gl('M47.6 85.6 Q48.6 81.6 51 79.4', .45, .7)}${bell(51.4, 77.6, 53.6, 68.6, pre)}${hand(51.4, 76.2)}<path d="M53.6 75.2 Q54.6 76.4 53.8 77.6" stroke="${OL}" stroke-width=".8" fill="none"/></g>`;
    const armR = `<g class="ml-armR">${limb('M67.6 78.4 Q73.8 84.2 75.8 89.4 Q78.4 87.6 81.4 84.4', 3.8, u('Sk'))}${hand(81.6, 84)}<path d="M80.2 81.4 L79.4 79.8 M82.4 81.2 L82.6 79.4 M84 82.4 L85 81" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/><path d="M80.2 81.4 L79.4 79.8 M82.4 81.2 L82.6 79.4 M84 82.4 L85 81" stroke="#f8d4bc" stroke-width="1" stroke-linecap="round"/>
      <g class="ml-palm"><g style="filter:drop-shadow(0 0 2.4px #fff2a0)">${note1(83, 72.6, .55, '#ffe066')}</g></g></g>`;
    /* Glitzer und schwebende Noten (SMIL/CSS, Perioden teilen 8 s) */
    const glints = `<g class="ml-glint av-skip" fill="#fff">${[[30, 60, 0], [94, 56, 1.4], [40, 112, 2.6], [86, 108, 3.4], [62, 34, .8], [100, 86, 2]].map(([x, y, b]) => `<path transform="translate(${x} ${y})" d="M0 -2.4 L.6 -.6 L2.4 0 L.6 .6 L0 2.4 L-.6 .6 L-2.4 0 L-.6 -.6Z" opacity="0"><animate attributeName="opacity" values="0;.9;0;0" keyTimes="0;.06;.14;1" dur="4s" begin="${b}s" repeatCount="indefinite"/></path>`).join('')}</g>`;
    const notes = `<g class="ml-notes av-skip"><g class="ml-n1">${note2(96, 60, .42, '#ffe066')}</g><g class="ml-n2">${note1(30, 70, .4, '#bdf28a')}</g><g class="ml-n3">${note1(98, 92, .34, '#ffc4e4')}</g></g>`;
    const body = `<ellipse class="a3-sh ml-shadow av-skip" cx="62" cy="158" rx="24" ry="4.6" fill="#000" opacity=".32"/>
<g class="ml-gest"><g class="ml-float">
<circle class="ml-aura av-skip" cx="62" cy="92" r="50" fill="${u('Aura')}"/>
${wings}
<g class="ml-hairback"><g class="ml-hairtail">${hairLong}</g></g>
<g class="ml-body">${headBack}${legs}${armR}${skirt}<g class="ml-chest">${torso}</g>${sash}${head}${armL}</g>
${glints}${notes}
</g></g>`;
    return sv(body, defs, K);
  }
  return {K, HS, HO, OL, hp, note1, note2, fermata, bell, bloom, leaf, build};
})();
SPEC_ART.melody = MLD4.build(); try { SPEC_ART_BASE.melody = SPEC_ART.melody; } catch(e){}

/* ======================================================================= Ruhe-Momente */
/* A Triller: Augen zu, Glockenblume hoch, langer Ton – Noten in den drei Melodiefarben spiralen aus dem Kelch, Flügel schwirren schneller.
   B Pirouette: steigt etwas, dreht sich einmal (Haar/Flügel fliegen mit), Funkenring, kleiner Knicks zum Schluss. */
const ML4_IDLE = {
  A(h){ const q = s => a3Q(h, s), D = 2800;
    a3An(q('.ml-gest'), 62, 120, [{transform:'none'}, {transform:'translateY(-3px)', offset:.25}, {transform:'translateY(-4px)', offset:.75}, {transform:'none'}], D);
    a3An(q('.ml-headG'), 62, 70, [{transform:'none'}, {transform:'rotate(-6deg)', offset:.2}, {transform:'rotate(-7deg)', offset:.5}, {transform:'rotate(-5deg)', offset:.8}, {transform:'none'}], D);
    a3An(q('.ml-armL'), 56.6, 79, [{transform:'none'}, {transform:'rotate(-10deg) translateY(-1px)', offset:.2}, {transform:'rotate(-12deg) translateY(-1px)', offset:.8}, {transform:'none'}], D);
    a3An(q('.ml-armR'), 67.4, 79, [{transform:'none'}, {transform:'rotate(-26deg)', offset:.25}, {transform:'rotate(-30deg)', offset:.6}, {transform:'rotate(-22deg)', offset:.8}, {transform:'none'}], D);
    const ec = q('.ml-eyesC'), eo = q('.ml-eyes'), mo = q('.ml-mouthO'), m = q('.ml-mouth');
    if(ec) ec.animate([{opacity:0}, {opacity:0, offset:.14}, {opacity:1, offset:.18}, {opacity:1, offset:.84}, {opacity:0, offset:.88}, {opacity:0}], D);
    if(eo) eo.animate([{opacity:1}, {opacity:1, offset:.14}, {opacity:0, offset:.18}, {opacity:0, offset:.84}, {opacity:1, offset:.88}, {opacity:1}], D);
    if(mo) mo.animate([{opacity:0}, {opacity:0, offset:.16}, {opacity:1, offset:.2}, {opacity:1, offset:.82}, {opacity:0, offset:.86}, {opacity:0}], D);
    if(m) m.animate([{opacity:1}, {opacity:1, offset:.16}, {opacity:0, offset:.2}, {opacity:0, offset:.82}, {opacity:1, offset:.86}, {opacity:1}], D);
    for(const s of ['.ml-wingL', '.ml-wingR']){ const w = q(s); if(w) w.animate([{transform:'none'}, {transform:'scaleX(.72) skewY(-4deg)', offset:.06}, {transform:'none', offset:.12}, {transform:'scaleX(.72) skewY(-4deg)', offset:.18}, {transform:'none', offset:.24}, {transform:'scaleX(.72) skewY(-4deg)', offset:.3}, {transform:'none', offset:.36}], {duration:D, iterations:1, easing:'ease-in-out'}); }
    const bg = q('.ml-bellglow'); if(bg) bg.animate([{filter:'none'}, {filter:'brightness(1.8) drop-shadow(0 0 3px #fff2a0)', offset:.2}, {filter:'brightness(1.8) drop-shadow(0 0 3px #fff2a0)', offset:.8}, {filter:'none'}], D);
    const COL = [SG_MEL_COL.melancholy || '#8ab8ff', SG_MEL_COL.drive || '#ffb43a', SG_MEL_COL.lament || '#9ae87a'];
    const [bx, by] = [62 + (76 - 62) * MLD4.K, 157 + (60 - 157) * MLD4.K], p = a3Pos(h, bx, by);   // rechts neben dem Mund, Noten ziehen nach rechts oben weg (nie übers Gesicht)
    for(let i = 0; i < 6; i++) a3Later(h, D * (.22 + i * .09), () => { const c = COL[i % 3], s = i % 2 ? 1 : .35, r = 16 + i * 4;
      AX.icon(h, sgNoteHtml(c, i % 2), [{transform:`translate(${p.dx}px,${p.dy}px) scale(.3)`, opacity:0}, {transform:`translate(${p.dx + s * r * .5}px,${p.dy - 14}px) scale(.85) rotate(${s * 10}deg)`, opacity:1, offset:.3},
        {transform:`translate(${p.dx - s * r * .3}px,${p.dy - 34}px) scale(.8) rotate(${-s * 8}deg)`, opacity:1, offset:.65}, {transform:`translate(${p.dx + s * r * .4}px,${p.dy - 54}px) scale(.6)`, opacity:0}], 1300, {z:27}); });
    if(h.hero) try { AUDIO.sfx('idle', {k:'mltrill'}); } catch(e){}
    return 'mltrill'; },
  B(h){ const q = s => a3Q(h, s), D = 2400;
    a3An(q('.ml-gest'), 62, 110, [{transform:'none'}, {transform:'translateY(-7px)', offset:.22, easing:'ease-out'}, {transform:'translateY(-8px)', offset:.6}, {transform:'translateY(1.5px) scaleY(.97)', offset:.82, easing:'ease-in-out'}, {transform:'none'}], D);
    for(const s of ['.ml-body', '.ml-wings', '.ml-hairback']) a3An(q(s), 62, 100, [{transform:'scaleX(1)'}, {transform:'scaleX(1)', offset:.18}, {transform:'scaleX(.06)', offset:.32}, {transform:'scaleX(-1)', offset:.44}, {transform:'scaleX(-.06)', offset:.56}, {transform:'scaleX(1)', offset:.7}, {transform:'scaleX(1)'}], {duration:D, easing:'ease-in-out'});
    a3An(q('.ml-skirt'), 62, 93, [{transform:'none'}, {transform:'none', offset:.2}, {transform:'scale(1.12,.92)', offset:.45}, {transform:'scale(1.06,.96)', offset:.7}, {transform:'none'}], D);
    a3An(q('.ml-headG'), 62, 70, [{transform:'none'}, {transform:'none', offset:.72}, {transform:'rotate(8deg) translateY(1px)', offset:.84}, {transform:'none'}], D);
    const ec = q('.ml-eyesC'), eo = q('.ml-eyes');
    if(ec) ec.animate([{opacity:0}, {opacity:0, offset:.74}, {opacity:1, offset:.78}, {opacity:1, offset:.9}, {opacity:0, offset:.94}, {opacity:0}], D);
    if(eo) eo.animate([{opacity:1}, {opacity:1, offset:.74}, {opacity:0, offset:.78}, {opacity:0, offset:.9}, {opacity:1, offset:.94}, {opacity:1}], D);
    a3Later(h, D * .5, () => { AX.ring(h, '#fff2a0', 64, {at:'mid', flat:true, dur:700}); AX.sparks(h, ['#fff6c8', '#c8f49a', '#ffc4e4', '#fff'], 10, {dist:36, sz:3, shape:'glint', dur:700}); });
    a3Later(h, D * .78, () => AX.icon(h, sgNoteHtml('#ffe066', 1), [{transform:'translate(18px,0) scale(.4)', opacity:0}, {transform:'translate(28px,-18px) scale(1) rotate(8deg)', opacity:1, offset:.35}, {transform:'translate(36px,-42px) scale(.8)', opacity:0}], 1000, {at:'top', dy:24, z:27}));
    if(h.hero) try { AUDIO.sfx('idle', {k:'mltwirl'}); } catch(e){}
    return 'mltwirl'; },
};
IDLE.melody = h => ML4_IDLE[Math.random() < .5 ? 'A' : 'B'](h);

/* Angriff: langes Haar schwingt verzögert nach (additiv zur Idle-Welle) */
try { const F = ATK_FX.melody; if(F) for(const m of ['hit', 'area', 'pierce']) if(typeof F[m] === 'function'){ const f0 = F[m];
  F[m] = function(h){ try { const t = a3Q(h, '.ml-hairtail'); if(t) t.animate([{transform:'none'}, {transform:'skewX(-4deg)', offset:.25}, {transform:'skewX(3deg)', offset:.55}, {transform:'skewX(-1.2deg)', offset:.8}, {transform:'none'}],
    {duration:950, delay:110, easing:'ease-in-out', composite:'add'}); } catch(e){} return f0.apply(this, arguments); }; } } catch(e){}

/* ======================================================================= Tod a4melody
   „Der letzte Ton verklingt“: sie singt einen letzten langen Ton (Noten zittern), der Ton bricht, die Augen fallen zu,
   die Flügel sinken, sie segelt wie ein Blatt zu Boden und löst sich in goldenes Licht auf. Die Glockenblume fällt,
   bleibt liegen, darüber schwebt eine leise pulsierende Fermate (der gehaltene, letzte Ton). */
DEATH_STYLE.melody = 'a4melody';
{ const K = MLD4.K, rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1, F = v => (+v).toFixed(1);
  /* drei letzte Noten aus dem Kelch: steigen, zittern, zerfallen */
  const [bx, by] = a3P(56, 66, K);
  let last = '';
  [['#fff2a0', 0], ['#c8f49a', 1], ['#ffc4e4', 0]].forEach(([c, two], i) => { const b = .12 + i * .2, x1 = bx + 10 + i * 12, y1 = by - 18 - i * 8;
    last += `<g opacity="0">${a3Smil('opacity', '0;1;1;0', 1.25, b, ' keyTimes="0;.15;.7;1"')}<g>${a3SmilT('translate', `${F(bx)} ${F(by)};${F(x1)} ${F(y1)};${F(x1 + 2)} ${F(y1 + 6)}`, 1.25, b, ' keyTimes="0;.55;1" calcMode="spline" keySplines=".2 .7 .4 1;.5 0 .8 .6"')}
      <g>${a3SmilT('rotate', '0;-8;8;-14;20', 1.25, b)}${(two ? MLD4.note2 : MLD4.note1)(0, 0, .5, c)}</g></g></g>`; });
  /* Lichtfunken aus dem Körper (Auflösen), steigen auf */
  let motes = '';
  for(let i = 0; i < 22; i++){ const [x, y] = a3P(46 + rnd(i, 1) * 32, 60 + rnd(i, 2) * 80, K), b = 1.75 + rnd(i, 3) * .7, d = 1 + rnd(i, 4) * .6, dx = (rnd(i, 5) - .5) * 26, dy = -24 - rnd(i, 6) * 34, r = .9 + rnd(i, 7) * 1.2, c = ['#fff6c8', '#ffe066', '#c8f49a', '#ffc4e4'][i % 4];
    motes += `<circle cx="${F(x)}" cy="${F(y + 14)}" r="${F(r)}" fill="${c}" opacity="0" style="filter:drop-shadow(0 0 1.5px ${c})">${a3Smil('opacity', '0;1;0', d, b)}${a3SmilT('translate', `0 0;${F(dx)} ${F(dy)}`, d, b, ' calcMode="spline" keySplines=".2 .6 .4 1"')}</circle>`; }
  /* Blütenblätter segeln herab */
  let petals = '';
  [[50, 108, -1], [72, 112, 1], [60, 120, -1]].forEach(([x, y, s], i) => { const [px, py] = a3P(x, y, K), b = 1.9 + i * .15, gy = 166 - i * 1.5;
    petals += `<g opacity="0">${a3Smil('opacity', '0;1;1', 1.6, b, ' keyTimes="0;.1;1"')}<g>${a3SmilT('translate', `${F(px)} ${F(py)};${F(px + s * 9)} ${F((py + gy) / 2)};${F(px - s * 4)} ${F(gy - 6)};${F(px + s * 3)} ${F(gy)}`, 1.6, b, ' keyTimes="0;.35;.7;1" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1;.4 0 .6 1"')}
      <g>${a3SmilT('rotate', `0;${s * 50};${-s * 20};${s * 70}`, 1.6, b, ' keyTimes="0;.35;.7;1"')}<path d="M0 -4 Q3.4 -1 0 4.6 Q-3.4 -1 0 -4Z" fill="url(#mlDPet)" stroke="${MLD4.OL}" stroke-width=".9"/></g></g></g>`; });
  /* Glockenblume fällt aus der Hand (Startpunkt = Hand im Modell), schaukelt, bleibt liegen */
  const [hx, hy] = a3P(51.4, 76.6, K), lx = 52, ly = 165;
  const bellF = `<g opacity="0">${a3Smil('opacity', '0;1', .01, 1.0)}<g transform="translate(${F(hx)} ${F(hy)})">${a3SmilT('translate', `${F(hx)} ${F(hy)};${F(hx - 3)} ${F(hy + 22)};${F(hx + 4)} ${F(hy + 48)};${lx} ${ly - 3};${lx} ${ly}`, 1.35, 1.0, ' keyTimes="0;.3;.65;.9;1" calcMode="spline" keySplines=".5 0 .7 .6;.4 0 .6 1;.5 0 .8 .6;.3 0 .6 1"')}
      <g>${a3SmilT('rotate', '0;-40;20;-70;-84', 1.35, 1.0, ' keyTimes="0;.3;.65;.9;1"')}<g transform="scale(${K})">${MLD4.bell(0, 0, 2.2, -9, 'mlD')}</g></g></g></g>`;
  /* Fermate über der Blume: der gehaltene letzte Ton */
  const ferm = `<g opacity="0" style="filter:drop-shadow(0 0 3px #fff2a0)">${a3Smil('opacity', '0;.95', .7, 2.6)}<g transform="translate(${lx + 4} ${ly - 20})">
      <animateTransform attributeName="transform" type="translate" values="${lx + 4} ${ly - 20};${lx + 4} ${ly - 23};${lx + 4} ${ly - 20}" dur="4s" begin="3.3s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/>
      ${MLD4.fermata(0, 0, .8, '#fff4c0')}<animate attributeName="opacity" values="1;.55;1" dur="4s" begin="3.3s" repeatCount="indefinite"/></g></g>`;
  const glow = `<ellipse cx="${lx + 2}" cy="${ly + 1}" rx="14" ry="3.4" fill="#fff2a0" opacity="0">${a3Smil('opacity', '0;.38', .6, 2.5)}<animate attributeName="opacity" values=".38;.14;.38" dur="4s" begin="3.3s" repeatCount="indefinite"/></ellipse>`;
  /* Lichtsäule beim Auflösen */
  const [cx] = a3P(62, 0, K);
  const pillar = `<path d="M${cx - 14} 166 L${cx - 6} 40 L${cx + 6} 40 L${cx + 14} 166Z" fill="#fff6c8" opacity="0">${a3Smil('opacity', '0;.22;0', 1.3, 1.8)}</path>`;
  const ring = `<ellipse cx="${cx}" cy="166" rx="6" ry="1.8" fill="none" stroke="#fff2a0" stroke-width="2" opacity="0">${a3Smil('opacity', '0;.8;0', .6, 1.85)}${a3Smil('rx', '6;34', .6, 1.85)}${a3Smil('ry', '1.8;6', .6, 1.85)}</ellipse>`;
  const pdefs = `<defs>${A3.lg('mlDBell', '#d4dcff', '#6a6ae0')}${A3.lg('mlDPet', '#e4fcc4', '#ff9ccc')}</defs>`;
  DEATH_PROPS.a4melody = {b:`<ellipse cx="75" cy="167" rx="30" ry="5" fill="#000" opacity=".28"><animate attributeName="opacity" values=".28;.12" dur=".8s" begin="2.2s" fill="freeze"/></ellipse>${glow}`,
    f:`${pdefs}${last}${pillar}${ring}${motes}${petals}${bellF}${ferm}`};
}
