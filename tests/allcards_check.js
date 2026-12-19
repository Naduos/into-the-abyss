// In-Page-Teil von tests/allcards_check.py: spielt eine Karte in einer Variante im Testkampf und misst die echte Wirkung.
Error.stackTraceLimit = 40; window.__errs = []; window.addEventListener('error', e => __errs.push('E:' + (e.message || e)));
window.addEventListener('unhandledrejection', e => __errs.push('R:' + (e.reason && e.reason.message || e.reason)));
{ const ce = console.error; console.error = function(...a){ __errs.push('C:' + a.map(x => (x && x.message) || String(x)).join(' ').slice(0, 200)); return ce.apply(console, a); }; }
const VARS = [{}, {upgraded:true}, {foil:true}, {foil:true, upgraded:true}];
/* Soulforger-Gifts (d.sfGift) tragen die Variante in c.sfGift/c.sfv, nicht nur in foil/upgraded */
const mkv = (k, i) => { const c = {...newCard(k), ...VARS[i]}; if(CARDS[k] && CARDS[k].sfGift){ c.sfGift = 1; c.sfv = ['N', 'U', 'F', 'FU'][i]; } return c; };
window.__acMk = mkv;
const plain = html => { const d = document.createElement('div'); d.innerHTML = html; return d; };
const clean = html => { const d = plain(html); d.querySelectorAll('.cnd,.cndg').forEach(x => x.remove()); return d.textContent.replace(/\s+/g, ' ').trim(); };
const snapE = () => S.enemies.map(e => ({hp:e.hp, block:e.block || 0, st:{...e.status}, dead:!!e.dead}));
const sumSt = (a, b) => { const o = {}; for(const k of new Set([...Object.keys(a), ...Object.keys(b)])){ const d = (b[k] || 0) - (a[k] || 0); if(d) o[k] = d; } return o; };
window.__acStatic = (k) => {                       // Texte aller 4 Varianten ohne Spielen
  { const h0 = Object.values(S.heroes)[0]; if(h0 && h0.m2) h0.m2.wrath = 0; }   /* Wrath-Rest einer vorherigen Karte (Celestial) nicht in die Textpruefung mitnehmen */
  const out = [];
  VARS.forEach((v, i) => { const c = mkv(k, i); c.gems = []; let html = '', st = null, err = null;
    try { html = cardDesc(c); st = stats(c); } catch(e){ err = String(e.message || e); }
    let ovf = null; try { ovf = __acOvf(c); } catch(e){ ovf = {err:String(e.message || e).slice(0, 120)}; }
    out.push({v:i, ovf, html, txt:html ? clean(html) : '', cost:st ? st.cost : null, err, name:(()=>{ try { return cardName(c); } catch(e){ return '?'; } })(),
      stats:st ? {dmg:st.dmg, hits:st.hits, block:st.block, weak:st.weak, vuln:st.vuln, poison:st.poison, burn:st.burn, ice:st.ice, mark:st.mark, draw:st.draw, energy:st.energy, heal:st.heal, aoe:st.aoe, random:st.random} : null}); });
  return out; };
window.__acPlay = async (k, vi) => {
  const h = Object.values(S.heroes)[0]; const c = mkv(k, vi); c.gems = [];
  const d = CARDS[k]; const rec = {k, v:vi};
  const e0 = __errs.length;
  try {
    if(!window.__snap) __acSnap();
    __acRestore();
    S.enemies.forEach(e => { e.dead = false; e.hp = e.maxHp = 900; e.block = 0; e.status = {}; });
    h.dead = false; h.maxHp = 100; h.hp = 60; h.block = 0; h.status = {}; h.energy = 10; h.gold = 100; h.servants = h.servants || [];
    const pile = (h.deck || []).filter(x => x.key !== k).slice(0, 8).map(x => ({...x, id:uid++}));
    h.draw = pile.length >= 5 ? pile : Array.from({length:8}, () => newCard(Object.keys(CARDS).find(z => CARDS[z].char === h.key && CARDS[z].type === 'attack' && !CARDS[z].token && !z.startsWith('__')) || Object.keys(CARDS).find(z => CARDS[z].type === 'attack'))); h.discard = []; h.hand = [c];
    const sEnergy = stats(c).cost, E0 = snapE(), hs0 = {...h.status}, hp0 = h.hp, bl0 = h.block, gold0 = h.gold;
    const tgt = (d.type === 'block' || (d.type === 'skill' && !(stats(c).dmg > 0))) && heroTargetable && false ? h : S.enemies[0];
    const t0 = Date.now(); FASTFWD = true;
    let to = null; const guard = new Promise(r => to = setTimeout(() => r('TIMEOUT'), 5000));
    const res = await Promise.race([playCard(h, 0, tgt).then(() => 'ok'), guard]); clearTimeout(to);
    if(res === 'TIMEOUT'){ rec.timeout = true; S.waiting = false; }
    for(let i = 0; i < 100 && busy(); i++) await new Promise(r => setTimeout(r, 10));
    if(busy()){ rec.timeout = true; }
    FASTFWD = false;
    const E1 = snapE();
    rec.dmg = E0.reduce((s, e, i) => s + (e.hp - E1[i].hp) + (e.block - E1[i].block < 0 ? 0 : 0), 0);
    rec.dmgPer = E0.map((e, i) => e.hp - E1[i].hp);
    rec.eBlock = E1.map(e => e.block);
    rec.stE = E0.map((e, i) => sumSt(e.st, E1[i].st));
    rec.stH = sumSt(hs0, h.status);
    rec.blk = h.block - bl0; rec.heal = h.hp - hp0; rec.hand = h.hand.length; rec.energyAfter = h.energy; rec.cost = sEnergy; rec.gold = h.gold - gold0;
    rec.dead = E1.map(e => e.dead);
    rec.txt = clean(cardDesc(c));
  } catch(e){ rec.err = String(e && e.stack || e).slice(0, 1200); FASTFWD = false; }
  rec.errs = __errs.slice(e0).slice(0, 3); rec.ms = 0;
  return rec; };
