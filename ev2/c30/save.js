/* ===== Run speichern & fortsetzen (01.12.) =====
   Speichert das Aktions-Log des laufenden Runs (ab der Start-Aktion) in localStorage. Fortsetzen spielt das Log im
   Schnelldurchlauf (FASTFWD) nach – derselbe Weg wie beim Koop-Nachjoinen – und prüft danach den Prüfwert. */
const C3_SAVE_KEY = 'abyssRunSave';
const C3SV = {resuming:false, done:0, total:0, timer:0, over:false, lastYield:0};
const C3_SAVE_BAK = 'abyssRunSave.bak', C3_OLDMSG = "This run was saved with an older version and can't be continued.";
/* 05.12.: 3 Speicherplätze. Schlüssel abyssSlot1..3 (Spielstand), .bak (Sicherung je Platz), .log (volles Aktionsprotokoll, zur Fehlersuche
   und als Rückfall). Der alte Einzel-Spielstand (abyssRunSave) wandert beim Start automatisch in Platz 1.
   Speicherort: localStorage der Seite (exe: WebView2-Datenordner user://webview, Browser: Seitenspeicher). */
const C3_SLOTS = 3;
const c3SlotKey = n => 'abyssSlot' + (n || C3SV.slot || 1);
try { C3SV.slot = Math.min(C3_SLOTS, Math.max(1, +localStorage.getItem('abyssSlotCur') || 1)); } catch(e){ C3SV.slot = 1; }
function c3SlotUse(n){ C3SV.slot = n; try { localStorage.setItem('abyssSlotCur', String(n)); } catch(e){} }
(function c3SlotMigrate(){ try {
  const old = localStorage.getItem(C3_SAVE_KEY), oldBak = localStorage.getItem(C3_SAVE_BAK);
  if(old && !localStorage.getItem(c3SlotKey(1))){ localStorage.setItem(c3SlotKey(1), old); localStorage.removeItem(C3_SAVE_KEY); alog('save: old save moved to slot 1'); }
  if(oldBak && !localStorage.getItem(c3SlotKey(1) + '.bak')){ localStorage.setItem(c3SlotKey(1) + '.bak', oldBak); localStorage.removeItem(C3_SAVE_BAK); }
} catch(e){} })();
function c3SaveRead(slot){
  let raw = null;
  try { raw = localStorage.getItem(c3SlotKey(slot)); if(!raw) return null; const s = JSON.parse(raw);
    if(s && s.v === 1 && s.acts && s.acts.length) return s;
    if(s && s.v === 2 && s.start && (s.snap || (s.acts && s.acts.length))) return s;
    throw new Error('invalid save'); }
  catch(e){ if(raw) c3SaveBackup('unreadable save (' + String(e.message).slice(0, 40) + ')', slot); C3SV.note = 'This saved run is damaged and can\'t be continued.'; return null; }
}
/* Spielstand nie still löschen: bei Fehlern in die Sicherung des Platzes (abyssSlotN.bak, neuester gewinnt) verschieben */
function c3SaveBackup(reason, slot){
  const k = c3SlotKey(slot);
  try { const raw = localStorage.getItem(k); if(raw){ c3StoreSet(k + '.bak', raw); localStorage.removeItem(k); } alog(`save moved to backup (slot ${slot || C3SV.slot}): ${reason}`); }
  catch(e){ alog('save backup failed: ' + reason); }
}
function c3SaveDrop(reason, slot){ const k = c3SlotKey(slot); try { if(localStorage.getItem(k)) alog(`save deleted (slot ${slot || C3SV.slot}): ${reason || 'run ended'}`); localStorage.removeItem(k); localStorage.removeItem(k + '.log'); } catch(e){} }
/* Schreiben mit Platzreserve: ist der Speicher voll, erst fremde Protokolle, dann fremde Sicherungen opfern (nie Spielstände) */
function c3StoreSet(k, v){
  try { localStorage.setItem(k, v); return true; } catch(e){}
  const cur = c3SlotKey();
  for(const suf of ['.log', '.bak']) for(let n = 1; n <= C3_SLOTS; n++){ const x = c3SlotKey(n) + suf; if(x === k || (c3SlotKey(n) === cur && suf === '.log')) continue;
    if(localStorage.getItem(x) != null){ localStorage.removeItem(x); alog('storage full: removed ' + x);
      try { localStorage.setItem(k, v); return true; } catch(e){} } }
  alog('storage full: could not write ' + k + ' (' + Math.round(v.length / 1024) + ' KB)'); return false;
}
/* Build-Nummer des Spielstands gegen die laufende Version prüfen (ohne Build-Angabe, z. B. Dev: kein Sperren) */
/* 06.12.: gelöschte Druiden-Karten (druid_del.py). Ein Spielstand, der sie noch enthält, wird wie ein Spielstand einer älteren Version behandelt (kein Absturz, Hinweis statt Fortsetzen). */
const C3_DROPPED = ['eternalstar', 'c3_antler', 'predvines', 'thornarmor', 'ravenousroots', 'feralascension', 'livingsanct', 'spiritstrike', 'regrowth', 'gaiaembrace', 'primordial',
  /* 07.12.: alle Soulbinder-Karten (soulbinder_del.py) */
  'soullash', 'spiritveil', 'soulbindc', 'etchedge', 'etchward', 'kindredgift', 'etchmend', 'etchhaste', 'soulsiphon', 'sharedsoul', 'spiritbulwark', 'chainlink', 'tetherlash', 'kinshield', 'resonate', 'networkpulse', 'soulwebc', 'fateweave', 'tapestry', 'spiritknot', 'boundblow', 'linkguard', 'threadheal', 'weavestrike', 'soulchorus', 'twinbond', 'netlash', 'harmonics', 'spiderweb', 'soulspear', 'bondshield', 'grandweave', 'soulstorm', 'oneheart', 'unbreakbond', 'worldweb', 'finalchord', 'deepetch', 'runeburst', 'glyphguard', 'overwrite', 'etchstorm', 'layered', 'runicstrike', 'masterwork', 'eternalrune', 'etchspark', 'inscribewall', 'quicketch', 'glyphstrike', 'doubleetch', 'mendglyph', 'runelash', 'hasteglyph', 'engrave', 'glyphnova', 'echoglyph', 'runearmor', 'grandinscribe', 'amplifier', 'codex', 'sealedward', 'livingscript', 'eternityrune', 'spiritblade', 'wardcraft', 'forgestrike', 'soulforgec', 'giftplenty', 'soulhammer', 'soulanvil', 'avatarforge', 'handspark', 'sharedward', 'anvilstrike', 'temper', 'twinforge', 'sparkrain', 'emberingot', 'quench', 'masterforge', 'arsenal', 'forgeshield', 'grandforge', 'starmetal', 'smithoath', 'heartforge', 'legendforge', 'soulsteel', 'soulavatar', 'spiritward', 'c3_shackle', 'c3_sharedagony', 'c3_tighten', 'c3_chaingang', 'c3_lifeline', 'c3_borrowed', 'c3_sigilruin', 'c3_feedsigil', 'c3_sigilbinding', 'c3_chaindet', 'c3_meltdown', 'c3_reforge', 'c3_scraparmor', 'c3_overheat', 'c3_soulblade', 'c3_whetstone'];
