// node fight.js game.html kind key nHeroes seed script.js  -> runs script (async fn body, w = window) after entering the fight
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/claude/dev/tools/node_modules/jsdom');
const [,, file, kind, key, nS, seedS, scriptF] = process.argv;
const html = fs.readFileSync(file, 'utf8').replace(/<script src="https:\/\/unpkg[^>]*><\/script>/, '');
const BIO = {bramblegolem:'forest', phantomduel:'night', scarabqueen:'desert', vampirelord:'night', malgrath:'night', vaelor:'mountain'};
const HS = {1:['knight'], 2:['knight','mage'], 3:['knight','mage','assassin'], 4:['knight','mage','assassin','ranger']};
const errs = []; const vc = new VirtualConsole();
vc.on('error', (...a) => errs.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0,2).join(' | ') : String(x)).join(' ').slice(0,300)));
process.on('uncaughtException', e => errs.push('UNCAUGHT ' + String(e).slice(0,200)));
const dom = new JSDOM(html, { runScripts:'dangerously', pretendToBeVisual:true, virtualConsole:vc, beforeParse(win){
  win.Element.prototype.animate = function(){ const a = {onfinish:null, oncancel:null, cancel(){}, finish(){}, play(){}, pause(){}, reverse(){}, playbackRate:1, currentTime:0, effect:null}; a.finished = Promise.resolve(a); return a; };
  win.Element.prototype.getAnimations = function(){ return []; }; win.document.getAnimations = () => [];
}});
const w = dom.window;
const idle = async () => { for(let i = 0; i < 40000; i++){ if(!w.eval('busy()')) return true; await new Promise(r => setTimeout(r, 0)); } return false; };
setTimeout(async () => {
  w.eval(fs.readFileSync('/home/claude/dev/tools/sim_bot.js','utf8'));
  w.eval('OPT.speed = 1e7; hideTitle && hideTitle(); postFlow = function(){}; banner = async function(){}; floatText = function(){}; retrigger = function(){}; slashFx = function(){}; toast = function(){};');
  const party = HS[+nS], b = BIO[key];
  w.eval(`dispatch({t:'start', seed:${seedS}, roles:Object.fromEntries(${JSON.stringify(party)}.map(id => [id,'host'])), party:${JSON.stringify(party)}, specs:Object.fromEntries(${JSON.stringify(party)}.map(id=>[id,SPECS[id][0]])), mode:'solo'})`);
  await idle();
  let steps = 0; while(steps < 400 && w.eval('S.phase') !== 'map'){ const a = w.eval('JSON.stringify(botStep(0))'); if(a === 'null') break; w.eval(`botApply(${a})`); steps++; await idle(); }
  if(kind === 'elite') w.eval(`S.biome = '${b}'; S.biomeIdx = 0; S.biomesSeen = ['${b}']; S.affix = BIOMES['${b}'].affixes[0]; S.eliteBag = ['${key}']; S.room = 7; S.phase = 'map'; S.mapOpts = ['elite']; S.mapVote = {}; enterRoom('elite')`);
  else w.eval(`(()=>{ S.biome='${b}'; BIOMES[S.biome].boss='${key}'; S.biomeIdx=0; S.biomesSeen=['${b}']; S.room=8; S.phase='map'; S.mapOpts=['boss']; S.mapVote={}; enterRoom('boss'); })()`);
  await idle();
  w.__idle = idle;
  let out;
  try { out = await w.eval('(async () => {' + fs.readFileSync(scriptF, 'utf8') + '})()'); } catch(e){ out = 'SCRIPT ERR ' + e.stack; }
  console.log(typeof out === 'string' ? out : JSON.stringify(out, null, 1));
  if(errs.length) console.log('ERRS', JSON.stringify(errs.slice(0, 8)));
  process.exit(0);
}, 800);
