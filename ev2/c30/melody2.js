/* === 14.12.: Melody – 8 neue Karten (Ripple Aria, Wall of Sound, Lingering Note, Clear Voice, Fermata, Descant, Evergreen Ballad, Belt It Out) ===
   Statuse: sgWall (Prozent mehr Block, stapelt additiv), sgDesc (Anzahl Descant-Wards des Helden, Liste h.sgDescL), Fermata nutzt den vorhandenen Status koInvul (Invulnerable, Zuege).
   Ward-Verbrauch: Hook sgWardUsed in gem_warding.js. Heal over Time: vorhandener m2hot-Mechanismus (Eintrag mit blk = Block pro Tick). */
const ML_KEYS = ['sgripple', 'sgwallsound', 'sglinger', 'sgclearvoice', 'sgfermata', 'sgdescant', 'sgevergreen', 'sgbelt'];
/* ---------- Statuse ---------- */
Object.assign(SVG, {
  sgWallIcon: KRI('<circle cx="20" cy="20" r="17" fill="#4a8ae0" opacity=".28"/><rect x="7" y="10" width="26" height="22" rx="2.4" fill="#3a6ab8" stroke="#0e1a38" stroke-width="1.8"/><path d="M7 17.5 H33 M7 25 H33 M17 10 V17.5 M25 17.5 V25 M17 25 V32" stroke="#0e1a38" stroke-width="1.5"/><path d="M3.5 14 q-2.4 6 0 12 M36.5 14 q2.4 6 0 12" stroke="#ffd24a" stroke-width="2" fill="none" stroke-linecap="round"/>'),
  sgDescIcon: KRI('<circle cx="20" cy="20" r="17" fill="#3e5fae" opacity=".28"/><path d="M20 5 L32 10 V20 C32 28 26 33 20 35 C14 33 8 28 8 20 V10Z" fill="#9ab0e8" stroke="#123048" stroke-width="2" stroke-linejoin="round"/><path d="M14 27 L19 21 L23 24 L29 15" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="14" cy="27" r="2.2" fill="#3e5fae" stroke="#123048" stroke-width="1"/>')});
Object.assign(STATUS, {
  sgWall:{icon:'sgWallIcon', tip:n => `Wall of Sound: this hero gains ${n}% more Block from every source. Until the end of the fight.`},
  sgDesc:{icon:'sgDescIcon', tip:(n, u) => { const e = u && u.sgDescL && u.sgDescL[0]; return `Descant: the next ${n > 1 ? n + ' Wards' : 'Ward'} of this hero that ${n > 1 ? 'are' : 'is'} used up heal${n > 1 ? '' : 's'} ${e ? e.h : 5} HP${u && (u.sgDescL || []).some(q => q.r) ? ' and send the stopped debuff to a random enemy' : ''}.`; }}});
Object.assign(STATUS_LABEL, {sgWall:'Wall of Sound', sgDesc:'Descant'});
try { RADIUS_NO_BUFF.add('sgWall'); RADIUS_NO_BUFF.add('sgDesc'); } catch(e){}
GLOSS_STATUS.push(['sgWallIcon', 'Wall of Sound', 'This hero gains more Block from every source. Stacks. Until the end of the fight.'],
  ['sgDescIcon', 'Descant', 'Marks Wards from a Descant card: when one of them is used up, the hero heals. Stacks.']);
try { KW_TERMS['Wall of Sound'] = ['Wall of Sound']; KW_TERMS['Descant'] = ['Descant']; } catch(e){}
/* Wall of Sound: Block aus jeder Quelle +X % (aufgerundet, mindestens +1) */
{ const _gb = gainBlock; gainBlock = function(u, amount, fromCard){ const a = Array.from(arguments);
    try { if(u && u.hero && u.status && u.status.sgWall > 0 && amount > 0) a[1] = Math.ceil(amount * (1 + u.status.sgWall / 100) - 1e-9); } catch(e){}
    return _gb.apply(this, a); }; }
