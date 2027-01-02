/* ===== Online-Leaderboard (02.12.): Upload am Run-Ende, Fenster mit Tabs je Spielerzahl =====
   Nur Seiteneffekt ausserhalb des Spielzustands (kein stateHash-Einfluss): liest S.rs/S.party, schreibt nur in LB/localStorage.
   Die Punkteformel steht in lbscore.js (identisch im Worker, cloudflare/leaderboard-worker.js). Backend: cloudflare/README.md. */
const LB_URL = 'https://into-the-abyss-leaderboard.into-the-abyss.workers.dev';   // Worker-URL, z. B. 'https://into-the-abyss-leaderboard.<name>.workers.dev' (leer = noch nicht verbunden)
/* Testsperre (23.12.): in ferngesteuerten Browsern (navigator.webdriver === true, also Playwright & Co.) geht von selbst nichts an unseren Server: keine Runs, keine Absturzberichte (crashrep.js).
   Tests, die das Senden pruefen, setzen vor dem Laden window.__allowNet = 1 und fangen die Anfragen lokal ab. Im normalen Chrome ist webdriver false (tests/netlock_t.py), die exe startet WebView2 ohne Automatisierungs-Schalter. */
const lbTestLock = () => navigator.webdriver === true && window.__allowNet !== 1;
const LB = {tab:1, diff:'', rows:null, state:'idle', err:'', queue:[], qBusy:false, last:null, mock:false, sentRs:null, req:0, view:null, vreq:0};
const LB_KEY = {name:'abyss-lb-name', mine:'abyss-lb-mine', pend:'abyss-lb-pending', queue:'abyss-lb-queue'};
/* Warteschlange (02.12.): jeder beendete Run kommt hinein und bleibt, bis der Server ihn angenommen hat (Retry beim Spielstart, beim Oeffnen des Leaderboards, nach jedem Run, wenn wieder online).
   LB.pending = juengster Eintrag (fuer die Fusszeile). Server-Ablehnung (400) wird bis LB_TRIES-mal wiederholt (z. B. bis ein gelockerter Worker live ist), dann verworfen. */
const LB_QMAX = 20, LB_TRIES = 12;
Object.defineProperty(LB, 'pending', {get(){ return LB.queue.length ? LB.queue[LB.queue.length - 1] : null; }});
const lbLog = t => { try { if(typeof alog === 'function') alog('leaderboard ' + t); } catch(e){} };
function lbQSave(){ lbSet(LB_KEY.queue, LB.queue.length ? JSON.stringify(LB.queue.map(e => ({run:e.run, needName:!!e.needName, tries:e.tries | 0, fail:e.fail || ''}))) : null); }
function lbQLoad(){   // aus localStorage (inkl. altem Ein-Slot-Speicher), doppelte run_id nur einmal
  const add = e => { if(e && e.run && e.run.run_id && !LB.queue.some(x => x.run.run_id === e.run.run_id)) LB.queue.push({run:e.run, needName:!!e.needName, tries:e.tries | 0, fail:e.fail || ''}); };
  try { const q = JSON.parse(lbGet(LB_KEY.queue) || '[]'); if(Array.isArray(q)) q.forEach(add); } catch(e){}
  try { const o = JSON.parse(lbGet(LB_KEY.pend) || 'null'); if(o){ add(o); lbSet(LB_KEY.pend, null); } } catch(e){}
  while(LB.queue.length > LB_QMAX) LB.queue.shift();
}
const lbGet = k => { try { return localStorage.getItem(k) || ''; } catch(e){ return ''; } };
const lbSet = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch(e){} };
const lbEsc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const lbMyName = () => (typeof myName === 'function' && myName()) || cleanName(lbGet(LB_KEY.name));
const LB_TROPHY = '<svg viewBox="0 0 20 20" width="1em" height="1em" class="lb-tro"><path d="M5 2 H15 V8 C15 11 12.5 13 10 13 C7.5 13 5 11 5 8 Z" fill="#ffd24a" stroke="#6a4208" stroke-width="1.2" stroke-linejoin="round"/><path d="M5 4 H2.5 C2.5 8 3.8 9.5 5.6 9.8 M15 4 H17.5 C17.5 8 16.2 9.5 14.4 9.8" fill="none" stroke="#c99422" stroke-width="1.5" stroke-linecap="round"/><path d="M10 13 V16 M6.5 18 H13.5 M7.5 16 H12.5 V18 H7.5 Z" stroke="#6a4208" stroke-width="1.2" fill="#c99422" stroke-linejoin="round"/><path d="M7 4 V8" stroke="#fff3b0" stroke-width="1" stroke-linecap="round" opacity=".7"/></svg>';

/* ---------- Run einsammeln und hochladen ---------- */
/* Deck kompakt: [Karten-Key, upgraded 0/1, foil 0/1, [[Edelstein-Typ, Stufe, fleeting 0/1], ...], Runen-Typ oder ''; hoehere Runen-Stufe als 'typ__lv' (Worker-KEYRE /^[a-z0-9_]{1,40}$/ laesst '@' nicht durch), alte '@'-Form wird noch gelesen] (max 60 je Held, keine Token) */
const LB_DECK_MAX = 60;
const lbPackDeck = deck => sortCards(deck || []).filter(c => CARDS[c.key] && !CARDS[c.key].token).slice(0, LB_DECK_MAX)
  .map(c => [c.key, c.upgraded ? 1 : 0, c.foil ? 1 : 0, (c.gems || []).filter(g => g && g.type).map(g => [g.type, g.tier | 0, g.fleeting ? 1 : 0]), c.rune && c.rune.type ? (typeof rfLv === 'function' && rfLv(c.rune) !== rfBaseLv(c.rune.type) ? c.rune.type + '__' + rfLv(c.rune) : c.rune.type) : '']);
function lbUnpackDeck(list){   // zurueck zu Kartenobjekten; unbekannte Karten (aeltere/neuere Version) bleiben als {unknown:key}
  let n = 1000; const out = [];
  for(const e of Array.isArray(list) ? list : []){ if(!Array.isArray(e) || typeof e[0] !== 'string') continue; const key = e[0];
    if(!CARDS[key]){ out.push({unknown:key}); continue; }
    const gems = (Array.isArray(e[3]) ? e[3] : []).filter(g => Array.isArray(g) && GEM_TYPES[g[0]]).map(g => ({id:'lbg' + (n++), type:g[0], tier:Math.min(9, Math.max(1, g[1] | 0)), fleeting:!!g[2]}));
    const c = {id:'lbd' + (n++), key, upgraded:!!e[1], foil:!!e[2], gems};
    { const [rt, rl] = String(e[4] || '').split(/__(?=\d$)|@/); if(rt && typeof RUNE_TYPES !== 'undefined' && RUNE_TYPES[rt]){ c.rune = {id:'lbr' + (n++), rune:true, type:rt, tier:3}; if(rl != null && +rl >= 0 && +rl <= 4) c.rune.lv = +rl; } }
    out.push(c); }
  return out;
}
/* Raumlisten so bauen, wie der Server sie prueft: Raum 1..40, jeder Raum nur einmal; Event-Kampf (Arena, Hollow Manor ...) zaehlt als Kampf, nicht zusaetzlich als Event;
   Boss nur in Raum 10/20/30/40 (Event-Boss sonst als Elite), dort immer Boss; Raum 10/20/30/40 nie als Nicht-Kampf-Raum. */
