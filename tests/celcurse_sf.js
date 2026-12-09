(async () => {
  FASTFWD = true; OPT.speed = 50;
  const h = S.heroes.mage; const out = {};
  const wait = async () => { for(let i = 0; i < 600 && busy(); i++) await new Promise(r => setTimeout(r, 10)); };
  const strip = x => String(x).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
  function reset(w){ h.spec='celestial'; h.dead=false; h.maxHp=100; h.hp=60; h.block=0; h.status={}; h.energy=10; h.hand=[]; h.discard=[]; h.vanished=[];
    h.m2={els:{},lq:[],bond:{},conduit:0,heals:0,wrath:w?1:0,haloThr:3,lcount:0,spirit:null};
    S.enemies.forEach(e=>{e.dead=false;e.maxHp=500;e.hp=500;e.block=0;e.status={};e.passive={};e.m2dot=[];e.m2condUsed=0;e.boss=false}); S.phase='hero';S.active=h.id;S.round=1; }
  const E=()=>S.enemies[0];
  async function play(k,v,e,g){ const c={...newCard(k),...(v||{})}; c.gems=g||[]; h.hand.push(c); h.deck.push(c); const hp0=e.hp; dispatch({t:'play',h:h.id,card:c.id,target:e.id}); await wait(); return hp0-e.hp; }
  // gl
  reset(1); out.drawKeys=Object.keys(h).filter(k=>Array.isArray(h[k])).map(k=>k+':'+h[k].length).join(',');
  reset(1); h.draw=h.draw||[]; for(let i=0;i<6;i++) h.draw.push(newCard('celmend')); let n0=h.hand.length; await play('guidinglight',{},E()); out.gl1=h.hand.length-n0;
  reset(1); for(let i=0;i<6;i++) h.draw.push(newCard('celmend')); await play('celmend',{},E()); n0=h.hand.length; await play('guidinglight',{},E()); out.gl2=h.hand.length-n0;
  reset(0); for(let i=0;i<6;i++) h.draw.push(newCard('celmend')); h.m2.healedAny=1; n0=h.hand.length; await play('guidinglight',{},E()); out.gl0=h.hand.length-n0;
  // condemned
  reset(1); await play('celimmortal',{},E()); E().hp=40; dealDamage(E(),5); out.exec=E().hp; reset(1); await play('celimmortal',{},E()); E().boss=true; E().hp=40; dealDamage(E(),5); out.execBoss=E().hp;
  reset(1); await play('celimmortal',{},E()); E().hp=60; dealDamage(E(),5); out.noExec=E().hp;
  // overflow
  reset(1); S.enemies.forEach(e=>{e.hp=3}); h.c3ovl={p:50,q:30}; h.status.c3ovl=50; await play('celmend',{},E()); out.ovfRad=h.status.c3rad;
  // sacred flame variants: text outside, wrath text, preview, real
  const res=[];
  for(const [l,v] of [['N',{}],['U',{upgraded:true}],['F',{foil:true}],['FU',{foil:true,upgraded:true}]]) for(const k of ['sacredflame','wrathheaven']) for(const gem of [0,2]){
    reset(0); const c={...newCard(k),...v}; c.gems=gem?[{type:'damage',tier:gem}]:[]; h.hand.push(c); const t0=strip(cardDesc(c)); h.m2.wrath=1; const t1=strip(cardDesc(c));
    const pv=(await simulatePlay(h.id,c.id,E().id))[E().id].hp; const hp0=E().hp; dispatch({t:'play',h:h.id,card:c.id,target:E().id}); await wait();
    res.push({k,l,gem,t0,t1,pv,real:hp0-E().hp}); }
  out.res=res; return out; })()
