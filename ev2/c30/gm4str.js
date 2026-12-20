/* ===== Bolster/Equilibrium auch auf Strength auf Karten (17.12., Nutzer: z. B. Call of the Clans und alle anderen) =====
   Call of the Clans (kx.wcStr/wcStr50), Harmonic Lattice (ax.rfHarm = Strength je 4 Momentum), Undefeated (Buff-Stufe = Strength;
   Block bleibt beim Kartenwert, Bolster erhoeht nie Block). */
GM4_B.kx.push('wcStr', 'wcStr50'); GM4_B.ax.push('rfHarm'); GMV_C = null;
/* Undefeated: Block getrennt von der Strength-Stufe merken */
const undefBlk0 = c => { try { const s = stats({...c, gems:(c.gems || []).filter(g => !g || g.rune || !GM4_NAMES[g.type])}); return 8 + ((s.buff && s.buff.n || 3) - 3) * 4; } catch(e){ return 8; } };
{ const _kp = krPost; krPost = async function(h, c){
    try { if(h && c && c.key === 'c3_undefeated' && !PREVIEW) h.c3undefB = (h.c3undefB || 0) + undefBlk0(c); } catch(e){}
    return _kp.apply(this, arguments); }; }
{ const _fs = krFightStart; krFightStart = function(h){ if(h) delete h.c3undefB; return _fs.apply(this, arguments); }; }
const undefBlk = (h, n) => h && h.c3undefB ? h.c3undefB : 8 + (n - 3) * 4;
STATUS.c3undef.tip = (n, u) => `Undefeated (buff): Victory – gain ${n} Strength and ${undefBlk(u, n)} Block.`;
/* 17.12.: Status-Gem (Burn/Poison/Ice …) auf Karten, die denselben Status schon an ALLE Gegner geben: erhoeht die „to ALL enemies“-Zahl statt eine eigene Zeile */
const GEM_ALL_PAIRS = [['burn', 'burnAll'], ['poison', 'poisonAll'], ['ice', 'iceAll'], ['mark', 'markAll'], ['dream', 'dreamAll'], ['weak', 'weakAll'], ['vuln', 'vulnAll']];
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try { if(c && s && (c.gems || []).length && GEM_ALL_PAIRS.some(([a, b]) => s[a] > 0 && s[b] > 0)){
      const s0 = _st.call(this, {...c, gems:[]});
      for(const [a, b] of GEM_ALL_PAIRS) if(s[a] > 0 && s[b] > 0 && !(s0[a] > 0) && s0[b] > 0){ s[b] += s[a]; s[a] = 0; } } } catch(e){}
    return s; }; }
/* ===== 17.12.: Bolster/Malice/Equilibrium auf weiteren Buff-/Debuff-Karten (Audit ueber alle Karten) =====
   Felder wie c3n/c3m/c3p bedeuten je Karte etwas anderes -> Zuordnung pro Karte statt global. 'buff.n' = Buff-Stufe ist ein Debuff-Wert. */
const GM4_X = {
  ko_cover:{b:['ax.c3g']}, ko_gloves:{b:['ax.c3n', 'ax.c3p']}, ko_hard:{b:['ax.c3n']}, ko_round1:{b:['ax.c3p']},
  de_snarefield:{b:['ax.c3m'], d:['ax.c3n']}, de_springsnare:{b:['ax.c3m']}, sf_gift_cw_def:{b:['ax.cwEs']}, sf_gift_sn_off:{b:['ax.sfPb']},
  sfg_collection:{b:['ax.sfPM']}, sgclearvoice:{b:['ax.cvW']}, sgdescant:{b:['ax.dsW']}, sp_bear:{b:['ax.guardT']},
  c3_daydream:{d:['ax.c3n']}, c3_guardsleep:{d:['ax.c3n']}, dmx_prickly:{d:['ax.dmzN']}, execmark:{d:['ax.backVuln']}, purgingvenom:{d:['ax.purge']},
  sq_t_grip:{d:['ax.nbVuln']}, plagueengine:{d:['ax.pw_plagueEng_poison']},
  plaguegarden:{d:['buff.n']}, dmtouched:{d:['buff.n']}, thermalshock:{d:['buff.n']}, de_trapinstinct:{d:['buff.n']}, de_huntfocus:{d:['buff.n']}, de_crossfire:{d:['buff.n']}};
