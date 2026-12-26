/* ===== Diss Rapper: 8 neue Karten (17.12.) =====
   Clean Version (Uncommon), Triple Threat, Shots Fired (Rare), Royalties, Rap Sheet, Crew Love (Epic), Exposed, Hype Man (Legendary).
   Entscheidungen des Nutzers: Triple Threat statt Wildcard (Burn, Poison und Ice); Exposed zaehlt PRO STAPEL (5, Limit 300 / 400 mit Upgrade);
   Hype Man gibt Hype (= Cheer, eigener Glossar-Eintrag); Clean Version zaehlt auch Shutdown- und Shots-Fired-Stapel; Royalties zaehlt auch Encore, max. 2 Energie pro Zug.
   Geladen VOR gem_vals.js, damit die Werte je Variante (Normal/Upgrade/Foil/Foil+Upgrade) innen liegen und die Edelstein-Huellen sie danach skalieren. Edelstein-Regeln: dissrap2_gems.js (nach gem_lines.js).
   Koop: rng nur beim Aufloesen in der festen Reihenfolge, alle Zaehler als Held-Felder (kein Math.random, keine Zeit). */
const DRI = inner => `<svg width="18" height="18" viewBox="0 0 54 54">${inner}</svg>`;
Object.assign(SVG, {
  drShotsIcon: DRI(`<path d="M27 27 L10 12 M27 27 L44 14 M27 27 L42 42" stroke="#ffe27a" stroke-width="2.4" stroke-dasharray="3 3" stroke-linecap="round"/><circle cx="27" cy="27" r="11" fill="#ff7a3a" stroke="#5a2008" stroke-width="2.2"/><circle cx="9" cy="11" r="6" fill="#ffb070" stroke="#5a2008" stroke-width="2"/><circle cx="45" cy="13" r="6" fill="#ffb070" stroke="#5a2008" stroke-width="2"/><circle cx="43" cy="43" r="6" fill="#ffb070" stroke="#5a2008" stroke-width="2"/><path d="M22 23 Q26 20 30 23" stroke="#fff3d0" stroke-width="2.2" fill="none" stroke-linecap="round"/>`),
  drRoyalIcon: DRI(`<circle cx="27" cy="27" r="22" fill="#ffcf3a" stroke="#7a5a10" stroke-width="2.4"/><circle cx="27" cy="27" r="16" fill="none" stroke="#b8861a" stroke-width="1.6"/><path d="M30 8 L18 30 H26 L22 46 L38 22 H29Z" fill="#fff6c0" stroke="#7a5a10" stroke-width="2" stroke-linejoin="round"/><path d="M12 14 Q16 9 22 8" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".8"/>`),
  drHypeManIcon: DRI(`<path d="M8 22 L30 12 V42 L8 32Z" fill="#ff7a3a" stroke="#5a2008" stroke-width="2.2" stroke-linejoin="round"/><rect x="3" y="21" width="9" height="12" rx="2" fill="#c84a1a" stroke="#5a2008" stroke-width="2"/><path d="M14 33 L17 46 H24 L22 38" fill="#ffd0a0" stroke="#5a2008" stroke-width="2" stroke-linejoin="round"/><path d="M36 18 Q42 27 36 36 M41 13 Q50 27 41 41" stroke="#ffe27a" stroke-width="2.6" fill="none" stroke-linecap="round"/>`),
  drApplIcon: DRI(`<path d="M27 5 C36 17 45 25 45 34 A18 18 0 0 1 9 34 C9 25 18 17 27 5Z" fill="#a85ae0" stroke="#3a1a5a" stroke-width="2.2"/><path d="M27 24 V42 M18 33 H36" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/><path d="M17 26 Q20 20 25 15" stroke="#e0c0ff" stroke-width="2.2" fill="none" stroke-linecap="round"/>`),
});
const DR_ROYAL_CAP = 2;                                              // Royalties: hoechstens 2 Energie pro Zug (alle Kopien zusammen)
const DR_NOCOUNT = new Set(['taunted', 'sgShut', 'hShut', 'frozen', 'corruptedMind']);   // reine Markierungen: keine Debuff-Stapel
const drVar = c => isFoil(c) ? (c.upgraded ? 3 : 2) : (c.upgraded ? 1 : 0);          // 0 Normal, 1 Upgrade, 2 Foil, 3 Foil+Upgrade
/* Werte je Variante (Entwurf 17.12. + Entscheidungen des Nutzers) */
const DR_T = {
  drshots:    {n:[1, 1, 2, 2]},
  drroyal:    {n:[1, 2, 1, 2], draw:[0, 0, 1, 1]},
  drcrewlove: {cost:[3, 2, 3, 2], w:[1, 1, 2, 2]},
  drrapsheet: {per:[2, 2, 3, 3], spl:[0, 1, 0, 1]},
  drexposed:  {per:[5, 7, 8, 11], cap:[300, 400, 300, 400]},
  drhypeman:  {n:[2, 3, 2, 3], ch:[1, 1, 2, 2]},
};
const drNote = (head, item, who) => { try { if(typeof shNote === 'function' && shOn()) shNote({tag:'dr', head, mid:': ', item, who:who ? histName(who) : undefined}); } catch(e){} };
const drIsDebuff = k => (ENEMY_DEBUFFS.includes(k) || DEBUFF_SET.has(k)) && !DR_NOCOUNT.has(k);
const drLabel = k => STATUS_LABEL[k] || (STATUS[k] && STATUS[k].label) || k;
const drTxtN = (v, base) => SGV(v, base);

