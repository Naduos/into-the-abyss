for(let i = 0; i < 600 && S.phase !== "hero"; i++) await new Promise(r => setTimeout(r, 50)); await __idle();
const kn = S.heroes.knight, mg = S.heroes.mage;
heroList().forEach(h => { h.hp = h.maxHp = 300; h.block = 0; for(const k in h.status) delete h.status[k]; }); applyStatus(kn, "thorns", 6); kn.status.taunt = 1;
const e = S.enemies.find(x => x.elk === 'phantomduel'); S.enemies.forEach(x => { if(x !== e){ x.dead = true; x.hp = 0; } });
e.status.intangible = 1; e.hp = e.maxHp; e.intent = {atk:'normal', dmg:9, hits:3, name:'Flurry'}; e.intentDone = false;
const log = [];
const _dd = dealDamage; dealDamage = function(t, a){ if(t && t.hero) log.push([t.id, a]); return _dd.apply(this, arguments); };
await enemyAct(e); await __idle();
// Gegenprobe: echter Helden-Treffer loest den Konter weiterhin aus
const n0 = log.length; S.actor = mg; dealDamage(e, 5); S.actor = null; dealDamage = _dd;
return JSON.stringify({log, counterOnHeroHit: log.slice(n0), tip: STATUS.enGarde.tip(1, e)});
