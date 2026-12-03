/* === Diss Rapper – neues Modell (03.12., eingehängt über ev2/art4.py): Basecap nach hinten, offener schwarzer Hoodie über Grafik-Shirt, Silberketten, Ringe,
   Mikro mit Kabel in der ausgestreckten Hand (zum Gegner), andere Hand mit Geste vor dem Bauch.
   Nur die Figur ist neu. Ruhe-Moment (IDLE.dissrapper), Tod (sgmicdrop), Angriff (ATK_DEFS.dissrapper) bleiben unverändert;
   dafür behält die Figur die alten Gruppen und Drehpunkte (innere Koordinaten wie bisher):
   .sgr-legs (Fußpunkt 62/152) · .sgr-up (Hüfte 62/116) · .sgr-head (Hals 62/74) · .sgr-point (Schulter 82/80, ausgestreckter Arm, trägt jetzt das Mikro)
   .sgr-mic (im Arm, Drehpunkt per dissrapper.css) · .sgr-micarm (Gesten-Arm) · .sgr-mouth · .sgr-waves */
(() => {
const {sv, lg, shadow} = A3, OL = '#0c0608', SO = '#2a140a';
const K = 1.14;                                                         // Figurgröße (Rahmen wie bisher: translate(62 157) scale)
const defs = lg('drHood', '#3c3c48', '#121218') + lg('drHoodS', '#2c2c36', '#0c0c10') + lg('drTee', '#3a3442', '#1a1620') + lg('drJean', '#4c6cac', '#22365e')
  + lg('drSk', '#b67c52', '#8a5430') + lg('drCap', '#34343e', '#0c0c10') + lg('drSil', '#ffffff', '#8e96a6') + lg('drMic', '#e4e8f0', '#6a707c')
  + lg('drShoe', '#ffffff', '#c8ccd6') + lg('drOr', '#ffb04a', '#e8501a');
/* dicker Strich mit Kontur */
const limb = (d, w, col, ol = OL) => `<path d="${d}" stroke="${ol}" stroke-width="${w + 2.6}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const hl = (d, w = 1, o = .3, c = '#fff') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="${o}"/>`;
const ring = (x, y, r = 1.5) => `<ellipse cx="${x}" cy="${y}" rx="${r * .7}" ry="${r}" fill="url(#drSil)" stroke="${OL}" stroke-width=".7"/>`;
/* ---------- Beine: weite Jeans, klobige weiße High-Tops ---------- */
const shoe = (x, flip) => { const s = flip ? -1 : 1, X = v => x + s * v;
  return `<path d="M${X(-7)} 144 L${X(6)} 144 L${X(8)} 149 Q${X(14)} 150 ${X(14)} 154 L${X(14)} 156.6 L${X(-8)} 156.6 L${X(-8)} 150Z" fill="url(#drShoe)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M${X(-8)} 154 H${X(14)}" stroke="#9aa0ac" stroke-width="1.2"/><path d="M${X(-4)} 149.6 Q${X(3)} 147 ${X(10)} 151" stroke="url(#drOr)" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  <path d="M${X(-1)} 145.4 l2 1 M${X(1.6)} 145 l2 1" stroke="${OL}" stroke-width=".8"/>`; };
const legs = `<g class="sgr-legs">
  ${limb('M52 114 Q49 130 48 146', 14, 'url(#drJean)')}${limb('M72 114 Q75 130 76 146', 14, '#2a4272')}
  <path d="M43 136 Q48 139 53 136 M70 136 Q76 139 81 135 M44 144 Q48 146 53 144 M71 144 Q76 146 81 143" stroke="#1a2a4a" stroke-width="1.1" fill="none" stroke-linecap="round"/>
  ${hl('M47.6 118 Q45.6 130 45 140', 1, .28)}
  ${shoe(48, true)}${shoe(76)}
</g>`;
/* ---------- Oberkörper ---------- */
const torso = `<path d="M40 79 Q62 72 84 79 Q88 98 87 118 Q62 124 37 118 Q36 98 40 79Z" fill="url(#drHood)" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M55 78 L69 78 L68.4 119.6 Q62 120.6 55.6 119.6Z" fill="url(#drTee)" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>
  <g class="sgr-tee"><path d="M57.6 98 Q57.6 91 62 91 Q66.4 91 66.4 98 L65 101 L65 104 H59 L59 101Z" fill="url(#drOr)" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <circle cx="60.2" cy="97" r="1.4" fill="${OL}"/><circle cx="63.8" cy="97" r="1.4" fill="${OL}"/><path d="M61 104 V102 M63 104 V102" stroke="${OL}" stroke-width=".8"/>
    <path d="M57 90 L58.6 86.6 L60.4 89 L62 85.6 L63.6 89 L65.4 86.6 L67 90Z" fill="#ffd84a" stroke="${OL}" stroke-width=".9" stroke-linejoin="round"/>
    <path d="M57 108 H67 M58 110.6 H66" stroke="#c8c0d0" stroke-width="1.2" opacity=".55"/></g>
  <path d="M55 78 L54.6 120 M69 78 L68.4 120" stroke="${OL}" stroke-width="1.8"/>
  <path d="M38 113.6 Q62 119.6 86 113.6" stroke="${OL}" stroke-width="1.2" fill="none" opacity=".8"/>
  <path d="M41 104 L52 104 L52 112 M83 104 L72 104 L72 112" stroke="#060608" stroke-width="1.2" fill="none" opacity=".7"/>
  ${hl('M42 86 Q40 98 40.6 108', 1, .14)}`;
/* Kapuze liegt im Nacken, orange Innenseite, Kordeln */
const hood = `<path d="M47.6 81 Q46.6 72 53.6 69.4 Q62 67.4 70.4 69.4 Q77.4 72 76.4 81 Q71 76 62 76 Q53 76 47.6 81Z" fill="url(#drHoodS)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M50.4 78.6 Q52 72.4 62 71.6 Q72 72.4 73.6 78.6 Q69 75 62 75 Q55 75 50.4 78.6Z" fill="#c8481a" stroke="${OL}" stroke-width="1"/>
  <path d="M56.4 79 Q55.6 86 56.2 93 M67.6 79 Q68.6 86 67.6 92" stroke="#f4f0ea" stroke-width="1.4" fill="none" stroke-linecap="round"/>
  <path d="M55.4 92.4 h1.8 v2.4 h-1.8Z M66.8 91.4 h1.8 v2.4 h-1.8Z" fill="#c8ccd6" stroke="${OL}" stroke-width=".6"/>`;
/* Silberketten (eine kurze, eine lange mit Anhänger) */
const linkChain = (d, w) => `<path d="${d}" stroke="${OL}" stroke-width="${w + 1.6}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#cfd4de" stroke-width="${w}" fill="none" stroke-dasharray="1.7 .9" stroke-linecap="butt"/>`;
const chains = `<g class="sgr-chain">${linkChain('M55.4 77 Q62 86.4 68.6 77', 1.8)}${linkChain('M54.6 78 Q55 92 62 96 Q69 92 69.4 78', 1.6)}
  <path d="M62 95.4 l3.4 3.6 l-3.4 4.4 l-3.4 -4.4Z" fill="url(#drSil)" stroke="${OL}" stroke-width="1"/><path d="M61 97.4 l1 -1" stroke="#fff" stroke-width=".8" opacity=".7"/></g>`;
/* ---------- Kopf: Kappe nach hinten (Schild links = hinten), kurzer Fade, Ohrstecker, Kinnbart, selbstbewusstes Grinsen ---------- */
const head = `<g class="sgr-head">
  <path d="M57 64 H67.4 V77 Q62 79 57 77Z" fill="url(#drSk)" stroke="${SO}" stroke-width="1.6"/><path d="M57.6 71 Q62 73.6 67 71" stroke="#6a3a1e" stroke-width="1" fill="none" opacity=".6"/>
  <ellipse cx="48.6" cy="57.4" rx="3" ry="4.2" fill="url(#drSk)" stroke="${SO}" stroke-width="1.4"/><circle cx="48.4" cy="61" r="1.1" fill="url(#drSil)" stroke="${OL}" stroke-width=".5"/>
  <path d="M50 52 Q49.4 70 62 72 Q75.4 71 75.4 55 Q75 44 62 43 Q50.4 43.6 50 52Z" fill="url(#drSk)" stroke="${SO}" stroke-width="1.9" stroke-linejoin="round"/>
  <path d="M50.4 53.6 Q51 46 56 44.6 L55.4 52 Q53 51 50.4 53.6Z M75 54 Q75 47.6 71 45 L71.4 51 Q73.4 51.4 75 54Z" fill="#1a120e" opacity=".9"/>
  <path d="M58.6 70.6 Q62.4 73.4 66 70.4 Q65.6 68.6 62.4 68.8 Q59.4 68.6 58.6 70.6Z" fill="#1e120c"/>
  <path d="M53.6 51.6 Q57 49 60.2 51.4" stroke="${OL}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M65.4 52.4 Q69.2 51 72.2 52.6" stroke="${OL}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  <ellipse cx="57" cy="55.6" rx="2.6" ry="2.1" fill="#fff" stroke="${OL}" stroke-width=".8"/><ellipse cx="69" cy="55.8" rx="2.6" ry="1.9" fill="#fff" stroke="${OL}" stroke-width=".8"/>
  <circle cx="57.8" cy="55.9" r="1.5" fill="#2a160c"/><circle cx="69.8" cy="56" r="1.45" fill="#2a160c"/><circle cx="58.3" cy="55.3" r=".5" fill="#fff"/><circle cx="70.3" cy="55.4" r=".5" fill="#fff"/>
  <path d="M54.2 54.4 Q57 53 59.8 54.4 M66.4 54.8 Q69 53.6 71.8 54.8" stroke="${OL}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
  <path d="M63.4 56.4 Q65.4 60.6 64 61.6 Q62.8 62 61.8 61.4" stroke="#6a3a1e" stroke-width="1.2" fill="none" stroke-linecap="round"/>
  <path d="M57.6 65 Q62 66.8 68.6 64.2" stroke="#3a1a0c" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <ellipse class="sgr-mouth" cx="63.4" cy="65.8" rx="2.6" ry="1" fill="#3a1208"><animate attributeName="ry" values="1;1.9;.6;1.7;1;.5;1.5;1" dur="1.24s" repeatCount="indefinite"/></ellipse>
  <path d="M61.4 65.2 H65.6" stroke="#fff" stroke-width=".8" opacity=".75"/>
  ${hl('M52.6 59 Q53 64 56 67.6', .9, .2)}
  <g class="sgr-cap">
    <path d="M50.6 46 Q37.6 42.6 33 46.6 Q36 51.6 50 50.4Z" fill="url(#drCap)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/><path d="M48 48.8 Q40 48 35.4 47.2" stroke="url(#drOr)" stroke-width="1.2" fill="none"/>
    <path d="M48.6 51 Q47.6 34 62.4 33.4 Q77 34 76.4 51 Q72 48.4 66.6 47.8 L66.4 45 Q66 41.6 62.8 41.6 Q59.6 41.6 59.4 45 L59.2 47.8 Q53 48.4 48.6 51Z" fill="url(#drCap)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M59.6 47.8 L59.8 45 Q60 42.6 62.8 42.6 Q65.6 42.6 65.8 45 L66 47.8Z" fill="#1a120e"/><path d="M59.4 46.6 H66.2" stroke="#cfd4de" stroke-width="1.1"/>
    <path d="M62.4 33.6 Q62.6 40 62.8 41.6 M54 37.6 Q56 42 56.4 48 M71.4 37.6 Q69.6 42 69.4 47.6" stroke="#000" stroke-width=".9" fill="none" opacity=".55"/>
    <circle cx="62.4" cy="33.8" r="1.6" fill="url(#drOr)" stroke="${OL}" stroke-width=".8"/>
    <path d="M49.2 50.4 Q53 48.6 59.2 47.8 M66.4 47.8 Q72 48.4 76 50.6" stroke="url(#drOr)" stroke-width="1.1" fill="none"/>
    ${hl('M53 41 Q56 36.4 61 35.4', 1.1, .3)}</g>
</g>`;
/* ---------- Mikro-Arm (zum Gegner ausgestreckt): Ärmel, Faust mit Ringen, Mikro mit Kabel ---------- */
const mic = `<g class="sgr-mic">
  <path d="M100 85.6 Q95 100 100 112 Q106 126 99 138 Q94 147 99 156" stroke="${OL}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M100 85.6 Q95 100 100 112 Q106 126 99 138 Q94 147 99 156" stroke="#3a3a44" stroke-width="1" fill="none" stroke-linecap="round"/>
  <path d="M101 85 L113.6 77.6" stroke="${OL}" stroke-width="6.4" stroke-linecap="round"/><path d="M101 85 L113.6 77.6" stroke="#2a2a32" stroke-width="4.2" stroke-linecap="round"/>
  ${hl('M102 83 L112 77', .8, .35)}
  <path d="M112.2 75.2 l3 5" stroke="#8a909c" stroke-width="2.2"/>
  <circle cx="117" cy="75.4" r="5" fill="url(#drMic)" stroke="${OL}" stroke-width="1.5"/>
  <path d="M113 73.6 Q117 72.4 121 75 M112.6 76.6 Q117 75.6 121.4 78 M114.6 71 L116.6 80.2 M118.6 70.8 L119.6 79.6" stroke="#5a606c" stroke-width=".7" fill="none"/>
  <path d="M114.6 72.4 Q116 71.2 117.6 71.2" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round" opacity=".7"/></g>`;
const pointArm = `<g class="sgr-point">
  ${limb('M80 82 Q92 84 102 82', 12.4, 'url(#drHood)')}
  ${hl('M84 79 Q92 80 99 78.6', 1, .2)}
  <path d="M98.4 76.4 L101.6 88" stroke="${OL}" stroke-width="5.8" stroke-linecap="round"/><path d="M98.4 76.4 L101.6 88" stroke="#24242c" stroke-width="3.6" stroke-linecap="round"/>
  ${mic}
  <path d="M102.4 79.6 Q103 75.6 107 76 L110.4 77 Q112.4 78.6 111.4 82.6 L110.6 86.4 Q108 88.4 104.4 87.2 Q101.6 85 102.4 79.6Z" fill="url(#drSk)" stroke="${SO}" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M106 80 Q109 79.4 111 80.4 M105.6 83 Q108.6 82.6 110.8 83.6 M105.4 86 Q108 85.6 110 86.4" stroke="${SO}" stroke-width=".9" fill="none" stroke-linecap="round"/>
  ${ring(109.2, 80.2, 1.5)}${ring(108.8, 83.2, 1.5)}
  <path d="M105 76.4 Q108.4 76.2 109.4 78.4" stroke="#d89a6c" stroke-width=".9" fill="none" opacity=".7"/>
  <g class="sgr-waves" fill="none" stroke="#ffb070" stroke-width="1.5" stroke-linecap="round"><path d="M122.8 71.6 Q124.8 75.2 123 78.8"><animate attributeName="opacity" values="0;1;0" dur="1.24s" repeatCount="indefinite"/></path><path d="M125.8 69.4 Q128.6 75.2 126 81"><animate attributeName="opacity" values="0;0;1;0" dur="1.24s" repeatCount="indefinite"/></path></g>
</g>`;
/* ---------- Gesten-Arm (Bildseite links): Hand vor dem Bauch, zwei Finger gestreckt, Ringe ---------- */
const gestArm = `<g class="sgr-micarm">
  ${limb('M43 82 Q34 96 38 106 Q42 112 49 110', 12, 'url(#drHood)')}
  ${hl('M39.6 88 Q36.6 96 38 102', .9, .14)}
  <path d="M48.6 104.6 L50 115" stroke="${OL}" stroke-width="5.6" stroke-linecap="round"/><path d="M48.6 104.6 L50 115" stroke="#24242c" stroke-width="3.4" stroke-linecap="round"/>
  <path d="M51.4 106 Q55 104.4 58 106 L65.6 107.6 Q67.6 108.8 66 110.4 L59.4 110.2 L64.6 113.4 Q65.8 115.2 63.8 115.8 L57 114.2 Q53 115.6 51.6 113 Q50.4 109.4 51.4 106Z" fill="url(#drSk)" stroke="${SO}" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M54 106 Q53.4 102.4 55.6 101.6 Q57.4 102 57 105.8" fill="url(#drSk)" stroke="${SO}" stroke-width="1.3" stroke-linejoin="round"/>
  <path d="M58.4 110.2 L56.6 111.8" stroke="${SO}" stroke-width=".9"/>
  ${ring(61.4, 108.4, 1.6)}${ring(60.2, 112.8, 1.6)}
</g>`;;
const body = `${shadow(40)}<g transform="translate(62 157) scale(${K}) translate(-62 -157)">
${legs}
<g class="sgr-up"><animateTransform attributeName="transform" type="translate" values="0 0;0 1.2;0 0" dur="1.24s" repeatCount="indefinite"/>
${torso}${hood}${chains}${head}${pointArm}${gestArm}
</g></g>`;
SPEC_ART.dissrapper = sv(body, defs); try { SPEC_ART_BASE.dissrapper = SPEC_ART.dissrapper; } catch(e){}
})();
