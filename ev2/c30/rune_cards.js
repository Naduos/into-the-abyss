/* === Runebinder Rework (15.12.): Kartenpool (44 Karten), Verhalten, Texte, Start-Deck ===
   Daten GENERIERT (rune_cards_data.js RBD, rune_cards_art.js RBD_ART) aus /tmp/runebinder/kern.json. Verhalten je Karte: RBK[key] = {im, st, pk, give, post, need, hit}.
   vi: 0 Normal, 1 Upgrade, 2 Foil, 3 Foil+Upgrade. Auswahl: S.playPick (Karten-IDs, aus dem Menue rune_ui.js) oder, ohne Auswahl (Bot/Sim), deterministisch automatisch. */
const RBD_BY = {}; for(const r of RBD){ sbFix(r); sbImpPrep(r); RBD_BY[r.key] = r; }
const rbF = vi => vi >= 2, rbU = vi => vi % 2 === 1, rbV = (vi, a) => a[vi];
const rbBy = (h, c) => h.id;
/* ---------- Auswahl und Vergabe ---------- */
function rbDstTypes(src, noEcho){ const m = rbImpOf(src); return m ? ['amp', 'mod'].map(sl => m[sl]).filter(i => i && !(noEcho && i.t === 'echo')).map(i => i.t) : []; }
function rbPkOk(step, c, self, src){
  if(!c || self && c.id === self.id) return false;
  const f = step.f;
  if(f === 'any') return true;
  if(f === 'dst') return !!src && c !== src && rbDstTypes(src, step.noEcho).some(t => rbOk(c, t, {manual:true}));
  if(f === 'imp') return rbHas(c);
  if(f === 'shiftsrc'){ const o = rbFind(c.id), m = rbImpOf(c); if(!o || o.pile !== 'discard' || !m) return false;   // Shift Sigil, Schritt 1: Karte mit Imprints im Ablagestapel, deren Imprint auf eine Handkarte desselben Helden passt
    return ['amp', 'mod'].some(sl => m[sl] && (o.h.hand || []).some(y => (!self || y.id !== self.id) && rbOk(y, m[sl].t, {manual:true}))); }
  if(f === 'shiftdst'){ if(!src) return false; const o = rbFind(c.id), so = rbFind(src.id); return !!o && !!so && o.pile === 'hand' && o.h === so.h && c !== src && rbDstTypes(src).some(t => rbOk(c, t, {manual:true})); }   // Schritt 2: passende Handkarte desselben Helden
  if(f === 'surge'){ const m = rbImpOf(c); return !!(m && m.amp && RB_NUM.has(m.amp.t)); }
  if(f === 'rewrite'){ const m = rbImpOf(c); return !!(m && ((m.amp) || (m.mod && m.mod.t !== 'echo'))); }
  if(f === 'eternal') return rbOk(c, 'edge', {manual:true}) && !c.tmp && !rbEternalUsed(c);
  return rbOk(c, f, {manual:true});
}
/* Eternal Inscription: einmal pro Karte und Biom (Marke an der Deck-Karte, wird mitgespeichert) */
const rbBiomeNo = () => S.biomeIdx || 0;
const rbEternalUsed = c => c.rbEtB !== undefined && c.rbEtB === rbBiomeNo();
function rbAllCards(){ const L = []; for(const u of heroList()){ if(u.dead) continue; for(const [p, n] of [[u.hand, 0], [u.draw, 1], [u.discard, 2]]) for(const c of (p || [])) L.push({h:u, c, pile:n}); } return L; }
function rbCands(step, self){ return rbAllCards().filter(o => rbPkOk(step, o.c, self)); }
function rbAutoPicks(step, self, n, taken, src){
  const L = rbAllCards().filter(o => rbPkOk(step, o.c, self, src)).filter(o => !(taken || []).includes(o.c.id));
  const t = typeof step.f === 'string' && RBI[step.f] ? step.f : (step.f === 'dst' || step.f === 'shiftdst') && src ? (rbDstTypes(src, step.noEcho)[0] || 'edge') : 'edge';
  if(step.f === 'shiftsrc'){ const q = c => { const m = rbImpOf(c) || {}; return (m.amp ? m.amp.ch : 0) + (m.mod ? m.mod.ch : 0); }; L.sort((a, b) => q(b.c) - q(a.c) || a.c.id - b.c.id); return L.slice(0, n).map(o => o.c); }
  L.sort((a, b) => a.pile - b.pile || (a.c.tmp ? 1 : 0) - (b.c.tmp ? 1 : 0) || rbScore(b.c, t) - rbScore(a.c, t) || a.c.id - b.c.id);
  return L.slice(0, n).map(o => o.c);
}
function rbPicked(x, stepIdx){
  const steps = x.pk, st = steps[stepIdx]; if(!st) return [];
  const n = typeof st.n === 'function' ? st.n(x.vi) : (st.n || 1);
  let off = 0; for(let i = 0; i < stepIdx; i++) off += typeof steps[i].n === 'function' ? steps[i].n(x.vi) : (steps[i].n || 1);
  const src = st.f === 'dst' || st.f === 'shiftdst' ? rbPicked(x, 0)[0] : null;
  if(Array.isArray(S.playPick)){
    const out = []; for(const id of S.playPick.slice(off, off + n)){ const o = rbFind(id); if(o && rbPkOk(st, o.c, x.c, src) && !out.includes(o.c)) out.push(o.c); } return out; }
  return rbAutoPicks(st, x.c, n, x.taken, src);
}
const rbImpPlus = (x, t) => { const r = RBD_BY[x.c.key], i = r && r.imi; if(i == null || r.key === 'rb_surgeglyph' || !RB_NUM.has(t)) return 0; return (x.v[i] - r.slots[i][x.vi]) || 0; };   // Prozent-Gems: so viel staerker wird der Imprint dieser Karte (sbslots.js SB_IMP)
function rbGiveBy(x, c, t, o){   // Vergabe durch eine Karte: Etching-/Glyphwork-Edelstein, Convergence
  o = {...o, by:x.h.id}; const g = typeof rbGemB === 'function' ? rbGemB(x.c, t) : null;
  if(g){ o.ch = (o.ch != null ? o.ch : RBI[t].ch) + g.ch; if(RBI[t].v && o.manual !== 2) o.v = (o.v != null ? o.v : RBI[t].v) + g.v; }
  const ip = rbImpPlus(x, t); if(ip && RBI[t].v) o.v = Math.max(1, (o.v != null ? o.v : RBI[t].v) + ip);
  const m = rbGive(c, t, o);
  if(m && t !== 'echo' && !o.noConv) rbConverge(x, c, t, m);
  return m;
}
function rbConverge(x, c, t, m){
  try { const R = rbS(); if(R.conv.r !== S.round) R.conv = {r:S.round, n:0}; let cap = 0; for(const u of heroList()) if(!u.dead) cap += u.status.rbConv || 0;
    if(R.conv.n >= cap || !cap) return; const ow = rbOwner(c); if(!ow) return;
    const L = rbAutoCards(t, x.h, {n:1, heroes:[ow], hand:true, exclude:[c.id], noRenew:true}); if(!L.length) return;
    R.conv.n++; rbGive(L[0], t, {v:rbRaw(m), ch:m.ch, by:x.h.id, auto:true}); } catch(e){ console.error(e); }
}
/* ---------- Verhalten je Karte ---------- */
const RB_PW = (key, stat, vals) => ({post:x => { buffApply(x.h, stat, vals[x.vi]); if(key === 'livingscript') x.h.rbLivV = Math.max(x.h.rbLivV || 0, rbF(x.vi) ? 1 : 0); }});
const gv1 = (t, vf, chf) => ({pk:vi => [{f:t}], give:vi => [{t, ...(vf ? {v:vf(vi)} : {}), ...(chf ? {ch:chf(vi)} : {})}]});
/* Auto-Karten: sel(x) liefert die Zielkarten (x = {h, c, vi, dry, taken}); Trockenlauf (x.dry) nur fuer need/Bot, ohne Zufall. give(vi) = Imprints je Zielkarte. Menue nur bei pk (Echo, Eternal, Masterpiece, Mirror, Doubled). */
const rbEx = x => [...(x.taken || []), ...(x.c ? [x.c.id] : [])];
const RBK = {
  rb_whettingglyph:{im:(v, vi) => ({draw:1}), sel:x => rbPickRandom('edge', x.h, {n:1, exclude:rbEx(x), dry:x.dry}), give:vi => [{t:'edge', v:rbF(vi) ? 5 : 4}]},
  rb_etchedstrike:{im:v => ({dmg:v[0]}), post:x => { if(x.hadImp) drawCards(x.h, x.v[1]); }},
  rb_crackingblow:{im:v => ({dmg:v[0]}), sel:x => rbPickRandom('shatter', x.h, {n:1, exclude:rbEx(x), dry:x.dry}), give:vi => [{t:'shatter'}]},
  rb_shieldsigil:{im:v => ({block:v[0]}), sel:x => rbPickRandom('fortify', x.h, {n:1, exclude:rbEx(x), dry:x.dry}), give:vi => [{t:'fortify'}]},
  rb_quickeningglyph:{im:(v, vi) => ({draw:1}), sel:x => rbMostExpensive('quicken', x.h, {n:1, exclude:rbEx(x)}), give:vi => [{t:'quicken', ch:rbF(vi) ? 3 : 2}]},
  rb_wideningsigil:{im:v => ({block:v[0]}), sel:x => rbPickRandom('radius', x.h, {n:1, exclude:rbEx(x), dry:x.dry}), give:vi => [{t:'radius', ch:rbF(vi) ? 3 : 2}]},
  rb_mendingglyph:{im:v => ({heal:v[0]}), sel:x => rbTopHeal('mending', x.h, {n:1, exclude:rbEx(x)}), give:vi => [{t:'mending'}]},
  rb_coiledglyph:{post:x => { { const g = rbGemB(x.c, 'edge') || {ch:0, v:0}; rbPrime(x.t, 'edge', {v:Math.max(1, (rbU(x.vi) ? 4 : 3) + g.v + rbImpPlus(x, 'edge')), ch:Math.min(RB_MAXCH, (rbF(x.vi) ? 4 : 3) + g.ch), by:x.h.id}); } }},
  rb_glyphburst:{im:v => ({dmg:v[0]}), st:(c, s, m) => { const o = rbOwner(c); if(!o) return; const d = RBD_BY[c.key], vi = s.ax ? s.ax.rbV | 0 : 0, n = (o.hand || []).filter(y => y !== c && rbHas(y)).length; if(n) s.dmg += n * sbVals(s, d, vi)[1]; }},
  rb_retrace:{im:v => ({draw:1}), fit:x => rbMostDrained(x.h, {exclude:rbEx(x)}), post:x => { const L = rbMostDrained(x.h, {exclude:rbEx(x)}); for(const c of L){ const m = rbImpOf(c); if(!m) continue; for(const sl of ['amp', 'mod']){ const i = m[sl]; if(!i || i.t === 'echo') continue; if(rbF(x.vi)) i.cap = Math.min(RB_MAXCH, i.cap + 1); i.ch = i.cap; } try { rbFx(c, 'refill'); } catch(e){} } rbAnnounce(x.h, L, 'Retrace', '#b47cff'); }},
  rb_keensight:{im:(v, vi) => ({draw:rbU(vi) ? 1 : 0}), sel:x => rbTopDamage('precision', x.h, {n:1, exclude:rbEx(x)}), give:vi => [{t:'precision', ch:rbF(vi) ? 2 : 1}]},
  rb_deepetch:{sel:x => rbCheapest('edge', x.h, {n:1, exclude:rbEx(x)}), give:vi => [{t:'edge', v:rbU(vi) ? 4 : 3, ch:rbF(vi) ? 5 : 4}]},
  rb_flurrysigil:{im:(v, vi) => ({draw:1}), sel:x => rbPickRandom('flurry', x.h, {n:1, exclude:rbEx(x), dry:x.dry}), give:vi => [{t:'flurry', ch:rbF(vi) ? 2 : 1}]},
  /* Rewrite: schwaechste Amplification (nicht Precision) wird je nach Kartentyp frisches Edge, Fortify oder Mending (Standard-Aufladungen, U +1, max 5) */
  rb_rewrite:{im:(v, vi) => ({draw:rbF(vi) ? 1 : 0}), fit:x => rbWeakestAmp(x.h, {exclude:rbEx(x)}), post:x => {
      const c = rbWeakestAmp(x.h, {exclude:rbEx(x)})[0]; if(!c) return; const m = rbImpOf(c), old = m && m.amp; if(!old) return; const t = rbRewriteType(c); if(!t) return;
      const g = rbGemB(x.c, t) || {ch:0, v:0}; m.amp = null;
      const r = rbGive(c, t, {v:Math.max(1, RBI[t].v + rbImpPlus(x, t), t === old.t ? rbRaw(old) : 0), ch:Math.min(RB_MAXCH, RBI[t].ch + (rbU(x.vi) ? 1 : 0)), by:x.h.id, manual:true}); if(!r){ m.amp = old; return; }
      rbAnnounce(x.h, [c], 'Rewrite', RBI[t].col); }},
  /* Shift Sigil (manuell, 15.12.): Schritt 1 Quelle = Karte mit Imprints im Ablagestapel des Teams, Schritt 2 Ziel = passende Karte in der Hand desselben Helden. Alle passenden Imprints wandern (U: +1 Aufladung, Echo nicht). */
  rb_shiftsigil:{pk:vi => [{f:'shiftsrc'}, {f:'shiftdst'}], im:(v, vi) => ({draw:rbF(vi) ? 1 : 0}), need:(h, s) => rbCands({f:'shiftsrc'}, null).length ? '' : 'No fitting card', post:x => {
      const src = rbPicked(x, 0)[0], dst = rbPicked(x, 1)[0]; if(!src || !dst || src === dst) return; const m = rbImpOf(src); if(!m) return; let moved = false;
      for(const sl of ['amp', 'mod']){ const i = m[sl]; if(!i || !rbOk(dst, i.t, {manual:true})) continue;
        const r = rbGive(dst, i.t, {v:rbRaw(i), ch:Math.min(RB_MAXCH, i.ch + (rbU(x.vi) && i.t !== 'echo' ? 1 : 0)), by:x.h.id, manual:true}); if(r){ m[sl] = null; moved = true; } }
      if(!m.amp && !m.mod) delete S.rbImp[src.id];
      if(moved){ try { const ow = rbOwner(dst); if(!PREVIEW && ow) rbBeam(x.h, [dst]); } catch(e){} rbAnnounce(x.h, [dst], 'Shift Sigil', '#b47cff'); } }},
  rb_honingstrike:{im:v => ({dmg:v[0]}), post:x => { rbGiveBy(x, x.c, 'edge', {auto:true}); }},
  rb_etchedbarrier:{im:v => ({block:v[0]}), sel:x => rbTopBlock('fortify', x.h, {n:1, exclude:rbEx(x)}), give:vi => [{t:'fortify'}]},
  rb_hurriedscript:{post:x => { { const g = rbGemB(x.c, 'quicken') || {ch:0}; rbPrime(x.t, 'quicken', {ch:Math.min(RB_MAXCH, (rbF(x.vi) ? 3 : 2) + g.ch), by:x.h.id}); } drawCards(x.t, x.v[0]); }},
  rb_faultlinestrike:{im:v => ({dmg:v[0]}), hit:(x, t) => t && t.status && t.status.vulnerable > 0 ? x.v[1] : 0},
  rb_rallyingglyph:{im:(v, vi) => ({draw:rbU(vi) ? 1 : 0}), post:x => {
      const L = rbTopDamage('edge', x.h, {n:living().length, perHero:true}); for(const c of L) rbGiveBy(x, c, 'edge', {v:rbF(x.vi) ? 4 : 3, auto:true}); rbAnnounce(x.h, L, 'Rallying Glyph', RBI.edge.col); }},
  rb_mirrorglyph:{pk:vi => [{f:'imp'}, {f:'dst'}], post:x => {
      const src = rbPicked(x, 0)[0], dst = rbPicked(x, 1)[0]; if(!src || !dst || src === dst) return; const m = rbImpOf(src); if(!m) return;
      for(const sl of ['mod', 'amp']){ const i = m[sl]; if(!i) continue; if(sl === 'mod' && i.t !== 'echo' && m.amp && rbOk(dst, m.amp.t, {manual:true})) continue; if(!rbOk(dst, i.t, {manual:true})) continue;
        if(rbGive(dst, i.t, {v:rbRaw(i), ch:rbF(x.vi) ? i.cap : i.ch, by:x.h.id, manual:true})) break; } }},
  rb_surgeglyph:{fit:x => rbMostCharges(x.h, {exclude:rbEx(x)}), post:x => { const L = rbMostCharges(x.h, {exclude:rbEx(x)}); for(const c of L){ const a = (rbImpOf(c) || {}).amp; if(!a || !RB_NUM.has(a.t)) continue; a.v = Math.min(RBI[a.t].max, a.v + x.v[0]); } rbAnnounce(x.h, L, 'Surge Glyph', '#ffd24a'); }},
  rb_runicrenewal:{fit:x => [1], post:x => { const u = rbHeroMostDrained(x.h) || x.h; for(const c of [...(u.hand || []), ...(u.discard || [])]){ const m = rbImpOf(c); if(!m) continue; for(const sl of ['amp', 'mod']){ const i = m[sl]; if(!i || i.t === 'echo') continue; if(rbF(x.vi)) i.cap = Math.min(RB_MAXCH, i.cap + 1); i.ch = i.cap; } } drawCards(u, x.v[0]); try { rbFx(null, 'refill', {hero:u}); } catch(e){} }},
  rb_greaterinscription:{post:x => buffApply(x.h, 'rbGreater', x.v[0])},
  rb_enduringglyphs:RB_PW('enduringglyphs', 'rbEndure', [1, 1, 2, 2]),
  rb_scatterglyph:{im:(v, vi) => ({draw:rbU(vi) ? 1 : 0}), sel:x => rbTopDamage('radius', x.h, {n:2, perHero:true, exclude:rbEx(x)}), give:vi => [{t:'radius', ch:rbF(vi) ? 3 : 2}]},
  rb_sunderingedge:{im:v => ({dmg:v[0]}), post:x => { const t = x.K && x.K.c3t; if(x.hadAmp && t && !t.hero && !t.dead) applyStatus(t, 'vulnerable', x.v[1]); }},
  rb_perfectetching:{sel:x => { const both = c => rbOk(c, 'quicken'); const L = rbMostExpensive('precision', x.h, {n:1, exclude:rbEx(x), filter:both}); return L.length ? L : rbMostExpensive('precision', x.h, {n:1, exclude:rbEx(x)}); }, give:vi => [{t:'precision', ch:rbF(vi) ? 2 : 1}, {t:'quicken', ch:2}]},
  rb_lightenedload:{im:(v, vi) => ({draw:rbU(vi) ? 1 : 0}), post:x => { const all = []; for(const u of heroList()){ if(u.dead) continue;
      const L = rbMostExpensive('quicken', x.h, {n:1, heroes:[u]}); for(const c of L){ rbGiveBy(x, c, 'quicken', {ch:rbF(x.vi) ? 2 : 1, auto:true}); all.push(c); } } rbAnnounce(x.h, all, 'Lightened Load', RBI.quicken.col); }},
  rb_runicpreservation:RB_PW('runicpreservation', 'rbPres', [1, 1, 2, 2]),
  rb_runicconvergence:RB_PW('runicconvergence', 'rbConv', [1, 1, 2, 2]),
  rb_doubledglyph:{pk:vi => [{f:'edge'}], give:vi => [{t:'edge', v:rbU(vi) ? 5 : 3, ch:rbF(vi) ? 2 : 3}, {t:'flurry', ch:rbF(vi) ? 2 : 1}]},
  rb_codexstrike:{im:v => ({dmg:v[0]}), st:(c, s, m) => { const n = m ? (m.amp ? 1 : 0) + (m.mod ? 1 : 0) : 0; if(n) s.dmg += n * sbVals(s, RBD_BY[c.key], s.ax ? s.ax.rbV | 0 : 0)[1]; }},
  rb_glyphwall:{im:v => ({blockAll:v[0]}), post:x => { const L = rbTopBlock('fortify', x.h, {n:living().length, perHero:true}); for(const c of L) rbGiveBy(x, c, 'fortify', {auto:true}); rbAnnounce(x.h, L, 'Glyphwall', RBI.fortify.col); }},
  rb_stormofglyphs:{im:(v, vi) => ({draw:rbU(vi) ? 1 : 0}), sel:x => rbPickRandom('flurry', x.h, {n:rbF(x.vi) ? 4 : 3, exclude:rbEx(x), dry:x.dry}), give:vi => [{t:'flurry'}]},
  rb_livingscript:RB_PW('livingscript', 'rbLiving', [1, 1, 1, 1]),
  rb_shatteringverdict:{im:v => ({dmg:v[0], vuln:1}), post:x => { rbGiveBy(x, x.c, 'precision', {auto:true}); }},
  rb_gatheredglyphs:{im:(v, vi) => ({draw:rbU(vi) ? 1 : 0}), post:x => { const all = [];
      for(const u of (rbF(x.vi) ? living() : [x.h])){ const src = (u.discard || []).filter(rbHas).sort((a, b) => a.id - b.id);
        for(const c of src){ const m = rbImpOf(c); for(const sl of ['amp', 'mod']){ const i = m && m[sl]; if(!i) continue;
          const L = rbAutoCards(i.t, x.h, {n:1, heroes:[u], hand:true, noRenew:true}); if(!L.length) continue; if(rbGive(L[0], i.t, {v:rbRaw(i), ch:i.ch, by:x.h.id, auto:true})){ m[sl] = null; all.push(L[0]); } }
          if(m && !m.amp && !m.mod) delete S.rbImp[c.id]; } } rbAnnounce(x.h, all, 'Gathered Glyphs', '#b47cff'); }},
  rb_echoinscription:{pk:vi => [{f:'echo', n:rbF(vi) ? 2 : 1}], give:vi => [{t:'echo'}]},
  rb_eternalinscription:{pk:vi => [{f:'eternal'}], post:x => {
      const c = rbPicked(x, 0)[0]; if(!c || rbEternalUsed(c)) return; const ow = rbOwner(c); if(!ow || !(ow.deck || []).includes(c)) return;
      rbGiveBy(x, c, 'edge', {manual:true}); const R = rbS(); (R.eternal = R.eternal || []).push({hero:ow.id, card:c.id, n:[2, 3, 3, 5][x.vi]}); c.rbEtB = rbBiomeNo(); }},
  rb_masterengraver:RB_PW('masterengraver', 'rbMaster', [2, 2, 3, 3]),
  rb_spreadingscript:{im:(v, vi) => ({draw:rbU(vi) ? 1 : 0}), post:x => { const L = rbAutoCards('radius', x.h, {n:99, noRenew:true}); for(const c of L) rbGiveBy(x, c, 'radius', {ch:rbF(x.vi) ? 2 : 1, auto:true}); rbAnnounce(x.h, L, 'Spreading Script', RBI.radius.col); }},
  rb_wakingglyphs:{im:(v, vi) => ({}), post:x => { for(const u of living()){ if(!u.rbPrime) rbPrime(u, 'flurry', {by:x.h.id, auto:true}); if(x.v[0] > 0) drawCards(u, x.v[0]); } }},
  rb_masterpiece:{pk:vi => [{f:'edge'}], give:vi => [{t:'edge', v:rbU(vi) ? 8 : 6, ch:rbF(vi) ? 4 : 3}, {t:'quicken', ch:rbF(vi) ? 4 : 3}]},
};
/* ---------- Texte ---------- */
const rbBold = t => t.split(/(<[^>]+>)/).map(p => p[0] === '<' ? p : p.replace(/(?<![\u0002\d])\d+(?:[–-]\d+)?%?\+?/g, m => `<b>${m}</b>`)).join('');
let RB_CUR = null;
{ const _dp = krDescPost; krDescPost = function(c){ const o = RB_CUR; RB_CUR = c; try { return _dp.apply(this, arguments); } finally { RB_CUR = o; } }; }
const rbLive = () => !!(CND_CTX && CND_CTX.live);
function rbCondOn(key){
  if(!rbLive() || !RB_CUR) return false;
  if(key === 'imp') return rbCount(RB_CUR) > 0 || !!rbVirtual(RB_CUR, null);
  if(key === 'amp'){ const m = rbEff(RB_CUR); return !!(m && m.amp); }
  if(key === 'hand'){ const o = rbOwner(RB_CUR); return !!o && (o.hand || []).some(y => y !== RB_CUR && rbHas(y)); }
  if(key === 'vuln'){ try { return cndTargets().some(e => (e.status.vulnerable || 0) > 0); } catch(e){ return false; } }
  return false;
}
const RB_LIVE_STAT = ['dmg', 'block', 'heal', 'blockAll'];
/* Imprint-Staerke durch Prozent-Gems im Text: "Apply Edge" -> "Apply Edge +4" (gelb), gekappt wie im Spiel */
function rbImpText(r, vi, v, t, hold){
  if(r.imi == null || r.key === 'rb_surgeglyph') return t; const d = v[r.imi] - r.slots[r.imi][vi]; if(!d && !(RB_CUR && (RB_CUR.gems || []).some(g => g && g.type === 'gamblegem'))) return t;   // Gamble: Staerke immer nennen, sonst passt Unter- und Obergrenze nicht zusammen
  const put = (k, b) => { const q = k.toLowerCase(); hold.push(`<b class="gmy">${Math.min(SB_IMAX[q], Math.max(1, b + d))}</b>`); return `${k} +\u0002${hold.length - 1}\u0003`; };
  if(r.key === 'rb_rewrite') return /^Replace/.test(t) ? t.replace(/fresh .*$/, m => m.replace(/Edge|Fortify|Mending/g, k => put(k, RBI[k.toLowerCase()].v))) : t;
  return /\b(?:Apply|Prime)\b/i.test(t) ? t.replace(/\b(Edge|Fortify|Mending)\b(?: \+(?:\d+|\{\d+\}))?/, (m, k) => put(k, r.slots[r.imi][vi])) : t; }
