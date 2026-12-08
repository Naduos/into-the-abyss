/* ===== Achievements (08.12.): System-Kern, Hauptmenue-Knopf, Galerie, Einblendung =====
   Nur beobachtend: Hooks huellen bestehende Funktionen ein, lesen S, aendern nie den Spielzustand, nutzen nie rng(), senden nichts uebers Netz.
   Koop: jeder Client sammelt lokal (Helden-Ereignisse tragen data.mine). Nie in PREVIEW, FASTFWD oder Bot-Sims (jsdom / SIM_LITE).
   Eintrag in ACH_DEFS:
     {id, name, desc, cat, icon, hidden, goal, list, reward, on:[events], check(evt, data, ctx)}
     cat    = id aus ACH_CATS
     icon   = SVG-String (54x54 im Kartenstil) oder {e:'skull'|'crown'|..., c:'#farbe'} fuer achIcon()
     goal   = Zahl oder Funktion (dynamisch); fehlt goal und gibt es list -> list().length; sonst 1
     list   = Funktion, die die Ziel-Liste zur Laufzeit liefert (z. B. achListBiomeBosses) -> Sammel-Achievement, Fortschritt = gesammelte Keys, die noch in der Liste stehen
     check  = Rueckgabe true (freischalten), {add:n}, {set:n}, {collect:key} oder nichts; darf auch ctx.add/ctx.set/ctx.collect/ctx.unlock aufrufen
   Ereignisse (achEmit): runStart, fightStart, fightWon (data: boss, elite, bossKey, eliteKeys, kind), bossWon, eliteWon, runEnd (won), cardPlayed (h, key, type, mine),
     cardSeen (key), damageDealt (t, amount, mine), damageTaken (t, amount, mine), enemyKilled (e, byMine), roomEnter (room) */
const ACH_VER = 1, ACH_KEY = 'abyssAch';
const ACH_CATS = [
  {id:'general', name:'General'},
  {id:'difficulty', name:'Difficulty'},
  {id:'abyssal', name:'Abyssal', tag:'×2.5', tip:'Score factor 2.5 or higher'},
  {id:'bosses', name:'Bosses'},
  {id:'elites', name:'Elites'},
  {id:'subclasses', name:'Subclasses'},
  {id:'secret', name:'Secret'}];
const ACH_DEFS = [];          // noch leer: der Nutzer legt die Achievements fest
const ACH_ABYSSAL = 2.5;      // Score-Faktor fuer die Kategorie Abyssal

/* ---------- Dynamische Ziel-Listen (lesen die Spieldaten zur Laufzeit, passen sich neuen Inhalten an) ---------- */
function achListCards(){ try { return Object.keys(CARDS).filter(k => { const d = CARDS[k]; return d && d.rarity && !d.custom && !d.token && !d.noPool && !d.crafted && !d.tmp; }); } catch(e){ return []; } }
function achListBiomes(){ try { return Object.keys(BIOMES); } catch(e){ return []; } }
function achListBiomeBosses(){ try { return [...new Set(Object.values(BIOMES).map(b => b.boss).filter(Boolean))]; } catch(e){ return []; } }
function achListElites(){ try { return [...new Set(Object.values(BIOMES).flatMap(b => b.elites || []))]; } catch(e){ return []; } }
function achListSubclasses(){ try { return Object.values(SPECS).flat().filter(s => s && s.id && !s.locked).map(s => s.id); } catch(e){ return []; } }

/* ---------- Speicher (lokal, mit Version, robust ohne localStorage) ---------- */
const ACH = {d:null, saveT:0, q:[], qT:0, seenRun:null, ended:null, on:null, onN:-1};
function achBlank(){ return {v:ACH_VER, got:{}, prog:{}, sets:{}, seen:{}}; }
function achLoad(){
  if(ACH.d) return ACH.d;
  let d = null;
  try { const raw = window.localStorage && localStorage.getItem(ACH_KEY); if(raw) d = JSON.parse(raw); } catch(e){ d = null; }
  if(!d || typeof d !== 'object') d = achBlank();
  if(!(d.v >= 1)) d = Object.assign(achBlank(), d, {v:ACH_VER});   // Migration alter Staende: hier je Version ergaenzen
  for(const k of ['got', 'prog', 'sets', 'seen']) if(!d[k] || typeof d[k] !== 'object' || Array.isArray(d[k])) d[k] = {};
  return ACH.d = d;
}
function achSave(){ clearTimeout(ACH.saveT); ACH.saveT = setTimeout(() => { try { if(window.localStorage) localStorage.setItem(ACH_KEY, JSON.stringify(achLoad())); } catch(e){} }, 250); }

