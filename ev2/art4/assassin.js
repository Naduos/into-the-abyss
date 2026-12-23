/* ---------- Farbe, Klassen- und Passiv-Symbol der Nightblade ---------- */
{ const NB_ICON = (v) => { const bl = v === 'blade' || v === 'both', pl = v === 'pool' || v === 'both';
  const drop = (x, y, r) => `<path d="M${x} ${y - r * 2.2} Q${x + r} ${y - r * .4} ${x + r} ${y} A${r} ${r} 0 0 1 ${x - r} ${y} Q${x - r} ${y - r * .4} ${x} ${y - r * 2.2}Z" fill="#8a0a14" stroke="#2a0306" stroke-width=".5"/>`;
  const blood = bl ? `<path d="M28 3 L31 9 L30.9 12.4 Q30.4 14.2 29.8 12.9 Q29.1 15.4 28.3 13.4 Q27.5 12.2 26.7 13.8 Q25.9 14.6 25.3 12.2 L25 9Z" fill="url(#nbciR)" stroke="#2a0306" stroke-width=".6" stroke-linejoin="round" opacity=".95"/>
    <path d="M30.95 12 L30.8 18.4 Q30.45 19.8 30.05 18.4 L30.1 12.6Z" fill="#7a0610" stroke="#2a0306" stroke-width=".4"/><path d="M25.3 11.8 L25.55 16.6 Q25.85 17.8 26.15 16.6 L26 12.4Z" fill="#7a0610" stroke="#2a0306" stroke-width=".4"/>
    <path d="M28.1 13.6 L28.2 17.2 Q28.45 18 28.7 17.2 L28.6 13.4Z" fill="#6e0610"/>
    <path d="M28 4.6 L29.8 8.6" stroke="#ffb0b0" stroke-width=".5" opacity=".25" stroke-linecap="round"/>` : '';
  const dg = (r) => `<g transform="rotate(${r} 28 27)"><path d="M28 3 L31 9 L30.2 33 H25.8 L25 9Z" fill="url(#nbciB)" stroke="#06070c" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M27.4 ${bl ? 21 : 8} L27.2 31" stroke="#fff" stroke-width=".7" opacity=".35"/>${blood}<path d="M20.6 33 H35.4 L34.4 36.4 H21.6Z" fill="#b8c4e0" stroke="#06070c" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M26.2 36.4 H29.8 V45.6 H26.2Z" fill="#3a3040" stroke="#06070c" stroke-width="1.4"/><path d="M26.2 39.4 H29.8 M26.2 42.4 H29.8" stroke="#7a6a80" stroke-width=".7"/><circle cx="28" cy="48" r="2.6" fill="#b8c4e0" stroke="#06070c" stroke-width="1.3"/></g>`;
  const pool = pl ? `<path d="M9 45.6 Q8 41.4 15 40.6 Q19 37.6 25 39.4 Q31 37 37 39.6 Q44 38.6 47 42 Q50 45.6 44 47.6 Q41 51 34 49.6 Q28 52 22 49.8 Q14 51 11.6 48.4 Q8.6 47.6 9 45.6Z" fill="url(#nbciP)" stroke="#1a0204" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M15 43 Q20 41 25 41.8" stroke="#ff7a7a" stroke-width=".8" fill="none" opacity=".3" stroke-linecap="round"/><circle cx="50.4" cy="47.6" r="1.4" fill="#7a0a12" stroke="#1a0204" stroke-width=".8"/>` : '';
  return `<svg width="56" height="54" viewBox="0 0 56 54"><defs><linearGradient id="nbciB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e8eefa"/><stop offset=".5" stop-color="#b8c6e4"/><stop offset="1" stop-color="#6c7ca4"/></linearGradient>
    <linearGradient id="nbciR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a040c"/><stop offset=".45" stop-color="#a8121c"/><stop offset=".8" stop-color="#8a0a14"/><stop offset="1" stop-color="#4a0208"/></linearGradient>
    <radialGradient id="nbciP" cx=".45" cy=".4" r=".65"><stop offset="0" stop-color="#b0141e"/><stop offset=".7" stop-color="#6e0610"/><stop offset="1" stop-color="#3e0208"/></radialGradient></defs>
    ${pool}${dg(-34)}${dg(34)}</svg>`; };
  SVG.nbClassIcon = NB_ICON('blade'); const sp = SPECS.assassin.find(x => x.id === 'assassin'); sp.icon = 'nbClassIcon'; sp.color = '#a9bde6';
  SVG.nbKillIcon = `<svg width="18" height="18" viewBox="0 0 40 40"><path d="M8 34 Q6 14 20 5 Q34 14 32 34Z" fill="#2a2e40" stroke="#06070c" stroke-width="2"/><path d="M13 30 Q12 17 20 12 Q28 17 27 30Z" fill="#05060a"/>
  <ellipse cx="17" cy="21" rx="2" ry=".9" fill="#d4eaff"/><ellipse cx="23" cy="21" rx="2" ry=".9" fill="#d4eaff"/><path d="M11 9 Q8 13 9 20" stroke="#9aa8cc" stroke-width="1.4" fill="none"/>
  <path d="M30 6 L33.4 9.4 L15 31 L12 31.6 L12.6 28.6Z" fill="#dfe8ff" stroke="#06070c" stroke-width="1.4" stroke-linejoin="round"/><path d="M30.6 8 L14 29" stroke="#fff" stroke-width=".8"/>
  <path d="M10 27 L16.6 33.6" stroke="#06070c" stroke-width="4" stroke-linecap="round"/><path d="M10 27 L16.6 33.6" stroke="#a9bde6" stroke-width="2" stroke-linecap="round"/></svg>`;
  SPEC_PASSIVE_ICON.assassin = 'nbKillIcon'; }
