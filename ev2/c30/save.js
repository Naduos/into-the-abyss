/* ===== Run speichern & fortsetzen (01.12.) =====
   Speichert das Aktions-Log des laufenden Runs (ab der Start-Aktion) in localStorage. Fortsetzen spielt das Log im
   Schnelldurchlauf (FASTFWD) nach – derselbe Weg wie beim Koop-Nachjoinen – und prüft danach den Prüfwert. */
const C3_SAVE_KEY = 'abyssRunSave';
const C3SV = {resuming:false, done:0, total:0, timer:0, over:false, lastYield:0};
const C3_SAVE_BAK = 'abyssRunSave.bak', C3_OLDMSG = "This run was saved with an older version and can't be continued.";
function c3SaveRead(){
  let raw = null;
  try { raw = localStorage.getItem(C3_SAVE_KEY); if(!raw) return null; const s = JSON.parse(raw); if(s && s.v === 1 && s.acts && s.acts.length) return s; throw new Error('invalid save'); }
  catch(e){ if(raw) c3SaveBackup('unreadable save (' + String(e.message).slice(0, 40) + ')'); C3SV.note = 'This saved run is damaged and can\'t be continued.'; return null; }
}
/* Spielstand nie still löschen: bei Fehlern in die Sicherung (abyssRunSave.bak, nur 1, neuester gewinnt) verschieben */
function c3SaveBackup(reason){
  try { const raw = localStorage.getItem(C3_SAVE_KEY); if(raw){ localStorage.setItem(C3_SAVE_BAK, raw); localStorage.removeItem(C3_SAVE_KEY); } alog('save moved to backup: ' + reason); }
  catch(e){ alog('save backup failed: ' + reason); }
}
function c3SaveDrop(reason){ try { if(localStorage.getItem(C3_SAVE_KEY)) alog('save deleted: ' + (reason || 'run ended')); localStorage.removeItem(C3_SAVE_KEY); } catch(e){} }
/* Build-Nummer des Spielstands gegen die laufende Version prüfen (ohne Build-Angabe, z. B. Dev: kein Sperren) */
function c3SaveCompat(sv){ const b = typeof aBuild === 'function' ? aBuild() : 0; return !(sv && sv.build && b && sv.build !== b); }
function c3SaveNow(){
  try {
    clearTimeout(C3SV.timer); C3SV.timer = 0;
    if(C3SV.resuming || FASTFWD || PREVIEW || C3SV.over || !S.runActive || S.mode === 'guest' || !NET.runStart || S.phase === 'lost') return;
    if(qRunning || Q.length){ C3SV.timer = setTimeout(c3SaveNow, 400); return; }
    const acts = []; for(let q = NET.runStart; q <= NET.seq; q++) if(NET.log[q]) acts.push(NET.log[q]);
    if(!acts.length || acts[0].t !== 'start') return;
    const party = (S.party || []).filter(id => S.heroes[id]);
    const sv = {v:1, build:(window.GAME_VER && window.GAME_VER.build) || 0, label:(window.GAME_VER && window.GAME_VER.label) || 'dev', at:Date.now(),
      room:S.room || 0, biome:S.biome || null, coop:acts[0].mode === 'coop' || Object.values(S.roles || {}).some(r => r !== 'host'),
      heroes:party.map(id => ({id, name:(typeof heroLabel === 'function' ? heroLabel(id) : id)})), hash:stateHash(), n:acts.length, acts};
    const key = JSON.stringify(acts[0]);
    if(C3SV.curKey !== key){                                          // erster Speicherstand dieses Runs: einen fremden alten sichern
      const old = localStorage.getItem(C3_SAVE_KEY);
      if(old){ let same = false; try { same = JSON.stringify(JSON.parse(old).acts[0]) === key; } catch(e){} if(!same) c3SaveBackup('replaced by a new run'); }
      C3SV.curKey = key; alog('save write: first save of this run');
    } else if(C3SV.lastRoom !== sv.room){ alog('save write: room ' + sv.room + ', ' + acts.length + ' actions'); }
    C3SV.lastRoom = sv.room;
    sv.owners = c3Owners();
    /* 05.12.: Prüfpunkte [Aktionen, Prüfwert, Raum] – beim Fortsetzen wird jeder Prüfpunkt verglichen; scheitert das Nachspielen,
       geht es ab dem letzten passenden Prüfpunkt weiter statt den ganzen Run zu verlieren */
    if(C3SV.cpKey !== key){ C3SV.cpKey = key; C3SV.cp = []; }
    const cp = C3SV.cp || (C3SV.cp = []), lc = cp[cp.length - 1];
    if(!lc || lc[0] !== sv.n){ cp.push([sv.n, sv.hash, sv.room]); if(cp.length > 3000) C3SV.cp = cp.filter((x, i) => i % 2 || i > cp.length - 200); }
    sv.cp = C3SV.cp;
    localStorage.setItem(C3_SAVE_KEY, JSON.stringify(sv));
  } catch(e){ console.warn('Speichern fehlgeschlagen', e); }
}
function c3SaveSoon(){ if(C3SV.resuming || FASTFWD) return; clearTimeout(C3SV.timer); C3SV.timer = setTimeout(c3SaveNow, 700); }
addEventListener('beforeunload', () => c3SaveNow());
addEventListener('visibilitychange', () => { if(document.hidden) c3SaveNow(); });
/* nach jeder ausgeführten Aktion speichern (verzögert); beim Fortsetzen: Fortschritt zählen und dem Browser Luft lassen */
{ const _ex = execute; execute = async function(a){
    if(C3SV.resuming){
      if(performance.now() - C3SV.lastYield > 24){ await new Promise(r => setTimeout(r, 0)); C3SV.lastYield = performance.now(); }
      let r;
      try { r = await _ex.apply(this, arguments); }
      catch(err){ if(C3SV.chk && !C3SV.chk.err) C3SV.chk.err = {i:C3SV.done + 1, t:a && a.t, m:String(err && err.message || err).slice(0, 120)}; throw err; }
      finally { C3SV.done++; c3LoadProgress(); }
      const K = C3SV.chk;
      if(K && K.map && K.map.has(C3SV.done)){ const cp = K.map.get(C3SV.done);
        if(stateHash() === cp[1]){ if(!K.bad) K.good = cp; }
        else if(!K.bad) K.bad = {i:C3SV.done, t:a && a.t, room:S.room || 0}; }
      return r;
    }
    if(a && a.t === 'start'){ C3SV.over = false; NET.owners = {}; alog(`run start, ${(a.party || []).length} heroes, ${a.mode || 'solo'}`); }
    const r = await _ex.apply(this, arguments);
    if(a && a.t === 'tolobby'){ C3SV.over = true; c3SaveDrop('restart / new run'); alog('run end: back to lobby'); }
    else c3SaveSoon();
    return r; }; }
