/* ===== Gamble-Edelstein (09.12., alle Klassen, ab Rare) =====
   Beim Ausspielen wird der Wert der Karte (Schaden, Block, Heilung) EINMAL pro Ausspielen zufaellig skaliert (alle Treffer teilen den Wurf):
   Rare 50-150 %, Epic 65-165 %, Legendary 80-180 %, Prismatic 100-200 %. Zufall = Spiel-RNG (rng(), seeded) -> koop-/ladefest.
   Karte zeigt Bereiche (cardDesc: Text mit Untergrenze und Obergrenze gerendert, abweichende Zahlen werden "lo-hi").
   Vorschau: simulatePlay bekommt in den ersten beiden Seeds die Extremwerte (Untergrenze, Obergrenze) erzwungen -> Bereich und Totenkopf exakt;
   nur wenn der Tod vom Wurf abhaengt, erscheint der Fragezeichen-Totenkopf (c3Skull 'maybe'). Heilvorschau zeigt ebenfalls den Bereich.
   Prismatic-Deckeffekt (prismdeck.js, Status pdgamblegem): Wuerfe liegen im Schnitt 10 Prozentpunkte (je Kopie) hoeher, Grenzen bleiben. */
const GAM_BAND = {3:[50, 150], 4:[65, 165], 5:[80, 180], 6:[100, 200]};
const GAM = {playId:null, f:1, disp:null, obj:null, force:null, manual:null, pv:{tok:-1, seeds:[]}};
GEM_TYPES.gamblegem = {name:'Gamble', minTier:3, noFleet:true, prism:true, color:(typeof GEM_COL_1209 !== 'undefined' && GEM_COL_1209.gamblegem) || '#e0389c', adj:'Gambling',
  fx:t => { const b = GAM_BAND[Math.min(6, Math.max(3, t))]; return `Each time the card is played, its Damage, Block, Healing, Heal over Time and DoT stacks (Poison, Burn, Bleed) roll ${b[0]}–${b[1]}%`; }};
try { if(GEM_ORDER.indexOf('gamblegem') < 0) GEM_ORDER.push('gamblegem'); } catch(e){}
try { if(PRISM_TYPES.indexOf('gamblegem') < 0) PRISM_TYPES.push('gamblegem'); } catch(e){}
try { if(typeof PD !== 'undefined' && !PD.gamblegem){ console.warn('Gamble: Eintrag fehlt in prismdeck.js'); } } catch(e){}

const gamGem = c => { let b = null; for(const g of (c && c.gems) || []) if(g && !g.rune && g.type === 'gamblegem' && (!b || g.tier > b.tier)) b = g; return b; };
const gamBand = c => { const g = gamGem(c); return g ? GAM_BAND[Math.min(6, Math.max(3, g.tier))] : null; };
const gamHas = s => !!(s && s.gamRng);
// Deckeffekt zaehlt die Prismatic-Gamble-Karten live im Deck (auch die Karte selbst, Vanish/Exhaust ändern h.deck nicht), Status pdgamblegem nur als Reserve
const gamCopies = h => Math.min(3, Math.max((h && h.status && h.status.pdgamblegem) || 0, (h && typeof pdCopies === 'function') ? pdCopies(h, 'gamblegem') : 0));
// Wurf: u^k mit k = 1/m - 1 verschiebt den Mittelwert des Anteils von 0,5 auf m = 0,5 + 0,1 * Kopien (= +10 Prozentpunkte je Kopie bei Breite 100), Grenzen bleiben
const gamFrac = (n, u) => { const m = 0.5 + 0.1 * Math.min(3, n || 0); return n > 0 ? Math.pow(u, 1 / m - 1) : u; };
const gamRoll = (h, band) => { const u = rng(); return (band[0] + (band[1] - band[0]) * gamFrac(gamCopies(h), u)) / 100; };
const GAM_SC = v => v > 0 ? Math.max(1, Math.round(v)) : v;

/* Werte skalieren: nur waehrend des Ausspielens (GAM.playId) oder beim Rendern der Grenzen (GAM.disp) */
{ const _st = stats; stats = function(c){ const s = _st.apply(this, arguments);
    try { if(c && c.gems && s){ const b = gamBand(c); if(b){
      s.gamRng = b;
      let f = null;
      if(GAM.disp && GAM.obj === c) f = (GAM.disp === 'lo' ? b[0] : b[1]) / 100;
      else if(GAM.playId != null && c.id === GAM.playId) f = GAM.f;
      if(f != null){
        for(const k of ['dmg', 'dmgMin', 'dmgMax', 'block', 'blockAll', 'heal', 'healAll']) if(s[k] > 0) s[k] = GAM_SC(s[k] * f);
        if(s.backstab) s.backstab = s.backstab.map(v => GAM_SC(v * f));
        gm3Scale(s, f);                                                  // HoT und DoT-Stapel (gem_bp.js)
        if(s.dmgMax && s.dmgMin > s.dmgMax) s.dmgMin = s.dmgMax;
      } } } } catch(e){ console.error(e); }
    return s; }; }

