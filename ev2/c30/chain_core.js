/* === Chainweaver Rework (15.12.): Soulbind-Engine, komplett neu ===
   Grundlage: /tmp/chainweaver/kern.md Abschnitt 2 und 3. Die alte Mechanik (c.link, c.resonant, S.links, soulLinkTrigger, Surge in stats ...) ist in ev2/chain_cut.py entfernt.
   Alles Zustandsbehaftete liegt im Register S.sb, NIE auf den Karten:
     S.sb = {seq, edges:{E1:{id, a, b, by, src:'auto'|'manual', pct, add, state:'open'|'primed'|'done'|'broken', res:[cardIds]}}, manual:{heroId:true}, essence:{heroId:n}, done:n}
   a/b = eindeutige Karten-Instanz-IDs (c.id). Kopien bekommen immer neue IDs und erben dadurch keine Kante.
   Zustaende: open -> (reguelres Ausspielen einer Seite) primed (res=[Partner]) -> (reguelres Ausspielen einer Karte aus res) done. broken: eine benoetigte Instanz ist weg.
   Nur REGULAERES Ausspielen zaehlt: execute 'play' setzt ein Einmal-Token S.sbTok; playCardInner verbraucht es sofort und legt S.sbCtx (Schnappschuss) an.
   Verschachtelte/automatische Ausspielungen (Replays, Echo, Thousand Cuts, Runen, Funken, Vorschau) sehen kein Token: kein Bonus aus dem Register, keine Spannung, keine Vollendung.
   Soul Essence und Soul Mend: S.sb.essence[heroId]; Aktion 'cwmend' ueber die Aktions-Warteschlange (Kartenoptik neben der Hand: chain_ui.js).
   Karten, Gems, Gifts: chain_cards.js, chain_gems.js, chain_gifts.js. */
{
const CW_SPEC = 'chainweaver';
const CW_COL = '#5ff0e0';
const SB_RES_KEYS = ['dmg', 'dmgMin', 'dmgMax', 'block', 'blockAll', 'heal', 'healAll', 'perServant', 'perServantBlock', 'perDepth', 'planHeal', 'nmBlock', 'nmHeal', 'd7Dmg', 'punchDmg'];     // Schaden-, Block-, Heilwerte (15.12.: auch Pro-Diener/Tiefe-, Planungs-, Albtraum- und Knockout-Werte); Buff-/Debuff-Stapel ueber sbStatusScale
window.SB_RES_KEYS = SB_RES_KEYS;
const sbNew = () => ({seq:0, edges:{}, manual:{}, essence:{}, done:0});
const sbOn = () => !!(S && S.sb);
window.sbOn = sbOn;
window.sbReg = () => (S.sb = S.sb || sbNew());
const sbEdgeList = () => (S && S.sb ? Object.values(S.sb.edges) : []);
const live = e => e.state === 'open' || e.state === 'primed';
window.sbEdgesOf = id => sbEdgeList().filter(e => live(e) && (e.a === id || e.b === id));
window.sbSoulbound = c => !!(c && sbEdgesOf(c.id).length);
const cwHero = id => S.heroes && S.heroes[id];
const cwTaut = by => { const h = cwHero(by); return h && h.status && h.status.cwTaut ? h.status.cwTaut : 0; };
window.sbEdgePct = e => Math.min(100, (e.pct || 0) + (e.add || 0) + cwTaut(e.by));              // Obergrenze 100 % pro Kante
window.sbResonanceRaw = id => { let n = 0; for(const e of sbEdgeList()) if(e.state === 'primed' && e.res.includes(id)) n += sbEdgePct(e); return n; };
const cwHandOf = id => { for(const h of heroList()) if(!h.dead && h.hand.some(c => c.id === id)) return h; return null; };
window.sbResonance = c => !c || c.id == null ? 0 : sbResonanceRaw(c.id);
const sbLoc = id => { for(const h of heroList()) for(const p of ['hand', 'draw', 'discard', 'c3lim']) if((h[p] || []).some(c => c.id === id)) return {h, p}; return null; };
window.cwSbLoc = sbLoc;
/* ---------- Kantenwerkzeug ---------- */
window.sbAdd = sbAdd;
function sbAdd(a, b, by, src, pct){
  const R = sbReg(); const id = 'E' + (++R.seq);
  return R.edges[id] = {id, a, b, by, src, pct, add:0, state:'open', res:[]};
}
function sbBreakEdge(e){ if(e.state === 'broken' || e.state === 'done') return; e.state = 'broken'; e.res = []; if(!PREVIEW) try { cwFxBreak(e); } catch(x){} }
window.sbBreak = id => { for(const e of sbEdgeList()) if(live(e) && (e.a === id || e.b === id) && (e.state === 'open' || e.res.includes(id))) sbBreakEdge(e); };
/* Pruefung: jede benoetigte Instanz muss noch in Hand/Nachzieh-/Ablagestapel eines lebenden Helden liegen (Banish, Vanish, Verwandlung, Tod -> gerissen) */
function sbValidate(){
  if(!sbOn()) return;
  const cur = S.sbCtx && S.sbCtx.card;
  for(const e of sbEdgeList()){
    if(!live(e)) continue;
    const need = e.state === 'open' ? [e.a, e.b] : e.res;
    for(const id of need){ if(id === cur) continue; const l = sbLoc(id); if(!l || l.h.dead){ sbBreakEdge(e); break; } }
  }
  for(const k of Object.keys(S.sb.essence)){ const h = cwHero(k); if(!h || h.dead){ delete S.sb.essence[k]; } }
  cwSyncStatus();
}
window.sbValidate = sbValidate;
/* ---------- Essence ---------- */
function cwEssSet(h, n){ const R = sbReg(); if(n > 0) R.essence[h.id] = n; else delete R.essence[h.id]; cwSyncStatus(); }
window.cwEssence = h => (S.sb && S.sb.essence[h.id]) || 0;
window.cwGainEssence = function(h, n){ if(!h || h.dead || n <= 0) return; cwEssSet(h, cwEssence(h) + n); if(!PREVIEW){ try { cwFxEssence(h, n); } catch(x){} } };
function cwSyncStatus(){
  if(!S.heroes) return;
  /* waehrend einer Aktion nur Helden nachziehen, bei denen sich etwas geaendert hat: am Ende der Aktion werden ohnehin alle aufgefrischt */
  for(const h of heroList()){ const n = h.dead ? 0 : cwEssence(h), alt = h.status.cwEssence || 0; if(n > 0) h.status.cwEssence = n; else if(h.status.cwEssence) delete h.status.cwEssence; if(!PREVIEW && h.el && (alt !== n || !qRunning)){ try { updateUnit(h); } catch(x){} } }
  if(!PREVIEW && typeof cwUiRefresh === 'function') try { cwUiRefresh(); } catch(x){}
}
window.cwSyncStatus = cwSyncStatus;
/* ---------- Soul Mend (Aktion 'cwmend') ---------- */
const cwHeartN = h => (h.status && h.status.cwHeart) || 0;
window.cwMendHeal = h => 2 + cwHeartN(h);
window.cwMendBlock = h => (h.status && h.status.cwGuard) || 0;
window.cwMendOk = (h, t) => !!(S.phase === 'hero' && !S.teamEnding && h && !h.dead && h.spec === CW_SPEC && cwEssence(h) > 0 && t && t.hero && !t.dead);
async function cwMendAct(a){
  const h = cwHero(a.h), t = cwHero(a.target);
  if(!cwMendOk(h, t)) return;
  cwEssSet(h, cwEssence(h) - 1);
  const pa = S.actor; S.actor = h;
  try {
    if(!PREVIEW){ try { cwFxMend(h, t); } catch(x){} await sleep(220); }
    const hp0 = t.hp; m2Heal(h, t, cwMendHeal(h));                       // zaehlt als Heilung des Chainweavers (Heal-Trigger), nie als gespielte Karte
    try { if(!PREVIEW && t.hp > hp0 && typeof cwAchCount === 'function') cwAchCount('mend', t.hp - hp0); } catch(x){}
    const b = cwMendBlock(h); if(b > 0) gainBlock(t, b, true);
  } finally { S.actor = pa; }
  if(!PREVIEW){ try { updateUnit(t); updateUnit(h); } catch(x){} }
}
{ const _ex = execute; execute = async function(a){
    if(a && a.t === 'cwmend') return cwMendAct(a);
    if(a && a.t === 'play'){
      const h = S.heroes[a.h], c = h && h.hand.find(x => x.id === a.card);
      if(c && CARDS[c.key] && CARDS[c.key].cwPick){
        const why = cwPickCheck(h, c, CARDS[c.key].cwPick, a.cwp);
        if(why){ if(!PREVIEW) toast(why); return; }                        // vor dem Energieabzug verworfen
      }
      S.sbTok = c ? {hero:a.h, card:c.id, pick:Array.isArray(a.cwp) ? a.cwp.slice() : null} : null;
      try { return await _ex.apply(this, arguments); } finally { S.sbTok = null; }
    }
    return _ex.apply(this, arguments); }; }
/* ---------- Reguelres Ausspielen: Token -> Kontext -> Nachbearbeitung ---------- */
{ const _pci = playCardInner; playCardInner = async function(h, i, target){
    const c = h.hand[i], tok = S.sbTok; let ctx = null;
    S.sbTok = null;                                                          // Einmal-Token: sofort verbraucht (verschachtelte Aufrufe sehen es nicht)
    if(tok && c && tok.card === c.id && tok.hero === h.id && !(S.c3depth > 0) && !PREVIEW && sbOn()){
      sbValidate();
      ctx = {card:c.id, hero:h.id, bonus:sbResonanceRaw(c.id), soulbound:sbSoulbound(c), pick:tok.pick, done0:S.sb.done,
             completing:sbEdgeList().filter(e => e.state === 'primed' && e.res.includes(c.id)).map(e => e.id)};
      S.sbCtx = ctx;
    }
    try { return await _pci.apply(this, arguments); }
    finally {
      if(ctx){
        try { await sbAfterPlay(ctx, h, c); } catch(e){ console.error('sbAfterPlay', e); }
        S.sbCtx = null; S.playPick = null;                                   // alte Auswahl lebt nie ueber das Ausspielen hinaus
      }
    } }; }
window.cwCtx = () => S.sbCtx || null;
window.cwCtxFor = c => S.sbCtx && c && S.sbCtx.card === c.id ? S.sbCtx : null;
async function sbAfterPlay(ctx, h, c){
  if(!sbOn() || S.phase === 'won' || S.phase === 'post') { S.sbCtx = null; return; }
  const R = S.sb;
  S.sbCtx = ctx;                                                             // sbValidate soll die gespielte Karte als vorhanden sehen
  const fin = [];
  for(const id of ctx.completing){ const e = R.edges[id]; if(e && e.state === 'primed' && e.res.includes(ctx.card)){ e.state = 'done'; fin.push(e); } }
  for(const e of sbEdgeList()) if(e.state === 'open' && (e.a === ctx.card || e.b === ctx.card) && !fin.includes(e)){
    e.state = 'primed'; e.res = [e.a === ctx.card ? e.b : e.a];
    if(!PREVIEW) try { cwFxPrime(e, h, ctx.card); } catch(x){} }
  for(const e of fin){ R.done++; window.cwOnComplete(e, h, c); try { if(typeof cwAchCount === 'function') cwAchCount('round', R.done); } catch(x){} }
  sbValidate();
  S.sbCtx = null;
  cwSyncStatus();
}
function cwOnComplete(e, h, c){
  const by = cwHero(e.by); if(by && !by.dead) cwGainEssence(by, 1);
  for(const x of heroList()){ if(x.dead) continue; const st = x.status;
    if(st.cwSteady && !h.dead) gainBlock(h, st.cwSteady, true);
    if(st.cwLiving) for(const y of living()) gainBlock(y, st.cwLiving, true); }
  for(const x of living()) if(x.status.cwBast) gainBlock(x, x.status.cwBast, true);
  if(e.burst > 0){                                                         // Barbed Knot: Abschlussschaden an den vordersten Gegner (kein Angriff: keine Angriffs-Trigger); e.cr = Edelsteine der Karte)
    const en = alive()[0];
    if(en){ if(!PREVIEW){ try { cwFxThorn(by || h, en); } catch(x){} } const pa = S.actor; S.actor = by || h; const pcr = S._c3cc; S._c3cc = e.cr ? {...e.cr} : null; try { dealDamage(en, e.burst); } finally { S.actor = pa; S._c3cc = pcr; }   // Stats: Schaden zaehlt beim Besitzer des Knotens
    if(en.hp <= 0) killEnemy(en); }
  }
  if(!PREVIEW){ try { cwFxComplete(e, h, c); } catch(x){} }
}
window.sbOnComplete = cwOnComplete;
/* ---------- Resonanz im Kartenwert (nur Schaden, Block, Heilung; aufgerundet, einmal, nach Upgrade/Foil/Gems, vor Strength) ---------- */
const sbCeil = (v, b) => Math.ceil(v * (100 + b) / 100 - 1e-9);
window.sbCeil = sbCeil;
let SB_RN = null, SB_RN_B = null;
const sbResNames = () => { const B = gmvValueNames(); if(SB_RN_B !== B){ SB_RN_B = B; SB_RN = new Set([...B, 'hot', 'hymn']); } return SB_RN; };
window.sbScale = function(s, b, c){
  for(const k of SB_RES_KEYS) if(typeof s[k] === 'number' && s[k] > 0) s[k] = sbCeil(s[k], b);
  if(s.backstab) s.backstab = s.backstab.map(v => sbCeil(v, b));
  /* 16.12.: auch Schaden-/Block-/Heilwerte in ax/kx ("next Attack gains +3 damage", Fallen, Bedingungswerte ...): gleiche Felder wie Value (gmvValueNames). c3n ist ein Mehrzweckfeld (Runden, Duell, Might ...): nur auf Karten, wo es Schaden/Heilung ist. */
  const N = typeof gmvValueNames === 'function' ? sbResNames() : null;   // hot/hymn = Heal over Time (Heilung zaehlt)
  if(N) for(const o of ['ax', 'kx']){ const x = s[o]; if(!x) continue; let t = null;
    for(const f in x){ const v = x[f]; if(typeof v !== 'number' || !(v > 0) || !N.has(f)) continue;
      if(f === 'c3n' && !(c && SB_C3N_OK(c.key))) continue;
      t = t || {...x}; t[f] = sbCeil(v, b); }
    if(t) s[o] = t; }
  s.cwRes = b;
};
const SB_C3N_OK = key => gmvC3nOk(key);
/* ---------- Resonanz auf Buff-/Debuff-Stapel (16.12.): gleicher Katalog und gleiche Rundung wie die Status-Edelsteine (gm4Map: GM4_B Buffs/Ressourcen, GM4_D Debuffs/DoTs/Selbst-Debuffs;
   aufrunden, mind. +1, Schwellen/Dauer/Draw/Energie unberuehrt). Additiv zu Bolster/Malice/Equilibrium: Basis ohne diese Gems x (1 + Gem-% + Resonating-%), nur der Aufschlag kommt dazu. Mehrere Links addieren sich schon in b. ---------- */
function sbStatusScale(c, s, b, base, self){
  if(typeof gm4Map !== 'function' || !(b > 0) || !s) return s;
  SB_SLOFF++; try { return sbStatusScale0(c, s, b, base, self); } finally { SB_SLOFF--; } }   // Slots der Tabellenkarten resonieren einzeln (x.r)
function sbStatusScale0(c, s, b, base, self){
  let pb = 0, pd = 0;
  for(const g of (c.gems || [])){ if(!g || g.rune || !GM4_NAMES[g.type]) continue; const p = gm4Pc(g); if(g.type !== 'malicegem') pb += p; if(g.type !== 'bolstergem') pd += p; }
  let s0 = null;
  if(pb || pd){ try { s0 = base.call(self, {...c, gems:(c.gems || []).filter(g => !g || g.rune || !GM4_NAMES[g.type])}); } catch(e){ s0 = null; } }
  for(const [F, pg] of [[GM4_B, pb], [GM4_D, pd]]){
    let rec = null;
    if(pg > 0 && s0){ rec = []; try { gm3Raw({...s0}, r => gm4Map(r, F, v => { rec.push(v); return v; })); } catch(e){ rec = null; } }
    let i = 0;
    const seq = v => { const v0 = rec[i++]; if(v0 === undefined || v0 > v) return gm4Up(v, b); return v + (gm4Up(v0, pg + b) - gm4Up(v0, pg)); };
    const plain = v => gm4Up(v, b);
    let t = null;
    if(rec){ t = gm3Raw({...s}, r => gm4Map(r, F, seq)); if(i !== rec.length) t = null; }
    s = t || gm3Raw(s, r => gm4Map(r, F, plain));
  }
  return s;
}
window.sbStatusScale = sbStatusScale;
{ const _st = stats; stats = function(c){
    let s = _st.apply(this, arguments);
    try {
      if(!c || c.id == null) return s;
      let b = 0;
      if(sbOn()){
        if(c.cwCut && c.cwCut.f === S.fight && c.cwCut.r === S.round && s.cost > 0) s.cost = Math.max(0, s.cost - c.cwCut.n);   // Thread the Needle
        if(window.__cwNoRes) b = 0;                                                  // Textvergleich ohne Resonating (chain_resup.js)
        else if(S.sbCtx && S.sbCtx.card === c.id) b = S.sbCtx.bonus;
        else { const raw = sbResonanceRaw(c.id); if(raw && (PREVIEW || cwHandOf(c.id))) b = raw; }
        if(b > 0){ sbScale(s, b, c); s = sbStatusScale(c, s, b, _st, this); }
      }
      if(typeof cwStatsMod === 'function') cwStatsMod(c, s, b);          // kartenspezifische Zusatzwerte (bereits einzeln resoniert)
    } catch(e){ console.error('cwStats', e); }
    return s; }; }
/* ---------- Kartenwahl-Pruefung (Pluck, Tighten, Needle, Perfect Union) ---------- */
const cwCards = () => heroList().filter(x => !x.dead).flatMap(x => x.hand.map(c => ({h:x, c})));
window.cwCards = cwCards; window.cwHandOf = cwHandOf;
window.cwPickInfo = function(mode, h, c){      // Liste {h, c, ok, why} fuer das Auswahlmenue
  return cwCards().map(o => {
    let why = '';
    if(o.c.id === c.id) why = 'This card';
    else if(CARDS[o.c.key] && CARDS[o.c.key].unplayable) why = 'Cannot be played';
    else {
      const E = sbEdgesOf(o.c.id);
      if(mode === 'pluck' && !E.some(e => e.state === 'open')) why = E.length ? 'Already Resonating' : 'Not Soulbound';
      else if(mode === 'tighten' && !E.length) why = 'Not Soulbound';
      else if(mode === 'needle'){ if(!sbResonanceRaw(o.c.id)) why = 'Not Resonating'; else if(stats(o.c).cost <= 0) why = 'Already costs 0'; }
      else if(mode === 'union' && E.length >= 2) why = 'Already has 2 Soulbinds';
    }
    return {...o, ok:!why, why};
  });
};
window.cwPickCheck = function(h, c, mode, ids){
  if(!sbOn() && mode !== 'union') return 'No valid card';
  const need = mode === 'union' ? 2 : 1;
  if(!Array.isArray(ids) || ids.length !== need || new Set(ids).size !== need) return 'Choose ' + (need === 2 ? 'two different cards' : 'a card');
  const info = cwPickInfo(mode, h, c);
  for(const id of ids){ const o = info.find(x => x.c.id === id); if(!o || !o.ok) return 'The chosen card is no longer available'; }
  if(mode === 'union'){
    if(sbReg().manual[h.id]) return 'Perfect Union was already used this round';
    const [x, y] = ids; if(sbEdgeList().some(e => e.state !== 'broken' && ((e.a === x && e.b === y) || (e.a === y && e.b === x)))) return 'These cards are already Soulbound to each other';
  }
  return '';
};
window.cwPickEligible = (mode, h, c) => cwPickInfo(mode, h, c).filter(o => o.ok);
/* Auswahl ausfuehren (innerhalb des regulaeren Ausspielens, ctx.pick) */
window.cwPrimeCard = function(id, all){
  let n = 0;
  for(const e of sbEdgesOf(id)){
    if(e.state === 'open'){ e.state = 'primed'; e.res = all ? [e.a, e.b] : [id]; n++; }
    else if(all && e.state === 'primed'){ for(const x of [e.a, e.b]) if(!e.res.includes(x)){ e.res.push(x); n++; } }
  }
  return n;
};
window.cwTighten = function(id, n){ let k = 0; for(const e of sbEdgesOf(id)){ e.add = Math.min(100, (e.add || 0) + n); k++; } return k; };
window.cwUnion = function(h, x, y, pct){
  const R = sbReg(); if(R.manual[h.id]) return null;
  R.manual[h.id] = true;
  const e = sbAdd(x, y, h.id, 'manual', pct);
  h.status.cwPerfect = 1;
  return e;
};
/* ---------- Soul Network: zu Beginn jeder Runde 2 Paare (nach Ziehen und Tailored Gifts) ---------- */
function cwValid(c){ const d = CARDS[c.key]; return d && !d.unplayable && !d.noSoulbind && !sbEdgesOf(c.id).length; }
window.cwNetwork = function(){
  if(!sbOn()) return;
  const weavers = heroList().filter(x => x.spec === CW_SPEC && !x.dead).sort((a, b) => String(a.id).localeCompare(String(b.id)));
  for(const w of weavers) cwAutoPairs(w, 2);
  cwSyncStatus();
};
function cwAutoPairs(w, pairs){
  const used = new Set(), involved = new Set(), made = [];
  for(let p = 0; p < pairs; p++){
    const pool = heroList().filter(x => !x.dead).map(x => ({h:x, L:x.hand.filter(c => cwValid(c) && !used.has(c.id))})).filter(o => o.L.length);
    // zufaellige Reihenfolge (Seed-Zufall, koop-gleich), unbeteiligte Helden zuerst
    for(let i = pool.length - 1; i > 0; i--){ const j = Math.floor(rng() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    pool.sort((a, b) => (involved.has(a.h.id) ? 1 : 0) - (involved.has(b.h.id) ? 1 : 0));
    let A, B;
    if(pool.length >= 2){ A = pool[0]; B = pool[1]; }
    else if(pool.length === 1 && pool[0].L.length >= 2){ A = B = pool[0]; }
    else break;
    const ca = A.L[Math.floor(rng() * A.L.length)];
    const rest = B.L.filter(c => c.id !== ca.id); if(!rest.length) break;
    const cb = rest[Math.floor(rng() * rest.length)];
    used.add(ca.id); used.add(cb.id); involved.add(A.h.id); involved.add(B.h.id);
    made.push(sbAdd(ca.id, cb.id, w.id, 'auto', 50));
    if(!PREVIEW){ try { cwFxBond(A.h, B.h, ca, cb); } catch(x){} }
  }
  return made;
}
window.cwAutoPairs = cwAutoPairs;
/* ---------- Rundenablauf, Kampfgrenzen ---------- */
const CW_RS = ['cwEssence', 'cwPerfect', 'cwBast'];
function cwFightReset(){
  S.sb = sbNew(); S.sbTok = null; S.sbCtx = null;
  for(const h of heroList()){ for(const k of CW_RS) delete h.status[k]; for(const k of ['cwGuard', 'cwRetri', 'cwGrace', 'cwHeart', 'cwSpindle', 'cwTaut', 'cwSteady', 'cwLiving', 'cwSurv']) delete h.status[k]; h.cwRt = []; h.cwSurvR = 0; }
}
{ const _fs = krFightStart; krFightStart = function(h){ const r = _fs.apply(this, arguments); try { cwFightReset(); } catch(e){ console.error(e); } return r; }; }
{ const _fe = krFightEnd; krFightEnd = function(h){ const r = _fe.apply(this, arguments); try { if(!PREVIEW){ S.sb = null; S.sbTok = null; S.sbCtx = null; for(const k of CW_RS.concat(['cwGuard', 'cwRetri', 'cwGrace', 'cwHeart', 'cwSpindle', 'cwTaut', 'cwSteady', 'cwLiving', 'cwSurv'])) if(h && h.status) delete h.status[k]; if(h) h.cwRt = []; } } catch(e){} return r; }; }
{ const _ts = m2TeamTurnStart; m2TeamTurnStart = function(){
    try { if(S.sb || inCombat()){ S.sb = sbNew(); S.sbTok = null; S.sbCtx = null;
      for(const h of heroList()){ for(const k of CW_RS) delete h.status[k]; h.cwSurvR = 0; delete h.status.cwSurv; for(const r of (h.cwRt || [])){ r.used = 0; } cwRetriSync(h); } } } catch(e){ console.error(e); }
    const r = _ts.apply(this, arguments);
    try { for(const h of heroList()) if(!h.dead && h.status.cwSpindle) cwGainEssence(h, h.status.cwSpindle); cwSyncStatus(); } catch(e){ console.error(e); }
    return r; }; }
{ const _ad = m2AfterDraw; m2AfterDraw = function(){
    const r = _ad.apply(this, arguments);
    try { cwNetwork(); if(typeof cwDeckStart === 'function') cwDeckStart(); } catch(e){ console.error('cwNetwork', e); }
    return r; }; }
{ const _hd = checkHeroDeaths; checkHeroDeaths = function(){ const r = _hd.apply(this, arguments); try { if(sbOn() && !PREVIEW) sbValidate(); } catch(e){} return r; }; }
{ const _te = plTeamTurnEnd; plTeamTurnEnd = function(){ const r = _te.apply(this, arguments); try { if(sbOn()){ S.sb.essence = {}; cwSyncStatus(); } } catch(e){} return r; }; }
{ const _ss = stateStr; stateStr = function(){ let t = _ss.apply(this, arguments);
    try { if(S.sb){ t += '|sb' + S.sb.done + ':' + Object.values(S.sb.edges).map(e => e.id + e.state[0] + e.res.join('.') + (e.add || 0)).join(',') + ':' + Object.keys(S.sb.essence).map(k => k + '=' + S.sb.essence[k]).join(',') + ':' + Object.keys(S.sb.manual).join(',') + ':' + Object.values(S.sb.edges).filter(e => e.burst).map(e => e.id + 'b' + e.burst).join(','); } } catch(e){} return t; }; }
/* ---------- Soul Retribution / Overflowing Grace: Heilung des Besitzers ---------- */
function cwRetriSync(h){
  const L = h.cwRt || []; const pct = L.reduce((n, r) => n + r.pct, 0);            // kein Maximum mehr (15.12.): Statuszahl = Prozent der Heilung, die als Schaden zurueckkommt
  if(L.length && !h.dead) h.status.cwRetri = pct; else delete h.status.cwRetri;
}
window.cwRetriSync = cwRetriSync;
{ const _h = heal; heal = function(t, amount){
    const a = S.actor, pre = t && t.hero ? t.hp : 0, raw = amount;
    const r = _h.apply(this, arguments);
    try {
      if(t && t.hero && a && a.hero && !PREVIEW && !a.dead){
        const got = t.hp - pre;
        if(a.status.cwGrace && t.hero){ const ex = Math.max(0, Math.round(raw) - (t.maxHp - pre)); if(ex > 0 && !t.dead) gainBlock(t, ex * a.status.cwGrace, true); }
        if(got > 0 && a.cwRt && a.cwRt.length && !window.__cwRtBusy){          // Sperre gegen Rueckkopplung (Schaden -> Heilung -> Schaden ...)
          let dmg = 0; for(const q of a.cwRt){ const d = Math.max(1, Math.floor(got * q.pct / 100)); dmg += d; }
          const e = alive()[0];
          if(dmg > 0 && e){ window.__cwRtBusy = true; try { try { cwFxThorn(t, e); } catch(x){} const pa = S.actor; dealDamage(e, dmg); S.actor = pa; if(e.hp <= 0) killEnemy(e); } finally { window.__cwRtBusy = false; } }
        }
      }
    } catch(e){ console.error('cwHeal', e); }
    return r; }; }
/* Unseverable: ueberlebt den ersten toedlichen Treffer dieser Runde mit 1 HP */
{ const _im = m2Immortal; m2Immortal = function(t){
    try { if(t && t.hero && t.hp <= 0 && t.cwSurvR === S.round && t.status.cwSurv){ t.hp = 1; t.cwSurvR = 0; delete t.status.cwSurv; if(!PREVIEW){ floatText(t, 'Unseverable!', 'heal-f'); updateUnit(t); } } } catch(e){}
    return _im.apply(this, arguments); }; }
/* ---------- Spezifische Karten-Vorschau (Karten in der Hand bekommen die Kantenanzeige) ---------- */
window.cwEdgesFor = id => sbEdgeList().filter(e => e.state === 'open' || e.state === 'primed').filter(e => e.a === id || e.b === id);
/* ---------- Historie (soulhist.js): Soulbind, Abschluss, Bruch, Soul Mend ---------- */
{ const _a = sbAdd; sbAdd = function(a, b, by, src, pct){
    const e = _a.apply(this, arguments);
    try { if(window.shOn()){ const hb = S.heroes && S.heroes[by], man = src === 'manual';
      window.shNote({tag:'cw', head:man ? 'Perfect Soulbind' : 'Soulbind', mid:': ', sep:'; ', item:`${window.shCardAt(a)} and ${window.shCardAt(b)}${man ? ` (+${pct}% Resonance)` : ''}`, who:hb ? histName(hb) : (SH.src || 'Soulbind')}); } } catch(x){}
    return e; }; }
{ const _c = cwOnComplete; cwOnComplete = function(e, h, c){
    try { if(window.shOn()){ const by = S.heroes[e.by];
      window.shNote({tag:'cw', head:'Soulbind complete', mid:': ', sep:'; ', item:`${window.shCardAt(e.a)} and ${window.shCardAt(e.b)}${e.burst > 0 ? `, burst ${e.burst} damage` : ''}${by && !by.dead ? ', +1 Soul Essence' : ''}`, who:h ? histName(h) : undefined}); } } catch(x){}
    return _c.apply(this, arguments); }; }
{ const _b = sbBreakEdge; sbBreakEdge = function(e){
    const was = e && e.state;
    const r = _b.apply(this, arguments);
    try { if(window.shOn() && e && was !== 'broken' && was !== 'done' && e.state === 'broken')
      window.shNote({tag:'cw', head:'Soulbind broken', mid:': ', sep:'; ', item:`${window.shCardAt(e.a)} and ${window.shCardAt(e.b)}`, who:S.actor ? histName(S.actor) : 'Soulbind'}); } catch(x){}
    return r; }; }
{ const _m = cwMendAct; cwMendAct = async function(a){
    const h = S.heroes[a.h], t = S.heroes[a.target], ok = !!(h && t && cwMendOk(h, t)), hp0 = t ? t.hp : 0, bl0 = t ? t.block : 0;
    const r = await _m.apply(this, arguments);
    try { if(ok && window.shOn()){ const hl = t.hp - hp0, bl = (t.block || 0) - bl0;
      S.history.push({round:S.round || 1, hero:true, who:histName(h), what:'Soul Mend', fx:[{kind:'note', n:1, text:`<span class="hsum">Soul Mend</span> on ${histName(t)}: ${hl > 0 ? '+' + hl + ' HP' : 'no healing'}${bl > 0 ? ', +' + bl + ' Block' : ''}`}]}); } } catch(x){}
    return r; }; }

/* 31.12.: nach aussen die fertige Fassung; sbAfterPlay ruft window.cwOnComplete, damit spaetere Umhuellungen (Talente VC/MCR in meta_cls.js) beim echten Ausspielen greifen */
window.cwOnComplete = window.sbOnComplete = cwOnComplete;
}
