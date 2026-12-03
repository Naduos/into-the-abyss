// Balance-Bot (für tools/sim.js): spielt mit einfachen Heuristiken (Buffs/Skills zuerst, Block bei drohendem Schaden, beste Karte nach Seltenheit, Edelsteine einsetzen).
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
  if(ph === 'deeper') return {t:'deeper', h:S.party[0], go:true};      // nach dem Biom-Boss: weiter
  if(ph === 'spec'){
    for(const id of S.party){ const h = S.heroes[id]; if(!h.spec){ const L = SPECS[id]; const si = Array.isArray(specIdx) ? specIdx[S.party.indexOf(id)] : specIdx; return {t:'spec', h:id, spec:L[si % L.length].id}; } }
    return null;
  }
  if(ph === 'hero'){
    for(const h of heroList()){
      if(h.dead || h.turnDone) continue;
      if(h.sgEnc && typeof sgS === 'function'){ if(sgS(h).cheer >= h.sgEnc.cost && alive().length && (h.sgEnc.cost <= 3 || sgS(h).cheer >= 12)) return {t:'sgencore', h:h.id}; return {t:'sgencno', h:h.id}; }
      if(h.spec === 'melody' && typeof sgMelCanPick === 'function' && sgMelCanPick(h)){ const act = h.sgMel || [], L = living(); const m = (L.some(u => u.hp < u.maxHp * .6) && !act.includes('lament')) ? 'lament' : L.some(u => HERO_DEBUFF_KEYS.some(k => u.status[k])) && !act.includes('melancholy') ? 'melancholy' : !act.includes('drive') ? 'drive' : SG_MELS.find(x => !act.includes(x)); if(m) return {t:'sgmel', h:h.id, m}; }
      if(h.spec === 'melody' && heroList().some(x => x !== h && !x.dead && !x.turnDone && x.spec !== 'melody')) continue;   // Melody spielt zuletzt (Cheer kommt von den anderen)
      let bestA = null, bestS = -1e9;
      const inc = typeof incomingFor === 'function' ? incomingFor(h) : 0;
      for(let i = 0; i < h.hand.length; i++){
        const c = h.hand[i], d = CARDS[c.key], s = stats(c);
        if(d.unplayable || s.cost > h.energy || s.depthCost > (h.status.depth || 0) || lacksSanity(h, s) || (typeof noServant === "function" && noServant(h, s)) || (typeof axBlocked === "function" && axBlocked(h, s))) continue;
        if(BOTSTATE.stuck[c.id]) continue;
        let target = null, opt, target2;
        if(needsTarget(s)){ const al = alive(); if(!al.length) continue; let best = al[0]; for(const e of al) if(e.hp < best.hp) best = e; target = best.id; }
        if(typeof sgBothCard === 'function' && CARDS[c.key].char === 'singer'){        // Singer: Ziele für Helden-/Choose-Karten, Melodie-Wahl
          const x = s.ax || {}, L = living(), low = L.slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0], strong = L.filter(u => u !== h).sort((a, b) => b.maxHp - a.maxHp)[0] || h;
          if(s.style === 'melody'){ const act = h.sgMel || []; opt = (L.some(u => u.hp < u.maxHp * .6) && !act.includes('lament')) ? 'lament' : !act.includes('drive') ? 'drive' : SG_MELS.find(m => !act.includes(m)); if(heroTargetable(d)) target = strong.id; }
          else if(d.choose){ const g = sgS(h); const diss = g.boo <= g.cheer; target = diss && alive().length ? alive()[0].id : strong.id; }
          else if(x.sgHeal || x.sgSonata || x.sgCleanse) target = low.id;
          else if(heroTargetable(d)) target = (x.sgSpotMove ? strong : x.sgDuett || x.sgRising ? strong : x.sgPower || x.sgPowerOther || x.sgCresc || x.sgEnergy || x.sgChange || x.sgDrawNext ? strong : low).id;
          if(x.sgMeet && sgS(h).cheer < 5) continue;
          if((x.sgMicDrop && sgS(h).boo < 4) || (x.sgCrowdSurf && sgS(h).cheer < 3) || (x.sgGrand && sgS(h).cheer < 10)) continue;
        }
        let calmSc = null;                                                              // Celestial: Quiet Vespers / Atonement (Wrath verlassen + Zähler zurücksetzen)
        if(h.spec === 'celestial' && h.m2 && (c.key === 'quietvespers' || c.key === 'atonement')){
          const M = h.m2, L = living(), low = L.slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
          if(c.key === 'quietvespers'){ if(!((M.wrath && L.some(u => u.hp < u.maxHp * .6)) || ((M.haloHeals || 0) === (M.haloThr || 3) - 1 && h.hand.some(q => q !== c && CARDS[q.key].heal)))) continue; target = low.id; calmSc = 70; }
          else { const eff = L.reduce((a, u) => a + Math.min(u.maxHp - u.hp, (s.ax.atone || 0) * (M.heals || 0)), 0); if(eff < 15 && !(M.wrath && eff > 0 && h.hand.length <= 1)) continue; calmSc = 75; }
        }
        if(BOTSTATE.smart === false) return {t:'play', h:h.id, card:c.id, target, opt};
        let sc = 0;
        if(d.type === 'buff') sc = 100; else if(d.type === 'skill') sc = 60;
        else if(d.type === 'block') sc = h.block < inc ? 85 : 15;
        else sc = 50 + (s.dmg || 0) * (s.hits || 1) * (s.aoe ? alive().length : 1);
        if(s.ax && s.ax.c3 === 'cull'){                                                 // Nightblade: Cull-Karten nur spielen, wenn die Schwelle nach dem Grundtreffer erreicht wird
          const x = s.ax, al = alive(), thr = x.c3n / 100, below = e => e && !e.dead && e.hp - s.dmg < thr * e.maxHp;
          if(x.c3k === 1){ const ok = al.filter(below).sort((a, b) => (a.boss ? 1 : 0) - (b.boss ? 1 : 0) || a.hp - b.hp)[0]; if(ok){ target = ok.id; sc = 130; } else sc = 35; }
          else if(x.c3k === 2){ const last = al[al.length - 1], n = al.filter(e => e !== last && below(e)).length; if(!below(last)) continue; sc = 100 + 15 * Math.min(2, n); }
          else { const nb = al.filter(e => !e.boss && below(e)).length, bb = al.some(e => e.boss && below(e)); if(!(nb >= 2 || bb || (nb >= 1 && inc >= h.hp))) continue; sc = 120 + 15 * nb; }
        }
        if(s.cost === 0) sc += 8;
        if(h.spec === 'stormweaver' && s.ax && s.ax.c3 === 'sw'){                       // Stormweaver: Sparks im selben Zug verwerten, Zaehler-Karten vor den Sparks, Wolke aufbauen
          const x = s.ax, cl = h.status.swCloud || 0, sp = h.hand.filter(q => q.key === 'sparkarrow').length;
          if((x.swSC || x.swHQ) && sp > 0) sc = 120;
          if(x.swAF) { if(sp < 2) continue; sc = 110; }
          if(x.swSky && cl < 10) continue;
          if(x.swCall && cl < 8) continue;
          if(x.swSF && cl < 12) continue;
          if(x.swCS && cl < 6) continue;
          if(x.swSiphon && cl < x.swSiphon) continue;
          if(x.swCF && cl < 4) sc = Math.min(sc, 30);
        }
        if(c.key === 'sgchangemel' || c.key === 'sgcue') sc = 200;
        if(calmSc != null) sc = calmSc;
        if(sc > bestS){ bestS = sc; bestA = {t:'play', h:h.id, card:c.id, target, opt}; }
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
  if(ph === 'event') return botEvent();
  return null;
}
// Events: klickt sich wie ein Spieler durch die sichtbaren Knöpfe (alle Event-Typen, auch EV2 mit Abstimmung/Würfeln/Auswahl).
// Jeder Knopf höchstens 2×, Auswahl über einen festen Zähler (deterministisch), nach 40 Klicks wird das Event verlassen.
function botEvent(){
  const ev = S.event; if(BOTSTATE.ev !== ev){ BOTSTATE.ev = ev; BOTSTATE.evN = 0; BOTSTATE.evSeen = {}; }
  BOTSTATE.evN++; if(BOTSTATE.evN > 120) return null;                       // hängt fest → Lauf als "stuck" melden
  try { showEvent(); } catch(e){}
  const rs = typeof roomScreen !== 'undefined' ? roomScreen : document.body;
  const key = b => (b.id || '') + '|' + (b.textContent || '').trim().slice(0, 40) + '|' + JSON.stringify(Object.assign({}, b.dataset));
  const vis = b => !b.disabled && !b.closest('[disabled],.hidden') && b.getAttribute('aria-disabled') !== 'true';
  if(BOTSTATE.evN <= 40){
    const L = [...rs.querySelectorAll('button,[data-v],[data-i],[data-a],[data-g],.card')].filter(b => vis(b) && b.id !== 'evLeave' && !/^(leave|close|back|skip|menu|stats|inventory)/i.test((b.textContent || '').trim()) && (BOTSTATE.evSeen[key(b)] || 0) < 2);
    if(L.length){ const b = L[(BOTSTATE.evN * 7 + (S.room || 0)) % L.length]; BOTSTATE.evSeen[key(b)] = (BOTSTATE.evSeen[key(b)] || 0) + 1; BOTSTATE.evEl = b; return {t:'evclick', k:key(b)}; }
  }
  const lv = rs.querySelector('#evLeave'); if(lv && vis(lv)){ BOTSTATE.evEl = lv; return {t:'evclick', k:'leave'}; }
  return {t:'ev', op:'leave', h:S.party[BOTSTATE.evN % S.party.length]};
}
function botApply(a){
  if(a.t === 'evclick'){ BOTSTATE.last = null; const b = BOTSTATE.evEl; BOTSTATE.evEl = null; if(b && b.isConnected) b.click(); return; }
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
