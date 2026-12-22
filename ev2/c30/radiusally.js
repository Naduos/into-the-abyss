/* 13.12. (Nutzer): Radius auf Einzelziel-Verbuendeten-Karten (Heilung, Schadensreduktion, Buffs). Vorher: Small Note+ (Singer, Heilung ueber ax.sgHeal) liess sich nicht sockeln.
   Heilung: weitere Helden mit den wenigsten HP heilen dasselbe (wie bei normalen Heilkarten). Schadensreduktion (Vow of Protection, Divine Shield): weitere Helden (meiste eingehende Treffer zuerst) bekommen sie auch.
   Karten mit Status auf dem Ziel (Shout-Out, Cover, Hired Help, Overflow): radiusSpread kopiert den Status schon, sie waren nur ueber C3_RADIUS_NONE gesperrt.
   Nicht freigegeben (Radius kann dort nichts verteilen): Spotlight/Sonata/Duett, Guardian Oath (Bund mit EINEM Verbuendeten). Regel 13 bleibt.
   13.12. (Nutzer, 2. Runde): Cleanse, Heal over Time, Harvest of Dawn und Astral Infusion sind ebenfalls freigegeben (RAD_CLEAN / RAD_HOT / RAD_MISC, Spreizung in radXPost, Text in cardDesc).
   Cleanse: gleiche Entfernung bei weiteren Helden; hat die Karte Heilung/Block, gelten dieselben Ziele wie dort (wenigste HP bzw. am meisten bedroht), sonst Helden mit den meisten Debuffs zuerst, dann radiusHeroes (meiste eingehende Treffer, dann wenigste HP).
   Heal over Time: dieselben m2hot/m2later-Eintraege (Staerke, Dauer, Zusatz) auf weitere Helden mit den wenigsten HP. Harvest: weitere Helden mit Heal over Time. Infusion: weitere Helden mit den wenigsten HP.
   Celestial im Wrath (Regel 10a): Cleanse = Buffs entfernen, HoT = Radiant Burn, Harvest = Radiant Burn sofort; Radius wirkt auf die Nachbar-Gegner des Ziels (wie bei Angriffen). */
const RAD_ALLY_HEAL = new Set(['sghum', 'sggracenote', 'sgsmallnote']);
const RAD_ALLY_DR = new Set(['vowprotect', 'pdivineshield']);
const RAD_ALLY_BUFF = new Set(['sgshoutout', 'de_overwatch', 'de_guardian', 'sfg_hired', 'c3_overflow']);
const RAD_CLEAN = new Set(['mysticprot', 'cleansespores', 'purifyroots', 'bloomrenew', 'astralremedy', 'cleansingray', 'dawnembrace', 'astralpurif', 'lightabsol', 'holyrecovery', 'sgcleansing', 'sglullaby']);
const RAD_HOT = new Set(['starlit', 'eternalradiance', 'celoverg', 'thousandyears', 'c3_slowsunrise', 'c3_fawnbless']);
const RAD_MISC = new Set(['harvestdawn', 'astralinfusion']);
const RAD_CEL3 = new Set(['hymndawn', 'constellation', 'astralbened']);           // 13.12.: Hymn / Constellation / Benediction: gleicher Effekt auf weitere Helden (wenigste HP) bzw. im Wrath auf Nachbar-Gegner
const RAD_X = new Set([...RAD_CLEAN, ...RAD_HOT, ...RAD_MISC, ...RAD_CEL3]);
try { for(const k of ['hymn', 'bened', 'constel']) RADIUS_NO_KEYS.add(k); } catch(e){}      // nicht mehr ueber den allgemeinen Status-Spread (der nimmt meistbedrohte Helden)
const RAD_ALLY_ALL = new Set([...RAD_ALLY_HEAL, ...RAD_ALLY_DR, ...RAD_ALLY_BUFF, ...RAD_X]);
for(const k of RAD_ALLY_ALL){ try { RADIUS_OK.add(k); C3_RADIUS_NONE.delete(k); } catch(e){} }
{ const _cs = canSocket; canSocket = function(c, g){ const r = _cs.apply(this, arguments);       // Sperrliste C3_RADIUS_NONE wird teils erst spaeter gefuellt (Archer-Karten): hier endgueltig freigeben
    if(r && c && g && !g.rune && g.type === 'radius' && RAD_ALLY_ALL.has(c.key) && /^(Nothing to spread|No effect on this card|This buff only works for you|Class-specific buff)$/.test(r)) return '';
    return r; }; }