/* Fermata: Immunitaet = vorhandener Status koInvul (Invulnerable, ko.js). Bei anderen Helden als Knockout zaehlt er zu Beginn ihres naechsten Zuges herunter. */
{ const _ts = krTurnStart; krTurnStart = function(h){ const r = _ts.apply(this, arguments);
    try { if(h && h.hero && h.spec !== 'knockout' && h.status && h.status.koInvul){ h.status.koInvul--; if(!h.status.koInvul) delete h.status.koInvul; if(!PREVIEW) updateUnit(h); } } catch(e){}
    return r; }; }
/* Descant: Ward-Verbrauch (Hook in gem_warding.js); Liste h.sgDescL = [{h:Heilung, r:1 wenn Melancholy}], die ersten Wards des Helden zaehlen als Descant-Wards */
function sgDescSync(u){ const n = (u.sgDescL || []).length; if(n) u.status.sgDesc = n; else delete u.status.sgDesc; }
function sgWardUsed(u, key, n){
  const L = u.sgDescL; if(!L || !L.length) return;
  L.length = Math.min(L.length, (u.status.gmWard || 0) + 1);                  // nicht mehr Descant-Wards als Wards
  const e = L.shift(); sgDescSync(u); if(!e) return;
  heal(u, e.h);
  if(e.r){ const E = alive(); if(E.length && key){ const t = E[Math.floor(rng() * E.length)], ek = {brittle:'vulnerable', drained:'weak'}[key] || key;
      const h = Object.values(S.heroes).find(m => m.spec === 'melody' && !m.dead) || u; sgFx(() => sgNoteFx(u, t, SG_MEL_COL.melancholy)); applyStatus(t, ek, n); } }
  updateUnit(u);
}
/* Evergreen Ballad (Lament): jeder Tick gibt zusaetzlich Block (Eintrag q.blk) */
{ const _tt = m2TeamTurnStart; m2TeamTurnStart = function(){ const L = []; for(const t of living()) for(const q of (t.m2hot || [])) if(q.blk) L.push([t, q, q.left]);
    const r = _tt.apply(this, arguments);
    try { for(const [t, q, l] of L) if(q.left < l && !t.dead) gainBlock(t, q.blk, true); } catch(e){}
    return r; }; }
