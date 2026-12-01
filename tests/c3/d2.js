(async () => { const bad = []; for(const x of heroList()) for(const c of [...x.hand, ...x.draw, ...x.discard, ...x.deck]) if(!CARDS[c.key]) bad.push(x.id + ':' + c.key);
  const h = S.heroes.knight; const k = Object.keys(CARDS).find(k => CARDS[k].char === clsOf(h.id) && CARDS[k].type === 'block' && !CARDS[k].custom);
  return {bad, k, kn: CARDS.defend ? 1 : 0}; })()
