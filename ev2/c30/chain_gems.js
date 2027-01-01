/* === Chainweaver Spec-Gems (15.12.): Resonance (linkgem, ab Uncommon) und Anchor (anchorgem, ab Rare), Entwurf /tmp/chainweaver/gems.md ===
   Wird VOR chain_core.js geladen: der Gem-Bonus steckt im Kartenwert, danach skaliert Resonating genau einmal (Gem-Bonus nie zusaetzlich multipliziert).
   Resonance: +t auf jeden Schaden-, Block- und Heilwert (Einzeltreffer-Angriffe: Schaden doppelt); ab Rare: Resonating gespielt gibt 1 Soul Essence.
   Anchor: beim regulaeren Ausspielen startet eine zufaellige Soulbound-Karte (offene Kante, nicht die gespielte) in den Teamhaenden Resonating; Besitzer +0/3/5/7 Block (Rare..Prismatic).
   Prismatic-Deck (je Kopie, max. 3): Resonance +1 Soul Essence zu Rundenbeginn; Anchor spannt zu Rundenbeginn (nach Soul Network) eine zufaellige offene Kante vor.
   Schalter: CW_ANCHOR_BLOCK = Block je Stufe. Tether-Gem entfaellt (Typ nicht mehr vorhanden). */
{
const CW_ANCHOR_BLOCK = {3:0, 4:3, 5:5, 6:7};
const aBlk = (t, fl) => (CW_ANCHOR_BLOCK[t] || 0) * (fl ? FLEET_MULT : 1);
const rFx = (t, fl) => { const v = t * (fl ? FLEET_MULT : 1); return `+${v} to every Damage, Block and Heal value on the card, ×2 on single-hit Attacks${t >= 3 ? '. If this card is Resonating: gain 1 Soul Essence' : ''}`; };
const aFx = (t, fl) => `When played: a random Soulbound card in your team's hands starts Resonating${aBlk(t, fl) ? `, its owner gains ${aBlk(t, fl)} Block` : ''}`;
GEM_TYPES.linkgem = {name:'Resonance', spec:'chainweaver', minTier:2, prism:true, color:'#5ff0e0', adj:'Resonant', fx:t => rFx(t, false)};
GEM_TYPES.anchorgem = {name:'Anchor', spec:'chainweaver', minTier:3, prism:true, color:'#3aa8a0', adj:'Anchored', fx:t => aFx(t, false)};
try { FLEET_FX.linkgem = t => rFx(t, true); FLEET_FX.anchorgem = t => aFx(t, true); } catch(e){}
try { for(const k of ['linkgem', 'anchorgem']) if(PRISM_TYPES.indexOf(k) < 0) PRISM_TYPES.push(k); } catch(e){}
{ const L = SPEC_GEMS.chainweaver = ['linkgem', 'anchorgem']; SPEC_GEM.chainweaver = 'linkgem'; }
try { PUNCH_DEAD_GEMS.linkgem = 'Never played: Resonance does nothing'; PUNCH_DEAD_GEMS.anchorgem = 'Never played: Anchor does nothing'; } catch(e){}
/* ---- Bilder ---- */
const G = CW_ART.gems;
GEM_MOTIF_OLD.linkgem = G.linkgem.motif; GEM_MOTIF_OLD.anchorgem = G.anchorgem.motif;
GEMART.M.linkgem = () => G.linkgem.card; GEMART.M.anchorgem = () => G.anchorgem.card; 
try { for(const m of [GEM_MOTIF_1209, GEM_MOTIF_1209B]) if(m){ delete m.linkgem; delete m.anchorgem; } } catch(e){}
SVG.pdResIcon = G.linkgem.pdIcon; SVG.pdAnchorIcon = G.anchorgem.pdIcon;
try { ST_FIT.pdResIcon = [0.92, -0.4, -1.0]; ST_FIT.pdAnchorIcon = [0.9, -0.4, -1.6]; } catch(e){}
/* ---- Prismatic-Deckeffekte ---- */
gm3Pd('linkgem', 'Resonance', n => `At the start of each round, gain ${n} Soul Essence`);
gm3Pd('anchorgem', 'Anchor', n => n === 1 ? 'At the start of each round, after Soul Network, a random Soulbound card in your team\'s hands starts Resonating' : `At the start of each round, after Soul Network, ${n} random Soulbound cards in your team's hands start Resonating`);
STATUS.pdlinkgem.icon = 'pdResIcon'; STATUS.pdanchorgem.icon = 'pdAnchorIcon';
/* ---- Hilfen ---- */
const gemsOf = (c, k) => ((c && c.gems) || []).filter(g => g && !g.rune && g.type === k);
const rSum = c => gemsOf(c, 'linkgem').reduce((a, g) => a + g.tier * (g.fleeting ? FLEET_MULT : 1), 0);
const singleHit = (s, d) => d.type === 'attack' && s.dmg > 0 && !s.aoe && !s.random && (s.hits || 1) <= 1 && !s.hitsMax;
/* ---- Resonance: Wert (VOR Resonating, nur auf vorhandene Werte der Karte ohne Edelsteine) ---- */
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try {
      if(!c || !c.gems || !c.gems.length || !s) return s;
      const v = rSum(c); if(!v) return s;
      const b = _st.call(this, {...c, gems:[]});
      if(b.dmg > 0 && s.dmg > 0){ const k = singleHit(b, CARDS[c.key]) ? 2 : 1; s.dmg += v * k; if(s.dmgMax){ s.dmgMin += v * k; s.dmgMax += v * k; } if(s.backstab) s.backstab = s.backstab.map(x => x + v * k); }
      if(b.block > 0 && s.block > 0) s.block += v; else if(b.blockAll > 0 && s.blockAll > 0) s.blockAll += v;
      if(b.heal > 0 && s.heal > 0) s.heal += v; else if(b.healAll > 0 && s.healAll > 0) s.healAll += v;
      if(s.ax && s.ax.slv) sbSlotAdd(s, v, singleHit(b, CARDS[c.key]));   // Zweitwerte der Karte (sbslots.js)
    } catch(e){}
    return s; }; }
