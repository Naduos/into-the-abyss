/* ===== 09.12.: Lucid Nightmare (Dreamweaver), Harvest of Dawn (ersetzt Eternal Starlight) und Eclipse (Celestial Mage) =====
   Entwurf: tools/celestial_lucidity_entwurf_2026-12-09.md (Abschnitte 3, 4, 6). Bilder: art_0912.js (steht vor diesem Modul).
   Eternal Starlight (eternalstar) ist aus dem Spiel genommen (R()-Patches in c30.py, Spielstaende mit der Karte: C3_DROPPED in save.js).

   Lucid Nightmare: Dream = Lucidity (max 5/6), dann Treffer, Reality Distortion liest den Dream NACH den neuen Stapeln (dreamFirst wie Night Hag).
     Die Dream-Menge wird in stats() auf s.dream gerechnet (Vorschau, Gems, Foil, Dream Eater laufen damit ueber den normalen Weg).
   Harvest of Dawn: beendet alle Heal-over-Time (Wrath: Radiant Burn) auf dem Ziel und zahlt die Restwirkung auf einmal aus (+X %).
   Eclipse: Heilung 10 (Wrath: Schaden), dazu bis Kampfende der Held-Status celEclipse (Prozent, stapelt, max 100 %): Schaden aus
     in Wrath umgewandelten Heilkarten heilt zusaetzlich den Helden mit den wenigsten HP um X % davon (nur Kartenschaden und Harvest-Auszahlung,
     keine Radiant-Burn-Ticks; die Rueckheilung zaehlt nicht als Heileffekt). Alles rein aus dem Spielzustand (kein Zufall). */

/* ---------- Lucid Nightmare (eldritch / dreamweaver) ---------- */
c3Add({
  lucidnightmare:{name:'Lucid Nightmare', rarity:'rare', cost:2, type:'attack', dmg:8, bleed:true, dreamFirst:true, ax:{dwLnMax:5}, up:{dmg:2, ax:{dwLnMax:1}}, upText:'+2 damage, max 6',
    c3kw:['Lucidity', 'Dream (Dreamweaver)']},
}, 'eldritch', 'dreamweaver');
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try { const x = s.ax;
      if(x && x.dwLnMax && c && c.key === 'lucidnightmare' && inCombat()){ const o = c3Owner(c), L = o ? (o.dwLucid || 0) : 0, add = Math.min(x.dwLnMax, L);
        s.dwLnAdd = add; if(add > 0) s.dream = (s.dream || 0) + add; } } catch(e){}
    return s; }; }
/* Textzeile (wird von c30.py in den dreamFirst-Block von cardDesc eingehaengt) */
function lnLine(c, s, d){
  const mx = s.ax.dwLnMax, base = ((d.ax || {}).dwLnMax) || 0, add = s.dwLnAdd || 0, gem = Math.max(0, (s.dream || 0) - add), live = c3Live();
  const M = `<b${mx > base ? ' class="up"' : ''}>${mx}</b>`;
  return `Apply 1 Dream per Lucidity (max ${M})${gem > 0 ? `, plus ${gem}` : ''}.${live ? ` <b class="up">(now ${add + gem})</b>` : ''}`;
}

/* ---------- Harvest of Dawn + Eclipse (mage / celestial) ---------- */
const HV_MORE = 50, EC_PCT = 40;
c3Add({
  harvestdawn:{name:'Harvest of Dawn', rarity:'epic', cost:1, type:'skill', allyTarget:true, cel:true, ax:{retain:1, harvest:HV_MORE}, up:{ax:{harvest:25}}, upText:'75% more',
    txt:(s, x, b) => [s.wrathConv
      ? `End every Radiant Burn on the target: deal all remaining damage at once, ${m2v(x.harvest, b('harvest'))}% more.`
      : `End every Heal over Time on the target: heal all remaining healing at once, ${m2v(x.harvest, b('harvest'))}% more.`]},
  eclipse:{name:'Eclipse', rarity:'legendary', cost:3, type:'skill', heal:10, allyTarget:true, cel:true, exhaust:true, ax:{eclipse:EC_PCT}, up:{heal:4, ax:{eclipse:20}}, upText:'Heal 14, 60%',
    txt:(s, x, b) => [`<b class="buffline">Until the end of the fight:</b> in Wrath, damage from your heals also heals the hero with the lowest HP for ${m2v(x.eclipse, b('eclipse'))}% of it.`]},
}, 'mage', 'celestial');
FOIL_FIELDS.ax.push('harvest', 'eclipse'); FOIL_PCT.add('harvest'); FOIL_PCT.add('eclipse');       // Foil: 50 -> 75, 75 -> 100 (max 100 %), 40 -> 60, 60 -> 90

