// Gauntlet/Bughunt-Sim (19.12.): node gauntlet_sim.js game.html jobs.txt out.json; Zeile: 'E:<elite>|B:<boss>|<eventfight> party(csv) specidx(csv) seed'.
// Prueft NaN/negative HP, NaN-Status, fehlende STATUS-Defs, lange Bloecke >500 ms, Haenger. GT_GOD=1 heilt Helden <50 % (Abdeckung), GT_WATCH=1 meldet Stack beim ersten NaN-Status.
// Regression 19.12. (Vaelor-Reinigung im Gift-Tick -> poison NaN): 'B:vaelor mage,knight,brawler 1,0,1 8022' mit GT_GOD=1 ES_MAX_ROUNDS=16 darf kein 'INV NaNSTAT' melden.
// Event-Gegner-Sim (Kopie von elite_sim.js): node event_sim.js game.html jobs.txt out.json  (Zeile: fight nHelden seed [off])
// Elite-Balance-Sim: ein Elitekampf pro Job (Bot spielt, Starterdecks), gleiche Seeds fuer vorher/nachher.
// node elite_sim.js game.html jobs.txt out.json   (Zeile: eliteKey nHelden seed)   Umgebung: ES_MAX_ROUNDS (40), ES_IDLE_SEC (60)
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/claude/dev/tools/node_modules/jsdom');
const [,, file, jobsF, out] = process.argv;
const JOBS = fs.readFileSync(jobsF, 'utf8').trim().split('\n').filter(Boolean).map(l => l.split(' '));
let html = fs.readFileSync(file, 'utf8').replace(/<script src="https:\/\/unpkg[^>]*><\/script>/, '');
const LITE = true;
if(LITE){ const A = /function updateUnit\(u\)\{ if\(PREVIEW\) return;\s*dmSyncTaunted\(u\);\s*if\(u\) setTimeout\(\(\) => syncRage\(u\), 0\);\s*const el = u\.el; if\(!el\) return;/; if(A.test(html)) html = html.replace(A, m => m + '\n  if(window.SIM_LITE) return;'); else process.stderr.write('SIM_LITE: updateUnit-Muster fehlt, langsamer Modus\n'); }   // 15.12.: Muster ohne feste Einrückung (shrink_svg entfernt sie)
if(LITE){ const A = 'function refreshUI(){ if(PREVIEW) return;'; if(html.includes(A)) html = html.replace(A, A + '\n  if(window.SIM_LITE){ heroList().forEach(updateUnit); return; }'); }   // Kopfzeile/Hand/Knöpfe neu zeichnen entfällt, die Status-Abgleiche in updateUnit bleiben
{ const A = 'function citPlaceRider(){\n  try { if(PREVIEW) return;'; if(html.includes(A)) html = html.replace(A, 'function citPlaceRider(){\n  try { if(PREVIEW || window.SIM_LITE) return;'); }   // Reiter-Platzierung (Grimhorn): nur Layout, getComputedStyle je Frame (in jsdom Minuten pro Zug)
const BIO = {thornwood:'forest', bloodbloom:'forest', briarblades:'forest', bramblegolem:'forest', vampirelord:'night', lichking:'night', necromancer:'night', phantomduel:'night',
  juggernaut:'mountain', granitetitan:'mountain', dwarfthane:'mountain', runeshaman:'mountain', colossalworm:'desert', scarabqueen:'desert', cactuswarlord:'desert', miragedjinn:'desert'};
const HEROSETS = {1:['knight'], 2:['knight', 'mage'], 3:['knight', 'mage', 'assassin'], 4:['knight', 'mage', 'assassin', 'ranger']};
process.on('uncaughtException', e => { try { process.stderr.write('UNCAUGHT ' + String(e).slice(0, 100) + '\n'); } catch(x){} });
const errs = [];
const vc = new VirtualConsole();
vc.on('error', (...a) => errs.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0,3).join(' | ') : String(x)).join(' ').slice(0, 400)));
vc.on('jsdomError', e => { if(!/Not implemented/.test(e.message)) errs.push('JSDOM ' + e.message.slice(0, 200) + ' @ ' + String(e.detail && e.detail.stack || '').split('\n').slice(1,5).map(x=>x.trim()).join(' | ').slice(0,400)); });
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
 bell:`ev2Fight({ev:'bell', list:[{be:'bellwarden'}, {be:'thebell'}], special:{name:'The Bell Warden', desc:BE.bellwarden.desc}, elite:true})`,
 tram:`ev2Fight({ev:'tram', list:[{be:'conductor'}], special:{name:'The Conductor', desc:BE.conductor.desc}, elite:true})`,
 hired:`S.hiredBlades = true; S.eliteBag = ['thornwood']; startFight('elite')`,
 hired2:`S.hiredBlades = true; S.eliteBag = ['juggernaut']; startFight('elite')`,
};
const mkDom = () => new Promise(res => { dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, beforeParse(win){ if(OFF) win.__EF2_OFF = true;
  win.Element.prototype.animate = function(){ const a = {onfinish:null, oncancel:null, cancel(){}, finish(){}, play(){}, pause(){}, reverse(){}, playbackRate:1, currentTime:0, effect:null}; a.finished = Promise.resolve(a); setTimeout(() => { try { a.onfinish && a.onfinish(); } catch(e){} }, 0); return a; };
  win.Element.prototype.getAnimations = function(){ return []; }; win.document.getAnimations = () => [];
} });
w = dom.window;
setTimeout(() => { w.eval(fs.readFileSync('/home/claude/dev/tools/sim_bot.js', 'utf8'));
  w.eval('if(typeof cwUnlock==="function") cwUnlock(); if(typeof rbUnlock==="function") rbUnlock();'); w.eval('window.SIM_LITE = true; if(typeof fitEnemySide === "function") fitEnemySide = function(){};'); { const cs = new w.Proxy({getPropertyValue: () => ''}, {get: (t, k) => k in t ? t[k] : ''}); w.getComputedStyle = () => cs; } w.eval('OPT.speed = 1e7; hideTitle && hideTitle(); postFlow = function(){}; banner = async function(){}; if(PF){ floatText = function(){}; retrigger = function(){}; slashFx = function(){}; toast = function(){}; renderHand = function(){}; queueIncoming = function(){}; }'.replace('PF', process.env.FAST === '0' ? 'false' : 'true'));
  res(); }, 400); });
