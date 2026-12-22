/* ===== Runebinder: 2 Tailored Gifts (15.12.): Keen Engraving (off), Steadfast Engraving (def) =====
   Werte je Variante in RBG; Tempered (T) = Maximum aus Variante und T (nie schwaecher). Texte aus gifts.json (RBD_GIFTS). Registrierung in SF_GIFTS ueber rbApplySpec (nur wenn freigeschaltet). */
{
const RBG = {
  sf_gift_rb_off:{n:{N:2, U:2, F:3, FU:3, T:3}, v:{N:3, U:4, F:3, FU:4, T:5}},
  sf_gift_rb_def:{b:{N:6, U:8, F:9, FU:12, T:9}, n:{N:1, U:1, F:1, FU:1, T:2}, v:{N:3, U:3, F:3, FU:3, T:5}},
};
const gv = (key, f, c) => { let vi = (typeof sfGiftVarOf === 'function' && c && sfGiftVarOf(c)) || 'N'; if(c && (c.gems || []).some(g => g && g.type === 'foilgem') && !/F/.test(vi)) vi = vi === 'U' ? 'FU' : 'F';   // 22.12.: Foil-Gem = Foil-Werte der Gabe
  const t = typeof sfGiftTemp === 'function' && sfGiftTemp(c), a = RBG[key][f]; return t ? Math.max(a[vi] || 0, a.T) : a[vi]; };
const lines = (key, g) => {
  if(key === 'sf_gift_rb_off') return [`Apply Edge${g.v > 3 ? ' +' + g.v : ''} to <b>${g.n}</b> Attacks in your team's hands.`];
  return [`Gain <b>${g.b}</b> Block.`, `Apply Fortify${g.v > 3 ? ' +' + g.v : ''} to <b>${g.n}</b> card${g.n > 1 ? 's' : ''} that grant${g.n > 1 ? '' : 's'} Block in your team's hands.`];
};
const give = (h, t, n, v, by) => { const L = rbAutoCards(t, h, {n, heroes:living(), hand:true, noRenew:false}); for(const c of L) rbGive(c, t, {v, by:h.id}); if(!PREVIEW && L.length) try { rbPassiveFx(h, L); } catch(e){} };
C3H.rbgift_off = {post:async (h, c, s) => { give(h, 'edge', s.ax.rbGn, s.ax.rbGv); }};
C3H.rbgift_def = {post:async (h, c, s) => { give(h, 'fortify', s.ax.rbGn, s.ax.rbGv); }};
for(const g of RBD_GIFTS){
  const key = g.key, off = key === 'sf_gift_rb_off';
  const d = {name:g.name, rarity:'uncommon', type:g.type === 'block' ? 'block' : 'skill', c3kw:['Edge'].concat(off ? [] : ['Fortify']), ax:{c3:off ? 'rbgift_off' : 'rbgift_def', rbGn:0, rbGv:0}, selfOnly:true, sfv:{U:{}, F:{}, FU:{}, T:{}}, sfRb:1, block:0,
    c3fix:(s, x, L) => { L.length = 0; L.push(...lines(key, {n:x.rbGn, v:x.rbGv, b:s.block})); }};
  d.art = () => SVG['card_' + key] || SVG.sword(.9); d.costConverted = true; d.c3 = true; d.noRuneSlot = true; d.spec = 'runebinder';
  sfDefGift(key, d, 'runebinder', off ? 'off' : 'def');
  SVG['card_' + key] = `<svg width="54" height="54" viewBox="0 0 54 54">${g.art}</svg>`; CARD_ART[key] = g.art;
}
{ const _st = stats; stats = function(c){ const s = _st.apply(this, arguments);
    try { const k = c && c.key; if(k && RBG[k] && s){ s.ax = {...(s.ax || {}), rbGn:gv(k, 'n', c), rbGv:gv(k, 'v', c)}; if(RBG[k].b){ s.block = gv(k, 'b', c); } } } catch(e){}
    return s; }; }
if(SB_LOCKED.includes('runebinder')) delete SF_GIFTS.runebinder;
}
/* ---------- Buddy-Karten (BUDDY_CLASS.runebinder, set:{rbBuddy}) ---------- */
{
const bd = c => { const d = c && c.key && CARDS[c.key]; return d && d.buddy && d.rbBuddy ? d.rbBuddy : null; };
{ const _st = stats; stats = function(c){ const s = _st.apply(this, arguments); const b = bd(c); if(b && s) s.ax = {...(s.ax || {}), c3:'rbbuddy', rbBd:1}; return s; }; }
C3H.rbbuddy = {post:async (h, c, s) => { const b = bd(c); if(!b || !(s.ax && s.ax.rbBd)) return;
  const al = living().filter(u => u !== h), pool = al.length ? al : [h];
  const L = b.pick === 'costliest' ? rbMostExpensive(b.t, h, {n:1, heroes:pool}) : rbTopDamage(b.t, h, {n:1, heroes:pool}); for(const k of L) rbGive(k, b.t, {by:h.id, auto:true}); if(!PREVIEW && L.length) try { rbPassiveFx(h, L); } catch(e){} }};
{ const _dp = krDescPost; krDescPost = function(c, s, d, L){ _dp.apply(this, arguments); const b = bd(c); if(b && Array.isArray(L)) L.push(b.t === 'edge' ? 'Apply <b class="crit">Edge</b> to the Attack with the highest damage in an ally\'s hand.' : 'Apply <b class="crit">Quicken</b> to the most expensive card in an ally\'s hand.'); }; }
}