/* Wrath: Harvest zielt auf einen Gegner (Radiant Burn) */
{ const _sh = m2StatsHook; m2StatsHook = function(c, s, d){
    const r = _sh.apply(this, arguments);
    try { if(s.ax && s.ax.harvest && d.char === 'mage' && (S && S.heroes || CEL_PREV) && celCmb()){ const h = celMageOf(c);
      if(celWrathOn(h) && h.m2 && h.m2.wrath){ s.wrathConv = true; s.ax = {...s.ax, needT:1}; } } } catch(e){}
    return r; }; }

/* Hover-Begriffe */
{ const _mk = m2Keywords; m2Keywords = function(c, s, d, add){
    const x = s.ax || {};
    if(x.harvest){ _mk.call(this, c, s, d, n => { if(n !== 'Heal over Time' && n !== 'Radiant Burn') add(n); }); add(s.wrathConv ? 'Radiant Burn' : 'Heal over Time'); return; }
    return _mk.apply(this, arguments); }; }

/* Status: Eclipse (Held-Buff, stapelt, max 100 %; Name celEclipse, weil 'eclipse' schon Khepris Gegner-Status ist) */
SVG.celEclipseIcon = `<svg width="18" height="18" viewBox="0 0 54 54"><circle cx="27" cy="27" r="22" fill="#ffd24a" opacity=".35"/><circle cx="27" cy="27" r="19" fill="#ffe27a" stroke="#7a4a00" stroke-width="2"/><circle cx="32" cy="24" r="16" fill="#1a1030" stroke="#0a0614" stroke-width="2"/><path d="M12 36 Q27 50 42 36" stroke="#fff3c0" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`;
STATUS.celEclipse = {icon:'celEclipseIcon', show:n => n + '%', tip:n => `Eclipse: in Wrath, damage from your heals also heals the hero with the lowest HP for ${n}% of it. Lasts until the end of the fight.`};
STATUS_LABEL.celEclipse = 'Eclipse';
GLOSS_STATUS.push(['celEclipseIcon', 'Eclipse (Celestial Mage)', 'In Wrath, damage dealt by your converted heals also heals the hero with the lowest HP for the listed percentage of it. Stacks (max 100%) and lasts until the end of the fight. Radiant Burn ticks do not count.']);
KW_TERMS['Eclipse (Celestial Mage)'] = ['Eclipse'];

