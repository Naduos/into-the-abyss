/* === Soulforger UI (15.12.): Vorschau und Ankunft vorbereiteter Wirkungen. Rein optisch: liest nur h.sfPrep / S, veraendert nie den Spielzustand
   (keine IDs, kein Zufall, nichts in stateStr), alle Clients zeichnen aus demselben Zustand dasselbe.
   1. Schild-Vorschau (.sfprev) neben der Block-Zahl: halbdurchsichtiger Schild "+X" (oder Spanne "+min-max", wenn Anticipation-Stufen den Wert
      noch offen lassen) mit kleinem Stundenglas. Nur sichtbar, wenn Block vorbereitet ist. Liegt im Spalt unter dem Block-Schild; ueber
      FG_PARTS/FG_NB (fieldgap.js) halten die Nachbarn Abstand.
   2. Statussymbol "Prepared" (unveraendert): Mouse-over zeigt zusaetzlich die vorbereiteten Tailored Gifts als echte Karten (makeCard, Variante + Tempered).
   3. Zielvorschau: Karte mit Prepare ueber einem Helden (Ziehen oder Auswaehlen) -> kompakte Karte "Next round: 6-10 Block ..." im Heldenstapel
      (Spanne ueber alle moeglichen Gegnerabsichten, keine Annahme ueber die aktuelle Stufe, kein Gruen).
   4. Ankunft: zu Rundenbeginn fliegt ein Schild-Chip vom Pill/Prepared-Symbol in den Block-Schild; Thorns/Empower/Gift leuchten kurz auf.
   Szenarien: sfScen() erzeugt alle moeglichen (in sich stimmigen) Bedrohungslagen aus den Schwellen der Bedingungen. */
const SFU_RESKEYS = [['block', 'Block'], ['thorns', 'Thorns'], ['empower', 'Empower'], ['energy', 'Energy'], ['heal', 'Healing'], ['dr', '% less damage'], ['ward', 'Ward'], ['weakAtk', 'Weak on attackers']];
const sfuRng = (a, b) => a === b ? `${b}` : `${a}–${b}`;
const SFU_CACHE = new Map();
/* 15.12.: Kartenvorschauen in Tooltips/Panels: Kartengroesse wie eine Handkarte (Buehne) und Kartentext nie ueber den unteren Kartenrand.
   fitCardDesc (Basis) misst nur gegen .cdesc (max 86 px), nicht gegen die Karte; hier zaehlt die Unterkante der Karte (Raritaets-Raute sitzt auf dem Rand). */
/* Zoom: groesser als eine Handkarte, damit auch lange Gift-Texte lesbar bleiben */
const ttZoom = () => { try { return Math.max(1.25, Math.min(2, stageScale() * 1.3)); } catch(e){ return 1; } };
function ttFitCard(c){
  try {
    const d = c.querySelector('.cdesc'); if(!d) return; const inner = d.querySelector('.tinydesc') || d, cr = c.getBoundingClientRect(); if(!cr.height) return;
    const z = cr.height / (c.offsetHeight || cr.height), lim = cr.bottom - 11 * z, rg = document.createRange();
    const bot = () => { rg.selectNodeContents(d); return rg.getBoundingClientRect().bottom; };
    let fs = parseFloat(getComputedStyle(inner).fontSize) || 12, g = 0;
    while((bot() > lim + .5 || d.scrollHeight > d.clientHeight + 1) && fs > 5.5 && g++ < 30){ fs -= .5; inner.style.fontSize = fs + 'px'; inner.style.lineHeight = '1.1'; }
  } catch(e){}
}
function ttFitCards(root){ try { root.querySelectorAll('.card').forEach(ttFitCard); } catch(e){} }

