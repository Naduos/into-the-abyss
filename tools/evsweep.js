// Event-Durchlauf: jedes Event, jede erste Entscheidung (Index k), danach klickt der Bot weiter; meldet JS-Fehler / Hänger
// node evsweep.js game.html out.json [maxK]
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
const [,, file, out, maxKS, onlyS] = process.argv; const ONLY = onlyS ? onlyS.split(',') : null; const MAXK = +(maxKS || 6);
let html = fs.readFileSync(file, 'utf8').replace(/<script src="https:\/\/unpkg[^>]*><\/script>/, '');
const errs = []; const vc = new VirtualConsole();
vc.on('error', (...a) => errs.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0,3).join(' | ') : String(x)).join(' ').slice(0, 400)));
vc.on('jsdomError', e => { if(!/Not implemented/.test(e.message)) errs.push('JSDOM ' + e.message.slice(0, 300)); });
let dom, w;
const mkDom = () => new Promise(res => { dom = new JSDOM(html, { runScripts:'dangerously', pretendToBeVisual:true, virtualConsole:vc, beforeParse(win){
  win.Element.prototype.animate = function(){ const a = {onfinish:null, oncancel:null, cancel(){}, finish(){}, play(){}, pause(){}, reverse(){}, playbackRate:1, currentTime:0, effect:null}; a.finished = Promise.resolve(a); setTimeout(() => { if(a.onfinish) a.onfinish(); }, 0); return a; };
  win.Element.prototype.getAnimations = function(){ return []; }; win.document.getAnimations = () => [];
} }); w = dom.window;
  setTimeout(() => { w.eval(fs.readFileSync(__dirname + '/sim_bot.js', 'utf8'));
    w.eval('OPT.speed = 1e7; hideTitle && hideTitle(); postFlow = function(){}; banner = async function(){}; floatText = function(){}; retrigger = function(){}; toast = function(){};');
    res(); }, 50); });
(async () => {
  const idle = async () => { for(let i = 0; i < 40000; i++){ if(!w.eval('busy()')) return true; await new Promise(r => setTimeout(r, 0)); } return false; };
  await mkDom();
  const types = JSON.parse(w.eval(`JSON.stringify([...EVENT_TYPES.map(t => [t, 'forest']), ...Object.entries(BIOME_EVENTS).flatMap(([b, L]) => L.map(t => [t, b])), ...Object.keys(EV2).filter(t => !EVENT_TYPES.includes(t) && !Object.values(BIOME_EVENTS).flat().includes(t)).map(t => [t, (EV2[t].biome || 'forest')])])`));
  const res = [];
  for(const [t, biome] of types.filter(([t]) => !ONLY || ONLY.includes(t))){
    for(let k = 0; k < MAXK; k++){
      dom.window.close(); await mkDom();
      w.eval(`BOTSTATE.stuck = {}; dispatch({t:'start', seed:${11 + k}, roles:{knight:'host', mage:'host', assassin:'host'}, party:['knight','mage','assassin'], specs:Object.fromEntries(['knight','mage','assassin'].map(id=>[id,SPECS[id][0].id])), mode:'solo'})`); await idle();
      let steps = 0;
      while(steps < 400){ if(w.eval(`S.phase === 'hero' && S.room >= 1`)) break; const a = w.eval('JSON.stringify(botStep(0))'); if(a === 'null') break; w.eval(`botApply(${a})`); steps++; await idle(); w.eval('botDigest()'); }
      w.eval(`(()=>{ alive().forEach(e => { e.hp = 0; }); try { checkDead && checkDead(); } catch(e){} })()`);
      // Event erzwingen
      w.eval(`(()=>{ heroList().forEach(h => { h.gold = 400; h.dead = false; h.hp = h.maxHp; }); S.biome = '${biome}'; S.eventsSeen = [...EVENT_TYPES, ...Object.values(BIOME_EVENTS).flat(), ...Object.keys(EV2)].filter(x => x !== '${t}'); S.post = {}; S.enemies = []; S.phase = 'map'; S.mapOpts = ['event']; dispatch({t:'room', type:'event'}); })()`);
      await idle();
      const got = w.eval('S.event && S.event.type');
      let first = true, n = 0, stuck = false; const e0 = errs.length;
      while(n < 1500){
        const ph = w.eval('S.phase'); if(ph !== 'event' && ph !== 'hero' && ph !== 'enemy' && ph !== 'post' && ph !== 'won') break;
        if(ph === 'map') break;
        if(first && ph === 'event'){ w.eval(`BOTSTATE.ev = S.event; BOTSTATE.evN = ${k}; BOTSTATE.evSeen = {};`); first = false; }
        const a = w.eval('JSON.stringify(botStep(0))'); if(a === 'null'){ stuck = w.eval('S.phase') === 'event'; break; }
        w.eval(`botApply(${a})`); n++;
        if(!(await idle())){ stuck = true; break; }
        w.eval('botDigest()');
        if(w.eval(`S.phase === 'map' || S.phase === 'biome' || S.phase === 'over' || S.phase === 'deeper'`)) break;
      }
      const fin = w.eval('S.phase');
      const r = {t, k, biome, got, steps:n, end:fin, stuck, errs:errs.slice(e0)};
      res.push(r); if(r.errs.length || stuck || got !== t) console.log(JSON.stringify(r).slice(0, 600));
    }
    console.log('done', t); fs.writeFileSync(out, JSON.stringify(res, null, 1));
  }
  fs.writeFileSync(out, JSON.stringify(res, null, 1)); process.exit(0);
})();