let GM4_CUR = null;
function gm4XMap(s, side, fn){
  const X = GM4_CUR && GM4_X[GM4_CUR]; const L = X && X[side]; if(!L) return false; let any = false;
  for(const p of L){ const [o, f] = p.split('.');
    if(o === 'buff'){ if(s.buff && s.buff.n > 0){ s.buff = {...s.buff, n:fn(s.buff.n)}; any = true; } }
    else if(o === 'top'){ if(s[f] > 0){ s[f] = fn(s[f]); any = true; } }
    else if(s[o] && s[o][f] > 0){ s[o] = {...s[o], [f]:fn(s[o][f])}; any = true; } }
  return any; }
{ const _m = gm4Map; gm4Map = function(s, F, fn){
    const X = GM4_CUR && GM4_X[GM4_CUR];
    if(X && F === GM4_D && X.d && X.d.includes('buff.n')){ const b = s.buff; s.buff = null; const r = _m.apply(this, arguments); s.buff = b; return gm4XMap(s, 'd', fn) || r; }   /* Buff-Stufe zaehlt hier als Debuff, nicht als Buff */
    if(X && F === GM4_B && X.d && X.d.includes('buff.n')){ const b = s.buff; s.buff = null; const r = _m.apply(this, arguments); s.buff = b; return gm4XMap(s, 'b', fn) || r; }
    const r = _m.apply(this, arguments);
    return gm4XMap(s, F === GM4_B ? 'b' : F === GM4_D ? 'd' : '', fn) || r; }; }
{ const _st = stats; stats = function(c){ const pv = GM4_CUR; GM4_CUR = c && c.key; try { return _st.apply(this, arguments); } finally { GM4_CUR = pv; } }; }
{ const _hc = gm4HasC; gm4HasC = function(c){ const pv = GM4_CUR; GM4_CUR = c && c.key; try { return _hc.apply(this, arguments); } finally { GM4_CUR = pv; } }; }
/* Nachzug fuer Karten, deren Werte eine spaetere stats()-Huelle neu setzt (Knockout u. a.): Prozente hier noch einmal anwenden, falls der Wert unveraendert blieb */
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try { const X = c && GM4_X[c.key]; if(X && s && (c.gems || []).some(g => g && !g.rune && GM4_NAMES[g.type])){
      let pb = 0, pd = 0; for(const g of c.gems){ if(!g || g.rune || !GM4_NAMES[g.type]) continue; const p = gm4Pc(g); if(g.type !== 'malicegem') pb += p; if(g.type !== 'bolstergem') pd += p; }
      const s0 = _st.call(this, {...c, gems:c.gems.filter(g => !g || g.rune || !GM4_NAMES[g.type])});
      const get = (o, p) => { const [a, f] = p.split('.'); return a === 'buff' ? o.buff && o.buff.n : a === 'top' ? o[f] : o[a] && o[a][f]; };
      for(const [side, pc] of [['b', pb], ['d', pd]]) if(pc && X[side]) for(const p of X[side]){ const v = get(s, p), v0 = get(s0, p);
        if(v > 0 && v === v0){ const [a, f] = p.split('.'), n = gm4Up(v, pc);
          if(a === 'buff') s.buff = {...s.buff, n}; else if(a === 'top') s[f] = n; else s[a] = {...s[a], [f]:n}; } } } } catch(e){}
    return s; }; }
/* ===== Karten mit fest eingeschriebenen Status-Zahlen: Bolster/Malice/Equilibrium wirken beim Ausspielen (applyStatus/Momentum/Soul Essence) und im Text ===== */
const GM4_TRAP = new Set(['c3_snarepurse', 'c3_houseoftraps']);   /* Fallen: Prozente wandern mit der Falle und wirken beim Ausloesen */
const GM4_RT = new Set(['jugtoss', 'sgcounterpoint', 'sgcrescendo', 'ko_transfer', 'ko_mighty', 'ko_turtle', 'dmx_jab', 'sfg_shakedown',
  'lucidnightmare', 'rb_sunderingedge', 'rb_shatteringverdict', 'ra_shatterline', 'ra_vectorshift',
  'cw_resonantremedy', 'cw_wellspringthread', 'cw_reckoningthread', 'sf_gift_cw_off', 'cw_harmonicconvergence']);