/* ---------- moegliche Bedrohungslagen ---------- */
function sfScen(pkgs, h){
  const atoms = [], walk = p => { for(const t of (p && p.tiers) || []){ if(t.cond) for(const part of String(t.cond).split('&&')){ const r = /^\s*([A-Za-z]+)\s*(>=|<=|==|!=|<|>)\s*([A-Za-z0-9.]+)\s*$/.exec(part); if(r) atoms.push([r[1], r[3]]); else atoms.push([part.trim(), null]); } walk(t.pkg); } if(p && p.scale) atoms.push([p.scale.m, String(Math.ceil((p.scale.max || 8) / Math.max(1, p.scale.thorns || 1)))]); };
  pkgs.forEach(walk);
  const maxHp = h.maxHp || 1, hp = h.hp, num = v => v === 'hp' ? hp : v === 'maxHp' ? maxHp : Number(v);
  const C = {dmg:new Set([0, 1, maxHp * 2]), maxHit:new Set([0, 1, maxHp]), hits:new Set([0, 1, 2, 4]), attacks:new Set([0, 1, 2])};
  const add = (k, v) => { if(Number.isFinite(v) && v >= 0) C[k].add(Math.round(v)); };
  let wantDeb = false, wantTop = false;
  for(const [m, v] of atoms){
    if(m === 'debuffIncoming' || m === '!debuffIncoming') wantDeb = true;
    else if(m === 'topDmg') wantTop = true;
    else if(m === 'inDanger' || m === '!inDanger'){ const d = Math.ceil(SF_DANGER_PCT * maxHp / 100); add('dmg', d - 1); add('dmg', d); }
    else if(m === 'dmgPct'){ const d = Math.ceil(num(v) * maxHp / 100); add('dmg', d - 1); add('dmg', d); add('dmg', d + 1); }
    else if(C[m]){ const n = num(v); for(const dd of [-1, 0, 1]) add(m, n + dd); if(m === 'maxHit') for(const dd of [-1, 0, 1]) add('dmg', n + dd); if(m === 'hits' || m === 'attacks') add('hits', n); }
  }
  const out = [], D = [...C.dmg].sort((a, b) => a - b), MH = [...C.maxHit].sort((a, b) => a - b), HI = [...C.hits].sort((a, b) => a - b), AT = [...C.attacks].sort((a, b) => a - b);
  for(const dmg of D) for(const maxHit of MH) for(const hits of HI) for(const attacks of AT){
    if(dmg === 0){ if(maxHit || hits || attacks) continue; }
    else if(maxHit < 1 || maxHit > dmg || hits < 1 || attacks < 1 || attacks > hits || maxHit * hits < dmg) continue;
    for(const deb of wantDeb ? [false, true] : [false]) for(const top of wantTop && dmg > 0 ? [false, true] : [false])
      out.push({dmg, hits, attacks, maxHit, deb, top, hp, maxHp, pct:Math.round(dmg * 1000 / maxHp) / 10, inDanger:dmg > 0 && dmg * 100 >= SF_DANGER_PCT * maxHp});
  }
  return out;
}
/* Wertebereich je Wirkung ueber alle Lagen. extra = zusaetzliche (gedachte) Pakete -> Unterschied zu vorher (Zielvorschau). */
function sfRange(u, extra){
  const E = (u.sfPrep || []).filter(e => e.due <= (S.round || 0) + 1).map(e => ({pkg:e.pkg, tempered:e.tempered, giftT:e.giftT}));
  const X = (extra || []).map(p => ({pkg:p, tempered:!!p.tempered}));
  if(!E.length && !X.length) return null;
  const mocF = typeof sfMocF === 'function' ? sfMocF() : 0, spite = typeof sfSpiteN === 'function' ? sfSpiteN() : 0;
  const key = JSON.stringify([E, X, u.hp, u.maxHp, mocF, spite]);
  if(SFU_CACHE.has(key)) return SFU_CACHE.get(key);
  const sc = sfScen(E.concat(X).map(e => e.pkg), u), res = {}, gifts = {};
  const val = (acc, k) => (acc[k] || 0) + (k === 'thorns' && spite > 0 && acc.block > 0 ? spite : 0);
  const keys = SFU_RESKEYS.map(x => x[0]).concat(['survive', 'titan']);
  let first = true, gn = null;
  for(const m of sc){
    const a1 = sfAccum(E.concat(X), m), a0 = X.length ? sfAccum(E, m) : null;
    for(const k of keys){ const v = val(a1, k) - (a0 ? val(a0, k) : 0); const r = res[k]; if(!r) res[k] = [v, v]; else { if(v < r[0]) r[0] = v; if(v > r[1]) r[1] = v; } }
    const cnt = {}; const tally = (acc, sg) => { for(const g of acc.gifts){ const kk = `${g.kind}|${g.v}|${g.base || ''}`; cnt[kk] = (cnt[kk] || 0) + sg; } };
    tally(a1, 1); if(a0) tally(a0, -1);
    for(const kk in cnt) if(cnt[kk] > 0 || gifts[kk]) { const g = gifts[kk]; if(!g) gifts[kk] = [first ? Math.max(0, cnt[kk]) : 0, cnt[kk]]; else { g[0] = Math.min(g[0], cnt[kk]); g[1] = Math.max(g[1], cnt[kk]); } }
    for(const kk in gifts) if(!(kk in cnt)) gifts[kk][0] = 0;
    { const tot = a1.gifts.length - (a0 ? a0.gifts.length : 0); if(!gn) gn = [tot, tot]; else { gn[0] = Math.min(gn[0], tot); gn[1] = Math.max(gn[1], tot); } }
    first = false;
  }
  for(const k of keys) if(res[k] && res[k][1] <= 0) delete res[k];
  for(const kk in gifts) if(gifts[kk][1] <= 0) delete gifts[kk];
  const out = {keys:res, gifts, gn:gn || [0, 0], n:sc.length};
  if(SFU_CACHE.size > 80) SFU_CACHE.clear();
  SFU_CACHE.set(key, out); return out;
}
/* Gift als Anzeige-Karte (kein newCard: der ID-Zaehler bleibt unberuehrt) */
function sfuGiftCard(h, kind, v, base){
  const key = sfGiftKey(h, kind); if(!key) return null;
  v = SF_VARS.includes(v) ? v : 'N'; const tmp = /T$/.test(v); let bv = tmp ? v.slice(0, -1) : v;
  if(tmp && !bv && ['U', 'F', 'FU'].includes(base)) bv = base; bv = bv || 'N';
  const c = {id:-1, key, gems:[], sfGift:1, sfv:bv}; if(bv === 'U' || bv === 'FU') c.upgraded = true; if(bv === 'F' || bv === 'FU') c.foil = true; if(tmp) c.tempered = true;
  return c;
}

