/* === Street Fighter at Night, 01.01.2027: zwei weitere Bribed-Karten (nach sf_gold.js) ===
   Settle Out of Court tauscht Deserves a Beating gegen laengeres Bribed, Breach of Contract baut Deserves a Beating auf, solange das Ziel Bribed ist (Status sfFine, endet mit Bribed). Bilder: sf_bribe2_art.js, Ausspielen: card_anim/nightfighter2.js */
{
const BR = 'Bribed', DB = 'Deserves a Beating';
const V = (x, b, k) => `<b${(x[k] || 0) > b(k) ? ' class="up"' : ''}>${x[k]}</b>`;
const cndOwed = text => cnd(!!(CND_CTX && CND_CTX.live && CND_CTX.s && (() => { try { return cndTargets().some(e => (e.status.owed || 0) >= 3); } catch(e){ return false; } })()), text);
const C = {};
/* Deserves a Beating gegen laengeres Bribed tauschen, ohne Gold */
C.sfg_settle = {name:'Settle Out of Court', rarity:'uncommon', cost:1, type:'skill', ax:{c3:'sfsettle', needT:1, sfBr:1, sfDrop:2}, up:{ax:{sfDrop:1}}, upText:'Up to 3 times', c3kw:[BR, DB],
  c3txt:(s, x, b) => [`Apply ${V(x, b, 'sfBr')} ${BR}.`, cndOwed(`Remove 3 ${DB} from the target to apply 1 more ${BR}, up to ${V(x, b, 'sfDrop')} times.`)]};
/* Wer das Geld nimmt und trotzdem zuschlaegt, sammelt Deserves a Beating */
C.sfg_breach = {name:'Breach of Contract', rarity:'rare', cost:1, type:'skill', ax:{c3:'sfbreach', needT:1, sfPay:10, sfBr:2, sfFineN:5}, up:{ax:{sfFineN:3}}, upText:'8 Deserves a Beating', c3kw:[BR, DB],
  c3txt:(s, x, b) => [`Pay ${x.sfPay} Gold.`, `Apply ${V(x, b, 'sfBr')} ${BR}.`, `While ${BR}, the target gets ${V(x, b, 'sfFineN')} ${DB} each time it attacks.`]};
for(const k in C){ C[k].spec = 'nightfighter'; C[k].sfGold = true; }
const A = window.SFG2_ARTS;
addExpansion(C, A);
for(const k in A) SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${CARD_ART[k]}</svg>`;
SVG.sfFineIcon = '<svg width="18" height="18" viewBox="0 0 40 40"><path d="M9 4H31V31Q31 36 26 36H8Q13 35 13 30V8Q13 4 9 4Z" fill="#f0e4c8" stroke="#0a0614" stroke-width="2.4" stroke-linejoin="round"/><path d="M17 11H27M17 16H27M17 21H23" stroke="#8a7350" stroke-width="2" stroke-linecap="round"/><circle cx="27" cy="27" r="7" fill="#c8202e" stroke="#0a0614" stroke-width="2.2"/><path d="M24 24L30 30M30 24L24 30" stroke="#ffd9c0" stroke-width="2.2" stroke-linecap="round"/></svg>';
STATUS.sfFine = {icon:'sfFineIcon', tip:n => `Breach of Contract: while Bribed, this enemy gets ${n} Deserves a Beating each time it attacks.`};
STATUS_LABEL.sfFine = 'Breach of Contract'; DEBUFF_SET.add('sfFine'); ENEMY_DEBUFFS.push('sfFine'); DBF_COL.sfFine = '#e0442e';
C3_CL_REMOVE.sfFine = 'endet mit Bribed';
GLOSS_STATUS.push(['sfFineIcon', 'Breach of Contract', `Debuff on an enemy: while it is Bribed, it gets that much Deserves a Beating each time it attacks. Ends together with Bribed.`]);
SFG_KEYS.push(...Object.keys(C));
C3H.sfsettle = {post:async (h, c, s, d, K) => { const t = K.c3t; if(!t || t.hero || t.dead) return;
  const n = Math.min(s.ax.sfDrop, Math.floor((t.status.owed || 0) / 3)); if(n > 0){ t.status.owed -= 3 * n; if(!t.status.owed) delete t.status.owed; }
  applyStatus(t, 'sfBribed', s.ax.sfBr + n); updateUnit(t); }};
C3H.sfbreach = {need:(h, s) => (h.gold || 0) < s.ax.sfPay ? `Not enough Gold (${h.gold || 0}/${s.ax.sfPay})` : '', pre0:(h, c, s) => { sfSpend(h, s.ax.sfPay); },
  post:async (h, c, s, d, K) => { const t = K.c3t; if(!t || t.hero || t.dead) return; applyStatus(t, 'sfBribed', s.ax.sfBr); applyStatus(t, 'sfFine', s.ax.sfFineN); }};
{ const _ea = enemyAction; enemyAction = async function(e){
    const n = e && !e.dead && e.intent && e.intent.dmg && !e.frozen && !e.mindStun && e.status && e.status.sfBribed > 0 ? e.status.sfFine || 0 : 0;
    const r = await _ea.apply(this, arguments);
    if(n > 0 && !e.dead) applyStatus(e, 'owed', n);
    return r; }; }
{ const _da = dmEnemyActed; dmEnemyActed = function(e){ const r = _da.apply(this, arguments); if(e && e.status && e.status.sfFine && !e.status.sfBribed) delete e.status.sfFine; return r; }; }
}