sgAdd({
  drcleanver: {name:'Clean Version', rarity:'uncommon', dr:true, cost:2, type:'skill', ax:{drCleanVer:1}, up:{ax:{drCleanVer:1}}, upText:'Cleanse 2 stacks per stack',
    txt:(s, x, b) => { const L = [`Cleanse ${drTxtN(x.drCleanVer, b('drCleanVer'))} debuff stack${x.drCleanVer > 1 ? 's' : ''} per debuff stack you applied this round.`];
      if(sgLive()){ const n = (CND_CTX.h.status.drAppl || 0); L.push(cnd(n > 0, `Applied: <b>${n}</b>.`)); } return L; }},
  drtriple:   {name:'Triple Threat', rarity:'rare', dr:true, cost:1, type:'skill', poison:1, burn:1, ice:1, up:{poison:1, burn:1, ice:1}, upText:'2 of each'},
  drshots:    {name:'Shots Fired', rarity:'rare', dr:true, cost:3, type:'buff', buff:{key:'drShots', n:1}, buffText:'Whenever you apply a debuff to an enemy, also apply it to 1 other random enemy. Each copy gives 1 Boo.', up:{cost:-1}, upText:'Costs 2'},
  drroyal:    {name:'Royalties', rarity:'epic', dr:true, cost:3, type:'buff', buff:{key:'drRoyal', n:1}, ax:{drRoyalDraw:0}, buffText:'Whenever you trigger Ovation, Shutdown or Tumult, gain 1 Energy (max 2 per turn).', up:{buffN:1}, upText:'2 Energy'},
  drrapsheet: {name:'Rap Sheet', rarity:'epic', dr:true, cost:3, type:'attack', dmg:1, ax:{drRapPer:2, drRapMax:10}, up:{ax:{drRapSplash:1}}, upText:'Also copies the debuffs to its neighbors',
    txt:(s, x, b) => x.drRapSplash ? ['<b class="up">Then copy its debuffs to its neighbors.</b>'] : []},
  drcrewlove: {name:'Crew Love', rarity:'epic', dr:true, cost:3, type:'skill', ax:{drCrewCl:1, drCrewWard:1}, up:{cost:-1}, upText:'Costs 2',
    txt:(s, x, b) => ['Cleanse 1 debuff.', `Gain ${drTxtN(x.drCrewWard, b('drCrewWard'))} Ward.`]},
  drexposed:  {name:'Exposed', rarity:'legendary', dr:true, cost:4, type:'attack', dmg:1, ax:{drExpPer:5, drExpCap:300}, up:{ax:{drExpPer:2, drExpCap:100}}, upText:'7 per stack, max 400',
    txtPre:() => ['Remove all buffs and debuffs from the target.']},
  drhypeman:  {name:'Hype Man', rarity:'legendary', dr:true, cost:3, type:'buff', buff:{key:'drHypeMan', n:2}, ax:{drHypeCh:1}, buffText:'At turn start, each hero loses 2 stacks of a random debuff. Gain 1 Hype per debuff fully removed.', up:{buffN:1}, upText:'3 stacks'},
}, 'dissrapper');
for(const k of ['drcleanver', 'drtriple', 'drshots', 'drroyal', 'drrapsheet', 'drcrewlove', 'drexposed', 'drhypeman']) CARDS[k].art = () => SVG['card_' + k];

