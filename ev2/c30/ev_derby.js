/* ===== EVENT 01.01.2027: The Scarab Derby (Wueste, pro Held, gemeinsames Rennen) =====
   Entwurf: docs/entwuerfe/events_karte_entfernen.md Abschnitt 4. Szene, Kaefer, Symbole: ev_derby_art.js. Animationen, Rennen, Klaenge: ev_derby_fx.js.
   Zustand: ev.db = {lanes, full, bets:[{h, k, gold|gem}], fed:[{h, k}], win}. Auswahl: ev.pend[h] = [{kind:'dby', dby:'gold'|'gem'|'feed', gem|card}].
   Bezahlt wird erst mit der Wahl des Kaefers; "Back" geht kostenlos einen Schritt zurueck. Der Sieger faellt ueber rng() vor dem Rennen, das Rennen zeigt ihn nur. */
(() => {
const X = window.EV0101, {alive, N, pct, fx, cut, cutOk, gold, hp, mqGems} = X;
const V = {bet:() => evL([30, 35, 40, 45]), win:() => evL([150, 175, 200, 225]), polish:() => evL([20, 25, 30, 35])}, GEM_BONUS = 3;
const NAME = {ruby:'Ruby', jade:'Jade', lapis:'Lapis', amber:'Amber'};
const running = d => d.lanes.filter(k => !d.full.includes(k)), betOn = (d, k) => d.bets.some(b => b.k === k);
const canBet = (d, k) => d.lanes.includes(k) && !d.full.includes(k), canFeed = (d, k) => canBet(d, k) && !betOn(d, k);
const noBet = d => running(d).length ? '' : 'Every scarab is too full', noFeed = d => d.lanes.some(k => canFeed(d, k)) ? '' : running(d).length ? 'Every runner has a bet on it' : 'Every scarab is too full';
const roll = d => { const L = running(d); return L[Math.floor(rng() * L.length)]; };
const fresh = () => ({lanes:Object.keys(NAME).slice(0, N() > 1 ? 4 : 3), full:[], bets:[], fed:[], win:null});

EV3_INIT.derby = ev => { ev.db = fresh(); };
EV2.derby.opts = ev => { const d = ev.db || fresh(), n = running(d).length, ch = n ? Math.round(100 / n) : 0; return [
  {id:'gold', icon:'dbBet', name:'Bet Gold', fx:`Bet ${V.bet()} gold on a scarab. If it wins, you gain ${V.win()} gold.`, off:h => noBet(d) || (h.gold < V.bet() ? 'Not enough gold' : ''), extra:() => n ? `<bdi class="evl-r">Chance to win: ${ch}%</bdi>` : ''},
  {id:'gem', icon:'dbGem', name:'Bet a Gem', fx:`Bet a gem from your bag on a scarab. If it wins, you get it back and ${GEM_BONUS} more of the same tier.`, off:h => noBet(d) || (!mqGems(h).length ? 'No gem to bet' : '')},
  {id:'feed', icon:'dbFeed', name:'Feed a Runner', fx:'Remove a card from your deck. Take damage equal to 10% of your max HP. The scarab that eats it can no longer win.', off:h => noFeed(d) || cut(h) || hp(h, .1)},
  {id:'polish', icon:'dbPolish', name:'Polish the Shells', fx:`Gain ${V.polish()} gold.`}]; };

const pend = (ev, h) => { const q = h && ev.pend && (ev.pend[h.id] || [])[0]; return q && q.dby ? q : null; };
EV3_PICK.derby = (ev, h, o) => {
  if(o.id === 'polish'){ const sn = GXS(); gold(h, V.polish()); GXE(sn, {title:'Shiny!', theme:'gold', col:'#ffb44a'}); }
  else ev.pend[h.id] = [{kind:'dby', dby:o.id}]; };
/* Animation der Option erst bei der fertigen Wahl (Auswahlfenster kurz zu) */
async function show(ev, h, q, info){ if(!fx() || !mine(h.id)) return; ev.pend[h.id] = []; try { if(S.event === ev) ev2Show(); await EVOFX.play('derby', 'do_' + q.dby, {h:h.id, v:q.dby, ...info}); } catch(x){ console.error('derby anim', x); } ev.pend[h.id] = [q]; }
EV3_ACT.derby = async (ev, a, h) => { const d = ev.db, q = h && pend(ev, h);
  if(a.op === 'citBack'){ if(q){ if(q.gem || q.card) ev.pend[h.id] = [{kind:'dby', dby:q.dby}]; else { delete ev.picks[h.id]; ev.pend[h.id] = []; } } return; }
  if(a.op !== 'dby') return a.op === 'claim' && q ? undefined : 'next';
  if(!q || h.dead) return;
  if(a.gem != null){ if(q.dby === 'gem' && mqGems(h).some(g => g.id === a.gem)) ev.pend[h.id] = [{...q, gem:a.gem}]; return; }
  if(a.card != null){ const c = h.deck.find(x => x.id === a.card); if(q.dby === 'feed' && c && cutOk(h, c)) ev.pend[h.id] = [{...q, card:a.card}]; return; }
  const k = a.k; if(!(q.dby === 'feed' ? canFeed : canBet)(d, k)) return;
  if(q.dby === 'gold'){ const n = V.bet(); if(h.gold < n) return; await show(ev, h, q, {k, gold:n}); gold(h, -n); d.bets.push({h:h.id, k, gold:n}); }
  if(q.dby === 'gem'){ const g = mqGems(h).find(x => x.id === q.gem); if(!g) return; await show(ev, h, q, {k, gem:{...g}}); h.gems = h.gems.filter(x => x !== g); d.bets.push({h:h.id, k, gem:g}); updateCounters(); updateUnit(h); }
  if(q.dby === 'feed'){ const c = h.deck.find(x => x.id === q.card); if(!c || !cutOk(h, c)) return;
    await show(ev, h, q, {k, card:{...JSON.parse(JSON.stringify(c, (i, v) => i[0] === '_' ? undefined : v))}}); const sn = GXS(); if(!evRemoveCard(h, c.id)) return;
    evHurt(h, pct(h, .1)); d.full.push(k); d.fed.push({h:h.id, k}); updateCounters(); updateUnit(h); GXE(sn, {title:`${NAME[k]} is stuffed`, theme:'gold', col:'#ffb44a', lost:'give'}); }
  ev.pend[h.id] = []; return ev2HeroCheck(ev); };
EV3_DONE.derby = async ev => { if(ev.settled) return; ev.settled = true; const d = ev.db, L = running(d);
  if(!L.length){ if(fx()) try { ev2Show(); if(window.EVDERBY_cancel) await window.EVDERBY_cancel(ev); } catch(x){ console.error('derby fx', x); } return ev2Finish(); }
  d.win = roll(d);
  if(fx()) try { ev2Show(); if(window.EVDERBY_race) await window.EVDERBY_race(ev); } catch(x){ console.error('derby fx', x); }
  const W = d.bets.filter(b => b.k === d.win).map(b => [b, S.heroes[b.h]]).filter(([, h]) => h && !h.dead);
  let still = false; try { still = matchMedia('(prefers-reduced-motion:reduce)').matches; } catch(x){}
  if(!W.length && still && d.bets.length) await gxWait(GXE(GXS(), {title:`${NAME[d.win]} wins!`, theme:'gold', col:'#ffb44a', notes:['Your scarab was too slow.']}));   // ohne Rennen den Sieger nennen
  if(W.length){ const sn = GXS(); rwSrc('scarab derby');
    for(const [b, h] of W){ if(b.gold) gold(h, V.win()); else { h.gems.push(b.gem); for(let i = 0; i < GEM_BONUS; i++) h.gems.push(evGemH(h, b.gem.tier)); } updateUnit(h); }
    updateCounters(); await gxWait(GXE(sn, {title:`${NAME[d.win]} wins!`, theme:'gold', col:'#ffb44a'})); }
  return ev2Finish(); };

/* ---------- Auswahlfenster ---------- */
{ const _ch = ev2ClaimHTML; ev2ClaimHTML = function(ev){
    const h = ev2ClaimHero(ev), q = h && pend(ev, h); if(!q) return _ch.apply(this, arguments);
    const d = ev.db, st = q.dby === 'gem' && !q.gem ? 'gem' : q.dby === 'feed' && !q.card ? 'card' : 'k';
    const T = {gem:[`${h.name}: bet a gem`, 'Click the gem you want to bet.'], card:[`${h.name}: pick the snack`, 'Click a card to feed it to a scarab. It is removed from your deck, its gems return to your bag.'],
      k:q.dby === 'feed' ? [`${h.name}: who gets the snack?`, 'The scarab that eats the card can no longer win. Nobody may have a bet on it.'] : [`${h.name}: pick a scarab`, q.dby === 'gold' ? `You bet ${V.bet()} gold. If your scarab wins, you gain ${V.win()} gold.` : `If your scarab wins, you get your gem back and ${GEM_BONUS} more of the same tier.`]}[st];
    const body = st === 'gem' ? `<div class="cit-gems"><div class="cit-grow">${sortGems(mqGems(h)).map(g => `<button class="cit-gbtn b-no" data-g="${g.id}">${gemTileHTML(g)}</button>`).join('')}</div></div>` : st === 'card' ? `<div class="cgrid cit-cgrid" data-h="${h.id}"></div>` : `<div class="dby-pick">${DERBY.pickHTML(ev, h, q.dby === 'feed' ? 'feed' : 'bet')}</div>`;
    return `<div class="evm ev2-claim cit-claim ev01-claim dby-claim dby-${st}"><div class="evm-head"><div><div class="evx-kicker">${EV2.derby.name}</div><h2>${T[0]}</h2></div><button class="evx-btn b-sec" id="citBack">Back</button></div><p class="evx-note">${T[1]}</p><div class="evm-scroll">${body}</div></div>`; };
  const _bd = ev2Bind; ev2Bind = function(ev){ const r = _bd.apply(this, arguments);
    try { const h = ev2ClaimHero(ev), q = h && pend(ev, h); if(!q) return r; const R = roomScreen.querySelector('.dby-claim'); if(!R) return r;
      const send = o => { if(!busy()) dispatch({t:'ev', h:h.id, ...o}); };
      R.querySelector('#citBack').onclick = () => send({op:'citBack'});
      R.querySelectorAll('.cit-gbtn').forEach(b => b.onclick = () => send({op:'dby', gem:+b.dataset.g}));
      R.querySelectorAll('.dby-pick [data-v]').forEach(b => b.onclick = () => { if(!b.disabled) send({op:'dby', k:b.dataset.v}); });
      const grid = R.querySelector('.cit-cgrid'); if(!grid) return r; grid.innerHTML = '';
      sortCards(h.deck).forEach(card => { const ok = cutOk(h, card), w = document.createElement('div'); w.className = 'ev-card'; const el = makeCard(card); w.appendChild(el);
        if(ok){ el.classList.add('pickable'); el.onclick = () => send({op:'dby', card:card.id}); } else { el.style.opacity = .45; w.insertAdjacentHTML('beforeend', '<div class="evbtns"><span class="keys ev01-tag">Cannot be removed</span></div>'); }
        grid.appendChild(w); });
      grid.querySelectorAll('.card').forEach(x => { try { fitCardDesc(x); } catch(e){} });
    } catch(x){ console.error('derby bind', x); } return r; }; }

BIOME_EVENTS.desert.push('derby');
Object.assign(EVL_TABLE, {'derby/gold':['br'], 'derby/gem':['br'], 'derby/feed':['gbn'], 'derby/polish':['r']});
window.EVDERBY = {V, roll, running, canBet, canFeed, GEM_BONUS};
})();
