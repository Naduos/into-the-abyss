/* ---------- Celestial: Wrath +50 % Schaden, Astral Benediction als wachsender Prozent-Brand ---------- */
const CEL_WRATH_MUL = 1.5;
/* Zwangs-Kontext für die Wrath-Vorschau (wrathprev.js): {h:Held} -> Texte/Bilder behandeln die Karte, als läge sie bei h im Kampf. Nur kurzzeitig gesetzt, nie im Spielzustand. */
var CEL_PREV = null;
const celCmb = () => inCombat() || !!CEL_PREV;
const celHeroOf = c => CEL_PREV ? CEL_PREV.h : heroOfCard(c);
const celMageOf = c => CEL_PREV ? CEL_PREV.h : m2Mage(c);
/* 11.12.: Die Basis-Umwandlung Heilung -> Schaden (m2StatsHook) läuft nur im Kampf und über m2Mage (Besitzer). Ohne Kampf/Besitzer (Belohnung, Shop, Deck, Sockel, Glossar) blieb sie in der Wrath-Vorschau aus.
   Im Vorschau-Kontext (CEL_PREV) wird sie hier nachgeholt, gleiche Regeln wie die Basis. */
{ const _sh0 = m2StatsHook; m2StatsHook = function(c, s, d){
    const r = _sh0.apply(this, arguments);
    try { const h = CEL_PREV && CEL_PREV.h;
      if(h && !inCombat() && d.char === 'mage' && d.cel && h.m2 && h.m2.wrath && h.spec === 'celestial' && !s.wrathConv){
        if(s.heal){ s.dmg = (s.dmg || 0) + s.heal; s.heal = 0; s.wrathConv = true; }
        if(s.healAll){ s.dmg = (s.dmg || 0) + s.healAll; s.aoe = true; s.healAll = 0; s.wrathConv = true; }
        if(s.ax && (s.ax.hot || s.ax.hotPct)){ s.wrathConv = true; s.ax = {...s.ax, needT:1}; } } } catch(e){}
    return r; }; }
const celWrathOn = h => !!(h && h.hero && h.spec === 'celestial' && m2Wrath(h) && !h.dead);
/* Bedingter Zusatzschaden (CEL_BON, von m2Pre gesetzt, in m2Post gelöscht) wird getrennt gerundet: Grundwert und Zusatz je round(x * 1,5), wie im Kartentext (celtxt.js). */
var CEL_BON = 0;
let celWrathMul = (h, v) => celWrathOn(h) && v > 0 ? (CEL_BON > 0 && v > CEL_BON ? Math.round((v - CEL_BON) * CEL_WRATH_MUL) + Math.round(CEL_BON * CEL_WRATH_MUL) : Math.round(v * CEL_WRATH_MUL)) : v;       // nur feste Werte, nie Prozent-von-Max-HP
const celBBNow = q => q.pct * (1 + Math.floor(q.ticks / 2));                                  // X, X, 2X, 2X, 3X, 3X …
const celBHNow = u => ((u.status && u.status.bened) || 0) * (1 + Math.floor((u.m2bt || 0) / 2));   // Heilung: gleicher Zuwachs, status.bened bleibt der Grundwert
STATUS.bened = {...STATUS.bened, show:(n, u) => (u ? celBHNow(u) : n) + '%', tip:(n, u) => `Astral Benediction: heals ${u ? celBHNow(u) : n}% max HP at the start of each turn, and the percentage grows by ${n}% every 2nd turn. Lasts until the end of the fight.`};
SVG.benedBurnIcon = `<svg width="18" height="18" viewBox="0 0 54 54">${MA.halo('#ffd24a', false, 17)}${MA.flame(27, 34, 1.05, '#fff3c0', '#ffffff')}</svg>`;
STATUS.benedBurn = {icon:'benedBurnIcon', show:n => n + '%', tip:(n, u) => { const q = u.m2bb || {pct:n, ticks:0}; return `Benediction Burn: takes ${n}% of its max HP at the start of its turn (Radiant Burn), and the percentage grows by ${q.pct}% every 2nd turn. Lasts until the end of the fight.`; }};
STATUS_LABEL.benedBurn = 'Benediction Burn'; STATUS_CLS.benedBurn = 'crit-f';
DEBUFF_SET.add('benedBurn'); DBF_COL.benedBurn = '#ffd76a'; DBF_FX.benedBurn = DBF_FX.radiance;
{ const _sfx = AUDIO.sfx; AUDIO.sfx = function(n, o){ if(n === 'dbf' && o && o.k === 'benedBurn') o = {...o, k:'radiance'}; return _sfx.call(this, n, o); }; }
GLOSS_STATUS.push(['benedBurnIcon', 'Benediction Burn', 'Radiant Burn that deals a percentage of the enemy\'s max HP each enemy turn and grows every 2nd turn. Playing it again adds to it. Lasts until the end of the fight.']);
KW_TERMS['Benediction Burn'] = ['Benediction Burn'];
GLOSS_STATUS.push(['radianceIcon', 'Radiant Burn', 'Wrath damage over time: the enemy takes the listed damage at the start of its turn for the listed number of turns. Unlike Burn it does not go down each turn.']);
KW_TERMS['Radiant Burn'] = ['Radiant Burn'];
/* Wrath: Astral Benediction wird zum Brand auf einem Gegner */
{ const _sh = m2StatsHook; m2StatsHook = function(c, s, d){
    const r = _sh.apply(this, arguments);
    try { if(s.ax && s.ax.bened && d.char === 'mage' && (S && S.heroes || CEL_PREV) && celCmb()){ const h = celMageOf(c); if(celWrathOn(h) && h.m2 && h.m2.wrath){ s.wrathConv = true; s.ax = {...s.ax, needT:1, benedWrath:1}; } } } catch(e){}
    return r; }; }
