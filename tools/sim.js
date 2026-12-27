// Balance-Simulation: node sim.js game.html startSeed nRuns party(comma) specIdx out.json
// Metaprogression: Jobliste 4. Spalte = JSON {heroId:[nodeIds]} (oder Umgebung SIM_META); SIM_METARAW=1 laesst Knoten ohne Startanbindung zu.
// Grenzen/Fortschritt (Umgebung): SIM_MAX_SEC=Sekunden je Lauf (Standard 1200), SIM_MAX_ROOM=Raum, ab dem abgebrochen wird (0 = keine Grenze),
// SIM_BOT=2 lädt zusätzlich sim_bot2.js (starker Bot, siehe tools/BOT.md). SIM_LITE=0 schaltet die schnelle Anzeige ab (Standard: updateUnit ohne DOM-Teil, ca. 3x schneller).
// SIM_IDLE_SEC=max. Wartezeit je Aktion (Standard 120), SIM_PROGRESS=Datei für Fortschrittszeilen (Standard: stderr). out.json wird nach JEDEM Lauf geschrieben (Teilergebnisse bleiben erhalten).
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
let [,, file, seed0S, nS, partyS, specS, out] = process.argv;
const JOBS = seed0S === 'jobs' ? fs.readFileSync(nS, 'utf8').trim().split('\n').map(l => l.split(' ')) : null;
let html = fs.readFileSync(file, 'utf8').replace(/<script src="https:\/\/unpkg[^>]*><\/script>/, '');
const LITE = process.env.SIM_LITE !== '0';
if(LITE){ const A = /function updateUnit\(u\)\{ if\(PREVIEW\) return;\s*dmSyncTaunted\(u\);\s*if\(u\) (?:setTimeout\(\(\) => syncRage\(u\), 0\)|rageSpaet\(u\));\s*const el = u\.el; if\(!el\) return;/; if(A.test(html)) html = html.replace(A, m => m + '\n  if(window.SIM_LITE) return;'); else process.stderr.write('SIM_LITE: updateUnit-Muster fehlt, langsamer Modus\n'); }   // 15.12.: Muster ohne feste Einrückung (shrink_svg entfernt sie)
if(LITE){ const A = 'function refreshUI(){ if(PREVIEW) return;'; if(html.includes(A)) html = html.replace(A, A + '\n  if(window.SIM_LITE){ heroList().forEach(updateUnit); return; }'); }   // Kopfzeile/Hand/Knöpfe neu zeichnen entfällt, die Status-Abgleiche in updateUnit bleiben
{ const A = 'function citPlaceRider(){\n  try { if(PREVIEW) return;'; if(html.includes(A)) html = html.replace(A, 'function citPlaceRider(){\n  try { if(PREVIEW || window.SIM_LITE) return;'); }   // Reiter-Platzierung (Grimhorn): nur Layout, getComputedStyle je Frame (in jsdom Minuten pro Zug)
const BOT2 = process.env.SIM_BOT === '2';
const errs = [];
const vc = new VirtualConsole();
vc.on('error', (...a) => errs.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0,3).join(' | ') : String(x)).join(' ').slice(0, 400)));
vc.on('jsdomError', e => { if(!/Not implemented/.test(e.message)) errs.push('JSDOM ' + e.message.slice(0, 300) + (e.detail && e.detail.stack ? ' | ' + String(e.detail.stack).split('\n').slice(1, 4).join(' | ').slice(0, 300) : '')); });
let dom, w;
const mkDom = () => new Promise(res => { dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, beforeParse(win){ require('./jsdom_stub.js')(win); win.__SIM = process.env.SIM_LITE !== '0';
  { const P = win.SVGElement.prototype, M = () => ({a:1, b:0, c:0, d:1, e:0, f:0, inverse(){ return M(); }, multiply(){ return M(); }, translate(){ return M(); }, scale(){ return M(); }, rotate(){ return M(); }});   // 27.12.: Bildmasse fuer die Angriffs-/Kartenanimationen, sonst bricht der Gegnerzug mit einem Fehler ab
    const vb = {get(){ const [x, y, width, height] = (this.getAttribute('viewBox') || '0 0 100 100').split(/[ ,]+/).map(Number); return {baseVal:{x, y, width, height}, animVal:{x, y, width, height}}; }, configurable:true};
    if(!('viewBox' in P)) Object.defineProperty(P, 'viewBox', vb);
    for(const n of ['getBBox', 'getScreenCTM', 'getCTM']) if(!P[n]) P[n] = n === 'getBBox' ? () => ({x:0, y:0, width:10, height:10}) : M;
    if(!P.getPointAtLength){ P.getPointAtLength = () => ({x:0, y:0}); P.getTotalLength = () => 10; }
    if(!P.createSVGPoint) P.createSVGPoint = () => ({x:0, y:0, matrixTransform(){ return this; }}); }   // jsdom kennt keine Web Animations
  win.Element.prototype.animate = function(){ const a = {onfinish:null, oncancel:null, cancel(){}, finish(){}, play(){}, pause(){}, reverse(){}, playbackRate:1, currentTime:0, effect:null}; a.finished = Promise.resolve(a); setTimeout(() => { if(a.onfinish) a.onfinish(); }, 0); return a; };
  win.Element.prototype.getAnimations = function(){ return []; }; win.document.getAnimations = () => [];
} });
w = dom.window;
 setTimeout(() => { w.eval(fs.readFileSync(__dirname + '/sim_bot.js', 'utf8')); if(BOT2) w.eval(fs.readFileSync(__dirname + '/' + (process.env.SIM_BOT2FILE || 'sim_bot2.js'), 'utf8')); if(LITE){ w.eval('window.SIM_LITE = true'); w.eval(`try { M3.prepare = async () => {}; } catch(e){} for(const [n, L] of [['ENATK', ['strike', 'ready', 'rig']], ['HATK', ['strike', 'play', 'fx']], ['CANIM', ['play', 'strike']], ['KFX', ['sync']], ['DRFX', ['sync']]]) try { const o = eval(n); for(const k of L) if(typeof o[k] === 'function') o[k] = () => null; } catch(e){}`);   /* 27.12.: Musik und reine Effekte nicht mitrechnen */ const cs = new w.Proxy({getPropertyValue: () => ''}, {get: (t, k) => k in t ? t[k] : ''}); w.getComputedStyle = () => cs; }   // Layout-/Animationsschleifen (rAF) fragen sonst je Frame teure jsdom-Styles ab if(process.env.SIM_TRACE) w.B2TRACE = m => fs.writeFileSync(process.env.SIM_TRACE, m);
  w.eval('if(typeof fitEnemySide === "function") fitEnemySide = function(){};');   // reine Layout-Anpassung (getComputedStyle in jsdom sehr teuer, ~60 % der Zeit)
  if(process.env.SIM_DIFF === 'nightmare') w.eval('window.nmBlock = function(){ return ""; };');   // Nightmare ist im Profil erst nach einem Hard-Sieg frei: im Sim freischalten (sonst faellt die Auswahl still auf hard)
  if(process.env.SIM_CW === '1') w.eval('if(typeof cwUnlock === "function") cwUnlock();');   // Chainweaver ist gesperrt: nur im privaten Sim freischalten
  if(process.env.SIM_RB === '1') w.eval('if(typeof rbUnlock === "function") rbUnlock();');   // Runebinder ist gesperrt: nur im privaten Sim freischalten (nur mit SIM_RB=1)
  if(process.env.SIM_METARAW === '1') w.eval('metaSanitize = function(ids){ return Array.isArray(ids) ? ids.slice() : []; };');   // Einzelknoten-Messung: Knoten ohne Anbindung an den Start erlauben
  w.eval('window.RUNWON = false; BOTSTATE.hs = {}; { const _rw = runWon; runWon = function(){ window.RUNWON = true; return _rw.apply(this, arguments); }; }');
  w.eval('OPT.speed = 1e7; hideTitle && hideTitle(); postFlow = function(){}; banner = async function(){}; if(process_fast){ floatText = function(){}; retrigger = function(){}; slashFx = function(){}; toast = function(){}; renderHand = function(){}; queueIncoming = function(){}; }'.replace('process_fast', process.env.FAST ? 'true' : 'false')); res(); }, 800); });
