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
  fx:t => { const b = GAM_BAND[Math.min(6, Math.max(3, t))]; return `Each time the card is played, its values roll ${b[0]}–${b[1]}%`; }};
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
// rng() NUR im echten Ausspielen (playCardInner, lockstep auf allen Clients). Vorschau (PREVIEW) rechnet nie mit rng(): Extremwerte oder Mittelwert (gamMean)
const gamMean = (h, band) => (band[0] + (band[1] - band[0]) * (gamCopies(h) > 0 ? 0.5 + 0.1 * Math.min(3, gamCopies(h)) : 0.5)) / 100;
const gamRoll = (h, band) => { if(PREVIEW) return gamMean(h, band); const u = rng(); return (band[0] + (band[1] - band[0]) * gamFrac(gamCopies(h), u)) / 100; };
const GAM_SC = v => v > 0 ? Math.max(1, Math.round(v)) : v;

/* Werte skalieren: nur waehrend des Ausspielens (GAM.playId) oder beim Rendern der Grenzen (GAM.disp) */
function gamApply(s, f){
  const m = {}, K = ['dmg', 'dmgMin', 'dmgMax', 'block', 'blockAll', 'heal', 'healAll'];
  for(const k of K) if(s[k] > 0) m[k] = GAM_SC(s[k] * f);              // Hauptwerte einzeln (Spannen dmgMin/dmgMax proportional)
  const bs = s.backstab ? s.backstab.map(v => GAM_SC(v * f)) : null;
  gmvScale(s, f);                                                  // alle uebrigen Werte (gem_vals.js)
  Object.assign(s, m); if(bs) s.backstab = bs;
  if(s.dmgMax && s.dmgMin > s.dmgMax) s.dmgMin = s.dmgMax;
}
gmvHull((c, s) => {
    { { if(c && c.gems && s){ const b = gamBand(c); if(b){
      let f = null;
      if(GAM.disp && GAM.obj === c) f = (GAM.disp === 'lo' ? b[0] : b[1] - .01) / 100;
      else if(GAM.playId != null && c.id === GAM.playId) f = GAM.f;
      if(f != null && s._celRaw && typeof celTxtScale === 'function'){      // Celestial-Wrath-Text (celtxt.js): erst wuerfeln, dann +50 % (wie im echten Treffer)
        const raw = {...s._celRaw}; gamApply(raw, f); s = celTxtScale(raw); }
      else if(f != null) gamApply(s, f);
      s.gamRng = b;
    } } } }
    return s; });

/* Wurf beim Ausspielen (ein Wurf je Ausspielen) */
{ const _pc = playCardInner; playCardInner = async function(h, i, target){
    const c = h && h.hand && h.hand[i], b = c && gamBand(c);
    if(!b) return _pc.apply(this, arguments);
    const pid = GAM.playId, pf = GAM.f;
    let f;
    if(PREVIEW && GAM.force) f = (GAM.force === 'lo' ? b[0] : b[1] - .01) / 100;
    else f = gamRoll(h, b);   // PREVIEW ohne Zwang: Mittelwert, kein rng()
    GAM.playId = c.id; GAM.f = f; if(!PREVIEW) c.gamLast = Math.round(f * 100);
    try { return await _pc.apply(this, arguments); } finally { GAM.playId = pid; GAM.f = pf; } }; }

/* Thousand Cuts + Gamble: gemcr.js spielt jede Wiederholung als eigene Kopie; vor jedem Durchlauf neuer Wurf (rng nur im echten Ablauf, Vorschau: Extremwert/Mittelwert) */
function gamPass(h, cp){
  const b = gamBand(cp); if(!b) return;
  const f = PREVIEW ? (GAM.force ? (GAM.force === 'lo' ? b[0] : b[1] - .01) / 100 : gamMean(h, b)) : gamRoll(h, b);
  GAM.playId = cp.id; GAM.f = f; if(!PREVIEW) cp.gamLast = Math.round(f * 100);
}