function lbRooms(fl0, ol0){
  const fl = [], ol = [], used = new Set(), ok = r => Number.isInteger(r) && r >= 1 && r <= LB_ROOMS_TOP;   // 41 = Sanctum of the Last Hope (nur ol), 42 = Endboss (nur Typ f)
  for(const f of Array.isArray(fl0) ? fl0 : []){ if(!Array.isArray(f)) continue; const r = f[0] | 0; if(!ok(r) || used.has(r)) continue;
    if(r === LB_FIN_ROOM){ if(f[1] === 'f'){ used.add(r); fl.push([r, 'f', Math.min(400, Math.max(1, f[2] | 0))]); } continue; }
    if(r > LB_ROOMS_MAX) continue;
    const t = r % LB_ROOMS_PER_ACT === 0 ? 'b' : f[1] === 'b' ? 'e' : f[1] === 'e' ? 'e' : 'n'; used.add(r); fl.push([r, t, Math.min(400, Math.max(1, f[2] | 0))]); }
  for(const x of Array.isArray(ol0) ? ol0 : []){ const r = x | 0; if(!ok(r) || r === LB_FIN_ROOM || used.has(r) || r % LB_ROOMS_PER_ACT === 0) continue; used.add(r); ol.push(r); }
  return {fl, ol};
}
function lbBuild(won){
  const rs = S.rs; if(!rs) return null;
  const party = (S.party || []).filter(id => S.heroes[id]);
  if(!party.length) return null;
  const names = [], own = [], who = []; let needName = false;   // own[i] = Index des Spielernamens, dem Held i gehoert
  for(const id of party){ const sl = (S.roles || {})[id] || 'host'; let n = sl === 'host' ? lbMyName() : pName(sl);
    if(sl === 'host' && !n){ needName = true; n = '?'; } let k = names.indexOf(n); if(k < 0){ names.push(n); who.push(sl); k = names.length - 1; } own.push(k); }
  const classes = party.map(id => { const h = S.heroes[id], sp = h.spec && typeof specOf === 'function' && specOf(h.id, h.spec); return (sp && sp.name) || h.name || id; });
  let deaths = 0; for(const id in rs.h) deaths += rs.h[id].falls || 0;
  const rid = Array.from({length:16}, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]).join('');
  const D = rsData(), stats = {own, rt:Math.round((rs.ms || 0) / 1000), rounds:D.rounds || 0, ev:rs.events || 0, sh:rs.shops || 0, ca:rs.camps || 0, kN:rs.kN || 0, kE:rs.kE || 0, kB:rs.kB || 0, bio:(rs.biomes || []).length || 1,
    h:D.heroes.map(({h, v}) => { const o = {dead:h.dead ? 1 : 0}; for(const k of LB_STAT_KEYS) o[k] = Math.max(0, Math.round(v[k] || 0)); o.d = lbPackDeck(h.deck); return o; })};
  try { const ck = who.map(sl => ckOfSlot(sl)); stats.look = ck.map(a => a && a.slice(0, 5)); if(ck.some(a => a && a[5])) stats.pub = ck.map(a => a && a[5] || null); } catch(e){}   // Profilbild/Rahmen/Titel je Spielername (cosmnet.js)
  const {fl, ol} = lbRooms(rs.fl, rs.ol);
  const run = {players:party.length, names:names.slice(0, 4), classes, stats, difficulty:S.difficulty || 'normal', dm:S.diffMult || undefined, mods:(S.difficulty === 'hard' || S.difficulty === 'nightmare') && Array.isArray(S.diffMods) ? S.diffMods.slice(0, 30) : undefined, fl, ol, room:Math.max(1, Math.min(LB_ROOMS_MAX, S.room | 0)), deaths, won:won ? 1 : 0, finph:!won && rs.fin && rs.fin.res === 'lost' ? Math.min(4, Math.max(1, rs.fin.ph | 0)) : undefined,   // Endboss (Paket 11): Phase der Niederlage; der Sieg steht als Typ f in fl
    version:(window.GAME_VER && window.GAME_VER.label) || 'dev', run_id:rid};
  run.score = lbScore(run);   // nur zur Anzeige, der Server rechnet selbst
  return {run, needName};
}
async function lbPost(run){
  let r, ac = typeof AbortController === 'function' ? new AbortController() : null, tm = ac && setTimeout(() => ac.abort(), 15000);
  try { r = await fetch(LB_URL.replace(/\/+$/, '') + '/submit', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(run), cache:'no-store', signal:ac ? ac.signal : undefined}); clearTimeout(tm); }
  catch(e){ clearTimeout(tm); const x = new Error('no connection'); x.status = 0; throw x; }
  let j = null; try { j = await r.json(); } catch(e){}
  if(!r.ok || !j || !j.ok){ const x = new Error((j && j.error) || ('HTTP ' + r.status)); x.status = r.status; throw x; }
  return j;
}
function lbUploadQueue(){ if(LB.qBusy) return LB.upP; return LB.upP = lbUploadRun(); }   // Promise merken, damit das Leaderboard auf das Senden warten kann
async function lbUploadRun(){
  if(LB.qBusy || !LB_URL || lbTestLock() || LB.mock || (typeof nmTestMode === 'function' && nmTestMode() && !window.NM_LB_SEND)) return;   // 15.12.: Test-Schalter Nightmare sendet nichts (NM_LB_SEND=true erlaubt es)
  LB.qBusy = true;
  try {
    for(const e of LB.queue.slice()){
      if(e.needName) continue;
      try {
        const j = await lbPost(e.run);
        LB.queue = LB.queue.filter(x => x !== e); LB.last = {run_id:e.run.run_id, score:j.score, rank:j.rank, players:e.run.players}; LB.lastRun = e.run; lbSet(LB_KEY.mine, e.run.run_id);
        lbLog('upload: ok, score ' + j.score + (j.rank ? ', rank ' + j.rank : '') + ' (' + e.run.players + (e.run.players === 1 ? ' hero' : ' heroes') + ', room ' + (e.run.room || '?') + (e.run.won ? ', won' : ', defeat') + ')');
      } catch(err){
        const st = err && err.status | 0, msg = String(err && err.message || err);
        if(st === 409){ LB.queue = LB.queue.filter(x => x !== e); lbLog('upload: ok (already on the server)'); continue; }
        e.tries = (e.tries | 0) + 1; e.fail = msg;
        if(st === 400 && e.tries >= LB_TRIES){ LB.queue = LB.queue.filter(x => x !== e); lbLog('upload: failed: ' + msg + ' (rejected ' + e.tries + ' times, dropped)'); continue; }
        lbLog('upload: failed: ' + msg + (st ? ' (HTTP ' + st + ')' : '') + ', try ' + e.tries + ', kept for retry');
        if(!st || st === 429 || st >= 500) break;   // offline, Rate-Limit, Serverfehler: Rest spaeter
      }
    }
  } finally { LB.qBusy = false; lbQSave(); }
  const w = document.getElementById('lbWin'); if(w) lbDraw();
}
const lbUploadPending = lbUploadQueue;   // alter Name
function lbRunEnd(won){   // nur Host/Solo, einmal pro Run
  try {
    if(S.mode === 'guest' || !S.rs || LB.sentRs === S.rs || PREVIEW || FASTFWD || (typeof C3SV !== 'undefined' && C3SV.resuming)) return;
    LB.sentRs = S.rs;
    const b = lbBuild(won); if(!b){ lbLog('run end: nothing to upload'); return; }
    LB.queue = LB.queue.filter(x => x.run.run_id !== b.run.run_id); LB.queue.push({run:b.run, needName:b.needName, tries:0, fail:''});
    while(LB.queue.length > LB_QMAX) LB.queue.shift();
    lbQSave(); LB.lastScore = b.run.score;
    lbLog('run queued: ' + (won ? 'won' : 'defeat') + ', room ' + b.run.room + ', ' + b.run.fl.length + ' fights, score ' + b.run.score + (b.needName ? ', waiting for a name' : '') + ', queue ' + LB.queue.length);
    lbUploadQueue();
  } catch(e){ lbLog('run end: error ' + String(e && e.message || e).slice(0, 120)); }
}
function lbSetName(raw){
  const n = cleanName(raw); if(!n) return false; lbSet(LB_KEY.name, n);
  let any = false;
  for(const p of LB.queue){ if(!p.needName) continue; any = true; const i = p.run.names.indexOf('?'); if(i >= 0){ const o = p.run.stats && p.run.stats.own, j = p.run.names.indexOf(n);
      if(j >= 0){ p.run.names.splice(i, 1); if(o) for(let m = 0; m < o.length; m++) o[m] = o[m] === i ? (j > i ? j - 1 : j) : o[m] > i ? o[m] - 1 : o[m]; } else p.run.names[i] = n; } p.needName = false; }
  if(any){ lbQSave(); lbUploadQueue(); }
  return true;
}