/* Run vorbei → Spielstand weg */
{ const _df = defeat; defeat = function(){ if(!PREVIEW && !C3SV.resuming){ C3SV.over = true; alog('run end: defeat, room ' + (S.room || 0)); c3SaveDrop('defeat'); } return _df.apply(this, arguments); }; }
{ const _rw = runWon; runWon = function(){ if(!C3SV.resuming){ C3SV.over = true; alog('run end: won / ended'); c3SaveDrop('run won or ended'); } return _rw.apply(this, arguments); }; }
/* Während des Fortsetzens schickt die Oberfläche nichts ab (Auto-Weiter, Lagerfeuer usw.) */
{ const _dp = dispatch; dispatch = function(a){ if(C3SV.resuming) return; return _dp.apply(this, arguments); }; }

/* ---------- Ladebildschirm ---------- */
const C3_LOAD_TIPS = ['Gems that do nothing on a card cannot be socketed – check the reason under the card.', 'Bosses with chains cannot be pushed past a chain by a single card.',
  'Retain keeps a card in your hand – you still draw your full hand.', 'Splash hits the target fully and its neighbours for half.', 'Every buff stacks when you play it again.',
  'Taunt only works from the front row.', 'Burn and Poison ignore Block.', 'The Raven Spirit draws you a card once per round.', 'At 100 Corruption some Acolyte cards change completely.'];
