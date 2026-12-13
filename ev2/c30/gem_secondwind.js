/* ===== Second Wind-Edelstein (09.12., alle Karten, ab Uncommon) =====
   Liegt der Held beim Ausspielen unter 50 % HP (genau 50 % zaehlt nicht): heile 3 HP (Rare 4, Epic 5, Legendary 7, Prismatic 9), einmal pro Zug (h.gmSwTurn).
   Mehrere Second-Wind-Steine auf einer Karte addieren ihre Heilung (derselbe eine Treffer pro Zug).
   Celestial-Wrath (Regel 10a): aus der bedingten Heilung wird bedingter Schaden am gegnerischen Ziel (Bedingung: Ziel unter 50 % HP), Wert wie Wrath-Heilung (celWrathMul).
   Karten ohne Einzelziel machen im Wrath nichts (keine Bedingung pruefbar).
   Prismatic-Deckeffekt: faellt ein Held der Gruppe zum ersten Mal im Kampf unter 30 % HP, erhaelt er 8 Block (pro Kopie in der Gruppe, max. 3). Flag h.gmLow. */
const gmSwV = t => ({2:3, 3:4, 4:5, 5:7, 6:9})[t] || 3;
GEM_TYPES.secondwindgem = {name:'Second Wind', minTier:2, noFleet:true, prism:true, color:gmCol('secondwindgem', '#ff7a8c'), adj:'Resurgent',
  fx:t => `If you are below 50% HP when you play the card, heal ${gmSwV(t)} HP, once per turn`};
if(!GEM_ORDER.includes('secondwindgem')) GEM_ORDER.push('secondwindgem');
try { PUNCH_DEAD_GEMS.secondwindgem = 'Never played: Second Wind does nothing'; } catch(e){}
gm3Pd('secondwindgem', 'Second Wind', n => `The first time each hero of your party drops below 30% HP in a fight, they gain ${8 * n} Block`);
gmPdIc('secondwindgem');

const gmWrath = h => { try { return typeof celWrathOn === 'function' && celWrathOn(h); } catch(e){ return false; } };
{ const _pc = playCardInner; playCardInner = async function(h, i, target){
    const c = h && h.hand ? h.hand[i] : null, sw = c ? gm3Gems(c, 'secondwindgem') : [];
    if(sw.length && !h.dead && !h.gmSwTurn){
      const v = sw.reduce((t, g) => t + gmSwV(g.tier), 0);
      if(gmWrath(h)){
        const e = target && !target.hero && !target.dead ? target : null;
        if(e && e.hp < e.maxHp / 2){
          if(!PREVIEW) h.gmSwTurn = 1;
          const pa = S.actor; S.actor = h; dealDamage(e, celWrathMul(h, v)); S.actor = pa;
          if(e.hp <= 0 && !e.dead) try { killEnemy(e); } catch(x){}
        }
      } else if(h.hp < h.maxHp / 2){
        if(!PREVIEW) h.gmSwTurn = 1;
        const pa = S.actor; S.actor = h; heal(h, v); S.actor = pa;
      }
    }
    return _pc.apply(this, arguments); }; }
{ const _ks = krTurnStart; krTurnStart = function(h){ const r = _ks.apply(this, arguments); try { if(h && !PREVIEW) h.gmSwTurn = 0; } catch(e){} return r; }; }

/* Deckeffekt: erster Fall unter 30 % HP */
const gmLowCheck = t => { try {
    if(!t || !t.hero || t.dead || PREVIEW || t.gmLow || !(t.hp > 0) || !inCombat()) return;
    if(t.hp < t.maxHp * .3){ t.gmLow = true; const n = gmPartyDeck('secondwindgem'); if(n){ gainBlock(t, 8 * n); updateUnit(t); } }
  } catch(e){ console.error(e); } };
{ const _dd = dealDamage; dealDamage = function(t, amount){ const r = _dd.apply(this, arguments); gmLowCheck(t); return r; }; }
{ const _lh = loseHP; loseHP = function(t){ const r = _lh.apply(this, arguments); gmLowCheck(t); return r; }; }
{ const _fs = krFightStart; krFightStart = function(h){ const r = _fs.apply(this, arguments); try { if(h){ h.gmLow = h.hp < h.maxHp * .3; h.gmSwTurn = 0; } } catch(e){} return r; }; }
{ const _ss = stateStr; stateStr = function(){ let t = _ss.apply(this, arguments); try { for(const h of heroList()) t += `|sw${h.id}:${h.gmSwTurn || 0}:${h.gmLow ? 1 : 0}`; } catch(e){} return t; }; }

{ const _dp = m2DescPost; m2DescPost = function(c, s, d, L){
    _dp.apply(this, arguments);
    const sw = gm3Gems(c, 'secondwindgem'); if(!sw.length) return;
    const v = sw.reduce((t, g) => t + gmSwV(g.tier), 0), h = gm3Hero(c), x = typeof CND_CTX !== 'undefined' ? CND_CTX : null;
    if(h && gmWrath(h)){
      const on = !!(x && x.live && !h.gmSwTurn && alive().some(e => e.hp < e.maxHp / 2));
      L.push(cnd(on, `Second Wind: <b class="up">${celWrathMul(h, v)}</b> damage if the target is below 50% HP, once per turn.`));
    } else {
      const on = !!(x && x.live && h && !h.gmSwTurn && h.hp < h.maxHp / 2);
      L.push(cnd(on, `Second Wind: heal <b class="up">${v}</b> if below 50% HP, once per turn.`));
    }
  }; }
GLOSS_STATUS.push(['pdSecondWindIcon', 'Second Wind', 'Heals when you play the card while below 50% HP (exactly 50% does not count), once per turn per hero. For the Celestial Mage in Wrath it deals damage to a target below 50% HP instead.']);
try { KW_SCAN = null; } catch(e){}
