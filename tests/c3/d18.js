(() => { const o = []; const e = alive()[0]; const keep = {...e};
 for(const [lbl, el, bo] of [['normal', false, false], ['Elite', true, false], ['Boss', false, true]]){ Object.assign(e, {ai:() => ({name:'X', dmg:20, block:20, atk:'front', healSelf:10}), mult:1, elite:el, boss:bo}); rollIntent(e); o.push(`${lbl}: Front 20 → ${e.intent.dmg}, Block 20 → ${e.intent.block}, Heal self 10 → ${e.intent.healSelf}`);
  Object.assign(e, {ai:() => ({name:'Y', dmg:20, atk:'aoe'})}); rollIntent(e); o.push(`   ${lbl} Area 20 → ${e.intent.dmg}`); }
 Object.assign(e, keep); return o.join('\n'); })()
