/* ===== Echo-Edelstein (09.12., NUR Skill-Karten, ab Epic) =====
   Einmal pro Kampf kommt nach dem Ausspielen eine Fading-Kopie der Karte auf die Hand (Vanish beim Ausspielen, verfaellt am Zugende).
   Epic: Kopie 1 billiger, OHNE Edelsteine. Legendary: 1 billiger, MIT Edelsteinen. Prismatic: 2 billiger, mit Edelsteinen (mindestens 0).
   Die Kopie (c.echoCopy) loest selbst kein Echo aus. Mehrere Echo-Steine auf einer Karte: hoechste Stufe zaehlt (nur eine Kopie).
   Prismatic-Deckeffekt: der erste Skill jedes Zuges kostet 1 weniger (pro Kopie, max. 3, mindestens 0). Zaehler h.gmSk (Skills in diesem Zug). */
const gmEchoRed = t => t >= 6 ? 2 : 1;
GEM_TYPES.echogem = {name:'Echo', minTier:4, noFleet:true, prism:true, color:gmCol('echogem', '#4fb8d8'), adj:'Reverberant',
  fx:t => `Skill cards only. Once per fight, a Fading copy ${t >= 5 ? 'with its gems' : 'without gems'} joins your hand after you play the card. It costs ${gmEchoRed(t)} less`};
if(!GEM_ORDER.includes('echogem')) GEM_ORDER.push('echogem');
try { PUNCH_DEAD_GEMS.echogem = 'Never played: Echo does nothing'; } catch(e){}
gm3Pd('echogem', 'Echo', n => `Your first Skill each turn costs ${n} less`);
gmPdIc('echogem');

{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments); if(r || !c || !g || g.rune || g.type !== 'echogem') return r;
    const d = cardD(c); return d && d.type === 'skill' ? '' : 'Skill cards only'; }; }

const gmEchoBest = c => gm3Gems(c, 'echogem').reduce((b, g) => !b || g.tier > b.tier ? g : b, null);
const gmInHand = c => { const h = gm3Hero(c); return h && (h.hand || []).some(x => x.id === c.id) ? h : null; };
{ const _st = stats; stats = function(c){ const s = _st.apply(this, arguments);
    try { if(c && s && !c.rune){
      if(c.echoCopy){ s.exhaust = true; if(typeof s.cost === 'number') s.cost = Math.max(0, s.cost - (c.echoRed || 1)); }
      else if(typeof s.cost === 'number' && gm3InFight()){
        const d = cardD(c);
        if(d && d.type === 'skill' && S.heroes && Object.values(S.heroes).some(x => x.status && x.status.pdechogem)){
          const h = gmInHand(c), n = h ? gm3Deck(h, 'echogem') : 0;
          if(n && !(h.gmSk > 0)) s.cost = Math.max(0, s.cost - n);
        } }
    } } catch(e){ console.error(e); }
    return s; }; }

/* Ausspielen: Zaehler und Kopie (nie in der Vorschau: newCard zaehlt uid hoch, Koop-Gleichlauf) */
{ const _pc = playCardInner; playCardInner = async function(h, i, target){
    const c = h && h.hand ? h.hand[i] : null, before = h ? (h.cardsTurn || 0) : 0;
    const best = c && !c.echoCopy ? gmEchoBest(c) : null, sk = c && cardD(c) && cardD(c).type === 'skill';
    const r = await _pc.apply(this, arguments);
    try { if(!PREVIEW && h && c && (h.cardsTurn || 0) > before){
      if(sk) h.gmSk = (h.gmSk || 0) + 1;
      if(best && !h.dead){ h.gmEcho = h.gmEcho || {};
        if(!h.gmEcho[c.id] && (h.hand || []).length < MAX_HAND){
          h.gmEcho[c.id] = 1;
          const k = {...newCard(c.key), echoCopy:true, echoRed:gmEchoRed(best.tier)};
          if(c.upgraded) k.upgraded = true; if(c.foil) k.foil = true;
          k.gems = best.tier >= 5 ? (c.gems || []).filter(g => g && !g.rune).map(g => ({...g})) : [];
          h.hand.push(k);
          try { AX.flash(h, '#5ad0f0', {b:1.2}); } catch(e){}
          if(S.active === h.id) renderHand([k.id]); else updateUnit(h);
        } }
    } } catch(e){ console.error(e); }
    return r; }; }
{ const _ks = krTurnStart; krTurnStart = function(h){ const r = _ks.apply(this, arguments); try { if(h){ h.gmSk = 0; } } catch(e){} return r; }; }
{ const _fs = krFightStart; krFightStart = function(h){ const r = _fs.apply(this, arguments); try { if(h){ h.gmEcho = {}; h.gmSk = 0; } } catch(e){} return r; }; }
/* Fading: Kopien am Zugende von der Hand (wie Dreamcopy), nicht Retain */
function gmEchoFade(h){ if(h && h.hand && h.hand.some(c => c.echoCopy)){ h.hand = h.hand.filter(c => !c.echoCopy); if(!PREVIEW) try { renderHand(); } catch(e){} } }
{ const _f = finishHeroTurn; finishHeroTurn = async function(h){ try { gmEchoFade(h); } catch(e){} return _f.apply(this, arguments); }; }
{ const _e = enemyTurn; enemyTurn = async function(){ try { if(!PREVIEW) for(const h of heroList()) gmEchoFade(h); } catch(e){} return _e.apply(this, arguments); }; }
{ const _ss = stateStr; stateStr = function(){ let t = _ss.apply(this, arguments);
    try { for(const h of heroList()) t += `|ec${h.id}:${(h.hand || []).filter(c => c.echoCopy).length}:${Object.keys(h.gmEcho || {}).length}:${h.gmSk || 0}`; } catch(e){}
    return t; }; }

/* Text */
{ const _dp = m2DescPost; m2DescPost = function(c, s, d, L){
    _dp.apply(this, arguments);
    const b = c && !c.echoCopy ? gmEchoBest(c) : null; if(!b) return;
    L.push(`Echo: a Fading copy ${b.tier >= 5 ? 'with gems ' : ''}joins your hand, costs ${gmEchoRed(b.tier)} less. Once per fight.`);
  }; }
{ const FADE = '<b class="vanishkw"><span class="kwy">Fading</span></b>', VAN = '<b class="vanishkw"><span class="kwy">Vanish</span></b>';
  const _cd = cardDesc; cardDesc = function(c){ let o = _cd.apply(this, arguments);
    try { if(c && c.echoCopy && typeof o === 'string' && !/>Fading</.test(o)){ const i = o.lastIndexOf(VAN); o = i >= 0 ? o.slice(0, i) + FADE + '<br>' + o.slice(i) : o + (o ? '<br>' : '') + FADE; } } catch(e){}
    return o; }; }
{ const _mc = makeCard; makeCard = function(c){ const el = _mc.apply(this, arguments); try { if(c && c.echoCopy && el) el.classList.add('echocopy'); } catch(e){} return el; }; }
try { const st = document.createElement('style'); st.textContent = '.card.echocopy{box-shadow:0 0 10px 2px rgba(90,208,240,.75),inset 0 0 14px rgba(90,208,240,.25)}'; document.head.appendChild(st); } catch(e){}
GLOSS_STATUS.push(['pdEchoIcon', 'Echo', 'Skill cards only. Once per fight, after you play the card, a Fading copy joins your hand. The copy costs less and has Vanish. Higher tiers also copy the card\'s gems. The copy does not trigger Echo.']);
try { KW_SCAN = null; } catch(e){}
