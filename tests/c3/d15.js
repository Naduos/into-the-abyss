(() => { const agg = {};
 for(const k in BT){ const d = BT[k]; if(!d.moves || d.ai !== moveAI || d.boss || d.elite) continue; const cls = d.ecls || '?';
   const wOld = m => { let x = m.w || 1; if(cls === 'berserker' && m.dmg) x *= 2; if(m.atk === 'front') x *= ['tank','berserker','special'].includes(cls) ? 1.7 : 1.3; else if(m.atk === 'back') x *= cls === 'assassin' ? 1.8 : .8; else if(m.atk === 'pierce') x *= cls === 'archer' ? 1.7 : .75; return x; };
   const wNew = m => wOld(m) * ((m.block || m.blockAllies || m.protect) ? (cls === 'tank' ? 1.25 : 1.08) : 1) * (m.dmg && cls === 'tank' ? .9 : 1);
   const share = (w, f) => { const t = d.moves.reduce((a, m) => a + w(m), 0); return d.moves.filter(f).reduce((a, m) => a + w(m), 0) / t; };
   const A = agg[cls] = agg[cls] || {n:0, bo:0, bn:0, ao:0, an:0};
   const isB = m => m.block || m.blockAllies || m.protect, isA = m => m.dmg;
   A.n++; A.bo += share(wOld, isB); A.bn += share(wNew, isB); A.ao += share(wOld, isA); A.an += share(wNew, isA); }
 return Object.entries(agg).map(([c, A]) => `${c} (${A.n}): Block ${(100 * A.bo / A.n).toFixed(1)}% → ${(100 * A.bn / A.n).toFixed(1)}% · Angriff ${(100 * A.ao / A.n).toFixed(1)}% → ${(100 * A.an / A.n).toFixed(1)}%`).join('\n'); })()