/* Aufraeumen */
{ const _fe = krFightEnd; krFightEnd = function(h){ _fe.apply(this, arguments); try { for(const u of heroList()){ delete u.status.sgWall; delete u.status.sgDesc; delete u.sgDescL; if(u.spec !== 'knockout') delete u.status.koInvul; } } catch(e){} }; }
{ const _fs = krFightStart; krFightStart = function(h){ const r = _fs.apply(this, arguments); try { if(h){ delete h.sgDescL; delete h.status.sgDesc; } } catch(e){} return r; }; }
{ const _ss = stateStr; stateStr = function(){ let t = _ss.apply(this, arguments); try { for(const h of heroList()) t += `:${h.status.sgWall || 0}.${(h.sgDescL || []).length}`; } catch(e){} return t; }; }
/* ---------- Karten ---------- */
const mlMel = m => sgMelOnCtx(m);
const mlCheer = h => Math.max(0, h && h.energy || 0);
const MLC = {
  sgripple:{name:'Ripple Aria', rarity:'epic', cost:3, type:'skill', allyTarget:true, ax:{sgHeal:12, sgJump:50, sgCat:'heal'}, up:{ax:{sgHeal:4}}, upText:'Heal 16',
    txt:(s, x, b) => [`Heal ${SGV(x.sgHeal, b('sgHeal'))} HP.`, `${x.sgJump}% of it jumps to the other hero with the lowest HP.`, SGC(mlMel('lament'), 'In Lament: it jumps once more.')]},
  sgwallsound:{name:'Wall of Sound', rarity:'epic', cost:3, type:'buff', ax:{wsP:25, sgCat:'buff'}, up:{ax:{wsP:10}}, upText:'35%', mlFoil:s => { s.ax = {...s.ax, wsP:Math.min(100, Math.round(s.ax.wsP * 1.5 / 5) * 5)}; },
    txt:(s, x, b) => [`Until the end of the fight: ALL heroes gain ${SGV(x.wsP, b('wsP'))}% more Block.`, SGC(mlMel('lament'), 'In Lament: 5% more.')]},
  sglinger:{name:'Lingering Note', rarity:'common', cost:2, type:'skill', allyTarget:true, ax:{hot:3, hotT:2, sgCat:'heal'}, up:{ax:{hot:1}}, upText:'4 per turn',
    txt:(s, x, b) => [`Heal ${SGV(x.hot, b('hot'))} HP at the start of your next ${x.hotT} turns.`, SGC(mlMel('lament'), 'In Lament: costs 1.')]},
  sgclearvoice:{name:'Clear Voice', rarity:'common', cost:2, type:'block', allyTarget:true, block:4, ax:{cvW:1, sgCat:'cleanse'}, up:{ax:{cvW:1}}, upText:'2 Ward',
    txt:(s, x, b) => [`The hero gains ${SGV(x.cvW, b('cvW'))} Ward.`, SGC(mlMel('melancholy'), 'In Melancholy: 1 more Ward.')]},
  sgfermata:{name:'Fermata', rarity:'legendary', cost:7, type:'skill', allyTarget:true, exhaust:true, ax:{mlFerm:1}, up:{cost:-1}, upText:'Costs 6',
    txt:() => ['The hero is immune to damage for 1 turn.', SGC(mlMel('drive'), 'In Drive: ALL heroes are immune to damage for 1 turn.')]},
  sgdescant:{name:'Descant', rarity:'rare', cost:3, type:'skill', allyTarget:true, ax:{dsW:2, dsH:5, sgCat:'cleanse'}, up:{ax:{dsW:1}}, upText:'3 Ward', mlFoil:s => { s.ax = {...s.ax, dsH:Math.max(s.ax.dsH + 1, Math.round(s.ax.dsH * 1.5))}; },
    txt:(s, x, b) => [`The hero gains ${SGV(x.dsW, b('dsW'))} Ward. Whenever one of these Wards is used up, the hero heals ${SGV(x.dsH, b('dsH'))} HP.`, SGC(mlMel('melancholy'), 'In Melancholy: stopped debuffs go to a random enemy.')]},
  sgevergreen:{name:'Evergreen Ballad', rarity:'legendary', cost:5, type:'skill', ax:{hot:4, hotT:3, sgCat:'heal'}, up:{ax:{hot:1}}, upText:'5 per turn',
    txt:(s, x, b) => [`ALL heroes heal ${SGV(x.hot, b('hot'))} HP at the start of your next ${x.hotT} turns.`, SGC(mlMel('lament'), `In Lament: each heal also gives ${(() => { const v = c3ValGemV(window.__c3DescCur); return v ? `<b class="up">${3 + v}</b>` : '3'; })()} Block.`)]},
  sgbelt:{name:'Belt It Out', rarity:'uncommon', cost:0, type:'skill', allyTarget:true, ax:{sgHeal:4, btP:4, sgCat:'heal'}, up:{ax:{btP:1}}, upText:'+5 per Cheer', mlFoil:s => { s.ax = {...s.ax, sgHeal:10}; },
    txt:(s, x, b) => { const h = sgLive() ? CND_CTX.h : null, tot = h ? x.sgHeal + x.btP * mlCheer(h) : 0;
      return ['Spend all Cheer.', `Heal ${SGV(x.sgHeal, b('sgHeal'))} HP, plus ${SGV(x.btP, b('btP'))} per Cheer spent.${h ? ` <span class="mltot">(${tot})</span>` : ''}`]; }},
};
sgAdd(MLC, 'melody');
/* Foil-Werte je Karte (Standard-Foil trifft die Werte nicht oder soll sie anders erhoehen) */
{ const _af = applyFoil; applyFoil = function(s, d){
    if(d && d.mlFoil){ const ax0 = {...s.ax}, c0 = s.cost, dr = s.draw, r = _af.apply(this, arguments); s.ax = ax0; s.cost = c0; s.draw = dr; delete s.foilCost; delete s.foilDraw; d.mlFoil(s); return r; }
    return _af.apply(this, arguments); }; }
