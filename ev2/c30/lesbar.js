/* 13.12.: Lesbarkeit im Kampf (nur Optik, keine Spiellogik, Koop unberuehrt)
   1) Randlicht fuer Figuren in dunklen Biomen (night, citadel, citram, deep): Messung Kante Figur/Hintergrund ergab dort fuer fast alle Figuren
      Kontrast < 1.5 (Nightblade 1.08, Plaguedoctor 1.02, Acolyte 1.0, Phantom Shade 1.09), in Wueste/Bergen tragen die dunklen Konturen der Bilder.
      Darum: nur in dunklen Biomen, dort einheitlich und sehr dezent (Oberkante 1px + 0.7px Saum, flach, kein Leuchten). Sitzt auf .sprite,
      die vorhandenen Zustaende (idle/done/elite/boss) bekommen das Randlicht nach ihrem eigenen Filter (sonst dimmt brightness() es mit).
      Hover/Ziel/aktiv behalten ihren eigenen Glow (der trennt ohnehin).
   2) Crit-Hieb mit dunkler Kontur (sichtbar auf Schnee/Wueste), Assassinate-Lila bleibt.
   3) Frozen: Eisblock mit dunkler Kontur, Facetten, sehr dezenten Glanzkanten (Regel 1b), Frostpartikeln; Figur darin leicht eisblau (auch Helden).
   4) Tote Helden: Energie-Kugeln sicher aus (auch Kinder/Animationen), bei Wiederbelebung wieder da.
   5) Block-Schild-Effekt groesser. */