const GM4_RE = () => { if(GM4_RE.v) return GM4_RE.v; const m = {'Soul Essence':'cwEss', Weak:'weak', Vulnerable:'vulnerable', Strength:'strength', Thorns:'thorns', Momentum:'momentum', Dream:'dream', Poison:'poison', Burn:'burn', Mark:'mark'};
  for(const k in STATUS){ const L = (typeof STATUS_LABEL !== 'undefined' && STATUS_LABEL[k]) || ''; if(L && L.length > 2 && !m[L] && !/^(Block|Energy|Gold|HP|Depth|Sanity)$/.test(L)) m[L] = k; }
  const names = Object.keys(m).sort((a, b) => b.length - a.length).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return GM4_RE.v = {m, re:new RegExp('(gains?|Gain|apply|Apply|applies)( (?:<[^>]+>)*)(\\d+)((?:<\\/[^>]+>)*) ((?:<span[^>]*>)?)(' + names.join('|') + ')\\b', 'g')}; };
const gm4Side = (verb, key) => /pply|applies/.test(verb) || DEBUFF_SET.has(key) ? 'd' : 'b';
function gm4RtInfo(key){
  if(!GM4_RT.has(key) && !GM4_TRAP.has(key)) return null; gm4RtInfo.c = gm4RtInfo.c || {}; if(key in gm4RtInfo.c) return gm4RtInfo.c[key];
  const R = GM4_RE(), I = {b:new Set(), d:new Set()}; let t = ''; try { t = _gm4Desc0({key, id:-7, gems:[]}); } catch(e){}
  for(const x of t.matchAll(R.re)){ const k = R.m[x[6]]; if(k) I[gm4Side(x[1], k)].add(k); }
  return gm4RtInfo.c[key] = (I.b.size || I.d.size) ? I : null; }
const gm4Pcts = c => { let pb = 0, pd = 0; for(const g of (c && c.gems) || []){ if(!g || g.rune || !GM4_NAMES[g.type]) continue; const p = gm4Pc(g); if(g.type !== 'malicegem') pb += p; if(g.type !== 'bolstergem') pd += p; } return {pb, pd}; };
const _gm4Desc0 = cardDesc;
{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments);
    try { if(r && g && !g.rune && GM4_NAMES[g.type] && c && /only$/.test(r)){ const I = gm4RtInfo(c.key);
      if(I && (g.type === 'bolstergem' ? I.b.size : g.type === 'malicegem' ? I.d.size : I.b.size || I.d.size)) return null; } } catch(e){}
    return r; }; }
{ const _hc = gm4HasC; gm4HasC = function(c){ const r = _hc.apply(this, arguments); try { const I = c && gm4RtInfo(c.key); if(I) return {b:r.b || I.b.size > 0, d:r.d || I.d.size > 0}; } catch(e){} return r; }; }
{ const _cd = cardDesc; cardDesc = function(c){
    let t = _cd.apply(this, arguments);
    try { const I = c && gm4RtInfo(c.key); if(I && typeof t === 'string'){ const {pb, pd} = gm4Pcts(c); if(pb || pd){ const R = GM4_RE();
      t = t.replace(R.re, (m, v, a, n, z, sp, L) => { const k = R.m[L], sd = gm4Side(v, k), p = sd === 'b' ? pb : pd; if(!k || !p || !I[sd].has(k)) return m;
        return `${v} <b class="up">${gm4Up(+n, p)}</b> ${sp}${L}`; }); } } } catch(e){}
    return t; }; }
const GM4_RT_TXT = new Set(['rb_shatteringverdict']);   /* Wirkung kommt schon aus stats(), nur der Text war fest */
const GM4_RT_ONCE = new Set(['ko_turtle']);               /* nur der erste Zuwachs (das Verdoppeln danach nicht) */
let GM4_RTC = null;
const gm4Rt = (k, n, hero) => { const X = GM4_RTC; if(!X || X.busy || !(n > 0)) return n; const sd = X.I.d.has(k) && !hero ? 'd' : X.I.b.has(k) && hero ? 'b' : ''; const p = sd === 'b' ? X.pb : sd === 'd' ? X.pd : 0; if(!p || X.used) return n; if(X.once) X.used = true; return gm4Up(n, p); };
{ const _pc = playCard; playCard = async function(h, i){
    const c = h && h.hand && h.hand[i], pv = GM4_RTC; let set = false;
    try { const I = c && !GM4_RT_TXT.has(c.key) && !GM4_TRAP.has(c.key) && gm4RtInfo(c.key); if(I){ const P = gm4Pcts(c); if(P.pb || P.pd){ GM4_RTC = {I, ...P, once:GM4_RT_ONCE.has(c.key)}; set = true; } } } catch(e){}
    try { return await _pc.apply(this, arguments); } finally { if(set) GM4_RTC = pv; } }; }
