(async (arg) => {
  const h = S.heroes.brawler, R = {}; const rec = (n, ok, info) => R[n] = {ok: !!ok, info};
  const txt = c => cardDesc(c).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const keys = Object.keys(CARDS).filter(k => CARDS[k].spec === 'knockout' && !CARDS[k].punchCard && !CARDS[k].token && !['ko_entrance'].includes(k));
  // Referenz: Werte ohne Stil, pro Karte
  const base = {}; delete h.koStyle;
  for(const k of keys) base[k] = {N: stats({...newCard(k)}), F: stats({...newCard(k), foil:true}), t: txt(newCard(k))};
  const NOFLAT = ['ko_mighty','ko_fff','ko_transfer','ko_lastresort'];
  for(const style of ['off','def']){
    h.koStyle = style; h.gold = 99999; const bad = [];
    S.phase = 'post'; const via = {};
    // Shop (echte Aktion 'buy')
    S.post = S.post || {}; const items = keys.map(k => ({key:k, price:1, sold:false, foil:false}));
    S.post[h.id] = {kind:'shop', shop:{cards:items, gems:[]}};
    const n0 = h.deck.length;
    for(let i = 0; i < keys.length; i++) await dispatch({t:'buy', h:h.id, kind:'card', idx:i}); for(let q=0;q<50 && busy();q++) await new Promise(r=>setTimeout(r,20));
      const bought = h.deck.slice(n0); via.shop = bought.length === keys.length ? bought : null;
    // Belohnung/Event: wie Shop ein newCard in h.deck; Replicator: cardCopy
    const cardCopy = (c, o = {}) => { const n = JSON.parse(JSON.stringify(c)); n.id = uid++; n.gems = []; delete n.rune; delete n.tmp; delete n.follow; return Object.assign(n, o); };
    const copies = bought.map(c => cardCopy(c, {})); const copiesF = bought.map(c => cardCopy({...c, foil:true}, {foil:true}));
    via.rep = copies; via.repF = copiesF;
    via.reward = keys.map(k => newCard(k));
    R._dbg = {ok:true, info:[h.deck.length - n0, S.phase]};
    for(const [vn, list] of Object.entries(via)){
      if(!list){ bad.push(vn + ' missing'); continue; }
      list.forEach((c, i) => { const k = keys[i], s = stats(c), b = base[k][(vn === 'repF') ? 'F' : 'N'], t = txt(c);
        if(c.key !== k) return bad.push(vn + ' key ' + k);
        const flat = b.fury > 0 && !NOFLAT.includes(k);
        if(style === 'off'){ if(flat && s.fury !== b.fury + 1) bad.push(`${vn} ${k} fury ${s.fury} exp ${b.fury + 1}`); if(!flat && b.fury > 0 && s.fury !== b.fury && !NOFLAT.includes(k)) bad.push(`${vn} ${k} fury changed`); if(flat && t === base[k].t) bad.push(`${vn} ${k} text unchanged`); }
        else { if(s.fury) bad.push(`${vn} ${k} fury ${s.fury} in def`); if(b.fury > 0 && /Gain\s+\d+\s+Fury\s*[.,]/i.test(t)) bad.push(`${vn} ${k} text still gives Fury: ${t}`); }
      });
    }
    rec('nach Wahl ' + style + ': Shop(buy)/Reward/Replicator-Kopie/Foil-Kopie, ' + keys.length + ' Karten', bad.length === 0, bad.slice(0, 12));
    // Foil-Kauf
    S.post[h.id] = {kind:'shop', shop:{cards:[{key:'ko_jab', price:1, sold:false, foil:true}], gems:[]}}; const m = h.deck.length; await dispatch({t:'buy', h:h.id, kind:'card', idx:0});
    const fc = h.deck[m]; rec('Foil-Kauf ' + style, fc && fc.foil && (style === 'def' ? !stats(fc).fury : stats(fc).fury === stats({...newCard('ko_jab'), foil:true, koStyle:0}).fury || stats(fc).fury >= 1), fc && stats(fc).fury);
  }
  return R;
})
