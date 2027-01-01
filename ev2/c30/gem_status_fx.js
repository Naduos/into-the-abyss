/* ===== Status-Gems 11.12.: Katalog + stats()-Huelle (Teil 1, wird VOR gem_bp.js geladen) =====
   Reihenfolge (Koordination 11.12.): Flat-Gems (Value usw., value.js frueh) -> diese Status-%-Gems -> Blood Pact / Opener / Gamble (laden danach, wirken auf das Ergebnis).
   Hilfen gm3* (gem_bp.js) werden erst beim Aufruf gebraucht, nicht beim Laden. Typen, canSocket, Deckeffekte: gem_status.js. */
const GM4_TIERS = {bolstergem:{1:15, 2:25, 3:40, 4:55, 5:75, 6:100}, malicegem:{1:15, 2:25, 3:40, 4:55, 5:75, 6:100}, resonancegem:{2:15, 3:25, 4:40, 5:60, 6:90}};
/* 20.12.: Kopien stapeln spuerbar. gm4Pc traegt je Stein eine Markierung 0.001 (Summen zaehlen so die Kopien mit); gm4Up gibt mindestens +1 je Kopie (sonst bleibt der zweite Stein bei kleinen Zahlen wirkungslos). */
const gm4Pc = g => { const b = (GM4_TIERS[g.type] || {})[g.tier] || 0; return (g.fleeting ? Math.min(100, b * FLEET_MULT) : b) + 0.001; };
const gm4Up = (v, pct) => { const ip = Math.floor(pct + 1e-6), n = Math.max(1, Math.round((pct - ip) * 1000)); return v + Math.max(n, Math.ceil(v * ip / 100 - 1e-9)); };
const GM4_NAMES = {bolstergem:'Bolster', malicegem:'Malice', resonancegem:'Equilibrium'};

/* Katalog: welche Felder von stats() sind Status-Stapel? (per Textprobe ueberprueft: Zahl im Kartentext aendert sich mit dem Feld) */
const GM4_B = {   // Buffs auf Helden
  top:['guard', 'power', 'thorns', 'thornsAll', 'momentum', 'flameArmor', 'frostArmor', 'staticArmor'],
  ax:['cov', 'covAll', 'covSelf', 'sg', 'sgAll', 'fdCov', 'fdSg', 'glCov', 'piM', 'sgPower', 'sgPowerAll', 'sgPowerOther', 'sgHPower', 'sgGuardSelf', 'sgHGuard', 'sgHGuardAll', 'bearGuard', 'rfPortal', 'rfPortalAll', 'rfFewest'],
  kx:['selfThorns'], buff:true};
const GM4_D = {   // Debuffs und DoTs auf Gegnern
  top:['weak', 'weakAll', 'vuln', 'vulnAll', 'poison', 'poisonAll', 'burn', 'burnAll', 'ice', 'iceAll', 'mark', 'markAll', 'dream', 'dreamAll', 'owed', 'owedAll', 'd7Vuln', 'd7HitVuln', 'delayVuln', 'delayDream'],
  ax:['afterMark', 'armBurn', 'armIce', 'comboVuln', 'dbInf', 'hitVuln', 'lowMark', 'sc', 'sgMark', 'sgMarkAll', 'sgVuln', 'sgDVuln', 'sgDWeak', 'sgWeakAll', 'sgBeef', 'sgCallOut', 'spRandP', 'spiderAll', 'spiderHitP', 'spiderP', 'pPoison', 'neuroP', 'swRod', 'swBr', 'sfBr', 'sfHb', 'sfN', 'thVuln', 'catP', 'dmzSBp', 'spread'],
  kx:['bleed', 'lo50Bleed', 'lo50WeakAll']};
try { gmvShareGm4(GM4_B, GM4_D); } catch(e){ console.error(e); }   // 11.12.: gemeinsamer Katalog mit gem_vals.js (Ressourcen und Selbst-Debuffs inklusive)
const GM4_LV_CAP = {sleepingeyes:2, unbreak:2, guardAvatar:2, unbChamp:2, kingArena:2, empire:4, heartVenom:4};   // Stufen-Buffs: Text/Wirkung aendert sich nur bis zu dieser Stufe
const GM4_BUFF_NO = new Set(['c3apex', 'celFort', 'colChamp', 'sgLegends', 'sgShowGo', 'acChoir', 'acMouths', 'avatarWild', 'communion', 'dbEndless', 'dmthief', 'dwLDreamer', 'enduring', 'eternalFlame', 'forbidden', 'heartabyss', 'koDown', 'koSplash', 'koTricked', 'moc', 'raBulwark', 'raCorridor', 'raKeystone', 'retInc', 'sgCurtain', 'sgForte', 'sgGoat', 'sgMagnum', 'sgPlatinum', 'sgPoly', 'swEndless', 'swPerfect', 'unbound']);   // Power-Buffs, deren Zahl nichts staerker macht (Schalter)