/* ---------- Daten laden ---------- */
const LB_NAMES = ['Kaelen', 'Mirabel', 'Dorn', 'Sylvie', 'Tobbo', 'Aria', 'Fenwick', 'Lunara', 'Grimsby', 'Ottilie', 'Rook', 'Zephyr', 'Brindle', 'Cassia', 'Hob', 'Ivy', 'Magnus', 'Nell', 'Pip', 'Quill', 'Rowan', 'Sable', 'Thane', 'Una'];
const lbAllSpecs = () => { const o = []; try { for(const h of CLASS_ORDER) for(const s of SPECS[h]) o.push(s); } catch(e){} return o; };
const LB_OLD_CLS = {'Fire Mage':'Elemental Mage', 'Ice Mage':'Elemental Mage', 'Templar':'Thornwarden', 'Assassin':'Nightblade', 'Executioner':'Nightblade', 'Death Bringer':'Plaguedoctor', 'Deathbringer':'Plaguedoctor'};   // alte Namen aus frueheren Eintraegen
const lbNorm = s => String(s == null ? '' : s).toLowerCase().replace(/[^a-z]/g, '');   // der Server speichert nur Buchstaben und Leerzeichen ("Cthulhu's Acolyte" -> "Cthulhus Acolyte")
function lbSpec(name){
  const all = lbAllSpecs(), n = lbNorm(LB_OLD_CLS[name] || name); if(!n) return null;
  return all.find(s => lbNorm(s.name) === n) || all.find(s => s.id === n) || (n.length >= 5 ? all.find(s => lbNorm(s.name).includes(n) || n.includes(lbNorm(s.name))) : null) || null;
}
function lbMockDeck(rnd, cls){   // Beispiel-Deck aus den Karten der Subklasse (mit Upgrades, Foil, Edelsteinen)
  const sp = lbSpec(cls), keys = Object.keys(CARDS).filter(k => { const d = CARDS[k]; return d.spec === (sp && sp.id) && !d.token; });
  const types = Object.keys(GEM_TYPES).filter(t => !GEM_TYPES[t].onlyFleet), out = [], n = Math.min(keys.length, 14 + Math.floor(rnd() * 6));
  for(let i = 0; i < n; i++){ const k = keys[Math.floor(rnd() * keys.length)], gems = [];
    for(let g = 0; g < Math.floor(rnd() * 3); g++) gems.push([types[Math.floor(rnd() * types.length)], 1 + Math.floor(rnd() * 4), 0]);
    out.push([k, rnd() < .4 ? 1 : 0, rnd() < .08 ? 1 : 0, gems, '']); }
  if(out.length) out.push(['zz_old_card_removed', 0, 0, [], '']);   // Platzhalter-Test: Karte gibt es in dieser Version nicht
  return out;
}
function lbMockStats(rnd, run, classes, own){   // Testdaten fuer die Detailansicht
  const ro = run.fl.length + run.ol.length, k = Math.max(4, ro) / 12, h = classes.map((c, i) => { const o = {dead:run.deaths && rnd() < .3 ? 1 : 0};
    for(const key of LB_STAT_KEYS) o[key] = 0;
    o.dmg = Math.round((900 + rnd() * 1800) * k); o.direct = Math.round(o.dmg * (.55 + rnd() * .3)); o.dot = o.dmg - o.direct; o.hp = Math.round(o.dmg * .8); o.shield = o.dmg - o.hp; o.thorns = Math.round(rnd() * 90 * k); o.blows = Math.round((3 + rnd() * 8) * k); o.culls = Math.round(rnd() * 4 * k); o.dots = Math.round(rnd() * 30 * k);
    o.taken = Math.round((200 + rnd() * 500) * k); o.blocked = Math.round(rnd() * 220 * k); o.block = Math.round((200 + rnd() * 700) * k); o.blockSelf = Math.round(o.block * .6); o.blockOth = o.block - o.blockSelf; o.falls = o.dead || rnd() < .15 ? 1 : 0;
    o.heal = Math.round(rnd() * 300 * k); o.healSelf = Math.round(o.heal * .5); o.healTeam = o.heal - o.healSelf; o.buff = Math.round(rnd() * 40 * k); o.debuff = Math.round(rnd() * 50 * k);
    o.d = lbMockDeck(rnd, classes[i]);
    o.cards = Math.round((40 + rnd() * 50) * k); o.goldIn = Math.round((90 + rnd() * 200) * k); o.goldOut = Math.round(o.goldIn * rnd() * .8); o.deck = 12 + Math.round(rnd() * 14); return o; });
  const f = run.fl.length, kN = Math.round(f * 2.4), kE = run.fl.filter(x => x[1] === 'e').length, kB = run.fl.filter(x => x[1] === 'b').length;
  return {own, rt:Math.round(ro * 150 * (.8 + rnd() * .5)), rounds:run.fl.reduce((t, x) => t + x[2], 0), ev:Math.ceil(run.ol.length * .6), sh:Math.floor(run.ol.length / 4), ca:Math.floor(run.ol.length / 3), kN, kE, kB, bio:Math.min(4, lbAct(Math.max(...run.fl.map(x => x[0]), ...run.ol))), h, fl:run.fl, ol:run.ol};
}
function lbMockRows(players){   // Testdaten fuer Screenshots (nur ueber lbTestMock)
  let sd = players * 7919; const rnd = () => (sd = (sd * 16807 + 11) % 2147483647) / 2147483647;
  const rows = [], all = lbAllSpecs();
  for(let i = 0; i < (players === 1 ? 16 : 11); i++){
    const full = i < 4 ? 1 : rnd() < .25, rooms = full ? 40 : 10 + Math.floor(rnd() * 28), fl = [], ol = [];
    for(let r = 1; r <= rooms; r++){ if(r % 10 === 0) fl.push([r, 'b', Math.round(LB_AVG_TURNS.b[lbAct(r) - 1] * (.7 + rnd() * .7))]);
      else if(r % 5 === 0 || rnd() < .15) fl.push([r, 'e', Math.round(LB_AVG_TURNS.e[lbAct(r) - 1] * (.7 + rnd() * .7))]);
      else if(rnd() < .27) ol.push(r); else fl.push([r, 'n', Math.max(1, Math.round(LB_AVG_TURNS.n[lbAct(r) - 1] * (.6 + rnd() * .9)))]); }
    const won = full || rooms >= 20 && rnd() < .3 ? 1 : 0, deaths = Math.floor(rnd() * (full ? 3 : 6));
    // Tab = Heldenzahl (players = party.length); ab 2 Helden fuehrt ab und zu ein Spieler mehrere Helden
    const heroes = players, np = players > 1 && i % 3 === 2 ? players - 1 : players;
    const ns = [], cs = [], own = []; for(let k = 0; k < np; k++){ let n; do { n = LB_NAMES[Math.floor(rnd() * LB_NAMES.length)]; } while(ns.includes(n)); ns.push(n); }
    for(let k = 0; k < heroes; k++){ cs.push(all[Math.floor(rnd() * all.length)].name); own.push(k % np); }
    const run = {fl, ol, deaths, won, difficulty:'normal'}, id = 'mock-' + players + '-' + i, hc = cs.length;
    rows.push({names:ns, classes:cs, own, look:ns.map(n => ckMock(LB_NAMES.indexOf(n))), difficulty:'normal', score:lbScore(run), won, act:lbAct(rooms), run_id:id, date:'2026-12-0' + (1 + i % 2), _m:{run, hc}});
  }
  rows.sort((a, b) => b.score - a.score); rows.forEach((r, i) => r.rank = i + 1);
  if(rows[4]) rows[4].run_id = 'mock-mine';
  return rows;
}
function lbMockDetail(row){
  let sd = 4243 + row.rank * 131; const rnd = () => (sd = (sd * 16807 + 11) % 2147483647) / 2147483647, run = row._m.run;
  const st = lbMockStats(rnd, run, row.classes, row.own), tm = run.fl.reduce((t, x) => t + Math.min(LB_TURNS_CAP, x[2]), 0);
  return {players:row.classes.length, names:row.names, classes:row.classes, difficulty:row.difficulty, score:row.score, won:row.won, act:row.act, rank:row.rank, fights:run.fl.length, elites:run.fl.filter(x => x[1] === 'e').length, bosses:run.fl.filter(x => x[1] === 'b').length,
    events:run.ol.length, turns:tm, deaths:run.deaths, version:'dev', date:row.date, stats:Object.assign(st, {look:row.look})};
}
const lbSleep = ms => new Promise(r => setTimeout(r, ms));
async function lbFetchTop(){   // Filter: LB.diff '' = alle Schwierigkeiten (je Stufe holen, mischen, nach Punkten sortieren, Rang neu), sonst nur diese
  if(LB.diff) return lbFetchTop1(LB.diff);
  const ks = Object.keys(LB_DIFFS).filter(k => LB_DIFFS[k].on && !LB_DIFFS[k].hide), all = await Promise.all(ks.map(k => lbFetchTop1(k)));
  return [].concat(...all).sort((a, b) => b.score - a.score || String(a.date).localeCompare(String(b.date))).slice(0, 50).map((x, i) => Object.assign({}, x, {rank:i + 1}));
}
async function lbFetchTop1(diff){   // frisch, ohne Cache (no-store + Zeitstempel), Abbruch nach 8 s
  const ac = typeof AbortController === 'function' ? new AbortController() : null, tm = ac && setTimeout(() => ac.abort(), 8000);
  try {
    const r = await fetch(`${LB_URL.replace(/\/+$/, '')}/top?players=${LB.tab}&difficulty=${diff}&limit=50&_=${Date.now()}`, {cache:'no-store', signal:ac ? ac.signal : undefined});
    const j = await r.json(); if(!r.ok || !j.ok) throw new Error(j && j.error || 'HTTP ' + r.status);
    return j.rows || [];
  } finally { clearTimeout(tm); }
}
function lbOwnRun(){   // der eigene Run dieser Sitzung (noch in der Warteschlange oder gerade gesendet), sonst null
  const p = LB.pending; if(p && !p.needName && p.run) return {run:p.run, queued:true};
  if(LB.lastRun && LB.last && LB.last.run_id === LB.lastRun.run_id) return {run:LB.lastRun, queued:false};
  return null;
}
function lbGuestMatch(rows){   // Gast kennt die run_id nicht: Team (Klassen) + Punktzahl wie beim Host
  const g = LB.gWant; if(!g) return null;
  const k = a => a.map(lbNorm).sort().join('|');
  const r = rows.find(x => x.score === g.score && k(x.classes || []) === g.k);
  return r ? r.run_id : null;
}
async function lbLoad(wait){
  const my = ++LB.req; LB.rows = null; LB.err = ''; LB.view = null; LB.ghost = null;
  if(LB.mock){ LB.state = 'ok'; LB.rows = lbMockRows(LB.tab); return lbDraw(); }
  if(!LB_URL){ LB.state = 'offline'; return lbDraw(); }
  LB.state = 'loading'; LB.msg = ''; lbDraw();
  try {
    if(wait && (LB.qBusy || LB.pending && !LB.pending.needName)){   // Senden abwarten (max. 8 s)
      LB.msg = 'Submitting your run…'; lbDraw();
      const p = LB.qBusy ? LB.upP : lbUploadQueue();
      await Promise.race([p, lbSleep(8000)]); if(my !== LB.req) return;
    }
    LB.msg = '';
    let rows = await lbFetchTop(); if(my !== LB.req) return;
    const own = lbOwnRun(), ownHere = own && own.run.players === LB.tab && (!LB.diff || (own.run.difficulty || 'normal') === LB.diff), gw = S.mode === 'guest' && LB.gWant && LB.gWant.players === LB.tab;
    // Der Server kann kurz hinterherhinken (oder der Gast ist schneller als der Host): bis zu 3 Nachladeversuche
    for(let t = 0; t < 3 && wait; t++){
      const miss = ownHere ? !rows.some(x => x.run_id === own.run.run_id) && !(own.run.score < (rows[49] ? rows[49].score : -1)) : gw ? !lbGuestMatch(rows) : false;
      if(!miss || LB.qBusy) break;
      await lbSleep(1500); if(my !== LB.req) return; try { rows = await lbFetchTop(); } catch(e){ break; } if(my !== LB.req) return;
    }
    if(gw) LB.gmine = lbGuestMatch(rows);
    // Eigener Run fehlt noch: optimistisch einfuegen und als "pending" markieren
    if(ownHere && !rows.some(x => x.run_id === own.run.run_id) && !(rows.length >= 50 && own.run.score < rows[rows.length - 1].score)){
      const R = own.run, row = {run_id:R.run_id, names:R.names, classes:R.classes, own:R.stats && R.stats.own, look:R.stats && R.stats.look, pub:R.stats && R.stats.pub, difficulty:R.difficulty || 'normal', score:R.score, won:R.won, act:R.finph ? 5 : Math.max(1, Math.ceil((R.room || 1) / 10)), _pending:true, _queued:own.queued};
      let i = rows.findIndex(x => x.score < row.score); if(i < 0) i = rows.length; rows = rows.slice(0, i).concat([row], rows.slice(i)).map((x, n) => Object.assign({}, x, {rank:n + 1})).slice(0, 50);
    }
    LB.rows = rows; LB.state = 'ok';
  } catch(e){ if(my !== LB.req) return; LB.state = 'error'; LB.err = String(e && e.name === 'AbortError' ? 'timeout' : e && e.message || e); }
  lbDraw();
}
async function lbOpenRun(id){   // Detailansicht eines Runs
  const my = ++LB.vreq, v = LB.view = {id, state:'loading', data:null}; lbDraw();
  if(LB.mock){ const row = (LB.rows || []).find(r => r.run_id === id); if(row && row._m){ v.data = lbMockDetail(row); v.state = 'ok'; } else v.state = 'error'; return lbDraw(); }
  try {
    const r = await fetch(`${LB_URL.replace(/\/+$/, '')}/run?id=${encodeURIComponent(id)}`), j = await r.json(); if(my !== LB.vreq || LB.view !== v) return;
    if(!r.ok || !j.ok) throw new Error(j && j.error || 'HTTP ' + r.status);
    v.data = j.run; v.state = 'ok';
  } catch(e){ if(my !== LB.vreq || LB.view !== v) return; v.state = 'error'; }
  lbDraw();
}
function lbBack(){ if(LB.view && LB.view.deck != null){ LB.view.deck = null; return lbDraw(); } LB.view = null; LB.vreq++; lbDraw(); }