CARDS.astralbened.txt = (s, x) => s.wrathConv && x.benedWrath
  ? [`<b class="buffline">Until the end of the fight:</b> Benediction Burn <b>${x.bened}%</b> of enemy max HP each turn, <b>+${x.bened}%</b> every 2nd turn.`]
  : [`<b class="buffline">Until the end of the fight:</b> heal the hero <b>${x.bened}%</b> max HP each turn, <b>+${x.bened}%</b> every 2nd turn. At full HP: next attack <b>+${x.bened > 5 ? 8 : 5}</b> damage.`];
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
      const q = e.m2bb = e.m2bb || {pct:0, ticks:0, by:h.id}; q.pct += X; q.by = h.id; if(!PREVIEW) try { statAdd(h, 'debuff', X, 'benedBurn'); } catch(er){}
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

/* Celestial-Regel (01.12.): bedingte Heilung wird im Wrath zu bedingtem Schaden, die Bedingung gilt dem gegnerischen Ziel.
   Divine Intervention (Ziel unter 50 % HP), Blessing of the Stars / Seraph's Blessing (Ziel bei voller HP),
   Astral Convergence (schon ein Heileffekt in diesem Zug, Wrath-Zähler des Helden), Divine Rebirth (Ziel stirbt -> Held Strength).
   Der Zusatzschaden kommt auf s.dmg und bekommt damit Wrath +50 % und alle Schadens-Edelsteine wie der Grundwert. */
{ const _co = cndOn; cndOn = function(key, n){
    if(key === 'tFull'){ const x = CND_CTX; if(!x || !x.live) return false; return cndTargets().some(e => e.hp >= e.maxHp); }
    return _co.apply(this, arguments); }; }
{ const _pre = m2Pre; m2Pre = function(h, c, s, d, target, recipient){
    const MX = _pre.apply(this, arguments); CEL_BON = 0;
    try { if(d.cel && s.wrathConv && s.dmg > 0){
      const x = s.ax || {}, t = target && !target.hero ? target : null, M = h.m2; let bon = 0;
      if(x.lowBonus && t && t.hp < t.maxHp / 2) { s.dmg += x.lowBonus; bon = x.lowBonus; }                 // Divine Intervention
      if(x.fullPow && t && t.hp >= t.maxHp) { s.dmg += x.fullPow; bon = x.fullPow; }                      // Blessing of the Stars, Seraph's Blessing
      if(x.convBonus && M && M.heals > 0) { s.dmg += x.convBonus; bon = x.convBonus; }                      // Astral Convergence
      CEL_BON = bon;
    } } catch(e){}
    return MX; }; }
{ const _mp2 = m2Post; m2Post = async function(h, c, s, d, MX, target, recipient){
    let r; try { r = await _mp2.apply(this, arguments); } finally { CEL_BON = 0; }
    try { const x = s.ax || {}; if(x.rebirth && s.wrathConv && target && !target.hero && (target.dead || target.hp <= 0) && !h.dead) applyStatus(h, 'strength', x.rebirth); } catch(e){}
    return r; }; }
{ const _t = (k, f) => { const o = CARDS[k].txt; CARDS[k].txt = function(s, x, b){ return s.wrathConv ? f(s, x, b) : o.apply(this, arguments); }; };
  _t('divineinterv', (s, x, b) => [cnd(cndOn('tLow'), `If the target is below 50% HP: deal ${m2v(x.lowBonus, b('lowBonus'))} more damage.`)]);
  _t('astralconv', (s, x, b) => [cnd(cndOn('healFx'), `If you already triggered a healing effect this turn: deal ${m2v(x.convBonus, b('convBonus'))} more damage.`)]);
  for(const k of ['starblessing', 'seraphblessing']) _t(k, (s, x, b) => [cnd(cndOn('tFull'), `If the target has full HP: deal ${m2v(x.fullPow, b('fullPow'))} more damage.`)]);
  _t('thousandyears', (s, x, b) => [`Apply Radiant Burn for <b>${x.hotT}</b> turns, dealing <b>${m2v(x.hotPct, b('hotPct'))}%</b> of the target's max HP each turn.`]);
  _t('divinerebirth', (s, x, b) => [cnd(cndOn('kill'), `If this kills the target: the hero deals ${m2v(x.rebirth, b('rebirth'))} more damage per hit for the rest of the fight.`)]); }
{ const _mk2 = m2Keywords; m2Keywords = function(c, s, d, add){
    const x = s.ax || {}, noEmp = s.wrathConv && x.fullPow && !x.promise && !x.hotPow;
    return _mk2.call(this, c, s, d, noEmp ? n => { if(n !== 'Empower') add(n); } : add); }; }

