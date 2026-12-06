const e = S.enemies.find(x => x.elk === 'scarabqueen'); if(!e) return 'no queen ' + S.enemies.map(x=>x.elk||x.key);
S.enemies.forEach(x => { if(x !== e){ x.dead = true; x.hp = 0; } });
e.intent = {block:14, rallyStr:1, atk:'normal', dmg:8, name:'Royal Mandible'}; e.intentDone = false;
const tip = intentHTML(e), shown = +(/(\d+)/.exec(tip.html.replace(/<svg[\s\S]*?<\/svg>/g, '')) || [])[1];
const inc = incomingFor(heroList()[0]); const st0 = e.status.strength || 0;
const d = []; const _dd = dealDamage; dealDamage = function(t, a){ if(t && t.hero) d.push(a); return _dd.apply(this, arguments); };
await enemyAct(e); await __idle(); dealDamage = _dd;
return {shown, incoming: inc, hit: d, strBefore: st0, strAfter: e.status.strength, alive: alive().length};
