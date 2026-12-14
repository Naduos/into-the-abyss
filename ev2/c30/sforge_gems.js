/* ===== Soulforger Spec-Gems (14.12.): Quenching (quenchgem, ab Rare) und Gilding (gildgem, ab Epic) =====
   Entwurf: /tmp/soulforger/gems.md. Kein Stufen-Zauber im Gem selbst: die Wirkung haengt sich in die Soulforger-Karten (sforge_cards.js: sfGemOps / sfGemNow / sfGemLines)
   Quenching: alle Vorbereitungen dieser Karte werden temperiert (Flag im Paket, Temper bleibt einmal je Held und Runde), ab Epic +2/+4/+6 Block (Rare/Epic/Legendary/Prismatic: 0/2/4/6) in das Paket.
   Gilding: Gifts dieser Karte kommen als T an (bei N/U/F/FU je Zahl das Maximum aus Kartenfassung und T, nie schwaecher), +2/+4/+6 Block beim Eintreffen (Epic/Legendary/Prismatic).
   Fleeting: Quenching 2/4/8 Block, Gilding 4/8. Prismatic-Deckeffekte: Quenching +2 Block je Kopie im Soulforge-Passiv, Gilding zu Kampfbeginn ein Tempered Defensive Gift je Kopie.
   Schalter: SF_GILD_UNDYING (Gilding auf Undying Forge, Nutzerentscheidung 14.12.: erlaubt). */
{
const SF_GILD_UNDYING = true;
const Q_OK = new Set(['sf_ironinstinct', 'sf_anvilguard', 'sf_anvilstrike', 'sf_seizethelull', 'sf_spikedrampart', 'sf_forgesparks', 'sf_standfirm', 'sf_bitterforesight', 'sf_calmstorm', 'sf_personalprotection', 'sf_whetstonegift', 'sf_braceforimpact', 'sf_forewarning', 'sf_drawtheirire', 'sf_lastline', 'sf_barbedpromise', 'sf_countblows', 'sf_revengeprotocol', 'sf_titansprotection', 'sf_foreseenneed', 'sf_overforge', 'sf_sentinelsvigil', 'sf_flashpoint', 'sf_longwatch', 'sf_measuredbulwark', 'sf_adaptiveprep', 'sf_againstallodds', 'sf_soulaegis', 'sf_answeringsteel', 'sf_dauntingvigil', 'sf_bulwarkofages']);
const G_OK = new Set(['sf_giftofpower', 'sf_giftofprotection', 'sf_personalprotection', 'sf_whetstonegift', 'sf_foreseenneed', 'sf_perfectbalance', 'sf_soulcontingency', 'sf_echoinganvil', 'sf_masteroftheforge']);
if(SF_GILD_UNDYING) G_OK.add('sf_undyingforge');
const qBlk = (t, fl) => fl ? Math.max(2, 4 * (t - 3)) : 2 * (t - 3);
const gBlk = (t, fl) => fl ? 4 * (t - 3) : 2 * (t - 3);
const qFx = (t, fl) => 'Temper the Preparations of each hero this card prepares for' + (fl || t >= 4 ? `\nPrepare +${qBlk(t, fl)} Block for each of them` : '');
const gFx = (t, fl) => `Tailored Gifts from this card arrive Tempered\nThe hero gains ${gBlk(t, fl)} Block when one arrives`;
GEM_TYPES.quenchgem = {name:'Quenching', spec:'soulforger', minTier:3, prism:true, color:'#ff8a3a', adj:'Quenched', fx:t => qFx(t, false)};
GEM_TYPES.gildgem = {name:'Gilding', spec:'soulforger', minTier:4, prism:true, color:'#ffd84a', adj:'Gilded', fx:t => gFx(t, false)};
try { FLEET_FX.quenchgem = t => qFx(t, true); FLEET_FX.gildgem = t => gFx(t, true); } catch(e){}
try { for(const k of ['quenchgem', 'gildgem']) if(PRISM_TYPES.indexOf(k) < 0) PRISM_TYPES.push(k); } catch(e){}
{ const L = SPEC_GEMS.soulforger = (SPEC_GEMS.soulforger || []).filter(k => k !== 'quenchgem' && k !== 'gildgem'); L.push('quenchgem', 'gildgem'); L.sort((a, b) => GEM_TYPES[a].minTier - GEM_TYPES[b].minTier); SPEC_GEM.soulforger = 'quenchgem'; }
try { PUNCH_DEAD_GEMS.quenchgem = 'Never played: Quenching does nothing'; PUNCH_DEAD_GEMS.gildgem = 'Never played: Gilding does nothing'; } catch(e){}
/* ---- Bilder: Edelstein-Motiv, Karten-Overlay, Statussymbol ---- */
const QM = `<path d="M-9.4 2.6Q-6.8 1 -4.4 2.6T.6 2.6T5.6 2.6T9.6 2.6V7.4H-9.4Z" fill="#5ac8ff"/>`
  + `<path d="M-1.6-9.6L2.6-9.6L2.2 4.4H-1.2Z" fill="#3a3448"/><path d="M-1.4 .4L2.4 .4L2.2 4.4H-1.2Z" fill="#ff8a1a"/><path d="M-1 1.4H2" stroke="#fff3b0" stroke-width=".9" fill="none"/>`
  + GIO_L('M-6.4-1.4Q-8-4 -6.4-6.2Q-4.8-8.4 -6.2-10.6', '#fff', 1.2) + GIO_L('M6.4-1.4Q8-4 6.4-6.2Q4.8-8.4 6.2-10.6', '#fff', 1.2)
  + `<path d="M-7.6 4.8Q-4 3.6 -.8 4.8" stroke="#d8f4ff" stroke-width=".8" fill="none"/>` + GIO_H('M-.8-8.6V-1.6');
const GM = `<path d="M-7.6-2.4H7.6V8.4H-7.6Z" fill="#fff6d0"/><path d="M-8.8-6.2H8.8V-2.4H-8.8Z" fill="#fffae6"/>`
  + `<path d="M-1.6-6.2H1.6V8.4H-1.6Z" fill="#e8a010"/>`
  + `<path d="M0-6.2Q-6.4-12.4 -6.6-8.2Q-6.4-6.4 0-6.2Q6.4-6.4 6.6-8.2Q6.4-12.4 0-6.2Z" fill="#ffd84a"/>`
  + `<path d="M5.4 0.4L6.2 2.4L8.2 3.2L6.2 4L5.4 6L4.6 4L2.6 3.2L4.6 2.4Z" fill="#fff" stroke-width=".6"/>` + GIO_H('M-6.6-1.4V6.6');
GEM_MOTIF_OLD.quenchgem = GIO_G(QM);
GEM_MOTIF_OLD.gildgem = GIO_G(GM);
{
  const Kc = '#1a0e18', SW = `stroke="${Kc}" stroke-width=".8" stroke-linejoin="round" stroke-linecap="round"`;
  const p = (d, f) => `<path d="${d}" fill="${f}" ${SW}/>`;
  const ln = (d, col, w = 1.4) => `<path d="${d}" fill="none" stroke="${Kc}" stroke-width="${w + 1.5}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
  const st = (x, y, r, f) => p(`M${x} ${y - r}Q${x + r * .18} ${y - r * .18} ${x + r} ${y}Q${x + r * .18} ${y + r * .18} ${x} ${y + r}Q${x - r * .18} ${y + r * .18} ${x - r} ${y}Q${x - r * .18} ${y - r * .18} ${x} ${y - r}Z`, f);
  GEMART.M.quenchgem = t => p('M.6 14.4Q4 12.8 8 14.4T15.4 14.4V18.6H.6Z', '#3a9ae8') + p('M6.6 1.4H9.4L9.2 13.6H6.8Z', '#4a4458') + p('M6.8 9.6H9.3L9.2 13.6H6.8Z', '#ff8a1a')
    + ln('M3.6 10.4Q2.2 8 3.6 6Q5 4 3.6 2', '#f0f4ff', .9) + ln('M12.4 10.4Q13.8 8 12.4 6Q11 4 12.4 2', '#f0f4ff', .9) + `<circle cx="11.6" cy="16.2" r=".7" fill="#c8f0ff"/>`;
  GEMART.M.gildgem = t => p('M2.6 8.4H13.4V17.6H2.6Z', '#ffd84a') + p('M1.6 5.6H14.4V8.4H1.6Z', '#ffe98a') + p('M6.9 5.6H9.1V17.6H6.9Z', '#c8820a')
    + p('M8 5.6Q3.4 1 3.2 4.2Q3.4 5.6 8 5.6Q12.6 5.6 12.8 4.2Q12.6 1 8 5.6Z', '#ffcf3a') + st(13.6, 1.8, 1.8, '#fffbe0') + st(2, 14.2, 1.3, '#fff3b0')
    + `<path d="M3.6 9.6V16.4" stroke="#fff" stroke-opacity=".45" stroke-width=".6"/>`;
}
const icG = b => `<g transform="translate(15 22) scale(1.45)" stroke="${GIO_O}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round">${b}</g>`;
SVG.pdQuenchIcon = GI9_SV(icG(QM) + GI9_PRISM('sfgq1', 30.4, 7.6, 5.4));
SVG.pdGildIcon = GI9_SV(icG(GM) + GI9_PRISM('sfgq2', 30.4, 7.6, 5.4));
try { ST_FIT.pdQuenchIcon = [0.94, -0.6, 0]; ST_FIT.pdGildIcon = [0.94, -0.6, 0]; } catch(e){}
/* ---- Prismatic-Deckeffekte (je Kopie, max. 3) ---- */
gm3Pd('quenchgem', 'Quenching', n => `Soulforge grants +${2 * n} Block`);
gm3Pd('gildgem', 'Gilding', n => n === 1 ? 'At the start of each fight, prepare a Tempered Defensive Tailored Gift for the hero with the highest Incoming Damage'
  : `At the start of each fight, prepare ${n} Tempered Defensive Tailored Gifts for the ${n} heroes with the highest Incoming Damage`);
STATUS.pdquenchgem.icon = 'pdQuenchIcon'; STATUS.pdgildgem.icon = 'pdGildIcon';
/* ---- Hilfen ---- */
const gemsOf = (c, k) => ((c && c.gems) || []).filter(g => g && !g.rune && g.type === k);
const sumB = (c, k, f) => gemsOf(c, k).reduce((a, g) => a + f(g.tier, !!g.fleeting), 0);
const isCnd = l => /^<span class="cnd/.test(l);
/* ---- Normale Edelsteine auf Prepare-Karten (Regel 13) ----
   Protection: Karten ohne sofortigen Block bekommen den Wert als vorbereiteten Block (stats: s.block -> s.ax.sfGb; sfGemOps/sfGemLines).
   Value (damage): +t Block auf JEDEN vorbereiteten Block-Wert (zusaetzlich zum sofortigen Wert, den die Engine erhoeht).
   Gesperrt auf Karten ohne sofortigen Block: Radius und Bulwark (kein sofortiger Block, den sie verbreiten oder halten koennten). */
const prepBlock = k => { const d = CARDS[k]; return !!(d && d.sf && !d.sf.r.basic && d.type !== 'buff' && d.sf.K.pk && /Block/.test(JSON.stringify(d.sf.r.lines))); };
const pureP = k => { const d = CARDS[k]; return !!(d && d.sf && !d.sf.r.basic && !(d.block > 0)); };
const gemSum = (c, k) => gemsOf(c, k).reduce((a, g) => a + g.tier * (g.fleeting ? FLEET_MULT : 1), 0);
{ const _st2 = stats; stats = function(c){ const s = _st2.apply(this, arguments);
    try { if(c && c.key && c.gems && c.gems.length && pureP(c.key) && s && s.block > 0){ const pg = Math.min(s.block, 2 * gemSum(c, 'protection'));      // Protection = 2 x Stufe
      if(pg > 0){ s.block -= pg; s.ax = {...(s.ax || {}), sfGb:pg}; } } } catch(e){}
    return s; }; }
/* ---- Sockelregeln ---- */
{ const _c0 = canSocket0; canSocket0 = function(c, g){
    const r = _c0.apply(this, arguments);
    if(c && g && !g.rune && c.key && CARDS[c.key] && CARDS[c.key].sf && !CARDS[c.key].sf.r.basic){
      if(CARDS[c.key].type === 'buff' && (g.type === 'damage' || g.type === 'protection') && !r) return 'No Block on this card';   // Powers haben keinen Wert
      if(g.type === 'damage' && prepBlock(c.key) && r && /^(No .* on this card|No values.*|Attacks only|Needs .*)$/.test(r) && !/tier/.test(r)) return '';
      if(r === '' && (g.type === 'radius' || g.type === 'bulwarkgem') && pureP(c.key)) return 'No immediate Block on this card';
    }
    if(r || !c || !g || g.rune || (g.type !== 'quenchgem' && g.type !== 'gildgem')) return r;
    const k = c.key;
    if(g.type === 'quenchgem'){
      if(Q_OK.has(k)) return '';
      if(k === 'sf_quench' || k === 'sf_annealing') return 'Already Tempers';
      return 'No Preparations on this card'; }
    if(G_OK.has(k)) return '';
    if(k === 'sf_masterwork') return 'Already Tempered';
    return 'No Tailored Gift on this card'; }; }
/* ---- Wirkung beim Ausspielen: Pakete ---- */
const gildP = (p, b) => { if(p.gift){ p.giftVar = sfTv(p.giftVar || 'N'); p.giftBlk = (p.giftBlk || 0) + b; } for(const t of (p.tiers || [])) if(t.pkg) gildP(t.pkg, b); };
window.sfGemOps = (ops, c, d) => {
  const qb = sumB(c, 'quenchgem', qBlk), gb = sumB(c, 'gildgem', gBlk), hq = gemsOf(c, 'quenchgem').length, hg = gemsOf(c, 'gildgem').length;
  let pg = 0, pv = 0; try { pg = (stats(c).ax || {}).sfGb || 0; } catch(e){} if(prepBlock(c.key)) pv = gemSum(c, 'damage');
  if(!hq && !hg && !pg && !pv) return ops;
  const addVal = (p, n) => { if(p.block > 0) p.block += n; for(const t of (p.tiers || [])) if(t.pkg) addVal(t.pkg, n); };
  return ops.map(op => { const p = sfClone(op.p);
    if(pv > 0) addVal(p, pv);
    if(pg > 0) p.block = (p.block || 0) + pg;
    if(hq && Q_OK.has(c.key)){ p.tempered = true; if(qb > 0) p.block = (p.block || 0) + qb; }
    if(hg && G_OK.has(c.key)) gildP(p, gb);
    return {...op, p}; });
};
/* Undying Forge: jede Runde ein getempertes Gift mit Block bei Ankunft */
window.sfGemNow = x => {
  if(x.c && x.c.key === 'sf_undyingforge' && G_OK.has('sf_undyingforge')){ const hg = gemsOf(x.c, 'gildgem').length; if(hg){ const b = sumB(x.c, 'gildgem', gBlk); x.h.sfUndG = {blk:((x.h.sfUndG && x.h.sfUndG.blk) || 0) + b}; } }
};
/* Prismatic-Quenching: +2 Block je Kopie im Soulforge-Passiv (kein In-Danger-Zusatz, kein Temper) */
window.sfGemDeckBlock = s => 2 * pdCopies(s, 'quenchgem');
/* ---- Kartentext ---- */
let CUR = null;
{ const _dp = krDescPost; krDescPost = function(c){ const o = CUR; CUR = c; try { return _dp.apply(this, arguments); } finally { CUR = o; } }; }
window.sfGemLines = (L, r, x) => {
  const c = CUR; if(!c || !c.gems || !c.gems.length) return;
  const hq = gemsOf(c, 'quenchgem').length && Q_OK.has(r.key), hg = gemsOf(c, 'gildgem').length && G_OK.has(r.key);
  const at = () => { const i = L.findIndex(isCnd); return i < 0 ? L.length : i; };
  const pv = prepBlock(r.key) ? gemSum(c, 'damage') : 0, pg = (x && x.sfGb) || 0;
  if(pv > 0) for(let i = 0; i < L.length; i++) L[i] = L[i].replace(/<b[^>]*>(\d+)<\/b>((?: more)? Block)/g, (m, n, t) => `<b class="up">${+n + pv}</b>${t}`);   // Value: jeder vorbereitete Block-Wert
  if(hg){
    const b = sumB(c, 'gildgem', gBlk), multi = ['sf_perfectbalance', 'sf_soulcontingency', 'sf_echoinganvil', 'sf_masteroftheforge', 'sf_undyingforge'].includes(r.key);
    let last = -1;
    for(let i = 0; i < L.length; i++){ if(!/Tailored Gift/.test(L[i])) continue;
      L[i] = L[i].replace(/\b(an?) (?:upgraded )?(?:Foil )?(?=(?:Offensive |Defensive )?Tailored Gift)/g, 'a <b class="up">Tempered</b> ')
        .replace(/\b(both |Prepare )(?:upgraded )?(?:Foil )?(?=Tailored Gifts)/g, '$1<b class="up">Tempered</b> ');
      if(!isCnd(L[i])) last = i; }
    if(r.key === 'sf_undyingforge'){ const i = L.findIndex(l => /Until the end of the fight/.test(l));    // Platz: eigene kurze Fassung
      if(i >= 0){ L[i] = `<b class="buffline">Until the end of the fight:</b> each round, prepare a <b class="up">Tempered</b> Tailored Gift for Soulforge's hero (Defensive if In Danger, else Offensive) with <b class="up">${b}</b> Block on arrival.`; return; } }
    if(last >= 0){ if(/:$/.test(L[last]) || r.key === 'sf_echoinganvil') last++; L.splice(Math.min(last + 1, L.length), 0, r.key === 'sf_soulcontingency' ? `Each Gift gives <b class="up">${b}</b> Block.` : `${r.key === 'sf_masteroftheforge' ? 'Each hero' : 'The hero'} gains <b class="up">${b}</b> Block when ${multi ? 'one' : 'it'} arrives.`);
      if(r.key === 'sf_soulcontingency') for(let q = 0; q < L.length; q++) L[q] = L[q].replace("of the hero's max HP", 'of max HP').replace('Offensive Tailored Gift', 'Offensive Gift'); }
  }
  { const b = (hq ? sumB(c, 'quenchgem', qBlk) : 0) + pg; let done = false;
    if(b > 0){
      for(let i = 0; i < L.length && !done; i++){ if(isCnd(L[i]) || !/^Prepare /.test(L[i])) continue; const m = /<b[^>]*>(\d+)<\/b> Block/.exec(L[i]); if(m){ L[i] = L[i].replace(m[0], `<b class="up">${+m[1] + b}</b> Block`); done = true; } }
      if(!done) L.splice(at(), 0, `Prepare <b class="up">${b}</b> Block.`);
    }
    if(hq){ const d = CARDS[r.key], who = d.sfAllTag ? 'the Preparations of ALL heroes' : d.allyTarget ? "the hero's Preparations" : 'your Preparations';
      L.splice(at(), 0, `Temper ${who}.`); } }
};
/* ---- Prismatic Gilding: Kampfbeginn, Tempered Defensive Gift je Kopie ---- */
{ const _t = m2TeamTurnStart; m2TeamTurnStart = function(){
    const r = _t.apply(this, arguments);
    try { if(S.round === 1 && !PREVIEW){
      for(const h of heroList()){ if(h.dead) continue; const n = pdCopies(h, 'gildgem'); if(!n) continue;
        const L = (typeof formationLiving === 'function' ? formationLiving() : living()).slice();
        const rk = L.map((u, i) => { const t = (typeof sfThreat === 'function' && sfThreat(u.id)) || {dmg:0}; return {u, i, d:t.dmg, q:t.dmg / Math.max(1, u.maxHp)}; }).sort((a, b) => b.d - a.d || b.q - a.q || a.i - b.i);
        if(!rk.length) continue;
        for(let i = 0; i < n; i++) sfPrepare((rk[i] || rk[0]).u.id, {gift:'def', giftVar:sfTv('N')}, {by:h.id}); } }
    } catch(e){ console.error('sforge_gems', e); }
    return r; }; }
}