/* Edelsteine: Werte der neuen Karten in die gemeinsame Wertliste (Value, Gamble, Blood Pact, Opener) */
setTimeout(() => { try { for(const k of ['dsH', 'btP']) if(!GMV_NAMES.heal.includes(k)) GMV_NAMES.heal.push(k); if(!GMV_NAMES.pct.includes('wsP')) GMV_NAMES.pct.push('wsP'); GMV_C = null; } catch(e){ console.error(e); } }, 0);   /* verzoegert: gem_vals.js (GMV_NAMES) wird spaeter eingehaengt */
/* Belt It Out: Gesamtwert aus aktuellem Cheer; Texte mit Headphones */
{ const _cd = cardDesc; cardDesc = function(c){ let out = _cd.apply(this, arguments);
    try { const s = stats(c), x = s.ax || {};
      if(x.sgHeadAtk && (x.btP || x.sgJump)){ const h = heroOfCard(c), hp = (h && sgRun(h).headPct) || 50, m = v => Math.round(v * (1 + hp / 100)), B = v => `<b>${v}</b>`;
        out = out.replace(/Heal (?:<b[^>]*>)?\d+(?:<\/b>)? HP, plus (?:<b[^>]*>)?\d+(?:<\/b>)? per (?:<span[^>]*>Cheer<\/span>|Cheer) spent\.(?: <span class="mltot">\([^)]*\)<\/span>)?/, () => `Deal ${B(m(x.sgHeal))} damage, plus ${B(m(x.btP))} per Cheer spent.${sgLive() ? ` <span class="mltot">(${m(x.sgHeal + x.btP * mlCheer(CND_CTX.h))})</span>` : ''}`);
        out = out.replace('jumps to the other hero with the lowest HP', 'hits the enemy with the lowest HP'); }
    } catch(e){}
    return out; }; }
