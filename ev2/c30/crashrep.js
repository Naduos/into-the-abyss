/* ===== Absturz- und Haenger-Bericht (10.12.) =====
   1. Fehler (window.error, unhandledrejection): Bericht mit Stack, Phase, Raum, Koop-Rolle, letzten Aktionen (alog) und Breadcrumbs.
   2. Haenger: Web Worker (Blob) als Waechter. Hauptthread meldet jede Sekunde einen Herzschlag mit Breadcrumbs, alle 5 s den Spielstand
      (= der Speicherstand des Slots, schon komprimiert genug). Bleibt der Herzschlag 8 s aus, sendet der Worker den Bericht selbst.
      Erholt sich das Spiel, geht ein Update "stutter" mit der Dauer raus.
   3. Marker 'abyssAlive' (localStorage) + Flag im IndexedDB des Workers: beim naechsten Start wird fehlender Bericht nachgereicht.
   Senden: POST <LB_URL>/crash (text/plain, JSON). Ohne Netz: Ausgang in localStorage (max. 10). Option OPT.crash (Standard an).
   In ferngesteuerten Testbrowsern geht nichts raus (lbTestLock in leaderboard.js, Freigabe window.__allowNet = 1).
   Keine Spielzustandsaenderung, kein Einfluss auf stateHash/Koop: nur lesen. Quelle Server: tools/crashreport/. */
const CR = {sid:Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4), crumbs:[], cur:null, nErr:0, seen:{}, worker:null, lastSnap:'', lastLog:0,
  MAX_ERR:5, STALL:8000, OUT_KEY:'abyssCrOut', ALIVE_KEY:'abyssAlive', hb:0, hbMs:0, hbN:0};