(() => {
  const RIM = 'drop-shadow(0 -1px 0 var(--rim)) drop-shadow(0 0 .7px var(--rim))';
  const DARK = ['night', 'citadel', 'citram', 'deep'].map(b => `#wall[data-biome="${b}"] ~ #arena`);
  const D = sel => DARK.map(a => sel.split(',').map(s => ':where(' + a + ') ' + s.trim().replace(/:not\(\.dead\)/g, ':where(:not(.dead))')).join(',')).join(',\n');   // :where = gleiche Spezifitaet wie die Originalregeln, Ziel-/Hover-Glows gewinnen weiter
  const st = document.createElement('style');
  st.id = 'lesbar-css';
  st.textContent = `
#wall[data-biome="night"] ~ #arena{--rim:rgba(196,182,255,.72)}
#wall[data-biome="deep"] ~ #arena{--rim:rgba(170,200,255,.7)}
#wall[data-biome="citadel"] ~ #arena,#wall[data-biome="citram"] ~ #arena{--rim:rgba(255,226,186,.62)}
${D('.unit:not(.dead) .sprite')}{filter:${RIM}}
${D('.unit.player.idle:not(.dead) .sprite')}{filter:brightness(.5) saturate(.55) ${RIM}}
${D('.unit.player.idle:not(.dead):hover .sprite')}{filter:brightness(.75) saturate(.8) ${RIM}}
${D('.unit.player.done:not(.dead) .sprite')}{filter:grayscale(.6) brightness(.8) ${RIM}}
${D('.unit.elite:not(.dead) .sprite')}{filter:${RIM} drop-shadow(0 0 10px rgba(255,180,60,.25))}
${D('.unit.boss:not(.dead) .sprite')}{filter:${RIM} drop-shadow(0 0 14px rgba(176,74,255,.4))}
${D('.unit.boss.phase2:not(.dead) .sprite')}{filter:${RIM} drop-shadow(0 0 16px rgba(255,90,30,.8)) saturate(1.2)}
${D('.unit.boss.phase3:not(.dead) .sprite')}{filter:${RIM} drop-shadow(0 0 22px rgba(200,40,255,.9)) brightness(.9) contrast(1.15)}

/* 2) Crit-Hieb: dunkle Kontur als Unterlage, heller Kern als ::after */
.gx-critslash{height:11px!important;border-radius:6px!important;background:linear-gradient(90deg,transparent 2%,rgba(40,14,0,.92) 18%,rgba(40,14,0,.92) 80%,transparent 98%)!important;box-shadow:0 0 14px rgba(255,138,58,.75)!important}
.gx-critslash::after{content:'';position:absolute;left:4%;right:4%;top:2.5px;bottom:2.5px;border-radius:4px;background:linear-gradient(90deg,transparent,#fff 30%,#ffd06a 60%,transparent);box-shadow:0 0 4px #fff}
.gx-critslash.a{background:linear-gradient(90deg,transparent 2%,rgba(30,6,44,.92) 18%,rgba(30,6,44,.92) 80%,transparent 98%)!important;box-shadow:0 0 14px rgba(176,74,255,.75)!important}
.gx-critslash.a::after{background:linear-gradient(90deg,transparent,#fff 30%,#e08aff 60%,transparent)}
.gx-critflash{background:radial-gradient(circle,rgba(255,255,255,.9),rgba(255,170,60,.5) 35%,rgba(90,30,0,.18) 52%,transparent 70%)!important}
.gx-critflash.a{background:radial-gradient(circle,rgba(255,255,255,.9),rgba(190,90,255,.55) 35%,rgba(40,0,70,.2) 52%,transparent 70%)!important}

/* 3) Frozen: Eisblock + Frostpartikel, Figur eisblau */
.frzshell{filter:drop-shadow(0 0 5px rgba(143,232,255,.45))!important}
.frzshell .frzp{position:absolute;width:7px;height:7px;margin:-3.5px;pointer-events:none;opacity:0;background:radial-gradient(circle,#fff 0 22%,rgba(220,248,255,.9) 23% 34%,transparent 36%),linear-gradient(0deg,transparent 42%,rgba(240,252,255,.95) 42% 58%,transparent 58%),linear-gradient(90deg,transparent 42%,rgba(240,252,255,.95) 42% 58%,transparent 58%);animation:frzP 2.8s ease-in-out infinite}
.frzshell .frzp.f{width:4px;height:4px;margin:-2px;border-radius:50%;background:#f4fdff;box-shadow:0 0 2px #bff4ff;animation:frzF 3.4s linear infinite}
.frzshell.frzout .frzp{display:none}
@keyframes frzP{0%,100%{opacity:0;transform:scale(.3) rotate(0)}45%{opacity:.95;transform:scale(1) rotate(45deg)}60%{opacity:0;transform:scale(.4) rotate(90deg)}}
@keyframes frzF{0%{opacity:0;transform:translate(0,-6px)}20%{opacity:.9}80%{opacity:.7}100%{opacity:0;transform:translate(5px,34px)}}
.unit.player .sprite:has(.frzshell:not(.frzout))>svg{filter:saturate(.5) brightness(1.1) sepia(.15) hue-rotate(160deg) saturate(1.35)}

/* 4) Tote Helden: keine Energie-Kugeln */
.unit.player.dead .energy,.unit.player.dead .energy *{visibility:hidden!important;animation:none!important}

/* 5) Block-Schild groesser */
.gx-bshield svg{width:62px;height:71px}
.gx-bshield{filter:drop-shadow(0 0 8px rgba(90,170,255,.9)) drop-shadow(0 1px 1px rgba(8,24,48,.7))!important}
`;
  document.head.appendChild(st);

  /* 3) Eisblock-Zeichnung (ersetzt frzSvg; syncFrozen fuer Gegner und Helden nutzt sie) */
  frzSvg = function(){
    const k = 'fz' + (++SVG_UID), ns = 'vector-effect="non-scaling-stroke"';
    const O = 'M7 127L3 76L7 48L14 41L12 22L22 31L28 11L37 25L46 3L55 21L63 8L69 27L79 15L82 35L91 29L95 53L97 82L93 127Z';
    const svg = `<svg viewBox="0 0 100 130" preserveAspectRatio="none"><defs>
<linearGradient id="${k}" x1="0" y1="0" x2=".75" y2="1"><stop offset="0" stop-color="#f2fdff" stop-opacity=".74"/><stop offset=".42" stop-color="#a4e4f8" stop-opacity=".36"/><stop offset="1" stop-color="#3f9ed0" stop-opacity=".6"/></linearGradient>
<clipPath id="${k}c"><path d="${O}"/></clipPath></defs>
<path d="${O}" fill="url(#${k})"/>
<g clip-path="url(#${k}c)">
<path d="M3 76L7 48L14 41L30 52L24 90L3 96Z" fill="#fff" opacity=".2"/>
<path d="M28 11L37 25L30 52L22 31Z" fill="#fff" opacity=".3"/><path d="M46 3L55 21L46 49L37 25Z" fill="#fff" opacity=".26"/>
<path d="M63 8L69 27L61 47L55 21Z" fill="#fff" opacity=".22"/><path d="M79 15L82 35L71 57L69 27Z" fill="#fff" opacity=".16"/>
<path d="M71 57L95 53L97 82L93 127L73 127Z" fill="#1c5f8e" opacity=".2"/><path d="M24 90L46 96L73 127L18 127Z" fill="#2a7ab0" opacity=".12"/>
<path d="M30 52L46 49L61 47L71 57L73 127M30 52L24 90L18 127M24 90L46 96L73 127M46 96L46 49M3 96L24 90M14 41L30 52M37 25L30 52M55 21L46 49M69 27L61 47M82 35L71 57M71 57L95 53" stroke="#fff" stroke-opacity=".42" stroke-width="1" fill="none" ${ns}/>
<path d="M58 70L64 82L60 96M36 66L40 78" stroke="#fff" stroke-opacity=".3" stroke-width="1" fill="none" ${ns}/>
<path class="frzglint" d="M30 0L44 0L24 130L10 130Z" fill="#fff" opacity="0"/></g>
<path d="${O}" fill="none" stroke="#0e3f66" stroke-opacity=".9" stroke-width="2.2" stroke-linejoin="round" ${ns}/>
<path d="M6 74L9 49L15 43M23 31L28 13M38 24L46 5M56 20L63 10M70 27L79 17M83 36L90 31" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".5" fill="none" ${ns}/>
<path d="M12 56L15 108" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".3" ${ns}/><path d="M86 44L88 66" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".25" ${ns}/>
<path d="M0 128Q12 116 27 123Q40 112 54 122Q68 113 82 122Q93 116 100 128Z" fill="#f2fdff" stroke="#0e3f66" stroke-opacity=".75" stroke-width="1.6" stroke-linejoin="round" ${ns}/>
<path d="M8 124Q16 120 24 123M44 120Q52 116 60 120M76 120Q84 117 92 122" stroke="#9ad8f0" stroke-width="1.2" fill="none" opacity=".8" ${ns}/></svg>`;
    let p = '';
    [[16, 30, 0], [78, 22, 1.1], [52, 58, 2], [26, 72, .6], [86, 64, 1.7]].forEach(([x, y, d]) => { p += `<i class="frzp" style="left:${x}%;top:${y}%;animation-delay:${d}s"></i>`; });
    [[30, 4, .3], [64, 10, 1.9], [44, 2, 3]].forEach(([x, y, d]) => { p += `<i class="frzp f" style="left:${x}%;top:${y}%;animation-delay:${d}s"></i>`; });
    return svg + p;
  };
})();
