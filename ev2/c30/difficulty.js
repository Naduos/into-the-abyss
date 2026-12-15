/* 07.12. Schwierigkeitswahl in der Fusszeile der Heldenwahl (nur Bedienung, noch keine Wirkung): Easy / Normal / Hard, Punktefaktor,
   bei Hard der Knopf "Modifiers" mit Overlay (Affixe folgen). Zustand HSEL.diff, localStorage 'abyssDiff', Start-Aktion traegt
   a.difficulty -> S.difficulty. Koop: Host schaltet um (lobbyData.diff), Gaeste sehen den Wert. Ersetzt .hs-cov. */
/* Schwierigkeits-Symbole (viewBox 0 0 24 24): easy=gruener Schaedel mit Schleife, normal=heller Schaedel, hard=roter Schaedel mit Hoernern */
const DIFF_ICON = {
 "easy": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"100%\" height=\"100%\"><defs><linearGradient id=\"es3S\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#c2f78f\"/><stop offset=\"1\" stop-color=\"#2f9640\"/></linearGradient><linearGradient id=\"es3B\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ff9cc0\"/><stop offset=\"1\" stop-color=\"#c8306a\"/></linearGradient></defs><path d=\"M12 6.6C8.3 6.6 5.9 9.2 5.9 12.5C5.9 14.4 6.7 15.7 7.9 16.4L8 17.8C8 18.6 8.6 19.2 9.4 19.2L14.6 19.2C15.4 19.2 16 18.6 16 17.8L16.1 16.4C17.3 15.7 18.1 14.4 18.1 12.5C18.1 9.2 15.7 6.6 12 6.6Z\" fill=\"url(#es3S)\" stroke=\"#0a0614\" stroke-width=\"1.3\" stroke-linejoin=\"round\"/><path d=\"M8.3 12.8C9 11.9 10.2 11.9 10.9 12.8\" fill=\"none\" stroke=\"#0a0614\" stroke-width=\"1.2\" stroke-linecap=\"round\"/><circle cx=\"14.4\" cy=\"12.6\" r=\"1.55\" fill=\"#0a0614\"/><circle cx=\"14.9\" cy=\"12.1\" r=\".5\" fill=\"#fff\"/><path d=\"M12 14.1L11.4 15.0H12.6Z\" fill=\"#0a0614\" stroke=\"#0a0614\" stroke-width=\".5\" stroke-linejoin=\"round\"/><ellipse cx=\"7.9\" cy=\"15.0\" rx=\".9\" ry=\".5\" fill=\"#ff9aa8\" opacity=\".7\"/><ellipse cx=\"16.1\" cy=\"15.0\" rx=\".9\" ry=\".5\" fill=\"#ff9aa8\" opacity=\".7\"/><path d=\"M9.9 15.8C11.1 17.3 12.9 17.3 14.1 15.8Z\" fill=\"#0a0614\" stroke=\"#0a0614\" stroke-width=\".8\" stroke-linejoin=\"round\"/><path d=\"M11.3 16.5C11.8 17.0 12.4 17.0 12.8 16.5\" fill=\"#ff7a8c\"/><path d=\"M8 11.0C8.6 9.6 9.8 8.6 11.2 8.3\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".32\" stroke-width=\".9\" stroke-linecap=\"round\"/><path d=\"M15.6 6.9L19.8 4.6C20.9 5.7 20.9 8.6 19.8 9.6Z\" fill=\"url(#es3B)\" stroke=\"#0a0614\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path d=\"M15.6 6.9L12.8 3.4C11.6 4.4 11.4 7 12.4 8.2Z\" fill=\"url(#es3B)\" stroke=\"#0a0614\" stroke-width=\"1\" stroke-linejoin=\"round\"/><circle cx=\"15.6\" cy=\"6.9\" r=\"1.2\" fill=\"#ff7aa8\" stroke=\"#0a0614\" stroke-width=\".9\"/><path d=\"M17 6.2L19 5.3\" stroke=\"#fff\" stroke-opacity=\".45\" stroke-width=\".6\" stroke-linecap=\"round\"/></svg>",
 "normal": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"100%\" height=\"100%\"><defs><linearGradient id=\"dnS\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ece6d6\"/><stop offset=\"1\" stop-color=\"#8c8576\"/></linearGradient></defs><path d=\"M12 4.4C7.6 4.4 4.9 7.5 4.9 11.4C4.9 13.6 5.9 15 7.3 15.8L7.5 18C7.5 18.8 8.1 19.5 8.9 19.5L15.1 19.5C15.9 19.5 16.5 18.8 16.5 18L16.7 15.8C18.1 15 19.1 13.6 19.1 11.4C19.1 7.5 16.4 4.4 12 4.4Z\" fill=\"url(#dnS)\" stroke=\"#0a0614\" stroke-width=\"1.3\" stroke-linejoin=\"round\"/><ellipse cx=\"9.2\" cy=\"11.7\" rx=\"1.9\" ry=\"2.1\" fill=\"#0a0614\"/><ellipse cx=\"14.8\" cy=\"11.7\" rx=\"1.9\" ry=\"2.1\" fill=\"#0a0614\"/><path d=\"M12 14.1L11 15.8H13Z\" fill=\"#0a0614\"/><path d=\"M10.4 17.2V19.4M12 17.2V19.4M13.6 17.2V19.4\" stroke=\"#0a0614\" stroke-width=\"1\" stroke-linecap=\"round\"/><path d=\"M7.6 8.4C8.4 6.9 9.8 6 11.4 5.8\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".35\" stroke-width=\".9\" stroke-linecap=\"round\"/></svg>",
 "hard": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"100%\" height=\"100%\"><defs><linearGradient id=\"dhH\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#9a8a78\"/><stop offset=\"1\" stop-color=\"#3a2a24\"/></linearGradient><linearGradient id=\"dhS\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#d8424a\"/><stop offset=\"1\" stop-color=\"#5c0c16\"/></linearGradient><radialGradient id=\"dhE\"><stop offset=\"0\" stop-color=\"#ffb14a\"/><stop offset=\".6\" stop-color=\"#e2401e\"/><stop offset=\"1\" stop-color=\"#e2401e\" stop-opacity=\"0\"/></radialGradient></defs><path d=\"M6.6 9.4C3.9 8.6 2.3 5.9 2.5 2.2C3.9 4.5 5.9 5.7 8.6 6.3Z\" fill=\"url(#dhH)\" stroke=\"#0a0614\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><path d=\"M6.6 9.4C3.9 8.6 2.3 5.9 2.5 2.2C3.9 4.5 5.9 5.7 8.6 6.3Z\" transform=\"matrix(-1 0 0 1 24 0)\" fill=\"url(#dhH)\" stroke=\"#0a0614\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><path d=\"M12 4.4C7.6 4.4 4.9 7.5 4.9 11.4C4.9 13.6 5.9 15 7.3 15.8L7.5 18C7.5 18.8 8.1 19.5 8.9 19.5L15.1 19.5C15.9 19.5 16.5 18.8 16.5 18L16.7 15.8C18.1 15 19.1 13.6 19.1 11.4C19.1 7.5 16.4 4.4 12 4.4Z\" fill=\"url(#dhS)\" stroke=\"#0a0614\" stroke-width=\"1.3\" stroke-linejoin=\"round\"/><path d=\"M6.9 10.2L11.1 11.9L10.7 13.8C9 14.3 7.4 13.2 6.9 10.2Z\" fill=\"#0a0614\"/><path d=\"M17.1 10.2L12.9 11.9L13.3 13.8C15 14.3 16.6 13.2 17.1 10.2Z\" fill=\"#0a0614\"/><circle cx=\"9.5\" cy=\"12.4\" r=\"1.2\" fill=\"url(#dhE)\"/><circle cx=\"14.5\" cy=\"12.4\" r=\"1.2\" fill=\"url(#dhE)\"/><path d=\"M12 14.2L11 15.9H13Z\" fill=\"#0a0614\"/><path d=\"M10.4 17.2V19.4M12 17.2V19.4M13.6 17.2V19.4\" stroke=\"#0a0614\" stroke-width=\"1\" stroke-linecap=\"round\"/><path d=\"M7.6 8.4C8.4 6.9 9.8 6 11.4 5.8\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".35\" stroke-width=\".9\" stroke-linecap=\"round\"/></svg>"
};