/* Feld-Abbildung: fn auf jeden Status-Stapel der Karte; true, wenn es etwas gab */
function gm4Map(s, F, fn){
  let any = false;
  for(const f of F.top) if(typeof s[f] === 'number' && s[f] > 0){ s[f] = fn(s[f]); any = true; }
  for(const [o, L] of [['ax', F.ax], ['kx', F.kx]]){
    if(!s[o]) continue; let c = null;
    for(const f of L) if(typeof s[o][f] === 'number' && s[o][f] > 0){ c = c || {...s[o]}; c[f] = fn(c[f]); }
    if(F === GM4_D && L === F.ax && s.wrathConv && typeof s[o].hot === 'number' && s[o].hot > 0){ c = c || {...s[o]}; c.hot = fn(c.hot); }   // Wrath: Radiant Burn
    if(c){ s[o] = c; any = true; } }
  if(F.buff && s.buff && s.buff.n > 0 && !GM4_BUFF_NO.has(s.buff.key)){ const n0 = s.buff.n, n1 = Math.min(fn(n0), GM4_LV_CAP[s.buff.key] || 1e9); if(n1 > n0){ s.buff = {...s.buff, n:n1}; any = true; } }
  return any;
}
const gm4Has = (s, F) => !!s && gm4Map({...s}, F, v => v + 1);
function gm4HasC(c){ try { const s0 = stats({...c, gems:[]}); return {b:gm4Has(s0, GM4_B), d:gm4Has(s0, GM4_D)}; } catch(e){ return {b:false, d:false}; } }

/* 26.12. (Nutzer): Bolster/Equilibrium auch auf Boni fuer kommende Karten/Angriffe (fest oder in %) und auf Lifesteal der Karte.
   Nie Kosten, Karten-/Trefferzahl, Schwellen, Chancen, eigener Schaden/Block/Heilung. Felder global nach Name, Karten mit mehrdeutigen Namen in GM4_NEXT_KEY. */
const GM4_NEXT = ['kx.nextDmg', 'kx.nextPct', 'kx.lo50Next', 'kx.turnDmg', 'kx.feastPer', 'kx.adaptDmg', 'kx.ls', 'kx.lo25Ls', 'kx.nextLs', 'kx.dmRehab',
  'ax.contract', 'ax.investDmg', 'ax.sfG', 'ax.sfGg', 'ax.sfB', 'ax.sfBi', 'ax.sentDmg', 'ax.sentCrit', 'ax.window', 'ax.hunt', 'ax.catP',
  'ax.focus', 'ax.atkPct', 'ax.lnMin', 'ax.lnMax', 'ax.lnPct', 'ax.icNext', 'ax.prism', 'ax.resF', 'ax.resI', 'ax.armIce', 'ax.armBurn', 'ax.armShMin', 'ax.armShMax',
  'ax.fullPow', 'ax.promise', 'ax.hotPow', 'ax.hymn', 'ax.infuse', 'ax.rebirth', 'ax.sfTakeN', 'ax.swSuper', 'ax.swAF', 'top.frenzyAll', 'top.devour'];
const GM4_NEXT_KEY = {sf_gift_bb_off:['ax.sfLo'], c3_overflow:['ax.c3p'], c3_daydream:['ax.c3n'],
  bunstoppable:['ax.pw_unstop_dmg'], endlessfury:['ax.pw_endlessfury_dmg'], gcolosseum:['ax.pw_colChamp_dmg'], gking:['ax.pw_kingArena_dmg'], gmaster:['ax.pw_moc_dmg'],
  unbound:['ax.pw_unbound_lo50', 'ax.pw_unbound_lo25'], lastdrop:['ax.pw_lastDrop_ls'], selfmutation:['ax.pw_toxmut_dmg']};
const GM4_NEXT_MAX100 = new Set(['ls', 'lo25Ls', 'nextLs', 'pw_lastDrop_ls', 'c3p', 'pw_unbound_lo50', 'pw_unbound_lo25']);   // Anteile; Unbound kappt auch die Wirkung bei 100
const gm4NextL = c => GM4_NEXT_KEY[c.key] ? GM4_NEXT.concat(GM4_NEXT_KEY[c.key]) : GM4_NEXT;
const gm4Get = (s, p) => { const [o, f] = p.split('.'); const v = o === 'top' ? s[f] : s[o] && s[o][f]; return typeof v === 'number' && v > 0 ? v : 0; };
const gm4Set = (s, p, n) => { const [o, f] = p.split('.'); if(o === 'top') s[f] = n; else s[o] = {...s[o], [f]:n}; };
const gm4InD = (key, p) => { const [o, f] = p.split('.'); return (o === 'top' ? GM4_D.top : GM4_D[o] || []).includes(f) || !!(typeof GM4_X !== 'undefined' && GM4_X[key] && (GM4_X[key].d || []).includes(p)); };
/* Astral Benediction: Heil-% bleibt, nur der Angriffsbonus bei vollem Leben (5, ab 10 % Heilung 8) waechst; der Aufschlag steht in ax.benedX */
const gm4Bened = s => (s && s.ax && s.ax.bened > 0 ? (s.ax.bened > 5 ? 8 : 5) : 0);
function gm4HasNext(c){ try { const s0 = stats({...c, gems:[]}); return gm4NextL(c).some(p => { const v = gm4Get(s0, p); return v > 0 && !(v >= 100 && GM4_NEXT_MAX100.has(p.split('.')[1])); }) || (c.key === 'astralbened' && gm4Bened(s0) > 0); } catch(e){ return false; } }

