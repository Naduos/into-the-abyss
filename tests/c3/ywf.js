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

  if(CLS === 'brawler'){
    await T('wanna fight front', async () => { reset('drunkmaster'); S.order = null; const F = formationLiving(); errs.push('info front ' + (F[0] && F[0].id) + ' me ' + h.id);
      if(F[0] !== h){ try { const i = S.party.indexOf(h.id); S.party.splice(i, 1); S.party.unshift(h.id); } catch(e){} }
      errs.push('info front now ' + formationLiving()[0].id);
      E().forEach(e => e.intentDone = true); const e = E()[0];
      dmPick = null; const c = newCard('dmwannafight'); h.hand.push(c); h.deck.push(c);
      dispatch({t:'play', h:h.id, card:c.id, opt:'steal'}); await wait();
      const tg = E().filter(x => x.status.taunted); errs.push('info taunted: ' + tg.map(x => x.name + ' by ' + x.tauntBy).join(', '));
      ck(tg.length > 0, 'someone taunted');
      if(tg[0]){ const t0 = tg[0]; t0.intentDone = false; t0.intent = {dmg:10, atk:'normal', name:'Hit'}; const a = others()[0]; const hp0 = h.hp, ahp = a ? a.hp : 0; h.block = 0; if(a) a.block = 0; await eAct(t0); errs.push(`info dm hp ${hp0}->${h.hp}, ally ${ahp}->${a && a.hp}`); ck(h.hp < hp0, 'taunted enemy hit DM'); }
    });
  }
  return {n, errs};
})()
