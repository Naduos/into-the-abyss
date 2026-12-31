/* === Soulbinder-Historie (15.12., Nutzer): Chainweaver, Runebinder und Soulforger erscheinen im Kampfverlauf (History) ===
   Nur Ablesen: jede Zeile entsteht aus Werten, die der Spielzustand ohnehin berechnet hat (kein rng, nie in PREVIEW, S.history ist nicht Teil von stateStr/stateHash).
   Innerhalb einer Aktion (Karte spielen) wird eine Notiz an deren Zeile gehaengt, sonst entsteht eine eigene Zeile. Gleichartige Ereignisse derselben Zeile werden zusammengefasst
   (z. B. "Edge +3 (3 charges) on A, B, C"). Kartennamen sind Hover-Links (Kartenvorschau wie bei gespielten Karten). Abschalten zum Vergleich: window.SOUL_HIST = false. */
const SH = {cap:null, src:null, map:new Map(), seq:0, thr:'', ids:new Map()};
const shOn = () => { try { return window.SOUL_HIST !== false && !PREVIEW && !window.__SIM && S.history && S.phase !== 'title'; } catch(x){ return false; } };
const shS = n => n === 1 ? '' : 's';
function shCard(c, h){
  if(!c) return '?';
  const k = ++SH.seq; SH.map.set(k, {...c}); SH.map.delete(k - 500);
  return `<span class="hcard" data-shc="${k}">${cardName(c)}</span>` + (h ? ` (${histName(h)})` : '');
}
/* 31.12.: Karten frueherer Runs hielten ihre Helden samt Figur fest. Gibt es den Helden neu (neuer Run, Koop-Abgleich), zeigt der Eintrag auf ihn, sonst faellt er weg */
const shRein = () => { const o = SH.ids.values().next().value; if(!o) return; const L = heroList(); if(L.includes(o.h)) return; for(const [k, v] of SH.ids) if(!L.includes(v.h)){ const n = L.find(x => x.id === v.h.id); if(n) v.h = n; else SH.ids.delete(k); } };
const shCardAt = id => { const l = typeof cwSbLoc === 'function' ? cwSbLoc(id) : null; const c = l && (l.h[l.p] || []).find(x => x.id === id); if(c){ shRein(); SH.ids.set(id, {c, h:l.h}); return shCard(c, l.h); }
  const o = SH.ids.get(id); return o ? shCard(o.c, o.h) : '?'; };
/* tag+head gruppiert; item wird angehaengt; mid steht zwischen Kopf und Liste; sep trennt die Eintraege */
function shNote(o){
  if(!shOn()) return;
  const stack = S.histStack && S.histStack.length ? S.histStack[S.histStack.length - 1] : null;
  let row = stack;
  if(!row){
    const who = o.who || SH.src || (S.actor ? histName(S.actor) : 'Effect'), last = S.history[S.history.length - 1];
    if(last && last.shRow && last.round === (S.round || 1) && last.who === who) row = last;
    else { row = {round:S.round || 1, hero:o.hero !== false, who, what:'', fx:[], shRow:true}; S.history.push(row); }
  }
  const key = (o.tag || '') + '|' + o.head;
  let f = row.fx.find(x => x.sh === key);
  if(!f){ f = {kind:'note', n:1, sh:key, items:[], text:''}; row.fx.push(f); }
  if(o.item && !f.items.includes(o.item)) f.items.push(o.item);
  const sep = o.sep || ', ', L = f.items, shown = L.slice(0, 6).join(sep) + (L.length > 6 ? ` +${L.length - 6} more` : '');
  f.text = `<span class="hsum">${o.head}</span>` + (shown ? (o.mid != null ? o.mid : ' ') + shown : '');
}
/* Hover auf Kartennamen in Notizen */
{ const _sh = showHistory; showHistory = function(){
    const r = _sh.apply(this, arguments);
    try { $('#vGrid').querySelectorAll('.hcard[data-shc]').forEach(el => {
      el.addEventListener('mouseenter', () => { const c = SH.map.get(+el.dataset.shc); if(!c || !CARDS[c.key]) return;
        document.querySelectorAll('#hcPrev').forEach(x => x.remove());
        const box = document.createElement('div'); box.id = 'hcPrev';
        try { box.appendChild(makeCard(c)); } catch(err){ return; }
        document.body.appendChild(box);
        const k = stageScale(); box.style.transformOrigin = '0 0'; box.style.transform = `scale(${k})`;
        const rc = el.getBoundingClientRect(), b = box.getBoundingClientRect();
        box.style.left = Math.max(6, Math.min(innerWidth - b.width - 6, rc.left)) + 'px';
        box.style.top = (rc.bottom + 8 + b.height > innerHeight ? Math.max(6, rc.top - b.height - 8) : rc.bottom + 8) + 'px';
        box.querySelectorAll('.card').forEach(cc => { try { fitCardDesc(cc); } catch(err){} }); });
      el.addEventListener('mouseleave', () => document.querySelectorAll('#hcPrev').forEach(x => x.remove())); }); } catch(e){}
    return r; }; }
