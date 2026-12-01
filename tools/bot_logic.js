// Bot-Logik für den Paritätstest (die Godot-Version in tests/bot.gd ist identisch aufgebaut).
// Entscheidungen hängen NUR vom Spielzustand ab, nie vom Zufall.
var BOTSTATE = {stuck: {}};
function botNum(v){ return typeof v === 'number' ? Math.round(v * 1000) / 1000 : v; }
function botSortObj(o){ const r = {}; Object.keys(o || {}).sort().forEach(k => { const v = o[k]; if(typeof v === 'number' || typeof v === 'boolean') r[k] = botNum(v); }); return r; }
function botDigest(){
  const H = heroList().map(h => [h.id, h.hp, h.block, h.energy, h.dead ? 1 : 0, h.gold, h.hand.map(c => c.key + (c.tmp ? '*' : '')).join('|'),
    h.draw.length, h.discard.length, (h.vanished || []).length, h.deck.length, h.gems.length, botSortObj(h.status), h.spec || '', h.sanity ?? 30, h.corruption || 0]);
  const E = (S.enemies || []).map(e => [e.key, e.hp, e.maxHp, e.block, e.dead ? 1 : 0, botSortObj(e.status), e.intent ? (e.intent.name || '') : '', e.intent && e.intent.dmg ? e.intent.dmg : 0]);
  return JSON.stringify({p:S.phase, r:S.room || 0, t:S.round || 0, uid, H, E, m:(S.mapOpts || []).join(',')});
}
function botStep(specIdx){
  const ph = S.phase;
  if(ph === 'formation'){                                       // Wartebank -> erster freier Platz, dann bestätigen
    const o = S.formation.slice(), bench = S.party.filter(id => !o.includes(id));
    if(bench.length){ o[o.indexOf(null)] = bench[0]; return {t:'formation', h:S.party[0], order:o}; }
    return {t:'fready', h:S.party[0]};
  }
  if(ph === 'spec'){
    for(const id of S.party){ const h = S.heroes[id]; if(!h.spec){ const L = SPECS[id]; const si = Array.isArray(specIdx) ? specIdx[S.party.indexOf(id)] : specIdx; return {t:'spec', h:id, spec:L[si % L.length].id}; } }
    return null;
  }
  if(ph === 'hero'){
    for(const h of heroList()){
      if(h.dead || h.turnDone) continue;
      let bestA = null, bestS = -1e9;
      const inc = typeof incomingFor === 'function' ? incomingFor(h) : 0;
      for(let i = 0; i < h.hand.length; i++){
        const c = h.hand[i], d = CARDS[c.key], s = stats(c);
        if(d.unplayable || s.cost > h.energy || s.depthCost > (h.status.depth || 0) || lacksSanity(h, s)) continue;
        if(BOTSTATE.stuck[c.id]) continue;
        let target = null;
        if(needsTarget(s)){ const al = alive(); if(!al.length) continue; let best = al[0]; for(const e of al) if(e.hp < best.hp) best = e; target = best.id; }
        if(BOTSTATE.smart === false) return {t:'play', h:h.id, card:c.id, target};
        let sc = 0;
        if(d.type === 'buff') sc = 100; else if(d.type === 'skill') sc = 60;
        else if(d.type === 'block') sc = h.block < inc ? 85 : 15;
        else sc = 50 + (s.dmg || 0) * (s.hits || 1) * (s.aoe ? alive().length : 1);
        if(s.cost === 0) sc += 8;
        if(sc > bestS){ bestS = sc; bestA = {t:'play', h:h.id, card:c.id, target}; }
      }
      if(bestA) return bestA;
      return {t:'end', h:h.id};
    }
    return null;
  }
  if(ph === 'post'){
    for(const id of S.party){
      const p = S.post[id]; if(!p || p.ready) continue;
      if(p.kind === 'reward' && !p.picked){ const R = ['common','uncommon','rare','epic','legendary']; const cs = (p.cards || []).slice().sort((x, y) => R.indexOf(CARDS[y].rarity) - R.indexOf(CARDS[x].rarity)); return {t:'pick', h:id, key:cs[0] || null}; }
      { const h = S.heroes[id]; for(const g of h.gems){ const cs = h.deck.filter(c => !canSocket(c, g)).sort((x, y) => slotsOf(CARDS[y.key].rarity) - slotsOf(CARDS[x.key].rarity)); if(cs.length) return {t:'socket', h:id, card:cs[0].id, gem:g.id}; } }
      if(p.kind === 'camp' && !p.restDone && !p.campDone) return {t:'rest', h:id};
      if(p.kind === 'camp' && !p.campDone) return {t:'campdone', h:id};
      return {t:'ready', h:id};
    }
    return null;
  }
  if(ph === 'biome') return {t:'biomego', h:S.party[0]};
  if(ph === 'map'){
    const low = living().some(h => h.hp < h.maxHp * 0.5) || heroList().some(h => h.dead);
    const pref = low ? ['camp','normal','shop','event','elite','boss'] : ['normal','event','shop','camp','elite','boss'];
    return {t:'room', type:pref.find(k => S.mapOpts.includes(k)) || S.mapOpts[0]};
  }
  if(ph === 'event') return {t:'ev', op:'leave'};
  return null;
}
function botApply(a){
  if(a.t === 'play'){
    const h = S.heroes[a.h]; const before = h.energy + ':' + h.hand.length;
    BOTSTATE.last = {id:a.card, h:a.h, before};
  } else BOTSTATE.last = null;
  dispatch(a);
}
// nach der Aktion prüfen, ob eine Karte nicht spielbar war (dann nicht nochmal versuchen)
const _botDigest = botDigest;
botDigest = function(){
  const L = BOTSTATE.last;
  if(L){ const h = S.heroes[L.h]; if(h && h.energy + ':' + h.hand.length === L.before && h.hand.some(c => c.id === L.id)) BOTSTATE.stuck[L.id] = true; BOTSTATE.last = null; }
  return _botDigest();
};
