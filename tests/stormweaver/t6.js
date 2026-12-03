const R=[]; const ck=(n,ok,d)=>R.push({n,ok:!!ok,d:d===undefined?'':d});
await newFight(3); const h=H(); const hid=S.party.find(id=>S.heroes[id]===h);
h.maxHp=h.hp=9999;
const play = async (c, tgt) => { const A=alive(); dispatch({t:'play', h:hid, card:c.id, target:(tgt||A[0]).id}); await wait(); };
const give = (key, v={}) => { const c={...newCard(key),...v,gems:[]}; h.hand.push(c); h.deck.push(c); return c; };
const base = (o={}) => { resetEn(); prep(h); h.energy=10; h.maxHp=h.hp=9999; if(o.cloud) h.status.swCloud=o.cloud; };
const sparksIn=()=>h.hand.filter(c=>c.key==='sparkarrow').length;
const endTurn = async () => { dispatch({t:'end', h:hid}); for(let i=0;i<1200 && !(S.phase==='hero' && !busy() && !h.turnDone);i++) await new Promise(r=>setTimeout(r,25)); await new Promise(r=>setTimeout(r,150)); };

// ===== P1 Passiv-Zaehler =====
base(); 
let a=give('ar_crouch'), b=give('ar_crouch'), c3=give('ar_crouch'), d4=give('ar_crouch');
await play(a); await play(b); ck('P1 2 Karten: noch kein Spark, Zaehler 2/3', sparksIn()===0 && h.swN===2, [sparksIn(),h.swN]);
await play(c3); ck('P1 3. Karte: 1 Spark, Zaehler 0', sparksIn()===1 && h.swN===0, [sparksIn(),h.swN]);
// Sparks zaehlen nicht
const sp = h.hand.find(c=>c.key==='sparkarrow'); await play(sp); ck('P1 Spark spielen zaehlt nicht (swN bleibt 0, kein neuer Spark)', h.swN===0 && sparksIn()===0, [h.swN, sparksIn()]);
base(); { const x=give('ar_crouch'), y=give('ar_crouch'), z=give('ar_crouch'); h.hand.push(mkSpark()); await play(x); await play(y); await play(h.hand.find(c=>c.key==='sparkarrow')); ck('P1 2 Karten + Spark gespielt -> noch 2/3, kein neuer Spark', h.swN===2 && sparksIn()===0, [h.swN,sparksIn()]); await play(z); ck('P1 3. echte Karte -> Spark', sparksIn()===1, sparksIn()); }
// volle Hand 3/3
base(); { for(let i=0;i<9;i++) h.hand.push(newCard('ar_crouch')); // 9 Karten
  const x=give('ar_crouch'); // 10
  h.swN=2; await play(x); // 3. Karte gespielt -> Hand 9 -> Platz -> Spark kommt
  ck('P1 Hand 10, 3. Karte macht Platz: Spark entsteht normal (Hand=9+1)', sparksIn()===1 && h.hand.length===10, [sparksIn(),h.hand.length]); }
base(); { h.hand=[]; for(let i=0;i<8;i++) h.hand.push(newCard('sw_sparkscreen')); h.hand.push(mkSpark()); const x=give('ar_crouch'); // hand 10 exakt (8+1+1)
  h.swN=2; ck('P1 Vorbereitung Hand=10', h.hand.length===10, h.hand.length);
  const gust = h.hand[0]; // sparkscreen gibt Spark (keine Platz) -> spiele ar_crouch (3.): Hand wird 9 -> Platz
  await play(x); ck('P1 volle Hand: 3. Karte spielen macht Platz, Spark kommt sofort, Zaehler 0 (Platz-Karte zaehlt nicht doppelt)', sparksIn()===2 && h.swN===0 && h.swPend===0, [sparksIn(),h.swN,h.swPend,h.hand.length]); }
// echt voll: Passiv kann nicht ausloesen -> wartet. Hand 10 ohne die Karte: Karte kommt aus Hand => 9 -> immer Platz. Warten tritt nur auf, wenn Karte nicht aus Hand kommt (Arc Flood, Galvanic mit Hand voll durch Draw)
base(); { // Galvanic Flurry: zaehlt 3, Hand wird durch Draw-Karte voll? Simuliere: swChain direkt mit voller Hand
  h.hand=[]; for(let i=0;i<10;i++) h.hand.push(newCard('sw_sparkscreen')); h.swN=2; const dummy=newCard('ar_crouch'); swChain(h, dummy, {ax:{}});
  ck('P1 Hand voll beim 3. Zaehler: kein Spark, wartet (swPend=1, swN=3 -> HUD 3/3)', sparksIn()===0 && h.swPend===1 && h.swN===3, [sparksIn(),h.swPend,h.swN]);
  const hud = swChainHud(h); ck('P1 HUD zeigt 3/3 + swwait', /3\/3/.test(hud) && /swwait/.test(hud), hud.slice(0,200));
  // naechste gespielte Karte (Platz frei) -> Spark, Zaehler 0, Platz-Karte zaehlt nicht
  h.hand.pop(); swChain(h, dummy, {ax:{}}); ck('P1 Platz frei: Spark entsteht, swN=0, swPend=0', sparksIn()===1 && h.swN===0 && h.swPend===0, [sparksIn(),h.swN,h.swPend]);
  swChain(h, dummy, {ax:{}}); swChain(h, dummy, {ax:{}}); ck('P1 danach 2 Karten -> noch kein 2. Spark', sparksIn()===1, [sparksIn(),h.swN]); h.hand.shift(); swChain(h,dummy,{ax:{}}); ck('P1 3. -> 2. Spark', sparksIn()===2, sparksIn()); }
// Spark aus Karte bei voller Hand geht verloren
base(); { h.hand=[]; for(let i=0;i<9;i++) h.hand.push(newCard('sw_sparkscreen')); const c=give('sw_nocksparks'); await play(c); ck('P1 Nock Sparks bei Hand 9 (nach Spielen 9): +1 Spark (Platz 1), 2. verloren', sparksIn()===1 && h.hand.length===10, [sparksIn(),h.hand.length]); }
// Pro Zug: neuer Zug setzt Zaehler zurueck
base(); { const x=give('ar_crouch'), y=give('ar_crouch'); await play(x); await play(y); const n0=h.swN; await endTurn(); ck('P1 Zug-Ende: Zaehler zurueck auf 0 im neuen Zug (war 2)', n0===2 && h.swN===0, [n0,h.swN,S.round]); }

// ===== P2 Fading =====
base(); { h.hand=[]; h.hand.push(mkSpark(), mkSpark(), newCard('ar_crouch')); h.discard=[]; await endTurn(); 
  ck('P2 Fading: Sparks nach Zugende weg aus Hand/Ablage/Deck', !h.hand.some(c=>c.key==='sparkarrow') && !h.discard.some(c=>c.key==='sparkarrow') && !h.draw.some(c=>c.key==='sparkarrow') && !h.deck.some(c=>c.key==='sparkarrow'), [h.hand.length,h.discard.length]); }
base(); { h.status.swLiving=1; h.hand=[mkSpark(), mkSpark()]; await endTurn(); ck('P2 Living Lightning: Sparks bleiben ueber Zugende', h.hand.filter(c=>c.key==='sparkarrow').length===2, h.hand.map(c=>c.key)); h.status.swLiving=0; delete h.status.swLiving; }
return {R};
