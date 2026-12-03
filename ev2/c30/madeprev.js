/* Vorschau erzeugter Karten (Follow up, Spark Arrow, Spirit Cards, Tailored Gifts ...) beim Drübermausen.
   Das Original (showKeywords) zeigt nur s.followUp / s.createCard / s.craft. Hier kommen alle weiteren Erzeuger dazu:
   - bedingte Follow-ups (Combo-Zeile, z.B. Cross Guard: ax.nbFuStab), zweites Follow up (Blur of Steel)
   - "Add … <Token> to your hand" (Spark Arrow, Encore! …), Spirit Cards (ax.spirit), Tailored Gift
   Erkennung: CARDS[key].makes (explizit) oder Kartentext (Verb + Token-Kartenname). Neue Erzeuger brauchen so meist nichts. */
const MADE_VERBS = /\b(follow up|adds?|gets?|shuffle|generate|gain the)\b/i;
function madeCards(c, s){
  const out = [], seen = new Set(), d = CARDS[c.key]; if(!d) return out;
  const add = (key, mode, extra) => { if(!key || !CARDS[key] || key === c.key || seen.has(key)) return; seen.add(key); out.push({key, mode, ...(extra || {})}); };
  const x = (s && s.ax) || d.ax || {};
  if(d.makes) for(const m of [].concat(d.makes)) add(typeof m === 'string' ? m : m.key, (m && m.mode) || 'create');
  if(x.nbFuStab) add('sq_t_stab', 'follow'); if(x.nbFuFade) add('sq_t_fade', 'follow');
  if(x.spirit && typeof M2_SPIRITS !== 'undefined' && M2_SPIRITS[x.spirit]) add(M2_SPIRITS[x.spirit].card, 'create', {cyUp:true});
  let t = ''; try { t = cardDesc(c).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '); } catch(e){}
  for(const k in CARDS){ const n = CARDS[k].name; if(!n || !CARDS[k].token || CARDS[k].noPreview) continue;
    for(let i = t.indexOf(n); i >= 0; i = t.indexOf(n, i + 1)){                     // jedes Vorkommen (der Name kann vorher schon als Bedingung stehen)
      const sent = t.slice(Math.max(t.lastIndexOf('. ', i), 0), i), fu = /follow up/i.test(sent);
      if(fu || MADE_VERBS.test(sent)){ add(k, fu ? 'follow' : 'create'); break; } } }
  if(/Tailored Gift/.test(t) && MADE_VERBS.test(t)){ try { const hh = heroOfCard(c) || viewHero(), tg = hh && (/ally/i.test(t) ? (heroList().find(u => u !== hh) || hh) : hh); const gk = tg && giftFor(tg); add(gk, 'gift', {who:tg}); } catch(e){} }
  return out;
}
{ const _hk = hideKeywords; hideKeywords = function(){ _hk.apply(this, arguments); if(PREVIEW) return; document.querySelectorAll('.kwPrevX').forEach(e => e.remove()); }; }
const _sk0 = showKeywords;
{ const _sk = showKeywords;
  showKeywords = function(el, c){
    _sk.apply(this, arguments);
    try {
      if(PREVIEW || !c || !el || !el.getBoundingClientRect) return;
      let s = null; try { s = stats(c); } catch(e){}
      const orig = s && s.craft && s.craft.kind !== 'gift' ? s.craft.kind : s && s.createCard ? s.createCard.key : s && s.followUp ? s.followUp.key : null;
      const list = madeCards(c, s).filter(m => m.key !== orig && !(c.key === 'sgcurtain' && m.key === 'sgdencore'));
      if(!list.length) return;
      const st = $('#stage'), sr = st.getBoundingClientRect(), k = stageScale(), r = el.getBoundingClientRect(), box = document.getElementById('kwPanel');
      let pv = document.getElementById('kwPrev'), fresh = false;
      if(!pv){ pv = document.createElement('div'); pv.id = 'kwPrev'; st.appendChild(pv); fresh = true; }
      for(const m of list.slice(0, 2)){
        const up = !!c.upgraded && upgradeKind(CARDS[m.key]), fl = !!c.foil;
        const lab = m.mode === 'follow' ? 'Follow up' : m.mode === 'gift' ? 'Tailored Gift' : 'Creates';
        const w = document.createElement('div'); w.className = 'kwPrevX'; w.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:6px';
        w.innerHTML = `<div class="kwpt">${lab}: ${CARDS[m.key].name}</div>`;
        let card = {id:'pv-' + m.key, key:m.key, gems:[]};
        if(m.mode === 'follow') card = {...card, ...(c.gems && c.gems.length || c.rune ? fuGems(heroOfCard(c) || viewHero(), c, m.key) : {}), tmp:true, follow:true, ...(up ? {upgraded:true} : {}), ...(fl ? {foil:true} : {})};
        else if(m.cyUp && c.upgraded) card._cyUp = true;
        CD_BUILD = !!CARDS[m.key].crafted;
        try { w.appendChild(makeCard(card)); } finally { CD_BUILD = false; }
        pv.appendChild(w); }
      if(!fresh){ const bh = pv.offsetHeight; pv.style.top = Math.max(4, Math.min(720 - bh - 4, parseFloat(pv.style.top) || 4)) + 'px'; return; }
      const bw = 150, bh = pv.offsetHeight || 240, sc = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
      const cr = {l:(r.left - sr.left) / k, r:(r.right - sr.left) / k, t:(r.top - sr.top) / k};
      const pr = box && box.style.display !== 'none' ? {l:parseFloat(box.style.left), t:parseFloat(box.style.top), r:parseFloat(box.style.left) + (box.offsetWidth || 250), b:parseFloat(box.style.top) + box.offsetHeight} : null;
      const top = sc(cr.t - 30, 4, 720 - bh - 4), hit = (x, y, o) => o && x < o.r + 6 && x + bw > o.l - 6 && y < o.b + 6 && y + bh > o.t - 6;
      const cands = [cr.r + 14, cr.l - bw - 14, pr ? pr.r + 10 : null, pr ? pr.l - bw - 10 : null].filter(v => v !== null && v >= 4 && v + bw <= 1276);
      const cb = {l:cr.l, r:cr.r, t:cr.t, b:cr.t + 400};
      let px = cands.find(x => !hit(x, top, pr) && !hit(x, top, cb)); if(px === undefined) px = sc(cr.l - bw - 14, 4, 1126);
      pv.style.left = px + 'px'; pv.style.top = top + 'px';
    } catch(e){ try { console.error('madeprev', e); } catch(_){} } };
}
showKeywords._orig = _sk0;
