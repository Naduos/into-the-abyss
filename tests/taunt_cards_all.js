// Alle Karten mit Taunt (Text oder Feld) in 4 Varianten spielen: Taunt-Status gesetzt? node tauntcards.js game.html
const fs=require('fs');const {JSDOM,VirtualConsole}=require('/home/claude/dev/tools/node_modules/jsdom');
const html=fs.readFileSync(process.argv[2],'utf8').replace(/<script src="https:\/\/unpkg[^>]*><\/script>/,'');
const errs=[];const vc=new VirtualConsole();vc.on('error',(...a)=>errs.push(a.map(String).join(' ').slice(0,200)));
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){w.Element.prototype.animate=function(){const a={cancel(){},finish(){},play(){},pause(){}};a.finished=Promise.resolve(a);return a;};w.Element.prototype.getAnimations=()=>[];w.document.getAnimations=()=>[];}});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{await sleep(1200);const w=dom.window,E=s=>w.eval(s);E("OPT.speed=1e7; banner=async function(){};");
const idle=async()=>{for(let i=0;i<4000;i++){if(!E('busy()||qRunning||Q.length>0'))return;await sleep(2);}};
const list=JSON.parse(E(`JSON.stringify(Object.keys(CARDS).filter(k=>{ const C=CARDS[k]; let t=''; try{ t=JSON.stringify(C,(kk,v)=>typeof v==='function'?String(v):v); }catch(e){} return /taunt/i.test(t); }).map(k=>[k,CARDS[k].spec||'', CARDS[k].char||'']))`));
const clsOfSpec=JSON.parse(E(`JSON.stringify((()=>{ const o={}; for(const c of Object.keys(SPECS)) for(const s of (SPECS[c]||[])) o[s.id]=c; return o; })())`)); const DEF={brawler:'nightfighter', knight:'templar'};
console.log('cards', list.length);
const out=[];
for(let [k,spec,ch] of list){ const cls=clsOfSpec[spec]||ch; if(!spec) spec=DEF[cls]||(SPECS0=>SPECS0)(JSON.parse(E(`JSON.stringify(SPECS['${cls}'][0].id)`))); if(!cls){ out.push(k+' ?cls '+spec); continue; }
  for(const [up,foil] of [[0,0],[1,0],[0,1],[1,1]]){
    E(`dispatch({t:'start', seed:3, roles:{${cls}:'host'}, party:['${cls}'], specs:{${cls}:'${spec}'}, mode:'solo'})`); await sleep(50); await idle();
    for(let i=0;i<40 && E("S.phase")!=='hero';i++){ E(`(()=>{ if(S.phase==='biome'){ dispatch({t:'biomego', h:'${cls}'}); return; } if(S.phase==='map'){ dispatch({t:'room', type:'fight', h:'${cls}'}); return; } if(S.phase==='formation'){ const o=S.formation.slice(); if(o.includes(null)){ o[o.indexOf(null)]='${cls}'; dispatch({t:'formation', h:'${cls}', order:o}); } else dispatch({t:'fready', h:'${cls}'}); } })()`); await sleep(20); await idle(); }
    const r=E(`(()=>{ const h=S.heroes['${cls}']; h.energy=10; h.status={}; const c=newCard('${k}'); if(${up}) c.up=true; if(${foil}) c.foil=true; h.hand.push(c); const s=stats(c); const e=alive()[0];
      const txt=(typeof cardText==='function'? String(cardText(c)||''):'').replace(/<[^>]+>/g,''); const tgt=s.dmg||CARDS[c.key].target==='enemy'?e&&e.id:h.id;
      window.__r=null; enqueue({t:'play', h:h.id, card:c.id, target:tgt}); return JSON.stringify({txtTaunt:/taunt/i.test(txt), cost:s.cost, tgt}); })()`);
    await sleep(30); await idle();
    // Karten mit Auswahl/Ziel: evtl. offene Wahl
    const st=E(`JSON.stringify({taunt:S.heroes['${cls}'].status.taunt, ph:S.phase, inHand:S.heroes['${cls}'].hand.some(x=>x.key==='${k}')})`);
    out.push(`${k} (${spec}) ${up?'U':'-'}${foil?'F':'-'} ${r} -> ${st}`);
  } }
fs.writeFileSync('/tmp/citdesync/tauntcards.txt', out.join('\n'));
console.log(out.filter(x=>!/"taunt":[1-9]/.test(x)).join('\n')); console.log('errs',errs.length,errs.slice(0,3)); process.exit(0);})();