window.shNote = shNote; window.shOn = shOn; window.shCard = shCard; window.shCardAt = shCardAt;
const shWith = (src, f) => { const o = SH.src; SH.src = src; try { return f(); } finally { SH.src = o; } };

/* ============ Chainweaver ============ */
{ const _p = cwFxPrime; cwFxPrime = function(e, h, cardId){
    try { if(shOn() && e && e.res && e.res[0] != null){ const id = e.res[0];
      shNote({tag:'cw', head:'Resonating', mid:': ', item:`${shCardAt(id)} +${sbResonanceRaw(id)}%`, who:h ? histName(h) : undefined}); } } catch(x){}
    return _p.apply(this, arguments); }; }
{ const _pr = cwPrimeCard; cwPrimeCard = function(id, all){
    const n = _pr.apply(this, arguments);
    try { if(n > 0 && shOn()) shNote({tag:'cw', head:'Resonating', mid:': ', item:`${shCardAt(id)} +${sbResonanceRaw(id)}%`}); } catch(x){}
    return n; }; }
{ const _nw = cwNetwork; cwNetwork = function(){ return shWith('Soul Network', () => _nw.apply(this, arguments)); }; }

/* ============ Runebinder ============ */
const shImp = (t, v, ch) => `${RBI[t].name}${v ? ' +' + v : ''} (${ch} charge${shS(ch)})`;
{ const _g = rbGive; rbGive = function(c, t, o){
    const r = _g.apply(this, arguments);
    try { if(r && shOn()){
      if(SH.cap) SH.cap.push({c, t, v:r.v, ch:r.ch});
      else { const ow = rbOwner(c), by = o && o.by != null && S.heroes[o.by] ? S.heroes[o.by] : null;
        shNote({tag:'rb', head:(SH.src && S.histStack && S.histStack.length ? SH.src + ': ' : SH.src ? '' : 'Imprint: ') + shImp(t, r.v, r.ch), mid:' on ', item:shCard(c, ow), who:SH.src || (by ? histName(by) : undefined)}); } } } catch(x){}
    return r; }; }
{ const _o = rbOnEnd; rbOnEnd = function(){ return shWith('Living Script', () => _o.apply(this, arguments)); }; }
{ const _o = rbConverge; rbConverge = function(){ return shWith('Convergence', () => _o.apply(this, arguments)); }; }
{ const _o = rbPassive; rbPassive = function(){ return shWith('Runic Infusion', () => _o.apply(this, arguments)); }; }
{ const _cn = rbConsume; rbConsume = function(h, c){
    const m0 = rbImpOf(c), pre = m0 ? ['amp', 'mod'].filter(s => m0[s]).map(s => ({t:m0[s].t, v:m0[s].v, ch:m0[s].ch, o:m0[s]})) : [];
    const r = _cn.apply(this, arguments);
    try { if(pre.length && shOn()){
      const parts = pre.map(p => p.t === 'echo' ? 'Echo: plays twice' : `${RBI[p.t].name}${p.v ? ' +' + p.v : ''} (${p.o.ch > 0 && p.o.ch < p.ch ? p.o.ch + ' left' : p.o.ch >= p.ch ? 'charge kept' : 'used up'})`);
      shNote({tag:'rbu', head:'Imprints used', mid:': ', sep:'; ', item:parts.join('; '), who:histName(h)}); } } catch(x){}
    return r; }; }
