/* ===== Dawn-Edelstein (01.12.): wirkt auf JEDER Heilkarte, steht als Textzeile auf der Karte, nur in Heilkarten sockelbar =====
   Normal: jeder geheilte Held bekommt Heal over Time (Wert des Edelsteins, 2 Züge).
   Im Wrath (Heilung wird Schaden): Radiant Burn auf den getroffenen Gegner (alle bei Area), Wert wie bei anderen Radiant-Burn-Quellen x1,5. */
const DAWN_REC = {set:null};
function dawnHealCard(key){                                            // hat die Karte (auch aufgewertet) eine Heilung, HoT oder %-Heilung?
  const d = CARDS[key]; if(!d) return false;
  const one = o => !!(o && (o.heal || o.healAll || (o.ax && (o.ax.hot || o.ax.hotPct || o.ax.regrow || o.ax.bened))));
  return one(d) || one(d.up);
}
{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments); if(r || !c || !g || g.rune || g.type !== 'dawngem') return r;
    return dawnHealCard(c.key) ? '' : 'Heal cards only'; }; }
/* Altbestand: Dawn in Nicht-Heilkarten zurück in den Beutel */
function dawnSweep(){
  try { for(const id of Object.keys(S.heroes || {})){ const h = S.heroes[id]; if(!h || !h.deck) continue;
    for(const c of h.deck){ if(!c.gems || !c.gems.some(g => g.type === 'dawngem') || dawnHealCard(c.key)) continue;
      h.gems = h.gems || []; c.gems = c.gems.filter(g => { if(g.type !== 'dawngem') return true; h.gems.push(g); return false; }); } } } catch(e){}
}
{ const _sf = startFight; startFight = async function(){ dawnSweep(); return _sf.apply(this, arguments); }; }
/* geheilte Helden während einer Karte merken */
{ const _mh = m2Heal; m2Heal = function(h, t, n){ const r = _mh.apply(this, arguments); if(DAWN_REC.set && t && t.hero && !t.dead) DAWN_REC.set.add(t); return r; }; }
{ const _pc = playCardInner; playCardInner = async function(){
    const prev = DAWN_REC.set; DAWN_REC.set = new Set();
    try { return await _pc.apply(this, arguments); } finally { DAWN_REC.set = prev; } }; }
/* Wirkung: der alte Block in m2Post wird abgeschaltet (gemHot = 0), hier läuft die neue Fassung */
{ const _m2p = m2Post; m2Post = async function(h, c, s, d, MX, target, recipient){
    const N = s && s.ax && s.ax.gemHot;
    if(!N) return _m2p.apply(this, arguments);
    const s2 = {...s, ax:{...s.ax, gemHot:0}};
    await _m2p.call(this, h, c, s2, d, MX, target, recipient);
    if(h.dead) return;
    if(s.wrathConv){
      const tg = target && !target.hero && !target.dead ? target : null;
      const L = s.aoe ? alive() : tg ? [tg] : alive().slice(0, 1);
      for(const e of L){ (e.m2dot = e.m2dot || []).push({n:celWrathMul(h, N), left:2, by:h.id}); m2DotStatus(e); }
    } else {
      let L = DAWN_REC.set ? [...DAWN_REC.set].filter(t => !t.dead) : [];
      if(!L.length){ const r = recipient && recipient.hero && !recipient.dead ? recipient : h; L = [r]; }
      for(const t of L){ (t.m2hot = t.m2hot || []).push({n:N, pct:0, pow:0, left:2, by:h.id}); m2HotStatus(t); }
    }
  }; }
/* Kartentext: Edelstein-Zeile */
{ const _dp = m2DescPost; m2DescPost = function(c, s, d, L){
    _dp.apply(this, arguments);
    const N = s && s.ax && s.ax.gemHot; if(!N) return;
    if(s.wrathConv){ const h = heroOfCard(c), v = h ? celWrathMul(h, N) : N;
      L.push(`<span class="dawnln">Dawn: ${s.aoe ? 'Each enemy hit gets' : 'Apply'} Radiant Burn <b>${v}</b> for <b>2</b> turns.</span>`); }
    else L.push(`<span class="dawnln">Dawn: ${s.healAll || (!s.dmg && s.extra > 0) ? 'Each healed hero heals' : 'Heal'} <b>${N}</b> at the start of the next <b>2</b> turns.</span>`);
  }; }
/* Hinweis im Edelstein-Tooltip */
{ const _gf = gemFx; gemFx = function(g){ const r = _gf.apply(this, arguments); return g && !g.rune && g.type === 'dawngem' && typeof r === 'string' ? r + ' (heal cards only)' : r; }; }

/* Dawn-Zeile steht in eigener Zeile (wie bedingte Zeilen) */
{ const st = document.createElement('style'); st.textContent = '.cdesc .dawnln{display:block;margin-top:2px}'; document.head.appendChild(st); }