/* Symbol je Instanz mit eindeutigen Gradient-IDs (mehrfach auf einer Seite nutzbar): diffIcon('hard') */
function diffIcon(k){
  const svg = DIFF_ICON[k] || DIFF_ICON.normal, n = (window._diffIconN = (window._diffIconN || 0) + 1);
  return svg.replace(/id="([^"]+)"/g, 'id="$1_' + n + '"').replace(/url\(#([^)]+)\)/g, 'url(#$1_' + n + ')');
}
window.DIFF_ICON = DIFF_ICON; window.diffIcon = diffIcon;

const DIFF_KEY = 'abyssDiff';
const DIFFS = {easy:{name:'Easy', f:0.6}, normal:{name:'Normal', f:1.0}, hard:{name:'Hard', f:1.5}, nightmare:{name:'Nightmare', f:1.7}};   // 15.12.: nightmare nur im Register (Replay/Speicherstand); sichtbar nur ueber nightmare.js (nmVisible)
const DIFF_TIP = {easy:'Less enemy HP and damage, stronger rests and a free reroll.', normal:'The intended experience.', hard:'An extra challenge: slightly more enemy HP and damage, tougher movesets.', nightmare:'The Abyss fights back: 15% more enemy HP, 10% more damage on top of Hard, and enemies can carry Affixes. Elites and bosses always do.'};
const diffTipHtml = k => `<div class="dtip"><b><i class="dico dico-t">${diffIcon(k)}</i>${DIFFS[k].name}</b>${DIFF_TIP[k]}<div class="dtip-f">Score ×${DIFFS[k].f.toFixed(2)}</div></div>`;
const DIFF_ORDER = ['easy', 'normal', 'hard'];
/* Hard-Modifier: Register id -> {name, f, desc, icon, solo}. hardmods.js (Wirkungen) traegt eigene Eintraege ein und ueberschreibt
   diese Fallbacks (gleiche ids). solo:false = im Solo-Run nicht waehlbar. */
const DIFF_MODS = window.DIFF_MODS || {};
const DIFF_MOD_NAME = {};                                // Anzeigenamen (Nutzer-Vorgabe), gelten im Fenster vor hardmods.js-Namen
const DIFF_MOD_ORDER = ['tightPockets', 'dimDoses', 'eliteEscort', 'inflation', 'fragileGems', 'abyssCurse', 'shortFuse', 'loneWolves', 'fogOfWar'];
[
  ['tightPockets', 'Tight Pockets', 1.05, 'You can hold at most 1 Reroll Token.'],
  ['dimDoses', 'Diminishing Doses', 1.10, 'Damage-over-time stacks on enemies are capped at 50.'],
  ['eliteEscort', 'Elite Escort', 1.05, 'Every Elite and Boss brings one extra normal enemy from the biome.'],
  ['inflation', 'Inflation', 1.05, 'Shop prices and card removal cost 50% more.'],
  ['fragileGems', 'Fragile Gems', 1.05, 'Removed gems are destroyed.'],
  ['abyssCurse', 'Curse of the Abyss', 1.10, 'Every hero starts with 1 Hex in the deck.'],
  ['shortFuse', 'Short Fuse', 1.10, 'Unspent Energy is always lost at the end of your turn.'],
  ['loneWolves', 'Lone Wolves', 1.10, 'Healing and Block on other heroes is 25% weaker.', false],
  ['fogOfWar', 'Fog of War', 1.10, 'Enemy intents hide their numbers.'],
].forEach(([id, name, f, desc, solo]) => { DIFF_MOD_NAME[id] = name; if(!DIFF_MODS[id]) DIFF_MODS[id] = solo === false ? {name, f, desc, icon:id, solo:false} : {name, f, desc, icon:id}; });

