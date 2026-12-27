/* ---------- 26.12. (Nutzer): Ruckler unter 2 % der Bilder: Arbeit weglassen, die niemand sieht ----------
   Muss als letztes Skript laufen (aeusserste Huelle). Gemessen in 11 s Kampf zu viert: 562 Anzeige-Updates, davon 411 doppelt im selben Bild; je gebauter Karte 54-mal dieselben Kartenwerte.
   Test: tests/sparsam_t.py (Karten mit und ohne Zwischenspeicher gleich, Anzeige nach jedem Bild gleich). */
{
  const api = window.SPARSAM = {on:true, zahl:{stats:0, statsNeu:0, uu:0, uuSpaeter:0}}, Z = api.zahl;

  /* 1. Kartenwerte: waehrend EINE Karte (oder ihre Stichworte) gebaut wird, aendert sich am Spielstand nichts. Gleiche Karte = gleiche Werte, einmal rechnen. Alle Leser bekommen dasselbe Objekt: beim Kartenbau schreibt niemand hinein (prueft der Test). Kopien waren die Haelfte des ganzen Speichermuells im Kampf */
  const gem = g => g ? (g.type || g.t || '') + (g.tier || g.lvl || g.n || '') : '-';
  const stand = c => c.key + '|' + (c.upgraded ? 1 : 0) + (c.foil ? 1 : 0) + (c.rune ? JSON.stringify(c.rune) : 0) + (c.gems && c.gems.length ? c.gems.map(gem).join() : '') + '|' + (c.cost ?? '') + '|' + (c.tmp ? 1 : 0);
  let tief = 0; const M = new Map(), MD = new Map();
  { const _st = stats; stats = function(c){ if(!tief || !api.on || !c || typeof c !== 'object' || arguments.length > 1) return _st.apply(this, arguments); Z.stats++; const k = stand(c); let e = M.get(c); if(e && e.k === k) return e.v; Z.statsNeu++; const v = _st.apply(this, arguments); if(!v || typeof v !== 'object') return v; M.set(c, {k, v}); return v; }; }
  const huelle = f => function(){ if(!tief) M.clear(), MD.clear(); tief++; try { return f.apply(this, arguments); } finally { if(!--tief) M.clear(), MD.clear(); } };
  { const _cd = cardDesc; cardDesc = function(c){ if(!tief || !api.on || !c || typeof c !== 'object' || arguments.length > 1) return _cd.apply(this, arguments); const k = stand(c); let e = MD.get(c); if(e && e.k === k) return e.v; const v = _cd.apply(this, arguments); if(typeof v === 'string') MD.set(c, {k, v}); return v; }; }
  makeCard = huelle(makeCard); cardDesc = huelle(cardDesc); cardKeywords = huelle(cardKeywords);

  /* 2. Anzeige einer Figur: aendert sich etwas (Leben, Block, Status, Absicht, Zug), laeuft sie sofort. Kommt derselbe Stand noch einmal (sieben von zehn Aufrufen), genuegt ein Nachzuegler: hoechstens zwei Figuren je Bild, direkt vor dem Zeichnen */
  const GROSS = new Set(['el', 'hand', 'draw', 'discard', 'vanished', 'status', 'intent', 'deck', 'ui', 'rfT', 'dwPlayed', 'openDraw', 'finBlk', 'finEn', 'cds', 'moves', 'dbSeq', 'dotBy']), ohne = (k, v) => k === 'el' || k[0] === '_' || v && typeof v === 'object' && (v.nodeType || v.status || v instanceof Map || v instanceof Set) ? undefined : typeof v === 'function' ? undefined : v;
  const merk = u => { let t = ''; for(const k in u){ if(k[0] === '_' || GROSS.has(k)) continue; const v = u[k]; if(v == null || typeof v === 'function') continue; if(typeof v !== 'object') t += k + v + ';'; else if(!v.nodeType && !v.status && !(v instanceof Map) && !(v instanceof Set) && !(v.length > 12)) try { t += k + JSON.stringify(v, ohne) + ';'; } catch(e){} } return t; };     // was sich Karten an der Figur merken (c3sanct …), steht nicht in der Statusliste
  const lage = u => u.hp + '|' + u.maxHp + '|' + u.block + '|' + u.energy + '|' + (u.dead ? 1 : 0) + (u.turnDone ? 1 : 0) + (u.intentDone ? 1 : 0) + (u.burrowed ? 1 : 0) + '|' + u.spec + u.key + (u.form ?? '') + (u.phase ?? '') + '|' + S.phase + S.active + '|' + (u.lastType || '') + (u.turnPlays || 0) + '|' + JSON.stringify(u.status) + JSON.stringify(u.intent || 0, (k, v) => k === 'el' || k[0] === '_' ? undefined : v) + merk(u);
  const G = new WeakMap(), offen = new Set(), eilig = new Set(); let raf = 0, nr = 1; const _uu = updateUnit;
  const takt = () => { raf = 0; if(PREVIEW){ raf = requestAnimationFrame(takt); return; } nr++; for(const u of eilig){ eilig.delete(u); offen.delete(u); if(u.el && u.el.isConnected) try { _uu(u); } catch(e){ console.error('updateUnit', e); } } let n = 0; for(const u of offen){ offen.delete(u); if(u.el && u.el.isConnected) try { _uu(u); } catch(e){ console.error('updateUnit', e); } if(++n > 1) break; } if(offen.size) raf = requestAnimationFrame(takt); };
  updateUnit = function(u){
    if(PREVIEW || !api.on || !u || !u.el || window.__SIM || document.hidden || arguments.length > 1) return _uu.apply(this, arguments);
    Z.uu++; let k; try { k = lage(u); } catch(e){ return _uu.apply(this, arguments); } const g = G.get(u);
    if(g && g.k === k && g.el === u.el){ Z.uuSpaeter++; if(!eilig.has(u)) offen.add(u); if(!raf) raf = requestAnimationFrame(takt); return; }
    /* 27.12.: Figur wurde in diesem Bild schon gezeichnet und aendert sich noch einmal: der Bildschirm zeigt nur den letzten Stand, also genau einmal, direkt vor dem Zeichnen */
    if(g && g.el === u.el && g.n === nr){ Z.uuSpaeter++; g.k = k; offen.delete(u); eilig.add(u); if(!raf) raf = requestAnimationFrame(takt); return; }
    offen.delete(u); eilig.delete(u); G.set(u, {k, el:u.el, n:nr}); if(!raf) raf = requestAnimationFrame(takt); return _uu.apply(this, arguments); };
  api.jetzt = () => { const L = [...new Set([...eilig, ...offen])]; offen.clear(); eilig.clear(); L.forEach(u => _uu(u)); };

  /* 2b. Hand: kommt oder geht eine Karte, wird nur die neue gebaut. Die uebrigen behalten ihr Element (Rand, Drehung, Taste ruecken nach) und werden danach einzeln in freien Momenten nachgeprueft (handSpaet) */
  window.handStumpf = (c, h, neu) => { const H = document.getElementById('hand'); if(!api.on || !H || PREVIEW || document.hidden || window.__SIM || !S.runActive || S.selected != null || DRAG.active || H._h !== h.id) return null; const L = [...H.children].filter(e => e._card); if(!neu.length && L.length === h.hand.length || neu.includes(c.id)) return null;
    const o = L.find(e => e._card === c); if(!o || o._out || !o._kern || o._lage !== handLage(c) || o.classList.contains('playing')) return null; const e = document.createElement('div'); e.className = 'card'; e._kern = o._kern; if(!stumpf){ stumpf = 1; requestAnimationFrame(() => setTimeout(() => { stumpf = 0; handSpaet(); }, 0)); } return e; }; let stumpf = 0;
  /* Stichwort-Tafel nach einem Neuaufbau der Hand: im naechsten Bild statt im selben */
  window.kwDanach = (el, c) => { if(document.hidden || PREVIEW || window.__SIM) return showKeywords(el, c); requestAnimationFrame(() => setTimeout(() => { if(el.isConnected && handHover === c.id && !DRAG.active) showKeywords(el, c); }, 0)); };

  /* 3. :has() an body, Buehne, Einheit und Hand: jedes eingefuegte Bildchen liess den Browser alles darunter pruefen (bis 147 Zeichnungen je Effekt). Jetzt setzen Beobachter einfache Klassen, vor dem naechsten Zeichnen */
  const st = document.getElementById('stage'), id = x => document.getElementById(x), kl = (e, c, b) => { b = !!b; if(e.classList.contains(c) !== b) e.classList.toggle(c, b); }, hat = (e, c) => !!e && e.classList.contains(c);
  const koerper = () => kl(document.body, 'h-gxfx', [...document.body.children].some(e => hat(e, 'gxfx')));
  const buehne = () => { const g = id('gemScreen'), v = id('viewer'), r = id('rcp'); kl(st, 'h-gxd', g && g.parentNode === st && hat(g, 'gx-dragging')); kl(st, 'h-vw', v && v.parentNode === st && hat(v, 'show') || r && r.parentNode === st && hat(r, 'on')); };
  const raum = () => { const r = id('roomScreen'); kl(st, 'h-evg', r && r.parentNode === st && hat(r, 'show') && r.querySelector('.evm .ev2-cgrid')); };
  const beob = new WeakSet(), haenge = () => { for(const n of ['gemScreen', 'viewer', 'rcp']){ const e = id(n); if(e && !beob.has(e)){ beob.add(e); new MutationObserver(buehne).observe(e, {attributes:true, attributeFilter:['class']}); } } const r = id('roomScreen'); if(r && !beob.has(r)){ beob.add(r); new MutationObserver(raum).observe(r, {attributes:true, attributeFilter:['class'], childList:true, subtree:true}); } };
  if(st){ new MutationObserver(koerper).observe(document.body, {childList:true}); new MutationObserver(() => { haenge(); buehne(); }).observe(st, {childList:true}); haenge(); koerper(); buehne(); raum(); }
  { const H = id('hand'), sieben = () => H && kl(H, 'h7', hat(H.children[6], 'card')); if(H) new MutationObserver(sieben).observe(H, {childList:true}); const _rh = renderHand; renderHand = function(){ const r = _rh.apply(this, arguments); sieben(); return r; }; }
}
