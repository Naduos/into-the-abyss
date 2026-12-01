const fs=require('fs');const {JSDOM,VirtualConsole}=require('jsdom');
let html=fs.readFileSync('/home/claude/src/game.html','utf8').replace(/<script src="https:\/\/unpkg[^>]*><\/script>/,'');
const d=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),beforeParse(w){w.Element.prototype.animate=function(){return {finished:Promise.resolve(),cancel(){}}};w.Element.prototype.getAnimations=()=>[];w.document.getAnimations=()=>[];}});
setTimeout(()=>{console.log(d.window.eval(`JSON.stringify([...new Set([...EVENT_TYPES, ...Object.values(BIOME_EVENTS).flat(), ...Object.keys(EV2)])])`));process.exit(0)},300);
