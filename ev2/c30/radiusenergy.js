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
    const dd = CARDS[c.key]; if(!dd || dd.type === 'attack' || dd.type === 'buff') return R;     // Powers wirken ueber Status, nicht ueber Sofort-Energie/Draw
    for(const up of [!!c.upgraded && !!dd.up]){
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
try { GEM_TYPES.radius.fx = t => `Hits ${t-2} more target${t>3?'s':''}: +${t-2} enem${t>3?'ies':'y'} on attacks, +${t-2} hero${t>3?'es':''} on heals, Block, buffs, Energy and draw. Not on cards that already hit all.`;
  GEM_TYPES.radius.noOnlyLabel = true;     // Kurztext enthaelt die Einschraenkung schon
  GEM_TYPES.radius.tipExtra = 'On Energy and draw cards, the extra heroes also gain the card\'s Energy and cards: Energy goes to the hero with the lowest Energy first, cards to the hero with the fewest cards in hand first.'; } catch(e){}
/* Details im Hover-Tooltip der Gem-Kachel (Shop, Beutel, Belohnung, Sockel-Auswahl) */
{ const _gt = gemTileHTML; gemTileHTML = function(g){ const h = _gt.apply(this, arguments);
    const T = g && !g.rune && GEM_TYPES[g.type];
    return T && T.tipExtra && /^<div class="gemtile/.test(h) ? h.replace('<div class="gemtile', `<div data-tip="${(gemFx(g) + ' ' + T.tipExtra).replace(/"/g, '&quot;')}" class="gemtile`) : h; }; }
/* Draw zaehlen */
let C3_DRAWLOG = null;
{ const _dc = drawCards; drawCards = function(h, n){ if(C3_DRAWLOG && h && !h.noDraw && n > 0) C3_DRAWLOG.set(h, Math.max(C3_DRAWLOG.get(h) || 0, 0) + n); return _dc.apply(this, arguments); }; }
/* Kartentext: kurzer Radius-Satz direkt hinter der letzten Energie-/Draw-Zeile (auch hinter einer bedingten); Regel steht im Gem-Tooltip */
function c3RnrgCndRanges(h){                                             // Bereiche der <span class="cnd">…</span> (verschachtelt)
  const R = [], re = /<span\b[^>]*>|<\/span>/g, st = []; let m;
  while((m = re.exec(h))){ if(m[0][1] === '/'){ const o = st.pop(); if(o && o.cnd) R.push([o.i, m.index + m[0].length]); } else st.push({i:m.index, cnd:/class="cnd"/.test(m[0])}); }
  return R;
}
{ const _cd = cardDesc; cardDesc = function(c){
    let h = _cd.apply(this, arguments);
    try { if(c && c.gems && c.gems.some(g => g.type === 'radius' && !g.rune)){
      const ch = c3RadiusChan(c, true), s = stats(c), n = s.extra || 0;
      if((ch.e || ch.d) && n > 0 && !/also gets? this/.test(h)){
        const line = `<b class="up">${n} more hero${n > 1 ? 'es' : ''} also get${n > 1 ? '' : 's'} this.</b>`;
        const GEN = /<b class="up">\d+ more heroe?s? also gets? its <span class="kwy">Block<\/span> and buffs\.<\/b>/;
        let base = null; try { base = c3RadiusWhyBase({...c, gems:[]}); } catch(e){}
        if(base || GEN.test(h)) h = h.replace(GEN, '');                  // sonst waere der Satz falsch (nur Energie/Draw wird verteilt)
        const cnd = c3RnrgCndRanges(h); let end = -1, m;
        for(const re of [/\b(?:[Gg]ains?|[Gg]ives?)\b[^.]*?Energy[^.]*\./g, /\b[Dd]raws?\b[^.]*?cards?[^.]*\./g, /\b(?:also )?draw\b[^.]*\./g]){
          while((m = re.exec(h))){ let e = m.index + m[0].length; const r = cnd.find(x => m.index >= x[0] && m.index < x[1]); if(r) e = Math.max(e, r[1]); if(e > end) end = e; } }
        if(end > 0) h = h.slice(0, end) + ' ' + line + h.slice(end);
        else h = h.replace(/<span class="tgt">/, line + '<span class="tgt">');
        /* Der Radius-Satz soll die Karte nicht in die kleine Schrift (tinydesc) druecken: Entscheidung wie ohne Radius; sonst passt fitCardDesc die Groesse nur an, wenn es wirklich eng wird */
        const hb = _cd.call(this, {...c, gems:c.gems.filter(g => g.type !== 'radius' || g.rune)}), TD = /^(\s*)<span class="tinydesc"([^>]*)>([^]*)<\/span>(\s*)$/;
        const tb = hb.match(TD), tn = h.match(TD);
        if(!tb && tn) h = tn[1] + tn[3] + tn[4];
        else if(tb && tn && tb[2] !== tn[2]) h = tn[1] + '<span class="tinydesc"' + tb[2] + '>' + tn[3] + '</span>' + tn[4]; } } } catch(e){}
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
/* 26.12.: Text endet schon mit Punkt -> eigener Satz statt „., card gains Vanish“ */
{ const _gf = gemFx; gemFx = function(){ const r = _gf.apply(this, arguments); return typeof r === 'string' ? r.replace(/\., card gains Vanish/, '. Card gains Vanish.') : r; }; }
