// Sonde: spielt jede Knockout-Karte in 4 Varianten einzeln in einem sauberen Zustand und meldet Kartentext + Zustandsaenderung.
// Arg: {style:null|'off'|'def', keys:[...]}  (Stil wird direkt am Helden gesetzt; im Originalspiel ohne Wirkung)
(async (arg) => {
  const h = S.heroes.brawler, R = {};
  const wq = async () => { for(let i = 0; i < 600 && busy(); i++) await new Promise(r => setTimeout(r, 20)); };
  const txt = c => cardDesc(c).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const VAR = {N:{}, U:{upgraded:true}, F:{foil:true}, FU:{upgraded:true, foil:true}};
  h.koStyle = arg.style || undefined; if(!arg.style) delete h.koStyle;
  const keys = arg.keys || Object.keys(CARDS).filter(k => CARDS[k].spec === 'knockout' && !CARDS[k].punchCard);
  const snap = () => ({st:{...h.status}, hp:h.hp, block:h.block, en:h.energy, hand:h.hand.length, draw:h.draw.length, disc:h.discard.length,
    ko:Object.fromEntries(Object.keys(h).filter(k => /^ko[A-Z]/.test(k) && typeof h[k] !== 'object').map(k => [k, h[k]])), gl:!!h.guardLock});
  const diff = (a, b) => { const d = {}; for(const k of new Set([...Object.keys(a.st), ...Object.keys(b.st)])) if((a.st[k] || 0) !== (b.st[k] || 0)) d[k] = (b.st[k] || 0) - (a.st[k] || 0);
    for(const k of ['hp', 'block', 'en', 'hand', 'draw', 'disc']) if(a[k] !== b[k]) d['_' + k] = b[k] - a[k];
    for(const k of new Set([...Object.keys(a.ko), ...Object.keys(b.ko)])) if(k !== 'koFightK' && (a.ko[k] || 0) !== (b.ko[k] || 0)) d['ko:' + k] = [a.ko[k] || 0, b.ko[k] || 0];
    if(a.gl !== b.gl) d.guardLock = b.gl; return d; };
  for(const k of keys){ if(!CARDS[k]) continue; R[k] = {};
    for(const [vn, v] of Object.entries(VAR)){
      const c = {...newCard(k), ...v}; c.gems = [];
      const s = stats(c), o = {cost:s.cost, fury:s.fury, guard:s.guard, power:s.power, draw:s.draw, text:txt(c), style:s.style || null};
      // sauberer Zustand
      for(const kk of Object.keys(h.status)) delete h.status[kk]; h.status.fury = 0;
      for(const kk of Object.keys(h)) if(/^ko[A-Z]/.test(kk) && kk !== 'koStyle') delete h[kk];
      h.guardLock = false; h.block = 0; h.hp = h.maxHp = 100; h.energy = 10; h.hand = [c]; h.discard = []; h.draw = [newCard('ironjaw'), newCard('grit'), newCard('ironjaw'), newCard('grit'), newCard('ironjaw'), newCard('grit'), newCard('ironjaw')];
      for(const e of S.enemies){ e.hp = e.maxHp = 900; e.block = 0; e.status = {}; }
      S.active = h.id; S.phase = 'hero'; await wq();
      if(arg.pre) Object.assign(h.status, arg.pre);
      const a = snap(); let err = null;
      try { await dispatch({t:'play', h:h.id, card:c.id, target:h.id, ...(arg.opt ? {opt:arg.opt[k] || arg.opt._} : {})}); await wq(); } catch(e){ err = String(e.message || e); }
      o.d = diff(a, snap()); if(err) o.err = err; o.played = !h.hand.includes(c); R[k][vn] = o;
    } }
  return R; })