/* ---------- Fenster ---------- */
const LB_NOICON = '<svg viewBox="0 0 20 20"><path d="M10 2.5 L16.5 5 V10 C16.5 13.6 13.8 16.2 10 17.5 C6.2 16.2 3.5 13.6 3.5 10 V5 Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';   // nie ein Buchstabe
function lbClassIcon(name){
  const sp = lbSpec(name), a = sp && SVG[sp.icon], ic = typeof a === 'function' ? a(1) : (a || ''), c = sp && sp.color || '#cbbfd8';
  return `<span class="lb-ci" style="--c:${c}" title="${lbEsc(sp ? sp.name : name)}">${ic || LB_NOICON}</span>`;
}
const lbFmt = n => (n || 0).toLocaleString('en-US');
const LB_MEDAL = {1:['#e2b23a', '#7a5410'], 2:['#c3cad6', '#4a5260'], 3:['#c98343', '#5e3414']};
const lbMedal = r => { const c = LB_MEDAL[r]; return `<svg class="lb-md" viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="10" fill="${c[0]}" stroke="${c[1]}" stroke-width="1.4"/><path d="M6.5 9 A6.5 6.5 0 0 1 12 5.6" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".35"/><text x="12" y="16.2" text-anchor="middle" font-size="12" font-weight="800" font-family="Cinzel,serif" fill="${c[1]}">${r}</text></svg>`; };
/* Team: je Spieler Name mit seinen Helden (own[i] = Spielerindex von Held i); ohne Zuordnung (alte Eintraege): Helden, dann Namen */
const lbTime = s => { s = Math.round(s || 0); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), p = n => String(n).padStart(2, '0'); return h ? `${h}:${p(m)}:${p(s % 60)}` : `${m}:${p(s % 60)}`; };
function lbDetailHtml(d){
  const st = d.stats || {}, n = (d.classes || []).length, has = Array.isArray(st.h) && st.h.length === n && n > 0, df = LB_DIFFS[d.difficulty] || LB_DIFFS.normal;
  const bd = Array.isArray(st.fl) ? lbBreakdown({fl:st.fl, ol:st.ol || [], deaths:d.deaths, won:d.won, difficulty:d.difficulty, dm:st.dm}) : null, f = bd ? bd.f : 1, R = x => lbFmt(Math.round(x * f));
  const room = bd ? bd.maxRoom : 0, kills = (st.kN || 0) + (st.kE || 0) + (st.kB || 0);
  const fn = st.fin || {}, tiles = [['Result', d.won ? 'Victory' : 'Defeat', d.won ? (fn.w ? 'Ommathra defeated' : room >= LB_ROOMS_MAX ? 'dungeon cleared' : 'left the abyss') : fn.ph ? 'fell to Ommathra, phase ' + fn.ph : 'fell in act ' + (d.act || 1)],
    ['Reached', room ? (room > LB_ROOMS_MAX ? `Room ${LB_ROOMS_MAX}<small> +${room - LB_ROOMS_MAX}</small>` : `Room ${room}<small>/${LB_ROOMS_MAX}</small>`) : 'Act ' + (d.act || 1), room ? (room > LB_ROOMS_MAX ? 'the final descent' : 'act ' + lbAct(room) + ' of 4') : ''],
    ['Fights', d.fights, `${d.elites} elite, ${d.bosses} boss`], ['Rounds', lbFmt(st.rounds || d.turns), ''],
    ['Enemies slain', has ? lbFmt(kills) : '–', has ? `${st.kN} normal, ${st.kE} elite, ${st.kB} boss` : ''],
    ['Other rooms', d.events, has ? `${st.ev} event${st.ev === 1 ? '' : 's'}, ${st.sh} shop${st.sh === 1 ? '' : 's'}, ${st.ca} camp${st.ca === 1 ? '' : 's'}` : 'events, shops, camps'], ['Deaths', d.deaths, ''], ['Run time', has && st.rt ? lbTime(st.rt) : '–', '']];
  const pts = bd ? [['Fights', '+' + R(bd.fights), 0], ['Events and camps', '+' + R(bd.other), 0], bd.pen ? ['Death penalty', '−' + R(bd.pen), 1] : null, bd.win ? ['Victory bonus', '+' + R(bd.win), 0] : null, bd.clear ? ['Dungeon cleared', '+' + R(bd.clear), 0] : null, bd.fin ? ['Ommathra defeated', '+' + R(bd.fin), 0] : null,
    f !== 1 ? ['Difficulty ' + df.name, '×' + (+f).toFixed(2), 2] : null].filter(Boolean) : [];
  let h = `<div class="lb-dsum"><div class="lb-dteam">${ckTeamBig(d)}</div><div class="lb-dmeta"><span>${lbEsc(df.name)}</span>${d.date ? '<span>' + lbEsc(d.date) + '</span>' : ''}</div></div>`;
  h += `<div class="lb-dtop"><div class="lb-tiles">${tiles.map(([t, v, s]) => `<div class="lb-tile"><em>${t}</em><b>${v}</b><small>${s}</small></div>`).join('')}</div>
    <div class="lb-pts"><div class="lb-pt-h"><span>Score</span>${d.rank ? `<i>rank ${d.rank}</i>` : ''}</div>${pts.map(([t, v, k]) => `<div class="lb-pt${k === 1 ? ' neg' : ''}"><span>${t}</span><b>${v}</b></div>`).join('')}<div class="lb-pt tot"><span>Total</span><b>${lbFmt(d.score)}</b></div></div></div>`;
  if(!has) return h + '<div class="lb-msg lb-nostat"><span>No detailed statistics were saved for this run.</span></div>';
  const cols = `grid-template-columns:minmax(150px,1.35fr) repeat(${n},minmax(0,1fr))`, best = {};
  for(const [k, , , crown] of RS_ROWS){ if(!crown || n < 2) continue; const m = Math.max(...st.h.map(x => x[k] || 0)); if(m > 0) best[k] = m; }
  const names = d.names || [], own = Array.isArray(st.own) && st.own.length === n ? st.own : null;
  h += `<div class="lb-stats"><div class="lb-sh" style="${cols}"><span></span>${st.h.map((x, i) => { const sp = lbSpec(d.classes[i]); return `<span class="lb-shc${x.dead ? ' dead' : ''}">${lbClassIcon(d.classes[i])}<b>${lbEsc(sp ? sp.name : d.classes[i])}</b><i>${own ? lbEsc(names[own[i]] || '') : ''}${x.dead ? '<u>fallen</u>' : ''}</i>${Array.isArray(x.d) && x.d.length ? `<button class="lb-dk b-no" data-h="${i}">Deck</button>` : ''}</span>`; }).join('')}</div>`;
  for(const [gn, gc, gi, gr] of RS_GROUPS){
    h += `<div class="lb-sg" style="--g:${gc}"><svg viewBox="0 0 20 20" width="13" height="13">${gi}</svg>${gn}</div>`;
    for(const [k, name, sub1] of gr) h += `<div class="lb-sr${sub1 ? ' sub' : ''}" style="${cols}"><span>${name}</span>${st.h.map(x => { const v = x[k] || 0, top = best[k] && v === best[k]; return `<b class="${top ? 'top' : ''}">${lbFmt(v)}${top ? RS_CROWN : ''}</b>`; }).join('')}</div>`;
  }
  return h + '</div>';
}
function lbFillDeck(gr, list){
  const cards = lbUnpackDeck(list), ok = sortCards(cards.filter(c => !c.unknown)), pb = CD_BUILD; CD_BUILD = true;   // zaehlt nicht als "gesehen"
  try { for(const c of ok) gr.appendChild(detailCard(c)); } finally { CD_BUILD = pb; }
  for(const c of cards.filter(c => c.unknown)){ const u = document.createElement('div'); u.className = 'lb-unk'; u.innerHTML = '<b>?</b><span>Unknown card</span><small>' + lbEsc(c.unknown) + '</small>'; gr.appendChild(u); }
  if(!cards.length) gr.innerHTML = '<div class="vempty">No cards saved for this hero.</div>';
}
function lbDraw(){
  const w = document.getElementById('lbWin'); if(!w) return;
  const body = w.querySelector('.lb-body'), y0 = body.scrollTop, mine = LB.mock ? 'mock-mine' : (S.mode === 'guest' && LB.gmine) || (LB.last && LB.last.run_id) || (LB.pending && LB.pending.run && LB.pending.run.run_id) || lbGet(LB_KEY.mine), V = LB.view;
  w.querySelectorAll('.lb-tab').forEach(b => b.classList.toggle('on', +b.dataset.p === LB.tab));
  w.querySelectorAll('.lb-df-b').forEach(b => b.classList.toggle('on', b.dataset.d === LB.diff));
  w.classList.toggle('detail', !!V);
  const pn = w.querySelector('.lb-prof'); if(pn){ const nm = lbMyName(); pn.hidden = !nm || !!V; pn.innerHTML = nm ? `<i>${lbEsc(nm.slice(0, 1).toUpperCase())}</i><span>${lbEsc(nm)}</span>` : ''; }
  let h = '';
  if(V){
    const dk = V.deck != null && V.data && V.data.stats && V.data.stats.h && V.data.stats.h[V.deck];
    h = `<div class="lb-bar"><button class="lb-back b-no" id="lbBack">&#8592; Back</button><span>${dk ? lbEsc(V.data.classes[V.deck]) + ' deck at the end of the run' : 'Run details'}</span></div>`;
    if(dk) h += '<div class="vgrid lb-dgrid"></div>';
    else if(V.state === 'loading') h += '<div class="lb-msg"><div class="lb-spin"></div><span>Loading…</span></div>';
    else if(V.state === 'error') h += '<div class="lb-msg"><b>Could not load this run</b><span>Check your connection and try again.</span></div>';
    else h += lbDetailHtml(V.data);
  }
  else if(LB.state === 'offline') h = '<div class="lb-msg"><div class="lb-big">' + LB_TROPHY + '</div><b>Leaderboard not connected yet</b><span>The online ranking is coming soon. Your runs will be listed here once it is live.</span></div>';
  else if(LB.state === 'loading') h = '<div class="lb-msg"><div class="lb-spin"></div><span>' + (LB.msg || 'Loading…') + '</span></div>';
  else if(LB.state === 'error') h = `<div class="lb-msg"><b>Could not load the leaderboard</b><span>${/timeout|no connection|Failed to fetch|NetworkError|Load failed/i.test(LB.err) || (typeof navigator !== 'undefined' && navigator.onLine === false) ? 'You seem to be offline or the server is not answering. Check your connection and try again.' : 'Check your connection and try again.'}</span><button class="mbtn lb-retry" id="lbRetry">Retry</button></div>`;
  else if(LB.state === 'ok' && !(LB.rows || []).length) h = '<div class="lb-msg"><div class="lb-big">' + LB_TROPHY + '</div><b>No runs yet</b><span>Finish a run with this party size to take the first place.</span></div>';
  else if(LB.state === 'ok') h = '<div class="lb-head"><span>Rank</span><span>Team</span><span>Difficulty</span><span>Score</span><span></span></div>' + LB.rows.map(r => { const me = r.run_id && r.run_id === mine;
    return `<div class="lb-row${me ? ' mine' : ''}${r.rank <= 3 ? ' r' + r.rank : ''}" data-id="${r._pending ? '' : lbEsc(r.run_id || '')}" tabindex="0" role="button" aria-label="Show run statistics">
      <span class="lb-rk">${r.rank <= 3 ? lbMedal(r.rank) : '<i>' + r.rank + (r._pending ? '*' : '') + '</i>'}${me ? '<em class="lb-you">you</em>' : ''}</span>
      <span class="lb-who">${ckTeam(r)}${r._pending ? `<em class="lb-pend">${r._queued ? 'pending' : 'not listed yet'}</em>` : ''}</span>
      <span class="lb-df"><i class="dico dico-s">${diffIcon(LB_DIFFS[r.difficulty] ? r.difficulty : 'normal')}</i>${lbEsc((LB_DIFFS[r.difficulty] || LB_DIFFS.normal).name)}<small>${r.won ? 'Victory' : 'Fell in act ' + (r.act || 1)}</small></span>
      <span class="lb-sc">${lbFmt(r.score)}</span><span class="lb-go">&#8250;</span></div>`; }).join('');
  const lvl = !V ? 0 : (V.deck != null && V.data && V.data.stats && V.data.stats.h && V.data.stats.h[V.deck] ? 2 : 1), ol = LB._lvl; LB.sp = LB.sp || [];
  if(ol != null && ol !== lvl) LB.sp[ol] = y0;   // Scroll-Position der verlassenen Ebene merken
  body.innerHTML = h; body.scrollTop = V ? 0 : body.scrollTop;
  if(ol != null && lvl < ol){ const y = LB.sp[lvl] || 0, set = () => { body.scrollTop = y; }; set(); requestAnimationFrame(() => { set(); requestAnimationFrame(set); }); }   // zurueck: wieder an der alten Stelle
  LB._lvl = lvl;
  { const gr = body.querySelector('.lb-dgrid'); if(gr) lbFillDeck(gr, V.data.stats.h[V.deck].d); }
  body.querySelectorAll('.lb-dk').forEach(b => b.onclick = () => { V.deck = +b.dataset.h; lbDraw(); });
  const rt = document.getElementById('lbRetry'); if(rt) rt.onclick = lbLoad;
  const bk = document.getElementById('lbBack'); if(bk) bk.onclick = lbBack;
  body.querySelectorAll('.lb-row[data-id]').forEach(r => { const id = r.dataset.id; if(!id) return; r.onclick = () => lbOpenRun(id); r.onkeydown = ev => { if(ev.key === 'Enter' || ev.key === ' '){ ev.preventDefault(); lbOpenRun(id); } }; });
  const ft = w.querySelector('.lb-foot-t'), p = LB.pending, L = LB.last;
  let f = '';
  if(p && p.needName) f = `<label class="lb-name">Your name<input id="lbName" maxlength="16" placeholder="Your name" autocomplete="off" spellcheck="false"><button class="mbtn" id="lbNameGo">Save</button></label><span class="lb-note">Your last run (${lbFmt(p.run.score)} points) is uploaded as soon as you enter a name.</span>`;
  else if(p && LB_URL) f = `<span class="lb-note">${p.fail ? `Upload failed (${lbEsc(p.fail)}), <a id="lbRetryUp">try again</a>` : 'Uploading your last run…'}</span>`;
  else if(L){ const vr = (LB.rows || []).find(x => x.run_id === L.run_id), rk = vr ? vr.rank : null; f = `<span class="lb-note">Your last run: <b>${lbFmt(L.score)}</b> points${rk ? `, rank ${rk} on the ${L.players === 1 ? '1 Hero' : L.players + ' Heroes'} board` : ''}</span>`; }
  else if(LB.mock) f = '<span class="lb-note">Your last run: <b>9,415</b> points, rank 5</span>';
  ft.innerHTML = f;
  const ng = document.getElementById('lbNameGo'), ni = document.getElementById('lbName');
  if(ng){ ng.onclick = () => { if(lbSetName(ni.value)) lbDraw(); }; ni.addEventListener('keydown', ev => { ev.stopPropagation(); if(ev.key === 'Enter') ng.click(); }); }
  const ru = document.getElementById('lbRetryUp'); if(ru) ru.onclick = () => { if(LB.pending){ LB.pending.fail = ''; lbUploadQueue(); lbDraw(); } };
}
function lbClose(){ const w = document.getElementById('lbWin'); if(w) w.remove(); document.body.classList.remove('lb-open'); removeEventListener('keydown', lbKey, true); LB.req++; LB.vreq++; LB.view = null; LB._lvl = null; LB.sp = []; }
function lbKey(e){ if(e.key === 'Escape'){ e.stopPropagation(); e.preventDefault(); if(LB.view) lbBack(); else lbClose(); } }
/* Ansicht (Heldenzahl + Schwierigkeit): die Schwierigkeits-Knoepfe waren ohne Funktion, LB.diff blieb immer 'normal' -> Hard-Runs nie sichtbar (13.12.) */
function lbSaveView(){ lbSet('abyss-lb-view', LB.tab + ':' + LB.diff); }
function lbPickView(){
  try {
    const m = /^([1-4]):([a-z]*)$/.exec(lbGet('abyss-lb-view')); if(m && (!m[2] || LB_DIFFS[m[2]])){ LB.tab = +m[1]; LB.diff = m[2]; }
    const o = lbOwnRun(); if(o){ LB.tab = o.run.players; if(LB.diff && LB.diff !== o.run.difficulty) LB.diff = ''; return; }   // eigener Run: dessen Heldenzahl, Filter nur behalten, wenn er passt
    if(S.mode === 'guest' && LB.gWant){ LB.tab = LB.gWant.players; if(LB.diff && LB.diff !== S.difficulty) LB.diff = ''; }
  } catch(e){}
}
function lbOpen(opt){   // opt.won: vom Finish-Run-Bildschirm (wartet auf das Senden, springt zum eigenen Run)
  lbClose(); const fin = !!(opt && typeof opt === 'object' && 'won' in opt);
  if(fin){ try {
    if(S.mode === 'guest' && S.rs){ const pt = (S.party || []).filter(id => S.heroes[id]), cls = pt.map(id => { const h = S.heroes[id], sp = h.spec && typeof specOf === 'function' && specOf(h.id, h.spec); return (sp && sp.name) || h.name || id; }), sc = rcScore(opt.won);
      LB.gWant = sc != null ? {players:pt.length, score:sc, k:cls.map(lbNorm).sort().join('|')} : null; LB.gmine = null; if(LB.gWant) LB.tab = pt.length;
      if(LB.gWant && LB.diff && LB.diff !== S.difficulty) LB.diff = ''; }
    else { const o = lbOwnRun(); if(o){ LB.tab = o.run.players; if(LB.diff && LB.diff !== o.run.difficulty) LB.diff = ''; } }
  } catch(e){} }
  else lbPickView();   // Hauptmenue/Run-Statistik: eigener letzter Run, sonst letzte Auswahl, sonst aktuelle Schwierigkeit
  const stage = document.getElementById('stage') || document.body, w = document.createElement('div'); w.id = 'lbWin';
  const dis = Object.entries(LB_DIFFS).filter(([k, d]) => !d.hide).map(([k, d]) => `<button class="lb-df-b b-no${k === LB.diff ? ' on' : ''}" ${d.on ? '' : 'disabled title="Coming soon"'} data-d="${k}"><i class="dico dico-s">${diffIcon(k)}</i>${d.name}</button>`).join('');
  w.innerHTML = `<div class="lb-box"><div class="lb-top"><h1>${LB_TROPHY}<span>Leaderboard</span></h1><div class="lb-prof" hidden title="Your profile name"></div><button class="lb-x b-no" id="lbX" title="Close (Esc)">&times;</button></div>
    <div class="lb-nav"><div class="lb-tabs">${[1, 2, 3, 4].map(n => `<button class="lb-tab b-no" data-p="${n}">${n} ${n > 1 ? 'Heroes' : 'Hero'}</button>`).join('')}</div><div class="lb-diffs">${dis}</div></div>
    <div class="lb-body"></div><div class="lb-foot"><div class="lb-foot-t"></div><button class="lb-close b-no" id="lbClose">Close</button></div></div>`;
  stage.appendChild(w); document.body.classList.add('lb-open');
  w.addEventListener('pointerdown', e => e.stopPropagation()); w.addEventListener('click', e => { if(e.target === w){ if(LB.view) lbBack(); else lbClose(); } });   // Klick daneben: aus Deck/Detail eine Ebene zurück, sonst schließen
  w.querySelector('#lbX').onclick = w.querySelector('#lbClose').onclick = lbClose;
  w.querySelectorAll('.lb-tab').forEach(b => b.onclick = () => { LB.tab = +b.dataset.p; lbSaveView(); lbLoad(fin); });
  w.querySelectorAll('.lb-df-b').forEach(b => b.onclick = () => { if(b.disabled || !LB_DIFFS[b.dataset.d]) return; LB.diff = LB.diff === b.dataset.d ? '' : b.dataset.d; lbSaveView(); lbLoad(fin); });   // Filter: nochmal klicken = alle
  addEventListener('keydown', lbKey, true);
  lbUploadQueue();
  lbLoad(fin);
}
/* Testfunktion fuer Screenshots: Beispieleintraege, NICHT im echten Spiel aktiv */
function lbTestMock(on = true, tab = 1){ LB.mock = !!on; LB.tab = tab; if(on && !LB.last) LB.last = null; }

