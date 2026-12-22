/* ===== Gladiator: Duel (01.12.) =====
   Duel X (Debuff auf einem Gegner, vom Gladiator): Der Gegner greift mit Einzelziel-Angriffen (normal, Front, Back, Splash, Pierce) immer den
   Gladiator an – egal wo er steht. Angriffe des Gladiators gegen ihn: +X Schaden pro Treffer (nicht verdoppelt). Pro Gladiator nur ein Duell,
   ein neues ersetzt das alte; hält bis der Gegner stirbt. Victory: löst aus, wenn der Duellgegner stirbt (egal wer ihn tötet).
   Daten: e.c3duel = {by, n, sc (andere Gegner −% Schaden), sd (Sudden Death: Crit gegen ihn, +25 % von ihm)}; Anzeige e.status.c3duel. */
function c3DuelOf(h){ return h ? (S.enemies || []).find(e => !e.dead && e.c3duel && e.c3duel.by === h.id) || null : null; }
/* Duel geht vor Taunt: Ist ein Gegner im Duel (Gladiator lebt und steht in der Formation), greift er den Gladiator an, auch wenn ein Taunt aktiv ist.
   Alle anderen Gegner bleiben normal getauntet. Endet das Duel (Tod/Ersatz) oder der Gladiator faellt, gilt fuer den Gegner wieder der Taunt.
   Rein abgeleitet aus dem Spielzustand (e.c3duel, Formation) – keine Zufallswerte, kein Zusatzzustand, daher auf allen Clients gleich. */
function c3DuelTaunter(e){ const D = e && !e.dead && !e.hero && e.c3duel, g = D && S.heroes[D.by]; return g && !g.dead && formationLiving().includes(g) ? g : null; }
function c3TauntTgt(e){ return c3DuelTaunter(e) || tauntHero(); }
function c3DuelSync(e){ if(!e || e.hero) return; if(e.c3duel && !e.dead) e.status.c3duel = e.c3duel.n; else delete e.status.c3duel; }
function c3DuelSet(h, e, n, o = {}){
  if(!h || !e || e.dead || e.hero || !n) return;
  for(const x of S.enemies || []) if(x !== e && x.c3duel && x.c3duel.by === h.id){ delete x.c3duel; c3DuelSync(x); if(!PREVIEW) updateUnit(x); }
  const fresh = !(e.c3duel && e.c3duel.by === h.id);
  if(fresh) e.c3duel = {by:h.id, n:0};
  const D = e.c3duel; D.n += n;
  if(o.sc) D.sc = Math.max(D.sc || 0, o.sc);
  if(o.sd) D.sd = true;
  c3DuelSync(e);
  if(!PREVIEW){ updateUnit(e); if(fresh) try { c3DuelFx(h, e); } catch(x){} }
}
function c3DuelVictory(h, dead){
  if(!h || h.dead || !inCombat()) return;
  const td = h.status.c3todeath || 0, ud = h.status.c3undef || 0;
  if(!td && !ud) return;
  if(!PREVIEW) try { c3VictoryFx(h); } catch(x){}
  if(td){ c3Energy(h, 1); drawCards(h, td);
    const tg = alive().filter(x => x !== dead).sort((a, b) => b.hp - a.hp)[0]; if(tg) c3DuelSet(h, tg, td + 3); }
  if(ud){ applyStatus(h, 'strength', ud); gainBlock(h, typeof undefBlk === 'function' ? undefBlk(h, ud) : 8 + (ud - 3) * 4); }
  if(!PREVIEW) updateUnit(h);
}
/* Feinde ziehen: Duellgegner greift den Gladiator an; Single Combat / Sudden Death ändern den Schaden */
{ const _at = atkTargets; atkTargets = function(e, it){
    let r = _at.apply(this, arguments);
    try {
      const D = e && e.c3duel, g = D && S.heroes[D.by], type = atkOf(it) || 'normal', L = formationLiving();
      if(g && !g.dead && type !== 'aoe' && L.includes(g) && r.length){
        const j = L.indexOf(g);
        if(type === 'pierce') r = [[g, 1], ...(L[j + 1] ? [[L[j + 1], 0.5]] : [])];
        else if(type === 'splash') r = [[g, 1], ...[L[j - 1], L[j + 1]].filter(Boolean).map(x => [x, 0.5])];
        else r = [[g, 1]];
      }
      r = r.map(([u, f]) => { for(const x of S.enemies || []){ const X = x.c3duel; if(!X || x.dead || X.by !== u.id) continue;
          if(x === e && X.sd) f *= 1.25; if(x !== e && X.sc) f *= 1 - X.sc; } return [u, f]; });
    } catch(x){}
    return r; }; }