try { C3_DROPPED.forEach(k => SEEN.delete(k)); } catch(e){}
function c3SaveCompat(sv){ const b = typeof aBuild === 'function' ? aBuild() : 0; if(sv && !c3SaveNoDropped(sv)) return false; if(sv && sv.snap && (sv.v || 0) >= 2) return true;   /* 08.12.: Spielstaende mit Raum-Schnappschuss laden auch nach einem Update (nur die Aktionen des aktuellen Raums werden nachgespielt) */
  return !(sv && sv.build && b && sv.build !== b); }
const c3SaveOlder = sv => { const b = typeof aBuild === 'function' ? aBuild() : 0; return !!(sv && sv.build && b && sv.build !== b); };
function c3SaveNoDropped(sv){ try { const j = JSON.stringify(sv); return !C3_DROPPED.some(k => j.indexOf('"' + k + '"') >= 0 || j.indexOf(k + '+') >= 0) && !(typeof SB_LOCKED !== 'undefined' && SB_LOCKED.length && new RegExp('"(' + SB_LOCKED.join('|') + ')"').test(j)); } catch(e){ return true; } }   // 15.12.: Sperre folgt SB_LOCKED (freigeschaltete Subklassen duerfen gespeichert werden); 07.12.: Soulbinder-Klasse gesperrt
function c3SaveNow(){
  try {
    clearTimeout(C3SV.timer); C3SV.timer = 0;
    if(C3SV.resuming || FASTFWD || PREVIEW || C3SV.over || !S.runActive || S.mode === 'guest' || !NET.runStart || S.phase === 'lost') return;
    if(qRunning || Q.length){ C3SV.timer = setTimeout(c3SaveNow, 400); return; }
    let acts = []; for(let q = NET.runStart; q <= NET.seq; q++) acts.push(NET.log[q]);
    if(!acts.length || !acts[0] || acts[0].t !== 'start') return;
    if(!C3SV.snap && acts.some(a => !a)) acts = acts.filter(Boolean);      // ohne Schnappschuss wie bisher: nur vorhandene Aktionen
    const party = (S.party || []).filter(id => S.heroes[id]);
    const sv = {v:1, build:(window.GAME_VER && window.GAME_VER.build) || 0, label:(window.GAME_VER && window.GAME_VER.label) || 'dev', at:Date.now(),
      room:S.room || 0, biome:S.biome || null, coop:acts[0].mode === 'coop' || Object.values(S.roles || {}).some(r => r !== 'host'),
      heroes:party.map(id => ({id, spec:S.heroes[id].spec || null, skin:(S.skins || {})[id] || undefined, name:(typeof heroLabel === 'function' ? heroLabel(id) : id)})), hash:stateHash(), n:acts.length, acts};
    const key = JSON.stringify(acts[0]);
    if(C3SV.curKey !== key){                                          // erster Speicherstand dieses Runs: einen fremden alten sichern
      const old = localStorage.getItem(c3SlotKey());
      if(old){ let same = false; try { const o = JSON.parse(old); same = JSON.stringify(o.start || o.acts[0]) === key; } catch(e){} if(!same){ c3SaveBackup('replaced by a new run'); localStorage.removeItem(c3SlotKey() + '.log'); } }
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
    /* 05.12.: Raum-Schnappschuss (auf der Karte): Spielstand = Schnappschuss + Aktionen danach; volles Protokoll separat (.log) */
    if(C3SV.snap && C3SV.snap.fresh){ const sn = C3SV.snap; sn.fresh = false;
      if(!acts.some(a => !a)) c3StoreSet(c3SlotKey() + '.log', JSON.stringify({start:key, acts:acts.slice(0, sn.n)}));
      alog(`save: room snapshot (slot ${C3SV.slot}), room ${sn.data.room}, ${sn.n} actions, ${Math.round(JSON.stringify(sn.data).length / 1024)} KB, ${sn.ms} ms`); }
    if(C3SV.snap && C3SV.snap.n <= acts.length){ sv.v = 2; sv.start = acts[0]; sv.base = C3SV.snap.n; sv.snap = C3SV.snap.data; sv.acts = acts.slice(C3SV.snap.n); }
    sv.slot = C3SV.slot;
    c3StoreSet(c3SlotKey(), JSON.stringify(sv));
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
    if(a && a.t === 'start'){ C3SV.over = false; NET.owners = {}; C3SV.snap = null; C3SV.snapRoom = null; alog(`run start, ${(a.party || []).length} heroes, ${a.mode || 'solo'}`); }
    /* Raum-Schnappschuss, sobald die Karte offen ist (Stand nach der vorigen bzw. dieser Aktion); geschrieben mit dem nächsten Speichern */
    const snapMap = after => { if(S.phase !== 'map' || C3SV.snapRoom === S.room || PREVIEW || FASTFWD || S.mode === 'guest' || !S.runActive) return;
      const q = SEQ_OF.get(a); if(!q || !NET.runStart || q < NET.runStart) return;
      const t0 = performance.now(); C3SV.snap = {n:q - NET.runStart + (after ? 1 : 0), data:c3SnapTake(), fresh:true}; C3SV.snap.ms = Math.round(performance.now() - t0); C3SV.snapRoom = S.room; };
    try { snapMap(false); } catch(e){ C3SV.snap = null; alog('save: snapshot failed: ' + String(e && e.message || e).slice(0, 100)); }
    const r = await _ex.apply(this, arguments);
    try { snapMap(true); } catch(e){ C3SV.snap = null; alog('save: snapshot failed: ' + String(e && e.message || e).slice(0, 100)); }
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
  C3SV.snap = null; C3SV.snapRoom = null;
  if(sv.v === 2) return c3ResumeSnap(sv);
  alog(`continue start (slot ${C3SV.slot}): room ${sv.room}, ${sv.n} actions, save version ${sv.label || '?'}`);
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
  const why = !ok ? 'error while replaying' : !S.runActive ? 'run not active after replay' : (stateHash() !== sv.hash && !c3SaveOlder(sv)) ? 'state differs after replay' : '';   // 08.12.: nach einem Update darf der nachgespielte Raum leicht abweichen (neue Werte)
  if(!why && c3SaveOlder(sv) && stateHash() !== sv.hash) alog(`continue: save from build ${sv.build}, state after replay differs slightly (game updated) – continuing`);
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
      try { localStorage.setItem(c3SlotKey(), JSON.stringify(sv2)); alog(`continue: falling back to the last good checkpoint (action ${g[0]} of ${sv.acts.length}, room ${g[2]})`); }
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
      const main = $('#tiMain'), play = $('#tiPlay'), all = c3SlotList(), used = all.filter(x => x.sv);
      if(!used.length && C3SV.note && main && !$('#tiNote')){ const p = document.createElement('p'); p.className = 'err'; p.id = 'tiNote'; p.textContent = C3SV.note; main.parentNode.insertBefore(p, main); C3SV.note = ''; }
      if(used.length && main && play && !$('#tiCont')){
        const last = used.slice().sort((x, y) => (y.sv.at || 0) - (x.sv.at || 0))[0];
        const b = document.createElement('button'); b.className = 'ti-btn ti-play ti-cont'; b.id = 'tiCont';
        b.innerHTML = `Continue<small>${used.length > 1 ? used.length + ' saved runs' : c3SaveInfo(last.sv)}</small>`;
        main.insertBefore(b, play); play.classList.remove('ti-play'); play.classList.add('ti-sec'); play.textContent = 'New Run';
        b.onclick = () => c3SlotMenu('continue');
      }
      /* Neuer Run (Solo / Host): erst Speicherplatz wählen */
      const guard = (id) => { const x = $(id); if(!x || x._c3slot) return; const fn = x.onclick; x._c3slot = true;
        x.onclick = ev => c3SlotMenu('new', () => fn && fn.call(x, ev)); };
      guard('#tiSolo'); guard('#tiHost');
    } catch(e){ console.warn(e); }
}
function c3SlotList(){ const L = []; for(let n = 1; n <= C3_SLOTS; n++){ let sv = null; try { const raw = localStorage.getItem(c3SlotKey(n)); if(raw){ const o = JSON.parse(raw); if(o && (o.v === 1 || o.v === 2)) sv = o; } } catch(e){} L.push({n, sv}); } return L; }
function c3SlotFace(h){
  try { const svg = (h.spec && SPEC_ART[h.spec] && skinSvg(h.spec, h.skin)) || SVG[clsOf(h.id)] || ''; const m = /width="(\d+)" height="(\d+)"/.exec(svg), ratio = m ? m[2] / m[1] : 1.3;
    return svgUid(svg.replace(/width="\d+" height="\d+"/, `width="40" height="${Math.round(40 * ratio)}"`)); } catch(e){ return ''; }
}
/* Speicherplätze: Fortsetzen (mode 'continue') oder Platz für einen neuen Run wählen (mode 'new') */
function c3SlotMenu(mode, onNew){
  const old = document.getElementById('c3Slots'); if(old) old.remove();
  const o = document.createElement('div'); o.className = 'c3conf'; o.id = 'c3Slots';
  const pad = n => String(n).padStart(2, '0');
  const tile = ({n, sv}) => {
    if(!sv) return `<div class="c3slot empty" data-n="${n}"><b class="c3s-n">Slot ${n}</b><div class="c3s-empty">${mode === 'new' ? 'Empty – start here' : 'Empty'}</div></div>`;
    const ok = c3SaveCompat(sv), d = new Date(sv.at || 0), bi = sv.biome && BIOMES[sv.biome] ? BIOMES[sv.biome].name : '';
    return `<div class="c3slot${ok ? '' : ' old'}" data-n="${n}"><b class="c3s-n">Slot ${n}</b><button class="c3s-del" data-del="${n}" data-tip="Delete this run">✕</button>
      <div class="c3s-heroes">${(sv.heroes || []).map(h => `<span title="${h.name}">${c3SlotFace(h)}</span>`).join('')}</div>
      <div class="c3s-room">Room ${sv.room || 1}${bi ? `<br><i>${bi}</i>` : ''}</div>
      <div class="c3s-meta">${sv.coop ? 'Co-op' : 'Solo'}, ${pad(d.getDate())}.${pad(d.getMonth() + 1)}. ${pad(d.getHours())}:${pad(d.getMinutes())}</div>
      ${ok ? '' : '<div class="c3s-old">Saved with an older version</div>'}</div>`; };
  const draw = () => {
    o.innerHTML = `<div class="c3conf-box c3slots-box"><h2>${mode === 'new' ? 'Choose a save slot' : 'Continue'}</h2>
      <p>${mode === 'new' ? 'Your new run is saved in this slot.' : 'Pick the run you want to continue.'}</p>
      <div class="c3slots">${c3SlotList().map(tile).join('')}</div><div class="mrow"><button class="mbtn b-sec" data-k="no">Back</button></div></div>`; };
  draw();
  o.onclick = ev => {
    const t = ev.target.closest ? ev.target : null;
    if(ev.target === o || (t && t.dataset.k === 'no')){ o.remove(); return; }
    const del = t && t.closest('[data-del]');
    if(del){ ev.stopPropagation(); const n = +del.dataset.del;
      c3Confirm('Delete this run?', `Slot ${n} will be emptied. This can't be undone.`, 'Delete', () => { c3SaveBackup('deleted by the player', n); localStorage.removeItem(c3SlotKey(n) + '.log'); draw(); try { const c = $('#tiCont'); if(c && !c3SlotList().some(x => x.sv)) location.reload(); } catch(e){} });
      return; }
    const tl = t && t.closest('.c3slot'); if(!tl) return;
    const n = +tl.dataset.n, sv = c3SlotList()[n - 1].sv;
    if(mode === 'continue'){ if(!sv || !c3SaveCompat(sv)) return; o.remove(); c3SlotUse(n); alog('continue: slot ' + n); return c3ResumeRun(); }
    const go = () => { o.remove(); c3SlotUse(n); C3SV.curKey = null; C3SV.snap = null; alog('new run: slot ' + n); onNew && onNew(); };
    if(sv) c3Confirm('Overwrite?', `Slot ${n} already holds a run (room ${sv.room || 1}). Starting here replaces it.`, 'Overwrite', go); else go();
  };
  document.body.appendChild(o);
}
(function(){ try { const st = document.createElement('style'); st.textContent = `
.c3slots-box{max-width:none;width:min(860px,92vw)}
.c3slots{display:flex;gap:14px;justify-content:center;margin:12px 0 6px}
.c3slot{position:relative;flex:1;min-height:150px;padding:10px 10px 8px;border:2px solid #6b5a40;border-radius:9px;background:linear-gradient(#2a2136,#181220);cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;transition:border-color .15s,transform .15s}
.c3slot:hover{border-color:#ffd36b;transform:translateY(-2px)}
.c3slot.empty{justify-content:center;opacity:.8;border-style:dashed}
.c3slot.old{opacity:.6;cursor:not-allowed}
.c3s-n{font-size:13px;letter-spacing:.06em;color:#ffd36b;align-self:flex-start}
.c3s-empty{font:14px Georgia,serif;opacity:.75}
.c3s-heroes{display:flex;gap:4px;align-items:flex-end;min-height:42px}
.c3s-room{font-size:15px;text-align:center}.c3s-room i{font:12px Georgia,serif;opacity:.8}
.c3s-meta,.c3s-old{font:12px Georgia,serif;opacity:.75}.c3s-old{color:#e0a080}
.c3s-del{position:absolute;top:6px;right:6px;width:24px;height:24px;border-radius:50%;border:1px solid #6b5a40;background:#1a1222;color:#e9dcc0;font-size:12px;line-height:20px;cursor:pointer;padding:0}
.c3s-del:hover{background:#5a1f24;border-color:#e07070}`; document.head.appendChild(st); } catch(e){} })();
try { alog('storage: ' + c3SlotList().map(x => `slot ${x.n} ${x.sv ? 'room ' + (x.sv.room || 1) + ' v' + x.sv.v : 'empty'}`).join(', ') + `, current slot ${C3SV.slot} (${typeof GODOT !== 'undefined' && GODOT ? 'exe: WebView2 data folder' : 'browser storage'})`); } catch(e){}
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
const C3_SNAP_TABLES = ['CARDS','HEROES','SPECS','STATUS','GEM_TYPES','ENEMY_CLASSES','ENEMY_ROLES','BIOME_ENEMIES','BIOME_ELITES','BIOME_BOSSES','BOSS',
  'MINIONS','SERVANTS','EVENT_TYPES','BIOME_EVENTS','BIOMES','AFFIXES','RUNE_TYPES','ROOM_TYPES','RARITY','GOLEM_STATS','SONGS','M2_SPIRITS','SHIFT_FORMS',
  'IMPRINTS','SOUL_CARDS','SPEC_GEMS','KHEPRI_BOSS','SHIFTER_BOSS','AEGIS_BOSS','EV_CRYSTAL_GIANT','EV_DEMON','EV_SPIRIT_BEAR','RA_POWERS','SVG'];
/* Zustand außerhalb von S, der das Spiel beeinflusst: [Name, lesen, schreiben] */
const C3_SNAP_EXTRA = [
  ['seed', () => _seed, v => { _seed = v; }],
  ['uid', () => uid, v => { uid = v; }],
];
let C3_SREG = null;
/* 26.12.: Das Verzeichnis fuer den Spielstand (rund 0,4 s Arbeit) entstand am Stueck beim Betreten des ersten Raums: kurzer Aussetzer. Jetzt nach dem Run-Start in Haeppchen von 5 ms; wird es frueher gebraucht, entsteht es wie bisher sofort */
function c3SnapReg(){ if(!C3_SREG) for(const x of c3SnapRegG()); return C3_SREG; }
let c3RegLaeuft = 0;
function c3SnapRegVor(){ if(C3_SREG || c3RegLaeuft || window.__SIM) return; c3RegLaeuft = 1; const g = c3SnapRegG(), los = () => { if(C3_SREG) return; const t = performance.now(); try { while(performance.now() - t < 5) if(g.next().done) return; } catch(e){ return; } setTimeout(los, 12); }; setTimeout(los, 600); }
{ const _sm = showMap; showMap = function(){ const r = _sm.apply(this, arguments); c3SnapRegVor(); return r; }; }
function* c3SnapRegG(){
  const obj = new Map(), fn = new Map(), G = n => { try { return (0, eval)(n); } catch(e){ return undefined; } };
  for(const k of Object.getOwnPropertyNames(window)){ let v; try { v = window[k]; } catch(e){ continue; } if(typeof v === 'function' && !fn.has(v)) fn.set(v, 'w:' + k); }
  const walk = function*(v, p, d){
    if(!v || d > 5) return;
    if(typeof v === 'function'){ if(!fn.has(v)) fn.set(v, p); return; }
    if(typeof v !== 'object' || (typeof Node !== 'undefined' && v instanceof Node) || obj.has(v)) return;
    obj.set(v, p); yield; for(const k of Object.keys(v)){ const w = v[k]; if(w && (typeof w === 'object' || typeof w === 'function')) yield* walk(w, p + '\u0001' + k, d + 1); } };
  for(const n of C3_SNAP_TABLES){ const v = G(n); if(v && typeof v === 'object') yield* walk(v, n, 0); }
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
    const o = {}; for(const k of Object.keys(v)){ const x = v[k]; if(C3_SNAP_UI.has(k) || (x && typeof Node !== 'undefined' && x instanceof Node)) continue; o[k] = enc(x, p + '.' + k); } return {$i:id, $o:o};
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
const C3_SNAP_SKIP = new Set(['runId', 'paused', 'waiting', 'mode', 'active', 'selected', 'selKind', 'uiHero', 'viewOverride', 'peekPin', 'peek', 'postPick']);   // lokal je Client
/* reine Anzeige-Felder (Animationen, Schwebetexte, DOM) – gehören nicht zum Spielzustand */
const C3_SNAP_UI = new Set(['el', '_gxCard', '_atkN', '_gxHitsTotal', '_gxAtkType', '_lastTgt', '_dq', '_atkLast', '_atkCard', '_sgGest', '_atkGap', '_idleLast', '_lastFloat', '_txtF', '_incHits', '_incRaw', 'readySent', '_rsAt', '_c3cd']);   // readySent: nur 'mein ready ist unterwegs' (lokal)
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
function c3SnapDom(){ c3SnapUnits(); c3SnapScreen(); }
function c3SnapUnits(){
  try { hideTitle(); hideHeroSelect(); } catch(e){}
  const ps = $('#playerSide'), es = $('#enemySide');
  if(ps){ ps.innerHTML = ''; ps.classList.toggle('crowd', (S.party || []).length >= 4);
    for(const id of (S.party || []).slice().reverse()){ const h = S.heroes && S.heroes[id]; if(!h) continue; const el = buildUnit(h, true); if(id !== S.party[0]) el.classList.add('back'); ps.appendChild(el); }
    for(const id in S.heroes || {}) if(!(S.party || []).includes(id)){ const el = buildUnit(S.heroes[id], true); el.classList.add('ally'); ps.appendChild(el); }
    try { arrangePlayerSide(); } catch(e){} }
  if(es){ es.innerHTML = ''; const L = S.enemies || [];
    es.classList.toggle('crowd', L.length >= 4); es.classList.toggle('joined', !!(S.special && S.special.parts && !S.special.double));
    for(const e of L){ const el = buildUnit(e, false); if(e.dead) el.style.display = 'none'; es.appendChild(el); } }
  try { if(S.biome){ setBiomeBg(S.biome); updateBiomeLabel(); } } catch(e){}
  try { if(S.runActive) updateRoomLabel(); } catch(e){}   // 31.12.: Raumleiste oben, fehlte nach dem Einstieg eines Gasts bis zum naechsten Raum
  try { heroList().forEach(u => updateUnit(u)); (S.enemies || []).forEach(u => { if(!u.dead) updateUnit(u); }); } catch(e){}
}
function c3SnapScreen(){
  hideAllScreens();
  try {
    const ph = S.phase;
    if(ph === 'map') showMap();
    else if(ph === 'event') showEvent();
    else if(ph === 'formation') showFormation();
    else if(ph === 'biome') showBiomeIntro();
    else if(ph === 'deeper') showDeeperChoice();
  } catch(e){ console.warn('snapshot screen', e); }
  try { if(S.phase === 'hero') pickLocalHero(); } catch(e){}          // 08.12.: S.active ist lokal (nicht im Schnappschuss) – eigenen Helden wählen, sonst bleibt die Hand leer
  refreshUI(); try { renderHand(); } catch(e){} try { postFlow(); } catch(e){}
}
function c3SnapApply(sn){
  const dec = c3SnapDec(sn.S), xs = {};
  for(const k in sn.x || {}) xs[k] = c3SnapDec(sn.x[k]);
  resetRunState();                                                    // Warteschlange leeren, Bildschirme zu (S.runId++)
  for(const k of Object.keys(S)) if(!C3_SNAP_SKIP.has(k)) delete S[k];
  Object.assign(S, dec); S.paused = false; S.waiting = false;
  for(const [k, , set] of C3_SNAP_EXTRA) if(k in xs) set(xs[k]);
  if(!PREVIEW){ c3SnapUnits(); if(!FASTFWD && !C3SV.resuming) c3SnapScreen(); }
  return stateHash() === sn.hash;
}

/* 08.12.: Notlösung, wenn die Aktionen im Raum nicht nachspielbar sind: Schnappschuss (Karte) herstellen und nur die Aktionen
   bis einschließlich der Wegwahl nachspielen – man steht am Anfang des Raums (Kampf ab Zug 1, Event-Startbild, Shop, Lager),
   nicht auf der Karte davor. Klappt auch das nicht, bleibt der Schnappschuss (Karte) als letzte Stufe. */
async function c3ResumeRoomStart(sv, setLog){
  if(!c3SnapApply(sv.snap) && !c3SaveOlder(sv)) return false;
  setLog();
  const drain = async () => { if(!qRunning && Q.length) runQueue(); for(let n = 0; (qRunning || Q.length) && n < 4000; n++) await new Promise(r => setTimeout(r, 25)); };
  for(const a of sv.acts){
    if(S.phase !== 'map' || !S.runActive) break;
    logAct(a); Q.push(a); await drain();
  }
  if(S.phase === 'map' || qRunning || Q.length || !S.runActive){         // Raum nicht betreten: zurück auf den Schnappschuss
    alog('continue: room start not reachable, back to the room snapshot (map)');
    const ok = c3SnapApply(sv.snap) || c3SaveOlder(sv); setLog(); return ok;
  }
  alog(`continue: restarted room ${S.room || 0} (${S.phase}) from the room snapshot + ${NET.seq - sv.base} actions`);
  return true;
}

/* ---------- Fortsetzen aus Schnappschuss (Spielstand v2) ---------- */
/* 11.12.: Value-Edelsteine auf Karten, die keinen Wert mehr dafuer haben (Cover, Safeguard, Mark, Prozent-Heilung), zurueck in den Gem-Beutel des Helden */
function c3GemSweep(){
  try { const _o = 'tether' + 'gem'; for(const h of heroList()){ for(const g of h.gems || []) if(g.type === _o) g.type = 'anchorgem'; for(const c of h.deck || []) for(const g of c.gems || []) if(g.type === _o) g.type = 'anchorgem'; } } catch(e){}   // alter Tether-Stein (entfernt) wird zu Anchor gleicher Stufe
  try { for(const h of heroList()){ for(const c of h.deck || []){ if(!c.gems || !c.gems.length) continue;
    for(const g of c.gems.slice()){ if(!g || g.rune) continue; let r = ''; try { r = canSocket({...c, gems:c.gems.filter(x => x !== g)}, g); } catch(e){}   // 21.12.: alle Gem-Typen, Pruefung ohne den Stein selbst
      if(/^(No Damage, Block or Heal|No Block on this card|No effect on this card|Gems have no effect|Curses cannot hold)/.test(r || '')){ c.gems = c.gems.filter(x => x !== g); (h.gems = h.gems || []).push(g); alog('gem returned to bag: ' + g.type + ' on ' + (CARDS[c.key] && CARDS[c.key].name)); } } } } } catch(e){}
}
async function c3ResumeSnap(sv){
  const K = c3SlotKey(), raw = localStorage.getItem(K);
  alog(`continue start (slot ${C3SV.slot}): room ${sv.room}, room snapshot (room ${sv.snap.room}) + ${sv.acts.length} actions, save version ${sv.label || '?'}`);
  c3LoadShow(sv); try { AUDIO.music('title'); } catch(e){}
  await new Promise(r => setTimeout(r, 350));
  if(NET.g || S.mode !== 'solo'){ try { await leaveNet(); } catch(e){} }
  S.mode = 'solo'; S.waiting = false; NET.isHost = !!sv.coop;
  NET.seq = 0; NET.log = []; NET.runStart = 1;
  let full = null;                                                      // volles Protokoll bis zum Schnappschuss (Rückfall, Fehlersuche)
  try { const L = JSON.parse(localStorage.getItem(K + '.log') || 'null'); if(L && L.start === JSON.stringify(sv.start) && L.acts && L.acts.length >= sv.base) full = L.acts.slice(0, sv.base); } catch(e){}
  const t0 = performance.now(), MIN = 1600; C3SV.timeCap = 0;
  const capTick = setInterval(() => { C3SV.timeCap = Math.min(1, (performance.now() - t0) / MIN); c3LoadProgress(true); }, 50);
  C3SV.resuming = true; C3SV.done = 0; C3SV.total = Math.max(1, sv.acts.length); C3SV.over = false; C3SV.chk = null; C3SV.lastYield = performance.now();
  const stg = document.getElementById('stage'); if(stg) stg.style.display = 'none';
  let ok = false, why = '', stage = 'snapshot';
  const setLog = () => { NET.log = []; if(full) full.forEach((a, i) => { NET.log[i + 1] = a; }); else NET.log[1] = sv.start; NET.seq = sv.base; NET.runStart = 1; };
  FASTFWD = true;
  try {
    const _snapOk = c3SnapApply(sv.snap); if(!_snapOk) c3GemSweep();   // sonst schon in c3SnapApply geschehen (valcards.js); spaet im Run kostet jeder Durchgang mehrere Sekunden
   
    if(!_snapOk && !c3SaveOlder(sv)) why = 'room snapshot differs';   // nach einem Update kann der Prüfwert selbst anders gerechnet sein
    else {
      setLog(); stage = 'rest';
      for(const a of sv.acts){ logAct(a); Q.push(a); }
      if(!qRunning) runQueue();
      for(let n = 0; (qRunning || Q.length) && n < 24000; n++) await new Promise(r => setTimeout(r, 25));
      const same = stateHash() === sv.hash, stuck = qRunning || Q.length;
      /* 08.12.: nach einem Update darf der nachgespielte Raum leicht abweichen (neue Werte) – man bleibt trotzdem im Raum */
      ok = !!S.runActive && !stuck && (same || c3SaveOlder(sv));
      if(ok && !same) alog(`continue: save from build ${sv.build}, state after replay differs slightly (game updated) – continuing in the room`);
      if(!ok) why = !S.runActive ? 'run not active after replay' : stuck ? 'replay did not finish' : `state differs after the last ${sv.acts.length} actions`;
    }
  } catch(e){ why = 'error: ' + String(e && e.message || e).slice(0, 100); console.error(e); }
  if(!ok && stage === 'rest'){                                          // Rückfall: Raumbeginn (Schnappschuss + nur die Aktionen bis zum Betreten des Raums)
    alog(`continue: replaying the last ${sv.acts.length} actions failed (${why}), back to the start of room ${sv.room}`);
    try { if(raw) c3StoreSet(K + '.bak', raw); } catch(e){}
    try { ok = await c3ResumeRoomStart(sv, setLog); sv.fellBack = true; if(!ok) why = 'room snapshot differs'; } catch(e){ ok = false; why = 'error: ' + String(e && e.message || e).slice(0, 100); }
  }
  FASTFWD = false; if(stg) stg.style.display = '';
  while(performance.now() - t0 < MIN) await new Promise(r => setTimeout(r, 40));
  clearInterval(capTick); C3SV.timeCap = 1; C3SV.done = C3SV.total; c3LoadProgress(true);
  C3SV.resuming = false;
  if(!ok && full){                                                      // Schnappschuss unbrauchbar: volles Protokoll nachspielen (altes Verfahren)
    alog(`continue: snapshot unusable (${why}), replaying the full action log`);
    resetRunState(); const ps0 = $('#playerSide'); if(ps0) ps0.innerHTML = ''; S.runActive = false;
    const v1 = {...sv, v:1, acts:full.concat(sv.acts), n:full.length + sv.acts.length}; delete v1.snap; delete v1.start; delete v1.base;
    if(raw) c3StoreSet(K + '.bak', raw); c3StoreSet(K, JSON.stringify(v1));
    await c3LoadHide(); return c3ResumeRun();
  }
  if(!ok){
    NET.isHost = false; resetRunState(); const ps = $('#playerSide'); if(ps) ps.innerHTML = ''; S.runActive = false;
    c3SaveBackup('replay error: ' + why); alog('continue failed: ' + why);
    await c3LoadHide(); showTitle("This run couldn't be continued."); return;
  }
  NET.isHost = false; NET.owners = sv.owners || {}; C3SV.curKey = JSON.stringify(sv.start); C3SV.cpKey = C3SV.curKey;
  C3SV.snap = {n:sv.base, data:sv.snap}; C3SV.cp = (sv.cp || []).filter(x => x[0] <= NET.seq - NET.runStart + 1);
  alog(`continue ok (slot ${C3SV.slot}): room ${S.room || 0}${sv.fellBack ? ', from the room snapshot' : ''}, ${Math.round(performance.now() - t0)} ms`);
  S.mode = 'solo';
  { const back = {}; for(const id in S.roles || {}) if(S.roles[id] !== 'host') back[id] = 'host'; if(Object.keys(back).length) dispatch({t:'assign', roles:back}); }
  c3SnapScreen();
  await c3LoadHide();
  refreshUI(); c3SaveNow();
  if(sv.fellBack) setTimeout(() => toast(S.phase === 'map' ? `Your run continues on the map before room ${(S.room || 0) + 1}. The last moves could not be replayed.` : `Your run continues at the start of room ${S.room || 1}. The last moves could not be replayed.`), 1200);
  else if(sv.coop) toast('Run continued. Invite your friends via Menu → Players.');
}
