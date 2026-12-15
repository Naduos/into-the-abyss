"""JS-Helfer fuer die Chainweaver-Tests (in die Seite eingespritzt)."""
HELP = r"""
window.T = {
  sb: () => S.sb,
  clean: () => { S.sb = {seq:0, edges:{}, manual:{}, essence:{}, done:0}; for(const h of heroList()){ h.energy = 10; h.block = 0; h.cwRt = []; delete h.status.cwRetri; for(const k of ['cwSteady','cwLiving','cwBast','cwGuard','cwHeart']) delete h.status[k]; } for(const e of S.enemies){ e.dead = false; } },
  put: (hid, key, o = {}) => { const h = S.heroes[hid]; const c = {...newCard(key), ...o}; h.hand.push(c); return c; },
  edge: (a, b, by = 'soulbinder', pct = 50, src = 'auto') => sbAdd(a.id, b.id, by, src, pct),
  tgt: (c) => { const d = CARDS[c.key], s = stats(c); return (d.allyTarget ? 'knight' : (d.selfOnly ? undefined : (s.dmg || d.needT || (d.ax && d.ax.needT) || d.aoe ? S.enemies[0].id : undefined))); },
  play: async (hid, c, tgt, extra = {}) => { const h = S.heroes[hid]; h.energy = Math.max(h.energy, 5);
    const t = tgt === undefined ? T.tgt(c) : tgt;
    await dispatch({t:'play', h:hid, card:c.id, target:t, opt:'off', ...extra}); for(let i = 0; i < 120 && busy(); i++) await sleep(40); },
  edges: () => Object.values(S.sb.edges).map(e => e.id + ':' + e.a + '-' + e.b + ':' + e.state + ':' + e.res.join('|')),
  loc: (c) => { for(const h of heroList()) for(const p of ['hand','draw','discard','exhaust','c3lim']) if((h[p] || []).some(x => x.id === c.id)) return h.id + '.' + p; return null; },
  ehp: () => S.enemies[0].hp,
};
"""
