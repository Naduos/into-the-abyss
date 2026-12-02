/* ===== Jackpot ohne Schriftzug – ENTWURF (03.12.), gemeinsamer Teil, NICHT in den Build eingehängt =====
   Ersetzt thJackpotFx (vorher "JACKPOT!"-Schwebetext + Funken am Helden) durch eine kleine Animation direkt am
   gelandeten Würfel. Dafür merken sich thDiceAnim / dicePairAnim ihre Würfel (Warteschlange JP_Q, je Wurf ein Eintrag,
   jp = Jackpot). thJackpotFx nimmt den ältesten offenen Jackpot-Würfel dieses Helden; Snake Eyes 6+6 = beide Würfel
   gleichzeitig. Ohne Würfel (z. B. Element schon weg): Platz über dem Helden. Die Variante setzt JP_FX(h, el, x, y, sp)
   und JP_SND (Klangname). Nichts blockiert: die Karte wirkt wie bisher beim Landen, die Animation läuft daneben. */
const JP_Q = [];
{ const _ta = thDiceAnim; thDiceAnim = function(h, dice, r, conv){
    const n0 = document.body.lastElementChild, out = _ta.apply(this, arguments);
    try { const d = document.body.lastElementChild;
      if(d && d !== n0 && d.classList.contains('dicefx')) JP_Q.push({h, t:performance.now(), jp:r === 6,
        get:() => d.isConnected ? (d.querySelector('.thd.keep') || d) : null}); } catch(e){}
    return out; }; }
{ const _dp = dicePairAnim; dicePairAnim = function(h, slots){
    const n0 = document.body.lastElementChild, out = _dp.apply(this, arguments);
    try { const d = document.body.lastElementChild;
      if(d && d !== n0 && d.classList.contains('dpair')) slots.forEach((sl, i) => JP_Q.push({h, t:performance.now(), jp:!!sl.conv || sl.r === 6,
        get:() => { if(!d.isConnected) return null; const k = [...d.querySelectorAll('.dpd')].filter(e => e.style.zIndex === '3'); return k[i] || null; }})); } catch(e){}
    return out; }; }
function jpTake(h){
  const now = performance.now();
  while(JP_Q.length && now - JP_Q[0].t > 4000) JP_Q.shift();
  const i = JP_Q.findIndex(o => o.h === h && o.jp); if(i < 0) return null;
  const o = JP_Q.splice(i, 1)[0];
  for(let k = i - 1; k >= 0; k--) if(JP_Q[k].h === h) JP_Q.splice(k, 1);                 // ältere Würfe dieses Helden sind erledigt
  return o.get();
}
/* Ebene am Würfel (fixed, folgt dem Würfel); z 9989 = hinter dem Würfel, 9991 = davor */
function jpLayer(el, h, z, ms){
  const L = document.createElement('div'); L.className = 'jpfx'; L.style.zIndex = z; document.body.appendChild(L);
  let seen = false;                                                                   // Würfel verschwindet vor dem Ende: Effekt bleibt stehen, springt nicht
  const pos = () => { let x, y;
    if(el && el.isConnected){ const b = el.getBoundingClientRect(); x = b.left + b.width / 2; y = b.top + b.height / 2; seen = true; }
    else if(!seen && h.el && h.el.isConnected){ const b = h.el.getBoundingClientRect(); x = b.left + b.width / 2; y = b.top - 4; seen = true; }
    else if(el && seen && !L.__gone){ L.__gone = 1; L.animate([{opacity:1}, {opacity:0}], {duration:140, fill:'forwards'}); }   // Würfel weg: Rest kurz ausblenden
    if(x != null){ L.style.left = x + 'px'; L.style.top = y + 'px'; } };
  pos(); const iv = setInterval(pos, 50);
  setTimeout(() => { clearInterval(iv); L.remove(); }, ms + 80);
  return L;
}
function jpSpeed(){ return Math.min(1.5, Math.max(.5, +OPT.speed || 1)); }           // schnelle Spielgeschwindigkeit kürzt nur leicht
/* Würfel selbst: kurzes goldenes Aufleuchten + kleiner Hüpfer (auf dem SVG, stört die Wurf-Animation nicht) */
function jpDieGlow(el, sp, peak){
  const s = el && (el.querySelector('svg') || el); if(!s) return;
  s.animate([
    {transform:'scale(1)', filter:'brightness(1) drop-shadow(0 0 0 rgba(255,210,74,0))'},
    {transform:'scale(1.14)', filter:`brightness(${peak || 1.35}) drop-shadow(0 0 5px #ffd24a) drop-shadow(0 0 1px #fff6c0)`, offset:.16},
    {transform:'scale(1)', filter:'brightness(1.06) drop-shadow(0 0 3px #ffcf3a)', offset:.45},
    {transform:'scale(1)', filter:'brightness(1) drop-shadow(0 0 0 rgba(255,210,74,0))'}],
    {duration:760 / sp, easing:'ease-out'});
}
let JP_LAST = 0;
thJackpotFx = function(h){
  if(PREVIEW || FASTFWD || !h || !h.el) return;
  const el = jpTake(h), sp = jpSpeed();
  try { if(typeof JP_FX === 'function') JP_FX(h, el, sp); } catch(e){}
  try { const now = performance.now(), dt = now - JP_LAST < 150 ? .1 : 0; JP_LAST = now;     // zwei Jackpots gleichzeitig: zweiter Ton leicht versetzt, nicht lauter
    AUDIO.sfx(JP_SND, {dt, hi:dt > 0}); } catch(e){}
};
