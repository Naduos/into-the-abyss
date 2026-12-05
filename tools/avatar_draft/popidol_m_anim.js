/* === ENTWURF (05.12.): alle Animationen für Pop Idol Variante M (Lederjacke + Kopfhörer), NICHT eingebaut.
   Braucht im Spiel: AX, a3*-Helfer, ATK_DEFS/ATK_FX/axSpec, IDLE, DEATH_STYLE/DEATH_PROPS, sgNoteHtml, sgSpotFx, sgIdolGesture (alle vorhanden).
   Modell: tools/avatar_draft/popidol_m.js (B4_PI_M). Teile/Drehpunkte (Modell-Koordinaten, K = 1.14):
     .sgp-body/.pi-bob 62/157 · .sgp-head 62/70 · .sgp-hairback 62/46 · .sgp-micarm Schulter 51.6/78.4 · .sgp-hiparm Schulter 72.4/78.4
     .sgp-mic Hand 49.4/75.4 (Kopf 53.6/64) · .pi-phones (Hals) 62/74 · .pm-phonesUp (Kopf-Koord.) · .pm-eyesC · .pi-beltlight Fuß 52.6/108
     .pm-choker (Stern 62/75) · .pm-jacket · .pm-shoulders · .pm-notes · .pi-waves (hat transform-Attribut: nur opacity/filter animieren)
   EINBAU (1:1):
     1. ev2/art4/popidol.js: B4_PI durch das Modell ersetzen (popidol_base/ribi/rose/m zusammenführen; B4_PI.RB wird nicht mehr gebraucht),
        alte sgIdolGesture/IDLE.popidol/DEATH a4idol löschen (Regel "Ersetzen heißt löschen") und diesen Block anhängen.
     2. ev2/art4/popidol.css durch popidol_m_anim.css ersetzen.
     3. ev2/singer/fx.js: ATK_DEFS.popidol (Zeile ~128) löschen – wird hier neu gesetzt (inkl. ATK_FX).
     4. ev2/singer/mech.js sgIdolCheer (~Z. 212): vor/nach dem Cheer-Zuwachs Star-Power-Stufe vergleichen und bei Anstieg pm4StarFx(h) aufrufen:
          const st0 = Math.floor(cheerAlt / sgStarPer(h)); … if(Math.floor(cheerNeu / sgStarPer(h)) > st0) sgFx(() => pm4StarFx(h));
     5. Treffer-Reaktion: in dealDamage (bzw. wo Helden-Treffer animiert werden) für t.spec === 'popidol' && !PREVIEW && !FASTFWD
        pm4Hurt(t, {big:amount >= 12, cheerLost:<unblockt und Cheer verloren>}) aufrufen; sgCheerLossFx bleibt.
     6. Klänge: popidol_m_snd.js (a4idolM = Tod, pmnod = Ruhe-Moment) in die SFX-Tabellen übernehmen (Stil wie ev2/art4/popidol_snd.py).
   Stil wie die anderen Helden: a3An + WAAPI, ease-in-out/ease-out, AX-Partikel (glint), Tod über CSS + DEATH_PROPS (SMIL). === */
