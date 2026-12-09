/* ---------- Celestial im Wrath: Handkarten, deren WIRKUNG sich im Wrath ändert, glühen (09.12.) ----------
   Erkennung generisch (wfxEffect): Kartentext (cardDesc) einmal mit und einmal ohne Wrath erzeugen und vergleichen,
   dabei ohne den +50 %-Schadensbonus (celtxt) und ohne Edelsteine. Reine Schadenskarten (Holy Spark, Sacred Flame,
   Crit in Wrath …) zählen damit nicht, nur Karten mit anderer Wirkung (Heilung -> Schaden, Schutz -> Debuff, neue Bedingung).
   Damit kommt jede neue Wrath-Karte (wrathConv, eigene txt-Hüllen) automatisch mit.
   Optik: rote Sonnenkorona, die als Glutbogen um den Kartenrand läuft, weiche Innenglut, aufsteigende Funken.
   Dazu blendet das Kartenbild auf die Wrath-Fassung über (WRATH_ART, wrathart.js), gleiches Timing (data-wart + --wad).
   Nur Deckkraft und transform werden animiert (Compositor), Unschärfe ist statisch.
   Ein-/Ausblenden pro Karten-id mit Zeitstempel, damit ein Neuaufbau der Hand nichts neu startet. */
const WFX_T = {};                 // Karten-id -> {on:bool, t:Zeit des letzten Wechsels}
const WFX_FADE = 600;
const WFX_CACHE = new Map();
let WFX_RAW = 0;                  // >0: stats() ohne Wrath-Schadensbonus (celtxt) liefern
{ const _st = stats; stats = function(c){ const s = _st.apply(this, arguments); return WFX_RAW && s && s._celRaw ? s._celRaw : s; }; }
function wfxSig(c){ return String(cardDesc(c)).replace(/<span class="ctiers">[\s\S]*?<\/span><\/span>/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); }
function wfxChanges(h, c){
  const was = h.m2.wrath, g = c.gems; let a, b;
  WFX_RAW++; c.gems = [];
  try { h.m2.wrath = 0; a = wfxSig(c); h.m2.wrath = 1; b = wfxSig(c); } finally { h.m2.wrath = was; c.gems = g; WFX_RAW--; }
  return a !== b;
}
// Hat die Karte im Wrath eine andere Wirkung? (gecacht pro Karte, Variante und aktuellem Text)
function wfxEffect(h, c, sig){
  const key = c.id + '|' + c.key + '|' + (c.upgraded ? 1 : 0) + (isFoil(c) ? 1 : 0) + '|' + (h.m2.wrath ? 1 : 0) + '|' + (sig || '');
  let ch = WFX_CACHE.get(key); if(ch === undefined){ if(WFX_CACHE.size > 400) WFX_CACHE.clear(); ch = wfxChanges(h, c); WFX_CACHE.set(key, ch); }
  return ch;
}
const WFX_EMB = [[6,198,0,3.4,-4],[10,150,1.1,3.0,5],[4,110,2.3,3.8,-3],[134,196,0.6,3.2,4],[130,140,1.8,3.6,-5],[136,96,2.9,3.1,3],[20,212,1.5,3.5,6],[120,212,2.6,3.3,-6],[3,60,0.9,3.5,4],[137,58,2.0,3.2,-4]];
function wfxHTML(){
  const emb = WFX_EMB.map(([x, y, d, du, dx]) => `<i style="left:${x / 1.4}%;top:${y / 2.14}%;--dx:${dx}px;animation-duration:${du}s;animation-delay:calc(var(--ph) + ${d}s)"></i>`).join('');
  return `<div class="wfx-rim"></div>
<div class="wfx-ring"><div class="wfx-cor"></div></div>${emb}`;
}
{ const st = document.createElement('style'); st.textContent = `
.card .wfx{position:absolute;inset:0;border-radius:inherit;pointer-events:none;overflow:hidden;--ph:0s;will-change:opacity}
.card .wfx.in{animation:wfxIn ${WFX_FADE}ms ease-out both}
.card .wfx.out{animation:wfxOut ${WFX_FADE}ms ease-in both}
@keyframes wfxIn{from{opacity:0}to{opacity:1}}
@keyframes wfxOut{from{opacity:1}to{opacity:0}}
.card .wfx-rim{position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1.5px rgba(255,105,35,.9),inset 0 0 16px 2px rgba(235,55,15,.5);animation:wfxBreath 3.2s ease-in-out infinite;animation-delay:var(--ph);will-change:opacity}
.card .wfx i{position:absolute;width:4px;height:4px;margin:-2px;border-radius:50%;background:radial-gradient(circle,#fff4c0 0,#ffb040 45%,rgba(255,70,10,0) 75%);box-shadow:0 0 4px 1px rgba(255,90,20,.7);opacity:0;animation-name:wfxEmb;animation-timing-function:cubic-bezier(.25,.6,.4,1);animation-iteration-count:infinite;will-change:transform,opacity}
.card .wfx-ring{position:absolute;inset:0;border-radius:inherit;padding:2.5px;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;overflow:hidden}
.card .wfx-cor{position:absolute;left:50%;top:50%;width:300px;height:300px;margin:-150px;background:conic-gradient(rgba(255,60,10,0) 0 8%,rgba(255,70,15,.95) 17%,#ffd27a 21%,rgba(255,60,10,.9) 25%,rgba(255,60,10,0) 38% 56%,rgba(255,70,15,.9) 67%,#ffc060 71%,rgba(255,60,10,.85) 75%,rgba(255,60,10,0) 86%);animation:wfxSpin 7s linear infinite;animation-delay:var(--ph);will-change:transform}
@keyframes wfxSpin{to{transform:rotate(360deg)}}
@keyframes wfxBreath{0%,100%{opacity:.7}50%{opacity:1}}
@keyframes wfxEmb{0%{transform:translate(0,0) scale(1);opacity:0}12%{opacity:1}70%{opacity:.8}100%{transform:translate(var(--dx),-64px) scale(.35);opacity:0}}
@media (prefers-reduced-motion:reduce){.card .wfx i{display:none}.card .wfx-rim,.card .wfx-cor{animation:none}}`;
  document.head.appendChild(st); }
