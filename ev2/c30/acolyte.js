/* ===== Cthulhu's Acolyte: Whisper (02.12.) – Geflüster in der Hand =====
   Whisper-Karten bleiben am Zugende auf der Hand. Jede löst ihren Whisper-Effekt aus (links nach rechts) und kostet 1 Sanity (The Choir Assembles: keine).
   Heldenzustand (alles deterministisch, Teil des Aktions-Logs / Replay, Zufall nur über rng/pick/rand):
     Karteninstanz: c.whGrow (Festering Thought / Fhtagn: bisheriger Schadenszuwachs), c.whCD (It Waits Beneath: Kostensenkung),
                    c.whLit (Eternal Litany: „Whisper: play this card“, bis Kampfende), c.whFree/c.whNoCorr (nur während des Auto-Spielens)
   Statussymbole: acWhisper (abgeleitet = Whisper-Karten auf der Hand), Buffs acCeaseless, acMouths, acChoir (Zahlen addieren).
   ax-Felder: whDmg (Schaden an Zufallsgegner), whLow (Block für den Helden mit dem wenigsten Block), whAll (Block für ALLE), whGrow, whCD, whLit, whPick,
              whPer (+Schaden je Whisper-Karte), whHits (+Treffer je Whisper-Karte), whSwallow, c3:'acSilence'|'acRecite'|'acLitany'.
   Edelsteine auf dem Whisper-Effekt: wie bei einer echten Karte (virtuelle Karte mit den Whisper-Werten, Upgrade/Foil, nur Wirk-Edelsteine, siehe AC_WH_GEMS);
   Edelsteine, die das Ausspielen ändern (Thousand Cuts, Infinite, Energy, Knowledge, Haste, Retain), gelten nur beim Ausspielen. */
