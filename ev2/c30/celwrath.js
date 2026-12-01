/* ---------- Celestial: Wrath +50 % Schaden, Astral Benediction als wachsender Prozent-Brand ---------- */
const CEL_WRATH_MUL = 1.5;
const celWrathOn = h => !!(h && h.hero && h.spec === 'celestial' && m2Wrath(h) && !h.dead);
const celWrathMul = (h, v) => celWrathOn(h) && v > 0 ? Math.round(v * CEL_WRATH_MUL) : v;       // nur feste Werte, nie Prozent-von-Max-HP
const celBBNow = q => q.pct * (1 + Math.floor(q.ticks / 2));                                  // X, X, 2X, 2X, 3X, 3X …
SVG.benedBurnIcon = `<svg width="18" height="18" viewBox="0 0 54 54">${MA.halo('#ffd24a', false, 17)}${MA.flame(27, 34, 1.05, '#fff3c0', '#ffffff')}</svg>`;
STATUS.benedBurn = {icon:'benedBurnIcon', show:n => n + '%', tip:(n, u) => { const q = u.m2bb || {pct:n, ticks:0}; return `Benediction Burn: takes ${n}% of its max HP at the start of its turn (Radiant Burn), and the percentage grows by ${q.pct}% every 2nd turn. Lasts until the end of the fight.`; }};
STATUS_LABEL.benedBurn = 'Benediction Burn'; STATUS_CLS.benedBurn = 'crit-f';
DEBUFF_SET.add('benedBurn'); DBF_COL.benedBurn = '#ffd76a'; DBF_FX.benedBurn = DBF_FX.radiance;
{ const _sfx = AUDIO.sfx; AUDIO.sfx = function(n, o){ if(n === 'dbf' && o && o.k === 'benedBurn') o = {...o, k:'radiance'}; return _sfx.call(this, n, o); }; }
GLOSS_STATUS.push(['benedBurnIcon', 'Benediction Burn', 'Radiant Burn that deals a percentage of the enemy\'s max HP each enemy turn and grows every 2nd turn. Playing it again adds to it. Lasts until the end of the fight.']);
KW_TERMS['Benediction Burn'] = ['Benediction Burn'];
/* Wrath: Astral Benediction wird zum Brand auf einem Gegner */
{ const _sh = m2StatsHook; m2StatsHook = function(c, s, d){
    const r = _sh.apply(this, arguments);
    try { if(s.ax && s.ax.bened && d.char === 'mage' && S && S.heroes && inCombat()){ const h = m2Mage(c); if(celWrathOn(h) && h.m2 && h.m2.wrath){ s.wrathConv = true; s.ax = {...s.ax, needT:1, benedWrath:1}; } } } catch(e){}
    return r; }; }
CARDS.astralbened.txt = (s, x) => s.wrathConv && x.benedWrath
  ? [`<b class="buffline">Until the end of the fight:</b> Benediction Burn deals <b>${x.bened}%</b> of the enemy's max HP each enemy turn, <b>+${x.bened}%</b> every 2nd turn.`]
  : [`<b class="buffline">Until the end of the fight:</b> heal it <b>${x.bened}%</b> max HP each turn; every 2nd heal-over-time tick on it <b>+${x.bened}%</b>. Reaching full HP: its next attack <b>+${x.bened > 5 ? 8 : 5}</b> damage.`];
{ const _mk = m2Keywords; m2Keywords = function(c, s, d, add){
    const x = s.ax || {}, wr = s.wrathConv && x.benedWrath;
    return _mk.call(this, c, s, d, wr ? n => { if(n !== 'Heal over Time') add(n); } : add), wr && add('Benediction Burn'); }; }
{ const _mp = m2Post; m2Post = async function(h, c, s, d, MX, target, recipient){
    const ax = s.ax, X = ax && ax.benedWrath ? ax.bened : 0;
    if(!X) return _mp.apply(this, arguments);
    s.ax = {...ax, bened:0}; let r;
    try { r = await _mp.apply(this, arguments); } finally { s.ax = ax; }
    const e = target && !target.hero && !target.dead ? target : (alive()[0] || null);
    if(e && !h.dead){
      const q = e.m2bb = e.m2bb || {pct:0, ticks:0, by:h.id}; q.pct += X; q.by = h.id;
      e.status.benedBurn = celBBNow(q); if(!PREVIEW){ floatText(e, 'Benediction Burn', 'crit-f'); try { gxDebuff(e, 'benedBurn'); } catch(er){} } updateUnit(e);
      histNote(`Benediction Burn on ${e.name}: ${celBBNow(e.m2bb)}% max HP per enemy turn`);
    }
    return r; }; }
/* Gegnerzug: Tick = Prozent der Max-HP, danach wächst er alle 2 Ticks (loseHP: Intangible, Aegis, Boss-Ketten wie bei jedem DoT) */
{ const _et = m2EnemyTick; m2EnemyTick = function(e){
    S._dotSrc = 'Radiant Burn'; let dd; try { dd = _et.apply(this, arguments); } finally { S._dotSrc = null; }
    if(dd) return true;
    const q = e.m2bb; if(!q || e.dead || e.hp <= 0) return e.hp <= 0;
    const v = Math.max(1, Math.round(e.maxHp * celBBNow(q) / 100)), by = S.heroes[q.by];
    q.ticks++; e.status.benedBurn = celBBNow(q); updateUnit(e);
    S.actor = by || null; S.dotTick = true; S._dotSrc = 'Benediction Burn'; try { loseHP(e, v, 'crit-f'); } finally { S.dotTick = false; S._dotSrc = null; S.actor = null; }
    return e.hp <= 0; }; }

/* Wrath: umgewandelte Heilkarten zielen auf Gegner – „Any hero“ nicht mehr anzeigen (01.12.) */
{ const _cdW = cardDesc; cardDesc = function(c){ let out = _cdW.apply(this, arguments);
    try { if(c && stats(c).wrathConv) out = out.replace(/<span class="tgt">Any hero<\/span>/, ''); } catch(e){}
    return out; }; }
