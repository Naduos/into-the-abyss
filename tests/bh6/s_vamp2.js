for(let i = 0; i < 600 && S.phase !== "hero"; i++) await new Promise(r => setTimeout(r, 50)); await __idle();
const kn = S.heroes.knight, mg = S.heroes.mage;
heroList().forEach(h => { h.hp = h.maxHp = 300; h.block = 0; for(const k in h.status) delete h.status[k]; }); applyStatus(kn, "thorns", 14);
const e = S.enemies.find(x => x.elk === 'vampirelord'); S.enemies.forEach(x => { if(x !== e){ x.dead = true; x.hp = 0; } });
e.intent = {atk:'aoe', dmg:9, hits:3, name:'Blood Feast'}; e.intentDone = false; e.status = {strength:5}; e.block = 0; e.hp = 10;
const shown = intentValue(e, 9), log = []; const tl = []; const _ct = c3ThornDmg; c3ThornDmg = function(h, t, v){ tl.push([h.id, v, t.hp]); return _ct.apply(this, arguments); };
const _dd = dealDamage; dealDamage = function(t, a){ if(t && t.hero) log.push([t.id, a, JSON.stringify(t.status), t === S.heroes.knight]); return _dd.apply(this, arguments); };
await enemyAct(e); await __idle(); dealDamage = _dd;
return JSON.stringify({shown, log, dead: e.dead, hp: e.hp, tl, kst: S.heroes.knight.status, ab: atkTargets(e, e.intent).map(x=>x[0].id)});
