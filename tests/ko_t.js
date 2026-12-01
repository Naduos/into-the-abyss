const R = {}; const h = S.heroes.brawler;
const wq = async () => { for(let i=0;i<400 && busy();i++) await new Promise(r=>setTimeout(r,25)); };
S.active = h.id; h.energy = 10; refreshUI();
for(const e of S.enemies){ e.hp = e.maxHp = 300; e.block = 0; }
gainFury(h, 15, 'hit'); R.fury15 = h.status.fury;
await new Promise(r=>setTimeout(r,900));
R.idleChip = [...document.querySelectorAll('.c3punchpv')].map(x=>x.textContent);
// sim value vs real
const e0 = alive().slice().sort((a,b)=>b.hp-a.hp)[0];
const pv = await c3SimPunch(); R.simDmg = pv[e0.id] && pv[e0.id].hp;
// Again card: koTimes 2, Might 2
const c = newCard('ko_again'); h.hand.push(c); await dispatch({t:'play', h:h.id, card:c.id}); await wq();
R.afterAgain = [h.koTimes, h.status.power, h.status.fury];
await new Promise(r=>setTimeout(r,900));
R.idleChip2 = [...document.querySelectorAll('.c3punchpv')].map(x=>x.textContent);
const pv2 = await c3SimPunch(); R.simDmg2 = Object.fromEntries(Object.entries(pv2).map(([k,v])=>[k,v.hp]));
const hp0 = Object.fromEntries(S.enemies.map(e=>[e.id,e.hp])); const mx0 = h.maxHp;
S._koEnd = true; await checkPunchInner(h); S._koEnd = false;
R.real = Object.fromEntries(S.enemies.map(e=>[e.id, hp0[e.id]-e.hp])); R.maxHpGain = h.maxHp - mx0; R.furyLeft = h.status.fury;
// overflow: target dies on first, repeats go to next
for(const e of alive()){ e.hp = 300; } const t1 = koTarget(h); t1.hp = 20; for(const e of alive()) if(e!==t1) e.hp = 250;
h.koTimes = 3; gainFury(h, 10, 'hit'); const hp1 = Object.fromEntries(S.enemies.map(e=>[e.id,e.hp]));
S._koEnd = true; await checkPunchInner(h); S._koEnd = false;
R.overflow = S.enemies.map(e=>[e.name, hp1[e.id], e.hp, e.dead]);
return R;