function c3LoadBg(){
  const R = (a, b) => a + Math.random() * (b - a);
  let stars = ''; for(let i = 0; i < 70; i++) stars += `<circle cx="${R(0, 1280).toFixed(0)}" cy="${R(0, 260).toFixed(0)}" r="${R(.4, 1.5).toFixed(1)}" fill="#cfc4ff" opacity="${R(.15, .7).toFixed(2)}"><animate attributeName="opacity" values="${R(.1, .3).toFixed(2)};${R(.5, .9).toFixed(2)};${R(.1, .3).toFixed(2)}" dur="${R(2.5, 6).toFixed(1)}s" begin="-${R(0, 6).toFixed(1)}s" repeatCount="indefinite"/></circle>`;
  let steps = ''; for(let i = 8; i >= 0; i--){ const y = 668 - i * 27, w = 560 - i * 52, h = 22 - i * 1.2, op = (1 - i * .07).toFixed(2), lit = (.15 + i * .07).toFixed(2);
    steps += `<path d="M${640 - w / 2} ${y} L${640 + w / 2} ${y} L${640 + w / 2 + 10} ${y + h} L${640 - w / 2 - 10} ${y + h} Z" fill="url(#lsStep)" stroke="#0b0812" stroke-width="2" opacity="${op}"/><path d="M${640 - w / 2 + 4} ${y + 1.5} L${640 + w / 2 - 4} ${y + 1.5}" stroke="#7affd6" stroke-width="1.4" opacity="${lit}"/>`; }
  let embers = ''; for(let i = 0; i < 26; i++){ const x = R(360, 920), d = R(6, 13); embers += `<circle cx="${x.toFixed(0)}" cy="720" r="${R(1, 2.6).toFixed(1)}" fill="${Math.random() < .5 ? '#b47cff' : '#5affc8'}" opacity="0"><animate attributeName="cy" values="700;${R(260, 420).toFixed(0)}" dur="${d.toFixed(1)}s" begin="-${R(0, d).toFixed(1)}s" repeatCount="indefinite"/><animate attributeName="cx" values="${x.toFixed(0)};${(x + R(-50, 50)).toFixed(0)};${(x + R(-60, 60)).toFixed(0)}" dur="${d.toFixed(1)}s" begin="-${R(0, d).toFixed(1)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;0" dur="${d.toFixed(1)}s" begin="-${R(0, d).toFixed(1)}s" repeatCount="indefinite"/></circle>`; }
  const pillar = (x, flip) => `<g transform="translate(${x} 0)${flip ? ' scale(-1 1)' : ''}">
      <path d="M-46 720 L-40 170 L40 170 L46 720 Z" fill="url(#lsPil)"/><path d="M-40 170 L40 170 L52 150 L-52 150 Z" fill="#2a2338"/><path d="M-30 200 L-30 700 M0 190 L0 710 M30 200 L30 700" stroke="#0c0913" stroke-width="3" opacity=".6"/>
      <path d="M-18 320 l8 -14 l10 9 l9 -12" stroke="#5affc8" stroke-width="2" fill="none" opacity=".35"><animate attributeName="opacity" values=".15;.55;.15" dur="4s" repeatCount="indefinite"/></path>
      <path d="M-36 128 Q0 150 36 128 L28 150 L-28 150 Z" fill="#3b2f4f" stroke="#120d1a" stroke-width="2"/>
      <g class="ls-fire"><path d="M-20 130 Q-14 96 0 70 Q14 96 20 130 Z" fill="#7a3cff" opacity=".55"/><path d="M-12 130 Q-6 104 0 86 Q8 104 12 130 Z" fill="#c9a6ff"/><path d="M-6 130 Q-2 114 0 104 Q4 114 6 130 Z" fill="#fff"/></g>
      <ellipse cx="0" cy="110" rx="90" ry="70" fill="url(#lsGlowV)" opacity=".55"><animate attributeName="opacity" values=".4;.65;.45;.6;.4" dur="1.7s" repeatCount="indefinite"/></ellipse>
      <path d="M44 0 L44 120" stroke="#3b3448" stroke-width="3" stroke-dasharray="7 4"/></g>`;
  return `<svg class="ls-bg" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice">
    <defs>
      <radialGradient id="lsSky" cx=".5" cy=".75" r=".8"><stop offset="0" stop-color="#2a1048"/><stop offset=".45" stop-color="#120822"/><stop offset="1" stop-color="#05030a"/></radialGradient>
      <radialGradient id="lsPit" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#d8ffef"/><stop offset=".12" stop-color="#5affc8"/><stop offset=".4" stop-color="#5b23b8"/><stop offset=".75" stop-color="#1a0b30"/><stop offset="1" stop-color="#05030a" stop-opacity="0"/></radialGradient>
      <radialGradient id="lsGlowV" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#b47cff"/><stop offset="1" stop-color="#b47cff" stop-opacity="0"/></radialGradient>
      <linearGradient id="lsStep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3f60"/><stop offset="1" stop-color="#1b1526"/></linearGradient>
      <linearGradient id="lsPil" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#14101d"/><stop offset=".45" stop-color="#352c47"/><stop offset="1" stop-color="#0d0a14"/></linearGradient>
      <linearGradient id="lsFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05030a" stop-opacity="0"/><stop offset=".55" stop-color="#05030a" stop-opacity=".55"/><stop offset="1" stop-color="#05030a" stop-opacity=".85"/></linearGradient>
      <radialGradient id="lsVig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></radialGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#lsSky)"/>${stars}
    <path d="M0 330 L120 280 L210 310 L330 250 L420 300 L520 270 L640 310 L760 265 L880 305 L980 260 L1090 300 L1180 270 L1280 300 L1280 720 L0 720 Z" fill="#0b0714"/>
    <ellipse cx="640" cy="420" rx="420" ry="150" fill="url(#lsGlowV)" opacity=".35"/>
    <ellipse cx="640" cy="420" rx="360" ry="112" fill="url(#lsPit)"/>
    <ellipse class="ls-ring r1" cx="640" cy="420" rx="300" ry="92" fill="none" stroke="#9b5cff" stroke-width="2.4" stroke-dasharray="26 18" opacity=".5"/>
    <ellipse class="ls-ring r2" cx="640" cy="420" rx="228" ry="70" fill="none" stroke="#5affc8" stroke-width="2" stroke-dasharray="14 20" opacity=".45"/>
    <ellipse class="ls-ring r3" cx="640" cy="420" rx="150" ry="46" fill="none" stroke="#c9a6ff" stroke-width="1.6" stroke-dasharray="8 14" opacity=".5"/>
    <g class="ls-eye"><ellipse cx="640" cy="420" rx="46" ry="16" fill="#05030a" opacity=".9"/><ellipse cx="640" cy="420" rx="10" ry="14" fill="#d8ff5a"/><ellipse class="ls-pupil" cx="640" cy="420" rx="3.2" ry="12" fill="#05030a"/></g>
    ${steps}${pillar(250)}${pillar(1030, true)}
    <g opacity=".5"><path d="M330 0 Q345 90 330 180" stroke="#2c2638" stroke-width="5" fill="none" stroke-dasharray="9 5"/><path d="M950 0 Q935 110 952 210" stroke="#2c2638" stroke-width="5" fill="none" stroke-dasharray="9 5"/></g>
    ${embers}
    <rect y="540" width="1280" height="180" fill="url(#lsFloor)"/>
    <rect width="1280" height="720" fill="url(#lsVig)"/>
  </svg>`;
}
const C3_WALKER = `<svg viewBox="0 0 60 64" class="ls-walker" width="64" height="68" overflow="visible">
  <ellipse cx="30" cy="61" rx="14" ry="3" fill="#000" opacity=".45"/>
  <g class="ls-bob">
    <g class="ls-legB"><path d="M27 44 L25 58" stroke="#1a1424" stroke-width="5" stroke-linecap="round"/></g>
    <g class="ls-legF"><path d="M32 44 L34 58" stroke="#241c31" stroke-width="5" stroke-linecap="round"/></g>
    <path d="M18 46 Q20 26 30 20 Q40 26 42 46 Q30 50 18 46 Z" fill="#2c2340" stroke="#0b0812" stroke-width="2"/>
    <path d="M22 44 Q24 30 30 26" stroke="#4b3d66" stroke-width="2" fill="none"/>
    <path d="M21 22 Q30 6 39 22 Q35 27 30 27 Q25 27 21 22 Z" fill="#33284a" stroke="#0b0812" stroke-width="2"/>
    <ellipse cx="32" cy="22" rx="5" ry="3.4" fill="#0a0710"/><circle cx="34" cy="22" r="1.1" fill="#5affc8"/>
    <g class="ls-lant"><path d="M41 30 L47 36" stroke="#241c31" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M48 35 L48 39" stroke="#6b5a40" stroke-width="1.4"/>
      <rect x="44.5" y="39" width="7" height="9" rx="2" fill="#ffe7a8" stroke="#6b5a40" stroke-width="1.5"/>
      <circle cx="48" cy="43.5" r="13" fill="url(#lsLant)"/></g>
  </g>
  <defs><radialGradient id="lsLant"><stop offset="0" stop-color="#ffe7a8" stop-opacity=".75"/><stop offset="1" stop-color="#ffb84a" stop-opacity="0"/></radialGradient></defs>
</svg>`;
const C3_PORTAL = `<svg viewBox="0 0 60 80" class="ls-portal"><ellipse cx="30" cy="40" rx="18" ry="30" fill="#14072a" stroke="#b47cff" stroke-width="3"/>
  <ellipse cx="30" cy="40" rx="12" ry="22" fill="none" stroke="#5affc8" stroke-width="2" stroke-dasharray="6 6" class="ls-prt-r"/><ellipse cx="30" cy="40" rx="6" ry="12" fill="#5affc8" opacity=".5" class="ls-prt-c"/></svg>`;
