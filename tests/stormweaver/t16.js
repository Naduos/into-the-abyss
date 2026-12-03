await newFight(3); const h=H(); const out={rows:[], noEff:[], errs:[]};
const SC={cloud:6, T:{cards:4, atk:2, sb:2, sparks:2}, mom:5, sparksHand:2, filler:3};
const gems=['damage','protection','knowledge','vampire','lightning','cuts','radius','galegem','flowgem','surgegem','nimbusgem','poison','burn','ice'];
const keys=Object.keys(CARDS).filter(k=>CARDS[k].spec==='stormweaver');
const sig = r => JSON.stringify([r.dmgTot,r.dmgPer,r.block,r.cloud,r.sparks,r.draw,r.energyNet,r.mom,r.hs,r.es,r.hp]);
for(const k of keys){
  const c0={...newCard(k),gems:[]}; h.deck.push(c0);
  const dmgSet=(e)=>{ h.hp=h.maxHp-30; };
  let base; try { base = await playOne(h,{...c0,id:newCard(k).id,gems:[]},SC,0,dmgSet); } catch(e){ out.errs.push([k,'base',String(e)]); continue; }
  for(const t of gems){ const G=GEM_TYPES[t]; const tier=Math.max(G.minTier||1,3);
    const cc={...newCard(k),gems:[]}; h.deck.push(cc); let err=''; try{ err=canSocket(cc,{type:t,tier,id:'g'}); }catch(e){ err='EXC'; }
    if(err) continue;
    cc.gems=[{id:'g1',type:t,tier}];
    let r; try{ r=await playOne(h,cc,SC,0,dmgSet); }catch(e){ out.errs.push([k,t,String(e)]); continue; }
    let same = sig(r)===sig(base);
    if(same && (t==='lightning')){ for(let j=0;j<4 && same;j++){ const c2={...newCard(k),gems:[{id:'g1',type:t,tier}]}; h.deck.push(c2); const r2=await playOne(h,c2,SC,0,dmgSet); if(sig(r2)!==sig(base)) same=false; } }
    out.rows.push([k,t,same?0:1,r.dmgTot-base.dmgTot,r.block-base.block,r.cloud-base.cloud,r.draw-base.draw,r.mom-base.mom,r.hp-base.hp,r.sparks-base.sparks]);
    if(same) out.noEff.push([k,t]);
  }
}
return out;