/* ---------- 1. Schild-Vorschau ---------- */
{ const st = document.createElement('style');
  st.textContent = `.bars>.sfprev{position:absolute;left:-23px;top:31px;width:34px;height:31px;z-index:2;cursor:help;opacity:.95;transition:opacity .2s}
.sfprev:hover{opacity:1}.sfprev .sfsh{position:absolute;left:0;top:0;width:34px;height:31px}
.sfprev b{position:absolute;left:0;right:0;top:3px;text-align:center;font:800 12px/13px Nunito,Inter,sans-serif;color:#fff;text-shadow:0 0 2px #000,0 1px 2px #000;white-space:nowrap}
.sfprev.long b{font-size:9.5px;letter-spacing:-.4px;top:4px}
.sfprev .sfhg{position:absolute;right:-6px;bottom:-5px;width:14px;height:14px;filter:drop-shadow(0 1px 1px #000)}.sfprev .sfhg svg{width:14px;height:14px}
.unit.sanbar .bars>.sfprev{top:38px}
.sfflyer{position:fixed;left:0;top:0;width:32px;height:30px;z-index:700;pointer-events:none;will-change:transform,opacity;opacity:0}
.sfflyer b{position:absolute;left:0;right:0;top:3px;text-align:center;font:800 11px/13px Nunito,Inter,sans-serif;color:#fff;text-shadow:0 1px 2px #000}
.sfflyer .sfsh{position:absolute;left:0;top:0;width:32px;height:30px}
.sfglint{position:absolute;inset:-6px;border-radius:50%;pointer-events:none;opacity:0;background:radial-gradient(circle,rgba(255,235,170,.85) 0,rgba(255,200,90,.35) 45%,rgba(255,200,90,0) 70%);z-index:4}
.card.sfarrive{animation:sfArr .9s ease-out 1}
@keyframes sfArr{0%{opacity:.2;translate:0 14px}35%{opacity:1}100%{opacity:1;translate:0 0}}
.sfaim{display:flex;flex-direction:column;align-items:flex-start;gap:1px;max-width:112px;padding:3px 7px 3px 6px;border-radius:8px;background:rgba(16,12,26,.92);border:1px solid #8a6fc8;box-shadow:0 2px 6px rgba(0,0,0,.5);font:700 10px/12px Nunito,Inter,sans-serif;color:#e9e0ff;pointer-events:none;white-space:nowrap}
.sfaim .sfah{display:flex;align-items:center;gap:3px;font-size:8px;letter-spacing:.6px;text-transform:uppercase;color:#b9a6e6}.sfaim .sfah svg{width:11px;height:11px}
.sfaim .sfar b{color:#fff;font-weight:800}
.sfaim.hasg{max-width:none;white-space:normal}
.sfaim .sfgs{display:flex;flex-wrap:wrap;gap:2px 3px;margin-top:2px;max-width:150px}
.sfaim .sfgc{display:flex;flex-direction:column;align-items:center;gap:0}.sfaim .sfgc .card{margin:0;pointer-events:none;transform:none}.sfaim .sfgc i{font:700 8px/9px Inter,sans-serif;font-style:normal;color:#b9a6e6;text-transform:uppercase}
.sfaim .sfmore{flex:1 0 100%;font:600 8px/10px Nunito,Inter,sans-serif;color:#cfc3ee}.sfaim .sfmore b{color:#ffd86b}
#sfgfocus{position:fixed;z-index:9000;pointer-events:none;padding:6px 8px 4px;border-radius:10px;background:rgba(16,12,26,.95);border:1px solid #8a6fc8;box-shadow:0 4px 14px rgba(0,0,0,.6);max-width:calc(100vw - 14px)}
#sfgfocus .sfgh{display:flex;align-items:center;gap:4px;font:800 10px/12px Nunito,Inter,sans-serif;letter-spacing:.6px;text-transform:uppercase;color:#d7c8ff;margin-bottom:4px}#sfgfocus .sfgh svg{width:12px;height:12px}
#sfgfocus .sfgp{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-start}
#sfgfocus .sfgc{display:flex;flex-direction:column;align-items:center;gap:2px}#sfgfocus .sfgc .card{margin:0 0 10px;pointer-events:none;transform:none}
#sfgfocus .sfgc i{font:700 9px/10px Inter,sans-serif;font-style:normal;color:#b9a6e6;text-transform:uppercase}
#sfgfocus .sfmore{flex:1 0 100%;font:600 11px/14px Nunito,Inter,sans-serif;color:#cfc3ee}#sfgfocus .sfmore b{color:#ffd86b}
#tip.sfgtip{max-width:calc(100vw - 14px);display:flex;flex-wrap:wrap;align-items:flex-start;gap:6px 14px}
#tip .sfgl{max-width:264px;flex:0 1 auto}
#tip .sfgp{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-start;flex:0 0 auto}
#tip .sfmore{margin:6px 0 4px;flex:1 0 100%;width:0;min-width:100%;font:600 11px/14px Nunito,Inter,sans-serif;color:#cfc3ee}#tip .sfmore b{display:inline;margin:0;color:#ffd86b;font-weight:800}
#tip .sfgc{display:flex;flex-direction:column;align-items:center;gap:2px}
#tip .sfgc .card{margin:0;pointer-events:none;transform:none;cursor:default}
#tip .sfgc .card b{display:inline;font:inherit;font-weight:800;margin:0;color:inherit}
#tip .sfgc .card{margin-bottom:12px;white-space:normal;font-size:16px;line-height:normal;color:#eee}   /* wie in der Hand: #tip vererbt pre-line (Zeilenumbrueche im Karten-HTML) und 13px */
#tip .sfgc .card .cname b{display:inline}
#tip .sfgc i{font:700 9px/10px Inter,sans-serif;font-style:normal;color:#b9a6e6;letter-spacing:.4px;text-transform:uppercase}`;
  document.head.appendChild(st); }
