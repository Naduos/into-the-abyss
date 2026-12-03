// Balance-Simulation: node sim.js game.html startSeed nRuns party(comma) specIdx out.json
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
let [,, file, seed0S, nS, partyS, specS, out] = process.argv;
const JOBS = seed0S === 'jobs' ? fs.readFileSync(nS, 'utf8').trim().split('\n').map(l => l.split(' ')) : null;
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
 setTimeout(() => { w.eval(fs.readFileSync(__dirname + '/sim_bot.js', 'utf8'));
  w.eval((process.env.EXTRA ? require('fs').readFileSync(process.env.EXTRA,'utf8') : '') + ';OPT.speed = 1e7; hideTitle && hideTitle(); postFlow = function(){}; banner = async function(){}; if(process_fast){ floatText = function(){}; retrigger = function(){}; slashFx = function(){}; toast = function(){}; renderHand = function(){}; queueIncoming = function(){}; }'.replace('process_fast', process.env.FAST ? 'true' : 'false')); res(); }, 800); });
(async () => {
  const idle = async () => { for(let i = 0; i < 40000; i++){ if(!w.eval('busy()')) return true; await new Promise(r => setTimeout(r, 0)); } return false; };
  const res = [];
  const N = JOBS ? JOBS.length : +nS;
  for(let r = 0; r < N; r++){
    if(JOBS){ partyS = JOBS[r][0]; specS = JOBS[r][1]; }
    if(dom) dom.window.close(); await mkDom();   // jeder Lauf in frischem Fenster (keine Timer/Zustände aus dem Vorlauf)
    const party = partyS.split(',');
    const seed = JOBS ? +JOBS[r][2] : +seed0S + r;
    w.eval(`BOTSTATE.stuck = {}; dispatch({t:'start', seed:${seed}, roles:Object.fromEntries(${JSON.stringify(party)}.map(id => [id,'host'])), party:${JSON.stringify(party)}, specs:Object.fromEntries(${JSON.stringify(party)}.map(id=>[id,SPECS[id][0].id])), mode:'solo'})`);
    await idle();
    let steps = 0, stuck = false; const bio = [];
    while(steps < 20000){
      const a = w.eval(`JSON.stringify(botStep(${specS.includes(',') ? '[' + specS + ']' : +specS}))`);
      if(a === 'null') break;
      if(w.eval('S.room') >= +(process.env.CAP||999)) break;
      w.eval(`botApply(${a})`); steps++;
      if(!(await idle())){ stuck = true; break; }
      w.eval('botDigest()');
    }
    const info = JSON.parse(w.eval(`JSON.stringify({room:S.room, phase:S.phase, biomes:S.biomesSeen, affix:S.affix, specs:heroList().map(h => h.spec), st:Object.fromEntries(Object.entries(S.stats.run).map(([k,v])=>[S.heroes[k]?S.heroes[k].spec:k,v])), hp:heroList().map(h=>h.dead?0:h.hp), exo:window.__exo||null, m:window.__m||null, fights:S.fight, ev:S.event ? JSON.stringify(S.event).slice(0,600) : null, deadIn:S.special ? S.special.name : (S.enemies||[]).map(e=>e.name).join('+')})`));
    info.seed = seed; info.party = party; info.steps = steps; info.stuck = stuck; info.errs = errs.splice(0);
    res.push(info);
  }
  fs.writeFileSync(out, JSON.stringify(res));
  process.exit(0);
})();
