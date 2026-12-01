(async () => { const wait = async () => { for(let i = 0; i < 400 && busy(); i++) await new Promise(r => setTimeout(r, 30)); };
 const h = S.heroes.soulbinder; h.spec = 'chainweaver'; S.affix = null;
 const aoe = Object.keys(CARDS).find(k => CARDS[k].char === 'soulbinder' && CARDS[k].aoe && CARDS[k].dmg && !CARDS[k].custom && !CARDS[k].hits);
 const play = async (k, t) => { const c = newCard(k); if(k === aoe) c.m2b = {dmg:17}; h.hand.push(c); h.energy = 10; dispatch({t:'play', h:h.id, card:c.id, target:t ? t.id : undefined}); await wait(); };
 const reset = () => { alive().forEach(e => { e.hp = e.maxHp = 500; e.block = 0; e.status = {}; }); S.c3pcg = {}; S.c3tight = null; alive().forEach(e => delete e.c3pc); };
 const sum = () => alive().reduce((a, e) => a + (500 - e.hp), 0);
 const o = ['enemies ' + alive().length + ', card ' + aoe + ' dmg ' + stats(newCard(aoe)).dmg];
 for(const mode of ['plain', 'gang', 'gang+', 'gang+tight', 'gang+tight+']){
   reset(); if(mode !== 'plain'){ const c = newCard('c3_chaingang'); if(mode === 'gang+') c.upgraded = true; h.hand.push(c); h.energy = 10; dispatch({t:'play', h:h.id, card:c.id}); await wait(); }
   if(mode.includes('tight')){ const c = newCard('c3_tighten'); if(mode.endsWith('+')) c.upgraded = true; h.hand.push(c); h.energy = 10; dispatch({t:'play', h:h.id, card:c.id}); await wait(); }
   await play(aoe); o.push(mode + ': total ' + sum() + ' per enemy ' + alive().map(e => 500 - e.hp).join('/'));
 }
 reset(); c3MakeChain(alive(), 20); const t = alive()[0]; await play('c3_sharedagony', t); o.push('gang + shared agony single: ' + alive().map(e => 500 - e.hp).join('/'));
 return o.join('\n'); })()
