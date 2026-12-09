(async () => {
  FASTFWD = true; OPT.speed = 50;
  const h = S.heroes.mage; const out = {};
  const wait = async () => { for(let i = 0; i < 600 && busy(); i++) await new Promise(r => setTimeout(r, 10)); };
  const strip = x => String(x).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
  function reset(w){
    h.spec='celestial'; h.dead=false; h.maxHp=100; h.hp=60; h.block=0; h.status={}; h.energy=10; h.hand=[]; h.discard=[]; h.vanished=[]; h.deck=h.deck||[];
    h.m2={els:{},lq:[],bond:{},conduit:0,heals:0,wrath:w?1:0,haloThr:3,lcount:0,spirit:null}; h.m2dot=[]; h.m2hot=[];
    S.enemies.forEach((e,i)=>{e.dead=false;e.maxHp=500;e.hp=500;e.block=0;e.status={};e.passive={};e.frozen=false;e.m2dot=[];e.m2bb=null;e.m2sealN=0;e.m2condUsed=0;e.m2wconst=0;e.m2wtick=0;e.boss=false});
    S.phase='hero';S.active=h.id;S.round=1; }
  async function play(k,v,e){ const c={...newCard(k),...(v||{})}; c.gems=[]; h.hand.push(c); h.deck.push(c); const hp0=e.hp; dispatch({t:'play',h:h.id,card:c.id,target:e.id}); await wait(); return hp0-e.hp; }
  const E = () => S.enemies[0];
  // Exposed
  reset(1); await play('angelicveil',{upgraded:true},E()); out.exposedStatus=E().status.celExposed;
  let d0=await play('celmend',{},E()); // wrath mend dmg 9 *1.35 = 12.15
  out.exposedDmg=d0;
  reset(1); out.baseDmg=await play('celmend',{},E());
  // pv with exposed
  reset(1); await play('angelicveil',{upgraded:true},E()); const c1={...newCard('celmend')}; c1.gems=[]; h.hand.push(c1); const pv=await simulatePlay(h.id,c1.id,E().id); out.exposedPv=pv[E().id].hp;
  // Forsaken stack + cap
  reset(1); for(let i=0;i<4;i++) await play('wingsfirm',{upgraded:true,foil:true},E()); out.forsaken=E().status.celForsaken;
  // Sealed
  reset(1); await play('aegisseraph',{upgraded:true},E()); applyStatus(E(),'strength',2); applyStatus(E(),'thorns',1); applyStatus(E(),'strength',1); out.sealed={st:JSON.stringify(E().status),n:E().m2sealN};
  // Smite
  reset(1); await play('astralinfusion',{},E()); out.smite=E().status.celSmite; const dm=await play('celmend',{},E()); out.smiteDmg=dm; out.smiteLeft=E().status.celSmite||0;
  // Starcurse
  reset(1); await play('starbound',{},E()); await play('celmend',{},E()); out.starcurse=E().status.shaken;
  // Dirge + radiant
  reset(1); await play('starlit',{},E()); await play('hymndawn',{},E()); out.dirge=E().status.celDirge; const hp1=E().hp; m2EnemyTick(E()); out.dirgeTick=hp1-E().hp; out.dirgeLeft=E().status.celDirge||0; out.dotAfter=JSON.stringify(E().m2dot);
  // Dark Constellation every 3rd
  reset(1); await play('constellation',{},E()); E().m2dot=[{n:3,left:9,by:h.id}]; const ticks=[]; for(let i=0;i<4;i++){ const a=E().hp; m2EnemyTick(E()); ticks.push(a-E().hp); } out.constTicks=ticks;
  // Condemned
  reset(1); await play('celimmortal',{upgraded:true},E()); E().hp=100; dealDamage(E(),5); out.execU=E().hp; reset(1); await play('celimmortal',{},E()); E().hp=100; dealDamage(E(),5); out.exec1=E().hp; E().hp=100; dealDamage(E(),5); out.exec1b=E().hp; reset(1); await play('celimmortal',{},E()); E().boss=true; E().hp=100; dealDamage(E(),5); out.execBoss=E().hp;
  reset(1); await play('celimmortal',{},E()); E().hp=100; dealDamage(E(),70); out.exec2=E().hp;
  // Guiding light
  reset(1); h.hand.push(newCard('celmend')); h.deck.push(...[1,2,3,4,5,6].map(()=>newCard('celmend'))); let n0=h.hand.length; await play('guidinglight',{},E()); out.gl1=h.hand.length-n0; // played removes 1
  reset(1); await play('celmend',{},E()); n0=h.hand.length; h.deck.push(...[1,2,3,4,5,6].map(()=>newCard('celmend'))); await play('guidinglight',{},E()); out.gl2=h.hand.length-n0; out.glFlag=h.m2.healDealt;
  // Thousand years shaken at tick
  reset(1); await play('thousandyears',{},E()); const q=E().m2dot[0]; out.thShk=q&&q.shk; m2EnemyTick(E()); out.thShaken=E().status.shaken;
  // overflow
  reset(1); E().hp=3; h.c3ovl={p:50,q:30}; h.status.c3ovl=50; await play('celmend',{},E()); out.ovfRad=h.status.c3rad;
  // absolution draw
  reset(1); E().status={strength:2,thorns:1}; h.deck.push(...[1,2,3,4].map(()=>newCard('celmend'))); n0=h.hand.length; await play('lightabsol',{},E()); out.absDraw=h.hand.length-n0;
  // sacred flame
  for(const w of [0,1]){ reset(w); const c={...newCard('sacredflame')}; h.hand.push(c); out['sf'+w]=strip(cardDesc(c)); const dd=await play('sacredflame',{},E()); out['sfDmg'+w]=dd; }
  reset(1); const wh={...newCard('wrathheaven')}; h.hand.push(wh); out.wh1=strip(cardDesc(wh)); reset(0); h.hand.push(wh); out.wh0=strip(cardDesc(wh));
  // header absent
  reset(1); const cm={...newCard('celmend')}; h.hand.push(cm); out.mend=strip(cardDesc(cm));
  // halo gem
  reset(1); const cg={...newCard('sacredflame')}; cg.gems=[{type:'halogem',tier:4}]; h.hand.push(cg); out.halo1=strip(cardDesc(cg)); reset(0); h.hand.push(cg); out.halo0=strip(cardDesc(cg));
  return out; })()
