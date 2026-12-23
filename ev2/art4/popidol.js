/* Pop Idol: Cheer-Geste und Star-Power-Moment. Angriffe: c30/hero_atk/singer.js. Die Figur selbst: c30/hero_rev/popidol.js */
const PM4 = {TQ:'#3ee0d0', PK:'#ff5aa8', YE:'#ffd84a'};
const pm4StarSvg = (c, sz, glow = true) => `<svg viewBox="-26 -26 52 52" width="${sz}" height="${sz}" style="overflow:visible${glow ? `;filter:drop-shadow(0 0 5px ${c})` : ''}"><polygon points="${AX.star(5, 22, 9, 0)}" fill="${c}" stroke="#2a1608" stroke-width="2.4" stroke-linejoin="round"/><polygon points="${AX.star(5, 11, 4.6, 0)}" fill="#fff" opacity=".55"/></svg>`;
const pm4Heart = (c, sz) => `<svg viewBox="-10 -10 20 20" width="${sz}" height="${sz}"><path d="M0 6.4 Q-8.6 0 -7.6 -3.8 Q-6 -8 0 -4.2 Q6 -8 7.6 -3.8 Q8.6 0 0 6.4Z" fill="${c}" stroke="#2a0a18" stroke-width="1.6" stroke-linejoin="round"/><path d="M-4.6 -4.4 Q-3 -5.6 -1.8 -4.4" stroke="#fff" stroke-width="1.2" fill="none" opacity=".6" stroke-linecap="round"/></svg>`;
/* ---------- Cheer-Geste (Cheer-Gewinn): Funken und ein kleines Herz ---------- */
const pm4On = h => !!(h && h.spec === 'popidol' && h.el && h.el.isConnected && !h.dead && !gxOff());
const pm4Later = (h, ms, f) => setTimeout(() => { if(pm4On(h)) try { f(); } catch(e){} }, ms);
function sgIdolGesture(h){ if(!pm4On(h)) return; if(h.el._pmGest && performance.now() - h.el._pmGest < 900) return; h.el._pmGest = performance.now(); HRH.play(h, 'cast', {mute:1});
  pm4Later(h, 220, () => { AX.sparks(h, [PM4.TQ, PM4.PK, '#fff'], 5, {at:'top', dx:-14, dy:6, dist:24, sz:3, shape:'glint', dur:560});
    AX.icon(h, pm4Heart(PM4.PK, 16), [{transform:'translate(-10px,0) scale(.4)', opacity:0}, {transform:'translate(-16px,-16px) scale(1)', opacity:1, offset:.35}, {transform:'translate(-20px,-34px) scale(.8)', opacity:0}], 800, {at:'top', dy:16, z:27}); }); }
/* ---------- Star-Power-Moment (neue Star-Power-Stufe): Stern ueber dem Kopf faehrt herunter, Applaus-Herzen, Funken zum Spotlight ---------- */
function pm4StarFx(h){ if(!pm4On(h)) return; const D = 1300; HRH.play(h, 'cast', {mute:1});
  AX.icon(h, pm4StarSvg(PM4.YE, 46), [{transform:'translate(0,0) scale(.2) rotate(-40deg)', opacity:0}, {transform:'translate(0,-6px) scale(1.15) rotate(12deg)', opacity:1, offset:.22, easing:'ease-out'}, {transform:'translate(0,-8px) scale(1) rotate(36deg)', opacity:1, offset:.5}, {transform:'translate(0,40px) scale(.25) rotate(144deg)', opacity:.9, offset:.86, easing:'ease-in'}, {transform:'translate(0,42px) scale(.1) rotate(160deg)', opacity:0}], D, {at:'top', dy:-4, z:30});
  pm4Later(h, D * .86, () => { AX.ring(h, PM4.YE, 80, {at:'feet', flat:true, dur:640, s:2});
    AX.sparks(h, [PM4.YE, '#fff', PM4.PK], 8, {dist:40, sz:3.5, shape:'glint', dur:620}); });
  for(let i = 0; i < 5; i++) pm4Later(h, 260 + i * 110, () => { const x = [-30, 26, -18, 34, -38][i], c = i % 2 ? PM4.TQ : PM4.PK;
    AX.icon(h, pm4Heart(c, 14 + (i % 3) * 3), [{transform:`translate(${x}px,20px) scale(.3)`, opacity:0}, {transform:`translate(${x * 1.1}px,-6px) scale(1)`, opacity:1, offset:.35}, {transform:`translate(${x * 1.25}px,-34px) scale(.85)`, opacity:0}], 900, {z:27}); });
  sgSpotAll().filter(u => u !== h && u.el).forEach(u => pm4Later(h, D * .5, () => {
    AX.proj(h, u, pm4StarSvg(PM4.YE, 20), {dur:420, arc:40, c:PM4.YE}); setTimeout(() => { if(u.el){ AX.sparks(u, [PM4.YE, '#fff'], 6, {dist:30, sz:3, shape:'glint', dur:520}); AX.flash(u, PM4.YE, {b:1.4, r:12, dur:500}); } }, 420); }));
}

/* Hooks (nur Optik): neue Star-Power-Stufe nach Cheer-Zuwachs, Treffer-Reaktion nach Schaden auf die Idol */
{ const _c = sgIdolCheer;
  sgIdolCheer = function(h, n){ const on = h && !h.dead && h.spec === 'popidol' && n > 0, st0 = on ? Math.floor(sgS(h).cheer / sgStarPer(h)) : 0;
    const r = _c.apply(this, arguments);
    if(on && !h.dead && Math.floor(sgS(h).cheer / sgStarPer(h)) > st0) try { pm4StarFx(h); } catch(e){}
    return r; }; }