/* Wurf beim Ausspielen (ein Wurf je Ausspielen) */
{ const _pc = playCardInner; playCardInner = async function(h, i, target){
    const c = h && h.hand && h.hand[i], b = c && gamBand(c);
    if(!b) return _pc.apply(this, arguments);
    const pid = GAM.playId, pf = GAM.f;
    let f;
    if(PREVIEW && GAM.force) f = (GAM.force === 'lo' ? b[0] : b[1]) / 100;
    else f = gamRoll(h, b);
    GAM.playId = c.id; GAM.f = f; if(!PREVIEW) c.gamLast = Math.round(f * 100);
    try { return await _pc.apply(this, arguments); } finally { GAM.playId = pid; GAM.f = pf; } }; }

/* Kartentext: Bereich statt Zahl (Untergrenze/Obergrenze rendern und vergleichen) + Zeile "Gamble: 50–150%." */
{ const _dp = m2DescPost; m2DescPost = function(c, s, d, L){ _dp.apply(this, arguments);
    try { const b = c && gamBand(c); if(b) L.unshift(`Gamble: ${b[0]}–${b[1]}%.`); } catch(e){} }; }
const GAM_TOK = /<b(?: class="[^"]*")?>(\d+(?:–\d+)?)<\/b>/g;
{ const _cd = cardDesc; cardDesc = function(c){ const out = _cd.apply(this, arguments);
    try { if(!c || !c.gems || GAM.disp || typeof out !== 'string' || !gamGem(c)) return out;
      const R = {};
      for(const w of ['lo', 'hi']){ GAM.disp = w; GAM.obj = c; try { R[w] = String(_cd.apply(this, arguments)); } finally { GAM.disp = null; GAM.obj = null; } }
      const T = x => [...x.matchAll(GAM_TOK)].map(m => m[1]);
      const a = T(R.lo), z = T(R.hi), o = T(out);
      if(a.length !== z.length || a.length !== o.length) return out;
      const num = (x, last) => { const m = x.match(/\d+/g); return +m[last ? m.length - 1 : 0]; };
      let i = 0;
      return out.replace(GAM_TOK, (m0, v) => { const k = i++; if(a[k] === z[k]) return m0;
        const lo = Math.min(num(a[k]), num(z[k])), hi = Math.max(num(a[k], 1), num(z[k], 1));
        return `<b class="gamr">${lo}–${hi}</b>`; });
    } catch(e){ console.error(e); return out; } }; }
{ const st = document.createElement('style'); st.textContent = '.cdesc .gamr,.gamr{color:#ff8ad2;text-shadow:0 0 4px #7a1050}'; document.head.appendChild(st); }

/* Hover-Begriff + Glossar */
GLOSS_STATUS.push(['pdGambleIcon', 'Gamble', 'Gem effect. Each time the card is played, its Damage, Block, Healing, Heal over Time and DoT stacks (Poison, Burn, Bleed) are scaled by one random roll shared by all hits. Rare 50–150%, Epic 65–165%, Legendary 80–180%, Prismatic 100–200%. The card, the damage preview and the heal preview show the range.']);
try { KW_TERMS['Gamble'] = ['Gamble']; KW_SCAN = null; } catch(e){}
{ const _ck = cardKeywords; cardKeywords = function(c, txt){ const r = _ck.apply(this, arguments);
    try { if(c && gamGem(c)){ const g = GLOSS_STATUS.find(x => x[1] === 'Gamble'); if(g && !r.some(x => x && x[1] === 'Gamble')) r.unshift(g); } } catch(e){}
    return r; }; }
document.addEventListener('DOMContentLoaded', () => { try { if(!SVG.pdGambleIcon) SVG.pdGambleIcon = `<svg width="22" height="22" viewBox="0 0 40 40"><rect x="7" y="7" width="26" height="26" rx="6" fill="#e0389c" stroke="#160a1c" stroke-width="2.4"/><g fill="#fff"><circle cx="14" cy="14" r="2.6"/><circle cx="26" cy="14" r="2.6"/><circle cx="20" cy="20" r="2.6"/><circle cx="14" cy="26" r="2.6"/><circle cx="26" cy="26" r="2.6"/></g></svg>`; } catch(e){} });