/* Treffer des Gladiators: +Duel pro Treffer, Crit bei Sudden Death / Feint */
{ const _hitD = krHit; krHit = function(h, s, t, K, amount){
    const D = K.atk && t && t.c3duel && t.c3duel.by === h.id ? t.c3duel : null; let pc = K.crit2;
    if(D){ amount += D.n * (s.ax && s.ax.c3duel3 ? 3 : 1);
      if(D.sd || h.c3feintCrit === t.id){ K.crit2 = true; if(h.c3feintCrit === t.id) K.c3feintUsed = true; } }
    try { return _hitD.call(this, h, s, t, K, amount); } finally { if(D) K.crit2 = pc; } }; }
{ const _ohD = krOnHit; krOnHit = function(h, s, t, K, dealt){
    const r = _ohD.apply(this, arguments);
    try { if(K.atk && s.ax && s.ax.c3press && t && !t.dead && t.c3duel && t.c3duel.by === h.id){ t.c3duel.n += s.ax.c3press; c3DuelSync(t); if(!PREVIEW) updateUnit(t); } } catch(x){}
    return r; }; }
{ const _poD = krPost; krPost = async function(h, c, s, d, K){
    const r = await _poD.apply(this, arguments);
    if(K.c3feintUsed) delete h.c3feintCrit;
    return r; }; }
/* Feint: greift der Duellgegner vor dem nächsten Zug an → nächster Angriff gegen ihn crittet */
{ const _ddD = dealDamage; dealDamage = function(t, amount){
    try { const a = S.actor; if(t && t.hero && a && !a.hero && a.c3duel && a.c3duel.by === t.id && t.c3feintR === S.round && amount > 0) t.c3feintCrit = a.id; } catch(x){}
    return _ddD.apply(this, arguments); }; }
/* Victory: Duellgegner stirbt */
{ const _ke = killEnemy; killEnemy = function(e){
    const D = e && e.c3duel; const r = _ke.apply(this, arguments);
    try { if(D){ delete e.c3duel; c3DuelSync(e); c3DuelVictory(S.heroes[D.by], e); } } catch(x){ console.error(x); }
    return r; }; }

