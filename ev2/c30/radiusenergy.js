/* ===== Radius gibt auch Energie weiter (04.12.) =====
   Karten ohne Schaden, deren einzige Wirkung Energie fuer den Spieler ist (auch bedingt), duerfen Radius bekommen.
   Wirkung: weitere Helden (Radius-Stufe) bekommen dieselbe Energie, zuerst die mit der wenigsten Energie (Gleichstand: Reihenfolge der Party,
   also in allen Clients gleich). Heroes am Energiegrenzwert MAX_SAVED_ENERGY werden uebersprungen, sonst waere es verschenkt.
   Karten zaehlen die Energie ueber die tatsaechliche Aenderung (Caster: Kosten herausgerechnet), deshalb funktionieren auch bedingte/Sonderfaelle.
   Kartenziehen (Draw) gibt Radius hier NICHT weiter (war auch vorher nicht so): C3_RADIUS_DRAW = true wuerde den Kanal einschalten (nicht implementiert). */
const C3_RADIUS_NRG_STRIP = /^(Self only|Any hero|Hero or enemy|Vanish|Banish|Retain|Once per (fight|round|turn)|Costs? \d+ Sanity|Lose \d+ HP|Spend \d+ Gold|Spend all)/i;
function c3RadiusEnergyOK(c){                                            // true = einziger Effekt ist Energie (ohne Schaden), Radius sinnvoll
  try {
    c = {...c, foil:false};                                               // Foil-Zusatz (z. B. Draw) aendert nichts an der Eignung
    const d = CARDS[c.key]; if(!d || d.type === 'attack') return false;
    for(const up of (d.up ? [!!c.upgraded, !c.upgraded] : [false])){
      const s = stats({...c, gems:[], upgraded:up});
      if(s.dmg || s.dmgMin || s.dmgMax || s.blockStrike || s.block > 0 || s.heal || s.draw || s.allyDraw || s.drawAll || s.buff || s.aoe) return false;
      const txt = c3RadiusPlain(c, up);
      if(/\bALL (heroes|allies|enemies)\b|\bdraws?\b|other heroes/i.test(txt) || !/\bEnergy\b/.test(txt)) return false;
      const rest = txt.split(/(?<=[.!])\s+/).map(x => x.trim()).filter(x => x && !/\bEnergy\b/.test(x) && !C3_RADIUS_NRG_STRIP.test(x));
      if(rest.length) return false; }
    return true;
  } catch(e){ return false; }
}
{ const _w = c3RadiusWhy; c3RadiusWhy = function(c){ const r = _w.apply(this, arguments); return r && c3RadiusEnergyOK(c) ? '' : r; }; }
{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments);
    if(r && c && g && !g.rune && g.type === 'radius' && /^(Nothing to spread|This buff only works for you|No effect on this card|Attacks, heals, Block or buffs only)$/.test(r) && c3RadiusEnergyOK(c)) return '';
    return r; }; }
try { GEM_TYPES.radius.fx = t => `Hits +${t-2} more enem${t>3?'ies':'y'} (heals, Block, buffs, Energy: +${t-2} more hero${t>3?'es':''})`; } catch(e){}
/* Kartentext */
{ const _cd = cardDesc; cardDesc = function(c){
    let h = _cd.apply(this, arguments);
    try { if(c && c.gems && c.gems.some(g => g.type === 'radius' && !g.rune) && /also gets? its <span class="kwy">Block<\/span> and buffs/.test(h) && c3RadiusEnergyOK({...c, gems:[]})){
      const s = stats(c), n = s.extra || 0;
      if(n > 0) h = h.replace(/<b class="up">\d+ more heroe?s? also gets? its <span class="kwy">Block<\/span> and buffs\.<\/b>/, `<b class="up">${n} more hero${n > 1 ? 'es' : ''} also gain${n > 1 ? '' : 's'} ${s.energy > 0 ? s.energy + ' ' : 'the '}Energy</b> (lowest Energy).`); } } catch(e){}
    return h; }; }
/* Wirkung */
{ const _pci = playCardInner; playCardInner = async function(h, i, target){
    const c = h && h.hand ? h.hand[i] : null;
    let s0 = null, ex = 0;
    try { if(c && c.gems && c.gems.some(g => g.type === 'radius' && !g.rune)){ s0 = stats(c); ex = s0.extra || 0;
      if(!(ex > 0) || s0.dmg || s0.dmgMin || s0.dmgMax || s0.blockStrike || CARDS[c.key].type === 'attack' || !c3RadiusEnergyOK({...c, gems:[]})) s0 = null; } } catch(e){ s0 = null; }
    if(!s0) return _pci.apply(this, arguments);
    const H = living().slice(), en0 = new Map(H.map(u => [u, [u.energy, u.manaTurn || 0]]));
    const r = await _pci.apply(this, arguments);
    try {
      const played = !h.hand.includes(c) || h.energy < en0.get(h)[0] || (h.manaTurn || 0) > en0.get(h)[1];
      if(!played || h.dead) return r;
      const gain = new Map();
      for(const u of H){ const [e0, m0] = en0.get(u); let g = 0;
        if(u === h) g = Math.max((h.manaTurn || 0) - m0, h.energy - (e0 - (s0.cost || 0)));
        else g = Math.max(u.energy - e0, (u.manaTurn || 0) - m0);
        if(g > 0) gain.set(u, g); }
      const n = Math.max(0, ...gain.values()); if(n <= 0) return r;
      const pick = living().filter(u => !gain.has(u) && u.spec !== 'melody' && u.energy < MAX_SAVED_ENERGY)
        .map((u, k) => [u, k]).sort((a, b) => a[0].energy - b[0].energy || a[1] - b[1]).map(x => x[0]).slice(0, ex);
      if(pick.length){ if(!PREVIEW) await sleep(120); for(const u of pick) c3Energy(u, n); }
    } catch(e){ console.error(e); }
    return r; }; }
