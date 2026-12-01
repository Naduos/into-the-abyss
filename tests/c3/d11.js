(async () => { const W = () => new Promise(r => setTimeout(r, 30)); const wait = async () => { for(let i = 0; i < 400 && busy(); i++) await W(); };
 const o = []; const T = k => cardDesc(newCard(k)).replace(/<[^>]+>/g, '');
 for(const k of ['gshieldstrike','gshieldexpl','gbarrage','gtitanstrike','holyreversal']) o.push(k + ' target=' + needsTarget(stats(newCard(k))) + ' atk=' + stats(newCard(k)).atkType);
 for(const n of ['Carrion Swarm','Spider Swarm','Cinder Toss','Liquor Breath','Rice Wine Spray',"Whispers of R'lyeh",'Thousand Cuts']){ const k = Object.keys(CARDS).find(x => CARDS[x].name === n); o.push(n + ': ' + (k ? T(k) : 'MISSING')); }
 o.push('spiritbond: ' + T('spiritbond')); o.push('avatar: ' + T('avatarrage'));
 o.push('chainreaction cost ' + stats(newCard('chainreaction')).cost + ', explodetip ' + stats(newCard('explodetip')).cost);
 o.push('payback gem: ' + gemFx({type:'paybackgem', tier:5}) + ' | fleeting: ' + gemFx({type:'paybackgem', tier:5, fleeting:true}));
 // Spirit Bond mit Handkarte
 const h = S.heroes.mage; h.spec = 'druid'; h.m2 = {els:{}, lq:[], bond:{}, conduit:0, heals:0, wrath:0, haloThr:3, lcount:0, spirit:null}; m2SetSpirit(h, 'bear'); h.hand = h.hand.filter(c => c.key !== 'sp_bear'); const sc = {...newCard('sp_bear'), tmp:true}; h.hand.push(sc); h.energy = 9;
 const c = newCard('spiritbond'); h.hand.push(c); dispatch({t:'play', h:h.id, card:c.id}); await wait();
 o.push('bond hand bear block=' + stats(sc).block + ' remaining=' + JSON.stringify(h.m2.bond));
 const c2 = {...newCard('spiritbond'), upgraded:true}; h.hand.push(c2); const sc2 = {...newCard('sp_bear'), tmp:true}; h.hand.push(sc2); dispatch({t:'play', h:h.id, card:c2.id}); await wait();
 o.push('bond+ : new hand card block=' + stats(sc2).block + ' remaining=' + JSON.stringify(h.m2.bond));
 m2SetSpirit(h, 'spider'); h.m2.bond = {spider:1}; m2GenSpirit(h, 1); const sp = h.hand.filter(x => x.key === 'sp_spider').pop(); o.push('spider poison=' + (sp && stats(sp).poison));
 // Avatar of Rage
 const k = S.heroes.knight; k.spec = 'barbarian'; k.status.avatarRage = 3; k.hp = Math.floor(k.maxHp * .2); const hp0 = k.hp; krTurnStart(k); await new Promise(r => setTimeout(r, 700)); o.push('avatar turnstart heal ' + (k.hp - hp0)); const hp1 = k.hp; krTurnStart(k); k.kxTurn.avatar = 1; await new Promise(r => setTimeout(r, 700));
 return o.join('\n'); })()
