(async () => {
  FASTFWD = true; OPT.speed = 50;
  const CLS = window.__cls;
  const errs = []; let n = 0;
  const wait = async () => { for(let i = 0; i < 600 && busy(); i++) await new Promise(r => setTimeout(r, 10)); return !busy(); };
  const h = S.heroes[CLS], others = () => heroList().filter(x => x !== h);
  const ally = () => others()[0] || h;
  const ck = (c, m) => { n++; if(!c) errs.push(cur + ': ' + m); };
  const E = () => alive();
  let cur = '';
  const KATK = Object.keys(CARDS).find(k => CARDS[k].char === CLS && CARDS[k].type === 'attack' && CARDS[k].dmg >= 5 && !CARDS[k].spec && !CARDS[k].custom && !CARDS[k].aoe && !CARDS[k].random && !CARDS[k].atk && !CARDS[k].hits && !CARDS[k].cond && !CARDS[k].kx);
  function reset(spec){
    for(const x of heroList()){ x.dead = false; x.maxHp = 100; x.hp = 60; x.block = 0; x.status = {}; x.energy = 5; x.hand = []; x.discard = []; x.vanished = []; x.gold = 0;
      const bk = Object.keys(CARDS).find(k => CARDS[k].char === clsOf(x.id) && CARDS[k].type === 'block' && !CARDS[k].custom && !CARDS[k].unplayable) || Object.keys(CARDS).find(k => CARDS[k].char === clsOf(x.id) && !CARDS[k].custom && !CARDS[k].unplayable); x.draw = [...Array(20)].map(() => newCard(bk)); x.turnDone = false; x.bcopy = {}; x.bfoil = {}; x.servants = x.servants ? [] : x.servants; delete x.c3turnAtk; delete x.c3ovl; delete x.c3guard; delete x.c3day; delete x.c3aim; }
    h.spec = spec; try { if(clsOf(h.id) === 'mage'){ h.m2 = {els:{}, lq:[], bond:{}, conduit:0, heals:0, wrath:0, haloThr:3, lcount:0, spirit:null}; } } catch(e){}
    h.energy = 10; S.c3pcg = {}; S.c3life = null; S.c3sealed = null; S.c3tight = null; S.c3heat = null; S.c3grove = null; S.pendingFx = [];
    S.enemies.forEach(e => { e.dead = false; e.hp = e.maxHp = 300; e.block = 0; e.status = {}; e.passive = {}; e.mindStun = false; e.mindCD = 0; e.ccImmune = false; e.frozen = false; e.intent = {dmg:10, name:'Hit', atk:'normal'}; e.intentDone = false; e.c3traps = []; delete e.c3pc; if(e.el) updateUnit(e); });
    S.affix = null; heroList().forEach(x => { delete x.status.overgrown; x.turnPlays = 0; x.lastType = null; }); S.phase = 'hero'; S.active = h.id; heroList().forEach(updateUnit);
  }
  async function play(key, o = {}){
    const who = o.by || h; const c = o.card || newCard(key); if(o.up) c.upgraded = true; if(!o.card){ who.hand.push(c); who.deck.push(c); }
    const e0 = window.__errN;
    dispatch({t:'play', h:who.id, card:c.id, target:o.t ? o.t.id : undefined});
    if(!(await wait())) errs.push(cur + ': HANG');
    if(who.hand.includes(c) && !o.stay) errs.push(cur + ': not played (cost ' + stats(c).cost + ', energy ' + who.energy + ', blocked ' + c30BlockReason(who, stats(c)) + ')');
    if(window.__errN > e0) errs.push(cur + ': JS ' + window.__errs.slice(e0).join(' | ').slice(0, 400));
    return c;
  }
  const T = async (name, fn) => { cur = name; try { await fn(); } catch(ex){ errs.push(name + ': EXC ' + ex.message + ' ' + (ex.stack || '').split('\n').slice(1, 3).join(' ')); } };
  const eAct = async e => { S.phase = 'enemy'; S.actor = e; const e0 = window.__errN; await enemyAction(e); S.actor = null; S.phase = 'hero'; if(window.__errN > e0) errs.push(cur + ': JS(enemy) ' + window.__errs.slice(e0).join(' | ').slice(0, 300)); };
  const round = async () => { S.round++; const e0 = window.__errN; heroList().forEach(x => { plCounter(x); x.block = 0; }); await runPendingFx(); m2TeamTurnStart(); if(window.__errN > e0) errs.push(cur + ': JS(round) ' + window.__errs.slice(e0).join(' | ').slice(0, 300)); };
  const turnEnd = () => plTeamTurnEnd();

  const FT = []; const _ft = floatText; floatText = function(u, t){ FT.push(String(t)); return _ft.apply(this, arguments); };
  const has = (u, k) => !!(u.status && u.status[k]);
  if(CLS === 'singer'){
    await T('double time', async () => { reset('dissrapper'); h.sg = null; await play('sgdoubletime'); ck(has(h, 'sgDT'), 'sgDT ' + JSON.stringify(h.status)); });
    await T('viral', async () => { reset('popidol'); h.sg = null; await play('sgviral'); ck(has(h, 'sgViralOn'), 'viral ' + JSON.stringify(h.status)); });
    await T('duett', async () => { reset('melody'); h.energy = 9; const a = ally(); await play('sgduett', {t:a}); ck(has(a, 'sgDuettOn'), 'duett on ally ' + JSON.stringify(a.status)); });
    await T('requiem', async () => { reset('melody'); h.energy = 9; await play('sgrequiem'); ck(living().every(u => has(u, 'sgRequiemOn')), 'requiem all'); });
    await T('meet greet blocked', async () => { reset('popidol'); h.sg = {cheer:2, boo:0, turnCheer:0}; const c = newCard('sgmeetgreet'); ck(!!c30BlockReason(h, stats(c)), 'blocked <5'); });
    await T('worldtour text', async () => { const t = cardDesc({...newCard('sgworldtour'), upgraded:true}).replace(/<[^>]+>/g, ''); ck(/Gain 3 Cheer and 3 Boo/.test(t), t); const f = cardDesc({...newCard('sgworldtour'), foil:true}).replace(/<[^>]+>/g, ''); ck(/Gain 3 Cheer and 3 Boo/.test(f), f); });
    await T('banish text', async () => { const t = cardDesc(newCard('sgheadphones')).replace(/<[^>]+>/g, ''); ck(!/Vanish/.test(t) && /Banish/.test(t), t); });
    await T('stagepres foil cost', async () => { ck(stats({...newCard('sgstagepres'), foil:true}).cost === 1, 'cost'); });
  }
  if(CLS === 'brawler'){
    await T('absorb', async () => { reset('drunkmaster'); const e = E()[0]; e.block = 0; h.block = 0; const hp0 = e.hp; S.dmChoice = 'steal';
      const ok = typeof DRUNK_OPTS !== 'undefined' && DRUNK_OPTS.def[0].text.includes('equal to the damage'); ck(ok, 'opt text'); });
  }
  if(CLS === 'mage'){
    await T('lifeline+ heal', async () => { reset('chainweaver'); const a = ally(); a.hp = 50; h.hp = 50; const c = newCard('c3_lifeline'); c.upgraded = true; h.hand.push(c); await play(null, {card:c, t:a}); ck(a.hp === 55 && h.hp === 55, `hp ${a.hp} ${h.hp}`); ck(has(a, 'c3life'), 'life status'); });
    await T('sunrise foil', async () => { const t = cardDesc({...newCard('c3_slowsunrise'), foil:true}).replace(/<[^>]+>/g, ''); ck(/3, 6, 9, 12/.test(t), t); });
  }
  if(CLS === 'knight'){
    await T('execute foil', async () => { const t = cardDesc({...newCard('wexecute'), foil:true}).replace(/<[^>]+>/g, ''); ck(/\+75%/.test(t), t); });
  }
  if(CLS === 'ranger'){
    await T('steady aim status', async () => { reset('deadeye'); await play('c3_steadyaim'); ck(has(h, 'c3aim'), 'aim'); });
  }
  if(CLS === 'soulbinder'){
    await T('tighten status', async () => { reset('chainweaver'); await play('c3_tighten'); ck(has(h, 'c3tight'), 'tight ' + JSON.stringify(h.status)); });
    await T('overheat status', async () => { reset('soulforger'); await play('c3_overheat'); ck(has(h, 'c3heat'), 'heat ' + JSON.stringify(h.status)); });
  }
  if(CLS === 'assassin'){
    await T('tripwire status', async () => { reset('thief'); const e = E()[0]; await play('c3_tripwire', {t:e}); e.intent = {dmg:20, name:'Hit', atk:'normal'}; await eAct(e); ck(true, ''); errs.push('after trip: ' + JSON.stringify(e.status) + ' mul ' + e.c3atkMul); });
  }
  errs.push('FLOATS: ' + FT.join(' | '));
  return {n, errs};
})()
