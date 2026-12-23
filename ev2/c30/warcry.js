/* === War Cry (17.12., Nutzer): War Cry ist ein Keyword des Barbaren (Skill, der alle Verbuendeten, ihn selbst oder alle Gegner trifft).
   Neue War Cries: Thunderous Bellow (C), Blood Howl (R), Call of the Clans (E), Roar That Shakes the Mountain (L);
   Payouts: Echoing Cleave (U, Angriff), Rising Chorus (R, selbst War Cry), Warlord's Rhythm (E, Power), Thousand-Throat Echo (L).
   Zaehler (Spielzustand, koop-sicher): h.wcTurn (War Cries dieser Runde), h.wcFight (dieser Kampf), h.wcList (diese Runde gespielte War Cries fuer das Echo).
   kx: wcAoe/wcAoeLo, wcBleed/wcBleed50/wcBleed25, wcStr/wcStr50, wcStun/wcLoCut, wcPer, wcChorus, wcEcho. Bilder mit der echten Berserker-Axt (AXS.axe). */
(() => {
const AXI = AXS.axe.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
// echte Berserker-Doppelaxt: Mitte der Klingen bei (x,y), Groesse h = Hoehe in Kartenpixeln, Drehung r
const AXE = (x, y, h, r = 0, op = 1, extra = '') => { const w = h * 100 / 150; return `<g transform="translate(${x} ${y}) rotate(${r})" opacity="${op}" ${extra}><svg x="${-w / 2}" y="${-h * 48 / 150}" width="${w}" height="${h}" viewBox="-50 -48 100 150" overflow="visible">${AXI}</svg></g>`; };
const K = '#0a0614';
const BG = (id, a, b) => `<defs><radialGradient id="${id}bg" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs><circle cx="27" cy="27" r="23" fill="url(#${id}bg)"/>`;
const ARC = (cx, cy, r, a0, a1, col, w, op = 1) => { const p = a => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)]; const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`; };
const RING = (cx, cy, rs, col, a0 = -50, a1 = 50) => rs.map((r, i) => ARC(cx, cy, r, a0, a1, K, 4.2, 1 - i * .18) + ARC(cx, cy, r, a0, a1, col, 2.2, 1 - i * .18)).join('');
const MOUTH = (cx, cy, s = 1, lip = '#7a2a1a') => `<g transform="translate(${cx} ${cy}) scale(${s})"><path d="M-9 -6 Q0 -12 9 -6 Q12 2 7 9 Q0 13 -7 9 Q-12 2 -9 -6Z" fill="${lip}" stroke="${K}" stroke-width="1.8"/><path d="M-6.5 -3.5 Q0 -8 6.5 -3.5 Q8.5 2 5 6.5 Q0 9 -5 6.5 Q-8.5 2 -6.5 -3.5Z" fill="#2a0404"/>
  <path d="M-5.5 -4.2 L-4.4 -0.8 L-3.2 -4.9 L-2 -1.2 L-0.6 -5.3 L0.6 -1.2 L2 -5.3 L3.2 -1.2 L4.4 -4.9 L5.5 -1.2 L6 -3.8" fill="#f4efe6" stroke="${K}" stroke-width=".7" stroke-linejoin="round"/><path d="M-4.5 6 L-3.6 3.2 L-2.4 6.4 L-1.2 3.4 L0 6.6 L1.2 3.4 L2.4 6.4 L3.6 3.2 L4.5 6" fill="#f4efe6" stroke="${K}" stroke-width=".7" stroke-linejoin="round"/><ellipse cx="0" cy="3" rx="3" ry="1.6" fill="#b0303a" opacity=".85"/></g>`;
const DROP = (x, y, s = 1, c = '#d81e2a') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -5 Q4 0 4 2.6 A4 4 0 0 1 -4 2.6 Q-4 0 0 -5Z" fill="${c}" stroke="${K}" stroke-width="1.1"/><path transform="translate(${x} ${y}) scale(${s})" d="M-1.8 2 A2 2 0 0 0 0 4.2" fill="none" stroke="#ffb0b0" stroke-width=".8"/>`;
const ROCK = (x, y, s = 1, r = 0) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M-3 -2 L1 -3.5 L3.5 -0.5 L2 3 L-2.5 2.5Z" fill="#8a7a6a" stroke="${K}" stroke-width="1"/><path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M-2 -1.5 L1 -2.5" stroke="#c8b8a6" stroke-width=".8"/>`;
const SPARK = (x, y, s = 1, c = '#fff4c8') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -3 Q.5 -.5 3 0 Q.5 .5 0 3 Q-.5 .5 -3 0 Q-.5 -.5 0 -3Z" fill="${c}" stroke="${K}" stroke-width=".6"/>`;
window.WC_ART = {
 // Common: Schockwelle auf alle Gegner – Bruellender Mund, Druckwellen, Steinbrocken fliegen
 wc_bellow: BG('wcb', '#6a2a12', '#2a0c06') + RING(14, 30, [12, 18, 24], '#ffcf6a', -48, 48) + MOUTH(14, 30, 1.05) + ROCK(39, 14, 1.1, 20) + ROCK(44, 30, 1.3, -10) + ROCK(38, 44, .9, 40) + SPARK(33, 22, .8) + SPARK(31, 38, .6),
 // Uncommon: selbst – Axt im Boden, Fellschild davor, rote Taunt-Wellen
 wc_defiant: BG('wcd', '#40281a', '#160a06') + `<path d="M6 45 Q27 40 48 45" fill="none" stroke="${K}" stroke-width="3.4"/><path d="M6 45 Q27 40 48 45" fill="none" stroke="#6a4a2a" stroke-width="1.6"/>` + RING(27, 24, [17, 22], '#ffcf6a', -155, -25) + AXE(32, 19, 36, 12) + [...Array(10)].map((_, i) => { const t = (i / 10) * Math.PI * 2, x = 20 + 11 * Math.cos(t), y = 31 + 11 * Math.sin(t), X = 20 + 16 * Math.cos(t), Y = 31 + 16 * Math.sin(t), nx = -Math.sin(t) * 2.2, ny = Math.cos(t) * 2.2; return `<path d="M${(x + nx).toFixed(1)} ${(y + ny).toFixed(1)} L${X.toFixed(1)} ${Y.toFixed(1)} L${(x - nx).toFixed(1)} ${(y - ny).toFixed(1)}Z" fill="#d8b04a" stroke="${K}" stroke-width="1.1" stroke-linejoin="round"/>`; }).join('')
   + `<g transform="translate(20 31)"><circle r="11" fill="#6a3a1a" stroke="${K}" stroke-width="2"/><circle r="8.4" fill="#9a5a2a" stroke="${K}" stroke-width="1.2"/><path d="M-8 -3 Q0 -6 8 -3 M-8 3 Q0 6 8 3" fill="none" stroke="#5a2a10" stroke-width="1.2"/><circle r="3.2" fill="#c8ccd2" stroke="${K}" stroke-width="1.3"/><circle cx="-1" cy="-1" r="1" fill="#fff"/>${[0, 60, 120, 180, 240, 300].map(a => `<circle cx="${(9.6 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(9.6 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="1" fill="#d8dce2" stroke="${K}" stroke-width=".5"/>`).join('')}</g>`,
 // Rare: alle Gegner – Blutmond, heulende Welle, Blutregen
 wc_howl: BG('wch', '#4a0a12', '#14040a') + `<defs><radialGradient id="wchm" cx=".4" cy=".35"><stop offset="0" stop-color="#ff7a6a"/><stop offset="1" stop-color="#9a0a1a"/></radialGradient></defs><circle cx="27" cy="18" r="10" fill="url(#wchm)" stroke="${K}" stroke-width="1.8"/><circle cx="23" cy="15" r="2" fill="#7a0a14" opacity=".6"/><circle cx="30" cy="21" r="1.5" fill="#7a0a14" opacity=".6"/>`
   + RING(27, 18, [14, 19], '#ff6a6a', 20, 160) + DROP(12, 32, 1.1) + DROP(20, 40, 1.3) + DROP(30, 37, 1) + DROP(38, 43, 1.2) + DROP(44, 33, .9) + `<path d="M8 47 Q27 41 46 47" fill="none" stroke="#9a0a14" stroke-width="2.2" opacity=".7"/>`,
 // Epic: alle Verbuendeten – Kriegshorn mit Clan-Bannern, goldene Klangwellen
 wc_clans: BG('wcc', '#4a3410', '#1a1006') + [[11, '#b0242a'], [43, '#2a5ab0']].map(([x, c]) => `<rect x="${x - 1.5}" y="7" width="3" height="32" rx="1" fill="#6a4020" stroke="${K}" stroke-width="1.3"/><path d="M${x + (x < 27 ? 1.5 : -1.5)} 9 h${x < 27 ? 10 : -10} l${x < 27 ? -3 : 3} 4.5 l${x < 27 ? 3 : -3} 4.5 h${x < 27 ? -10 : 10}Z" fill="${c}" stroke="${K}" stroke-width="1.3"/><circle cx="${x + (x < 27 ? 5.5 : -5.5)}" cy="13.5" r="1.6" fill="#ffcf3a" stroke="${K}" stroke-width=".6"/>`).join('')
   + `<defs><linearGradient id="wcch" x1="0" x2="1"><stop offset="0" stop-color="#f6e2b0"/><stop offset="1" stop-color="#b08a4a"/></linearGradient></defs><path d="M14 40 Q24 47 36 36 Q40 31 41 25 L46 27 Q45 35 40 40 Q27 52 12 43Z" fill="url(#wcch)" stroke="${K}" stroke-width="1.8"/><path d="M41 25 Q44 22 47 24 L46 27Z" fill="#8a6a3a" stroke="${K}" stroke-width="1.3"/><path d="M18 43 l1.2-3 M23 44 l1-3.2 M28 43 l.8-3.3 M33 40 l.6-3.2" stroke="#7a5a2a" stroke-width="1.4"/><rect x="11" y="40" width="4" height="5" rx="1" fill="#c8ccd2" stroke="${K}" stroke-width="1" transform="rotate(30 13 42)"/>`
   + RING(44, 23, [6, 10], '#ffd66a', -110, -10) + SPARK(27, 24, .9) + SPARK(33, 17, .7),
 // Legendary: alle Gegner – Berg bricht, Druckwellen, Steinschlag
 wc_mountain: BG('wcm', '#2a2a48', '#0c0a18') + `<defs><linearGradient id="wcmm" y2="1" x2="0"><stop offset="0" stop-color="#9a9ab8"/><stop offset="1" stop-color="#4a4a62"/></linearGradient></defs><path d="M5 46 L19 17 L25 25 L33 11 L49 46Z" fill="url(#wcmm)" stroke="${K}" stroke-width="2" stroke-linejoin="round"/><path d="M19 17 L15.5 25 L20 23.5 L22.5 26 Z M33 11 L29.5 19 L34 18 L37 21Z" fill="#f2f4ff" stroke="${K}" stroke-width="1.1" stroke-linejoin="round"/>`
   + `<path d="M32 13 L29 23 L34 28 L27 35 L31 46" fill="none" stroke="${K}" stroke-width="4.4" stroke-linejoin="round"/><path d="M32 13 L29 23 L34 28 L27 35 L31 46" fill="none" stroke="#ffcf3a" stroke-width="2.4" stroke-linejoin="round"/><path d="M32 13 L29 23 L34 28 L27 35 L31 46" fill="none" stroke="#fff" stroke-width=".8"/>`
   + RING(27, 30, [21, 25], '#ffcf6a', 200, 250) + RING(27, 30, [21, 25], '#ffcf6a', -70, -20) + ROCK(10, 12, 1, 10) + ROCK(44, 9, 1.2, -20) + ROCK(48, 20, .8, 30) + SPARK(24, 34, .7),
 // Payout Uncommon: Angriff – echte Axt mit zwei Echo-Abbildern und Hiebspur
 wc_echocleave: BG('wce', '#5a1a0e', '#1e0806') + ARC(27, 30, 18, 200, 330, '#ffb04a', 4, .5) + ARC(27, 30, 18, 200, 330, '#fff1c8', 1.4) + AXE(24, 22, 34, -30, .22) + AXE(28, 22, 34, -10, .42) + AXE(32, 22, 36, 12) + SPARK(12, 20, .8) + SPARK(43, 40, .7),
 // Payout Rare (War Cry): andere Helden heilen – drei Klangwellen steigen zu drei gruenen Herzen auf
 wc_chorus: BG('wcr', '#14402a', '#06160e') + MOUTH(27, 36, .85) + RING(27, 36, [10, 15, 19], '#7dffa0', -150, -30)
   + [[12, 15], [27, 8], [42, 15]].map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0 4.5 C-6 0 -5.5 -5 -2.6 -5 C-1.2 -5 -.4 -4.2 0 -3 C.4 -4.2 1.2 -5 2.6 -5 C5.5 -5 6 0 0 4.5Z" fill="#4ae07a" stroke="${K}" stroke-width="1.3"/><path transform="translate(${x} ${y})" d="M-3 -3 Q-4 -1 -2.5 1" fill="none" stroke="#d8ffe4" stroke-width=".9"/>`).join(''),
 // Payout Epic (Power): Kriegstrommel, Schlaegel, Karte fliegt heraus
 wc_rhythm: BG('wcy', '#4a2a10', '#180a04') + `<defs><linearGradient id="wcyd" x2="1"><stop offset="0" stop-color="#6a1a10"/><stop offset=".5" stop-color="#a8301c"/><stop offset="1" stop-color="#5a1408"/></linearGradient></defs><path d="M11 27 V39 Q27 47 43 39 V27" fill="url(#wcyd)" stroke="${K}" stroke-width="1.8"/><path d="M14 30 L20 41 M20 30 L26 43 M27 31 L33 43 M33 30 L39 41" stroke="#e8c06a" stroke-width="1.4"/><path d="M11 34 Q27 41 43 34" fill="none" stroke="#3a0a04" stroke-width="1.4"/>
   <ellipse cx="27" cy="27" rx="16" ry="5.5" fill="#efdcae" stroke="${K}" stroke-width="1.8"/><ellipse cx="27" cy="27" rx="12" ry="3.6" fill="none" stroke="#c8a86a" stroke-width=".9"/>` + RING(27, 27, [9, 13], '#ffcf6a', 190, 350)
   + `<path d="M13 9 L22 24" stroke="${K}" stroke-width="4.2" stroke-linecap="round"/><path d="M13 9 L22 24" stroke="#8a5228" stroke-width="2.4" stroke-linecap="round"/><circle cx="12.5" cy="8" r="3.2" fill="#efdcae" stroke="${K}" stroke-width="1.3"/><path d="M42 9 L33 24" stroke="${K}" stroke-width="4.2" stroke-linecap="round"/><path d="M42 9 L33 24" stroke="#8a5228" stroke-width="2.4" stroke-linecap="round"/><circle cx="42.5" cy="8" r="3.2" fill="#efdcae" stroke="${K}" stroke-width="1.3"/>`
   + `<g transform="translate(27 10) rotate(-8)"><rect x="-4" y="-6" width="8" height="11" rx="1.2" fill="#3a2a5a" stroke="${K}" stroke-width="1.2"/><rect x="-2.6" y="-4.5" width="5.2" height="4" rx=".6" fill="#ffcf6a"/></g>`,
 // Payout Legendary: Echo – Spirale aus bruellenden Muendern
 wc_thousand: BG('wct', '#3a0e2e', '#10040e') + `<circle cx="27" cy="27" r="20" fill="none" stroke="#ffcf6a" stroke-width="1.2" opacity=".3"/><circle cx="27" cy="27" r="15" fill="none" stroke="#ffcf6a" stroke-width="1.4" opacity=".5"/>`
   + [[13, 15, .42], [41, 14, .45], [45, 32, .48], [34, 45, .5], [15, 42, .52], [8, 28, .46]].map(([x, y, s], i) => `<g opacity="${.5 + i * .08}">${MOUTH(x, y, s)}</g>`).join('') + RING(27, 27, [11], '#ffcf6a', -40, 40) + RING(27, 27, [11], '#ffcf6a', 140, 220) + MOUTH(27, 27, .95, '#8a2a3a'),
};
})();