/* Modifier-Symbole (viewBox 0 0 48 48): flach, kraeftige Farben, dunkle Kontur, dezenter Glanz */
const _dmO = 'stroke="#0a0614" stroke-width="1.8" stroke-linejoin="round"';
const _dmG = (id, a, b, c) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/>${c ? `<stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>` : `<stop offset="1" stop-color="${b}"/>`}</linearGradient>`;
const _dmSH = d => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="1.4" stroke-linecap="round"/>`;
const _dmSvg = (defs, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="100%" height="100%"><defs>${defs}</defs>${body}</svg>`;
const DIFF_MOD_ICON = {
  /* leere Tasche, davor eine einzelne Muenze */
  tightPockets: _dmSvg(_dmG('tpP', '#d09456', '#5e2f14') + _dmG('tpC', '#fff08a', '#e0a020', '#9a5c08'),
    `<path d="M15.5 19C7 25 6.5 42.5 23 43C39.5 42.5 39 25 30.5 19Z" fill="url(#tpP)" ${_dmO}/>
     <path d="M15.5 19.5L11 9.5Q23 13.5 35 9.5L30.5 19.5Q23 21.5 15.5 19.5Z" fill="url(#tpP)" ${_dmO}/>
     <path d="M11 9.5Q23 13.5 35 9.5Q23 6 11 9.5Z" fill="#1e0e08" ${_dmO} stroke-width="1.5"/>
     <path d="M14.5 19.2Q23 22.6 31.5 19.2" fill="none" stroke="#f0d09a" stroke-width="2" stroke-linecap="round"/>
     <path d="M20.5 21.3L17.5 27.5M25.5 21.3L27 27" fill="none" stroke="#f0d09a" stroke-width="1.4" stroke-linecap="round"/>
     <path d="M14 35Q18.5 37.5 23 36" fill="none" stroke="#3a1a0a" stroke-width="1.2" stroke-dasharray="1.6 1.6" stroke-linecap="round"/>
     ${_dmSH('M12.5 28Q12 34.5 15.5 38.5')}
     <circle cx="35" cy="36" r="7.5" fill="url(#tpC)" ${_dmO}/>
     <circle cx="35" cy="36" r="4.6" fill="none" stroke="#a8680a" stroke-width="1.2"/>
     <path d="M35 33.1V38.9M33.5 34.7H36.5" stroke="#a8680a" stroke-width="1.2" stroke-linecap="round"/>
     ${_dmSH('M30.5 33.5Q31.5 31 34 30.5')}`),
  /* Giftflasche mit Korken, rote Grenzlinie quer */
  dimDoses: _dmSvg(_dmG('ddL', '#c4ff6a', '#3aa82a', '#16601a') + _dmG('ddK', '#d8a06a', '#7a4620') + `<clipPath id="ddC"><path d="M20 10H28V18.5C33 20.5 36 25 36 30.5C36 37 30.6 42.5 24 42.5C17.4 42.5 12 37 12 30.5C12 25 15 20.5 20 18.5Z"/></clipPath>`,
    `<path d="M20 10H28V18.5C33 20.5 36 25 36 30.5C36 37 30.6 42.5 24 42.5C17.4 42.5 12 37 12 30.5C12 25 15 20.5 20 18.5Z" fill="#26323e"/>
     <g clip-path="url(#ddC)"><rect x="8" y="27" width="32" height="18" fill="url(#ddL)"/>
       <circle cx="20" cy="34" r="1.6" fill="#e8ffb0" opacity=".8"/><circle cx="27" cy="37.5" r="1.1" fill="#e8ffb0" opacity=".8"/><circle cx="25" cy="31" r=".9" fill="#e8ffb0" opacity=".8"/></g>
     <path d="M20 10H28V18.5C33 20.5 36 25 36 30.5C36 37 30.6 42.5 24 42.5C17.4 42.5 12 37 12 30.5C12 25 15 20.5 20 18.5Z" fill="none" ${_dmO}/>
     <rect x="18.5" y="4.5" width="11" height="6.5" rx="1.8" fill="url(#ddK)" ${_dmO}/>
     <path d="M7 27H41" stroke="#0a0614" stroke-width="4.2" stroke-linecap="round"/>
     <path d="M7 27H41" stroke="#ff5a44" stroke-width="2.2" stroke-linecap="round"/>
     <path d="M7 23.5V30.5M41 23.5V30.5" stroke="#0a0614" stroke-width="3.6" stroke-linecap="round"/>
     <path d="M7 23.5V30.5M41 23.5V30.5" stroke="#ff8a6a" stroke-width="1.6" stroke-linecap="round"/>
     ${_dmSH('M15.5 31Q15.5 36 18.5 39')}`),
  /* Krone mit kleinem Begleiter */
  eliteEscort: _dmSvg(_dmG('eeC', '#fff08a', '#f0b020', '#a86408') + _dmG('eeM', '#c88aff', '#6a2aa8'),
    `<path d="M7.5 32L5 13.5L14 21L20.5 8.5L27 21L36 13.5L33.5 32Z" fill="url(#eeC)" ${_dmO}/>
     <rect x="7" y="31" width="27" height="6.5" rx="1.5" fill="url(#eeC)" ${_dmO}/>
     <circle cx="5" cy="13" r="2.2" fill="#ff5a6a" ${_dmO} stroke-width="1.3"/><circle cx="20.5" cy="8" r="2.4" fill="#5ad0ff" ${_dmO} stroke-width="1.3"/><circle cx="36" cy="13" r="2.2" fill="#ff5a6a" ${_dmO} stroke-width="1.3"/>
     <circle cx="20.5" cy="34.2" r="2" fill="#ff4a5a" stroke="#0a0614" stroke-width="1.1"/><circle cx="13" cy="34.2" r="1.4" fill="#5ad0ff" stroke="#0a0614" stroke-width="1"/><circle cx="28" cy="34.2" r="1.4" fill="#5ad0ff" stroke="#0a0614" stroke-width="1"/>
     ${_dmSH('M10 28L8.8 17.5')}
     <path d="M31.5 44.5C31.5 37 34 32.5 38.5 32.5C43 32.5 45.5 37 45.5 44.5Z" fill="url(#eeM)" ${_dmO}/>
     <path d="M34.5 34L33.5 29.5L37 32.6M42.5 34L43.5 29.5L40 32.6" fill="#8a4ac8" ${_dmO} stroke-width="1.3"/>
     <circle cx="36.3" cy="38" r="1.7" fill="#fff"/><circle cx="40.7" cy="38" r="1.7" fill="#fff"/><circle cx="36.6" cy="38.3" r=".8" fill="#0a0614"/><circle cx="41" cy="38.3" r=".8" fill="#0a0614"/>
     ${_dmSH('M34 41Q34.5 36.5 36.5 35')}`),
  /* Muenze mit rotem Pfeil nach oben */
  inflation: _dmSvg(_dmG('inC', '#fff08a', '#e8a820', '#9a5c08') + _dmG('inA', '#ff8a6a', '#d82a20', '#8a0e10'),
    `<circle cx="20" cy="29" r="14" fill="url(#inC)" ${_dmO}/>
     <circle cx="20" cy="29" r="9.5" fill="none" stroke="#a8680a" stroke-width="1.5"/>
     <path d="M20 22.5L25 29L20 35.5L15 29Z" fill="#ffe27a" stroke="#a8680a" stroke-width="1.4" stroke-linejoin="round"/>
     ${_dmSH('M10.5 24Q12.5 19 17.5 17.2')}
     <path d="M35.5 4L45.5 16H40V31H31V16H25.5Z" fill="url(#inA)" ${_dmO}/>
     ${_dmSH('M33.5 18V27')}`),
  /* gesprungener Edelstein mit abgebrochenem Splitter */
  fragileGems: _dmSvg(_dmG('fgG', '#c4fbff', '#38b4f0', '#1648a8'),
    `<path d="M10.5 17L17.5 8H30.5L35.5 15.5L24 41Z" fill="url(#fgG)" ${_dmO}/>
     <path d="M10.5 17H35M17.5 8L21 17L24 41M30.5 8L27 17" fill="none" stroke="#e8feff" stroke-opacity=".55" stroke-width="1.1" stroke-linejoin="round"/>
     <path d="M27.5 8.5L23.5 15L28 21L22.5 28L26 34" fill="none" stroke="#0a0614" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
     <path d="M28.7 9L24.8 15L29.2 21L23.8 28" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".8" stroke-linecap="round"/>
     <path d="M37 19.5L43.5 22.5L38 28Z" fill="url(#fgG)" ${_dmO}/>
     <path d="M40.5 31.5L42 34M36 32.5L36.6 35" stroke="#7ad8ff" stroke-width="1.5" stroke-linecap="round"/>
     ${_dmSH('M14 16.5L18.5 10.5')}`),
  /* Hex-Karte mit Abyss-Auge */
  abyssCurse: _dmSvg(_dmG('acK', '#9a4ad8', '#3a1068', '#1a0630') + `<radialGradient id="acI"><stop offset="0" stop-color="#ffb04a"/><stop offset=".55" stop-color="#e2281e"/><stop offset="1" stop-color="#6a0612"/></radialGradient><radialGradient id="acW"><stop offset="0" stop-color="#ff6ad8" stop-opacity=".6"/><stop offset="1" stop-color="#ff6ad8" stop-opacity="0"/></radialGradient>`,
    `<g transform="rotate(-9 24 24)"><rect x="10.5" y="4.5" width="27" height="39" rx="4" fill="url(#acK)" ${_dmO}/>
     <rect x="13.5" y="7.5" width="21" height="33" rx="2.5" fill="none" stroke="#d6a8ff" stroke-opacity=".45" stroke-width="1"/>
     <circle cx="24" cy="24" r="10" fill="url(#acW)"/>
     <path d="M14.5 24Q24 14.5 33.5 24Q24 33.5 14.5 24Z" fill="#f6ecff" ${_dmO} stroke-width="1.5"/>
     <circle cx="24" cy="24" r="5" fill="url(#acI)" stroke="#0a0614" stroke-width="1.1"/>
     <ellipse cx="24" cy="24" rx="1.3" ry="4" fill="#0a0614"/>
     <circle cx="22.4" cy="22.4" r=".9" fill="#fff" opacity=".85"/>
     <path d="M24 9.5L25 12L24 14.5L23 12Z M24 33.5L25 36L24 38.5L23 36Z" fill="#d6a8ff" opacity=".8"/>
     ${_dmSH('M13.5 18V9.5Q13.5 7.8 15.5 7.8')}</g>`),
  /* verloeschender Energie-Blitz mit Rauch */
  shortFuse: _dmSvg(_dmG('sfB', '#fff6a0', '#ffb820', '#5e5870'),
    `<path d="M14 40C9 37 14.5 33 10.5 29.5C7.5 27 11 23 9 20" fill="none" stroke="#a49cb4" stroke-opacity=".7" stroke-width="2.4" stroke-linecap="round"/>
     <path d="M29 3.5L12.5 26.5H22.5L17.5 44.5L37 17.5H26.5L32.5 3.5Z" fill="url(#sfB)" ${_dmO}/>
     <path d="M21.5 38L23 33" stroke="#0a0614" stroke-opacity=".35" stroke-width="1.2" stroke-linecap="round"/>
     <circle cx="17.5" cy="44" r="2.2" fill="#ff7a2a" stroke="#0a0614" stroke-width="1.1"/>
     <circle cx="14.8" cy="41.4" r=".9" fill="#ffb04a"/><circle cx="20.5" cy="41.8" r=".7" fill="#ffb04a" opacity=".7"/>
     ${_dmSH('M28.5 6L18.5 22')}`),
  /* einsamer Wolf vor Sichelmond */
  loneWolves: _dmSvg(_dmG('lwW', '#d6d2e2', '#8a8498', '#46425a') + _dmG('lwM', '#fff6c8', '#e8c86a'),
    `<path d="M38 1.8A9 9 0 1 0 46.5 13.5A7 7 0 1 1 38 1.8Z" fill="url(#lwM)" ${_dmO} stroke-width="1.4"/>
     <g transform="translate(1.5 4.5) scale(.88)"><path d="M8 6L16.5 17Q24 14 31.5 17L40 6L40.5 24Q40.5 31 34.5 35L27.5 43Q24 45.5 20.5 43L13.5 35Q7.5 31 7.5 24Z" fill="url(#lwW)" ${_dmO}/>
     <path d="M10.5 10.5L14.5 17L11 19.5Z M37.5 10.5L33.5 17L37 19.5Z" fill="#a07890" stroke="#0a0614" stroke-width="1" stroke-linejoin="round"/>
     <path d="M18.5 30Q24 26.5 29.5 30L26.5 41Q24 42.5 21.5 41Z" fill="#f0ecf6" stroke="#0a0614" stroke-width="1.2" stroke-linejoin="round"/>
     <ellipse cx="24" cy="38.5" rx="2.8" ry="1.8" fill="#0a0614"/>
     <path d="M13.5 24L20.5 26.5L15 28Z M34.5 24L27.5 26.5L33 28Z" fill="#ffc83a" stroke="#0a0614" stroke-width="1.1" stroke-linejoin="round"/>
     <path d="M24 18V24" stroke="#5a566a" stroke-width="1.2" stroke-linecap="round"/>
     ${_dmSH('M10 23Q10.5 15 9.5 9.5')}</g>`),
  /* Auge hinter Nebelschwaden mit Fragezeichen */
  fogOfWar: _dmSvg(_dmG('fwF', '#e2dcf0', '#9a92b4') + `<radialGradient id="fwI"><stop offset="0" stop-color="#ffd86a"/><stop offset=".6" stop-color="#e0801e"/><stop offset="1" stop-color="#7a2a08"/></radialGradient>`,
    `<path d="M5 20Q19 6 33 20Q19 34 5 20Z" fill="#f4eefc" ${_dmO} stroke-width="1.6"/>
     <circle cx="19" cy="20" r="5.6" fill="url(#fwI)" stroke="#0a0614" stroke-width="1.1"/>
     <circle cx="19" cy="20" r="2.2" fill="#0a0614"/><circle cx="17.4" cy="18.4" r=".9" fill="#fff"/>
     <path d="M3.5 30.5Q8 25.5 13 28.5Q17.5 24.5 22.5 28Q27.5 24.5 31.5 29Q35 31 33 34.5H5.5Q1.5 33.5 3.5 30.5Z" fill="url(#fwF)" ${_dmO} stroke-width="1.5"/>
     <path d="M9 38Q14 34.5 19 37Q24 33.5 29 37.5Q32 39.5 30 42.5H10.5Q6.5 41.5 9 38Z" fill="url(#fwF)" ${_dmO} stroke-width="1.5"/>
     ${_dmSH('M8 31Q10.5 28.5 13 30')}
     <path d="M35.5 10.5Q35.5 5 40.5 5Q45.5 5 45.5 9.5Q45.5 13 41.5 14.5V18" fill="none" stroke="#0a0614" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
     <path d="M35.5 10.5Q35.5 5 40.5 5Q45.5 5 45.5 9.5Q45.5 13 41.5 14.5V18" fill="none" stroke="#c8a8ff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
     <circle cx="41.5" cy="23.5" r="2.6" fill="#c8a8ff" stroke="#0a0614" stroke-width="1.4"/>`),
};
function diffModIcon(k){
  const svg = DIFF_MOD_ICON[k] || DIFF_MOD_ICON.tightPockets, n = (window._diffIconN = (window._diffIconN || 0) + 1);
  return svg.replace(/id="([^"]+)"/g, 'id="$1_m' + n + '"').replace(/url\(#([^)]+)\)/g, 'url(#$1_m' + n + ')');
}
window.DIFF_MOD_ICON = DIFF_MOD_ICON; window.diffModIcon = diffModIcon;

const DIFF_MODS_KEY = 'abyssDiffMods';
const diffIsNm = () => { try { return diffCur(HSEL.ctx || {mode:'host'}) === 'nightmare'; } catch(e){ return false; } };
const diffModList = () => DIFF_MOD_ORDER.filter(id => DIFF_MODS[id]).concat(Object.keys(DIFF_MODS).filter(id => !DIFF_MOD_ORDER.includes(id) && (!DIFF_MODS[id].nm || diffIsNm())));
/* solo:false = braucht mindestens 2 Helden im Team (Nutzer 07.12.: Lone Wolves ist kein Koop-Modifier, sondern wirkt zwischen den Helden) */
const diffTeamN = ctx => { try { const t = (ctx && ctx.team) || (HSEL.ctx && HSEL.ctx.team) || {}; return teamKeys().filter(id => t[id]).length; } catch(e){ return 0; } };
const diffModOk = (ctx, id) => !!DIFF_MODS[id] && !(DIFF_MODS[id].nm && diffCur(ctx) !== 'nightmare') && !(DIFF_MODS[id].solo === false && diffTeamN(ctx) < 2);
/* wirksame Modifier: Gast = Auswahl des Hosts, sonst eigene; im Solo ohne Koop-Modifier */
function diffModsEff(ctx){
  const src = ctx && ctx.mode === 'guest' ? ((NET.lobby && NET.lobby.mods) || []) : (HSEL.mods || []);
  return src.filter(id => diffModOk(ctx, id));   // Nightmare-only-Modifikatoren fallen ausserhalb von Nightmare weg (diffModOk)
}
/* Gesamtfaktor = Basis der Stufe x Produkt der Faktoren aller aktiven Modifier (nur bei Hard). Fuer lbScore nutzbar. */
function diffScoreMult(k, mods){
  const d = DIFFS[k] || DIFFS.normal; let m = d.f;
  if(k === 'hard' || k === 'nightmare') (mods || (HSEL.ctx ? diffModsEff(HSEL.ctx) : HSEL.mods) || []).forEach(id => { const q = DIFF_MODS[id]; if(q && q.f && !(q.nm && k !== 'nightmare')) m *= q.f; });
  return Math.round(m * 100) / 100;
}
window.diffScoreMult = diffScoreMult; window.DIFF_MODS = DIFF_MODS; window.diffModsEff = diffModsEff;
/* Faktoren immer mit zwei Nachkommastellen (x1.50, x2.10, x1.05) */
const diffFac = (k, mods) => diffScoreMult(k, mods).toFixed(2);
const modFac = f => (+f).toFixed(2);
try { const v = localStorage.getItem(DIFF_KEY); HSEL.diff = DIFFS[v] ? v : 'normal'; } catch(e){ HSEL.diff = 'normal'; }
try { const v = JSON.parse(localStorage.getItem(DIFF_MODS_KEY) || '[]'); HSEL.mods = Array.isArray(v) ? v.filter(x => typeof x === 'string') : []; } catch(e){ HSEL.mods = HSEL.mods || []; }
function diffCur(ctx){                                   // Gast: Wert vom Host, sonst eigener Zustand
  if(ctx && ctx.mode === 'guest'){ const d = NET.lobby && NET.lobby.diff; return DIFFS[d] ? d : 'normal'; }
  const d = DIFFS[HSEL.diff] ? HSEL.diff : 'normal';
  return d === 'nightmare' && window.nmBlock && window.nmBlock(ctx) ? 'hard' : d;   // 15.12.: Nightmare gesperrt/unsichtbar/Lobby -> Hard (nmBlock in nightmare_ui.js)
}
function diffSync(){
  if(HSEL.ctx && HSEL.ctx.mode === 'host'){ try { sendLobby(); } catch(e){} }
  drawDiff();
}
function diffSet(k){
  if(!DIFFS[k] || (k === 'nightmare' && window.nmBlock && window.nmBlock(HSEL.ctx))) return;
  HSEL.diff = k; try { localStorage.setItem(DIFF_KEY, k); } catch(e){}
  diffSync();
}
function diffModToggle(id){
  const ctx = HSEL.ctx; if(!ctx || ctx.mode === 'guest' || !diffModOk(ctx, id)) return;
  const i = HSEL.mods.indexOf(id); if(i >= 0) HSEL.mods.splice(i, 1); else HSEL.mods.push(id);
  try { localStorage.setItem(DIFF_MODS_KEY, JSON.stringify(HSEL.mods)); } catch(e){}
  diffSync();
}
/* 07.12.: Stufen-Optik: a = kein Modifier, b ab dem ersten Modifier (Risse, rote Fackeln, erste Blutspuren, Glyphen), c ab x2.00
   (mehr Risse, Blut rinnt, Pentagramm hinter dem Titel, Glut), d ab x2.50 (Tempel bricht ein: zersplitterte Saeulen, Blutlachen,
   gluehende Risse mit Hoellenlicht, brennendes Pentagramm, schwarz-rote Fackeln, Rauch/Funkenregen, Dornen-/Knochenrahmen).
   d traegt zusaetzlich t-c (baut auf c auf). Ebenen liegen immer im Fenster, die Stufe blendet sie per CSS ein/aus. */
const diffTier = (m, n) => !n ? 'a' : m >= 3.5 ? 'f' : m >= 3.0 ? 'e' : m >= 2.5 ? 'd' : m >= 2.0 ? 'c' : 'b';   // 15.12.: e ab x3.00, f ab x3.50 (nur Nightmare erreicht sie)
const diffTierCls = on => { const t = diffTier(diffScoreMult(diffIsNm() ? 'nightmare' : 'hard', on), on.length); return t === 'f' ? ['t-c', 't-d', 't-e', 't-f'] : t === 'e' ? ['t-c', 't-d', 't-e'] : t === 'd' ? ['t-c', 't-d'] : ['t-' + t]; };
const _dfxCrk = (cls, d, vb) => `<svg class="fx-crk ${cls}" viewBox="${vb}" preserveAspectRatio="none">${d.map(x =>
  `<path d="${x}" pathLength="1" class="k"/><path d="${x}" pathLength="1" class="h"/>`).join('')}</svg>`;
const _dfxBl = 'M2 5Q8 1 15 4Q22 1 30 3Q38 2 38 6Q37 10 31 10L30 17Q29 21 27 17L26 11Q20 12 16 11L15 24Q14 28 12 24L11 11Q3 11 2 5Z';
const _dfxGly = ['M12 3V21M6 8L12 3L18 8M7 16H17', 'M5 5L19 19M19 5L5 19M12 3V21', 'M7 4V20M7 12L17 4M7 12L17 20', 'M4 12Q12 4 20 12Q12 20 4 12ZM12 9V15', 'M12 21L4 6H20ZM12 3V12'];
/* Stufe d: Ebenen (Huellen blenden per Uebergang, innere Animationen laufen immer -> kein Sprung beim Ab-/Aufstufen) */
const DMOD_FX_D = (() => {
  const frac = side => `<svg class="fx-frac ${side}" viewBox="0 0 40 58"><path d="M9 20L15 13L19 21L24 10L29 18L32 14V27L28 31L23 24L18 34L13 26L9 30Z" class="v"/>
    <path d="M10 25L15 18L19 26L24 15L29 22L31 19" class="gl"/><path d="M18 34L16 43L19 50M28 31L30 40M15 13L13 5" class="k"/>
    <path d="M24 10L26 3L30 1H33V11L29 18Z" class="ch"/><path d="M33 40L37 38L38 43L34 44Z M3 47L7 45L8 49L4 50Z" class="sh"/></svg>`;
  const rub = side => `<svg class="fx-rub ${side}" viewBox="0 0 56 18"><path d="M3 17L5 10L12 8L16 12L15 17Z"/><path d="M17 17L19 6L28 4L32 9L30 17Z"/><path d="M33 17L36 12L42 13L43 17Z"/>
    <path d="M45 17L46 14L51 13L53 17Z"/><path d="M20 8L26 6" class="g"/></svg>`;
  const pool = (cls, w) => `<svg class="fx-pool ${cls}" viewBox="0 0 ${w} 14" preserveAspectRatio="none"><path d="M4 9Q2 4 12 3Q${w * .3} 0 ${w * .5} 3Q${w * .7} 1 ${w - 10} 4Q${w - 1} 7 ${w - 6} 10Q${w * .6} 14 ${w * .35} 12Q8 14 4 9Z"/><path d="M12 6Q${w * .3} 3.5 ${w * .45} 5" class="g"/></svg>`;
  const crk = (cls, d) => `<svg class="fx-crk d ${cls}" viewBox="0 0 100 60" preserveAspectRatio="none">${d.map(x =>
    `<path d="${x}" pathLength="1" class="k"/><path d="${x}" pathLength="1" class="hl"/>`).join('')}</svg>`;
  let spk = ''; for(let i = 0; i < 14; i++){ const d = 2.6 + (i * 5) % 7 * .3;
    spk += `<i style="left:${6 + (i * 41) % 88}%;animation-duration:${d.toFixed(1)}s;animation-delay:${(-(i * 0.83) % d).toFixed(2)}s;--dx:${(i % 5 - 2) * 14}px"></i>`; }
  let smk = ''; for(let i = 0; i < 6; i++){ const d = 9 + i % 3 * 2;
    smk += `<i style="left:${4 + i * 16}%;animation-duration:${d}s;animation-delay:${-(i * 2.3) % d}s"></i>`; }
  return `<i class="fx-hell"><b></b></i>
    <svg class="fx-brk" viewBox="0 0 100 24" preserveAspectRatio="none"><path d="M0 0H100L97 5L90 4L85 11L78 8L71 16L63 10L55 14L47 7L39 11L31 4L22 8L14 3L6 6Z" class="v"/>
      <path d="M97 5L90 4L85 11L78 8L71 16L63 10L55 14L47 7L39 11L31 4L22 8L14 3L6 6" class="gl"/></svg>
    ${crk('bm l', ['M30 60L34 46L28 38L36 26L33 14L40 4', 'M34 46L44 42L50 48', 'M36 26L26 20'])}
    ${crk('bm r', ['M70 60L66 48L72 40L64 28L68 16L60 6', 'M66 48L56 44L50 50', 'M64 28L74 22'])}
    ${frac('l')}${frac('r')}${rub('l')}${rub('r')}
    ${pool('pl', 70)}${pool('pr', 70)}${pool('fl', 96)}${pool('fr', 84)}
    <i class="fx-thn l"></i><i class="fx-thn r"></i>
    <div class="fx-smk">${smk}</div><div class="fx-spk">${spk}</div>`;
})();
const DMOD_FX = (() => {
  const gl = side => `<div class="fx-gly ${side}">${[0, 1, 2].map(i => { const g = _dfxGly[(side === 'l' ? i : i + 2) % 5];
    return `<svg viewBox="0 0 24 24" style="animation-delay:${-i * 1.3 - (side === 'l' ? 0 : .6)}s"><path d="${g}" class="o"/><path d="${g}" class="i"/></svg>`; }).join('')}</div>`;
  const st = (side, x, w, h, cls, dl) => `<i class="fx-st ${cls}" style="${side}:${x}px;width:${w}px;--h:${h};transition-delay:${dl}s"><b></b></i>`;
  const ad = (x, h, cls) => { const L = 10 + h * 14, r = 3.4;   /* Tropfen: Lauf vom Bogen, unten runde Tropfenform */
    return `<svg class="fx-ad ${cls}" style="left:${x}%" viewBox="0 0 18 36"><path d="M0 0H18Q16 3 12.5 3.8Q10.6 5 10.3 8L10.2 ${L - 1}Q${9 + r * 1.1} ${L + .6} ${9 + r} ${L + r + .4}A${r} ${r} 0 1 1 ${9 - r} ${L + r + .4}Q${9 - r * 1.1} ${L + .6} 7.8 ${L - 1}L7.7 8Q7.4 5 5.5 3.8Q2 3 0 0Z"/><path d="M8.6 8V${L - 1}M${9 - r + 1.2} ${L + r - .6}Q${9 - r + 1.4} ${L + 1.6} ${9 - 1} ${L + 1.2}" class="g"/></svg>`; };
  let emb = ''; for(let i = 0; i < 18; i++){ const a = (i * 37) % 100, d = 5 + (i * 7) % 5, s = 2 + (i % 3);
    emb += `<i class="${i % 4 === 3 ? 'ash' : ''}" style="left:${4 + a * .92}%;width:${s}px;height:${s}px;animation-duration:${d}s;animation-delay:${-(i * 1.7) % d}s;--dx:${(i % 5 - 2) * 9}px"></i>`; }
  return `<div class="dmod-fx" aria-hidden="true"><i class="fx-dark"></i><i class="fx-red"></i>
    ${_dfxCrk('tl b', ['M0 20L20 27L29 22L47 37L60 34L73 52L92 57', 'M47 37L50 51L58 61', 'M20 27L23 41'], '0 0 160 100')}
    ${_dfxCrk('tl c', ['M92 57L108 72L121 69L138 88', 'M73 52L80 68L75 82', 'M29 22L44 10L60 8L70 1'], '0 0 160 100')}
    ${_dfxCrk('tr b', ['M160 34L139 30L130 38L112 31L99 44L83 46L70 62', 'M112 31L109 17L116 8', 'M99 44L102 58'], '0 0 160 100')}
    ${_dfxCrk('tr c', ['M70 62L54 70L46 86L30 92', 'M83 46L76 30L64 24', 'M130 38L134 54L126 66L128 80'], '0 0 160 100')}
    ${_dfxCrk('bl c', ['M0 44L16 38L24 44L42 32L52 36L70 22L84 26', 'M42 32L40 18L48 8', 'M52 36L60 50'], '0 0 160 60')}
    ${_dfxCrk('br c', ['M160 46L142 40L132 46L116 34L104 38L88 26L74 30', 'M116 34L120 20L112 10'], '0 0 160 60')}
    ${gl('l')}${gl('r')}
    <svg class="fx-cap l b" viewBox="0 0 40 30"><path d="${_dfxBl}"/><path d="M6 5Q11 3 15 5" class="g"/></svg>
    <svg class="fx-cap r b" viewBox="0 0 40 30"><path d="${_dfxBl}"/><path d="M6 5Q11 3 15 5" class="g"/></svg>
    ${st('left', 23, 4, .07, 'b', 0)}${st('left', 17, 3, .04, 'b', .2)}${st('right', 24, 4, .05, 'b', .1)}
    ${st('left', 23, 4, .62, 'c', .1)}${st('left', 17, 3, .34, 'c', .4)}${st('left', 28, 3, .18, 'c', .6)}
    ${st('right', 24, 4, .48, 'c', .2)}${st('right', 17, 3, .78, 'c', 0)}
    ${ad(19, 0, 'b')}${ad(79, .3, 'b')}${ad(23, .6, 'c')}${ad(26.5, .15, 'c')}${ad(73, .8, 'c')}${ad(76, .1, 'c')}
    <div class="fx-emb">${emb}</div>${DMOD_FX_D}</div>`;
})();
const DMOD_PENT = `<svg class="dmod-pent" viewBox="-50 -50 100 100" aria-hidden="true"><g class="pr">
  <circle r="46" pathLength="1"/><circle r="40" pathLength="1"/>
  <path d="M0 40L-23.5 -32.4L38 12.4L-38 12.4L23.5 -32.4Z" pathLength="1"/>
  ${[0, 72, 144, 216, 288].map(a => `<path d="M-2 -43.5L0 -41.5L2 -43.5M0 -45V-42" transform="rotate(${a + 36})" pathLength="1"/>`).join('')}
  <g class="pb"><g class="pbi"><circle r="46"/><circle r="40"/><path d="M0 40L-23.5 -32.4L38 12.4L-38 12.4L23.5 -32.4Z"/></g></g></g></svg>`;
function diffModTile(ctx, id, on, guest){
  const q = DIFF_MODS[id], ok = diffModOk(ctx, id), act = ok && on.includes(id);
  return `<div class="dmt${act ? ' on' : ''}${ok ? '' : ' lock'}${guest ? ' ro' : ''}" data-dmod="${id}" role="button" aria-pressed="${act}" ${ok && !guest ? 'tabindex="0"' : ''}>
      <span class="dmt-ico">${diffModIcon(q.icon || id)}</span>
      <span class="dmt-txt"><span class="dmt-name">${DIFF_MOD_NAME[id] || q.name}</span><span class="dmt-desc">${q.desc || ''}</span></span>
      <span class="dmt-f">×${modFac(q.f || 1)}</span>${ok ? '' : '<span class="dmt-tag">2+ heroes</span>'}</div>`;
}
const diffModFacHtml = (ctx, on) => `Total score <b>×${diffFac(diffCur(ctx), on)}</b><span>${on.length ? on.length + ' active' : 'none active'}${ctx && ctx.mode === 'guest' ? ', chosen by the host' : ''}</span>`;
const diffModLay = ctx => diffModList().map(id => id + (diffModOk(ctx, id) ? '' : '!')).join(',') + '|' + (ctx && ctx.mode === 'guest');
function diffModsHtml(ctx){
  const on = diffModsEff(ctx), guest = ctx && ctx.mode === 'guest';
  const tiles = diffModList().map(id => diffModTile(ctx, id, on, guest)).join('');
  return `<div class="dmod-box ${diffTierCls(on).join(' ')}"><i class="dmod-pil l"></i><i class="dmod-pil r"></i>${DMOD_FX.replace('<div class="fx-emb">', DMOD_PENT + '<div class="fx-emb">')}
    <div class="dmod-head"><i class="dmod-torch"><b></b></i>
      <div><div class="dmod-title"><i class="dico dico-m">${diffIcon('hard')}<b class="dmod-eye l"></b><b class="dmod-eye r"></b></i>${diffCur(ctx) === 'nightmare' ? 'Nightmare' : 'Hard'} Modifiers</div>
      <div class="dmod-fac">${diffModFacHtml(ctx, on)}</div></div>
      <i class="dmod-torch r"><b></b></i></div>
    <div class="dmod-runes"><i></i><b></b><i></i></div>
    <div class="dmod-grid">${tiles}</div>
    <button class="mbtn b-pri dmod-done" data-dact="done">Done</button></div>`;
}
/* Fenster in place aktualisieren (Kacheln, Faktor, Stufe), damit die CSS-Uebergaenge laufen; neu aufbauen nur bei anderem Kachel-Satz */
function diffModsPatch(o, ctx){
  const box = o.querySelector('.dmod-box'), lay = diffModLay(ctx);
  if(!box || o._lay !== lay){ o._lay = lay; o.innerHTML = diffModsHtml(ctx); diffModsFit(o); return; }
  const on = diffModsEff(ctx);
  o.querySelectorAll('.dmt').forEach(t => { const act = diffModOk(ctx, t.dataset.dmod) && on.includes(t.dataset.dmod);
    t.classList.toggle('on', act); t.setAttribute('aria-pressed', act); });
  const f = box.querySelector('.dmod-fac'); if(f) f.innerHTML = diffModFacHtml(ctx, on);
  const tr = diffTierCls(on), all = ['t-a', 't-b', 't-c', 't-d', 't-e', 't-f'];
  all.forEach(c => { if(!tr.includes(c)) box.classList.remove(c); }); tr.forEach(c => box.classList.add(c));
}
/* Platz: passt das Raster nicht, erst kompakter (cmp), dann noch kompakter (cmp2), sonst Scrollen nur im Kachelbereich */
function diffModsFit(o){
  const box = o && o.querySelector('.dmod-box'), g = box && box.querySelector('.dmod-grid'); if(!g) return;
  box.classList.remove('cmp', 'cmp2', 'scr');
  const over = () => g.scrollHeight > g.clientHeight + 1;
  if(over()) box.classList.add('cmp');
  if(over()) box.classList.add('cmp2');
  if(over()) box.classList.add('scr');
}
window.diffModsFit = diffModsFit;
function drawDiff(){
  const el = heroSelectEl(), ctx = HSEL.ctx; if(!el || !ctx) return;
  const bar = el.querySelector('.hs-bar'); if(!bar) return;
  const cov = bar.querySelector('.hs-cov'); if(cov) cov.remove();
  const cur = diffCur(ctx), canSet = ctx.mode !== 'guest', mods = diffModsEff(ctx);
  let box = bar.querySelector('.hs-diff');
  const nmLk = window.nmBlock ? window.nmBlock(ctx) : '', order = DIFF_ORDER.filter(k => k !== 'nightmare' || (window.nmVisible && window.nmVisible()));
  const sig = [cur, canSet, ctx.mode, mods.join(','), nmLk, order.length].join('|');
  if(!box){ box = document.createElement('div'); box.className = 'hs-diff'; bar.insertBefore(box, bar.firstChild); }
  if(box._sig !== sig){
    box._sig = sig;
    box.innerHTML = `<div class="dseg" role="group" aria-label="Difficulty">${order.map(k => { const L = k === 'nightmare' && nmLk, tip = L ? `<div class="dtip"><b><i class="dico dico-t">${diffIcon(k)}</i>Nightmare</b>${nmLk}</div>` : diffTipHtml(k);
      return `<button class="dbtn b-no d-${k} ${k === cur ? 'on' : ''}${L ? ' nm-lock' : ''}" data-dsel="${k}" data-tip="${DIFFS[k].name}${L ? '' : ': ' + DIFF_TIP[k]}" data-tiph="${encodeURIComponent(tip)}" ${canSet && !L ? '' : 'aria-disabled="true"'}><i class="dico">${diffIcon(k)}</i>${DIFFS[k].name}</button>`; }).join('')}</div>
      <button class="dmodbtn b-no${mods.length ? ' has' : ''}" data-dact="mods" ${cur === 'hard' || cur === 'nightmare' ? '' : 'tabindex="-1" aria-hidden="true" style="visibility:hidden"'}><i class="dico dico-s">${diffIcon(cur === 'nightmare' ? 'nightmare' : 'hard')}</i>Modifiers (${mods.length})</button>
      <div class="dfac d-${cur}">×${diffFac(cur, mods)} score${canSet ? '' : ' (set by host)'}</div>`;
  }
  const o = el.querySelector('.dmod');
  if(o && cur !== 'hard' && cur !== 'nightmare') o.remove();
  else if(o && o._sig !== sig){ o._sig = sig; diffModsPatch(o, ctx); }
}
if(!window._diffClick){
  window._diffClick = 1;
  document.addEventListener('click', ev => {
    const t = ev.target.closest && ev.target.closest('[data-dsel],[data-dact],[data-dmod]'); if(!t || !t.closest('#heroSelect')) return;
    if(t.dataset.dsel){ if(!t.disabled && HSEL.ctx && HSEL.ctx.mode !== 'guest') diffSet(t.dataset.dsel); return; }
    if(t.dataset.dmod){ diffModToggle(t.dataset.dmod); return; }
    const el = heroSelectEl(), a = t.dataset.dact;
    if(a === 'mods' && !el.querySelector('.dmod')){
      const o = document.createElement('div'); o.className = 'dmod'; o._lay = diffModLay(HSEL.ctx); o.innerHTML = diffModsHtml(HSEL.ctx); el.appendChild(o); diffModsFit(o);
      o.addEventListener('click', e => { if(e.target === o) o.remove(); });
    } else if(a === 'done'){ const o = el.querySelector('.dmod'); if(o) o.remove(); }
  });
  document.addEventListener('keydown', ev => {
    const t = ev.target; if(!t || !t.dataset || !t.dataset.dmod || (ev.key !== 'Enter' && ev.key !== ' ')) return;
    ev.preventDefault(); diffModToggle(t.dataset.dmod);
  });
  let _rz = 0; window.addEventListener('resize', () => { clearTimeout(_rz); _rz = setTimeout(() => { const o = document.querySelector('#heroSelect .dmod'); if(o) diffModsFit(o); }, 120); });
}
{ const _d = drawHeroSelect; drawHeroSelect = function(){ const r = _d.apply(this, arguments); try { drawDiff(); } catch(e){ console.warn('diff', e); } return r; }; }
{ const _ld = lobbyData; lobbyData = function(){ const d = _ld.apply(this, arguments); d.diff = diffCur({mode:'host'}); d.mods = (d.diff === 'hard' || d.diff === 'nightmare') ? diffModsEff(HSEL.ctx || {mode:'host'}) : []; return d; }; }
{ const _la = logAct; logAct = function(a){
  if(a && a.t === 'start'){
    if(!a.difficulty || (a.difficulty === 'nightmare' && window.nmBlock && window.nmBlock({mode:a.mode === 'solo' ? 'solo' : 'host'}))) a.difficulty = a.difficulty === 'nightmare' ? 'hard' : diffCur({mode:'host'});
    if(!a.diffMods) a.diffMods = (a.difficulty === 'hard' || a.difficulty === 'nightmare') ? diffModsEff(HSEL.ctx || {mode: a.mode === 'solo' ? 'solo' : 'host'}) : [];
  }
  return _la.apply(this, arguments); }; }
{ const _sr = startRun; startRun = function(a){
  const k = DIFFS[a && a.difficulty] ? a.difficulty : 'normal';
  const m = (k === 'hard' || k === 'nightmare') && a && Array.isArray(a.diffMods) ? a.diffMods.filter(id => DIFF_MODS[id] && (k === 'nightmare' || !DIFF_MODS[id].nm)) : [];
  S.difficulty = k; S.diffMods = m.slice();
  const r = _sr.apply(this, arguments); S.difficulty = k; S.diffMods = m.slice(); return r; }; }
