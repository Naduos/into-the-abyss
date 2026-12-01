/* === SINGER – Figuren (Melody, Diss Rapper, Pop Idol) === */
(() => {
const LN = '#1a1420';
/* ---------- Melody: kleine schwebende Fee, Haar länger als sie selbst ---------- */
const melody = `<svg width="150" height="176" viewBox="-6 -4 150 176"><defs>
<linearGradient id="sgmHair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2b0"/><stop offset=".35" stop-color="#f4d470"/><stop offset=".8" stop-color="#e0b04a"/><stop offset="1" stop-color="#f4d77a" stop-opacity=".85"/></linearGradient>
<linearGradient id="sgmHair2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d8a640"/><stop offset=".5" stop-color="#f8e08a"/><stop offset="1" stop-color="#d8a640"/></linearGradient>
<linearGradient id="sgmDress" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8f5a8"/><stop offset=".6" stop-color="#94e070"/><stop offset="1" stop-color="#6cc458"/></linearGradient>
<radialGradient id="sgmWing" cx=".3" cy=".6" r=".9"><stop offset="0" stop-color="#ffffff" stop-opacity=".85"/><stop offset=".5" stop-color="#c8ffe8" stop-opacity=".45"/><stop offset="1" stop-color="#9af0d0" stop-opacity=".12"/></radialGradient>
<radialGradient id="sgmGlow"><stop offset="0" stop-color="#eaffb0" stop-opacity=".55"/><stop offset="1" stop-color="#eaffb0" stop-opacity="0"/></radialGradient></defs>
<ellipse class="sgm-shadow" cx="72" cy="164" rx="26" ry="4.5" fill="#000" opacity=".3"><animate attributeName="rx" values="26;22;26;22;26" dur="6s" repeatCount="indefinite"/><animate attributeName="opacity" values=".3;.22;.3;.22;.3" dur="6s" repeatCount="indefinite"/></ellipse>
<g class="sgm-float"><animateTransform attributeName="transform" type="translate" values="0 0;-6 -5;0 -1;6 -5;0 0" keyTimes="0;.25;.5;.75;1" dur="6s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1"/>
<circle cx="72" cy="78" r="44" fill="url(#sgmGlow)"/>
<g class="sgm-hairback"><g><animateTransform attributeName="transform" type="skewX" values="0;3;0;-3;0" dur="5s" repeatCount="indefinite"/>
  <g fill="none" stroke-linecap="round" stroke="url(#sgmHair)">
    <path d="M63 52 Q50 74 54 98 Q58 120 46 140 Q42 150 47 157" stroke-width="13"/>
    <path d="M72 58 Q66 86 72 110 Q77 132 68 158" stroke-width="12"/>
    <path d="M82 52 Q96 72 90 96 Q86 118 98 136 Q103 146 100 154" stroke-width="13"/></g>
  <g fill="none" stroke-linecap="round" stroke="#c4962e" stroke-width="1" opacity=".7"><path d="M58 60 Q48 80 51 100 Q54 122 43 142"/><path d="M68 64 Q63 90 68 112 Q72 134 64 156"/><path d="M87 60 Q98 78 93 98 Q90 118 101 136"/></g>
  <g fill="none" stroke-linecap="round" stroke="#fff6c8" stroke-width="1.6" opacity=".65"><path d="M64 60 Q55 80 58 100 Q61 118 52 136"/><path d="M74 66 Q70 90 75 110 Q78 128 72 150"/><path d="M84 60 Q93 76 88 96 Q85 114 95 132"/></g>
</g></g>
<g class="sgm-wings">
  <g class="sgm-wingL"><path d="M66 70 Q36 40 26 58 Q20 74 40 80 Q24 92 34 104 Q48 110 64 80Z" fill="url(#sgmWing)" stroke="#9ae8c8" stroke-width="1.2"/><path d="M64 74 Q42 56 32 62 M62 80 Q44 92 38 100" stroke="#ffffff" stroke-width=".9" fill="none" opacity=".7"/>
    <animateTransform attributeName="transform" type="rotate" values="0 66 76;-9 66 76;0 66 76" dur=".55s" repeatCount="indefinite"/></g>
  <g class="sgm-wingR"><path d="M78 70 Q104 36 116 52 Q124 68 104 78 Q120 88 112 102 Q98 110 80 80Z" fill="url(#sgmWing)" stroke="#9ae8c8" stroke-width="1.2" opacity=".85"/><path d="M80 74 Q100 54 110 58 M82 80 Q100 90 106 98" stroke="#ffffff" stroke-width=".9" fill="none" opacity=".6"/>
    <animateTransform attributeName="transform" type="rotate" values="0 78 76;9 78 76;0 78 76" dur=".55s" repeatCount="indefinite"/></g></g>
<g class="sgm-body">
  <path d="M66 104 Q64 116 63 124 L67 124 Q69 114 70 104Z M74 104 Q76 116 78 123 L82 122 Q79 112 78 104Z" fill="#f6d8c0" stroke="#c89a80" stroke-width=".9"/>
  <ellipse cx="64.5" cy="125.5" rx="3.6" ry="2" fill="#7ac860" stroke="#3a7a2a" stroke-width=".8"/><ellipse cx="80.5" cy="124" rx="3.6" ry="2" fill="#7ac860" stroke="#3a7a2a" stroke-width=".8"/>
  <path d="M64 74 Q72 70 80 74 L82 88 Q92 100 90 106 Q86 102 82 107 Q78 102 74 108 Q70 102 66 108 Q62 102 58 107 Q54 104 56 98 Q62 90 63 88Z" fill="url(#sgmDress)" stroke="#3e8a32" stroke-width="1.2" stroke-linejoin="round"/>
  <path d="M60 100 Q66 96 72 100 Q78 96 86 100" stroke="#e8ffd0" stroke-width="1" fill="none" opacity=".8"/><path d="M66 78 Q72 82 78 78" stroke="#4e9a3a" stroke-width="1" fill="none"/>
  <circle cx="72" cy="85" r="1.6" fill="#fff7c0"/>
  <path d="M65 76 Q58 82 60 92 Q61 96 64 96" stroke="#f6d8c0" stroke-width="4.2" fill="none" stroke-linecap="round"/><path d="M79 76 Q88 78 90 70" stroke="#f6d8c0" stroke-width="4.2" fill="none" stroke-linecap="round"/>
  <circle cx="90.5" cy="68.5" r="2.6" fill="#f6d8c0" stroke="#c89a80" stroke-width=".8"/>
  <rect x="69.5" y="66" width="5" height="7" rx="2" fill="#f6d8c0"/>
  <circle cx="72" cy="57" r="11" fill="#f9e0ca" stroke="#c89a80" stroke-width="1.1"/>
  <ellipse cx="68" cy="58" rx="1.3" ry="1.8" fill="#3a5a2a"/><ellipse cx="76.5" cy="58" rx="1.3" ry="1.8" fill="#3a5a2a"/><circle cx="68.4" cy="57.4" r=".5" fill="#fff"/><circle cx="76.9" cy="57.4" r=".5" fill="#fff"/>
  <ellipse cx="66" cy="62" rx="2.2" ry="1.2" fill="#ff9ab0" opacity=".45"/><ellipse cx="78.5" cy="62" rx="2.2" ry="1.2" fill="#ff9ab0" opacity=".45"/>
  <ellipse class="sgm-mouth" cx="72.5" cy="63.2" rx="1.6" ry="1.4" fill="#c0505a"><animate attributeName="ry" values="1.4;2;1;1.8;1.4" dur="1.6s" repeatCount="indefinite"/></ellipse>
  <path d="M79 52 L86 47 L83 54Z" fill="#f9e0ca" stroke="#c89a80" stroke-width=".8"/>
</g>
<g class="sgm-hairfront"><path d="M60 54 Q58 40 72 40 Q88 40 86 56 Q82 48 76 47 Q72 52 64 50 Q62 52 60 54Z" fill="url(#sgmHair2)" stroke="#b88a30" stroke-width="1"/>
  <path d="M61 52 Q56 70 58 88 Q59 98 55 106 Q62 100 62 88 Q62 72 64 56Z" fill="url(#sgmHair)" stroke="#b88a30" stroke-width=".9"/>
  <path d="M84 52 Q90 64 88 78 Q87 86 90 92 Q84 88 84 78 Q84 66 82 56Z" fill="url(#sgmHair)" stroke="#b88a30" stroke-width=".9"/>
  <path d="M66 42 Q72 39 80 42" stroke="#fffbe0" stroke-width="1.4" fill="none" opacity=".8"/>
  <g class="sgm-crown"><circle cx="64" cy="44" r="2" fill="#ffd0e0"/><circle cx="68.5" cy="41.5" r="2.2" fill="#fff4b0"/><circle cx="74" cy="40.6" r="2" fill="#c8f0ff"/><circle cx="79.5" cy="41.8" r="2" fill="#ffd0e0"/><path d="M63 45 Q72 38 82 43" stroke="#7ac860" stroke-width="1.2" fill="none"/></g></g>
<g class="sgm-notes" fill="#fff0a0" stroke="#b88a30" stroke-width=".5">
  <g><path d="M98 52 v-9 l5 -1.5 v8" stroke="#e8c050" stroke-width="1.2" fill="none"/><ellipse cx="96.6" cy="52.4" rx="2.1" ry="1.5"/><ellipse cx="101.6" cy="50.4" rx="2.1" ry="1.5"/>
    <animateTransform attributeName="transform" type="translate" values="0 6;6 -10;12 -22" dur="3.2s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="3.2s" repeatCount="indefinite"/></g>
  <g><path d="M92 44 v-8" stroke="#e8c050" stroke-width="1.1" fill="none"/><path d="M92 36 q4 1 4 5" stroke="#e8c050" stroke-width="1.1" fill="none"/><ellipse cx="90.6" cy="44.3" rx="2" ry="1.4"/>
    <animateTransform attributeName="transform" type="translate" values="0 8;-2 -6;2 -20" dur="3.2s" begin="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="3.2s" begin="1.6s" repeatCount="indefinite"/></g></g>
</g></svg>`;
/* ---------- Diss Rapper: Hoodie über der Cap, Baggy Jeans, Mikro am Mund, zeigt auf die Gegner ---------- */
const rapper = `<svg width="150" height="176" viewBox="-6 -4 150 176"><defs>
<linearGradient id="sgrHood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a4e58"/><stop offset=".6" stop-color="#30333b"/><stop offset="1" stop-color="#1e2026"/></linearGradient>
<linearGradient id="sgrJean" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2e4a78"/><stop offset=".5" stop-color="#3e5e94"/><stop offset="1" stop-color="#263e66"/></linearGradient>
<linearGradient id="sgrCap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a4a"/><stop offset="1" stop-color="#d84a1a"/></linearGradient></defs>
<ellipse class="sg-sh" cx="70" cy="164" rx="44" ry="6" fill="#000" opacity=".4"/>
<g class="sgr-legs"><animateTransform attributeName="transform" type="scale" values="1 1;1 .975;1 1" dur=".62s" repeatCount="indefinite" additive="sum"/>
  <g transform="translate(0 0)">
  <path d="M46 98 Q42 128 40 150 Q50 156 62 152 Q64 128 70 104Z" fill="url(#sgrJean)" stroke="#121c30" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M70 104 Q76 128 80 152 Q92 156 100 150 Q98 126 94 98Z" fill="url(#sgrJean)" stroke="#121c30" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M46 132 Q52 136 60 132 M44 142 Q52 146 62 142 M82 134 Q90 138 96 132 M82 144 Q90 147 98 142" stroke="#1e3054" stroke-width="1.2" fill="none"/>
  <path d="M55 110 Q53 126 52 140 M84 112 Q87 128 89 140" stroke="#5a7ab0" stroke-width="1" fill="none" opacity=".6"/>
  <path d="M36 150 Q36 145 44 145 H62 Q66 145 66 150 V156 Q66 160 62 160 H38 Q34 160 34 156Z" fill="#f4f4f0" stroke="#3a3a3a" stroke-width="1.4"/><path d="M35 155 H66" stroke="#c8c8c0" stroke-width="2"/><path d="M48 148 L56 146" stroke="#ff7a3a" stroke-width="2"/>
  <path d="M78 150 Q78 145 86 145 H100 Q106 145 106 151 V156 Q106 160 102 160 H80 Q76 160 76 156Z" fill="#f4f4f0" stroke="#3a3a3a" stroke-width="1.4"/><path d="M77 155 H106" stroke="#c8c8c0" stroke-width="2"/><path d="M90 148 L98 146" stroke="#ff7a3a" stroke-width="2"/></g></g>
<g class="sgr-up"><animateTransform attributeName="transform" type="translate" values="0 0;0 2.4;0 0" dur=".62s" repeatCount="indefinite"/>
  <path d="M40 92 Q40 102 50 104 H92 Q102 102 100 92Z" fill="#26282e" stroke="${LN}" stroke-width="1.2"/>
  <path d="M38 58 Q50 50 70 50 Q92 50 104 58 Q110 76 104 100 Q92 106 70 106 Q46 106 36 100 Q32 78 38 58Z" fill="url(#sgrHood)" stroke="${LN}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M48 96 Q70 102 94 96" stroke="#1a1c22" stroke-width="3.4" fill="none"/>
  <path d="M56 78 H84 L82 92 H58Z" fill="#26282e" stroke="#16181c" stroke-width="1"/><path d="M56 78 Q70 86 84 78" stroke="#16181c" stroke-width="1" fill="none"/>
  <g transform="translate(70 70)"><path d="M-9 -4 L0 -9 L9 -4 L6 5 L-6 5Z" fill="none" stroke="#ff7a3a" stroke-width="1.8" stroke-linejoin="round"/><path d="M-3 -1 L3 2 M3 -1 L-3 2" stroke="#ffb070" stroke-width="1.4"/></g>
  <path d="M63 56 Q62 66 60 74 M77 56 Q78 66 80 72" stroke="#ff7a3a" stroke-width="1.4" fill="none"/><circle cx="60" cy="75" r="1.6" fill="#ffb070"/><circle cx="80" cy="73" r="1.6" fill="#ffb070"/>
  <path d="M60 58 Q70 66 80 58" stroke="#e8c24a" stroke-width="2.2" fill="none"/><path d="M60 58 Q70 66 80 58" stroke="#fff0a0" stroke-width=".8" fill="none" stroke-dasharray="1.6 1.2"/><circle cx="70" cy="64" r="2.6" fill="#e8c24a" stroke="#8a6a10" stroke-width=".8"/>
  <g class="sgr-point"><path d="M98 64 Q116 64 128 66" stroke="url(#sgrHood)" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M98 59 Q116 59 127 61" stroke="#4e525c" stroke-width="1.4" fill="none"/>
    <rect x="121" y="60" width="9" height="11" rx="2" fill="#26282e" stroke="${LN}" stroke-width="1"/>
    <path d="M130 63 Q134 62 140 63 Q142 64.5 140 66 H131" fill="#a8704a" stroke="#4a2a14" stroke-width="1"/><path d="M131 66 Q134 69 133 71 Q130 70 130 67" fill="#a8704a" stroke="#4a2a14" stroke-width=".9"/>
    <animateTransform attributeName="transform" type="rotate" values="0 98 64;-3 98 64;0 98 64;2 98 64;0 98 64" dur="2.48s" repeatCount="indefinite"/></g>
  <g class="sgr-head">
    <path d="M47 40 Q44 16 70 12 Q94 14 94 40 Q96 54 88 60 Q70 64 52 60 Q44 54 47 40Z" fill="url(#sgrHood)" stroke="${LN}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M54 30 Q60 16 76 16 Q90 18 92 30 L92 34 L56 34Z" fill="url(#sgrCap)" stroke="#6a1a08" stroke-width="1.4"/>
    <path d="M86 31 Q100 30 108 33 Q104 37 90 37Z" fill="#c43a12" stroke="#5a1406" stroke-width="1.3"/>
    <path d="M71 17 V33" stroke="#a8300e" stroke-width="1"/><circle cx="74" cy="17.5" r="1.6" fill="#a8300e"/>
    <path d="M58 34 Q57 50 64 55 Q74 58 84 54 Q90 48 89 36Z" fill="#9a6440" stroke="#4a2a14" stroke-width="1.2"/>
    <path d="M58 35 H90 Q88 41 82 41 Q74 40 58 40Z" fill="#000" opacity=".28"/>
    <path d="M76 42 Q80 41 83 42.5" stroke="#2a1608" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M67 42.5 Q70 41.5 72 42.5" stroke="#2a1608" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <circle cx="79.5" cy="44.5" r="1.1" fill="#1a0c04"/><circle cx="69.8" cy="44.8" r="1.1" fill="#1a0c04"/>
    <path d="M86 46 Q88 49 85 50" stroke="#6a4024" stroke-width="1.1" fill="none"/>
    <ellipse class="sgr-mouth" cx="80" cy="51.5" rx="2.4" ry="1.2" fill="#3a1208"><animate attributeName="ry" values="1.2;2.2;.8;2;1.2;.6;1.8;1.2" dur="1.24s" repeatCount="indefinite"/></ellipse>
    <path d="M50 40 Q50 56 58 60" stroke="#16181c" stroke-width="1.6" fill="none"/><path d="M52 24 Q58 14 70 13" stroke="#5a5e68" stroke-width="1.4" fill="none" opacity=".8"/>
  </g>
  <g class="sgr-micarm"><path d="M40 64 Q30 80 44 84 Q60 82 78 58" stroke="url(#sgrHood)" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 64 Q30 80 44 84 Q60 82 78 58" stroke="${LN}" stroke-width="1" fill="none" opacity=".5"/>
    <ellipse cx="80" cy="57" rx="5" ry="4.4" fill="#a8704a" stroke="#4a2a14" stroke-width="1"/>
    <g class="sgr-mic"><rect x="81" y="52" width="5" height="14" rx="2" transform="rotate(-28 83 59)" fill="#2a2a30" stroke="#0a0a0e" stroke-width="1"/><circle cx="88.5" cy="50.5" r="4.6" fill="#b8bcc4" stroke="#3a3a44" stroke-width="1.2"/><path d="M85 49 h7 M86 52 h6 M87 47 h3" stroke="#6a6e78" stroke-width=".7"/></g></g>
  <g class="sgr-waves" fill="none" stroke="#ffb070" stroke-width="1.4" stroke-linecap="round" opacity=".8">
    <path d="M95 45 Q98 49 95 54"><animate attributeName="opacity" values="0;1;0" dur="1.24s" repeatCount="indefinite"/></path><path d="M99 42 Q104 49 99 57"><animate attributeName="opacity" values="0;0;1;0" dur="1.24s" repeatCount="indefinite"/></path></g>
</g></svg>`;
/* ---------- Pop Idol: holografisch schimmernd (Pastell-Regenbogen), Hand in der Hüfte, Mikro am Mund ---------- */
const idol = `<svg width="150" height="176" viewBox="-6 -4 150 176"><defs>
<linearGradient id="sgpHolo" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="#a8d8ff"/><stop offset=".22" stop-color="#ffc4ec"/><stop offset=".45" stop-color="#b8fff0"/><stop offset=".6" stop-color="#ffffff"/><stop offset=".8" stop-color="#d4b8ff"/><stop offset="1" stop-color="#9ae8ff"/>
  <animateTransform attributeName="gradientTransform" type="rotate" values="0 .5 .5;360 .5 .5" dur="7s" repeatCount="indefinite"/></linearGradient>
<linearGradient id="sgpHolo2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffb8e6"/><stop offset=".3" stop-color="#c8f4ff"/><stop offset=".55" stop-color="#ffffff"/><stop offset=".75" stop-color="#a8ffe8"/><stop offset="1" stop-color="#e0c4ff"/>
  <animateTransform attributeName="gradientTransform" type="translate" values="-.6 0;.6 0;-.6 0" dur="4.2s" repeatCount="indefinite"/></linearGradient>
<linearGradient id="sgpHair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8f0ff"/><stop offset=".3" stop-color="#ffc8ee"/><stop offset=".55" stop-color="#b8eaff"/><stop offset=".8" stop-color="#b4ffe8"/><stop offset="1" stop-color="#e6d0ff"/>
  <animateTransform attributeName="gradientTransform" type="translate" values="0 -.15;0 .15;0 -.15" dur="5s" repeatCount="indefinite"/></linearGradient>
<linearGradient id="sgpSkin" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f2cdb8"/><stop offset="1" stop-color="#e6b8a0"/></linearGradient></defs>
<ellipse class="sg-sh" cx="72" cy="164" rx="34" ry="5.5" fill="#000" opacity=".38"/>
<g class="sgp-body"><animateTransform attributeName="transform" type="rotate" values="-2.2 72 160;2.2 72 160;-2.2 72 160" dur="1.24s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/>
<g class="sgp-hairback"><path d="M60 22 Q46 30 48 58 Q50 84 46 104 Q52 112 60 106 Q58 86 62 62Z" fill="url(#sgpHair)" stroke="#9a8ac0" stroke-width="1"/>
  <path d="M84 22 Q96 32 94 58 Q92 84 98 106 Q90 112 84 104 Q86 84 82 62Z" fill="url(#sgpHair)" stroke="#9a8ac0" stroke-width="1"/>
  <animateTransform attributeName="transform" type="skewX" values="1.5;-1.5;1.5" dur="1.24s" repeatCount="indefinite"/></g>
<path d="M64 112 Q62 132 63 150 L69 150 Q70 132 71 114Z" fill="url(#sgpSkin)" stroke="#b88a74" stroke-width="1"/>
<path d="M74 114 Q77 132 79 150 L85 149 Q83 130 81 112Z" fill="url(#sgpSkin)" stroke="#b88a74" stroke-width="1"/>
<path d="M59 148 Q60 144 66 145 Q71 145 71 150 L71 156 H59Z" fill="url(#sgpHolo2)" stroke="#7a6aa0" stroke-width="1.2"/><path d="M58 156 H72 V161 H58Z" fill="#f0e8ff" stroke="#7a6aa0" stroke-width="1.2"/><path d="M61 147 L61 141" stroke="url(#sgpHolo2)" stroke-width="3" stroke-linecap="round"/>
<path d="M76 147 Q77 143 83 144 Q88 144 88 149 L88 155 H76Z" fill="url(#sgpHolo2)" stroke="#7a6aa0" stroke-width="1.2"/><path d="M75 155 H89 V160 H75Z" fill="#f0e8ff" stroke="#7a6aa0" stroke-width="1.2"/><path d="M78 146 L78 140" stroke="url(#sgpHolo2)" stroke-width="3" stroke-linecap="round"/>
<path d="M60 92 Q72 88 84 92 L90 114 Q72 120 54 114Z" fill="url(#sgpHolo)" stroke="#7a6aa0" stroke-width="1.4" stroke-linejoin="round"/>
<path d="M62 100 L58 114 M70 98 L69 117 M78 98 L80 117 M84 98 L87 114" stroke="#ffffff" stroke-width="1.1" opacity=".55"/>
<path d="M60 92 Q72 88 84 92 L84 95 Q72 91 60 95Z" fill="#f4f0ff" stroke="#7a6aa0" stroke-width=".9"/>
<path d="M63 70 Q72 74 81 70 L80 90 Q72 93 64 90Z" fill="url(#sgpSkin)" stroke="#b88a74" stroke-width="1"/>
<circle cx="72" cy="85" r=".9" fill="#b88a74"/>
<path d="M60 52 Q72 48 84 52 Q86 62 82 72 Q72 76 62 72 Q58 62 60 52Z" fill="url(#sgpHolo)" stroke="#7a6aa0" stroke-width="1.4" stroke-linejoin="round"/>
<path d="M63 56 Q72 60 81 56 M64 64 Q72 68 80 64" stroke="#ffffff" stroke-width="1" fill="none" opacity=".6"/>
<path d="M66 50 Q72 53 78 50" stroke="#f4f0ff" stroke-width="2" fill="none"/>
<g class="sgp-hiparm"><path d="M61 54 Q52 60 46 70 Q52 82 60 88" stroke="url(#sgpSkin)" stroke-width="5.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M61 54 Q52 60 46 70 Q52 82 60 88" stroke="#b88a74" stroke-width=".8" fill="none" opacity=".6"/>
  <ellipse cx="61" cy="88.5" rx="3.4" ry="2.8" fill="url(#sgpSkin)" stroke="#b88a74" stroke-width=".9"/><path d="M46.5 64.5 Q49 63 51.5 64.8" stroke="url(#sgpHolo2)" stroke-width="2.4" fill="none"/></g>
<rect x="69" y="43" width="6" height="8" rx="2.4" fill="url(#sgpSkin)"/>
<g class="sgp-head">
  <ellipse cx="72" cy="34" rx="9.4" ry="10.6" fill="url(#sgpSkin)" stroke="#b88a74" stroke-width="1.1"/>
  <path d="M75.5 32.2 Q78.5 31 80.5 32.4" stroke="#3a2a4a" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M66 32.6 Q68.5 31.4 70.6 32.4" stroke="#3a2a4a" stroke-width="1.3" fill="none" stroke-linecap="round"/>
  <ellipse cx="78" cy="34.3" rx="1.2" ry="1.4" fill="#4a3a7a"/><ellipse cx="68.4" cy="34.5" rx="1.2" ry="1.4" fill="#4a3a7a"/><circle cx="78.4" cy="33.8" r=".45" fill="#fff"/><circle cx="68.8" cy="34" r=".45" fill="#fff"/>
  <path d="M76 29.8 Q78.5 28.6 81 29.6 M66 30.3 Q68.4 29.2 70.6 30" stroke="#6a5a8a" stroke-width=".8" fill="none"/>
  <ellipse cx="66.4" cy="38" rx="2" ry="1" fill="#ff9ac8" opacity=".4"/><ellipse cx="79.6" cy="38" rx="2" ry="1" fill="#ff9ac8" opacity=".4"/>
  <g class="sgp-mouth-sing"><ellipse cx="74" cy="40.6" rx="1.7" ry="1.5" fill="#c04a70"><animate attributeName="ry" values="1.5;2.1;1.1;1.9;1.5" dur="1.24s" repeatCount="indefinite"/></ellipse></g>
  <g class="sgp-mouth-smile" opacity="0"><path d="M70.4 39.6 Q74 43.4 77.6 39.6 Q74 41.2 70.4 39.6Z" fill="#c04a70" stroke="#8a2a50" stroke-width=".6"/><path d="M71.6 40 Q74 40.8 76.4 40" stroke="#fff" stroke-width=".8" fill="none"/></g>
</g>
<g class="sgp-hairfront"><path d="M61 36 Q58 18 72 17 Q88 18 84 38 Q82 28 76 25 Q70 30 62 31Z" fill="url(#sgpHair)" stroke="#9a8ac0" stroke-width="1"/>
  <path d="M62 30 Q57 44 58 62 Q58 74 56 86 Q62 80 62 64 Q63 46 66 34Z" fill="url(#sgpHair)" stroke="#9a8ac0" stroke-width=".9"/>
  <path d="M84 30 Q88 46 86 60 Q85 70 88 80 Q82 74 82 62 Q82 46 80 32Z" fill="url(#sgpHair)" stroke="#9a8ac0" stroke-width=".9"/>
  <path d="M66 21 Q72 18.5 79 21" stroke="#ffffff" stroke-width="1.4" fill="none" opacity=".85"/><path d="M60 50 Q59 62 59 74" stroke="#fff" stroke-width="1" fill="none" opacity=".6"/>
  <g transform="translate(64 24)"><path d="M0 -3.2 L.9 -.9 L3.2 0 L.9 .9 L0 3.2 L-.9 .9 L-3.2 0 L-.9 -.9Z" fill="#fff"><animate attributeName="opacity" values="1;.3;1" dur="1.8s" repeatCount="indefinite"/></path></g></g>
<g class="sgp-micarm"><path d="M83 54 Q90 58 91 67 Q86 56 78 47" stroke="url(#sgpSkin)" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M83 54 Q90 58 91 67 Q86 56 78 47" stroke="#b88a74" stroke-width=".8" fill="none" opacity=".6"/>
  <path d="M88.4 60 Q90.6 59.6 92.2 61.2" stroke="url(#sgpHolo2)" stroke-width="2.4" fill="none"/>
  <ellipse cx="77.6" cy="46.6" rx="3" ry="3.4" fill="url(#sgpSkin)" stroke="#b88a74" stroke-width=".9"/>
  <g class="sgp-mic"><rect x="75" y="42" width="4" height="12" rx="1.8" transform="rotate(-18 77 46)" fill="url(#sgpHolo2)" stroke="#6a5a90" stroke-width="1"/><circle cx="79.6" cy="40.2" r="3.6" fill="url(#sgpHolo)" stroke="#6a5a90" stroke-width="1.1"/><path d="M77.2 39.4 h5 M77.6 41.4 h4" stroke="#fff" stroke-width=".7"/></g></g>
<g class="sgp-sparkles" fill="#fff">
  <path d="M100 30 l1 3 l3 1 l-3 1 l-1 3 l-1 -3 l-3 -1 l3 -1Z"><animate attributeName="opacity" values="0;1;0" dur="2.2s" repeatCount="indefinite"/></path>
  <path d="M42 46 l.8 2.4 l2.4 .8 l-2.4 .8 l-.8 2.4 l-.8 -2.4 l-2.4 -.8 l2.4 -.8Z" fill="#ffd0f0"><animate attributeName="opacity" values="0;1;0" dur="2.2s" begin="1.1s" repeatCount="indefinite"/></path>
  <path d="M96 96 l.8 2.4 l2.4 .8 l-2.4 .8 l-.8 2.4 l-.8 -2.4 l-2.4 -.8 l2.4 -.8Z" fill="#c8f4ff"><animate attributeName="opacity" values="0;1;0" dur="2.6s" begin=".6s" repeatCount="indefinite"/></path></g>
</g></svg>`;
SPEC_ART.melody = melody; SPEC_ART.dissrapper = rapper; SPEC_ART.popidol = idol;
try { SPEC_ART_BASE.melody = melody; SPEC_ART_BASE.dissrapper = rapper; SPEC_ART_BASE.popidol = idol; } catch(e){}
})();
