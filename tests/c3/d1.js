(async () => { const h = S.heroes.knight; h.spec = 'barbarian'; h.energy = 10; const c = newCard('c3_scentblood'); h.hand.push(c); h.deck.push(c);
  let st; try { st = stats(c); } catch(e){ return 'stats err ' + e.stack; }
  dispatch({t:'play', h:h.id, card:c.id}); for(let i = 0; i < 300 && busy(); i++) await new Promise(r => setTimeout(r, 10));
  return {busy:busy(), inHand:h.hand.includes(c), status:h.status, phase:S.phase}; })()
