// Balance-Simulation: node sim.js game.html startSeed nRuns party(comma) specIdx out.json
process.on("uncaughtException", e => { if(!/_location|jsdom/.test(String(e && e.stack))) { console.error(e); process.exit(1); } });
// Grenzen/Fortschritt (Umgebung): SIM_MAX_SEC=Sekunden je Lauf (Standard 1200), SIM_MAX_ROOM=Raum, ab dem abgebrochen wird (0 = keine Grenze),
// SIM_IDLE_SEC=max. Wartezeit je Aktion (Standard 120), SIM_PROGRESS=Datei für Fortschrittszeilen (Standard: stderr). out.json wird nach JEDEM Lauf geschrieben (Teilergebnisse bleiben erhalten).
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
let [,, file, bossS, partyS, seed0S, nS, out] = process.argv;  // node bosssim.js game.html boss party(csv) seed0 n out.json
let specS='0';
const JOBS = null;
let html = fs.readFileSync(file, 'utf8').replace(/<script src="https:\/\/unpkg[^>]*><\/script>/, '');
const LITE = process.env.SIM_LITE !== '0';
if(LITE){ const A = /function updateUnit\(u\)\{ if\(PREVIEW\) return;\s*dmSyncTaunted\(u\);\s*if\(u\) setTimeout\(\(\) => syncRage\(u\), 0\);\s*const el = u\.el; if\(!el\) return;/; if(A.test(html)) html = html.replace(A, m => m + '\n  if(window.SIM_LITE) return;'); else process.stderr.write('SIM_LITE: updateUnit-Muster fehlt, langsamer Modus\n'); }   // 15.12.: Muster ohne feste Einrückung (shrink_svg entfernt sie)
if(LITE){ const A = 'function refreshUI(){ if(PREVIEW) return;'; if(html.includes(A)) html = html.replace(A, A + '\n  if(window.SIM_LITE){ heroList().forEach(updateUnit); return; }'); }   // Kopfzeile/Hand/Knöpfe neu zeichnen entfällt, die Status-Abgleiche in updateUnit bleiben
{ const A = 'function citPlaceRider(){\n  try { if(PREVIEW) return;'; if(html.includes(A)) html = html.replace(A, 'function citPlaceRider(){\n  try { if(PREVIEW || window.SIM_LITE) return;'); }   // Reiter-Platzierung (Grimhorn): nur Layout, getComputedStyle je Frame (in jsdom Minuten pro Zug)
const errs = [];
const vc = new VirtualConsole();
vc.on('error', (...a) => errs.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0,3).join(' | ') : String(x)).join(' ').slice(0, 400)));
vc.on('jsdomError', e => { if(!/Not implemented/.test(e.message)) errs.push('JSDOM ' + e.message.slice(0, 300)); });
let dom, w;
const mkDom = () => new Promise(res => { dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, beforeParse(win){   // jsdom kennt keine Web Animations
  win.Element.prototype.animate = function(){ const a = {onfinish:null, oncancel:null, cancel(){}, finish(){}, play(){}, pause(){}, reverse(){}, playbackRate:1, currentTime:0, effect:null}; a.finished = Promise.resolve(a); setTimeout(() => { if(a.onfinish) a.onfinish(); }, 0); return a; };
  win.Element.prototype.getAnimations = function(){ return []; }; win.document.getAnimations = () => [];
} });
w = dom.window;
 setTimeout(() => { w.eval(fs.readFileSync(__dirname + '/sim_bot.js', 'utf8')); if(LITE){ w.eval('window.SIM_LITE = true; if(typeof fitEnemySide === "function") fitEnemySide = function(){};'); const cs = new w.Proxy({getPropertyValue: () => ''}, {get: (t, k) => k in t ? t[k] : ''}); w.getComputedStyle = () => cs; }
  w.eval('OPT.speed = 1e7; hideTitle && hideTitle(); postFlow = function(){}; banner = async function(){}; if(process_fast){ floatText = function(){}; fitEnemySide = function(){}; retrigger = function(){}; slashFx = function(){}; toast = function(){}; renderHand = function(){}; queueIncoming = function(){}; if(FASTER_ON){ updateUnit = function(){}; refreshUI = function(){}; updateIncoming = function(){}; updateCounters = function(){}; syncRage = function(){}; } }'.replace('process_fast', process.env.FAST ? 'true' : 'false').replace('FASTER_ON', process.env.FASTER ? 'true' : 'false')); res(); }, 800); });
