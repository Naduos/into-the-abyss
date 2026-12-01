/* ===== Run-Statistik am Ende des Runs (01.12.) =====
   Alles hängt am Spielzustand (S.rs) und wird nur aus deterministisch ausgeführten Aktionen gespeist -> bei allen Koop-Mitspielern
   und nach dem Fortsetzen (Log-Nachspielen) identisch. Zeit: Zeitstempel (a.ts) der Aktionen, vom Host beim Eintragen ins Log gesetzt. */
const RS_GAP_MAX = 5 * 60 * 1000;                       // längere Pausen zwischen zwei Aktionen (AFK, Speichern & Beenden) zählen höchstens so viel
const RS = {afterResume:false};
function rsNew(a){ return {last:a && a.ts || 0, ms:0, rounds:0, fights:0, events:0, shops:0, camps:0, kN:0, kE:0, kB:0, biomes:[], h:{}}; }
function rsH(id){ if(!S.rs) return null; return S.rs.h[id] = S.rs.h[id] || {cards:0, taken:0, falls:0, goldIn:0, goldOut:0, blows:0, blocked:0}; }
/* Zeitstempel in jede neue Aktion (nur der Host/Solo-Client trägt ins Log ein; Gäste bekommen die Aktion samt Stempel) */
{ const _la = logAct; logAct = function(a){ if(a && typeof a === 'object' && a.ts == null){ try { a.ts = Date.now(); if(RS.afterResume){ a.rg = 1; RS.afterResume = false; } } catch(e){} } return _la.apply(this, arguments); }; }
{ const _cr = c3ResumeRun; c3ResumeRun = async function(){ const r = await _cr.apply(this, arguments); RS.afterResume = true; return r; }; }
/* Run beginnt */
{ const _sr = startRun; startRun = function(a){ const r = _sr.apply(this, arguments); S.rs = rsNew(a); rsClose(); return r; }; }
/* Aktionen: Zeit, Karten, Gold */
{ const _ex = execute; execute = async function(a){
    const rs = S.rs; let g0 = null, inHand = false;
    try {
      if(rs && a && a.ts){ if(a.t !== 'start' && rs.last && !a.rg) rs.ms += Math.max(0, Math.min(RS_GAP_MAX, a.ts - rs.last)); rs.last = a.ts; }
      if(rs && S.heroes){ g0 = {}; for(const id in S.heroes) g0[id] = S.heroes[id].gold || 0; }
      if(rs && a && a.t === 'play' && a.h && S.heroes[a.h]) inHand = S.heroes[a.h].hand.some(c => c.id === a.card);
    } catch(e){}
    const r = await _ex.apply(this, arguments);
    try {
      if(S.rs === rs && rs){
        if(g0) for(const id in g0){ const h = S.heroes && S.heroes[id]; if(!h) continue; const d = (h.gold || 0) - g0[id], o = rsH(id); if(d > 0) o.goldIn += d; else if(d < 0) o.goldOut -= d; }
        if(inHand){ const h = S.heroes[a.h]; if(h && !h.hand.some(c => c.id === a.card)) rsH(a.h).cards++; }
      }
    } catch(e){}
    return r; }; }
/* Zähler: Kämpfe/Runden, Räume, Gegner, Schaden, Tode */
{ const _sf = startFight; startFight = function(){ if(!PREVIEW && S.rs){ S.rs.rounds += S.round || 0; S.rs.fights++; } return _sf.apply(this, arguments); }; }
{ const _er = enterRoom; enterRoom = function(type){ if(!PREVIEW && S.rs){ if(type === 'shop') S.rs.shops++; else if(type === 'camp') S.rs.camps++; else if(type === 'event') S.rs.events++;
      if(S.biome && !S.rs.biomes.includes(S.biome)) S.rs.biomes.push(S.biome); }
    return _er.apply(this, arguments); }; }
{ const _ec = enterRoomCamp; enterRoomCamp = function(){ if(!PREVIEW && S.rs){ S.rs.camps++; if(S.event) S.rs.events--; } return _ec.apply(this, arguments); }; }   // verstecktes Lagerfeuer: zählt als Lager, nicht als Event
{ const _ke = killEnemy; killEnemy = function(e){ const was = !!(e && e.dead), r = _ke.apply(this, arguments);
    try { if(!PREVIEW && S.rs && e && e.dead && !was && !e.minionFlee){
      if(e.boss) S.rs.kB++; else if(e.elite) S.rs.kE++; else S.rs.kN++;
      if(S.actor && S.actor.hero) rsH(S.actor.id).blows++; } } catch(x){}
    return r; }; }
{ const _kh = krHp; krHp = function(t, before){ try { if(!PREVIEW && S.rs && t && t.hero && before > t.hp) rsH(t.id).taken += before - t.hp; } catch(x){} return _kh.apply(this, arguments); }; }   // alle HP-Verluste laufen über krHp (Angriffe, DoT, Selbstschaden)
function rsTaken(h, v){ try { if(!PREVIEW && S.rs && h && h.hero && v > 0) rsH(h.id).taken += v; } catch(x){} }   // von evHurt (Event-Schaden) aufgerufen
{ const _ha = histAdd; histAdd = function(u, kind, n){ try { if(kind === 'absorbed' && n > 0 && !PREVIEW && S.rs && u && u.hero) rsH(u.id).blocked += n; } catch(x){} return _ha.apply(this, arguments); }; }   // vom Block abgefangener Schaden
{ const _hd = checkHeroDeaths; checkHeroDeaths = function(){ let before = null;
    try { if(!PREVIEW && S.rs){ before = {}; heroList().forEach(h => before[h.id] = !!h.dead); } } catch(x){}
    const r = _hd.apply(this, arguments);
    try { if(before) heroList().forEach(h => { if(h.dead && !before[h.id]) rsH(h.id).falls++; }); } catch(x){}
    return r; }; }