/* ---------------- Status (Powers) ---------------- */
Object.assign(STATUS, {
  drShots:   {icon:'drShotsIcon', tip:n => `Shots Fired: whenever you apply a debuff to an enemy, also apply it to ${n} other random enem${n > 1 ? 'ies' : 'y'} (stacks add up). Each copy gives +1 Boo and does not copy again.`},
  drRoyal:   {icon:'drRoyalIcon', tip:(n, u) => `Royalties: whenever you trigger Ovation, Shutdown or Tumult (also through Curtain Call), gain ${n} Energy${u && u.drRoyalDraw ? ` and draw ${u.drRoyalDraw} card${u.drRoyalDraw > 1 ? 's' : ''}` : ''}. At most ${DR_ROYAL_CAP} Energy per turn from Royalties in total, however many you play (stacks add up).`},
  drHypeMan: {icon:'drHypeManIcon', tip:(n, u) => `Hype Man: at the start of your turn, each hero loses ${n} stacks of a random debuff. Gain ${(u && u.drHypeCh) || 1} Hype for each debuff that is fully removed (stacks add up).`},
  drAppl:    {icon:'drApplIcon', locked:true, tip:n => `Clean Version: you applied ${n} debuff stack${n > 1 ? 's' : ''} this round (also from Shutdown and Shots Fired). Resets at the start of your turn.`},
});
Object.assign(STATUS_LABEL, {drShots:'Shots Fired', drRoyal:'Royalties', drHypeMan:'Hype Man', drAppl:'Debuffs applied'});
try { LOCKED_BUFFS.add('drAppl'); ['drShots', 'drRoyal', 'drHypeMan', 'drAppl'].forEach(k => RADIUS_NO_BUFF.add(k)); SG_NOT_BUFF.add('drAppl'); } catch(e){}
GLOSS_STATUS.push(
  ['sgHypeIcon', 'Hype', 'Diss Rapper: the cheering side of the crowd. Gaining 1 Hype gives 1 Cheer (Ovation at 10, Tumult with Boo). The Hype side of a Choose card is for heroes.'],
  ['drShotsIcon', 'Shots Fired', 'Diss Rapper power: whenever you apply a debuff to an enemy, also apply it to other random enemies. Stacks add up. Each copy gives +1 Boo and does not copy again, and Shutdown and Cancel Culture are not copied.'],
  ['drRoyalIcon', 'Royalties', 'Diss Rapper power: whenever you trigger Ovation, Shutdown or Tumult (also through Curtain Call), gain Energy. At most 2 Energy per turn from Royalties in total, however many you play.'],
  ['drHypeManIcon', 'Hype Man', 'Diss Rapper power: at the start of your turn, each hero loses stacks of one random debuff. Every debuff that is fully removed gives Hype. A debuff that only loses some stacks gives nothing.'],
  ['drApplIcon', 'Debuffs applied', 'Counts the debuff stacks the Diss Rapper applied this round, including Shutdown and Shots Fired copies. Clean Version cleanses one stack per counted stack. Resets at the start of his turn.'],
);
Object.assign(KW_TERMS, {'Hype':['Hype'], 'Choose':['Diss'], 'Shots Fired':[], 'Royalties':[], 'Hype Man':[], 'Debuffs applied':[]});
try { KW_SCAN = null; } catch(e){}