const gm4Now = () => (S.fight || 0) * 1000 + (S.round || 0);
function gm4First(c, h, k){   // erste Karte dieser Art in diesem Zug (Vorschau und beim Ausspielen)
  if(!h || !c || !gm3InFight()) return false;
  if(h['_gm4' + k] === c.id) return true;
  return S.phase === 'hero' && h['gm4U' + k] !== gm4Now() && (h.hand || []).some(x => x.id === c.id);
}

/* Wirkung in stats() */
{ const _st = stats; stats = function(c){ let s = _st.apply(this, arguments);
    try { if(c && s && !c.rune){
      let pb = 0, pd = 0, pm = 0;
      for(const g of (c.gems || [])){ if(!g || g.rune || !GM4_NAMES[g.type]) continue; const p = gm4Pc(g); if(g.type !== 'malicegem') pb += p; if(g.type !== 'bolstergem') pd += p; if(g.type === 'malicegem') pm += p; }
      const anyDeck = !c._gmRef && gm3InFight() && S.heroes && Object.values(S.heroes).some(x => x.status && (x.status.pdbolstergem || x.status.pdmalicegem || x.status.pdresonancegem));
      let nb = 0, nd = 0;
      if(anyDeck){ const h = gm3Hero(c);
        if(h){ const rs = gm3Deck(h, 'resonancegem');
          if(gm4First(c, h, 'b')) nb = gm3Deck(h, 'bolstergem') + rs;
          if(gm4First(c, h, 'd')) nd = gm3Deck(h, 'malicegem') + rs; } }
      if(pb || pd || nb || nd){
        s = gm3Raw(s, s => {
          const L = pb ? gm4NextL(c) : [], v0 = L.map(p => gm4Get(s, p));   // Werte vor allen Status-Gems
          if(pb) gm4Map(s, GM4_B, v => gm4Up(v, pb));
          if(pd) gm4Map(s, GM4_D, v => gm4Up(v, pd));
          if(nb) gm4Map(s, GM4_B, v => v + nb);
          if(nd) gm4Map(s, GM4_D, v => v + nd);
          L.forEach((p, i) => { const v = v0[i]; if(!v) return; const inD = gm4InD(c.key, p);   // Felder, die auch Debuffs sind: Malice-Prozente zaehlen mit, einmal gerundet
            let n = gm4Up(v, pb + (inD ? pm : 0)) + (inD ? nd : 0);
            if(GM4_NEXT_MAX100.has(p.split('.')[1])) n = Math.max(v, Math.min(100, n));
            gm4Set(s, p, n); });
          if(pb && c.key === 'astralbened'){ const b = gm4Bened(s); if(b) s.ax = {...s.ax, benedX:gm4Up(b, pb) - b}; } });
      } } } catch(e){ console.error(e); }
    return s; }; }


/* Astral Benediction mit Bolster/Equilibrium: Aufschlag am Helden merken (auch Radius-Kopie) und beim Erreichen des vollen Lebens mitgeben */
{ const _pc = playCardInner; playCardInner = async function(h, i){
    const c = h && h.hand ? h.hand[i] : null; let x = 0, L = null;
    try { if(c && c.key === 'astralbened' && !PREVIEW){ x = (stats(c).ax || {}).benedX || 0; L = heroList().map(u => [u, u.status.bened || 0]); } } catch(e){}
    const r = await _pc.apply(this, arguments);
    try { for(const [u, b0] of L || []) if((u.status.bened || 0) > b0) u.benedX = (b0 ? u.benedX || 0 : 0) + x; } catch(e){}
    return r; }; }
{ const _fc = m2FullCheck; m2FullCheck = function(t){ const was = t.m2full; const r = _fc.apply(this, arguments);
    try { if(!was && t.m2full && t.status.bened && t.benedX) applyStatus(t, 'empower', t.benedX); } catch(e){}
    return r; }; }
{ const _tx = CARDS.astralbened && CARDS.astralbened.txt; if(_tx) CARDS.astralbened.txt = function(s, x){ const L = _tx.apply(this, arguments);
    return x && x.benedX ? L.map(l => l.replace(/next attack <b>\+(\d+)<\/b>/, (m, n) => `next attack <b class="up">+${+n + x.benedX}</b>`)) : L; }; }
{ const _ss = stateStr; stateStr = function(){ let t = _ss.apply(this, arguments); try { for(const h of heroList()) if(h.status.bened && h.benedX) t += `|bx${h.benedX}`; } catch(e){} return t; }; }