/* ---- Sockelregeln ---- */
const NO_VAL = new Set(['cw_pluckthread', 'cw_tightenbond', 'cw_threadtheneedle', 'cw_harmonicconvergence', 'cw_perfectunion', 'cw_gatherthreads', 'cw_sparethread', 'cw_threadsense', 'cw_tautline', 'cw_sharedpulse', 'cw_unspool']);   // Unspool: Block je Essence, Resonance hebt ihn nicht
{ const _c0 = canSocket0; canSocket0 = function(c, g){
    const r = _c0.apply(this, arguments);
    if(r || !c || !g || g.rune || (g.type !== 'linkgem' && g.type !== 'anchorgem')) return r;
    const d = CARDS[c.key]; if(!d) return r;
    if(g.type === 'linkgem'){
      if(c.key === 'cw_barbedknot') return '';                    // Abschlussschaden zaehlt als Schadenswert
      if(sbHasVal(c)) return '';   // 01.01.2027: Powers mit Block/Heilwert (Heart of the Network, Guardian Network, Steady/Living Weave) und Zweitwerte: wie Value
      if(d.type === 'buff' || NO_VAL.has(c.key)) return 'No damage, Block or healing on this card';
      let s = null; try { s = stats({...c, gems:[]}); } catch(e){}
      if(s && !(s.dmg > 0 || s.block > 0 || s.blockAll > 0 || s.heal > 0 || s.healAll > 0)) return 'No damage, Block or healing on this card';
      return ''; }
    if(c.key === 'cw_harmonicconvergence') return 'Already makes every Soulbound card Resonate';
    return ''; }; }
/* ---- Wirkung beim regulaeren Ausspielen (Anchor, Resonance-Essence) ---- */
const essTo = h => h && !h.dead && h.spec === 'chainweaver' ? h : (heroList().find(x => !x.dead && x.spec === 'chainweaver') || null);
window.cwEssTarget = essTo;
window.cwAnchorPrime = function(src, excludeId){
  const L = cwCards().filter(o => o.c.id !== excludeId && sbEdgesOf(o.c.id).some(e => e.state === 'open'));
  if(!L.length) return null;
  const o = L[Math.floor(rng() * L.length)]; cwPrimeCard(o.c.id, false); if(!PREVIEW) try { cwFxPick(src, o.c.id); } catch(e){}
  return o; };
{ const _pci = playCardInner; playCardInner = async function(h, i, target){
    const c = h.hand[i]; const r = await _pci.apply(this, arguments);
    try {
      const ctx = S.sbCtx;
      if(c && ctx && ctx.card === c.id && !PREVIEW && c.gems && c.gems.length){
        const ra = gemsOf(c, 'linkgem').filter(g => g.tier >= 3);
        if(ra.length && ctx.bonus > 0){ const o = essTo(h); if(o) cwGainEssence(o, ra.length * 1); }
        for(const g of gemsOf(c, 'anchorgem')){ const o = cwAnchorPrime(h, c.id); if(o){ const b = aBlk(g.tier, g.fleeting); if(b > 0){ const own = cwHandOf(o.c.id); if(own) gainBlock(own, b, true); } } }
      }
    } catch(e){ console.error('chain_gems', e); }
    return r; }; }
window.cwDeckStart = function(){
  if(PREVIEW) return;
  for(const h of heroList()){ if(h.dead) continue;
    const nr = pdCopies(h, 'linkgem'), na = pdCopies(h, 'anchorgem');
    if(nr){ const o = essTo(h); if(o) cwGainEssence(o, nr); }
    for(let i = 0; i < na; i++) cwAnchorPrime(h, -1); } };
/* ---- Kartentext ---- */
{ const _dp = krDescPost; krDescPost = function(c, s, d, L){
    _dp.apply(this, arguments);
    try {
      if(!c || !c.gems || !c.gems.length || !L) return;
      const at = () => { const i = L.findIndex(l => /^<span class="cnd/.test(l)); return i < 0 ? L.length : i; };
      const ra = gemsOf(c, 'linkgem').filter(g => g.tier >= 3), aa = gemsOf(c, 'anchorgem');
      if(aa.length){ const b = aa.reduce((a, g) => a + aBlk(g.tier, g.fleeting), 0), live = !!(typeof CND_CTX !== 'undefined' && CND_CTX && CND_CTX.live);
        L.splice(at(), 0, `When played: a random Soulbound card in your team's hands starts <b class="crit">Resonating</b>.${b ? ` Its owner gains <b class="up">${b}</b> Block.` : ''}`); }
      if(ra.length){ const n = ra.length; L.splice(L.length, 0, cnd(!!(s.cwRes > 0), `If this card is Resonating: gain <b class="up">${n}</b> Soul Essence.`)); }
    } catch(e){}
  }; }
}
