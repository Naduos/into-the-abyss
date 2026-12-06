/* ===== Blende bei Event -> Lagerfeuer / Karawanen-Laden (06.12.) =====
   Der normale Raumwechsel nutzt gxRoomFx() (Iris-Blende + Whoosh, rein visuell). Das versteckte Lagerfeuer (Event 'campfire')
   und der Karawanen-Laden (Event 'escort') schalteten hart um. Nur Optik: kein Eingriff in S oder Aktionen, in allen Clients lokal gleich.
   Lagerfeuer: keine Blende mehr (06.12. abends), eigener Uebergang 'Durchs Gebuesch' unten (cfx*).
   enterRoom ruft gxRoomFx() am Anfang auf, bevor der Event-Typ feststeht: bei Event-Räumen wird sie einen Tick zurückgestellt
   und entfällt, sobald das Lagerfeuer-Banner kommt (alles synchron in enterRoom, daher sicher). */
let _rfEvEnter = false, _rfHidden = false;
{ const _gx = gxRoomFx; gxRoomFx = function(){
    if(!_rfEvEnter) return _gx.apply(this, arguments);
    if(!S.room) return;                                                   // wie im Original: erster Raum ohne Blende
    setTimeout(() => { if(!_rfHidden) try { _gx(); } catch(e){} }, 0); }; }
{ const _er = enterRoom; enterRoom = function(type){
    _rfHidden = false; _rfEvEnter = type === 'event';
    try { return _er.apply(this, arguments); } finally { _rfEvEnter = false; } }; }
{ const _bn = banner; banner = function(text){ if(text === 'A hidden campfire!') _rfHidden = true; return _bn.apply(this, arguments); }; }
{ const _cs = caravanShopOpen; caravanShopOpen = function(){ try { gxRoomFx(); } catch(e){} return _cs.apply(this, arguments); }; }

/* ===== Verstecktes Lagerfeuer: Uebergang "durchs Gebuesch" statt Blende (06.12.) =====
   Rein visuell, in jedem Client lokal gleich (fester Zufalls-Seed). Ablauf (~1,3 s):
   1) Gegen Ende des Banners schieben sich von links/rechts Zweige mit Blaettern ins Bild (Citadel: Dampfschwaden), bis alles bedeckt ist (440 ms).
   2) Unter der geschlossenen Decke wird das Lager aufgebaut (enterRoomCamp) – der Aufbau-Frame ist nie sichtbar.
   3) Die Zweige weichen zur Seite und wachsen dabei (Kamera schiebt hindurch), der Feuerschein waermt das Bild vom Feuer aus auf, Glut steigt auf (860 ms).
   Nur transform/opacity-Animationen (Compositor), kein Filter, keine Layout-Aenderung. */
let _cfxEl = null, _cfxClose = null, _cfxKill = 0;
const _cfxCss = document.createElement('style');
_cfxCss.textContent = `.cfx{position:fixed;inset:0;z-index:9990;pointer-events:none;overflow:hidden;contain:strict}
.cfx>svg{position:absolute;inset:0;width:100%;height:100%;will-change:transform}
.cfx .cfx-glow{position:absolute;left:0;top:0;width:150vmax;height:150vmax;margin:-75vmax 0 0 -75vmax;border-radius:50%;opacity:0;will-change:transform,opacity;
 background:radial-gradient(circle,rgba(255,196,110,.85) 0,rgba(255,140,50,.45) 16%,rgba(255,110,40,.16) 38%,rgba(255,100,40,0) 62%)}
.cfx .cfx-emb{position:absolute;left:0;top:0;width:7px;height:7px;margin:-3.5px;border-radius:50%;opacity:0;will-change:transform,opacity;
 background:radial-gradient(circle,#fff6c8 0,#ffc04a 40%,#ff6a1a 75%,rgba(255,90,20,0) 100%);box-shadow:0 0 6px 2px rgba(255,140,40,.55)}`;
