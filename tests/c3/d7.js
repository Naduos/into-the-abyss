(async () => { FASTFWD = false; S.affix = null; const h = S.heroes.assassin; h.spec = 'thief'; const A = alive();
 c3SetTrap(h, A[0], 'tripwire', {n:8}); c3SetTrap(h, A[0], 'snare', {n:12}); c3SetTrap(h, A[0], 'decoy', {q:25});
 if(A[1]){ c3SetTrap(h, A[1], 'house', {n:10, m:10}); c3SetTrap(h, A[1], 'overwatch', {n:8}); }
 if(A[2]) c3SetTrap(h, A[2], 'corridor', {n:6, m:10});
 if(A[1]) c3MakeChain([A[0], A[1]], 30);
 A[0].status.c3static = 3; c3AddSigil(h, A[A.length-1], 12, 2); A[A.length-1].status.c3weakspot = 1;
 h.hand = ['c3_tripwire','c3_houseoftraps','c3_decoychest','c3_grandtheft','c3_stickyfingers','c3_springblade'].map(k => newCard(k)); h.hand[1].upgraded = true; h.hand[2].foil = true;
 S.active = h.id; refreshUI(); A.forEach(updateUnit); await new Promise(r => setTimeout(r, 1500)); return alive().length; })()
