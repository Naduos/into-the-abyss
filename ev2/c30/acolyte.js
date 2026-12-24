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
/* 23.12. Whisper-Auslösung (grafiker): die Karte bekommt einen Mund und spricht, der Acolyte spricht ihr nach (eigene Haltung je Wirkung), das Geflüsterte wird vor seinem Ziel Gestalt.
     dmg     Droning Chant: ein Mund aus Rauch legt sich dem Gegner ans Ohr          low   Muttering Ward: vor dem Helden fächert sich eine Muschel auf
     all     Hollow Hymn: um jeden Helden wachsen Zähne aus dem Boden                grow  Festering Thought: ein Gedanke schwillt in seiner Klaue und springt in die Karte
     cheap   It Waits Beneath: Augen im schwarzen Grund, ein Fangarm drückt den Preis   lit   Eternal Litany: eine Perle klickt weiter, danach spielt sich die Karte selbst
     fhtagn  der Boden wird zum Maul und schnappt unter allen Gegnern zu, hinter ihm schreien vier Münder mit
   Reine Optik: kein Spielzustand, kein rng(), Zeiten über OPT.speed wie sleep(). Rahmen, Haltungen und Laufwerk kommen aus CANIM, HATK und HR6 (erst beim ersten Flüstern angefasst). Aus bei PREVIEW/FASTFWD. */