/* ---------------- Werte je Variante (stats) ---------------- */
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try {
      const T = c && DR_T[c.key];
      if(T){
        const vi = drVar(c), b = _st.call(this, {...c, gems:[]});
        if(T.cost){ s.cost += T.cost[vi] - b.cost; delete s.foilCost; }
        if(T.n && s.buff && b.buff){ s.buff = {...s.buff, n:s.buff.n + T.n[vi] - b.buff.n}; delete s.buff.n0; }
        if(s.ax){ const x = {...s.ax};
          if(T.w) x.drCrewWard = T.w[vi];
          if(T.draw){ x.drRoyalDraw = T.draw[vi]; }
          if(T.ch) x.drHypeCh = T.ch[vi];
          if(T.per && c.key === 'drrapsheet'){ x.drRapPer = T.per[vi]; x.drRapSplash = T.spl[vi]; }
          if(T.per && c.key === 'drexposed'){ x.drExpPer = T.per[vi]; x.drExpCap = T.cap[vi]; }
          s.ax = x; }
        if(c.key === 'drrapsheet' || c.key === 'drexposed') s.dmg -= (b.dmg - 1);       // Foil hebt das Grund-dmg 1 auf 2: zurueck. dmg = 1 + Edelstein-Schaden (der Rest ist der Stapel-Schaden in krHit)
      }
    } catch(e){ console.error(e); }
    return s; }; }