/* Sockelregel: nur Karten mit Schaden, Block oder Heilung (nie ein Edelstein ohne Wirkung), ein Gamble je Karte */
{ const _cs = canSocket; canSocket = function(c, g){ const r = _cs.apply(this, arguments);
    if(r || !c || !g || g.rune || g.type !== 'gamblegem') return r;
    try { if((c.gems || []).some(x => x !== g && x.type === 'gamblegem')) return 'Already has Gamble';
      const s = stats({...c, gems:[]}); if(!(s.dmg > 0 || s.dmgMin > 0 || s.dmgMax > 0 || gm3Kinds(s, true).length)) return 'No Damage, Block, Heal, HoT or DoT on this card'; } catch(e){}
    return r; }; }

/* Vorschau: erste zwei Seeds erzwingen Untergrenze/Obergrenze */
{ const _sp = simulatePlay; simulatePlay = async function(heroId, cardId, targetId, seed){
    let force = null;
    try { const h = S.heroes[heroId], c = h && h.hand.find(x => x.id === cardId);
      if(c && gamGem(c) && seed != null){ if(GAM.pv.tok !== pvToken) GAM.pv = {tok:pvToken, seeds:[]};
        let k = GAM.pv.seeds.indexOf(seed); if(k < 0){ k = GAM.pv.seeds.length; GAM.pv.seeds.push(seed); }
        force = k === 0 ? 'lo' : k === 1 ? 'hi' : null; } } catch(e){}
    const pf = GAM.force; GAM.force = GAM.manual || force;
    try { return await _sp.apply(this, arguments); } finally { GAM.force = pf; } }; }
/* Fragezeichen-Totenkopf (wie Counter Punch) + Heilbereich */
{ const _dps = dmgPreviewStart; dmgPreviewStart = async function(h, c){
    const r = await _dps.apply(this, arguments);
    try { if(!DRAG.active || PREVIEW || !c || !gamGem(c)) return r;
      for(const e of alive()){ const el = e.el && e.el.querySelector('.dmgprev'); if(!el) continue;
        const k = el.querySelector('.dpk:not(.dpkq)'); if(k && /\?/.test(k.textContent) && typeof c3Skull === 'function') k.outerHTML = c3Skull('maybe'); }
      await gamHealRange(h, c);
    } catch(e){ console.warn(e); }
    return r; }; }
async function gamHealRange(h, c){
  const s = stats(c), d = cardD(c);
  if(!(s.heal > 0 || s.healAll > 0 || (s.ax && (s.ax.hot || s.ax.regrow)))) return;
  const tok = pvToken, targeted = needsTarget(s);
  if(targeted) return;
  const heroT = heroTargetable(d, c) && living().length + (allyGolem() ? 1 : 0) > 1;
  const res = {};
  const run = async (force, uid2) => { const pf = GAM.manual; GAM.manual = force;
    try { const sd = ((_seed | 0) + 7919) | 0; const r = await _sp0.call(this, h.id, c.id, uid2 || null, sd); return r._heal || {}; } finally { GAM.manual = pf; } };
  const units = heroT ? [...living(), allyGolem()].filter(Boolean) : [null];
  for(const w of ['lo', 'hi']) for(const u of units){ const m = await run(w, u && u.id); if(tok !== pvToken || !DRAG.active) return;
    if(heroT){ const v = m[u.id] || 0; (res[u.id] = res[u.id] || {})[w] = v; } else for(const id in m) (res[id] = res[id] || {})[w] = m[id]; }
  for(const u of living()){ const x = res[u.id]; if(!x || !u.el) continue; const lo = Math.min(x.lo || 0, x.hi || 0), hi = Math.max(x.lo || 0, x.hi || 0); if(!hi) continue;
    let el = u.el.querySelector('.healprev'); if(!el) continue;
    const t = lo === hi ? `${hi}` : `${lo}&nbsp;–&nbsp;${hi}`; el.innerHTML = `<b>+${t}</b>`; el.dataset.tip = `Heals ${lo === hi ? hi : lo + '–' + hi} HP`; }
}
// simulatePlay ohne eigene Huelle (fuer die Heilvorschau): die Fassung nach unserer Huelle ist die aeusserste, daher direkt die aktuelle nehmen
const _sp0 = (...a) => simulatePlay(...a);