function rbLines(key, vi, st){
  const r = RBD_BY[key], out = [], K = RBK[key] || {}, v = sbVals(st, r, vi);
  /* Slot 0 zeigt die Wirkung (stats inkl. Edge/Fortify/Mending/Edelsteine/Zaehl-Boni), Bonus gelb (gmy) wie bei Edelstein-Werten */
  let live = null; try { if(st && K.im){ const o = K.im(r.slots.map(a => a[vi]), vi), k = RB_LIVE_STAT.find(q => o[q] != null); if(k && st[k] > 0 && r.slots[0]) live = st[k]; } } catch(e){}
  for(const l of r.lines){
    let t = Array.isArray(l) ? l[vi] : l; if(!t || t === 'Vanish') continue;
    const hold = []; t = rbImpText(r, vi, v, t, hold).replace(/\{(\d+)\}/g, (m, i) => { const a = r.slots[+i]; let n = v[+i]; if(live != null && +i === 0) n = live; hold.push(`<b${live != null && +i === 0 && n > a[vi] ? ' class="gmy"' : n > (+i >= r.fix0 ? a[vi] : a[0]) ? ' class="up"' : ''}>${n}</b>`); return '\u0002' + (hold.length - 1) + '\u0003'; });
    t = sbPlural(rbBold(t).replace(/\u0002(\d+)\u0003/g, (m, i) => hold[+i]));
    const pw = /^Until the end of the fight:\s*/.exec(t); if(pw) t = `<b class="buffline">Until the end of the fight:</b> ${t.slice(pw[0].length)}`;
    if(/^If this card has an Imprint/.test(t)) t = cnd(rbCondOn('imp'), t);
    else if(/^If this card has an Amplification/.test(t)) t = cnd(rbCondOn('amp'), t);
    else if(/^Deal <b>4<\/b> more for each Imprint/.test(t)) t = cnd(rbCondOn('imp'), t);
    else if(/more for each card in your hand with an Imprint/.test(t)) t = cnd(rbCondOn('hand'), t);
    else if(/^If the target is Vulnerable/.test(t)) t = cnd(rbCondOn('vuln'), t);
    out.push(t);
  }
  return out;
}
/* ---------- CARDS aufbauen ---------- */
const RBC = {}, RB_AUTO_TGT = ['Random card', 'Auto card', 'Auto hero'];
for(const r of RBD){
  const K = RBK[r.key] || {}, tg = r.target, im0 = K.im ? K.im(r.slots.map(a => a[0]), 0) : {}; sbPrep(r, K.im);
  const d = {name:r.name, rarity:r.rarity, cost:r.cost[0], type:r.type, spec:'runebinder', ax:{c3:'rbp', rbk:r.key, rbV:0, ...sbAx(r, 0)}, up:{ax:{rbV:1}}, upText:r.cost[1] < r.cost[0] ? 'Costs less' : 'Higher values', rb:{r, K},
    c3fix:(s, x, L, c) => { sbOwnText(c, L, () => { const O = rbLines(r.key, (x && x.rbV) | 0, s); if(typeof rbGemLines === 'function') rbGemLines(O, r, x); return O; }, s); }};
  if(tg === 'Any hero') d.allyTarget = true; else if(tg === 'Self only' || tg === 'ALL heroes' || tg === 'Chosen card' || RB_AUTO_TGT.includes(tg)) d.selfOnly = true; else if(tg === 'All enemies') d.aoe = true;
  if(tg === 'ALL heroes' || tg === 'Chosen card' || RB_AUTO_TGT.includes(tg)) d.rbTgt = tg;
  if(r.lines.some(l => l === 'Vanish') || r.type === 'buff') d.exhaust = true;
  Object.assign(d, im0); RBC[r.key] = d;
}
addExpansion(RBC, RBD_ART);
for(const r of RBD) SVG['card_' + r.key] = `<svg width="54" height="54" viewBox="0 0 54 54">${CARD_ART[r.key]}</svg>`;
function rbVarApply(s, d, vi){
  const r = d.rb.r, K = d.rb.K, o = K.im ? K.im(r.slots.map(a => a[vi]), vi) : {};
  for(const k in o) if(k !== 'ax') s[k] = o[k];
  s.ax = {...s.ax, rbV:vi, ...sbAx(r, vi)}; s.cost = r.cost[vi];
}
{ const _au = applyUpgrade; applyUpgrade = function(s, d){ if(d && d.rb) return rbVarApply(s, d, 1); return _au.apply(this, arguments); }; }
{ const _af = applyFoil; applyFoil = function(s, d){ if(d && d.rb) return rbVarApply(s, d, s.upgraded ? 3 : 2); return _af.apply(this, arguments); }; }
{ const _cd = cardDesc; cardDesc = function(c){ const o = _cd.apply(this, arguments); try { const d = c && CARDS[c.key]; if(d && d.rbTgt) return o.replace('<span class="tgt">Self only</span>', `<span class="tgt">${d.rbTgt}</span>`); } catch(e){} return o; }; }
/* ---------- Ausfuehrung ---------- */
C3H.rbp = {
  need:(h, s) => { const k = s.ax && s.ax.rbk, K = RBK[k]; if(!K) return ''; const vi = s.ax.rbV | 0;
    if(K.need){ const q = K.need(h, s); if(q) return q; }
    if(!(s.draw > 0 || s.block > 0 || s.heal > 0 || s.dmg > 0 || s.blockAll > 0)){
      if(K.pk){ const st = K.pk(vi); if(st.length && !st.some(p => rbCands(p, null).length)) return 'No fitting card'; }
      else if(K.sel || K.fit){ const f = K.fit || K.sel; if(!f({h, c:null, vi, dry:true, taken:[]}).length) return 'No fitting card'; } }
    return ''; },
  hit:(h, s, t, K0) => { const K = RBK[s.ax.rbk]; return K && K.hit ? K.hit({h, s, v:sbVals(s, RBD_BY[s.ax.rbk], s.ax.rbV | 0)}, t) || 0 : 0; },
  post:async (h, c, s, d, K0) => {
    const k = s.ax.rbk, K = RBK[k], r = RBD_BY[k], vi = s.ax.rbV | 0, pl = S.rb && S.rb.play && S.rb.play[c.id];
    const t = K0 && K0.c3r && K0.c3r.hero && !K0.c3r.dead ? K0.c3r : h;
    const x = {h, c, s, d, K:K0, t, vi, v:sbVals(s, r, vi), hadImp:!!(pl && (pl.amp || pl.mod)), hadAmp:!!(pl && pl.amp), pk:K.pk ? K.pk(vi) : [], taken:[], dry:false};
    if(K.sel){ const gives = K.give(vi), reps = Math.min(3, Math.max(1, s.repeats || 1)), all = [];   // Wiederholung (Echo): waehlt neu und laesst schon getroffene Karten aus
      for(let rp = 0; rp < reps; rp++){ const picks = K.sel(x); for(const c2 of picks){ for(const g of gives) rbGiveBy(x, c2, g.t, {...g, auto:true}); x.taken.push(c2.id); all.push(c2); } if(!picks.length) break; }
      if(all.length) rbAnnounce(h, all, c.name || cardName(c), RBI[gives[0].t].col); }
    else if(K.give){ const gives = K.give(vi);
      const picks = rbPicked(x, 0);
      for(const c2 of picks) for(const g of gives) rbGiveBy(x, c2, g.t, {...g, manual:true});
      if(picks.length && !PREVIEW) try { rbBeam(h, picks); } catch(e){} }
    if(K.post) for(let rp = Math.max(1, s.repeats || 1); rp > 0; rp--) await K.post(x);   // Thousand Cuts: auch der eigene Effekt laeuft mehrfach
    if(!PREVIEW){ try { updateUnit(h); renderHand(); heroList().forEach(updateUnit); } catch(e){} } }};
