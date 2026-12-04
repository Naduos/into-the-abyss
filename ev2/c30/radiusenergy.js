/* ===== Radius gibt Energie UND Karten (Draw) weiter (04.12.) =====
   Karten ohne Schaden, bei denen Energie oder Draw ein Kanal ist (auch bedingt, auch neben Zusatzeffekten), duerfen Radius bekommen.
   Ausnahme: der Kanal betrifft schon ALL heroes. Wirkung: so viele weitere Helden wie die Radius-Stufe bekommen dieselbe Energie bzw. ziehen
   dieselbe Kartenzahl; Energie: zuerst wer am wenigsten Energie hat, Draw: zuerst wer die wenigsten Handkarten hat (Gleichstand: Party-Reihenfolge,
   in allen Clients gleich). Helden mit Energie MAX_SAVED_ENERGY bzw. voller Hand (MAX_HAND) werden uebersprungen. Wer den Kanal schon bekam, zaehlt nicht.
   Gemessen wird die tatsaechliche Wirkung (Energie-Aenderung, Caster ohne Kosten; drawCards-Aufrufe), deshalb gehen auch bedingte Faelle.
   Zusatzeffekte (Poison, Gold, Kosten ...) bleiben beim Spieler. Draw/Energie "naechste Runde" und aus Gems/Passiven wird nicht weitergegeben. */
const C3_RNRG_SKIP = /\bnext (turn|round)\b|other heroes|draw pile/i;
function c3RadiusChan(c, keepFoil){                                      // {e, d}: Energie-/Draw-Kanal (ohne ALL-Saetze)
  const R = {e:false, d:false};
  try {
    c = {...c, gems:[]}; if(!keepFoil) c.foil = false;
    const dd = CARDS[c.key]; if(!dd || dd.type === 'attack') return R;
    for(const up of (dd.up ? [!!c.upgraded, !c.upgraded] : [false])){
      const s = stats({...c, upgraded:up});
      if(s.dmg || s.dmgMin || s.dmgMax || s.blockStrike) return {e:false, d:false};
      const sen = c3RadiusPlain(c, up).split(/(?<=[.!])\s+/).map(x => x.trim()).filter(x => x && !/\bALL (heroes|allies)\b/.test(x) && !C3_RNRG_SKIP.test(x));
      if(sen.some(x => /\b(gains?|give|\+\s*\d+)\b[^.]*\bEnergy\b/i.test(x))) R.e = true;
      if(sen.some(x => /\bdraws? +(\d+|a|an)\b/i.test(x))) R.d = true; }
  } catch(e){}
  return R;
}
const c3RadiusEnergyOK = c => { const r = c3RadiusChan(c, false); return r.e || r.d; };
const c3RadiusWhyBase = c3RadiusWhy;
c3RadiusWhy = function(c){ const r = c3RadiusWhyBase.apply(this, arguments); return r && c3RadiusEnergyOK(c) ? '' : r; };
{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments);
    if(r && c && g && !g.rune && g.type === 'radius' && /^(Nothing to spread|This buff only works for you|No effect on this card|Attacks, heals, Block or buffs only|Class-specific buff|Already .*)$/.test(r) && c3RadiusEnergyOK(c)) return '';
    return r; }; }
