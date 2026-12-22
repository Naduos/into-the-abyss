/* === Soulforger Rework V2, Phase 2 (14.12.): Kartenpool ===
   6 Soulbinder-Basiskarten (ohne spec) + 49 Soulforger-Karten (spec soulforger). Daten GENERIERT: sforge_cards_data.js (SFD, Texte/Slots/Kosten aus kern.json), sforge_cards_art.js (SFD_ART).
   Verhalten: SFK[key] = {im, pk, now, pre}. v = Zahlen-Slots der Karte in der aktuellen Variante (N/U/F/FU = vi 0..3), gv = Gift-Variante.
   Alle Zahlen und Kosten je Variante kommen aus der Tabelle (applyUpgrade/applyFoil werden fuer diese Karten ersetzt), Texte aus den Vorlagen (c3fix ersetzt die Engine-Zeilen).
   Neue Hilfsfunktionen fuer sforge2.js: sfMocF, sfSpiteN, sfPassiveExtra, sfPassivePost, sfAttune. */
{
const SFD_BY = {}; for(const r of SFD) SFD_BY[r.key] = r;
const sfLive = () => CND_CTX && CND_CTX.live;
const vOf = (r, vi) => r.slots.map(a => a[vi]);
const lowestHero = () => living().slice().sort((a, b) => a.hp - b.hp)[0];
const P = (to, p, o) => Object.assign({to, p}, o || {});
const TIER = (cond, pkg, o) => Object.assign({cond, pkg}, o || {});
/* ---------- Verhalten je Karte ---------- */
const SFK = {
  sb_soullash:{im:v => ({dmg:v[0]}), now:x => { const l = lowestHero(); if(l) gainBlock(l, x.v[1], true); }},
  sb_spiritveil:{im:v => ({block:v[0]})},
  sb_kindredshield:{im:v => ({block:v[0]}), now:x => gainBlock(x.h, x.v[1], true)},
  sb_soulsiphon:{im:v => ({dmg:v[0]}), now:x => { const l = lowestHero(); if(l) heal(l, x.v[1]); }},
  sb_sharedinsight:{im:() => ({}), now:x => { drawCards(x.t, 1); gainBlock(x.t, x.v[0], true); }},
  sb_spiritmend:{im:(v, vi) => ({heal:v[0]}), now:x => { m2Cleanse(x.t, x.vi % 2 ? 2 : 1); }},
  sf_ironinstinct:{pk:x => [P('t', {block:x.v[0], tiers:[TIER('dmg>=15', {block:x.v[1]}, {top:1})]})]},
  sf_giftofpower:{pk:x => [P('t', {gift:'off', giftVar:x.gv})]},
  sf_giftofprotection:{pk:x => [P('t', {gift:'def', giftVar:x.gv})]},
  sf_anvilguard:{im:v => ({block:v[0]}), pk:x => [P('t', {block:x.v[1]})]},
  sf_anvilstrike:{im:v => ({dmg:v[0]}), pk:x => [P('self', {block:x.v[1]})]},
  sf_seizethelull:{pk:x => [P('t', {block:x.v[0], tiers:[TIER('dmg==0', {empower:x.v[1]}, {top:1, replace:1})]})]},
  sf_quench:{pk:x => [P('t', {block:x.v[0], tempered:true})]},
  sf_spikedrampart:{pk:x => [P('t', {block:x.v[0], thorns:x.v[1]})]},
  sf_forgesparks:{im:v => ({dmg:v[0]}), pk:x => [P('self', {block:x.v[1]})]},
  sf_standfirm:{im:v => ({block:v[0]}), pk:x => [P('self', {block:x.v[1]})]},
  sf_bitterforesight:{pk:x => [P('t', {tiers:[TIER('!debuffIncoming', {block:x.v[0]}), TIER('debuffIncoming', {block:x.v[1], ward:1}, {top:1})]})]},
  sf_calmstorm:{pk:x => [P('t', {block:x.v[0], tiers:[TIER('dmg==0', {energy:2}, {top:1, replace:1})]})]},
  sf_personalprotection:{pk:x => [P('t', {block:x.v[0], gift:'def', giftVar:x.gv})]},
  sf_whetstonegift:{pk:x => [P('t', {empower:x.v[0], gift:'off', giftVar:x.gv})]},
  sf_braceforimpact:{pk:x => [P('t', {block:x.v[0], tiers:[TIER('dmg>=15', {dr:x.v[1]}, {top:1})]})]},
  sf_forewarning:{pk:x => [P('all', {block:x.v[0], tiers:[TIER('topDmg', {block:x.v[1]}, {top:1})]})]},
  sf_drawtheirire:{im:v => ({block:v[0], taunt:true}), pk:x => [P('self', {block:x.v[1]})]},
  sf_lastline:{pk:x => [P('t', {block:x.v[0], tiers:[TIER('dmg>=30', {block:x.v[1]}, {top:1})]})]},
  sf_annealing:{pk:x => [P('t', {block:x.v[0], tempered:true})]},
  sf_strikewhilehot:{im:v => ({dmg:v[0]}), pre:(h, s, x) => { if(h.sfGiftRound === S.round) s.dmg += x.v[1]; }},
  sf_barbedpromise:{im:v => ({block:v[0]}), pk:x => [P('t', {thorns:x.v[1]})]},
  sf_countblows:{pk:x => [P('t', {tiers:[TIER('hits<=1', {block:x.v[0]}), TIER('hits>=2&&hits<=3', {block:x.v[1]}), TIER('hits>=4', {block:x.v[2]}, {top:1})]})]},
  sf_revengeprotocol:{pk:x => [P('t', {block:x.v[0], scale:{m:'attacks', thorns:x.v[1]}})]},
  sf_titansprotection:{pk:x => [P('t', {block:x.v[0], titan:x.v[1]})]},
  sf_masterwork:{choose:true, pk:x => [P('t', {gift:S.playOpt === 'off' ? 'off' : 'def', giftVar:'T', block:x.vi >= 2 ? 7 : 0})]},
  sf_foreseenneed:{pk:x => [P('t', {block:[5, 7, 7, 10][x.vi], tiers:[TIER('dmg>=15', {gift:'def', giftVar:x.gv}, {top:1}), TIER('dmg<15', {gift:'off', giftVar:x.gv})]})]},
  sf_overforge:{im:v => ({dmg:v[0]}), pk:x => [P('self', {block:x.v[1]})]},
  sf_sentinelsvigil:{pk:x => [P('all', {block:x.v[0], tiers:[TIER('inDanger', {block:x.v[1]}, {top:1})]})]},
  sf_forgeroutine:{now:x => { buffApply(x.h, 'sfRoutine', 1); if(x.vi >= 2) x.h.sfRtB = (x.h.sfRtB || 0) + 2; }},
  sf_flashpoint:{pk:x => [P('t', {empower:x.v[0], tiers:[TIER('dmg==0', {energy:1}, {top:1})]})]},
  sf_longwatch:{pk:x => [P('t', {block:x.v[0]}, {rounds:[1, 2]})]},
  sf_shieldwalloath:{im:v => ({block:v[0]}), now:x => { const m = sfThreat(x.t.id); if(m && m.inDanger) gainBlock(x.t, x.v[1], true); }},
  sf_measuredbulwark:{pk:x => [P('t', {tiers:[TIER('maxHit<=9', {block:x.v[0]}), TIER('maxHit>=10&&maxHit<=24', {block:x.v[1]}), TIER('maxHit>=25', {block:x.v[2]}, {top:1})]})]},
  sf_adaptiveprep:{pk:x => [P('t', {tiers:[TIER('dmg==0', {empower:x.v[0]}), TIER('dmg>=1&&dmg<=14', {block:x.v[1], empower:x.v[2]}), TIER('dmg>=15&&dmg<=29', {block:x.v[3]}), TIER('dmg>=30', {block:x.v[4]}, {top:1})]})]},
  sf_againstallodds:{pk:x => [P('t', {block:x.v[0], tiers:[TIER('dmg>=hp', {survive:1}, {top:1})]})]},
  sf_perfectbalance:{pk:x => [P('t', {gift:'both', giftVar:x.gv})]},
  sf_soulcontingency:{pk:x => [P('t', {gift:'def', giftVar:x.gv, tiers:[TIER('dmgPct<20', {gift:'off', giftVar:x.gv}, {top:1})]})]},
  sf_echoinganvil:{pk:x => [P('t', {gift:'def', giftVar:x.gv}, {rounds:[1]}), P('t', {gift:'off', giftVar:x.gv}, {rounds:[2]}), P('t', {gift:'def', giftVar:x.gv}, {rounds:[3]})]},
  sf_soulaegis:{im:v => ({block:v[0]}), pk:x => { const p = {block:x.v[1], tiers:[TIER('inDanger', {dr:x.v[2]}, {top:1})]}; return (x.s && x.s.extra > 0) ? [P('t', p), P('rad', p)] : [P('t', p)]; }},   // Radius: Nachbarn bekommen auch den vorbereiteten Block (sofortiger Block ueber radiusSpread)
  sf_spiteforged:{now:x => buffApply(x.h, 'sfSpite', x.v[0])},
  sf_quenchingblow:{im:v => ({dmg:v[0]}), now:x => { for(const m of (x.h.sfMadeR === S.round ? x.h.sfMade : [])){ const t = S.heroes[m.hid], e = t && (t.sfPrep || []).find(y => y.id === m.id); if(e) e.giftT = true; } }},
  sf_answeringsteel:{pk:x => [P('t', {tiers:[TIER('dmg<=9', {block:x.v[0]}), TIER('dmg>=10&&dmg<=19', {block:x.v[1], empower:x.v[2]}), TIER('dmg>=20&&dmg<=34', {empower:x.v[3]}), TIER('dmg>=35', {empower:x.v[4]}, {top:1})]})]},
  sf_mastercontingencies:{now:x => { buffApply(x.h, 'sfMoC', 1); x.h.sfMoCf = (x.h.sfMoCf || 0) + (x.vi >= 2 ? 1.5 : 1); }},
  sf_nothingwasted:{now:x => { buffApply(x.h, 'sfNW', x.v[0]); x.h.sfNWc = (x.h.sfNWc || 0) + x.v[1]; }},
  sf_soulattunement:{now:x => buffApply(x.h, 'sfAtt', x.v[0])},
  sf_masteroftheforge:{pk:x => [P('all', {gift:'both', giftVar:x.gv})]},
  sf_undyingforge:{now:x => { buffApply(x.h, 'sfUndying', 1); if(x.vi >= 2) x.h.sfUndF = (x.h.sfUndF || 0) + 1; }},
  sf_bulwarkofages:{pk:x => [P('all', {block:x.v[0], tiers:[TIER('inDanger', {block:x.v[1]}, {top:1})]}, {rounds:[1, 2, 3]})]},
  sf_dauntingvigil:{pk:x => [P('t', {tiers:[TIER('dmgPct<20', {block:x.v[0]}), TIER('dmgPct>=20&&dmgPct<40', {block:x.v[1]}), TIER('inDanger', {block:x.v[2], weakAtk:2}, {top:1})]})]},
};
/* ---------- Texte ---------- */
const sfBold = t => t.split(/(<[^>]+>)/).map(p => p[0] === '<' ? p : p.replace(/(?<![\u0002\d])\d+(?:[–-]\d+)?%?\+?/g, m => `<b>${m}</b>`)).join('');
const sfImMap = r => { const K = SFK[r.key] || {}, m = {}; if(!K.im) return m; try { const o = K.im(r.slots.map((x, i) => 1000 + i), 0); for(const k of ['dmg', 'block', 'heal']) if(o[k] >= 1000 && o[k] < 1100) m[o[k] - 1000] = k; } catch(e){} return m; };
function sfLines(key, vi, st){
  const r = SFD_BY[key], out = [], im = st ? sfImMap(r) : {}, va = c3ValSlotAdd(r, window.__sfCur && window.__sfCur.key === key ? window.__sfCur : null, vi, sfImMap(r));
  for(const l of r.lines){
    let t = Array.isArray(l) ? l[vi] : l; if(!t || t === 'Vanish') continue;
    const hold = []; t = t.replace(/\{(\d+)\}/g, (m, i) => { const a = r.slots[+i]; let n = a[vi] + va[+i]; if(im[+i] && typeof st[im[+i]] === 'number' && st[im[+i]] > 0) n = st[im[+i]]; hold.push(`<b${n > a[0] ? ' class="up"' : ''}>${n}</b>`); return '\u0002' + (hold.length - 1) + '\u0003'; });
    t = sfBold(t).replace(/\u0002(\d+)\u0003/g, (m, i) => hold[+i]);
    const pw = /^Until the end of the fight:\s*/.exec(t); if(pw) t = `<b class="buffline">Until the end of the fight:</b> ${t.slice(pw[0].length)}`;
    if(/^If /.test(t)) t = cnd(key === 'sf_shieldwalloath' && sfLive() && (() => { try { const t = cndDragTgt(), L = living(), u = t ? t : L.length === 1 ? L[0] : null, m = u && u.hero ? sfThreat(u.id) : null; return !!(m && m.inDanger); } catch(e){ return false; } })() || (key === 'sf_strikewhilehot' && sfLive() && (CND_CTX.h || {}).sfGiftRound === S.round), t);
    out.push(t);
  }
  if(key === 'sf_soulaegis' && st && st.extra > 0){           // Radius: Nachbarn bekommen beide Bloecke
    const n = st.extra, i = out.findIndex(l => /^<span class="cnd/.test(l));
    out.splice(i < 0 ? out.length : i, 0, `<b class="up">Also grants both <span class="kwy">Block</span>s to ${n} more hero${n > 1 ? 'es' : ''}</b> (most threatened).`); }
  return out;
}
/* ---------- CARDS aufbauen ---------- */
const SFC = {};
for(const r of SFD){
  const K = SFK[r.key] || {}, tg = r.target, im0 = K.im ? K.im(vOf(r, 0), 0) : {};
  const d = {name:r.name, rarity:r.rarity, cost:r.cost[0], type:r.type, ax:{c3:'sfp', sfV:0}, up:{ax:{sfV:1}}, upText:r.cost[1] < r.cost[0] ? 'Costs less' : 'Higher values', sf:{r, K},
    c3fix:(s, x, L) => { L.length = 0; L.push(...sfLines(r.key, x.sfV | 0, s)); if(typeof sfGemLines === 'function') sfGemLines(L, r, x); }};
  if(!r.basic) d.spec = 'soulforger';
  if(tg === 'Any hero') d.allyTarget = true; else if(tg === 'Self only' || tg === 'ALL heroes') d.selfOnly = true; else if(tg === 'All enemies') d.aoe = true;
  if(tg === 'ALL heroes') d.sfAllTag = true;
  if(r.lines.some(l => l === 'Vanish')) d.exhaust = true;
  if(/Incoming Damage|enemy hits|enemy hit |debuffs enemies/.test(JSON.stringify(r.lines))) d.c3kw = ['Anticipation'];
  Object.assign(d, im0); if(im0.ax) d.ax = {...d.ax, ...im0.ax};
  SFC[r.key] = d;
}
addExpansion(Object.fromEntries(Object.entries(SFC).filter(([k]) => !SFD_BY[k].basic)), SFD_ART);
for(const r of SFD) if(r.basic){ const d = SFC[r.key]; d.char = 'soulbinder'; d.costConverted = true; d.art = () => SVG['card_' + r.key]; CARDS[r.key] = d; CARD_ART[r.key] = SFD_ART[r.key]; }
for(const r of SFD){ SVG['card_' + r.key] = `<svg width="54" height="54" viewBox="0 0 54 54">${CARD_ART[r.key]}</svg>`; }
/* Variante: Zahlen, Kosten und Engine-Felder aus der Tabelle (ersetzt Upgrade-/Foil-Rechnung) */
function sfVarApply(s, d, vi){
  const r = d.sf.r, K = d.sf.K, o = K.im ? K.im(vOf(r, vi), vi) : {};
  for(const k in o) if(k !== 'ax') s[k] = o[k];
  s.ax = {...s.ax, ...(o.ax || {}), sfV:vi}; s.cost = r.cost[vi];
}
{ const _au = applyUpgrade; applyUpgrade = function(s, d){ if(d && d.sf) return sfVarApply(s, d, 1); return _au.apply(this, arguments); }; }
{ const _af = applyFoil; applyFoil = function(s, d){ if(d && d.sf) return sfVarApply(s, d, s.upgraded ? 3 : 2); return _af.apply(this, arguments); }; }
/* ---------- Ausfuehrung ---------- */
C3H.sfp = {
  pre0:(h, c, s, d) => { const K = d.sf && d.sf.K; if(K && K.pre){ const vi = s.ax.sfV | 0; K.pre(h, s, {v:c3ValSlots(d.sf.r, vi, c, sfImMap(d.sf.r)), vi}); } },
  post:async (h, c, s, d, K0) => {
    const r = d.sf.r, K = d.sf.K, vi = s.ax.sfV | 0, t = K0.c3r && K0.c3r.hero && !K0.c3r.dead ? K0.c3r : h;
    const x = {h, t, K:K0, s, vi, v:c3ValSlots(r, vi, c, sfImMap(r)), gv:r.gv[vi], c};
    if(K.now) K.now(x);
    if(K.now && typeof sfGemNow === 'function') sfGemNow(x);        // Gilding auf Undying Forge (sforge_gems.js)
    const PK = K.pk ? K.pk(x) : s.ax.sfGb > 0 ? [P('self', {})] : null;      // 22.12.: Protection auf Karten ohne eigene Vorbereitung (Quenching Blow, Strike While Hot): Block fuer den Soulforger selbst
    if(PK) for(const op of (typeof sfGemOps === 'function' ? sfGemOps(PK, c, d) : PK)){
      const L = op.to === 'all' ? living() : op.to === 'rad' ? radiusHeroes(t, (x.s && x.s.extra) || 0) : [op.to === 'self' ? h : t];
      for(const u of L) for(const rd of (op.rounds || [1])) sfPrepare(u.id, op.p, {by:h.id, due:(S.round || 0) + rd});
    }
    if(!PREVIEW) try { updateUnit(h); } catch(e){}
  }};
/* aktuelle Karte fuer sfLines (Value-Edelstein auf zweiten Werten, 17.12.) */
{ const _dp = krDescPost; krDescPost = function(c, s, d, L){ const o = window.__sfCur; window.__sfCur = d && d.sf ? c : o; try { return _dp.apply(this, arguments); } finally { window.__sfCur = o; } }; }
/* Zielzeile "ALL heroes" */
{ const _cd = cardDesc; cardDesc = function(c){ const o = _cd.apply(this, arguments); try { const d = c && CARDS[c.key]; if(d && d.sfAllTag) return o.replace('<span class="tgt">Self only</span>', '<span class="tgt">ALL heroes</span>'); } catch(e){} return o; }; }
/* Masterwork: Wahl Offensive/Defensive beim Ausspielen (Aktion mit opt, koop-sicher) */
{ const _pd = playDispatch; playDispatch = function(a){
    const h = S.heroes[a.h], c = h && h.hand.find(x => x.id === a.card);
    if(c && c.key === 'sf_masterwork' && !a.opt){
      const box = document.createElement('div'); box.id = 'rfPick';
      box.innerHTML = `<div class="rp-inner"><h3>${cardName(c)} – choose a Tailored Gift</h3><div class="rp-row"></div></div>`; $('#stage').appendChild(box);
      const row = box.querySelector('.rp-row');
      for(const [k, n] of [['off', 'Offensive'], ['def', 'Defensive']]){ const b = document.createElement('button'); b.className = 'op-btn'; b.textContent = n; b.onclick = ev => { ev.stopPropagation(); box.remove(); _pd.call(this, {...a, opt:k}); }; row.appendChild(b); }
      try { dismissable(box, deselect); } catch(e){}
      return; }
    return _pd.apply(this, arguments); }; }
/* ---------- Power-Karten: Status, Hilfsfunktionen ---------- */
const sfI = (bg, ring, body) => `<svg width='18' height='18' viewBox='0 0 40 40'><circle cx='20' cy='20' r='17' fill='${bg}' stroke='${ring}' stroke-width='2.5'/>${body}</svg>`;
Object.assign(SVG, {
  sfSpiteIcon:sfI('#2a0e10', '#ff6a4a', "<path d='M20 8L22.5 16L31 13L25.5 20L32 26L23.5 25L20 33L16.5 25L8 26L14.5 20L9 13L17.5 16Z' fill='#ffd0c0' stroke='#ff6a4a' stroke-width='1.5' stroke-linejoin='round'/>"),
  sfMoCIcon:sfI('#0f1e3a', '#6ab4ff', "<path d='M7 20Q20 8 33 20Q20 32 7 20Z' fill='#e6ecf6'/><circle cx='20' cy='20' r='5.5' fill='#6ab4ff'/><path d='M12 33H28M20 28V33' stroke='#ffd24a' stroke-width='2.4' stroke-linecap='round'/>"),
  sfNWIcon:sfI('#0e2228', '#5af0d8', "<path d='M20 8L30 12V20Q30 28 20 33Q10 28 10 20V12Z' fill='#c9ced6'/><path d='M14 21Q20 16 26 21' stroke='#5af0d8' stroke-width='2.4' fill='none' stroke-linecap='round'/><path d='M20 15V26M16 23L20 27L24 23' stroke='#2a5ad0' stroke-width='2' fill='none' stroke-linecap='round'/>"),
  sfAttIcon:sfI('#2a2008', '#ffd24a', "<path d='M10 19H30V31H10Z' fill='#c88aff'/><path d='M8.5 14H31.5V19H8.5Z' fill='#e0c8ff'/><path d='M18 14H22V31H18Z' fill='#ffd24a'/><path d='M20 8L21.5 11L25 11.5L22.5 13.5L23 17L20 15.3L17 17L17.5 13.5L15 11.5L18.5 11Z' fill='#fff1b0'/>"),
  sfRoutineIcon:sfI('#2e1406', '#ff8a3a', "<path d='M10 31H30L28 27H12Z' fill='#9aa2b4'/><path d='M13 24H27L25.5 27H14.5Z' fill='#ffcf6a'/><path d='M12 21Q20 9 28 21' stroke='#ffe08a' stroke-width='2.4' fill='none' stroke-linecap='round'/><path d='M20 8V13' stroke='#ffe08a' stroke-width='2.4' stroke-linecap='round'/>"),
  sfUndyingIcon:sfI('#2a1408', '#ffb03a', "<path d='M10 31H30L28 27H12Z' fill='#9aa2b4'/><path d='M13 24H27L25.5 27H14.5Z' fill='#ffcf6a'/><path d='M20 8Q27 14 24 18Q26 20 24 22H16Q14 20 16 18Q13 14 20 8Z' fill='#ffb03a'/><path d='M20 14Q23 17 21 19H19Q17 17 20 14Z' fill='#fff1b0'/>"),
  sfTitanIcon:sfI('#10203a', '#8ac0ff', "<path d='M20 7L31 11V20Q31 28 20 33Q9 28 9 20V11Z' fill='#cde2ff'/><path d='M20 7L31 11V20Q31 28 20 33Z' fill='#8ac0ff'/><path d='M15 15H25M15 20H25' stroke='#2a5ad0' stroke-width='2.4' stroke-linecap='round'/>"),
  sfSurviveIcon:sfI('#3a1220', '#ff7a8c', "<path d='M20 32Q8 24 9 16Q10 10 15 10.5Q18 11 20 14Q22 11 25 10.5Q30 10 31 16Q32 24 20 32Z' fill='#ff6a7a'/><path d='M14 19H18L20 15L22 23L24 19H27' stroke='#fff' stroke-width='2' fill='none' stroke-linejoin='round' stroke-linecap='round'/>")
});
const sfSum = f => { let n = 0; for(const h of heroList()) if(!h.dead) n += f(h) || 0; return n; };
Object.assign(STATUS, {
  sfSpite:{icon:'sfSpiteIcon', tip:n => `Spiteforged: at the start of each round, every hero who gets prepared Block also gains ${n} Thorns.`},
  sfMoC:{icon:'sfMoCIcon', tip:(n, u) => `Master of Contingencies: when an Anticipation effect reaches its highest threshold, it resolves ${n > 1 ? n + ' more times' : 'one more time'}${(u && u.sfMoCf) && u.sfMoCf !== n ? ` (total ${Math.round(u.sfMoCf * 100)}% extra)` : ''}. Repeats Block, Thorns, Empower, Ward and Weak.`},
  sfNW:{icon:'sfNWIcon', tip:(n, u) => `Nothing Wasted: after each enemy turn, prepare Block for each hero equal to ${Math.min(100, n)}% of the hero's remaining Block, max ${(u && u.sfNWc) || 0}.`},
  sfAtt:{icon:'sfAttIcon', tip:n => `Soul Attunement: whenever a hero receives a Tailored Gift, the hero gains ${n} Block.`},
  sfRoutine:{icon:'sfRoutineIcon', tip:(n, u) => `Forge Routine: Soulforge also Tempers the Preparations of the hero it protects${u && u.sfRtB ? ` and grants ${u.sfRtB} more Block` : ''}.`},
  sfUndying:{icon:'sfUndyingIcon', tip:n => `Undying Forge: at the start of each round, prepare ${n > 1 ? n + ' Tailored Gifts' : 'a Tailored Gift'} for the hero Soulforge protects (Defensive if In Danger, otherwise Offensive).`},
  sfTitan:{icon:'sfTitanIcon', locked:true, tip:n => `Titan's Protection: the first hit of 20+ damage on this hero this round deals ${n}% less.`},
  sfSurvive:{icon:'sfSurviveIcon', locked:true, tip:() => `Against All Odds: this hero survives the first lethal hit this round with 1 HP.`},
});
Object.assign(STATUS_LABEL, {sfSpite:'Spiteforged', sfMoC:'Master of Contingencies', sfNW:'Nothing Wasted', sfAtt:'Soul Attunement', sfRoutine:'Forge Routine', sfUndying:'Undying Forge', sfTitan:"Titan's Protection", sfSurvive:'Against All Odds'});
try { for(const k of ['sfSpite', 'sfMoC', 'sfNW', 'sfAtt', 'sfRoutine', 'sfUndying']) RADIUS_NO_BUFF.add(k); } catch(e){}
GLOSS_STATUS.push(
  ['sfSpiteIcon', 'Spiteforged', 'Buff: at the start of each round, every hero who gets prepared Block also gains the listed Thorns. Stacks.'],
  ['sfMoCIcon', 'Master of Contingencies', 'Buff: an Anticipation effect that reaches its highest threshold resolves one more time (Block, Thorns, Empower, Ward, Weak). Stacks.'],
  ['sfNWIcon', 'Nothing Wasted', 'Buff: after each enemy turn, prepare Block for each hero from the Block it has left. Stacks (percent adds up to 100%).'],
  ['sfAttIcon', 'Soul Attunement', 'Buff: a hero that receives a Tailored Gift gains Block. Stacks.'],
  ['sfRoutineIcon', 'Forge Routine', 'Buff: Soulforge also Tempers the Preparations of the hero it protects.'],
  ['sfUndyingIcon', 'Undying Forge', 'Buff: every round, a Tailored Gift is prepared for the hero Soulforge protects. Stacks.'],
);
try { KW_SCAN = null; } catch(e){}
/* 14.12.: "Offensive"/"Defensive" auf Soulforger-Karten und Gifts ist nur Beschreibung (Art des Tailored Gift): kein gelbes Keyword, kein Drunk-Master-Hover. Drunk-Master-Karten bleiben unveraendert. */
{ const _ckOff = cardKeywords; cardKeywords = function(c, txt){ const r = _ckOff.apply(this, arguments);
  try { const d = cardD(c); if(d && d.spec !== 'drunkmaster' && (d.spec === 'soulforger' || (d.sfGift && d.spec !== 'drunkmaster') || /Tailored Gift/.test(txt || ''))) return r.filter(x => x[1] !== 'Offensive (Drunk Master)' && x[1] !== 'Defensive (Drunk Master)'); } catch(e){}
  return r; }; }
window.sfMocF = () => sfSum(h => h.sfMoCf);
window.sfSpiteN = () => sfSum(h => h.status.sfSpite);
window.sfPassiveExtra = s => (s.sfRtB || 0) + (typeof sfGemDeckBlock === 'function' ? sfGemDeckBlock(s) : 0);
window.sfPassivePost = (s, t, m) => {
  if(PREVIEW) return;
  if(s.status.sfRoutine) sfPrepare(t.id, {tempered:true}, {by:s.id, due:S.round});
  const n = s.status.sfUndying || 0;
  for(let i = 0; i < n; i++) { const gv = i < (s.sfUndF || 0) ? 'F' : 'N', g = s.sfUndG; sfPrepare(t.id, g ? {gift:m && m.inDanger ? 'def' : 'off', giftVar:sfTv(gv), giftBlk:g.blk} : {gift:m && m.inDanger ? 'def' : 'off', giftVar:gv}, {by:s.id}); }
};
window.sfAttune = h => { for(const x of heroList()) if(!x.dead && x.status.sfAtt > 0) gainBlock(h, x.status.sfAtt, true); };
/* Nothing Wasted: vor dem Block-Reset der neuen Runde; Block wird als Vorbereitung fuer diese Runde gewaehrt */
{ const _pc = plCounter; plCounter = function(h){
    try { if(!PREVIEW && h && !h.dead && h.block > 0){
      let pct = 0, cap = 0, by = null; for(const x of heroList()) if(!x.dead && x.status.sfNW > 0){ pct += x.status.sfNW; cap += x.sfNWc || 0; by = by || x; }
      if(pct > 0){ pct = Math.min(100, pct); const v = Math.min(cap, Math.max(1, Math.floor(h.block * pct / 100))); if(v > 0) sfPrepare(h.id, {block:v}, {by:by.id, due:S.round}); } } } catch(e){ console.error(e); }
    return _pc.apply(this, arguments); }; }
/* Titan's Protection: erster Treffer ab 20 vor Block; Against All Odds: ueberlebt den ersten toedlichen Treffer */
{ const _hi = m2HeroIn; m2HeroIn = function(t, amount){
    try { if(!PREVIEW && t && t.hero && t.sfTitan && t.sfTitan.round === S.round && amount >= 20 && !S.dotTick && S.actor && !S.actor.hero){
      const p = t.sfTitan.pct; t.sfTitan = null; delete t.status.sfTitan; amount = Math.max(1, Math.round(amount * (1 - p / 100))); floatText(t, `Titan −${p}%`, 'blk'); } } catch(e){}
    return _hi.call(this, t, amount); }; }
{ const _im = m2Immortal; m2Immortal = function(t){
    try { if(t && t.hero && t.hp <= 0 && t.sfSurv === S.round && t.status.sfSurvive){ t.hp = 1; t.sfSurv = 0; delete t.status.sfSurvive; if(!PREVIEW){ floatText(t, 'Against All Odds!', 'heal-f'); updateUnit(t); } } } catch(e){}
    return _im.apply(this, arguments); }; }
const SF_RESET = h => { for(const k of ['sfSpite', 'sfMoC', 'sfNW', 'sfAtt', 'sfRoutine', 'sfUndying', 'sfTitan', 'sfSurvive']) delete h.status[k];
  for(const k of ['sfMoCf', 'sfNWc', 'sfRtB', 'sfUndF', 'sfMade', 'sfMadeR', 'sfGiftRound', 'sfTitan', 'sfSurv', 'sfUndG']) delete h[k]; };
{ const _s = krFightStart; krFightStart = function(h){ const r = _s.apply(this, arguments); try { SF_RESET(h); } catch(e){} return r; }; }
{ const _e = krFightEnd; krFightEnd = function(h){ const r = _e.apply(this, arguments); try { SF_RESET(h); } catch(e){} return r; }; }
/* Klasse: Startdeck */
{ const sp = SPECS.soulbinder.find(s => s.id === 'soulforger');
  sp.starter = ['sb_soullash', 'sb_soullash', 'sb_spiritveil', 'sf_quench', 'sf_anvilstrike', 'sf_anvilguard', 'sf_ironinstinct', 'sf_ironinstinct', 'sf_giftofpower', 'sf_giftofprotection']; }

}
