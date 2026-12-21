/* === Paladin / Gladiator: Symbole, Status, Animationen === */
Object.assign(SVG, {
  thornAmpIcon: KRI('<circle cx="20" cy="20" r="15" fill="#ffd76a" opacity=".3"/><path d="M20 6 L23 17 L34 20 L23 23 L20 34 L17 23 L6 20 L17 17Z" fill="#3a7a2a" stroke="#1a3a0a" stroke-width="1.6"/><path d="M28 6 l6 -2 M34 12 l3 -4" stroke="#ff6a3a" stroke-width="2.2" stroke-linecap="round"/>'),
  enduringIcon: KRI('<path d="M20 4 L33 9 V20 Q33 31 20 37 Q7 31 7 20 V9Z" fill="#6a6e78" stroke="#1a1e28" stroke-width="2"/><path d="M4 16 Q14 8 22 15 Q30 22 37 13" stroke="#3a7a2a" stroke-width="2.6" fill="none"/><path d="M10 11 l-2 -3 M20 12 l0 -4 M30 17 l2 -3" stroke="#c8e0a0" stroke-width="1.8" stroke-linecap="round"/>'),
  thornHaloIcon: KRI('<ellipse cx="20" cy="12" rx="12" ry="4" fill="none" stroke="#ffd76a" stroke-width="2.6"/><path d="M8 12 l-3 -3 M14 9 l-1 -4 M26 9 l1 -4 M32 12 l3 -3" stroke="#3a7a2a" stroke-width="2.2" stroke-linecap="round"/><path d="M20 18 L31 22 V29 Q31 35 20 38 Q9 35 9 29 V22Z" fill="#4a90e2" stroke="#0a2a4a" stroke-width="1.8"/>'),
  divBastionIcon: KRI('<path d="M8 36 V14 H13 V9 H18 V14 H22 V9 H27 V14 H32 V36Z" fill="#c8ccd4" stroke="#3a3e48" stroke-width="2"/><path d="M15 24 h10 M20 19 v10" stroke="#7dff9a" stroke-width="3.2" stroke-linecap="round"/>'),
  unbreakIcon: KRI('<path d="M20 4 L33 9 V20 Q33 31 20 37 Q7 31 7 20 V9Z" fill="#e8d080" stroke="#5a3a08" stroke-width="2"/><path d="M20 10 V31 M12 18 H28" stroke="#c41a1a" stroke-width="3.6" stroke-linecap="round"/>'),
  retIncIcon: KRI('<circle cx="20" cy="20" r="16" fill="#ff8a3a" opacity=".25"/><path d="M20 3 L24 16 L37 20 L24 24 L20 37 L16 24 L3 20 L16 16Z" fill="#3a7a2a" stroke="#ffd76a" stroke-width="1.8"/><circle cx="20" cy="20" r="4" fill="#ffd76a"/>'),
  celFortIcon: KRI('<path d="M7 34 V14 H12 V9 H17 V14 H23 V9 H28 V14 H33 V34Z" fill="#c8ccd4" stroke="#3a3e48" stroke-width="2"/><ellipse cx="12" cy="35" rx="9" ry="3.4" fill="#f4f8fc"/><ellipse cx="28" cy="36" rx="10" ry="3.4" fill="#f4f8fc"/><path d="M20 2 V8 M17 5 H23" stroke="#ffe27a" stroke-width="2" stroke-linecap="round"/>'),
  guardAvatarIcon: KRI('<circle cx="20" cy="20" r="16" fill="#ffe27a" opacity=".3"/><path d="M8 20 Q2 10 10 6 Q12 14 16 16 M32 20 Q38 10 30 6 Q28 14 24 16" fill="#fff6c8" stroke="#8a7a4a" stroke-width="1.6"/><path d="M20 12 L28 16 V23 Q28 30 20 34 Q12 30 12 23 V16Z" fill="#4a90e2" stroke="#0a2a4a" stroke-width="1.8"/>'),
  vowHealIcon: KRI('<path d="M20 34 Q6 24 7 14 Q8 7 14 8 Q18 8 20 12 Q22 8 26 8 Q32 7 33 14 Q34 24 20 34Z" fill="#e8d080" stroke="#5a3a08" stroke-width="2"/><path d="M14 19 h12 M20 13 v12" stroke="#2a8a3a" stroke-width="3" stroke-linecap="round"/>'),
  bastionThornsIcon: KRI('<path d="M8 34 V14 H13 V9 H18 V14 H22 V9 H27 V14 H32 V34Z" fill="#8a8e98" stroke="#2a2e38" stroke-width="2"/><path d="M4 22 l4 2 M36 22 l-4 2 M8 30 l-4 2 M32 30 l4 2 M20 4 v5" stroke="#3a7a2a" stroke-width="2.6" stroke-linecap="round"/>'),
  gcounterIcon: KRI('<path d="M20 4 L33 9 V20 Q33 31 20 37 Q7 31 7 20 V9Z" fill="#c99536" stroke="#5a3e12" stroke-width="2"/><path d="M12 28 L28 12" stroke="#f4f8fc" stroke-width="3.6" stroke-linecap="round"/><path d="M26 10 L31 9 L30 14Z" fill="#f4f8fc"/>'),
  oathIcon: KRI('<path d="M4 20 Q12 10 20 20 Q28 30 36 20" stroke="#ffe27a" stroke-width="3" fill="none"/><circle cx="8" cy="20" r="5" fill="#4a90e2" stroke="#0a2a4a" stroke-width="1.6"/><circle cx="32" cy="20" r="5" fill="#e8d080" stroke="#5a3a08" stroke-width="1.6"/>'),
});
Object.assign(STATUS, {
  thornAmp:   {icon:'thornAmpIcon',   tip:n => `Retributive Aura (buff): your Thorns deal ${n}% more damage.`},
  enduring:   {icon:'enduringIcon',   flag:true, tip:n => `Enduring Thorns (buff): your Thorns no longer disappear at the start of your turn${n >= 2 ? ' and gain +2 whenever you end your turn' : ''}.`},
  thornHalo:  {icon:'thornHaloIcon',  tip:n => `Thorned Halo (buff): whenever you gain Block, gain Thorns equal to ${n}% of it.`},
  divBastion: {icon:'divBastionIcon', tip:n => `Divine Bastion (buff): whenever you gain Block, heal ${n}% of it.`},
  unbreak:    {icon:'unbreakIcon',    flag:true, tip:n => `Unbreakable Faith (buff): falling below 50% HP (once per turn) grants ${n >= 2 ? 20 : 15} Block and ${n >= 2 ? 15 : 10} Thorns.`},
  retInc:     {icon:'retIncIcon',     flag:true, tip:n => `Retribution Incarnate (buff): +${n >= 2 ? 75 : 50}% Thorns gained, Thorns deal double damage, +${n >= 2 ? 7 : 5} Thorns at the start of each turn.`},
  celFort:    {icon:'celFortIcon',    flag:true, tip:n => `Celestial Fortress (buff): Taunting gives ALL heroes ${n >= 2 ? 15 : 10} Block; gaining Block gives ${n >= 2 ? 7 : 5} Thorns.`},
  guardAvatar:{icon:'guardAvatarIcon',flag:true, tip:n => `Avatar of the Guardian (buff): Taunts +${n >= 2 ? 2 : 1} turn, +${n >= 2 ? 75 : 50}% Block, +${n >= 2 ? 8 : 5} Thorns when an ally takes damage, heal ${n >= 2 ? 8 : 5} when hit.`},
  vowHeal:    {icon:'vowHealIcon',    tip:n => `Sacred Vow: while Taunting, heal ${n} HP whenever you are hit.`},
  bastionThorns:{icon:'bastionThornsIcon', tip:n => `Last Bastion: while Taunting, gain ${n} Thorns whenever you are hit.`},
  gcounter:   {icon:'gcounterIcon',   tip:n => `Counterstrike: your first Attack this turn deals +${n} damage (added once, to its first hit).`},
});
Object.assign(STATUS_LABEL, {thornAmp:'Retributive Aura', enduring:'Enduring Thorns', thornHalo:'Thorned Halo', divBastion:'Divine Bastion', unbreak:'Unbreakable Faith', retInc:'Retribution Incarnate', celFort:'Celestial Fortress', guardAvatar:'Avatar of the Guardian', vowHeal:'Sacred Vow', bastionThorns:'Last Bastion', gcounter:'Counterstrike'});
GLOSS_STATUS.push(['gcounterIcon', 'Counterstrike (Gladiator)', 'Passive: at the end of his turn, 33% of the Gladiator\'s Block becomes bonus damage for his first Attack of the next turn – added once, to its first hit.'],
  ['oathIcon', "Guardian's Oath", 'Damage the chosen ally takes is split equally between it and the Paladin.']);