/* ---------- Karten ---------- */
const C3_DUELKW = ['Duel'], C3_VICKW = ['Duel', 'Victory (Gladiator)'];
c3Add({
  c3_gauntlet:{name:'Throw the Gauntlet', rarity:'common', cost:1, type:'skill', ax:{c3:'gduel', c3n:2, c3blk:5, needT:1}, up:{ax:{c3n:1, c3blk:3}}, upText:'Duel 3, 8 Block', c3kw:C3_DUELKW,
    c3txt:(s, x, b) => [`<b>Duel</b> ${C3V(x, b, 'c3n')} an enemy. Gain ${C3V(x, b, 'c3blk')} Block.`]},
  c3_lunge:{name:'Lunge', rarity:'common', cost:1, type:'attack', dmg:7, ax:{c3:'glunge'}, up:{dmg:3}, upText:'10 damage', c3kw:C3_DUELKW,
    c3txt:() => [C3K(!!(CND_CTX && CND_CTX.live && c3DuelOf(CND_CTX.h) && cndTargets().includes(c3DuelOf(CND_CTX.h))), 'If the target is your <b>Duel</b> opponent: draw 1 card.')]},
  c3_feint:{name:'Feint', rarity:'uncommon', cost:1, type:'block', selfOnly:true, block:8, ax:{c3:'gfeint'}, up:{block:4}, upText:'12 Block', c3kw:C3_DUELKW,
    c3txt:() => [C3K(null, 'If your <b>Duel</b> opponent attacks you before your next turn: your next Attack against it gains Crit.')]},
  c3_press:{name:'Press the Advantage', rarity:'uncommon', cost:2, type:'attack', dmg:6, hits:2, ax:{c3press:1}, up:{dmg:2}, upText:'8 damage twice', c3kw:C3_DUELKW,
    c3txt:() => ['Each hit on your <b>Duel</b> opponent raises its Duel by 1.']},
  c3_single:{name:'Single Combat', rarity:'rare', cost:2, type:'skill', ax:{c3:'gduel', c3n:4, c3sc:25, needT:1}, up:{ax:{c3n:2, c3sc:10}}, upText:'Duel 6, 35%', c3kw:C3_DUELKW,
    c3txt:(s, x, b) => [`<b>Duel</b> ${C3V(x, b, 'c3n')} an enemy. While this Duel lasts, all other enemies deal ${C3V(x, b, 'c3sc')}% less damage to you.`]},
  c3_todeath:{name:'To the Death', rarity:'rare', cost:2, type:'buff', buff:{key:'c3todeath', n:1}, up:{buffN:1}, upText:'Draw 2, Duel 5', c3kw:C3_VICKW,
    buffText:'Victory: gain 1 Energy, draw 1 card and <b>Duel</b> 4 the enemy with the most HP.', buffTextUp:'Victory: gain 1 Energy, draw <b class="up">2</b> cards and <b>Duel</b> <b class="up">5</b> the enemy with the most HP.'},
  c3_coup:{name:'Coup de Grâce', rarity:'epic', cost:3, type:'attack', dmg:22, ax:{c3duel3:1}, up:{dmg:6}, upText:'28 damage', c3kw:C3_DUELKW,
    c3txt:() => ['Against your <b>Duel</b> opponent, your Duel bonus counts triple.']},
  c3_thumbs:{name:'Thumbs Down', rarity:'epic', cost:1, type:'skill', exhaust:true, ax:{c3:'gthumbs', c3n:25, c3m:40, c3g:15}, up:{ax:{c3n:10, c3m:15}}, upText:'Below 35%, 55 damage', c3kw:C3_DUELKW,
    c3txt:(s, x, b) => [`If your <b>Duel</b> opponent is below ${C3V(x, b, 'c3n')}% HP: kill it (bosses take ${C3V(x, b, 'c3m')} damage instead) and gain ${C3V(x, b, 'c3g')} Gold.`]},
  c3_undefeated:{name:'Undefeated', rarity:'legendary', cost:4, type:'buff', buff:{key:'c3undef', n:3}, up:{buffN:1}, upText:'+4 damage, 12 Block', c3kw:C3_VICKW,
    buffText:'Victory: your Attacks deal +3 damage for the rest of the fight (Strength) and you gain 8 Block.', buffTextUp:'Victory: your Attacks deal <b class="up">+4</b> damage for the rest of the fight (Strength) and you gain <b class="up">12</b> Block.'},
  c3_sudden:{name:'Sudden Death', rarity:'legendary', cost:3, type:'skill', exhaust:true, ax:{c3:'gduel', c3n:10, c3sd:1, needT:1}, up:{ax:{c3n:3}}, upText:'Duel 13', c3kw:C3_DUELKW,
    c3txt:(s, x, b) => [`<b>Duel</b> ${C3V(x, b, 'c3n')} an enemy. Your Attacks against it gain Crit. Its attacks deal 25% more damage to you.`]},
}, 'knight', 'gladiator');
{ const _cdD = cardDesc; cardDesc = function(c){ let out = _cdD.apply(this, arguments); try { if(c && c.key === 'c3_thumbs') out = out.replace('<span class="tgt">Self only</span>', '<span class="tgt">Duel opponent</span>'); } catch(x){} return out; }; }   // Thumbs Down zielt automatisch auf den Duellgegner
C3H.gduel = {post:async (h, c, s, d, K) => { const e = K.c3t && !K.c3t.hero ? K.c3t : null; if(e) c3DuelSet(h, e, s.ax.c3n, {sc:(s.ax.c3sc || 0) / 100, sd:!!s.ax.c3sd}); if(s.ax.c3blk) gainBlock(h, s.ax.c3blk); }};
if(!GEM_FLEX.blk.fields.includes('c3blk')) GEM_FLEX.blk.fields.push('c3blk');
C3H.glunge = {pre:(h, c, s, d, t, r, K) => { K.c3lunge = !!(t && t.c3duel && t.c3duel.by === h.id); }, post:async (h, c, s, d, K) => { if(K.c3lunge) drawCards(h, 1); }};
C3H.gfeint = {post:async (h) => { h.c3feintR = S.round; }};
C3H.gthumbs = {need:(h) => c3DuelOf(h) ? '' : 'No Duel opponent',
  post:async (h, c, s, d, K) => { const e = c3DuelOf(h); if(!e) return;
    if(e.hp / e.maxHp * 100 < s.ax.c3n){ if(!PREVIEW) try { c3ThumbsFx(e); } catch(x){} if(!PREVIEW) await sleep(380);
      if(e.boss) c3OwnerHit(h, e, s.ax.c3m); else { e.block = 0; c3OwnerHit(h, e, e.hp); }
      if(e.hp <= 0 && !((K.killedSet = K.killedSet || new Set()).has(e))){ K.killedSet.add(e); K.killed = true; glOnKill(h); }   // zaehlt als Kill des Helden (King of the Arena, Colosseum Champion)
      c3Gold(h, s.ax.c3g || 15); } }};

