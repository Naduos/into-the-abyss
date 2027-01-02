/* ===== 22.12. (Grafiker): Gewinn-/Verlust-Anzeige der Events, ein Bausteinset fuer alles =====
   Was ein Held durch eine Event-Option bekommt oder verliert, laeuft ueber DIESE Bausteine, alle in derselben Bewegungssprache und zur selben Zeit (nicht nacheinander):
     Karte, Edelstein  Plopp 0,6 -> 1,06 -> 1 mit leisem Schein in Seltenheitsfarbe, kurzer Halt, Bogenflug zum Inventar-Knopf, Knopf tippt an (1,6 s Zeitleiste, mit EVTEMPO etwa 2,7 s echt, je weiteres Stueck 70 ms versetzt; 26.12. auf Nutzerwunsch deutlich laenger sichtbar)
     Gold              derselbe Plopp, dann Muenzen zum Goldzaehler; Ausgaben fallen nach unten weg
     Upgrade, Foil     Karte ploppt, ein Hammerschlag bzw. ein Schimmer, neue Fassung, Flug zum Inventar
     Verlust           Karte zerfaellt zu Asche (oder wird weggegeben: lost:'give')
     HP                alle Helden nebeneinander, Wert laeuft zuegig, nach 0,93 s wieder weg
     Hinweise          schmale Leiste unten, blockiert nichts und verlaengert nichts
   Eingang: gxEvShow(Schnappschuss, {title, col, theme, notes, lost, rocks}) ueber GXE(GXS(), ...); Aktionen ohne eigenes GXE vergleicht ev2HeroCheck automatisch.
   Zeitleiste und Partikel: Motor aus evoptfx.js (EVOFX; Spieltempo, reduzierte Bewegung, Aufnahme-Uhr). Nur Optik: nur eigene Helden, kein Spielzustand, kein rng(). */