/* ---------- Anzeige ---------- */
const rsFmtTime = ms => { const s = Math.round(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), p = n => String(n).padStart(2, '0'); return h ? `${h}:${p(m)}:${p(s % 60)}` : `${m}:${p(s % 60)}`; };
const rsNum = n => (n || 0).toLocaleString('en-US');
function rsClose(){ const el = document.getElementById('rsScreen'); if(el) el.remove(); }
const RS_DOT = /^(poison|burn|bleed|scorch|toxin|radiance)$/i;   // DoT-Stapel (Offense), Rest der Debuffs zählt zu Support
const rsDots = det => Object.entries(det || {}).reduce((t, [k, n]) => t + (RS_DOT.test(k) ? n : 0), 0);
function rsData(){
  const rs = S.rs, run = (S.stats && S.stats.run) || {};
  const heroes = (S.party || []).map(id => S.heroes[id]).filter(Boolean).map(h => {
    const o = run[h.id] || {}, d = o.det || {}, dd = d.dmg || {}, hl = d.heal || {}, ex = (rs.h[h.id]) || {};
    return {h, v:{dmg:o.dmg || 0, hp:dd.hp || 0, shield:dd.shield || 0, direct:dd.direct || 0, dot:dd.dot || 0, thorns:dd.thorns || 0, taken:ex.taken || 0,
      heal:o.heal || 0, healSelf:hl.self || 0, healTeam:hl.others || 0, block:o.block || 0, blockSelf:((d.block || {}).self) || 0, blockOth:((d.block || {}).others) || 0, blocked:ex.blocked || 0, debuff:Math.max(0, (o.debuff || 0) - rsDots(d.debuff)), dots:rsDots(d.debuff), buff:o.buff || 0, cards:ex.cards || 0, blows:ex.blows || 0,
      goldIn:ex.goldIn || 0, goldOut:ex.goldOut || 0, falls:ex.falls || 0, deck:h.deck.length, gems:(h.gems || []).length}};
  });
  return {rs, heroes, rounds:rs.rounds + (S.round || 0)};
}
const RS_GROUPS = [   // Gruppe: [Name, Farbe, Symbol, Zeilen]; Zeile: [Schlüssel, Beschriftung, Unterzeile?, Krone?]
  ['Offense', '#ff7a6e', '<path d="M3 17 L15 5 M12 3 H17 V8 M3 17 L6 18 L5 15" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    [['dmg', 'Damage dealt', 0, 1], ['hp', 'against HP', 1], ['shield', 'against Block', 1], ['direct', 'direct', 1], ['dot', 'indirect (Poison, Burn, …)', 1], ['thorns', 'Thorns', 1], ['blows', 'Kills', 1, 1], ['dots', 'DoTs applied', 0, 1]]],
  ['Defense', '#7fb8ff', '<path d="M10 2 L17 5 V10 C17 14 14 17 10 18 C6 17 3 14 3 10 V5 Z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>',
    [['taken', 'Damage taken', 0, 0], ['blocked', 'Damage blocked', 1], ['block', 'Block gained', 0, 1], ['blockSelf', 'on self', 1], ['blockOth', 'on others', 1], ['falls', 'Times fallen', 0, 0]]],
  ['Support', '#7cd47c', '<path d="M10 17 C3 12 3 6 6.5 5 C8.5 4.5 10 6 10 7 C10 6 11.5 4.5 13.5 5 C17 6 17 12 10 17 Z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>',
    [['heal', 'Healing', 0, 1], ['healSelf', 'on self', 1], ['healTeam', 'on team', 1], ['buff', 'Buffs given', 0, 1], ['debuff', 'Debuffs applied', 0, 1]]],
  ['Other', '#b9a77f', '<circle cx="10" cy="10" r="6" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="10" cy="10" r="1.6" fill="currentColor"/>',
    [['cards', 'Cards played', 0, 1], ['goldIn', 'Gold earned', 0, 1], ['goldOut', 'Gold spent', 0, 0], ['deck', 'Deck size', 0, 0]]]];
const RS_ROWS = RS_GROUPS.flatMap(g => g[3]);
const RS_CROWN = '<svg class="rs-crown" viewBox="0 0 20 14" width="15" height="11"><path d="M1 12 L2 3 L6.5 8 L10 1 L13.5 8 L18 3 L19 12 Z" fill="#ffd24a" stroke="#6a4208" stroke-width="1.2" stroke-linejoin="round"/><path d="M3 10.5 H17" stroke="#fff3b0" stroke-width="1"/></svg>';
function rsShow(won){
  if(!S.rs || FASTFWD || PREVIEW) return;
  rsClose();
  const D = rsData(), rs = D.rs, n = D.heroes.length;
  const stage = document.getElementById('stage') || document.body;
  const el = document.createElement('div'); el.id = 'rsScreen'; el.className = won ? 'won' : 'lost';
  const nb = Math.floor(S.room / BIOME_ROOMS);
  const sub = won ? (nb >= RUN_BIOMES ? 'All bosses have fallen. The dungeon is cleared!' : `The heroes leave the abyss after ${nb} biome${nb === 1 ? '' : 's'}.`) : `All heroes have fallen in room ${S.room} of ${ROOMS_PER_RUN}.`;
  const kills = rs.kN + rs.kE + rs.kB;
  const tiles = [['Run time', rsFmtTime(rs.ms), ''], ['Rooms', `${S.room}<small>/${ROOMS_PER_RUN}</small>`, `${rs.fights} fights`], ['Rounds', rsNum(D.rounds), ''],
    ['Enemies slain', rsNum(kills), `${rs.kN} normal, ${rs.kE} elite, ${rs.kB} boss`], ['Events', rs.events, ''], ['Shops', rs.shops, ''], ['Campfires', rs.camps, ''],
    ['Biomes', rs.biomes.length || 1, `<span class="rs-dots">${(rs.biomes.length ? rs.biomes : [S.biome]).map(k => `<i title="${(BIOMES[k] && BIOMES[k].name || k).replace(/"/g, '')}" style="background:${BIOMES[k] && BIOMES[k].color || '#999'};box-shadow:0 0 6px ${BIOMES[k] && BIOMES[k].glow || '#999'}"></i>`).join('')}</span>`]];
  const best = {}; for(const [k, , , crown] of RS_ROWS){ if(!crown || n < 2) continue; const m = Math.max(...D.heroes.map(x => x.v[k])); if(m > 0) best[k] = m; }
  const col = D.heroes.map(({h, v}) => { const sp = h.spec && specOf(h.id, h.spec), c = sp && sp.color || '#cbbfd8';
    return `<div class="rs-hero${h.dead ? ' dead' : ''}" style="--c:${c}"><div class="rs-hh"><span class="rs-pic">${heroPortrait(h.id, 44, true)}</span><b>${heroLabel(h.id)}</b><i>${h.dead ? 'fallen' : `${h.hp}/${h.maxHp} HP`}</i></div>
      ${RS_GROUPS.map(([gn, gc, gi, gr]) => `<div class="rs-grp" style="--g:${gc}"><div class="rs-gh"><svg viewBox="0 0 20 20" width="13" height="13">${gi}</svg>${gn}</div>${gr.map(([k, name, sub1]) => { const val = v[k];   // Run-Ende: alle Zeilen immer zeigen (auch 0)
        return `<div class="rs-row${sub1 ? ' sub' : ''}${best[k] && val === best[k] ? ' top' : ''}"><span>${name}</span><b>${rsNum(val)}${best[k] && val === best[k] ? RS_CROWN : ''}</b></div>`; }).join('')}</div>`).join('')}</div>`; }).join('');
  el.innerHTML = `<div class="rs-box"><div class="rs-head"><h1>${won ? 'Victory' : 'Defeat'}</h1><p>${sub}</p></div>
    <div class="rs-tiles">${tiles.map(([t, v, s]) => `<div class="rs-tile"><em>${t}</em><b>${v}</b><small>${s}</small></div>`).join('')}</div>
    <div class="rs-heroes n${n}">${col}</div>
    <button class="mbtn b-pri rs-go" id="rsGo">Continue</button></div>`;
  stage.appendChild(el);
  el.querySelector('#rsGo').onclick = () => { el.classList.add('out'); setTimeout(rsClose, 260); };
  { const bx = el.querySelector('.rs-box'), k = Math.min(1, 704 / bx.offsetHeight); if(k < 1) bx.style.transform = `scale(${k.toFixed(3)})`; }   // passt immer auf die 720er Bühne
  requestAnimationFrame(() => el.classList.add('on'));
}
/* nach den Sieg-/Niederlage-Animationen */
{ const _rw = runWon; runWon = function(){ const r = _rw.apply(this, arguments);
    if(!FASTFWD && !PREVIEW && !C3SV.resuming) setTimeout(() => { if(S.phase === 'won') rsShow(true); }, FASTFWD ? 0 : 2300 * GX_FX_SLOW); return r; }; }
{ const _df = defeat; defeat = function(){ const fxStart = !FASTFWD && !_df._fx && !defeat._fx, r = _df.apply(this, arguments);
    if(!fxStart && !FASTFWD && !PREVIEW && !C3SV.resuming && S.phase === 'lost') rsShow(false); return r; }; }
{ const _hov = hideOverlay; hideOverlay = function(){ rsClose(); return _hov.apply(this, arguments); }; }