document.head.appendChild(_cfxCss);
function _cfxRng(seed){ return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/* Eine Seite (links, Koordinaten 0..760 x 0..720); rechts = gespiegelt mit anderem Seed. Grundflaeche reicht bis x≈680 (Mitte 640) -> beide Seiten ueberlappen sicher. */
function _cfxSide(seed, cit){
  const R = _cfxRng(seed), f = n => n.toFixed(1);
  let edge = 'M-40 -40H660';
  for(let y = 0; y <= 760; y += 40) edge += `Q${f(700 + R() * 30)} ${y + 20} ${f(668 + R() * 22)} ${y + 40}`;
  edge += 'H-40Z';
  const id = 'cfx' + seed;
  if(cit){                                                                // Citadel: Dampfschwaden (Kugelwolken mit Kontur, Glanz oben)
    let puffs = '';
    for(let gx = 0; gx < 640; gx += 70) for(let gy = -20; gy < 760; gy += 62){ const x = gx + R() * 50, y = gy + R() * 40, r = 40 + R() * 30;   // hintere, dunklere Schwaden
      puffs += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#${id}q)" stroke="#07080d" stroke-width="2.5"/>`; }
    for(let i = 0; i < 40; i++){ const y = -30 + i * 20 + R() * 14, x = 580 + R() * 130, r = 26 + R() * 30;
      puffs += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#${id}p)" stroke="#0b0d14" stroke-width="3"/><path d="M${f(x - r * .5)} ${f(y - r * .5)}Q${f(x - r * .15)} ${f(y - r * .8)} ${f(x + r * .25)} ${f(y - r * .7)}" stroke="#d8dceb" stroke-opacity=".35" stroke-width="2.2" fill="none" stroke-linecap="round"/>`; }
    return `<defs><linearGradient id="${id}b" x1="0" x2="1"><stop offset="0" stop-color="#0d0f17"/><stop offset="1" stop-color="#2a3040"/></linearGradient>
<radialGradient id="${id}p" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#6a6c78"/><stop offset=".6" stop-color="#3e4150"/><stop offset="1" stop-color="#22242f"/></radialGradient>
<radialGradient id="${id}q" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#3a3d4a"/><stop offset="1" stop-color="#15171f"/></radialGradient></defs>
<path d="${edge}" fill="url(#${id}b)"/>${puffs}`;
  }
  let br = '', lv = '';
  const leaf = (x, y, a, s) => {
    const L = 34 * s, W = 13 * s, tr = `translate(${f(x)} ${f(y)}) rotate(${f(a)})`, sh = R();
    lv += `<g transform="${tr}"><path d="M0 0Q${f(L * .45)} ${f(-W)} ${f(L)} 0Q${f(L * .45)} ${f(W)} 0 0Z" fill="url(#${id}${sh < .5 ? 'l' : 'm'})" stroke="#040703" stroke-width="2.2" stroke-linejoin="round"/>`
        + `<path d="M${f(L * .12)} 0L${f(L * .86)} 0" stroke="#0a1208" stroke-width="1.4"/>`
        + (sh > .45 ? `<path d="M${f(L * .22)} ${f(-W * .42)}Q${f(L * .5)} ${f(-W * .78)} ${f(L * .78)} ${f(-W * .3)}" stroke="#9fd07a" stroke-opacity=".5" stroke-width="1.6" fill="none" stroke-linecap="round"/>` : '') + '</g>';
  };
  let bk = '';                                                            // hintere, dunklere Blattschicht ueber der ganzen Grundflaeche (Tiefe statt flacher Flaeche)
  for(let gx = 0; gx < 660; gx += 52) for(let gy = -10; gy < 740; gy += 46){
    const x = gx + R() * 40, y = gy + R() * 34, s = 1.2 + R() * .9, L = 34 * s, W = 13 * s;
    bk += `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(R() * 360)})" d="M0 0Q${f(L * .45)} ${f(-W)} ${f(L)} 0Q${f(L * .45)} ${f(W)} 0 0Z" fill="url(#${id}d)" stroke="#020402" stroke-width="2"/>`;
  }
  for(let i = 0; i < 9; i++){                                             // Zweige von links nach innen, Blaetter entlang
    const y0 = -20 + i * 92 + R() * 40, x1 = 640 + R() * 120, y1 = y0 + (R() - .5) * 120, cx = 300 + R() * 160, cy = y0 + (R() - .5) * 160;
    br += `<path d="M-40 ${f(y0)}Q${f(cx)} ${f(cy)} ${f(x1)} ${f(y1)}" stroke="#040703" stroke-width="${f(13 - i % 3 * 2)}" fill="none" stroke-linecap="round"/><path d="M-40 ${f(y0)}Q${f(cx)} ${f(cy)} ${f(x1)} ${f(y1)}" stroke="#2a1d12" stroke-width="${f(8 - i % 3 * 2)}" fill="none" stroke-linecap="round"/>`;
    for(let t = .45; t <= 1.001; t += .075){
      const x = (1 - t) * (1 - t) * -40 + 2 * t * (1 - t) * cx + t * t * x1, y = (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * cy + t * t * y1;
      leaf(x, y, -70 + R() * 60, .9 + R() * .7); leaf(x, y, 15 + R() * 60, .9 + R() * .7);
    }
    leaf(x1, y1, -15 + R() * 30, 1.3);
  }
  for(let i = 0; i < 34; i++) leaf(560 + R() * 110, -20 + i * 23 + R() * 12, (R() - .3) * 120, 1.1 + R() * .8);   // dichter Blattsaum an der Kante
  return `<defs><linearGradient id="${id}b" x1="0" x2="1"><stop offset="0" stop-color="#030603"/><stop offset=".7" stop-color="#0b150a"/><stop offset="1" stop-color="#132411"/></linearGradient>
<linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f7a2c"/><stop offset="1" stop-color="#173315"/></linearGradient>
<linearGradient id="${id}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c5c24"/><stop offset="1" stop-color="#0e2010"/></linearGradient>
<linearGradient id="${id}d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b3416"/><stop offset="1" stop-color="#07110a"/></linearGradient></defs>
<path d="${edge}" fill="url(#${id}b)"/>${bk}${br}${lv}`;
}
function _cfxBuild(){
  if(_cfxEl) _cfxEl.remove();
  const cit = typeof S !== 'undefined' && S.biome === 'citadel';
  const d = document.createElement('div'); d.className = 'cfx';
  const svg = (inner, mir) => `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><g${mir ? ' transform="translate(1280 0) scale(-1 1)"' : ''}>${inner}</g></svg>`;
  d.innerHTML = svg(_cfxSide(cit ? 71 : 17, cit), false) + svg(_cfxSide(cit ? 83 : 29, cit), true) + '<div class="cfx-glow"></div>';
  document.body.appendChild(d); _cfxEl = d;
  clearTimeout(_cfxKill); _cfxKill = setTimeout(() => { if(_cfxEl === d) _cfxDone(); }, 9000);   // Sicherung: Lauf abgebrochen -> Decke verschwindet
  return d;
}
function _cfxDone(){ const d = _cfxEl; _cfxEl = null; _cfxClose = null; if(!d) return;
  d.animate([{opacity:1}, {opacity:0}], {duration:200, fill:'forwards'}).onfinish = () => d.remove(); }
/* Phase 1: Zweige schliessen sich ueber dem Bild */
function cfxCloseIn(){
  if(gxOff()) return;
  const d = _cfxBuild(), [L, Rt] = d.querySelectorAll('svg'), k = gxK(), ez = 'cubic-bezier(.5,0,.75,.6)';
  try { AUDIO.sfx('whoosh', {d:.5, v:.22, down:true}); } catch(e){}
  _cfxClose = [L.animate([{transform:'translateX(-72%) scale(1.15)'}, {transform:'none'}], {duration:440 * k, easing:ez, fill:'both'}),
               Rt.animate([{transform:'translateX(72%) scale(1.15)'}, {transform:'none'}], {duration:440 * k, easing:ez, fill:'both'})];
  const g = d.querySelector('.cfx-glow'); g.style.transform = `translate(${innerWidth / 2}px,${innerHeight * .78}px) scale(.12)`;
  g.animate([{opacity:0}, {opacity:.75}], {duration:200 * k, delay:260 * k, fill:'both'});
}
/* Phase 3: Zweige weichen, Feuerschein + Glut */
function cfxOpen(){
  if(gxOff()) return;
  let d = _cfxEl;
  if(!d){ d = _cfxBuild(); }                                              // ohne Phase 1 (z. B. sehr hohes Tempo): Decke steht sofort
  if(_cfxClose) _cfxClose.forEach(a => { try { a.finish(); } catch(e){} });
  _cfxClose = null;
  const [L, Rt] = d.querySelectorAll('svg'), g = d.querySelector('.cfx-glow'), k = gxK();
  let fx = innerWidth / 2, fy = innerHeight * .78;
  try { const fe = document.querySelector('.cpx-fire'); if(fe){ const r = fe.getBoundingClientRect(); if(r.width){ fx = r.left + r.width / 2; fy = r.top + r.height * .7; } } } catch(e){}
  const ez = 'cubic-bezier(.42,0,.2,1)', D = 860 * k;
  L.animate([{transform:'none'}, {transform:'translateX(-58%) scale(1.45)', offset:.82}, {transform:'translateX(-78%) scale(1.6)'}], {duration:D, easing:ez, fill:'forwards'});
  Rt.animate([{transform:'none'}, {transform:'translateX(58%) scale(1.45)', offset:.82}, {transform:'translateX(78%) scale(1.6)'}], {duration:D, easing:ez, fill:'forwards'});
  g.getAnimations().forEach(a => a.cancel());
  g.animate([{transform:`translate(${fx}px,${fy}px) scale(.12)`, opacity:.75}, {transform:`translate(${fx}px,${fy}px) scale(.55)`, opacity:.62, offset:.4}, {transform:`translate(${fx}px,${fy}px) scale(1.1)`, opacity:0}],
    {duration:D + 120 * k, easing:'cubic-bezier(.3,.1,.4,1)', fill:'forwards'});
  const R = _cfxRng(7), H = innerHeight;
  for(let i = 0; i < 22; i++){                                            // Glut steigt vom Feuer auf, leicht seitlich treibend
    const e = document.createElement('div'); e.className = 'cfx-emb'; d.appendChild(e);
    const sx = fx + (R() - .5) * 90, sy = fy + (R() - .5) * 20, dx = (R() - .5) * 260, dy = -(H * (.35 + R() * .4)), s = .6 + R() * .9, wob = (R() - .5) * 60;
    e.animate([{transform:`translate(${_cfxF(sx)}px,${_cfxF(sy)}px) scale(${s})`, opacity:0}, {opacity:1, offset:.12},
               {transform:`translate(${_cfxF(sx + dx * .5 + wob)}px,${_cfxF(sy + dy * .5)}px) scale(${s * .85})`, opacity:.9, offset:.55},
               {transform:`translate(${_cfxF(sx + dx)}px,${_cfxF(sy + dy)}px) scale(${s * .3})`, opacity:0}],
      {duration:(700 + R() * 500) * k, delay:(R() * 380) * k, easing:'cubic-bezier(.2,.5,.5,1)', fill:'both'});
  }
  try { AUDIO.sfx('crackle'); } catch(e){}
  setTimeout(() => { if(_cfxEl === d){ _cfxEl = null; d.remove(); } }, 1700 * k);
}
const _cfxF = n => n.toFixed(1);
{ const _bn = banner; banner = function(text, sub, ms){
    if(text === 'A hidden campfire!' && !gxOff()){ const t = Math.max(0, (ms || 850) / (OPT.speed || 1) - 450 * gxK()); setTimeout(() => { if(S.runActive && S.event && S.event.type === 'campfire') cfxCloseIn(); }, t); }
    return _bn.apply(this, arguments); }; }
{ const _ec = enterRoomCamp; enterRoomCamp = function(){ const r = _ec.apply(this, arguments); try { cfxOpen(); } catch(e){} return r; }; }
