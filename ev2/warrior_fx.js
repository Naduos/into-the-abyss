/* === KRIEGER-NEUAUFLAGE: Bilder, Symbole, Glossar, Animationen === */
/* Barbar: 4 Modelle je nach HP-Stufe (über 75 % / 50–75 / 25–50 / unter 25 %) */
{
  const B = SPEC_ART.barbarian;
  const brows = '<path d="M60 36 l7 2 M80 36 l-7 2" stroke="#3a1a08" stroke-width="2.5" stroke-linecap="round"/>';
  const eyes = '<circle cx="63" cy="40" r="2" fill="#1a1010"/><circle cx="77" cy="40" r="2" fill="#1a1010"/>';
  const paint = '<path d="M54 30 l8 6 M64 26 l2 8" stroke="#2c66c4" stroke-width="2.5" stroke-linecap="round"/>';
  const torso = '<path d="M46 62 Q70 52 94 62 L92 108 L48 108Z" fill="#d9a074" stroke="#6b3e22" stroke-width="2"/>';
  const shadow = '<ellipse cx="70" cy="164" rx="48" ry="7" fill="#000" opacity=".4"/>';
  if(![brows, eyes, paint, torso, shadow].every(x => B.includes(x))) console.warn('barbarian art anchors missing');
  const veins = (o) => `<g stroke="#9a1a10" stroke-width="1.3" fill="none" stroke-linecap="round" opacity="${o}"><path d="M31 80 q3 4 0 8 q-2 4 1 8"/><path d="M109 76 q-3 4 0 8 q2 4 -1 8"/><path d="M62 64 q2 -3 0 -6 M78 64 q-2 -3 0 -6"/><path d="M50 72 q4 2 6 6 M90 72 q-4 2 -6 6"/></g>`;
  const flush = (o) => `<g opacity="${o}" fill="#ff2a10"><path d="M46 62 Q70 52 94 62 L92 108 L48 108Z"/><ellipse cx="70" cy="40" rx="17" ry="19"/><ellipse cx="44" cy="66" rx="12" ry="10"/><ellipse cx="96" cy="66" rx="12" ry="10"/><path d="M36 70 Q28 92 38 104" stroke="#ff2a10" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M104 70 Q112 86 104 100" stroke="#ff2a10" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="38" cy="106" r="7"/><circle cx="103" cy="101" r="7"/><rect x="52" y="112" width="15" height="34" rx="6"/><rect x="73" y="112" width="15" height="34" rx="6"/></g>`;
  const steam = `<g fill="#f4e8e0" opacity="0">${[[58, 18, 0], [82, 18, .9], [70, 12, 1.7]].map(([x, y, b]) => `<circle cx="${x}" cy="${y}" r="3"><animate attributeName="cy" values="${y};${y - 20}" dur="2.4s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="r" values="2;7" dur="2.4s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.55;0" dur="2.4s" begin="${b}s" repeatCount="indefinite"/></circle>`).join('')}<animate attributeName="opacity" values="1" dur="1s" fill="freeze"/></g>`;
  const aura = `<g opacity=".85">${[[34, 150, 0, 1], [52, 156, .35, 1.2], [88, 156, .7, 1.15], [106, 150, .2, 1], [70, 158, .5, 1.3]].map(([x, y, b, s]) => `<path d="M${x} ${y} q-9 -26 0 -${46 * s} q2 18 9 22 q-1 -18 6 -${30 * s} q8 24 -2 ${54 * s}Z" fill="#ff3a1a" opacity=".55"><animate attributeName="opacity" values=".2;.65;.25" dur="${(0.9 + b).toFixed(2)}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="scale" additive="sum" values="1 1;1 1.08;1 .95;1 1" dur="${(1.1 + b).toFixed(2)}s" repeatCount="indefinite"/></path>`).join('')}</g><ellipse cx="70" cy="160" rx="56" ry="10" fill="#ff2a10" opacity=".28"><animate attributeName="opacity" values=".18;.38;.18" dur="1.2s" repeatCount="indefinite"/></ellipse>`;
  const glow2 = '<ellipse cx="70" cy="161" rx="50" ry="8" fill="#ff3a1a" opacity=".16"/>';
  const mouth = [
    '',
    '<path d="M64 51 H76" stroke="#3a1a08" stroke-width="2.2" stroke-linecap="round"/>',
    '<rect x="63.5" y="48.5" width="13" height="5" rx="1.6" fill="#fff6e8" stroke="#3a1a08" stroke-width="1.2"/><path d="M67 48.5 V53.5 M70 48.5 V53.5 M73 48.5 V53.5" stroke="#9a8a7a" stroke-width=".8"/>',
    '<path d="M62 47 Q70 45 78 47 Q77 58 70 59 Q63 58 62 47Z" fill="#3a0606" stroke="#1a0404" stroke-width="1.2"><animateTransform attributeName="transform" type="translate" values="0 0;0 .8;0 0" dur=".35s" repeatCount="indefinite"/></path><path d="M63 47.6 L65 50.4 L67 47.6 L69 50.4 L71 47.6 L73 50.4 L75 47.6 L77 50.4" fill="#fff6e8"/><path d="M65 57 L67 54.5 L69 57 M71 57 L73 54.5 L75 57" fill="#fff6e8"/>'];
  const browsS = ['', '<path d="M59 34 l8 4 M81 34 l-8 4" stroke="#3a1a08" stroke-width="2.8" stroke-linecap="round"/>',
    '<path d="M58 32.5 l9 5.5 M82 32.5 l-9 5.5" stroke="#2a1006" stroke-width="3.2" stroke-linecap="round"/>',
    '<path d="M57 31.5 l10 6.5 M83 31.5 l-10 6.5" stroke="#1a0804" stroke-width="3.6" stroke-linecap="round"/><path d="M68 25 q2 3 0 6 q-2 3 0 5" stroke="#8a1a10" stroke-width="1.5" fill="none"/>'];
  const eyesS = ['', eyes,
    '<ellipse cx="63" cy="40.5" rx="2.6" ry="2" fill="#fff4ec"/><ellipse cx="77" cy="40.5" rx="2.6" ry="2" fill="#fff4ec"/><circle cx="63.4" cy="40.6" r="1.4" fill="#6a0808"/><circle cx="76.6" cy="40.6" r="1.4" fill="#6a0808"/>',
    '<circle cx="63" cy="40.5" r="5" fill="#ff2a0a" opacity=".45"><animate attributeName="opacity" values=".3;.65;.3" dur=".9s" repeatCount="indefinite"/></circle><circle cx="77" cy="40.5" r="5" fill="#ff2a0a" opacity=".45"><animate attributeName="opacity" values=".3;.65;.3" dur=".9s" repeatCount="indefinite"/></circle><ellipse cx="63" cy="40.5" rx="2.7" ry="2.2" fill="#ff5a2a"/><ellipse cx="77" cy="40.5" rx="2.7" ry="2.2" fill="#ff5a2a"/><circle cx="63" cy="40.5" r="1" fill="#fff2c0"/><circle cx="77" cy="40.5" r="1" fill="#fff2c0"/>'];
  const paintS = ['', '<path d="M54 30 l8 6 M64 26 l2 8" stroke="#c41a1a" stroke-width="2.6" stroke-linecap="round"/>',
    '<path d="M54 30 l8 6 M64 26 l2 8 M86 30 l-8 6" stroke="#d81a10" stroke-width="2.8" stroke-linecap="round"/>',
    '<path d="M54 30 l8 6 M64 26 l2 8 M86 30 l-8 6 M76 26 l-2 8" stroke="#ff3a1a" stroke-width="3" stroke-linecap="round"><animate attributeName="stroke" values="#ff3a1a;#ffb04a;#ff3a1a" dur=".9s" repeatCount="indefinite"/></path>'];
  for(let st = 1; st <= 3; st++){
    let a = B.replace(brows, browsS[st]).replace(eyes, eyesS[st]).replace(paint, paintS[st] + mouth[st]);
    if(st >= 2) a = a.replace(torso, torso + veins(st === 3 ? .9 : .6));
    if(st === 2) a = a.replace(shadow, shadow + glow2);
    if(st === 3) a = a.replace(shadow, shadow + aura);
    a = a.replace(/<\/svg>\s*$/, (st >= 2 ? flush(st === 3 ? .2 : .1) + steam : '') + '</svg>');
    SPEC_ART['barbarian_' + st] = a;
  }
}
/* ---------- Symbole ---------- */
const KRI = inner => `<svg width="18" height="18" viewBox="0 0 40 40">${inner}</svg>`;
const KR_AXE_I = '<path d="M20 4 V36" stroke="#5a3a1e" stroke-width="4"/><path d="M20 7 Q35 5 35 19 Q29 15 20 17Z M20 7 Q5 5 5 19 Q11 15 20 17Z" fill="#c8ccd4" stroke="#2a2e38" stroke-width="2"/>';
Object.assign(SVG, {
  bleedIcon: KRI('<path d="M20 3 Q32 18 32 26 A12 12 0 0 1 8 26 Q8 18 20 3Z" fill="#c0182a" stroke="#3a0408" stroke-width="2.4"/><path d="M13 28 L27 19" stroke="#ffd0d4" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="15" cy="21" rx="2" ry="3.4" fill="#fff" opacity=".45"/>'),
  shakenIcon: KRI('<path d="M7 31 L27 11" stroke="#c8ccd4" stroke-width="5" stroke-linecap="round"/><path d="M24 6 L34 16" stroke="#8a8e98" stroke-width="4" stroke-linecap="round"/><path d="M28 24 V36 M23 31 L28 36 L33 31" stroke="#ff6a5a" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  fearIcon: KRI('<circle cx="20" cy="18" r="13" fill="#e8e0f0" stroke="#3a2a4a" stroke-width="2.4"/><circle cx="15" cy="17" r="3.2" fill="#3a2a4a"/><circle cx="25" cy="17" r="3.2" fill="#3a2a4a"/><ellipse cx="20" cy="26" rx="3" ry="2.4" fill="#3a2a4a"/><path d="M9 37 Q20 31 31 37" stroke="#8a6aaa" stroke-width="3" fill="none"/>'),
  krnextIcon: KRI(KR_AXE_I + '<path d="M4 29 h11 M9.5 23.5 v11" stroke="#ffd04a" stroke-width="3.8" stroke-linecap="round"/>'),
  krnextpctIcon: KRI(KR_AXE_I + '<circle cx="7" cy="24" r="3" fill="none" stroke="#ff7a3a" stroke-width="2.4"/><circle cx="15" cy="34" r="3" fill="none" stroke="#ff7a3a" stroke-width="2.4"/><path d="M5 35 L17 23" stroke="#ff7a3a" stroke-width="2.6" stroke-linecap="round"/>'),
  krnextlsIcon: KRI(KR_AXE_I + '<path d="M10 20 Q16 28 16 31 A6 6 0 0 1 4 31 Q4 28 10 20Z" fill="#e02a4a" stroke="#3a0408" stroke-width="1.8"/><path d="M7.5 31 h5 M10 28.5 v5" stroke="#fff" stroke-width="1.8"/>'),
  krkillgoldIcon: KRI(KR_AXE_I + '<circle cx="10" cy="29" r="8" fill="#f0c040" stroke="#6a4a08" stroke-width="2.2"/><circle cx="10" cy="29" r="4.5" fill="none" stroke="#b08018" stroke-width="1.6"/>'),
  krturnIcon: KRI('<path d="M8 4 V37" stroke="#5a3a1e" stroke-width="3.4" stroke-linecap="round"/><path d="M9 6 H33 L28 13 L33 20 H9Z" fill="#c41a1a" stroke="#4a0606" stroke-width="2"/><path d="M14 10 l4 6 l4 -6 l4 6" stroke="#ffd04a" stroke-width="2" fill="none"/>'),
  unrelentIcon: KRI('<circle cx="20" cy="20" r="15" fill="#8a1a10" stroke="#2a0402" stroke-width="2.4"/><path d="M11 15 l7 4 M29 15 l-7 4" stroke="#ffd0c0" stroke-width="3" stroke-linecap="round"/><path d="M13 28 h14" stroke="#ffd0c0" stroke-width="3" stroke-linecap="round"/><path d="M30 6 l3 -3 M34 10 l3 -1" stroke="#ff6a3a" stroke-width="2.4" stroke-linecap="round"/>'),
  endlessfuryIcon: KRI('<path d="M20 3 Q30 13 27 22 Q34 18 33 10 Q40 22 31 32 Q24 39 14 36 Q4 32 6 22 Q8 15 14 12 Q13 20 18 22 Q14 12 20 3Z" fill="#ff4a1a" stroke="#5a0a02" stroke-width="2"/><path d="M20 18 Q25 24 22 30 Q17 31 16 26 Q16 22 20 18Z" fill="#ffd04a"/>'),
  bloodrageIcon: KRI('<path d="M20 3 Q32 18 32 26 A12 12 0 0 1 8 26 Q8 18 20 3Z" fill="#a01018" stroke="#2a0404" stroke-width="2.4"/><path d="M13 22 l5 3 M27 22 l-5 3 M15 31 h10" stroke="#ffd0c0" stroke-width="2.4" stroke-linecap="round"/>'),
  unstopIcon: KRI('<path d="M4 20 H26" stroke="#c8ccd4" stroke-width="6" stroke-linecap="round"/><path d="M24 9 L36 20 L24 31Z" fill="#e02a1a" stroke="#4a0606" stroke-width="2"/><path d="M8 10 l6 -4 M8 30 l6 4" stroke="#ffd04a" stroke-width="2.4" stroke-linecap="round"/>'),
  bheartIcon: KRI('<path d="M20 35 Q4 24 5 13 Q7 5 14 6 Q18 7 20 11 Q22 7 26 6 Q33 5 35 13 Q36 24 20 35Z" fill="#c41a2a" stroke="#3a0406" stroke-width="2.2"/><path d="M14 20 L19 15 L17 21 L23 19 L18 27" stroke="#ffe066" stroke-width="2.2" fill="none" stroke-linejoin="round"/>'),
  soakedIcon: KRI('<path d="M8 30 L26 8" stroke="#c8ccd4" stroke-width="5" stroke-linecap="round"/><path d="M24 4 L34 12" stroke="#8a8e98" stroke-width="4"/><path d="M14 22 Q20 30 20 33 A5 5 0 0 1 10 33 Q10 30 14 22Z M28 24 Q32 30 32 32 A4 4 0 0 1 24 32 Q24 30 28 24Z" fill="#c0182a" stroke="#3a0408" stroke-width="1.4"/>'),
  ironlessIcon: KRI('<path d="M20 4 L33 9 V20 Q33 31 20 37 Q7 31 7 20 V9Z" fill="#4a4e58" stroke="#1a1e28" stroke-width="2.2" opacity=".55"/><path d="M8 8 L32 34 M32 8 L8 34" stroke="#ff4a3a" stroke-width="3.4" stroke-linecap="round"/>'),
  unquenchIcon: KRI('<path d="M10 6 H30 L28 18 Q26 26 20 26 Q14 26 12 18Z" fill="#c8a040" stroke="#4a3006" stroke-width="2"/><path d="M12 12 H28 L27 17 Q25 23 20 23 Q15 23 13 17Z" fill="#a0101a"/><path d="M20 26 V33 M13 35 H27" stroke="#c8a040" stroke-width="3" stroke-linecap="round"/>'),
  reservoirIcon: KRI('<path d="M14 4 H26 V10 Q34 14 34 24 A14 14 0 0 1 6 24 Q6 14 14 10Z" fill="#2a1a20" stroke="#c8ccd4" stroke-width="2"/><path d="M8 24 A12 12 0 0 0 32 24 Z" fill="#c0182a"/><path d="M12 6 H28" stroke="#c8ccd4" stroke-width="3"/>'),
  unboundIcon: KRI('<path d="M5 22 q5 -5 10 0 q-5 5 -10 0Z M25 18 q5 -5 10 0 q-5 5 -10 0Z" fill="none" stroke="#c8ccd4" stroke-width="3"/><path d="M15 21 L18 19 M22 20 L25 18" stroke="#c8ccd4" stroke-width="3"/><path d="M20 6 L17 14 L23 14 L20 22" stroke="#ff4a1a" stroke-width="2.6" fill="none"/>'),
  avatarRageIcon: KRI('<circle cx="20" cy="20" r="16" fill="#ff3a1a" opacity=".35"/><circle cx="20" cy="17" r="8" fill="#d9a074" stroke="#4a1a08" stroke-width="2"/><path d="M14 15 l4 2 M26 15 l-4 2" stroke="#1a0804" stroke-width="2.2"/><circle cx="17" cy="18" r="1.4" fill="#ff3a1a"/><circle cx="23" cy="18" r="1.4" fill="#ff3a1a"/><path d="M10 37 Q20 24 30 37Z" fill="#d9a074" stroke="#4a1a08" stroke-width="2"/>'),
  lastDropIcon: KRI('<path d="M20 5 Q30 18 30 25 A10 10 0 0 1 10 25 Q10 18 20 5Z" fill="#e02a3a" stroke="#3a0408" stroke-width="2.2"/><path d="M15 26 h10 M20 21 v10" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M8 37 H32" stroke="#e02a3a" stroke-width="2" opacity=".6"/>'),
  warcryKwIcon: KRI('<circle cx="13" cy="20" r="8" fill="#d9a074" stroke="#4a1a08" stroke-width="2"/><ellipse cx="16" cy="22" rx="3" ry="3.5" fill="#3a0606"/><path d="M24 12 q5 8 0 16 M29 8 q8 12 0 24 M34 5 q9 15 0 30" stroke="#ff7a3a" stroke-width="2.4" fill="none" stroke-linecap="round"/>'),
  bloodiedKwIcon: KRI('<rect x="4" y="15" width="32" height="10" rx="5" fill="#1a0d10" stroke="#000" stroke-width="2"/><rect x="5" y="16" width="12" height="8" rx="4" fill="#c41a1a"/><path d="M20 10 V30" stroke="#c8ccd4" stroke-width="3"/><path d="M20 10 L17 6 M20 30 L23 34" stroke="#ff4a3a" stroke-width="2.4"/>'),
  pullKwIcon: KRI('<path d="M34 20 H10" stroke="#c8ccd4" stroke-width="3.4" stroke-dasharray="4 2.4"/><path d="M14 12 L6 20 L14 28" stroke="#c8ccd4" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="33" cy="20" r="5" fill="#8a2a1a" stroke="#2a0402" stroke-width="2"/>'),
});
// Anzeige: wie viele Angriffe ein „Next damage card“-Bonus noch haelt (Rest-Zaehler am Status, Tooltip je Zeile)
function krNextGroups(u, key){
  const m = {}; for(const x of ((u && u.kxNext) || [])) if(x[key] && !x.turn) m[x.uses || 1] = (m[x.uses || 1] || 0) + x[key];
  if(key === 'dmg' && u && u.kxRage) m[1] = (m[1] || 0) + u.kxRage;
  return Object.keys(m).map(Number).sort((a, b) => b - a).map(k => [k, m[k]]);
}
function krNextMax(u, key){ const g = krNextGroups(u, key); const mx = g.length ? g[0][0] : 0; return mx > 1 ? mx : 0; }
function krNextTip(u, key, n, fmt){
  const g = krNextGroups(u, key), at = k => k > 1 ? `${k} damage cards` : 'damage card';
  if(g.length <= 1){ const k = g.length ? g[0][0] : 1; return `Next ${at(k)}: ${fmt(n)}.`; }
  return g.map(([k, v], i) => { const t = `${fmt(v)} for the next ${at(k)}`; return i ? t : t.charAt(0).toUpperCase() + t.slice(1); }).join(', ') + '.';
}
Object.assign(STATUS, {
  bleed:      {icon:'bleedIcon',     tip:n => `Bleed: takes ${n} damage at the start of its own turn (ignores Block), then loses 1 stack. Healing (also Lifesteal) removes all Bleed.`},
  shaken:     {icon:'shakenIcon',    tip:n => `Shaken: its next attack deals ${n} less damage.`},
  fear:       {icon:'fearIcon',      tip:n => `Fearful: deals ${n}% less damage this turn.`},
  krnext:     {icon:'krnextIcon',    tip:(n, u) => krNextTip(u, 'dmg', n, v => `+${v} damage`),    turns:u => krNextMax(u, 'dmg')},
  krnextpct:  {icon:'krnextpctIcon', tip:(n, u) => krNextTip(u, 'pct', n, v => `+${v}% damage`),   turns:u => krNextMax(u, 'pct')},
  krnextls:   {icon:'krnextlsIcon',  tip:(n, u) => krNextTip(u, 'ls', n, v => `Lifesteal ${v}%`),  turns:u => krNextMax(u, 'ls')},
  krkillgold: {icon:'krkillgoldIcon', tip:n => `If your next damage card kills an enemy: gain ${n} Gold.`},
  krturn:     {icon:'krturnIcon',    tip:n => `Warpath: your Attacks this turn gain +${n} damage.`},
  unrelent:   {icon:'unrelentIcon',  tip:n => `Unrelenting Rage (buff): whenever you lose HP, your next damage card gains +${n} damage.`},
  endlessfury:{icon:'endlessfuryIcon', tip:n => `Endless Fury (buff): every time you lose HP, your next damage card gains +${n} damage.`},
  bloodrage:  {icon:'bloodrageIcon', tip:n => `Blood Rage (buff): below 50% HP, all your damage cards gain +${n} damage.`},
  unstop:     {icon:'unstopIcon',    tip:n => `Unstoppable (buff): the first time each turn you fall below 25% HP, gain ${n} Energy and your next damage card gains +${4 + 4 * n} damage.`},
  bheart:     {icon:'bheartIcon',    tip:n => `Berserker's Heart (buff): below 50% HP, gain ${n} Energy at the start of each turn.`},
  soaked:     {icon:'soakedIcon',    tip:n => `Blood-Soaked Frenzy (buff): whenever you apply Bleed to yourself, your next damage card gains +${n} damage per stack.`},
  ironless:   {icon:'ironlessIcon',  tip:n => `Ironless Berserker (buff): you cannot gain Block, but take ${n}% less damage from everything (also your own HP loss).`},
  unquench:   {icon:'unquenchIcon',  tip:n => `Unquenchable Blood (buff): allies cannot heal you; your own healing is increased by ${n}%.`},
  reservoir:  {icon:'reservoirIcon', tip:n => `Blood Reservoir: Max HP reduced for this fight. Excess healing becomes Block (${n}%).`},
  unbound:    {icon:'unboundIcon',   flag:true, tip:n => `Unbound Berserker (buff): below 50% HP your damage cards deal +${n >= 2 ? 40 : 25}% damage, below 25% HP +${n >= 2 ? 75 : 50}% instead.`},
  avatarRage: {icon:'avatarRageIcon',flag:true, tip:n => `Avatar of Rage (buff): HP thresholds ${n >= 4 ? '90/65/40' : '85/60/35'}%, +${n} damage per threshold you are below, the first time each turn you fall below 25% HP, heal up to ${n >= 4 ? 40 : 35}% HP.`},
  lastDrop:   {icon:'lastDropIcon',  flag:true, tip:n => `The Last Drop (buff): once per turn below 25% HP: remove your Bleed, heal ${n >= 2 ? 25 : 15} HP, gain ${n >= 2 ? 3 : 2} Energy. Attacks: Lifesteal ${n >= 2 ? 15 : 10}%.`},
});
Object.assign(STATUS_LABEL, {bleed:'Bleed', shaken:'Shaken', fear:'Fearful', krnext:'Next damage card', krkillgold:'Gold on Kill', unrelent:'Unrelenting Rage', endlessfury:'Endless Fury', bloodrage:'Blood Rage', unstop:'Unstoppable', bheart:"Berserker's Heart",
  soaked:'Blood-Soaked Frenzy', ironless:'Ironless Berserker', unquench:'Unquenchable Blood', reservoir:'Blood Reservoir', unbound:'Unbound Berserker', avatarRage:'Avatar of Rage', lastDrop:'The Last Drop'});
STATUS_CLS.bleed = 'bleed-f';
['bleed', 'shaken', 'fear'].forEach(k => { DEBUFF_SET.add(k); if(!ENEMY_DEBUFFS.includes(k)) ENEMY_DEBUFFS.push(k); });
if(!HERO_DEBUFF_KEYS.includes('bleed')) HERO_DEBUFF_KEYS.push('bleed');
DBF_COL.bleed = '#c0182a'; DBF_COL.shaken = '#ff8a6a'; DBF_COL.fear = '#b89adf';
GLOSS_STATUS.push(
  ['bleedIcon', 'Bleed', 'Deals damage equal to its stacks at the start of the affected hero\'s or enemy\'s turn, like Burn (ignores Block), then loses 1 stack. Any healing – also Lifesteal – removes all Bleed at once. The Barbarian can also bleed himself (Self-Bleed) and consume it for bonuses.'],
  ['warcryKwIcon', 'War Cry', 'A battle shout of the Barbarian: weakens enemies or strengthens his next damage cards.'],
  ['bloodiedKwIcon', 'Bloodied', 'The card has an extra effect while you are below the HP threshold shown on it.'],
  ['pullKwIcon', 'Pull', 'Pulls the chosen enemy to the front row before the Attack hits.'],
  ['shakenIcon', 'Shaken', 'The enemy deals less damage on its next attack.'],
  ['fearIcon', 'Fearful', 'The enemy deals less damage this turn.'],
  ['krnextIcon', 'Next damage card', 'Your next damage card gains the shown bonus (damage, % damage or Lifesteal).'],
  ['bloodrageIcon', 'Bloodied Fury (Barbarian)', 'Passive: below 75% HP +2 damage on all damage cards, below 50% +4 more, below 25% all damage cards Crit. The chain on his HP bar shows the thresholds; it breaks when he falls below one.'],
);
{ const L = GLOSS_STATUS.find(g => g[1] === 'Lifesteal'); if(L) L[2] = 'Heals for a share of the damage dealt: cards with "Lifesteal X%" heal you for X% of the damage the card deals; enemies with Lifesteal heal for all unblocked damage. Like any healing, Lifesteal removes Bleed.'; }
KW_TERMS['Bloodied Fury (Barbarian)'] = ['Bloodied Fury'];
KW_TERMS['Next damage card'] = [];
KW_TERMS['Shaken'] = ['Shaken']; KW_TERMS['Fearful'] = ['Fearful'];

/* ---------- Kette an der HP-Leiste des Barbaren ---------- */
function krChainSvg(h){                                                 // senkrechte Ketten an den Schwellen (oben → unten)
  const T = krThr(h), W = 120, H = 16, X = p => (W * p / 100).toFixed(1);
  const link = (y, ring) => ring ? `<ellipse cx="0" cy="${y}" rx="1.9" ry="3" fill="none" stroke="#1a1e24" stroke-width="1.7"/><ellipse cx="0" cy="${y}" rx="1.9" ry="3" fill="none" stroke="#c8d0da" stroke-width=".8"/>`
    : `<rect x="-.8" y="${y - 2.6}" width="1.6" height="5.2" rx=".8" fill="#b8c0ca" stroke="#1a1e24" stroke-width=".5"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" width="100%" height="100%">${T.map((t, i) => `<g class="krk" data-i="${i}" transform="translate(${X(t)} 0)"><g class="krk-t">${link(2.4, true)}${link(6.2, false)}</g><g class="krk-b">${link(10, true)}${link(13.8, false)}</g></g>`).join('')}</svg>`;
}
function krChainSync(u, el){
  if(PREVIEW || !el) return;
  const hp = el.querySelector('.hp'); if(!hp) return;
  let ch = hp.querySelector('.krchain');
  if(!u.hero || u.spec !== 'barbarian' || u.dead){ if(ch) ch.remove(); return; }
  const key = krThr(u).join(',');
  if(!ch || ch.dataset.k !== key){ if(ch) ch.remove(); ch = document.createElement('div'); ch.className = 'krchain'; ch.dataset.k = key; ch.innerHTML = krChainSvg(u); hp.insertBefore(ch, hp.querySelector('.hptext')); }
  const p = krPct(u), T = krThr(u);
  ch.querySelectorAll('.krk').forEach(g => g.classList.toggle('broke', p < T[+g.dataset.i]));
}
function krChainPoint(h, i){                                            // Bildschirmposition eines Kettenschlosses
  const hp = h.el && h.el.querySelector('.hp'); if(!hp) return null;
  const r = hp.getBoundingClientRect(), t = krThr(h)[i];
  return {x:r.left + 2 + (r.width - 4) * t / 100, y:r.top + r.height / 2};
}
function krSpark(x, y, cols, n, o = {}){                                // kleine Funken in einer Bildschirm-Ebene
  const L = gxLayer('', (o.dur || 600) + 200);
  for(let k = 0; k < n; k++){
    const e = document.createElement('i'), a = (o.dir != null ? o.dir : -Math.PI / 2) + (Math.random() - .5) * (o.spread || 3), d = (o.dist || 26) * (.5 + Math.random() * .7), c = cols[k % cols.length], z = (o.sz || 3) * (.7 + Math.random() * .6);
    e.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${z}px;height:${z}px;margin:${-z / 2}px 0 0 ${-z / 2}px;border-radius:50%;background:${c};box-shadow:0 0 ${z * 1.5}px ${c};pointer-events:none`;
    L.appendChild(e);
    e.animate([{transform:'translate(0,0) scale(1)', opacity:1}, {transform:`translate(${Math.cos(a) * d}px,${Math.sin(a) * d + (o.grav || 0)}px) scale(.3)`, opacity:0}], {duration:(o.dur || 600) * (.7 + Math.random() * .5), easing:'cubic-bezier(.2,.7,.4,1)', fill:'forwards'});
  }
}
/* Stufenwechsel: Kette bricht bzw. fügt sich zusammen, Wut-Ausbruch bzw. Beruhigen */
function krStageFx(h, s0, s1){
  if(gxOff() || !h.el) return;
  const down = s1 > s0, idx = [];
  for(let i = Math.min(s0, s1); i < Math.max(s0, s1); i++) idx.push(i);
  setTimeout(() => {
    idx.forEach((i, j) => {
      const p = krChainPoint(h, i); if(!p) return;
      setTimeout(() => {
        if(down){ krSpark(p.x, p.y, ['#ffffff', '#c8d0da', '#ff5a3a'], 10, {spread:6.2, dist:22, sz:3, grav:10, dur:520}); }
        else { krSpark(p.x, p.y, ['#fff2c0', '#ffd76a', '#ffffff'], 8, {spread:6.2, dist:16, sz:3, dur:600}); }
        const hp = h.el.querySelector('.hp'); if(hp) hp.animate(down ? [{transform:'translateX(0)'}, {transform:'translateX(-2px)'}, {transform:'translateX(2px)'}, {transform:'translateX(0)'}] : [{filter:'none'}, {filter:'brightness(1.4) drop-shadow(0 0 4px #ffd76a)'}, {filter:'none'}], {duration:down ? 220 : 500});
      }, j * 140);
    });
  }, 30);
  const sp = AX.sp(h);
  if(down){
    try { AUDIO.sfx('rage', {n:s1}); } catch(e){}
    AX.flash(h, '#ff1a0a', {b:1.18, r:18, dur:700});
    AX.ring(h, '#ff3a1a', 120, {at:'feet', flat:true, dur:650});
    AX.sparks(h, ['#ff3a1a', '#ff8a3a', '#8a0a0a'], 10 + 4 * s1, {at:'feet', dir:-Math.PI / 2, spread:2.4, dist:70, sz:5, grav:30, dur:850});
    const roar = '<svg viewBox="-30 -30 60 60" width="70" height="70"><g fill="none" stroke="#ff5a2a" stroke-width="3" stroke-linecap="round"><path d="M-14 -10 Q-22 0 -14 10"/><path d="M14 -10 Q22 0 14 10"/><path d="M-22 -18 Q-34 0 -22 18"/><path d="M22 -18 Q34 0 22 18"/></g></svg>';
    AX.icon(h, roar, [{transform:'scale(.4)', opacity:0}, {transform:'scale(1)', opacity:.95, offset:.3}, {transform:'scale(1.5)', opacity:0}], 650, {at:'top', dy:28, z:27});
    if(sp) sp.animate([{transform:'translate(0,0)'}, {transform:'translate(-2px,0) scale(1.03)'}, {transform:'translate(2px,0) scale(1.03)'}, {transform:'translate(-1px,0)'}, {transform:'translate(0,0)'}], {duration:420, composite:'add'});
  } else {
    AX.flash(h, '#ffe9c8', {b:1.12, r:10, dur:700});
    AX.sparks(h, ['#fff2c0', '#ffffff', '#ffd76a'], 8, {dir:-Math.PI / 2, spread:2, dist:60, sz:4, shape:'glint', dur:900});
  }
}
function krSwapFx(spr, old){                                            // Modellwechsel: altes Modell blendet aus, neues ein
  if(gxOff() || !old) return;
  const nu = spr.querySelector(':scope > svg'); if(!nu) return;
  old.style.cssText += ';position:absolute;left:0;right:0;margin:0 auto;bottom:0;pointer-events:none;z-index:2;animation:none';
  old.classList.add('krold'); spr.appendChild(old);
  old.animate([{opacity:1, filter:'none'}, {opacity:0, filter:'brightness(1.5)'}], {duration:520, easing:'ease-in', fill:'forwards'});
  nu.animate([{opacity:0, filter:'brightness(1.8) drop-shadow(0 0 10px #ff3a1a)'}, {opacity:1, filter:'none'}], {duration:620, easing:'ease-out'});
  setTimeout(() => old.remove(), 560);
}
/* Bleed: Auftragen, Tick, Stoppen */
function krBleedApplyFx(u){
  if(gxOff() || !u.el) return;
  try { AUDIO.sfx('bleed', {a:'apply'}); } catch(e){}
  const cut = '<svg viewBox="0 0 60 60" width="64" height="64"><g stroke="#e0182a" stroke-width="3.4" stroke-linecap="round"><path d="M10 14 L50 34"/><path d="M14 28 L44 44"/></g><g stroke="#ffd0d4" stroke-width="1.2" stroke-linecap="round"><path d="M14 16 L46 32"/></g></svg>';
  AX.icon(u, cut, [{transform:'scale(.6)', opacity:0, clipPath:'inset(0 100% 0 0)'}, {transform:'scale(1)', opacity:1, clipPath:'inset(0 0 0 0)', offset:.35}, {transform:'scale(1)', opacity:0, clipPath:'inset(0 0 0 0)'}], 520, {z:27});
  AX.sparks(u, ['#c0182a', '#e02a3a', '#7a0612'], 7, {dir:Math.PI / 2, spread:1.6, dist:34, sz:6, shape:'drop', grav:50, delay:160, dur:700});
}
function krBleedFx(u, n){
  if(gxOff() || !u.el) return;
  try { AUDIO.sfx('bleed', {a:'tick'}); } catch(e){}
  const sp = AX.sp(u), c = '#c0182a';
  if(sp) sp.animate([{filter:'none'}, {filter:`drop-shadow(0 0 10px ${c}) brightness(.9) sepia(.4) hue-rotate(-30deg) saturate(1.6)`, offset:.35}, {filter:'none'}], {duration:700, easing:'ease-out'});
  const el = AX.put(u, DBS.drop(c), {at:'top', dx:38, dy:14, z:28, cls:'ax-g', c});
  AX.go(el, [{transform:'translate(0,12px) scale(.4)', opacity:0}, {transform:'translate(0,-6px) scale(1.15)', opacity:1, offset:.3}, {transform:'translate(0,-10px) scale(1)', opacity:1, offset:.6}, {transform:'translate(0,-22px) scale(.9)', opacity:0}], 760);
  AX.sparks(u, [c, '#7a0612', '#ff4a5a'], 6 + Math.min(6, n), {dy:-10, dir:Math.PI / 2, spread:1.2, dist:44, sz:6, shape:'drop', grav:60, dur:800});
}
function krBleedStopFx(t){
  if(gxOff() || !t.el) return;
  const band = '<svg viewBox="-24 -10 48 20" width="46" height="20"><rect x="-22" y="-6" width="44" height="12" rx="4" fill="#f4ece0" stroke="#8a7a6a" stroke-width="1.4"/><path d="M-14 -6 V6 M-7 -6 V6 M0 -6 V6 M7 -6 V6 M14 -6 V6" stroke="#d8cbb8" stroke-width="1"/><circle r="3" fill="#c0182a" opacity=".55"/></svg>';
  AX.icon(t, band, [{transform:'scale(.5) rotate(-20deg)', opacity:0}, {transform:'scale(1) rotate(-12deg)', opacity:1, offset:.3}, {transform:'scale(1) rotate(-12deg)', opacity:1, offset:.7}, {transform:'scale(.8) rotate(-12deg)', opacity:0}], 900, {at:'top', dx:30, dy:28, z:28});
  AX.sparks(t, ['#ffffff', '#c8ffd8'], 5, {at:'top', dx:30, dy:28, dist:20, sz:3, shape:'glint', dur:600});
}
function krLsFx(h, pct){                                                // Lifesteal: rote Lebensfunken fliegen vom Ziel zum Helden
  if(gxOff() || !h.el) return;
  const src = [h._lastTgt].find(x => x && x.el && x.el.isConnected) || alive()[0]; if(!src || !src.el) return;
  const a = (src.el.querySelector('.sprite') || src.el).getBoundingClientRect(), b = (h.el.querySelector('.sprite') || h.el).getBoundingClientRect();
  const x0 = a.left + a.width / 2, y0 = a.top + a.height * .45, x1 = b.left + b.width / 2, y1 = b.top + b.height * .45, L = gxLayer('', 1300), k = Math.min(7, 3 + Math.round(pct / 20));
  for(let i = 0; i < k; i++){
    const e = document.createElement('i'), my = Math.min(y0, y1) - 40 - Math.random() * 50, mx = (x0 + x1) / 2 + (Math.random() - .5) * 60;
    e.style.cssText = 'position:fixed;left:0;top:0;width:9px;height:9px;margin:-4.5px 0 0 -4.5px;border-radius:50%;background:radial-gradient(#ffd0d8,#e0182a 60%,#7a0612);box-shadow:0 0 8px #ff2a3a;pointer-events:none';
    L.appendChild(e);
    e.animate([{transform:`translate(${x0}px,${y0}px) scale(.4)`, opacity:0}, {transform:`translate(${x0 + (Math.random() - .5) * 20}px,${y0 - 14}px) scale(1)`, opacity:1, offset:.15},
      {transform:`translate(${mx}px,${my}px) scale(1)`, opacity:1, offset:.55}, {transform:`translate(${x1}px,${y1}px) scale(.6)`, opacity:1, offset:.92}, {transform:`translate(${x1}px,${y1}px) scale(.2)`, opacity:0}], {duration:620, delay:i * 55, easing:'cubic-bezier(.4,0,.6,1)', fill:'both'});
  }
  setTimeout(() => { try { AX.flash(h, '#ff3a4a', {b:1.1, r:12, dur:450}); } catch(e){} }, 600);
}
function krWarCryFx(h){                                                 // War Cry: Schallwellen vom Barbaren zu den Gegnern, Gegner zucken zurück
  if(gxOff() || !h.el) return;
  try { AUDIO.sfx('warcry'); } catch(e){}
  const arc = '<svg viewBox="-40 -40 80 80" width="90" height="90"><path d="M8 -26 Q26 0 8 26" stroke="#ffb070" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M18 -32 Q40 0 18 32" stroke="#ff7a3a" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/></svg>';
  for(let i = 0; i < 3; i++) AX.icon(h, arc, [{transform:'translate(10px,0) scale(.5)', opacity:0}, {transform:'translate(40px,0) scale(.9)', opacity:.9, offset:.3}, {transform:'translate(120px,0) scale(1.5)', opacity:0}], 700, {at:'top', dy:30, delay:i * 130, z:27});
  AX.flash(h, '#ff7a3a', {b:1.1, r:10, dur:500});
  alive().forEach((e, i) => { AX.knock(e, 8, {delay:260 + i * 50, dur:260}); AX.flash(e, '#ffb070', {b:1.05, r:6, delay:260 + i * 50, dur:360}); });
}
function krPullFx(h, t){                                                // Pull: Kette reißt den Gegner nach vorne
  if(gxOff()) return;
  AX.streak(h, t, AXS.chain, {h:12, dur:420, c:'#c8ccd4', kf:[{clipPath:'inset(-50% 100% -50% 0)', opacity:1}, {clipPath:'inset(-50% 0 -50% 0)', opacity:1, offset:.4}, {clipPath:'inset(-50% 0 -50% 0)', opacity:0}]});
  AX.flash(t, '#c8ccd4', {delay:160, b:1.15});
}

/* Gegner tauschen / ziehen: kurze, saubere Gleit-Animation (FLIP) */
function krFlip(fn){
  const side = typeof document !== 'undefined' && document.getElementById('enemySide');
  const els = side ? [...side.querySelectorAll(':scope > .unit')] : [], r0 = new Map(els.map(e => [e, e.getBoundingClientRect()]));
  fn();
  if(PREVIEW || gxOff() || !els.length) return;
  let moved = false;
  els.forEach(e => {
    const a = r0.get(e), b = e.getBoundingClientRect(), dx = a.left - b.left;
    if(Math.abs(dx) < 2) return; moved = true;
    e.animate([{transform:`translateX(${dx}px)`}, {transform:`translateX(${-Math.sign(dx) * 5}px)`, offset:.8}, {transform:'translateX(0)'}], {duration:320, easing:'cubic-bezier(.45,0,.25,1)', composite:'add'});
    const sp = e.querySelector('.sprite'); if(sp) sp.animate([{filter:'none'}, {filter:'blur(1.2px) brightness(1.1)', offset:.35}, {filter:'none'}], {duration:320});
    try { const u = S.enemies.find(x => x.el === e); if(u) AX.sparks(u, ['#8a7a6a', '#6a5a4a'], 4, {at:'feet', dir:-Math.PI / 2, spread:2.6, dist:26, sz:14, shape:'dust', grow:true, delay:230, dur:420}); } catch(er){}
  });
  if(moved) try { AUDIO.sfx('whoosh', {d:.25, v:.12}); } catch(er){}
}
