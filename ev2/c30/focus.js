/* ===== Fokus-Karten (01.12.): Arcane Focus, Grove Attunement (ALLE Helden), Primal Focus (nächste 2 Karten) =====
   Ladungen pro Held in h.m2.focusQ = [{v, n, cr}]: v = Bonus, n = noch so viele Attacken/Skills, cr = Edelstein-Ladung (Burn, Poison …).
   Die nächste Attacke/Skill mit Schaden, Block oder Heilung bekommt die Summe aller Ladungen. Edelstein-Ladung nur, wenn es eine Attacke ist;
   geht der Fokus in Block/Heilung, verfällt sie. */
function c3FocusSync(M){ M.focus = (M.focusQ || []).reduce((a, q) => a + (q.n > 0 ? q.v : 0), 0); }
function c3FocusAdd(h, s, x){
  const L = x.focusAll ? heroList().filter(u => !u.dead) : [h];
  const cr = s && s.carry && !s.carryDirect ? s.carry : null;
  for(const u of L){ const M = m2st(u); M.focusQ = M.focusQ || [];
    if(M.focus > 0 && !M.focusQ.length) M.focusQ.push({v:M.focus, n:1, cr:null});   // alter Stand
    M.focusQ.push({v:x.focus, n:x.focusN || 1, cr:cr ? c3CrAdd(null, cr) : null});
    c3FocusSync(M); if(!PREVIEW) updateUnit(u); }
}
function c3FocusTake(h, s, MX, M){
  if(!M.focusQ || !M.focusQ.length){ if(!M.focus) return; M.focusQ = [{v:M.focus, n:1, cr:null}]; }
  const Q = M.focusQ.filter(q => q.n > 0), v = Q.reduce((a, q) => a + q.v, 0); if(!v) return;
  let used = true;
  if(s.dmg) MX.focusDmg = v;
  else if(s.block) s.block += v; else if(s.blockAll) s.blockAll += v;
  else if(s.heal){ s.heal += v; if(!s.dmg && s.hits > 1) s.focusHeal = v; }   // Mehrfach-Heilung: Bonus nur beim 1. Tick (wie beim Schaden)
  else if(s.healAll) s.healAll += v;
  else used = false;                                                    // Karte ohne Schaden/Block/Heilung: Fokus bleibt
  if(!used) return;
  if(s.dmg && !PREVIEW !== undefined){ let P = null; for(const q of Q) if(q.cr) P = c3CrAdd(P, q.cr); if(P) S._c3cc = c3CrAdd(c3CrAdd(null, S._c3cc), P); }
  for(const q of Q) q.n--;
  M.focusQ = Q.filter(q => q.n > 0); c3FocusSync(M);
  if(!PREVIEW) updateUnit(h);
}
/* Edelstein-Kontext nach der Karte zurücksetzen (die Fokus-Ladung gilt nur für die verstärkte Attacke) */
{ const _pcF = playCard; playCard = async function(){ const pv = S._c3cc; try { return await _pcF.apply(this, arguments); } finally { S._c3cc = pv; } }; }
/* Fokus gilt nur im Kampf: Nicht-Magier haben kein eigenes m2 → bei Kampfbeginn löschen */
{ const _mf = m2FightStart; m2FightStart = function(h){ if(h && clsOf(h.id) !== 'mage' && h.m2){ delete h.m2; } return _mf.apply(this, arguments); }; }
/* Kartentext der Edelstein-Ladung */
{ const _clF = c3CarryLine; c3CarryLine = function(s){
    const x = s && s.ax || {};
    if(!s || !x.focus || !s.carry || s.carryTrap) return _clF.apply(this, arguments);
    const L = C3_CARRY_TXT(s.carry), parts = [L.length && `applies ${L.join(', ')} per hit`, s.carry.light && `deals +0–${s.carry.light} damage per hit`].filter(Boolean);
    if(!parts.length) return _clF.apply(this, arguments);
    return (x.focusN > 1 ? 'Each Attack it boosts also ' : 'If it boosts an Attack, that Attack also ') + parts.join(' and ') + '.'; }; }
