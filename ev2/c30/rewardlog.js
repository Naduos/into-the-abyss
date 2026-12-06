/* ===== Belohnungs-Protokoll und Gem-Hinweise (02.12.) =====
   1) rwShowGem(h, g): kurzer Hinweis mit Name/Stufe/Farbe des Gems (für Gems außerhalb des Gem-Fensters,
      die kein Ergebnisfenster (GXE) zeigt). Nur beim Besitzer des Helden, nie in Vorschau/Nachspielen.
   2) Spiel-Log: nach jeder Aktion (execute) werden Gold, neue Gems und Deck-Änderungen pro Held verglichen
      und als "reward: …"-Zeilen ins Protokoll geschrieben. Nicht in PREVIEW/FASTFWD/Resume (dort nur Stand nachziehen).
   rwSrc('…') setzt für den Rest der laufenden Aktion eine genauere Quelle. */
const RW = {snap:null, run:-1, src:'', known:new Set()};
const rwSilent = () => PREVIEW || FASTFWD || (typeof C3SV !== 'undefined' && C3SV.resuming);
function rwSrc(label){ RW.src = label; }
function rwGemLabel(g){
  if(!g) return '?';
  if(g.rune) return `${(RUNE_TYPES[g.type] || {}).name || g.type} rune`;
  return `${(GEM_TYPES[g.type] || {}).name || g.type}${g.fleeting ? ' fleeting' : ''} (${RARITY[gemRarity(g)].name.toLowerCase()})`;
}
/* Hinweis in der Mitte oben: Gem-Symbol + farbiger Name */
function rwShowGem(h, g, prefix){
  if(rwSilent() || !h || !g) return;
  try { if(!mine(h.id)) return; } catch(e){}
  const box = document.getElementById('toasts'); if(!box) return;
  const col = gemColor(g), many = (S.party || []).length > 1;
  const t = document.createElement('div'); t.className = 'toast rwgem';
  t.style.cssText = `display:flex;align-items:center;gap:8px;border-color:${col};box-shadow:0 0 10px ${col}55`;
  t.innerHTML = `<span style="display:inline-flex">${gemSVG(g, 22)}</span><span>${prefix || ''}${many ? h.name + ': ' : ''}<b style="color:${col}">${g.rune ? RUNE_TYPES[g.type].name : gemTitle(g)}</b></span>`;
  box.appendChild(t); setTimeout(() => t.remove(), 3200);
}
/* Hinweis für zurückgegebene Gems (Karte entfernt) */
function rwGemsBackNote(h, list){
  if(rwSilent() || !h || !list.length) return;
  try { if(!mine(h.id)) return; } catch(e){}
  const box = document.getElementById('toasts'); if(!box) return;
  const t = document.createElement('div'); t.className = 'toast rwgem';
  t.textContent = `Gems returned to your bag: ${list.map(g => g.rune ? RUNE_TYPES[g.type].name : gemTitle(g)).join(', ')}`;
  box.appendChild(t); setTimeout(() => t.remove(), 3800);
}

