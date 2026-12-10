/* ===== Run-Statistik am Ende des Runs (01.12.) =====
   Alles hängt am Spielzustand (S.rs) und wird nur aus deterministisch ausgeführten Aktionen gespeist -> bei allen Koop-Mitspielern
   und nach dem Fortsetzen (Log-Nachspielen) identisch. Zeit: Zeitstempel (a.ts) der Aktionen, vom Host beim Eintragen ins Log gesetzt. */
const RS_GAP_MAX = 5 * 60 * 1000;                       // längere Pausen zwischen zwei Aktionen (AFK, Speichern & Beenden) zählen höchstens so viel
const RS = {afterResume:false};
function rsNew(a){ return {last:a && a.ts || 0, ms:0, rounds:0, fights:0, events:0, shops:0, camps:0, kN:0, kE:0, kB:0, biomes:[], h:{}, fl:[], ol:[]}; }   // fl = gewonnene Kämpfe [Raum, Typ n/e/b, Runden], ol = Räume ohne Kampf (Event/Lager/Shop) für das Leaderboard
function rsH(id){ if(!S.rs) return null; return S.rs.h[id] = S.rs.h[id] || {cards:0, taken:0, falls:0, goldIn:0, goldOut:0, blows:0, culls:0, blocked:0}; }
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
/* Leaderboard-Zähler: pro gewonnenem Kampf Raum, Typ und gebrauchte Runden; pro Nicht-Kampf-Raum die Raumnummer */
{ const _vc = victory; victory = function(){ try { if(!PREVIEW && S.rs && S.phase !== 'post'){ const fl = S.rs.fl = S.rs.fl || [], t = S.special && S.special.boss ? 'b' : S.enemies.some(e => e.elite) ? 'e' : 'n';
      if(!fl.length || fl[fl.length - 1][0] !== S.room) fl.push([S.room, t, Math.max(1, S.round || 1)]); } } catch(x){}
    return _vc.apply(this, arguments); }; }
{ const _e2 = enterRoom; enterRoom = function(type){ const r = _e2.apply(this, arguments); try { if(!PREVIEW && S.rs && type !== 'normal' && type !== 'elite' && type !== 'boss') (S.rs.ol = S.rs.ol || []).push(S.room); } catch(x){} return r; }; }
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
function rsClose(){ rsStop(); ['rsScreen', 'rsVeil', 'rsDim'].forEach(id => { const el = document.getElementById(id); if(el) el.remove(); }); }
/* weicher Übergang Run-Ende -> Statistik: Banner bleibt kurz, Vignette schließt sich, dann gestaffelter Aufbau. Klick/Taste überspringt */
const rsK = () => (typeof GX_FX_SLOW !== 'undefined' && GX_FX_SLOW || 1) / Math.max(1, typeof OPT !== 'undefined' && +OPT.speed || 1);
let RS_T = null;
function rsSnd(n, o){ try { AUDIO.sfx(n, o); } catch(e){} }
function rsStop(){ const T = RS_T; if(!T) return; RS_T = null; T.timers.forEach(clearTimeout); if(T.raf) cancelAnimationFrame(T.raf);
  removeEventListener('pointerdown', T.skip, true); removeEventListener('keydown', T.skip, true);
  const el = document.getElementById('rsScreen'); if(el){ el.classList.add('fin'); if(T.raf) rsCountFin(); } }
function rsSkip(e){ const T = RS_T; if(!T) return;
  if(e && e.type === 'keydown' && (e.repeat || /^(Shift|Control|Alt|Meta)$/.test(e.key))) return;
  if(e && T.phase !== 'wait'){ e.stopPropagation(); e.preventDefault(); }   // während Abblende/Aufbau: Eingabe nur zum Überspringen
  if(T.phase === 'wait' || T.phase === 'fade'){ const won = T.won; rsStop(); rsShow(won, true); return; }
  const el = document.getElementById('rsScreen'); if(el) el.classList.add('fin'); rsCountFin(); rsStop(); }