/* ---------------- Kartentext ---------------- */
const drCap = (re, str, fn) => str.replace(re, fn);
{ const _cd = cardDesc; cardDesc = function(c){
    let out = _cd.apply(this, arguments);
    try {
      const d = c && CARDS[c.key]; if(!d || !d.dr) return out;
      const s = stats(c);
      if(c.key === 'drcleanver') out = out.replace('<span class="tgt">Self only</span>', '<span class="tgt">Random hero</span>');
      if(c.key === 'drcrewlove') out = out.replace(/<span class="tgt">[^<]*<\/span>/, '<span class="tgt">ALL heroes</span>');
      if(c.key === 'drrapsheet' || c.key === 'drexposed'){
        // Standardzeile "Deal N damage" = 1 + Edelstein-Schaden. Ohne Edelstein entfaellt sie, mit Edelstein steht nur der flache Teil (N-1) da, danach der Stapel-Teil wie bei Punchline.
        const x = s.ax || {}, F = s.dmg - 1, hp = s.hits > 1 ? (s.hits === 2 ? ' <b class="up">twice</b>' : ` <b class="up">${s.hits}</b> times`) : '';
        const rap = c.key === 'drrapsheet';
        const ph = F > 0 && s.hits > 1 ? ' per hit' : '';
        const P = rap ? `damage per debuff stack on the target${ph} (max <b>${x.drRapMax}</b> per debuff)` : `damage per stack removed${ph} (max ${drTxtN(x.drExpCap, CARDS[c.key].ax.drExpCap)})`;
        const per = drTxtN(rap ? x.drRapPer : x.drExpPer, CARDS[c.key].ax[rap ? 'drRapPer' : 'drExpPer']);
        const rx = /Deal <b[^>]*>\d+<\/b> damage(?: <b[^>]*>(?:\d+)<\/b> times| twice)?\.(<br>)?/;
        const m = out.match(rx);
        if(m){
          if(F > 0) out = out.replace(rx, t => t.replace(/(Deal <b[^>]*>)\d+(<\/b>)/, `$1${F}$2`).replace(/<br>$/, '') + ` +${per} ${P}. ` + (m[1] || ''));
          else out = out.replace(rx, `Deal ${per} ${P}${hp}. ` + (m[1] || ''));
        }
      }
      if(c.key === 'drtriple'){
        const rx = nm => new RegExp(`Apply (<b[^>]*>\\d+</b>) (?:<span class="kwy">)?${nm}(?:</span>)?\\.(?:<br>)?`);
        const got = {}; for(const nm of ['Burn', 'Poison', 'Ice']){ const m = out.match(rx(nm)); if(m){ got[nm] = m[1]; out = out.replace(rx(nm), ''); } }
        if(got.Burn && got.Poison && got.Ice){
          const K = w => `<span class="kwy">${w}</span>`;
          out = `Apply ${got.Burn} ${K('Burn')}, ${got.Poison} ${K('Poison')} and ${got.Ice} ${K('Ice')}.` + out;
        }
      }
      if(d.buff && s.buff){
        const n = s.buff.n, bn = d.buff.n, K = w => `<span class="kwy">${w}</span>`, up = (v, base) => v > base ? `<b class="up">${v}</b>` : `${v}`;
        let t = null;
        if(c.key === 'drshots') t = `Whenever you apply a debuff to an enemy, also apply it to ${n === 1 ? '1 other random enemy' : `<b class="up">${n}</b> other random enemies`}.`;
        if(c.key === 'drroyal'){ const dr = (s.ax && s.ax.drRoyalDraw) || 0; t = `Whenever you trigger ${K('Ovation')}, ${K('Shutdown')} or ${K('Tumult')}, gain ${n > 1 ? `<b class="up">${n}</b>` : n} Energy (max 2 per turn)${dr ? ` <b class="up">and draw ${dr} card${dr > 1 ? 's' : ''}</b>` : ''}.`;
          if(sgLive() && CND_CTX.h.status.drRoyal) t += ' ' + cnd(true, 'Stacks: max 2 per turn in total.'); }
        if(c.key === 'drhypeman'){ const ch = (s.ax && s.ax.drHypeCh) || 1; t = `At turn start, each hero loses ${n > 2 ? `<b class="up">${n}</b>` : n} stacks of a random debuff. Gain ${ch > 1 ? `<b class="up">${ch}</b>` : ch} ${K('Hype')} per debuff fully removed.`; }
        if(t) out = out.replace(/(<b class="buffline">Until the end of the fight:<\/b> )[\s\S]*?(?=\s*Gain <b[^>]*>\d+<\/b> (?:<span[^>]*>)?(?:Block|Energy|Ward|Cheer)|\s*<span class="kwy">Stoneskin<\/span>:|\s*Draw <b[^>]*>\d+<\/b> cards?|\s*(?:Hits|Adds|Heal) <b[^>]*>|\s*<i class="up">|\s*<span class="cnd|\s*<b class="vanishkw">|$)/, (m, a1) => a1 + t);   /* Gem-Zeilen (Block, Draw, Energy, Twice) nicht mit ersetzen */
        if(t){ const tw = out.match(/<i class="up">(?:Twice|\d+ times):<\/i>/); if(tw){ out = out.replace(tw[0] + ' ', '').replace(tw[0], '').replace(/(<b class="buffline">)/, tw[0] + ' $1'); } }   /* "Twice:" gehoert vor die Zeile, nicht dahinter */
      }
    } catch(e){ console.error(e); }
    return out; }; }

/* ---------------- Debuff-Zaehler (Clean Version) und Shots Fired ---------------- */
const drHasCV = h => { for(const L of [h.deck, h.hand, h.draw, h.discard]) if((L || []).some(c => c.key === 'drcleanver')) return true; return false; };
function drCount(a, n){
  if(a.drApplR !== S.round){ a.drApplR = S.round; a.drApplN = 0; }
  a.drApplN += n;
  if(drHasCV(a)){ a.status.drAppl = a.drApplN; if(!PREVIEW) updateUnit(a); }
}
function drShotsCopy(a, u, key, gain){
  const n = a.status.drShots || 0;
  if(!(n > 0) || S._drShots || S._drSkip > 0) return;
  const L = alive().filter(e => e !== u && !e.dead); if(!L.length) return;
  S._drShots = true;
  try {
    const picks = []; for(let i = 0; i < n && L.length; i++) picks.push(L.splice(Math.floor(rng() * L.length), 1)[0]);
    const cp = sgCp();
    for(const e of picks){ const v = e.status[key] || 0; applyStatus(e, key, gain); cp.n++; { const o = cp.m.get(e) || {}; o[key] = (o[key] || 0) + Math.max(0, (e.status[key] || 0) - v); cp.m.set(e, o); } sgFx(() => sgSoundWaveFx(a, e, '#ff7a3a')); drNote('Shots Fired', `${drLabel(key)} ${gain} on ${histName(e)}`, a); }
  } finally { S._drShots = false; }
}
{ const _as = applyStatus; applyStatus = function(u, key, n){
    let a = null, before = 0;
    try { a = S.actor; if(u && !u.hero && !u.dead && n > 0 && a && a.hero && a.spec === 'dissrapper' && S.phase === 'hero' && !S.dotTick && drIsDebuff(key)) before = u.status[key] || 0; else a = null; } catch(e){ a = null; }
    const r = _as.apply(this, arguments);
    if(a){ try { const after = u.status[key] || 0; const gain = after > before ? after - before : (after < before ? n : 0);   // Ice: 10 Stapel = Frozen setzt die Zahl zurueck, zaehlt trotzdem
      if(gain > 0){ drCount(a, gain); drShotsCopy(a, u, key, gain); } } catch(e){ console.error(e); } }
    return r; }; }

/* ---------------- Treffer: Rap Sheet und Exposed ---------------- */
function drStrip(h, t){                                              // Exposed: alle entfernbaren Buffs/Debuffs, ohne Unremovable (locked); Shutdown-Buffs mit
  let cnt = 0, kinds = 0; const list = [];
  const take = (k, n) => { cnt += n; kinds++; list.push(`${drLabel(k)} ${n}`); };
  for(const k of plEnemyBuffs(t)){ if(DR_NOCOUNT.has(k)) continue; const n = t.status[k]; delete t.status[k]; take(k, n); }
  for(const k of sgEnemyDebuffKeys(t)){ if(DR_NOCOUNT.has(k) || isLockedBuff(t, k)) continue; const n = t.status[k]; delete t.status[k]; take(k, n); }
  if(t.sgShutSaved){ for(const k in t.sgShutSaved){ if(k === '_passive') continue; const n = t.sgShutSaved[k]; if(n > 0 && !isLockedBuff(t, k)){ take(k, n); delete t.sgShutSaved[k]; } } }
  if(cnt && !PREVIEW) updateUnit(t);
  return {cnt, kinds, list};
}
{ const _hit = krHit; krHit = function(h, s, t, K, amount){
    amount = _hit.apply(this, arguments);
    try {
      const x = s && s.ax;
      if(h && h.hero && x && K && K.atk && (x.drRapPer || x.drExpPer)){
        let add = 0;
        if(x.drRapPer){ for(const k of sgEnemyDebuffKeys(t)){ if(DR_NOCOUNT.has(k)) continue; add += Math.min((x.drRapPer || 0) * (t.status[k] || 0), x.drRapMax || 10); } }
        else {
          K.drX = K.drX || new Map();
          let r = K.drX.get(t);
          if(!r){ r = drStrip(h, t); r.dmg = Math.min(x.drExpPer * r.cnt, x.drExpCap); K.drX.set(t, r);
            if(r.cnt > 0) drNote('Exposed', `${histName(t)}: ${r.cnt} stack${r.cnt > 1 ? 's' : ''} removed (${r.list.slice(0, 5).join(', ')}${r.list.length > 5 ? ' …' : ''}), ${r.dmg} damage`, h);
            else drNote('Exposed', `${histName(t)}: nothing to remove`, h); }
          add = r.dmg;
        }
        amount = h.status.sgOvation ? Math.round(amount + (add - 1) * sgOvMul(h)) : amount + add - 1;     // Grund-dmg 1 entfaellt; Ovation wirkt auch auf den Stapel-Schaden
        if(amount < 0) amount = 0;
      }
    } catch(e){ console.error(e); }
    return amount; }; }

/* ---------------- Nach dem Ausspielen ---------------- */
function drCleanse(per, n){                                          // je Stapel: ein zufaelliger Held mit Debuff verliert `per` Stapel (Unremovable bleibt)
  const lost = new Map(); let total = 0;
  for(let i = 0; i < n; i++){
    const L = living().filter(u => HERO_DEBUFF_KEYS.some(k => (u.status[k] || 0) > 0 && !isLockedBuff(u, k)));
    if(!L.length) break;
    const u = pick(L);
    for(let j = 0; j < per; j++){
      const ks = HERO_DEBUFF_KEYS.filter(k => (u.status[k] || 0) > 0 && !isLockedBuff(u, k)); if(!ks.length) break;
      const k = pick(ks); u.status[k]--; if(u.status[k] <= 0) delete u.status[k]; total++;
      const m = lost.get(u) || {}; m[k] = (m[k] || 0) + 1; lost.set(u, m);
    }
  }
  lost.forEach((m, u) => { const nn = Object.values(m).reduce((a, b) => a + b, 0); sgFloat(u, `Cleansed ${nn}`, 'heal-f'); sgFx(() => sgCleanseFx(u)); if(!PREVIEW) updateUnit(u); });
  return {total, lost};
}
{ const _kp = krPost; krPost = async function(h, c, s, d, K){
    const x = s.ax || {};
    if(x.sgCancel){ S._drSkip = (S._drSkip || 0) + 1; }
    try { await _kp.apply(this, arguments); } finally { if(x.sgCancel) S._drSkip--; }
    if(h.dead || h.spec !== 'dissrapper') return;
    try {
      /* Powers: Zusatzwerte als Held-Felder (addieren sich) */
      if(d.buff && d.buff.key === 'drRoyal' && x.drRoyalDraw) h.drRoyalDraw = (h.drRoyalDraw || 0) + x.drRoyalDraw;
      if(d.buff && d.buff.key === 'drHypeMan') h.drHypeCh = (h.drHypeCh || 0) + (x.drHypeCh || 1);
      if(d.buff && (d.buff.key === 'drRoyal' || d.buff.key === 'drHypeMan') && !PREVIEW) updateUnit(h);
      /* Clean Version, Crew Love, Rap Sheet (Upgrade): Buff-/Debuff-Zuwachs zaehlt fuer Cheer/Boo wie bei jeder Karte */
      const snap = (x.drCrewCl || x.drRapSplash) ? sgSnap() : null;
      if(x.drCleanVer){
        const n = h.drApplR === S.round ? (h.drApplN || 0) : 0;
        const r = drCleanse(x.drCleanVer, n);
        if(n > 0) drNote('Clean Version', r.total ? `${r.total} debuff stack${r.total > 1 ? 's' : ''} cleansed (${n} applied this round)` : `nothing to cleanse (${n} applied this round)`, h);
        else sgFloat(h, 'No debuffs applied yet', 'status-f');
        if(!PREVIEW) await sleep(180);
      }
      if(x.drCrewCl){
        const L = living().slice(); let any = 0;
        for(const u of L){ if(HERO_DEBUFF_KEYS.some(k => (u.status[k] || 0) > 0 && !isLockedBuff(u, k))){ sgCleanse(u, 1); any++; } }
        for(const u of L) applyStatus(u, 'gmWard', x.drCrewWard);
        sgFx(() => L.forEach(u => sgHypeFx(h, u)));
        drNote('Crew Love', `${any} hero${any === 1 ? '' : 'es'} cleansed, ALL heroes +${x.drCrewWard} Ward`, h);
        if(!PREVIEW) await sleep(200);
      }
      if(x.drRapSplash){
        const tg = K.sgTarget;
        if(tg && !tg.hero && !tg.dead){
          const D = sgEnemyDebuffKeys(tg).filter(k => !DR_NOCOUNT.has(k)), nb = withNeighbors(tg, 2).slice(1);
          S._drSkip = (S._drSkip || 0) + 1;
          try { for(const e of nb) for(const k of D) applyStatus(e, k, tg.status[k]); } finally { S._drSkip--; }
          if(nb.length && D.length){ sgFx(() => nb.forEach(e => sgDissFx(h, e))); drNote('Rap Sheet', `${D.map(drLabel).join(', ')} copied to ${nb.map(histName).join(', ')}`, h); }
        }
      }
      if(snap){ const dc = sgDiffCount(snap); if(dc.cheer || dc.boo) sgGain(h, dc.cheer, dc.boo); await sgCheckThresholds(h); }
    } catch(e){ console.error(e); }
}; }

/* ---------------- Royalties: Ovation, Shutdown, Tumult (auch ueber Encore!) ---------------- */
function drRoyalTrigger(h, what){
  if(!h || h.dead || h.spec !== 'dissrapper' || !(h.status.drRoyal > 0)) return;
  const left = DR_ROYAL_CAP - (h.drRoyalGot || 0), room = MAX_SAVED_ENERGY - h.energy;
  const g = Math.max(0, Math.min(h.status.drRoyal, left, room));
  if(g > 0){ h.energy += g; h.drRoyalGot = (h.drRoyalGot || 0) + g; sgFloat(h, `+${g} Energy`, 'blk'); }
  const dr = h.drRoyalDraw || 0; if(dr > 0 && g > 0) drawCards(h, dr);
  drNote('Royalties', g > 0 ? `${what}: +${g} Energy${dr && g > 0 ? `, draw ${dr}` : ''} (${h.drRoyalGot}/${DR_ROYAL_CAP} this turn)` : `${what}: no Energy left this turn (${h.drRoyalGot || 0}/${DR_ROYAL_CAP})`, h);
  if(!PREVIEW) updateUnit(h);
}
{ const _o = sgOvation; sgOvation = async function(h){ const r = await _o.apply(this, arguments); drRoyalTrigger(h, 'Ovation'); return r; }; }
{ const _o = sgShutdown; sgShutdown = async function(h){ S._drSkip = (S._drSkip || 0) + 1; let r; try { r = await _o.apply(this, arguments); } finally { S._drSkip--; } drRoyalTrigger(h, 'Shutdown'); return r; }; }
{ const _o = sgTumult; sgTumult = async function(h){ const r = await _o.apply(this, arguments); drRoyalTrigger(h, 'Tumult'); return r; }; }

/* ---------------- Zugbeginn: Hype Man, Zaehler zuruecksetzen; Kampfende ---------------- */
function drHypeMan(h){
  const n = h.status.drHypeMan, ch = h.drHypeCh || 1; let gain = 0, cut = [];
  for(const u of living().slice()){
    const ks = HERO_DEBUFF_KEYS.filter(k => (u.status[k] || 0) > 0 && !isLockedBuff(u, k)); if(!ks.length) continue;
    const k = pick(ks), have = u.status[k], m = Math.min(n, have);
    if(m >= have){ delete u.status[k]; gain += ch; cut.push(`${drLabel(k)} (${histName(u)}) removed`); } else { u.status[k] = have - m; cut.push(`${drLabel(k)} −${m} (${histName(u)})`); }
    sgFloat(u, `${drLabel(k)} −${m}`, 'heal-f'); sgFx(() => sgCleanseFx(u)); if(!PREVIEW) updateUnit(u);
  }
  if(gain > 0){ sgGain(h, gain, 0); sgFx(() => sgHypeFx(h, h)); }
  if(cut.length) drNote('Hype Man', `${cut.join(', ')}${gain ? `, +${gain} Hype` : ''}`, h);
}
{ const _ts = krTurnStart; krTurnStart = function(h){
    _ts.apply(this, arguments);
    try { if(h && h.spec === 'dissrapper'){ h.drRoyalGot = 0; h.drApplN = 0; h.drApplR = S.round; delete h.status.drAppl; if(!h.dead && h.status.drHypeMan > 0) drHypeMan(h); } } catch(e){ console.error(e); }
  }; }
{ const _fs = krFightStart; krFightStart = function(h){ _fs.apply(this, arguments); if(h) for(const k of ['drRoyalGot', 'drApplN', 'drApplR', 'drRoyalDraw', 'drHypeCh']) delete h[k]; }; }
{ const _fe = krFightEnd; krFightEnd = function(h){ _fe.apply(this, arguments); if(h){ for(const k of ['drRoyalGot', 'drApplN', 'drApplR', 'drRoyalDraw', 'drHypeCh']) delete h[k]; for(const k of ['drShots', 'drRoyal', 'drHypeMan', 'drAppl']) delete h.status[k]; } }; }