/* Kartentext: Bereich statt Zahl (Untergrenze/Obergrenze rendern und vergleichen) + Zeile "Gamble: 50–150%." */
{ const _dp = m2DescPost; m2DescPost = function(c, s, d, L){ _dp.apply(this, arguments);
    try { const b = c && gamBand(c); if(b) L.unshift(`Gamble: ${b[0]}–${b[1]}%.`); } catch(e){} }; }
const GAM_TOK = /<b(?: class="[^"]*")?>(\d[\d\s,\/–]*)<\/b>/g;   // eine Zahl, Spanne "a–b" oder Liste "a, b, c" / "a / b / c"
{ const _cd = cardDesc; cardDesc = function(c){ const out = _cd.apply(this, arguments);
    try { if(!c || !c.gems || GAM.disp || typeof out !== 'string' || !gamGem(c)) return out;
      const R = {};
      for(const w of ['lo', 'hi']){ GAM.disp = w; GAM.obj = c; try { R[w] = String(_cd.apply(this, arguments)); } finally { GAM.disp = null; GAM.obj = null; } }
      const T = x => [...x.matchAll(GAM_TOK)].map(m => m[1]);
      const a = T(R.lo), z = T(R.hi), o = T(out);
      if(a.length !== z.length || a.length !== o.length) return out;
      const N = x => (x.match(/\d+/g) || []).map(Number);
      let i = 0;
      return out.replace(GAM_TOK, (m0, v) => { const k = i++; if(a[k] === z[k]) return m0;
        const na = N(a[k]), nz = N(z[k]);
        if(/–/.test(o[k]) || na.length !== nz.length || na.length !== N(o[k]).length){          // Spanne (oder uneinheitlich): eine Spanne
          return `<b class="gamr">${Math.min(na[0], nz[0])}–${Math.max(na[na.length - 1], nz[nz.length - 1])}</b>`; }
        let j = 0;                                                                                // Liste: jede Zahl fuer sich "lo–hi"
        return `<b class="gamr">${o[k].replace(/\d+/g, () => { const lo = Math.min(na[j], nz[j]), hi = Math.max(na[j], nz[j]); j++; return lo === hi ? `${lo}` : `${lo}–${hi}`; })}</b>`;
      }).replace(/(class="gamr">\d+–\d+<\/b>) card\b/g, '$1 cards');
    } catch(e){ console.error(e); return out; } }; }
{ const st = document.createElement('style'); st.textContent = '.cdesc .gamr,.gamr{color:#ff8ad2;text-shadow:0 0 4px #7a1050}'; document.head.appendChild(st); }

/* Hover-Begriff + Glossar */
GLOSS_STATUS.push(['pdGambleIcon', 'Gamble', 'Gem effect. Each time the card is played, all its values (damage, Block, Heal, DoT, buff and debuff stacks, card draw, Energy) are scaled by one random roll shared by all hits. Rare 50–150%, Epic 65–165%, Legendary 80–180%, Prismatic 100–200%. The card, the damage preview and the heal preview show the range.']);
try { KW_TERMS['Gamble'] = ['Gamble']; KW_SCAN = null; } catch(e){}
{ const _ck = cardKeywords; cardKeywords = function(c, txt){ const r = _ck.apply(this, arguments);
    try { if(c && gamGem(c)){ const g = GLOSS_STATUS.find(x => x[1] === 'Gamble'); if(g && !r.some(x => x && x[1] === 'Gamble')) r.unshift(g); } } catch(e){}
    return r; }; }
document.addEventListener('DOMContentLoaded', () => { try { if(!SVG.pdGambleIcon) SVG.pdGambleIcon = `<svg width="22" height="22" viewBox="0 0 40 40"><rect x="7" y="7" width="26" height="26" rx="6" fill="#e0389c" stroke="#160a1c" stroke-width="2.4"/><g fill="#fff"><circle cx="14" cy="14" r="2.6"/><circle cx="26" cy="14" r="2.6"/><circle cx="20" cy="20" r="2.6"/><circle cx="14" cy="26" r="2.6"/><circle cx="26" cy="26" r="2.6"/></g></svg>`; } catch(e){} });

