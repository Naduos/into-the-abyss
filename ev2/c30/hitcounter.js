/* ===== Team-Trefferzaehler (08.12., Nutzer: "irgendwo erkenntlich, wie viele Treffer man die Runde schon gemacht hat als Team") =====
   Eine einheitliche Pille unter dem Namen des Gegners: Symbol + "3/9", Tooltip erklaert was zaehlt und was bei Erreichen passiert.
   Der Zaehlerstand wird NUR aus dem Spielzustand (e.elv, S.round) abgeleitet, den Treffer-Code der Gegner selbst fuehren
   (Great Clock: citadel_p3.js clockHit, Rune-Shaman und Cactus Warlord: elites2.js). Hier ist nichts zufaellig und nichts lokal,
   nur die Animation (Puls beim Hochzaehlen, Aufleuchten bei Schwelle, Ruecksprung bei Rundenwechsel) ist optisch und lokal.
   Neuer Gegner mit Treffer-Mechanik: einen Eintrag in HC eintragen (get liefert {tot, n, max, off, tip}). */
(() => {
const NH = () => Math.max(1, (S.party || []).length);
const EV = e => e.elv || {};
const wrap = (tot, y) => tot > 0 && tot % y === 0 ? y : tot % y;       // volle Schwelle bleibt "Y/Y" stehen, der naechste Treffer springt auf 1/Y
const HC = {
  greatclock: {col:'#ffd860', icon:e => { try { return (STATUS.hours.iconFor ? STATUS.hours.iconFor(e) : STATUS.hours.icon); } catch(x){ return 'cit_hours4'; } }, get:e => {
    const ev = EV(e), X = (NH() >= 3 ? 3 : 4) + NH(), tot = ev.hr === S.round ? ev.hits | 0 : 0, done = ev.back === S.round, maxed = (ev.h | 0) >= 4;
    return {tot, n:Math.min(tot, X), max:X, off:maxed && !done,
      tip:`Team hits this round: ${Math.min(tot, X)}/${X}. Every single-target hit by any hero counts. At ${X}/${X} the Great Clock gains 1 hour (once per round, even at 0 hours, which stops the Toll). Resets each round.${maxed && !done ? ' The Hours are at the maximum, so more hits do nothing.' : ''}`}; }},
  runeshaman: {col:'#7ad8ff', icon:() => 'el_stormRunes', get:e => {
    const ev = EV(e), Y = 2 + 2 * NH(), tot = ev.hr === S.round ? ev.hits | 0 : 0, runes = ev.runes | 0;
    return {tot, n:wrap(tot, Y), max:Y, off:runes <= 0,
      tip:`Team hits this round: ${wrap(tot, Y)}/${Y}. Every hit by any hero counts (area and random hits too, Poison and Burn do not). Every ${Y} hits ground 1 Storm Rune (${runes} now). Resets each round.${runes <= 0 ? ' No Storm Runes to ground right now.' : ''}`}; }},
  cactuswarlord: {col:'#9adf5a', icon:() => 'el_bristling', get:e => {
    const ev = EV(e), tot = ev.hc | 0, th = (e.passive && e.passive.thorns) | 0, cap = hardOn() ? 6 : 5;
    return {tot, n:wrap(tot, 3), max:3, off:th >= cap,
      tip:`Team hits this fight: ${wrap(tot, 3)}/3. Every hit by any hero counts (area and random hits too, Poison and Burn do not). Every 3rd hit grows his Thorns by 1 (max ${cap}, now ${th}). Whirling Scimitars reset the Thorns, not the count.${th >= cap ? ' Thorns are at the maximum.' : ''}`}; }}
};
{ const st = document.createElement('style');
  st.textContent = `
.hcchip{position:absolute;left:50%;top:calc(100% + 3px);translate:-50% 0;display:flex;align-items:center;gap:4px;padding:1px 9px 1px 5px;border-radius:12px;background:rgba(16,10,22,.92);border:2px solid var(--hc,#ffd860);font:800 13px/16px Inter,sans-serif;color:#fff;white-space:nowrap;z-index:3;cursor:help;overflow:hidden;box-shadow:0 2px 6px #000;pointer-events:auto}
.hcchip svg{width:16px;height:18px;flex:none;position:relative}
.hcchip .hcn{position:relative;font-variant-numeric:tabular-nums;text-shadow:0 1px 2px #000}
.hcchip .hcn i{font-style:normal;opacity:.65;font-weight:700}
.hcchip .hcb{position:absolute;left:0;bottom:0;height:3px;width:0;background:var(--hc,#ffd860);transition:width .25s}
.hcchip.hcoff{opacity:.78;filter:grayscale(.5)}
.hcchip.hcfull{background:var(--hc,#ffd860);color:#1a1006}
.hcchip.hcfull .hcn,.hcchip.hcfull .hcn i{text-shadow:none;opacity:1}
.hcchip.hcp{animation:hcPulse .32s ease-out}
.hcchip.hcf{animation:hcFull .8s ease-out}
.hcchip.hcr{animation:hcReset .35s ease-out}
@keyframes hcPulse{0%{scale:1}40%{scale:1.28;filter:brightness(1.6)}100%{scale:1}}
@keyframes hcFull{0%{scale:1;box-shadow:0 0 0 0 var(--hc,#ffd860)}25%{scale:1.4;filter:brightness(1.8)}60%{scale:1.1;box-shadow:0 0 0 10px transparent}100%{scale:1;box-shadow:0 2px 6px #000}}
@keyframes hcReset{0%{scale:1}50%{scale:.8;opacity:.6}100%{scale:1}}
`;
  document.head.appendChild(st); }
const kick = (el, cls) => { el.classList.remove('hcp', 'hcf', 'hcr'); void el.offsetWidth; el.classList.add(cls); };
function hcSync(e){
  if(PREVIEW || !e || e.hero || !e.el) return;
  const d = HC[e.elk]; let c = e.el.querySelector(':scope > .hcchip');
  if(!d || e.dead || e.el.classList.contains('dead')){ if(c) c.remove(); return; }
  let g; try { g = d.get(e); } catch(x){ return; }
  if(!c){ c = document.createElement('div'); c.className = 'hcchip'; c.style.setProperty('--hc', d.col); c._tot = null; c._rd = S.round; e.el.appendChild(c); }
  const ik = d.icon(e), svg = (typeof SVG !== 'undefined' && SVG[ik]) || '';
  const full = g.n >= g.max && g.tot > 0;
  const h = `${svg}<span class="hcn">${g.n}<i>/${g.max}</i></span><span class="hcb" style="width:${Math.round(100 * g.n / g.max)}%"></span>`;
  if(c._h !== h){ c.innerHTML = h; c._h = h; }
  c.dataset.tip = g.tip;
  c.classList.toggle('hcoff', !!g.off); c.classList.toggle('hcfull', full);
  if(c._tot !== null && c._tot !== g.tot){
    if(g.tot > c._tot) kick(c, full && !c._full ? 'hcf' : 'hcp'); else if(g.tot < c._tot || c._rd !== S.round) kick(c, 'hcr'); }
  c._tot = g.tot; c._full = full; c._rd = S.round;
}
const hcAll = () => { try { (S.enemies || []).forEach(hcSync); } catch(x){} };
{ const _uu = updateUnit; updateUnit = function(u){ const r = _uu.apply(this, arguments); try { hcSync(u); } catch(x){} return r; }; }
{ const _sr = startRound; startRound = function(){ const p = _sr.apply(this, arguments); hcAll(); return p; }; }     // S.round ist nach dem synchronen Anfang schon erhoeht
window.hcSyncAll = hcAll;
})();
