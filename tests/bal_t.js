(async () => {
  FASTFWD = true; OPT.speed = 50;
  const errs = []; let n = 0;
  const wait = async () => { for(let i = 0; i < 400 && busy(); i++) await new Promise(r => setTimeout(r, 10)); return !busy(); };
  const h = S.heroes.singer, others = () => heroList().filter(x => x !== h);
  const ally = () => others()[0] || h, ally2 = () => others()[1] || ally();
  const ck = (c, m) => { n++; if(!c) errs.push(m); };
  const E = () => alive();
  let cur = '';
  function reset(spec){
    for(const x of heroList()){ x.dead = false; x.maxHp = 100; x.hp = 60; x.block = 0; x.status = {}; x.energy = 5; x.hand = []; x.discard = []; x.vanished = []; x.draw = [...Array(20)].map(() => newCard(x === h ? 'sghum' : (Object.keys(CARDS).find(k => CARDS[k].char === clsOf(x.id) && CARDS[k].type === 'block' && !CARDS[k].spec) || 'defend'))); x.turnDone = false; x.bcopy = {}; x.bfoil = {}; }
    h.spec = spec; h.sgRun = {}; krFightStart(h); h.energy = 10; h.sgCardsTurn = 0; h.sgPlayedTurn = []; h.sg.turnCheer = 0;
    S.sgSpot = []; S.sgRequiem = null; S.sgBlind = null; S.round = S.round || 1;
    S.enemies.forEach(e => { e.dead = false; e.hp = e.maxHp = 300; e.block = 0; e.status = {}; e.passive = {}; e.dmTaunt = false; delete e.tauntBy; delete e.sgShutSaved; e.mindStun = false; e.mindCD = 0; e.ccImmune = false; e.frozen = false; e.intent = {dmg:5, name:'Hit'}; if(e.el) updateUnit(e); });
    S.phase = 'hero'; S.active = h.id; heroList().forEach(updateUnit);
  }
  async function play(key, o = {}){
    const who = o.by || h; const c = newCard(key); if(o.up) c.upgraded = true; who.hand.push(c); who.deck.push(c);
    const e0 = window.__errN;
    dispatch({t:'play', h:who.id, card:c.id, target:o.t ? o.t.id : undefined, target2:o.t2 ? o.t2.id : undefined, opt:o.opt});
    if(!(await wait())) errs.push(cur + ': HANG');
    if(who.hand.includes(c)) errs.push(cur + ': not played (cost ' + stats(c).cost + ', energy ' + who.energy + ')');
    if(window.__errN > e0) errs.push(cur + ': JS ' + window.__errs.slice(e0).join(' | ').slice(0, 400));
    return c;
  }
  const hpE = () => E().reduce((a, e) => a + e.hp, 0);
  const blk = x => Object.keys(CARDS).find(k => CARDS[k].char === clsOf(x.id) && CARDS[k].type === 'block' && !CARDS[k].spec && !CARDS[k].custom) || Object.keys(CARDS).find(k => CARDS[k].char === clsOf(x.id) && CARDS[k].type === 'block');
  const hit = (e, t, n) => { const pa = S.actor; S.actor = e; dealDamage(t, n); S.actor = pa; };
  const T = async (name, fn) => { cur = name; try { await fn(); } catch(ex){ errs.push(name + ': EXC ' + ex.message + ' ' + (ex.stack || '').split('\n')[1]); } };
  const NE = E().length;
  /* ================= MELODY ================= */
  const cst = (k, up, foil) => stats({...newCard(k), upgraded:!!up, foil:!!foil}).cost;
  await T('sonata once', async () => { reset('melody'); await play('sgsonata', {t:ally()}); const c = newCard('sgsonata'); ck(!!c30BlockReason(h, stats(c)), 'second blocked'); const t = cardDesc(c).replace(/<[^>]+>/g, ''); ck(/Once per fight/.test(t), t); });
  await T('lament hum', async () => { reset('melody'); h.sgMel = ['lament']; sgMelSync(h); const a = ally(); a.hp = 40; await play('sghum', {t:a}); ck(a.hp === 46, 'hum ' + (a.hp - 40)); });
  await T('lament backing', async () => { reset('melody'); h.sgMel = ['lament']; sgMelSync(h); living().forEach(u => u.hp = 40); await play('sgbacking'); ck(living().every(u => u.hp === 45), 'backing ' + living().map(u => u.hp)); });
  await T('fav lament', async () => { reset('melody'); h.sgMel = ['lament']; sgRun(h).fav = 'lament'; sgMelSync(h); const a = ally(); a.hp = 40; ck(cst('sghum') === 1, 'hum cost ' + cst('sghum')); await play('sghum', {t:a}); ck(a.hp === 48, 'hum fav ' + (a.hp - 40));
    const sn = Object.keys(CARDS).find(k => CARDS[k].name === 'Small Note'); if(sn) ck(cst(sn) >= 1, 'small note cost ' + cst(sn)); living().forEach(u => u.hp = 40); await play('sgbacking'); ck(living().every(u => u.hp === 46), 'backing fav ' + living().map(u => u.hp)); });
  await T('crescendo', async () => { for(const up of [false, true]){ reset('melody'); h.sgCardsTurn = 5; const a = ally(); await play('sgcrescendo', {t:a, up}); ck(a.status.power === (up ? 5 : 3), 'cresc ' + a.status.power); } });
  await T('anthem+', async () => { ck(cst('sganthem', 1) === 3 && cst('sganthem') === 4, 'anthem cost'); reset('melody'); await play('sganthem', {up:1}); ck(living().every(u => u.status.might === 1), 'might ' + living().map(u => u.status.might)); });
  await T('uptempo+', async () => { reset('melody'); const a = ally(); const e0 = a.energy; await play('sguptempo', {t:a, up:1}); ck(a.energy === e0 + 1 && a.status.sgDrawNext === 2, `uptempo ${a.energy - e0} ${a.status.sgDrawNext}`); });
  await T('costs', async () => { ck(cst('sgloudnoise') === 4 && cst('sgloudnoise', 1) === 4, 'loud ' + cst('sgloudnoise')); ck(cst('sgmetronome') === 2, 'metro'); ck(stats(newCard('sgrefrain')).draw === 1, 'refrain draw'); });
  await T('encore', async () => { reset('popidol'); ck(sgEncCost(h, newCard('sgcatchyhook')) === 1 && sgEncCost(h, newCard('sgchorus')) === 2 && sgEncCost(h, newCard('sgearworm')) === 3, 'enc costs'); ck(stats(newCard('sgchorus')).dmg === 9 && stats({...newCard('sgchorus'), upgraded:true}).dmg === 12, 'chorus dmg');
    h.status.sgSuperstar = 1; ck(sgEncCost(h, newCard('sgcatchyhook')) === 1, 'superstar min 1'); delete h.status.sgSuperstar;
    ck(sgEncCost(h, {...newCard('sgchorus'), foil:true}) === 2, 'foil encore ' + sgEncCost(h, {...newCard('sgchorus'), foil:true})); });
  return {n, errs};
})()