const SFU_SHIELD = `<svg class="sfsh" viewBox="0 0 48 54"><path d="M24 3 L44 10 Q44 38 24 51 Q4 38 4 10Z" fill="rgba(40,92,170,.62)" stroke="rgba(215,232,255,.85)" stroke-width="3.5" stroke-dasharray="7 4"/></svg>`;
const sfuHg = () => `<i class="sfhg">${SVG.sfPrepareIcon}</i>`;
function sfShieldSync(u){
  if(PREVIEW || !u || !u.hero || !u.el) return;
  const bars = u.el.querySelector('.bars'); if(!bars) return;
  let p = bars.querySelector(':scope > .sfprev');
  const R = !u.dead && (u.sfPrep || []).length ? sfRange(u) : null, b = R && R.keys.block;
  if(!b){ if(p) p.remove(); return; }
  const txt = '+' + sfuRng(b[0], b[1]);
  if(!p){ p = document.createElement('div'); p.className = 'sfprev'; p.innerHTML = SFU_SHIELD + '<b></b>' + sfuHg(); bars.appendChild(p); }
  if(p._t !== txt){ p._t = txt; p.querySelector('b').textContent = txt; p.classList.toggle('long', txt.length > 4);
    p.dataset.tip = `Prepared Block: ${b[0] === b[1] ? b[1] : b[0] + ' to ' + b[1]} Block at the start of the next round, after Block is reset.${b[0] !== b[1] ? ' The exact amount depends on the coming enemy attacks.' : ''}`; }
}
{ const _u = updateUnit; updateUnit = function(u){ const r = _u.apply(this, arguments); try { if(!PREVIEW && u && u.hero) sfShieldSync(u); } catch(e){} return r; }; }
{ const s = FG_PARTS; }   // (FG_PARTS/FG_NB in fieldgap.js enthalten .sfprev)

/* ---------- 2. Gift-Karten im Tooltip des Prepared-Symbols ---------- */
function sfGiftTip(el){
  const uEl = el.closest('.unit'), h = heroList().find(x => x.el === uEl); if(!h || !(h.sfPrep || []).length) return;
  const R = sfRange(h); if(!R || !Object.keys(R.gifts).length) return;
  const gp = document.createElement('div'); gp.className = 'sfgp';
  const SFG_MAX = 3, rest = new Map(); let shown = 0, nRest = 0;           // hoechstens 3 Karten, der Rest als kompakte Namensliste
  for(const kk in R.gifts){
    const [kind, v, base] = kk.split('|'), g = R.gifts[kk], c = sfuGiftCard(h, kind, v, base); if(!c) continue;
    if(shown >= SFG_MAX){ const d = CARDS[c.key] || {}, nm = (d.name || c.key) + (c.upgraded ? '+' : '') + (c.foil ? ' (Foil)' : ''); rest.set(nm, (rest.get(nm) || 0) + Math.max(1, g[1])); nRest++; continue; }
    shown++;
    const w = document.createElement('div'); w.className = 'sfgc';
    let ce; try { ce = makeCard(c); } catch(e){ continue; }
    ce.classList.add('mini'); ce.style.zoom = String(ttZoom()); ce.removeAttribute('data-tip'); ce.removeAttribute('data-tiph'); w.appendChild(ce);
    const cap = g[0] === g[1] ? (g[1] > 1 ? `x${g[1]}` : '') : (g[1] > 1 ? `${g[0]}–${g[1]}` : 'if conditions met');
    if(cap) w.insertAdjacentHTML('beforeend', `<i>${cap}</i>`);
    gp.appendChild(w);
  }
  if(!gp.children.length) return;
  if(nRest){ const mo = document.createElement('div'); mo.className = 'sfmore'; const it = [...rest].map(([n, k]) => k > 1 ? `${n} x${k}` : n), cut = it.length > 4;
    mo.innerHTML = `<b>+${nRest} more</b>`; mo.appendChild(document.createTextNode(': ' + it.slice(0, 4).join(', ') + (cut ? ` and ${it.length - 4} other${it.length - 4 > 1 ? 's' : ''}` : ''))); gp.appendChild(mo); }
  const gl = document.createElement('div'); gl.className = 'sfgl'; while(tipEl.firstChild) gl.appendChild(tipEl.firstChild);
  tipEl.append(gl, gp); tipEl.classList.add('sfgtip');
  const place = () => { const r = el.getBoundingClientRect(), t = tipEl.getBoundingClientRect();
    let x = r.left + r.width / 2 - t.width / 2, y = r.top - t.height - 8; if(y < 6) y = r.bottom + 8;
    y = Math.max(6, Math.min(innerHeight - t.height - 6, y)); x = Math.max(6, Math.min(innerWidth - t.width - 6, x));
    tipEl.style.left = x + 'px'; tipEl.style.top = y + 'px'; };
  let z = ttZoom(), guard = 0;                                       // zu hoch/breit fuer das Fenster: Karten verkleinern (nie aus dem Bild), Text wird danach angepasst
  while((tipEl.getBoundingClientRect().height > innerHeight - 14 || tipEl.scrollWidth > innerWidth - 12) && z > .5 && guard++ < 14){ z -= .06; gp.querySelectorAll('.card').forEach(c => c.style.zoom = z.toFixed(2)); }
  ttFitCards(gp); place();
}
{ const _st = showTip; showTip = function(el){ tipEl.classList.remove('sfgtip'); const r = _st.apply(this, arguments);
    try { if(!PREVIEW && el && el.classList && el.classList.contains('s-sfPrep')) sfGiftTip(el); else if(tipEl.querySelector('.card')) ttFitCards(tipEl); } catch(e){ console.error('sfGiftTip', e); }
    return r; }; }

