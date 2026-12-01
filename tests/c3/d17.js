(() => { const o = []; const e = alive()[0]; const keep = {...e};
 for(const [atk, el] of [['splash', 0], ['aoe', 0], ['front', 0], ['splash', 1], ['aoe', 2]]){ Object.assign(e, {ai:() => ({name:'X', dmg:20, atk}), mult:1, elite:el === 1, boss:el === 2}); rollIntent(e); o.push(`${atk}${el === 1 ? ' (Elite)' : el === 2 ? ' (Boss)' : ''}: 20 → ${e.intent.dmg}`); }
 Object.assign(e, keep); return o.join(' · '); })()
