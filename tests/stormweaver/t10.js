const R=[]; const ck=(n,ok,d)=>R.push({n,ok:!!ok,d:d===undefined?'':d});
await newFight(3); const h=H(); const hid=S.party.find(id=>S.heroes[id]===h);
const play = async (c, tgt) => { const A=alive(); dispatch({t:'play', h:hid, card:c.id, target:(tgt||A[0]).id}); await wait(); };
const give = (key, v={}) => { const c={...newCard(key),...v,gems:[]}; h.hand.push(c); h.deck.push(c); return c; };
const base = (o={}) => { resetEn(); prep(h); h.energy=10; h.maxHp=h.hp=9999; if(o.cloud){ h.status.swCloud=0; applyStatus(h,'swCloud',o.cloud);} };
const sparksIn=()=>h.hand.filter(c=>c.key==='sparkarrow').length;
const sum=()=>S.enemies.reduce((a,e)=>a+(e.maxHp-e.hp),0);
const endTurn = async () => { dispatch({t:'end', h:hid}); for(let i=0;i<1200 && !(S.phase==='hero' && !busy() && !h.turnDone);i++) await new Promise(r=>setTimeout(r,25)); await new Promise(r=>setTimeout(r,150)); };
const E=()=>alive().length;
// Skybreaker ohne Limit
base({cloud:50}); { const c=give('sw_skybreaker'); h.energy=10; await play(c); ck('Skybreaker Wolke 50: 6+4*50=206, Wolke 0', sum()===206 && !h.status.swCloud, [sum(),h.status.swCloud]); }
base({cloud:50}); { const c=give('sw_skybreaker',{foil:true,upgraded:true}); await play(c); ck('Skybreaker FU Wolke 50: 9+5*50=259', sum()===259, sum()); }
base({cloud:50}); { const n=E(); const c=give('sw_skyfall'); await play(c); ck('Skyfall Wolke 50: 6 Area + 100 Bolts*2=200 (kein Limit), Wolke weg', sum()===6*n+200 && !h.status.swCloud, [sum(),6*n+200,h.status.swCloud]); }
base({cloud:100}); { const n=E(); const c=give('sw_skyfall',{upgraded:true}); await play(c); ck('Skyfall Wolke 100: 9 Area + 200 Bolts*2', sum()===9*n+400, [sum(),9*n+400]); }
// Cloud Fortress
for(const [cl,v,exp] of [[50,{},40],[50,{foil:true},40],[15,{},30],[2,{},8],[2,{upgraded:true},12],[100,{foil:true,upgraded:true},40],[10,{foil:true},30]]){ base({cloud:cl}); const c=give('sw_cloudfortress',v); const b0=h.block; await play(c); ck(`Cloud Fortress Wolke ${cl} ${JSON.stringify(v)} Block ${exp}`, h.block-b0===exp, h.block-b0); }
// Cloud Surge Deckel
base({cloud:60}); { const c=give('sw_cloudsurge'); await play(c); ck('Cloud Surge 60 -> Deckel 100', h.status.swCloud===100, h.status.swCloud); }
base({cloud:6}); { const c=give('sw_cloudsurge',{foil:true}); await play(c); ck('Cloud Surge Foil 6 -> (6+2)*2=16', h.status.swCloud===16, h.status.swCloud); }
// Call Lightning
base({cloud:30}); { const c=give('sw_calllightning'); await play(c); ck('Call Lightning N Wolke 30: 20 Bolts=40, Wolke bleibt 30', sum()===40 && h.status.swCloud===30, [sum(),h.status.swCloud]); }
base({cloud:30}); { const c=give('sw_calllightning',{upgraded:true}); await play(c); ck('Call Lightning U Wolke 30: 30 Bolts=60', sum()===60, sum()); }
base({cloud:30}); { const c=give('sw_calllightning',{foil:true,upgraded:true}); await play(c); ck('Call Lightning FU Wolke 30: 30 Bolts*3=90', sum()===90, sum()); }
// Call Lightning dann Zugende: Wolke schlaegt nochmal (zerstreut nicht beim Call, aber am Zugende)
base({cloud:10}); { const c=give('sw_calllightning'); await play(c); const d1=sum(); ck('Call Lightning: Wolke bleibt 10 danach', h.status.swCloud===10, h.status.swCloud); }
// Lingering Clouds
base(); { const c=give('sw_lingeringclouds'); await play(c); const c0=h.status.swCloud; await endTurn(); ck('Lingering Clouds: Wolke ueberlebt das Zugende (war 2)', c0===2 && h.status.swCloud===2 && !h.status.swLinger, [c0,h.status.swCloud,h.status.swLinger]); await endTurn(); ck('naechster Zug ohne Linger: Wolke zerstreut', !h.status.swCloud, h.status.swCloud); }
// Perfect Storm
base({cloud:50}); h.status.swPerfect=1; { await endTurn(); ck('Perfect Storm N: 50 -> behaelt 25 (nach Schlag)', h.status.swCloud===25, h.status.swCloud); }
base({cloud:40}); h.status.swPerfect=2; { await endTurn(); ck('Perfect Storm x2: 75% von 40 = 30', h.status.swCloud===30, h.status.swCloud); }
base({cloud:40}); h.status.swPerfect=3; { await endTurn(); ck('Perfect Storm x3: 100% -> 40 bleiben', h.status.swCloud===40, h.status.swCloud); }
// Perfect Storm + Cloud Surge waechst bis 100
base({cloud:50}); h.status.swPerfect=1; { const c=give('sw_cloudsurge'); await play(c); ck('Perfect+Surge: 100 (Deckel)', h.status.swCloud===100, h.status.swCloud); }
return {R};