/* ---------- Ausspielen ---------- */
{ const _kp = krPost; krPost = async function(h, c, s, d, K){
    const x = (s && s.ax) || {}, mine = d && ML_KEYS.includes(c.key);
    if(!mine) return _kp.apply(this, arguments);
    if(x.btP) s.ax = {...s.ax, sgHeal:x.sgHeal + x.btP * mlCheer(h)};          // Belt It Out: Grundwert + Wert pro ausgegebenem Cheer
    const egg = x.hot && x.hotT && !CARDS[c.key].allyTarget; if(egg) s.ax = {...s.ax, hot:0, hotT:0};   // Evergreen Ballad: alle Helden selbst verteilen (nicht nur der Empfaenger)
    await _kp.apply(this, arguments);
    if(h.dead) return;
    const tgt = K && K.sgTarget, rec = tgt && tgt.hero && !tgt.dead ? tgt : h, eT = tgt && !tgt.hero && !tgt.dead ? tgt : null;
    const lam = sgMelLv(h, 'lament'), mel = sgMelLv(h, 'melancholy'), drv = sgMelLv(h, 'drive');
    if(x.btP){ h.energy = 0; sgFx(() => sgCheerFx(h, 0)); if(!PREVIEW) updateUnit(h); }
    if(x.sgJump){                                                                // Ripple Aria: 50 % des Kartenwerts springen weiter (in Lament noch einmal)
      const half = Math.max(1, Math.round(x.sgHeal * x.sgJump / 100)), jumps = lam ? 2 : 1, head = sgRun(h).head && eT;
      if(head){ h._sgHM = 1 + ((sgRun(h).headPct || 50) / 100);
        try { const row = alive().filter(e => e !== eT).sort((a, b) => a.hp - b.hp).slice(0, jumps); for(const e of row){ sgStrike(h, e, half); sgFx(() => sgNoteFx(h, e, '#ffd24a')); } } finally { delete h._sgHM; } }
      else { const row = living().filter(u => u !== rec).sort((a, b) => a.hp - b.hp).slice(0, jumps); for(const u of row) sgHealOut(h, u, half); }
      if(!PREVIEW) await sleep(120); }
    if(x.wsP){ const n = x.wsP + (lam ? 5 : 0); living().forEach(u => { u.status.sgWall = (u.status.sgWall || 0) + n; if(!PREVIEW) updateUnit(u); sgFx(() => sgNoteFx(h, u, '#4a8ae0')); }); }
    if(egg) for(const u of living()){ (u.m2hot = u.m2hot || []).push({n:x.hot, pct:0, pow:0, left:x.hotT, by:h.id, ...(lam ? {blk:3 + c3ValGemV(c)} : {})}); m2HotStatus(u); sgFx(() => sgNoteFx(h, u, SG_MEL_COL.lament)); }   // Lingering Note nutzt den vorhandenen Heal-over-Time-Weg (Empfaenger)
    if(x.cvW){ const n = x.cvW + (mel ? 1 : 0); rec.status.gmWard = (rec.status.gmWard || 0) + n; if(!PREVIEW){ updateUnit(rec); try { AX.flash(rec, '#8fd0ff', {b:1.2}); } catch(e){} } sgFx(() => sgNoteFx(h, rec, '#8fd0ff')); }
    if(x.dsW){ const n = x.dsW; rec.status.gmWard = (rec.status.gmWard || 0) + n; rec.sgDescL = (rec.sgDescL || []).concat(Array.from({length:n}, () => ({h:x.dsH, ...(mel ? {r:1} : {})}))); sgDescSync(rec);
      if(!PREVIEW){ updateUnit(rec); try { AX.flash(rec, '#9ab0e8', {b:1.2}); } catch(e){} } sgFx(() => sgNoteFx(h, rec, '#9ab0e8')); }
    if(x.mlFerm){ const L = drv ? living() : [rec];
      for(const u of L){ u.status.koInvul = (u.status.koInvul || 0) + 1; if(!PREVIEW){ updateUnit(u); try { AX.flash(u, '#fff4c8', {b:1.3}); } catch(e){} } sgFx(() => sgNoteFx(h, u, '#ffd24a')); } }
  }; }
