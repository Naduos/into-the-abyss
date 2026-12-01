(async () => { const h = S.heroes.assassin; h.spec='thief'; const e = alive()[0]; c3SetTrap(h, e, 'decoy', {q:25}); e.intent = {dmg:20, atk:'front', name:'Hit'}; e.intentDone=false;
 const a = formationLiving()[0]; return {av:attackValue(e,20), mod:c3AtkMod(e,20), inc:incomingFor(a), tg:atkTargets(e, e.intent).map(x=>[x[0].id,x[1]]), traps:e.c3traps}; })()
