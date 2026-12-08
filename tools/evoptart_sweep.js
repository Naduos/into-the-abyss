// Sammelt alle Options-Karten (Buttons mit Bild) jedes Events ueber Bot-Durchlaeufe: node evoptart_sweep.js game.html out.json [maxK] [nur,events]
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
const [,, file, out, maxKS, onlyS] = process.argv; const ONLY = onlyS ? onlyS.split(',') : null; const MAXK = +(maxKS || 6);
let html = fs.readFileSync(file, 'utf8').replace(/<script src="https:\/\/unpkg[^>]*><\/script>/, '');
const vc = new VirtualConsole(); let dom, w;
const mkDom = () => new Promise(res => { dom = new JSDOM(html, { runScripts:'dangerously', pretendToBeVisual:true, virtualConsole:vc, beforeParse(win){
  win.Element.prototype.animate = function(){ const a = {onfinish:null, oncancel:null, cancel(){}, finish(){}, play(){}, pause(){}, reverse(){}, playbackRate:1, currentTime:0, effect:null}; a.finished = Promise.resolve(a); setTimeout(() => { if(a.onfinish) a.onfinish(); }, 0); return a; };
  win.Element.prototype.getAnimations = function(){ return []; }; win.document.getAnimations = () => [];
} }); w = dom.window;
  setTimeout(() => { w.eval(fs.readFileSync(__dirname + '/sim_bot.js', 'utf8'));
    w.eval('OPT.speed = 1e7; hideTitle && hideTitle(); postFlow = function(){}; banner = async function(){}; floatText = function(){}; retrigger = function(){}; toast = function(){};');
    res(); }, 50); });
const SCAN = `(() => { const r = []; const norm = s => s.replace(/(id|href)="[^"]*"/g, '').replace(/url\\(#[^)]*\\)/g, 'url()');
  document.querySelectorAll('button, [data-v], [data-o], [data-k], [data-i], [data-pick]').forEach(el => {
    if(el.closest('.unit, #hand, .hand, .card, #hud')) return;
    const sv = el.querySelector('svg, img'); const t = (el.querySelector('b, strong, h3, h4') || el).textContent.trim().replace(/\\s+/g, ' ').slice(0, 50);
    const cls = el.className && el.className.baseVal === undefined ? String(el.className) : '';
    r.push({t, cls:cls.slice(0, 60), svg: sv ? norm(sv.outerHTML) : '', ic: sv ? (sv.parentElement.className || '') : ''}); });
  return JSON.stringify(r); })()`;
(async () => {
  const idle = async () => { for(let i = 0; i < 40000; i++){ if(!w.eval('busy()')) return true; await new Promise(r => setTimeout(r, 0)); } return false; };
  await mkDom();
  const types = JSON.parse(w.eval(`JSON.stringify([...EVENT_TYPES.map(t => [t, 'forest']), ...Object.entries(BIOME_EVENTS).flatMap(([b, L]) => L.map(t => [t, b])), ...Object.keys(EV2).filter(t => !EVENT_TYPES.includes(t) && !Object.values(BIOME_EVENTS).flat().includes(t)).map(t => [t, (EV2[t].biome || 'forest')])])`));
  const res = {};
  for(const [t, biome] of types.filter(([t]) => !ONLY || ONLY.includes(t))){
    const seen = res[t] = res[t] || {};
    const scan = (st) => { for(const o of JSON.parse(w.eval(SCAN))){ const key = o.t + '|' + o.svg.length; if(!seen[key]) seen[key] = {...o, stage:st}; } };
    for(let k = 0; k < MAXK; k++){
      dom.window.close(); await mkDom();
      w.eval(`BOTSTATE.stuck = {}; dispatch({t:'start', seed:${11 + k}, roles:{knight:'host', mage:'host', assassin:'host'}, party:['knight','mage','assassin'], specs:Object.fromEntries(['knight','mage','assassin'].map(id=>[id,SPECS[id][0].id])), mode:'solo'})`); await idle();
      let steps = 0;
      while(steps < 400){ if(w.eval(`S.phase === 'hero' && S.room >= 1`)) break; const a = w.eval('JSON.stringify(botStep(0))'); if(a === 'null') break; w.eval(`botApply(${a})`); steps++; await idle(); w.eval('botDigest()'); }
      w.eval(`(()=>{ alive().forEach(e => { e.hp = 0; }); try { checkDead && checkDead(); } catch(e){} })()`);
      w.eval(`(()=>{ heroList().forEach(h => { h.gold = 400; h.dead = false; h.hp = h.maxHp; }); S.biome = '${biome}'; S.biomeIdx = ${biome === 'citadel' ? 3 : 1}; S.eventsSeen = [...EVENT_TYPES, ...Object.values(BIOME_EVENTS).flat(), ...Object.keys(EV2)].filter(x => x !== '${t}'); S.post = {}; S.enemies = []; S.phase = 'map'; S.mapOpts = ['event']; dispatch({t:'room', type:'event'}); })()`);
      await idle();
      let first = true, n = 0;
      while(n < 400){
        const ph = w.eval('S.phase'); if(ph === 'map' || ph === 'biome' || ph === 'over' || ph === 'deeper') break;
        if(ph === 'event') scan(n);
        if(first && ph === 'event'){ w.eval(`BOTSTATE.ev = S.event; BOTSTATE.evN = ${k}; BOTSTATE.evSeen = {};`); first = false; }
        const a = w.eval('JSON.stringify(botStep(0))'); if(a === 'null') break;
        try { w.eval(`botApply(${a})`); } catch(e){ break; } n++;
        if(!(await idle())) break;
        w.eval('botDigest()');
      }
    }
    console.log('done', t, Object.keys(seen).length); fs.writeFileSync(out, JSON.stringify(res, null, 1));
  }
  fs.writeFileSync(out, JSON.stringify(res, null, 1)); process.exit(0);
})();
