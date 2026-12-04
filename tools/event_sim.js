// Event-Gegner-Sim (Kopie von elite_sim.js): node event_sim.js game.html jobs.txt out.json  (Zeile: fight nHelden seed [off])
// Elite-Balance-Sim: ein Elitekampf pro Job (Bot spielt, Starterdecks), gleiche Seeds fuer vorher/nachher.
// node elite_sim.js game.html jobs.txt out.json   (Zeile: eliteKey nHelden seed)   Umgebung: ES_MAX_ROUNDS (40), ES_IDLE_SEC (60)
const fs = require('fs');
const { JSDOM, VirtualConsole } = require(__dirname + '/node_modules/jsdom');
const [,, file, jobsF, out] = process.argv;
const JOBS = fs.readFileSync(jobsF, 'utf8').trim().split('\n').filter(Boolean).map(l => l.split(' '));
const html = fs.readFileSync(file, 'utf8').replace(/<script src="https:\/\/unpkg[^>]*><\/script>/, '');
const BIO = {thornwood:'forest', bloodbloom:'forest', briarblades:'forest', bramblegolem:'forest', vampirelord:'night', lichking:'night', necromancer:'night', phantomduel:'night',
  juggernaut:'mountain', granitetitan:'mountain', dwarfthane:'mountain', runeshaman:'mountain', colossalworm:'desert', scarabqueen:'desert', cactuswarlord:'desert', miragedjinn:'desert'};
const HEROSETS = {1:['knight'], 2:['knight', 'mage'], 3:['knight', 'mage', 'assassin'], 4:['knight', 'mage', 'assassin', 'ranger']};
process.on('uncaughtException', e => { try { process.stderr.write('UNCAUGHT ' + String(e).slice(0, 100) + '\n'); } catch(x){} });
const errs = [];
const vc = new VirtualConsole();
vc.on('error', (...a) => errs.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0,3).join(' | ') : String(x)).join(' ').slice(0, 400)));
vc.on('jsdomError', e => { if(!/Not implemented/.test(e.message)) errs.push('JSDOM ' + e.message.slice(0, 300)); });
let dom, w;
let OFF = false;
const FIGHTS = {
 smith:`S.event={type:'forge'}; startFight('smith')`,
 demon:`ev2Fight({ev:'demon', list:[{t:'demon'}], special:{name:EV_DEMON.name, desc:EV_DEMON.desc}, elite:true})`,
 giant:`ev2Fight({ev:'smash', list:[{t:'giant'}], special:{name:'Crystal Giant', desc:EV_CRYSTAL_GIANT.desc}, elite:true})`,
 bear:`ev2Fight({ev:'hunt', spirit:'bear', list:HUNT_FIGHTS.bear.list, special:null})`,
 wolf:`ev2Fight({ev:'hunt', spirit:'wolf', list:HUNT_FIGHTS.wolf.list, special:null})`,
 serpent:`ev2Fight({ev:'hunt', spirit:'serpent', list:HUNT_FIGHTS.serpent.list, special:null})`,
 falcon:`ev2Fight({ev:'hunt', spirit:'falcon', list:HUNT_FIGHTS.falcon.list, special:null})`,
 master:`ev2Fight({ev:'attic', list:[{be:'phantomduel', hpMul:1.3}, {mn:'imp'}, {mn:'imp'}], special:{name:'The Master of the House', desc:'x'}, elite:true})`,
 rob:`ev2Fight({ev:'rob', list:POACHERS.map(bt => ({bt})), special:null})`,
 stag:`ev2Fight({ev:'stagfree', list:[{bt:'poachbrute'}, {bt:'poacharcher'}, {bt:'poachknife'}], special:null})`,
 hired:`S.hiredBlades = true; S.eliteBag = ['thornwood']; startFight('elite')`,
 hired2:`S.hiredBlades = true; S.eliteBag = ['juggernaut']; startFight('elite')`,
};
const mkDom = () => new Promise(res => { dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, beforeParse(win){ if(OFF) win.__EF2_OFF = true;
  win.Element.prototype.animate = function(){ const a = {onfinish:null, oncancel:null, cancel(){}, finish(){}, play(){}, pause(){}, reverse(){}, playbackRate:1, currentTime:0, effect:null}; a.finished = Promise.resolve(a); setTimeout(() => { try { a.onfinish && a.onfinish(); } catch(e){} }, 0); return a; };
  win.Element.prototype.getAnimations = function(){ return []; }; win.document.getAnimations = () => [];
} });
w = dom.window;
setTimeout(() => { w.eval(fs.readFileSync(__dirname + '/sim_bot.js', 'utf8'));
  w.eval('OPT.speed = 1e7; hideTitle && hideTitle(); postFlow = function(){}; banner = async function(){}; if(PF){ floatText = function(){}; retrigger = function(){}; slashFx = function(){}; toast = function(){}; renderHand = function(){}; queueIncoming = function(){}; }'.replace('PF', process.env.FAST === '0' ? 'false' : 'true'));
  res(); }, 400); });
