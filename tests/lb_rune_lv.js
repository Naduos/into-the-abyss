// Regression: Runen-Stufe im Leaderboard-Deck ueberlebt Worker-Validierung (KEYRE) und kommt beim Entpacken zurueck. Aufruf: node tests/lb_rune_lv.js [game.html]
const {chromium}=require('playwright');
const fs=require('fs');
const w=fs.readFileSync((process.env.REPO||'/home/claude/dev')+'/cloudflare/leaderboard-worker.js','utf8');
const i=w.indexOf('function lbDeck'), j=w.indexOf('function lbStats');
const srv=new Function(w.slice(i,j)+';return lbDeck;')();
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('file://'+(process.argv[2]||'/home/claude/src/game.html'));await p.waitForTimeout(1500);
const packed=await p.evaluate(()=>{const k=Object.keys(CARDS).find(k=>!CARDS[k].token);return lbPackDeck([{id:'a',gems:[],key:k,rune:{type:'rn_focus',lv:4}},{id:'b',gems:[],key:k,rune:{type:'rn_wide'}},{id:'c',gems:[],key:k}]);});
console.log('packed',JSON.stringify(packed.map(e=>e[4])));
const s=srv(packed); console.log('server',JSON.stringify(s.map(e=>e[4])));
const un=await p.evaluate(l=>lbUnpackDeck(l).map(c=>c.rune?c.rune.type+'/'+rfLv(c.rune):'-'),s);console.log('unpack',un);
const old=await p.evaluate(()=>lbUnpackDeck([[Object.keys(CARDS)[0],0,0,[],'rn_focus@3']]).map(c=>c.rune&&rfLv(c.rune)));console.log('old@',old);
const ok=s[0][4]==='rn_focus__4'&&un[0]==='rn_focus/4'&&un[1]==='rn_wide/1'&&old[0]===3;console.log(ok?'lb_rune_lv ok':'lb_rune_lv FAIL');process.exitCode=ok?0:1;
await b.close();})();