window.__acSpecInfo = () => { const h = Object.values(S.heroes)[0]; return {spec:h.spec, hero:h.hero, name:h.name}; };
window.__acStatusNames = () => { const m = {}; for(const [ic, nm] of GLOSS_STATUS){ for(const k of Object.keys(STATUS)){ if(STATUS[k].icon === ic) (m[nm.toLowerCase()] = m[nm.toLowerCase()] || []).push(k); } } return m; };
// Grundrauschen der Klassen-Passive: leere Karten je Typ spielen, Block/Status/Heilung messen (wird später abgezogen)
window.__acBase = async () => {
  const out = {};
  for(const t of ['skill', 'attack', 'block', 'buff']){
    const k = '__base_' + t; CARDS[k] = {name:'Base', rarity:'common', cost:0, type:t, char:Object.values(S.heroes)[0].hero === true ? undefined : undefined, ...(t === 'attack' ? {dmg:10, hits:1} : {}), art:() => ''};
    out[t] = await __acPlay(k, 0);
  }
  return out; };

// Zustand sichern/wiederherstellen, damit Karten sich nicht gegenseitig beeinflussen (DOM-/Funktionswerte werden nicht angefasst)
const cl = v => { try { return structuredClone(v); } catch(e){ return Symbol.for('skip'); } };
const SK = Symbol.for('skip');
const clObj = o => { const r = {}; for(const k of Object.keys(o)){ const c = cl(o[k]); if(c !== SK) r[k] = c; else r[k] = SK; } return r; };
window.__acSnap = () => { const h = Object.values(S.heroes)[0];
  while(S.enemies.length < 3) S.enemies.push({...S.enemies[0], status:{}, id:'t' + S.enemies.length});
  window.__snap = {h:clObj(h), e:S.enemies.map(clObj), S:{}}; for(const k of Object.keys(S)){ if(k === 'heroes' || k === 'enemies') continue; window.__snap.S[k] = cl(S[k]); } };
window.__acRestore = () => { const h = Object.values(S.heroes)[0]; const sn = window.__snap;
  const rs = (o, c) => { for(const k of Object.keys(o)) if(!(k in c)) delete o[k]; for(const k of Object.keys(c)){ if(c[k] === SK) continue; o[k] = cl(c[k]); } };
  rs(h, sn.h); S.enemies.forEach((e, i) => { if(sn.e[i]) rs(e, sn.e[i]); });
  for(const k of Object.keys(sn.S)){ if(sn.S[k] === SK) continue; try { S[k] = cl(sn.S[k]); } catch(e){} }
  S.phase = 'hero'; S.actor = h; S.waiting = false; S.selected = null; };

window.__acOvf = (c) => {   // echte Karte rendern, Textüberlauf messen
  let host = document.getElementById('__acHost'); if(!host){ host = document.createElement('div'); host.id = '__acHost'; host.style.cssText = 'position:fixed;left:-3000px;top:0;display:flex;z-index:-1'; document.body.append(host); }
  const old = CD_BUILD; CD_BUILD = true; let el; try { el = makeCard(c); } finally { CD_BUILD = old; }
  el.style.position = 'relative'; el.style.left = el.style.top = 'auto'; el.style.margin = '0'; el.style.transform = 'none'; host.append(el);
  const q = s => el.querySelector(s); const d = q('.cdesc'), n = q('.cname'), cr = el.getBoundingClientRect();
  const r = {desc:d ? d.scrollHeight - d.clientHeight : 0, name:n ? n.scrollWidth - n.clientWidth : 0, h:Math.round(cr.height), descBottom:d ? Math.round(d.getBoundingClientRect().bottom - cr.top) : 0, sockTop:q('.sockets') ? Math.round(q('.sockets').getBoundingClientRect().top - cr.top) : 0};
  if(d){ const kids = d.getBoundingClientRect(); r.out = Math.round(Math.max(...[...d.querySelectorAll('*')].map(x => x.getBoundingClientRect().bottom), kids.bottom) - kids.bottom); }
  el.remove(); return r; };