const PM4 = {TQ:'#3ee0d0', PK:'#ff5aa8', YE:'#ffd84a', LT:'#fff6b0', K:1.14, SH:[51.6, 78.4], HP:[72.4, 78.4], HEAD:[62, 70], HAND:[49.4, 75.4], MIC:[53.6, 64], LIGHT:[52.6, 108]};
const pm4On = h => !!(h && h.spec === 'popidol' && h.el && a3Svg(h) && a3Q(h, '.pm-jacket'));
const pm4Off = () => (typeof PREVIEW !== 'undefined' && PREVIEW) || (typeof FASTFWD !== 'undefined' && FASTFWD);
const pm4StarSvg = (c, sz, glow = true) => `<svg viewBox="-26 -26 52 52" width="${sz}" height="${sz}" style="overflow:visible${glow ? `;filter:drop-shadow(0 0 5px ${c})` : ''}"><polygon points="${AX.star(5, 22, 9, 0)}" fill="${c}" stroke="#2a1608" stroke-width="2.4" stroke-linejoin="round"/><polygon points="${AX.star(5, 11, 4.6, 0)}" fill="#fff" opacity=".55"/></svg>`;
const pm4WaveSvg = (c, sz) => `<svg viewBox="-30 -30 60 60" width="${sz}" height="${sz}" style="overflow:visible;filter:drop-shadow(0 0 4px ${c})"><g fill="none" stroke-linecap="round"><path d="M-12 -14 Q-2 0 -12 14" stroke="#fff" stroke-width="3.4"/><path d="M-2 -21 Q12 0 -2 21" stroke="${c}" stroke-width="3.4" opacity=".85"/><path d="M8 -27 Q26 0 8 27" stroke="${c}" stroke-width="3" opacity=".5"/></g></svg>`;
const pm4Heart = (c, sz) => `<svg viewBox="-10 -10 20 20" width="${sz}" height="${sz}"><path d="M0 6.4 Q-8.6 0 -7.6 -3.8 Q-6 -8 0 -4.2 Q6 -8 7.6 -3.8 Q8.6 0 0 6.4Z" fill="${c}" stroke="#2a0a18" stroke-width="1.6" stroke-linejoin="round"/><path d="M-4.6 -4.4 Q-3 -5.6 -1.8 -4.4" stroke="#fff" stroke-width="1.2" fill="none" opacity=".6" stroke-linecap="round"/></svg>`;
const pm4Mouth = (h, D, from = .1, to = .85) => { const sing = a3Q(h, '.sgp-mouth-sing'), smile = a3Q(h, '.sgp-mouth-smile'); if(!sing || !smile) return;
  sing.animate([{opacity:1}, {opacity:0, offset:from}, {opacity:0, offset:to}, {opacity:1}], D); smile.animate([{opacity:0}, {opacity:1, offset:from}, {opacity:1, offset:to}, {opacity:0}], D); };
const pm4Glow = (el, c, D, at = .4, k = 1.6) => el && el.animate([{filter:'none'}, {filter:`brightness(${k}) drop-shadow(0 0 3px ${c})`, offset:at}, {filter:'none'}], D);

/* ---------- Angriffs-Haltung (Einzel/Multi: kurzer Mikro-Stoß, Area: Bühnen-Drop, Pierce: gestreckter Mikro-Arm) ---------- */
function pm4Cast(h, o){ if(pm4Off() || !pm4On(h)) return;
  const q = s => a3Q(h, s), g = o.last ? 1.15 : 1, r = v => (v * g).toFixed(1);
  const mode = h._pmPierce ? 'pierce' : o.area ? 'area' : 'hit';
  if(mode === 'area'){
    const D = 640;
    a3An(q('.sgp-micarm'), ...PM4.SH, [{transform:'none'}, {transform:'rotate(30deg) translate(0,-3px)', offset:.28, easing:'ease-out'}, {transform:'rotate(24deg) translate(0,-2px)', offset:.62}, {transform:'none'}], D);
    a3An(q('.sgp-hiparm'), ...PM4.HP, [{transform:'none'}, {transform:'rotate(-18deg)', offset:.3}, {transform:'rotate(-12deg)', offset:.62}, {transform:'none'}], D);
    a3An(q('.sgp-body'), 62, 157, [{transform:'none'}, {transform:'translateY(-2.5px)', offset:.26, easing:'ease-in'}, {transform:'scale(1.05,.93)', offset:.42, easing:'ease-out'}, {transform:'scale(.99,1.02)', offset:.6}, {transform:'none'}], D);
    a3An(q('.sgp-head'), ...PM4.HEAD, [{transform:'none'}, {transform:'rotate(-5deg)', offset:.26}, {transform:'rotate(4deg) translateY(1px)', offset:.44}, {transform:'none'}], D);
    pm4Glow(q('.pi-beltlight'), PM4.LT, D, .42, 2.2); pm4Glow(q('.pm-choker'), PM4.YE, D, .42, 1.8);
  } else if(mode === 'pierce'){
    const D = 620;
    a3An(q('.sgp-micarm'), ...PM4.SH, [{transform:'none'}, {transform:'rotate(36deg) translate(2px,-1px)', offset:.22, easing:'ease-out'}, {transform:'rotate(36deg) translate(3px,-1px)', offset:.7}, {transform:'none'}], D);
    a3An(q('.sgp-body'), 62, 157, [{transform:'none'}, {transform:'skewX(2.5deg) translateX(-1.5px)', offset:.24}, {transform:'skewX(2deg) translateX(-1px)', offset:.7}, {transform:'none'}], D);
    a3An(q('.sgp-head'), ...PM4.HEAD, [{transform:'none'}, {transform:'rotate(-3deg)', offset:.24}, {transform:'rotate(-3deg)', offset:.7}, {transform:'none'}], D);
    pm4Glow(q('.sgp-mic'), PM4.TQ, D, .3, 1.8);
  } else {
    const D = 330, a = (o.n || 0) % 2 ? 15 : 21;
    a3An(q('.sgp-micarm'), ...PM4.SH, [{transform:'none'}, {transform:`rotate(${r(a)}deg) translate(1px,-1px)`, offset:.35, easing:'ease-out'}, {transform:'none'}], D);
    a3An(q('.sgp-body'), 62, 157, [{transform:'none'}, {transform:`translateX(${r(-1.6)}px) rotate(-1deg)`, offset:.35}, {transform:'none'}], D);
    a3An(q('.sgp-head'), ...PM4.HEAD, [{transform:'none'}, {transform:`rotate(${(o.n || 0) % 2 ? 3 : -2}deg)`, offset:.35}, {transform:'none'}], D);
  }
  const w = q('.pi-waves'); if(w) w.animate([{opacity:1, filter:'none'}, {opacity:1, filter:`brightness(1.8) drop-shadow(0 0 2px ${PM4.TQ})`, offset:.3}, {opacity:1, filter:'none'}], 420);
}