Object.assign(SVG, AC_ICONS);
for(const k in AC_ARTS){ CARD_ART[k] = AC_ARTS[k]; SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${AC_ARTS[k]}</svg>`; }
GLOSS_STATUS.push(
  ['acWhisperIcon', 'Whisper', 'This card stays in your hand. At the end of your turn its Whisper effect happens and you lose 1 Sanity.'],
  ['acWhisperIcon', 'Whispering', 'The number of Whisper cards in your hand. At the end of your turn they whisper and you lose 1 Sanity each.'],
  ['acCeaselessIcon', 'Ceaseless Whisper (Buff)', 'Until the end of the fight: at the start of your turn, draw Whisper cards from your draw pile.'],
  ['acMouthsIcon', 'Many Mouths (Buff)', 'Until the end of the fight: your Whisper cards whisper twice (each whisper costs Sanity). More copies add more whispers.'],
  ['acChoirIcon', 'The Choir Assembles (Buff)', 'Until the end of the fight: Whispers cost no Sanity. Each extra copy makes every Whisper restore 1 Sanity.'],
  ['acLitanyIcon', 'Eternal Litany', 'This card has the Whisper "play this card": at the end of your turn it is played for free (random target) and costs 1 Sanity. Lasts until the end of the fight.']);
Object.assign(KW_TERMS, {'Whisper':['Whisper', 'Whispers', 'whisper', 'whispers'], 'Whispering':[], 'Ceaseless Whisper (Buff)':[], 'Many Mouths (Buff)':[], 'The Choir Assembles (Buff)':[], 'Eternal Litany':[]});
try { KW_SCAN = null; } catch(e){}
Object.assign(STATUS, {
  acWhisper:{icon:'acWhisperIcon', tip:(n, u) => `Whispering ${n}: ${n} Whisper card${n > 1 ? 's' : ''} in hand. At the end of your turn ${n > 1 ? 'they whisper' : 'it whispers'}${u && u.status && u.status.acChoir ? '' : ` and you lose 1 Sanity per whisper`}.`},
  acCeaseless:{icon:'acCeaselessIcon', tip:n => `Ceaseless Whisper (buff): at the start of your turn, draw ${n} Whisper card${n > 1 ? 's' : ''} from your draw pile.`},
  acMouths:{icon:'acMouthsIcon', tip:n => `Many Mouths (buff): your Whisper cards whisper ${n === 1 ? 'twice' : (n + 1) + ' times'} (each whisper costs Sanity).`},
  acChoir:{icon:'acChoirIcon', tip:n => `The Choir Assembles (buff): Whispers cost no Sanity.${n > 1 ? ` Every Whisper also restores ${n - 1} Sanity (one per extra copy).` : ''}`},
});
Object.assign(STATUS_LABEL, {acWhisper:'Whispering', acCeaseless:'Ceaseless Whisper', acMouths:'Many Mouths', acChoir:'The Choir Assembles'});
try { ['acCeaseless', 'acMouths', 'acChoir'].forEach(k => RADIUS_NO_BUFF.add(k)); } catch(e){}
{ const st = document.createElement('style');
  st.textContent = `.card .whmark{position:absolute;left:16px;top:49px;width:20px;height:20px;z-index:6;pointer-events:none;filter:drop-shadow(0 0 3px #5aff9a);opacity:.95}
.card .whmark svg{width:20px;height:20px;display:block}
.card .whbadge{position:absolute;right:3px;bottom:3px;z-index:6;pointer-events:none;font:700 11px/1 Inter,sans-serif;color:#d8ffe8;background:#0e2a24ee;border:1.5px solid #5aff9a;border-radius:9px;padding:2px 5px;box-shadow:0 0 6px #5aff9a88}
.card.whfx{animation:whfx var(--whd,1.05s) ease-out var(--wht,0s)!important;z-index:20}
.card.whfx::after{content:'';position:absolute;inset:-6px;border-radius:14px;pointer-events:none;border:2px solid #7affb8;box-shadow:0 0 18px #5aff9a,inset 0 0 22px #5aff9a66;animation:whring var(--whd,1.05s) ease-out var(--wht,0s) forwards}
@keyframes whfx{0%{filter:none;transform:translateY(0)}18%{filter:brightness(1.35) hue-rotate(-25deg) saturate(1.4);transform:translateY(-10px) rotate(-1.2deg)}38%{transform:translateY(-8px) rotate(1.2deg)}60%{filter:brightness(1.2) hue-rotate(-20deg);transform:translateY(-6px) rotate(-.6deg)}100%{filter:none;transform:translateY(0)}}
@keyframes whring{0%{opacity:0;transform:scale(.96)}20%{opacity:1}100%{opacity:0;transform:scale(1.14)}}
#litPick{position:fixed;inset:0;z-index:70;background:rgba(6,10,12,.78);display:grid;place-items:center}
#litPick .lp-inner{background:#101a1c;border:2px solid #3a8a70;border-radius:14px;padding:16px 20px;max-width:92vw;text-align:center;box-shadow:0 0 30px #5aff9a44}
#litPick h3{margin:0 0 10px;color:#9affc8;font-family:Cinzel,serif}
#litPick .lp-cards{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
#litPick .lp-cards .card{cursor:pointer}#litPick .lp-cards .card.off{opacity:.35;cursor:not-allowed}`;
  document.head.appendChild(st); }

/* ---------- Karten ---------- */
const AC_WH = (...t) => t;
const AC_V = (x, b, k) => C3V(x, b, k);
c3Add({
  ac2_drone:{name:'Droning Chant', rarity:'common', cost:1, type:'attack', dmg:5, corrupt:1, ax:{whDmg:4}, up:{dmg:2, ax:{whDmg:2}}, upText:'+2 damage, Whisper +2 damage', c3kw:['Whisper', 'Corruption'],
    c3txt:(s, x, b) => [`Whisper: deal ${AC_V(x, b, 'whDmg')} damage to a random enemy.`]},
  ac2_mutterward:{name:'Muttering Ward', rarity:'common', cost:1, type:'block', block:6, ax:{whLow:4}, up:{block:2, ax:{whLow:2}}, upText:'+2 Block, Whisper +2 Block', c3kw:['Whisper', 'Block'],
    c3txt:(s, x, b) => [`Whisper: the hero with the least Block gains ${AC_V(x, b, 'whLow')} Block.`]},
  ac2_festering:{name:'Festering Thought', rarity:'common', cost:1, type:'attack', dmg:4, ax:{whGrow:6}, up:{dmg:1, ax:{whGrow:2}}, upText:'+1 damage, Whisper +2 damage', c3kw:['Whisper'],
    c3txt:(s, x, b) => [`Whisper: this card gains +${AC_V(x, b, 'whGrow')} damage.`]},
  ac2_chorus:{name:'Chorus of the Deep', rarity:'uncommon', cost:1, type:'attack', dmg:4, ax:{whPer:3}, up:{dmg:2}, upText:'+2 damage', c3kw:['Whisper'],
    c3txt:(s, x, b) => [`+${AC_V(x, b, 'whPer')} damage per Whisper card in your hand.`]},
  ac2_recitation:{name:'Recitation', rarity:'uncommon', cost:1, type:'skill', draw:1, selfOnly:true, ax:{c3:'acRecite'}, up:{cost:-1}, upText:'Costs 0', c3kw:['Whisper'],
    c3txt:() => ['All Whisper cards in your hand whisper now.']},
  ac2_hollowhymn:{name:'Hollow Hymn', rarity:'uncommon', cost:2, type:'block', blockAll:4, ax:{whAll:2}, up:{blockAll:1, ax:{whAll:2}}, upText:'+1 Block, Whisper +2 Block', c3kw:['Whisper', 'Block'],
    c3txt:(s, x, b) => [`Whisper: ALL heroes gain ${AC_V(x, b, 'whAll')} Block.`]},
  ac2_ceaseless:{name:'Ceaseless Whisper', rarity:'rare', cost:2, type:'buff', buff:{key:'acCeaseless', n:1}, buffText:'At the start of your turn, draw 1 Whisper card from your draw pile.', up:{cost:-1}, upText:'Costs 1', c3kw:['Whisper']},
  ac2_shriek:{name:'Shriek of Truth', rarity:'rare', cost:2, type:'attack', aoe:true, dmg:3, corrupt:1, ax:{whHits:1}, up:{dmg:1}, upText:'+1 damage', c3kw:['Whisper', 'Corruption'],
    c3txt:(s, x, b) => [`<br>+${AC_V(x, b, 'whHits')} hit per Whisper card in your hand.`]},
  ac2_waits:{name:'It Waits Beneath', rarity:'rare', cost:3, type:'attack', dmg:26, corrupt:1, ax:{whCD:1}, up:{dmg:4}, upText:'+4 damage', c3kw:['Whisper', 'Corruption'],
    c3txt:() => ['Whisper: this card costs 1 less until played.']},
  ac2_silence:{name:'The Silence', rarity:'epic', cost:3, type:'skill', exhaust:true, selfOnly:true, ax:{c3:'acSilence'}, up:{cost:-1}, upText:'Costs 2', c3kw:['Whisper'],
    c3txt:() => ['Play all Whisper cards in your hand for free.']},
  ac2_manymouths:{name:'Many Mouths', rarity:'epic', cost:5, type:'buff', buff:{key:'acMouths', n:1}, buffText:'Your Whisper cards whisper twice.', up:{cost:-1}, upText:'Costs 4', c3kw:['Whisper']},
  ac2_swallow:{name:'Swallow the Words', rarity:'epic', cost:2, type:'attack', dmg:7, ax:{whSwallow:1}, up:{dmg:2}, upText:'+2 damage per card', c3kw:['Whisper'],
    c3txt:() => ['Then discard them.']},
  ac2_choir:{name:'The Choir Assembles', rarity:'legendary', cost:1, type:'buff', buff:{key:'acChoir', n:1}, buffText:'Whispers cost no Sanity.', up:{cost:-1}, upText:'Costs 0', c3kw:['Whisper']},
  ac2_fhtagn:{name:'Fhtagn', rarity:'legendary', cost:4, type:'attack', aoe:true, dmg:10, corrupt:3, ax:{whGrow:5, whAtk:1, whCap:100}, tiers:[[100, {}, 'Whispers twice']], up:{dmg:3, ax:{whGrow:1}}, upText:'+3 damage, Whisper +1 damage', c3kw:['Whisper', 'Corruption'],
    c3txt:(s, x, b) => [`Whisper: deal half this card's damage to all enemies, then this card gains +${AC_V(x, b, 'whGrow')} damage (max +${x.whCap || 100}).`]},
  ac2_litany:{name:'Eternal Litany', rarity:'legendary', cost:1, type:'skill', exhaust:true, selfOnly:true, ax:{c3:'acLitany', whLit:1}, up:{ax:{whPick:1}}, upText:'Choose the card', c3kw:['Whisper', 'Eternal Litany'],
    c3txt:(s, x) => [x.whPick ? 'Choose a card in your hand that gains Whisper: play this card.' : 'One random card in your hand gains Whisper: play this card.']},
}, 'eldritch', 'acolyte');
FOIL_FIELDS.ax.push('whDmg', 'whLow', 'whAll', 'whGrow', 'whPer');

/* ---------- Grundlagen ---------- */
const AC_WH_KEYS = ['whDmg', 'whLow', 'whAll', 'whGrow', 'whCD'];
function acHasWh(c){ try { if(!c || c.acHalf) return false; if(c.whLit) return true; const x = CARDS[c.key] && CARDS[c.key].ax; return !!(x && AC_WH_KEYS.some(k => x[k])); } catch(e){ return false; } }
const acWhList = h => (h && h.hand ? h.hand.filter(acHasWh) : []);
const acWhCount = (h, except) => acWhList(h).filter(x => x !== except).length;
const acMouths = h => (h && h.status && h.status.acMouths) || 0;
function acReset(c){ if(c){ delete c.whGrow; delete c.whCD; } }
function acLitElig(h, self){                                            // Eternal Litany: gültige Ziele (nie Powers, Flüche/Unspielbares, temporäre Karten, Litany, schon markierte)
  return (h.hand || []).filter(x => x !== self && !x.tmp && !x.whLit && x.key !== 'ac2_litany' && CARDS[x.key] && CARDS[x.key].type !== 'buff' && CARDS[x.key].type !== 'curse' && !CARDS[x.key].unplayable);
}
const acFx = () => !PREVIEW && !FASTFWD;

/* Stats: Zuwachs, Kostensenkung, Zähl-Karten, Gratis-Spielen */
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try {
      if(!c || !c.key || String(c.key).startsWith('__acwh')) return s;
      const x = s.ax;
      if(c.whGrow && s.dmg > 0) s.dmg += c.whGrow;
      if(c.acHalf && s.dmg > 0) s.dmg = Math.max(1, Math.ceil(s.dmg / 2));      // Fhtagn-Whisper: halber Angriff
      if(c.whCD) s.cost = Math.max(0, s.cost - c.whCD);
      if(x && (x.whPer || x.whHits || x.whSwallow) && inCombat()){
        const o = c3Owner(c), n = o ? acWhCount(o, c) : 0;
        if(x.whPer && s.dmg > 0) s.dmg += x.whPer * n;
        if(x.whHits){ s.hits += x.whHits * n; c3GemUndo(s, c); }   // mehrfach: normaler Edelstein-Wert pro Treffer
        if(x.whSwallow){ s.ax = {...s.ax, whSwPer:s.dmg, whSwN:n}; s.dmg = s.dmg * n; }
      }
      if(c.whFree){ s.cost = 0; s.sanityCost = 0; s.sanityAll = false; if(c.whNoCorr && s.corrupt > 0) s.corrupt = 0; }
    } catch(e){}
    return s; }; }
/* Foil: Swallow the Words senkt die Kosten statt den Schaden zu erhöhen */
{ const _af = applyFoil; applyFoil = function(s, d){
    if(s.ax && s.ax.whSwallow){ const dm = s.dmg, c0 = s.cost, r = _af.call(this, s, d); s.dmg = dm; s.cost = Math.max(0, c0 - 1); s.foilCost = true; delete s.foilDraw; return r; }
    return _af.apply(this, arguments); }; }

/* Text: Swallow (Schaden pro Karte), Ceaseless Whisper (Mehrzahl), Karte mit Eternal Litany */
{ const _cd = cardDesc; cardDesc = function(c){
    let out = _cd.apply(this, arguments);
    try { const d = c && CARDS[c.key];
      if(d && d.ax && d.ax.whSwallow){ const s = stats(c), per = s.ax && s.ax.whSwPer != null ? s.ax.whSwPer : s.dmg, N = per > d.dmg ? `<b class="up">${per}</b>` : `<b>${per}</b>`;
        const rx = /Deal (?:<b[^>]*>)?\d+(?:<\/b>)? damage\./, ln = `Deal ${N} damage per <span class="kwy">Whisper</span> card in your hand.`;
        out = rx.test(out) ? out.replace(rx, ln) : ln + '<br>' + out;
        const live = c3Live(); if(live && s.ax && s.ax.whSwN != null) out = out.replace('Then discard them.', 'Then discard them.' + ' ' + cnd(s.ax.whSwN > 0, `(${s.ax.whSwN} now: ${s.dmg} damage)`)); }
      if(d && d.c3kw && d.c3kw.includes('Whisper')) out = out.replace(/(<\/b>|\.) (<span class="kwy">Whisper<\/span>:)/, '$1<br>$2');   // Whisper-Zeile immer in eigener Zeile (lange Texte werden sonst mit Leerzeichen verbunden)
      if(d && d.buff && d.buff.key === 'acCeaseless'){ const n = stats(c).buff.n; if(n > 1) out = out.replace(/Whisper(<\/span>)? card from/, 'Whisper$1 cards from'); }
    } catch(e){}
    return out; }; }
{ const _dp = krDescPost; krDescPost = function(c, s, d, L){ const r = _dp.apply(this, arguments);
    try { if(c && c.whLit && c.key !== 'ac2_litany') L.push('Whisper: play this card.');
      if(d && d.ax && d.ax.whGrow && c.whGrow && c3Live()) L.push(cnd(true, `Grown by +${c.whGrow} damage`));
      if(d && d.ax && d.ax.whCD && c.whCD && c3Live()) L.push(cnd(true, `Costs ${c.whCD} less until played`)); } catch(e){}
    return r; }; }
{ const _kw = krKeywords; krKeywords = function(c, s, d, add){ const r = _kw.apply(this, arguments); try { if(c && c.whLit && c.key !== 'ac2_litany') { add('Whisper'); add('Eternal Litany'); } if(c && acHasWh(c)) add('Whisper'); } catch(e){} return r; }; }
/* Kartenmarken in der Hand (Whisper-Marke links im Bildfeld, bleibt in der überlappenden Hand sichtbar): Whisper-Symbol, Zuwachs/Kostensenkung, Litany-Marke */
{ const _mc = makeCard; makeCard = function(c){ const el = _mc.apply(this, arguments);
    try { if(c && c.key && CARDS[c.key] && acHasWh(c)){
        el.classList.add('whisper');
        el.insertAdjacentHTML('beforeend', `<div class="whmark">${c.whLit && c.key !== 'ac2_litany' ? SVG.acLitanyIcon : SVG.acWhisperIcon}</div>`);
        const g = c.whGrow ? `+${c.whGrow}` : c.whCD ? `−${c.whCD}` : '';
        if(g) el.insertAdjacentHTML('beforeend', `<div class="whbadge">${g}</div>`); } } catch(e){}
    return el; }; }
/* abgeleitetes Statussymbol: Anzahl Whisper-Karten auf der Hand */
{ const _uu = updateUnit; updateUnit = function(u){
    try { if(!PREVIEW && u && u.hero && u.status){ const n = u.dead ? 0 : acWhList(u).length; if(n) u.status.acWhisper = n; else delete u.status.acWhisper; } } catch(e){}
    return _uu.apply(this, arguments); }; }
/* Prüfwert: Whisper-Zustand gehört dazu (Koop-Desync wird erkannt) */
{ const _ss = stateStr; stateStr = function(){ let t = _ss.apply(this, arguments);
    try { for(const h of heroList()) t += `|ac${h.id}:${(h.hand || []).filter(c => c.whGrow || c.whCD || c.whLit).map(c => c.id + ':' + (c.whGrow || 0) + ':' + (c.whCD || 0) + (c.whLit ? 'L' : '')).join(',')}`; } catch(e){}
    return t; }; }
/* Kampfbeginn: Karten-Zustand zurücksetzen (Litany-Marke gilt nur bis Kampfende) */
{ const _fs = krFightStart; krFightStart = function(h){ const r = _fs.apply(this, arguments);
    try { for(const c of [...(h.deck || []), ...(h.hand || []), ...(h.draw || []), ...(h.discard || [])]){ acReset(c); delete c.whLit; delete c.whFree; delete c.whNoCorr; } } catch(e){}
    return r; }; }

/* ---------- Whisper-Effekt (Edelsteine über eine virtuelle Karte) ---------- */
const AC_WH_VIRT = {whDmg:{type:'attack', f:'dmg'}, whLow:{type:'block', f:'block'}, whAll:{type:'block', f:'blockAll'}};
const AC_WH_GEMS = new Set(['damage', 'poison', 'burn', 'ice', 'protection', 'vampire', 'lightning', 'radius', 'claritygem', 'puritygem', 'corruptgem']);   // nicht: cuts, infinite, energy, knowledge, haste, retaingem (nur beim Ausspielen)
function acWhStats(c, kind){
  const d = CARDS[c.key], base = (d.ax || {})[kind] || 0, up = (d.up && d.up.ax && d.up.ax[kind]) || 0, V = AC_WH_VIRT[kind], key = '__acwh_' + kind;
  CARDS[key] = {name:'Whisper', cost:0, type:V.type, [V.f]:base, char:'eldritch', c3:true, ...(up ? {up:{[V.f]:up}} : {})};
  try { return stats({id:-1, key, upgraded:!!c.upgraded, foil:isFoil(c), gems:(c.gems || []).filter(g => g && !g.rune && AC_WH_GEMS.has(g.type)).map(g => ({...g}))}); }
  finally { delete CARDS[key]; }
}
/* 22.12. Whisper-Animation (grafiker): die Karte steigt als Geisterkarte aus der Hand (bzw. klein über dem Helden, wenn sie einem Mitspieler gehört)
   und pulsiert violett-grün, Schriftzeichen ziehen in einem Bogen zum Ziel (Gegner, Held(en) oder in die Karte selbst), am Ziel ein kleiner Einschlag.
   Reines DOM (WeakMap statt Kartenfeld, kein Spielzustand), Zeiten über OPT.speed wie sleep(); aus bei PREVIEW/FASTFWD. */
const AC_WHG = ['M2 8Q8 2 14 8Q8 14 2 8Z', 'M4 14C4 8 12 10 11 5C10 2 6 3 7 6', 'M8 2V14M4 4Q8 9 12 4', 'M3 13L13 3M6 3Q3 6 6 9', 'M8 14V8M8 8Q3 6 4 2M8 8Q13 6 12 2'];
const acWhGlyph = (i, col) => `<svg viewBox="0 0 16 16" width="22" height="22"><path d="${AC_WHG[i % AC_WHG.length]}" fill="none" stroke="#170a26" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="${AC_WHG[i % AC_WHG.length]}" fill="none" stroke="${col}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>${i % AC_WHG.length === 0 ? `<circle cx="8" cy="8" r="1.6" fill="#170a26"/>` : ''}</svg>`;
const AC_WHGHOST = new WeakMap();
const acWhK = () => 1 / Math.max(.25, (typeof OPT !== 'undefined' && +OPT.speed) || 1);
function acWhLayer(){ let L = document.getElementById('whfxL');
  if(!L){ L = document.createElement('div'); L.id = 'whfxL'; L.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:60;overflow:hidden'; document.body.appendChild(L); }
  return L; }
{ const st = document.createElement('style');
  st.textContent = `#whfxL .whghost{position:absolute;left:0;top:0;pointer-events:none;will-change:transform,opacity;transform-origin:50% 50%}
#whfxL .whghost .card{pointer-events:none;margin:0;position:relative}
#whfxL .whaura{position:absolute;inset:-9px;border-radius:15px;pointer-events:none;opacity:0;border:2px solid #9be8c2;background:radial-gradient(closest-side,#8a5cff00 62%,#8a5cff40 86%,#5aff9a30);box-shadow:0 0 14px #5aff9a99,0 0 26px #8a5cff77,inset 0 0 18px #8a5cff66}
#whfxL .whg{position:absolute;left:0;top:0;width:22px;height:22px;margin:-11px 0 0 -11px;will-change:transform,opacity}
#whfxL .whtrail{position:absolute;left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:radial-gradient(closest-side,#b98cffaa,#7a48e055 55%,#5aff9a00);will-change:transform,opacity}
#whfxL .whg svg{display:block}
#whfxL .whring{position:absolute;left:0;top:0;width:76px;height:76px;margin:-38px 0 0 -38px;border-radius:50%;border:2.5px solid #b48cff;box-shadow:0 0 10px #5aff9a,inset 0 0 10px #8a5cff88}
#whfxL .whmist{position:absolute;left:0;top:0;width:70px;height:70px;margin:-35px 0 0 -35px;border-radius:50%;background:radial-gradient(closest-side,#c9a8ff88,#6a3cd044 55%,#5aff9a00)}`;
  document.head.appendChild(st); }
function acWhSrc(h, c){                                                   // Mittelpunkt der flüsternden Karte (Geisterkarte, Handkarte oder Held)
  const g = AC_WHGHOST.get(c);
  if(g && g.el && g.el.isConnected) return {x:g.x, y:g.y};
  try { const i = S.active === h.id ? h.hand.indexOf(c) : -1, el = i >= 0 && $('#hand').children[i], r = el && el.getBoundingClientRect(); if(r && r.width) return {x:r.left + r.width / 2, y:r.top + r.height / 2}; } catch(e){}
  try { return AX.mid(h); } catch(e){ return {x:innerWidth / 2, y:innerHeight * .7}; }
}
/* Handkarte leuchtet: renderHand baut die Hand während des Flüsterns neu auf, die neue Karte setzt die Animation an derselben Stelle fort */
const AC_WHLIT = new Map(), AC_WHLIT_MS = 1050;                            // Karte -> Startzeit
function acWhLit(el, c){
  const t0 = AC_WHLIT.get(c), K = Math.min(1, acWhK()), dt = performance.now() - t0, left = AC_WHLIT_MS * K - dt;
  if(!(left > 0)){ AC_WHLIT.delete(c); return; }
  el.style.setProperty('--whd', AC_WHLIT_MS * K + 'ms'); el.style.setProperty('--wht', -dt + 'ms'); el.classList.add('whfx');
  setTimeout(() => { if(AC_WHLIT.get(c) === t0) AC_WHLIT.delete(c); if(!AC_WHLIT.has(c)) el.classList.remove('whfx'); }, left);
}
{ const _rh = renderHand; renderHand = function(){ const r = _rh.apply(this, arguments);
  if(AC_WHLIT.size && !PREVIEW) for(const el of $('#hand').children) if(el._card && AC_WHLIT.has(el._card) && !el.classList.contains('whfx')) acWhLit(el, el._card);
  return r; }; }
function acWhFx(h, c){
  if(!acFx()) return;
  const K = acWhK();
  try { AUDIO.sfx('acwhisper'); } catch(e){}
  const old = AC_WHGHOST.get(c);
  if(old && old.el && old.el.isConnected){                                  // Many Mouths: dieselbe Karte flüstert erneut, Geisterkarte pulsiert nur nochmal
    try { old.aura.animate([{opacity:.35}, {opacity:1, offset:.3}, {opacity:.55}], {duration:520 * K, easing:'ease-out', fill:'forwards'});
      old.inner.animate([{transform:'scale(1)'}, {transform:'scale(1.05)', offset:.3}, {transform:'scale(1)'}], {duration:480 * K, easing:'ease-out'}); } catch(e){}
    return; }
  try {                                                                   // Handkarte sichtbar (z. B. Recitation): die echte Karte hebt sich
    const i = S.active === h.id ? h.hand.indexOf(c) : -1, el = i >= 0 && $('#hand').children[i], r = el && el.getBoundingClientRect();
    if(el && r && r.width && r.top < innerHeight - 50 && !$('#hand').classList.contains('hidden')){ el.classList.remove('whfx'); void el.offsetWidth; AC_WHLIT.set(c, performance.now()); acWhLit(el, c); return; }
  } catch(e){}
  try {                                                                   // Geisterkarte
    const L = acWhLayer(), w = document.createElement('div'); w.className = 'whghost';
    const inner = document.createElement('div'); inner.style.cssText = 'position:relative'; const ce = makeCard(c); ce.classList.remove('playable', 'selected');
    const aura = document.createElement('div'); aura.className = 'whaura'; inner.appendChild(aura); inner.appendChild(ce); w.appendChild(inner); L.appendChild(w);
    const cw = ce.offsetWidth || 120, chh = ce.offsetHeight || 170;
    let sc, x, y, own = false;
    if((own = mine(h.id))){                                              // eigene Karte: steigt dort auf, wo die Hand war (links nach rechts wie in der Hand)
      const list = acWhList(h), n = Math.max(1, list.length), k = Math.max(0, list.indexOf(c));
      sc = .66; const gap = Math.min(cw * sc * 1.12, (innerWidth * .5) / n);
      x = innerWidth / 2 + (k - (n - 1) / 2) * gap; y = innerHeight - 14 - chh * sc / 2;
    } else {                                                              // Mitspieler: klein über dem Helden, oberhalb von Lebensleiste und Statussymbolen
      const m = AX.mid(h); m.x = m.r.left + m.r.width / 2;               // Standplatz: AX.mid folgt sonst dem Ausfallschritt des Angriffs
      let top = m.r.top; for(const e of h.el.querySelectorAll('*')){ const q = e.getBoundingClientRect(); if(q.width && q.height && q.top < top && q.bottom > top - 160 && Math.abs(q.left + q.width / 2 - m.x) < 110) top = q.top; }
      sc = .4; x = m.x; y = Math.max(chh * sc / 2 + 44, top - chh * sc / 2 - 10); }
    const tx = x - cw / 2, ty = y - chh / 2, rot = (Math.random() - .5) * 4;
    w.style.width = cw + 'px';
    const dy = own ? 46 : -6;                                         // Mitspieler: blendet an Ort und Stelle ein (nie über die Lebensleiste)
    w.animate([{transform:`translate(${tx}px,${ty + dy}px) scale(${sc * .9}) rotate(${rot}deg)`, opacity:0},
               {transform:`translate(${tx}px,${ty - (own ? 4 : 2)}px) scale(${sc}) rotate(${rot * .4}deg)`, opacity:1, offset:.7},
               {transform:`translate(${tx}px,${ty}px) scale(${sc}) rotate(0deg)`, opacity:1}], {duration:300 * K, easing:'cubic-bezier(.2,.8,.3,1)', fill:'forwards'});
    aura.animate([{opacity:0}, {opacity:1, offset:.45}, {opacity:.55}], {duration:520 * K, delay:120 * K, easing:'ease-out', fill:'forwards'});
    inner.animate([{transform:'translateY(0)'}, {transform:'translateY(-3px)'}, {transform:'translateY(0)'}], {duration:900 * K, delay:300 * K, iterations:4, easing:'ease-in-out'});
    const g = {el:w, inner, aura, x, y, tx, ty, sc, own}; AC_WHGHOST.set(c, g);
    setTimeout(() => { if(w.isConnected) acWhEnd(c); }, 6000);
  } catch(e){ console.error(e); }
  try { const sp = h.el && h.el.querySelector('.sprite'); if(sp) sp.animate([{filter:'none'}, {filter:'drop-shadow(0 0 9px #8a5cff) brightness(1.12)', offset:.35}, {filter:'none'}], {duration:700 * K, easing:'ease-out'}); } catch(e){}
}
function acWhEnd(c){                                                      // Geisterkarte sinkt zurück und verblasst (nicht blockierend)
  const g = AC_WHGHOST.get(c); AC_WHGHOST.delete(c); if(!g || !g.el || !g.el.isConnected) return;
  const K = acWhK();
  try { const a = g.el.animate([{transform:`translate(${g.tx}px,${g.ty}px) scale(${g.sc})`, opacity:1}, {transform:`translate(${g.tx}px,${g.ty + (g.own ? 30 : -8)}px) scale(${g.sc * .92})`, opacity:0}], {duration:260 * K, easing:'ease-in', fill:'forwards'});
    a.onfinish = () => g.el.remove(); setTimeout(() => g.el.remove(), 600 * K + 200); } catch(e){ g.el.remove(); }
}
function acWhImpact(p, col, big){                                         // kleiner Einschlag am Ziel
  const K = acWhK(), L = acWhLayer();
  const m = document.createElement('i'); m.className = 'whmist'; m.style.transform = `translate(${p.x}px,${p.y}px)`; L.appendChild(m);
  m.animate([{transform:`translate(${p.x}px,${p.y}px) scale(.3)`, opacity:0}, {transform:`translate(${p.x}px,${p.y}px) scale(1)`, opacity:.9, offset:.3}, {transform:`translate(${p.x}px,${p.y}px) scale(1.35)`, opacity:0}], {duration:520 * K, easing:'ease-out', fill:'forwards'}).onfinish = () => m.remove();
  const r = document.createElement('i'); r.className = 'whring'; if(col) r.style.borderColor = col; L.appendChild(r);
  r.animate([{transform:`translate(${p.x}px,${p.y}px) scale(.25)`, opacity:1}, {transform:`translate(${p.x}px,${p.y}px) scale(${big ? 1.5 : 1.2})`, opacity:0}], {duration:440 * K, easing:'ease-out', fill:'forwards'}).onfinish = () => r.remove();
  for(let i = 0; i < 5; i++){ const a = (i / 5) * Math.PI * 2 + Math.random() * .6, d = 26 + Math.random() * 14, s = document.createElement('i'); s.className = 'whg';
    s.innerHTML = acWhGlyph(i + 2, i % 2 ? '#7dffb4' : '#c4a2ff'); L.appendChild(s);
    s.animate([{transform:`translate(${p.x}px,${p.y}px) scale(.5) rotate(0deg)`, opacity:0}, {transform:`translate(${p.x + Math.cos(a) * d * .45}px,${p.y + Math.sin(a) * d * .45}px) scale(.85)`, opacity:1, offset:.3},
      {transform:`translate(${p.x + Math.cos(a) * d}px,${p.y + Math.sin(a) * d - 8}px) scale(.6) rotate(${(Math.random() - .5) * 80}deg)`, opacity:0}], {duration:520 * K, easing:'ease-out', fill:'forwards'}).onfinish = () => s.remove(); }
  setTimeout(() => { for(const x of L.querySelectorAll('.whring,.whmist')) if(!x.getAnimations().length) x.remove(); }, 1200 * K);
}
async function acWhBolt(h, c, targets, mode){                             // Schriftzeichen ziehen von der Karte zum Ziel; wartet bis zur Ankunft
  if(!acFx()) return;
  const K = acWhK(), L = acWhLayer(), src = acWhSrc(h, c), self = mode === 'self';
  const T = self ? [null] : (targets || []).filter(Boolean).slice(0, 5); if(!T.length) return;
  const per = self ? 7 : T.length > 2 ? 4 : 6, dur = 400, col = mode === 'block' ? ['#5dffa0', '#9dffd0'] : ['#b98cff', '#5dffa0'];
  const dests = [];
  T.forEach((t, ti) => {
    let dst; try { dst = self ? src : AX.mid(t); } catch(e){ return; } dests.push(dst);
    for(let i = 0; i < per; i++){
      const s = document.createElement('i'); s.className = 'whg'; s.innerHTML = acWhGlyph(i + ti, col[i % 2]); L.appendChild(s);
      const kf = [], N = 9;
      if(self){ const a0 = (i / per) * Math.PI * 2, r0 = 70;
        for(let k = 0; k <= N; k++){ const f = k / N, a = a0 + f * 2.4, r = r0 * (1 - f); kf.push({transform:`translate(${src.x + Math.cos(a) * r}px,${src.y + Math.sin(a) * r * .8}px) scale(${.6 + .5 * Math.sin(f * Math.PI)})`, opacity:f < .12 ? f / .12 : f > .85 ? (1 - f) / .15 : 1}); } }
      else { const dx = dst.x - src.x, dy = dst.y - src.y, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, arc = Math.min(140, len * .32) * (ny < 0 ? 1 : -1) * (.75 + (i % 3) * .2), wob = 6 + (i % 2) * 5;
        for(let k = 0; k <= N; k++){ const f = k / N, b = 4 * f * (1 - f), wv = Math.sin(f * Math.PI * 3 + i) * wob * b;
          kf.push({transform:`translate(${src.x + dx * f + nx * (arc * b + wv)}px,${src.y + dy * f + ny * (arc * b + wv)}px) scale(${.55 + .45 * Math.sin(f * Math.PI)}) rotate(${f * 160 * (i % 2 ? 1 : -1)}deg)`, opacity:f < .1 ? f / .1 : f > .9 ? (1 - f) / .1 : 1}); } }
      s.animate(kf, {duration:dur * K, delay:i * 32 * K, easing:'cubic-bezier(.35,.1,.55,1)', fill:'both'}).onfinish = () => s.remove();
      if(i % 2 === 0){ const m = document.createElement('i'); m.className = 'whtrail'; if(mode === 'block') m.style.filter = 'hue-rotate(-120deg)'; L.appendChild(m);   // weiche Nebelspur hinter den Zeichen
        m.animate(kf.map(k => ({transform:k.transform.replace(/rotate\([^)]*\)/, ''), opacity:k.opacity * .7})), {duration:dur * K, delay:(i * 32 + 40) * K, easing:'cubic-bezier(.35,.1,.55,1)', fill:'both'}).onfinish = () => m.remove();
        setTimeout(() => m.remove(), (dur + i * 32 + 400) * K + 300); }
      setTimeout(() => s.remove(), (dur + i * 32 + 300) * K + 300);
    }
  });
  await sleep(dur * .92 + 40);
  if(!acFx()) return;
  try { AUDIO.sfx('acwhisper', {hit:1}); } catch(e){}
  if(self){ const g = AC_WHGHOST.get(c); if(g && g.inner) g.inner.animate([{transform:'scale(1)'}, {transform:'scale(1.07)', offset:.3}, {transform:'scale(1)'}], {duration:380 * K, easing:'ease-out'}); acWhImpact(src, '#7dffb4', false); }
  else dests.forEach((d, i) => acWhImpact(d, mode === 'block' ? '#7dffb4' : null, i === 0 && T.length === 1));
}
async function acPlayFree(h, c, opts){                                    // Karte kostenlos ausspielen (Zufallsziel bzw. Standardziel), ganz normaler Ablauf
  const i = h.hand.indexOf(c); if(i < 0 || h.dead) return false;
  const d = CARDS[c.key]; let t = null;
  try { const st = stats(c); if(st.dmg > 0 || needsTarget(st) || st.extra) { if(!heroTargetable(d) || st.dmg > 0) t = alive().length ? pick(alive()) : null; } } catch(e){}
  c.whFree = true; if(opts && opts.noCorr) c.whNoCorr = true;
  const nr = h.c3noRec; h.c3noRec = true; S.c3depth = (S.c3depth || 0) + 1;
  try { await playCard(h, i, t); } finally { S.c3depth--; h.c3noRec = nr; delete c.whFree; delete c.whNoCorr; }
  if(!PREVIEW) await sleep(180);
  return true;
}
async function acWhAtk(h, c){                                            // Fhtagn: halber Angriff auf alle Gegner, Karte bleibt in der Hand (Kopie wird gespielt)
  const copy = {...newCard(c.key), tmp:true, sgEcho:true, acHalf:true, whFree:true, whNoCorr:true, whGrow:c.whGrow || 0, upgraded:!!c.upgraded, foil:isFoil(c), bonusDmg:c.bonusDmg || 0,
    gems:(c.gems || []).filter(g => g && !g.rune && AC_WH_GEMS.has(g.type)).map(g => ({...g}))};
  h.hand.push(copy); const nr = h.c3noRec; h.c3noRec = true; S.c3depth = (S.c3depth || 0) + 1;
  try { await playCard(h, h.hand.indexOf(copy), null); } finally { S.c3depth--; h.c3noRec = nr; h.hand = h.hand.filter(y => y !== copy); h.discard = (h.discard || []).filter(y => y !== copy); h.vanished = (h.vanished || []).filter(y => y !== copy); }
  if(acFx()) await sleep(180);
}
async function acWhEffect(h, c){                                          // der eigene Effekt einer Whisper-Karte (ein Mal)
  const d = CARDS[c.key], x = d.ax || {}, sx = c.upgraded && d.up && d.up.ax || {};
  const prev = S.actor; S.actor = h; let fx = 0;
  try {
    for(const kind of ['whDmg', 'whLow', 'whAll']){
      if(!x[kind]) continue;
      const w = acWhStats(c, kind);
      if(kind === 'whDmg' && w.dmg > 0 && alive().length){
        const e = pick(alive());
        let amt = w.dmg + (h.status.strength || 0); if(w.bonusRange) amt += rand(0, w.bonusRange);
        const L = w.extra > 0 ? withNeighbors(e, w.extra) : [e];
        await acWhBolt(h, c, L, 'dmg'); fx = 1;
        for(const t of L){ if(t.dead) continue; const dealt = dealDamage(t, amt);
          if(t.hp <= 0){ killEnemy(t); continue; }
          if(w.poison) applyStatus(t, 'poison', w.poison); if(w.burn) applyStatus(t, 'burn', w.burn); if(w.ice) applyStatus(t, 'ice', w.ice);
          if(w.weak) applyStatus(t, 'weak', w.weak); if(w.vuln) applyStatus(t, 'vulnerable', w.vuln);
          if(w.leech && dealt > 0) heal(h, Math.min(w.leech, w.leechCap || 10)); }
      }
      if(w.block > 0){
        if(kind === 'whLow'){ const t = living().slice().sort((a, b) => a.block - b.block)[0]; if(t){ await acWhBolt(h, c, [t], 'block'); fx = 1; gainBlock(t, w.block, true); } }
        else gainBlock(h, w.block, true);
      }
      if(w.blockAll > 0){ await acWhBolt(h, c, living(), 'block'); fx = 1; for(const u of living()) gainBlock(u, w.blockAll, true); }
      if(w.sanity > 0){ h.sanity = Math.min(SANITY_MAX, sanityOf(h) + w.sanity); if(acFx()) floatText(h, `+${w.sanity} Sanity`, 'heal-f'); }
      if(w.corrupt) addCorruption(h, w.corrupt);
    }
    if(x.whAtk && alive().length && !h.dead) await acWhAtk(h, c);
    if((x.whGrow || x.whCD) && !fx && !h.dead) await acWhBolt(h, c, null, 'self');
    if(x.whGrow){ const up = acWhGrowVal(c); c.whGrow = Math.min(x.whCap || 1e9, (c.whGrow || 0) + up); }
    if(x.whCD) c.whCD = (c.whCD || 0) + 1;
  } finally { S.actor = prev; }
  if(acFx()){ try { renderHand(); } catch(e){} }
}
const acWhGrowVal = c => { try { return stats({...c, whGrow:0}).ax.whGrow || 0; } catch(e){ return 0; } };
const acTimes = (h, c) => 1 + acMouths(h) + ((CARDS[c.key].tiers && (h.corruption || 0) >= 100) ? 1 : 0);
async function acWhisper(h, c){                                           // Whisper-Karte löst aus (Mehrfach durch Many Mouths / Fhtagn bei 100 Corruption)
  const n = acTimes(h, c);
  for(let k = 0; k < n; k++){
    if(!h.hand.includes(c) || h.dead || !alive().length) break;
    const ch = h.status.acChoir || 0;
    if(h.spec === 'acolyte' || clsOf(h.id) === 'eldritch'){
      if(!ch) loseSanity(h, 1);
      else if(ch > 1){ h.sanity = Math.min(SANITY_MAX, sanityOf(h) + (ch - 1)); if(acFx()) floatText(h, `+${ch - 1} Sanity`, 'heal-f'); }
    }
    acWhFx(h, c);
    if(acFx()) await sleep(300);
    await acWhEffect(h, c);
    if(c.whLit && h.hand.includes(c) && !h.dead && alive().length){ if(acFx()) await sleep(120); await acPlayFree(h, c, {noCorr:true}); }
    if(!alive().length || h.dead) break;
    if(acFx()) await sleep(200);
  }
  acWhEnd(c);
}
async function acWhisperAll(h){                                           // alle Whisper-Karten der Hand, links nach rechts
  const list = acWhList(h);
  for(const c of list){ if(!h.hand.includes(c)) continue; await acWhisper(h, c); if(!alive().length || h.dead) break; }
  if(acFx()){ try { updateUnit(h); renderHand(); } catch(e){} }
}
/* Zugende: Whisper-Karten murmeln, bevor die restliche Hand abgeworfen wird */
{ const _f = finishHeroTurn; finishHeroTurn = async function(h){
    try {
      if(!PREVIEW && h && !h.dead && acWhList(h).length){
        const s0 = sanityOf(h); S.c3depth = (S.c3depth || 0) + 1;
        try { await acWhisperAll(h); } finally { S.c3depth--; }
        checkHeroDeaths();
        if(!alive().length){ h.discard.push(...h.hand.filter(y => !CARDS[y.key].spirit)); h.hand = []; renderHand(); return 'won'; }
        if(allHeroesDead()) return 'lost';
        if(h.spec === 'acolyte' && !h.dead && s0 > 0 && sanityOf(h) <= 0){      // Sanity durch Whisper auf 0: Corrupted Mind zählt noch zu diesem Zug, der nächste beginnt normal
          corruptMind(h); h.mindStun = false; if(acFx()) await sleep(2200);
        }
      }
    } catch(e){ console.error(e); }
    return _f.apply(this, arguments); }; }

/* ---------- Kartenlogik ---------- */
C3H.acRecite = {post:async (h) => { await acWhisperAll(h); }};
C3H.acSilence = {need:h => acWhList(h).length ? '' : 'No Whisper cards in hand', post:async (h) => {
  for(const c of acWhList(h)){ if(!h.hand.includes(c) || h.dead || !alive().length) break; await acPlayFree(h, c); } }};
C3H.acLitany = {need:h => acLitElig(h, null).length ? '' : 'No card to whisper to', post:async (h, c, s) => {
  const el = acLitElig(h, c); if(!el.length) return;
  let t = null;
  if(s.ax && s.ax.whPick && Array.isArray(S.playPick)) t = el.find(x => S.playPick.includes(x.id));
  if(!t) t = pick(el);
  t.whLit = true;
  if(acFx()){ try { AX.flash(h, '#5aff9a', {b:1.2}); } catch(e){} floatText(h, `${cardName(t)} whispers`, 'status-f'); renderHand(); }
  updateUnit(h); }};
/* Karte nach dem Ausspielen: Zuwachs/Kostensenkung enden. Swallow the Words wirft alle Whisper-Karten ab. */
{ const _po = krPost; krPost = async function(h, c, s, d, K){
    const r = await _po.apply(this, arguments);
    try {
      acReset(c);
      if(s.ax && s.ax.whSwallow && !h.dead){
        const L = acWhList(h).filter(x => x !== c);
        for(const x of L){ const i = h.hand.indexOf(x); if(i >= 0){ h.hand.splice(i, 1); h.discard.push(x); acReset(x); } }
        if(L.length && !PREVIEW){ floatText(h, `${L.length} discarded`, 'status-f'); renderHand(); updateUnit(h); }
      }
    } catch(e){ console.error(e); }
    return r; }; }
/* Ceaseless Whisper: zu Beginn des Zuges Whisper-Karten vom Stapel auf die Hand */
{ const _ad = m2AfterDraw; m2AfterDraw = function(){
    const r = _ad.apply(this, arguments);
    try { for(const h of living()){ const n = h.status.acCeaseless || 0; if(!n || h.turnDone || h.noDraw) continue;
        const ids = []; let got = 0;
        for(let i = h.draw.length - 1; i >= 0 && got < n; i--){ if(h.hand.length >= MAX_HAND) break; if(acHasWh(h.draw[i])){ const c = h.draw.splice(i, 1)[0]; h.hand.push(c); ids.push(c.id); got++; } }
        if(got && !PREVIEW){ try { AX.flash(h, '#5aff9a', {b:1.2}); } catch(e){} if(S.active === h.id) renderHand(ids); else updateUnit(h); } } } catch(e){ console.error(e); }
    return r; }; }

/* Eternal Litany (Upgrade): Karte aus der eigenen Hand wählen (gleiche Auswahl wie bei den anderen Wähl-Karten, Aktion mit pick, Koop-sicher) */
{ const _pd = playDispatch; playDispatch = function(a){
    const h = S.heroes[a.h], c = h && h.hand.find(x => x.id === a.card);
    let st = null; try { st = c && stats(c); } catch(e){}
    if(st && st.ax && st.ax.c3 === 'acLitany' && st.ax.whPick && !a.pick){
      const el = acLitElig(h, c);
      if(el.length <= 1) return _pd.call(this, {...a, pick:el.map(x => x.id)});
      const ok = new Set(el.map(x => x.id)), box = document.createElement('div'); box.id = 'litPick';
      box.innerHTML = `<div class="lp-inner"><h3>${cardName(c)} – choose a card that gains Whisper: play this card</h3><div class="lp-cards"></div></div>`;
      const wrap = box.querySelector('.lp-cards');
      h.hand.filter(y => y !== c).forEach(y => { const ce = makeCard(y); ce.classList.add('mini'); if(!ok.has(y.id)) ce.classList.add('off');
        else ce.onclick = ev => { ev.stopPropagation(); box.remove(); _pd.call(this, {...a, pick:[y.id]}); }; wrap.appendChild(ce); });
      $('#stage').appendChild(box); dismissable(box, deselect);
      return; }
    return _pd.apply(this, arguments); }; }

/* ---------- Klang: leises Flüstern (Rauschen mit wandernden Formanten, dezent; 22.12. tiefer und weicher, keine hohen Zischlaute)
   o.hit: weicher Hauch beim Eintreffen am Ziel (tiefes Rauschen + leiser Unterton) ---------- */
{ const _sfx = AUDIO.sfx; AUDIO.sfx = function(n, o){
    if(n !== 'acwhisper') return _sfx.apply(this, arguments);
    try { if(FASTFWD) return; const A = AUDIO.state, c = A && A.ctx, g = A && A.g; if(!c || !g || !g.sfx) return;
      const t = c.currentTime + .01, hit = !!(o && o.hit), D = hit ? .5 : .75, len = Math.floor(c.sampleRate * D), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0); for(let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const out = c.createBiquadFilter(); out.type = 'lowpass'; out.frequency.value = hit ? 1400 : 3200; out.Q.value = .5; out.connect(g.sfx); if(g.sfxRev) out.connect(g.sfxRev);
      if(!hit){
        [[1500, 2300, .05], [820, 1250, .04]].forEach(([f0, f1, v]) => { const ns = c.createBufferSource(); ns.buffer = buf; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 4; bp.frequency.setValueAtTime(f0, t); bp.frequency.linearRampToValueAtTime(f1, t + .3); bp.frequency.linearRampToValueAtTime(f0 * 1.1, t + .65);
          const e = c.createGain(); e.gain.setValueAtTime(0, t);                       // drei weiche Silben
          [[.0, .12, .2], [.22, .32, .4], [.42, .52, .7]].forEach(([a0, a1, a2], k) => { const pk = v * [1, .8, .6][k]; e.gain.linearRampToValueAtTime(pk * .15, t + a0 + .01); e.gain.linearRampToValueAtTime(pk, t + a1); e.gain.linearRampToValueAtTime(pk * .12, t + a2); });
          e.gain.linearRampToValueAtTime(0, t + .72);
          ns.connect(bp); bp.connect(e); e.connect(out); ns.start(t); ns.stop(t + .74); });
      } else {
        const ns = c.createBufferSource(); ns.buffer = buf; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.6; bp.frequency.setValueAtTime(700, t); bp.frequency.exponentialRampToValueAtTime(260, t + .4);
        const e = c.createGain(); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.05, t + .03); e.gain.exponentialRampToValueAtTime(.0001, t + .45);
        ns.connect(bp); bp.connect(e); e.connect(out); ns.start(t); ns.stop(t + .48);
        const os = c.createOscillator(); os.type = 'sine'; os.frequency.setValueAtTime(196, t); os.frequency.exponentialRampToValueAtTime(147, t + .35);
        const oe = c.createGain(); oe.gain.setValueAtTime(0, t); oe.gain.linearRampToValueAtTime(.018, t + .02); oe.gain.exponentialRampToValueAtTime(.0001, t + .38);
        os.connect(oe); oe.connect(out); os.start(t); os.stop(t + .4);
      }
    } catch(e){} }; }

/* 16.12.: Sanity-Kosten aller Acolyte-Karten -20 % (Rundung auf ganze Zahl, mind. 1): 5 -> 4, 7 -> 6, 10 -> 8. Upgrade-Delta und Stufen-Texte laufen mit (Thousand Eyes -2 bleibt: 6 -> 4; Black Tide Stufe 50 %: +4 statt +5). */
(() => {
  const f = n => Math.max(1, Math.round(n * 0.8));
  for(const k in CARDS){ const c = CARDS[k]; if(!c || c.spec !== 'acolyte' || c.acSanity20) continue;
    if(c.sanityCost > 0) c.sanityCost = f(c.sanityCost);
    for(const t of (c.tiers || [])) if(t[1] && t[1].sanityCost > 0){ const o = t[1].sanityCost; t[1].sanityCost = f(o); t[2] = String(t[2]).replace('+' + o + ' Sanity', '+' + t[1].sanityCost + ' Sanity'); }
    c.acSanity20 = true; }
})();
