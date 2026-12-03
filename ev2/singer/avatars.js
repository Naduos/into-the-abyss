/* === SINGER – Figuren (Melody; Diss Rapper und Pop Idol: ev2/art4/) === */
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
SPEC_ART.melody = melody;
try { SPEC_ART_BASE.melody = melody; } catch(e){}
})();