/* ---------- Einhaengen: Hauptmenue, Run-Statistik, Run-Ende ---------- */
function lbTitleBtn(){ try { const t = document.getElementById('titleScreen'); if(t && !t.querySelector('#tiLb')){ const b = document.createElement('button'); b.id = 'tiLb'; b.className = 'ti-lb b-no'; b.title = 'Leaderboard'; b.innerHTML = LB_TROPHY; b.onclick = ev => { ev.stopPropagation(); lbOpen(); }; t.appendChild(b); } } catch(e){} }
{ const _st = showTitle; showTitle = function(){ const r = _st.apply(this, arguments); lbTitleBtn(); return r; }; }
/* Beim Spielstart ist der Titel schon da, bevor showTitle umhuellt wird -> Knopf auch sofort und bei jedem Neuaufbau des Titels setzen */
lbTitleBtn(); addEventListener('load', lbTitleBtn);
try { let _q = 0; new MutationObserver(() => { if(_q) return; _q = 1; requestAnimationFrame(() => { _q = 0; if(!document.getElementById('tiLb')) lbTitleBtn(); }); }).observe(document.body || document.documentElement, {childList: true, subtree: true}); } catch(e){}
{ const _rs = rsShow; rsShow = function(won){ const r = _rs.apply(this, arguments);
    try { lbRunEnd(won);   // meist schon beim Run-Ende selbst passiert (siehe unten), hier nur Absicherung
      const go = document.getElementById('rsGo'); if(go && !document.getElementById('rsLb')){ const row = document.createElement('div'); row.className = 'lb-rsrow'; go.parentNode.insertBefore(row, go);
        const b = document.createElement('button'); b.id = 'rsLb'; b.className = 'mbtn b-sec rs-lb'; b.innerHTML = LB_TROPHY + '<span>Leaderboard</span>'; b.onclick = ev => { ev.stopPropagation(); lbOpen(); };
        row.appendChild(b); row.appendChild(go);
        if(LB.lastScore != null && S.mode !== 'guest'){ const sc = document.createElement('div'); sc.className = 'lb-rsscore'; sc.innerHTML = `Run score <b>${lbFmt(LB.lastScore)}</b>`; row.parentNode.insertBefore(sc, row); }
        const bx = document.querySelector('#rsScreen .rs-box'); if(bx){ bx.style.transform = ''; const k = Math.min(1, 704 / bx.offsetHeight); if(k < 1) bx.style.transform = `scale(${k.toFixed(3)})`; } } } catch(e){}
    return r; }; }

/* Run-Ende direkt beim Sieg/Niederlage einreihen (nicht erst, wenn die Statistik nach Banner und Abblende erscheint: Fenster zu, Klick auf
   New Run oder Phasenwechsel davor hat den Run frueher verloren). lbRunEnd ist pro Run nur einmal wirksam, aendert keinen Spielzustand. */
{ const _rw = runWon; runWon = function(){ const r = _rw.apply(this, arguments); lbRunEnd(true); return r; }; }
{ const _df = defeat; defeat = function(){ const r = _df.apply(this, arguments); if(S.phase === 'lost') lbRunEnd(false); return r; }; }
/* Retry: beim Spielstart (alte Runs aus der Warteschlange), wenn wieder online */
lbQLoad();
if(LB.queue.length) lbLog('queue at start: ' + LB.queue.length + ' run(s) waiting');
setTimeout(lbUploadQueue, 2500);
addEventListener('online', () => lbUploadQueue());
