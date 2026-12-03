/* ---------- Status, Symbole, Glossar ---------- */
{
  const I = inner => `<svg width="18" height="18" viewBox="0 0 40 40">${inner}</svg>`;
  const BOT = '<path d="M16 4 h8 v7 q7 4 7 12 v12 q0 3 -3 3 h-16 q-3 0 -3 -3 v-12 q0 -8 7 -12Z" fill="#5a9a3a" stroke="#1a3a0a" stroke-width="2.2"/>';
  Object.assign(SVG, {
    tauntedIcon: I('<circle cx="20" cy="20" r="16" fill="#3a1010" stroke="#ff5a3a" stroke-width="2.4"/><circle cx="20" cy="20" r="9" fill="none" stroke="#ff5a3a" stroke-width="2.4"/><circle cx="20" cy="20" r="3" fill="#ffd04a"/><path d="M20 2 v8 M20 30 v8 M2 20 h8 M30 20 h8" stroke="#ff5a3a" stroke-width="2.4"/>'),
    dmtouchedIcon: I('<path d="M8 30 q-2 -12 6 -16 l4 -6 q2 -2 4 0 l-2 7 l8 -9 q2 -2 4 0 l-6 10 l8 -6 q2 0 2 2 l-8 9 q2 8 -6 12Z" fill="#e8b48a" stroke="#6a3a1a" stroke-width="1.8"/><circle cx="31" cy="30" r="6" fill="#8bd42a" stroke="#2a5a0a" stroke-width="1.8"/>'),
    dmthiefIcon: I(BOT + '<path d="M6 26 h12 l-4 -4 M18 26 l-4 4" stroke="#4a90e2" stroke-width="3" fill="none" stroke-linecap="round"/>'),
    dmhitbackIcon: I('<path d="M20 3 L35 9 V21 Q35 33 20 38 Q5 33 5 21 V9Z" fill="#2a4a7a" stroke="#0a1a3a" stroke-width="2.2"/><path d="M12 22 h14 l-5 -5 M26 22 l-5 5" stroke="#ffd04a" stroke-width="3" fill="none" stroke-linecap="round"/>'),
    dmrehabIcon: I('<path d="M12 6 H28 L26 36 Q20 38 14 36Z" fill="#cfeaff" stroke="#2a4a6a" stroke-width="2"/><path d="M13 16 H27 L25.5 35 Q20 37 14.5 35Z" fill="#7ac8ff"/><path d="M20 20 v10 M15 25 h10" stroke="#e02a2a" stroke-width="2.6"/>'),
    dmfallbackIcon: I('<path d="M6 30 q6 -24 28 -20" stroke="#ffd04a" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M28 4 l7 6 l-8 4" fill="none" stroke="#ffd04a" stroke-width="3" stroke-linejoin="round"/><circle cx="12" cy="32" r="5" fill="#e8b48a" stroke="#6a3a1a" stroke-width="1.8"/>'),
    dmpartyIcon: I(BOT + '<circle cx="8" cy="8" r="2.4" fill="#ff7ad8"/><circle cx="33" cy="6" r="2.4" fill="#ffd04a"/><circle cx="34" cy="16" r="2" fill="#7ad8ff"/><circle cx="20" cy="27" r="5" fill="#8bd42a" stroke="#1a3a0a" stroke-width="1.4"/>'),
    dmcomboIcon: I('<circle cx="15" cy="22" r="10" fill="#e8b48a" stroke="#6a3a1a" stroke-width="2"/><circle cx="27" cy="10" r="4" fill="#bfe4ff" stroke="#2a4a6a" stroke-width="1.6"/><circle cx="33" cy="20" r="3" fill="#bfe4ff" stroke="#2a4a6a" stroke-width="1.4"/><path d="M10 25 q5 4 10 0" stroke="#2a1a0a" stroke-width="2" fill="none"/>'),
    dmdelayIcon: I('<circle cx="20" cy="21" r="15" fill="#fff6d8" stroke="#6a4a08" stroke-width="2.2"/><path d="M20 11 V21 L27 25" stroke="#6a4a08" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M30 4 l4 4 l-4 4 l-4 -4Z" fill="#ff7ad8"/>'),
  });
  Object.assign(STATUS, {
    taunted:    {icon:'tauntedIcon', tip:(n, u) => { const t = u.tauntBy && S.heroes[u.tauntBy]; return `Taunted: its single-target attacks must hit ${t ? t.name : 'the hero who taunted it'}${u.tauntGlobal ? ' while the Taunt lasts' : ' (next attack)'}.`; }},
    dmtouched:  {icon:'dmtouchedIcon', tip:n => `Ehh, He Touched Me: whenever an enemy hit removes Block from you, apply ${n > 1 ? n + ' Poison' : '1 Poison'} to a random enemy per Block removed.`},
    dmthief:    {icon:'dmthiefIcon', tip:n => `Drunken Thief: Absorb gives you +${n} Block for every Block it steals.`},
    dmhitback:  {icon:'dmhitbackIcon', tip:n => `Hit Back (${n} turn${n > 1 ? 's' : ''}): when an enemy hits your Block, the blocked damage is dealt back to it.`},
    dmrehab:    {icon:'dmrehabIcon', tip:(n, u) => `Rehab: your attacks deal +${u.dmRehabB || 1} damage per hit for ${n} more round${n > 1 ? 's' : ''}.`},
    dmfallback: {icon:'dmfallbackIcon', flag:true, tip:(n, u) => `Fallback: your attacks hit 1 additional time.${u.dmFallPois ? ` Every hit applies ${u.dmFallPois} Poison.` : ''}`},
    dmparty:    {icon:'dmpartyIcon', tip:n => `Afterparty: this turn every hit of every hero applies +${n} Poison.`},
    dmcombo:    {icon:'dmcomboIcon', tip:(n, u) => { const m = [...new Set(((u && u.dmCombo) || []).flatMap(q => String(q.opt || '').split('|')))].map(id => (DRUNK_OPTS.off.find(o => o.id === id) || {name:id}).name); return `Hiccup Combo: whenever an ally plays a card this turn, the hit repeats on a random enemy (${n} left).${m.length ? ' Mode: ' + m.join(', ') + '.' : ''}`; }},
    dmdelay:    {icon:'dmdelayIcon', tip:n => `Afterparty Strike: ${n} hits at the start of your next turn.`},
  });
  Object.assign(STATUS_LABEL, {taunted:'Taunted', dmtouched:'Ehh, He Touched Me', dmthief:'Drunken Thief', dmhitback:'Hit Back', dmrehab:'Rehab', dmfallback:'Fallback', dmparty:'Afterparty', dmcombo:'Hiccup Combo', dmdelay:'Afterparty Strike'});
  DEBUFF_SET.add('taunted'); if(typeof ENEMY_DEBUFFS !== 'undefined' && !ENEMY_DEBUFFS.includes('taunted')) ENEMY_DEBUFFS.push('taunted');
  GLOSS_STATUS.push(['tauntedIcon', 'Taunted', 'Debuff on an enemy: its single-target attacks must hit the hero who taunted it. Area and Splash attacks are unchanged. A normal Taunt puts it on all enemies; "You Wanna Fight?" only on the enemies it hits (for their next attack). Every Taunt only works from the front position.']);
}
const LOCK_SVG = '<svg viewBox="0 0 24 26"><path d="M7 11 V8 a5 5 0 0 1 10 0 V11" fill="none" stroke="#e8e0d0" stroke-width="2.6"/><rect x="3.5" y="11" width="17" height="13" rx="2.5" fill="#d8a83a" stroke="#4a3008" stroke-width="1.8"/><circle cx="12" cy="17" r="2" fill="#4a3008"/><path d="M12 18 v3" stroke="#4a3008" stroke-width="1.8"/></svg>';
SVG.eclipseIcon = '<svg width="18" height="18" viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="#ffb02a"/><circle cx="24" cy="17" r="14" fill="#1a1020"/><path d="M6 20 h3 M31 20 h3 M20 4 v3 M20 33 v3" stroke="#ffb02a" stroke-width="2.2"/></svg>';
STATUS.eclipse = {icon:'eclipseIcon', tip:n => `Eclipse: deals +${n} damage with every attack.`};
STATUS_LABEL.eclipse = 'Eclipse';
document.addEventListener('mousemove', ev => {                             // Schloss vor Unremovable-Buffs, solange eine passende Karte gehovert/gezogen wird
  let c = null; const el = ev.target && ev.target.closest && ev.target.closest('.card');
  if(el && el._card) c = el._card;
  else if(DRAG.active && DRAG.i >= 0){ const h = viewHero(); if(h && h.hand) c = h.hand[DRAG.i]; }
  const on = !!c && inCombat() && dmTouchesBuffs(c);
  if(document.body.classList.contains('lockview') !== on) document.body.classList.toggle('lockview', on);
}, true);