function rsBegin(won, hold){   // hold = wie lange das Sieg-/Niederlage-Banner stehen bleibt (ms, vor Tempo)
  if(!S.rs || FASTFWD || PREVIEW) return;
  rsClose();
  const k = rsK(), T = RS_T = {won, timers:[], phase:'wait', skip:rsSkip};
  if(!won && document.querySelector('.gxl.gxdark')){ const st = document.getElementById('stage'), dm = document.createElement('div'); dm.id = 'rsDim'; if(st) st.appendChild(dm); }   // Niederlage: Szene bleibt abgedunkelt, wenn die gx-Abblende endet (kein Aufhellen unter dem Banner)
  addEventListener('pointerdown', T.skip, true); addEventListener('keydown', T.skip, true);
  T.timers.push(setTimeout(() => { if(RS_T !== T) return;
    if(S.phase !== (won ? 'won' : 'lost')){ rsStop(); return; }
    T.phase = 'fade';
    const stage = document.getElementById('stage') || document.body, v = document.createElement('div'), fade = (won ? 760 : 600) * k;
    v.id = 'rsVeil'; v.className = won ? 'won' : 'lost'; stage.appendChild(v);
    v.animate([{opacity:0, '--rsr':'95%'}, {opacity:1, '--rsr':'40%', offset:.45}, {opacity:1, '--rsr':'-40%'}], {duration:fade, easing:'cubic-bezier(.45,0,.6,1)', fill:'forwards'});
    document.querySelectorAll('.gxl').forEach(l => { try { l.animate([{opacity:getComputedStyle(l).opacity}, {opacity:0}], {duration:fade * .8, fill:'forwards'}); } catch(x){} });
    rsSnd('whoosh', {down:true, d:.75, v:.1});
    T.timers.push(setTimeout(() => { if(RS_T !== T) return; rsShow(won); }, fade + 150 * k));
  }, hold * k));
}
function rsCountFin(){ document.querySelectorAll('#rsScreen [data-n]').forEach(x => x.textContent = rsNum(+x.dataset.n)); }
function rsCount(T, delay, dur){   // Zahlen zählen kurz hoch (ein rAF-Takt für alle)
  const els = [...document.querySelectorAll('#rsScreen [data-n]')].filter(x => +x.dataset.n > 0); els.forEach(x => x.textContent = '0');
  let t0 = 0; const step = now => { if(RS_T !== T) return; if(!t0) t0 = now + delay; const p = Math.max(0, Math.min(1, (now - t0) / dur)), q = 1 - Math.pow(1 - p, 3);
    els.forEach(x => x.textContent = rsNum(Math.round(+x.dataset.n * q))); if(p < 1) T.raf = requestAnimationFrame(step); else T.raf = 0; };
  T.raf = requestAnimationFrame(step); }
const RS_DOT = /^(poison|burn|bleed|scorch|toxin|radiance)$/i;   // DoT-Stapel (Offense), Rest der Debuffs zählt zu Support
/* Radiant Burn (m2dot) laeuft nicht ueber applyStatus: neue Eintraege beim Status-Update einmal als DoT zaehlen (Wert = Schaden pro Tick) */
{ const _md = m2DotStatus; m2DotStatus = function(e){
    try { if(e && !e.hero && !PREVIEW) for(const q of e.m2dot || []) if(!q._rs){ q._rs = 1; const h = S.heroes && S.heroes[q.by]; if(h) statAdd(h, 'debuff', q.n || 1, 'radiance'); } } catch(x){}
    return _md.apply(this, arguments); }; }