(async () => {
  const idle = async () => { const te = Date.now() + 1000 * 60; for(let i = 0; i < 40000 && Date.now() < te; i++){ if(!w.eval('busy()')) return true; await new Promise(r => setTimeout(r, 0)); } return false; };
  const res = [];
  for(let r = 0; r < +nS; r++){
    if(dom) dom.window.close(); await mkDom();
    const party = partyS.split(','); const seed = +seed0S + r;
    w.eval(`BOTSTATE.stuck = {}; dispatch({t:'start', seed:${seed}, roles:Object.fromEntries(${JSON.stringify(party)}.map(id => [id,'host'])), party:${JSON.stringify(party)}, specs:Object.fromEntries(${JSON.stringify(party)}.map(id=>[id,(SPECS[id][${(seed % 2)}] || SPECS[id][0]).id])), mode:'solo'})`);
    await idle();
    let g = 0; while(g++ < 300 && !['map','hero'].includes(w.eval('S.phase'))){ const a = w.eval('JSON.stringify(botStep(0))'); if(a === 'null') break; w.eval(`botApply(${a})`); await idle(); }
    if(process.env.BOSS_FOCUS) w.eval(`window.BOT_FOCUS = ${JSON.stringify(process.env.BOSS_FOCUS)}`);
    process.stderr.write("pre-fight phase "+w.eval("S.phase")+" g"+g+"\n");
    const bonus = +(process.env.BOSS_BONUS || 0);
    w.eval(`(()=>{ S.biome=${JSON.stringify(process.env.BOSS_BIOME || 'night')}; BIOMES[S.biome].boss=${JSON.stringify(bossS)}; S.biomeIdx=${+(process.env.BOSS_TIER || 0)}; S.room=${+(process.env.BOSS_ROOM || 8)}; for(const h of heroList()){ h.maxHp=Math.round(h.maxHp*${1 + bonus}); h.hp=h.maxHp; } window.__hp0 = heroList().reduce((a,h)=>a+h.hp,0); window.__fight = startFight('boss'); })()`);
    await idle();
    let steps = 0, stuck = false, rounds = 0, bossHp = null, lost = 0, prevHp = +w.eval('window.__hp0');
    const t0 = Date.now();
    while(steps < 6000 && Date.now() - t0 < 1000 * +(process.env.BOSS_CAP || 300)){
      const ph = w.eval("S.phase"); if(steps % 20 === 0) process.stderr.write(`  step${steps} ph=${ph} round=${w.eval("S.round")} t=${Date.now()-t0}\n`);
      if(['won','lost','post','map','deeper','biome'].includes(ph) || (ph === 'gameover')) break;
      let a = w.eval(`JSON.stringify(botStep(0))`);
      if(a === 'null'){ if(['hero','enemy','fight'].includes(ph)){ await new Promise(r => setTimeout(r, 5)); steps++; if(!(await idle())){ stuck = true; break; } continue; } break; }
      w.eval(`botApply(${a})`); steps++;
      if(!(await idle())){ stuck = true; break; }
      w.eval('botDigest()');
      { const cur = +w.eval('heroList().reduce((a,h)=>a+Math.max(0,h.hp),0)'); if(cur < prevHp) lost += prevHp - cur; prevHp = cur; }
    }
    const info = JSON.parse(w.eval(`JSON.stringify({phase:S.phase, round:S.round, hp:heroList().reduce((a,h)=>a+Math.max(0,h.hp),0), hp0:window.__hp0, bs:(S.enemies||[]).filter(e=>e.boss).map(e=>[e.hp,e.maxHp,e.phase||0,e.dead?1:0]), dead:heroList().filter(h=>h.dead).length})`));
    info.seed = seed; info.bname = bossS; info.n = party.length; info.stuck = stuck; info.lost = lost; info.timeout = !['won','lost','post','map','deeper','biome'].includes(info.phase); info.sec = Math.round((Date.now()-t0)/1000); info.errs = errs.splice(0).slice(0,3);
    info.win = !!(info.bs.length && info.bs.every(b => b[3])) || ['won','post','map','deeper','biome'].includes(info.phase);
    res.push(info); fs.writeFileSync(out, JSON.stringify(res));
    process.stderr.write(`${bossS} n${party.length} seed${seed} ${info.win ? 'WIN' : 'LOSS'} r${info.round} hp ${info.hp}/${info.hp0} ph:${info.phase}${stuck ? ' STUCK' : ''}\n`);
  }
  process.exit(0);
})();