/* ---------- Status, Glossar, Symbole ---------- */
const C3_DUEL_SW = (sz) => `<svg viewBox="0 0 40 40" width="${sz}" height="${sz}"><g stroke="#1a1208" stroke-width="1.6" stroke-linejoin="round">
  <g transform="rotate(45 20 20)"><path d="M18.4 4 L21.6 4 L21.6 25 L20 28 L18.4 25Z" fill="url(#c3dsB)"/><rect x="14" y="25" width="12" height="3" rx="1.2" fill="#e0b24a"/><rect x="18.5" y="28" width="3" height="6" fill="#7a3a1a"/><circle cx="20" cy="35.5" r="2" fill="#e0b24a"/></g>
  <g transform="rotate(-45 20 20)"><path d="M18.4 4 L21.6 4 L21.6 25 L20 28 L18.4 25Z" fill="url(#c3dsB)"/><rect x="14" y="25" width="12" height="3" rx="1.2" fill="#e0b24a"/><rect x="18.5" y="28" width="3" height="6" fill="#7a3a1a"/><circle cx="20" cy="35.5" r="2" fill="#e0b24a"/></g></g>
  <defs><linearGradient id="c3dsB" x1="0" x2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#cfd8e2"/><stop offset="1" stop-color="#8a96a4"/></linearGradient></defs></svg>`;
