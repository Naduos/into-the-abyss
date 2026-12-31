/* 31.12. (Nutzer: es darf kein Speicherwachstum mehr geben, solo wie im Koop, ohne Blende): Seitenwechsel im laufenden Spiel.
   Der Browser raeumt weggeworfene Seitenteile zwar auf, verschiebt aber nie etwas: ein einzelner Rest haelt eine ganze Speicherseite fest. Nach einer Stunde waren 970 MB reserviert fuer 120 MB Inhalt; nur das Ende des Prozesses
   gibt das zurueck. Darum laeuft das Spiel im Programm in einem Rahmen (ev2/huelle/huelle.html). Ist die Seite aelter als WX.ab, laedt ausserhalb des Bildes eine zweite, uebernimmt auf der Wegwahl den Spielstand und loest die
   erste ab. Verbindung und Speicher liegen in der Huelle: Mitspieler merken nichts, jeder Rechner wechselt fuer sich.
   Ablauf: lade -> da -> paket -> (neue Seite) nimm, steht -> jetzt: hat sich seitdem nichts geaendert? -> ja: neue Seite ist dran, alte verstummt / nein: spaeter noch einmal.
   Regel fuer Neues: was im Run zaehlt, gehoert in S (reist im Schnappschuss mit) oder in den lokalen Speicher. Wer lokale Speicherwerte beim Start in Variablen liest, traegt sie in einlesen() oder STARR ein. Test: tests/wechsel_t.py */
{ const HU = window.HUELLE, W = ms => new Promise(r => setTimeout(r, ms)), WX = window.WECHSEL = {an:!!HU, ab:4.8e5, stand:'', log:[], n:0, ms:null, ...(window.WX_TEST || {})}, merk = t => { WX.log.push(t); try { alog('page swap: ' + t); } catch(e){} };
if(HU){
  const P = HU.send, wand = () => performance.timeOrigin + performance.now();
  /* ---------- Koop: Raeume, deren Verbindung ausserhalb der Seite liegt ---------- */
  const PN = {}; let pn = Date.now() % 1e9; HU.an.peer = d => { const f = PN[d.n]; if(f) f(d); };
  const gemeinsam = (art, n, senden) => { const H = {}, V = [], ab = []; return {teile:[{art, n}], emit:async (topic, data) => senden.emit(topic, data), on:(t, f) => { (H[t] = H[t] || []).push(f); return () => { H[t] = H[t].filter(x => x !== f); }; }, onPeers:f => { V.push(f); return () => {}; }, kick:senden.kick, peers:() => [], connected:() => true,
    leave:async () => { ab.forEach(u => u()); senden.leave(); }, _ab:ab, _da:m => (H[m.topic] || []).forEach(f => { try { f({topic:m.topic, data:m.data, peer:m.peer, isMe:false, sameTab:false}); } catch(e){ console.error(e); } }), _weg:p => V.forEach(f => f({left:[{peer:p}], joined:[], updated:[], peers:[]}))}; };
  const peerTeil = n => { const a = gemeinsam('peer', n, {emit:(topic, data) => P({wx:'peer', op:'emit', n, topic, data}), kick:p => P({wx:'peer', op:'kick', n, peer:p}), leave:() => { delete PN[n]; P({wx:'peer', op:'leave', n}); }}); PN[n] = d => d.op === 'da' ? a._da(d) : d.op === 'weg' ? a._weg(d.peer) : 0; return a; };
  const gdTeil = () => { const a = gemeinsam('gd', 0, {emit:(topic, data) => GD.send('net_send', {topic, data}), leave:() => GD.send('net_leave')}); a._ab.push(GD.on('net', a._da), GD.on('peer_left', m => a._weg(m.peer))); return a; };
  peerAdapter = () => ({join:name => new Promise((ja, nein) => { const n = ++pn; PN[n] = d => { if(d.op === 'ok') ja(peerTeil(n)); else if(d.op === 'err'){ delete PN[n]; nein({code:d.code}); } }; P({wx:'peer', op:'join', n, name, host:!!NET.isHost}); })});
  const misch = T => T.length === 1 ? T[0] : {teile:T.flatMap(p => p.teile), emit:async (t, d) => { for(const p of T) await p.emit(t, d).catch(() => {}); }, on:(t, f) => { const u = T.map(p => p.on(t, f)); return () => u.forEach(x => x()); }, onPeers:f => { T.forEach(p => p.onPeers(f)); return () => {}; },
    kick:p => T.forEach(x => x.kick && x.kick(p)), peers:() => [], connected:() => true, leave:async () => { for(const p of T) await p.leave().catch(() => {}); }};
  godotRoom = () => { const gd = godotAdapter(), pa = peerAdapter(), mit = a => { a.teile = [{art:'gd'}]; return a; };
    return {join:async name => { if(!NET.isHost) return pa.join(name); const T = [], a = await gd.host().catch(e => { NET.ipErr = e.code || 'error'; return null; }); if(a) T.push(mit(a));
        const b = await pa.join(name).catch(e => { if(e.code === 'code_taken'){ if(a) a.leave(); throw e; } return null; }); if(b) T.push(b); NET.codeOk = !!b; if(!T.length) throw {code:NET.ipErr || 'error'}; return misch(T); }, joinIp:async ip => mit(await gd.joinIp(ip))}; };
  if(GODOT) NET.room = godotRoom();
  const erbe = L => misch(L.map(t => t.art === 'gd' ? gdTeil() : peerTeil(t.n)));
  /* ---------- was mitreist ---------- */
  const NAUS = new Set(['g', 'room', 'unsubs', 'hb', 'hello', 'ghbT', 'gtoT', 'gtoG', 'c3jw', 'dslogOn', 'c3hostOn', 'c3guestOn', 'c3jwOn']), LOKAL = ['mode', 'active', 'uiHero', 'postPick'], SV = ['slot', 'over', 'snap', 'snapRoom', 'curKey', 'cpKey', 'cp', 'lastRoom', 'note'];
  /* Werte, die nur beim Start gelesen werden: hat sich einer geaendert, seit die wartende Seite laedt, wird sie verworfen und neu geladen */
  const STARR = ['dc-options', 'abyssCardBack', 'abyssDiff', 'abyssDiffMods', 'abyssFxTiers', 'abyssFin', 'abyssEvColors', 'abyssMe'];
  const aus = (o, L) => { const r = {}; for(const k of L) if(o[k] !== undefined && typeof o[k] !== 'function') r[k] = o[k]; return r; };
  const netz = () => JSON.stringify(aus(NET, Object.keys(NET).filter(k => !NAUS.has(k)))), schnapp = () => { const t = c3SnapTake(); return JSON.stringify({v:t.v, S:t.S, x:t.x, hash:t.hash, room:t.room, phase:t.phase}); };
  const vollst = () => { const src = {}; for(const k of Object.keys(S)) if(!C3_SNAP_SKIP.has(k)) src[k] = S[k]; WX.miss = c3SnapEnc(src).miss.filter(m => !/\._svPrev$/.test(m)); return !WX.miss.length; };   // _svPrev (svfx.js): reine Anzeige, entsteht neu
  const meldungen = () => { try { const da = [...document.querySelectorAll('#achToasts .ach-tst:not(.out) b')].map(e => e.textContent); return [...ACH_DEFS.filter(d => da.includes(d.name)), ...ACH.q].map(d => d.id); } catch(e){ return []; } };
  const netzSetz = o => { const L = o.log || []; Object.assign(NET, o); NET.log = L.map(x => x || undefined); for(const g of Object.values(NET.guests || {})) if(g.seen) g.seen = performance.now(); };
  const einlesen = () => { ACH.d = null; META.d = null; try { storedSeen().forEach(k => SEEN.add(k)); } catch(e){} try { (JSON.parse(localStorage.getItem('abyssPrismSeen') || '[]') || []).forEach(k => GGSEEN.add(k)); } catch(e){} };
  /* ---------- Seite, die gerade dran ist ---------- */
  let zeiger = 0, tippte = 0, ruhe = 0, sperre = 0, id = 0, offen = null, verpasst = 0, karte = null, vorher = ''; addEventListener('pointerdown', () => { zeiger = 1; tippte = performance.now(); }, true); for(const t of ['pointerup', 'pointercancel', 'dragend', 'drop']) addEventListener(t, () => { zeiger = 0; tippte = performance.now(); }, true); addEventListener('keydown', () => { tippte = performance.now(); }, true);
  const deckel = () => [...document.querySelectorAll('#overlay.show, #menu.show, #heroSelect.show, #titleScreen.show, #viewer.show, #tipLayer .tipBub, .modal.show, dialog[open]')].find(e => e.getClientRects().length) || (document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName) ? document.activeElement : null);
  /* liegt irgendetwas ueber der Wegwahl (Event-Ergebnis, Kartenvorschau, Belohnungsflug, Fenster), wird gewartet: an 15 Stellen nachsehen, was oben liegt; durchlaessige Effekt-Ebenen stehen namentlich da */
  const verdeckt = () => { const R = document.getElementById('roomScreen'); if(!R || !R.classList.contains('show')) return 'no map'; if(verpasst < 6) for(const e of document.querySelectorAll('.evofx, .gxl, .gxfx, .gx-hold, #upPreview, .c3load')) if(e.childElementCount && e.getClientRects().length && getComputedStyle(e).opacity > .05) return 'effect ' + (e.id || e.getAttribute('class') || '').slice(0, 30);
    for(const x of [.12, .3, .5, .7, .88]) for(const y of [.2, .5, .8]){ const e = document.elementFromPoint(innerWidth * x, innerHeight * y); if(e && !R.contains(e) && e !== document.body && e !== document.documentElement && !e.contains(R)) return 'covered by ' + (e.id || String(e.className.baseVal === undefined ? e.className : e.className.baseVal) || e.tagName).slice(0, 40); } return ''; };
  const stoert = () => !S.runActive ? 'no run' : S.phase !== 'map' ? 'not on the map' : !c3SnapIdle() || C3SV.resuming || S.waiting ? 'busy' : S.paused ? 'paused' : window.TUTG && TUTG.on ? 'tutorial' : NET.lateJoin || NET.snapIn || NET.sync || Object.keys(NET.buf || {}).length ? 'syncing' : zeiger || performance.now() - tippte < 120 ? 'input' : '';
  /* weich: Spielstand steht schon fest, nur das Bild ist noch nicht ruhig. Die neue Seite darf sich dann schon vorbereiten, abgeloest wird erst, wenn auch das vorbei ist */
  const unruhig = () => deckel() ? 'window open' : !tonRuhig() ? 'music changing' : verdeckt();
/* mitten in einer Ueberblendung ist erlaubt: die alte Seite blendet das alte Lied selbst zu Ende aus, die neue spielt das neue ab dem naechsten Takt. Nur wenn das gewuenschte Lied noch gar nicht laeuft, wird gewartet */
  const tonRuhig = () => { const d = m3.dir; return !d || !d.cur || d.ctx.state !== 'running' || !d.want || d.want === d.cur.name; };
  const lied = () => { try { const d = m3.dir; return d && d.cur ? d.cur.name : null; } catch(e){ return null; } };
  const sichern = () => { for(const f of [() => achFlush(), () => metaFlush(), () => c3SaveNow(), () => alogSave()]) try { f(); } catch(e){} };
  WX.jetzt = () => { WX.ab = 0; };
  const lade = () => { WX.stand = 'laedt'; vorher = ''; WX.t0 = performance.now(); merk('loading a fresh page, this one is ' + Math.round(performance.now() / 6e4) + ' min old'); sichern(); WX.starr = JSON.stringify(aus(HU.ls(), STARR)); P({wx:'lade', vor:{biom:S.biome || null, lied:lied()}}); };
  HU.an.da = d => { if(WX.stand === 'laedt'){ WX.stand = 'bereit'; merk('fresh page ready after ' + d.ms + ' ms'); } };
  HU.an.aus = d => { if(HU.neu) return; merk('put off: ' + d.grund); WX.stand = ''; offen = null; sperre = performance.now() + (WX.warte == null ? 6e4 : WX.warte); };
  HU.an.lsvoll = d => merk('storage full: ' + d.q);
  const takt = () => { if(HU.neu || HU.tot || !WX.an) return; const jetzt = performance.now();
    if(!WX.stand){ karte = null; if(S.runActive && jetzt > WX.ab && jetzt > sperre && (S.phase === 'post' || S.phase === 'map') && !FASTFWD && !PREVIEW && !C3SV.resuming && !NET.lateJoin && !(window.TUTG && TUTG.on)) lade(); return; }
    /* Wegwahl verlassen, ohne dass es geklappt hat: Grund ins Protokoll, nach sechs verpassten wird die Effektregel gelockert (eine vergessene Ebene darf den Wechsel nie auf Dauer sperren) */
    if(S.phase === 'map'){ if(!karte || karte.r !== S.room) karte = {r:S.room, t:jetzt, g:''}; } else if(karte){ verpasst++; merk(`missed the map before room ${karte.r + 1} (${Math.round(jetzt - karte.t)} ms): ${karte.g || 'too short'}`); karte = null; }
    if(WX.stand === 'bereit') vorab();
    if(WX.stand === 'bereit'){ let g = stoert(); if(!g && karte && (karte.los || jetzt - karte.t > 3000)) g = unruhig(); WX.grund = g; if(g && karte && S.phase === 'map') karte.g = g; if(g){ ruhe = 0; return; } if(!ruhe){ ruhe = jetzt; return; } if(jetzt - ruhe < 60) return; ruhe = 0; if(karte) karte.los = 1; packen(); } };
  setInterval(takt, 60);
  function packen(){ try {
      if(JSON.stringify(aus(HU.ls(), STARR)) !== WX.starr){ merk('settings changed, loading again'); WX.stand = ''; P({wx:'verwirf', grund:'settings changed'}); return; }
      if(!vollst()){ merk('room ' + S.room + ' cannot be handed over: ' + WX.miss.slice(0, 3).join(', ')); WX.stand = 'gesperrt'; const r = S.room, w = setInterval(() => { if(S.room !== r || S.phase !== 'map'){ clearInterval(w); if(WX.stand === 'gesperrt') WX.stand = 'bereit'; } }, 500); return; }
      sichern(); offen = {id:++id, snap:schnapp(), t:performance.now()}; WX.stand = 'gibt';
      P({wx:'paket', id, p:{snap:offen.snap, net:netz(), teile:NET.g ? NET.g.teile : null, lokal:aus(S, LOKAL), sv:JSON.stringify(aus(C3SV, SV)), meta:META.run || null, nachRun:RS.afterResume, sid:CR.sid, lied:lied(), biom:S.biome || null}});
    } catch(e){ console.error('wechsel', e); merk('error ' + e); WX.stand = 'bereit'; sperre = performance.now() + 5000; } }
  /* Lied und Hintergrund-Biom schon vorher hinueberreichen, sobald sie sich aendern: das Laden der Instrumente dauert sonst laenger, als die Karte offen ist */
  function vorab(){ const l = (() => { try { const d = m3.dir; return d && d.want || lied(); } catch(e){ return null; } })(), k = (S.biome || '') + '|' + (l || ''); if(k === vorher) return; vorher = k; P({wx:'vorab', biom:S.biome || null, lied:l}); }
  HU.an.jetzt = d => { if(!offen || offen.id !== d.id) return; const j0 = performance.now(); let g = stoert(); if(!g && schnapp() !== offen.snap) g = 'state moved on';
    if(!offen.da){ offen.da = performance.now(); merk(`prepared in ${Math.round(offen.da - offen.t)} ms: ${d.d && d.d.zt || ''}`); }
    if(!g){ const u = unruhig(); if(u){ if(karte) karte.g = u; if(performance.now() - offen.da < 5000){ setTimeout(() => HU.an.jetzt(d), 60); return; } g = u; } }
    if(g){ offen = null; WX.stand = 'bereit'; merk('not yet: ' + g); P({wx:'nein', id:d.id, grund:g}); return; }
    const j1 = performance.now(), rest = {net:netz(), ach:meldungen(), crumbs:CR.crumbs.slice(-20), n:WX.n + 1, alt:Math.round(performance.now()), ms:Math.round(performance.now() - offen.t)}; let nach = 6000;
    try { const m = m3.dir, I = m && m.cur, A = AUDIO.state; if(I && m.ctx.state === 'running'){ const z = m.ctx.getOutputTimestamp ? m.ctx.getOutputTimestamp() : null, w = z && z.contextTime > 0 ? performance.timeOrigin + z.performanceTime + (I.t - z.contextTime) * 1000 : wand() + (I.t - m.ctx.currentTime) * 1000;
        rest.ton = {name:I.name, fi:I.fi, bar:I.bar, wand:w, want:A.want, opt:A.wantOpt || null}; nach = Math.max(nach, w - wand() + 4500); m.cur = null; m.want = null; m.music = async () => {}; A.onMusic = null; } } catch(e){ console.error('wechsel ton', e); }
    try { sichern(); if(CR.worker){ CR.worker.terminate(); CR.worker = null; } } catch(e){}
    rest.weg = `check ${Math.round(j1 - j0)}, save ${Math.round(performance.now() - j1)}`; P({wx:'ja', id:d.id, k:HU.k, rest, nachklang:nach}); HU.tot = true; WX.stand = 'abgeloest'; WX.dauer = rest.ms; dispatch = () => {}; };
  /* ---------- wartende Seite ---------- */
  const zwei = () => Promise.race([new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), W(600)]);
  /* die neue Seite liegt schon unter der alten: erst melden, wenn sie sechs Bilder hintereinander fluessig zeichnet (hoechstens 1,2 s), sonst staende beim Umschalten kurz das Bild */
  const glatt = () => new Promise(r => { const t0 = performance.now(); let vor = 0, gut = 0; setTimeout(r, 1300); (function b(t){ gut = vor && t - vor < 26 ? gut + 1 : 0; vor = t; if(gut >= 6 || performance.now() - t0 > 1200) return r(); requestAnimationFrame(b); })(0); });
  HU.an.vorab = async d => { try { m3Biome(d.biom); if(d.lied) await m3Prep([d.lied]); } catch(e){ console.error('wechsel', e); } };
  HU.an.nimm = async d => { const p = d.p, t0 = performance.now(), Z = []; let ok = false, grund = '', tz = t0; const zeit = n => { const t = performance.now(); Z.push(n + ' ' + Math.round(t - tz)); tz = t; }; try {
      HU.lsSetz(d.ls); einlesen(); const N = JSON.parse(p.net); if(NET.g) await leaveNet(); NET.me = N.me;
      /* Gast: erst der Raum, dann der Spielstand (joinGame verwirft einen laufenden Run); Host umgekehrt (die Spielerseite braucht die Gruppe) */
      const raum = async () => { if(!p.teile) return; const g = erbe(p.teile), alt = NET.room; NET.room = {join:async () => g, joinIp:async () => g}; if(N.isHost) await hostGame(true); else await joinGame(N.code); clearInterval(NET.hello); NET.room = alt; };
      zeit('settings'); if(!N.isHost) await raum(); zeit('room'); Object.assign(S, p.lokal); const sn = JSON.parse(p.snap); FASTFWD = false; C3SV.ohneSweep = true; try { ok = c3SnapApply(sn); } finally { C3SV.ohneSweep = false; } zeit('state');   /* gleiche Fassung, gleicher Stand: kein Edelstein-Durchgang (kostet spaet im Run 3 bis 5 s und koennte den Stand aendern) */ if(N.isHost) await raum(); zeit('room');
      Object.assign(S, p.lokal); netzSetz(N); STATE_HASH[NET.done] = sn.hash; Object.assign(C3SV, JSON.parse(p.sv)); C3SV.resuming = false; META.run = p.meta; RS.afterResume = p.nachRun;
      if(!ok) grund = 'state differs after restoring'; else { const x = schnapp(); WX.gleich = x === p.snap; if(!WX.gleich){ const a = JSON.parse(x), b = sn; WX.anders = Object.keys({...a.S.$o, ...b.S.$o}).filter(k => JSON.stringify(a.S.$o[k]) !== JSON.stringify(b.S.$o[k])); } }
      zeit('check'); try { hideOverlay(); } catch(e){} refreshUI(); zeit('screen'); document.querySelectorAll('#roomScreen, #roomScreen *').forEach(e => e.getAnimations().forEach(a => { try { if(a.effect.getComputedTiming().endTime !== Infinity) a.finish(); } catch(x){} }));
      if(ok && p.lied){ try { AUDIO.resume(); m3Biome(p.biom); await Promise.race([m3Prep([p.lied]), W(1500)]); } catch(e){} } zeit('music');
      await Promise.race([Promise.all([...document.images].filter(i => !i.complete).map(i => i.decode().catch(() => 0))), W(400)]); zeit('pictures');
      await zwei(); zeit('paint'); await glatt(); zeit('settle');
    } catch(e){ console.error('wechsel', e); ok = false; grund = String(e && e.message || e).slice(0, 120); } P({wx:'steht', id:d.id, ok, grund, ms:Math.round(performance.now() - t0), gleich:WX.gleich, zt:Z.join(', ')}); };
  function ton(m){ if(!m) return; const A = AUDIO.state, d = m3Dir(); if(!d) return; A.want = m.want; A.wantOpt = m.opt; d.want = m.want; d.wantOpt = m.opt || {}; m3.asked = Date.now(); const z = d.ctx.getOutputTimestamp ? d.ctx.getOutputTimestamp() : null;
    const t = z && z.contextTime > 0 ? z.contextTime + (m.wand - performance.timeOrigin - z.performanceTime) / 1000 : d.ctx.currentTime + (m.wand - wand()) / 1000, I = d.eng.start(m.name, t, {fi:m.fi, bar:m.bar}); for(let n = 0; I.t < d.ctx.currentTime + .03 && n < 400; n++){ const c = I.C.form[I.fi]; I.t += c.meter * 60 / c.bpm; if(++I.bar >= c.bars){ I.bar = 0; if(++I.fi >= I.C.form.length) I.fi = I.C.loop; } }
    I.out.gain.value = 1; d.cur = I; WX.ton = {vor:Math.round((I.t - d.ctx.currentTime) * 1000), fi:I.fi, bar:I.bar}; d.tick(d.ctx.currentTime); }
  HU.an.los = d => { const l0 = performance.now(), r = d.rest; HU.lsSetz(d.ls); einlesen(); try { ALOG.all = alogLoad(); ALOG.sess = ALOG.all[ALOG.all.length - 1] || ALOG.sess; } catch(e){} netzSetz(JSON.parse(r.net)); if(d.info) try { GD.info = JSON.parse(d.info); } catch(e){}
    HU.los(); HU.k = d.k; CR.sid = d.sid || CR.sid; CR.crumbs = r.crumbs; try { AUDIO.volumes(); WX.los = `read ${Math.round(performance.now() - l0)}`; const spaet = (r.ton && r.ton.wand - wand() > 900) ? 320 : 0, los = () => { const l1 = performance.now(); try { ton(r.ton); } catch(e){ console.error('wechsel ton', e); } WX.tonMs = Math.round(performance.now() - l1); }; if(spaet) setTimeout(los, spaet); else los(); /* erst die Ueberblendung zeigen, dann das Lied aufbauen (rund 50 ms); es setzt ohnehin erst am naechsten Takt ein */ } catch(e){ console.error('wechsel ton', e); }
    for(const m of d.folge) HU.nimm(m); WX.n = r.n; WX.ms = r.ms; WX.stand = ''; WX.start = performance.now(); merk(`took over in room ${S.room}, ${S.mode}, handover ${r.ms} ms, ${d.folge.length} messages passed on, old page: ${r.weg}, new page: ${WX.los}` + (WX.gleich ? '' : ', differs in ' + (WX.anders || []).slice(0, 5).join(','))); try { refreshUI(); } catch(e){}
    for(const i of r.ach || []) try { const a = ACH_DEFS.find(x => x.id === i); if(a) achToast(a); } catch(e){} setTimeout(() => { try { gc({type:'major', execution:'async'}); } catch(e){} }, 9000); };
  if(HU.neu) (async () => { if(document.readyState !== 'complete') await new Promise(r => addEventListener('load', r, {once:true})); await W(150); try { if(HU.vor && HU.vor.biom){ m3Biome(HU.vor.biom); if(HU.vor.lied) await m3Prep([HU.vor.lied]); } c3SnapReg(); } catch(e){ console.error('wechsel', e); } P({wx:'da'}); })();
} }