/* ---------- Kartenbilder (eigene Bilder, Glanz dezent) ---------- */
{ const gl = d => `<path d="${d}" stroke="#fff" stroke-width="1.1" fill="none" opacity=".2" stroke-linecap="round"/>`;
  const bg = (c, o = .3) => `<circle cx="27" cy="27" r="25" fill="${c}" opacity="${o}"/>`;
  const note = (x, y, c) => `<ellipse cx="${x}" cy="${y}" rx="4.6" ry="3.4" transform="rotate(-20 ${x} ${y})" fill="${c}" stroke="#1a1020" stroke-width="1.6"/><path d="M${x + 4} ${y - 1} V${y - 15}" stroke="#1a1020" stroke-width="2"/>`;
  const A = {
    sgripple:`${bg('#8fe08a')}<ellipse cx="27" cy="38" rx="20" ry="7" fill="none" stroke="#2c7a3a" stroke-width="2.4"/><ellipse cx="27" cy="38" rx="12" ry="4" fill="none" stroke="#8fe08a" stroke-width="2.4"/><path d="M27 8 C35 18 37 24 27 31 C17 24 19 18 27 8Z" fill="#6ad4ff" stroke="#123048" stroke-width="2" stroke-linejoin="round"/>${note(42, 22, '#8fe08a')}${gl('M24 14 q-3 5 -2 9')}`,
    sgwallsound:`${bg('#4a8ae0')}<rect x="9" y="12" width="36" height="32" rx="3" fill="#3a6ab8" stroke="#0e1a38" stroke-width="2"/><path d="M9 22 H45 M9 33 H45 M21 12 V22 M33 22 V33 M21 33 V44" stroke="#0e1a38" stroke-width="1.8"/><path d="M4 18 q-3 10 0 20 M50 18 q3 10 0 20" stroke="#ffd24a" stroke-width="2.4" fill="none" stroke-linecap="round"/>${gl('M12 15 h8')}`,
    sglinger:`${bg('#8fe08a', .25)}${note(18, 34, '#8fe08a')}<path d="M24 32 q8 -4 12 -12 q4 -6 10 -6" stroke="#8fe08a" stroke-width="2.4" fill="none" stroke-dasharray="3 3"/><circle cx="36" cy="20" r="2.6" fill="#fff" stroke="#2c7a3a" stroke-width="1.2"/><circle cx="44" cy="13" r="2" fill="#fff" stroke="#2c7a3a" stroke-width="1.2"/><path d="M36 38 h6 M39 35 v6" stroke="#5ae06a" stroke-width="2.8" stroke-linecap="round"/>`,
    sgclearvoice:`${bg('#8fd0ff')}<path d="M27 6 L44 13 V27 C44 38 36 45 27 48 C18 45 10 38 10 27 V13Z" fill="#8fd0ff" stroke="#123048" stroke-width="2.2" stroke-linejoin="round"/><path d="M18 26 q4 -6 9 0 q5 6 9 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M18 33 q4 -5 9 0 q5 5 9 0" stroke="#3e5fae" stroke-width="2" fill="none" stroke-linecap="round"/>${gl('M15 15 l6 -2')}`,
    sgfermata:`${bg('#c96a5c')}<path d="M8 34 A19 19 0 0 1 46 34 Z" fill="#ffd24a" stroke="#4a2a08" stroke-width="2.2" stroke-linejoin="round"/><path d="M14 34 A13 13 0 0 1 40 34" fill="none" stroke="#c96a5c" stroke-width="2"/><circle cx="27" cy="29" r="4" fill="#1a1020"/><path d="M6 40 L22 46 M48 40 L32 46" stroke="#e8e0f0" stroke-width="2.6" stroke-linecap="round"/>${gl('M15 24 q4 -6 10 -7')}`,
    sgdescant:`${bg('#3e5fae')}<path d="M8 40 L22 26 L30 32 L46 12" stroke="#8fd0ff" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${note(14, 44, '#3e5fae')}<path d="M36 26 L46 30 V37 C46 42 42 45 36 47 C30 45 26 42 26 37 V30Z" fill="#9ab0e8" stroke="#123048" stroke-width="2" stroke-linejoin="round"/><path d="M42 8 l4 4 l-4 4" stroke="#fff" stroke-width="1.6" fill="none" opacity=".6"/>`,
    sgevergreen:`${bg('#5ae06a')}<path d="M27 6 L40 24 H33 L44 38 H10 L21 24 H14Z" fill="#3aa84a" stroke="#0e3018" stroke-width="2.2" stroke-linejoin="round"/><rect x="24" y="38" width="6" height="9" fill="#8a5a2a" stroke="#2a1608" stroke-width="1.8"/>${note(41, 16, '#ffd24a')}<circle cx="20" cy="30" r="2" fill="#ff8ab0"/><circle cx="32" cy="22" r="2" fill="#ff8ab0"/>${gl('M22 18 l4 -6')}`,
    sgbelt:`${bg('#ff8ab0')}<path d="M10 20 L24 14 V40 L10 34Z" fill="#ff8ab0" stroke="#3a0e20" stroke-width="2.2" stroke-linejoin="round"/><path d="M24 14 L30 10 V44 L24 40" fill="#e05a8a" stroke="#3a0e20" stroke-width="2.2" stroke-linejoin="round"/><path d="M36 18 q5 9 0 18 M42 13 q8 14 0 28" stroke="#5ae06a" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M44 6 h6 M47 3 v6" stroke="#5ae06a" stroke-width="2.4" stroke-linecap="round"/>`,
  };
  for(const k in A){ CARD_ART[k] = A[k]; SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${A[k]}</svg>`; } }