/* ---------- Angriffe ---------- */
ATK_DEFS.popidol = {cols:() => [PM4.TQ, PM4.PK], snd:'sgmic', travel:true,
  band:(h, n) => ({c1:PM4.TQ, c2:PM4.PK, h:46, cls:'pm-drop-band'}),
  core(h, t, o){ const s = o.big ? 1.3 : 1, d = o.delay || 0, c = (o.n || 0) % 2 ? PM4.TQ : PM4.PK, multi = (h._gxHitsTotal || 0) > 1;
    if(!o.from && !o.i) try { pm4Cast(h, o); } catch(e){}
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

/* ---------- Cheer-Geste (Cheer-Gewinn): Mikro hoch, Lächeln, Kopfhörer hüpfen, kleines Herz ---------- */
{ const _g = typeof sgIdolGesture === 'function' ? sgIdolGesture : null;
  sgIdolGesture = function(h){ if(!pm4On(h)) return _g && _g.apply(this, arguments); if(pm4Off()) return;
    if(h._sgGest && performance.now() - h._sgGest < 900) return; h._sgGest = performance.now();
    const q = s => a3Q(h, s), D = 1000;
    a3An(q('.sgp-micarm'), ...PM4.SH, [{transform:'none'}, {transform:'rotate(16deg) translate(0,-3px)', offset:.22, easing:'ease-out'}, {transform:'rotate(15deg) translate(0,-3px)', offset:.72}, {transform:'none'}], D);
    a3An(q('.sgp-head'), ...PM4.HEAD, [{transform:'none'}, {transform:'rotate(-4deg)', offset:.24}, {transform:'rotate(-3deg)', offset:.7}, {transform:'none'}], D);
    a3An(q('.pi-phones'), 62, 74, [{transform:'none'}, {transform:'translateY(-1.4px)', offset:.18}, {transform:'translateY(.4px)', offset:.32}, {transform:'none', offset:.44}, {transform:'none'}], D);
    pm4Mouth(h, D, .12, .85);
    a3Later(h, 220, () => { AX.sparks(h, [PM4.TQ, PM4.PK, '#fff'], 5, {at:'top', dx:-14, dy:6, dist:24, sz:3, shape:'glint', dur:560});
      AX.icon(h, pm4Heart(PM4.PK, 16), [{transform:'translate(-10px,0) scale(.4)', opacity:0}, {transform:'translate(-16px,-16px) scale(1)', opacity:1, offset:.35}, {transform:'translate(-20px,-34px) scale(.8)', opacity:0}], 800, {at:'top', dy:16, z:27}); });
  }; }

/* ---------- Spotlight setzen: Gürtel-Strahler schwenkt zum Verbündeten, Lichtstrahl springt hinüber, dann der bekannte Kegel ---------- */
function pm4Spot(h, u){ if(pm4Off() || !pm4On(h) || !u || !u.el) return;
  const q = s => a3Q(h, s), D = 900, dir = AX.mid(u).x < AX.mid(h).x ? -1 : 1;
  a3An(q('.pi-beltlight'), ...PM4.LIGHT, [{transform:'none'}, {transform:`rotate(${dir < 0 ? -28 : 46}deg)`, offset:.25, easing:'ease-out'}, {transform:`rotate(${dir < 0 ? -28 : 46}deg)`, offset:.7}, {transform:'none'}], D);
  pm4Glow(q('.pi-beltlight'), PM4.LT, D, .3, 2.4);
  a3An(q('.sgp-hiparm'), ...PM4.HP, [{transform:'none'}, {transform:'rotate(-34deg)', offset:.3, easing:'ease-out'}, {transform:'rotate(-30deg)', offset:.7}, {transform:'none'}], D);
  a3An(q('.sgp-head'), ...PM4.HEAD, [{transform:'none'}, {transform:`rotate(${dir * 4}deg)`, offset:.3}, {transform:`rotate(${dir * 4}deg)`, offset:.7}, {transform:'none'}], D);
  pm4Mouth(h, D, .2, .8);
  a3Later(h, 200, () => { const p = a3Pos(h, 52.6, 102); AX.sparks(h, [PM4.LT, '#fff'], 5, {dx:p.dx, dy:p.dy, dist:14, sz:3, shape:'glint', dur:420});
    AX.streak(h, u, `<i class="pm-spotbeam"></i>`, {h:26, dur:520, c:PM4.LT, ease:'cubic-bezier(.2,0,.3,1)'}); });
}
{ const _s = typeof sgSpotFx === 'function' ? sgSpotFx : null;
  if(_s) sgSpotFx = function(u){ const h = (typeof living === 'function' ? living() : []).find(x => x.spec === 'popidol');
    if(h && h !== u && pm4On(h) && !pm4Off()){ pm4Spot(h, u); setTimeout(() => { if(u.el) _s(u); }, 420); return; }
    return _s.apply(this, arguments); }; }

/* ---------- Star-Power-Moment (neue Star-Power-Stufe): Stern über dem Kopf fährt in den Choker-Stern, Applaus-Herzen, Funken zum Spotlight ---------- */
function pm4StarFx(h){ if(pm4Off() || !pm4On(h)) return;
  const q = s => a3Q(h, s), D = 1300;
  a3An(q('.sgp-micarm'), ...PM4.SH, [{transform:'none'}, {transform:'rotate(26deg) translate(0,-4px)', offset:.2, easing:'ease-out'}, {transform:'rotate(24deg) translate(0,-4px)', offset:.7}, {transform:'none'}], D);
  a3An(q('.sgp-hiparm'), ...PM4.HP, [{transform:'none'}, {transform:'rotate(-40deg)', offset:.22, easing:'ease-out'}, {transform:'rotate(-36deg)', offset:.7}, {transform:'none'}], D);
  a3An(q('.sgp-body'), 62, 157, [{transform:'none'}, {transform:'scale(1.02,.96)', offset:.08}, {transform:'translateY(-4px)', offset:.2, easing:'ease-out'}, {transform:'scale(1.02,.97)', offset:.32}, {transform:'none', offset:.44}, {transform:'none'}], D);
  a3An(q('.sgp-head'), ...PM4.HEAD, [{transform:'none'}, {transform:'rotate(-5deg)', offset:.22}, {transform:'rotate(-4deg)', offset:.7}, {transform:'none'}], D);
  pm4Mouth(h, D, .1, .88);
  AX.icon(h, pm4StarSvg(PM4.YE, 46), [{transform:'translate(0,0) scale(.2) rotate(-40deg)', opacity:0}, {transform:'translate(0,-6px) scale(1.15) rotate(12deg)', opacity:1, offset:.22, easing:'ease-out'}, {transform:'translate(0,-8px) scale(1) rotate(36deg)', opacity:1, offset:.5}, {transform:'translate(0,40px) scale(.25) rotate(144deg)', opacity:.9, offset:.86, easing:'ease-in'}, {transform:'translate(0,42px) scale(.1) rotate(160deg)', opacity:0}], D, {at:'top', dy:-4, z:30});
  a3Later(h, D * .86, () => { pm4Glow(q('.pm-choker'), PM4.YE, 700, .2, 2.2); AX.ring(h, PM4.YE, 80, {at:'feet', flat:true, dur:640, s:2});
    AX.sparks(h, [PM4.YE, '#fff', PM4.PK], 8, {dist:40, sz:3.5, shape:'glint', dur:620}); });
  for(let i = 0; i < 5; i++) a3Later(h, 260 + i * 110, () => { const x = [-30, 26, -18, 34, -38][i], c = i % 2 ? PM4.TQ : PM4.PK;
    AX.icon(h, pm4Heart(c, 14 + (i % 3) * 3), [{transform:`translate(${x}px,20px) scale(.3)`, opacity:0}, {transform:`translate(${x * 1.1}px,-6px) scale(1)`, opacity:1, offset:.35}, {transform:`translate(${x * 1.25}px,-34px) scale(.85)`, opacity:0}], 900, {z:27}); });
  (S.sgSpot || []).map(id => S.heroes[id]).filter(u => u && !u.dead && u !== h && u.el).forEach(u => a3Later(h, D * .5, () => {
    AX.proj(h, u, pm4StarSvg(PM4.YE, 20), {dur:420, arc:40, c:PM4.YE}); setTimeout(() => { if(u.el){ AX.sparks(u, [PM4.YE, '#fff'], 6, {dist:30, sz:3, shape:'glint', dur:520}); AX.flash(u, PM4.YE, {b:1.4, r:12, dur:500}); } }, 420); }));
}

/* ---------- Treffer-Reaktion: Zurückzucken, Augen kurz zu, Kopfhörer wackeln, bei Cheer-Verlust fällt eine graue Note ---------- */
function pm4Hurt(h, o = {}){ if(pm4Off() || !pm4On(h)) return;
  const q = s => a3Q(h, s), D = o.big ? 520 : 400, k = o.big ? 1.5 : 1;
  a3An(q('.sgp-body'), 62, 157, [{transform:'none'}, {transform:`translateX(${-3 * k}px) rotate(${-2.6 * k}deg)`, offset:.18, easing:'ease-out'}, {transform:`translateX(${.8 * k}px) rotate(${.8 * k}deg)`, offset:.5}, {transform:'none'}], D);
  a3An(q('.sgp-head'), ...PM4.HEAD, [{transform:'none'}, {transform:`rotate(${-7 * k}deg)`, offset:.2}, {transform:'rotate(2deg)', offset:.55}, {transform:'none'}], D);
  a3An(q('.sgp-micarm'), ...PM4.SH, [{transform:'none'}, {transform:'rotate(-10deg)', offset:.2}, {transform:'none'}], D);
  a3An(q('.pi-phones'), 62, 74, [{transform:'none'}, {transform:'translate(-1px,-1px) rotate(-4deg)', offset:.2}, {transform:'rotate(2deg)', offset:.45}, {transform:'none'}], D);
  a3An(q('.sgp-hairback'), 62, 46, [{transform:'none'}, {transform:'skewX(4deg)', offset:.25}, {transform:'skewX(-2deg)', offset:.55}, {transform:'none'}], D + 120);
  const ec = q('.pm-eyesC'), sing = q('.sgp-mouth-sing'), oh = q('.pi-mouthO');
  if(ec) ec.animate([{opacity:0}, {opacity:1, offset:.08}, {opacity:1, offset:.55}, {opacity:0, offset:.65}, {opacity:0}], D);
  if(sing && oh){ sing.animate([{opacity:1}, {opacity:0, offset:.08}, {opacity:0, offset:.7}, {opacity:1}], D); oh.animate([{opacity:0}, {opacity:1, offset:.08}, {opacity:1, offset:.7}, {opacity:0}], D); }
  const bl = q('.pi-beltlight'); if(bl) bl.animate([{opacity:1}, {opacity:.35, offset:.15}, {opacity:1, offset:.3}, {opacity:.5, offset:.4}, {opacity:1, offset:.55}], D);
  if(o.cheerLost) AX.icon(h, sgNoteHtml('#9a8aac', 0), [{transform:'translate(10px,0) rotate(0deg) scale(.9)', opacity:0}, {transform:'translate(14px,-8px) rotate(-10deg) scale(1)', opacity:1, offset:.2}, {transform:'translate(22px,40px) rotate(40deg) scale(.8)', opacity:0}], 800, {at:'top', dy:14, z:27});
}

/* ---------- Ruhe-Moment: Kopfhörer auf, Augen zu, nickt im Takt, Noten steigen auf, Kopfhörer wieder runter ---------- */
IDLE.popidol = function(h){ if(!pm4On(h)) return null;
  const q = s => a3Q(h, s), D = 3800, B = [.2, .3, .4, .5, .6, .7];            // Beats
  const beat = (on, off) => { const k = [{transform:'none'}, {transform:'none', offset:.16}]; B.forEach((b, i) => { k.push({transform:on(i), offset:b}); k.push({transform:off(i), offset:b + .05}); }); k.push({transform:'none', offset:.84}, {transform:'none'}); return k; };
  a3An(q('.pi-phones'), 62, 74, [{transform:'none', opacity:1}, {transform:'translateY(-12px) scaleX(1.25)', opacity:0, offset:.1, easing:'ease-in'}, {transform:'translateY(-12px)', opacity:0, offset:.86}, {transform:'translateY(-4px)', opacity:.6, offset:.9}, {transform:'none', opacity:1}], D);
  a3An(q('.pm-phonesUp'), 62, 52, [{transform:'translateY(10px)', opacity:0}, {transform:'translateY(10px)', opacity:0, offset:.06}, {transform:'none', opacity:1, offset:.13, easing:'ease-out'}, {transform:'none', opacity:1, offset:.84}, {transform:'translateY(8px)', opacity:0, offset:.9}, {transform:'translateY(8px)', opacity:0}], D);
  a3An(q('.sgp-hiparm'), ...PM4.HP, [{transform:'none'}, {transform:'rotate(-26deg)', offset:.08}, {transform:'none', offset:.16}, ...B.map(b => ({transform:'rotate(-5deg)', offset:b + .02})), {transform:'none', offset:.84}, {transform:'rotate(-20deg)', offset:.9}, {transform:'none'}], D);
  a3An(q('.sgp-head'), ...PM4.HEAD, beat(i => `rotate(${i % 2 ? -4 : 5}deg) translateY(1px)`, () => 'rotate(0deg)'), D);
  a3An(q('.pi-bob'), 62, 157, beat(i => `translateY(1.2px) rotate(${i % 2 ? -1 : 1}deg)`, () => 'translateY(-.6px)'), D);
  a3An(q('.sgp-hairback'), 62, 46, beat(i => `skewX(${i % 2 ? 3 : -3}deg)`, () => 'none'), D);
  const ec = q('.pm-eyesC'); if(ec) ec.animate([{opacity:0}, {opacity:0, offset:.14}, {opacity:1, offset:.17}, {opacity:1, offset:.82}, {opacity:0, offset:.85}, {opacity:0}], D);
  pm4Mouth(h, D, .16, .84);
  const bl = q('.pi-beltlight'); if(bl) bl.animate([{filter:'none'}, ...B.map(b => ({filter:'brightness(1.7)', offset:b})), {filter:'none'}], D);
  [.22, .38, .54, .68].forEach((o, i) => a3Later(h, D * o, () => { const c = i % 2 ? PM4.PK : PM4.TQ, s = i % 2 ? 1 : -1;
    AX.icon(h, sgNoteHtml(c, i % 2), [{transform:`translate(${s * 22}px,10px) scale(.4)`, opacity:0}, {transform:`translate(${s * 30}px,-10px) scale(1) rotate(${s * 8}deg)`, opacity:1, offset:.35}, {transform:`translate(${s * 38}px,-36px) scale(.8) rotate(${-s * 6}deg)`, opacity:0}], 1100, {at:'top', dy:24, z:27}); }));
  return 'pmnod'; };

/* ---------- Tod a4idolM: Schreck, Kopfhörer rutschen runter, Mikro fällt mit Rückkopplung, Strahler flackert aus, Körper sinkt und verblasst ---------- */
DEATH_STYLE.popidol = 'a4idolM';
{ const K = PM4.K, f1 = v => (+v).toFixed(1), rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  const [sx] = a3P(62, 0, K), [, gy] = a3P(62, 157, K);
  /* Bühnenlicht von oben: an, flackert, aus */
  const spot = `<g opacity="0"><path d="M${sx - 8} 0 L${sx + 8} 0 L${sx + 34} ${gy} L${sx - 34} ${gy}Z" fill="#fff4d0" opacity=".3"/><ellipse cx="${sx}" cy="${gy}" rx="36" ry="6" fill="#fff4d0" opacity=".45"/>
    ${a3Smil('opacity', '0;1;1;.15;.85;.1;.5;0;0', 1.9, 0, ' keyTimes="0;.06;.5;.56;.62;.7;.76;.84;1"')}</g>`;
  /* Rückkopplung: gezackte Bögen am fallenden Mikro (folgen grob dem Fall) */
  let fb = ''; for(let i = 0; i < 4; i++){ const [x, y] = a3P(57 + i * 1.5, 66 + i * 18, K), d = `M${f1(x)} ${f1(y - 7)} l2.4 2.4 l-2 2.4 l2.4 2.4 l-2 2.4 l2.4 2.4`;
    fb += `<g opacity="0"><path d="${d}" stroke="#2a0a18" stroke-width="2.6" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="${i % 2 ? PM4.PK : PM4.TQ}" stroke-width="1.2" fill="none" stroke-linejoin="round"/>
      ${a3Smil('opacity', '0;.9;.3;.8;0', .42, .95 + i * .12)}${a3SmilT('translate', '0 0;5 -2', .42, .95 + i * .12)}</g>`; }
  /* Noten sinken matt zu Boden, während der Körper verblasst */
  let nt = ''; for(let i = 0; i < 6; i++){ const [x, y] = a3P(48 + rnd(i, 1) * 28, 80 + rnd(i, 2) * 40, K), b = 1.75 + i * .1, c = i % 2 ? '#c88aa8' : '#7ab8b4', land = gy - 3 - y;
    nt += `<g opacity="0" transform="translate(${f1(x)} ${f1(y)})">${a3Smil('opacity', '0;.85;.85;0', 1.1, b, ' keyTimes="0;.15;.7;1"')}${a3SmilT('translate', `${f1(x)} ${f1(y)};${f1(x + (rnd(i, 3) - .5) * 10)} ${f1(y + land)}`, 1.1, b, ' calcMode="spline" keyTimes="0;1" keySplines=".4 0 .7 1"')}
      <path d="M0 0 V-6 L4 -7.2 V-1.2" stroke="#2a1a2a" stroke-width="2" fill="none"/><path d="M0 0 V-6 L4 -7.2 V-1.2" stroke="${c}" stroke-width=".9" fill="none"/><ellipse cx="-1.2" cy=".3" rx="1.6" ry="1.1" fill="${c}" stroke="#2a1a2a" stroke-width=".7"/><ellipse cx="2.8" cy="-.9" rx="1.6" ry="1.1" fill="${c}" stroke="#2a1a2a" stroke-width=".7"/></g>`; }
  DEATH_PROPS.a4idolM = {b:spot, f:fb + nt};
}
