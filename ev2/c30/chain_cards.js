/* === Chainweaver Rework (15.12.): Kartenpool (44 Karten) ===
   Daten GENERIERT: chain_cards_data.js (CWD: Texte/Slots/Kosten aus /tmp/chainweaver/kern.json), chain_cards_art.js (CWD_ART).
   Verhalten: CWK[key] = {im, mod, pre, now, main, ext, pick, needT}. v = Zahlen-Slots der Variante (N/U/F/FU = vi 0..3).
   Resonating (chain_core.js) skaliert Schaden/Block/Heilung und (16.12.) Buff-/Debuff-Stapel (stk = Stapel-Slots eigener Effekte, x.r); Zusatzwerte dieser Karten werden einzeln aufgerundet (X.add, x.r) und stehen in s.cwEx. */
{
for(const k in CARDS) if(CARDS[k].spec === 'chainweaver' && !k.startsWith('cw_')) delete CARDS[k];   // alte Chainweaver-Karten (Link-Mechanik) raus
const CWD_BY = {}; for(const r of CWD){ sbFix(r); CWD_BY[r.key] = r; }
const vOf = (r, vi) => r.slots.map(a => a[vi]);
const cwDone = () => S && S.sb ? S.sb.done : 0;
const handHas = (u, f) => !!(u && u.hand.some(y => f(y)));
const resHand = y => sbResonanceRaw(y.id) > 0;
const owner = c => { try { return heroOfCard(c); } catch(e){ return null; } };
const teamRes = (c, skip) => living().reduce((n, u) => n + u.hand.filter(y => y.id !== skip && sbResonanceRaw(y.id) > 0).length, 0);
const FOILV = vi => vi >= 2;
const CWK = {
  cw_tetherlash:{im:v => ({dmg:v[0]}), main:{0:'dmg'}, ext:{1:'dmg'}, mod:(s, X) => X.add('dmg', X.v[1] * X.done)},
  cw_mendingthread:{im:v => ({heal:v[0]}), main:{0:'heal'}, ext:{1:'heal'}, mod:(s, X) => { if(X.done) X.add('heal', X.v[1]); }},
  cw_wovenguard:{im:v => ({block:v[0]}), main:{0:'block'}, ext:{1:'block'}, pre:x => { if(handHas(x.rec, sbSoulbound)) x.s.block += x.r(x.v[1]); }},
  cw_pluckthread:{im:(v, vi) => FOILV(vi) ? {block:4} : {}, pick:'pluck', now:x => { const id = x.pick && x.pick[0]; if(id != null && cwPrimeCard(id, false) && !PREVIEW) cwFxPick(x.h, id); }},
  cw_gatherthreads:{im:(v, vi) => ({draw:vi % 2 ? 2 : 1}), now:x => cwGainEssence(x.h, x.v[0])},
  cw_bindingward:{im:v => ({block:v[0]}), main:{0:'block'}, ext:{1:'block'}, mod:(s, X) => { if(X.res > 0) X.add('block', X.v[1]); }},
  cw_resonantstrike:{im:v => ({dmg:v[0]}), main:{0:'dmg'}, pre:x => { if(x.res > 0) x.s.draw = (x.s.draw || 0) + x.v[1]; }},
  cw_tautline:{im:v => ({}), needT:1, stk:{0:1, 1:1}, now:x => { if(x.et){ applyStatus(x.et, 'weak', x.r(x.v[0]) + (x.done ? x.r(x.v[1]) : 0)); } }},
  cw_mendthefray:{im:v => ({heal:v[0]}), main:{0:'heal'}, ext:{1:'heal'}, pre:x => { if(x.rec.hp < x.rec.maxHp / 2) x.s.heal += x.r(x.v[1]); }},
  cw_threadsense:{im:(v, vi) => ({draw:vi >= 2 ? 3 : 2}), mod:(s, X) => { if(X.done) s.energy = (s.energy || 0) + X.v[1]; }},
  cw_tightenbond:{im:v => ({}), pick:'tighten', now:x => { const id = x.pick && x.pick[0]; if(id != null){ cwTighten(id, x.v[0]); if(!PREVIEW) cwFxPick(x.h, id); } }},
  cw_resonantremedy:{im:v => ({heal:v[0]}), main:{0:'heal'}, now:x => { if(x.res > 0) cwGainEssence(x.h, x.v[1]); }},
  cw_latticeshield:{im:v => ({blockAll:v[0]}), main:{0:'blockAll'}, ext:{1:'blockAll'}, mod:(s, X) => { if(X.done) X.add('blockAll', X.v[1]); }},
  cw_boundblow:{im:v => ({dmg:v[0]}), main:{0:'dmg'}, ext:{1:'block'}, now:x => { if(x.soul) gainBlock(x.h, x.r(x.v[1]), true); }},
  cw_lifeweave:{im:v => ({heal:v[0], block:v[1]}), main:{0:'heal', 1:'block'}},
  cw_soothingweb:{im:v => ({healAll:v[0]}), main:{0:'healAll'}, ext:{1:'healAll'}, mod:(s, X) => { if(X.done) X.add('healAll', X.v[1]); }},
  cw_wovenretort:{im:v => ({dmg:v[0]}), main:{0:'dmg'}},                                   // +1 Treffer je Resonating-Karte: chain_hits.js (stats, s.hits)
  cw_steadyweave:{stk:{0:1}, now:x => buffApply(x.h, 'cwSteady', x.r(x.v[0]))},
  cw_sparethread:{im:(v, vi) => vi % 2 ? {draw:1} : {}, now:x => cwGainEssence(x.h, x.v[0])},
  cw_threadneedle:{pick:'needle', now:x => { const id = x.pick && x.pick[0]; const l = id != null ? cwSbLoc(id) : null;
      if(l){ const y = l.h.hand.find(z => z.id === id) || l.h[l.p].find(z => z.id === id); if(y) y.cwCut = {f:S.fight, r:S.round, n:Math.max(1, x.s.repeats || 1)}; if(x.v[0] > 0) drawCards(l.h, x.v[0]); if(!PREVIEW) cwFxPick(x.h, id); } }},
  cw_networkpulse:{im:v => ({dmg:v[0]}), main:{0:'dmg'}, ext:{1:'dmg'}, mod:(s, X) => X.add('dmg', X.v[1] * X.done)},
  cw_tautweave:{now:x => buffApply(x.h, 'cwTaut', x.v[0])},
  cw_sharedbulwark:{im:v => ({block:v[0]}), main:{0:'block'}, ext:{1:'block'}, now:x => { if(x.res > 0) for(const u of living()) if(u !== x.rec) gainBlock(u, x.r(x.v[1]), true); }},
  cw_restoringweave:{im:v => ({heal:v[0]}), main:{0:'heal'}, now:x => m2Cleanse(x.rec, x.v[1])},
  cw_overflowinggrace:{now:x => buffApply(x.h, 'cwGrace', FOILV(x.vi) ? 2 : 1)},
  cw_unspool:{im:v => ({}), ess:true, mod:(s, X) => X.add('block', X.v[0] * X.ess), pre:x => { x.s.cwSpend = cwEssence(x.h); }, now:x => { cwEssSet(x.h, Math.max(0, cwEssence(x.h) - (x.s.cwSpend || 0))); }},
  cw_soulspear:{im:v => ({dmg:v[0]}), main:{0:'dmg'}, stk:{1:1}, now:x => { if(x.done && x.et) applyStatus(x.et, 'weak', x.r(x.v[1])); }},
  cw_kindredbloom:{im:v => ({heal:v[0]}), main:{0:'heal'}, ext:{1:'heal'}, pre:x => { if(handHas(x.rec, resHand)){ x.s.heal += x.r(x.v[1]); x.s.cwBloom = 1; } }, now:x => { if(x.s.cwBloom) drawCards(x.rec, x.v[2]); }},
  cw_lasttether:{im:v => ({block:v[0]}), main:{0:'block'}, now:x => { if(!x.rec.dead) plDr(x.rec, x.v[1]); }},
  cw_sharedpulse:{im:v => ({}), now:x => { const r = x.rec, en = x.v[0]; if(r.dead) return;
      r.energy = Math.min(MAX_SAVED_ENERGY, r.energy + en); if(!PREVIEW) try { floatText(r, `+${en} Energy`, 'blk'); updateUnit(r); } catch(e){}
      const base = x.v[1], bonus = x.v[2] > 0 && handHas(r, resHand) ? x.v[2] : 0; if(base + bonus) drawCards(r, base + bonus); }},
  cw_guardiannetwork:{stk:{0:1}, now:x => buffApply(x.h, 'cwGuard', x.r(x.v[0]))},
  cw_soulretribution:{now:x => { x.h.cwRt = x.h.cwRt || []; x.h.cwRt.push({pct:x.v[0]}); cwRetriSync(x.h); if(!PREVIEW) updateUnit(x.h); }},
  cw_harmonicconvergence:{now:x => { let n = 0; for(const u of living()) for(const y of u.hand) n += cwPrimeCard(y.id, true); if(x.v[0] > 0) cwGainEssence(x.h, x.v[0]); if(n && !PREVIEW) cwFxPick(x.h, null); }},
  cw_unbreakablebond:{im:v => ({blockAll:v[0]}), main:{0:'blockAll'}, now:x => { if(x.done) for(const u of living()) plDr(u, x.v[1]); }},
  cw_wellspringthread:{im:v => ({heal:v[0]}), main:{0:'heal'}, now:x => cwGainEssence(x.h, x.v[1])},
  cw_threadstorm:{im:v => ({dmg:v[0]}), main:{0:'dmg'}, pre:x => { if(x.res > 0) x.s.weakAll = (x.s.weakAll || 0) + x.r(x.v[1]); }, stk:{1:1}},
  cw_spindle:{now:x => buffApply(x.h, 'cwSpindle', x.v[0])},
  cw_bastionofthreads:{im:v => ({block:v[0]}), main:{0:'block'}, stk:{1:1}, now:x => buffApply(x.rec, 'cwBast', x.r(x.v[1]))},
  cw_perfectunion:{pick:'union', now:x => { const p = x.pick; if(!p || p.length !== 2) return; const e = cwUnion(x.h, p[0], p[1], FOILV(x.vi) ? 100 : 75); if(e && !PREVIEW) cwFxBond(null, null, null, null, e); }},
  cw_livingweave:{stk:{0:1}, now:x => buffApply(x.h, 'cwLiving', x.r(x.v[0]))},
  cw_heartofnetwork:{stk:{0:1}, now:x => buffApply(x.h, 'cwHeart', x.r(x.v[0]))},
  cw_reckoningthread:{im:v => ({dmg:v[0]}), main:{0:'dmg'}, now:x => { if(x.done) cwGainEssence(x.h, x.done * x.v[1]); }},
  cw_aegisofthebound:{im:v => ({blockAll:v[0]}), main:{0:'blockAll'}, ext:{1:'block'}, now:x => { for(const u of living()) if(handHas(u, sbSoulbound)) gainBlock(u, x.r(x.v[1]), true); }},
  cw_crossstitch:{im:v => ({dmg:v[0]}), main:{0:'dmg'}, now:x => { if(x.ctx) cwCardBind(x, {mode:'cross', pairs:1}); }},
  cw_balancedweave:{im:v => ({block:v[0]}), main:{0:'block'}, now:x => { if(x.ctx) cwCardBind(x, {mode:'type', pairs:1}); }},
  cw_barbedknot:{im:v => ({}), show:{0:'cwBurst'}, mod:(s, X) => X.add('cwBurst', X.v[0]), now:x => { if(x.ctx) cwCardBind(x, {mode:'any', pairs:1, burst:x.s.cwBurst || 0, cr:x.s.carry || null}); }},
  cw_loomofsouls:{im:v => ({}), now:x => { if(x.ctx) cwCardBind(x, {mode:'any', pairs:2}); cwGainEssence(x.h, x.v[0]); }},
  cw_unseverable:{im:v => ({block:v[0]}), main:{0:'block'}, now:x => { x.rec.cwSurvR = S.round; x.rec.status.cwSurv = 1; if(!PREVIEW) updateUnit(x.rec); }},
};
window.CWK = CWK;
const NOSB = ['sparkarrow']; for(const k of NOSB) if(CARDS[k]) CARDS[k].noSoulbind = true;
/* ---------- Live-Zusatzwerte (Kartentext in der Hand, Kontext beim Ausspielen) ---------- */
window.cwStatsMod = function(c, s, b){
  const d = CARDS[c.key]; if(!d || !d.cw) return;
  const K = d.cw.K; if(!K.mod) return;
  const vi = (s.ax && s.ax.cwV) | 0, ctx = cwCtxFor(c);
  const X = {c, vi, v:sbVals(s, d.cw.r, vi), res:b, done:ctx ? ctx.done0 : cwDone(), ess:0,
    add:(k, n) => { if(n <= 0) return; n = b > 0 ? sbCeil(n, b) : n; s[k] = (s[k] || 0) + n; s.cwEx = s.cwEx || {}; s.cwEx[k] = (s.cwEx[k] || 0) + n; }};
  if(K.ess){ const o = owner(c); X.ess = o ? cwEssence(o) : 0; }
  K.mod(s, X);
};
/* ---------- Texte ---------- */
const bold = t => t.split(/(<[^>]+>)/).map(p => p[0] === '<' ? p : p.replace(/(?<![\u0002\d])\d+(?:[–-]\d+)?%?\+?/g, m => `<b>${m}</b>`)).join('');
const liveRec = () => { try { if(!(CND_CTX && CND_CTX.live)) return null; const t = cndDragTgt(); if(t) return t.hero ? t : null; const L = living(); return L.length === 1 ? L[0] : null; } catch(e){ return null; } };   // gewaehlter Held (allein: er selbst)
const liveOn = (line, X) => {
  if(/^If the hero /.test(line)){ const u = liveRec(); if(!u) return false;
    if(/is below 50% HP/.test(line)) return u.hp < u.maxHp / 2;
    if(/has a Resonating card in hand/.test(line)) return handHas(u, resHand);
    if(/has a Soulbound card in hand/.test(line)) return handHas(u, sbSoulbound);
    return false; }
  if(/Soulbind completed this round/.test(line)) return X.done > 0;
  if(/this card is Resonating/.test(line)) return X.res > 0;
  if(/this card is Soulbound/.test(line)) return X.soul;
  if(/for each Resonating card/.test(line)) return X.nres > 0;
  return false; };
function cwLines(c, st, vi){
  const r = CWD_BY[c.key], K = CWK[c.key] || {}, out = [], b = st.cwRes || 0, ctx = cwCtxFor(c), v = sbVals(st, r, vi);
  const X = {done:ctx ? ctx.done0 : cwDone(), res:b, soul:ctx ? ctx.soulbound : sbSoulbound(c), nres:teamRes(c, c.id)};
  for(const l of r.lines){
    let t = Array.isArray(l) ? l[vi] : l; if(!t || t === 'Vanish') continue;
    const hold = []; t = t.replace(/\{(\d+)\}/g, (m, i) => { const a = r.slots[+i]; let n = v[+i], k;
      if(K.show && (k = K.show[+i]) && typeof st[k] === 'number') n = st[k];
      else if(K.main && (k = K.main[+i]) && typeof st[k] === 'number') n = st[k] - ((st.cwEx || {})[k] || 0);
      else if(K.ext && (k = K.ext[+i]) && b > 0 && k !== undefined) n = sbCeil(n, b);
      else if(K.stk && K.stk[+i] && b > 0) n = sbCeil(n, b);                  // Buff-/Debuff-Stapel resonieren mit (16.12.)
      hold.push(`<b${n > (+i >= r.fix0 ? a[vi] : a[0]) ? ' class="up"' : ''}>${n}</b>`); return '\u0002' + (hold.length - 1) + '\u0003'; });
    t = sbPlural(bold(t).replace(/\u0002(\d+)\u0003/g, (m, i) => hold[+i]));
    if(c.key === 'cw_wovenretort' && /^Deal /.test(t.replace(/<[^>]+>/g, '')) && st.cwHitsX) t = t.replace(/damage\.$/, `damage <b class="up">${st.hits}</b> times.`);
    const pw = /^Until the end of the fight:\s*/.exec(t); if(pw) t = `<b class="buffline">Until the end of the fight:</b> ${t.slice(pw[0].length)}`;
    if(/^If |^Whenever a Soulbind completes this round|^Deal .* more for each|^\+1 hit for each|for each Soulbind completed|^Heroes with a Soulbound/.test(t.replace(/<[^>]+>/g, ''))) t = cnd(liveOn(t.replace(/<[^>]+>/g, ''), X), t);
    out.push(t);
  }
  if(K.ess && st.block - ((st.cwEx || {}).block || 0) > 0) out.unshift(`Grant <b class="up">${st.block - ((st.cwEx || {}).block || 0)}</b> Block.`);   // Unspool: fester Block aus Edelsteinen (Protection) neben dem Block je Essenz
  return out;
}
/* ---------- CARDS aufbauen ---------- */
const CWC = {};
for(const r of CWD){
  const K = CWK[r.key] || {}, tg = r.target, im0 = K.im ? K.im(vOf(r, 0), 0) : {}; sbPrep(r, K.im);
  const d = {name:r.name, rarity:r.rarity, cost:r.cost[0], type:r.type, spec:'chainweaver', ax:{c3:'cwp', cwV:0, ...sbAx(r, 0), ...(K.needT ? {needT:1} : {})}, up:{ax:{cwV:1}}, upText:r.cost[1] < r.cost[0] ? 'Costs less' : 'Higher values', cw:{r, K},
    c3fix:(s, x, L, c) => sbOwnText(c, L, () => cwLines(c, s, x.cwV | 0), s),
    c3kw:[]};
  if(tg === 'Any hero') d.allyTarget = true; else if(tg === 'Self only' || tg === 'ALL heroes') d.selfOnly = true; else if(tg === 'All enemies') d.aoe = true;
  if(tg === 'ALL heroes') d.cwAllTag = true;
  if(K.pick) d.cwPick = K.pick;
  if(r.lines.some(l => l === 'Vanish' || (Array.isArray(l) && l.includes('Vanish')))) d.exhaust = true;
  Object.assign(d, im0); if(im0.ax) d.ax = {...d.ax, ...im0.ax};
  CWC[r.key] = d;
}
addExpansion(CWC, CWD_ART);
for(const r of CWD) SVG['card_' + r.key] = `<svg width="54" height="54" viewBox="0 0 54 54">${CARD_ART[r.key]}</svg>`;
function cwVarApply(s, d, vi){
  const r = d.cw.r, K = d.cw.K, o = K.im ? K.im(vOf(r, vi), vi) : {};
  for(const k in o) if(k !== 'ax') s[k] = o[k];
  s.ax = {...s.ax, ...(o.ax || {}), cwV:vi, ...sbAx(r, vi)}; s.cost = r.cost[vi];
}
{ const _au = applyUpgrade; applyUpgrade = function(s, d){ if(d && d.cw) return cwVarApply(s, d, 1); return _au.apply(this, arguments); }; }
{ const _af = applyFoil; applyFoil = function(s, d){ if(d && d.cw) return cwVarApply(s, d, s.upgraded ? 3 : 2); return _af.apply(this, arguments); }; }
/* ---------- Ausfuehrung ---------- */
const mk = (h, c, s, d, t, rec, K0) => {
  const vi = (s.ax && s.ax.cwV) | 0, ctx = cwCtxFor(c), prev = PREVIEW;
  const res = ctx ? ctx.bonus : (PREVIEW ? sbResonanceRaw(c.id) : 0);
  return {h, c, s, d, vi, v:sbVals(s, d.cw.r, vi), rec:rec && rec.hero && !rec.dead ? rec : h, et:t && !t.hero && !t.dead ? t : null, ctx, res,
    done:ctx ? ctx.done0 : cwDone(), soul:ctx ? ctx.soulbound : (PREVIEW ? sbSoulbound(c) : false), pick:ctx ? ctx.pick : null, K0,
    r:n => res > 0 ? sbCeil(n, res) : n};
};
C3H.cwp = {
  pre0:(h, c, s, d, target, rec) => { const K = d.cw && d.cw.K; if(K && K.pre) K.pre(mk(h, c, s, d, target, rec)); },
  post:async (h, c, s, d, K0) => { const K = d.cw && d.cw.K; if(K && K.now){ const x = mk(h, c, s, d, K0.c3t, K0.c3r, K0); for(let rp = K.ess ? 1 : Math.max(1, s.repeats || 1); rp > 0; rp--) K.now(x); }   // Thousand Cuts wiederholt die ganze Karte (Unspool gibt seine Essence nur einmal aus)
   
    if(!PREVIEW) try { updateUnit(h); } catch(e){} }};
/* Zielzeile "ALL heroes" */
{ const _cd = cardDesc; cardDesc = function(c){ const o = _cd.apply(this, arguments); try { const d = c && CARDS[c.key]; if(d && d.cwAllTag) return o.replace('<span class="tgt">Self only</span>', '<span class="tgt">ALL heroes</span>'); } catch(e){} return o; }; }
}