try { GEM_TYPES.radius.fx = t => `Hits +${t-2} more enem${t>3?'ies':'y'} (heals, Block, buffs, Energy, draws: +${t-2} more hero${t>3?'es':''}; Energy to the lowest Energy, cards to the fewest cards in hand)`; } catch(e){}
/* Draw zaehlen */
let C3_DRAWLOG = null;
{ const _dc = drawCards; drawCards = function(h, n){ if(C3_DRAWLOG && h && !h.noDraw && n > 0) C3_DRAWLOG.set(h, Math.max(C3_DRAWLOG.get(h) || 0, 0) + n); return _dc.apply(this, arguments); }; }
/* Kartentext: Radius-Satz nach der Energie-/Draw-Zeile */
{ const _cd = cardDesc; cardDesc = function(c){
    let h = _cd.apply(this, arguments);
    try { if(c && c.gems && c.gems.some(g => g.type === 'radius' && !g.rune)){
      const ch = c3RadiusChan(c, true), s = stats(c), n = s.extra || 0;
      if((ch.e || ch.d) && n > 0 && !/<b class="up">[^<]*also (gain|draw)/.test(h)){
        const plain = c3RadiusPlain(c, !!c.upgraded);
        const eu = /\bGain \d+ Energy\b/i.test(plain) && s.energy > 0, du = /\bDraw \d+ cards?\b/.test(plain) && s.draw > 0;
        const P = [];
        if(ch.e) P.push(`gain${n > 1 ? '' : 's'} ${eu ? s.energy + ' ' : 'the '}Energy`);
        if(ch.d) P.push(`draw${n > 1 ? '' : 's'} ${du ? s.draw + ' card' + (s.draw > 1 ? 's' : '') : 'the cards'}`);
        const line = `<b class="up">${n} more hero${n > 1 ? 'es' : ''} also ${P.join(' and ')}.</b>`;
        const GEN = /<b class="up">\d+ more heroe?s? also gets? its <span class="kwy">Block<\/span> and buffs\.<\/b>/;
        let base = null; try { base = c3RadiusWhyBase({...c, gems:[]}); } catch(e){}
        if(base) h = h.replace(GEN, '');                                  // sonst waere der Satz falsch (nur Energie/Draw wird verteilt)
        else if(GEN.test(h)) h = h.replace(GEN, '');
        const A = /(Gain <b>\d+<\/b> Energy\.|Draw <b>\d+<\/b> cards?\.)(?![^]*(Gain <b>\d+<\/b> Energy\.|Draw <b>\d+<\/b> cards?\.))/;
        if(A.test(h)) h = h.replace(A, m => m + ' ' + line);
        else { const k = h.search(/<span class="cnd">[^]*?(Energy|draw)[^]*?<\/span>/i);
          if(k >= 0){ const m = h.slice(k).match(/<span class="cnd">[^]*?(Energy|draw)[^]*?<\/span>/i); h = h.slice(0, k + m[0].length) + ' ' + line + h.slice(k + m[0].length); }
          else h = h.replace(/<span class="tgt">/, line + '<span class="tgt">'); } } } } catch(e){}
    return h.replace(/<br>\s*(<b class="up">)/, '$1'); }; }
/* Wirkung */
{ const _pci = playCardInner; playCardInner = async function(h, i, target){
    const c = h && h.hand ? h.hand[i] : null;
    let s0 = null, ex = 0, ch = null;
    try { if(c && c.gems && c.gems.some(g => g.type === 'radius' && !g.rune)){ s0 = stats(c); ex = s0.extra || 0; ch = c3RadiusChan(c, true);
      if(!(ex > 0) || s0.dmg || s0.dmgMin || s0.dmgMax || s0.blockStrike || CARDS[c.key].type === 'attack' || !(ch.e || ch.d)) s0 = null; } } catch(e){ s0 = null; }
    if(!s0) return _pci.apply(this, arguments);
    const H = living().slice(), en0 = new Map(H.map(u => [u, [u.energy, u.manaTurn || 0]])), prevLog = C3_DRAWLOG; C3_DRAWLOG = new Map();
    let r, dlog;
    try { r = await _pci.apply(this, arguments); } finally { dlog = C3_DRAWLOG; C3_DRAWLOG = prevLog; }
    try {
      if(h.dead) return r;
      const played = !h.hand.includes(c) || h.energy < en0.get(h)[0] || (h.manaTurn || 0) > en0.get(h)[1];
      if(!played) return r;
      const order = u => living().indexOf(u);
      if(ch.e){
        const gain = new Map();
        for(const u of H){ const [e0, m0] = en0.get(u); let g = 0;
          if(u === h) g = Math.max((h.manaTurn || 0) - m0, h.energy - (e0 - (s0.cost || 0)));
          else g = Math.max(u.energy - e0, (u.manaTurn || 0) - m0);
          if(g > 0) gain.set(u, g); }
        const n = Math.max(0, ...gain.values());
        const pick = n > 0 ? living().filter(u => !gain.has(u) && u.spec !== 'melody' && u.energy < MAX_SAVED_ENERGY)
          .sort((a, b) => a.energy - b.energy || order(a) - order(b)).slice(0, ex) : [];
        if(pick.length){ if(!PREVIEW) await sleep(120); for(const u of pick) c3Energy(u, n); } }
      if(ch.d){
        const n = Math.max(0, ...dlog.values());
        const pick = n > 0 ? living().filter(u => !dlog.has(u) && !u.noDraw && u.hand.length < MAX_HAND)
          .sort((a, b) => a.hand.length - b.hand.length || order(a) - order(b)).slice(0, ex) : [];
        if(pick.length){ if(!PREVIEW) await sleep(120); for(const u of pick){ drawCards(u, n); if(!PREVIEW) updateUnit(u); } } }
    } catch(e){ console.error(e); }
    return r; }; }
