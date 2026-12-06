const e = S.enemies.find(x => x.elk === 'bramblegolem'); if(!e) return 'no golem';
const h = heroList()[0];
// Griff wie im Spiel: Thorn Hug ausfuehren
let n = 0; while(!(e.elv && e.elv.grip) && n++ < 6){ e.intentDone = false; await enemyAct(e); await __idle(); if(!(e.elv && e.elv.grip)){ rollIntent(e); } }
const g = e.elv && e.elv.grip; if(!g) return 'no grip';
const gh = S.heroes[g.h]; const tip = STATUS.gripped.tip(gh.status.gripped || 1, gh);
const d = []; const _dd = dealDamage; dealDamage = function(t, a){ if(t && t.hero) d.push([t.id, a]); return _dd.apply(this, arguments); };
rollIntent(e); e.intentDone = false; await enemyAct(e); await __idle(); dealDamage = _dd;
return {NH: heroList().length, mult: e.mult, tip, firstHit: d[0], grippedHero: g.h};
