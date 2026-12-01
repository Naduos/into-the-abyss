(() => { const out = []; for(const k in CARDS){ const d = CARDS[k]; const kx = d.kx || {}; if(!(kx.blockDmgPct || kx.thornsDmgPct || kx.thornAoe || kx.lostPct || kx.thorn)) continue;
  const s = stats(newCard(k)); out.push([k, s.dmg, s.aoe?'A':'', s.atkType||'', needsTarget(s)?'T':'-', Object.keys(kx).join('+')].join(' ')); } return out.join(' | '); })()
