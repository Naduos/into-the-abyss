// Nightfighter vorn, Grabber-Haul geplant, spielt Provoke+ : bleibt Taunt? node provhaul.js game.html
const fs=require('fs');const {JSDOM,VirtualConsole}=require('/home/claude/dev/tools/node_modules/jsdom');
const html=fs.readFileSync(process.argv[2],'utf8').replace(/<script src="https:\/\/unpkg[^>]*><\/script>/,'');
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),beforeParse(w){w.Element.prototype.animate=function(){const a={cancel(){},finish(){},play(){},pause(){}};a.finished=Promise.resolve(a);return a;};w.Element.prototype.getAnimations=()=>[];w.document.getAnimations=()=>[];}});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{await sleep(1200);const E=s=>dom.window.eval(s);E("OPT.speed=1e7; banner=async function(){};");
const idle=async()=>{for(let i=0;i<4000;i++){if(!E('busy()||qRunning||Q.length>0'))return;await sleep(2);}};
E("dispatch({t:'start', seed:9, roles:{brawler:'host',mage:'host',ranger:'host'}, party:['brawler','mage','ranger'], specs:{brawler:'nightfighter',mage:'druid',ranger:'rift'}, mode:'solo'})");await idle();
for(let i=0;i<40&&E('S.phase')!=='hero';i++){E("(()=>{ if(S.phase==='biome') dispatch({t:'biomego', h:'brawler'}); else if(S.phase==='map') dispatch({t:'room', type:'fight', h:'brawler'}); else if(S.phase==='formation'){ const o=S.formation.slice(); if(o.includes(null)){ o[o.indexOf(null)]=S.party.find(id=>!o.includes(id)); dispatch({t:'formation', h:'brawler', order:o}); } else dispatch({t:'fready', h:'brawler'}); } })()");await sleep(20);await idle();}
E("S.phase='map'; S.enemies=[]; S.biome='citadel'; S.biomeIdx=0; S.affix=null; S.mapOpts=['boss']; BIOMES.citadel.boss='gearheart'; S.room=8; dispatch({t:'room', type:'boss'})");await sleep(100);await idle();
// Runde 2 = Grabber+Saw
E("S.round=2; for(const e of S.enemies){ e.intentDone=false; rollIntent(e); }");
console.log('front', E("formationLiving()[0].id"), 'grabber', E("S.enemies.find(e=>e.elk==='armgrabber').intent.name"));
E("(()=>{ const h=S.heroes.brawler; h.energy=5; const c=newCard('provoke'); c.up=true; h.hand.push(c); enqueue({t:'play', h:'brawler', card:c.id, target:'brawler'}); })()");await sleep(50);await idle();
E("S.enemies.forEach(e=>{ try{ updateUnit(e); intentHTML(e); }catch(x){} }); heroList().forEach(updateUnit)");
console.log('taunt after play+intent refresh:', E("S.heroes.brawler.status.taunt"), 'saw targets', E("(()=>{ const s=S.enemies.find(e=>e.elk==='armsaw'); return atkTargets(s,s.intent).map(x=>x[0].id).join(); })()"), 'taunt now', E("S.heroes.brawler.status.taunt"));
process.exit(0);})();
