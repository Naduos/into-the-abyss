/* ===== Runebinder Spec-Gems (15.12.): Etching (etchgem, ab Uncommon) und Glyphwork (glyphgem, ab Rare) =====
   Entwurf: /tmp/runebinder/gems.md. Der Gem verstaerkt nur Imprints, die diese Karte selbst vergibt (rbGiveBy / rbPrime), nie Kopien, nie Echo, nie ueber 5 Aufladungen.
   Etching:   Amplification (Edge, Fortify, Mending, Shatter) +1 Aufladung (Unc), Rare +1 Wert, Epic +2, Legendary 2 Aufladungen +2 Wert (Precision ab hier +1 Aufladung), Prismatic 2 Aufladungen +3 Wert.
              Prismatic-Deck: Edge aus Runic Infusion +1 Schaden je Kopie (max 3, in rbPassiveV).
   Glyphwork: Quicken/Radius +1 (Rare), Epic zusaetzlich Flurry +1, Legendary/Prismatic Quicken/Radius +2, Flurry +1. Prismatic-Deck: Kampfbeginn Prime Quicken fuer den Besitzer (Aufladungen = Kopien, max 3).
   Abweichung vom Entwurf (im Bericht): beide Gems noFleet (kein fluechtiger Gem). */
{
const RB_ETCH_OK = new Set(['rb_whettingglyph', 'rb_crackingblow', 'rb_shieldsigil', 'rb_mendingglyph', 'rb_coiledglyph', 'rb_keensight', 'rb_deepetch', 'rb_honingstrike', 'rb_etchedbarrier', 'rb_rallyingglyph', 'rb_perfectetching', 'rb_doubledglyph', 'rb_glyphwall', 'rb_masterpiece']);
const RB_GLYPH_OK = new Set(['rb_quickeningglyph', 'rb_wideningsigil', 'rb_hurriedscript', 'rb_flurrysigil', 'rb_scatterglyph', 'rb_perfectetching', 'rb_lightenedload', 'rb_doubledglyph', 'rb_stormofglyphs', 'rb_masterpiece']);
const RB_PREC_ONLY = new Set(['rb_keensight', 'rb_perfectetching']);   // vergeben nur Precision: Etching wirkt erst ab Legendary (01.01.2027)
const RB_FLURRY_ONLY = new Set(['rb_flurrysigil', 'rb_stormofglyphs', 'rb_doubledglyph']);   // Wirkung des Glyphwork nur Flurry: erst ab Epic
const eCh = t => t >= 5 ? 2 : 1, eV = t => t >= 6 ? 3 : t >= 5 ? 2 : t >= 4 ? 2 : t >= 3 ? 1 : 0;
const gCh = (t, ty) => ty === 'flurry' ? (t >= 4 ? 1 : 0) : t >= 5 ? 2 : t >= 3 ? 1 : 0;
const gemsOfRb = (c, k) => ((c && c.gems) || []).filter(g => g && !g.rune && g.type === k);
const eFx = t => `Amplification Imprints from this card gain ${eCh(t)} charge${eCh(t) > 1 ? 's' : ''}${eV(t) ? ' and +' + eV(t) + ' value' : ''}` + (t >= 5 ? '\nPrecision from this card gains 1 charge' : '');
const gFx = t => `Quicken and Radius from this card gain ${gCh(t, 'quicken')} charge${gCh(t, 'quicken') > 1 ? 's' : ''}` + (t >= 4 ? '\nFlurry from this card gains 1 charge' : '');
GEM_TYPES.etchgem = {name:'Etching', spec:'runebinder', minTier:2, noFleet:true, prism:true, color:RBD_GEM_ART.etchgem.color, adj:'Etched', fx:eFx};
GEM_TYPES.glyphgem = {name:'Glyphwork', spec:'runebinder', minTier:3, noFleet:true, prism:true, color:RBD_GEM_ART.glyphgem.color, adj:'Glyphworked', fx:gFx};
try { for(const k of ['etchgem', 'glyphgem']) if(PRISM_TYPES.indexOf(k) < 0) PRISM_TYPES.push(k); } catch(e){}
{ const L = SPEC_GEMS.runebinder = ['etchgem', 'glyphgem']; SPEC_GEM.runebinder = 'etchgem'; }
try { PUNCH_DEAD_GEMS.etchgem = 'Never played: Etching does nothing'; PUNCH_DEAD_GEMS.glyphgem = 'Never played: Glyphwork does nothing'; } catch(e){}
/* ---- Bilder ---- */
const icG = b => `<g transform="translate(15 22) scale(1.45)" stroke="${GIO_O}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round">${b}</g>`;
GEM_MOTIF_OLD.etchgem = RBD_GEM_ART.etchgem.GEM_MOTIF_OLD; GEM_MOTIF_OLD.glyphgem = RBD_GEM_ART.glyphgem.GEM_MOTIF_OLD;
GEMART.M.etchgem = () => RBD_GEM_ART.etchgem.GEMART_M; GEMART.M.glyphgem = () => RBD_GEM_ART.glyphgem.GEMART_M;
SVG.pdEtchIcon = GI9_SV(icG(RBD_GEM_ART.etchgem.motif_inner) + GI9_PRISM('rbg1', 30.4, 7.6, 5.4));
SVG.pdGlyphIcon = GI9_SV(icG(RBD_GEM_ART.glyphgem.motif_inner) + GI9_PRISM('rbg2', 30.4, 7.6, 5.4));
try { ST_FIT.pdEtchIcon = [0.94, -0.6, 0]; ST_FIT.pdGlyphIcon = [0.94, -0.6, 0]; } catch(e){}
gm3Pd('etchgem', 'Etching', n => `Edge from Runic Infusion deals +${n} damage`);
gm3Pd('glyphgem', 'Glyphwork', n => `At the start of each fight, Prime Quicken with ${n} charge${n > 1 ? 's' : ''} for yourself`);
STATUS.pdetchgem.icon = 'pdEtchIcon'; STATUS.pdglyphgem.icon = 'pdGlyphIcon';
/* ---- Wirkung: Bonus fuer eine Vergabe dieser Karte ---- */
window.rbGemB = (c, t) => {
  if(!c || !c.gems || !c.gems.length || !RBI[t] || t === 'echo') return null;
  let ch = 0, v = 0;
  if(RB_ETCH_OK.has(c.key)) for(const g of gemsOfRb(c, 'etchgem')){
    if(RBI[t].slot === 'amp' && t !== 'precision'){ ch += eCh(g.tier); if(RB_NUM.has(t)) v += eV(g.tier); }
    else if(t === 'precision' && g.tier >= 5) ch += 1; }
  if(RB_GLYPH_OK.has(c.key)) for(const g of gemsOfRb(c, 'glyphgem')) ch += gCh(g.tier, t) * ((t === 'quicken' || t === 'radius' || t === 'flurry') ? 1 : 0);
  return ch || v ? {ch, v} : null;
};
/* ---- Sockelregeln (Regel 13: kein Gem ohne Wirkung) ---- */
{ const _c0 = canSocket0; canSocket0 = function(c, g){
    const r = _c0.apply(this, arguments);
    if(r || !c || !g || g.rune || (g.type !== 'etchgem' && g.type !== 'glyphgem')) return r;
    const k = c.key;
    if(g.type === 'etchgem'){ if(RB_PREC_ONLY.has(k) && (g.tier || 0) < 5) return 'Precision needs Legendary Etching'; if(RB_ETCH_OK.has(k)) return ''; if(k === 'rb_echoinscription' || k === 'rb_eternalinscription') return 'Cannot be strengthened'; if(['rb_mirrorglyph', 'rb_shiftsigil', 'rb_rewrite', 'rb_retrace', 'rb_runicrenewal', 'rb_gatheredglyphs'].includes(k)) return 'Copies or moves Imprints'; return 'No Imprint on this card'; }
    if(RB_GLYPH_OK.has(k)){ if(RB_FLURRY_ONLY.has(k) && (g.tier || 0) < 4) return 'Flurry needs Epic Glyphwork'; return ''; }
    if(k === 'rb_echoinscription') return 'Cannot be strengthened';
    return 'No Modification on this card'; }; }
/* ---- Kartentext ---- */
window.rbGemLines = (L, r, x) => {
  const c = RB_CUR; if(!c || !c.gems || !c.gems.length) return;
  const at = () => { const i = L.findIndex(l => /^<span class="cnd/.test(l)); return i < 0 ? L.length : i; }, add = [];
  if(RB_ETCH_OK.has(r.key)) for(const g of gemsOfRb(c, 'etchgem')){ const pr = RB_PREC_ONLY.has(r.key); if(!pr) add.push(`Amplification Imprints from this card gain <b class="up">${eCh(g.tier)}</b> charge${eCh(g.tier) > 1 ? 's' : ''}${eV(g.tier) ? ` and <b class="up">+${eV(g.tier)}</b> value` : ''}.`); if(pr && g.tier >= 5) add.push('Precision from this card gains <b class="up">1</b> charge.'); }
  if(RB_GLYPH_OK.has(r.key)) for(const g of gemsOfRb(c, 'glyphgem')){ const q = gCh(g.tier, 'quicken'); const fl = g.tier >= 4;
    if(!RB_FLURRY_ONLY.has(r.key) && q) add.push(`Quicken and Radius from this card gain <b class="up">${q}</b> charge${q > 1 ? 's' : ''}.`);
    if(fl && ['rb_flurrysigil', 'rb_stormofglyphs', 'rb_doubledglyph', 'rb_masterpiece', 'rb_perfectetching'].includes(r.key)) add.push('Flurry from this card gains <b class="up">1</b> charge.'); }
  if(add.length) L.splice(at(), 0, ...add);
};
/* ---- Prismatic: Glyphwork zu Kampfbeginn ---- */
{ const _fs = krFightStart; krFightStart = function(h){ const r = _fs.apply(this, arguments);
    try { const n = pdCopies(h, 'glyphgem'); if(n && !h.dead && typeof rbPrime === 'function') rbPrime(h, 'quicken', {ch:Math.min(3, n), by:h.id}); } catch(e){ console.error('rune_gems', e); }
    return r; }; }
}