(async () => {
  // Event-Klicksperre (ev2/c30/evlock.js): nach jeder Event-Aktion verwirft das Spiel weitere Event-Aktionen, bis der Bildschirm neu
  // aufgebaut ist (mind. 400 ms Echtzeit). busy() kennt die Sperre nicht -> der Bot schickte die naechste Aktion sofort, sie wurde verworfen,
  // und nach 160 verworfenen Versuchen blieb der Lauf im Event haengen. Darum auch auf die freie Sperre warten (wie ein Spieler).
  const BUSY = 'busy() || (S.phase === "event" && typeof EVLK !== "undefined" && (EVLK.tryRelease(), EVLK.state() !== "idle"))';
  const idle = async () => { const te = Date.now() + 1000 * +(process.env.SIM_IDLE_SEC || 120); for(let i = 0; i < 40000 && Date.now() < te; i++){ if(!w.eval(BUSY)) return true; await new Promise(r => setTimeout(r, 0)); } return false; };   // hängende Aktion: nach SIM_IDLE_SEC als stuck melden
  const res = [];
  const MAX_SEC = +(process.env.SIM_MAX_SEC || 1200), MAX_ROOM = +(process.env.SIM_MAX_ROOM || 0);
  const prog = m => { const l = new Date().toISOString().slice(11, 19) + ' ' + m + '\n'; if(process.env.SIM_PROGRESS) fs.appendFileSync(process.env.SIM_PROGRESS, l); else process.stderr.write(l); };
  const N = JOBS ? JOBS.length : +nS;
  for(let r = 0; r < N; r++){
    if(JOBS){ partyS = JOBS[r][0]; specS = JOBS[r][1]; }
    if(dom) dom.window.close(); await mkDom();   // jeder Lauf in frischem Fenster (keine Timer/Zustände aus dem Vorlauf)
    const party = partyS.split(',');
    const seed = JOBS ? +JOBS[r][2] : +seed0S + r;
    w.eval(`BOTSTATE.stuck = {}; dispatch({t:'start', seed:${seed}, roles:Object.fromEntries(${JSON.stringify(party)}.map(id => [id,'host'])), party:${JSON.stringify(party)}, specs:Object.fromEntries(${JSON.stringify(party)}.map((id,i)=>[id,(SPECS[id][${JSON.stringify(String(specS).split(',').map(Number))}[i] || 0] || SPECS[id][0]).id])), mode:'solo', difficulty:${JSON.stringify(process.env.SIM_DIFF || 'normal')}, diffMods:${JSON.stringify((process.env.SIM_MODS || '').split(',').filter(Boolean))}, meta:${JSON.stringify(JOBS && JOBS[r][3] ? JSON.parse(JOBS[r][3]) : (process.env.SIM_META ? JSON.parse(process.env.SIM_META) : {}))}})`);   // Spec je Held: Liste "1,0,2" = Index je Held in Party-Reihenfolge (ein Wert = für alle)
    await idle();
    let steps = 0, stuck = false, limit = null, nullN = 0; const bio = [];
    const t0 = Date.now(); let tLast = t0;
    while(steps < 20000){
      if(steps % 100 === 0 && steps){ const t = Date.now(); prog(`seed${seed} step${steps} room${w.eval('S.room')} ${((t - tLast) / 1000).toFixed(1)}s/100 total ${Math.round((t - t0) / 1000)}s`); tLast = t; }
      if((Date.now() - t0) / 1000 > MAX_SEC){ limit = 'time'; break; }
      if(MAX_ROOM && w.eval('S.room || 0') >= MAX_ROOM){ limit = 'room'; break; }
      const a = await w.eval(`Promise.resolve(botStep(${specS.includes(',') ? '[' + specS + ']' : +specS})).then(x => JSON.stringify(x === undefined ? null : x))`);
      if(a === 'null' && /^(enemy|fight|player)$/.test(w.eval('S.phase')) && nullN < 400){ nullN++; await new Promise(r => setTimeout(r, 25)); await idle(); continue; }   // das Spiel wartet kurz per Timer (Anzeige), obwohl busy() frei ist: bis zu 10 s weiter fragen
      if(a !== 'null') nullN = 0;
      if(a === 'null'){ try { prog(`seed${seed} botStep=null in Phase ${w.eval('S.phase')} Raum ${w.eval('S.room')} Event ${w.eval('S.event ? S.event.type + "/" + S.event.stage : "-"')}`); } catch(e){} break; }
      if(process.env.SIM_TRACE) fs.writeFileSync(process.env.SIM_TRACE, 'apply ' + a + '\n' + w.eval(`(()=>{ try { const a = ${a}; const h = S.heroes[a.h]; const c = h && h.hand.find(x => x.id === a.card); return c ? c.key + ' ' + JSON.stringify(stats(c)).slice(0,300) : ''; } catch(e){ return '' } })()`) + '\n' + w.eval('JSON.stringify({room:S.room, round:S.round, ph:S.phase, E:(S.enemies||[]).map(e=>[e.name,e.elk,e.hp,e.dead,e.intent&&e.intent.name,Object.keys(e.status||{}).join(",")]), H:heroList().map(h=>[h.spec,h.hp,h.dead,h.turnDone,Object.keys(h.status||{}).join(",")])})'));
      w.eval(`botApply(${a})`); steps++;
      if(!(await idle())){ stuck = true; break; }
      { const dg = w.eval('botDigest()'); if(process.env.SIM_DIGEST) fs.appendFileSync(process.env.SIM_DIGEST, dg.replace(/"uid":\d+,?/, '') + '\n'); }   // SIM_DIGEST=Datei: Zustand nach jedem Schritt (Determinismus-Prüfung)
    }
    const info = JSON.parse(w.eval(`JSON.stringify({room:S.room, phase:S.phase, won:!!window.RUNWON, healDiag:BOTSTATE.heal || null, biomes:S.biomesSeen, affix:S.affix, specs:heroList().map(h => h.spec), fights:S.fight, rounds:(S.rs && S.rs.rounds) || 0, kN:S.rs && S.rs.kN, kE:S.rs && S.rs.kE, kB:S.rs && S.rs.kB, runStats:heroList().map(h => { const o = (S.stats && S.stats.run && S.stats.run[h.id]) || {}, d = o.det || {}, hl = d.heal || {}, bk = d.block || {}, ex = (S.rs && S.rs.h && S.rs.h[h.id]) || {}; const bs = (BOTSTATE.hs && BOTSTATE.hs[h.id]) || {}; return {id:h.id, spec:h.spec, dmg:o.dmg||0, heal:o.heal||0, healSelf:hl.self||0, healOth:hl.others||0, block:o.block||0, blockOth:bk.others||0, debuff:o.debuff||0, buff:o.buff||0, taken:ex.taken||0, falls:ex.falls||0, plays:bs.plays||0, st:bs.st||{}, hp:h.hp, maxHp:h.maxHp, deck:h.deck.length, dead:!!h.dead}; }), ev:S.event ? JSON.stringify(S.event).slice(0,600) : null, deadIn:S.special ? S.special.name : (S.enemies||[]).map(e=>e.name).join('+')})`));
    if(BOT2){ const b = JSON.parse(w.eval('JSON.stringify({use:B2.use, mech:B2.mech, sims:B2.sims, simMs:Math.round(B2.simMs), dec:B2.dec})')); info.bot2 = b; if(process.env.SIM_B2LOG) fs.writeFileSync(process.env.SIM_B2LOG + '_' + seed + '.txt', w.eval('B2.log.join("\\n")')); }
    try { info.diff = w.eval('S.difficulty'); info.mods = w.eval('S.diffMods'); const lb = w.eval('lbBuild(!!window.RUNWON)'); info.score = lb && lb.run ? lb.run.score : null; info.dm = w.eval('S.diffMult || 0'); } catch(e){ info.scoreErr = String(e).slice(0, 100); }
    info.seed = seed; info.party = party; info.steps = steps; info.stuck = stuck; info.limit = limit; info.sec = Math.round((Date.now() - t0) / 1000); info.errs = errs.splice(0);
    res.push(info);
    fs.writeFileSync(out, JSON.stringify(res));
    prog(`seed${seed} fertig: ${steps} Schritte, Raum ${info.room}, ${info.phase}, ${info.sec}s${limit ? ' (Grenze ' + limit + ')' : ''}${stuck ? ' STUCK' : ''}`);
  }
  fs.writeFileSync(out, JSON.stringify(res));
  process.exit(0);
})();
