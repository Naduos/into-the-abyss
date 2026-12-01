(async () => {
  FASTFWD = true; OPT.speed = 50;
  const errs = []; let n = 0;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const wait = async () => { for(let i = 0; i < 400 && (busy() || PREVIEW); i++) await sleep(10); };
  const h = S.heroes.singer, ally = () => heroList().find(x => x !== h && !x.dead);
  const ck = (c, m) => { n++; if(!c) errs.push(cur + ': ' + m); };
  const B = () => document.querySelectorAll('#sgPick2').length;
  const act = () => (typeof sgPickActive === 'function') ? sgPickActive() : !!S.sgPick2;
  let cur = '';
  function reset(){
    for(const x of heroList()){ x.dead = false; x.hp = 60; x.block = 0; x.status = {}; x.energy = 5; x.hand = []; x.turnDone = false; }
    h.spec = 'dissrapper'; h.sgRun = {}; krFightStart(h); h.energy = 10; h.sgDT = 1; h.sgCardsTurn = 0; h.sgPlayedTurn = []; h.sg.turnCheer = 0;
    S.enemies.forEach(e => { e.dead = false; e.hp = e.maxHp = 300; e.block = 0; e.status = {}; if(e.el) updateUnit(e); });
    S.phase = 'hero'; S.active = h.id; heroList().forEach(updateUnit); renderHand(); refreshUI();
  }
  const card = () => { const c = newCard('sghook'); h.hand.push(c); h.deck.push(c); renderHand(); return c; };
  const esc = () => dispatchEvent(new KeyboardEvent('keydown', {key:'Escape', bubbles:true}));
  const start = (c, e) => playDispatch({t:'play', h:h.id, card:c.id, target:(e || alive()[0]).id});
  const T = async (name, fn) => { cur = name; try { reset(); await fn(); } catch(ex){ errs.push(name + ': EXC ' + ex.message); } finally { try { if(typeof sgPick2End === 'function') sgPick2End(); } catch(e){} document.querySelectorAll('#sgPick2').forEach(x => x.remove()); await wait(); if($('#menu').classList.contains('show')){ errs.push(name + ': pause menu opened'); closeMenu(); } } };
  await T('esc', async () => { start(card()); ck(B() === 1 && act(), 'open ' + B()); esc(); ck(B() === 0 && !act(), 'esc ' + B()); });
  await T('rightclick', async () => { start(card()); document.getElementById('stage').dispatchEvent(new MouseEvent('contextmenu', {bubbles:true, cancelable:true})); ck(B() === 0 && !act(), 'rclick ' + B()); });
  await T('pick', async () => { const c = card(), a = ally(); start(c); onHeroClick(a); await wait(); ck(B() === 0 && !act() && a.status.power === 1 && !h.hand.includes(c), `pick ${B()} pw ${a.status.power}`); });
  await T('dead hero click', async () => { const a = ally(); a.dead = true; start(card()); onHeroClick(a); ck(B() === 1 && act(), 'dead click closed it ' + B()); esc(); ck(B() === 0, 'esc after dead ' + B()); });
  await T('double start', async () => { const c = card(); start(c); start(c); ck(B() <= 1, 'two banners ' + B()); esc(); ck(B() === 0 && !act(), 'after esc ' + B()); });
  await T('preview race', async () => { const c = card(); dmgPreviewStart(h, c); ck(PREVIEW, 'preview not running'); start(c); await wait(); for(let i = 0; i < 50 && !act(); i++) await sleep(10); ck(B() === 1 && act(), `after preview: banner ${B()} active ${act()}`); esc(); ck(B() === 0 && !act(), 'esc after race ' + B()); });
  await T('turn end', async () => { start(card()); h.turnDone = true; S.phase = 'enemy'; refreshUI(); ck(B() === 0 && !act(), 'turn end ' + B()); });
  await T('fight end', async () => { start(card()); S.phase = 'won'; refreshUI(); ck(B() === 0 && !act(), 'fight end ' + B()); });
  await T('card click cancels', async () => { const c = card(); start(c); onCardClick(0); ck(B() === 0 && !act(), 'card click ' + B()); });
  await T('state lost', async () => { start(card()); if(S.sgPick2) delete S.sgPick2; if(typeof SG_PICK2 !== 'undefined') SG_PICK2 = null; refreshUI(); ck(B() === 0, 'orphan after render ' + B()); });
  await T('one hero alive', async () => { heroList().forEach(x => { if(x !== h) x.dead = true; }); const c = card(); const side = sgNeeds2(h, c, {target:alive()[0].id}); ck(side === null, 'asks hype with only self alive: ' + side); });
  window.__shotOpen = () => { reset(); start(card()); };
  return {n, errs};
})()
