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
 S.heroes.ranger.spec = 'rift'; S.heroes.knight.spec = 'barbarian'; S.heroes.brawler.spec = 'nightfighter';
 const base = async (k, tgt) => (await play('ranger', k, [], tgt)).d;
 // Schaden
 let b = await base('ar_loosearrow', T0), r = await play('ranger', 'ar_loosearrow', [G('damage', 5)], T0); ck('Damage L auf Loose Arrow (1 Treffer)', r.d[0] - b[0], 10);
 r = await play('ranger', 'ar_loosearrow', [G('damage', 5, 1)], T0); ck('Damage L Fleeting auf Loose Arrow', r.d[0] - b[0], 20);
 b = await base('ar_twinarrows', T0); r = await play('ranger', 'ar_twinarrows', [G('damage', 5)], T0); ck('Damage L auf Twin Arrows (2 Treffer)', r.d[0] - b[0], 10);
 const area = Object.keys(CARDS).find(k => CARDS[k].char === 'ranger' && CARDS[k].aoe && CARDS[k].dmg && !CARDS[k].hits && !CARDS[k].custom && !CARDS[k].exhaust && !CARDS[k].detonate);
 b = await base(area); r = await play('ranger', area, [G('damage', 5)]); ck(`Damage L auf ${CARDS[area].name} (Area, 1 Treffer) je Gegner`, r.d.map((x, i) => x - b[i]), b.map(() => 10));
 const spl = Object.keys(CARDS).find(k => CARDS[k].atk === 'splash' && CARDS[k].dmg && !CARDS[k].hits && !CARDS[k].custom && CARDS[k].char === 'ranger');
 if(spl){ b = await base(spl, A => A[1]); r = await play('ranger', spl, [G('damage', 5)], A => A[1]); ck(`Damage L auf ${CARDS[spl].name} (Splash): Ziel +10, Nachbarn +5`, r.d.map((x, i) => x - b[i]), [5, 10, 5].slice(0, b.length)); }
 // Status
 r = await play('ranger', 'ar_loosearrow', [G('poison', 5)], T0); ck('Poison L auf Loose Arrow', r.st[0].poison, 10);
 r = await play('ranger', 'ar_twinarrows', [G('poison', 5)], T0); ck('Poison L auf Twin Arrows (2×5)', r.st[0].poison, 10);
 r = await play('ranger', 'ar_loosearrow', [G('burn', 5)], T0); ck('Burn L auf Loose Arrow', r.st[0].burn, 10);
 r = await play('ranger', 'ar_loosearrow', [G('ice', 5)], T0); ck('Ice L auf Loose Arrow', r.st[0].ice, 8);
 const sk = Object.keys(CARDS).find(k => CARDS[k].type === 'skill' && CARDS[k].poison && CARDS[k].char === 'assassin' && !CARDS[k].custom && !CARDS[k].hits && !CARDS[k].poisonAll);
 const bs = (await play('assassin', sk, [], T0)).st[0].poison; r = await play('assassin', sk, [G('poison', 5)], T0); ck(`Poison L auf Skill ${CARDS[sk].name} (nicht verdoppelt)`, r.st[0].poison - bs, 5);
 r = await play('ranger', 'ar_loosearrow', [G('vampire', 5)], T0, h => { h.hp = h.maxHp - 30; }); ck('Vampire L auf Loose Arrow (Heilung)', r.heal, 8);
 r = await play('ranger', 'ar_twinarrows', [G('vampire', 5)], T0, h => { h.hp = h.maxHp - 30; }); ck('Vampire L auf Twin Arrows (2×4)', r.heal, 8);
 r = await play('ranger', 'ar_loosearrow', [G('markgem', 5)], T0, h => { h.spec = 'deadeye'; }); ck('Hunter\'s Mark L auf Loose Arrow', r.st[0].mark, 40); S.heroes.ranger.spec = 'rift';
 // Lightning (Zufall): Bereich prüfen
 let mn = 99, mx = -1; for(let i = 0; i < 12; i++){ r = await play('ranger', 'ar_loosearrow', [G('lightning', 5)], T0); const x = r.d[0] - 6; mn = Math.min(mn, x); mx = Math.max(mx, x); } ck('Lightning L auf Loose Arrow: Bereich 0–18', mn >= 0 && mx <= 18 && mx > 9, true); o.push(`   (gemessen ${mn}–${mx})`);
 // Spec-Edelsteine
 const kk = Object.keys(CARDS).find(k => CARDS[k].char === 'knight' && CARDS[k].type === 'attack' && CARDS[k].dmg >= 5 && !CARDS[k].hits && !CARDS[k].aoe && !CARDS[k].atk && !CARDS[k].spec && !CARDS[k].custom && !CARDS[k].kx);
 const low = h => { h.hp = Math.floor(h.maxHp * .45); };
 const bk = (await play('knight', kk, [], T0, low)).d[0]; r = await play('knight', kk, [G('ragegem', 5)], T0, low); ck(`Rage L auf ${CARDS[kk].name} unter 50 % HP`, r.d[0] - bk, 18);
 const bk2 = (await play('knight', kk, [])).d; r = await play('knight', kk, [G('ragegem', 5)], T0); ck('Rage L über 50 % HP (kein Bonus)', r.d[0] - (await play('knight', kk, [], T0)).d[0], 0);
 const nk = Object.keys(CARDS).find(k => CARDS[k].spec === 'nightfighter' && CARDS[k].type === 'attack' && CARDS[k].dmg && !CARDS[k].hits && !CARDS[k].aoe && !CARDS[k].custom && !CARDS[k].ax);
 const pb0 = (await play('brawler', nk, [], T0)).h.status.payback || 0; r = await play('brawler', nk, [G('paybackgem', 5)], T0); ck(`Payback L auf ${CARDS[nk].name}`, (r.h.status.payback || 0) - pb0, 2);
 const rk = Object.keys(CARDS).find(k => CARDS[k].spec === 'rift' && CARDS[k].type === 'attack' && CARDS[k].dmg && !CARDS[k].hits && !CARDS[k].aoe && !CARDS[k].custom && !CARDS[k].runeScale);
 const runes = typeof runesInDeck === 'function' ? runesInDeck(S.heroes.ranger) : 0;
 if(rk){const br = (await play('ranger', rk, [], T0)).d[0]; r = await play('ranger', rk, [G('riftgem', 5)], T0); ck(`Rift Shard L auf ${CARDS[rk].name} (${runes} Runen)`, r.d[0] - br, 2 * 4 * runes); }   // Rift-Karten gibt es seit dem Archer-Umbau (03.12.) vorerst nicht
 o.push(`\nKartentexte: Loose Arrow + Damage L → "${cardDesc({...newCard('ar_loosearrow'), gems:[G('damage', 5)]}).replace(/<[^>]+>/g, '')}"; Twin Arrows + Poison L → "${cardDesc({...newCard('ar_twinarrows'), gems:[G('poison', 5)]}).replace(/<[^>]+>/g, '')}"`);
 return `${bad} Fehler\n` + o.join('\n'); })()