krAdd({
  wc_bellow:    {name:'Thunderous Bellow', rarity:'common', cost:1, type:'skill', kx:{warcry:1, wcAoe:4, wcAoeLo:7}, up:{kx:{wcAoe:2, wcAoeLo:3}}, upText:'6 damage, or 10'},
  wc_echocleave:{name:'Echoing Cleave', rarity:'uncommon', cost:1, type:'attack', atk:'front', dmg:7, kx:{wcPer:5}, up:{dmg:2, kx:{wcPer:1}}, upText:'9 damage, +6 per War Cry'},
  wc_howl:      {name:'Blood Howl', rarity:'rare', cost:1, type:'skill', selfDmg:4, kx:{warcry:1, wcBleed:4, wcBleed50:6, wcBleed25:10}, up:{kx:{wcBleed:1, wcBleed50:2, wcBleed25:2}}, upText:'Bleed 5, 8 or 12'},
  wc_chorus:    {name:'Rising Chorus', rarity:'rare', cost:1, type:'skill', kx:{warcry:1, wcChorus:2}, up:{kx:{wcChorus:1}}, upText:'Heal 3 per War Cry'},
  wc_clans:     {name:'Call of the Clans', rarity:'epic', cost:3, type:'skill', exhaust:true, kx:{warcry:1, wcStr:1, wcStr50:2}, up:{cost:-1}, upText:'Costs 2'},
  wc_rhythm:    {name:"Warlord's Rhythm", rarity:'epic', cost:2, type:'buff', buff:{key:'wcRhythm', n:1}, buffText:'Whenever you play a War Cry, draw 1 card.', up:{cost:-1}, upText:'Costs 1'},
  wc_mountain:  {name:'Roar That Shakes the Mountain', rarity:'legendary', cost:5, type:'skill', exhaust:true, kx:{warcry:1, wcStun:1, wcLoCut:2}, up:{kx:{wcLoCut:1}}, upText:'Below 25% HP: costs 3 less'},
  wc_thousand:  {name:'Thousand-Throat Echo', rarity:'legendary', cost:2, type:'skill', exhaust:true, kx:{wcEcho:1}, up:{cost:-1}, upText:'Costs 1'},
}, 'barbarian');
for(const k of ['wc_bellow', 'wc_echocleave', 'wc_howl', 'wc_chorus', 'wc_clans', 'wc_rhythm', 'wc_mountain', 'wc_thousand']){ CARD_ART[k] = WC_ART[k]; SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${WC_ART[k]}</svg>`; }
GEM_FLEX.dmg.fields.push('wcAoe', 'wcAoeLo');
/* Gems: Bleed-Werte von Blood Howl zaehlen als Debuff/DoT (Malice, Equilibrium, Opener, Blood Pact, Gamble), Rising Chorus als Heilwert (pro War Cry) */
GM4_D.kx.push('wcBleed', 'wcBleed50', 'wcBleed25'); GM3_F.bleed.kx.push('wcBleed', 'wcBleed50', 'wcBleed25');
GMV_NAMES.heal.push('wcChorus'); GMV_PER.add('wcChorus'); GMV_NAMES.dmg.push('wcPer'); GMV_PER.add('wcPer');
FOIL_FIELDS.kx.push('wcAoe', 'wcAoeLo', 'wcBleed', 'wcBleed50', 'wcBleed25', 'wcChorus');   // Foil: Werte +50 % (Clans/Mountain/Echo: 1 Energie billiger)                          // Value-Edelstein: beide Schadenswerte von Thunderous Bellow
/* Status Warlord's Rhythm */
SVG.wcRhythmIcon = `<svg width="22" height="22" viewBox="0 0 40 40"><ellipse cx="20" cy="17" rx="13" ry="4.5" fill="#efdcae" stroke="#0a0614" stroke-width="2"/><path d="M7 17 V28 Q20 35 33 28 V17" fill="#a8301c" stroke="#0a0614" stroke-width="2"/><path d="M10 21 L15 30 M16 21 L21 32 M22 22 L27 32 M28 21 L31 28" stroke="#e8c06a" stroke-width="1.6"/><path d="M9 4 L17 15 M31 4 L23 15" stroke="#0a0614" stroke-width="4" stroke-linecap="round"/><path d="M9 4 L17 15 M31 4 L23 15" stroke="#8a5228" stroke-width="2.2" stroke-linecap="round"/></svg>`;
Object.assign(STATUS, {wcRhythm:{icon:'wcRhythmIcon', tip:n => `Warlord's Rhythm (buff): whenever you play a War Cry, draw ${n} card${n > 1 ? 's' : ''}.`}});
Object.assign(STATUS_LABEL, {wcRhythm:"Warlord's Rhythm"});
GLOSS_STATUS.push(['wcRhythmIcon', "Warlord's Rhythm (Buff)", 'Until the end of the fight: whenever you play a War Cry, draw 1 card.']);
{ const g = GLOSS_STATUS.find(x => x[1] === 'War Cry'); if(g) g[2] = 'A battle shout of the Barbarian: a Skill that affects ALL heroes, himself or ALL enemies. Some cards count the War Cries you played this turn or this fight.'; }
/* Zaehler */
{ const _fs = krFightStart; krFightStart = function(h){ const r = _fs.apply(this, arguments); h.wcTurn = 0; h.wcFight = 0; h.wcList = []; return r; }; }
{ const _ts = krTurnStart; krTurnStart = function(h){ const r = _ts.apply(this, arguments); h.wcTurn = 0; h.wcList = []; return r; }; }
/* Kosten: Mountain unter 25 % HP billiger; Echo-Wiederholungen kostenlos und ohne HP-Kosten */
{ const _st = stats; stats = function(c){ const s = _st.apply(this, arguments);
    try { if(c && c.key === 'sf_gift_bb_def' && !c._wcRe) s.cost = 1;           /* Bloodforged Resolve kostet 1 (Ausnahme unter den Gifts) */
      if(c && c._wcRe){ s.cost = 0; s.selfDmg = 0; }
      if(s && s.kx && s.kx.wcAoe && s.carry && s.carry.bleed){ s.kx = {...s.kx, bleed:(s.kx.bleed || 0) + s.carry.bleed}; const cr = {...s.carry}; delete cr.bleed; s.carry = Object.keys(cr).length ? cr : null; }
      { const x = s && s.kx; if(x && x.bleed && (x.wcBleed || x.wcAoe)){ const k = {...x}; if(k.wcBleed){ for(const f of ['wcBleed', 'wcBleed50', 'wcBleed25']) if(k[f]) k[f] += k.bleed; } else k.wcAoeBleed = k.bleed; delete k.bleed; s.kx = k; } }   /* Bleed-Edelstein: auf alle Ziele des War Cry */
      const x = s && s.kx; if(x && x.wcLoCut){ const o = typeof heroOfCard === 'function' ? heroOfCard(c) : null; if(o && o.spec === 'barbarian' && krLo(o, 25)) s.cost = Math.max(0, s.cost - x.wcLoCut); } } catch(e){}
    return s; }; }
/* Echoing Cleave: +X pro War Cry dieser Runde (flach, vor Prozenten und Crit) */
{ const _kp = krPre; krPre = function(h, c, s, d){ const K = _kp.apply(this, arguments); try { const x = s.kx || {}; if(K && K.dmgc && x.wcPer) K.dmg += x.wcPer * (h.wcTurn || 0); } catch(e){} return K; }; }
function wcStun(e){ if(e.dead || e.mindCD || e.ccImmune || e.frozen){ if(!e.dead && e.ccImmune && !PREVIEW) floatText(e, 'CC immune', 'status-f'); return; } e.mindStun = true; if(!PREVIEW){ floatText(e, 'Stunned!', 'status-f'); updateUnit(e); } }
{ const _kpo = krPost; krPost = async function(h, c, s, d, K){
    const x = s.kx || {};
    if(x.warcry){ h.wcTurn = (h.wcTurn || 0) + 1; h.wcFight = (h.wcFight || 0) + 1; if(!c._wcRe) (h.wcList = h.wcList || []).push({key:c.key, upgraded:!!c.upgraded, foil:!!c.foil, gems:(c.gems || []).map(g => ({...g}))}); }
    if(x.wcAoe && !h.dead){   // Flaechenschaden zaehlt als Schadenskarte: Passiv, „next“-Boni, Rage, %, Crit und Lifesteal wirken (21.12.)
      const pa0 = S.actor; S.actor = h;
      try { const n0 = krLo(h, 50) && x.wcAoeLo ? x.wcAoeLo : x.wcAoe;
        for(const e of alive().slice()){ const n = K && K.dmgc ? krHit(h, s, e, K, n0) : n0, hp0 = e.hp; dealDamage(e, n); if(K) krOnHit(h, s, e, K, hp0 - e.hp); if(e.hp <= 0) killEnemy(e); else if(x.wcAoeBleed) applyStatus(e, 'bleed', x.wcAoeBleed); } } finally { S.actor = pa0; }
    }
    await _kpo.apply(this, arguments);
    if(h.dead) return;
    const pa = S.actor; S.actor = h;
    try {
      if(x.wcBleed){ const n = krLo(h, 25) && x.wcBleed25 ? x.wcBleed25 : krLo(h, 50) && x.wcBleed50 ? x.wcBleed50 : x.wcBleed; for(const e of alive()) applyStatus(e, 'bleed', n); }
      if(x.wcStr){ const n = krLo(h, 50) && x.wcStr50 ? x.wcStr50 : x.wcStr; for(const u of living()) applyStatus(u, 'strength', n); }
      if(x.wcStun) for(const e of alive()) wcStun(e);
      if(x.wcChorus){ const n = x.wcChorus * (h.wcFight || 0); if(n > 0) for(const u of living()) if(u !== h) heal(u, n); }
      if(x.warcry && h.status.wcRhythm) drawCards(h, h.status.wcRhythm);
    } finally { S.actor = pa; }
    if(x.wcEcho){
      const L = (h.wcList || []).slice();
      for(const w of L){ if(h.dead || !CARDS[w.key]) break;
        const cc = {...newCard(w.key), upgraded:w.upgraded, foil:w.foil, gems:w.gems.map(g => ({...g})), tmp:true, _wcRe:true};
        h.hand.push(cc); await sleep(PREVIEW || FASTFWD ? 0 : 260);
        const ix = h.hand.indexOf(cc); if(ix >= 0) await playCard(h, ix, null);
        for(const p of [h.hand, h.discard, h.draw, h.vanished]) if(p){ const i = p.indexOf(cc); if(i >= 0) p.splice(i, 1); }
      }
      if(!PREVIEW) refreshUI();
    }
    if(!PREVIEW) updateUnit(h);
  }; }
/* Kartentext */
{ const _kd = krDescPost; krDescPost = function(c, s, d, L){
    const r = _kd.apply(this, arguments);
    try { const x = s.kx || {}, b = k => (d.kx || {})[k] || 0, v = k => `<b${(x[k] || 0) > b(k) ? ' class="up"' : ''}>${x[k]}</b>`, live = CND_CTX && CND_CTX.live && CND_CTX.h;
      if(x.wcAoe){ L.push(`Deal ${v('wcAoe')} damage to ALL enemies.`); if(x.wcAoeLo) L.push(cnd(krCnd(50), `Below 50% HP: ${v('wcAoeLo')} instead.`)); }
      if(x.wcAoeBleed) L.push(`Apply <b class="up">${x.wcAoeBleed}</b> Bleed to every enemy hit.`);
      if(x.wcBleed){ L.push(`Apply ${v('wcBleed')} Bleed to ALL enemies.`); if(x.wcBleed50) L.push(cnd(krCnd(50) && !krCnd(25), `Below 50% HP: ${v('wcBleed50')} instead.`)); if(x.wcBleed25) L.push(cnd(krCnd(25), `Below 25% HP: ${v('wcBleed25')} instead.`)); }
      if(x.wcStr){ L.push(`ALL heroes gain ${v('wcStr')} Strength.`); if(x.wcStr50) L.push(cnd(krCnd(50), `Below 50% HP: ${v('wcStr50')} instead.`)); }
      if(x.wcStun){ L.push('ALL enemies lose their next action.'); if(x.wcLoCut) L.push(cnd(krCnd(25), `Below 25% HP: costs ${v('wcLoCut')} less.`)); }
      if(x.wcPer) L.push(cnd(!!(live && live.wcTurn > 0), `+${v('wcPer')} damage for each War Cry you played this turn.`));
      if(x.wcChorus) L.push(`ALL other heroes heal ${v('wcChorus')} HP for each War Cry you played this fight.`);
      if(x.wcEcho) L.push('Play every War Cry you played this turn again, without its HP cost.');
    } catch(e){}
    return r; }; }
{ const _kk = krKeywords; krKeywords = function(c, s, d, add){ const r = _kk.apply(this, arguments);
    try { const x = s.kx || {}; if(x.wcPer || x.wcEcho || (s.buff && s.buff.key === 'wcRhythm')) add('War Cry'); if(x.wcBleed) add('Bleed'); if(x.wcAoeLo || x.wcBleed50 || x.wcStr50 || x.wcLoCut) add('Bloodied'); } catch(e){} return r; }; }

{ const _cs = canSocket; canSocket = function(c, g){ const r = _cs.apply(this, arguments); try { if(r && c && g && !g.rune && g.type === 'bleedgem' && c.key === 'wc_howl') return ''; } catch(e){} return r; }; }

/* === 17.12. (2): Rally the Warband (War Cry) + Ersatz doppelter Barbaren-Karten durch Bleed-Synergien ===
   Blood Rush -> Open Veins, Executioner's Axe -> Sanguine Cleave, Unstoppable -> Blood Tide. Die alten Karten bleiben fuer bestehende Decks spielbar, kommen aber nicht mehr vor (noPool/token). */
(() => {
const AXI = AXS.axe.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
// echte Berserker-Doppelaxt: Mitte der Klingen bei (x,y), Groesse h = Hoehe in Kartenpixeln, Drehung r
const AXE = (x, y, h, r = 0, op = 1, extra = '') => { const w = h * 100 / 150; return `<g transform="translate(${x} ${y}) rotate(${r})" opacity="${op}" ${extra}><svg x="${-w / 2}" y="${-h * 48 / 150}" width="${w}" height="${h}" viewBox="-50 -48 100 150" overflow="visible">${AXI}</svg></g>`; };
const K = '#0a0614';
const BG = (id, a, b) => `<defs><radialGradient id="${id}bg" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs><circle cx="27" cy="27" r="23" fill="url(#${id}bg)"/>`;
const ARC = (cx, cy, r, a0, a1, col, w, op = 1) => { const p = a => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)]; const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`; };
const RING = (cx, cy, rs, col, a0 = -50, a1 = 50) => rs.map((r, i) => ARC(cx, cy, r, a0, a1, K, 4.2, 1 - i * .18) + ARC(cx, cy, r, a0, a1, col, 2.2, 1 - i * .18)).join('');
const MOUTH = (cx, cy, s = 1, lip = '#7a2a1a') => `<g transform="translate(${cx} ${cy}) scale(${s})"><path d="M-9 -6 Q0 -12 9 -6 Q12 2 7 9 Q0 13 -7 9 Q-12 2 -9 -6Z" fill="${lip}" stroke="${K}" stroke-width="1.8"/><path d="M-6.5 -3.5 Q0 -8 6.5 -3.5 Q8.5 2 5 6.5 Q0 9 -5 6.5 Q-8.5 2 -6.5 -3.5Z" fill="#2a0404"/>
  <path d="M-5.5 -4.2 L-4.4 -0.8 L-3.2 -4.9 L-2 -1.2 L-0.6 -5.3 L0.6 -1.2 L2 -5.3 L3.2 -1.2 L4.4 -4.9 L5.5 -1.2 L6 -3.8" fill="#f4efe6" stroke="${K}" stroke-width=".7" stroke-linejoin="round"/><path d="M-4.5 6 L-3.6 3.2 L-2.4 6.4 L-1.2 3.4 L0 6.6 L1.2 3.4 L2.4 6.4 L3.6 3.2 L4.5 6" fill="#f4efe6" stroke="${K}" stroke-width=".7" stroke-linejoin="round"/><ellipse cx="0" cy="3" rx="3" ry="1.6" fill="#b0303a" opacity=".85"/></g>`;
const DROP = (x, y, s = 1, c = '#d81e2a') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -5 Q4 0 4 2.6 A4 4 0 0 1 -4 2.6 Q-4 0 0 -5Z" fill="${c}" stroke="${K}" stroke-width="1.1"/><path transform="translate(${x} ${y}) scale(${s})" d="M-1.8 2 A2 2 0 0 0 0 4.2" fill="none" stroke="#ffb0b0" stroke-width=".8"/>`;
const ROCK = (x, y, s = 1, r = 0) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M-3 -2 L1 -3.5 L3.5 -0.5 L2 3 L-2.5 2.5Z" fill="#8a7a6a" stroke="${K}" stroke-width="1"/><path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M-2 -1.5 L1 -2.5" stroke="#c8b8a6" stroke-width=".8"/>`;
const SPARK = (x, y, s = 1, c = '#fff4c8') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -3 Q.5 -.5 3 0 Q.5 .5 0 3 Q-.5 .5 -3 0 Q-.5 -.5 0 -3Z" fill="${c}" stroke="${K}" stroke-width=".6"/>`;
window.WC_ART2 = {
 wc_rally: BG('wcl', '#3a2a12', '#140c06') + `<g transform="translate(27 30)">${[-1, 0, 1].map(i => `<g transform="rotate(${i * 12 - 8}) translate(${i * 7} -14)"><rect x="-4.6" y="-6.5" width="9.2" height="12.5" rx="1.4" fill="#2a2244" stroke="${K}" stroke-width="1.3"/><rect x="-3.2" y="-5" width="6.4" height="5.2" rx=".8" fill="${['#e8b84a', '#e0453c', '#3e8ee8'][i + 1]}"/><path d="M-3 2.5 H3 M-3 4 H1.5" stroke="#cbbde8" stroke-width=".8"/></g>`).join('')}</g>` + AXE(13, 31, 30, -24) + AXE(41, 31, 30, 24) + RING(27, 30, [18], '#ffcf6a', 200, 340) + SPARK(27, 8, .8) + SPARK(16, 13, .6) + SPARK(38, 13, .6),
 rd_veins: BG('rdv', '#3a0a10', '#12040a') + `<path d="M6 40 Q14 34 20 36 L22 40 Q14 42 6 46Z" fill="#c8846a" stroke="${K}" stroke-width="1.4"/><path d="M14 38 L18 37" stroke="#7a0a14" stroke-width="1.6"/>`
   + `<path d="M17 37 Q24 22 38 20" fill="none" stroke="${K}" stroke-width="4.6" stroke-linecap="round"/><path d="M17 37 Q24 22 38 20" fill="none" stroke="#d81e2a" stroke-width="2.8" stroke-linecap="round"/><path d="M19 33 Q24 24 33 21" fill="none" stroke="#ff8a8a" stroke-width=".9"/>`
   + `<g transform="translate(40 19)"><circle r="8" fill="#5a1a2a" stroke="${K}" stroke-width="1.6"/><circle r="5" fill="none" stroke="#ff5a5a" stroke-width="1.3"/><path d="M-9 0 H-5 M5 0 H9 M0 -9 V-5 M0 5 V9" stroke="#ff5a5a" stroke-width="1.3"/></g>` + DROP(30, 33, 1) + DROP(36, 38, .8) + DROP(26, 42, .9),
 rd_sanguine: BG('rds', '#4a0a0e', '#14040a') + `<defs><radialGradient id="rdsg"><stop offset="0" stop-color="#ff3a2a" stop-opacity=".7"/><stop offset="1" stop-color="#ff3a2a" stop-opacity="0"/></radialGradient></defs><circle cx="27" cy="21" r="15" fill="url(#rdsg)"/>` + ARC(27, 30, 19, 195, 335, '#ff5a3a', 3.6, .6) + AXE(27, 21, 38, 0, 1, 'style="filter:drop-shadow(0 0 1.5px #ff2a1a)"') + DROP(11, 36, 1.1) + DROP(43, 36, 1.1) + `<path d="M13 41 Q27 47 41 41" fill="none" stroke="#9a0a14" stroke-width="1.6" stroke-dasharray="2 2"/>`,
 rd_tide: BG('rdt', '#3a0814', '#10030a') + `<circle cx="38" cy="15" r="6.5" fill="#e04a4a" stroke="${K}" stroke-width="1.5"/><circle cx="36" cy="13" r="1.4" fill="#9a1a24"/>`
   + `<path d="M5 40 Q12 26 21 30 Q15 32 17 37 Q22 24 33 28 Q42 31 49 26 L49 46 L5 46Z" fill="#a8101e" stroke="${K}" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 38 Q13 30 19 31 M20 35 Q25 28 32 30" fill="none" stroke="#ff7a7a" stroke-width="1.2"/><path d="M5 44 Q27 38 49 43" fill="none" stroke="#5a0610" stroke-width="2"/>`
   + DROP(14, 22, .9) + DROP(24, 16, .7) + DROP(30, 22, .8),
};
})();

