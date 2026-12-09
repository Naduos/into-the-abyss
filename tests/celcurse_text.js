(async () => {
  FASTFWD = true; OPT.speed = 50;
  const h = S.heroes.mage; const rows = [];
  const wait = async () => { for(let i = 0; i < 600 && busy(); i++) await new Promise(r => setTimeout(r, 10)); };
  const strip = x => String(x).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
  function reset(w){
    h.spec='celestial'; h.dead=false; h.maxHp=100; h.hp=60; h.block=0; h.status={}; h.energy=10; h.hand=[]; h.discard=[]; h.vanished=[];
    h.m2={els:{},lq:[],bond:{},conduit:0,heals:0,wrath:w?1:0,haloThr:3,lcount:0,spirit:null}; h.m2dot=[]; h.m2hot=[];
    S.enemies.forEach(e=>{e.dead=false;e.maxHp=500;e.hp=500;e.block=0;e.status={strength:3,regen:2,thorns:2};e.passive={};e.frozen=false;e.m2dot=[];e.m2bb=null;e.m2sealN=0;e.m2condUsed=0});
    S.phase='hero';S.active=h.id;S.round=1; }
  const ks=['astralremedy','angelicveil','guidinglight','astralinfusion','hymndawn','seraphicprot','starbound','celestialbond','constellation','wingsfirm','aegisseraph','celimmortal','c3_overflow','cleansingray','thousandyears','dawnembrace','astralpurif','lightabsol'];
  for(const k of ks) for(const [l,v] of [['N',{}],['U',{upgraded:true}],['F',{foil:true}],['FU',{foil:true,upgraded:true}]]) for(const w of [0,1]){
    reset(w); const c={...newCard(k),...v}; c.gems=[]; h.hand.push(c); h.deck.push(c); const e=S.enemies[0];
    const txt=strip(cardDesc(c)); const s=stats(c);
    let pv=null; try{ const r=await simulatePlay(h.id,c.id,e.id); pv=r[e.id]?r[e.id].hp:null;}catch(er){pv='ERR'}
    const hp0=e.hp, hh=h.hp, hand0=h.hand.length;
    dispatch({t:'play',h:h.id,card:c.id,target:e.id}); await wait();
    rows.push({k,l,w,txt,need:needsTarget(s)?1:0,pv,dealt:hp0-e.hp,hheal:h.hp-hh,est:JSON.stringify(e.status),hst:JSON.stringify(h.status),m2:{inf:e.m2sealN,sn:e.m2sealUntil},drew:h.hand.length-hand0+1});
  }
  return rows; })()