/* ---------- Abfragen ---------- */
const achDef = id => ACH_DEFS.find(d => d.id === id);
const achGot = id => !!achLoad().got[id];
function achGoal(d){ try { if(typeof d.goal === 'function') return Math.max(1, d.goal() | 0); if(d.goal > 0) return d.goal; if(typeof d.list === 'function') return Math.max(1, d.list().length); } catch(e){} return 1; }
function achCount(d){
  const s = achLoad();
  if(typeof d.list === 'function'){ const have = new Set(s.sets[d.id] || []); try { return d.list().filter(k => have.has(k)).length; } catch(e){ return 0; } }
  return Math.max(0, s.prog[d.id] || 0);
}
function achTotals(cat){ const L = ACH_DEFS.filter(d => !cat || d.cat === cat); return {got:L.filter(d => achGot(d.id)).length, all:L.length}; }

/* ---------- Kontext fuer check(): Score-Faktor, Schwierigkeit, eigene Helden ---------- */
function achMult(){ try { if(S.diffMult > 0) return S.diffMult; if(typeof diffScoreMult === 'function') return diffScoreMult(S.difficulty || 'normal', Array.isArray(S.diffMods) ? S.diffMods : []); } catch(e){} return 1; }
function achCtx(d){
  const ctx = {
    S, def:d, mult:achMult(), abyssal:achMult() >= ACH_ABYSSAL, difficulty:(typeof S !== 'undefined' && S.difficulty) || 'normal', mods:(typeof S !== 'undefined' && Array.isArray(S.diffMods)) ? S.diffMods.slice() : [],
    mine:id => { try { return mine(id); } catch(e){ return true; } },
    myHeroes:() => { try { return heroList().filter(h => mine(h.id)); } catch(e){ return []; } },
    coop:() => { try { return S.mode !== 'solo' && !!(NET && NET.room); } catch(e){ return false; } },
    count:() => achCount(d), goal:() => achGoal(d),
    add:(n = 1) => achProgress(d.id, n), set:n => achProgress(d.id, n, true), collect:k => achCollect(d.id, k), unlock:() => achUnlock(d.id),
    stash:() => (achLoad().seen[d.id] = achLoad().seen[d.id] || {})   // freier Zusatzspeicher je Achievement (z. B. Zaehler ueber Laeufe)
  };
  return ctx;
}

/* ---------- Freischalten / Fortschritt ---------- */
function achOff(){ try { return PREVIEW || FASTFWD || window.SIM_LITE || /jsdom/i.test(navigator.userAgent || ''); } catch(e){ return true; } }
function achUnlock(id){
  const d = achDef(id); if(!d || achGot(id)) return false;
  const s = achLoad(); s.got[id] = Date.now(); if(typeof d.list !== 'function') s.prog[id] = Math.max(s.prog[id] || 0, achGoal(d));
  achSave(); achToast(d); try { achMenuCount(); } catch(e){}
  return true;
}
function achProgress(id, n = 1, absolute = false){
  const d = achDef(id); if(!d || achGot(id)) return 0;
  const s = achLoad(), v = Math.max(0, absolute ? (n | 0) : (s.prog[id] || 0) + (n | 0));
  if(absolute && v <= (s.prog[id] || 0)) return s.prog[id] || 0;   // Fortschritt faellt nie zurueck
  s.prog[id] = v; achSave();
  if(v >= achGoal(d)) achUnlock(id);
  return v;
}
function achCollect(id, key){
  const d = achDef(id); if(!d || achGot(id) || key == null) return 0;
  const s = achLoad(), a = s.sets[id] = s.sets[id] || []; key = String(key);
  if(!a.includes(key)){ a.push(key); achSave(); }
  const c = achCount(d); if(c >= achGoal(d)) achUnlock(id);
  return c;
}

