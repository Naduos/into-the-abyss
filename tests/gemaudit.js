(()=>{ const res={}; const types=Object.keys(GEM_TYPES).filter(t=>!GEM_TYPES[t].spec);
 const ds=c=>{ try{ return cardDesc(c).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim(); }catch(e){ return 'ERR'; } };
 for(const t of types){ const G=GEM_TYPES[t]; const tier=Math.max(G.minTier||1,3); const list=[];
   for(const k in CARDS){ const d=CARDS[k]; if(d.token||d.curse||d.noGem) continue; const c0={key:k,id:-9,gems:[],upgraded:false}; let ok=false; try{ ok=!canSocket(c0,{type:t,tier}); }catch(e){} if(!ok) continue;
     const c1={...c0,gems:[{id:1,type:t,tier}]}; let s0,s1; try{ s0=JSON.stringify(stats(c0)); s1=JSON.stringify(stats(c1)); }catch(e){}
     const same = ds(c0)===ds(c1);
     if(same) list.push(k); }
   res[t]=list; }
 return JSON.stringify(res); })()