let RAD_LAST = null;
{ const _rse = radiusSpreadEnemy; radiusSpreadEnemy = function(h, s, snap){ if(s && s.wrathConv && s.ax && (s.ax.hymn || s.ax.constel || s.ax.benedWrath)) return Promise.resolve(); return _rse.apply(this, arguments); }; }   // Hymn/Constellation/Benediction im Wrath: radXPost macht das je Nachbar-Gegner selbst (sonst doppelt)
/* ---- Cleanse / Heal over Time / Harvest / Infusion auf weitere Helden (bzw. im Wrath auf Nachbar-Gegner) ---- */
const radDebs = u => { try { return M2_DEBUFF_KEYS.filter(k => (u.status[k] || 0) > 0).length; } catch(e){ return 0; } };
const radHotN = u => (u.m2hot || []).length;
function radXPre(h, c, target){
  const d = CARDS[c.key], s = stats(c), n = s.extra || 0, x = s.ax || {};
  if(!(n > 0) || !c.gems || !c.gems.some(g => g.type === 'radius' && !g.rune)) return null;
  const wrath = !!(s.wrathConv && target && !target.hero && !target.dead);
  const P = {c, s, x, n, wrath, tp:(h.turnPlayed && h.turnPlayed[c.id]) || 0};
  if(wrath){ const t = target; P.t = t; P.tn = (t.m2dot || []).length; P.L = withNeighbors(t, n).filter(e => e !== t && !e.dead); return P; }
  const u = (target && target.hero && !target.dead && heroTargetable(d, c)) ? target : h; P.u = u; P.k0 = [u.status.hymn || 0, u.status.bened || 0, u.status.constel || 0]; P.hn = radHotN(u); P.ln = (u.m2later || []).length;
  const others = living().filter(q => q !== u), ratio = q => q.hp / q.maxHp;
  const low = others.slice().sort((a, b) => ratio(a) - ratio(b));
  if(c.key === 'harvestdawn') P.L = others.filter(q => radHotN(q) > 0).sort((a, b) => radHotN(b) - radHotN(a) || ratio(a) - ratio(b)).slice(0, n);
  else if(RAD_CEL3.has(c.key) || s.heal > 0 || RAD_HOT.has(c.key) || c.key === 'astralinfusion') P.L = low.slice(0, n);                         // wie die Heilung: wenigste HP
  else if(s.block > 0) P.L = radiusHeroes(u, n);                                                                            // wie der Block: meiste eingehende Treffer
  else { const base = radiusHeroes(u, n + others.length);                                                                    // reines Cleanse: meiste Debuffs zuerst, dann radiusHeroes
    P.L = base.slice().sort((a, b) => radDebs(b) - radDebs(a) || base.indexOf(a) - base.indexOf(b)).slice(0, n); }
  return P;
}
async function radXPost(h, P){
  if(!P || h.dead || ((h.turnPlayed && h.turnPlayed[P.c.id]) || 0) <= P.tp) return;
  const {s, x, c} = P, k = s.kx || {}, L = P.L.filter(e => !e.dead); if(!L.length) return;
  if(P.wrath){
    if(RAD_CEL3.has(c.key)){ await radCel3Wrath(h, P, L); return; }
    const t = P.t, strip = x.cleanseAllT ? 99 : (x.cleanse || 0), dots = (t.m2dot || []).slice(P.tn).map(q => ({...q}));
    if(!(strip > 0 || dots.length || c.key === 'harvestdawn')) return;
    await sleep(120);
    for(const e of L){ if(e.dead) continue;
      if(strip > 0) celStrip(e, strip);
      if(dots.length){ e.m2dot = (e.m2dot || []).concat(dots.map(q => ({...q}))); m2DotStatus(e); if(!PREVIEW) floatText(e, 'Radiant Burn', 'crit-f'); }
      if(c.key === 'harvestdawn' && (e.m2dot || []).length) await hvRun(h, s, x, e, e); }
    return; }
  if(RAD_CEL3.has(c.key)){ await sleep(120); const u = P.u, d0 = [(u.status.hymn || 0) - P.k0[0], (u.status.bened || 0) - P.k0[1], (u.status.constel || 0) - P.k0[2]];
    for(const e of L){ if(e.dead) continue;
      if(d0[0] > 0) applyStatus(e, 'hymn', d0[0]);
      if(d0[1] > 0){ if(!e.status.bened) e.m2bt = 0; e.status.bened = (e.status.bened || 0) + d0[1]; updateUnit(e); }
      if(d0[2] > 0 && x.constel){ const had = e.m2constel > 0; e.m2constel = had ? Math.min(e.m2constel, x.constel) : x.constel; if(!had) e.m2cbase = e.m2tick || 0; e.status.constel = (e.status.constel || 0) + d0[2]; updateUnit(e); } }
    return; }
  const u = P.u, hots = (u.m2hot || []).slice(P.hn).map(q => ({...q})), laters = (u.m2later || []).slice(P.ln).map(q => ({...q}));
  const deer = x.deerCl && h.m2 && h.m2.spirit === 'deer', cl = (x.cleanse || 0) > 0, all = !!x.cleanseAllT || deer;
  if(!(cl || all || k.cleanseTgt || x.sgCleanse || x.sgMelCleanse || hots.length || laters.length || x.infuse || c.key === 'harvestdawn')) return;
  await sleep(120);
  for(const e of L){ if(e.dead) continue;
    if(all) m2CleanseAll(e); else if(cl) m2Cleanse(e, x.cleanse);
    if(k.cleanseTgt) for(let i = 0; i < k.cleanseTgt; i++){ const ks = HERO_DEBUFF_KEYS.concat(['bleed']).filter(q => (e.status[q] || 0) > 0); if(!ks.length) break; const q = ks[Math.floor(rng() * ks.length)]; e.status[q]--; if(!e.status[q]) delete e.status[q]; updateUnit(e); }
    if(x.sgCleanse) sgCleanse(e, x.sgCleanse);
    if(x.sgMelCleanse){ const lv = sgMelLv(h, 'melancholy'); if(lv) sgCleanse(e, lv); }
    if(hots.length){ e.m2hot = (e.m2hot || []).concat(hots.map(q => ({...q}))); m2HotStatus(e); }
    if(laters.length){ e.m2later = (e.m2later || []).concat(laters.map(q => ({...q}))); if(!PREVIEW) updateUnit(e); }
    if(x.infuse){ e.m2inf = (e.m2inf || 0) + x.infuse; if(!PREVIEW) updateUnit(e); }
    if(c.key === 'harvestdawn') await hvRun(h, s, x, e, e); }
}
{ const _pci = playCardInner; playCardInner = async function(h, i, target){
    let P = null; try { const c = h && h.hand ? h.hand[i] : null; if(c && RAD_X.has(c.key)) P = radXPre(h, c, target); } catch(e){ P = null; }
    const r = await _pci.apply(this, arguments);
    try { await radXPost(h, P); } catch(e){ console.error('radius clean/hot', e); }
    return r; }; }
{ const _sho = sgHealOut; sgHealOut = function(h, t, n, multi){ const r = _sho.apply(this, arguments); if(!multi && h && t) RAD_LAST = {h, t, n}; return r; }; }
{ const _rs = radiusSpread; radiusSpread = async function(h, s, snap){
    const r = await _rs.apply(this, arguments);
    try {
      const k = snap && snap.key, n = (s && s.extra) || 0; if(!k || !(n > 0) || h.dead) return r;
      if(RAD_ALLY_HEAL.has(k) && RAD_LAST && RAD_LAST.h === h && RAD_LAST.t === snap.u && RAD_LAST.n > 0){
        const amt = RAD_LAST.n; RAD_LAST = null;
        const L = living().filter(x => x !== snap.u).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp).slice(0, n);
        if(L.length){ await sleep(120); for(const x of L){ if(!x.dead) sgHealOut(h, x, amt, true); } }
      }
      if(RAD_ALLY_DR.has(k)){
        const u = snap.u, p = u && u.m2dr && u.m2dr.until >= (S.round || 1) ? u.m2dr.pct : 0;
        if(p > 0){ await sleep(120); for(const x of radiusHeroes(u, n)){ if(!x.dead) plDr(x, p); } }
      }
    } catch(e){ console.error('radius ally', e); }
    return r; }; }
