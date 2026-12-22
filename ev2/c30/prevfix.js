/* ===== 18.12.: Eigene Schadensvorschau (Incoming-Box) vollstaendiger (Bericht /tmp/dmgprev) =====
   Hex in der Hand (3 Schaden je Hex am Zugende, frisst vorher Block), Poison geht nicht gegen Block,
   Burn/Bleed/Lacerating am Rundenstart zaehlen fuer den Totenkopf mit. */
function incHexDmg(h){ try { const n = (h.hand || []).filter(c => c && c.key === 'hex').length; if(!n) return 0; const st = h.status || {};
  let v = 3; if(st.vulnerable) v = Math.round(v * VULN_MULT); if(st.bulwark) v = Math.round(v * (1 - st.bulwark / 100)); if(st.intangible) v = Math.min(v, 1); return n * Math.max(0, v); } catch(e){ return 0; } }
function incDotDmg(h){ try { const st = h.status || {}, it1 = v => st.intangible ? Math.min(v, 1) : v; let lac = 0, sear = 0;   /* Searing: Burn kommt im Gegnerzug dazu */
  try { if(typeof nmOn === 'function' && nmOn()) for(const e of alive()){ if(typeof nmHas !== 'function') break; if(nmHas(e, 'lacerating')) lac += (e.nmV && e.nmV.lacerating) || 0; if(nmHas(e, 'searing')) sear += (e.nmV && e.nmV.searing) || 0; } } catch(x){}
  return it1((st.burn || 0) + sear) + it1(krDrIn(h, (st.bleed || 0) + lac)); } catch(e){ return 0; } }
{ const _ui = updateIncoming; updateIncoming = function(){
  const r = _ui.apply(this, arguments);
  try { if(PREVIEW) return r;
    for(const h of heroList()){ if(h.dead) continue;
      const box = h.el && h.el.querySelector('.hudstack > .incoming:not(.dmgprev)'); if(!box) continue;
      const st = h.status || {}, pois = st.intangible ? Math.min(1, st.poison || 0) : (st.poison || 0), hex = incHexDmg(h), dot = incDotDmg(h);
      if(!hex && !pois && !dot) continue;
      const n0 = incomingFor(h), kind0 = (box.className.match(/\b(safe|broken|hit)\b/) || [])[1], B = box.querySelectorAll('b');
      const heart = (h.block || 0) + living().reduce((a, u) => a + (u.status.heartForest ? pbAdd(u, 'heartForest', u.status.heartForest) : 0), 0);
      const avail = kind0 === 'broken' ? +(B[0] && B[0].textContent || 0) : kind0 === 'safe' ? Math.max(heart, n0) : kind0 === 'hit' ? 0 : heart;
      const skull0 = !!box.querySelector('.dpk');
      const hits = Math.max(0, n0 - pois) + hex, n = hits + pois;
      if(!n){ if(dot >= h.hp && h.hp > 0){ box.className = 'incoming hit'; box.innerHTML = `<i class="dpk">${INC_ICON.skull}</i>`; box.dataset.tip = `No attack incoming, but ${dot} damage from Burn/Bleed at the start of your next turn would kill the hero!`; } continue; }
      const absorbed = Math.min(avail, hits), through = hits - absorbed + pois, kill = skull0 || (through + dot >= h.hp && h.hp > 0);
      const kind = avail <= 0 ? 'hit' : through > 0 ? 'broken' : 'safe', sk = kill ? `<i class="dpk">${INC_ICON.skull}</i>` : '';
      box.className = 'incoming ' + kind;
      box.innerHTML = kind === 'broken' ? `<span class="ib">${INC_ICON.broken}<b>${absorbed}</b></span><span class="ir">${INC_ICON.hit}<b>${through}</b>${sk}</span>` : INC_ICON[kind] + `<b>${n}</b>` + sk;
      const extra = [hex ? `${hex} from Hex at the end of your turn` : '', pois ? `${pois} Poison ignores Block` : ''].filter(Boolean).join(', ');
      box.dataset.tip = (kind === 'safe' ? `Incoming this round: ${n} damage – fully blocked by your Block.`
        : kind === 'broken' ? `Incoming this round: ${n} damage – your Block absorbs ${absorbed}, ${through} damage hits your HP.`
        : `Incoming this round: ${n} damage – you have no Block.`) + (extra ? ` (${extra}.)` : '')
        + (dot ? ` Then ${dot} Burn/Bleed at the start of your next turn.` : '') + (kill ? ' This would kill the hero!' : ''); } } catch(x){}
  return r; }; }
/* 19.12.: Counter Punch zaehlt fuer den Boss-HP-Lock als eine Aktion (wie eine Karte): Schild erst nach dem ganzen Schlag, restliche Treffer machen Schaden */
{ const _kp = knockoutPunch; knockoutPunch = async function(){
    const outer = !C3_ACT; if(outer) C3_ACT = ++C3_ACTN; const id = C3_ACT;
    try { return await _kp.apply(this, arguments); } finally { if(outer){ C3_ACT = 0; c3ActEnd(id); } } }; }