/* Karten mit Auswahl: Shift Sigil, Mirror Glyph, Eternal Inscription */
{ const K = RBK.rb_shiftsigil, p = K.post; K.post = function(x){
    let cap = null; const was = {};
    try { for(const k in (S.rbImp || {})){ const m = S.rbImp[k]; was[k] = [m.amp, m.mod]; } } catch(e){}
    const o = SH.cap; SH.cap = []; try { return p.apply(this, arguments); } finally { cap = SH.cap; SH.cap = o;
      try { if(cap.length && shOn()){ let src = null; for(const k in was){ const m = S.rbImp && S.rbImp[k]; if(was[k].some((q, i) => q && !(m && m[i ? 'mod' : 'amp']))) src = rbFind(+k) || rbFind(k); }
        const d = cap[0].c, ow = rbOwner(d);
        shNote({tag:'rb', head:'Shift Sigil moved', mid:' ', item:cap.map(q => shImp(q.t, q.v, q.ch)).join(', ') + (src ? ' from ' + shCard(src.c, src.h) : '') + ' to ' + shCard(d, ow), who:histName(x.h)}); } } catch(e){} } }; }
{ const K = RBK.rb_mirrorglyph, p = K.post; K.post = function(x){
    let src = null; try { src = rbPicked(x, 0)[0]; } catch(e){}
    let cap = null; const o = SH.cap; SH.cap = []; try { return p.apply(this, arguments); } finally { cap = SH.cap; SH.cap = o;
      try { if(cap.length && shOn()){ const d = cap[0].c;
        shNote({tag:'rb', head:'Mirror Glyph copied', mid:' ', item:cap.map(q => shImp(q.t, q.v, q.ch)).join(', ') + (src ? ' from ' + shCard(src, rbOwner(src)) : '') + ' to ' + shCard(d, rbOwner(d)), who:histName(x.h)}); } } catch(e){} } }; }
{ const K = RBK.rb_eternalinscription, p = K.post; K.post = function(x){
    const R = rbS(), n0 = (R.eternal || []).length, r = p.apply(this, arguments);
    try { const e = (R.eternal || [])[n0]; if(e && shOn()){ const h = S.heroes[e.hero], c = h && (h.deck || []).find(y => y.id === e.card);
      if(c) shNote({tag:'rb', head:'Eternal Inscription', mid:': ', item:`${shCard(c, h)} will permanently gain +${e.n} damage if the fight is won`, who:histName(x.h)}); } } catch(e){}
    return r; }; }

/* ============ Soulforger ============ */
{ const _p = sfPrepare; sfPrepare = function(heroId, pkg, opts){
    const e = _p.apply(this, arguments);
    try { if(e && shOn()){ const h = S.heroes[heroId], by = opts && opts.by ? S.heroes[opts.by] : null, L = sfPkgLines(pkg || {});
      shNote({tag:'sf', head:'Prepared for next turn', mid:': ', sep:'; ', item:`${histName(h)}: ${L.join('; ') || 'Temper'}${e.tempered && !/Temper/.test(L.join(' ')) ? ' (Tempered)' : ''}`, who:by ? histName(by) : (SH.src || 'Soulforge')}); } } catch(x){}
    return e; }; }
{ const _r = sfResolveHero; sfResolveHero = function(h){
    const acc = _r.apply(this, arguments);
    try { if(acc && shOn()){ const q = [];
      if(acc.block > 0) q.push(`+${acc.block} Block`); if(acc.thorns > 0) q.push(`${acc.thorns} Thorns`); if(acc.empower > 0) q.push(`${acc.empower} Empower`);
      if(acc.energy > 0) q.push(`+${acc.energy} Energy`); if(acc.dr > 0) q.push(`${Math.min(75, acc.dr)}% damage reduction`); if(acc.heal > 0) q.push(`+${acc.heal} HP`);
      if(acc.ward > 0) q.push(`${acc.ward} Ward`); if(acc.survive > 0) q.push('survives a lethal hit'); if(acc.titan > 0) q.push(`first big hit −${Math.min(100, acc.titan)}%`);
      if(acc.weakAtk > 0) q.push(`${acc.weakAtk} Weak on attackers`); if(acc.gifts && acc.gifts.length) q.push(`${acc.gifts.length} Tailored Gift${shS(acc.gifts.length)} queued`);
      shNote({tag:'sf', head:'Prepared effects trigger' + (acc.temper ? ' (Tempered)' : ''), mid:': ', sep:'; ', item:`${histName(h)}: ${q.join(', ') || 'no effect'}`, who:'Soulforge'}); } } catch(x){}
    return acc; }; }
{ const _d = sfDeliverGift; sfDeliverGift = function(heroId, kind, v, gx){
    const c = _d.apply(this, arguments);
    try { if(c && shOn()){ const h = S.heroes[heroId];
      shNote({tag:'sf', head:'Tailored Gift', mid:': ', sep:'; ', item:`${shCard(c)} to ${histName(h)}${c.tempered || /T$/.test(c.sfv || '') ? ' (Tempered)' : ''}${gx && gx.blk > 0 ? `, +${gx.blk} Block` : ''}${c.sfFull ? ' (hand full, discard pile)' : ''}`, who:'Soulforge'}); } } catch(x){}
    return c; }; }
{ const _s = sfSnapTake; sfSnapTake = function(){
    const o = _s.apply(this, arguments);
    try { if(shOn() && o){ const L = []; for(const id in o.h){ const t = o.h[id]; if(t.inDanger) L.push(`${histName(S.heroes[id])} ${t.dmg} incoming`); }
      const key = (S.history.length ? S.round : 0) + '|' + L.join(';'); if(L.length && SH.thr !== key){ SH.thr = key; shNote({tag:'sf', head:'Threat, in danger', mid:': ', item:L.join(', '), who:'Soulforge', hero:false}); } } } catch(x){}
    return o; }; }