/* Gift-Karten eines Helden als Streifen (Anzeige-Karten, kein newCard, kein Zufall). zoom: Kartengroesse, max: Anzahl, Rest als Namensliste */
function sfuGiftStrip(h, R, zoom, max, cls){
  const wrap = document.createElement('div'); wrap.className = cls || 'sfgs'; if(!R || !R.gifts) return null;
  let shown = 0, nRest = 0; const rest = new Map();
  for(const kk in R.gifts){
    const [kind, v, base] = kk.split('|'), g = R.gifts[kk], c = sfuGiftCard(h, kind, v, base); if(!c) continue;
    if(shown >= max){ const d = CARDS[c.key] || {}, nm = (d.name || c.key) + (c.upgraded ? '+' : '') + (c.foil ? ' (Foil)' : ''); rest.set(nm, (rest.get(nm) || 0) + Math.max(1, g[1])); nRest++; continue; }
    let ce; try { ce = makeCard(c); } catch(e){ continue; }
    shown++; const w = document.createElement('div'); w.className = 'sfgc';
    ce.classList.add('mini'); ce.style.zoom = String(zoom); ce.removeAttribute('data-tip'); ce.removeAttribute('data-tiph'); w.appendChild(ce);
    const cap = g[0] === g[1] ? (g[1] > 1 ? `x${g[1]}` : '') : (g[1] > 1 ? `${g[0]}–${g[1]}` : 'if conditions met');
    if(cap) w.insertAdjacentHTML('beforeend', `<i>${cap}</i>`);
    wrap.appendChild(w);
  }
  if(!shown) return null;
  if(nRest){ const mo = document.createElement('div'); mo.className = 'sfmore'; const it = [...rest].map(([n, k]) => k > 1 ? `${n} x${k}` : n);
    mo.innerHTML = `<b>+${nRest} more</b>`; mo.appendChild(document.createTextNode(': ' + it.slice(0, 4).join(', ') + (it.length > 4 ? ` and ${it.length - 4} other${it.length - 4 > 1 ? 's' : ''}` : ''))); wrap.appendChild(mo); }
  return wrap;
}
const sfuGiftSig = (R) => R && R.gifts ? Object.keys(R.gifts).sort().map(k => k + ':' + R.gifts[k].join('-')).join(',') : '';

/* ---------- 3. Zielvorschau (Ziehen oder Auswaehlen einer Prepare-Karte) ---------- */
let SF_AIM = null, saTok = 0, SA_RES = null, SA_FOCUS = null, SA_CARD = null, SA_TICK = null;
const saSleep = ms => new Promise(r => setTimeout(r, ms));
function saIsPrep(c){
  try { const d = CARDS[c.key]; if(!d) return false; const s = stats(c);
    if(d.spec === SF_SPEC || (s.ax && s.ax.c3 === 'sfbuddy')) return true;
    return /prepare|next round/i.test(String(cardDesc(c) || '').replace(/<[^>]*>/g, ' ')); } catch(e){ return false; }
}
async function saSim(h, c, tid, seed){
  for(let i = 0; PREVIEW && i < 200; i++) await saSleep(10);
  if(PREVIEW || qRunning) return null;
  window.SF_REC = []; let out = null;
  try { await simulatePlay(h.id, c.id, tid, seed); out = window.SF_REC; } finally { window.SF_REC = null; }
  return out;
}
function saMerge(a, b){ if(b.gn){ a.gn = a.gn ? [Math.min(a.gn[0], b.gn[0]), Math.max(a.gn[1], b.gn[1])] : b.gn.slice(); } for(const k in b.keys){ const x = a.keys[k]; if(!x) a.keys[k] = b.keys[k].slice(); else { x[0] = Math.min(x[0], b.keys[k][0]); x[1] = Math.max(x[1], b.keys[k][1]); } }
  for(const k in b.gifts){ const x = a.gifts[k]; if(!x) a.gifts[k] = b.gifts[k].slice(); else { x[0] = Math.min(x[0], b.gifts[k][0]); x[1] = Math.max(x[1], b.gifts[k][1]); } } }