/* Harvest: Summe der Restwirkung einer Liste (n oder Prozent, Restdauer, Staffel c3step von Slow Sunrise) */
function hvSum(list, maxHp){
  let tot = 0, pow = 0;
  for(const q of list || []){ const L = q.left || 0; if(L <= 0) continue; const v = q.n || Math.round(maxHp * (q.pct || 0) / 100);
    tot += v * L + (q.c3step || 0) * L * (L - 1) / 2; pow += (q.pow || 0) * L; }
  return {tot, pow};
}
const hvMore = (tot, p) => tot > 0 ? Math.max(1, Math.round(tot * (1 + p / 100))) : 0;
async function hvRun(h, s, x, target, recipient){
  const p = x.harvest;
  if(s.wrathConv){
    const e = target && !target.hero && !target.dead ? target : null; if(!e) return;
    const A = hvSum(e.m2dot, e.maxHp), v = hvMore(A.tot, p);
    if(!v){ if(!PREVIEW) floatText(e, 'No Radiant Burn', 'status-f'); return; }
    e.m2dot = []; m2DotStatus(e);
    S.actor = h; S.dotTick = true; S._dotSrc = 'Radiant Burn';
    try { loseHP(e, v, 'crit-f'); } finally { S.dotTick = false; S._dotSrc = null; S.actor = h; }
    ecAdd(h, v);
    if(e.hp <= 0) killEnemy(e);
    await sleep(200); return;
  }
  const t = recipient && recipient.hero && !recipient.dead ? recipient : h;
  const L = t.m2hot || [];
  if(!L.length){ if(!PREVIEW) floatText(t, 'No Heal over Time', 'status-f'); return; }
  const A = hvSum(L, t.maxHp); let tot = A.tot, pow = A.pow;
  t.m2tick = (t.m2tick || 0) + 1;                                                                  // zaehlt als ein Tick (Constellation, Hymn of Dawn einmal mitgenommen)
  if(t.m2constel && (t.m2tick - (t.m2cbase || 0)) % t.m2constel === 0) tot += (t.status.constel || 12);
  if(t.status.hymn){ if(t.hp >= t.maxHp) pow += t.status.hymn; else tot += t.status.hymn; delete t.status.hymn; }
  const v = hvMore(tot, p);
  t.m2hot = []; m2HotStatus(t);
  floatText(t, 'Harvest', 'heal-f');
  m2Heal(h, t, v); if(pow > 0) applyStatus(t, 'empower', pow);
  m2HealCount(h, 1);
  await sleep(200);
}

/* Eclipse: Schaden aus umgewandelten Heilkarten mitzaehlen (nur Karten, nur Gegner) und nach der Karte den Helden mit den wenigsten HP heilen */
const EC = {cur:null};
function ecAdd(h, v){ if(EC.cur && EC.cur.h === h && v > 0) EC.cur.sum += v; }
{ const _dd = dealDamage; dealDamage = function(t, amount){
    const cur = EC.cur, hp0 = t ? t.hp : 0;
    const r = _dd.apply(this, arguments);
    try { if(cur && t && !t.hero && S.actor === cur.h && r > 0) cur.sum += Math.min(r, hp0); } catch(e){}
    return r; }; }
{ const _pc = playCardInner; playCardInner = async function(h, i, target){
    let cur = null;
    try { const c = h && h.hand ? h.hand[i] : null;
      if(c && h.spec === 'celestial' && (h.status.celEclipse || 0) > 0 && m2Wrath(h) && stats(c).wrathConv) cur = {h, sum:0, pct:Math.min(100, h.status.celEclipse)}; } catch(e){}
    const prev = EC.cur; EC.cur = cur;
    try { return await _pc.apply(this, arguments); }
    finally { EC.cur = prev;
      if(cur && cur.sum > 0){ const L = living().slice().sort((a, b) => a.hp - b.hp), t = L[0], v = Math.max(1, Math.round(cur.sum * cur.pct / 100));
        if(t){ heal(t, v); histNote(`Eclipse: ${t.name} heals ${v}`); } } } }; }

/* m2Post: Harvest zuerst (davor/danach laufen Dawn-Edelstein und Zaehler), Eclipse-Status nach der Karte */
{ const _mp = m2Post; m2Post = async function(h, c, s, d, MX, target, recipient){
    const x = s && s.ax;
    if(!x || !(x.harvest || x.eclipse)) return _mp.apply(this, arguments);
    if(x.harvest) await hvRun(h, s, x, target, recipient);
    const r = await _mp.apply(this, arguments);
    if(x.eclipse && !h.dead){ const rep = Math.max(1, s.repeats || 1);
      h.status.celEclipse = Math.min(100, (h.status.celEclipse || 0) + x.eclipse * rep); updateUnit(h); }
    return r; }; }

/* Dawn-Edelstein auch auf Harvest (Heal-over-Time-Karte): neue Heilung/Burn nach der Auszahlung */
{ const _dhc = dawnHealCard; dawnHealCard = function(key){ return key === 'harvestdawn' || _dhc.apply(this, arguments); }; }