/* Wrath: Keywords der umgewandelten Heil-über-Zeit-Karten (Thousand Years, Dawn-Zeile) = Radiant Burn statt Heal over Time/Empower */
{ const _mk3 = m2Keywords; m2Keywords = function(c, s, d, add){
    const x = s.ax || {};
    if(!(s.wrathConv && (x.hotPct || x.hot || x.gemHot))) return _mk3.apply(this, arguments);
    const r = _mk3.call(this, c, s, d, n => { if(n === 'Heal over Time' && !x.bened && !x.hymn && !x.constel && !x.regrow) return; if(n === 'Empower' && x.hotPow) return; add(n); });
    add('Radiant Burn'); return r; }; }

/* Wrath: Patient Light – Retain-Bonus ist Schaden statt Heilung (01.12.) */
{ const _pl = CARDS.c3_patientlight.c3txt; CARDS.c3_patientlight.c3txt = function(s, x, b){ const r = _pl.apply(this, arguments); return s.wrathConv ? r.map(t => t.replace('heal per turn retained', 'damage per turn retained')) : r; }; }

/* ===== Celestial: Poison-/Burn-/Ice-Edelsteine auf Heilkarten wirken nur im Wrath (11.12.) =====
   Im Wrath ist das Ziel ein Gegner: der Edelstein gibt den Stapel ganz normal auf das Ziel (auch auf Karten mit "Angriffe, die sie verstärkt"-Übertrag, z. B. A Thousand Years of Light).
   Ausserhalb Wrath (Heilung auf Helden) gibt der Edelstein NIE einen Debuff auf Helden: die Zahl steht nur als graue Bedingungszeile "In Wrath: apply X Poison." (s.celWr).
   Karten mit Übertrag (Angriffe des Ziels tragen den Stapel) behalten ihn ausserhalb Wrath und bekommen zusätzlich die Wrath-Zeile. */
const CEL_GD = ['poison', 'burn', 'ice'];
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try { if(!s || !c || !c.gems || !c.gems.some(g => CEL_GD.includes(g.type))) return s;
      const d = CARDS[c.key]; if(!d || d.char !== 'mage' || d.spec !== 'celestial') return s;
      const x = s.ax || {}, healy = !!(s.heal || s.healAll || x.hot || x.hotPct || x.bened || x.hymn || x.regrow || x.constel);
      if(!healy || s.dmg || s.dmgMax) return s;
      if(s.wrathConv){                                                                  // Wrath: Übertrag -> direkter Stapel auf das Gegnerziel
        const cr = s.carry; if(cr && (cr.poison || cr.burn || cr.ice)){
          for(const k of CEL_GD) if(cr[k]) s[k] = (s[k] || 0) + cr[k];
          const r = {...cr}; for(const k of CEL_GD) delete r[k]; s.carry = Object.values(r).some(v => v) ? r : null; }
        return s; }
      const base = _st.call(this, {...c, gems:c.gems.filter(g => !CEL_GD.includes(g.type))}), W = {};
      for(const k of CEL_GD){ const v = s.carry && s.carry[k] ? s.carry[k] : Math.max(0, (s[k] || 0) - (base[k] || 0));
        if(v > 0) W[k] = v; if(!(s.carry && s.carry[k])) s[k] = base[k] || 0; }
      if(Object.keys(W).length) s.celWr = W; } catch(e){}
    return s; }; }
{ const _dp = m2DescPost; m2DescPost = function(c, s, d, L){
    _dp.apply(this, arguments);
    try { const W = s && !s.wrathConv && s.celWr; if(!W) return;
      const nm = {poison:'Poison', burn:'Burn', ice:'Ice'}, tg = (s.healAll || (s.ax && s.ax.healAll)) ? ' to ALL enemies' : '';
      L.push(cnd(cndOn('wrath'), `In Wrath: ${CEL_GD.filter(k => W[k]).map(k => `<b>${W[k]}</b> ${nm[k]}`).join(' and ')}${tg}.`)); } catch(e){}
  }; }
/* kürzerer Übertrag-Satz auf Celestial-Heilkarten (Platz für die Wrath-Zeile) */
{ const _cl = c3CarryLine; c3CarryLine = function(s){ const r = _cl.apply(this, arguments); return s && s.celWr && typeof r === 'string' ? r.replace(/Attacks it boosts also (apply [^.]*?) per hit/, 'Boosted hits $1') : r; }; }
