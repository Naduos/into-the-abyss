const wait = async (n=800) => { for(let i=0;i<n && (busy() || S.phase!=='hero');i++) await new Promise(r=>setTimeout(r,25)); };
const waitFight = async () => { for(let i=0;i<800 && !(S.phase==='hero' && !busy());i++) await new Promise(r=>setTimeout(r,30)); await new Promise(r=>setTimeout(r,200)); };
const H = () => S.heroes[S.party.find(id=>S.heroes[id].spec==='stormweaver')];
const newFight = async (min=3) => { for(let k=0;k<30;k++){ S.room = 8; startFight('normal'); await waitFight(); if(S.enemies.length>=min) return; } };
const resetEn = () => alive().forEach(e => { e.hp = e.maxHp = 3000; e.block = 0; e.status = {}; e.passive = {}; e.ccImmune = false; e.dead=false; });
const prep = (h, o={}) => { h.status = {}; h.energy = 5; h.block = 0; h.hp = h.maxHp; h.hand = []; h.turnPlays = 0; h.lastType = o.lastType||null; h.swT = {cards:0, atk:0, sb:0, sparks:0}; h.swN = 0; h.swPend = 0; h.swLivN = 0; delete h.swAF; delete h.swNoChain; h.dead=false; h.draw = Array.from({length:15}, ()=>newCard("ar_crouch")); };
const strip = s => String(s).replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
const VAR = [['N',{}],['U',{upgraded:true}],['F',{foil:true}],['FU',{foil:true,upgraded:true}]];
const mkSpark = () => newCard('sparkarrow');
const snap = h => ({hp:h.hp, blk:h.block, en:h.energy, st:{...h.status}, hand:h.hand.length, hs:h.hand.filter(c=>c.key==='sparkarrow').length, draw:h.draw.length});
const diffSt = (a,b) => { const r={}; for(const k of new Set([...Object.keys(a),...Object.keys(b)])) if((a[k]||0)!==(b[k]||0)) r[k]=(b[k]||0)-(a[k]||0); return r; };
// Scenario S1: cloud 6, T = {cards4, atk2, sb2, sparks2}, momentum 3, 2 Sparks + 4 filler in hand
const S1 = {cloud:6, T:{cards:4, atk:2, sb:2, sparks:2}, mom:3, sparksHand:2, filler:4};
const S0 = {cloud:0, T:{cards:0, atk:0, sb:0, sparks:0}, mom:0, sparksHand:0, filler:0};
async function playOne(h, c, sc, tIdx=0, extra){
  resetEn(); prep(h, {lastType:(CARDS[c.key]||{}).type==='buff'?'buff':(CARDS[c.key]||{}).type});
  if(sc.cloud) h.status.swCloud = sc.cloud; h.swT = {...sc.T}; if(sc.mom) h.status.momentum = sc.mom;
  for(let i=0;i<sc.filler;i++) h.hand.push(newCard('ar_crouch')); for(let i=0;i<sc.sparksHand;i++) h.hand.push(mkSpark());
  if(extra) extra(h);
  h.hand.push(c); h.deck.push(c);
  const A = alive(), hp0 = A.map(e=>e.hp), es0 = A.map(e=>({...e.status})), s0 = snap(h), cost = stats(c).cost;
  const handBefore = h.hand.filter(x=>x!==c && x.key!=='sparkarrow').length;
  dispatch({t:'play', h:h.id||S.party.find(id=>S.heroes[id]===h), card:c.id, target:A[tIdx] && A[tIdx].id});
  await wait();
  const s1 = snap(h); const dmgPer = A.map((e,i)=>hp0[i]-e.hp);
  const handAfter = h.hand.filter(x=>x.key!=='sparkarrow').length;
  return {cost, dmgTot:dmgPer.reduce((a,b)=>a+b,0), dmgPer, dmgMax:Math.max(...dmgPer), nHit:dmgPer.filter(x=>x>0).length, block:s1.blk-s0.blk, energyNet:(s1.en-s0.en)+cost, cloud:(h.status.swCloud||0)-(s0.st.swCloud||0), cloudNow:h.status.swCloud||0,
    sparks:s1.hs-s0.hs, draw:handAfter-handBefore, mom:(h.status.momentum||0)-(s0.st.momentum||0), hs:diffSt(s0.st,h.status), es:A.map((e,i)=>diffSt(es0[i],e.status)), swT:{...h.swT}, swN:h.swN, hp:s1.hp-s0.hp};
}
