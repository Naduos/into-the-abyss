/* 09.12.: Power-Karten mit wiederkehrendem Block. Block-/Value-Edelsteine erhoehen den Block-Wert der Power selbst (kein Sofort-Block beim Ausspielen).
   A) Status-Zahl = Blockwert (binding, deepmark, glEndure, sgSustain, sgHypeTrain, c3open, swAura): Gem addiert auf die Zahl (wie Fortify), Kopien addieren sich.
   B) Fester/gestufter Blockwert im Ausloeser (heartForest, celFort, unbreak, colChamp, unbChamp, kingArena, sgAfterglow, c3undef, raBulwark, dwDreamIn, thSore):
      Gem-Bonus wird je Kopie in u.bcl[key][i].pb gespeichert (Reset mit dem Status), pbAdd(u, key, wert) addiert ihn am Ausloeser; Text und Tooltip zeigen ihn gruen. */
GEM_FLEX.blk.buffs.push('binding', 'deepmark', 'glEndure', 'sgSustain', 'sgHypeTrain', 'c3open', 'swAura');
GEM_FLEX.blk.fields.push('pbBlk');
const PB_BOTH_CARD = new Set(['heartforest', 'dw2_dreamwithin', 'th2_soreloser']);
const PB_KEY = {heartforest:'heartForest', celestialfort:'celFort', unbreakfaith:'unbreak', gcolosseum:'colChamp', gunbchamp:'unbChamp', gking:'kingArena', sgafterglow:'sgAfterglow',
  c3_undefeated:'c3undef', ra_kineticbulwark:'raBulwark', dw2_dreamwithin:'dwDreamIn', th2_soreloser:'thSore'};
for(const k in PB_KEY) if(CARDS[k]) CARDS[k].ax = {...(CARDS[k].ax || {}), pbBlk:1};   // Marker: macht die Karte Block-/Value-Gem-tauglich (GEM_FLEX), Wert 1 + Gem-Bonus
/* 21.12.: Zweitwert (Heilung/Schaden neben dem Block): nur Value-Gems (e.pbv), Protection erhoeht nur den Block (e.pb). part 2 = Zweitwert. */
function pbBn(u, key, part){ const L = u && u.status && u.status[key] && u.bcl && u.bcl[key]; return L ? L.reduce((a, e) => a + (part === 2 ? (e.pbv || 0) : (e.pb || 0)), 0) : 0; }
function pbAdd(u, key, v, part){ return v + pbBn(u, key, part); }
function pbStore(u, key, v, vv){ if(!u || !(v > 0)) return; const L = u.bcl && u.bcl[key]; if(L && L.length){ const e = L[L.length - 1]; e.pb = (e.pb || 0) + v; if(vv > 0) e.pbv = (e.pbv || 0) + vv; } }
{ const _st = stats; stats = function(c){
  const s = _st.apply(this, arguments);
  try { if(s && s.ax && s.ax.pbBlk > 1){ s.pbb = s.ax.pbBlk - 1;
    const vg = c && c.gems ? c.gems.filter(g => g.type === 'damage') : [];   // Zweitwert nur durch Value-Gems
    if(vg.length && PB_BOTH_CARD.has(c.key)){ const s2 = _st.call(this, {...c, gems:vg}); s.pbv = Math.max(0, ((s2 && s2.ax && s2.ax.pbBlk) || 1) - 1); } else s.pbv = 0; } } catch(e){}
  return s; }; }