const gm4Busy = (fn, self, a) => { const X = GM4_RTC, pv = X.busy; X.busy = true; try { return fn.apply(self, a); } finally { X.busy = pv; } };
{ const _as = applyStatus; applyStatus = function(u, key, n){ if(GM4_RTC && !GM4_RTC.busy && u){ const a = [...arguments]; a[2] = gm4Rt(key, n, !!u.hero); return gm4Busy(_as, this, a); } return _as.apply(this, arguments); }; }
{ const _gm = gainMomentum; gainMomentum = function(h, n){ if(GM4_RTC && !GM4_RTC.busy && h){ const a = [...arguments]; a[1] = gm4Rt('momentum', n, true); return gm4Busy(_gm, this, a); } return _gm.apply(this, arguments); }; }
{ const _gf = gainFury; gainFury = function(h, n){ if(GM4_RTC && !GM4_RTC.busy && h){ const a = [...arguments]; a[1] = gm4Rt('fury', n, true); return gm4Busy(_gf, this, a); } return _gf.apply(this, arguments); }; }
function gm4RtHook(k, n, hero){ if(!GM4_RTC || GM4_RTC.busy) return n; return gm4Rt(k, n, hero); }
{ const _ad = addDream; addDream = function(e, n){ if(GM4_RTC && !GM4_RTC.busy && e && !e.hero){ const a = [...arguments]; a[1] = gm4Rt('dream', n, false); return gm4Busy(_ad, this, a); } return _ad.apply(this, arguments); }; }
if(typeof window.cwGainEssence === 'function'){ const _ge = window.cwGainEssence; window.cwGainEssence = function(h, n){ if(!GM4_RTC || GM4_RTC.busy) return _ge.call(this, h, n); return gm4Busy(_ge, this, [h, gm4Rt('cwEss', n, true)]); }; }
/* Chainweaver-Tabellenkarten: Soul Essence (Buff) und Weak (Debuff) in den Slots */
function gm4CwSides(r, vi){ const o = {}, R = GM4_RE(); for(const l of r.lines){ const t = Array.isArray(l) ? l[vi | 0] : l; if(!t) continue;
    t.replace(/(\w+) \{(\d+)\}( more)? ([A-Z][A-Za-z]+(?: [A-Z][a-z]+)?)/g, (m, v, i, mo, L) => { const k = R.m[L]; if(k && !/^(per|for)$/.test(v)) o[+i] = /pply/.test(v) || DEBUFF_SET.has(k) ? 'd' : 'b'; return m; }); } return o; }
{ const _sa = c3ValSlotAdd; c3ValSlotAdd = function(r, c, vi, skip){
    const add = _sa.apply(this, arguments);
    try { if(r && c && r.key && r.slots){ const {pb, pd} = gm4Pcts(c); if(pb || pd){ const S2 = gm4CwSides(r, vi);
      for(const i in S2){ const p = S2[i] === 'b' ? pb : pd; if(!p) continue; const v = r.slots[i][vi | 0] + add[i]; if(v > 0) add[i] += gm4Up(v, p) - v; } } } } catch(e){}
    return add; }; }