/* ---- Protokoll ---- */
function rwHeroes(){ return (S.party || []).map(id => S.heroes[id]).filter(Boolean); }
function rwGemIds(h, set){ for(const g of h.gems || []) set.add(g.id); for(const c of h.deck || []){ for(const g of c.gems || []) set.add(g.id); if(c.rune) set.add(c.rune.id); } }
function rwTake(){
  const snap = {};
  for(const h of rwHeroes()){
    const d = new Map(); for(const c of h.deck || []) if(!c.tmp) d.set(c.id, {c, key:c.key, up:!!c.upgraded, foil:!!isFoil(c)});
    snap[h.id] = {gold:h.gold || 0, deck:d};
    rwGemIds(h, RW.known);
  }
  RW.snap = snap; RW.run = S.runId;
}
function rwCardName(c){ try { return cardName(c).replace(/\+$/, '') + (c.upgraded ? '+' : ''); } catch(e){ return c.key; } }
function rwDiff(src, a, pre){
  const lines = [], before = RW.snap || {}, known = RW.known;
  for(const h of rwHeroes()){
    const b = before[h.id]; if(!b) continue;
    const who = h.name, p = (S.post || {})[h.id];
    const fresh = !!(pre && pre.ph !== 'post' && S.phase === 'post' && p && p.kind === 'reward');
    // Gold
    let d = (h.gold || 0) - b.gold;
    if(fresh && p.gold && d > 0){ const f = Math.min(d, p.gold); lines.push(`${who} +${f} gold (fight reward)`); d -= f; }
    if(d) lines.push(`${who} ${d > 0 ? '+' : '−'}${Math.abs(d)} gold (${src})`);
    // Gems: neue Ids im Beutel (Gems auf Karten oder früher gesehene gelten nicht als neu)
    for(const g of h.gems || []){
      if(known.has(g.id)) continue;
      const s = fresh ? (p.gem && p.gem.id === g.id ? 'fight reward' : 'fight bonus') : src;
      lines.push(`${who} gem ${rwGemLabel(g)} (${s})`);
    }
    // Karten
    const now = new Map(); for(const c of h.deck || []) if(!c.tmp) now.set(c.id, c);
    const taken = a && (a.t === 'pick' || (a.t === 'ev' && a.op === 'claim'));
    for(const [id, c] of now){
      const o = b.deck.get(id);
      if(!o){ lines.push(`${who} card ${taken ? 'taken' : 'added'}: ${rwCardName(c)}${isFoil(c) ? ' (foil)' : ''} (${src})`); continue; }
      if(c.upgraded && !o.up) lines.push(`${who} card upgraded: ${rwCardName(c)} (${src})`);
      if(isFoil(c) && !o.foil) lines.push(`${who} card made foil: ${rwCardName(c)} (${src})`);
    }
    for(const [id, o] of b.deck) if(!now.has(id)) lines.push(`${who} card removed: ${rwCardName(o.c)}${o.foil ? ' (foil)' : ''} (${src})`);
  }
  return lines;
}
function rwSource(a, pre){
  if(RW.src) return RW.src;
  switch(a && a.t){
    case 'pick': case 'reroll': return 'fight reward';
    case 'buy': case 'shopreroll': return 'shop';
    case 'sellgem': return 'shop, sold gem';
    case 'remove': return pre.kind === 'shop' ? 'shop' : 'card removal';
    case 'rest': case 'unsocket': case 'campup': case 'campdone': return 'campfire';
    case 'bmbuy': return 'black market';
    case 'sendgold': return 'gold gift';
    case 'fuse': return 'gem fusion';
    case 'runefuse': return 'rune fusion';
    case 'ev': return 'event ' + (pre.ev || 'unknown');
    case 'play': case 'end': return pre.ph !== 'post' && S.phase === 'post' ? 'fight' : 'combat';
    default: return (a && a.t) || 'other';
  }
}
function rwFlush(src, a, pre){
  try {
    if(rwSilent() || !S.runActive || RW.run !== S.runId || !RW.snap){ rwTake(); return; }
    for(const l of rwDiff(src, a, pre)) alog('reward: ' + l);
  } catch(e){ console.warn('rwlog', e); }
  try { rwTake(); } catch(e){}
}
{ const _rwEx = execute; execute = async function(a){
    const NOQ = ['start', 'tolobby', 'assign', 'spec', 'formation', 'fready'].includes(a && a.t);
    let pre = null;
    try {
      pre = {ph:S.phase, ev:S.event && S.event.type, kind:a && a.h && S.post && S.post[a.h] ? S.post[a.h].kind : ''};
      if(NOQ) RW.snap = null; else rwFlush('other', null, pre);   // Änderungen zwischen Aktionen (Zeitgeber o. Ä.)
      RW.src = '';
    } catch(e){}
    try { return await _rwEx.apply(this, arguments); }
    finally { try { if(NOQ) rwTake(); else rwFlush(rwSource(a, pre || {}), a, pre || {}); } catch(e){} RW.src = ''; }
  }; }
/* Quicksand: das Ergebnisfenster (GXE) zeigt die zurückgegebenen Gems schon */
for(const k of ['EV3_PICK', 'EV3_DONE']){ try { const o = window[k] || (k === 'EV3_PICK' ? EV3_PICK : EV3_DONE), f = o && o.quicksand; if(f) o.quicksand = function(){ RW.noBack = 1; try { return f.apply(this, arguments); } finally { RW.noBack = 0; } }; } catch(e){} }