function plExorciseFx(t){                                               // Exorzismus: Lichtstrahl von oben, Buff-Symbole lösen sich auf
  if(gxOff() || !t.el) return;
  const beam = AX.put(t, '<i style="position:absolute;left:-14px;bottom:-30px;width:28px;height:180px;border-radius:14px;background:linear-gradient(rgba(255,246,208,0),rgba(255,233,168,.55) 50%,rgba(255,250,228,.85));filter:blur(2px);transform-origin:50% 100%"></i>', {at:'top', dy:40, z:24});
  beam.firstChild.animate([{transform:'scaleY(0)', opacity:0}, {transform:'scaleY(1)', opacity:1, offset:.3}, {transform:'scaleY(1)', opacity:0}], {duration:620, fill:'both'}); setTimeout(() => beam.remove(), 700);
  AX.sparks(t, ['#fff6d0', '#ffd76a', '#ffffff'], 9, {dir:-Math.PI / 2, spread:2.4, dist:60, sz:4, shape:'glint', delay:120, dur:700});
}
function plOathFx(p, a, hit){                                           // Guardian's Oath: goldenes Band zwischen Paladin und Verbündetem
  if(gxOff() || !p || !a || !p.el || !a.el) return;
  AX.streak(p, a, '', {h:6, dur:hit ? 360 : 600, c:'#ffe27a', cls:'pl-oath'});
  AX.flash(p, '#ffe27a', {b:1.12, r:10, delay:hit ? 100 : 300});
}
function plCounterFx(h){
  if(gxOff() || !h.el) return;
  const sh = '<svg viewBox="-20 -24 40 48" width="40" height="48"><path d="M0 -22 L18 -15 V0 Q18 15 0 22 Q-18 15 -18 0 V-15Z" fill="#c99536" stroke="#5a3e12" stroke-width="2.2"/><path d="M-9 9 L9 -9" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg>';
  AX.icon(h, sh, [{transform:'scale(.4)', opacity:0}, {transform:'scale(1.1)', opacity:1, offset:.3}, {transform:'scale(1) translateY(-10px)', opacity:0}], 800, {at:'top', dx:-36, dy:24, z:27});
}
/* Gladiator */
Object.assign(SVG, {
  veteranIcon: KRI('<path d="M20 4 L33 9 V20 Q33 31 20 37 Q7 31 7 20 V9Z" fill="#c99536" stroke="#5a3e12" stroke-width="2"/><path d="M13 22 L20 15 L27 22" stroke="#fff2c0" stroke-width="3" fill="none" stroke-linecap="round"/>'),
  arenaGuardIcon: KRI('<path d="M20 4 L33 9 V20 Q33 31 20 37 Q7 31 7 20 V9Z" fill="#4a90e2" stroke="#0a2a4a" stroke-width="2"/><path d="M14 20 h12 M20 14 v12" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'),
  arenaDomIcon: KRI('<path d="M8 20 L12 8 L17 14 L20 4 L23 14 L28 8 L32 20Z" fill="#f3cf7a" stroke="#5a3e12" stroke-width="1.8"/><circle cx="20" cy="29" r="7" fill="#4ab0ff" stroke="#0a3a6a" stroke-width="1.8"/>'),
  ironGladIcon: KRI('<path d="M20 4 L33 9 V20 Q33 31 20 37 Q7 31 7 20 V9Z" fill="#8a8e98" stroke="#2a2e38" stroke-width="2"/><path d="M12 24 L26 10" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><path d="M26 28 h8 M30 24 v8" stroke="#ffd04a" stroke-width="2.6" stroke-linecap="round"/>'),
  glEndureIcon: KRI('<path d="M20 4 L33 9 V20 Q33 31 20 37 Q7 31 7 20 V9Z" fill="#c99536" stroke="#5a3e12" stroke-width="2"/><path d="M13 14 L19 21 L15 25 L22 31" stroke="#3a2a10" stroke-width="1.8" fill="none"/><path d="M24 20 h8 M28 16 v8" stroke="#7ab8ff" stroke-width="2.6" stroke-linecap="round"/>'),
  colChampIcon: KRI('<path d="M6 34 V16 L20 8 L34 16 V34Z" fill="#c8a878" stroke="#5a3e12" stroke-width="2"/><path d="M10 34 V20 M16 34 V20 M24 34 V20 M30 34 V20" stroke="#8a6a3a" stroke-width="2"/><path d="M14 8 L20 2 L26 8" stroke="#f3cf7a" stroke-width="2.4" fill="none"/>'),
  unbChampIcon: KRI('<path d="M20 4 L33 9 V20 Q33 31 20 37 Q7 31 7 20 V9Z" fill="#c99536" stroke="#5a3e12" stroke-width="2"/><path d="M20 10 V30 M13 18 H27" stroke="#c41a1a" stroke-width="3.2" stroke-linecap="round"/><circle cx="31" cy="31" r="6" fill="#4ab0ff" stroke="#0a3a6a" stroke-width="1.6"/>'),
  mocIcon: KRI('<path d="M8 32 L28 12" stroke="#e8ecf2" stroke-width="4" stroke-linecap="round"/><path d="M32 32 L12 12" stroke="#e8ecf2" stroke-width="4" stroke-linecap="round"/><circle cx="20" cy="22" r="5" fill="#ff8a3a"/>'),
  counterhitIcon: KRI('<path d="M16 4 L28 9 V20 Q28 31 16 37 Q4 31 4 20 V9Z" fill="#4a90e2" stroke="#0a2a4a" stroke-width="2"/><path d="M22 18 Q30 10 37 16 M32 12 L37 16 L32 19" stroke="#ff8a3a" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  kingArenaIcon: KRI('<path d="M6 26 L9 10 L15 18 L20 6 L25 18 L31 10 L34 26Z" fill="#f3cf7a" stroke="#5a3e12" stroke-width="2"/><path d="M6 31 H34" stroke="#f3cf7a" stroke-width="3.4" stroke-linecap="round"/>'),
});
Object.assign(STATUS, {
  veteran:   {icon:'veteranIcon',   tip:n => `Arena Veteran (buff): your first Attack each turn deals +${n} damage.`},
  arenaGuard:{icon:'arenaGuardIcon',tip:n => `Arena Guard: if an enemy attacks you before your next turn, gain ${n} Block.`},
  arenaDom:  {icon:'arenaDomIcon',  tip:n => `Arena Dominance: the first time an enemy attacks you this turn, gain ${n} Energy.`},
  ironGlad:  {icon:'ironGladIcon',  tip:n => `Iron Gladiator (buff): whenever you gain Block, your next damage card gains +${n} damage.`},
  glEndure:  {icon:'glEndureIcon',  tip:n => `Gladiator's Endurance (buff): whenever you take damage while you have Block, gain ${n} Block at the start of your next turn.`},
  colChamp:  {icon:'colChampIcon',  flag:true, tip:n => `Colosseum Champion (buff): on kill gain ${n >= 2 ? 15 : 10} Block, your next damage card +${n >= 2 ? 15 : 10} damage.`},
  unbChamp:  {icon:'unbChampIcon',  flag:true, tip:n => `Unbreakable Champion (buff): the first time each turn you fall below 50% HP, gain ${n >= 2 ? 30 : 20} Block and ${n >= 2 ? 2 : 1} Energy.`},
  moc:       {icon:'mocIcon', show:(n, u) => `${(u && u.kxMoc) || 0}/${n}`, tip:(n, u) => `Master of Combat (buff): every ${n === 2 ? 'second' : 'third'} Attack gains Crit and +10 damage. Count: ${(u && u.kxMoc) || 0}/${n}.`},
  counterhit:{icon:'counterhitIcon',tip:n => `Counterhit (buff): when you are attacked and still have Block, deal ${n}% of your remaining Block back to the attacker.`},
  kingArena: {icon:'kingArenaIcon', flag:true, tip:n => `King of the Arena (buff): gaining Block: next damage card +${n >= 2 ? 3 : 2}; dealing Attack damage: +${n >= 2 ? 5 : 3} Block; kill: +${n >= 2 ? 2 : 1} Energy.`},
});
Object.assign(STATUS_LABEL, {veteran:'Arena Veteran', arenaGuard:'Arena Guard', arenaDom:'Arena Dominance', ironGlad:'Iron Gladiator', glEndure:"Gladiator's Endurance", colChamp:'Colosseum Champion', unbChamp:'Unbreakable Champion', moc:'Master of Combat', counterhit:'Counterhit', kingArena:'King of the Arena'});
