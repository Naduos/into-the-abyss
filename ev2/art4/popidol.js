/* Pop Idol: Angriffe (Schallwelle, Beat-Salve, Buehnen-Drop, Schall-Laser), Cheer-Geste, Star-Power-Moment. Die Figur selbst: c30/hero_rev/popidol.js */
const PM4 = {TQ:'#3ee0d0', PK:'#ff5aa8', YE:'#ffd84a', LT:'#fff6b0', K:1.14, SH:[51.6, 78.4], HP:[72.4, 78.4], HEAD:[62, 70], HAND:[49.4, 75.4], MIC:[53.6, 64], LIGHT:[52.6, 108]};
const pm4StarSvg = (c, sz, glow = true) => `<svg viewBox="-26 -26 52 52" width="${sz}" height="${sz}" style="overflow:visible${glow ? `;filter:drop-shadow(0 0 5px ${c})` : ''}"><polygon points="${AX.star(5, 22, 9, 0)}" fill="${c}" stroke="#2a1608" stroke-width="2.4" stroke-linejoin="round"/><polygon points="${AX.star(5, 11, 4.6, 0)}" fill="#fff" opacity=".55"/></svg>`;
const pm4WaveSvg = (c, sz) => `<svg viewBox="-30 -30 60 60" width="${sz}" height="${sz}" style="overflow:visible;filter:drop-shadow(0 0 4px ${c})"><g fill="none" stroke-linecap="round"><path d="M-12 -14 Q-2 0 -12 14" stroke="#fff" stroke-width="3.4"/><path d="M-2 -21 Q12 0 -2 21" stroke="${c}" stroke-width="3.4" opacity=".85"/><path d="M8 -27 Q26 0 8 27" stroke="${c}" stroke-width="3" opacity=".5"/></g></svg>`;
const pm4Heart = (c, sz) => `<svg viewBox="-10 -10 20 20" width="${sz}" height="${sz}"><path d="M0 6.4 Q-8.6 0 -7.6 -3.8 Q-6 -8 0 -4.2 Q6 -8 7.6 -3.8 Q8.6 0 0 6.4Z" fill="${c}" stroke="#2a0a18" stroke-width="1.6" stroke-linejoin="round"/><path d="M-4.6 -4.4 Q-3 -5.6 -1.8 -4.4" stroke="#fff" stroke-width="1.2" fill="none" opacity=".6" stroke-linecap="round"/></svg>`;
/* ---------- Angriffe ---------- */
ATK_DEFS.popidol = {cols:() => [PM4.TQ, PM4.PK], snd:'sgmic', travel:true,
  band:(h, n) => ({c1:PM4.TQ, c2:PM4.PK, h:46, cls:'pm-drop-band'}),
  core(h, t, o){ const s = o.big ? 1.3 : 1, d = o.delay || 0, c = (o.n || 0) % 2 ? PM4.TQ : PM4.PK, multi = (h._gxHitsTotal || 0) > 1;
    if(o.area){                                                       // Bühnen-Drop: Bass-Druckwelle am Boden + Lichtblitz
      AX.ring(t, PM4.TQ, 96 * s, {at:'feet', flat:true, delay:d, dur:560, s:2.2}); AX.ring(t, PM4.PK, 62 * s, {delay:d + 70, dur:420});
      AX.burst(t, '#fff', 58 * s, {delay:d, core:PM4.LT, n:10}); AX.flash(t, PM4.LT, {delay:d, b:2.1});
      AX.sparks(t, [PM4.YE, PM4.TQ, '#fff'], 6, {dir:-Math.PI / 2, spread:2.2, dist:40 * s, sz:3.5, shape:'glint', delay:d, dur:560}); AX.knock(t, 6 * s, {delay:d, y:3});
      if(!o.i){ const st = document.getElementById('stage');
        if(st){ st.animate([{transform:'translate(0,0)'}, {transform:'translate(0,3px)'}, {transform:'translate(0,-2px)'}, {transform:'translate(0,1px)'}, {transform:'translate(0,0)'}], {duration:320, delay:40, composite:'add'});
          st.animate([{filter:'none'}, {filter:'brightness(1.28) saturate(1.1)', offset:.18}, {filter:'none'}], {duration:420, delay:40}); } }
      return; }
    if(o.from){                                                       // Pierce, zweites Ziel: Laser endet hier
      AX.icon(t, pm4WaveSvg(PM4.PK, 60 * s), [{transform:'translateX(-20px) scale(.5)', opacity:0}, {transform:'translateX(-4px) scale(1)', opacity:1, offset:.4}, {transform:'translateX(10px) scale(1.2)', opacity:0}], 380, {delay:d, z:28});
      AX.ring(t, PM4.TQ, 70 * s, {delay:d, dur:380}); AX.burst(t, PM4.TQ, 52 * s, {delay:d, core:'#fff', n:8}); AX.flash(t, PM4.TQ, {delay:d, b:1.7}); AX.knock(t, 6 * s, {delay:d}); return; }
    if(h._pmPierce){                                                  // Pierce: fokussierter Schall-Laser durch beide Ziele
      AX.streak(h, h._pmPierce, `<i class="pm-laser"></i>`, {h:10, dur:460, c:PM4.TQ, ease:'cubic-bezier(.2,0,.3,1)'});
      AX.streak(h, h._pmPierce, `<i class="pm-wave thin" style="--c:${PM4.PK}"></i>`, {h:24, delay:40, dur:460, c:PM4.PK});
      AX.ring(t, PM4.TQ, 56 * s, {delay:d + 120, dur:340}); AX.burst(t, PM4.TQ, 46 * s, {delay:d + 120, core:'#fff', n:8}); AX.flash(t, PM4.TQ, {delay:d + 120, b:1.6}); AX.knock(t, 5 * s, {delay:d + 120}); return; }
    /* Einzel: breite Schallwelle; Multi (Beat-Salve): schmalere Wellen + Beat-Note, Farbe wechselt, letzter Treffer mit Stern */
    AX.streak(h, t, `<i class="pm-wave" style="--c:${c}"></i>`, {h:(multi ? 20 : 30) * s, delay:d, dur:300, c});
    if(multi) AX.proj(h, t, sgNoteHtml(c, (o.n || 0) % 2), {dur:280, arc:(o.n || 0) % 2 ? -22 : 22, c, delay:d});
    const hit = d + (multi ? 240 : 200);
    AX.icon(t, pm4WaveSvg(c, (multi ? 48 : 62) * s), [{transform:'translateX(-22px) scale(.5)', opacity:0}, {transform:'translateX(-6px) scale(1)', opacity:1, offset:.4}, {transform:'translateX(8px) scale(1.22)', opacity:0}], 380, {delay:hit - 60, z:28});
    AX.ring(t, c, 62 * s, {delay:hit, dur:360}); AX.burst(t, c, 50 * s, {delay:hit, core:'#fff', n:8});
    AX.sparks(t, [c, '#fff', PM4.YE], 6, {dist:40 * s, sz:3.5, shape:'glint', delay:hit, dur:520}); AX.flash(t, c, {delay:hit, b:1.6}); AX.knock(t, 6 * s, {delay:hit});
    if(multi && o.last) AX.icon(t, pm4StarSvg(PM4.YE, 34), [{transform:'scale(.3) rotate(-30deg)', opacity:0}, {transform:'scale(1.1) rotate(10deg)', opacity:1, offset:.35}, {transform:'translate(0,-18px) scale(.9) rotate(30deg)', opacity:0}], 560, {delay:hit, at:'top', dy:14, z:30});
  } };
try { ATK_FX.popidol = axSpec(ATK_DEFS.popidol); const _p = ATK_FX.popidol.pierce;
  ATK_FX.popidol.pierce = function(h, ts){ h._pmPierce = ts[1]; try { return _p.apply(this, arguments); } finally { h._pmPierce = null; } }; } catch(e){}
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
