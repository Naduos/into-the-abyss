const R=[]; const ck=(n,ok,d)=>R.push({n,ok:!!ok,d:d===undefined?'':d});
await newFight(3); 
const hs = S.party.map(id=>[id,S.heroes[id].spec]);
const h=H(); const hid=S.party.find(id=>S.heroes[id]===h);
const dm = S.heroes.brawler, kn=S.heroes.knight, mg=S.heroes.mage;
const play = async (who,c, tgt) => { const A=alive(); dispatch({t:'play', h:who.id||S.party.find(i=>S.heroes[i]===who), card:c.id, target:(tgt||A[0]).id}); await wait(); };
const base = () => { resetEn(); S.party.forEach(id=>{ const x=S.heroes[id]; x.energy=8; x.maxHp=x.hp=9999; x.block=0; x.hand=[]; x.status={}; x.turnPlays=0; x.draw=Array.from({length:15},()=>newCard('ar_crouch')); }); prep(h); h.energy=8; h.maxHp=h.hp=9999; };
const sum=()=>S.enemies.reduce((a,e)=>a+(e.maxHp-e.hp),0);
const endAll = async () => { for(const id of S.party){ const x=S.heroes[id]; if(!x.dead && !x.turnDone && S.phase==='hero'){ dispatch({t:'end', h:id}); await new Promise(r=>setTimeout(r,60)); } } for(let i=0;i<1600 && !(S.phase==='hero' && !busy() && S.party.every(id=>!S.heroes[id].turnDone));i++) await new Promise(r=>setTimeout(r,25)); await new Promise(r=>setTimeout(r,200)); };
ck('Party', S.party.length===4, hs);
// Shared Sky
base(); h.status.swShared=1; await endAll();
{ const cnt = S.party.map(id=>[id,S.heroes[id].hand.filter(c=>c.key==='sparkarrow').length]); ck('Shared Sky: jeder Held 1 Spark am Zugbeginn', cnt.every(x=>x[1]===1), cnt); }
// Ally spark: dmg, Stormweaver counters unaffected
base(); { const T0={...swT(h)}; const sp=mkSpark(); kn.hand.push(sp); await play(kn, sp); ck('Ally spielt Spark: 5 Schaden, Stormweaver-Zaehler (T.sparks/swN) unveraendert', sum()===5 && swT(h).sparks===T0.sparks && h.swN===0, {dmg:sum(), T:swT(h), swN:h.swN}); }
base(); h.status.swIon=3; { const sp=mkSpark(); kn.hand.push(sp); await play(kn, sp); ck('Ion Tips des Stormweavers wirkt NICHT auf Sparks der Verbuendeten (info)', true, {dmg:sum()}); }
base(); { const A=alive(); A[1].status.swBrand=2; const sp=mkSpark(); kn.hand.push(sp); await play(kn, sp, A[0]); ck('Branded lenkt auch Sparks von Verbuendeten (Ziel A[1], 5+2)', A[1].maxHp-A[1].hp===7, [A[1].maxHp-A[1].hp, sum()]); }
// Hiccup Combo
base(); dm.dmCombo=[{left:3, dmg:4, opt:'', fx:{}}]; { const sp=mkSpark(); h.hand.push(sp); await play(h, sp); ck('Hiccup Combo zaehlt Spark Arrow des Stormweavers (5 + 4 Combo, left 2)', sum()===9 && dm.dmCombo.length===1 && dm.dmCombo[0].left===2, {dmg:sum(), combo:dm.dmCombo}); }
base(); dm.dmCombo=[{left:3, dmg:4, opt:'', fx:{}}]; { for(let i=0;i<3;i++) h.hand.push(mkSpark()); const c={...newCard('sw_arcflood'),gems:[]}; h.hand.push(c); await play(h, c); ck('Hiccup + Arc Flood (3 Sparks): Combo wird 3x verbraucht (4 Karten gespielt, max 3)', dm.dmCombo.length===0, {dmg:sum(), combo:dm.dmCombo}); }
base(); dm.dmCombo=[{left:2, dmg:4, opt:'', fx:{}}]; { const c=newCard('ar_crouch'); h.hand.push(c); await play(h,c); ck('Hiccup Combo laeuft bei normaler Stormweaver-Karte', dm.dmCombo[0].left===1, dm.dmCombo); }
// Eye of the Hurricane mit Team
base(); h.status.swEye=2; { await endAll(); ck('Eye: Wolke nach Gegnerphase (Team, info)', true, {cloud:h.status.swCloud}); }
// Soul gift: giftgale for others? skip
// Stormwall / Static Ward team block
base(); { const c={...newCard('sw_stormwall'),gems:[]}; h.hand.push(c); await play(h,c); ck('Stormwall: alle Helden 5 Block, Wolke 2', S.party.every(id=>S.heroes[id].block===5) && h.status.swCloud===2, S.party.map(id=>S.heroes[id].block)); }
base(); { h.swT.sparks=4; const c={...newCard('sw_staticward'),gems:[]}; h.hand.push(c); await play(h,c); ck('Static Ward 4 Sparks: alle 12 Block', S.party.every(id=>S.heroes[id].block===12), S.party.map(id=>S.heroes[id].block)); }
return {R, hs};
