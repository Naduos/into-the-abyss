await newFight(1); const h=H(); const o={}; 
const types=Object.keys(GEM_TYPES).filter(t=>!GEM_TYPES[t].spec || GEM_TYPES[t].spec==='stormweaver');
const keys=Object.keys(CARDS).filter(k=>CARDS[k].spec==='stormweaver');
const ds=c=>strip(cardDesc(c));
const res={types, noEffect:{}, allowed:{}, none:[]};
for(const k of keys){ res.allowed[k]=[]; for(const t of types){ const G=GEM_TYPES[t]; const tier=Math.max(G.minTier||1,3);
  const c0={...newCard(k),gems:[]}; h.deck.push(c0); let err=''; try{ err=canSocket(c0,{type:t,tier,id:'g'}); }catch(e){ err='EXC '+e.message; }
  if(err) continue; res.allowed[k].push(t);
  const c1={...c0,gems:[{id:'g1',type:t,tier}]}; const a=ds(c0), b=ds(c1); let s0='',s1=''; try{ s0=JSON.stringify(stats(c0)); s1=JSON.stringify(stats(c1)); }catch(e){}
  if(a===b){ (res.noEffect[k]=res.noEffect[k]||[]).push(t+(s0!==s1?'(stats differ)':'')); } } }
// welche Gems koennen auf jeder Karte NICHT sein (zur Info)
res.missing={}; for(const t of ['damage','protection','knowledge','vampire','lightning','cuts','radius','galegem','flowgem','surgegem','nimbusgem']) { if(!GEM_TYPES[t]) res.missing[t]='kein Typ'; }
res.names=types.map(t=>[t,GEM_TYPES[t].name, GEM_TYPES[t].spec||'', GEM_TYPES[t].minTier]);
return res;