/* ---------- Ereignis-Bus ---------- */
function achOnMap(){
  if(ACH.on && ACH.onN === ACH_DEFS.length) return ACH.on;
  const m = {}; for(const d of ACH_DEFS) for(const e of (d.on || ['*'])) (m[e] = m[e] || []).push(d);
  ACH.onN = ACH_DEFS.length; return ACH.on = m;
}
function achEmit(evt, data = {}){
  if(!ACH_DEFS.length || achOff()) return;
  const m = achOnMap(), L = (m[evt] || []).concat(m['*'] || []); if(!L.length) return;
  for(const d of L){
    if(achGot(d.id) || typeof d.check !== 'function') continue;
    try {
      const r = d.check(evt, data, achCtx(d));
      if(r === true) achUnlock(d.id);
      else if(r && typeof r === 'object'){ if(r.collect != null) achCollect(d.id, r.collect); if(r.add) achProgress(d.id, r.add); if(r.set != null) achProgress(d.id, r.set, true); }
    } catch(e){}
  }
}
const achHas = evt => { if(!ACH_DEFS.length) return false; const m = achOnMap(); return !!(m[evt] || m['*']); };

/* ---------- Hooks (beobachtend; alles in try/catch, Original immer unveraendert aufgerufen) ---------- */
const achNameMap = (() => { let m = null; return () => { if(m) return m; m = {}; try { for(const k in BIOME_ELITES) m[BIOME_ELITES[k].name] = k; for(const k in BIOME_BOSSES) m[BIOME_BOSSES[k].name] = k; } catch(e){} return m; }; })();
{ const _sr = startRun; startRun = function(){ const r = _sr.apply(this, arguments); try { ACH.ended = null; achEmit('runStart', {difficulty:S.difficulty, mult:achMult()}); } catch(e){} return r; }; }
{ const _sf = startFight; startFight = function(kind){ const r = _sf.apply(this, arguments); try { if(!achOff()) achEmit('fightStart', {kind}); } catch(e){} return r; }; }
{ const _v = victory; victory = function(){
    try { if(!achOff() && (achHas('fightWon') || achHas('bossWon') || achHas('eliteWon'))){
        const nm = achNameMap(), boss = !!(S.special && S.special.boss), elite = !boss && (S.enemies || []).some(e => e.elite);
        const eliteKeys = [...new Set((S.enemies || []).filter(e => e.elite).map(e => nm[e.name] || e.key).filter(Boolean))];
        const bossKey = boss ? (nm[S.special.name] || S.special.key || S.special.id) : null;
        const data = {kind:S.fightKind, boss, elite, bossKey, eliteKeys, room:S.room, round:S.round};
        achEmit('fightWon', data); if(boss) achEmit('bossWon', data); if(elite) achEmit('eliteWon', data); } } catch(e){}
    return _v.apply(this, arguments); }; }
function achRunEnd(won){ try { if(achOff() || !S.rs || ACH.ended === S.rs) return; ACH.ended = S.rs; achEmit('runEnd', {won:!!won, room:S.room, mult:achMult()}); } catch(e){} }
{ const _rw = runWon; runWon = function(){ const r = _rw.apply(this, arguments); achRunEnd(true); return r; }; }
{ const _df = defeat; defeat = function(){ const r = _df.apply(this, arguments); try { if(S.phase === 'lost') achRunEnd(false); } catch(e){} return r; }; }
{ const _pc = playCard; playCard = function(h, i){
    try { if(achHas('cardPlayed') && !achOff() && h && h.hand && h.hand[i]){ const c = h.hand[i], d = cardD(c); achEmit('cardPlayed', {h, key:c.key, type:d && d.type, mine:(() => { try { return mine(h.id); } catch(e){ return true; } })()}); } } catch(e){}
    return _pc.apply(this, arguments); }; }
{ const _ms = markSeen; markSeen = function(key){ const was = (() => { try { return SEEN.has(key); } catch(e){ return true; } })(); const r = _ms.apply(this, arguments);
    try { if(!was && achHas('cardSeen') && SEEN.has(key)) achEmit('cardSeen', {key}); } catch(e){} return r; }; }
{ const _dd = dealDamage; dealDamage = function(t){ const r = _dd.apply(this, arguments);
    try { if(r > 0 && !achOff() && t && (achHas('damageDealt') || achHas('damageTaken'))){
        const a = S.actor, heroT = !!(t.hero || (S.heroes && S.heroes[t.id] === t));
        if(heroT) achEmit('damageTaken', {t, amount:r, mine:(() => { try { return mine(t.id); } catch(e){ return true; } })()});
        else if(a && a.hero !== false && S.heroes && S.heroes[a.id] === a) achEmit('damageDealt', {t, amount:r, h:a, mine:(() => { try { return mine(a.id); } catch(e){ return true; } })()}); } } catch(e){}
    return r; }; }
{ const _ke = killEnemy; killEnemy = function(e){
    try { if(e && !e.dead && !achOff() && achHas('enemyKilled')){ const a = S.actor; achEmit('enemyKilled', {e, key:e.key, elite:!!e.elite, boss:!!e.boss, h:a, byMine:!!(a && S.heroes && S.heroes[a.id] === a && (() => { try { return mine(a.id); } catch(x){ return true; } })())}); } } catch(x){}
    return _ke.apply(this, arguments); }; }

