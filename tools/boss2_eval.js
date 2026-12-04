// Balance-Simulation: node sim.js game.html startSeed nRuns party(comma) specIdx out.json
// Grenzen/Fortschritt (Umgebung): SIM_MAX_SEC=Sekunden je Lauf (Standard 1200), SIM_MAX_ROOM=Raum, ab dem abgebrochen wird (0 = keine Grenze),
// SIM_IDLE_SEC=max. Wartezeit je Aktion (Standard 120), SIM_PROGRESS=Datei für Fortschrittszeilen (Standard: stderr). out.json wird nach JEDEM Lauf geschrieben (Teilergebnisse bleiben erhalten).
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
let [,, file, bossS, partyS, seed0S, nS, out] = process.argv; const EVALF = process.env.EVALF;  // node bosssim.js game.html boss party(csv) seed0 n out.json
let specS='0';
const JOBS = null;
let html = fs.readFileSync(file, 'utf8').replace(/<script src="https:\/\/unpkg[^>]*><\/script>/, '');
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
 setTimeout(() => { w.eval(fs.readFileSync('/home/claude/dev/tools/sim_bot.js', 'utf8'));
  w.eval('OPT.speed = 1e7; hideTitle && hideTitle(); postFlow = function(){}; banner = async function(){}; if(process_fast){ floatText = function(){}; retrigger = function(){}; slashFx = function(){}; toast = function(){}; renderHand = function(){}; queueIncoming = function(){}; }'.replace('process_fast', process.env.FAST ? 'true' : 'false')); res(); }, 800); });
(async () => {
  const idle = async () => { for(let i = 0; i < 40000; i++){ if(!w.eval('busy()')) return true; await new Promise(r => setTimeout(r, 0)); } return false; };
  await mkDom(); const party = partyS.split(',');
  w.eval(`dispatch({t:'start', seed:3, roles:Object.fromEntries(${JSON.stringify(party)}.map(id => [id,'host'])), party:${JSON.stringify(party)}, specs:Object.fromEntries(${JSON.stringify(party)}.map(id=>[id,SPECS[id][0].id])), mode:'solo'})`); await idle();
  let g = 0; while(g++ < 300 && !['map','hero'].includes(w.eval('S.phase'))){ const a = w.eval('JSON.stringify(botStep(0))'); if(a === 'null') break; w.eval(`botApply(${a})`); await idle(); }
  w.eval(`(()=>{ S.biome='night'; BIOMES[S.biome].boss=${JSON.stringify(bossS)}; S.biomeIdx=0; S.room=8; window.__f = startFight('boss'); })()`); await idle();
  w.window.log = m => console.log(m);
  const code = fs.readFileSync(EVALF, 'utf8');
  const r = await w.eval(`(async()=>{ const out = []; const L = (...a) => out.push(a.map(x => typeof x === 'object' ? JSON.stringify(x) : String(x)).join(' ')); ${code}; return out.join(String.fromCharCode(10)); })()`);
  console.log(r); console.log('ERRS', errs.slice(0, 5)); process.exit(0);
})();
