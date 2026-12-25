/* ===== Selbstschaden-Vorschau (25.12.): Karte überfahren, ausgewählt oder gezogen -> am eigenen Helden steht, was sie ihn kostet =====
   Badge wie die Vorschau bei Gegnern plus Stück in der Lebensleiste; HP-Kosten, Selbst-Bleed/Poison/Burn, Dornen, Blood Pact, Low Bridge.
   Zahlen aus derselben Proberechnung wie die übrige Vorschau (simulatePlay), nur lokal. Gerechnet wird nur, wenn die Karte überhaupt etwas
   kosten kann, kurz nach dem Überfahren und je Karte und Kampfstand nur einmal (kein Ruckeln). */
(() => {
  const DOTS = [['bleed', 'Bleed'], ['poison', 'Poison'], ['burn', 'Burn']];
  let CAP = null, ver = 0, tok = 0, hov = null, cur = null, timer = 0;
  const memo = new Map(), wait = ms => new Promise(r => setTimeout(r, ms));
  const bridge = (h, c) => { try { return h.status.lowBridge && cardD(c).type === 'attack' ? BRIDGE_X((S.enemies || []).find(o => o.elk === 'conductor')) : 0; } catch(e){ return 0; } };
  function may(h, c, s){
    const x = s.ax || {}, k = s.kx || {};
    if(s.selfDmg > 0 || k.selfBleed || x.selfPoison || x.selfBurn || x.dice || x.c3 === 'kolast' || x.c3 === 'koround') return true;
    if(h.status.lowBridge || gm3Deck(h, 'bloodpactgem') || gm3Gems(c, 'bloodpactgem').length) return true;
    return (s.dmg > 0 || s.dmgMax > 0) && alive().some(e => e.passive && Object.keys(e.passive).length || e.elk || e.efk || e.status.thorns || e.status.bastionThorns);
  }
  { const _pc = playCard; playCard = async function(h, i, t){
      const cap = PREVIEW && CAP && h && CAP.id === h.id ? CAP : null, b = cap ? DOTS.map(([k]) => h.status[k] || 0) : null;
      const r = await _pc.apply(this, arguments);
      if(cap && !cap.dot) cap.dot = DOTS.map(([k], n) => Math.max(0, (h.status[k] || 0) - b[n]));
      return r; }; }
  async function sim(h, c, tid, seed){
    for(let i = 0; PREVIEW && i < 200; i++) await wait(10);
    if(PREVIEW || qRunning) return null;
    CAP = {id:h.id};
    try { const r = await simulatePlay(h.id, c.id, tid, seed); return r._hurt ? {loss:r._hurt[h.id] || 0, dot:CAP.dot || [0, 0, 0]} : null; }
    finally { CAP = null; }
  }
  async function compute(h, c, live){
    const s = stats(c), d = cardD(c);
    if(!may(h, c, s)) return null;
    const heroT = !needsTarget(s) && heroTargetable(d, c) && living().length > 1;
    const tg = needsTarget(s) ? alive().map(e => e.id) : heroT ? living().filter(u => u !== h).map(u => u.id) : [null];
    const dice = !!(s.ax && s.ax.dice), N = dice ? 12 : 1, by = {}, br = bridge(h, c);
    for(const t of tg) for(let k = 0; k < N; k++){
      const r = await sim(h, c, t, (_seed + 7919 * (k + 1)) | 0);
      if(!live()) return undefined;
      if(!r) return undefined;
      const x = by[t] || (by[t] = {lo:Infinity, hi:0, dot:[0, 0, 0]});
      x.lo = Math.min(x.lo, r.loss + br); x.hi = Math.max(x.hi, r.loss + br); r.dot.forEach((v, n) => x.dot[n] = Math.max(x.dot[n], v));
      await wait(0);                                                        // zwischen den Rechnungen kann der Browser zeichnen
    }
    const all = Object.values(by); if(!all.length) return null;
    const fix = {lo:Math.min(...all.map(x => x.lo)), hi:Math.min(...all.map(x => x.hi)), dot:DOTS.map((q, n) => Math.min(...all.map(x => x.dot[n])))};
    return {by, fix, dice};
  }
  function wipe(){ document.querySelectorAll('.spv').forEach(x => x.remove()); }
  function stop(){ tok++; cur = null; clearTimeout(timer); wipe(); }
  function paint(){
    wipe(); if(!cur || !cur.res) return;
    const {h, res} = cur; if(!h.el || h.dead) return;
    const over = DRAG.active && DRAG.over, x = (over && res.by[over.id]) || res.fix;
    const loss = res.dice ? x.hi : x.lo, dot = x.dot.reduce((a, v) => a + v, 0);
    if(!(loss > 0) && !dot) return;
    h.el.querySelectorAll('.dmgprev.selfhurt').forEach(el => el.remove());        // die Ziehen-Vorschau zeigt denselben Verlust ohne Leiste
    try { cdSelfPrevClear(); } catch(e){}
    const M = h.maxHp || 1, after = Math.max(0, h.hp - loss), bleed = (h.status.bleed || 0) + x.dot[0];
    const lethal = loss >= h.hp || (x.dot[0] > 0 && after <= bleed);
    const num = res.dice && x.lo !== x.hi ? `${x.lo}&nbsp;–&nbsp;${x.hi}` : `${loss}`;
    const dots = DOTS.map(([k, n], i) => x.dot[i] ? `<span class="spv-${k}">+${x.dot[i]} ${n}</span>` : '').join('');
    const el = document.createElement('div'); el.className = 'incoming hit dmgprev selfhurt spv' + (lethal ? ' lethal' : '');
    el.innerHTML = (loss > 0 ? `${INC_ICON.hit}<b>−${num}</b>` : '') + dots + (lethal ? `<i class="dpk">${INC_ICON.skull}</i>` : '');
    el.dataset.tip = [loss > 0 ? (res.dice && x.lo !== x.hi ? `You may lose up to ${x.hi} HP` : `You lose ${loss} HP`) : '',
      ...DOTS.map(([, n], i) => x.dot[i] ? `You get ${x.dot[i]} ${n}` : ''), lethal ? 'This is lethal' : ''].filter(Boolean).join('. ') + '.';
    const st = h.el.querySelector('.hudstack'); if(st) st.prepend(el); else h.el.appendChild(el);
    const bar = h.el.querySelector('.hp'); if(!bar) return;
    const seg = (cls, from, w) => { if(!(w > 0)) return; const e = document.createElement('div'); e.className = 'spv spv-seg ' + cls + (lethal ? ' lethal' : '');
      e.style.left = (from / M * 100) + '%'; e.style.width = (w / M * 100) + '%'; bar.insertBefore(e, bar.querySelector('.hptext')); };
    seg('cost', after, Math.min(loss, h.hp));
    let at = after; DOTS.forEach(([k], i) => { const w = Math.min(x.dot[i], at); at -= w; seg(k, at, w); });
  }
  const find = id => { for(const h of heroList()){ const c = (h.hand || []).find(y => String(y.id) === String(id)); if(c) return {h, c}; } return null; };
  function want(){                                                          // welche Karte gerade zählt: gezogen, ausgewählt oder überfahren
    if(S.phase !== 'hero') return null;
    if(DRAG.active) return DRAG.cardId;
    const h = activeHero(), sel = h && S.selected != null ? h.hand[S.selected] : null;
    return hov != null ? hov : sel ? sel.id : null;
  }
  function sync(){
    if(PREVIEW) return;
    const id = want(), f = id != null && find(id);
    if(!f || !mine(f.h.id) || f.h.dead || f.h.turnDone){ if(cur) stop(); return; }
    const key = [f.c.id, ver, f.h.hp, f.h.energy, f.h.block].join(':');
    if(cur && cur.key === key){ if(cur.res) paint(); return; }
    stop(); const t = tok; cur = {key, h:f.h, res:memo.get(key)};
    if(memo.has(key)){ paint(); return; }
    timer = setTimeout(async () => {
      let res; try { res = await compute(f.h, f.c, () => t === tok); } catch(e){ console.warn('self preview', e); }
      if(t !== tok || res === undefined) { if(t === tok) cur = null; return; }
      if(memo.size > 40) memo.clear();
      memo.set(key, res); cur.res = res; paint();
    }, DRAG.active ? 0 : 70);
  }
  const card = ev => ev.target && ev.target.closest && ev.target.closest('#hand .card');
  document.addEventListener('mouseover', ev => { const el = card(ev); if(!el || !el._card || el.classList.contains('spectate') || DRAG.active) return; if(hov !== el._card.id){ hov = el._card.id; sync(); } });
  document.addEventListener('mouseout', ev => { const el = card(ev); if(!el || !el._card || hov !== el._card.id || el.contains(ev.relatedTarget)) return; hov = null; if(!DRAG.active){ stop(); sync(); } });
  { const _rh = renderHand; renderHand = function(){ const r = _rh.apply(this, arguments); if(!PREVIEW){ if(hov != null && !find(hov)) hov = null; sync(); } return r; }; }
  { const _uu = updateUnit; updateUnit = function(){ if(!PREVIEW) ver++; return _uu.apply(this, arguments); }; }
  { const _dp = dispatch; dispatch = function(a){ if(a && (a.t === 'play' || a.t === 'end')){ hov = null; stop(); ver++; } return _dp.apply(this, arguments); }; }
  { const _dc = dmgPreviewClear; dmgPreviewClear = function(){ const r = _dc.apply(this, arguments); if(!PREVIEW) wipe(); return r; }; }
  { const _ds = dmgPreviewStart; dmgPreviewStart = async function(){ const r = await _ds.apply(this, arguments); if(!PREVIEW && DRAG.active) sync(); return r; }; }
  { const _dh = dragHighlight; dragHighlight = function(){ const r = _dh.apply(this, arguments); if(!PREVIEW && cur && cur.res) paint(); return r; }; }
  document.head.insertAdjacentHTML('beforeend', `<style>.incoming.selfhurt.spv{gap:4px;white-space:nowrap;font-size:14px}.spv .spv-bleed{color:#ff6a7a}.spv .spv-poison{color:#9be86a}.spv .spv-burn{color:#ffae4a}
.incoming.selfhurt.spv.lethal{border-color:#ffcf4a;animation:spvKill .7s ease-in-out infinite alternate}
.hp .spv-seg{position:absolute;top:0;bottom:0;margin:0;border-radius:0;pointer-events:none;border-left:1.5px solid #fff6d8;animation:spvBlink .75s ease-in-out infinite alternate}
.hp .spv-seg.cost{background:repeating-linear-gradient(45deg,#fff0b0 0 3px,#ff8a1e 3px 6px)}
.hp .spv-seg.bleed{background:repeating-linear-gradient(45deg,#ff8a9a 0 2px,#4a0208 2px 6px)}
.hp .spv-seg.poison{background:repeating-linear-gradient(45deg,#b8ff7a 0 3px,#2f6a16 3px 6px)}
.hp .spv-seg.burn{background:repeating-linear-gradient(45deg,#ffd27a 0 3px,#8a360c 3px 6px)}
@keyframes spvBlink{from{opacity:1}to{opacity:.55}}@keyframes spvKill{from{scale:1}to{scale:1.14}}</style>`);
})();