const gm4CwInfo = c => { try { const d = c && CARDS[c.key], r = d && ((d.cw && d.cw.r) || (d.sf && d.sf.r)); if(!r) return null; const o = gm4CwSides(r, 0), v = Object.values(o); return v.length ? {b:v.includes('b'), d:v.includes('d')} : null; } catch(e){ return null; } };
{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments);
    try { if(r && g && !g.rune && GM4_NAMES[g.type] && /only$/.test(r)){ const I = gm4CwInfo(c); if(I && (g.type === 'bolstergem' ? I.b : g.type === 'malicegem' ? I.d : I.b || I.d)) return null; } } catch(e){}
    return r; }; }
{ const _hc = gm4HasC; gm4HasC = function(c){ const r = _hc.apply(this, arguments); try { const I = gm4CwInfo(c); if(I) return {b:r.b || I.b, d:r.d || I.d}; } catch(e){} return r; }; }
/* Fallen */
let GM4_TRAPC = null;
{ const _pc = playCard; playCard = async function(h, i){
    const c = h && h.hand && h.hand[i], pv = GM4_TRAPC; let set = false;
    try { if(c && GM4_TRAP.has(c.key)){ const P = gm4Pcts(c); if(P.pb || P.pd){ GM4_TRAPC = {key:c.key, ...P}; set = true; } } } catch(e){}
    try { return await _pc.apply(this, arguments); } finally { if(set) GM4_TRAPC = pv; } }; }
{ const _ts = c3SetTrap; c3SetTrap = function(h, e, key, v){ if(GM4_TRAPC) v = {...(v || {}), gm4:{...GM4_TRAPC}}; return _ts.call(this, h, e, key, v); }; }
for(const k in C3_TRAPS){ const D = C3_TRAPS[k];
  if(typeof D.fire === 'function'){ const _f = D.fire; D.fire = async function(h, e, t){ const G = t && t.gm4; if(!G) return _f.apply(this, arguments);
      const pv = GM4_RTC; GM4_RTC = {I:gm4RtInfo(G.key) || {b:new Set(), d:new Set()}, pb:G.pb, pd:G.pd}; try { return await _f.apply(this, arguments); } finally { GM4_RTC = pv; } }; }
  if(typeof D.tip === 'function'){ const _t = D.tip; D.tip = function(t){ let r = _t.apply(this, arguments);
      try { const G = t && t.gm4; if(G && G.pd && typeof r === 'string') r = r.replace(/(\d+) (Weak|Vulnerable)\b/g, (m, n, L) => `${gm4Up(+n, G.pd)} ${L}`); } catch(e){} return r; }; } }
/* 18.12.: Protection-Gem auf Karten, die ALLE Helden betreffen: der Block geht an alle Helden (blockAll) statt nur an den Spieler */
let GM_PROT_BUSY = false;
const gmProtAll = c => { if(GM_PROT_BUSY) return false; GM_PROT_BUSY = true;
  try { const d = cardD(c); if(!d || d.type === 'attack') return false; const s0 = stats({...c, gems:[]}); if(s0.blockAll > 0 || s0.blockAllies > 0) return true;
    const e = document.createElement('div'); e.innerHTML = cardDesc({...c, gems:[]}); return /\bALL (heroes|allies)\b/.test(e.textContent); } catch(x){ return false; } finally { GM_PROT_BUSY = false; } };
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try { if(!GM_PROT_BUSY && c && s && (c.gems || []).some(g => g && !g.rune && (g.type === 'protection' || g.type === 'wardinggem')) && gmProtAll(c)){
      GM_PROT_BUSY = true; let s0; try { s0 = _st.call(this, {...c, gems:c.gems.filter(g => !g || g.rune || (g.type !== 'protection' && g.type !== 'wardinggem'))}); } finally { GM_PROT_BUSY = false; }
      const add = (s.block || 0) - (s0.block || 0); if(add > 0){ s.block = s0.block || 0; s.blockAll = (s.blockAll || 0) + add; } } } catch(e){}
    return s; }; }
/* 20.12.: Protection-/Warding-Gem auf Karten mit Heldenziel: Block/Ward gehen an den Zielhelden ('ally'), auf ALL-heroes-Karten an alle ('all'), sonst an den Spieler (null) */
const gaMode = c => { try { if(!c) return null; if(gmProtAll(c)) return 'all'; const d = cardD(c); if(!d || d.type === 'attack' || d.dmg || d.selfOnly) return null; return heroTargetable(d, c) ? 'ally' : null; } catch(e){ return null; } };
const gaRecipients = (h, c, target) => { const md = gaMode(c); if(md === 'all') return living(); if(md === 'ally' && target && target.hero && !target.dead && heroTargetable(cardD(c), c)) return [target]; return [h]; };
/* 18.12.: Echo-Kopie kostet immer weniger als das Original – auch bei Karten, deren Kosten eine spaetere Huelle neu berechnet (Knockout, Tabellenkarten) */
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try { if(c && c.echoCopy && s && typeof s.cost === 'number'){ const o = _st.call(this, {...c, echoCopy:false}); if(o && typeof o.cost === 'number') s.cost = Math.min(s.cost, Math.max(0, o.cost - (c.echoRed || 1))); } } catch(e){}
    return s; }; }