const idleSec = +(process.env.ES_IDLE_SEC || 60), maxRounds = +(process.env.ES_MAX_ROUNDS || 40);
const idle = async () => { const te = Date.now() + 1000 * idleSec; for(let i = 0; i < 40000 && Date.now() < te; i++){ if(!w.eval('busy()')) return true; await new Promise(r => setTimeout(r, 0)); } return false; };
(async () => {
  const res = [];
  for(const [elk, nS, seedS, offS] of JOBS){ OFF = offS === 'off';
    const n = +nS, seed = +seedS, party = HEROSETS[n], t0 = Date.now();
    if(dom) dom.window.close(); await mkDom();
    const r = {elk, n, seed, result:'?', rounds:0, hpLost:0, dead:0, steps:0, errs:[]};
    try {
      w.eval(`BOTSTATE.stuck = {}; dispatch({t:'start', seed:${seed}, roles:Object.fromEntries(${JSON.stringify(party)}.map(id => [id,'host'])), party:${JSON.stringify(party)}, specs:Object.fromEntries(${JSON.stringify(party)}.map(id=>[id,SPECS[id][0].id])), mode:'solo'})`);
      await idle();
      let steps = 0;
      while(steps < 400 && w.eval('S.phase') !== 'map'){ const a = w.eval('JSON.stringify(botStep(0))'); if(a === 'null') break; w.eval(`botApply(${a})`); steps++; if(!(await idle())) break; w.eval('botDigest()'); }
      const b = /^(hired2)$/.test(elk) ? 'mountain' : 'forest';
      w.eval(`S.biome = '${b}'; S.biomeIdx = 0; S.biomesSeen = ['${b}']; S.affix = BIOMES['${b}'].affixes[0]; S.room = 7; S.phase = 'map'; S.mapVote = {};`);
      w.eval(FIGHTS[elk]);
      await idle();
      steps = 0; let done = false; let lastR = -1, nulls = 0; r.trace = [];
      while(steps < 6000){
        if(process.env.ES_TRACE && w.eval('S.round') !== lastR){ lastR = w.eval('S.round'); r.trace.push(w.eval(`JSON.stringify({r:S.round, ph:S.phase, E:(S.enemies||[]).map(e => [e.name.slice(0,10), e.dead?'x':e.hp+'/'+e.maxHp, e.block||0, e.intent && !e.intentDone ? (e.intent.name||'')+(e.intent.dmg?':'+e.intent.dmg:'')+(e.intent.hits>1?'x'+e.intent.hits:'') : '', Object.entries(Object.assign({}, e.passive, e.status)).filter(([k,v]) => v && !['summoner','lifesteal'].includes(k)).map(([k,v]) => k+(typeof v==='number'&&v>1?v:'')).join(',')]), H:heroList().map(h => h.hp+'/'+h.maxHp+(h.block?'b'+h.block:'')+' '+Object.entries(h.status).filter(([k,v])=>v&&['bloodroot','gripped','tremor','challenged','thorns'].includes(k)).map(([k,v])=>k).join(','))})`)); }
        const ph = w.eval('S.phase');
        if(ph === 'post' || ph === 'lost' || ph === 'won'){ done = true; r.result = ph === 'lost' ? 'loss' : 'win'; break; }
        if(w.eval('S.round') > maxRounds){ r.result = 'timeout'; break; }
        const a = w.eval('JSON.stringify(botStep(0))'); if(a === 'null'){ if(!(await idle()) || ++nulls > 400){ r.result = 'stuck'; break; } await new Promise(r2 => setTimeout(r2, 5)); continue; } nulls = 0;
        w.eval(`botApply(${a})`); steps++;
        if(!(await idle())){ r.result = 'stuck'; break; }
        w.eval('botDigest()');
      }
      r.steps = steps; r.rounds = w.eval('S.round');
      r.hpLost = w.eval('heroList().reduce((a, h) => a + (h.maxHp - Math.max(0, h.hp)), 0)'); r.dead = w.eval('heroList().filter(h => h.dead || h.hp <= 0).length');
      r.maxHp = w.eval('heroList().reduce((a, h) => a + h.maxHp, 0)');
      r.enemies = w.eval('JSON.stringify((S.enemies||[]).map(e => [e.name, e.hp, e.maxHp]))');
    } catch(e){ r.result = 'error'; r.errs.push(String(e && e.stack || e).slice(0, 300)); }
    r.errs.push(...errs.splice(0).slice(0, 3)); r.sec = Math.round((Date.now() - t0) / 1000);
    res.push(r); fs.writeFileSync(out, JSON.stringify(res));
    process.stderr.write(`${elk} n${n} s${seed}: ${r.result} r${r.rounds} hp-${r.hpLost} ${r.sec}s${r.errs.length > 1 ? ' ERR ' + r.errs[0].slice(0, 80) : ''}\n`);
  }
  fs.writeFileSync(out, JSON.stringify(res)); process.exit(0);
})();