/* Status-Tooltip: mehrere Ladungen */
try { const _tp = STATUS.arcaneFocus.tip; STATUS.arcaneFocus.tip = function(n, u){
    const Q = u && u.m2 && u.m2.focusQ || [], more = Q.filter(q => q.n > 1);
    if(!more.length) return _tp.apply(this, arguments);
    return `Focus: your next Attack or Skill gains +${n} to its main effect (damage, Block or healing). With several hits or heals, only the first one gets it.` + more.map(q => ` +${q.v} also for the ${q.n > 2 ? q.n - 1 + ' cards' : 'card'} after that.`).join(''); }; } catch(e){}
/* ---------- neue Druiden-Karten ---------- */
c3Add({
  c3_attune:{name:'Grove Attunement', rarity:'rare', cost:1, type:'skill', ax:{focus:5, focusAll:1}, up:{ax:{focus:2}}, upText:'+7',
    c3txt:(s, x, b) => [`ALL heroes: the next Attack or Skill gains ${C3V(x, b, 'focus')} to its main effect (damage, Block or healing). With several hits or heals, only the first one gets it.`]},
  c3_primal:{name:'Primal Focus', rarity:'epic', cost:1, type:'skill', selfOnly:true, ax:{focus:8, focusN:2}, up:{ax:{focus:2}}, upText:'+10',
    c3txt:(s, x, b) => [`Your next 2 Attacks or Skills gain ${C3V(x, b, 'focus')} to their main effect (damage, Block or healing).`]},
}, 'mage', 'druid');
{ const A = {
  c3_attune:`<circle cx="27" cy="27" r="24" fill="#5ad89a" opacity=".22"/>${[[14, 36], [27, 40], [40, 36]].map(([x, y]) => `<path d="M${x} ${y + 8} V${y - 2}" stroke="#6a3a14" stroke-width="2.4"/><path d="M${x} ${y - 10} Q${x + 6} ${y - 4} ${x} ${y} Q${x - 6} ${y - 4} ${x} ${y - 10}Z" fill="#3aa86a" stroke="#0a3a1a" stroke-width="1.2"/>`).join('')}<ellipse cx="27" cy="17" rx="13" ry="7" fill="#0f2a1a" stroke="#9affc8" stroke-width="1.8"/><circle cx="27" cy="17" r="4.2" fill="#9affc8"/><circle cx="27" cy="17" r="1.8" fill="#0f2a1a"/>${[[14, 30], [27, 34], [40, 30]].map(([x, y]) => `<path d="M27 22 L${x} ${y - 2}" stroke="#9affc8" stroke-width="1" stroke-dasharray="2 2" opacity=".8"/>`).join('')}`,
  c3_primal:`<circle cx="27" cy="27" r="24" fill="#ff9a3a" opacity=".22"/><path d="M8 40 Q14 22 27 18 Q40 22 46 40" fill="none" stroke="#6a3a14" stroke-width="3"/><path d="M12 30 L6 22 M16 24 L13 14 M42 30 L48 22 M38 24 L41 14" stroke="#6a3a14" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="27" cy="30" rx="12" ry="7.5" fill="#2a1408" stroke="#ffb84a" stroke-width="2"/><circle cx="27" cy="30" r="4.6" fill="#ffd24a"/><ellipse cx="27" cy="30" rx="1.4" ry="4" fill="#2a1408"/><path transform="translate(15 12)" d="M0 -5 Q.8 -.8 5 0 Q.8 .8 0 5 Q-.8 .8 -5 0 Q-.8 -.8 0 -5Z" fill="#fff"/><path transform="translate(39 12)" d="M0 -5 Q.8 -.8 5 0 Q.8 .8 0 5 Q-.8 .8 -5 0 Q-.8 -.8 0 -5Z" fill="#fff"/>`,
};
for(const k in A){ CARD_ART[k] = A[k]; SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${A[k]}</svg>`; if(CARDS[k]) CARDS[k].art = () => SVG['card_' + k]; } }
try { ['c3_attune', 'c3_primal'].forEach(k => C3_RADIUS_NONE.add(k)); } catch(e){}