const idleSec = +(process.env.ES_IDLE_SEC || 60), maxRounds = +(process.env.ES_MAX_ROUNDS || 40);
const idle = async () => { const te = Date.now() + 1000 * idleSec; for(let i = 0; i < 40000 && Date.now() < te; i++){ if(!w.eval('busy()')) return true; await new Promise(r => setTimeout(r, 0)); } return false; };
const INV = new Set(); const invChk = () => { const iv = w.eval(`(()=>{ const o=[]; try { for(const u of [...heroList(), ...(S.enemies||[])]){ if(!u) continue; if(typeof u.hp!=='number'||isNaN(u.hp)) o.push('NaNHP '+(u.name||u.spec)+'='+u.hp); else if(u.hp<0) o.push('NEGHP '+(u.name||u.spec)+'='+u.hp); if(typeof u.maxHp==='number'&&(isNaN(u.maxHp)||u.maxHp<=0)) o.push('BADMAX '+(u.name||u.spec)+'='+u.maxHp); if(u.block!=null&&(isNaN(u.block)||u.block<0)) o.push('BADBLOCK '+(u.name||u.spec)+'='+u.block); for(const k in (u.status||{})){ const v=u.status[k]; if(typeof v==='number'&&isNaN(v)) o.push('NaNSTAT '+(u.name||u.spec)+' '+k); if(!STATUS[k]) o.push('NOSTATUSDEF '+k); } } } catch(e){ o.push('IVERR '+e.message); } return o.join('|'); })()`); if(iv) for(const x of iv.split('|')) if(!INV.has(x)){ INV.add(x); errs.push('INV '+x+' after '+(global.LASTA||'')); } };
(async () => {
  const res = [];
  for(const [elk, partyS, specS, seedS] of JOBS){ const party = partyS.split(','), SI = specS.split(',').map(Number), n = party.length, seed = +seedS, t0 = Date.now();
    if(dom) dom.window.close(); await mkDom();
    const r = {elk, n, seed, result:'?', rounds:0, hpLost:0, dead:0, steps:0, errs:[]};
    try {
      w.eval(`BOTSTATE.stuck = {}; dispatch({t:'start', seed:${seed}, roles:Object.fromEntries(${JSON.stringify(party)}.map(id => [id,'host'])), party:${JSON.stringify(party)}, specs:Object.fromEntries(${JSON.stringify(party)}.map((id,i)=>[id,SPECS[id][${JSON.stringify(SI)}[i]].id])), mode:'solo'})`);
      await idle();
      let steps = 0;
      while(steps < 400 && w.eval('S.phase') !== 'map'){ const a = w.eval('JSON.stringify(botStep(0))'); if(a === 'null') break; w.eval(`botApply(${a})`); steps++; if(!(await idle())) break; w.eval('botDigest()'); }
      const BIO={thornwood:'forest', bloodbloom:'forest', briarblades:'forest', bramblegolem:'forest', vampirelord:'night', lichking:'night', necromancer:'night', phantomduel:'night', juggernaut:'mountain', granitetitan:'mountain', dwarfthane:'mountain', runeshaman:'mountain', colossalworm:'desert', scarabqueen:'desert', cactuswarlord:'desert', miragedjinn:'desert', marionettist:'citadel', gearworktwins:'citadel', greatclock:'citadel', grimhorn:'mountain', morrgan:'forest', malgrath:'night', vaelor:'mountain', khepri:'desert', gearheart:'citadel', ommathra:'citadel'};
      const [kind, key] = elk.includes(':') ? elk.split(':') : ['ev', elk];
      const b = kind === 'ev' ? (/^(hired2)$/.test(elk) ? 'mountain' : 'forest') : BIO[key];
      const FX = key === 'ommathra' ? `S.fight=39; S.room=40; S.biome='citadel'; S.biomeIdx=3; S.fin={st:'boss',ready:{}}; startFight('boss')` : kind === 'E' ? `S.eliteBag = ['${key}']; S.mapOpts = ['elite']; enterRoom('elite')` : kind === 'B' ? `S.mapOpts=['boss']; BIOMES['${b}'].boss='${key}'; S.biomeIdx=${+(process.env.GT_TIER||2)}; S.room=14; dispatch({t:'room',type:'boss'})` : FIGHTS[elk];
      w.eval(`S.biome = '${b}'; S.biomeIdx = ${kind === 'B' ? 2 : 0}; S.biomesSeen = ['${b}']; S.affix = BIOMES['${b}'].affixes[0]; S.room = 7; S.phase = 'map'; S.mapVote = {};`);
      w.eval(FX);
      await idle();
      steps = 0; let done = false; let lastR = -1, nulls = 0; r.trace = [];
      while(steps < 6000){
        if(process.env.ES_TRACE && w.eval('S.round') !== lastR){ lastR = w.eval('S.round'); r.trace.push(w.eval(`JSON.stringify({r:S.round, ph:S.phase, E:(S.enemies||[]).map(e => [e.name.slice(0,10), e.dead?'x':e.hp+'/'+e.maxHp, e.block||0, e.intent && !e.intentDone ? (e.intent.name||'')+(e.intent.dmg?':'+e.intent.dmg:'')+(e.intent.hits>1?'x'+e.intent.hits:'') : '', Object.entries(Object.assign({}, e.passive, e.status)).filter(([k,v]) => v && !['summoner','lifesteal'].includes(k)).map(([k,v]) => k+(typeof v==='number'&&v>1?v:'')).join(',')]), H:heroList().map(h => h.hp+'/'+h.maxHp+(h.block?'b'+h.block:'')+' '+Object.entries(h.status).filter(([k,v])=>v&&['bloodroot','gripped','tremor','challenged','thorns'].includes(k)).map(([k,v])=>k).join(','))})`)); }
        const ph = w.eval('S.phase');
        if(ph === 'post' || ph === 'lost' || ph === 'won'){ done = true; r.result = ph === 'lost' ? 'loss' : 'win'; break; }
        if(w.eval('S.round') > maxRounds){ r.result = 'timeout'; break; }
        const a = w.eval('JSON.stringify(botStep(0))'); if(a === 'null'){ if(!(await idle()) || ++nulls > 400){ r.result = 'stuck'; break; } await new Promise(r2 => setTimeout(r2, 5)); continue; } nulls = 0;
        { global.LASTA = a + ' ' + w.eval(`(()=>{ try { const A = ${a}; const h = S.heroes[A.h]; const c = h && h.hand.find(x => x.id === A.card); return c ? c.key + (c.up?'+':'') + (c.foil?'*':'') : ''; } catch(e){ return '' } })()`) + ' r' + w.eval('S.round'); const ta = Date.now(); w.eval(`botApply(${a})`); const dt = Date.now() - ta; if(dt > 500) errs.push('LONGBLOCK ' + dt + 'ms ' + a.slice(0,100)); } steps++;
        if(!(await idle())){ r.result = 'stuck'; r.stuckAt = w.eval('JSON.stringify({ph:S.phase, round:S.round, E:(S.enemies||[]).map(e=>[e.name,e.hp,e.dead])})'); break; }
        if(process.env.GT_WATCH) w.eval(`for(const e of (S.enemies||[])){ if(e.status && !e.status.__px){ const raw = e.status; e.status = new Proxy(raw, {get(t,k){ return k === '__px' ? true : t[k]; }, set(t,k,v){ if(typeof v === 'number' && isNaN(v) && !window.__NANST) window.__NANST = k + ' ' + new Error().stack.split(String.fromCharCode(10)).slice(1,9).join(' | '); t[k] = v; return true; }, deleteProperty(t,k){ if(k === 'poison' && S.dotTick && !window.__DELST) window.__DELST = new Error().stack.split(String.fromCharCode(10)).slice(1,9).join(' | '); delete t[k]; return true; }}); } }`); { const ds = w.eval('window.__DELST || 0'); if(ds && !global.DSD){ global.DSD = 1; errs.push('DELSTACK ' + ds); } } invChk(); if(process.env.GT_WATCH){ const ns = w.eval('window.__NANST || 0'); if(ns && !global.NSD){ global.NSD = 1; errs.push('NANSTACK ' + ns); } } if(process.env.GT_GOD) w.eval('heroList().forEach(h => { if(!h.dead && h.hp > 0 && h.hp < h.maxHp * 0.5) h.hp = h.maxHp; })');
        w.eval('botDigest()');
      }
      r.steps = steps; r.rounds = w.eval('S.round');
      r.hpLost = w.eval('heroList().reduce((a, h) => a + (h.maxHp - Math.max(0, h.hp)), 0)'); r.dead = w.eval('heroList().filter(h => h.dead || h.hp <= 0).length');
      r.maxHp = w.eval('heroList().reduce((a, h) => a + h.maxHp, 0)');
      r.enemies = w.eval('JSON.stringify((S.enemies||[]).map(e => [e.name, e.hp, e.maxHp]))');
    } catch(e){ r.result = 'error'; r.errs.push(String(e && e.stack || e).slice(0, 300)); }
    r.errs.push(...errs.splice(0).slice(0, 12)); INV.clear(); r.sec = Math.round((Date.now() - t0) / 1000);
    res.push(r); fs.writeFileSync(out, JSON.stringify(res));
    process.stderr.write(`${elk} n${n} s${seed}: ${r.result} r${r.rounds} hp-${r.hpLost} ${r.sec}s${r.errs.length > 1 ? ' ERR ' + r.errs[0].slice(0, 80) : ''}\n`);
  }
  fs.writeFileSync(out, JSON.stringify(res)); process.exit(0);
})();
