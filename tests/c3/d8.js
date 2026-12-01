(async () => { FASTFWD = false; S.affix = null; const A = alive(); const r = S.heroes.ranger, a = S.heroes.assassin, sb = S.heroes.soulbinder;
 a.spec='thief'; c3SetTrap(a, A[0], 'tripwire', {n:8}); c3SetTrap(a, A[0], 'snare', {n:12});
 if(A[1]) c3MakeChain([A[0], A[1]], 30);
 S.pendingFx = [{kind:'c3uportal', round:S.round+1, h:'ranger', t:A[A.length-1].id, n:8}, {kind:'c3anchor', round:S.round+1, h:'ranger'}];
 r.c3aim = {n:4, m:8, r:S.round}; c3SetLife(sb, r); a.c3day = {n:2, r:S.round}; sb.c3sanct = {max:8, by:'soulbinder', r:S.round};
 heroList().forEach(updateUnit); alive().forEach(updateUnit); await new Promise(q => setTimeout(q, 600));
 const out = {}; for(const u of [...heroList(), ...alive()]) out[u.name || u.id] = [...u.el.querySelectorAll('.status')].map(s => s.dataset.tip).filter(t => /Pain Chain|Trapped|Portal|Lifeline|Daydream|Sanctified|Steady|Anchor/.test(t));
 return out; })()
