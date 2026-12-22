/* ---------- Bilder der Event-Optionen (64×64, kräftige Farben, dunkle Kontur) ---------- */
const EVI = (() => {
  const s = (inner, glow) => `<svg viewBox="0 0 64 64" width="64" height="64">${inner}</svg>`;
  const drop = (cx, cy, r, c) => `<path d="M${cx} ${cy - r * 1.6} Q${cx + r} ${cy - r * .2} ${cx + r} ${cy + r * .4} A${r} ${r} 0 0 1 ${cx - r} ${cy + r * .4} Q${cx - r} ${cy - r * .2} ${cx} ${cy - r * 1.6}Z" fill="${c}" stroke="#1a0606" stroke-width="2.5"/><ellipse cx="${cx - r * .35}" cy="${cy}" rx="${r * .22}" ry="${r * .35}" fill="#fff" opacity=".5"/>`;
  const gem = (cx, cy, r, c) => `<path d="M${cx} ${cy - r} L${cx + r} ${cy - r * .2} L${cx} ${cy + r} L${cx - r} ${cy - r * .2}Z" fill="${c}" stroke="#14080a" stroke-width="2.5"/><path d="M${cx - r} ${cy - r * .2} H${cx + r} M${cx} ${cy - r} L${cx - r * .35} ${cy - r * .2} L${cx} ${cy + r} L${cx + r * .35} ${cy - r * .2}Z" stroke="#fff" stroke-width="1.2" fill="none" opacity=".55"/>`;
  const crown = (y, w, c, jw) => `<path d="M${32 - w} ${y + 14} L${32 - w - 2} ${y - 6} L${32 - w / 2} ${y + 4} L32 ${y - 12} L${32 + w / 2} ${y + 4} L${32 + w + 2} ${y - 6} L${32 + w} ${y + 14}Z" fill="${c}" stroke="#1a0e02" stroke-width="2.5"/>${jw ? `<circle cx="32" cy="${y + 6}" r="3.5" fill="${jw}" stroke="#1a0e02" stroke-width="1.2"/>` : ''}`;
  const coin = (c, d, t) => s(`<circle cx="32" cy="32" r="22" fill="${c}" stroke="#1a0e02" stroke-width="3"/><circle cx="32" cy="32" r="16" fill="none" stroke="${d}" stroke-width="2.5"/><text x="32" y="38" text-anchor="middle" font-family="Cinzel,serif" font-weight="800" font-size="16" fill="${d}">${t}</text><path d="M18 22 Q24 14 32 13" stroke="#fff" stroke-width="2.5" fill="none" opacity=".5"/>`, c);
  const door = (hint) => s(`<path d="M14 60 V18 Q32 2 50 18 V60Z" fill="#3a2414" stroke="#0e0604" stroke-width="3"/><path d="M20 60 V22 Q32 10 44 22 V60" fill="#5a3a20"/><circle cx="40" cy="40" r="2.6" fill="#e8b84a"/>${hint}`);
  return {
    well:s(`<path d="M16 26 H48 L44 52 Q32 58 20 52Z" fill="#5a8a6a" stroke="#0e2a14" stroke-width="3"/><ellipse cx="32" cy="26" rx="16" ry="5" fill="#9affb8" stroke="#0e2a14" stroke-width="2.5"/>${drop(32, 14, 5, '#bfffd0')}<path d="M24 36 Q32 40 40 36" stroke="#d8ffe8" stroke-width="2" fill="none"/>`, '#7dff8a'),
    heartwood:s(`<path d="M32 56 V34" stroke="#5a3a1a" stroke-width="6"/><path d="M32 38 Q14 34 14 20 Q22 12 32 22 Q42 12 50 20 Q50 34 32 38Z" fill="#c83a4a" stroke="#3a0a10" stroke-width="3"/><path d="M22 20 Q26 16 30 20" stroke="#fff" stroke-width="2" opacity=".5" fill="none"/><path d="M26 56 h12" stroke="#3a2a12" stroke-width="5" stroke-linecap="round"/>`, '#7dff8a'),
    
    
    
    cut3:s(`${drop(26, 38, 13, '#a01010')}${drop(44, 24, 7, '#c01a1a')}${gem(48, 50, 10, '#c86aff')}`, '#ff3a3a'),
    cut4:s(`<path d="M32 56 Q8 40 10 24 Q14 10 26 14 Q32 18 32 22 Q32 18 38 14 Q50 10 54 24 Q56 40 32 56Z" fill="#8a0a14" stroke="#1a0204" stroke-width="3"/>${drop(32, 32, 6, '#ff3a3a')}${gem(50, 50, 9, '#ff9a1a')}`, '#ff3a3a'),
    
    pact2:s(`<rect x="10" y="12" width="44" height="44" rx="3" fill="#d8c8a0" stroke="#1a0e06" stroke-width="2.5"/><path d="M16 22 H46 M16 30 H44 M16 38 H40" stroke="#5a4a3a" stroke-width="2"/>${crown(40, 12, '#e8b84a', '#c86aff')}${drop(48, 50, 4, '#a01010')}`, '#c86aff'),
    pact3:s(`<circle cx="32" cy="34" r="24" fill="#ffd23a" opacity=".25"/>${crown(28, 16, '#ffd23a', '#ff3a6a')}<path d="M12 50 Q32 60 52 50" stroke="#c86aff" stroke-width="4" fill="none"/><path d="M20 18 l2 -6 l2 6 M44 18 l2 -6 l2 6" stroke="#fff" stroke-width="2"/>`, '#ffd23a'),
    wolf:s(`<g transform="translate(5 5) scale(1)">${M2_ART.spirit.wolf('#ff7a6a')}</g>`, '#ff6a5a'),
    bear:s(`<g transform="translate(5 5)">${M2_ART.spirit.bear('#7aa8ff')}</g>`, '#5a8aff'),
    serpent:s(`<path d="M12 50 Q6 36 20 32 Q34 28 30 18 Q28 10 38 10 Q48 12 46 20" stroke="#5adc3a" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M12 50 Q6 36 20 32 Q34 28 30 18 Q28 10 38 10 Q48 12 46 20" stroke="#1a3a0a" stroke-width="11" fill="none" stroke-linecap="round" opacity=".3"/><circle cx="44" cy="17" r="2" fill="#fff"/><path d="M48 22 l6 2 l-6 1" stroke="#c01a1a" stroke-width="2" fill="none"/>`, '#7dff6a'),
    falcon:s(`<path d="M6 30 Q22 18 32 28 Q42 18 58 30 Q46 30 40 36 L36 52 L32 44 L28 52 L24 36 Q18 30 6 30Z" fill="#d8a83a" stroke="#3a2a0a" stroke-width="2.5"/><circle cx="32" cy="26" r="5" fill="#d8a83a" stroke="#3a2a0a" stroke-width="2"/><path d="M32 28 l4 3 l-4 1" fill="#ffd23a"/>`, '#ffd25a'),
    
    free:s(`<path d="M20 58 V34 M44 58 V34" stroke="#e8eef2" stroke-width="5"/><ellipse cx="32" cy="30" rx="18" ry="10" fill="#f4f8fa" stroke="#6a8090" stroke-width="2.5"/><path d="M44 24 Q50 10 56 6 M50 14 Q58 14 60 8 M42 20 Q36 6 40 2" stroke="#e8e0c8" stroke-width="3" fill="none"/><path d="M14 50 q-6 -4 -10 2" stroke="#8a6a3a" stroke-width="3" fill="none" stroke-dasharray="3 3"/>`, '#e8f0ff'),
    
    rob:s(`<path d="M14 50 L40 14" stroke="#c8ccd4" stroke-width="5" stroke-linecap="round"/><path d="M40 14 L48 8 L46 18Z" fill="#c8ccd4"/><path d="M10 54 L18 46" stroke="#5a3a1a" stroke-width="7" stroke-linecap="round"/><path d="M34 30 Q30 46 40 54 Q54 58 56 44 Q58 32 46 30Z" fill="#6a4a2a" stroke="#1a0e04" stroke-width="3"/><path d="M38 30 l6 -6 l6 6" stroke="#1a0e04" stroke-width="3" fill="none"/>`, '#ff6a5a'),
    
    
    dig:s(`<path d="M10 54 L42 22" stroke="#6a4a2a" stroke-width="6" stroke-linecap="round"/><path d="M30 12 Q46 10 56 26 Q46 20 38 22 Q34 16 30 12Z" fill="#9aa0ac" stroke="#2a2e36" stroke-width="2.5"/><path d="M6 58 h40" stroke="#5a5e68" stroke-width="4" stroke-dasharray="6 4"/>`, '#ffb347'),
    
    shovel:s(`<path d="M12 56 L40 20" stroke="#6a4a2a" stroke-width="6" stroke-linecap="round"/><path d="M36 14 Q50 4 58 14 L48 30 Q40 30 36 14Z" fill="#9aa0ac" stroke="#2a2e36" stroke-width="2.5"/><path d="M4 50 Q20 40 30 52 Q40 44 60 52 V62 H4Z" fill="#eef4fa" stroke="#9ab0c8" stroke-width="2"/>`, '#d8e8ff'),
    wait:s(`<path d="M20 8 H44 M20 56 H44" stroke="#6a4a2a" stroke-width="5" stroke-linecap="round"/><path d="M22 10 Q22 26 32 32 Q22 38 22 54 H42 Q42 38 32 32 Q42 26 42 10Z" fill="#c8d8e8" fill-opacity=".4" stroke="#2a3a4a" stroke-width="3"/><path d="M26 50 Q32 42 38 50Z" fill="#e8c86a"/><path d="M29 22 h6" stroke="#e8c86a" stroke-width="4"/>`, '#d8e8ff'),
    
    
    water:s(`<path d="M22 14 Q14 30 16 46 Q20 58 32 58 Q44 58 48 46 Q50 30 42 14Z" fill="#a8743a" stroke="#2a1a0a" stroke-width="3"/><rect x="26" y="6" width="12" height="10" rx="3" fill="#6a4a2a" stroke="#2a1a0a" stroke-width="2"/>${drop(32, 38, 6, '#5ab8ff')}`, '#5ab8ff'),
    forage:s(`<path d="M10 30 H54 L48 56 H16Z" fill="#c8a060" stroke="#3a2a0a" stroke-width="3"/><path d="M14 38 H50 M16 46 H48" stroke="#8a6a3a" stroke-width="2"/><circle cx="24" cy="26" r="6" fill="#e04a3a" stroke="#3a0a0a" stroke-width="2"/><circle cx="36" cy="24" r="6" fill="#ffd23a" stroke="#5a3a0a" stroke-width="2"/><path d="M44 28 q4 -12 10 -10 q-2 10 -10 10z" fill="#4ac86a" stroke="#0e3a14" stroke-width="2"/>`, '#ffd23a'),
    
    
    
    escort:s(`<path d="M8 40 H44 V26 Q26 14 8 26Z" fill="#e8d8b0" stroke="#3a2a0a" stroke-width="3"/><circle cx="16" cy="44" r="6" fill="#5a3a1a" stroke="#1a0e04" stroke-width="2.5"/><circle cx="38" cy="44" r="6" fill="#5a3a1a" stroke="#1a0e04" stroke-width="2.5"/><path d="M44 36 L58 30 L58 46 Q52 56 46 52Z" fill="#5a8ad8" stroke="#0e2a5a" stroke-width="2.5"/>`, '#ffd25a'),
    
    
    
    
    copper:coin('#c87a3a', '#5a2a0a', 'I'), silver:coin('#d8dce4', '#4a4e58', 'II'), gold:coin('#ffd23a', '#7a4a0a', 'III'),
    
    
    candle:door(`<rect x="27" y="40" width="10" height="16" fill="#e8dcc0"/><path class="ev-flame" d="M32 40 q-5 -8 0 -16 q5 8 0 16z" fill="#ffb04a"/>`),
    glint:door(`<path d="M16 58 H48" stroke="#ffd23a" stroke-width="4"/><circle cx="32" cy="58" r="12" fill="#ffd23a" opacity=".4"/>`),
    scratch:door(`<path d="M22 28 l8 16 M28 26 l8 16 M34 26 l6 14" stroke="#c8ccd4" stroke-width="2.5"/>`),
    musicbox:door(`<rect x="22" y="44" width="20" height="12" fill="#8a4a6a" stroke="#1a0a10" stroke-width="2"/><path d="M28 30 v10 M28 30 l8 -4 v10" stroke="#ffe6a8" stroke-width="2.5" fill="none"/><circle cx="26" cy="40" r="2.5" fill="#ffe6a8"/><circle cx="34" cy="36" r="2.5" fill="#ffe6a8"/>`),
    
    /* Djinn-Wünsche */
    
    power:s(`<path d="M32 6 L44 30 H36 L40 58 L20 26 H30Z" fill="#ff8a3a" stroke="#3a1a0a" stroke-width="3"/>`, '#ff8a3a'),
    
    
    
    
    
    
    
    morewishes:s(`<path d="M14 50 Q10 30 24 26 Q20 14 32 10 Q44 14 40 26 Q54 30 50 50Z" fill="#7a4ad8" stroke="#1a0a3a" stroke-width="3"/><text x="32" y="42" text-anchor="middle" font-family="Cinzel,serif" font-weight="800" font-size="16" fill="#ffe6a8">+2</text>`, '#c86aff'),
    
  };
})();
