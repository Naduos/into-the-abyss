/* === Runebinder Umbau (15.12.): automatische Zielwahl (Zufall und Smart), kein Menue ===
   Entwurf: /tmp/runebinder/auto_entwurf.md. Regeln als Hilfsfunktionen; Karten haengen sie in rune_cards.js (RBK[key].sel) ein.
   DETERMINISMUS (Koop): jede Funktion bildet erst eine Kandidatenliste in fester Reihenfolge. Smart: freier Slot zuerst, dann Wert absteigend, dann Ablage (Hand vor Ablage),
   dann rbHeroOrder (andere Helden vor dem Spieler, Held mit den wenigsten Imprints, Sitzreihenfolge), dann tmp-Karten zuletzt, dann kleinste Instanz-ID.
   Zufall: gleichverteilt per rng() aus der in fester Reihenfolge sortierten Kandidatenliste, freie Slots zuerst. rng() nur beim Ausfuehren, nie im Trockenlauf (o.dry) oder in PREVIEW.
   Alle Funktionen nehmen o = {n, perHero, exclude (IDs), filter(c, u), piles, heroes, dry} und liefern eine Liste von Karten (Trockenlauf bei Zufall: alle Kandidaten). */
const rbSlotFree = (c, t) => { const m = rbImpOf(c); return !(m && m[RBI[t].slot]); };
function rbCandList(t, by, o){
  o = o || {}; const ex = new Set(o.exclude || []), piles = o.piles || ['hand'], out = [], ord = rbHeroOrder(by, o.heroes);
  ord.forEach((u, hi) => { piles.forEach((p, pi) => { for(const c of (u[p] || [])){
    if(ex.has(c.id) || !rbOk(c, t)) continue; if(o.filter && !o.filter(c, u)) continue;
    out.push({c, u, hi, pi, free:rbSlotFree(c, t) ? 0 : 1}); } }); });
  return out;
}
const rbCmpBy = score => (a, b) => a.free - b.free || (score ? score(b.c, b.u) - score(a.c, a.u) : 0) || a.pi - b.pi || a.hi - b.hi || (a.c.tmp ? 1 : 0) - (b.c.tmp ? 1 : 0) || a.c.id - b.c.id;
function rbTakeTop(L, n, perHero){
  const out = [], used = new Set();
  if(perHero) for(const o of L){ if(out.length >= n) break; if(used.has(o.u.id)) continue; used.add(o.u.id); out.push(o); }
  for(const o of L){ if(out.length >= n) break; if(!out.includes(o)) out.push(o); }
  return out.map(o => o.c);
}
/* ---------- Bewertungen (immer rbBase: ohne Imprint-Boni, sonst landet alles auf derselben Karte) ---------- */
const rbDmgOf = c => { const s = rbBase(c); return s.dmg || s.dmgMax || 0; };
const rbCostScore = c => { const s = rbBase(c); return s.cost * 1000 + (s.dmg || s.dmgMax || 0) * (s.hits || 1) + (s.block || 0); };
const rbCheapScore = c => { const s = rbBase(c); return -s.cost * 1000 + (s.dmg || s.dmgMax || 0) * (s.hits || 1); };
const rbBlockOf = c => { const s = rbBase(c); return (s.block || 0) + (s.blockAll || 0) * 2; };
const rbHealOf = c => { const s = rbBase(c); return (s.heal || 0) + (s.healAll || 0) * 2; };
/* ---------- Zufall ---------- */
const rbRandIdx = n => (PREVIEW || n <= 1) ? 0 : Math.floor(rng() * n);
function rbPickRandom(t, by, o){
  o = o || {}; const L = rbCandList(t, by, o).sort(rbCmpBy(null));
  if(o.dry) return L.map(x => x.c);
  const out = [], n = o.n || 1;
  for(const pool of [L.filter(x => !x.free), L.filter(x => x.free)]){ const P = pool.slice(); while(out.length < n && P.length) out.push(P.splice(rbRandIdx(P.length), 1)[0].c); }
  return out;
}
/* ---------- Smart ---------- */
function rbSmart(t, by, o, score){ o = o || {}; const L = rbCandList(t, by, o).sort(rbCmpBy(score)); return rbTakeTop(L, o.n || 1, o.perHero); }
const rbTopDamage = (t, by, o) => rbSmart(t, by, o, rbDmgOf);
const rbMostExpensive = (t, by, o) => rbSmart(t, by, o, rbCostScore);
const rbCheapest = (t, by, o) => rbSmart(t, by, o, rbCheapScore);
const rbTopBlock = (t, by, o) => rbSmart(t, by, o, rbBlockOf);
const rbTopHeal = (t, by, o) => rbSmart(t, by, o, rbHealOf);
/* fehlende Aufladungen einer Karte (Echo zaehlt nicht) */
const rbMissing = c => { const m = rbImpOf(c); let n = 0; if(m) for(const sl of ['amp', 'mod']){ const i = m[sl]; if(i && i.t !== 'echo') n += Math.max(0, i.cap - i.ch); } return n; };
const rbImpValue = c => { const m = rbImpOf(c); let n = 0; if(m) for(const sl of ['amp', 'mod']){ const i = m[sl]; if(i) n += i.v + i.cap; } return n; };
/* Retrace: Karte mit den meisten fehlenden Aufladungen in Teamhaenden und Ablagestapeln (Hand vor Ablage) */
function rbMostDrained(by, o){
  o = o || {}; const ex = new Set(o.exclude || []), out = [];
  rbHeroOrder(by).forEach((u, hi) => { ['hand', 'discard'].forEach((p, pi) => { for(const c of (u[p] || [])){ if(ex.has(c.id)) continue; const q = rbMissing(c); if(q > 0) out.push({c, u, hi, pi, q}); } }); });
  out.sort((a, b) => b.q - a.q || a.pi - b.pi || rbImpValue(b.c) - rbImpValue(a.c) || a.hi - b.hi || a.c.id - b.c.id);
  return out.slice(0, 1).map(x => x.c);
}
/* Runic Renewal: Held mit der hoechsten Summe fehlender Aufladungen in Hand und Ablage (Gleichstand: andere Helden vor dir, dann Sitzreihenfolge) */
function rbHeroMostDrained(by){
  const L = heroList().filter(u => !u.dead).map((u, i) => ({u, i, q:[...(u.hand || []), ...(u.discard || [])].reduce((p, c) => p + rbMissing(c), 0), last:u === by ? 1 : 0}));
  L.sort((a, b) => b.q - a.q || a.last - b.last || a.i - b.i); return L.length ? L[0].u : null;
}
/* Surge Glyph: Edge, Fortify oder Mending mit den meisten Aufladungen, nicht am Hoechstwert */
function rbMostCharges(by, o){
  o = o || {}; const ex = new Set(o.exclude || []), out = [];
  rbHeroOrder(by).forEach((u, hi) => { for(const c of (u.hand || [])){ if(ex.has(c.id)) continue; const a = (rbImpOf(c) || {}).amp; if(a && RB_NUM.has(a.t) && a.v < RBI[a.t].max) out.push({c, hi, ch:a.ch, room:RBI[a.t].max - a.v}); } });
  out.sort((a, b) => b.ch - a.ch || b.room - a.room || a.hi - b.hi || a.c.id - b.c.id);
  return out.slice(0, 1).map(x => x.c);
}
/* Rewrite: Amplification (nicht Precision) mit den wenigsten Aufladungen; wird je nach Kartentyp Edge, Fortify oder Mending */
const rbRewriteType = c => { const s = rbBase(c); if(rbOk(c, 'edge', {manual:true})) return 'edge'; if(s.block > 0 || s.blockAll > 0) return 'fortify'; if(s.heal > 0 || s.healAll > 0) return 'mending'; return null; };
function rbWeakestAmp(by, o){
  o = o || {}; const ex = new Set(o.exclude || []), out = [];
  rbHeroOrder(by).forEach((u, hi) => { for(const c of (u.hand || [])){ if(ex.has(c.id)) continue; const a = (rbImpOf(c) || {}).amp; if(!a || a.t === 'precision') continue;
    const nt = rbRewriteType(c); if(!nt) continue; if(!rbOk(c, nt, {manual:true})) continue; out.push({c, hi, ch:a.ch, v:a.v, nt}); } });
  out.sort((a, b) => a.ch - b.ch || a.v - b.v || a.hi - b.hi || a.c.id - b.c.id);
  return out.slice(0, 1).map(x => x.c);
}
/* Shift Sigil: Karte im Team-Ablagestapel mit den meisten Aufladungen (Echo zaehlt mit), deren Imprint auf eine passende Handkarte desselben Helden passt */
function rbBestDiscardSource(by, o){
  o = o || {}; const ex = new Set(o.exclude || []), out = [];
  rbHeroOrder(by).forEach((u, hi) => { for(const c of (u.discard || [])){ if(ex.has(c.id)) continue; const m = rbImpOf(c); if(!m) continue; let q = 0, any = false;
    for(const sl of ['amp', 'mod']){ const i = m[sl]; if(!i) continue; q += i.ch; if((u.hand || []).some(y => y !== c && rbOk(y, i.t))) any = true; }
    if(any) out.push({c, u, hi, q}); } });
  out.sort((a, b) => b.q - a.q || a.hi - b.hi || a.c.id - b.c.id);
  return out.slice(0, 1).map(x => x.c);
}
/* beste passende Handkarte des Helden u fuer einen Imprint-Typ (rbAutoCards-Wertung) */
const rbBestHandFor = (t, by, u, ex) => rbAutoCards(t, by, {n:1, heroes:[u], hand:true, noRenew:true, exclude:ex || []})[0] || null;
/* Living Script: zufaelliger Imprint (nicht Echo), der auf eine zufaellige andere Karte der Hand passt. Immer eine passende Kombination (keine Edge auf Block-Karten). */
const RB_LIV_TYPES = ['edge', 'fortify', 'mending', 'precision', 'shatter', 'quicken', 'radius', 'flurry'];
function rbLivingPick(u, exclude, dry){
  const types = RB_LIV_TYPES.map(t => ({t, L:(u.hand || []).filter(c => !exclude.includes(c.id) && rbOk(c, t) && rbSlotFree(c, t))})).filter(x => x.L.length);
  if(dry || !types.length) return types.length ? {t:types[0].t, c:types[0].L[0]} : null;
  const ty = types[rbRandIdx(types.length)], L = ty.L.slice().sort((a, b) => a.id - b.id);
  return {t:ty.t, c:L[rbRandIdx(L.length)]};
}
/* ---------- Anzeige: welche Karten wurden getroffen? (nur lokale Darstellung, kein Spielzustand) ---------- */
function rbPulseCards(cards, col){
  if(PREVIEW || window.__SIM || !cards || !cards.length) return;
  col = col || '#b47cff';
  for(const c of cards){ setTimeout(() => { try {
      const el = [...document.querySelectorAll('#hand .card')].find(e => e._card && e._card.id === c.id); if(!el || !el.isConnected) return;
      const ring = document.createElement('div'); ring.style.cssText = `position:absolute;inset:-4px;border:3px solid ${col};border-radius:10px;pointer-events:none;z-index:9;box-shadow:0 0 14px ${col},inset 0 0 10px ${col}`; el.appendChild(ring);
      const a = ring.animate([{opacity:0, transform:'scale(1.12)'}, {opacity:1, transform:'scale(1)', offset:.3}, {opacity:1, offset:.7}, {opacity:0}], {duration:900 / Math.max(1, (typeof OPT !== 'undefined' && OPT.speed) || 1), easing:'ease-out'});
      a.finished.then(() => ring.remove()).catch(() => ring.remove()); } catch(e){} }, 120); }
}
/* Hinweis fuer alle Mitspieler: Strahl zum Besitzer, Leuchtrahmen in der eigenen Hand, Hinweiszeile wenn die Karte nicht sichtbar ist (fremde Hand, Ablage) */
function rbAnnounce(h, cards, label, col){
  if(PREVIEW || window.__SIM || !cards || !cards.length) return;
  try { const shown = typeof peekHero === 'function' ? (peekHero() || activeHero()) : null, hidden = [];
    for(const c of cards){ const ow = rbOwner(c); if(ow && ow !== h) try { soulBeam(h, ow, col || '#b47cff'); } catch(e){}
      if(!ow || ow !== shown || !(ow.hand || []).includes(c)) hidden.push(`${cardName(c)}${ow && ow !== h ? ' (' + ow.name + ')' : ''}`); }
    rbPulseCards(cards, col);
    if(hidden.length) try { toast(`${label || 'Imprint'}: ${hidden.join(', ')}`); } catch(e){} } catch(e){ console.error(e); }
}