/* ---------- Hover-Begriffe fuer Runebinder-Karten und Karten mit Imprints ---------- */
const RB_TERMS = [['Edge', /\bEdge\b/], ['Fortify', /\bFortify\b/], ['Mending', /\bMending\b/], ['Precision', /\bPrecision\b/], ['Shatter', /\bShatter\b/], ['Quicken', /\bQuicken\b/], ['Radius', /\bRadius\b/], ['Flurry', /\bFlurry\b/],
  ['Echo (Imprint)', /\bEcho\b/], ['Prime', /\bPrimed?\b/], ['Charges', /\bcharges?\b/], ['Amplification', /\bAmplification\b/], ['Modification', /\bModification\b/], ['Imprint', /\bImprints?\b/], ['Runic Infusion', /\bRunic Infusion\b/]];
{ const _ck = cardKeywords; cardKeywords = function(c, txt){ const r = _ck.apply(this, arguments);
    try { const d = cardD(c), mine = d && d.spec === 'runebinder', has = rbHas(c); if(mine || has){
      let out = r.filter(x => x[1] !== 'Imprint (Soulbinder)' && !(mine && x[1] === 'Echo' || mine && x[1] === 'Flurry' && !/Flurry/.test(txt || '')));
      const plain = String(txt || '').replace(/<[^>]+>/g, ' ');
      for(const [n, re] of RB_TERMS){ if(n === 'Flurry' || n === 'Echo (Imprint)' ? (re.test(plain) && mine) || (has && rbHasType(c, n === 'Flurry' ? 'flurry' : 'echo')) : re.test(plain) || (has && n === 'Imprint')){
        const g = GLOSS_STATUS.find(y => y[1] === n); if(g && !out.some(y => y[1] === n)) out.push(g); } }
      return out; } } catch(e){ console.error(e); }
    return r; }; }
const rbHasType = (c, t) => { const m = rbImpOf(c); return !!(m && ((m.amp && m.amp.t === t) || (m.mod && m.mod.t === t))); };
/* Start-Deck setzt rbApplySpec (rune_core.js) */
