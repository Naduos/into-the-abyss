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
    const setup = (gems) => { reset('knockout'); h.spec = 'knockout'; h.deck = h.deck.filter(c => !CARDS[c.key].punchCard); const pc = newCard('knockout'); pc.gems = gems || []; h.deck.push(pc); koFightReset(h); h.maxHp = 60; h.hp = 60; return pc; };
    await T('deck & text', async () => { const pc = setup(); ck(!h.draw.includes(pc) && !h.hand.includes(pc), 'not in piles'); ck(c3DeckLen(h) === h.deck.length - 1, 'deck len excl'); const t = cardDesc(pc).replace(/<[^>]+>/g, ''); errs.push('info ' + t); });
    await T('fury from hit + dot', async () => { setup(); h.status.fury = 0; const e = E()[0]; E().forEach(o => o.intentDone = true); e.intent = {dmg:5, atk:'normal', name:'Hit'}; others().forEach(x => x.dead = true); await eAct(e); ck(h.status.fury === 1, 'hit fury ' + h.status.fury); loseHP(h, 2, 'poison-f'); ck(h.status.fury === 2, 'dot fury ' + h.status.fury); others().forEach(x => x.dead = false); });
    await T('punch formula & target', async () => { setup(); const [a, b] = E(); h.koDmgBy = {[b.id]:30, [a.id]:5}; h.status.fury = 10; const hb = b.hp, ha = a.hp; const mx = h.maxHp; await checkPunch(h);
      const exp = 10 + Math.round(mx * .1) + Math.round(b.maxHp * .1); ck(hb - b.hp === exp, `dmg ${hb - b.hp} exp ${exp}`); ck(a.hp === ha, 'other untouched'); ck(h.maxHp === mx + 1, 'maxhp +1 ' + h.maxHp); ck(!h.status.fury, 'fury used ' + h.status.fury); });
    await T('no immediate trigger by cards', async () => { setup(); h.status.fury = 8; const hp0 = E().map(e => e.hp); await play('ko_gloves'); ck(h.status.fury === 10, 'fury 10 → ' + h.status.fury); ck(E().every((e, i) => e.hp === hp0[i]), 'no punch yet'); });
    await T('radius gem', async () => { setup([{id:801, type:'radius', tier:3}]); h.status.fury = 10; const hp0 = E().map(e => e.hp); await checkPunch(h); const hitN = E().filter((e, i) => e.hp < hp0[i]).length; ck(hitN >= 2, 'radius targets ' + hitN); });
    await T('vampire gem', async () => { setup([{id:802, type:'vampire', tier:3}]); h.hp = 30; h.status.fury = 10; const s = stats(punchCardOf(h)); await checkPunch(h); errs.push('info leech ' + s.punchLeech + ' cap ' + s.punchLeechCap + ' hp ' + h.hp); ck(h.hp > 31, 'healed ' + h.hp); });
    await T('cuts gem triple', async () => { setup([{id:803, type:'cuts', tier:5}]); h.status.fury = 10; const s = stats(punchCardOf(h)); const e = E()[0]; h.koDmgBy = {[e.id]:99}; const mx = h.maxHp; await checkPunch(h); errs.push('info repeats ' + s.punchRepeats + ' maxhp +' + (h.maxHp - mx)); ck(h.maxHp - mx === s.punchRepeats, 'triggers ' + (h.maxHp - mx)); });
    await T('vanished still triggers', async () => { const pc = setup([{id:804, type:'cuts', tier:4}]); h.vanished.push(pc); h.status.fury = 10; const hp0 = E().reduce((a, e) => a + e.hp, 0); await checkPunch(h); ck(E().reduce((a, e) => a + e.hp, 0) < hp0, 'triggered from vanish'); });
    await T('remove blocked', async () => { const pc = setup(); S.post = S.post || {}; S.post[h.id] = {kind:'reward'}; h.gold = 999; const n0 = h.deck.length; execute({t:'remove', h:h.id, card:pc.id}); ck(h.deck.includes(pc), 'not removed'); delete S.post[h.id]; });
    await T('block from others half', async () => { setup(); const a = others()[0]; h.block = 0; S.actor = a; gainBlock(h, 10); S.actor = null; ck(h.block === 5, 'others ' + h.block); h.block = 0; S.actor = h; gainBlock(h, 10); S.actor = null; ck(h.block === 10, 'own ' + h.block); });
    await T('again double', async () => { setup(); await play('ko_again'); const e = E()[0]; h.koDmgBy = {[e.id]:9}; h.status.fury = 10; const mx = h.maxHp; await checkPunch(h); ck(h.maxHp - mx === 2, 'two hits ' + (h.maxHp - mx)); });
    await T('focus', async () => { setup(); const [a, b] = E(); h.koDmgBy = {[a.id]:50}; await play('ko_focus', {t:b}); h.status.fury = 10; const hb = b.hp; await checkPunch(h); ck(b.hp < hb, 'focus target hit'); });
    await T('mate splash', async () => { setup(); await play('ko_mate'); const A = E(); if(A.length < 2) return; const m = A[1]; h.koDmgBy = {[m.id]:50}; h.status.fury = 10; const hp0 = A.map(e => e.hp); await checkPunch(h); ck(A.filter((e, i) => e.hp < hp0[i]).length >= 2, 'splash'); });
    await T('overcharge', async () => { setup(); await play('ko_overcharge'); h.status.fury = 15; ck(h.status.fury === 15, 'above 10'); const hp0 = E().reduce((a, e) => a + e.hp, 0); S._koEnd = true; await checkPunch(h); S._koEnd = false; ck(E().reduce((a, e) => a + e.hp, 0) === hp0, 'delayed same turn'); S.round++; S._koEnd = true; await checkPunch(h); S._koEnd = false; ck(E().reduce((a, e) => a + e.hp, 0) < hp0, 'fires next turn end'); });
    await T('hard choice', async () => { setup(); const c = newCard('ko_hard'); h.hand.push(c); h.deck.push(c); dispatch({t:'play', h:h.id, card:c.id, opt:'kG'}); await wait(); ck(h.status.guard === 2, 'guard 2 ' + h.status.guard); });
    await T('transfer', async () => { setup(); h.status.guard = 3; const c = newCard('ko_transfer'); h.hand.push(c); h.deck.push(c); dispatch({t:'play', h:h.id, card:c.id, opt:'kTG'}); await wait(); ck(!h.status.guard && h.status.power === 3 && h.status.fury === 6, `transfer p${h.status.power} f${h.status.fury}`); });
    await T('round one ko', async () => { setup(); const e = E()[0]; const mx = h.maxHp; await play('ko_round1', {t:e}); ck(e.dead || e.hp <= 0, 'killed'); ck(h.maxHp === mx - 2 + 1, 'maxhp -2 +1 kill ' + h.maxHp); });
    await T('corner', async () => { setup(); await play('ko_corner'); h.block = 0; S.actor = E()[0]; dealDamage(h, 50); S.actor = null; ck(h.hp >= 1 && h.status.koInvul === 2, `corner hp ${h.hp} inv ${h.status.koInvul}`); const hp1 = h.hp; S.actor = E()[0]; dealDamage(h, 20); S.actor = null; ck(h.hp === hp1, 'invulnerable'); });
    await T('all cards play', async () => { for(const k of Object.keys(CARDS).filter(k => CARDS[k].spec === 'knockout' && !CARDS[k].punchCard)) for(const up of [false, true]){ setup(); h.energy = 10; h.status.power = 2; h.status.guard = 2; const e = E()[0]; const c = newCard(k); c.upgraded = up; h.hand.push(c); h.deck.push(c);
      const e0 = window.__errN; dispatch({t:'play', h:h.id, card:c.id, target:(CARDS[k].ax && CARDS[k].ax.needT) ? e.id : undefined, opt:CARDS[k].style ? DRUNK_OPTS[CARDS[k].style][0].id : undefined}); await wait(); n++;
      if(h.hand.includes(c)) errs.push(k + (up ? '+' : '') + ' not played: ' + c30BlockReason(h, stats(c))); if(window.__errN > e0) errs.push(k + ' JS ' + window.__errs.slice(e0).join('|').slice(0, 200));
      const t = makeCard(c).innerText; if(/undefined|NaN/.test(t)) errs.push(k + ' text ' + t); } });
  }
  return {n, errs};
})()