function wfxApply(){
  const hand = document.getElementById('hand'); if(!hand) return;
  const now = performance.now(), ph = -(now % 600000) / 1000;
  const ids = new Set([...hand.children].map(e => e._card && e._card.id));
  for(const k in WFX_T) if(!ids.has(+k) && !ids.has(k)) delete WFX_T[k];          // Karte nicht mehr in der Hand: kein Rest-Zustand
  for(const el of hand.children){
    const c = el._card; if(!c) continue;
    let want = false;
    try { const h = heroOfCard(c);
      if(h && h.spec === 'celestial' && h.m2 && !h.dead && inCombat() && !PREVIEW){
        want = !!h.m2.wrath && wfxEffect(h, c, (el.querySelector('.cdesc') || {}).innerHTML); } } catch(e){ want = false; }
    let st = WFX_T[c.id];
    if(!st){ if(!want){ if(el.dataset.wart) delete el.dataset.wart; continue; } st = WFX_T[c.id] = {on:true, t:now}; }
    else if(st.on !== want){ const el2 = now - st.t; st.on = want; st.t = el2 < WFX_FADE ? now - (WFX_FADE - el2) : now; }   // umkehren mitten im Blenden: ohne Sprung
    const age = now - st.t;
    let fx = el.querySelector(':scope > .wfx');
    if(!st.on && age >= WFX_FADE){ if(fx) fx.remove(); delete WFX_T[c.id]; if(el.dataset.wart) delete el.dataset.wart; continue; }
    if(!fx){ fx = document.createElement('div'); fx.innerHTML = wfxHTML(); el.insertBefore(fx, el.firstChild); fx.style.setProperty('--ph', ph + 's'); }
    const cls = 'wfx ' + (st.on ? 'in' : 'out');
    if(fx.className !== cls || fx._t !== st.t){ fx.className = cls; fx._t = st.t; fx.style.animationDelay = (-Math.min(age, WFX_FADE)) + 'ms';
      el.style.setProperty('--wad', (-Math.min(age, WFX_FADE)) + 'ms'); el.dataset.wart = st.on ? 'in' : 'out'; }   // Kartenbild blendet synchron über
    if(!st.on){ clearTimeout(fx._rm); fx._rm = setTimeout(() => { const s2 = WFX_T[c.id]; if(s2 && !s2.on && performance.now() - s2.t >= WFX_FADE - 20){ fx.remove(); delete WFX_T[c.id]; if(el.dataset.wart === 'out') delete el.dataset.wart; } }, WFX_FADE - age + 30); }
  }
}
{ const _rh = renderHand; renderHand = function(){ const r = _rh.apply(this, arguments); try { wfxApply(); } catch(e){} return r; }; }