function c3LoadShow(sv){
  let el = document.getElementById('c3Load'); if(el) el.remove();
  el = document.createElement('div'); el.id = 'c3Load';
  const tip = C3_LOAD_TIPS[Math.floor(Math.random() * C3_LOAD_TIPS.length)];
  el.innerHTML = `${c3LoadBg()}
    <div class="ls-mid"><div class="ls-title">Into the Abyss</div><div class="ls-sub">Returning to room ${sv.room || 1}: ${(sv.heroes || []).map(h => h.name).join(', ')}</div></div>
    <div class="ls-bot">
      <div class="ls-track"><div class="ls-walk" id="lsWalk">${C3_WALKER}<i class="ls-dust"></i><i class="ls-dust d2"></i></div>${C3_PORTAL}</div>
      <div class="ls-bar"><div class="ls-fill" id="lsFill"></div><div class="ls-runes">${'ᚱᛟᚨᛞ ᛏᛟ ᚦᛖ ᚨᛒᚤᛊᛊ'.split('').map(c => `<span>${c}</span>`).join('')}</div></div>
      <div class="ls-txt"><span id="lsTxt">Descending…</span><span id="lsPct">0%</span></div>
      <div class="ls-tip">${tip}</div></div>`;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('on'));
  return el;
}
function c3LoadProgress(force){
  const el = document.getElementById('c3Load'); if(!el) return;
  const now = performance.now(); if(!force && now - (C3SV.lastPaint || 0) < 60) return; C3SV.lastPaint = now;
  const p = C3SV.total ? Math.min(1, C3SV.done / C3SV.total) : 0, shown = Math.min(p, C3SV.timeCap == null ? 1 : C3SV.timeCap);
  const f = el.querySelector('#lsFill'), w = el.querySelector('#lsWalk'), t = el.querySelector('#lsPct');
  if(f) f.style.width = (shown * 100).toFixed(1) + '%';
  if(w) w.style.left = `calc(${(shown * 100).toFixed(1)}% * .92)`;
  if(t) t.textContent = Math.round(shown * 100) + '%';
}
async function c3LoadHide(){
  const el = document.getElementById('c3Load'); if(!el) return;
  el.classList.add('enter'); await new Promise(r => setTimeout(r, 650));
  el.classList.remove('on'); await new Promise(r => setTimeout(r, 450)); el.remove();
}
/* ---------- Fortsetzen ---------- */
async function c3ResumeRun(){
  const sv = c3SaveRead(); if(!sv) return showTitle(C3SV.note || '');
  if(!c3SaveCompat(sv)){ alog(`continue refused: save build ${sv.build}, game build ${aBuild()}`); return showTitle(C3_OLDMSG); }
  alog(`continue start: room ${sv.room}, ${sv.n} actions, save version ${sv.label || '?'}`);
  c3LoadShow(sv); try { AUDIO.music('title'); } catch(e){}
  await new Promise(r => setTimeout(r, 350));
  if(NET.g || S.mode !== 'solo'){ try { await leaveNet(); } catch(e){} }
  S.mode = 'solo'; S.waiting = false; NET.isHost = !!sv.coop;   // Koop-Run: beim Nachspielen wie damals als Host
  NET.seq = 0; NET.log = []; NET.runStart = 0;
  C3SV.resuming = true; C3SV.done = 0; C3SV.total = sv.acts.length; C3SV.over = false; C3SV.lastYield = performance.now();
  C3SV.chk = {map:new Map((sv.cp || []).filter(x => x[0] <= sv.acts.length).map(x => [x[0], x])), good:null, bad:null, err:null};
  const t0 = performance.now(), MIN = 2600; C3SV.timeCap = 0;
  const capTick = setInterval(() => { C3SV.timeCap = Math.min(1, (performance.now() - t0) / MIN); c3LoadProgress(true); }, 50);
  let ok = true; const stg = document.getElementById('stage'); if(stg) stg.style.display = 'none';   // keine Layout-Arbeit während des Nachspielens
  FASTFWD = true;
  try {
    for(const a of sv.acts){ logAct(a); Q.push(a); }
    if(!qRunning) runQueue();
    for(let n = 0; (qRunning || Q.length) && n < 24000; n++) await new Promise(r => setTimeout(r, 25));
  } catch(e){ console.error('Fortsetzen fehlgeschlagen', e); ok = false; }
  finally { FASTFWD = false; if(stg) stg.style.display = ''; }
  while(performance.now() - t0 < MIN) await new Promise(r => setTimeout(r, 40));
  clearInterval(capTick); C3SV.timeCap = 1; C3SV.done = C3SV.total; c3LoadProgress(true);
  C3SV.resuming = false;
  const why = !ok ? 'error while replaying' : !S.runActive ? 'run not active after replay' : stateHash() !== sv.hash ? 'state differs after replay' : '';
  if(why){
    const K = C3SV.chk || {}, A = i => { const a = sv.acts[i - 1]; return a ? `${i} (${a.t}${a.h ? ' ' + a.h : ''})` : String(i); };
    alog(`continue failed: ${why}` + (K.err ? `, action ${A(K.err.i)} threw: ${K.err.m}` : '') + (K.bad ? `, first wrong checkpoint after action ${A(K.bad.i)}, room ${K.bad.room}` : '')
      + (K.good ? `, last good checkpoint: action ${K.good[0]}, room ${K.good[2]}` : ', no good checkpoint'));
    if(K.good){ const lo = K.good[0], hi = K.bad ? K.bad.i : sv.acts.length;    // Abschnitt mit dem Fehler
      alog(`replay: suspect actions ${lo + 1}..${hi}: ${sv.acts.slice(lo, Math.min(hi, lo + 12)).map(a => a.t).join(', ')}`); }
    /* Rückfall: bis zum letzten passenden Prüfpunkt nachspielen (einmal), der vollständige Stand bleibt in der Sicherung */
    if(K.good && !sv.fallback && K.good[0] >= 2 && K.good[0] < sv.acts.length){
      const g = K.good, sv2 = {...sv, fallback:{from:sv.acts.length, at:g[0], why}, acts:sv.acts.slice(0, g[0]), n:g[0], hash:g[1], room:g[2], cp:(sv.cp || []).filter(x => x[0] <= g[0])};
      C3SV.resuming = false; NET.isHost = false;
      resetRunState(); const ps0 = $('#playerSide'); if(ps0) ps0.innerHTML = ''; S.runActive = false;
      c3SaveBackup('replay failed (' + why + '), falling back to action ' + g[0]);
      try { localStorage.setItem(C3_SAVE_KEY, JSON.stringify(sv2)); alog(`continue: falling back to the last good checkpoint (action ${g[0]} of ${sv.acts.length}, room ${g[2]})`); }
      catch(e){ alog('continue: fallback save failed'); }
      await c3LoadHide();
      return c3ResumeRun();
    }
    ok = false; console.warn('Spielstand weicht ab', stateStr());
  }
  if(!ok){
    NET.isHost = false;
    resetRunState(); const ps = $('#playerSide'); if(ps) ps.innerHTML = ''; S.runActive = false; c3SaveBackup('replay error: ' + why);
    await c3LoadHide();
    showTitle(c3SaveCompat(sv) ? "This run couldn't be continued." : C3_OLDMSG);
    return;
  }
  NET.isHost = false; NET.owners = sv.owners || {}; C3SV.curKey = JSON.stringify(sv.acts[0]);
  alog('continue ok: room ' + sv.room);
  S.mode = 'solo'; C3SV.cp = (sv.cp || []).slice(); C3SV.cpKey = C3SV.curKey;
  { const back = {}; for(const id in S.roles || {}) if(S.roles[id] !== 'host') back[id] = 'host';   // Koop-Spielstand: erst alle Helden selbst, Freunde über Menü → Players einladen
    if(Object.keys(back).length) dispatch({t:'assign', roles:back}); }       // 05.12.: als Aktion (im Log), nicht still – sonst stimmen Abstimmungen beim nächsten Nachspielen nicht
  if(sv.fallback) setTimeout(() => toast(`Your run was restored to room ${sv.room || 1}. The last moves could not be replayed and were skipped.`), 1200);
  refreshUI(); try { postFlow(); } catch(e){}
  await c3LoadHide();
  refreshUI(); c3SaveNow();
  if(sv.coop) toast('Run continued. Invite your friends via Menu → Players.');
}
/* ---------- Hauptmenü: Continue ---------- */
function c3SaveInfo(sv){
  const d = new Date(sv.at), pad = n => String(n).padStart(2, '0');
  return `Room ${sv.room || 1} (${(sv.heroes || []).map(h => h.name).join(', ')}), ${pad(d.getDate())}.${pad(d.getMonth() + 1)}. ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
{ const _st = showTitle; showTitle = function(){
    const r = _st.apply(this, arguments);
    c3TitleCont();
    try { if($('#tiCont')) document.querySelectorAll('#title p.err, #titleScreen p.err').forEach(x => { if(x.textContent === C3_OLDMSG) x.remove(); }); } catch(e){}   // roter Hinweis entfällt, der Button sagt es
    return r; }; }
function c3TitleCont(){
    try {
      const sv = c3SaveRead(), main = $('#tiMain'), play = $('#tiPlay');
      if(!sv && C3SV.note && main && !$('#tiNote')){ const p = document.createElement('p'); p.className = 'err'; p.id = 'tiNote'; p.textContent = C3SV.note; main.parentNode.insertBefore(p, main); C3SV.note = ''; }
      if(sv && main && play && !$('#tiCont')){
        const ok = c3SaveCompat(sv);
        const b = document.createElement('button'); b.className = 'ti-btn ti-play ti-cont'; b.id = 'tiCont';
        b.innerHTML = ok ? `Continue<small>${c3SaveInfo(sv)}</small>` : 'Continue<small class="ti-old">Saved with an older version</small>';   // alte Version: dezenter Hinweis im Button statt roter Zeile
        main.insertBefore(b, play); play.classList.remove('ti-play'); play.classList.add('ti-sec'); play.textContent = 'New Run';
        if(ok) b.onclick = () => c3ResumeRun(); else { b.disabled = true; b.style.opacity = '.7'; b.style.cursor = 'not-allowed'; }
        const guard = (id) => { const x = $(id); if(!x) return; const fn = x.onclick; x.onclick = ev => {
            const cur = c3SaveRead();
            if(!cur || !c3SaveCompat(cur)) return fn && fn.call(x, ev);       // nichts Fortsetzbares: keine Rückfrage (alter Stand wird gesichert)
            c3Confirm('Start a new run?', 'Your saved run will be lost.', 'New Run', () => fn && fn.call(x, ev)); }; };
        guard('#tiSolo'); guard('#tiHost');
      }
    } catch(e){ console.warn(e); }
}
c3TitleCont(); addEventListener('DOMContentLoaded', () => setTimeout(c3TitleCont, 0));
function c3Confirm(title, text, yes, cb){
  const o = document.createElement('div'); o.className = 'c3conf';
  o.innerHTML = `<div class="c3conf-box"><h2>${title}</h2><p>${text}</p><div class="mrow"><button class="mbtn b-sec" data-k="no">Back</button><button class="mbtn b-pri" data-k="yes">${yes}</button></div></div>`;
  o.onclick = ev => { const k = ev.target.dataset && ev.target.dataset.k; if(ev.target === o || k === 'no') o.remove(); if(k === 'yes'){ o.remove(); cb(); } };
  document.body.appendChild(o);
}
/* Neuer Run über „Restart“: alter Spielstand gilt nicht mehr */
{ const _bs = backToSelection; backToSelection = function(){ C3SV.over = true; c3SaveDrop('restart'); return _bs.apply(this, arguments); }; }
/* Beim Nachspielen keine Oberfläche aufbauen (reine Anzeige; am Ende wird einmal alles neu gezeichnet) */
{ const _ru = refreshUI; refreshUI = function(){ if(C3SV.resuming) return; return _ru.apply(this, arguments); }; }
{ const _rh = renderHand; renderHand = function(){ if(C3SV.resuming) return; return _rh.apply(this, arguments); }; }

/* Wer hat welche Helden (für die Rückkehr im Koop und nach „Continue“): stabile Spieler-ID → Platz + Helden */
function c3Owners(){
  const o = Object.assign({}, NET.owners || {});
  for(const k in NET.guests || {}){ const g = NET.guests[k]; if(!g || !g.me) continue;
    o[g.me] = {slot:g.slot, name:g.name, heroes:(S.party || []).filter(id => S.roles && S.roles[id] === g.slot)}; }
  return o;
}

/* 03.12.: dezenter Hinweis für Spielstände älterer Versionen (im Continue-Button) */
(function(){ try { const st = document.createElement('style'); st.textContent = '#tiCont:disabled{opacity:.72 !important}.ti-cont small.ti-old{color:#3d2f47 !important;opacity:1 !important;font-style:italic;font-size:12.5px !important;letter-spacing:.02em}'; document.head.appendChild(st); } catch(e){} })();

/* ===== Schnappschuss des ganzen Spielzustands (05.12.) =====
   Der Spielzustand steckt in S (+ Zufallszahl _seed, ID-Zähler uid, wenige Modul-Zustände in C3_SNAP_EXTRA).
   c3SnapTake() serialisiert ihn als Objekt-Graph: gleiche Objekte bleiben gleich (Hand-Karte === Deck-Karte, Ziel === Gegner),
   DOM-Elemente fallen weg (werden beim Wiederherstellen neu gebaut), Funktionen und unveränderliche Tabellen-Einträge
   (CARDS, STATUS, Gegner-Vorlagen …) werden als Verweis gespeichert. c3SnapApply() stellt den Stand in jeder Phase
   (auch mitten im Kampf) wieder her und baut die Anzeige neu auf.
   Verwendung: Spielstand (letzter Raum-Schnappschuss + Aktionen danach), Rückkehr eines Gasts, Neu-Synchronisieren nach Desync. */
const C3_SNAP_TABLES = ['CARDS','HEROES','SPECS','STATUS','GEM_TYPES','ENEMY_CLASSES','ENEMY_ROLES','BIOME_ENEMIES','BIOME_ELITES','BIOME_BOSSES','ELITES','BOSSES','BOSS',
  'MINIONS','NORMALS','SERVANTS','EVENT_TYPES','BIOME_EVENTS','BIOMES','AFFIXES','RUNE_TYPES','ROOM_TYPES','RARITY','GOLEM_STATS','SONGS','M2_SPIRITS','SHIFT_FORMS',
  'IMPRINTS','SOUL_CARDS','SPEC_GEMS','ATK_DEFS','KHEPRI_BOSS','SHIFTER_BOSS','AEGIS_BOSS','EV_CRYSTAL_GIANT','EV_DEMON','EV_SPIRIT_BEAR','RA_POWERS','SUPPORTS','SVG'];
/* Zustand außerhalb von S, der das Spiel beeinflusst: [Name, lesen, schreiben] */
const C3_SNAP_EXTRA = [
  ['seed', () => _seed, v => { _seed = v; }],
  ['uid', () => uid, v => { uid = v; }],
];
let C3_SREG = null;
function c3SnapReg(){
  if(C3_SREG) return C3_SREG;
  const obj = new Map(), fn = new Map(), G = n => { try { return (0, eval)(n); } catch(e){ return undefined; } };
  for(const k of Object.getOwnPropertyNames(window)){ let v; try { v = window[k]; } catch(e){ continue; } if(typeof v === 'function' && !fn.has(v)) fn.set(v, 'w:' + k); }
  const walk = (v, p, d) => {
    if(!v || d > 5) return;
    if(typeof v === 'function'){ if(!fn.has(v)) fn.set(v, p); return; }
    if(typeof v !== 'object' || (typeof Node !== 'undefined' && v instanceof Node) || obj.has(v)) return;
    obj.set(v, p); for(const k of Object.keys(v)) walk(v[k], p + '\u0001' + k, d + 1); };
  for(const n of C3_SNAP_TABLES){ const v = G(n); if(v && typeof v === 'object') walk(v, n, 0); }
  C3_SREG = {obj, fn}; return C3_SREG;
}
function c3SnapPath(p){
  if(p.startsWith('w:')) return window[p.slice(2)];
  const parts = p.split('\u0001'); let v = (0, eval)(parts[0]);
  for(let i = 1; i < parts.length && v != null; i++) v = v[parts[i]];
  return v;
}
function c3SnapEnc(root){
  const R = c3SnapReg(), ids = new Map(), miss = new Set(); let n = 0;
  const enc = (v, p) => {
    if(v === undefined) return {$u:1};
    if(typeof v === 'number') return Number.isFinite(v) ? v : {$n:String(v)};
    if(typeof v === 'function'){ const q = R.fn.get(v); if(q) return {$f:q}; miss.add('fn ' + p); return null; }
    if(v === null || typeof v !== 'object') return v;
    if(typeof Node !== 'undefined' && v instanceof Node) return null;
    if(ids.has(v)) return {$r:ids.get(v)};
    const sp = R.obj.get(v); if(sp) return {$k:sp};
    const id = ++n; ids.set(v, id);
    if(Array.isArray(v)){ const a = new Array(v.length); for(let i = 0; i < v.length; i++) a[i] = enc(v[i], p); return {$i:id, $a:a}; }
    if(v instanceof Map) return {$i:id, $m:[...v].map(([k, x]) => [enc(k, p), enc(x, p + '.' + k)])};
    if(v instanceof Set) return {$i:id, $s:[...v].map(x => enc(x, p))};
    const pr = Object.getPrototypeOf(v);
    if(pr !== Object.prototype && pr !== null){ miss.add('class ' + ((v.constructor && v.constructor.name) || '?') + ' ' + p); return null; }
    const o = {}; for(const k of Object.keys(v)) if(!C3_SNAP_UI.has(k)) o[k] = enc(v[k], p + '.' + k); return {$i:id, $o:o};
  };
  return {data:enc(root, 'S'), miss:[...miss]};
}
function c3SnapDec(x){
  const ids = new Map();
  const dec = v => {
    if(v === null || typeof v !== 'object') return v;
    if(v.$u) return undefined;
    if('$n' in v) return Number(v.$n);
    if('$f' in v) return c3SnapPath(v.$f);
    if('$k' in v) return c3SnapPath(v.$k);
    if('$r' in v) return ids.get(v.$r);
    if(v.$a){ const a = []; ids.set(v.$i, a); for(let i = 0; i < v.$a.length; i++){ const d = dec(v.$a[i]); if(d !== undefined || (v.$a[i] && v.$a[i].$u)) a[i] = d; } return a; }
    if(v.$m){ const m = new Map(); ids.set(v.$i, m); for(const [k, y] of v.$m) m.set(dec(k), dec(y)); return m; }
    if(v.$s){ const s = new Set(); ids.set(v.$i, s); for(const y of v.$s) s.add(dec(y)); return s; }
    const o = {}; ids.set(v.$i, o); for(const k in v.$o) o[k] = dec(v.$o[k]); return o;
  };
  return dec(x);
}
const C3_SNAP_SKIP = new Set(['runId', 'paused', 'waiting']);
/* reine Anzeige-Felder (Animationen, Schwebetexte, DOM) – gehören nicht zum Spielzustand */
const C3_SNAP_UI = new Set(['el', '_gxCard', '_atkN', '_gxHitsTotal', '_gxAtkType', '_lastTgt', '_dq', '_atkLast', '_atkCard', '_sgGest', '_atkGap', '_idleLast', '_lastFloat', '_txtF', '_incHits', '_incRaw', 'readySent', '_rsAt']);   // readySent: nur 'mein ready ist unterwegs' (lokal)
/* Schnappschuss nur in Ruhe (keine Aktion läuft, keine Vorschau) */
const c3SnapIdle = () => !qRunning && !Q.length && !PREVIEW && !FASTFWD;
function c3SnapTake(){
  const src = {}; for(const k of Object.keys(S)) if(!C3_SNAP_SKIP.has(k)) src[k] = S[k];
  const r = c3SnapEnc(src), x = {};
  for(const [k, get] of C3_SNAP_EXTRA) try { x[k] = c3SnapEnc(get()).data; } catch(e){}
  if(r.miss.length && !C3SV.missLogged){ C3SV.missLogged = true; alog('snapshot: skipped ' + r.miss.slice(0, 6).join(', ')); }
  return {v:1, S:r.data, x, hash:stateHash(), room:S.room || 0, phase:S.phase, miss:r.miss.length};
}
/* Anzeige nach dem Wiederherstellen neu aufbauen (Einheiten, Hintergrund, Bildschirm der Phase) */
function c3SnapDom(){
  const ps = $('#playerSide'), es = $('#enemySide');
  if(ps){ ps.innerHTML = '';
    for(const id of (S.party || []).slice().reverse()){ const h = S.heroes && S.heroes[id]; if(!h) continue; const el = buildUnit(h, true); if(id !== S.party[0]) el.classList.add('back'); ps.appendChild(el); }
    for(const id in S.heroes || {}) if(!(S.party || []).includes(id)){ const el = buildUnit(S.heroes[id], true); el.classList.add('ally'); ps.appendChild(el); }
    try { arrangePlayerSide(); } catch(e){} }
  if(es){ es.innerHTML = ''; const L = S.enemies || [];
    es.classList.toggle('crowd', L.length >= 4); es.classList.toggle('joined', !!(S.special && S.special.parts && !S.special.double));
    for(const e of L){ const el = buildUnit(e, false); if(e.dead) el.style.display = 'none'; es.appendChild(el); } }
  try { if(S.biome){ setBiomeBg(S.biome); updateBiomeLabel(); } } catch(e){}
  try { heroList().forEach(u => updateUnit(u)); (S.enemies || []).forEach(u => { if(!u.dead) updateUnit(u); }); } catch(e){}
  hideAllScreens();
  try {
    const ph = S.phase;
    if(ph === 'map') showMap();
    else if(ph === 'event') showEvent();
    else if(ph === 'formation') showFormation();
    else if(ph === 'biome') showBiomeIntro();
    else if(ph === 'deeper') showDeeperChoice();
  } catch(e){ console.warn('snapshot screen', e); }
  refreshUI(); try { renderHand(); } catch(e){} try { postFlow(); } catch(e){}
}
function c3SnapApply(sn){
  const dec = c3SnapDec(sn.S), xs = {};
  for(const k in sn.x || {}) xs[k] = c3SnapDec(sn.x[k]);
  resetRunState();                                                    // Warteschlange leeren, Bildschirme zu (S.runId++)
  for(const k of Object.keys(S)) if(!C3_SNAP_SKIP.has(k)) delete S[k];
  Object.assign(S, dec); S.paused = false; S.waiting = false;
  for(const [k, , set] of C3_SNAP_EXTRA) if(k in xs) set(xs[k]);
  if(!PREVIEW && !FASTFWD && !(C3SV.resuming)) c3SnapDom();
  return stateHash() === sn.hash;
}