const crOn = () => typeof OPT === 'undefined' || OPT.crash !== 0;
const crUrl = () => (typeof LB_URL === 'string' && LB_URL && !lbTestLock() ? LB_URL.replace(/\/+$/, '') + '/crash' : '');
function crCrumb(t){ try { const c = CR.crumbs; c.push(new Date().toISOString().slice(11, 23) + ' ' + String(t).slice(0, 120)); if(c.length > 40) c.shift(); } catch(e){} }
function crCtx(){
  const o = {ver:typeof aGameVer === 'function' ? aGameVer() : 'dev', build:typeof aBuild === 'function' ? aBuild() : 0, exe:typeof GODOT !== 'undefined' && !!GODOT, sid:CR.sid};
  try { o.phase = S.phase; o.room = S.room || 0; o.biome = S.biome || ''; o.turn = S.round || 0; o.mode = S.mode; o.run = !!S.runActive;
    o.role = S.mode === 'guest' ? 'guest' : S.mode === 'host' ? 'host' : 'solo'; o.q = (typeof Q !== 'undefined' ? Q.length : 0) + (qRunning ? 1 : 0);
    o.heroes = (S.party || []).map(id => (S.heroes[id] && S.heroes[id].spec) || id).join(','); o.seq = typeof NET !== 'undefined' ? NET.seq : 0; } catch(e){}
  try { const n = String((OPT && OPT.name) || ''); o.pn = n ? hashStr('abyss-cr:' + n).toString(16).slice(0, 8) : ''; } catch(e){}
  return o;
}
const crLogTail = () => { try { return (ALOG.sess ? ALOG.sess.l : []).slice(-50); } catch(e){ return []; } };
const crSlotRaw = () => { try { return localStorage.getItem(c3SlotKey()) || ''; } catch(e){ return ''; } };
async function crGzip(str){   // -> base64 oder '' (zu gross/nicht moeglich)
  try { if(!str || typeof CompressionStream === 'undefined') return '';
    const bin = new Uint8Array(await new Response(new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
    let s = ''; for(let i = 0; i < bin.length; i += 8192) s += String.fromCharCode.apply(null, bin.subarray(i, i + 8192));
    const b = btoa(s); return b.length <= 450000 ? b : ''; } catch(e){ return ''; }
}
/* ---- Senden / Ausgang ---- */
function crOutGet(){ try { const a = JSON.parse(localStorage.getItem(CR.OUT_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch(e){ return []; } }
function crOutSet(a){ try { while(a.length > 10) a.shift(); let s = JSON.stringify(a);
  while(s.length > 1500000 && a.length){ const x = a.find(r => r.snap); if(!x) break; delete x.snap; s = JSON.stringify(a); }   // Platz sparen: aelteste Spielstaende zuerst weg
  localStorage.setItem(CR.OUT_KEY, s); } catch(e){} }
function crQueue(body){ const a = crOutGet(); if(!a.some(r => r.id === body.id && r.kind === body.kind && !!r.update === !!body.update)) a.push(body); crOutSet(a); }
async function crSend(body){
  if(!crOn()) return false; const u = crUrl(); if(!u){ crQueue(body); return false; }
  try { const r = await fetch(u, {method:'POST', headers:{'Content-Type':'text/plain'}, body:JSON.stringify(body)});
    if(r.ok || (r.status >= 400 && r.status < 500 && r.status !== 429)) return true; } catch(e){}
  crQueue(body); return false;
}
async function crFlush(){
  if(!crOn() || !crUrl()) return; const a = crOutGet(); if(!a.length) return;
  crOutSet([]); for(const b of a){ if(!(await crSend(b))) break; }
}
/* ---- Fehler ---- */
async function crError(kind, msg, stack, file, line){
  try {
    if(!crOn() || CR.nErr >= CR.MAX_ERR) return;
    const h = hashStr(kind + String(msg).slice(0, 200) + String(stack || '').split('\n').slice(0, 3).join('|')); if(CR.seen[h]) return; CR.seen[h] = 1; CR.nErr++;
    crCrumb('ERROR ' + String(msg).slice(0, 80));
    const body = {id:CR.sid + 'e' + CR.nErr, kind:'error', msg:String(msg).slice(0, 300), stack:String(stack || '').slice(0, 3000), file:String(file || '').split('/').pop().slice(0, 60), line:line || 0,
      ctx:crCtx(), crumbs:CR.crumbs.slice(-40), cur:CR.cur, log:crLogTail()};
    body.snap = await crGzip(crSlotRaw());
    crSend(body);
  } catch(e){}
}
addEventListener('error', ev => { if(ev.target && ev.target !== window) return; crError('error', ev.message || 'error', ev.error && ev.error.stack, ev.filename, ev.lineno); });
addEventListener('unhandledrejection', ev => { const r = ev.reason; crError('promise', (r && r.message) || String(r), r && r.stack, '', 0); });
/* ---- Breadcrumb-Huelle (nur lesen, Spiellogik unveraendert) ---- */
function crHook(name, desc){   // ersetzt die globale Funktion durch eine Huelle mit Breadcrumb (async-tauglich)
  try { const f = (0, eval)('typeof ' + name + " === 'function' ? " + name + ' : null'); if(!f) return;
    window.__crW = async function(){ let d = ''; try { d = desc.apply(this, arguments); } catch(e){}
      const prev = CR.cur; CR.cur = {n:name, d, t:Date.now()}; if(!FASTFWD) crCrumb(name + ' ' + d);
      try { return await f.apply(this, arguments); } finally { CR.cur = prev; } };
    (0, eval)(name + ' = window.__crW'); delete window.__crW; } catch(e){}
}
crHook('execute', a => { if(!a) return ''; let c = ''; if(a.t === 'play'){ const h = S.heroes[a.h], k = h && h.hand && h.hand.find(x => x.id === a.card); c = ' ' + ((k && k.key) || a.card); } return (a.t || '?') + ' ' + (a.h || '') + c; });
crHook('playCardInner', (h, i) => { const c = h && h.hand && h.hand[i]; return (h && h.id) + ' ' + (c ? c.key : i); });
crHook('enemyTurn', () => 'room ' + S.room + ' round ' + S.round);
crHook('enemyAction', e => (e && (e.key || e.name)) + ' ' + ((e && e.intent && (e.intent.key || e.intent.type || e.intent.name)) || ''));
crHook('startFight', k => String(k));
crHook('showEventWork', ev => ev && ev.type);
(function(){ try { const f = listen; listen = function(topic, fn){ return f(topic, m => { if(!FASTFWD) crCrumb('net ' + topic); return fn(m); }); }; } catch(e){} })();
/* ---- Waechter-Worker ---- */
function crWorkerMain(){
  const st = {on:true, url:'', armed:false, paused:false, last:0, snap:'', snapRaw:'', crumbs:[], cur:null, ctx:{}, log:[], rep:null, stall:8000, sid:''};
  const idb = (mode, fn) => new Promise(res => { try { const o = indexedDB.open('abyss-crash', 1); o.onupgradeneeded = () => o.result.createObjectStore('f');
    o.onsuccess = () => { try { const tx = o.result.transaction('f', mode), s = tx.objectStore('f'); fn(s); tx.oncomplete = () => res(true); tx.onerror = () => res(false); } catch(e){ res(false); } }; o.onerror = () => res(false); } catch(e){ res(false); } });
  async function gz(str){ try { if(!str || typeof CompressionStream === 'undefined') return '';
    const bin = new Uint8Array(await new Response(new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
    let s = ''; for(let i = 0; i < bin.length; i += 8192) s += String.fromCharCode.apply(null, bin.subarray(i, i + 8192)); const b = btoa(s); return b.length <= 450000 ? b : ''; } catch(e){ return ''; } }
  async function post(body){ try { const r = await fetch(st.url, {method:'POST', headers:{'Content-Type':'text/plain'}, body:JSON.stringify(body)}); return r.ok || (r.status >= 400 && r.status < 500 && r.status !== 429); } catch(e){ return false; } }
  async function hang(now){
    const id = st.sid + 'h', stall = now - st.last; st.rep = {id, at:now, from:st.last};
    idb('readwrite', s => s.put({id, at:now, sent:false}, 'hang'));
    const body = {id, kind:'hang', msg:'main thread stopped answering', stall_ms:stall, ctx:st.ctx, crumbs:st.crumbs, cur:st.cur, log:st.log, snap:await gz(st.snapRaw)};
    body.cur_ms = st.cur ? now - st.cur.t : 0;
    const ok = st.on && st.url ? await post(body) : false;
    if(ok) idb('readwrite', s => s.put({id, at:now, sent:true}, 'hang')); else postMessage({k:'outbox', body});
  }
  setInterval(() => { if(!st.on || !st.armed || st.paused || st.rep || !st.last) return; const now = Date.now(); if(now - st.last > st.stall) hang(now); }, 1000);
  onmessage = e => { const m = e.data, now = Date.now();
    if(m.k === 'cfg'){ if('on' in m) st.on = m.on; if(m.url != null) st.url = m.url; if(m.sid) st.sid = m.sid; if(m.stall) st.stall = m.stall; }
    else if(m.k === 'hb'){ const gap = now - st.last;
      st.ctx = m.ctx; st.crumbs = m.crumbs; st.cur = m.cur; st.armed = true; if(m.snap != null) st.snapRaw = m.snap; if(m.log) st.log = m.log;
      if(st.rep){ const r = st.rep; st.rep = null; const ms = gap; idb('readwrite', s => s.delete('hang'));
        postMessage({k:'recovered', ms, id:r.id}); if(st.on && st.url) post({id:r.id, kind:'stutter', update:1, stall_ms:ms}); }
      st.last = now; }
    else if(m.k === 'pause'){ st.paused = true; } else if(m.k === 'resume'){ st.paused = false; st.last = now; }
    else if(m.k === 'ping') postMessage({k:'pong'}); };
}
function crStart(){
  try {
    if(CR.worker || typeof Worker === 'undefined' || typeof Blob === 'undefined') return;
    const url = URL.createObjectURL(new Blob(['(' + crWorkerMain.toString() + ')()'], {type:'text/javascript'}));
    const w = CR.worker = new Worker(url); URL.revokeObjectURL(url);
    w.onmessage = e => { const m = e.data; if(!m) return;
      if(m.k === 'outbox') crQueue(m.body);
      else if(m.k === 'recovered'){ crCrumb('main thread recovered after ' + m.ms + ' ms'); if(crOn()){ try { toast('The game froze for a moment. A report was sent to help fix it.'); } catch(e){} } } };
    w.onerror = () => { CR.worker = null; };
    w.postMessage({k:'cfg', on:crOn(), url:crUrl(), sid:CR.sid, stall:CR.STALL});
    const beat = () => { try { if(!CR.worker) return; const t0 = performance.now(), n = ++CR.hbN, m = {k:'hb', ctx:crCtx(), crumbs:CR.crumbs.slice(-30), cur:CR.cur};
      if(n % 5 === 1){ const raw = crSlotRaw(); if(raw !== CR.lastSnap){ CR.lastSnap = raw; m.snap = raw; } m.log = crLogTail();
        try { localStorage.setItem(CR.ALIVE_KEY, JSON.stringify({sid:CR.sid, t:Date.now(), clean:CR.closing ? 1 : 0, slot:C3SV.slot, ph:S.phase, room:S.room || 0, ver:m.ctx.ver})); } catch(e){} }
      w.postMessage(m); CR.hb++; CR.hbMs += performance.now() - t0; } catch(e){} };
    setInterval(beat, 1000); beat();
    document.addEventListener('visibilitychange', () => { if(!CR.worker) return; if(document.hidden) CR.worker.postMessage({k:'pause'}); else { CR.worker.postMessage({k:'resume'}); beat(); } });
    if(document.hidden) w.postMessage({k:'pause'});
    addEventListener('pagehide', crMarkClean);
  } catch(e){ console.warn('crash watchdog', e); }
}
/* Sauberes Ende vermerken. In der exe kommt kein pagehide (WebView2 wird mit dem Programm beendet):
   deshalb zusaetzlich beim Exit-Knopf (GD.send('quit')) und wenn die exe vor dem Schliessen 'bye' schickt (ui/web.gd). */
function crMarkClean(){ CR.closing = 1; try { const a = JSON.parse(localStorage.getItem(CR.ALIVE_KEY) || '{}'); if(a.sid === CR.sid){ a.clean = 1; localStorage.setItem(CR.ALIVE_KEY, JSON.stringify(a)); } } catch(e){} }
if(typeof GODOT !== 'undefined' && GODOT){
  const _gs = GD.send; GD.send = function(cmd){ if(cmd === 'quit') crMarkClean(); return _gs.apply(this, arguments); };
  GD.on('bye', () => crMarkClean());
}
/* ---- Nachreichen beim naechsten Start ---- */
async function crRecover(){
  if(window.HUELLE && HUELLE.neu) return;   // wartende Seite (wechsel.js): die laufende lebt noch
  try {
    let a = null; try { a = JSON.parse(localStorage.getItem(CR.ALIVE_KEY) || 'null'); } catch(e){}
    if(!a || a.sid === CR.sid || a.clean) { await crFlush(); return; }
    let flag = null;
    try { flag = await new Promise(res => { const o = indexedDB.open('abyss-crash', 1); o.onupgradeneeded = () => o.result.createObjectStore('f');
      o.onsuccess = () => { try { const r = o.result.transaction('f', 'readwrite').objectStore('f'); const g = r.get('hang'); g.onsuccess = () => { const v = g.result; if(v) r.delete('hang'); res(v || null); }; g.onerror = () => res(null); } catch(e){ res(null); } };
      o.onerror = () => res(null); setTimeout(() => res(null), 1500); }); } catch(e){}
    const froze = !!(flag && flag.id && flag.id.indexOf(a.sid) === 0);
    if(crOn()){
      if(!froze || !flag.sent){   // Worker hat den Bericht (noch) nicht geschafft: aus dem Spielstand des Slots nachreichen
        let raw = ''; try { raw = localStorage.getItem('abyssSlot' + (a.slot || 1)) || ''; } catch(e){}
        const body = {id:a.sid + (froze ? 'h' : 'u'), kind:froze ? 'hang' : 'unclean', msg:froze ? 'main thread stopped answering (sent at next start)' : 'last session ended without a clean exit', stall_ms:0,
          ctx:{ver:a.ver, phase:a.ph, room:a.room, sid:a.sid, late:1}, crumbs:[], log:[], snap:await crGzip(raw)};
        await crSend(body);
      }
      if(froze) setTimeout(() => { try { toast('The game froze last time. A report was sent to help fix it.'); } catch(e){} }, 2500);
    }
    await crFlush();
  } catch(e){}
}
/* ---- Option "Send crash reports" ---- */
function crOptInit(){
  const on = () => crOn() ? 1 : 0, seg = document.getElementById('optCrash'); if(!seg || seg._cr) return; seg._cr = 1;
  const show = () => seg.querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.v === on()));
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { OPT.crash = +b.dataset.v; try { localStorage.setItem('dc-options', JSON.stringify(OPT)); } catch(e){}
    if(CR.worker) CR.worker.postMessage({k:'cfg', on:crOn()}); if(OPT.crash) crFlush(); show(); alog('crash reports ' + (OPT.crash ? 'on' : 'off')); }));
  show(); const o = document.getElementById('mOptions'); if(o) o.addEventListener('click', show);
}
(function(){ const go = () => { crOptInit(); crRecover(); setTimeout(crStart, 4000); };   // Waechter erst nach dem Ladebildschirm
  if(document.readyState === 'complete') go(); else addEventListener('load', go); })();
addEventListener('online', () => { try { crFlush(); } catch(e){} });
