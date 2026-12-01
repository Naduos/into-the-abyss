(async () => { const wait = async () => { for(let i = 0; i < 600 && busy(); i++) await new Promise(r => setTimeout(r, 10)); };
 const h = S.heroes.ranger; h.spec='stormweaver'; h.energy=10; const e = alive()[0]; e.status = {};
 buffApply(h, 'c3cond', 1); const c = newCard('sparkarrow'); c.tmp = true; h.hand.push(c);
 const s = stats(c); dispatch({t:'play', h:h.id, card:c.id, target:e.id}); await wait();
 const r1 = {st:{...e.status}, hs:{...h.status}, s:{dmg:s.dmg, mark:s.mark, ax:s.ax}};
 h.spec='deadeye'; h.c3aim = {n:4, m:8, r:S.round}; e.status = {mark:25}; const hp0 = e.hp; const t = newCard('c3_tracer'); h.hand.push(t); dispatch({t:'play', h:h.id, card:t.id, target:e.id}); await wait();
 return {r1, aimDmg: hp0 - e.hp, aim:h.c3aim, round:S.round}; })()