/* Sockelregel: nur Karten mit Schaden, Block oder Heilung (nie ein Edelstein ohne Wirkung), ein Gamble je Karte */
{ const _cs = canSocket; canSocket = function(c, g){ const r = _cs.apply(this, arguments);
    if(r || !c || !g || g.rune || g.type !== 'gamblegem') return r;
    try { if((c.gems || []).some(x => x !== g && x.type === 'gamblegem')) return 'Already has Gamble';
      const s = stats({...c, gems:[]}); if(!(s.dmg > 0 || s.dmgMin > 0 || s.dmgMax > 0 || gmvHas(s))) return 'No values on this card'; } catch(e){}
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
/* Heil- und HoT-Vorschau mit Bereich. Je Ziel zwei Durchlaeufe (Untergrenze, Obergrenze, ohne rng()):
   Sofortheilung (nur ohne Ziel-Gegner) und Heilung pro Runde (HoT, m2hot) bzw. Radiant Burn pro Runde im Wrath (m2dot).
   Die Werte kommen aus m2HotStatus/m2DotStatus waehrend der Simulation (Status-Zuwachs der Einheit). Nach dem echten Ausspielen zeigt der Status den gewuerfelten Wert. */
{ const _hs = m2HotStatus; m2HotStatus = function(t){ const r = _hs.apply(this, arguments); try { if(PREVIEW && GAM.cap && t) GAM.cap.hot[t.id] = t.status.hot || 0; } catch(e){} return r; }; }
{ const _ds = m2DotStatus; m2DotStatus = function(e){ const r = _ds.apply(this, arguments); try { if(PREVIEW && GAM.cap && e) GAM.cap.burn[e.id] = e.status.radiance || 0; } catch(x){} return r; }; }
const gamSpan = (x, y) => { const lo = Math.min(x || 0, y || 0), hi = Math.max(x || 0, y || 0); return [lo, hi, lo === hi ? `${hi}` : `${lo}&nbsp;–&nbsp;${hi}`, lo === hi ? `${hi}` : `${lo}–${hi}`]; };
async function gamHealRange(h, c){
  const s = stats(c), d = cardD(c), x = s.ax || {};
  const hasHot = !!(x.hot || x.hotPct || x.gemHot);
  if(!(s.heal > 0 || s.healAll > 0 || hasHot)) return;
  const tok = pvToken, targeted = needsTarget(s);
  const heroT = !targeted && heroTargetable(d, c) && living().length + (allyGolem() ? 1 : 0) > 1;
  const res = {heal:{}, hot:{}, burn:{}};
  const run = async (force, uid2) => { const pf = GAM.manual, pc = GAM.cap; GAM.manual = force; GAM.cap = {hot:{}, burn:{}};
    const pre = {hot:{}, burn:{}}; for(const u of heroList()) pre.hot[u.id] = u.status.hot || 0; for(const e of alive()) pre.burn[e.id] = e.status.radiance || 0;
    try { const sd = ((_seed | 0) + 7919) | 0; const r = await _sp0.call(this, h.id, c.id, uid2 || null, sd), cap = GAM.cap, o = {heal:r._heal || {}, hot:{}, burn:{}};
      for(const id in cap.hot) o.hot[id] = Math.max(0, cap.hot[id] - (pre.hot[id] || 0));
      for(const id in cap.burn) o.burn[id] = Math.max(0, cap.burn[id] - (pre.burn[id] || 0));
      return o; } finally { GAM.manual = pf; GAM.cap = pc; } };
  const units = targeted ? alive() : heroT ? [...living(), allyGolem()].filter(Boolean) : [null];
  const put = (k, id, w, v) => { if(v) ((res[k][id] = res[k][id] || {})[w] = v); };
  for(const w of ['lo', 'hi']) for(const u of units){ const m = await run(w, u && u.id); if(tok !== pvToken || !DRAG.active) return;
    if(!targeted){ if(heroT){ put('heal', u.id, w, m.heal[u.id]); } else for(const id in m.heal) put('heal', id, w, m.heal[id]); }
    if(targeted) put('burn', u.id, w, m.burn[u.id]);                      // Wrath: Radiant Burn auf dem gewaehlten Gegner
    else if(heroT) put('hot', u.id, w, m.hot[u.id]);
    else for(const id in m.hot) put('hot', id, w, m.hot[id]); }
  const turns = x.hotT || 0, chip = (u, cls, html, tip) => { if(!u || !u.el) return;
    const el = document.createElement('div'); el.className = 'incoming dmgprev ' + cls; el.innerHTML = html; el.dataset.tip = tip;
    const st = u.el.querySelector('.hudstack'); if(st) st.prepend(el); else { el.style.top = '-58px'; u.el.appendChild(el); } };   // Gegner ohne hudstack: ueber dem Schadens-Chip (top:-30px)
  for(const u of living()){ const v = res.heal[u.id]; if(!v || !u.el) continue; const [lo, hi, t, tt] = gamSpan(v.lo, v.hi); if(!hi) continue;
    const el = u.el.querySelector('.healprev'); if(!el) continue;
    el.innerHTML = `<b>+${t}</b>`; el.dataset.tip = `Heals ${tt} HP`; }
  for(const u of living()){ const v = res.hot[u.id]; if(!v) continue; const [lo, hi, t, tt] = gamSpan(v.lo, v.hi); if(!hi) continue;
    chip(u, 'healprev hotprev', `<b>+${t}</b><small>/turn</small>`, `Heal over Time: ${tt} HP at the start of ${turns ? 'each of your next ' + turns + ' turns' : 'your turns'}`); }
  for(const e of alive()){ const v = res.burn[e.id]; if(!v) continue; const [lo, hi, t, tt] = gamSpan(v.lo, v.hi); if(!hi) continue;
    chip(e, 'burnprev', `<b>${t}</b><small>/turn</small>`, `Radiant Burn: ${tt} damage at the start of ${turns ? 'each of the next ' + turns + ' enemy turns' : 'enemy turns'}`); }
}
{ const st = document.createElement('style'); st.textContent = '.incoming.hotprev small,.incoming.burnprev small{font-size:9px;opacity:.8;margin-left:1px}.incoming.burnprev{background:rgba(44,26,8,.92);border-color:#d89a3a;color:#ffc46a}.incoming.burnprev b{color:#ffc46a}'; document.head.appendChild(st); }
// simulatePlay ohne eigene Huelle (fuer die Heilvorschau): die Fassung nach unserer Huelle ist die aeusserste, daher direkt die aktuelle nehmen
const _sp0 = (...a) => simulatePlay(...a);
/* 01.01.2027: Die obere Grenze selbst faellt nie (Zufall < 1), deshalb - .01: aus 1 wird bei 50-150 % nie 2, der Text zeigt das auch nicht mehr.
   Aendert auf einer Karte kein Wurf irgendeinen Wert (z. B. nur "Draw 1 card" mit 50-150 %), ist der Edelstein dort gesperrt. */
{ const _cs = canSocket; canSocket = function(c, g){ const r = _cs.apply(this, arguments); if(r || !c || !g || g.rune || g.type !== 'gamblegem') return r;
    const D = GAM.disp, O = GAM.obj; try { const x = {...c, gems:[...(c.gems || []).filter(y => !y || y.rune || y.type !== 'gamblegem'), g]}, J = w => { GAM.disp = w; GAM.obj = x; return JSON.stringify(stats(x), (k, v) => typeof v === 'function' ? undefined : v); };
      if(J('lo') === J('hi')) return 'The values are too small to roll'; } catch(e){} finally { GAM.disp = D; GAM.obj = O; }
    return r; }; }
