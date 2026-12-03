(async () => { const D = DT; const out = [];
 const keys = Object.keys(CARDS).filter(k => /^(de_|ar_)/.test(k));
 const SPECG = [['markgem', 3], ['covergem', 3], ['snipergem', 4]]; const ALLG = [['damage', 3], ['vampire', 3], ['lightning', 3], ['cuts', 4], ['radius', 3], ['poison', 3], ['burn', 3], ['ice', 3]];
 const sum = (A, f) => A.reduce((a, x) => a + f(x), 0);
 const sig = (a, b, cost, c0) => ({
   dmg: sum(b.e, (e, i) => 0) + sum(a.e.map((e, i) => e.hp - b.e[i].hp), x => x), mk: sum(a.e.map((e, i) => (b.e[i].st.mark || 0) - (e.st.mark || 0)), x => x),
   poi: sum(a.e.map((e, i) => (b.e[i].st.poison || 0) - (e.st.poison || 0)), x => x), brn: sum(a.e.map((e, i) => (b.e[i].st.burn || 0) - (e.st.burn || 0)), x => x), ice: sum(a.e.map((e, i) => (b.e[i].st.ice || 0) - (e.st.ice || 0)), x => x),
   ne: a.e.filter((e, i) => e.hp !== b.e[i].hp || JSON.stringify(e.st) !== JSON.stringify(b.e[i].st) || JSON.stringify(e.tr) !== JSON.stringify(b.e[i].tr)).length,
   trap: sum(b.e, e => e.tr.reduce((q, t) => q + (parseInt(t.split(':')[1]) || 0) + (parseInt(t.split('/')[1]) || 0), 0)),
   blk: sum(Object.keys(a.h), id => b.h[id].blk - a.h[id].blk), heal: sum(Object.keys(a.h), id => b.h[id].hp - a.h[id].hp), cov: sum(Object.keys(a.h), id => b.h[id].cov - a.h[id].cov), sg: sum(Object.keys(a.h), id => b.h[id].sg - a.h[id].sg),
   nh: Object.keys(a.h).filter(id => b.h[id].blk !== a.h[id].blk || b.h[id].cov !== a.h[id].cov || b.h[id].hp !== a.h[id].hp).length,
   en: b.h.ranger.en - a.h.ranger.en + cost, draw: b.h.ranger.hand - (a.h.ranger.hand - 1), cost}); 
 const run = async (k, gem, v, mk, tier) => { D.fresh(); D.silence(); alive().forEach(e => { if(mk) e.status.mark = mk; });
   const h = D.H(); h.hp = h.maxHp - 40; h.energy = 4; const c = {...newCard(k), ...v}; c.gems = gem ? [{type:gem, tier, fleeting:false, id:'g' + Math.random()}] : []; h.hand.push(c); h.deck.push(c);
   const d = CARDS[k], s = stats(c); const tgt = d.selfOnly ? undefined : (heroTargetable(d) ? 'knight' : alive()[0].id);
   const a = D.snap(); dispatch({t:'play', h:'ranger', card:c.id, target:tgt}); await D.wait();
   if(d.ax && (d.ax.c3 === 'trap' || d.ax.cov || d.ax.covAll || d.ax.covSelf || d.ax.sg || d.ax.sgAll)){ D.silence(); D.intent(0, {dmg:10, atk:'aoe'}); D.intent(1, {dmg:10, atk:'front'}); await D.endRound(); }
   const b = D.snap(); return sig(a, b, s.cost, c); };
 for(const k of keys){ const d = CARDS[k]; if(d.type === 'buff') continue;
   for(const vname of ['N', 'FU']){ const v = vname === 'N' ? {} : {foil:true, upgraded:true};
     const trapcov = !!(d.ax && (d.ax.c3 === 'trap' || d.ax.cov || d.ax.covAll || d.ax.covSelf || d.ax.sg || d.ax.sgAll));
     const list = SPECG.concat(trapcov ? ALLG : []); const base = await run(k, null, v, 20, 3);
     for(const [g, t] of list){ const c = {...newCard(k), ...v, gems:[]}; D.H().deck.push(c); let reason = null; try { reason = canSocket(c, {type:g, tier:t, fleeting:false, id:'x'}); } catch(e){ reason = 'ERR ' + e.message; }
       if(reason){ out.push({k, v:vname, g, allowed:false, why:String(reason).slice(0, 40)}); continue; }
       const r = await run(k, g, v, 20, t); const delta = {}; for(const f in r) if(r[f] !== base[f]) delta[f] = [base[f], r[f]];
       out.push({k, v:vname, g, allowed:true, delta, base}); } } }
 return out; })()