const AC_WHGHOST = new WeakMap(), AC_WHLIT = new Map();                      // Karte -> Geisterkarte / Karte -> laufendes Leuchten {t0, ms, kind}
const acWhK = () => 1 / Math.max(.25, (typeof OPT !== 'undefined' && +OPT.speed) || 1);
function acWhLayer(){ let L = document.getElementById('whfxL');
  if(!L){ L = document.createElement('div'); L.id = 'whfxL'; L.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:60;overflow:hidden'; document.body.appendChild(L); }
  return L; }
{ const st = document.createElement('style');
  st.textContent = `#whfxL .whghost{position:absolute;left:0;top:0;pointer-events:none;will-change:transform,opacity;transform-origin:50% 50%}
#whfxL .whghost .card{pointer-events:none;margin:0;position:relative}
#whfxL .whfly{position:absolute;left:0;top:0;width:0;height:0;will-change:transform,opacity}
.card.whfx{z-index:20}
.card.whfx.unplayable{filter:none}
.card .whp{position:absolute;inset:0;z-index:7;pointer-events:none}
.card .whp svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;display:block}
.card .whp i{position:absolute;inset:-5px;border-radius:13px;border:2px solid var(--wc);box-shadow:0 0 14px var(--wc),inset 0 0 16px var(--wc);opacity:0}`;
  document.head.appendChild(st); }

/* ---------- Zeichnungen und Bewegungen, einmal angelegt ---------- */
let AC_WHV = null;
const acWhV = () => AC_WHV || (AC_WHV = (() => {
  const {n, lerp, cl, keys} = CANIM, H6 = HR6, {P, F, L, C, E, at, sh, hi, OL} = CAP, GL = '#5aff9a', GLh = '#e0ffe9', GO = '#cf9f4c', TN = '#8a4aa2', CUP = '#f0c4dc', OUT = 'cubic-bezier(.2,.8,.3,1)';
  const GR = {flesh:['#d08ae0', '#8a3f9e', '#3c1650'], bone:['#fffaea', '#dccda6', '#84704a'], smoke:['#6a4aa0', '#341f60', '#120824'], shell:['#d6f8ff', '#4aa6d6', '#174a78'], shellD:['#6fb6d8', '#2a6796', '#0e2c4e'], moss:['#d2f59a', '#5fae5c', '#1d4a34'], skin:['#dcaee8', '#9a5cb2', '#4a2260'], gold:['#ffe9a8', '#cf9f4c', '#6e4a18']};
  { const d = document.createElement('div'); d.innerHTML = '<svg width="0" height="0" style="position:absolute;width:0;height:0"><defs>' + Object.entries(GR).map(([k, [a, b, c]]) => `<linearGradient id="wh-${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".48" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join('') + [['green', '#4aff9a'], ['violet', '#a45af0']].map(([k, c]) => `<radialGradient id="wh-g${k}"><stop offset="0" stop-color="${c}" stop-opacity=".7"/><stop offset=".55" stop-color="${c}" stop-opacity=".26"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('') + '<radialGradient id="wh-pit"><stop offset="0" stop-color="#04010a"/><stop offset=".7" stop-color="#0c0418" stop-opacity=".94"/><stop offset="1" stop-color="#1c0c34" stop-opacity="0"/></radialGradient></defs></svg>'; document.body.appendChild(d.firstChild); }
  const g = k => `url(#wh-${k})`, glow = (k, r, ry = r) => E(0, 0, r, ry, g('g' + k)), j = (k, x, y, h) => `<g transform="translate(${n(x)} ${n(y)})"><g data-j="${k}">${h}</g></g>`;
  /* Teile einer Zeichnung laufen auf der Uhr ihres Trägers: {teil:[[Anteil, x, y, Drehung, Größe, Kurve]]} */
  const move = (d, J) => { const a = d && d.getAnimations && d.getAnimations()[0], q = a && a.effect.getTiming(), T0 = q ? {duration:q.duration, delay:q.delay, fill:'both'} : {duration:1, fill:'both'}; if(d) for(const k in J) d.querySelectorAll(`[data-j="${k}"]`).forEach(e => e.animate(J[k].map(([t, x = 0, y = 0, r = 0, s = 1, z]) => ({offset:t, transform:`translate(${n(x)}px,${n(y)}px) rotate(${n(r)}deg) scale(${[].concat(s).map(n).join(',')})`, easing:z || 'ease-in-out'})), T0)); return d; };
  /* wie F.mv, aber mit Zeiten in ms zum Kontakt: [[ms, x, y, Drehung, Größe, Deckkraft, Kurve]] */
  const fly = (G, h, K, o = {}) => { const a = K[0][0], m = K[K.length - 1][0] - a; return G.mv(h, K.map(([t, ...q]) => [(t - a) / m, ...q]), m, {...o, t:a}); };
  /* Mund: Lippen, Zähne, Schimmer im Rachen. Teil m öffnet und schließt ihn (Höhe) */
  const maul = () => j('m', 0, 0, P('M-27 0 C-20 -8 -14 -15 -6 -14 Q-2 -13.4 0 -10.4 Q2 -13.4 6 -14 C14 -15 20 -8 27 0 C20 9 11 16.6 0 16.6 C-11 16.6 -20 9 -27 0Z', g('flesh'), 2.4) + P('M-20.6 0 C-14 -5 -8 -8.6 0 -6.6 C8 -8.6 14 -5 20.6 0 C14 6 8 9.8 0 9.8 C-8 9.8 -14 6 -20.6 0Z', '#0b0414', 1.8) + F('M-10 6.6 Q0 .6 10 6.6 Q5 9 0 9 Q-5 9 -10 6.6Z', '#2fd878')
    + P('M-15 -3.4 L-12 2.4 L-9 -5.4 L-5.6 1.4 L-2.6 -6 L.4 .6 L3.2 -6 L6 1.4 L9.4 -5.4 L12.4 2.4 L15 -3.4 Q8 -8 0 -6.4 Q-8 -8 -15 -3.4Z', g('bone'), 1.1) + P('M-11 6.6 L-8 3.2 L-5.4 8.6 L-2 4.6 L0 9.4 L2.4 4.6 L5.4 8.6 L8 3.2 L11 6.6 Q5 9.8 0 9.8 Q-5 9.8 -11 6.6Z', g('bone'), 1) + hi('M-15 -7.4 Q-10 -11.4 -6 -11.2', 1.5, .32) + hi('M-7 13.4 Q0 14.8 7 13.2', 1.3, .2));
  /* Rauchschweif des Munds, nach links */
  const tail = () => P('M-14 -13 C-34 -26 -52 -20 -64 -8 C-74 0 -84 -2 -96 -10 C-88 4 -76 8 -64 5 C-74 12 -84 13 -94 12 C-80 22 -60 19 -48 12 C-52 20 -60 24 -68 26 C-46 30 -26 22 -12 14 C-4 8 -6 -8 -14 -13Z', g('smoke'), 2.2) + L('M-22 -10 C-38 -18 -50 -10 -60 -1 M-22 9 C-36 14 -46 8 -58 11', '#9a78d0', 1.5, .55);
  const RN = ['M-5 6 L0 -7 L5 6 M0 -2 V8', 'M-5 -6 Q6 -5 0 1 Q-6 7 5 7 M0 -9 V-5', 'M-5 0 A5 5 0 1 1 5 0 M0 0 V8 M-4 5 H4', 'M-5 -7 L5 -1 L-5 5 M4 -7 V7', 'M0 -8 V8 M-5 -4 Q0 0 5 -4 M-4 5 L4 1'], rune = (i, c = GL) => L(RN[i % 5], '#0c0614', 5) + L(RN[i % 5], c, 2.2);
  const arc = h => L(`M0 ${-h} Q${n(h * .75)} 0 0 ${h}`, '#0c0614', 5.6) + L(`M0 ${-h} Q${n(h * .75)} 0 0 ${h}`, GL, 2.8);
  /* Muschel, Schloss bei 0/0: sieben Rippen r0 bis r6 fächern sich auf */
  const RIB = [0, 6, 1, 5, 2, 4, 3], shell = (k, eye) => RIB.map(i => at(0, 0, (i - 3) * 20, 1, `<g data-j="r${i}">${at(0, 0, 0, [1, [.8, .9, .97, 1, .97, .9, .8][i]], P('M-2 2 C-8 -16 -11 -30 -9.6 -43 Q-6 -50.4 0 -50.4 Q6 -50.4 9.6 -43 C11 -30 8 -16 2 2Z', g(k), 2.2) + sh('M1.4 0 C3.4 -18 3.6 -34 2.4 -49.6 Q7 -49 9.6 -43 C11 -30 8 -16 2 2Z', .2) + hi('M-4.6 -22 Q-6.6 -34 -5.4 -42', 1.4, .3))}</g>`)).join('') + P('M-14 -6 Q-19 0 -15 6 Q-8 10 0 9 Q8 10 15 6 Q19 0 14 -6 Q0 -13 -14 -6Z', g(k), 2.2) + (eye ? C(0, -.6, 6, '#f2fff6', 1.7) + C(.8, -.6, 3.2, '#2fd878', 0) + P('M.8 -3.4 Q2 -.6 .8 2.2 Q-.4 -.6 .8 -3.4Z', '#04140c', .4) + C(-1, -2.4, .9, '#fff', 0) : '');
  /* Zahn aus dem Boden, Fuß 0/0; b Neigung der Spitze */
  const tusk = (h, w, b) => P(`M${-w} 4 C${n(-w * 1.1)} ${n(-h * .4)} ${n(b * .3 - w * .5)} ${n(-h * .76)} ${b} ${-h} C${n(b * .5 + w * .9)} ${n(-h * .7)} ${n(w * 1.1)} ${n(-h * .36)} ${w} 4 Q0 8 ${-w} 4Z`, g('bone'), 2.2) + sh(`M${n(w * .2)} 5 C${n(w * .5)} ${n(-h * .4)} ${n(b * .4 + w * .4)} ${n(-h * .7)} ${b} ${-h} C${n(b * .5 + w * .9)} ${n(-h * .7)} ${n(w * 1.1)} ${n(-h * .36)} ${w} 4Z`, .22) + L(`M${n(-w * .9)} ${n(-h * .1)} Q0 ${n(-h * .04)} ${n(w * .9)} ${n(-h * .1)} M${n(-w * .8)} ${n(-h * .24)} Q0 ${n(-h * .19)} ${n(w * .4)} ${n(-h * .22)}`, '#7a6842', 1.3, .7) + hi(`M${n(-w * .5)} ${n(-h * .3)} Q${n(-w * .4)} ${n(-h * .56)} ${n(b * .5)} ${n(-h * .8)}`, 1.3, .4);
  /* Beule und wuchernder Gedanke */
  const boil = (r = 8) => C(0, 0, r, g('moss'), 2) + C(-r * .28, -r * .32, r * .3, '#f2ffd0', 0) + C(r * .26, r * .3, r * .16, '#1c3a30', 0);
  const sore = () => ['g1', 'g2', 'g3'].map((k, i) => j(k, [-15, 15, 1][i], [-6, -8, -16][i], boil(8.6))).join('') + H6.form('M-20 6 C-25 -4 -18 -14 -10 -13 C-6 -20 6 -20 9 -14 C18 -16 25 -6 20 4 C20 12 10 14 4 12 C-2 16 -18 15 -20 6Z', g('skin'), sh('M-24 6 C-8 12 10 10 24 -2 V20 H-24Z', .28) + L('M-15 -8 Q-10 -4 -14 2 M-6 -15 Q-1 -11 -5 -7 M7 -13 Q4 -8 10 -7 M16 -7 Q11 -3 16 2 M-4 4 Q2 0 6 5', '#4a1f5e', 2), 2.3) + hi('M-16 -5 Q-14 -9 -10 -10', 1.5, .4);
  /* Auge in der Tiefe; Teil l öffnet es */
  const eye = (w, k = 'l') => j(k, 0, 0, at(0, 0, 0, w / 15, P('M-15 0 Q-1 -12 15 -1 Q1 11 -15 0Z', '#d8ffe4', 2) + C(0, -.4, 5.6, '#2fd878', 1.2) + P('M0 -5 Q2 0 0 4.6 Q-2 0 0 -5Z', '#04140c', .4) + C(-2.4, -2.6, 1, '#fff', 0)));
  /* Fangarm als Gelenkkette a0, a1, … (jedes Glied hängt am vorigen) */
  const limb = (pts, w0, w1, k, o = {}) => { const S0 = H6.tent(pts, w0, w1, k, TN, {side:o.side || 1, cups:o.cups || 2, cup:CUP, sw:o.sw || 2, steps:5}); return S0.reduceRight((q, s, i) => `<g transform="translate(${n(s.p[0])} ${n(s.p[1])})"><g data-j="a${i}"><g transform="translate(${n(-s.p[0])} ${n(-s.p[1])})">${s.svg}${q}</g></g></g>`, ''); };
  const bead = i => C(0, 0, 7, g(['gold', 'bone', 'gold'][i % 3]), 2) + (i % 3 === 1 ? C(-2.4, -.4, 1.7, '#1c0c10', 0) + C(2.6, -.4, 1.7, '#1c0c10', 0) + L('M-1.6 4 V5.6 M1.6 4 V5.6', '#1c0c10', 1.1) : at(0, 0, 0, .5, L(RN[(i + 2) % 5], '#4a2a10', 3)) + hi('M-4.4 -2 Q-3 -5 0 -5', 1.2, .4));

  /* ---------- Haltungen. R = Dolchhand (Ruhe 26/110), S = offene Klaue (Ruhe 115/90), H = Vorlauf bis zum Kontakt ---------- */
  const K0 = keys([26, 110], [115, 90]), home = t => [t, {hx:0, hy:0, tw:0, hd:0, R:[26, 110, 0], S:[115, 90, 0], cloth:0, flift:0, fgl:0, ag:0, rune:0, blift:0, wh:0}];
  const PO = (H, D, spk, ...fr) => { const c = K0({D, w:H}, ...fr, home(D - 30)); c.tr.lau = [[-H, 0, 'h'], ...spk.map(([t, v]) => [t, v, 'h']), [D, 0, 'h']]; return c; };
  const POSE = {
    /* beugt sich vor und raunt hinter vorgehaltener Klaue */
    dmg:H => PO(H, 470, [[-H + 90, 1], [190, 0]], [-H + 130, {hx:4, hy:2, tw:7, hd:4, S:[105, 73, -40], R:[21, 109, -8], cloth:5, fgl:.6, flift:8}, 'o'], [-H * .4, {hd:8, tw:9, S:[104, 75, -36], flift:-4}], [120, {hd:5, tw:7, fgl:.4}]),
    /* spricht den Segen in die Klaue und reicht ihn hin */
    low:H => PO(H, 480, [[-H + 80, 1], [-H * .5, 0]], [-H + 130, {hx:-2, hy:2, tw:-4, hd:7, S:[103, 76, -36], R:[30, 111, 8], cloth:-4, fgl:.5}, 'o'], [-H * .42, {hx:-3, S:[102, 78, -34]}], [-60, {hx:4, hy:0, tw:6, hd:-3, S:[124, 80, 10], R:[19, 105, -14], cloth:8, ag:.4, rune:.4}, 'o'], [220, {S:[122, 82, 8], tw:4}]),
    /* breitet die Arme tief aus und summt nach oben */
    all:H => PO(H, 500, [[-H + 140, 1], [240, 0]], [-H + 110, {hy:6, tw:4, hd:9, S:[102, 104, 10], R:[38, 114, 22], cloth:-6}, 'o'], [-30, {hy:-3, tw:-4, hd:-9, S:[127, 76, 16], R:[8, 92, -34], cloth:10, ag:.5, rune:.5, fgl:.6, flift:12}, 'o'], [240, {hd:-7, S:[126, 78, 14], R:[9, 94, -30]}]),
    /* hält den Gedanken in der Klaue, redet ihm zu und stößt ihn von sich */
    grow:H => PO(H, 440, [[-H + 100, 1], [-150, 0]], [-H + 120, {hx:1, hy:2, tw:3, hd:8, S:[122, 91, -4], R:[31, 110, 10], cloth:-3, fgl:.5}, 'o'], [-225, {hd:11, S:[122, 90, -6]}], [-145, {hx:5, tw:8, hd:3, S:[127, 90, 26], R:[20, 106, -14], cloth:9}, 'i'], [150, {S:[125, 91, 20]}]),
    /* beugt sich über den schwarzen Grund und lockt */
    cheap:H => PO(H, 480, [[-H + 120, 1], [120, 0]], [-H + 130, {hx:2, hy:7, tw:8, hd:12, S:[118, 103, 40], R:[33, 116, 14], cloth:-6, fgl:.5, flift:-6}, 'o'], [-H * .45, {S:[120, 99, 30]}], [-H * .22, {S:[118, 105, 44], hd:14}], [40, {hy:-1, tw:0, hd:-2, S:[121, 82, 2], R:[22, 107, -8], cloth:7, ag:.4}, 'o'], [220, {S:[120, 83, 2]}]),
    /* eine Perle weiter */
    lit:H => PO(H, 420, [[-H + 60, 1], [60, 0]], [-H + 110, {hy:2, tw:3, hd:8, S:[108, 86, -14], R:[32, 108, 12]}, 'o'], [-50, {S:[111, 80, 2], hd:5}, 'o'], [120, {S:[110, 82, -4]}])
  };
  /* Fhtagn: krümmt sich, reißt Kopf und Arme hoch. Vorlauf wie bei seinen Angriffen */
  const FH = {atk:1, w:470, D:760, stay:120, tr:K0({D:760, w:470}, [-390, {hy:9, tw:8, hd:13, S:[92, 101, -34], R:[42, 116, 28], cloth:-7}, 'o'], [-150, {hx:-3, hy:-6, tw:-8, hd:-16, S:[131, 60, 14], R:[0, 76, -46], cloth:13, fgl:.9, ag:.7, rune:.7, flift:24, blift:12}, 'o'], [0, {hx:4, hy:5, tw:9, hd:4, S:[128, 92, 40], R:[14, 104, -20], cloth:-8}, 'i'], [170, {tw:7, S:[127, 90, 34]}], home(720)).tr};
  FH.tr.lau = [[-470, 0, 'h'], [-260, 1, 'h'], [420, 0, 'h'], [760, 0, 'h']];

  /* ---------- Gestalt des Geflüsterten ---------- */
  const EF = (c, u) => { const G = c.fr(u), b = u && HATK.box(u); if(!b || G.none) return null; const k = G.g.k; return {G, top:(b.top - G.g.y) / k, h:b.h / k, w:cl(b.w / k / 2, 24, 62)}; };
  const palm = (c, t) => { const F0 = c.me, p = c.pt('handL', 121, 80, t); return [(p[0] - F0.g.x) / F0.g.k, (p[1] - F0.g.y) / F0.g.k]; };
  const talk = [[0, 0, 0, 0, [1, .5]], [.3, 0, 0, 0, [1, .5]], [.4, 0, 0, 0, [.94, 1.08]], [.5, 0, 0, 0, [1.04, .4]], [.6, 0, 0, 0, [.95, 1.04]], [.7, 0, 0, 0, [1.03, .42]], [.8, 0, 0, 0, [.96, .95]], [.9, 0, 0, 0, [1, .3]], [1, 0, 0, 0, [1, .2]]];
  const SHOW = {
    dmg(c, q){ const H = q.H; q.ts.forEach((u, i) => { const e = EF(c, u); if(!e) return; const G = e.G, A = G.of(c.h, 92, 62), X = 62 - e.w * .8 - 4, Y = e.top + cl(e.h * .3, 26, 58), top = Math.min(A[1], Y) - 40, d = fly(G, `<g class="whg">${at(0, 0, 0, .86, at(-4, 0, 0, [.62, .9], tail()) + maul())}</g>`, [[-H + 90, A[0], A[1], -16, .15, 0, 'ease-out'], [-H + 150, A[0] + 16, A[1] - 12, -30, .5, 1, 'linear'], [-H * .5, lerp(A[0], X, .55), top, 2, .84, 1, 'linear'], [-H * .22, X - 12, Y - 9, 18, 1, 1, 'ease-out'], [-40, X, Y, 4, 1.03, 1], [130, X + 1, Y + 2, -3, 1, 1], [230, X, Y, 2, 1, 1, 'ease-in'], [360, X - 26, Y - 16, -14, [.5, .7], 0]]); move(d, {m:talk});
      [0, 1, 2].forEach(k => fly(G, arc(9 + k * 1.5), [[-90 + k * 70, X + 22, Y, 0, .4, 0, 'ease-out'], [-40 + k * 70, X + 30, Y, 0, .9, 1, 'linear'], [110 + k * 70, X + 30 + e.w * .8, Y - 1, 0, 1.5, 0]]));
      [0, 1].forEach(k => fly(G, at(0, 0, 0, .8, rune(i + k * 2)), [[10 + k * 50, 62 + e.w * .3, Y - 4, 0, .3, 0, 'ease-out'], [90 + k * 50, 62 + e.w * .75, Y - 12 - k * 13, 12, 1, 1], [330 + k * 40, 62 + e.w * .75 + 18, Y - 26 - k * 16, 34, .7, 0]])); c.at(-30, () => HATK.react(u, {dx:5, dy:0, r:4, ms:200})); c.at(120, () => HATK.react(u, {dx:4, dy:0, r:-3, ms:180})); }); },
    low(c, q){ const H = q.H, u = q.ts[0], F1 = c.fr(u); if(F1.none) return; const A = F1.of(c.h, 100, 72), self = u === c.h, X = 80, Y = 148, op = -170;
      fly(F1, `<g class="whg">${glow('green', 17) + C(0, 0, 7, '#e8fff4', 2) + C(1, 0, 3, '#2fd878', 0) + hi('M-4 -2 Q-3 -4.6 0 -5', 1.2, .7)}</g>`, self ? [[-H + 110, A[0], A[1], 0, .2, 0, 'ease-out'], [-H + 190, A[0] + 12, A[1] - 6, 0, 1, 1, 'ease-in'], [op + 20, X, Y, 0, .8, 1]] : [[-H + 110, A[0], A[1], 0, .2, 0, 'ease-out'], [-H + 170, A[0] + 12, A[1] - 14, 0, 1, 1, 'linear'], [lerp(-H + 170, op, .55), lerp(A[0], X, .6), Math.min(A[1], 60) - 48, 0, 1.05, 1, 'ease-in'], [op + 20, X, Y, 0, .8, 1]]);
      [[1, 50, 151, -4, 1.86, 'shellD', 0], [0, X, Y, 6, 1.08, 'shell', 1]].forEach(([b, x, y, r, s, k, ey]) => { const d = fly(F1, shell(k, ey), [[op + b * 20, x, y + 4, r - 10, s * .3, 0, 'ease-out'], [op + 40, x, y + 2, r - 6, s * .7, 1, OUT], [0, x, y, r, s * 1.05, 1], [70, x, y, r, s, 1], [270, x, y, r, s, 1, 'ease-in'], [400, x, y + 5, r + 4, s * .45, 0]], {b}), J = {}; for(let i = 0; i < 7; i++) J['r' + i] = [[0, 0, 0, (3 - i) * 18], [.12, 0, 0, (3 - i) * 18, 1, OUT], [.32, 0, 0, (i - 3) * 1.6], [.42, 0, 0, 0], [.78, 0, 0, 0, 1, 'ease-in'], [1, 0, 0, (3 - i) * 17]]; move(d, J); }); },
    all(c, q){ const H = q.H; c.team.forEach((u, m) => { const F1 = c.fr(u); if(F1.none) return; const t = -190 + m * 22; F1.pool({col:'#6fd8f0', hi:'#eaffff', w:70, t:t - 40, ms:560});
      const up = (h, x, y, r, t0, b) => fly(F1, h, [[t0, x, y + 3, r, [.7, .05], 0, 'ease-out'], [t0 + 20, x, y + 3, r, [.8, .12], 1, OUT], [t0 + 140, x, y, r, [1.04, 1.12], 1], [t0 + 210, x, y, r, 1, 1], [290, x, y, r, 1, 1, 'ease-in'], [410, x, y + 5, r, [.86, .06], 1]], {b});
      [[-10, 154, 88, 8.6, 25], [22, 149, 118, 8, 14], [102, 149, 118, 8, -14], [134, 154, 88, 8.6, -25]].forEach(([x, y, h, w, b], i) => up(tusk(h, w, b), x, y, 0, t + i * 14, 1)); [[4, 160, 50, 7.4, 17], [31, 165, 40, 7, 10], [62, 167, 34, 6.8, 2], [93, 165, 40, 7, -10], [120, 160, 50, 7.4, -17]].forEach(([x, y, h, w, b], i) => up(tusk(h, w, b), x, y, 0, t + 20 + Math.abs(i - 2) * 16)); }); },
    grow(c, q){ const H = q.H, F1 = c.me, Z = 1.2, T0 = -176, at0 = t => { const p = palm(c, t); return [p[0] + 9, p[1] - 21]; }, K = [0, .26, .46, .76, 1].map(u => lerp(-H + 30, T0, u)), s = [.2, .78, .62, 1.1, .96], J = {g1:[[0, 0, 0, 0, .1], [.2, 0, 0, 0, .3, 'ease-out'], [.36, 0, 0, 0, 1.1], [1]], g2:[[0, 0, 0, 0, .1], [.3, 0, 0, 0, .3, 'ease-out'], [.56, 0, 0, 0, 1.15], [1]], g3:[[0, 0, 0, 0, .1], [.45, 0, 0, 0, .3, 'ease-out'], [.8, 0, 0, 0, 1.2], [1]]};
      move(fly(F1, `<g class="whg">${glow('green', 34) + sore()}</g>`, [...K.map((t, i) => { const p = at0(t); return [t, p[0], p[1], [0, -5, 4, -4, 0][i], s[i] * Z, i ? 1 : 0, i % 2 ? 'ease-in-out' : 'ease-out']; }), [T0 + 12, at0(T0)[0], at0(T0)[1], 0, .96 * Z, 0]]), J);
      const p = at0(T0), a = F1.scr(p[0], p[1]), fl = 196, z = Z * .96;                                                    // der ganze Gedanke springt im Bogen in die Karte, dahinter Schweif und Tropfen
      toCard(c, q, a, `<g transform="scale(${n(z)})">${P('M4 -15 C-16 -17 -34 -9 -62 -3 C-46 -3 -40 0 -54 7 C-36 5 -20 16 4 14Z', '#2f9a4a', 2.2) + P('M2 -8 C-12 -9 -26 -4 -42 -1 C-28 1 -14 8 2 7Z', '#8fe08a', 0)}</g>`, T0, fl, {tail:1});
      [[7, 26, -9], [5, 52, 8]].forEach(([w, dt, dx]) => toCard(c, q, [a[0] + dx, a[1]], boil(w), T0 + dt, fl));
      toCard(c, q, a, `<g transform="scale(${n(z)})">${glow('green', 34) + sore()}</g>`, T0, fl, {land:170}); },
    cheap(c, q){ const H = q.H, F1 = c.me, t = -H + 50; fly(F1, E(0, 0, 80, 17, g('pit')) + L('M-52 5 Q-20 11 14 9 M20 -8 Q44 -7 58 -1', '#7a58b4', 1.6, .6), [[t, 62, 161, 0, .1, 0, 'ease-out'], [t + 130, 62, 161, 0, 1.05, 1], [t + 180, 62, 161, 0, 1, 1], [230, 62, 161, 0, 1, 1, 'ease-in'], [390, 62, 161, 0, .5, 0]], {b:1});
      [[36, 169, 13, 0], [84, 169, 13, 40]].forEach(([x, y, w, dt]) => move(fly(F1, glow('green', 24, 12) + eye(w), [[t + 110 + dt, x, y, 0, 1, 0, 'linear'], [t + 130 + dt, x, y, 0, 1, 1, 'linear'], [260, x, y, 0, 1, 1, 'linear'], [280, x, y, 0, 1, 0]], {b:1}), {l:[[0, 0, 0, 0, [1, .06]], [.1, 0, 0, 0, [1, .06], 'ease-out'], [.26, 0, 0, 0, [1.05, 1.12]], [.34], [.52, 0, 0, 0, 1], [.57, 0, 0, 0, [1, .08]], [.62], [.9], [1, 0, 0, 0, [1, .05]]]}));
      const d = fly(F1, `<g class="whg">${limb([[0, 0], [-5, -26], [10, -46], [-4, -66]], 8.4, 1.6, 4, {cups:2})}</g>`, [[t + 100, 138, 164, 10, [.7, .02], 0, 'ease-out'], [t + 120, 138, 164, 10, [.8, .1], 1, OUT], [t + 250, 138, 162, 6, [1, 1.08], 1], [40, 138, 162, 4, 1, 1], [200, 138, 162, 4, 1, 1, 'ease-in'], [330, 138, 166, 10, [.8, .03], 1]]); move(d, {a1:[[0, 0, 0, -16], [.4, 0, 0, 10], [.7, 0, 0, -8], [1, 0, 0, 8]], a2:[[0, 0, 0, -26], [.4, 0, 0, 16], [.7, 0, 0, -14], [1, 0, 0, 14]], a3:[[0, 0, 0, -36], [.4, 0, 0, 30], [.7, 0, 0, -22], [1, 0, 0, 30]]});
      toCard(c, q, F1.scr(136, 112), P('M-3 -7 C6 -10 12 -3 9 4 C5 11 -6 10 -12 3 C-20 5 -28 2 -36 -4 C-26 -4 -20 -5 -14 -5 C-10 -8 -7 -8 -3 -7Z', g('smoke'), 2) + C(3, -1, 2, GL, 0), -170, 150); },
    lit(c, q){ const H = q.H, F1 = c.me, [x, y] = palm(c, -40), X = x + 2, Y = y - 2, d = fly(F1, `<g class="whg">${L('M-15 -12 Q-19 22 0 28 Q19 22 15 -12', OL, 4.6) + L('M-15 -12 Q-19 22 0 28 Q19 22 15 -12', GO, 2) + [[-16, 4, 0], [0, 28, 1], [16, 4, 2]].map(([a, b, i]) => j('b' + i, a, b, at(0, 0, 0, i === 1 ? 1.25 : 1, bead(i)))).join('')}</g>`, [[-H + 40, X, Y + 8, 0, [.8, .3], 0, 'ease-out'], [-H + 110, X, Y + 6, -7, 1, 1], [-30, X, Y + 6, 6, 1, 1], [90, X, Y + 6, -4, 1, 1, 'ease-in'], [230, X, Y + 10, 0, [.8, .6], 0]]); move(d, {b0:[[0], [.35, 0, 0, 0, 1, 'ease-in'], [.52, 6, 13], [.62, 5, 11], [1, 5, 11]], b1:[[0], [.45, 0, 0, 0, 1, 'ease-out'], [.56, 0, 3, 0, 1.24], [.7, 0, 0, 0, 1.08], [1]]}); fly(F1, at(0, 0, 0, 1, rune(2, '#ffe3a0')), [[-60, X, Y + 30, 0, .3, 0, 'ease-out'], [20, X + 12, Y + 6, 8, 1.1, 1], [230, X + 20, Y - 16, 20, .8, 0]]); }
  };
  /* Klümpchen von ihm in die Karte (eigene Karte unten, beim Mitspieler die Geisterkarte über ihm) */
  function toCard(c, q, A, html, t, ms, o = {}){ const B = acWhSrc(c.h, q.card), kc = AC_WHGHOST.get(q.card) ? .5 : 1, D = acWhLayer(), k = c.me.g.k, e = document.createElement('div'); e.className = 'whfly'; e.innerHTML = `<svg width="2" height="2" style="overflow:visible;position:absolute;display:block"><g transform="scale(${n(k)})">${html}</g></svg>`; e.style.opacity = 0; D.appendChild(e);
    const M = B.y > A[1] ? [A[0] + (B.x - A[0]) * .16, lerp(A[1], B.y, .7)] : [(A[0] + B.x) / 2 + 46 * k, B.y + 20 * k], fr = [], N = 8; for(let i = 0; i <= N; i++){ const u = i / N, v = 1 - u, x = v * v * A[0] + 2 * v * u * M[0] + u * u * B.x, y = v * v * A[1] + 2 * v * u * M[1] + u * u * B.y, dx = 2 * v * (M[0] - A[0]) + 2 * u * (B.x - M[0]), dy = 2 * v * (M[1] - A[1]) + 2 * u * (B.y - M[1]); let r = Math.atan2(dy, dx) * 57.3; if(i){ while(r - fr[i - 1].r > 180) r -= 360; while(r - fr[i - 1].r < -180) r += 360; } fr.push({r, x, y, u}); }
    const tr = (f, r, sc) => `translate(${n(f.x)}px,${n(f.y)}px) rotate(${n(r)}deg) scale(${[].concat(sc).map(n).join(',')})`, D1 = ms + (o.land || 0), E1 = fr[N], w = ms / D1, u1 = x => w + (1 - w) * x;
    const KF = o.land ? [...fr.map(f => ({offset:f.u * w, transform:tr(f, -24 * Math.sin(f.u * 3.14), lerp(1 + .16 * Math.sin(f.u * 3.14), kc * .92, f.u)), opacity:1, easing:'linear'})), {offset:u1(.18), transform:tr(E1, 0, [kc * 1.16, kc * .7]), opacity:1, easing:'ease-out'}, {offset:u1(.42), transform:tr(E1, 0, [kc * .92, kc * 1.06]), opacity:1, easing:'ease-in'}, {offset:1, transform:tr(E1, 0, [kc * .3, kc * .12]), opacity:.6}]   // aufprallen, wippen, in der Karte versinken
      : fr.map(f => ({offset:f.u, transform:tr(f, f.r, o.tail ? lerp(1, kc, f.u) * [.2, .8, 1, 1, 1, 1, .9, .6, .2][Math.round(f.u * N)] : lerp(1, .7 * kc, f.u)), opacity:f.u < .05 ? 0 : 1}));
    e.animate(KF, {duration:HATK.T(D1), delay:HATK.T(c.t(t)), easing:o.land ? 'linear' : o.tail ? 'linear' : 'cubic-bezier(.4,.1,.8,.8)', fill:'none'}).onfinish = () => e.remove(); setTimeout(() => e.remove(), Math.max(0, HATK.T(c.t(t) + D1)) + 80); }

  /* ---------- Fhtagn ---------- */
  FH.fx = c => { const F1 = c.me; [[-24, 92, .96, -22, 0], [-6, 44, .84, 24, 50], [131, 44, .84, -24, 90], [149, 92, .96, 22, 40]].forEach(([x, y, z, r, dt]) => { const t = -400 + dt, X = 62 + (x - 62) * .4, Y = 96 + (y - 96) * .4; move(fly(F1, glow('green', 40, 28) + at(0, 0, 0, z, maul()), [[t, X, Y, 0, .2, 0, 'ease-out'], [t + 60, lerp(X, x, .5), lerp(Y, y, .5), r * .5, .6, 1, OUT], [t + 190, x, y, r, 1.06, 1], [-30, x, y - 2, r, 1, 1], [40, x, y, r, 1.14, 1], [260, x, y, r, 1, 1, 'ease-in'], [420, X, Y + 6, 0, .3, 0]], {b:1}), {m:[[0, 0, 0, 0, [1, .35]], [.24, 0, 0, 0, [1, .4]], [.36, 0, 0, 0, [.95, 1.1]], [.48, 0, 0, 0, [1.05, .5]], [.6, 0, 0, 0, [.92, 1.4]], [.8, 0, 0, 0, [.96, 1.2]], [1, 0, 0, 0, [1, .2]]]}); });
    (c.ts || []).forEach((u, i) => { const e = EF(c, u); if(!e) return; const G = e.G, t = c.tm[i] || 0, W = cl(e.w + 16, 46, 74), N = 5, gum = (y0, y1, k) => P(`M${-W - 8} -2 Q0 ${y0} ${W + 8} -2 Q${W + 12} 6 ${W} 9 Q0 ${y1} ${-W} 9 Q${-W - 12} 6 ${-W - 8} -2Z`, g(k), 2.3), row = (b, h, bow) => [...Array(N)].map((_, m) => { const x = (m / (N - 1) - .5) * 2, y = bow * (1 - x * x); return j(x < 0 ? 'fl' : x > 0 ? 'fr' : 'fm', x * W, y, tusk(h * (b ? .8 + .3 * Math.abs(x) : .74 + .4 * Math.abs(x)), b ? 9 : 7.6, -x * (b ? 20 : 12))); }).join('');
      const kf = y => [[t - 300, 62, y + 6, 0, [.5, .04], 0, 'ease-out'], [t - 280, 62, y + 5, 0, [.6, .1], 1, OUT], [t - 110, 62, y, 0, [1.14, 1.06], 1], [t - 60, 62, y, 0, [1.17, 1], 1, 'ease-in'], [t, 62, y - 3, 0, [.9, 1.16], 1, 'ease-out'], [t + 60, 62, y, 0, [.95, 1.02], 1], [t + 230, 62, y, 0, [.94, 1], 1, 'ease-in'], [t + 380, 62, y + 7, 0, [.8, .04], 1]], p = 1 / 680, sn = s => [[0, 0, 0, -s * 16], [240 * p, 0, 0, -s * 18, 1, 'ease-in'], [300 * p, 0, 0, s * 16], [380 * p, 0, 0, s * 10], [1, 0, 0, s * 8]], J = {fl:sn(1), fr:sn(-1)};
      fly(G, E(0, 0, W * 1.15, 15, '#07020e', 0, .82), [[t - 300, 62, 158, 0, .2, 0, 'ease-out'], [t - 150, 62, 158, 0, 1, 1], [t + 240, 62, 158, 0, 1, 1, 'ease-in'], [t + 380, 62, 158, 0, .6, 0]], {b:1}); move(fly(G, row(1, 84, -9) + gum(-22, -6, 'flesh'), kf(153), {b:1}), J); move(fly(G, row(0, 38, 7) + gum(13, 32, 'flesh') + hi(`M${-W * .7} 6 Q0 20 ${W * .5} 9`, 1.8, .25), kf(160)), J); }); };
  FH.hit = (c, i, b, u) => { const e = EF(c, u); if(!e) return; e.G.debris(62, 146, {n:7, dir:270, spread:120, v:100, g:190, sh:['drop'], col:[GL, '#2fae6a', '#8a4aa2'], life:420}); e.G.dust(62, 159, {n:4, col:'#6a5a7a'}); HATK.react(u, {dx:0, dy:-6, r:i % 2 ? 3 : -3, sq:.16, ms:300}); if(!i) HATK.shake(3); };
  FH.snd = c => { const S9 = HATK.SND, T = ms => S9.at(c, ms); S9.swing(T(-420), .5, 110, 260, .1, 1.4); S9.ring(T(-300), [65, 98], 1, .05); (c.tm || [0]).forEach((t, i) => { S9.thud(T(t), 84, 34, .34, .34 - i * .07); S9.grit(T(t), 380, 1, .16, .13 - i * .03); }); };

  /* gemeinsamer Vorspann jeder Haltung aus CANIM: Rahmen der Figuren am Kontext (reg hängt ihn an) */
  let Q = null; const wrap = (k, d) => { CANIM.reg('acolyte', {[k]:d}); const L = HATK.SPEC.acolyte.clips, w = L['ca_' + k][0]; delete L['ca_' + k]; delete CANIM.DEF.acolyte[k]; return w; };
  const W0 = wrap('__wh', {atk:1, fx(c){ c.cast = 1; if(Q) SHOW[Q.kind](c, Q); }}), WF = wrap('__whf', FH);
  /* spielt Haltung und Bild einer Whisper-Art; Kontakt nach H ms (Spielzeit) */
  const cast = q => { const h = q.h, A = HATK.SPEC, own = A[h.spec]; if(!own) return false; const o = Object.getOwnPropertyDescriptor(A, h.spec), P0 = h.spec === 'acolyte' ? POSE[q.kind](q.H) : CANIM.G.give; Q = q; A[h.spec] = {fig:/./, D:HATK.T(q.H), clips:{x:{...P0, fx:W0.fx, snd(){}}}, card:() => 'x', hs:own.hs}; try { return HATK.strike(h, [], 'hit', 1, true); } finally { Q = null; Object.defineProperty(A, h.spec, o); } };
  const fhtagn = h => { const L = h.spec === 'acolyte' && HATK.SPEC.acolyte.clips, o = L && L.ca_ac2_fhtagn; if(!L) return () => {}; L.ca_ac2_fhtagn = [WF]; return () => { if(o) L.ca_ac2_fhtagn = o; else delete L.ca_ac2_fhtagn; }; };

  /* ---------- Auf der Karte selbst (Innenmaß 134 x 208, Bildfeld um 67/71, Preis um 7/7) ---------- */
  const COL = {dmg:'#a878ff', low:'#6fd8f0', all:'#6fd8f0', grow:'#8fe08a', cheap:'#7a9cff', lit:'#ffd98a', fhtagn:'#5aff9a'};
  const face = kind => `<svg viewBox="0 0 134 208" preserveAspectRatio="none">${j('w1', 48, 0, L('M0 0 C-8 -10 6 -16 -2 -28 C-8 -38 4 -44 0 -54', '#1c0c34', 7, .55) + L('M0 0 C-8 -10 6 -16 -2 -28 C-8 -38 4 -44 0 -54', COL[kind], 3, .85)) + j('w2', 96, 0, L('M0 0 C8 -10 -6 -18 3 -29 C8 -38 -3 -44 2 -52', '#1c0c34', 7, .55) + L('M0 0 C8 -10 -6 -18 3 -29 C8 -38 -3 -44 2 -52', COL[kind], 3, .85))}${j('p', 67, 78, at(0, 0, 0, 1.3, maul()))}`
    + (kind === 'grow' ? [[134, 31, 11], [133, 55, 15], [128, 4, 9], [4, 88, 13], [10, 108, 9]].map(([x, y, r], i) => j('k' + i, x, y, boil(r))).join('') : '') + (kind === 'cheap' ? j('t', 2, 88, E(-2, 3, 17, 9, '#0b0414', 2) + limb([[-4, 2], [-48, -36], [-30, -130], [32, -103]], 9.4, 2, 5, {side:-1, cups:2}) + P('M-19 3 Q-10 9 -2 8 Q8 9 15 3 Q16 12 -2 13 Q-20 12 -19 3Z', '#241038', 1.8)) + [[14, 24, 9], [2, 30, 7], [22, 20, 6]].map(([x, y, r], i) => j('s' + i, x, y, P(`M0 ${-r} L${n(r * .8)} 0 L0 ${r} L${n(-r * .7)} ${n(r * .2)}Z`, 'ice', 1.6))).join('') : '') + '</svg>';
  /* f = Kontakt als Anteil der Leuchtdauer. Alles mit fertigem Vorlauf dt, damit eine neu gebaute Hand an derselben Stelle weiterläuft */
  const put = (el, z, dt) => { const w = document.createElement('div'); w.className = 'whp'; w.style.setProperty('--wc', COL[z.kind]); w.innerHTML = '<i></i>' + face(z.kind); el.appendChild(w); const T0 = {duration:z.ms, delay:-dt, fill:'both'}, f = z.f, A = (s, K0) => { let m = 0; const K = K0.map(k => k.offset == null ? k : {...k, offset:m = Math.min(1, Math.max(m, k.offset))}); w.querySelectorAll(s).forEach(e => e.animate(K, T0)); }, t = (x, y, r = 0, s = 1) => `translate(${n(x)}px,${n(y)}px) rotate(${n(r)}deg) scale(${[].concat(s).map(n).join(',')})`;
    A('i', [{opacity:0, easing:'ease-out'}, {opacity:.6, offset:.14}, {opacity:.34, offset:f * .7}, {opacity:.7, offset:f}, {opacity:0}]);
    A('[data-j="p"]', [{opacity:0, transform:t(0, 4, 0, [.5, .2])}, {opacity:1, transform:t(0, 0), offset:.12}, {opacity:1, transform:t(0, 0), offset:Math.min(.9, f + .14)}, {opacity:0, transform:t(0, 3, 0, [.7, .2])}]);
    A('[data-j="m"]', [.12, .22, .32, .42, .52, .62, .72].reduce((L0, o, i) => L0.concat({offset:o, transform:`scale(${i % 2 ? '1.03,.44' : '.95,1.06'})`, easing:'ease-in-out'}), [{offset:0, transform:'scale(1,.4)'}]).concat({offset:1, transform:'scale(1,.2)'}));
    ['w1', 'w2'].forEach((k, i) => A(`[data-j="${k}"]`, [{opacity:0, transform:t(0, 10, 0, [.7, .2]), offset:0}, {opacity:0, transform:t(0, 10, 0, [.7, .2]), offset:.1 + i * .1}, {opacity:.9, transform:t(0, -2, i ? 4 : -4, 1), offset:.36 + i * .1}, {opacity:0, transform:t(0, -26, i ? -6 : 6, [1.2, .9]), offset:.8 + i * .1}, {opacity:0, transform:t(0, -26), offset:1}]));
    if(z.kind === 'grow') for(let i = 0; i < 5; i++) A(`[data-j="k${i}"]`, [{transform:'scale(0)', offset:0}, {transform:'scale(0)', offset:f - .06 + i * .025, easing:'ease-out'}, {transform:'scale(1.25)', offset:f + .06 + i * .025}, {transform:'scale(1)', offset:f + .13 + i * .025}, {transform:'scale(1)', offset:.86, easing:'ease-in'}, {transform:'scale(0)', offset:1}]);
    if(z.kind === 'cheap'){ A('[data-j="t"]', [{opacity:0, transform:t(-6, 30, -24, .5), offset:0}, {opacity:0, transform:t(-6, 30, -24, .5), offset:f - .34, easing:'ease-out'}, {opacity:1, transform:t(-2, 6, -10, .92), offset:f - .2}, {opacity:1, transform:t(0, 0), offset:f - .06}, {opacity:1, transform:t(0, 0), offset:.8, easing:'ease-in'}, {opacity:0, transform:t(-8, 26, -20, .6), offset:1}]); [1, 2, 3, 4].forEach(i => A(`[data-j="a${i}"]`, [{transform:`rotate(${-14 * i * .7}deg)`, offset:0}, {transform:`rotate(${-14 * i * .7}deg)`, offset:f - .3}, {transform:'rotate(6deg)', offset:f - .02}, {transform:'rotate(1deg)', offset:f + .1}, {transform:'rotate(0deg)', offset:1}]));
      [[10, 60, 90], [-12, 48, -70], [30, 40, 120]].forEach(([x, y, r], i) => A(`[data-j="s${i}"]`, [{opacity:0, transform:t(0, -8, 0, .4), offset:0}, {opacity:0, transform:t(0, -8, 0, .4), offset:f - .02}, {opacity:1, transform:t(x * .3, -4, r * .3), offset:f + .05, easing:'ease-in'}, {opacity:0, transform:t(x, y, r, .8), offset:Math.min(.97, f + .3)}, {opacity:0, transform:t(x, y), offset:1}])); }
    return w; };
  return {cast, fhtagn, put};
})());
const acWhShowable = () => acFx() && !document.hidden && typeof CANIM !== 'undefined' && typeof HATK !== 'undefined';
function acWhHandEl(h, c){ const i = S.active === h.id ? h.hand.indexOf(c) : -1, el = i >= 0 && $('#hand').children[i], r = el && el.getBoundingClientRect(); return el && r.width && r.top < innerHeight - 50 && !$('#hand').classList.contains('hidden') ? el : null; }
function acWhSrc(h, c){                                                     // Bildfeld der flüsternden Karte (Geisterkarte oder Handkarte), sonst der Held
  const g = AC_WHGHOST.get(c); if(g && g.el.isConnected) return {x:g.x, y:g.y - g.hh * .14};
  try { const el = acWhHandEl(h, c), r = el && el.getBoundingClientRect(); if(r) return {x:r.left + r.width / 2, y:r.top + r.height * .34}; } catch(e){}
  return AX.mid(h); }
/* Karte spricht: renderHand baut die Hand währenddessen neu auf, die neue Karte setzt an derselben Stelle fort */
function acWhLit(el, c, hand){ const z = AC_WHLIT.get(c); if(!z) return; const dt = performance.now() - z.t0; if(dt >= z.ms){ AC_WHLIT.delete(c); return; }
  el.querySelectorAll('.whp').forEach(e => e.remove()); const w = acWhV().put(el, z, dt); if(!hand){ setTimeout(() => w.remove(), z.ms - dt); return; }
  el.classList.add('whfx'); if(z.up) z.up.cancel(); const up = z.up = el.animate([{transform:'translateY(0)', easing:'ease-out'}, {transform:'translateY(-13px)', offset:.16}, {transform:'translateY(-9px)', offset:Math.max(.16, z.f * .8)}, {transform:'translateY(-14px)', offset:Math.max(.3, z.f)}, {transform:'translateY(0)'}], {duration:z.ms, delay:-dt, composite:'add'});
  setTimeout(() => { w.remove(); if(!el.querySelector('.whp')) el.classList.remove('whfx'); if(z.up !== up) return; if(AC_WHLIT.get(c) === z) AC_WHLIT.delete(c); }, z.ms - dt); }
{ const _rh = renderHand; renderHand = function(){ const r = _rh.apply(this, arguments);
  if(AC_WHLIT.size && !PREVIEW) for(const el of $('#hand').children) if(el._card && AC_WHLIT.has(el._card) && !el.classList.contains('whfx')) acWhLit(el, el._card, 1);
  return r; }; }
function acWhGhost(h, c){                                                    // Karte liegt nicht sichtbar in der eigenen Hand: Geisterkarte
  const K = acWhK(), L = acWhLayer(), w = document.createElement('div'); w.className = 'whghost'; const ce = makeCard(c); ce.classList.remove('playable', 'selected'); w.appendChild(ce); L.appendChild(w);
  const cw = ce.offsetWidth || 140, hh = ce.offsetHeight || 214, own = mine(h.id); let sc, x, y;
  if(own){ const list = acWhList(h), N = Math.max(1, list.length), k = Math.max(0, list.indexOf(c)); sc = .66; const gap = Math.min(cw * sc * 1.12, (innerWidth * .5) / N); x = innerWidth / 2 + (k - (N - 1) / 2) * gap; y = innerHeight - 14 - hh * sc / 2; }   // eigene Karte: dort, wo die Hand war
  else { const m = AX.mid(h), mx = m.r.left + m.r.width / 2; let top = m.r.top;                                  // Mitspieler: klein über dem Standplatz, oberhalb von Lebensleiste und Statussymbolen
    for(const e of h.el.querySelectorAll('*')){ if(e.closest('.ca-l')) continue; const q = e.getBoundingClientRect(); if(q.width && q.height && q.top < top && q.bottom > top - 160 && Math.abs(q.left + q.width / 2 - mx) < 110) top = q.top; }
    sc = .4; x = mx; y = Math.max(hh * sc / 2 + 44, top - hh * sc / 2 - 10); }
  const tx = x - cw / 2, ty = y - hh / 2; w.style.width = cw + 'px';
  w.animate([{transform:`translate(${tx}px,${ty + (own ? 40 : -6)}px) scale(${sc * .9})`, opacity:0}, {transform:`translate(${tx}px,${ty - 2}px) scale(${sc})`, opacity:1, offset:.7}, {transform:`translate(${tx}px,${ty}px) scale(${sc})`, opacity:1}], {duration:200 * K, easing:'cubic-bezier(.2,.8,.3,1)', fill:'forwards'});
  const g = {el:w, card:ce, x, y, tx, ty, sc, hh:hh * sc, own}; AC_WHGHOST.set(c, g); setTimeout(() => { if(AC_WHGHOST.get(c) === g) acWhEnd(c); }, 6000); return g; }
function acWhEnd(c){                                                         // Geisterkarte verblasst (nicht blockierend)
  const g = AC_WHGHOST.get(c); AC_WHGHOST.delete(c); if(!g || !g.el.isConnected) return; const K = acWhK();
  g.el.animate([{transform:`translate(${g.tx}px,${g.ty}px) scale(${g.sc})`, opacity:1}, {transform:`translate(${g.tx}px,${g.ty + (g.own ? 24 : -6)}px) scale(${g.sc * .94})`, opacity:0}], {duration:220 * K, delay:140 * K, easing:'ease-in', fill:'forwards'}); setTimeout(() => g.el.remove(), 400 * K); }
function acWhCard(h, c, kind, H){                                            // Karte leuchtet und spricht; H = ms bis zur Wirkung
  const K = acWhK(), ms = (H + 380) * K, o = AC_WHLIT.get(c), z = {t0:performance.now(), ms, kind, f:H * K / ms, up:o && o.up}; AC_WHLIT.set(c, z);
  const g0 = AC_WHGHOST.get(c), el = g0 && g0.el.isConnected ? null : acWhHandEl(h, c); if(el){ acWhLit(el, c, 1); return; }
  const g = g0 && g0.el.isConnected ? g0 : acWhGhost(h, c); acWhLit(g.card, c); }
/* eine Whisper-Art zeigen und bis zur Wirkung warten. q.n = wievieltes Flüstern dieses Zugs: ab dem zweiten dichter und leiser. true = eigenes Bild läuft */
async function acWhShow(h, c, kind, ts, q){
  if(!acFx()) return false;
  const H = kind === 'lit' ? 250 : q.n ? 390 : 460, v = q.n ? Math.max(.45, .8 - q.n * .08) : 1; let ok = false;
  if(acWhShowable()) try { acWhCard(h, c, kind, H); ok = acWhV().cast({h, card:c, kind, ts:(ts || []).filter(Boolean), H}); } catch(e){ console.error('whisper', e); }
  try { AUDIO.sfx('acwhisper', {k:kind, v}); } catch(e){}
  await sleep(H);
  if(acFx()) try { AUDIO.sfx('acwhisper', {k:kind, v, hit:1}); } catch(e){}
  return ok; }
/* Block aus dem Geflüster: das Einheitsbild (Schild) schweigt, wenn das eigene Bild läuft */
function acWhBlock(u, n, ok){ const f = gxBlockFx; if(ok) gxBlockFx = () => {}; try { gainBlock(u, n, true); } finally { gxBlockFx = f; } }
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
  let undo = null; if(acWhShowable()) try { acWhCard(h, c, 'fhtagn', 480); undo = acWhV().fhtagn(h); } catch(e){ console.error('whisper', e); }
  h.hand.push(copy); const nr = h.c3noRec; h.c3noRec = true; S.c3depth = (S.c3depth || 0) + 1;
  try { await playCard(h, h.hand.indexOf(copy), null); } finally { if(undo) undo(); S.c3depth--; h.c3noRec = nr; h.hand = h.hand.filter(y => y !== copy); h.discard = (h.discard || []).filter(y => y !== copy); h.vanished = (h.vanished || []).filter(y => y !== copy); }
  if(acFx()) await sleep(240);
}
async function acWhEffect(h, c, q){                                          // der eigene Effekt einer Whisper-Karte (ein Mal)
  const d = CARDS[c.key], x = d.ax || {}, sx = c.upgraded && d.up && d.up.ax || {};
  const prev = S.actor; S.actor = h;
  try {
    for(const kind of ['whDmg', 'whLow', 'whAll']){
      if(!x[kind]) continue;
      const w = acWhStats(c, kind);
      if(kind === 'whDmg' && w.dmg > 0 && alive().length){
        const e = pick(alive());
        let amt = w.dmg + (h.status.strength || 0); if(w.bonusRange) amt += rand(0, w.bonusRange);
        const L = w.extra > 0 ? withNeighbors(e, w.extra) : [e];
        await acWhShow(h, c, 'dmg', L, q);
        for(const t of L){ if(t.dead) continue; const dealt = dealDamage(t, amt);
          if(t.hp <= 0){ killEnemy(t); continue; }
          if(w.poison) applyStatus(t, 'poison', w.poison); if(w.burn) applyStatus(t, 'burn', w.burn); if(w.ice) applyStatus(t, 'ice', w.ice);
          if(w.weak) applyStatus(t, 'weak', w.weak); if(w.vuln) applyStatus(t, 'vulnerable', w.vuln);
          if(w.leech && dealt > 0) heal(h, Math.min(w.leech, w.leechCap || 10)); }
      }
      if(w.block > 0){
        if(kind === 'whLow'){ const t = living().slice().sort((a, b) => a.block - b.block)[0]; if(t) acWhBlock(t, w.block, await acWhShow(h, c, 'low', [t], q)); }
        else gainBlock(h, w.block, true);
      }
      if(w.blockAll > 0){ const ok = await acWhShow(h, c, 'all', living(), q); for(const u of living()) acWhBlock(u, w.blockAll, ok); }
      if(w.sanity > 0){ h.sanity = Math.min(SANITY_MAX, sanityOf(h) + w.sanity); if(acFx()) floatText(h, `+${w.sanity} Sanity`, 'heal-f'); }
      if(w.corrupt) addCorruption(h, w.corrupt);
    }
    if(x.whAtk && alive().length && !h.dead) await acWhAtk(h, c);
    else if((x.whGrow || x.whCD) && !h.dead) await acWhShow(h, c, x.whCD ? 'cheap' : 'grow', null, q);
    if(x.whGrow){ const up = acWhGrowVal(c); c.whGrow = Math.min(x.whCap || 1e9, (c.whGrow || 0) + up); }
    if(x.whCD) c.whCD = (c.whCD || 0) + 1;
  } finally { S.actor = prev; }
  if(x.whAtk && !h.dead && acWhShowable() && alive().length) try { acWhCard(h, c, 'grow', 60); } catch(e){}
  if(acFx()){ try { renderHand(); } catch(e){} }
}
const acWhGrowVal = c => { try { return stats({...c, whGrow:0}).ax.whGrow || 0; } catch(e){ return 0; } };
const acTimes = (h, c) => 1 + acMouths(h) + ((CARDS[c.key].tiers && (h.corruption || 0) >= 100) ? 1 : 0);
async function acWhisper(h, c, q = {n:0}){                                           // Whisper-Karte löst aus (Mehrfach durch Many Mouths / Fhtagn bei 100 Corruption)
  const n = acTimes(h, c);
  for(let k = 0; k < n; k++){
    if(!h.hand.includes(c) || h.dead || !alive().length) break;
    const ch = h.status.acChoir || 0;
    if(h.spec === 'acolyte' || clsOf(h.id) === 'eldritch'){
      if(!ch) loseSanity(h, 1);
      else if(ch > 1){ h.sanity = Math.min(SANITY_MAX, sanityOf(h) + (ch - 1)); if(acFx()) floatText(h, `+${ch - 1} Sanity`, 'heal-f'); }
    }
    await acWhEffect(h, c, q);
    if(c.whLit && h.hand.includes(c) && !h.dead && alive().length){ await acWhShow(h, c, 'lit', null, q); acWhEnd(c); await acPlayFree(h, c, {noCorr:true}); }
    q.n++;
    if(!alive().length || h.dead) break;
    if(acFx()) await sleep(q.n > 1 ? 110 : 160);
  }
  acWhEnd(c);
}
async function acWhisperAll(h){                                           // alle Whisper-Karten der Hand, links nach rechts
  const list = acWhList(h), q = {n:0};
  for(const c of list){ if(!h.hand.includes(c)) continue; await acWhisper(h, c, q); if(!alive().length || h.dead) break; }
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

/* ---------- Klang: tiefes Raunen (Rauschen mit wandernden Formanten, keine hohen Zischlaute). o.k = Art, o.v = Lautstärke (jedes weitere Flüstern eines Zugs leiser),
   o.hit = Wirkung: Hauch am Ohr, dunkler Doppelton beim Schutz, Glucksen beim Wuchern, Grollen aus der Tiefe, Klick der Perle ---------- */
{ const _sfx = AUDIO.sfx; AUDIO.sfx = function(n, o){
    if(n !== 'acwhisper') return _sfx.apply(this, arguments);
    try { if(FASTFWD) return; const A = AUDIO.state, c = A && A.ctx, g = A && A.g; if(!c || !g || !g.sfx) return;
      const {k = 'dmg', v = 1, hit} = o || {}, t = c.currentTime + .01, out = c.createBiquadFilter(); out.type = 'lowpass'; out.frequency.value = hit ? 1200 : 2000; out.Q.value = .5; out.connect(g.sfx); if(g.sfxRev) out.connect(g.sfxRev);
      const env = (p, a, d, t0 = t) => { const e = c.createGain(); e.gain.setValueAtTime(.0001, t0); e.gain.linearRampToValueAtTime(p * v, t0 + a); e.gain.exponentialRampToValueAtTime(.0001, t0 + a + d); e.connect(out); return e; };
      const noise = D => { const len = Math.floor(c.sampleRate * D), b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0); for(let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; return s; };
      const band = (D, f0, f1, q, e, t0 = t) => { const s = noise(D), x = c.createBiquadFilter(); x.type = 'bandpass'; x.Q.value = q; x.frequency.setValueAtTime(f0, t0); x.frequency.exponentialRampToValueAtTime(f1, t0 + D * .8); s.connect(x); x.connect(e); s.start(t0); s.stop(t0 + D); };
      const tone = (f0, f1, p, d, t0 = t) => { const s = c.createOscillator(); s.type = 'sine'; s.frequency.setValueAtTime(f0, t0); s.frequency.exponentialRampToValueAtTime(f1, t0 + d * .8); s.connect(env(p, .02, d, t0)); s.start(t0); s.stop(t0 + d + .1); };
      if(!hit){ (k === 'lit' ? [0, .1] : [0, .11, .23]).forEach((d, i) => { band(.17, [820, 960, 700][i], [1180, 760, 940][i], 3.6, env([.05, .042, .034][i], .05, .1, t + d), t + d); band(.17, 430, 520, 3, env(.026, .05, .1, t + d), t + d); }); return; }
      if(k === 'low' || k === 'all') (k === 'all' ? [110, 165, 220] : [147, 220]).forEach((f, i) => tone(f, f * .995, .026 / (i + 1), .5, t + i * .03));
      else if(k === 'grow'){ tone(120, 210, .032, .1); tone(150, 250, .026, .1, t + .09); band(.2, 340, 620, 2, env(.03, .02, .14)); }
      else if(k === 'cheap'){ tone(74, 52, .03, .42); band(.36, 240, 120, 1.2, env(.03, .025, .26)); }
      else if(k === 'lit') tone(196, 190, .03, .16);
      else { band(.46, 640, 240, 1.6, env(.045, .03, .36)); tone(185, 139, .018, .34); }
    } catch(e){} }; }

/* 16.12.: Sanity-Kosten aller Acolyte-Karten -20 % (Rundung auf ganze Zahl, mind. 1): 5 -> 4, 7 -> 6, 10 -> 8. Upgrade-Delta und Stufen-Texte laufen mit (Thousand Eyes -2 bleibt: 6 -> 4; Black Tide Stufe 50 %: +4 statt +5). */
(() => {
  const f = n => Math.max(1, Math.round(n * 0.8));
  for(const k in CARDS){ const c = CARDS[k]; if(!c || c.spec !== 'acolyte' || c.acSanity20) continue;
    if(c.sanityCost > 0) c.sanityCost = f(c.sanityCost);
    for(const t of (c.tiers || [])) if(t[1] && t[1].sanityCost > 0){ const o = t[1].sanityCost; t[1].sanityCost = f(o); t[2] = String(t[2]).replace('+' + o + ' Sanity', '+' + t[1].sanityCost + ' Sanity'); }
    c.acSanity20 = true; }
})();