function saFold(recs){                                                // Aufzeichnungen einer Simulation -> Held -> Bereich
  const by = {}; for(const r of recs) (by[r.id] = by[r.id] || []).push(r.pkg);
  const out = {}; for(const id in by){ const u = S.heroes[id]; if(!u || u.dead) continue; const R = sfRange(u, by[id]); if(R) out[id] = R; }
  return out;
}
async function saCompute(h, c, tok){
  const d = CARDS[c.key], s = stats(c);
  const heroT = !needsTarget(s) && heroTargetable(d) && living().length > 1;
  const tgts = heroT ? living().map(u => u.id) : needsTarget(s) ? [(alive()[0] || {}).id || null] : [null];
  const rnd = !!(s.dmgMax || s.hitsMax || s.random);
  const seeds = rnd ? Array.from({length:3}, (_, k) => (_seed + 7919 * (k + 1)) | 0) : [null];
  const per = {}; let any = false;
  for(const tid of tgts){
    const M = {};
    for(const sd of seeds){ const recs = await saSim(h, c, tid, sd); if(tok !== saTok) return null; if(!recs) continue;
      const F = saFold(recs); for(const id in F){ if(!M[id]) M[id] = sfClone(F[id]); else saMerge(M[id], F[id]); } }
    per[tid == null ? '_' : tid] = M; if(Object.keys(M).length) any = true;
  }
  return any ? {heroT, per} : null;
}
function saRows(R, noGift){
  const rows = [];
  for(const [k, nm] of SFU_RESKEYS){ const r = R.keys[k]; if(r) rows.push(`<b>${k === 'dr' ? sfuRng(r[0], r[1]) + '%' : sfuRng(r[0], r[1])}</b> ${k === 'dr' ? 'less damage' : nm}`); }
  if(R.keys.survive) rows.push('Survive a lethal hit');
  if(R.keys.titan) rows.push(`<b>${sfuRng(R.keys.titan[0], R.keys.titan[1])}%</b> less on a big hit`);
  if(!noGift && R.gn && R.gn[1] > 0){ const lo = R.gn[0], hi = R.gn[1]; rows.push(lo === hi ? (hi > 1 ? `<b>+${hi}</b> Gifts` : '<b>+</b>Gift') : `<b>+${lo}–${hi}</b> Gift`); }
  return rows;
}
/* grosse, lesbare Gift-Karten am Helden, ueber den man gerade mit der Karte zeigt (Ziehen) oder faehrt (Auswahl) */
let SA_HOV = null;
function sfuFocusPanel(GH){
  let pn = document.getElementById('sfgfocus');
  const only = GH && living().length === 1 ? Object.keys(GH)[0] : null;      // Solo: kein Zielheld zum Ueberfahren, die Karte in der Luft reicht
  const id = SA_HOV != null ? SA_HOV : only, R = GH && id != null ? GH[id] : null, u = R ? S.heroes[id] : null;
  if(!R || !u || !u.el || PREVIEW){ if(pn) pn.remove(); return; }
  const sig = id + '|' + sfuGiftSig(R);
  if(!pn || pn._s !== sig){ if(pn) pn.remove(); const strip = sfuGiftStrip(u, R, ttZoom(), 4, 'sfgp');
    if(!strip){ return; } pn = document.createElement('div'); pn.id = 'sfgfocus'; pn._s = sig;
    const hd = document.createElement('div'); hd.className = 'sfgh'; hd.innerHTML = SVG.sfPrepareIcon; hd.appendChild(document.createTextNode((u.name || 'Hero') + ' gets')); pn.appendChild(hd); pn.appendChild(strip); document.body.appendChild(pn); { let z = ttZoom(), gd = 0; while(pn.getBoundingClientRect().height > innerHeight - 14 && z > .5 && gd++ < 14){ z -= .06; pn.querySelectorAll('.card').forEach(c => c.style.zoom = z.toFixed(2)); } } ttFitCards(pn); }
  const r = u.el.getBoundingClientRect(), t = pn.getBoundingClientRect();
  let x = r.left - t.width - 8; if(x < 6) x = Math.min(innerWidth - t.width - 6, r.right + 8);
  let y = r.top + r.height / 2 - t.height / 2; y = Math.max(6, Math.min(innerHeight - t.height - 6, y));
  pn.style.left = x + 'px'; pn.style.top = y + 'px';
}
function saClearDom(){ document.querySelectorAll('.sfaim').forEach(x => x.remove()); sfuFocusPanel(null); }
function saApply(){
  if(!SA_RES || PREVIEW) return saClearDom();
  const P = SA_RES.per, M = {};
  const soft = !!(SA_RES.heroT && !SA_FOCUS);                          // Karte in der Luft, noch kein Ziel: jeder Held zeigt, was er bekaeme
  if(SA_RES.heroT){ if(SA_FOCUS && P[SA_FOCUS]) Object.assign(M, P[SA_FOCUS]); else for(const t in P) if(P[t][t]) M[t] = P[t][t]; }
  else for(const t in P) for(const id in P[t]) M[id] = M[id] ? (saMerge(M[id], P[t][id]), M[id]) : sfClone(P[t][id]);
  const want = new Set(), giftHeroes = {};
  for(const id in M){ const u = S.heroes[id]; if(!u || u.dead || !u.el) continue;
    const gsig = sfuGiftSig(M[id]), hasG = !!gsig && Object.keys(M[id].gifts).some(k => sfGiftKey(u, k.split('|')[0]));
    const rows = saRows(M[id], hasG); if(!rows.length && !hasG) continue; want.add(id);
    const html = `<div class="sfah">${SVG.sfPrepareIcon}${soft ? 'If targeted' : 'Next round'}</div>` + rows.map(r => `<div class="sfar">${r}</div>`).join('');
    let el = u.el.querySelector('.hudstack > .sfaim');
    if(!el){ el = document.createElement('div'); el.className = 'sfaim'; const st = u.el.querySelector('.hudstack'); if(!st) continue; st.prepend(el); }
    if(el._h !== html + '|' + gsig){ el._h = html + '|' + gsig; el.innerHTML = html;
      if(hasG){ const g = sfuGiftStrip(u, M[id], .4, 4, 'sfgs'); if(g){ el.appendChild(g); el.classList.add('hasg'); ttFitCards(g); } } else el.classList.remove('hasg'); }
    if(hasG) giftHeroes[id] = M[id]; }
  sfuFocusPanel(giftHeroes);
  document.querySelectorAll('.sfaim').forEach(el => { const uEl = el.closest('.unit'); const u = heroList().find(x => x.el === uEl); if(!u || !want.has(u.id)) el.remove(); });
}
function saClear(){ saTok++; SA_RES = null; SA_FOCUS = null; SA_HOV = null; SA_CARD = null; if(SA_TICK){ clearInterval(SA_TICK); SA_TICK = null; } saClearDom(); }
async function saStart(h, c){
  saClear(); if(!h || !c || !inCombat() || S.phase !== 'hero' || !saIsPrep(c)) return;
  const tok = saTok; SA_CARD = c.id;
  let r = null; try { r = await saCompute(h, c, tok); } catch(e){ console.warn('prepare preview', e); }
  if(tok !== saTok || !r) return;
  SA_RES = r; SA_CARD = c.id; saApply();
  SA_TICK = setInterval(() => { if(!PREVIEW && SA_RES) saApply(); }, 250);
}
function saFocus(u){ const hv = u && u.hero && SA_RES ? u.id : null; if(hv !== SA_HOV){ SA_HOV = hv; if(SA_RES) saApply(); }
  const id = u && u.hero && SA_RES && SA_RES.heroT ? u.id : null; if(id === SA_FOCUS) return; SA_FOCUS = id; if(SA_RES) saApply(); }
{ const _dps = dmgPreviewStart; dmgPreviewStart = async function(h, c){
    const r = await _dps.apply(this, arguments);
    if(DRAG.active && !PREVIEW) await saStart(h, c);
    if(DRAG.over) saFocus(DRAG.over);
    return r; }; }
{ const _dc = dmgPreviewClear; dmgPreviewClear = function(){ const r = _dc.apply(this, arguments); if(!PREVIEW && !(S.selected != null && S.selKind && !DRAG.active)) saClear(); return r; }; }
{ const _dh = dragHighlight; dragHighlight = function(u){ const r = _dh.apply(this, arguments); if(!PREVIEW && SA_RES) saFocus(u); return r; }; }
{ const _rh = renderHand; renderHand = function(){ const r = _rh.apply(this, arguments);
    try { if(!PREVIEW && !DRAG.active){ const h = activeHero(), c = h && S.selected != null ? h.hand[S.selected] : null;
      if(c && S.selKind === 'hero'){ if(SA_CARD !== c.id) saStart(h, c); }
      else if(SA_CARD != null) saClear(); } } catch(e){}
    return r; }; }
