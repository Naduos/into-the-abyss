// Regression (06.12.): Schnappschuss (Koop-Resync/Rejoin/Laden) mitten in Citadel-Kaempfen darf keine Gegner-KI verlieren (Archimedes-Arme, Reactor Core, Conductor). node tests/cit_snapai.js /pfad/game.html
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/claude/dev/tools/node_modules/jsdom');
const html = fs.readFileSync(process.argv[2], 'utf8').replace(/<script src="https:\/\/unpkg[^>]*><\/script>/, '');
const errs = []; const vc = new VirtualConsole(); vc.on('error', (...a) => errs.push(a.map(String).join(' ').slice(0, 200)));
const dom = new JSDOM(html, {runScripts:'dangerously', pretendToBeVisual:true, virtualConsole:vc, beforeParse(w){
  w.Element.prototype.animate = function(){ const a = {cancel(){}, finish(){}, play(){}, pause(){}, reverse(){}}; a.finished = Promise.resolve(a); return a; };
  w.Element.prototype.getAnimations = () => []; w.document.getAnimations = () => []; }});
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => { await sleep(1200); const w = dom.window, E = s => w.eval(s);
  E("OPT.speed=1e7; postFlow=function(){}; banner=async function(){}; floatText=function(){};");
  E("dispatch({t:'start', seed:5, roles:{knight:'host',mage:'host'}, party:['knight','mage'], specs:{knight:'templar',mage:'elemental'}, mode:'solo'})");
  const idle = async () => { for(let i = 0; i < 5000; i++){ if(!E('busy() || qRunning || Q.length > 0')) return; await sleep(2); } };
  await idle();
  const FIGHTS = [['boss','gearheart'], ['elite','juggernaut'], ['elite','marionettist'], ['elite','gearworktwins'], ['elite','greatclock'], ['ev','conductor']];
  let bad = 0;
  for(const [kind, key] of FIGHTS){
    E(`S.phase='map'; S.enemies=[]; heroList().forEach(h=>{h.dead=false;h.hp=h.maxHp;}); S.biome='citadel'; S.biomeIdx=0; S.affix=null; S.mapOpts=['${kind}']; ${kind==='elite'?`S.eliteBag=['${key}']; S.room=7;`:"BIOMES.citadel.boss='gearheart'; S.room=8;"}`);
    if(kind==='ev') E("S.phase='event'; ev2Fight({ev:'tram', list:[{be:'conductor'}], special:{name:'The Conductor', desc:''}, elite:true})"); else E(`dispatch({t:'room', type:'${kind}'})`); await sleep(300); await idle(); console.log('  fight', E('S.phase'), E('S.enemies.map(e=>e.elk||e.key).join(",")'));
    const stages = kind === 'boss' ? ['p1', 'p3'] : ['p1'];
    for(const st of stages){
      if(st === 'p3'){ E("(async()=>{ const b=S.enemies.find(e=>e.elk==='gearheart'); b.phase=3; await BOSS_PHASES.b_gearheart[3].enter(b); })()"); await sleep(300); await idle(); }
      const r = JSON.parse(E(`(()=>{ const sn=c3SnapTake(); window.__miss=c3SnapEnc(S).miss; const before=S.enemies.map(e=>(e.elk||e.key)+':'+typeof e.ai); const ok=c3SnapApply(JSON.parse(JSON.stringify(sn)));
        const after=S.enemies.map(e=>(e.elk||e.key)+':'+typeof e.ai); let rollErr=''; for(const e of S.enemies) if(!e.dead){ try{ const sv=e.turn; e.ai(e); }catch(x){ rollErr+=(e.elk||e.key)+' '+x.message+'; '; } }
        return JSON.stringify({miss:window.__miss, hashOk:ok, before, after, rollErr}); })()`));
      const lost = r.after.filter(x => !x.endsWith('function'));
      if(lost.length || r.rollErr) bad++;
      console.log(kind, key, st, 'miss', r.miss, 'hashOk', r.hashOk, 'lostAI', JSON.stringify(lost), r.rollErr ? 'ERR ' + r.rollErr : '');
    }
  }
  console.log(bad ? 'SNAPCHK FAIL ' + bad : 'SNAPCHK OK', 'errs', errs.length, errs.slice(0, 3)); process.exit(bad ? 1 : 0);
})();