if(typeof C3H !== 'undefined' && C3H.piag){ const _pg = C3H.piag.post; C3H.piag.post = async function(h, c, s){ await _pg.apply(this, arguments); try { if(s && s.pbb) pbStore(h, 'sgAfterglow', s.pbb); } catch(e){} }; }
function pbText(h, pb, key){
  const i = h.indexOf('class="buffline"'); if(i < 0) return h;
  let j = h.length; for(const m of ['<span class="ctiers">', '<b class="vanishkw">']){ const k = h.indexOf(m, i); if(k >= 0 && k < j) j = k; }
  let seg = h.slice(i, j);
  if(key === 'raBulwark') seg = seg.replace(/(equal to your <span class="kwy">Momentum<\/span>)/, `$1 plus <b class="up">${pb}</b>`);
  else seg = seg.replace(/(?:<b(?: class="up")?>)?(\d+)(?:<\/b>)?(\s*<span class="kwy">Block<\/span>)/, (m, n, t) => `<b class="up">${+n + pb}</b>${t}`);
  return h.slice(0, i) + seg + h.slice(j);
}
{ const _cd = cardDesc; cardDesc = function(c){
  let h = _cd.apply(this, arguments);
  try { const key = c && PB_KEY[c.key]; if(key && typeof h === 'string'){ const pb = (stats(c).pbb) || 0; if(pb > 0) h = pbText(h, pb, key); } } catch(e){}
  return h; }; }
for(const key of Object.values(PB_KEY)){ const d = STATUS[key]; if(!d || !d.tip) continue; const _t = d.tip;
  d.tip = function(n, u){ let t = _t.apply(this, arguments); try { const pb = pbBn(u, key);
    if(pb > 0) t = key === 'raBulwark' ? t.replace(/Momentum\./, `Momentum plus ${pb}.`) : t.replace(/(\d+)( Block)/, (m, a, b) => (+a + pb) + b); } catch(e){} return t; }; }
/* Schwellenzeile (Corruption) kompakt: "Corruption 10/25/50/100: +1/+1/+1/+2 Block" statt vier umbrochener Einzelzeilen, gleiche Farbe je Stufe */
{ const _tl = tierLines; tierLines = function(d){
  try { const T = tiersOf(d);
    if(T && T.length >= 3 && T.every(x => x[2] && /^\+\d+ [A-Za-z]+$/.test(x[2]))){
      const w = T[0][2].split(' ')[1];
      if(T.every(x => x[2].split(' ')[1] === w)){
        const cor = corruptionOf(), on = lv => cor >= lv ? ' on' : '', sp = (t, c) => `<span class="ctier${c}">${t}</span>`, sl = sp('/', '');
        return `<span style="white-space:nowrap">${sp('Corruption ', '')}${T.map(x => sp(x[0], on(x[0]))).join(sl)}${sp(':', '')}</span> <span style="white-space:nowrap">${T.map(x => sp(x[2].split(' ')[0], on(x[0]))).join(sl)}${sp(' ' + w, on(T[0][0]))}</span>`;
      } }
  } catch(e){}
  return _tl.apply(this, arguments); }; }

/* 17.12.: Value-Edelstein erhoeht bei Powers mit zweitem Wert beide: Heart of the Forest (Heilung + Block), Dream Within a Dream / Sore Loser (Schaden + Block). Wirkung: pbAdd am Ausloeser. */
const PB_BOTH = {heartForest:/(heal )(?:<b[^>]*>)?(\d+)(?:<\/b>)?(\s*(?:<span[^>]*>)?HP)/, dwDreamIn:/(deal )(?:<b[^>]*>)?(\d+)(?:<\/b>)?(\s*(?:<span[^>]*>)?damage)/, thSore:/(deal )(?:<b[^>]*>)?(\d+)(?:<\/b>)?(\s*(?:<span[^>]*>)?damage)/};
{ const _cd = cardDesc; cardDesc = function(c){
  let h = _cd.apply(this, arguments);
  try { const key = c && PB_KEY[c.key], re = key && PB_BOTH[key]; if(re && typeof h === 'string'){ const pb = (stats(c).pbv) || 0; if(pb > 0) h = h.replace(re, (m, a, n, b) => `${a}<b class="up">${+n + pb}</b>${b}`); } } catch(e){}
  return h; }; }
for(const key in PB_BOTH){ const d = STATUS[key]; if(!d || !d.tip) continue; const _t = d.tip;
  d.tip = function(n, u){ let t = _t.apply(this, arguments); try { const pb = pbBn(u, key, 2); if(pb > 0) t = key === 'heartForest' ? t.replace(/(heal )(\d+)/i, (m, a, x) => a + (+x + pb)) : t.replace(/(deal )(\d+)( damage)/, (m, a, x, b) => a + (+x + pb) + b); } catch(e){} return t; }; }
