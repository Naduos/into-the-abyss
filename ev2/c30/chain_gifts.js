/* === Chainweaver (15.12.): 2 Tailored Gifts (Werte aus /tmp/chainweaver/gifts.json), ueber sfDefGift (sforge2.js) ===
   Offensive: Needlepoint Strike (Angriff 9/12/14/18, T 14), Resonating: +1 Soul Essence.
   Defensive: Stitched Mantle (Block 8/11/12/17, T 12, Essence 1, T 2). Essence aus Karten ist keine Vollendung (Regel kern.md 4). */
{
const sfv = (key, f) => { const o = {U:{}, F:{}, FU:{}, T:{}}; ['U', 'F', 'FU', 'T'].forEach((v, i) => f(o[v], i)); return o; };
const mkG = (key, name, kind, type, v5, extra) => {
  const d = {name, rarity:'uncommon', type, c3kw:['Soul Essence'], c3:true, noRuneSlot:true, costConverted:true, ...extra.d};
  const k0 = extra.k;                                   // 'dmg' | 'block'
  d[k0] = v5[0];
  d.sfv = sfv(key, (o, i) => { o[k0] = v5[i + 1]; if(extra.ess) o.ax = {...(d.ax || {}), cwEs:extra.ess[i + 1]}; });
  if(extra.ess) d.ax = {...(d.ax || {}), cwEs:extra.ess[0]};
  d.ax = {...(d.ax || {}), c3:extra.hook};
  d.c3txt = extra.txt;
  d.art = () => SVG['card_' + key] || SVG.sword(.9);
  return sfDefGift(key, d, 'chainweaver', kind);
};
mkG('sf_gift_cw_off', 'Needlepoint Strike', 'off', 'attack', [9, 12, 14, 18, 14], {k:'dmg', hook:'cwgo',
  txt:(s, x, b, c) => [cnd(!!(s.cwRes > 0), 'If this card is Resonating: gain <b>1</b> Soul Essence.')]});
mkG('sf_gift_cw_def', 'Stitched Mantle', 'def', 'block', [8, 11, 12, 17, 12], {k:'block', hook:'cwgd', d:{selfOnly:true}, ess:[1, 1, 1, 1, 2],
  txt:(s, x, b, c) => [`Gain <b>${(s.ax && s.ax.cwEs) || 1}</b> Soul Essence.`]});
for(const k in CW_ART.gifts){ CARD_ART[k] = CW_ART.gifts[k]; SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${CW_ART.gifts[k]}</svg>`; }
C3H.cwgo = {post:async (h, c, s) => { const ctx = cwCtxFor(c); if(ctx && ctx.bonus > 0) cwGainEssence(h, 1); }};
C3H.cwgd = {post:async (h, c, s) => { cwGainEssence(h, (s.ax && s.ax.cwEs) || 1); }};
}
