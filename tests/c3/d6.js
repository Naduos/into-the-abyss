(async () => { const wait = async () => { for(let i = 0; i < 600 && busy(); i++) await new Promise(r => setTimeout(r, 10)); };
 S.affix = null; const h = S.heroes.ranger; h.spec='deadeye'; h.energy=10; h.hp=60; h.maxHp=100; h.status={}; const e = alive()[0]; e.status = {mark:25}; e.block=0;
 const a = newCard('c3_steadyaim'); h.hand.push(a); dispatch({t:'play', h:h.id, card:a.id}); await wait(); const aim = h.c3aim;
 const hp0 = e.hp; const t = newCard('c3_tracer'); h.hand.push(t); dispatch({t:'play', h:h.id, card:t.id, target:e.id}); await wait();
 const H = S.history.slice(-2).map(x => JSON.stringify(x.fx).slice(0, 600));
 return {aim, d: hp0 - e.hp, H}; })()