/* ---------- Grafik: Symbole ---------- */
const ACH_MEDAL = (w = 18) => `<svg class="ach-medal" viewBox="0 0 20 20" width="${w}" height="${w}"><path d="M6 1 H9.6 L11.2 8 H7.6 Z" fill="#b8323a" stroke="#3a0e12" stroke-width=".9" stroke-linejoin="round"/><path d="M14 1 H10.4 L8.8 8 H12.4 Z" fill="#3a62c8" stroke="#0e1a3a" stroke-width=".9" stroke-linejoin="round"/><circle cx="10" cy="13" r="5.6" fill="#f2c14a" stroke="#5a3a08" stroke-width="1.1"/><circle cx="10" cy="13" r="3.9" fill="none" stroke="#c48a1e" stroke-width=".8"/><path d="M10 10.4 L10.8 12.2 L12.7 12.3 L11.2 13.5 L11.7 15.4 L10 14.3 L8.3 15.4 L8.8 13.5 L7.3 12.3 L9.2 12.2 Z" fill="#fff1b8" stroke="#8a5a10" stroke-width=".5" stroke-linejoin="round"/><path d="M7.2 11.2 Q7.8 9.9 9 9.5" stroke="#fff6d0" stroke-width=".7" fill="none" stroke-linecap="round" opacity=".55"/></svg>`;
/* 54x54 Achievement-Symbol im Kartenstil: Plakette (Farbe je Kategorie) + Motiv, dunkle Kontur, sehr dezenter Glanz */
const ACH_CAT_COL = {general:'#5a8ad8', difficulty:'#d86a3a', abyssal:'#9a4ae0', bosses:'#d8a83a', elites:'#c8424a', subclasses:'#3aa88a', secret:'#6a6a8a'};
const ACH_EMB = {
  star:'<path d="M27 14 L30.4 22.2 L39 22.6 L32.4 28.1 L34.6 36.6 L27 31.8 L19.4 36.6 L21.6 28.1 L15 22.6 L23.6 22.2 Z" fill="#fff1b8" stroke="#2a1a08" stroke-width="1.6" stroke-linejoin="round"/>',
  skull:'<path d="M17 26 Q17 14 27 14 Q37 14 37 26 Q37 31 33 33 V38 H21 V33 Q17 31 17 26 Z" fill="#f2ead8" stroke="#1a1410" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="22.6" cy="25.5" rx="3.2" ry="3.6" fill="#1a1410"/><ellipse cx="31.4" cy="25.5" rx="3.2" ry="3.6" fill="#1a1410"/><path d="M27 29 L25.6 32 H28.4 Z" fill="#1a1410"/><path d="M24 38 V35 M27 38 V35 M30 38 V35" stroke="#1a1410" stroke-width="1.3"/>',
  crown:'<path d="M15 35 L13 18 L21 25 L27 14 L33 25 L41 18 L39 35 Z" fill="#ffd24a" stroke="#3a2406" stroke-width="1.8" stroke-linejoin="round"/><rect x="15" y="35" width="24" height="4" rx="1" fill="#e0a82a" stroke="#3a2406" stroke-width="1.5"/><circle cx="27" cy="29" r="2.4" fill="#d8323a" stroke="#3a0a0a" stroke-width="1"/>',
  sword:'<path d="M37 13 L40 14 L39 17 L24 32 L21 29 Z" fill="#dfe8f2" stroke="#141a24" stroke-width="1.7" stroke-linejoin="round"/><path d="M18 26 L27 35" stroke="#7a4a1a" stroke-width="3.6" stroke-linecap="round"/><path d="M21 37 L16 42" stroke="#5a3410" stroke-width="3.4" stroke-linecap="round"/><circle cx="15" cy="43" r="2.2" fill="#ffd24a" stroke="#2a1a06" stroke-width="1.2"/>',
  shield:'<path d="M27 13 L38 17 V26 Q38 35 27 41 Q16 35 16 26 V17 Z" fill="#7aa8e8" stroke="#0e1a30" stroke-width="1.8" stroke-linejoin="round"/><path d="M27 17 V37 M20 24 H34" stroke="#e8f0ff" stroke-width="2.2" stroke-linecap="round"/>',
  flame:'<path d="M27 41 Q16 39 17 29 Q18 22 24 17 Q23 24 27 26 Q27 19 33 13 Q32 21 36 26 Q40 32 36 37 Q33 41 27 41 Z" fill="#ff8a2a" stroke="#3a1206" stroke-width="1.8" stroke-linejoin="round"/><path d="M27 39 Q22 37 23 32 Q25 34 27 33 Q28 29 31 27 Q33 33 31 36 Q30 39 27 39 Z" fill="#ffd84a"/>',
  eye:'<path d="M13 27 Q27 14 41 27 Q27 40 13 27 Z" fill="#f2ead8" stroke="#1a0e24" stroke-width="1.8" stroke-linejoin="round"/><circle cx="27" cy="27" r="6" fill="#9a4ae0" stroke="#1a0e24" stroke-width="1.4"/><ellipse cx="27" cy="27" rx="1.6" ry="4.4" fill="#120818"/>',
  gem:'<path d="M18 21 L23 15 H31 L36 21 L27 40 Z" fill="#4ad8c8" stroke="#06241f" stroke-width="1.8" stroke-linejoin="round"/><path d="M18 21 H36 M23 15 L27 21 L31 15 M27 21 V40" stroke="#06241f" stroke-width="1.1" fill="none"/>',
  question:'<path d="M21 21 Q21 14 27.5 14 Q34 14 34 20 Q34 24 29.5 26 Q27.5 27 27.5 30.5" fill="none" stroke="#d8d2ea" stroke-width="4" stroke-linecap="round"/><circle cx="27.5" cy="37" r="2.6" fill="#d8d2ea"/>'};