const rsDots = det => Object.entries(det || {}).reduce((t, [k, n]) => t + (RS_DOT.test(k) ? n : 0), 0);
function rsData(){
  const rs = S.rs, run = (S.stats && S.stats.run) || {};
  const heroes = (S.party || []).map(id => S.heroes[id]).filter(Boolean).map(h => {
    const o = run[h.id] || {}, d = o.det || {}, dd = d.dmg || {}, hl = d.heal || {}, ex = (rs.h[h.id]) || {};
    return {h, v:{dmg:o.dmg || 0, hp:dd.hp || 0, shield:dd.shield || 0, direct:dd.direct || 0, dot:dd.dot || 0, thorns:dd.thorns || 0, taken:ex.taken || 0,
      heal:o.heal || 0, healSelf:hl.self || 0, healTeam:hl.others || 0, block:o.block || 0, blockSelf:((d.block || {}).self) || 0, blockOth:((d.block || {}).others) || 0, blocked:ex.blocked || 0, debuff:Math.max(0, (o.debuff || 0) - rsDots(d.debuff)), dots:rsDots(d.debuff), buff:o.buff || 0, cards:ex.cards || 0, blows:ex.blows || 0, culls:ex.culls || 0,
      goldIn:ex.goldIn || 0, goldOut:ex.goldOut || 0, falls:ex.falls || 0, deck:h.deck.length, gems:(h.gems || []).length}};
  });
  return {rs, heroes, rounds:rs.rounds + (S.round || 0)};
}
const RS_GROUPS = [   // Gruppe: [Name, Farbe, Symbol, Zeilen]; Zeile: [Schlüssel, Beschriftung, Unterzeile?, Krone?]
  ['Offense', '#ff7a6e', '<path d="M3 17 L15 5 M12 3 H17 V8 M3 17 L6 18 L5 15" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    [['dmg', 'Damage dealt', 0, 1], ['hp', 'against HP', 1], ['shield', 'against Block', 1], ['direct', 'direct', 1], ['dot', 'indirect (DoTs, …)', 1], ['thorns', 'Thorns', 1], ['blows', 'Kills', 1, 1], ['culls', 'Executions', 1], ['dots', 'DoTs applied', 0, 1]]],
  ['Defense', '#7fb8ff', '<path d="M10 2 L17 5 V10 C17 14 14 17 10 18 C6 17 3 14 3 10 V5 Z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>',
    [['taken', 'Damage taken', 0, 0], ['blocked', 'Damage blocked', 1], ['block', 'Block gained', 0, 1], ['blockSelf', 'on self', 1], ['blockOth', 'on others', 1], ['falls', 'Times fallen', 0, 0]]],
  ['Support', '#7cd47c', '<path d="M10 17 C3 12 3 6 6.5 5 C8.5 4.5 10 6 10 7 C10 6 11.5 4.5 13.5 5 C17 6 17 12 10 17 Z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>',
    [['heal', 'Healing', 0, 1], ['healSelf', 'on self', 1], ['healTeam', 'on team', 1], ['buff', 'Buffs given', 0, 1], ['debuff', 'Debuffs applied', 0, 1]]],
  ['Other', '#b9a77f', '<circle cx="10" cy="10" r="6" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="10" cy="10" r="1.6" fill="currentColor"/>',
    [['cards', 'Cards played', 0, 1], ['goldIn', 'Gold earned', 0, 1], ['goldOut', 'Gold spent', 0, 0], ['deck', 'Deck size', 0, 0]]]];
const RS_ROWS = RS_GROUPS.flatMap(g => g[3]);
const RS_CROWN = '<svg class="rs-crown" viewBox="0 0 20 14" width="15" height="11"><path d="M1 12 L2 3 L6.5 8 L10 1 L13.5 8 L18 3 L19 12 Z" fill="#ffd24a" stroke="#6a4208" stroke-width="1.2" stroke-linejoin="round"/><path d="M3 10.5 H17" stroke="#fff3b0" stroke-width="1"/></svg>';
function rsShow(won, instant){
  if(!S.rs || FASTFWD || PREVIEW) return;
  const veil = document.getElementById('rsVeil'); { const o = document.getElementById('rsScreen'); if(o) o.remove(); }
  const D = rsData(), rs = D.rs, n = D.heroes.length;
  const stage = document.getElementById('stage') || document.body;
  const el = document.createElement('div'); el.id = 'rsScreen'; el.className = won ? 'won' : 'lost';
  const nb = Math.floor(S.room / BIOME_ROOMS);
  const sub = won ? (nb >= RUN_BIOMES ? 'All bosses have fallen. The dungeon is cleared!' : `The heroes leave the abyss after ${nb} biome${nb === 1 ? '' : 's'}.`) : `All heroes have fallen in room ${S.room} of ${ROOMS_PER_RUN}.`;
  const kills = rs.kN + rs.kE + rs.kB;
  const tiles = [['Run time', rsFmtTime(rs.ms), ''], ['Rooms', `<span data-n="${S.room}">${S.room}</span><small>/${ROOMS_PER_RUN}</small>`, `${rs.fights} fight${rs.fights === 1 ? "" : "s"}`], ['Rounds', `<span data-n="${D.rounds || 0}">${rsNum(D.rounds)}</span>`, ''],
    ['Enemies slain', `<span data-n="${kills}">${rsNum(kills)}</span>`, `${rs.kN} normal, ${rs.kE} elite, ${rs.kB} boss`], ['Events', rs.events, ''], ['Shops', rs.shops, ''], ['Campfires', rs.camps, ''],
    ['Biomes', rs.biomes.length || 1, `<span class="rs-dots">${(rs.biomes.length ? rs.biomes : [S.biome]).map(k => `<i title="${(BIOMES[k] && BIOMES[k].name || k).replace(/"/g, '')}" style="background:${BIOMES[k] && BIOMES[k].color || '#999'};box-shadow:0 0 6px ${BIOMES[k] && BIOMES[k].glow || '#999'}"></i>`).join('')}</span>`]];
  const best = {}; for(const [k, , , crown] of RS_ROWS){ if(!crown || n < 2) continue; const m = Math.max(...D.heroes.map(x => x.v[k])); if(m > 0) best[k] = m; }
  const col = D.heroes.map(({h, v}) => { const sp = h.spec && specOf(h.id, h.spec), c = sp && sp.color || '#cbbfd8';
    return `<div class="rs-hero${h.dead ? ' dead' : ''}" style="--c:${c}"><div class="rs-hh"><span class="rs-pic">${heroPortrait(h.id, 44, true)}</span><b>${heroLabel(h.id)}</b><i>${h.dead ? 'fallen' : `${h.hp}/${h.maxHp} HP`}</i><button class="rs-dk b-no" data-h="${h.id}" title="Show the deck of ${heroLabel(h.id).replace(/"/g, '')} at the end of the run">Deck</button></div>
      ${RS_GROUPS.map(([gn, gc, gi, gr]) => `<div class="rs-grp" style="--g:${gc}"><div class="rs-gh"><svg viewBox="0 0 20 20" width="13" height="13">${gi}</svg>${gn}</div>${gr.map(([k, name, sub1]) => { const val = v[k];   // Run-Ende: alle Zeilen immer zeigen (auch 0)
        return `<div class="rs-row${sub1 ? ' sub' : ''}${best[k] && val === best[k] ? ' top' : ''}"><span>${name}</span><b><span data-n="${val || 0}">${rsNum(val)}</span>${best[k] && val === best[k] ? RS_CROWN : ''}</b></div>`; }).join('')}</div>`).join('')}</div>`; }).join('');
  el.innerHTML = `<div class="rs-box"><div class="rs-head"><h1>${won ? 'Victory' : 'Defeat'}</h1><p>${sub}</p></div>
    <div class="rs-tiles">${tiles.map(([t, v, s]) => `<div class="rs-tile"><em>${t}</em><b>${v}</b><small>${s}</small></div>`).join('')}</div>
    <div class="rs-heroes n${n}">${col}</div>
    ${S.mode !== 'guest' ? '<button class="mbtn b-pri rs-go" id="rsGo">New Run</button>' : '<div class="rs-go rs-wait" id="rsGo">Waiting for the host to start a new run…</div>'}</div>`;
  stage.appendChild(el);
  { const go = el.querySelector('#rsGo'); if(go.tagName === 'BUTTON') go.onclick = () => { if(go.disabled) return; go.disabled = true; setTimeout(() => { go.disabled = false; }, 2500); restartRun(); }; }   // kein Zurueck ins alte Popup: der Statistikschirm ist der Run-Ende-Bildschirm
  el.querySelectorAll('.rs-dk').forEach(b => b.onclick = ev => { ev.stopPropagation(); rsDeckOpen(b.dataset.h); });
  { const bx = el.querySelector('.rs-box'), k = Math.min(1, 704 / bx.offsetHeight); if(k < 1) bx.style.transform = `scale(${k.toFixed(3)})`; }   // passt immer auf die 720er Bühne
  { const v = document.getElementById('rsVeil'); if(v){ v.getAnimations().forEach(a => a.finish()); } else { const nv = document.createElement('div'); nv.id = 'rsVeil'; nv.className = won ? 'won' : 'lost'; nv.style.opacity = 1; nv.style.setProperty('--rsr', '-40%'); stage.insertBefore(nv, el); } }
  document.querySelectorAll('.gxl').forEach(l => l.style.opacity = 0);
  const T = RS_T, k = rsK();
  if(instant || !T){ el.classList.add('on', 'fin'); return; }
  T.phase = 'build';
  el.style.setProperty('--rk', k);
  const d = (x, ms) => x && x.style.setProperty('--d', Math.round(ms * k) + 'ms');
  d(el.querySelector('.rs-head'), 0);
  el.querySelectorAll('.rs-tile').forEach((x, i) => d(x, 90 + i * 35));
  el.querySelectorAll('.rs-hero').forEach((x, i) => { d(x, 260 + i * 80); x.querySelectorAll('.rs-grp').forEach((g, j) => d(g, 330 + i * 80 + j * 55)); });
  d(el.querySelector('.rs-go'), 700 + n * 40);
  rsCount(T, 300 * k, 650 * k);
  rsSnd(won ? 'rest' : 'whoosh', won ? undefined : {d:.5, v:.06});
  T.timers.push(setTimeout(() => { if(RS_T === T) rsStop(); }, 1500 * k));
  requestAnimationFrame(() => el.classList.add('on'));
}
/* Deck eines Helden am Run-Ende (Renderer und Stil wie im Leaderboard-Run-Detail; zaehlt nicht als "gesehen") */
function rsDeckClose(){ const w = document.getElementById('rsDeck'); if(w) w.remove(); removeEventListener('keydown', rsDeckKey, true); }
function rsDeckKey(e){ if(e.key === 'Escape'){ e.stopPropagation(); e.preventDefault(); rsDeckClose(); } }
function rsDeckOpen(id){
  const h = S.heroes && S.heroes[id]; if(!h || typeof lbFillDeck !== 'function') return;
  rsDeckClose();
  const stage = document.getElementById('stage') || document.body, w = document.createElement('div'); w.id = 'rsDeck'; w.className = 'detail';
  const nm = heroLabel(id), n = (h.deck || []).length;
  w.innerHTML = `<div class="lb-box"><div class="lb-top"><h1><span>${lbEsc(nm)}</span></h1><button class="lb-x b-no" id="rsDkX" title="Close (Esc)">&times;</button></div>
    <div class="lb-body"><div class="lb-bar"><button class="lb-back b-no" id="rsDkBack">&#8592; Back</button><span>${lbEsc(nm)} deck at the end of the run, ${n} card${n === 1 ? '' : 's'}</span></div><div class="vgrid lb-dgrid"></div></div></div>`;
  stage.appendChild(w);
  lbFillDeck(w.querySelector('.lb-dgrid'), lbPackDeck(h.deck));
  w.addEventListener('pointerdown', e => e.stopPropagation()); w.addEventListener('click', e => { if(e.target === w) rsDeckClose(); });
  w.querySelector('#rsDkX').onclick = w.querySelector('#rsDkBack').onclick = rsDeckClose;
  addEventListener('keydown', rsDeckKey, true);
}
{ const _rc = rsClose; rsClose = function(){ rsDeckClose(); return _rc.apply(this, arguments); }; }
{ const _bs = backToSelection; backToSelection = function(){ rsClose(); return _bs.apply(this, arguments); }; }
/* Run-Ende ohne altes Defeat-/Victory-Popup: showOverlay bleibt waehrend defeat()/runWon() stumm (Statistikschirm uebernimmt) */
const RS_NOOV = {n:0};
{ const _so = showOverlay; showOverlay = function(){ if(RS_NOOV.n){ const o = document.getElementById('overlay'); if(o) o.classList.remove('show'); return; } return _so.apply(this, arguments); }; }
const rsNoPopup = f => { RS_NOOV.n = S.rs && !FASTFWD && !PREVIEW && !C3SV.resuming ? 1 : 0; try { return f(); } finally { RS_NOOV.n = 0; } };
/* nach den Sieg-/Niederlage-Animationen */
{ const _rw = runWon; runWon = function(){ const r = rsNoPopup(() => _rw.apply(this, arguments));
    if(!FASTFWD && !PREVIEW && !C3SV.resuming) rsBegin(true, 1500); return r; }; }
{ const _df = defeat; defeat = function(){ const fxStart = !FASTFWD && !_df._fx && !defeat._fx, r = rsNoPopup(() => _df.apply(this, arguments));
    if(!fxStart && !FASTFWD && !PREVIEW && !C3SV.resuming && S.phase === 'lost') rsBegin(false, 750); return r; }; }
{ const _hov = hideOverlay; hideOverlay = function(){ rsClose(); return _hov.apply(this, arguments); }; }