document.addEventListener('mouseover', ev => {
  if(!SA_RES || DRAG.active || PREVIEW) return;
  const uEl = ev.target && ev.target.closest && ev.target.closest('.unit');
  saFocus(uEl ? heroList().find(x => x.el === uEl && !x.dead) || null : null); }, true);

/* ---------- 4. Ankunft zu Rundenbeginn ---------- */
const sfuK = () => 1 / Math.max(1, OPT.speed || 1);
function sfuSnd(){
  try { const A = AUDIO.state; if(!A || !A.ctx || !A.g || !A.g.sfx) return; const c = A.ctx, t = c.currentTime + .02;
    [[523, 0], [784, .09]].forEach(([f, at]) => { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, t + at); g.gain.linearRampToValueAtTime(.035, t + at + .01); g.gain.exponentialRampToValueAtTime(.0001, t + at + .32);
      o.connect(g); g.connect(A.g.sfx); o.start(t + at); o.stop(t + at + .4); }); } catch(e){}
}
function sfuGlint(el, delay, dur){ try { if(!el) return; const g = document.createElement('i'); g.className = 'sfglint'; el.appendChild(g);
    const a = g.animate([{opacity:0, transform:'scale(.6)'}, {opacity:.95, transform:'scale(1.15)', offset:.4}, {opacity:0, transform:'scale(1.5)'}], {duration:dur, delay, easing:'ease-out', fill:'both'});
    a.onfinish = () => g.remove(); setTimeout(() => g.remove(), delay + dur + 200); } catch(e){} }