async function radCel3Wrath(h, P, L){            // dieselben Wrath-Effekte wie am Ziel (celcurse.js m2Post), je Nachbar-Gegner einzeln ausgewertet (Hymn: hat er Radiant Burn?)
  const {s, x, c} = P; await sleep(120);
  for(const e of L){ if(e.dead) continue;
    if(c.key === 'hymndawn'){ if((e.m2dot || []).length) celDebuff(e, 'celDirge', celWrathMul(h, x.hymn)); else { dealDamage(e, celWrathMul(h, x.hymn)); if(e.hp <= 0) killEnemy(e); } }
    else if(c.key === 'constellation'){ const had = e.m2wconst > 0; e.m2wconst = had ? Math.min(e.m2wconst, x.constel) : x.constel; if(!had) e.m2wcbase = e.m2wtick || 0; celDebuff(e, 'celDarkConst', celWrathMul(h, x.constelV || 12)); }
    else if(c.key === 'astralbened' && x.benedWrath){ const q = e.m2bb = e.m2bb || {pct:0, ticks:0, by:h.id}; q.pct += x.bened; q.by = h.id; e.status.benedBurn = celBBNow(q);
      if(!PREVIEW){ floatText(e, 'Benediction Burn', 'crit-f'); try { gxDebuff(e, 'benedBurn'); } catch(er){} } updateUnit(e); } }
}
/* Text der Karten mit Cleanse / Heal over Time / Harvest / Infusion: alle Radius-Zeilen der Basis raus, genau eine passende Zeile */
function radXDesc(c, h){
  const s = stats(c), n = s.extra || 0, x = s.ax || {}, k = c.key, es = n > 1 ? 'es' : '', mh = `${n} more hero${es}`;
  const B = /<b class="up">(?:Also heals \d+ more heroe?s?<\/b> \(lowest HP\)\.|\d+ more heroe?s? also gets? this\.<\/b>|\d+ more heroe?s? also gets? its <span class="kwy">Block<\/span> and buffs\.<\/b>|\d+ more heroe?s? also gains? the <span class="kwy">Block<\/span><\/b> \(most threatened\)\.|Its debuffs also hit \d+ nearby enem(?:y|ies)\.<\/b>)/g;
  h = h.replace(B, '\u0001').replace(/ ?\u0001/g, '\u0001');
  if(n <= 0) return h.replace(/\u0001/g, '').replace(/  +/g, ' ');
  const hot = RAD_HOT.has(k), cleans = RAD_CLEAN.has(k), heal = s.heal > 0, blk = s.block > 0, tgt = /<span class="tgt">/;
  const put = (line, re) => { h = h.replace(/\u0001/g, ''); const tl = /<[a-z]+ [^>]*class="(?:cnd|vanishkw|banishkw|oncekw)\b/; h = re && re.test(h) ? h.replace(re, m => m + ' ' + line) : tl.test(h) ? h.replace(tl, m => line + ' ' + m) : tgt.test(h) ? h.replace(tgt, ' ' + line + '<span class="tgt">') : h + ' ' + line; return h.replace(/  +/g, ' '); };
  if(RAD_CEL3.has(k)) return put(s.wrathConv ? `<b class="up">Also applies to ${n} nearby enem${n > 1 ? 'ies' : 'y'}.</b>` : `<b class="up">Also applies to ${mh}</b> (lowest HP).`);
  if(s.wrathConv){                                                       // Celestial im Wrath: Radius auf die Nachbar-Gegner des Ziels
    const en = `${n} nearby enem${n > 1 ? 'ies' : 'y'}`;
    return put(k === 'harvestdawn' ? `<b class="up">Also harvests ${en}.</b>` : k === 'astralinfusion' ? `<b class="up">${en} also get this.</b>`
      : hot ? `<b class="up">Its Radiant Burn also hits ${en}.</b>` : `<b class="up">Also removes buffs from ${en}.</b>`); }
  if(heal) return put(`<b class="up">Also heals${cleans ? ' and cleanses' : ''} ${mh}</b> (lowest HP)${hot ? ', including the later heals' : ''}.`, /Heal <b[^>]*>\d+<\/b> HP\./);
  if(blk) return put(`<b class="up">${mh} also gain the <span class="kwy">Block</span>${k === 'sglullaby' ? '' : ' and the cleanse'}</b> (most threatened)${k === 'sglullaby' ? ', and the cleanse in <span class="kwy">Melancholy</span>' : ''}.`, /Gain <b>\d+<\/b> <span class="kwy">Block<\/span>\./);
  if(k === 'harvestdawn') return put(`<b class="up">Also harvests ${mh}</b> (most Heal over Time).`);
  if(hot || k === 'astralinfusion') return put(`<b class="up">${mh} also get${n > 1 ? '' : 's'} this</b> (lowest HP).`);
  return put(`<b class="up">Also cleanses ${mh}</b> (most debuffs).`, /Remove [^.<]*debuff[^.<]*\./);
}
{ const _cd = cardDesc; cardDesc = function(c){
    let h = _cd.apply(this, arguments);
    try { if(c && RAD_X.has(c.key) && c.gems && c.gems.some(g => g.type === 'radius' && !g.rune)) return radXDesc(c, h); } catch(e){}
    try {
      if(c && c.gems && c.gems.some(g => g.type === 'radius' && !g.rune) && RAD_ALLY_ALL.has(c.key) && !/Also heals \d+ more/.test(h)){
        const GEN = /<b class="up">\d+ more heroe?s? also gets? its <span class="kwy">Block<\/span> and buffs\.<\/b>/, n = stats(c).extra || 0;
        if(!RAD_ALLY_BUFF.has(c.key)) h = h.replace(GEN, '');                    // Heilung/Schadensreduktion: kein "Block and buffs"
        if(n > 0 && !/more heroe?s? also get/.test(h)){
          const line = RAD_ALLY_HEAL.has(c.key) ? `<b class="up">Also heals ${n} more hero${n > 1 ? 'es' : ''}</b> (lowest HP).` : `<b class="up">${n} more hero${n > 1 ? 'es' : ''} also get${n > 1 ? '' : 's'} this.</b>`;
          h = /<span class="tgt">/.test(h) ? h.replace(/<span class="tgt">/, ' ' + line + '<span class="tgt">') : h + ' ' + line;
        }
      }
    } catch(e){}
    return h; }; }
