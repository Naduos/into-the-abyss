(async () => {
  // Mehrfach-Heilkarten (Litany of Light, Twin Stars): Kartentext x Treffer == echte Heilung == Vorschau == Historie
  FASTFWD = true; OPT.speed = 50;
  const h = S.heroes.mage; const rows = [];
  const wait = async () => { for(let i = 0; i < 600 && busy(); i++) await new Promise(r => setTimeout(r, 10)); };
  const strip = x => String(x).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
  for(const key of ['litanylight', 'twinstars']) for(const v of [{}, {upgraded:true}, {foil:true}, {foil:true, upgraded:true}]) for(const tier of [0, 1, 3]) for(const afx of [null, 'verdantBloom']) for(const room of [70, 36]) {
    h.spec = 'celestial'; h.dead = false; h.maxHp = 100; h.hp = 100 - room; h.block = 0; h.status = {}; h.energy = 10; h.hand = []; h.discard = [];
    h.m2 = {els:{}, lq:[], bond:{}, conduit:0, heals:0, wrath:0, haloThr:3, lcount:0, spirit:null}; h.m2hot = []; h.m2inf = 0;
    S.affix = afx; S.enemies.forEach(e => { e.dead = false; e.maxHp = 500; e.hp = 500; e.block = 0; e.status = {}; }); S.phase = 'hero'; S.active = h.id;
    const c = {...newCard(key), ...v}; c.gems = tier ? [{id:9000 + tier, type:'damage', tier}] : []; h.hand.push(c);
    const txt = strip(cardDesc(c)), m = txt.match(/Heal (\d+) HP( twice| (\d+) times)?/);
    const per = m ? +m[1] : 0, hits = m && m[2] ? (m[3] ? +m[3] : 2) : 1;
    const perReal = afx === 'verdantBloom' ? Math.round(per * (1 + AFX().heal / 100)) : per;   // Biom-Affix wirkt auf jede Heilung
    let pv = null; try { const p = await simulatePlay(h.id, c.id, h.id); pv = (p._heal || {})[h.id] || 0; } catch(e){ pv = 'ERR'; }
    const hp0 = h.hp; dispatch({t:'play', h:h.id, card:c.id, target:h.id}); await wait();
    const last = S.history[S.history.length - 1]; let hist = 0; for(const f of (last && last.fx) || []) if(f.kind === 'heal' && f.who === histName(h)) hist += f.n;
    rows.push({key, v:(v.foil ? 'F' : '') + (v.upgraded ? '+' : '') || 'n', tier, afx, room, txt:txt.slice(0, 50), exp:Math.min(room, perReal * hits), pv, real:h.hp - hp0, hist});
  }
  return rows;
})()
