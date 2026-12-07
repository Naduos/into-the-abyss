// Determinismus gegen Timing: gleicher Seed + gleiche Bot-Aktionen bei verschiedenem OPT.speed -> gleicher stateHash nach jedem Schritt.
// Zusätzlich: rng() (Spiel-Zufall) darf nie synchron in setTimeout/setInterval/requestAnimationFrame/onfinish-Callbacks gezogen werden
// (Anzeige-Zufall gehört auf Math.random, sonst Koop-Desync / nicht deterministische Replays; Fall 07.12.: Diss-Rapper-Wortblase).
// Aufruf: node tests/rng_timing.js [game.html] [Schritte]   (Standard /home/claude/src/game.html, 120) -> "rng_timing ok" bzw. FAIL + Exitcode 1
const fs = require('fs');
const { JSDOM, VirtualConsole } = require(__dirname + '/../tools/node_modules/jsdom');
const file = process.argv[2] || '/home/claude/src/game.html', STEPS = +(process.argv[3] || 120);
const html = fs.readFileSync(file, 'utf8').replace(/<script src="https:\/\/unpkg[^>]*><\/script>/, '');
const JOBS = [   // Party, Spec-Index je Held, Seed (Diss Rapper = singer[1])
  {party:['singer', 'knight', 'mage', 'brawler'], spec:[1, 0, 0, 0], seed:4711},
  {party:['singer', 'ranger', 'soulbinder', 'eldritch'], spec:[1, 1, 1, 1], seed:815},
];
function run(job, speed){ return new Promise(done => {
  const timerHits = [];
  const dom = new JSDOM(html, { runScripts:'dangerously', pretendToBeVisual:true, virtualConsole:new VirtualConsole(), beforeParse(win){
    win.__TMR = 0;
    const wrap = f => typeof f !== 'function' ? f : function(){ win.__TMR++; try { return f.apply(this, arguments); } finally { win.__TMR--; } };
    const st = win.setTimeout.bind(win), si = win.setInterval.bind(win), raf = win.requestAnimationFrame.bind(win);
    win.setTimeout = (f, d, ...a) => st(wrap(f), d, ...a); win.setInterval = (f, d, ...a) => si(wrap(f), d, ...a); win.requestAnimationFrame = f => raf(wrap(f));
    win.Element.prototype.animate = function(){ const a = {onfinish:null, oncancel:null, cancel(){}, finish(){}, play(){}, pause(){}, reverse(){}, playbackRate:1, currentTime:0, effect:null}; a.finished = Promise.resolve(a); st(wrap(() => { if(a.onfinish) a.onfinish(); }), 0); return a; };
    win.Element.prototype.getAnimations = function(){ return []; }; win.document.getAnimations = () => [];
    win.__rngTimer = s => { if(timerHits.length < 5) timerHits.push(s.split('\n').slice(2, 5).map(x => x.trim()).join(' < ')); };
  } });
  const w = dom.window;
  setTimeout(async () => {
    w.eval(fs.readFileSync(__dirname + '/../tools/sim_bot.js', 'utf8'));
    w.eval('{ const _r = rng; rng = function(){ if(window.__TMR && !PREVIEW) __rngTimer(new Error().stack); return _r(); }; }');
    w.eval('if(typeof fitEnemySide === "function") fitEnemySide = function(){};');
    w.eval(`OPT.speed = ${speed}; hideTitle && hideTitle(); postFlow = function(){}; banner = async function(){};`);
    const P = JSON.stringify(job.party), SP = JSON.stringify(job.spec);
    w.eval(`BOTSTATE.stuck = {}; dispatch({t:'start', seed:${job.seed}, roles:Object.fromEntries(${P}.map(id => [id,'host'])), party:${P}, specs:Object.fromEntries(${P}.map((id,i)=>[id,(SPECS[id][${SP}[i]] || SPECS[id][0]).id])), mode:'solo'})`);
    const idle = async () => { for(let i = 0; i < 30000; i++){ if(!w.eval('busy()')) return true; await new Promise(r => setTimeout(r, 1)); } return false; };
    await idle();
    const hashes = [];
    for(let s = 0; s < STEPS; s++){
      const a = w.eval(`JSON.stringify(botStep(${SP}))`);
      if(!a || a === 'null') break;
      w.eval(`botApply(${a})`);
      if(!(await idle())) { hashes.push('stuck'); break; }
      hashes.push(w.eval('stateHash()') + ' r' + w.eval('S.room'));
    }
    await new Promise(r => setTimeout(r, 1500));   // späte Anzeige-Timer noch abwarten (werden mitgeprüft)
    const diss = w.eval('(S.heroes.singer && S.heroes.singer.spec) || ""');
    dom.window.close(); done({hashes, timerHits, diss});
  }, 800);
}); }
(async () => {
  let bad = 0;
  for(const job of JOBS){
    const A = await run(job, 1e7), B = await run(job, 3);
    const n = Math.min(A.hashes.length, B.hashes.length); let k = 0; while(k < n && A.hashes[k] === B.hashes[k]) k++;
    const same = k === n && A.hashes.length === B.hashes.length;
    console.log(`${job.party.join(',')} seed ${job.seed} (${A.diss}): ${A.hashes.length}/${B.hashes.length} Schritte, ${same ? 'gleich' : 'ABWEICHUNG ab Schritt ' + k + ' (' + A.hashes[k] + ' vs ' + B.hashes[k] + ')'}, rng in Timern: ${A.timerHits.length + B.timerHits.length}`);
    for(const t of [...A.timerHits, ...B.timerHits].slice(0, 3)) console.log('  rng im Timer: ' + t);
    if(!same || A.timerHits.length || B.timerHits.length || A.hashes.length < 10) bad++;
  }
  console.log(bad ? 'rng_timing FAIL' : 'rng_timing ok'); process.exit(bad ? 1 : 0);
})();
