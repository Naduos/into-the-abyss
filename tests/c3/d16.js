(() => { const o = []; for(const k in BT){ const d = BT[k]; if(!d.moves || d.boss || d.elite) continue; const m = d.moves.find(m => ['aoe','splash'].includes(atkOf(m)) && m.dmg); if(!m) continue;
  const e = alive()[0]; const keep = {...e}; Object.assign(e, {ai:() => ({...m}), mult:1, boss:false, elite:false, ecls:d.ecls}); rollIntent(e); const got = e.intent.dmg; Object.keys(e).forEach(x => { if(!(x in keep)) delete e[x]; }); Object.assign(e, keep);
  o.push(`${d.name} ${m.name} (${atkOf(m)}): ${m.dmg} → ${got}`); if(o.length >= 6) break; }
 const e = alive()[0]; const keep = {...e}; Object.assign(e, {ai:() => ({name:'X', dmg:20, atk:'front'}), mult:1}); rollIntent(e); o.push('Front 20 → ' + e.intent.dmg); Object.assign(e, keep);
 return o.join('\n'); })()
