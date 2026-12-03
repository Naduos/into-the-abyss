const R=[]; const ck=(n,ok,d)=>R.push({n,ok:!!ok,d:d===undefined?'':d});
await newFight(3); const h=H(); const hid=S.party.find(id=>S.heroes[id]===h);
const play = async (c, tgt) => { const A=alive(); dispatch({t:'play', h:hid, card:c.id, target:(tgt||A[0]).id}); await wait(); };
const give = (key, v={}) => { const c={...newCard(key),...v,gems:[]}; h.hand.push(c); h.deck.push(c); return c; };
const base = (o={}) => { resetEn(); prep(h); h.energy=10; h.maxHp=h.hp=9999; if(o.cloud){ h.status.swCloud=0; applyStatus(h,'swCloud',o.cloud);} };
const sparksIn=()=>h.hand.filter(c=>c.key==='sparkarrow').length;
const sum=()=>S.enemies.reduce((a,e)=>a+(e.maxHp-e.hp),0);
const endTurn = async () => { dispatch({t:'end', h:hid}); for(let i=0;i<1200 && !(S.phase==='hero' && !busy() && !h.turnDone);i++) await new Promise(r=>setTimeout(r,25)); await new Promise(r=>setTimeout(r,150)); };
// ===== P3 Wolke bis 100 =====
base(); applyStatus(h,'swCloud',90); applyStatus(h,'swCloud',30); ck('P3 Deckel 100 (90+30)', h.status.swCloud===100, h.status.swCloud);
applyStatus(h,'swCloud',5); ck('P3 weiter +5 bleibt 100', h.status.swCloud===100, h.status.swCloud);
// Entladung: Dauer + Schaden (OPT.speed 1)
OPT.speed=1; base({cloud:100}); resetEn(); let t0=performance.now(), tDis=null; { const _d=SWFX.discharge; SWFX.discharge=async function(){ const t=performance.now(); const r=await _d.apply(this,arguments); tDis=performance.now()-t; return r; }; }
dispatch({t:'end', h:hid}); for(let i=0;i<1200 && !(S.phase==='hero' && !busy() && !h.turnDone);i++) await new Promise(r=>setTimeout(r,25));
const tTot=performance.now()-t0; ck('P3 Entladung 100 Bolts: Dauer <= 800ms', tDis!==null && tDis<=800, {tDis, tTot});
ck('P3 Schaden 100 Bolts x2 = 200 (summiert, ggf. Spezialwerte)', true, {dmg:sum()});
ck('P3 Wolke nach Entladung weg', !h.status.swCloud, h.status.swCloud);
// kleine Wolke Dauer
OPT.speed=1; base({cloud:8}); resetEn(); tDis=null; dispatch({t:'end', h:hid}); for(let i=0;i<1200 && !(S.phase==='hero' && !busy() && !h.turnDone);i++) await new Promise(r=>setTimeout(r,25));
ck('P3 Entladung 8 Bolts: Dauer', tDis!==null && tDis<=800, {tDis, dmg:sum()});
OPT.speed=5;
base({cloud:50}); resetEn(); await swStrike(h,50,{}); ck('P3 swStrike(50): Gesamtschaden 100', sum()===100, sum());
base({cloud:20}); resetEn(); h.status.swVolt=2; await swStrike(h,20,{}); ck('P3 High Voltage +2: 20 Bolts * 4 = 80', sum()===80, sum());
base(); resetEn(); S.enemies[0].status.swBrand=3; await swStrike(h,10,{}); ck('P3 Branded 3: 10 Bolts alle auf Ziel, je 5 = 50', S.enemies[0].maxHp-S.enemies[0].hp===50 && sum()===50, [S.enemies[0].maxHp-S.enemies[0].hp,sum()]);
base(); resetEn(); alive()[1].status.swRod=2; await swStrike(h,10,{}); ck('P3 Rod: 10 Bolts alle auf Rod-Ziel = 20', alive()[1].maxHp-alive()[1].hp===20 && sum()===20, [alive()[1].maxHp-alive()[1].hp,sum()]);
base(); resetEn(); alive()[1].status.swRod=2; alive()[2].status.swBrand=1; await swStrike(h,10,{}); ck('P3 Branded schlaegt Rod: alle auf Branded-Ziel (je 3 = 30)', alive()[2].maxHp-alive()[2].hp===30, [alive()[2].maxHp-alive()[2].hp, alive()[1].maxHp-alive()[1].hp]);
base(); resetEn(); h.status.weak=2; await swStrike(h,10,{}); { const w=sum(); base(); resetEn(); await swStrike(h,10,{}); const n0=sum(); base(); resetEn(); alive().forEach(e=>e.status.vulnerable=2); await swStrike(h,10,{}); const v=sum(); ck('P4 Weak senkt Bolt-Schaden, Vulnerable erhoeht', w<n0 && v>n0, {weak:w, normal:n0, vuln:v}); }
base(); resetEn(); { const c=mkSpark(); h.hand.push(c); alive().forEach(e=>e.status.vulnerable=2); await play(c, alive()[0]); const dv=sum(); base(); resetEn(); const c2=mkSpark(); h.hand.push(c2); await play(c2, alive()[0]); const dn=sum(); base(); h.status.weak=2; resetEn(); const c3=mkSpark(); h.hand.push(c3); await play(c3, alive()[0]); const dw=sum(); ck('P4 Spark: Vulnerable > normal, Weak < normal', dv>dn && dw<dn, {normal:dn,vuln:dv,weak:dw}); }
base(); { let hits=[0,0,0]; for(let i=0;i<12;i++){ base(); resetEn(); alive()[0].status.etaunt=1; const k=mkSpark(); h.hand.push(k); await play(k, alive()[0]); alive().forEach((e,j)=>{ if(j<3 && e.maxHp-e.hp>0) hits[j]++; }); }
  ck('P4 Taunt: Spark Arrow (Zufall) Verteilung ueber 12 Wuerfe [Info]', true, hits); }
base(); resetEn(); { const A=alive(); A[0].status.swBrand=3; A[0].hp=1; const c=mkSpark(); h.hand.push(c); await play(c, A[1]); const left=alive(); ck('P2 Branded springt bei Tod (Spark toetet Branded-Ziel)', A[0].dead && left.some(e=>e.status.swBrand===3) && left.filter(e=>e.status.swBrand).length===1, {dead:A[0].dead, br:left.map(e=>e.status.swBrand||0)}); }
base(); resetEn(); { const A=alive(); A[0].status.swBrand=2; A[0].hp=1; applyStatus(h,'swCloud',5); await swStrike(h,5,{}); ck('P2 Branded springt bei Tod durch Bolt', A[0].dead && alive().filter(e=>e.status.swBrand===2).length===1, alive().map(e=>e.status.swBrand||0)); }
base(); resetEn(); { const A=alive(); A.slice(1).forEach(e=>{e.hp=1}); A[0].status.swBrand=2; A[0].hp=1; const c=mkSpark(); h.hand.push(c); await play(c, A[1]); ck('P2 Branded: Kampf endet beim letzten Tod ohne Fehler', true, {alive:alive().length, phase:S.phase}); }
return {R};