const sfuLand = (u, d, k) => { try { const bk = u.el && u.el.querySelector('.blockb'); if(bk) bk.animate([{scale:1}, {scale:1.3, offset:.4}, {scale:1}], {duration:300 * k + 80, delay:d, easing:'ease-out'}); } catch(e){} };
function sfArrive(from){
  const st = document.getElementById('stage'); const sc = st ? st.getBoundingClientRect().width / 1280 || 1 : 1, k = sfuK();
  const T = Math.max(260, 760 * k); let snd = false, i = 0;
  for(const h of heroList()){
    const acc = SF_ARR[h.id]; if(!acc || h.dead || !h.el) continue;
    const dl = i++ * 60 * k;
    if(acc.block > 0){
      const bk = h.el.querySelector('.blockb'), f = from[h.id];
      let to = bk && bk.offsetParent ? bk.getBoundingClientRect() : null;
      if(!to){ const b = h.el.querySelector('.bars'); if(b){ const r = b.getBoundingClientRect(); to = {left:r.left - 20 * sc, top:r.top - 6 * sc, width:30 * sc, height:34 * sc}; } }
      if(f && to){
        const fl = document.createElement('div'); fl.className = 'sfflyer'; fl.innerHTML = SFU_SHIELD + `<b>+${acc.block}</b>` + sfuHg();
        document.body.appendChild(fl);
        const fx = f.left + f.width / 2, fy = f.top + f.height / 2, tx = to.left + to.width / 2, ty = to.top + to.height / 2;
        const pos = (x, y, s) => `translate(${x - 16}px,${y - 15}px) scale(${s})`;
        const a = fl.animate([{transform:pos(fx, fy, sc), opacity:0}, {transform:pos(fx, fy - 6 * sc, sc * 1.1), opacity:1, offset:.18}, {transform:pos(tx, ty, sc * .8), opacity:1, offset:.82}, {transform:pos(tx, ty, sc * .6), opacity:0}], {duration:T, delay:dl, easing:'cubic-bezier(.3,.1,.3,1)', fill:'both'});
        a.onfinish = () => fl.remove(); setTimeout(() => fl.remove(), T + dl + 400);
        sfuLand(h, dl + T * .78, k); snd = true;
      }
    }
    const gd = dl + T * .7;
    if(acc.thorns > 0) h.el.querySelectorAll('.status.s-thorns').forEach(e => sfuGlint(e, gd, 500 * k + 100));
    if(acc.empower > 0) h.el.querySelectorAll('.status.s-empower').forEach(e => sfuGlint(e, gd, 500 * k + 100));
    if(acc.gifts && acc.gifts.length){ const nm = h.el.querySelector('.uname'); if(nm){ if(getComputedStyle(nm).position === 'static') nm.style.position = 'relative'; sfuGlint(nm, gd, 600 * k + 100); } snd = true; }
  }
  if(snd) setTimeout(sfuSnd, T * .62);
}
{ const _t = m2TeamTurnStart; m2TeamTurnStart = function(){
    if(PREVIEW || (typeof FASTFWD !== 'undefined' && FASTFWD)) return _t.apply(this, arguments);
    const from = {};
    try { for(const k in SF_ARR) delete SF_ARR[k];
      for(const h of heroList()){ if(h.dead || !(h.sfPrep || []).length || !h.el) continue;
        const src = h.el.querySelector('.bars > .sfprev') || h.el.querySelector('.status.s-sfPrep');
        if(src){ const r = src.getBoundingClientRect(); if(r.width > 0) from[h.id] = {left:r.left, top:r.top, width:r.width, height:r.height}; } } } catch(e){}
    const r = _t.apply(this, arguments);
    try { sfArrive(from); } catch(e){ console.error('sfArrive', e); }
    return r; }; }
/* neue Gift-Karten in der Hand leuchten kurz auf (nur Anzeige: Karten-Objekte bleiben unveraendert, gemerkt wird in einem lokalen Set) */
const SFU_SEEN = new Set();
{ const _gf = sfGiftFx; sfGiftFx = function(h){ const r = _gf.apply(this, arguments);
    try { if(!PREVIEW && h && S.active === h.id){ const fresh = (h.hand || []).filter(c => c.sfGift && !SFU_SEEN.has(c.id)); fresh.forEach(c => SFU_SEEN.add(c.id));
      if(fresh.length){ const hd = document.getElementById('hand'); (h.hand || []).forEach((c, i) => { if(fresh.includes(c) && hd && hd.children[i]){ const e = hd.children[i]; e.classList.remove('sfarrive'); void e.offsetWidth; e.classList.add('sfarrive'); } }); } } } catch(e){}
    return r; }; }
{ const _s = krFightStart; krFightStart = function(h){ const r = _s.apply(this, arguments); try { SFU_SEEN.clear(); SFU_CACHE.clear(); } catch(e){} return r; }; }
