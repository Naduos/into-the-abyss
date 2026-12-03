await newFight(3); const h = H(); const E = alive().length;
const X = (n,u,f,fu) => [n,u,f,fu];
// expected: key -> {field:[N,U,F,FU]}; dmgEach = area per enemy
const EXP = {
 sw_crackleshot:{dmgTot:[3,5,5,8], sparks:[1,1,1,1]},
 sw_chainvolley:{dmgTot:[8,12,12,20]},
 sw_rapidfire:{dmgTot:[7,9,11,15]},
 sw_sparkscreen:{block:[5,7,8,11], sparks:[1,1,1,1]},
 sw_nocksparks:{sparks:[2,2,3,3], mom:[0,1,0,1]},
 sw_gatheringclouds:{cloud:[3,4,5,6], mom:[1,1,1,1]},
 sw_rainshield:{block:[5,7,8,11], cloud:[2,2,3,3]},
 sw_downdraft:{dmgTot:[4,6,6,10], cloud:[2,2,2,2]},
 sw_gust:{draw:[1,1,2,2], mom:[0,1,0,1]},
 sw_crackthunder:{dmgEach:[5,6,8,9]},
 sw_weatheredstance:{block:[12,14,18,21]},
 sw_galeshot:{dmgTot:[5,7,8,11], sparks:[1,1,1,1], mom:[-2,-2,-2,-2]},
 sw_staticbarrage:{dmgTot:[15,18,25,30]},
 sw_supercharge:{sparks:[1,1,1,1], hsk:{swSuper:[3,4,5,6]}},
 sw_groundingspike:{draw:[1,1,1,1], esk:{swRod:[2,3,3,5]}},
 sw_stormwall:{block:[5,7,8,11], cloud:[2,2,3,3]},
 sw_forkedlightning:{dmgTot:[10,12,12,15]},
 sw_siphonstorm:{cloud:[-4,-3,-4,-3], energyNet:[1,1,1,1], draw:[1,1,2,2]},
 sw_quickening:{draw:[2,3,3,4], sparks:[1,1,1,1]},
 sw_chargedair:{block:[6,8,9,12], cloud:[2,2,4,4]},
 sw_echobolt:{dmgTot:[9,9,15,15]},
 sw_galeforce:{dmgEach:[7,9,11,14], mom:[-2,-2,-2,-2]},
 sw_splittingarrow:{dmgTot:[8,10,12,16], sparks:[1,1,1,1]},
 sw_cracklingaura:{hsk:{swAura:[2,3,3,5]}},
 sw_calllightning:{dmgTot:[12,12,18,18], cloud:[0,0,0,0]},
 sw_brewingtempest:{hsk:{swBrew:[1,1,2,2]}},
 sw_cloudburst:{dmgEach:[4,6,6,9], cloud:[2*E,2*E,2*E,2*E]},
 sw_iontips:{hsk:{swIon:[2,2,3,3]}},
 sw_staticburst:{dmgEach:[6,8,9,13]},
 sw_pressuredrop:{cloud:[4,6,7,10]},
 sw_stormcoat:{block:[13,16,20,24]},
 sw_lingeringclouds:{block:[9,12,14,18], cloud:[2,2,3,3], hsk:{swLinger:[1,1,1,1]}},
 sw_rollingthunder:{dmgTot:[6,6,9,9], cloud:[6,9,6,9], mom:[-3,-3,-3,-3]},
 sw_livecurrent:{draw:[1,2,2,3], energyNet:[1,1,1,1]},
 sw_hummingquiver:{dmgTot:[8,10,12,16]},
 sw_stormrhythm:{hsk:{swRhythm:[1,1,2,2]}},
 sw_arcflood:{dmgTot:[16,20,20,26], sparks:[-2,-2,-2,-2]},
 sw_skybreaker:{dmgTot:[30,36,33,39], cloud:[-6,-6,-6,-6]},
 sw_highvoltage:{hsk:{swVolt:[1,2,2,3]}},
 sw_galvanicflurry:{dmgTot:[9,12,15,18], sparks:[1,1,1,1]},
 sw_cloudsurge:{cloud:[6,6,10,10]},
 sw_staticward:{block:[6,8,10,12]},
 sw_cloudfortress:{block:[12,12,18,18]},
 sw_lightningspeed:{energyNet:[2,2,2,2], sparks:[1,1,2,2], draw:[0,1,0,1]},
 sw_hurricanevolley:{dmgEach:[9,12,15,18], sparks:[3,3,3,3], mom:[-3,-3,-3,-3]},
 sw_lightningspear:{dmgTot:[12,16,18,24], esk:{swRod:[3,3,5,5]}},
 sw_capacitor:{hsk:{swCap:[1,1,2,2]}},
 sw_endlessstorm:{hsk:{swEndless:[1,1,1,1]}},
 sw_perfectstorm:{hsk:{swPerfect:[1,1,1,1]}},
 sw_livinglightning:{hsk:{swLiving:[1,1,1,1]}},
 sw_skyfall:{dmgTot:[6*E+24, 9*E+24, 9*E+24, 14*E+24], cloud:[-6,-6,-6,-6]},
 sw_lightningrider:{sparks:[1,1,1,1], cloud:[3,3,6,6], mom:[-3,-3,-3,-3]},
 sw_sharedsky:{hsk:{swShared:[1,1,1,1]}},
 sw_stormbrand:{esk:{swBrand:[2,3,3,5]}},
 sw_eyehurricane:{block:[14,18,21,27], hsk:{swEye:[2,2,3,3]}},
 sw_grandarc:{dmgTot:[10,15,15,25]},
 sparkarrow:{dmgTot:[5,5,5,5]},
};
const KEYS = Object.keys(EXP); const rows=[], bad=[];
for(const k of KEYS){
  for(let vi=0; vi<4; vi++){
    const [l,v] = VAR[vi]; if(k==='sparkarrow' && vi>0) continue;
    const c = {...newCard(k), ...v, gems:[]}; const txt = strip(cardDesc(c)); let r;
    try { r = await playOne(h, c, S1); } catch(e){ r = {err:String(e)}; }
    const ex = EXP[k], miss=[];
    if(r.err) miss.push('ERR '+r.err); else {
      for(const f in ex){
        if(f==='hsk'){ for(const s in ex.hsk) if((r.hs[s]||0)!==ex.hsk[s][vi]) miss.push(`hs.${s}=${r.hs[s]||0} erw ${ex.hsk[s][vi]}`); }
        else if(f==='esk'){ for(const s in ex.esk) if((r.es[0][s]||0)!==ex.esk[s][vi]) miss.push(`es.${s}=${r.es[0][s]||0} erw ${ex.esk[s][vi]}`); }
        else if(f==='dmgEach'){ const bad2 = r.dmgPer.filter(x=>x!==ex.dmgEach[vi]); if(bad2.length) miss.push(`dmgEach=${r.dmgPer} erw ${ex.dmgEach[vi]}`); }
        else if(r[f]!==ex[f][vi]) miss.push(`${f}=${r[f]} erw ${ex[f][vi]}`); }
    }
    rows.push({k, l, ok:!miss.length, miss, txt, cost:r.cost, r:r.err?null:{dmgTot:r.dmgTot,block:r.block,cloud:r.cloud,sparks:r.sparks,draw:r.draw,energyNet:r.energyNet,mom:r.mom,hs:r.hs,es0:r.es&&r.es[0]}});
  }
}
return {E, bad: rows.filter(r=>!r.ok).length, total: rows.length, rows};
