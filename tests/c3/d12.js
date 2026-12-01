(async () => { const wait = async () => { for(let i = 0; i < 400 && busy(); i++) await new Promise(r => setTimeout(r, 30)); };
 const k = S.heroes.knight; k.spec = 'gladiator'; k.energy = 9; S.affix = null; const A = alive(); const t = A[1]; const hp = A.map(e => e.hp);
 k.block = 20; const c = newCard('gshieldstrike'); k.hand.push(c); dispatch({t:'play', h:k.id, card:c.id, target:t.id}); await wait();
 return 'hp change: ' + A.map((e, i) => hp[i] - e.hp).join(',') + ' target idx 1, block left ' + k.block; })()