function achIcon(ic, cat){
  if(typeof ic === 'string' && ic.trim().startsWith('<svg')) return ic;
  const o = (ic && typeof ic === 'object') ? ic : {e:ic || 'star'}, c = o.c || ACH_CAT_COL[cat] || '#5a8ad8', emb = ACH_EMB[o.e] || ACH_EMB.star;
  return `<svg viewBox="0 0 54 54" width="54" height="54" class="ach-ic"><defs><radialGradient id="achBg${c.slice(1)}" cx="40%" cy="32%" r="75%"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="#140c20"/></radialGradient></defs>
    <path d="M27 2 L47 9 L52 27 L47 45 L27 52 L7 45 L2 27 L7 9 Z" fill="url(#achBg${c.slice(1)})" stroke="#0c0812" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M27 6 L44 12 L48 27 L44 42 L27 48 L10 42 L6 27 L10 12 Z" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="1.2" stroke-linejoin="round"/>${emb}
    <path d="M12 14 Q16 9 22 8" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".22"/></svg>`;
}

/* ---------- Klang: leises Gloeckchen (tief-mittel, kein greller Ton), Pegel wie dbf-Klaenge ---------- */
function achSnd(k){
  try { if(achOff()) return; const A = AUDIO.state; if(!A || !A.ctx || !A.g || !A.g.sfx) return;
    const c = A.ctx, t = c.currentTime + .01, out = A.g.sfx;
    const tone = (f, at, dur, pk, type = 'triangle') => { const o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + at); g.gain.linearRampToValueAtTime(pk, t + at + .012); g.gain.exponentialRampToValueAtTime(.0001, t + at + dur);
      o.connect(g); g.connect(lp); lp.connect(out); o.start(t + at); o.stop(t + at + dur + .05); };
    if(k === 'unlock'){ tone(392, 0, .5, .045); tone(523, .09, .55, .04); tone(659, .18, .8, .035); tone(196, 0, .5, .03, 'sine'); }
    else if(k === 'open'){ tone(330, 0, .25, .03); tone(440, .06, .3, .025); }
  } catch(e){}
}

