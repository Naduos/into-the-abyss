const R=[]; const ck=(n,ok,d)=>R.push({n,ok:!!ok,d:d===undefined?'':d});
await newFight(3); const h=H(); const hid=S.party.find(id=>S.heroes[id]===h);
const play = async (c, tgt) => { const A=alive(); dispatch({t:'play', h:hid, card:c.id, target:(tgt||A[0]).id}); await wait(); };
const give = (key, v={}) => { const c={...newCard(key),...v,gems:[]}; h.hand.push(c); h.deck.push(c); return c; };
const base = (o={}) => { resetEn(); prep(h); h.energy=10; h.maxHp=h.hp=9999; if(o.cloud){ h.status.swCloud=0; applyStatus(h,'swCloud',o.cloud);} };
const sparksIn=()=>h.hand.filter(c=>c.key==='sparkarrow').length;
const sum=()=>S.enemies.reduce((a,e)=>a+(e.maxHp-e.hp),0);
const endTurn = async () => { dispatch({t:'end', h:hid}); for(let i=0;i<1200 && !(S.phase==='hero' && !busy() && !h.turnDone);i++) await new Promise(r=>setTimeout(r,25)); await new Promise(r=>setTimeout(r,150)); };
// Endless Storm
base(); h.status.swEndless=1; { const a=give('ar_crouch'),b=give('ar_crouch'); await play(a); ck('Endless Storm: nach 1 Karte kein Spark, 1/2', sparksIn()===0 && h.swN===1, [sparksIn(),h.swN]); await play(b); ck('Endless Storm: 2. Karte -> 1 Spark', sparksIn()===1 && h.swN===0, [sparksIn(),h.swN]); }
base(); h.status.swEndless=2; { const a=give('ar_crouch'),b=give('ar_crouch'); await play(a); await play(b); ck('Endless Storm x2: 2 Sparks pro Ausloesung', sparksIn()===2, sparksIn()); }
base(); h.status.swEndless=1; { const a=give('sw_galvanicflurry'); await play(a); ck('Endless + Galvanic Flurry (zaehlt 3): 1 Spark (3 -> 1 Ausloesung + Rest 1)', sparksIn()===1 && h.swN===1, [sparksIn(),h.swN]); }
base(); h.status.swEndless=1; { h.hand=[]; for(let i=0;i<10;i++) h.hand.push(newCard('sw_sparkscreen')); h.swN=1; swChain(h,newCard('ar_crouch'),{ax:{}}); ck('Endless Storm voll: wartet 2/2', h.swPend===1 && h.swN===2 && /2\/2/.test(swChainHud(h)), [h.swPend,h.swN,swChainHud(h).slice(0,160)]); }
base(); { const a=give('sw_galvanicflurry'); await play(a); ck('Galvanic Flurry zaehlt 3: 1 Spark sofort', sparksIn()===1 && h.swN===0, [sparksIn(),h.swN]); }
// Arc Flood Interaktionen
base(); h.status.swAura=2; h.status.swIon=1; h.status.swCap=1; { h.hand.push(mkSpark(),mkSpark(),mkSpark()); const b0=h.block; const e0=h.energy; const c=give('sw_arcflood'); const mom0=h.status.momentum||0; await play(c); ck('Arc Flood 3 Sparks: je 5+3+1=9 -> 27; Aura 3x2 Block; Capacitor Energie bei 2. Spark (+1); Spark zaehlt T.sparks=3', sum()===27 && h.block-b0===6 && h.swT.sparks===3 && h.energy===e0-1+1, {dmg:sum(),blk:h.block-b0,T:h.swT,en:h.energy-e0}); ck('Arc Flood: Chain nicht ausgeloest (nur Arc Flood zaehlt 1)', h.swN===1 && sparksIn()===0, [h.swN,sparksIn()]); ck('Arc Flood: Momentum durch Spark-Spiel nicht veraendert', (h.status.momentum||0)===mom0, [h.status.momentum,mom0]); }
// Lightning Rider hand full
base(); { h.hand=[]; for(let i=0;i<8;i++) h.hand.push(newCard('sw_sparkscreen')); h.status.momentum=4; const c=give('sw_lightningrider'); h.hand.push(newCard('ar_crouch')); await play(c); ck('Lightning Rider Hand voll: kein Fehler; Spark verloren falls kein Platz', true, {hand:h.hand.length, sp:sparksIn(), cloud:h.status.swCloud}); }
base(); { h.status.momentum=0; const c=give('sw_lightningrider'); await play(c); ck('Lightning Rider ohne Momentum: kein Spark/Wolke, Karte gespielt/Vanish', sparksIn()===0 && !h.status.swCloud, [sparksIn(),h.status.swCloud]); }
// Storm Rhythm
base(); h.status.swRhythm=1; { h.lastType='attack'; const c=give('ar_crouch'); await play(c); ck('Storm Rhythm: Typwechsel Attack->Block => +1 Momentum => +1 Wolke', h.status.swCloud===1 && h.status.momentum===1, [h.status.swCloud,h.status.momentum]); const c2=give('ar_crouch'); await play(c2); ck('Storm Rhythm: gleicher Typ => keine Wolke', h.status.swCloud===1, h.status.swCloud); }
// Capacitor: nur 2. Spark
base(); h.status.swCap=1; { for(let i=0;i<4;i++) h.hand.push(mkSpark()); const e0=h.energy; for(let i=0;i<3;i++){ await play(h.hand.find(x=>x.key==='sparkarrow')); } ck('Capacitor: nur beim 2. Spark +1 Energie (3 Sparks)', h.energy===e0, [h.energy-e0]); }
// Eye of the Hurricane
base(); { h.status.swEye=2; const n0=alive().length; await endTurn(); ck('Eye of the Hurricane: Wolke aus Gegner-Angriffen (info)', true, {cloud:h.status.swCloud, enemies:n0, eye:h.status.swEye}); }
base(); { h.status.swEye=2; h.block=500; await endTurn(); ck('Eye of the Hurricane: auch bei geblocktem Angriff (info)', true, {cloud:h.status.swCloud}); }
// Lightning Rod Zaehlung
base(); { const A=alive(); A[0].status.swRod=2; const t0=S.round; await endTurn(); const a1=A[0].status.swRod; await endTurn(); const a2=A[0].status.swRod; ck('Rod 2: nach 1 Zug 1, nach 2 Zuegen weg', a1===1 && !a2, [a1,a2,S.round-t0]); }
// Living Lightning
base(); h.status.swLiving=1; { for(let i=0;i<5;i++) h.hand.push(mkSpark()); const h0=h.hand.length; await play(h.hand.find(x=>x.key==='sparkarrow')); const d1=h.hand.length; ck('Living: 1. Spark kein Draw', d1===h0-1, [h0,d1]); await play(h.hand.find(x=>x.key==='sparkarrow')); ck('Living: 2. Spark -> Draw 1', h.hand.length===d1-1+1, [d1,h.hand.length]); }
base(); h.status.swLiving=2; { for(let i=0;i<2;i++) h.hand.push(mkSpark()); await play(h.hand.find(x=>x.key==='sparkarrow')); ck('Living x2: +1 Wolke je Spark', h.status.swCloud===1, h.status.swCloud); }
base(); h.status.swLiving=1; h.status.swLiv_fx=1; { ck('Living Foil via c3fx (info)', true, typeof c3fx); }
// Crackling Aura / Ion Tips / Supercharge Summe
base(); h.status.swIon=2; h.status.swSuper=3; { const c=mkSpark(); h.hand.push(c); await play(c); ck('Spark 5+Ion2+Super3 = 10', sum()===10, sum()); }
base(); h.status.swEndless=1; h.fx_dummy=1; 
return {R};