const EVGAIN = (() => {
const DK = '#140b1c', X = () => EVOFX, {ease, cl, seg} = EVOFX;
const RARC = r => (RARITY[r] || RARITY.common).color;
const POP = 200, HOLD = 1250, FLY = 360, GAP = 70, HPD = 1200, TOT = HOLD + FLY;   // ms bei Spieltempo 1
let until = 0, pre = null, click = null, relic = null;

/* ---------------------------------------------------------------- Schnappschuss: merkt sich auch Upgrade/Foil je Karte */
gxSnap = function(){ return (S.party || []).map(id => S.heroes[id]).filter(Boolean).map(h => ({h, hp:h.hp, mx:h.maxHp, gold:h.gold, gems:new Map(h.gems.map(g => [g.id, g])), deck:new Map(h.deck.map(c => [c.id, {c, up:!!c.upgraded, foil:!!c.foil}]))})); };
function diff(snap, give){
  const D = {bars:[], items:[]}, own = (snap || []).filter(s => mine(s.h.id)), many = own.length > 1;
  for(const s of own){ const h = s.h, tag = many ? h : null;
    if(h.hp !== s.hp || h.maxHp !== s.mx) D.bars.push({h, a:s.hp, b:h.hp, ma:s.mx, mb:h.maxHp});
    s.deck.forEach((o, id) => { if(!h.deck.some(x => x.id === id)) D.items.push({k:'lost', c:o.c, tag}); });
    const add = new Map();
    for(const c of h.deck){ const o = s.deck.get(c.id);
      if(!o){ const key = c.key + (c.upgraded ? '+' : '') + (c.foil ? 'f' : ''), g = add.get(key); if(g) g.n++; else { const it = {k:'card', c, n:1, tag}; add.set(key, it); D.items.push(it); } }
      else if(!o.up && c.upgraded || !o.foil && c.foil) D.items.push({k:!o.foil && c.foil ? 'foil' : 'up', c, old:{...c, upgraded:o.up, foil:o.foil}, tag}); }
    if(give) s.gems.forEach((g, id) => { if(!h.gems.some(x => x.id === id)) D.items.push({k:'gem', g, tag, give:true}); });
    for(const g of h.gems) if(!s.gems.has(g.id)) D.items.push({k:'gem', g, tag});
    if(h.gold !== s.gold) D.items.push({k:'gold', v:h.gold - s.gold, tag}); }
  return D;
}

/* ---------------------------------------------------------------- Bauteile */
const div = (css, html = '') => { const d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html; return d; };
const box = (w, h, html) => div(`position:absolute;left:${-w / 2}px;top:${-h / 2}px;width:${w}px;height:${h}px;transform-origin:50% 50%`, html);
const TXT = `font-family:'Abyss Serif',Georgia,serif;font-weight:700;text-shadow:0 2px 0 ${DK},0 0 6px ${DK},0 0 3px ${DK};white-space:nowrap;text-align:center`;
const cardIn = (w, c) => { const e = makeCard(c); e.style.margin = '0'; e.style.position = 'absolute'; e.style.left = '0'; e.style.top = '0'; e.classList.remove('pickable'); w.appendChild(e); requestAnimationFrame(() => { try { fitCardDesc(e); } catch(x){} }); return e; };
const label = (html, y) => { const l = div(`position:absolute;left:50%;top:${y}px;transform:translateX(-50%);${TXT};font-size:17px;line-height:1.25`, html); return l; };
const tagHTML = h => h ? `<small style="display:block;font:700 13px Inter,sans-serif;color:#e8dcc8;opacity:.95">${h.name}</small>` : '';
const mid = el => { const r = el && el.getBoundingClientRect(); return r && r.width ? {x:r.left + r.width / 2, y:r.top + r.height / 2} : null; };
const TGT = k => (k === 'gold' && mid(document.getElementById('hudGold'))) || mid(document.getElementById('invBtn')) || {x:innerWidth - 70 * innerWidth / 1280, y:24};
const tap = k => { const el = (k === 'gold' && mid(document.getElementById('hudGold')) && document.getElementById('hudGold')) || document.getElementById('invBtn');
  if(el && el.animate && !X().calm()) el.animate([{transform:'scale(1)'}, {transform:'scale(1.12)', offset:.35}, {transform:'scale(1)'}], {duration:200 / X().speed(), easing:'ease-out'}); };
const arc = (a, b, q, lift) => ({x:a.x + (b.x - a.x) * q, y:a.y + (b.y - a.y) * q - lift * 4 * q * (1 - q)});
const popS = t => t < POP * .6 ? .6 + .46 * ease.out(t / (POP * .6)) : 1.06 - .06 * ease.sm(cl((t - POP * .6) / (POP * .4)));

/* ein Stueck auf der Buehne: Plopp am Platz, Halt, Flug. it.tick(t) fuer Zusaetze waehrend des Halts */
function place(c, it, el, at, x, y, s, o = {}){
  const from = o.from, hold = o.hold || HOLD, fly = o.fly !== false, tg = fly && (it.to || TGT(it.k)), still = X().calm(), d = fly && !still ? hold + FLY : hold + 120, lift = 70 * c.z;
  c.domEl(el, at, d, (e, p, t) => {
    let px = x, py = y, k = s, r = 0, a = cl(t / 70);
    if(still) a = Math.min(cl(t / 100), cl((d - t) / 100));
    else if(from && !o.stay){ const q = ease.out(cl(t / 190)); px = from.x + (x - from.x) * q; py = from.y + (y - from.y) * q; k = (from.s || s) + (s - (from.s || s)) * q; k *= 1 + .06 * Math.sin(Math.PI * cl(t / 230)); }
    else if(o.stay){ k *= 1 + .07 * Math.sin(Math.PI * cl(t / 190)); a = 1; }
    else k *= popS(t);
    if(!still && t > hold){ const q = cl((t - hold) / FLY);
      if(fly){ const u = q * q * (2.2 - 1.2 * q), P = arc({x:px, y:py}, tg, u, lift); px = P.x; py = P.y; r = 14 * u; k *= 1 - .84 * u; a = 1 - seg(q, .86, 1); }
      else { a = 1 - q * 2.5; py -= 14 * q; } }
    if(e.lab) e.lab.style.opacity = String(1 - seg(t, hold - 60, hold + 50));
    if(o.tick) o.tick(e, t);
    e.style.opacity = String(cl(a)); e.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) rotate(${r.toFixed(1)}deg) scale(${k.toFixed(3)})`; });
  if(fly && !still){ c.at(at + hold, () => X().snd('fly')); c.at(at + d - 20, () => { if(!it.to) tap(it.k); X().snd('tap'); }); c.burst(tg.x, tg.y, {s:at + d - 30, n:6, shape:'spark', cols:[it.col, '#fff'], spd:110 * c.z, size:3.5 * c.z, life:240, front:true}); }
  return at + d;
}
const shine = (c, x, y, col, s, r, d = 640) => { c.glow(x, y, r * c.z, col, s, d, .5); };

/* Karte / Edelstein / Gold / Fundstueck */
const wrapEl = (...ch) => { const w = div('position:absolute;left:0;top:0;width:0;height:0'); ch.forEach(x => x && w.appendChild(x)); return w; };
const MAKE = {
  card(c, it, at, x, y, s, o){
    it.col = RARC((cardD(it.c) || {}).rarity); if((cardD(it.c) || {}).type === 'curse') it.col = '#a04ae0';
    const b = box(140, 214); cardIn(b, it.c); if(it.n > 1) b.appendChild(div(`position:absolute;right:-12px;top:-12px;min-width:34px;padding:3px 7px;border-radius:17px;background:#2a1a3a;border:3px solid ${DK};${TXT};font-size:20px;color:#fff`, '×' + it.n));
    const w = wrapEl(b); if(it.tag) w.appendChild(w.lab = label(tagHTML(it.tag), 113));
    if(!o.stay) shine(c, x, y, it.col, at, 190 * s); c.snd(at, 'pop'); return place(c, it, w, at, x, y, s, o); },
  gem(c, it, at, x, y, s, o){ const g = it.g; it.col = g.rune ? '#c9a8ff' : gemColor(g);
    const rn = g.rune ? '' : RARITY[gemRarity(g)].name, rar = g.rune ? '#c9a8ff' : RARC(gemRarity(g)), nm = g.rune ? RUNE_TYPES[g.type].name : gemTitle(g).replace(rn + ' ', '');
    const w = wrapEl(box(96, 96, gemSVG(g, 96))); w.appendChild(w.lab = label(`<small style="display:block;font:700 12px Inter,sans-serif;letter-spacing:.6px;color:${rar}">${rn || 'Rune'}</small><span style="color:#fff2d8">${nm}</span>${tagHTML(it.tag)}`, 52));
    shine(c, x, y, it.col, at, 120 * s); c.snd(at, it.give ? 'pop' : 'gem'); return it.give ? give(c, w, at, x, y, s) : place(c, it, w, at, x, y, s, o); },
  gold(c, it, at, x, y, s, o){ const up = it.v > 0; it.col = '#ffd35a';
    const w = wrapEl(box(56, 56, `<div style="display:grid;place-items:center;width:56px;height:56px">${coinIcon.replace(/width="[\d.]+"/, 'width="56"').replace(/height="[\d.]+"/, 'height="56"')}</div>`)); w.appendChild(w.lab = label(`<span style="font-size:28px;color:${up ? '#ffd770' : '#ff8a7a'}">${up ? '+' : '−'}${Math.abs(it.v)}</span>${tagHTML(it.tag)}`, 32));
    if(up) shine(c, x, y, it.col, at, 110 * s); c.snd(at, up ? 'sfx:coin' : 'sfx:coinloss');
    if(!up || X().calm()){ const h = 560; place(c, it, w, at, x, y, s, {hold:h, fly:false}); if(!up && !X().calm()) c.burst(x, y, {s:at + h - 60, n:5, shape:'coin', cols:['#ffc83a'], spd:120, dir:Math.PI / 2, spread:1.6, size:7 * c.z, life:300, grav:900, front:true}); return at + h + 120; }
    const h = HOLD - 60, tg = it.to || TGT('gold'); place(c, it, w, at, x, y, s, {hold:h, fly:false});
    for(let j = 0; j < 6; j++){ const ox = (j - 2.5) * 9 * c.z, oy = (j % 2 ? 8 : -8) * c.z; c.draw(at + h - 40 + j * 24, FLY - 20, (g, p, t) => { const u = p * p * (2.2 - 1.2 * p), P = arc({x:x + ox, y:y + oy}, tg, u, (60 + j * 8) * c.z); g.translate(P.x, P.y); g.globalAlpha = Math.min(cl(p / .08), 1 - seg(p, .9, 1)); SH_coin(g, (9 - 3 * u) * c.z, j, t); }, true); }
    c.at(at + h + 30, () => X().snd('fly')); const e = at + h - 40 + FLY; c.at(e, () => { if(!it.to) tap('gold'); X().snd('sfx:coinclink'); }); c.burst(tg.x, tg.y, {s:e, n:6, shape:'spark', cols:['#ffd35a', '#fff'], spd:110 * c.z, size:3.5 * c.z, life:240, front:true});
    return e + 100; },
  relic(c, it, at, x, y, s, o){ it.col = it.col || '#ffcf6a'; const b = box(it.w, it.h, it.html), w = wrapEl(b); w.appendChild(w.lab = label(`<span style="color:${it.col}">${it.name}</span><small style="display:block;font:600 14px Inter,sans-serif;color:#f0e6d8">${it.line}</small>${tagHTML(it.tag)}`, it.h / 2 + 8));
    shine(c, x, y, it.col, at, 130 * s); c.snd(at, 'gem2'); return place(c, it, w, at, x, y, s, o); },
  lost(c, it, at, x, y, s, o){ const b = box(140, 214); cardIn(b, it.c); const w = wrapEl(b); if(o.give){ it.col = '#f0c070'; c.snd(at, 'pop'); return give(c, w, at, x, y, s); }
    return ash(c, w, b, at, x, y, s, true, o.sand); },
  up:(c, it, at, x, y, s, o) => change(c, it, at, x, y, s, o, 'up'), foil:(c, it, at, x, y, s, o) => change(c, it, at, x, y, s, o, 'foil'),
};
/* weggegeben (Pfandleiher, Feen): ploppt auf und zieht nach oben davon */
function give(c, w, at, x, y, s){
  c.domEl(w, at, 860, (e, p, t) => { const q = ease.in(seg(t, 480, 860)); if(w.lab) w.lab.style.opacity = String(1 - seg(t, 430, 550)); e.style.opacity = String(Math.min(cl(t / 70), 1 - seg(q, .6, 1))); e.style.transform = `translate(${x}px,${(y - 260 * c.z * q).toFixed(1)}px) rotate(${(-8 * q).toFixed(1)}deg) scale(${(s * popS(t) * (1 - .5 * q)).toFixed(3)})`; });
  c.snd(at + 500, 'fly'); return at + 860; }
const SH_coin = (g, s, j, t) => EVOFX.SH.coin(g, s, '', {ph:j, sp:.02}, t);

/* Karte zerfaellt: verkohlt, sinkt, Flocken */
function ash(c, w, b, at, x, y, s, pop, sand){
  const ov = div(`position:absolute;inset:0;border-radius:10px;background:${sand ? '#c89a50' : '#1a0e0a'};opacity:0`); b.appendChild(ov); const t0 = pop ? 400 : 30, D = t0 + 380, cols = sand ? ['#e8c070', '#b88a40', '#8a6a30'] : ['#3a2414', '#140a04', '#ff7a2a', '#6a5a4a'];
  c.domEl(w, at, D, (e, p, t) => { const q = seg(t, t0, D); ov.style.opacity = String(.85 * cl(q * 2)); e.style.opacity = String((pop ? cl(t / 70) : 1) * (1 - ease.in(q))); e.style.transform = `translate(${x}px,${(y + (sand ? 54 : 22) * c.z * ease.in(q)).toFixed(1)}px) scale(${(s * (pop ? popS(t) : 1) * (1 - .06 * q)).toFixed(3)})`; });
  c.burst(x, y, {s:at + t0 + 50, n:26, shape:'grain', cols, spd:120 * c.z, jx:62 * s, jy:96 * s, size:5 * c.z, life:360, stagger:90, dir:sand ? Math.PI / 2 : -Math.PI / 2, spread:2.4, grav:sand ? 420 : -60, front:true});
  c.snd(at + t0, 'ash'); return at + D;
}
/* Upgrade (Hammerschlag) / Foil (Schimmer) / Anomalie (Farbwirbel): alte Fassung -> neue Fassung -> Inventar */
function change(c, it, at, x, y, s, o, kind){
  const HIT = kind === 'rift' ? 600 : 230, hold = o.hold || HIT + (kind === 'rift' ? 680 : 580), b = box(140, 214), old = it.oldEl || null; it.col = kind === 'up' ? '#ffcf4a' : kind === 'foil' ? '#ff9ad8' : RARC(it.rar);
  if(old){ old.style.margin = '0'; old.style.position = 'absolute'; old.style.left = old.style.top = '0'; b.appendChild(old); } else cardIn(b, it.old);
  const ob = b.firstElementChild;
  const nb = div('position:absolute;inset:0;opacity:0'); b.appendChild(nb); if(it.c) cardIn(nb, it.c);
  const fl = div('position:absolute;inset:-3px;border-radius:12px;background:#fff6dc;opacity:0'); b.appendChild(fl);
  const w = wrapEl(b); if(it.tag || kind === 'rift') w.appendChild(w.lab = label(kind === 'rift' ? '' : tagHTML(it.tag), kind === 'rift' ? 122 : 113)); if(kind === 'rift' && o.cap){ w.lab.innerHTML = o.cap; w.lab.firstChild.style.opacity = '0'; } it.nb = nb;
  c.snd(at, 'pop'); shine(c, x, y, it.col, at + HIT - 40, 200 * s, 460);
  const tick = (e, t) => { const u = t - HIT; nb.style.opacity = String(cl(u / 60)); if(ob) ob.style.visibility = u >= 60 ? 'hidden' : ''; /* alte Karte ganz weg: ihre runde Energiekugel schaute sonst hinter einer Flamme hervor */ fl.style.opacity = String(u < 0 ? 0 : .4 * (1 - cl(u / 190)));
    if(o.cap && w.lab) w.lab.firstChild.style.opacity = String(cl((u - 80) / 160));
    const j = kind === 'rift' ? (t > 160 && t < HIT ? 1 : 0) : 0, hit = kind === 'up' && u > 0 && u < 130 ? Math.sin(u / 130 * Math.PI) : 0; b.style.transform = `translate(${(Math.sin(t * .5) * 2 * j).toFixed(1)}px,${(5 * hit).toFixed(1)}px) scale(${1 + .015 * hit},${1 - .035 * hit})`; };
  const end = place(c, it, w, at, x, y, s, {...o, hold, tick});
  if(!X().calm()){
    if(kind === 'up'){ const hs = .95 * s, hm = div('position:absolute;left:-214px;top:-35px;width:220px;height:70px;transform-origin:214px 35px', GX_HAMMER), px = x + 176 * s, py = y + 60 * s;
      c.domEl(hm, at + 40, HIT + 110, (e, p, t) => { t += 40; const a = t < HIT - 70 ? 78 + 16 * ease.sm(seg(t, 60, HIT - 70)) : t < HIT ? 94 - 78 * ease.in(seg(t, HIT - 70, HIT)) : 16 + 16 * ease.out(seg(t, HIT, HIT + 90)); e.style.opacity = String(Math.min(seg(t, 40, 110), 1 - seg(t, HIT + 60, HIT + 150))); e.style.transform = `translate(${px}px,${py}px) scale(${hs}) rotate(${a.toFixed(1)}deg)`; });
      c.ring(x, y, 20 * s, 150 * s, 'rgba(255,214,120,.8)', 5, at + HIT, 300, true); c.burst(x + 4, y + 4, {s:at + HIT, n:18, shape:'spark', cols:['#ffcf4a', '#fff2c0', '#ff9a3a'], spd:330 * c.z, size:4.5 * c.z, life:380, grav:600, front:true}); c.snd(at + HIT - 10, 'sfx:hammer'); c.snd(at + HIT + 60, 'chime'); }
    if(kind === 'foil'){ const sw = div('position:absolute;inset:0;border-radius:10px;overflow:hidden', '<i style="position:absolute;top:-20%;left:0;width:70%;height:140%;background:linear-gradient(100deg,transparent,rgba(255,154,216,.5),rgba(255,243,160,.55),rgba(154,216,255,.5),transparent)"></i>'), i = sw.firstChild; b.appendChild(sw); i.style.transform = 'translateX(-130%)';
      const pt = c.draw; pt(at + 90, 330, (g, p) => { i.style.transform = `translateX(${(-130 + 330 * ease.sm(p)).toFixed(0)}%) skewX(-12deg)`; });
      c.burst(x, y, {s:at + HIT, n:18, shape:'spark', cols:['#ff9ad8', '#fff3a0', '#9ad8ff', '#fff'], spd:290 * c.z, size:4.5 * c.z, life:420, front:true}); c.snd(at + 110, 'swish'); c.snd(at + HIT, 'chime'); } }
  return end;
}

/* Halt einer veraenderten Karte (26.12. Nutzer): at = Beginn, hit = Umschlag, hold = Ende des Halts (alles Zeitleiste). Frueher weiter: Zeitleiste springt ans Ende des Halts, wartende Banner und Kartenwahlen ziehen mit */
const flush = () => document.querySelectorAll('.gx-hold').forEach(e => e.gxGo && e.gxGo());   // eine neue Verwandlung loest die alte ab
function halt(at, hit, hold, y, min = 0){
  const fin = X().t + at + hold, sp = X().speed();
  gxHold(Math.max((at + hit + 100) / sp, min), () => { const d = fin - X().t; if(d <= 0) return; X().step(d); const ms = d / sp; gxEvUntil -= ms; if(pickT) holdPick(Math.max(0, pickT - performance.now() - ms)); }, y);
}
/* HP-Leisten: alle Helden nebeneinander */
const BCOL = {crimson:'#ff4a5a', thorns:'#7dd87a', snow:'#e8f4ff', sand:'#e8c070', blades:'#e8edf4', curse:'#b06aff', smoke:'#c58aff', crystal:'#8fe8ff', steam:'#f0e6d8', boom:'#ff9a4a', gold:'#ffd35a'};
function bars(c, L, at, y, cfg){
  const n = L.length, dmx = L.filter(q => q.mb !== q.ma), w = dmx.some(q => q.b !== q.a && q.b - q.a !== q.mb - q.ma) ? 350 : dmx.length ? 300 : 262, gap = 16, s = Math.min(c.z * 1.08, (c.W * .94) / (n * w + (n - 1) * gap)), still = X().calm(); let loss = 0, gain = 0;
  L.forEach((q, i) => { const d = q.b - q.a, dm = q.mb - q.ma, up = d > 0 || (!d && dm > 0), x = c.W / 2 + (i - (n - 1) / 2) * (w + gap) * s; up ? gain++ : loss++;
    const txt = [d && !(dm && d === dm) ? `${d > 0 ? '+' : '−'}${Math.abs(d)} HP` : '', dm ? `${dm > 0 ? '+' : '−'}${Math.abs(dm)} max HP` : ''].filter(Boolean).join(', '), col = up ? '#8dff9a' : '#ff8a7a';
    const e = wrapEl(box(w, 62, `<div style="position:absolute;inset:0;border-radius:14px;background:linear-gradient(#33263f,#1d1428);border:3px solid ${DK};box-shadow:0 6px 14px rgba(0,0,0,.45)"></div>
      <div style="position:absolute;left:8px;top:8px;width:44px;height:44px;border-radius:10px;overflow:hidden;background:#120b1a;display:grid;place-items:center">${heroPortrait(q.h.id, 44, true)}</div>
      <div style="position:absolute;left:62px;top:6px;right:10px;display:flex;justify-content:space-between;align-items:baseline;gap:8px"><b style="${TXT};font-size:15px;color:#f4e8d0;overflow:hidden;text-overflow:ellipsis">${q.h.name}</b><b class="dl" style="${TXT};font-size:16px;color:${col}">${txt}</b></div>
      <div style="position:absolute;left:62px;right:10px;bottom:8px;height:20px;border-radius:8px;background:#120a12;border:2px solid ${DK};overflow:hidden"><i class="ch" style="position:absolute;inset:0;transform-origin:0 50%;background:${up ? 'rgba(141,255,154,.55)' : '#ffd9a0'}"></i><i class="fi" style="position:absolute;inset:0;transform-origin:0 50%;background:linear-gradient(#ff7a68,#c22c34)"></i><span style="position:absolute;inset:0;display:grid;place-items:center;font:800 13px Inter,sans-serif;color:#fff;text-shadow:0 1px 2px #000,0 0 3px #000"></span></div>`)), F = e.querySelector('.fi'), C = e.querySelector('.ch'), T = e.querySelector('span:last-child'), dl = e.querySelector('.dl');
    const f0 = cl(q.a / q.ma), f1 = cl(q.b / q.mb); let shown = '';
    c.domEl(e, at, HPD, (el, p, t) => { const v = still ? 1 : ease.sm(seg(t, 110, 520)), lag = still ? 1 : ease.sm(seg(t, 330, 680)), hp = Math.round(q.a + d * v), mx = Math.round(q.ma + dm * v), a = Math.min(cl(t / 110), cl((HPD - t) / 160)), sh = !still && !up && t > 90 && t < 230 ? Math.sin(t * .14) * 3 * (1 - (t - 90) / 140) : 0;
      F.style.transform = `scaleX(${(f0 + (f1 - f0) * v).toFixed(4)})`; C.style.transform = `scaleX(${(up ? f1 : f0 + (f1 - f0) * lag).toFixed(4)})`; const tx = `${hp} / ${mx}`; if(tx !== shown) T.textContent = shown = tx;
      dl.style.transform = `scale(${still ? 1 : (t < 90 ? .7 : .7 + .3 * ease.back(cl((t - 90) / 130))).toFixed(3)})`; dl.style.opacity = String(cl((t - 70) / 60));
      el.style.opacity = String(a); el.style.transform = `translate(${(x + sh * s).toFixed(1)}px,${(y + (still ? 0 : 12 * (1 - ease.out(cl(t / 120))) - 8 * cl((t - HPD + 160) / 160)) * s).toFixed(1)}px) scale(${(s * (.94 + .06 * ease.out(cl(t / 120)))).toFixed(3)})`; });
    if(!still){ const bx = x + (-w / 2 + 62 + (w - 72) * f1) * s, by = y + 22 * s;
      if(cfg.rocks) for(let j = 0; j < 3; j++){ const rx = x + (j - 1) * 66 * s, pts = [0, 1, 2, 3, 4, 5].map(k => [k * 1.05 + j, .75 + ((k * 7 + j * 3 + i) % 5) * .06]); c.draw(at + j * 50, 190, (g, p) => { g.translate(rx + p * 10, y - 190 * s * (1 - ease.in(p)) - 26 * s); g.rotate(p * 2 + j); g.globalAlpha = Math.min(cl(p * 6), 1); EVOFX.SH.rock(g, (13 + (j === 1 ? 6 : 0)) * s, ['#8a7a6a', '#6e6258', '#9a8a76'][j], {pts}); }, true);
        c.burst(rx, y - 24 * s, {s:at + 180 + j * 50, n:5, shape:'rock', cols:['#8a7a6a', '#6e6258'], spd:190 * s, size:4 * s, life:320, dir:-Math.PI / 2, spread:2.6, grav:800, front:true}); }
      if(up) c.burst(x + 26 * s, by, {s:at + 110, n:9, shape:'mote', cols:['#8dff9a', '#e0ffd8'], spd:120 * s, dir:-Math.PI / 2, spread:.7, jx:80 * s, size:3 * s, life:400, stagger:160, front:true});
      else c.burst(bx, by, {s:at + 100, n:10, shape:cfg.theme === 'crimson' ? 'drop' : cfg.theme === 'crystal' ? 'shard' : cfg.theme === 'snow' ? 'flake' : 'spark', cols:[BCOL[cfg.theme] || '#ff8a7a', '#ff6a5a'], spd:170 * s, size:4 * s, life:360, grav:420, stagger:140, front:true}); } });
  if(cfg.rocks){ c.shake(6, at + 180, 260); c.snd(at + 180, 'slam'); }
  if(loss) c.snd(at + 90, 'hurt'); if(gain) c.snd(at + 90, 'heal');
  return at + HPD;
}

/* Hinweise: schmale Leiste unten, eigene Ebene (haelt weder die Zeitleiste noch das automatische Weitergehen auf) */
let nt = null;
function note(title, lines, col){
  if(!title && !lines.length) return; if(nt) nt.remove();
  const z = Math.min(innerWidth / 1280, innerHeight / 720), T = (1500 + 550 * Math.max(0, lines.length - 1)) / X().speed(), n = nt = div(`position:fixed;left:50%;bottom:${Math.round(26 * z)}px;z-index:9995;pointer-events:none;transform-origin:50% 100%;padding:9px 20px 10px;border-radius:13px;background:linear-gradient(rgba(46,34,58,.95),rgba(24,17,34,.95));border:3px solid ${DK};box-shadow:0 6px 16px rgba(0,0,0,.45);text-align:center;opacity:0;max-width:760px;width:max-content`,
    (title ? `<b style="display:block;${TXT};font-size:18px;color:${col}">${title}</b>` : '') + lines.map(l => `<span style="display:block;font:600 15px/1.35 Inter,sans-serif;color:#f0e8dc">${l}</span>`).join(''));
  n.className = 'evg-note'; document.body.appendChild(n); const M = (y, s) => `translate(-50%,${y}px) scale(${(z * s).toFixed(3)})`, a = 140 / T, b = 1 - 180 / T;
  const an = n.animate([{opacity:0, transform:M(14, .94)}, {opacity:1, transform:M(0, 1), offset:a}, {opacity:1, transform:M(0, 1), offset:b}, {opacity:0, transform:M(6, 1)}], {duration:T, easing:'ease-out', fill:'both'}); const rm = () => { n.remove(); if(nt === n) nt = null; }; an.onfinish = rm; setTimeout(rm, T + 400);
}

/* ---------------------------------------------------------------- Ablauf */
const W0 = {card:158, lost:158, up:158, foil:158, gem:172, gold:150, relic:190}, H0 = {card:214, lost:214, up:214, foil:214, gem:176, gold:150, relic:190};
/* wartet gleich eine Kartenwahl auf eigene Helden? Dann stehen Gewinne und Leisten darunter */
const pickOpen = () => { const p = S.phase === 'event' && S.event && S.event.pend; return !!p && evMyHeroes().some(h => (p[h.id] || []).length); };
function show(D, cfg = {}){
  if(gxOff()) return 0;
  let L = D.items, gone = X().gone; const B = D.bars; X().gone = null; if(gone && performance.now() - gone.t < 4500) L = L.filter(i => i.k !== 'lost');
  const spot = X().takeSpot(), ck = click && performance.now() - click.t < 4500 ? click : null; click = null;
  const notes = cfg.notes || []; if(!L.length && !B.length && !notes.length && !cfg.solo) return 0;
  if(notes.length || !L.length && !B.length) note(cfg.title || '', notes, cfg.col || BCOL[cfg.theme] || '#ffd770');
  if(!L.length && !B.length) return 260;
  if(L.some(i => i.k === 'up' || i.k === 'foil')) flush();
  const c = X().ctx({}), at = Math.max(0, until - X().t - 150), wait = pickLater(), open = !wait && pickOpen(), by = open ? .7 : .46, cy = c.H * (open ? .72 : B.length && L.length ? .55 : .5); let end = at;
  if(B.length) end = Math.max(end, bars(c, B, at, L.length ? cy - (Math.max(...L.map(i => H0[i.k])) / 2 * 1.1 + 66) * c.z : c.H * by, cfg));
  /* Reihen: hoechstens 7 Stueck nebeneinander, passend verkleinert */
  const mod = L.some(i => i.k === 'up' || i.k === 'foil'), HM = mod ? 330 + GX_HOLD * X().speed() : 0;   // veraenderte Karten bleiben stehen, neue Karten daneben ebenso lange
  const rows = []; for(let i = 0; i < L.length; i += 7) rows.push(L.slice(i, i + 7)); let j = 0;
  const one = L.length === 1 ? 1.16 : L.length <= 3 ? 1.04 : .92, rs = rows.length > 1 ? .62 : 1;
  rows.forEach((R, ri) => { const tw = R.reduce((a, i) => a + W0[i.k], 0), s = Math.min(one * rs * c.z, c.W * .92 / tw); let x = c.W / 2 - tw * s / 2; const y = cy + (ri - (rows.length - 1) / 2) * 236 * s;
    for(const it of R){ const w = W0[it.k] * s, o = {}; 
      if(it.k === 'card' && ck && ck.key === it.c.key && L.filter(q => q.k === 'card').length === 1){ o.from = ck; o.stay = true; o.hold = 380; }
      else if(spot && ['card', 'gem', 'gold'].includes(it.k)) o.from = spot; else if(it.from) o.from = it.from;
      if(HM && ['up', 'foil', 'card', 'gem'].includes(it.k)){ o.hold = HM - j * GAP; o.stay = false; }
      if(it.k === 'lost'){ o.give = cfg.lost === 'give'; o.sand = cfg.theme === 'sand'; }
      const px = o.stay ? ck.x : x + w / 2, py = o.stay ? ck.y : y, ps = o.stay ? ck.s : s;
      end = Math.max(end, MAKE[it.k](c, it, at + j * GAP, px, py, ps, o)); x += w; j++; } });
  if(HM) halt(at, 330 + (L.length - 1) * GAP, HM, L.length ? cy + ((rows.length - 1) / 2 * 236 + 135) * Math.min(one * rs * c.z, 1.3) : 0);
  c.dim(wait || HM ? .72 : .3, at, end - at, '10,6,18');   // wartet eine Kartenwahl, tritt der alte Bildschirm ganz zurueck
  /* ruhiges dunkles Band hinter allem: Schrift des Events scheint nicht durch */
  const hi = L.length ? (rows.length > 1 ? 250 : Math.max(...L.map(i => H0[i.k])) * .58 + 46) * c.z : 0, y1 = L.length ? cy + hi : c.H * by + 80 * c.z, y0 = L.length ? cy - hi * .92 - (B.length ? 92 * c.z : 0) : c.H * by - 80 * c.z;
  c.draw(at, end - at, (g, p, t) => { const k = .8 * Math.min(cl(t / 90), cl((end - at - t) / 170)), f = 46 * c.z, gr = g.createLinearGradient(0, y0 - f, 0, y1 + f), w = 2 * f / (y1 - y0 + 2 * f), C = a => `rgba(18,10,28,${(a * k).toFixed(3)})`;
    gr.addColorStop(0, C(0)); gr.addColorStop(w, C(1)); gr.addColorStop(1 - w, C(1)); gr.addColorStop(1, C(0)); g.fillStyle = gr; g.fillRect(0, y0 - f, c.W, y1 - y0 + 2 * f); });
  until = X().t + end; if(wait) holdPick(end / X().speed() - 150);
  return Math.round(end / X().speed());
}
/* Kartenwahl oeffnet immer erst nach Gewinnen und Leisten: nichts verdeckt sich, und ihre Unschaerfe laeuft nicht gleichzeitig mit (Bildrate). Nur Anzeige. */
let pickT = 0;
const pickLater = () => pickOpen() && !roomScreen.querySelector('.ev2-claim');
let pickTm = 0; const holdPick = ms => { const ev = S.event; pickT = performance.now() + ms; clearTimeout(pickTm); pickTm = setTimeout(() => { pickT = 0; try { if(S.phase === 'event' && S.event === ev) ev2Show(); } catch(x){ console.error('evgain', x); } }, ms); };
{ const _c = ev2ClaimHTML; ev2ClaimHTML = function(){ return pickT > performance.now() ? '' : _c.apply(this, arguments); }; }
/* 02.01. Nutzer: ein Fluch verschwindet nie unbemerkt. Nimmt ein Event einen aus dem Deck, steht das zusaetzlich 3 s als Hinweis da (auch ohne Animationen), ausser das Ergebnisfenster nennt es schon selbst. */
const hexWeg = (snap, cfg) => { const L = []; try { if((cfg.notes || []).some(n => /Hex removed/.test(n))) return L; const many = (S.party || []).length > 1;
  for(const s of snap){ const da = new Set(s.h.deck.map(c => c.id)); let n = 0; s.deck.forEach((o, id) => { if(!da.has(id) && o.c.key === 'hex') n++; }); if(n) L.push(`${many ? s.h.name + ': ' : ''}${n} Hex removed from the deck`); } } catch(e){} return L; };
gxEvShow = function(snap, cfg = {}){ pre = null; const weg = snap ? hexWeg(snap, cfg) : [], sag = t => { if(weg.length && !PREVIEW) setTimeout(() => weg.forEach(x => toast(x)), t); }; if(gxOff() || !snap){ sag(0); return 0; } const D = diff(snap, cfg.lost === 'give'); if(relic){ D.items.unshift(relic); relic = null; } const T = show(D, cfg); sag(T || 0); return T; };

/* Aktionen ohne eigene Anzeige (Heilquelle, Altar, Waffenkammer, Karten waehlen ...): Vergleich vor dem Abschluss */
{ const _ea = eventAction; eventAction = async function(a){ try { const ev = S.event; pre = ev && a && typeof EV2 !== 'undefined' && EV2[ev.type] && ev.type !== 'fortune' && !gxOff() ? GXS() : null; } catch(x){} return _ea.apply(this, arguments); }; }
{ const _hc = ev2HeroCheck; ev2HeroCheck = async function(ev){ try { const p = pre; pre = null; if(p && ev && !gxOff()){ GXE(p, {theme:ev.type === 'altar' ? 'crimson' : '', auto:true}); } } catch(x){ console.error('evgain', x); } return _hc.apply(this, arguments); }; }
/* angeklickte Karte merken: sie fliegt von ihrem Platz los */
document.addEventListener('click', e => { try { const el = S.phase === 'event' && e.target.closest && e.target.closest('.ev2-cgrid .card'), g = el && el.parentElement; if(!g) return;
  const h = S.heroes[g.dataset.h], q = h && S.event && S.event.pend && (S.event.pend[h.id] || [])[0], i = [...g.children].indexOf(el), key = q && q.keys && q.keys[i]; if(!key) return; const r = el.getBoundingClientRect(); click = {key, x:r.left + r.width / 2, y:r.top + r.height / 2, s:r.width / 140, t:performance.now()}; } catch(x){} }, true);

/* fertiger Buddy: beim Schliessen des Fensters fliegt seine Karte ins Inventar */
document.addEventListener('click', e => { try { const ev = S.phase === 'event' && S.event; if(!ev || ev.type !== 'buddy' || ev.stage !== 'done' || !mine(ev.hero) || !(e.target.closest && e.target.closest('#evmClose')) || gxOff()) return;
  const h = S.heroes[ev.hero], c = h && h.deck.find(x => x.key === ev.cardKey), el = roomScreen.querySelector('.evm-buddy .card'); if(!c || !el) return; const r = el.getBoundingClientRect();
  click = {key:c.key, x:r.left + r.width / 2, y:r.top + r.height / 2, s:r.width / 140, t:performance.now()}; show({bars:[], items:[{k:'card', c, n:1}]}, {}); } catch(x){} }, true);

/* Waffenkammer: das Fundstueck selbst; Edelstein, Gold und HP zeigt der Vergleich danach */
gxArmoryFx = function(h, it, el, r, gem){ if(gxOff() || !el || !r || !r.width || !mine(h.id)) return; const from = {x:r.left + r.width / 2, y:r.top + r.height / 2};
  if(gem || it === 'hoard'){ X().setSpot(from.x, from.y, .5); return; }
  const A = ARMORY[it], sv = el.querySelector('svg'), z = Math.min(innerWidth / 1280, innerHeight / 720); relic = {k:'relic', w:120, h:120, html:sv ? sv.outerHTML : el.innerHTML, name:A.name, line:A.fx(), tag:null, col:A.team ? '#7ad8ff' : '#ffcf6a', from:{...from, s:Math.min(1, r.width / 120)}};
  try { const w = document.createElement('div'); w.innerHTML = relic.html; const v = w.querySelector('svg'); if(v){ v.setAttribute('width', 120); v.setAttribute('height', 120); v.style.cssText = 'width:120px;height:120px;overflow:visible'; relic.html = w.innerHTML; } } catch(x){} };
/* Mine: Einsturz */
gxRockFx = function(list){ if(gxOff() || !list.length) return; show({items:[], bars:list.map(q => ({h:q.h, a:q.from, b:q.to, ma:q.h.maxHp, mb:q.h.maxHp}))}, {rocks:true, theme:'sand', title:'Collapse!', col:'#ffb06a', notes:['The shaft caves in. The cart is gone.']}); };

/* Mine (02.01., Nutzer): schnelles Klicken grub Stufe um Stufe weiter, und nach dem Einsturz liefen die Einblendungen der verlorenen Gems noch. Ein Klick gilt nur einmal: erst wenn die Beute zu sehen war und 350 ms nicht geklickt wurde */
let grabFrei = 0, grabKlick = -1e9;
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.digbtn'); if(!b || !S.event || S.event.type !== 'mine') return; const t = performance.now(), zu = t < grabFrei || t - grabKlick < 350 || busy(); grabKlick = t; if(zu){ e.stopPropagation(); e.preventDefault(); } }, true);
/* Mine: jede neue Schicht springt aus dem Fels und fliegt in den Karren (blockiert nichts) */
{ const _r = ev2Resolve; ev2Resolve = async function(ev, v){ const dig = ev && ev.type === 'mine' && v === 'dig' && ev.cart, g0 = dig ? ev.cart.gold : 0, n0 = dig ? ev.cart.gems.length : 0; if(dig) try { X().leer(); until = 0; } catch(x){} const r = await _r.apply(this, arguments); if(dig) grabFrei = performance.now() + (ev.collapsed ? 0 : 900 / X().speed());
    try { if(dig && !gxOff() && S.event === ev && !ev.collapsed && !X().calm()) requestAnimationFrame(() => { const a = mid(document.querySelector('.digbtn .ev2-ic')), b = mid(document.querySelector('.mine-cart')); if(!a || !b) return;
      const c = X().ctx({}), z = c.z, from = {x:a.x, y:a.y, s:.4 * z}, to = {x:b.x, y:b.y - 10 * z};   // gleiches Muster wie jeder andere Gewinn, Ziel ist der Karren
      const L = ev.cart.gems.slice(n0).map(t => { const R = RARITY[RARITY_ORDER[t - 1]]; return {k:'relic', w:96, h:96, html:gemSVG({type:'damage', tier:t}, 96), name:`${R.name} gem`, line:'loaded into the cart', col:R.color, from, to}; }); if(ev.cart.gold > g0) L.push({k:'gold', v:ev.cart.gold - g0, from, to});
      const last = document.querySelector('.ev2-depth > span:last-child'); if(last) last.animate([{transform:'scale(.6)', opacity:0}, {transform:'scale(.6)', opacity:0, offset:.7}, {transform:'scale(1.12)', opacity:1, offset:.85}, {transform:'scale(1)', opacity:1}], {duration:1000 / X().speed(), easing:'ease-out'});
      c.burst(a.x, a.y, {n:12, shape:'rock', cols:['#8a7a6a', '#6e6258'], spd:210 * z, size:5 * z, life:380, dir:-Math.PI / 2, spread:2.2, grav:800, front:true}); c.snd(0, 'slam'); if(L.length) show({bars:[], items:L}, {}); }); } catch(x){} return r; }; }
/* Schmiede: ein Hammerschlag; andere Events zeigt der Vergleich; ausserhalb der Events unveraendert */
{ const _up = gxUpgradeFx; gxUpgradeFx = function(oldEl, getNew){
    const ev = S.phase === 'event' && S.event; if(gxOff()) return; if(!ev && !(performance.now() - lastEv < 900)) return _up.apply(this, arguments);
    if(ev ? EV2[ev.type] : lastEv2) return;
    gxEvUntil = Math.max(gxEvUntil, performance.now() + 500);   // der Schmied kommt erst, wenn die Karte zu sehen war (Banner warten darauf)
    X().ctx({}); let n = 0; const go = () => { const ne = getNew(); if(!ne){ if(++n < 120) setTimeout(go, 25); return; }
      flush(); const c = X().ctx({}), at = Math.max(0, until - X().t - 150), it = {k:'up', oldEl}, hold = 230 + GX_HOLD * X().speed(); const end = change(c, it, at, c.W / 2, c.H * .47, 1.5 * c.z, {hold}, 'up'); gxEvUntil = performance.now() + end / X().speed(); halt(at, 230, hold, c.H * .47 + 135 * 1.5 * c.z, ev && ev.type === 'forge' ? (at + 230) / X().speed() + 1500 : 0); ne.style.margin = '0'; it.nb.appendChild(ne); c.dim(.7, at, end - at, '10,6,18'); until = X().t + end; };
    go(); }; }
let lastEv = -1e9, lastEv2 = false;
{ const _dp = dispatch; dispatch = function(a){ try { if(a && a.t === 'ev' && S.event){ lastEv = performance.now(); lastEv2 = !!EV2[S.event.type]; } } catch(x){} return _dp.apply(this, arguments); }; }
/* Karte entfernen im Event: kurzer Zerfall am Platz */
{ const _pf = gxPoofFx; gxPoofFx = function(el){ if(gxOff() || S.phase !== 'event') return _pf.apply(this, arguments);
    try { const r = el.getBoundingClientRect(); if(!r.width) return; const c = X().ctx({}), b = box(140, 214), k = el.cloneNode(true); k.style.margin = '0'; k.style.position = 'absolute'; k.style.left = k.style.top = '0'; k.style.visibility = ''; k.style.transform = 'none'; k.classList.remove('pickable'); b.appendChild(k); ash(c, wrapEl(b), b, 0, r.left + r.width / 2, r.top + r.height / 2, r.width / (el.offsetWidth || 140), false); X().gone = {t:performance.now()}; } catch(x){} }; }

/* Anomalie: Farbwirbel durch die Seltenheiten, Blitz, neue Karte gross mit Namen. 26.12. (Nutzer): bleibt GX_HOLD ms stehen (gxHold in anim.py), ein Klick schickt sie sofort ins Inventar */
anomalyFx = function(oldC, newC){ if(gxOff()) return; flush();
  const c = X().ctx({}), at = Math.max(0, until - X().t - 150), x = c.W / 2, y = c.H * .45, s = 1.75 * c.z, rar = CARDS[newC.key].rarity, up = RARITY_ORDER.indexOf(rar), it = {k:'card', old:oldC, c:newC, rar};
  const hold = 600 + GX_HOLD * X().speed(),
    cap = `<div><span style="display:block;font-size:14px">${cardName(oldC)} became <span style="color:${RARC(rar)}">${cardName(newC)}</span></span></div>`;
  const end = change(c, it, at, x, y, s, {hold, cap}, 'rift'), N = 6, still = X().calm();
  halt(at, 600, hold, y + 146 * s);
  for(let i = 0; i < N; i++){ const ri = i === N - 1 ? up : (up + 1 + i) % RARITY_ORDER.length, col = RARC(RARITY_ORDER[ri]), t = at + 130 + i * 78; if(!still){ c.glow(x, y, 250 * s, col, t, 150, .75); c.ring(x, y, 60 * s, 170 * s, col, 5, t, 240); } c.at(t, () => { try { anomSnd('tick', {i:i * 2}); } catch(e){} }); }
  if(!still){ c.draw(at + 60, 560, (g, p, t) => { g.globalAlpha = env2(p) * .7; g.translate(x, y); g.rotate(t * .008); g.lineCap = 'round'; for(let i = 0; i < 3; i++){ g.rotate(Math.PI * 2 / 3); g.beginPath(); for(let j = 0; j <= 24; j++){ const u = j / 24, r = (70 + u * 120) * s * (1 - .25 * p); g.lineTo(Math.cos(u * 2.6) * r, Math.sin(u * 2.6) * r); } g.strokeStyle = i % 2 ? '#c9a8ff' : '#8a5aff'; g.lineWidth = 5 * c.z; g.stroke(); } });
    c.glow(x, y, 260 * s, it.col, at + 590, 420, .8); c.ring(x, y, 60 * s, 230 * s, it.col, 7, at + 600, 340, true); c.burst(x, y, {s:at + 600, n:20, shape:'spark', cols:[it.col, '#fff'], spd:380 * c.z, size:5 * c.z, life:420, front:true}); }
  c.at(at + 590, () => { try { anomSnd('reveal', {r:up}); } catch(e){} }); c.dim(.68, at, end - at, '14,8,28'); until = X().t + end; };
const env2 = p => Math.min(cl(p / .2), cl((1 - p) / .25));

return {show, diff, note, get until(){ return until; }, TOT, HPD};
})();