krAdd({
  wc_rally:      {name:'Rally the Warband', rarity:'uncommon', cost:2, type:'skill', kx:{warcry:1, wcDraw:1, wcDraw50:2}, up:{cost:-1}, upText:'Costs 1'},
  bb_openveins:  {name:'Open Veins', rarity:'common', cost:1, type:'skill', ax:{needT:1}, kx:{veins:1, veinsE:5}, up:{kx:{veinsE:-2}}, upText:'Energy from 3 Bleed'},
  bb_sanguine:   {name:'Sanguine Cleave', rarity:'rare', cost:2, type:'attack', atk:'front', dmg:10, kx:{sangPer:2}, up:{dmg:4, kx:{sangPer:1}}, upText:'14 damage, +3 per Bleed'},
  bb_bloodtide:  {name:'Blood Tide', rarity:'rare', cost:2, type:'buff', buff:{key:'bTide', n:1}, buffText:'At the start of your turn, apply Bleed equal to your Bleed to ALL enemies.', up:{cost:-1}, upText:'Costs 1'},
}, 'barbarian');
{ const M = {wc_rally:'wc_rally', bb_openveins:'rd_veins', bb_sanguine:'rd_sanguine', bb_bloodtide:'rd_tide'};
  for(const k in M){ CARD_ART[k] = WC_ART2[M[k]]; SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${WC_ART2[M[k]]}</svg>`; } }
for(const k of ['bloodrush', 'execaxe', 'bunstoppable']) if(CARDS[k]) Object.assign(CARDS[k], {noPool:true, token:true});   // ersetzt, nur noch in alten Decks
{ const b = SPECS.knight.find(x => x.id === 'barbarian'); if(b && b.starter){ const i = b.starter.indexOf('bloodrush'); if(i >= 0) b.starter[i] = 'bloodletting'; } }
FOIL_FIELDS.kx.push('wcDraw', 'wcDraw50', 'sangPer');
GMV_BUFF_NO.push('bTide', 'wcRhythm'); try { GM4_BUFF_NO.add('bTide'); GM4_BUFF_NO.add('wcRhythm'); GMV_C = null; } catch(e){}   /* Stufen-artige Powers: Opener/Gamble/Bolster runden 1 nicht auf 2 hoch */
GMV_NAMES.draw.push('wcDraw', 'wcDraw50'); GMV_NAMES.dmg.push('sangPer'); GMV_PER.add('sangPer');
SVG.bTideIcon = `<svg width="22" height="22" viewBox="0 0 40 40"><circle cx="28" cy="11" r="6" fill="#e04a4a" stroke="#0a0614" stroke-width="2"/><path d="M3 30 Q9 18 17 22 Q12 24 14 28 Q18 17 27 20 Q34 23 38 19 L38 36 L3 36Z" fill="#a8101e" stroke="#0a0614" stroke-width="2" stroke-linejoin="round"/><path d="M6 29 Q10 23 15 24" fill="none" stroke="#ff7a7a" stroke-width="1.4"/></svg>`;
Object.assign(STATUS, {bTide:{icon:'bTideIcon', tip:(n, u) => `Blood Tide (buff): at the start of your turn, apply Bleed equal to your Bleed${n > 1 ? ` ×${n}` : ''}${u && u.bTidePct ? ` (+${u.bTidePct}%)` : ''} to ALL enemies.`}});
Object.assign(STATUS_LABEL, {bTide:'Blood Tide'});
GLOSS_STATUS.push(['bTideIcon', 'Blood Tide (Buff)', 'Until the end of the fight: at the start of your turn, apply Bleed equal to your Bleed to ALL enemies.']);
/* Malice/Equilibrium auf Open Veins und Blood Tide: verschobenes bzw. uebertragenes Bleed +% (aufgerundet) */
const wcMalPct = c => ((c && c.gems) || []).reduce((a, g) => a + (g && !g.rune && GM4_TIERS[g.type] && g.type !== 'bolstergem' ? Math.min(100, (GM4_TIERS[g.type][g.tier] || 0) * (g.fleeting ? 2 : 1)) : 0), 0);
{ const _cs = canSocket; canSocket = function(c, g){ const r = _cs.apply(this, arguments);
    try { if(r && c && g && !g.rune && ['malicegem', 'resonancegem'].includes(g.type) && ['bb_openveins', 'bb_bloodtide'].includes(c.key) && /buffs or debuffs only|debuffs only/.test(r)) return ''; } catch(e){} return r; }; }
/* Rally, Open Veins, Sanguine Cleave, Blood Tide */
{ const _kp = krPre; krPre = function(h, c, s, d, target){ const K = _kp.apply(this, arguments);
    try { const x = s.kx || {}; if(K){ K.wcT = target && !target.hero ? target : null;
      if(K.dmgc && x.sangPer){ const t = K.wcT || alive()[0]; K.dmg += x.sangPer * ((h.status.bleed || 0) + (t ? t.status.bleed || 0 : 0)); } } } catch(e){} return K; }; }
{ const _kpo = krPost; krPost = async function(h, c, s, d, K){
    const x = s.kx || {};
    await _kpo.apply(this, arguments);
    if(h.dead) return;
    const pa = S.actor; S.actor = h;
    try {
      if(x.wcDraw){ const n = krLo(h, 50) && x.wcDraw50 ? x.wcDraw50 : x.wcDraw; for(const u of living()) drawCards(u, n); }
      if(x.veins){ const t = (K && K.wcT && !K.wcT.dead) ? K.wcT : alive()[0], n = h.status.bleed || 0;
        if(t){ const pct = wcMalPct(c), m = pct ? Math.ceil(n * (1 + pct / 100) - 1e-9) : n, extra = 0;   /* Bleed-Edelstein laeuft ueber die Gem-Ladung des Ziels */
          if(n){ delete h.status.bleed; if(!PREVIEW) updateUnit(h); }
          if(m + extra > 0) applyStatus(t, 'bleed', m + extra);
          if(n >= x.veinsE){ h.manaTurn = (h.manaTurn || 0) + 1; h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + 1); if(!PREVIEW) floatText(h, '+1 Energy', 'blk'); }
          if(!n && !extra && !PREVIEW) floatText(h, 'No Bleed', 'status-f'); } }
      if(s.buff && s.buff.key === 'bTide'){ const pct = wcMalPct(c); if(pct) h.bTidePct = (h.bTidePct || 0) + pct; }
    } finally { S.actor = pa; }
  }; }
{ const _ts = krTurnStart; krTurnStart = function(h){ const r = _ts.apply(this, arguments);
    try { if(!h.dead && h.status.bTide && (h.status.bleed || 0) > 0 && inCombat() && alive().length){ const pa = S.actor; S.actor = h;
        const n = Math.ceil(h.status.bleed * h.status.bTide * (1 + (h.bTidePct || 0) / 100) - 1e-9);
        for(const e of alive()) applyStatus(e, 'bleed', n); if(!PREVIEW) floatText(h, 'Blood Tide', 'crit-f'); S.actor = pa; } } catch(e){ console.error(e); }
    return r; }; }
{ const _fs = krFightStart; krFightStart = function(h){ const r = _fs.apply(this, arguments); h.bTidePct = 0; return r; }; }
{ const _kd = krDescPost; krDescPost = function(c, s, d, L){
    const r = _kd.apply(this, arguments);
    try { const x = s.kx || {}, b = k => (d.kx || {})[k] || 0, v = k => `<b${(x[k] || 0) > b(k) ? ' class="up"' : ''}>${x[k]}</b>`, live = CND_CTX && CND_CTX.live && CND_CTX.h;
      if(x.wcDraw){ L.push(`ALL heroes draw ${v('wcDraw')} card${x.wcDraw > 1 ? 's' : ''}.`); if(x.wcDraw50) L.push(cnd(krCnd(50), `Below 50% HP: ${v('wcDraw50')} cards instead.`)); }
      if(x.veins){ const pct = wcMalPct(c); L.push(`Move all your Bleed${pct ? ` <b class="up">+${pct}%</b>` : ''} to the target enemy.`); L.push(cnd(!!(live && (live.status.bleed || 0) >= x.veinsE), `If you moved <b${x.veinsE < b('veinsE') ? ' class="up"' : ''}>${x.veinsE}</b> or more: gain <b>1</b> Energy.`)); }
      if(x.sangPer) L.push(`+${v('sangPer')} damage for each Bleed on you and on the target.`);
      if(s.buff && s.buff.key === 'bTide'){ const pct = wcMalPct(c); if(pct) L.push(`The Bleed it applies <b class="up">+${pct}%</b>.`); }
    } catch(e){}
    return r; }; }
{ const _kk = krKeywords; krKeywords = function(c, s, d, add){ const r = _kk.apply(this, arguments);
    try { const x = s.kx || {}; if(x.veins || x.sangPer || (s.buff && s.buff.key === 'bTide')) add('Bleed'); if(x.wcDraw50) add('Bloodied'); } catch(e){} return r; }; }
