(() => {
  const D = window.__dp = {recs:[], turns:0, cur:null, run:null};
  let ls = 7; const r = () => { ls = (ls * 1103515245 + 12345) & 0x7fffffff; return ls / 0x7fffffff; };
  const INJ = window.__dpInj !== false;
  const readBox = h => {
    const box = h.el && h.el.querySelector('.hudstack > .incoming:not(.dmgprev)');
    if(!box) return {nobox:1};
    const bs = [...box.querySelectorAll('b')].map(b => +b.textContent);
    const cls = box.className; let through = 0;
    if(/safe/.test(cls)) through = 0; else if(box.querySelector('.ir b')) through = +box.querySelector('.ir b').textContent; else through = bs[0] || 0;
    return {cls:cls.replace('incoming', '').trim(), through, skull:!!box.querySelector('.dpk'), tip:box.dataset.tip || ''};
  };
  const stOf = h => { const o = {}; for(const k of ['guard', 'invis', 'vulnerable', 'taunt', 'poison', 'burn', 'intangible', 'bulwark', 'weak', 'bleed', 'regen', 'cover', 'thorns']) if(h.status[k]) o[k] = h.status[k]; return o; };
  const pv = () => { try { updateIncoming(); } catch(e){ console.error('pv', e); } };
  const _uu = updateUnit; updateUnit = function(u){ try { if(D.cur && u && u.hero){ const x = D.cur.H[u.id]; if(x){ x.minHp = Math.min(x.minHp, u.hp); if(u.dead) x.died = 1; } } } catch(e){} return _uu.apply(this, arguments); };
  const _lh = loseHP; loseHP = function(t, a, cls){ const hb = t && t.hp; const r = _lh.apply(this, arguments); try { if(D.cur && t && t.hero) D.cur.ev.push([t.id, 'L', a, cls || '', hb, t.hp, D.stage, (S.actor && (S.actor.name || S.actor.id)) || '']); } catch(e){} return r; };
  const _dd = dealDamage; dealDamage = function(t, a){ const hb = t && t.hp, bb = t && t.block; const r = _dd.apply(this, arguments); try { if(D.cur && t && t.hero) D.cur.ev.push([t.id, 'D', a, bb, hb, t.hp, D.stage, (S.actor && (S.actor.name || S.actor.id)) || '', r]); } catch(e){} return r; };
  const _hl = heal; heal = function(t, a){ const hb = t && t.hp; const r = _hl.apply(this, arguments); try { if(D.cur && t && t.hero && t.hp !== hb){ const st = (new Error().stack || '').split('\n').slice(2, 7).map(s => (s.match(/at (\S+)/) || [])[1]).join('<'); D.cur.ev.push([t.id, 'H', a, '', hb, t.hp, D.stage, (S.actor && (S.actor.name || S.actor.id)) || '', st]); } } catch(e){} return r; };
  const _et = enemyTurn; enemyTurn = async function(){
    if(PREVIEW || S.phase !== 'hero' || D.cur || D.off) return _et.apply(this, arguments);
    ls = (S.round * 977 + S.room * 31 + (D.run ? D.run.seed : 0) * 13) | 0 || 7;
    const H = heroList().filter(h => !h.dead);
    if(INJ){
      for(const h of H){
        if(r() < .3) h.status.guard = (h.status.guard || 0) + 1 + Math.floor(r() * 4);
        if(r() < .3) h.block = (h.block || 0) + Math.floor(r() * 14);
        if(r() < .2) h.status.invis = 1 + Math.floor(r() * 2);
        if(r() < .12) h.status.vulnerable = 1 + Math.floor(r() * 2);
        if(r() < .12) h.status.poison = 1 + Math.floor(r() * 5);
        if(r() < .05) h.status.intangible = 1;
      }
      if(r() < .15){ const t = H[Math.floor(r() * H.length)]; if(t) t.status.taunt = 1 + Math.floor(r() * 2); }
      pv();
      for(const h of H) if(r() < .7){ const b = readBox(h); if(b.nobox) continue; const tgt = b.through + Math.floor(r() * 7) - 3; h.hp = Math.max(1, Math.min(h.maxHp, tgt)); }
    }
    pv();
    const rec = {run:D.run, round:S.round, H:{}, E:alive().map(e => ({n:e.name, k:e.elk || e.key, hp:e.hp, burn:e.status.burn || 0, it:e.intent ? {n:e.intent.name, atk:e.intent.atk, dmg:e.intent.dmg, hits:e.intent.hits, elx:e.intent.elx} : null, fr:!!e.frozen, st:!!e.mindStun}))};
    for(const h of H){ const b = readBox(h); rec.H[h.id] = {spec:h.spec, hp0:h.hp, mx:h.maxHp, blk:h.block || 0, st:stOf(h), ...b, hits:(h._incHits || []).slice(), vent:h._incVent || 0, minHp:h.hp, died:0}; }
    rec.ev = []; D.stage = 'enemy'; D.cur = rec; D.turns++;
    const hl0 = (S.hist || S.log || []).length;
    let res;
    try { res = await _et.apply(this, arguments); }
    finally {
      for(const h of H){ const x = rec.H[h.id]; x.hpEnd = h.hp; x.deadEnd = !!h.dead; if(h.dead) x.died = 1; x.minHp = Math.min(x.minHp, h.hp); x.stEnd = stOf(h); }
      rec.phaseEnd = S.phase; D.cur = null; D.recs.push(rec);
    }
    return res;
  };
  const _sr = startRound; startRound = async function(){
    if(D.cur) for(const h of heroList()){ const x = D.cur.H[h.id]; if(x && x.hpMid == null){ x.hpMid = h.hp; x.deadMid = !!h.dead; x.minMid = x.minHp; x.stMid = stOf(h); } D.stage = 'start'; }
    return _sr.apply(this, arguments);
  };
})();