SVG.c3duelIcon = `<svg width="18" height="18" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#5a1414" opacity=".55"/>${C3_DUEL_SW(40).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</svg>`;
SVG.c3victoryIcon = `<svg width="18" height="18" viewBox="0 0 40 40"><path d="M8 28 Q6 14 14 8 M32 28 Q34 14 26 8" stroke="#6ab04a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M8 20 l-4 -2 M9 14 l-4 -3 M32 20 l4 -2 M31 14 l4 -3" stroke="#8ad06a" stroke-width="2.4" stroke-linecap="round"/><path d="M14 30 L20 14 L26 30 L20 26Z" fill="#ffd24a" stroke="#6a4a08" stroke-width="1.4"/></svg>`;
SVG.c3undefIcon = `<svg width="18" height="18" viewBox="0 0 40 40"><path d="M20 4 L33 9 V19 Q33 30 20 36 Q7 30 7 19 V9Z" fill="#c9a24a" stroke="#4a3208" stroke-width="2"/><path d="M13 20 L18 25 L28 14" stroke="#fff6d0" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
Object.assign(STATUS, {
  c3duel:{icon:'c3duelIcon', tip:(n, u) => { const D = u && u.c3duel || {}, g = S.heroes[D.by], nm = g ? (typeof heroLabel === 'function' ? heroLabel(g.id) : g.name) : 'the Gladiator';
    return `Duel ${n}: attacks ${nm} with every single-target attack, wherever ${nm} stands. ${nm.replace(/^the /, 'The ')}'s Attacks deal +${n} damage per hit against it.` + (D.sc ? ` Other enemies deal ${Math.round(D.sc * 100)}% less damage to ${nm}.` : '') + (D.sd ? ` Sudden Death: ${nm.replace(/^the /, 'The ')}'s Attacks against it Crit, its attacks deal 25% more damage to ${nm}.` : '') + ' Lasts until it dies.'; }},
  c3todeath:{icon:'c3victoryIcon', tip:n => `To the Death (buff): Victory – gain 1 Energy, draw ${n} card${n > 1 ? 's' : ''} and Duel ${n + 3} the enemy with the most HP.`},
  c3undef:{icon:'c3undefIcon', tip:n => `Undefeated (buff): Victory – gain ${n} Strength and ${8 + (n - 3) * 4} Block.`},
});
Object.assign(STATUS_LABEL, {c3duel:'Duel', c3todeath:'To the Death', c3undef:'Undefeated'});
DEBUFF_SET.add('c3duel'); if(!ENEMY_DEBUFFS.includes('c3duel')) ENEMY_DEBUFFS.push('c3duel');
try { if(typeof LOCKED_BUFFS !== 'undefined' && LOCKED_BUFFS.add) LOCKED_BUFFS.add('c3duel'); } catch(e){}
GLOSS_STATUS.push(
  ['c3duelIcon', 'Duel', 'Debuff on one enemy (Gladiator). The enemy attacks the Gladiator with every single-target attack (normal, Front, Back, Splash, Pierce) – no matter where the Gladiator stands. Area attacks still hit everyone. The Gladiator\'s Attacks against it deal +X damage per hit. Only one Duel at a time: a new Duel replaces the old one. It lasts until the enemy dies.'],
  ['c3victoryIcon', 'Victory (Gladiator)', 'Triggers when your Duel opponent dies – no matter who kills it.']);
/* Duell-Abzeichen: zwei gekreuzte Schwerter drehen sich unter dem Gegnernamen (zu Fuessen), solange das Duell laeuft – dort ueberlagert es weder HP-Leiste, Block-Schild, Intent noch Statuszeile; das Statussymbol bleibt zusaetzlich */
{ const _uuD = updateUnit; updateUnit = function(u){
    try { if(u && !u.hero) c3DuelSync(u); } catch(e){}
    const r = _uuD.apply(this, arguments);
    try { if(!PREVIEW && u && !u.hero && u.el){ let b = u.el.querySelector(':scope > .c3duelb');
      if(u.c3duel && !u.dead){ if(!b){ b = document.createElement('div'); b.className = 'c3duelb'; b.innerHTML = `<i class="rg"></i><span class="sw">${C3_DUEL_SW(24)}</span>`; u.el.appendChild(b); }
        b.classList.toggle('sd', !!u.c3duel.sd); }
      else if(b) b.remove(); } } catch(e){}
    return r; }; }
function c3DuelFx(h, e){
  try { AX.flash(e, '#ff5a3a', {b:1.2}); AX.sparks(e, ['#ffd24a', '#ff8a5a', '#fff'], 10, {dist:34, sz:3, shape:'glint', dur:520}); } catch(x){}
  try { AUDIO.sfx('atk', {k:'gladiator', n:1}); } catch(x){}
}
function c3VictoryFx(h){ try { AX.flash(h, '#ffd24a', {b:1.3}); AX.sparks(h, ['#ffd24a', '#fff6d0', '#8ad06a'], 12, {dist:36, sz:3, shape:'glint', dur:620}); } catch(x){} }
function c3ThumbsFx(e){ try { AX.flash(e, '#ff2a2a', {b:1.5}); } catch(x){} }

/* Kartenbilder */
{ const bg = (c, o = .22) => `<circle cx="27" cy="27" r="24" fill="${c}" opacity="${o}"/>`;
  const sword = (x, y, r, s = 1, c = '#dfe6ee') => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-2 10 L-2 -16 L0 -21 L2 -16 L2 10Z" fill="${c}" stroke="#2a3038" stroke-width="1.3"/><rect x="-6" y="10" width="12" height="3" rx="1" fill="#d8a83a" stroke="#4a3208" stroke-width="1"/><rect x="-1.5" y="13" width="3" height="6" fill="#6a3a1a"/></g>`;
  const glove = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 8 L-9 -4 Q-9 -10 -5 -10 L-5 -14 Q-5 -17 -2 -17 Q1 -17 1 -14 L1 -15 Q1 -18 4 -18 Q7 -18 7 -15 L7 -12 Q10 -12 10 -9 L10 4 Q10 10 4 12 L-6 12Z" fill="#8a96a4" stroke="#2a3038" stroke-width="1.5"/><path d="M-9 8 H10" stroke="#5a6470" stroke-width="2"/></g>`;
  const thumb = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-8 -10 H6 Q10 -10 10 -6 V4 Q10 8 6 8 H-8Z" fill="#e0b088" stroke="#4a2a18" stroke-width="1.6"/><path d="M-2 8 V20 Q-2 24 2 24 Q6 24 6 20 V8" fill="#e0b088" stroke="#4a2a18" stroke-width="1.6"/><path d="M-8 -4 H8 M-8 2 H8" stroke="#a87858" stroke-width="1.2"/></g>`;
  const A = {
    c3_gauntlet:`${bg('#d8a83a')}${glove(24, 26, 1.15)}<path d="M36 40 l6 6 M40 38 l8 2 M34 44 l2 7" stroke="#ffd24a" stroke-width="2" stroke-linecap="round"/>`,
    c3_lunge:`${bg('#e04a3a')}${sword(27, 27, 60, 1.25)}<path d="M8 40 Q18 34 30 30" stroke="#fff" stroke-width="1.6" opacity=".6" fill="none"/><path d="M6 34 Q14 30 22 28" stroke="#fff" stroke-width="1.2" opacity=".45" fill="none"/>`,
    c3_feint:`${bg('#5a8ae0')}<path d="M27 8 L40 13 V24 Q40 36 27 43 Q14 36 14 24 V13Z" fill="#8ab8ff" stroke="#1a3a6a" stroke-width="2"/>${sword(34, 28, -35, .8)}<path d="M10 20 Q6 27 10 34" stroke="#cfe0ff" stroke-width="2" fill="none" opacity=".7"/>`,
    c3_press:`${bg('#e04a3a')}${sword(20, 28, 35, 1)}${sword(34, 28, 35, 1)}<path d="M44 14 l4 -4 M46 20 l6 -1" stroke="#ffd24a" stroke-width="2" stroke-linecap="round"/>`,
    c3_single:`${bg('#b03a3a')}<circle cx="27" cy="27" r="17" fill="none" stroke="#e0b24a" stroke-width="2" stroke-dasharray="4 3"/>${sword(27, 27, 45, .95)}${sword(27, 27, -45, .95)}`,
    c3_todeath:`${bg('#5a1414', .45)}<path d="M14 40 Q27 30 40 40" stroke="#6a1a1a" stroke-width="3" fill="none"/>${sword(27, 24, 0, 1.2, '#e8d8d8')}<path d="M18 44 Q27 38 36 44" stroke="#c22" stroke-width="2.2" fill="none"/>`,
    c3_coup:`${bg('#e2bd52')}${sword(27, 26, 180, 1.3)}<path d="M12 44 H42" stroke="#6a4a18" stroke-width="3"/><path d="M27 44 l-8 4 M27 44 l8 4" stroke="#ffd24a" stroke-width="1.6"/>`,
    c3_thumbs:`${bg('#8a2a2a')}${thumb(27, 22, 1)}<path d="M10 12 Q14 8 18 12 M36 12 Q40 8 44 12" stroke="#e2bd52" stroke-width="1.8" fill="none"/>`,
    c3_undefeated:`${bg('#e2bd52', .3)}<path d="M27 7 L41 12 V23 Q41 36 27 44 Q13 36 13 23 V12Z" fill="#c9a24a" stroke="#4a3208" stroke-width="2"/><path d="M14 18 Q8 10 12 4 M40 18 Q46 10 42 4" stroke="#6ab04a" stroke-width="2.4" fill="none"/>${sword(27, 26, 0, .8)}`,
    c3_sudden:`${bg('#2a0a0a', .55)}${sword(27, 27, 45, 1.05, '#ffcfcf')}${sword(27, 27, -45, 1.05, '#ffcfcf')}<circle cx="27" cy="27" r="6" fill="#d8182a" stroke="#3a0808" stroke-width="1.6"/><path d="M24 25 h1.5 M28.5 25 h1.5 M24.5 30 Q27 28.5 29.5 30" stroke="#2a0606" stroke-width="1.2"/>`,
  };
  for(const k in A){ CARD_ART[k] = A[k]; SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${A[k]}</svg>`; } }
try { ['c3_todeath', 'c3_undefeated'].forEach(k => C3_RADIUS_NONE.add(k)); } catch(e){}
