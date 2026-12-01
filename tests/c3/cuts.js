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
    S.affix = null; S.groupMult = 1; heroList().forEach(x => { delete x.status.overgrown; x.turnPlays = 0; x.lastType = null; }); S.phase = 'hero'; S.active = h.id; heroList().forEach(updateUnit);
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

  if(CLS === 'knight'){
    const G = t => ({id:9000 + t, type:'cuts', tier:t, fleeting:false});
    const mk = (k, t) => { const c = newCard(k); c.gems = [G(t)]; return c; };
    await T('socket ok', async () => { for(const k of ['shieldfaith', 'layonhands', 'iamwall', 'c3_sanctshield']) if(CARDS[k]) ck(canSocket(newCard(k), G(5)) === '', k + ': ' + canSocket(newCard(k), G(5))); });
    await T('block x3', async () => { reset('templar'); const k = Object.keys(CARDS).find(x => CARDS[x].char === 'knight' && CARDS[x].type === 'block' && CARDS[x].block && !CARDS[x].custom && !CARDS[x].kx && !CARDS[x].ax && !CARDS[x].blockAll); const s1 = stats(newCard(k)); h.block = 0; const c = mk(k, 5); h.hand.push(c); h.deck.push(c); const b0 = h.block; await play(null, {card:c}); errs.push(`info ${k} block ${s1.block} → total ${h.block - b0} (passive +1 per card)`); ck(h.block - b0 >= s1.block * 3, 'block thrice'); });
    await T('skill heal x3', async () => { reset('templar'); const a = h; a.hp = 30; const k = Object.keys(CARDS).find(x => CARDS[x].char === 'knight' && CARDS[x].type === 'skill' && CARDS[x].heal && !CARDS[x].custom && !CARDS[x].kx); const s1 = stats(newCard(k)); const c = mk(k, 5); h.hand.push(c); h.deck.push(c); await play(null, {card:c}); errs.push(`info ${k} heal ${s1.heal} → ${a.hp - 30}`); ck(a.hp - 30 >= s1.heal * 3 || a.hp === a.maxHp, 'heal thrice'); });
    await T('buff x3', async () => { reset('barbarian'); const k = Object.keys(CARDS).find(x => CARDS[x].char === 'knight' && CARDS[x].type === 'buff' && CARDS[x].buff && !BUFF_LEVEL_KEYS[CARDS[x].buff.key] && !(STATUS[CARDS[x].buff.key] || {}).flag); if(!k){ errs.push('info no might buff'); return; } const c = mk(k, 5); h.hand.push(c); h.deck.push(c); await play(null, {card:c}); const bk = CARDS[k].buff.key; errs.push(`info ${k} ${bk} n${stats(newCard(k)).buff.n} → ${h.status[bk]}`); ck((h.status[bk] || 0) >= 3 * stats(newCard(k)).buff.n, 'buff thrice'); });
    await T('text', async () => { const t = cardDesc(mk('shieldfaith', 5)).replace(/<[^>]+>/g, ''); errs.push('info ' + t); });
  }
  return {n, errs};
})()