/* ---------- Einblendung (Toast) unten rechts, wartet auf ruhige Stelle (nicht im laufenden Kampf, nicht waehrend busy()/Banner), stapelbar ---------- */
function achCalm(){
  try { if(typeof busy === 'function' && busy()) return false; if(typeof S === 'undefined') return true;
    if(['hero', 'enemy', 'fight'].includes(S.phase) && S.enemies && S.enemies.some(e => !e.dead)) return false;   // im Kampf nie: erst nach Kampfende (Gegner, Absichten und Stapel bleiben frei)
    if(document.querySelector('.banner.show, #bannerWrap.show, .gx-banner')) return false; } catch(e){}
  return true;
}
function achToast(d){ ACH.q.push(d); achToastTick(); }
/* sichtbare Zaehler/Knoepfe unten rechts (Draw/Discard, End Turn, Energie) frei lassen: Stapel sitzt dann darueber */
function achToastPos(box, stage){
  try { const sr = stage.getBoundingClientRect(), k = sr.height / (stage.offsetHeight || sr.height) || 1; let top = sr.bottom;
    for(const q of ['#drawPile', '#discardPile', '#endTurn', '#energy', '#energyOrb', '.ar-continue', '#rewardGo']){ const e = document.querySelector(q); if(!e || !e.offsetParent) continue;
      const r = e.getBoundingClientRect(); if(r.width && r.height && r.right > sr.right - 330 * k && r.bottom > sr.bottom - 260 * k) top = Math.min(top, r.top); }
    box.style.bottom = Math.round((sr.bottom - top) / k + 16) + 'px'; } catch(e){ box.style.bottom = ''; }
}
function achToastTick(){
  clearTimeout(ACH.qT); if(!ACH.q.length) return;
  if(!achCalm()){ ACH.qT = setTimeout(achToastTick, 450); return; }
  const stage = document.getElementById('stage') || document.body; let box = document.getElementById('achToasts');
  if(!box){ box = document.createElement('div'); box.id = 'achToasts'; stage.appendChild(box); }
  achToastPos(box, stage);
  const list = ACH.q.splice(0, 3);
  list.forEach((d, i) => setTimeout(() => {
    const el = document.createElement('div'); el.className = 'ach-tst';
    el.innerHTML = `<div class="ach-tst-ic">${achIcon(d.icon, d.cat)}</div><div class="ach-tst-t"><small>${ACH_MEDAL(12)}Achievement unlocked</small><b>${d.name}</b><span>${d.desc || ''}</span></div>`;
    box.appendChild(el); requestAnimationFrame(() => el.classList.add('in'));
    if(i === 0) achSnd('unlock');
    setTimeout(() => { el.classList.remove('in'); el.classList.add('out'); setTimeout(() => el.remove(), 450); }, 3600);
  }, i * 380));
  if(ACH.q.length) ACH.qT = setTimeout(achToastTick, 1600);
}

