(async () => { const wait = async () => { for(let i = 0; i < 400 && busy(); i++) await new Promise(r => setTimeout(r, 25)); };
 S.affix = null; const o = []; let bad = 0;
 const reset = () => { alive().forEach(e => { e.hp = e.maxHp = 600; e.block = 0; e.status = {}; e.passive = {}; e.ccImmune = false; }); heroList().forEach(h => { h.status = {}; h.energy = 10; h.block = 0; h.hp = h.maxHp; h.turnPlays = 1; h.lastType = 'attack'; }); };
 const play = async (hid, key, gems, tgt, setup) => { reset(); const h = S.heroes[hid]; if(setup) setup(h); const c = {...newCard(key), gems}; h.hand.push(c); h.deck.push(c);
   const A = alive(), hp = A.map(e => e.hp), st = A.map(e => ({...e.status})), hh = h.hp, pb = h.status.payback || 0;
   dispatch({t:'play', h:hid, card:c.id, target:tgt ? tgt(A).id : undefined}); await wait();
   return {d:A.map((e, i) => hp[i] - e.hp), st:A.map((e, i) => { const r = {}; for(const k in e.status) if((e.status[k] || 0) !== (st[i][k] || 0)) r[k] = e.status[k] - (st[i][k] || 0); return r; }), heal:h.hp - hh, h}; };
 const G = (type, tier, fl) => ({type, tier, fleeting:!!fl, id:'g' + Math.random()});
 const ck = (name, got, exp) => { const ok = JSON.stringify(got) === JSON.stringify(exp); if(!ok) bad++; o.push(`${ok ? '✓' : '✗'} ${name}: ${JSON.stringify(got)}${ok ? '' : ' erwartet ' + JSON.stringify(exp)}`); };
 const T0 = A => A[0];
 S.heroes.ranger.spec = 'rift'; S.heroes.knight.spec = 'barbarian'; 
 const base = async (k, tgt) => (await play('ranger', k, [], tgt)).d;
 const spl = Object.keys(CARDS).find(k => CARDS[k].char === 'mage' && CARDS[k].atk === 'splash' && CARDS[k].dmg && !CARDS[k].hits && !CARDS[k].custom);
 const bsp = (await play('mage', spl, [], A => A[1])).d; const rsp = await play('mage', spl, [G('damage', 5)], A => A[1]);
 ck(`Damage L auf ${CARDS[spl].name} (Splash, 1 Treffer): Ziel +10, Nachbarn +5`, rsp.d.map((x, i) => x - bsp[i]), [5, 10, 5].slice(0, bsp.length));
 const rp = await play('mage', spl, [G('poison', 5)], A => A[1]); ck('Poison L auf Splash: Ziel und Nachbarn je 10', rp.st.map(x => x.poison), bsp.map(() => 10));
 return `${bad} Fehler\n` + o.join('\n'); })()