/* ---------- Galerie ---------- */
const ACHW = {cat:'all'};
function achOpen(){
  achClose(); achSnd('open');
  const stage = document.getElementById('stage') || document.body, w = document.createElement('div'); w.id = 'achWin';
  w.innerHTML = `<div class="ach-box"><div class="ach-top"><h1>${ACH_MEDAL(28)}<span>Achievements</span></h1><button class="ach-x b-no" id="achX" title="Close (Esc)">&times;</button></div>
    <div class="ach-sum"></div><div class="ach-tabs"></div><div class="ach-body"></div>
    <div class="ach-foot"><button class="ach-close b-no" id="achClose">Close</button></div></div>`;
  stage.appendChild(w); document.body.classList.add('ach-open');
  w.addEventListener('pointerdown', e => e.stopPropagation());
  w.addEventListener('click', e => { if(e.target === w) achClose(); });
  w.querySelector('#achX').onclick = w.querySelector('#achClose').onclick = achClose;
  addEventListener('keydown', achKey, true);
  achRender();
}
function achClose(){ const w = document.getElementById('achWin'); if(w) w.remove(); document.body.classList.remove('ach-open'); removeEventListener('keydown', achKey, true); }
function achKey(e){ if(e.key === 'Escape'){ e.stopPropagation(); e.preventDefault(); achClose(); } }
function achRender(){
  const w = document.getElementById('achWin'); if(!w) return;
  const T = achTotals(), pct = T.all ? Math.round(T.got / T.all * 100) : 0;
  w.querySelector('.ach-sum').innerHTML = `<div class="ach-sum-t"><b>${T.got} / ${T.all}</b> unlocked</div><div class="ach-bar"><i style="width:${pct}%"></i></div><div class="ach-pct">${pct}%</div>`;
  const tabs = [{id:'all', name:'All'}].concat(ACH_CATS);
  w.querySelector('.ach-tabs').innerHTML = tabs.map(c => { const t = achTotals(c.id === 'all' ? null : c.id);
    return `<button class="ach-tab b-no${ACHW.cat === c.id ? ' on' : ''}" data-c="${c.id}"${c.tip ? ` title="${c.tip}"` : ''}>${c.name}${c.tag ? ` <em>${c.tag}</em>` : ''}<span>${t.got}/${t.all}</span></button>`; }).join('');
  w.querySelectorAll('.ach-tab').forEach(b => b.onclick = () => { ACHW.cat = b.dataset.c; achRender(); });
  const L = ACH_DEFS.filter(d => ACHW.cat === 'all' || d.cat === ACHW.cat), body = w.querySelector('.ach-body');
  if(!L.length){ body.innerHTML = `<div class="ach-empty">${ACH_MEDAL(56)}<b>No achievements yet.</b></div>`; return; }
  const ord = d => achGot(d.id) ? 0 : (d.hidden ? 2 : 1);
  body.innerHTML = '<div class="ach-grid">' + L.slice().sort((a, b) => ord(a) - ord(b)).map(d => {
    const got = achGot(d.id), sec = d.hidden && !got, g = achGoal(d), n = Math.min(g, got ? g : achCount(d));
    const ic = sec ? achIcon({e:'question', c:'#4a4460'}, 'secret') : achIcon(d.icon, d.cat);
    const when = got ? new Date(achLoad().got[d.id]).toLocaleDateString() : '';
    return `<div class="ach-tile${got ? ' got' : ''}${sec ? ' sec' : ''}"><div class="ach-ic-w">${ic}</div><div class="ach-tx"><b>${sec ? '???' : d.name}</b><span>${sec ? 'Secret achievement.' : (d.desc || '')}</span>
      ${!sec && g > 1 && !got ? `<div class="ach-pr"><div class="ach-bar sm"><i style="width:${Math.round(n / g * 100)}%"></i></div><em>${n}/${g}</em></div>` : ''}
      ${got ? `<div class="ach-done">Unlocked ${when}</div>` : ''}${!sec && d.reward ? `<div class="ach-rw">Reward: ${d.reward}</div>` : ''}</div></div>`; }).join('') + '</div>';
}

/* ---------- Hauptmenue-Knopf (Zeile mit "How to play") ---------- */
function achMenuCount(){ const n = document.getElementById('tiAchN'); if(!n) return; const T = achTotals(); n.textContent = T.all ? `${T.got}/${T.all}` : ''; n.hidden = !T.all; }
function achTitleBtn(){
  try { const tut = document.getElementById('tiTut'); if(!tut || document.getElementById('tiAch')) return;
    const row = document.createElement('div'); row.className = 'ti-row ti-row-slim'; tut.parentNode.insertBefore(row, tut); row.appendChild(tut);
    const b = document.createElement('button'); b.id = 'tiAch'; b.className = 'ti-btn ti-sec ti-slim ti-ach';
    b.innerHTML = `${ACH_MEDAL(21)}<span>Achievements</span><small id="tiAchN" hidden></small>`;
    b.onclick = ev => { ev.stopPropagation(); achOpen(); };
    row.appendChild(b); achMenuCount(); } catch(e){}
}
{ const _st = showTitle; showTitle = function(){ const r = _st.apply(this, arguments); achTitleBtn(); return r; }; }
achTitleBtn(); addEventListener('load', achTitleBtn);
try { let _q = 0; new MutationObserver(() => { if(_q) return; _q = 1; requestAnimationFrame(() => { _q = 0; if(document.getElementById('tiTut') && !document.getElementById('tiAch')) achTitleBtn(); }); }).observe(document.body || document.documentElement, {childList: true, subtree: true}); } catch(e){}
