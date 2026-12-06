/* ===== CITADEL (06.12.) Affixe: Rust, Steam Vents, Wind-Up Key (Entwurf tools/biome_citadel.md Abschnitt 1) =====
   Werte je Biom-POSITION t = S.biomeIdx (0-3), nie nach Biom-Typ.
   Zustand liegt in Einheiten-Feldern (u._rustAct, u._rustR/_rustEaten, e._wu, e._windR, e._wuTicks) und in e.status.windUp/rust -> Save/Load-sicher. */
const citAfx = () => { const t = S.biomeIdx || 0; return {rustMax:3 + t, rustBurn:2, ventEvery:2, vent:5 + t, windTurns:4, windStr:1, windStart:t >= 2 ? 1 : 0}; };
(() => {
const ico = b => `<svg width="16" height="18" viewBox="0 0 40 46">${b}</svg>`, O = '#2a1408';
/* ---------- Symbole ---------- */
SVG.citRustIcon = ico(`<path d="M20 4L35 12.5V30L20 38.5L5 30V12.5Z" fill="#a0702e" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><circle cx="20" cy="21" r="6" fill="${O}"/><circle cx="12" cy="15" r="4.2" fill="#d0702a"/><circle cx="29" cy="27" r="4.6" fill="#c8601e"/><circle cx="25" cy="12" r="3" fill="#d88a3a"/><path d="M8 33l5 6M31 34l-3 7M20 42v3" stroke="#d0702a" stroke-width="2.6" stroke-linecap="round"/>`);
SVG.citVentIcon = ico(`<path d="M5 41H35M8 45V37M20 45V37M32 45V37" stroke="${O}" stroke-width="3.6" stroke-linecap="round"/><path d="M5 41H35M8 45V37M20 45V37M32 45V37" stroke="#9aa2b2" stroke-width="1.6" stroke-linecap="round"/><circle cx="20" cy="30" r="7" fill="#f4f0e8" stroke="#6a6a70" stroke-width="2.4"/><circle cx="14" cy="21" r="6.5" fill="#fff" stroke="#6a6a70" stroke-width="2.4"/><circle cx="26" cy="18" r="7.5" fill="#fff" stroke="#6a6a70" stroke-width="2.4"/><circle cx="20" cy="9" r="6" fill="#f4f0e8" stroke="#6a6a70" stroke-width="2.4"/>`);
SVG.citKeyIcon = ico(`<path d="M20 25V43M20 36h7M20 42h5" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M20 25V43M20 36h7M20 42h5" stroke="#e0a845" stroke-width="2.6" stroke-linecap="round"/><circle cx="11" cy="14" r="8" fill="#e0a845" stroke="${O}" stroke-width="3"/><circle cx="29" cy="14" r="8" fill="#e0a845" stroke="${O}" stroke-width="3"/><rect x="10" y="9" width="20" height="12" fill="#f0c060" stroke="${O}" stroke-width="3"/><rect x="11.5" y="10.5" width="17" height="9" fill="#f0c060"/><circle cx="11" cy="14" r="3" fill="#6a4418"/><circle cx="29" cy="14" r="3" fill="#6a4418"/>`);
/* ---------- Status ---------- */
STATUS.rust = {icon:'citRustIcon', tip:n => `Rust ${n}: the first ${n} Block gained each round is lost. Cleanse removes Rust, and every Burn tick removes ${citAfx().rustBurn}.`};
STATUS.windUp = {icon:'citKeyIcon', locked:true, tip:(n) => { const a = citAfx(); return `Wind-Up ${n}: gains ${a.windStr} Strength at the start of each of its next ${n} turns${a.windStart ? ` (the first tick gives ${a.windStr + 1})` : ''}. A skipped turn still winds down, but gives no Strength.`; }};
DEBUFF_SET.add('rust'); HERO_DEBUFF_KEYS.push('rust'); ENEMY_DEBUFFS.push('rust'); try { STATUS_LABEL.rust = 'Rust'; STATUS_LABEL.windUp = 'Wind-Up'; } catch(e){}
Object.assign(DBF_COL, {rust:'#c0602a'});
const FXI = (u, body, d, o = {}) => { try { AX.icon(u, `<svg viewBox="-20 -24 40 48" width="40" height="48">${body}</svg>`, [{transform:'translate(0,-14px) scale(.7)', opacity:0}, {transform:'translate(0,0) scale(1)', opacity:1, offset:.4}, {transform:'translate(0,10px) scale(1)', opacity:0}], 640, Object.assign({delay:d, z:27}, o)); } catch(x){} };
DBF_FX.rust = (u, c, d) => { FXI(u, `<path d="M0 -18L15 -9.5V8L0 16.5L-15 8V-9.5Z" fill="#a0702e" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/><circle r="5.5" fill="${O}"/><circle cx="-8" cy="-6" r="3.6" fill="#d0702a"/><circle cx="8" cy="5" r="4" fill="#c8601e"/>`, d);
  AX.sparks(u, [c, '#8a4a1a', '#e08a3a'], 9, {dir:Math.PI / 2, spread:1.6, dist:46, sz:5, shape:'shard', grav:70, spin:3, delay:d + 260, dur:700}); };
/* ---------- Affixe ---------- */
AFFIXES.rust = {name:'Rust', icon:'citRustIcon', get desc(){ return `Every attack that deals HP damage inflicts 1 Rust (max ${citAfx().rustMax}) on heroes and enemies. Rust eats the first Block gained each round.`; }};
AFFIXES.steamVents = {name:'Steam Vents', icon:'citVentIcon', get desc(){ const a = citAfx(); return `Every ${a.ventEvery === 2 ? '2nd' : a.ventEvery + 'th'} round, a burst of steam hits the frontmost hero and the frontmost enemy for ${a.vent}% of their max HP. Ignores Block.`; }};
AFFIXES.windUpKey = {name:'Wind-Up Key', icon:'citKeyIcon', get desc(){ const a = citAfx(); return `Enemies start wound up: +${a.windStr} Strength at the start of each of their first ${a.windTurns} turns${a.windStart ? ' (the first tick gives +' + (a.windStr + 1) + ')' : ''}. Skipped turns give nothing.`; }};
Object.assign(AFX_COL, {rust:'#d0783a', steamVents:'#e8e8e0', windUpKey:'#f0c070'});
GLOSS_STATUS.push(['citRustIcon', 'Rust', 'Debuff from the Clockwork Citadel: the first Block you gain each round is lost, as much as the Rust stacks. Every attack that deals HP damage adds 1. Cleanse removes it, and every Burn tick removes 2.'],
  ['citKeyIcon', 'Wind-Up', 'Enemy buff from the Clockwork Citadel: gains Strength at the start of each of its next turns. A skipped turn (Frozen, Stun) still winds down but gives nothing. Unremovable.'],
  ['citVentIcon', 'Steam Vents', 'Biome affix of the Clockwork Citadel: every 2nd round steam hits the frontmost hero and the frontmost enemy. Ignores Block.']);

/* ---------- Rust ---------- */
const rustOn = () => S.affix === 'rust' && !PREVIEW;
{ const _hb = histBegin; histBegin = function(){ try { S.citAid = (S.citAid || 0) + 1; } catch(e){} return _hb.apply(this, arguments); }; }
{ const _as = applyStatus;
  applyStatus = function(u, key, n){
    if(key === 'rust' && n > 0){ const mx = citAfx().rustMax, cur = (u.status && u.status.rust) || 0; n = Math.min(n, mx - cur); if(n <= 0) return; }
    return _as.call(this, u, key, n); }; }
{ const _dd = dealDamage;
  dealDamage = function(t, amount){
    const r = _dd.apply(this, arguments);
    try { const a = S.actor;
      if(rustOn() && r > 0 && t && !t.dead && a && !!a.hero !== !!t.hero && !S.dotTick){
        if(t._rustAct !== S.citAid){ t._rustAct = S.citAid; applyStatus(t, 'rust', 1); } } } catch(e){}
    return r; }; }
{ const _gb = gainBlock;
  gainBlock = function(u, amount, fromCard){
    try { if(S.affix === 'rust' && amount > 0 && u && u.status && u.status.rust){
        if(u._rustR !== S.round){ u._rustR = S.round; u._rustEaten = 0; }
        const left = Math.max(0, u.status.rust - (u._rustEaten || 0)), eat = Math.min(amount, left);
        if(eat > 0){
          if(!PREVIEW) u._rustEaten = (u._rustEaten || 0) + eat;
          amount -= eat;
          if(!PREVIEW){ try { AX.sparks(u, ['#c0602a', '#8a4a1a'], 5, {dir:Math.PI / 2, spread:1.4, dist:30, sz:4, shape:'shard', grav:60, dur:520}); citSfx('rust'); const ic = u.el && u.el.querySelector('.st-rust, [data-st="rust"]'); if(ic) ic.animate([{transform:'scale(1)'}, {transform:'scale(1.35)'}, {transform:'scale(1)'}], 320); } catch(e){} }
          if(amount <= 0) return; } } } catch(e){}
    return _gb.call(this, u, amount, fromCard); }; }
{ const _lh = loseHP;
  loseHP = function(t, amount, cls){
    const r = _lh.apply(this, arguments);
    try { if(cls === 'burn-f' && t && t.status && t.status.rust && S.affix === 'rust'){ t.status.rust -= citAfx().rustBurn; if(t.status.rust <= 0) delete t.status.rust; if(!PREVIEW) updateUnit(t); } } catch(e){}
    return r; }; }

/* ---------- Wind-Up Key ---------- */
window.citWindPend = e => { try { if(S.affix !== 'windUpKey' || !e || e.hero || !(e.status && e.status.windUp > 0) || e._windR === S.round) return 0;
  const a = citAfx(); return a.windStr + (!(e._wuTicks | 0) ? a.windStart : 0); } catch(x){ return 0; } };
function citWindTick(e){
  if(S.affix !== 'windUpKey' || !e || e.hero || e.dead || PREVIEW) return;
  if(!e._wu){ e._wu = 1; e._wuTicks = 0; if(e.status.windUp === undefined) e.status.windUp = 2; }
  const n = e.status.windUp | 0; if(n <= 0 || e._windR === S.round) return; e._windR = S.round;
  const skipped = !!(e.frozen || e.mindStun || e.intentDone), a = citAfx(), amt = a.windStr + (!(e._wuTicks | 0) ? a.windStart : 0);
  e._wuTicks = (e._wuTicks | 0) + 1; e.status.windUp = n - 1; if(e.status.windUp <= 0) delete e.status.windUp;
  if(!skipped) applyStatus(e, 'strength', amt);
  try { citSfx('key'); } catch(x){} updateUnit(e);
}
{ const _t = m2EnemyTick; m2EnemyTick = function(e){ try { citWindTick(e); } catch(x){ console.error('windup', x); } return _t.apply(this, arguments); }; }
{ const _fs = affixFightStart;
  affixFightStart = async function(){
    const r = await _fs.apply(this, arguments);
    if(S.affix === 'windUpKey'){ const a = citAfx(); for(const e of alive()){ e._wu = 1; e._wuTicks = 0; e.status.windUp = a.windTurns; updateUnit(e); } }
    return r; }; }
{ const _sm = summonMinion;
  summonMinion = async function(){
    const before = new Set(S.enemies), r = await _sm.apply(this, arguments);
    try { if(S.affix === 'windUpKey') for(const e of S.enemies) if(!before.has(e) && !e._wu){ e._wu = 1; e._wuTicks = 0; e.status.windUp = 2; updateUnit(e); } } catch(x){}
    return r; }; }
const KEYSVG = `<svg viewBox="0 0 40 46" width="22" height="26"><path d="M20 25V43M20 36h7M20 42h5" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M20 25V43M20 36h7M20 42h5" stroke="#e0a845" stroke-width="2.6" stroke-linecap="round"/><circle cx="11" cy="14" r="8" fill="#e0a845" stroke="${O}" stroke-width="3"/><circle cx="29" cy="14" r="8" fill="#e0a845" stroke="${O}" stroke-width="3"/><rect x="10" y="9" width="20" height="12" fill="#f0c060" stroke="${O}" stroke-width="3"/><rect x="11.5" y="10.5" width="17" height="9" fill="#f0c060"/></svg>`;
{ const st = document.createElement('style'); st.textContent = `.cit-key{position:absolute;right:-6px;top:38%;width:22px;height:26px;z-index:4;pointer-events:none;filter:drop-shadow(0 1px 1px #000)}.cit-key svg{display:block;transition:transform .45s cubic-bezier(.5,0,.3,1.4)}
#citVent{position:absolute;z-index:6;width:74px;height:74px;margin:-37px 0 0 -37px;pointer-events:auto;cursor:help}
#citVent .cv-g{position:absolute;inset:0;border-radius:50%;border:3px solid #1c1014;background:radial-gradient(circle at 38% 30%,#f4f0e8,#b8b4a8 70%,#6a665a);box-shadow:0 3px 8px #000}
#citVent .cv-n{position:absolute;inset:0;display:grid;place-items:center;font:800 28px Inter,sans-serif;color:#2a1a10}
#citVent .cv-r{position:absolute;inset:-10px;border-radius:50%;box-shadow:0 0 0 0 rgba(255,150,50,0);transition:box-shadow .5s}
#citVent.warm .cv-r{box-shadow:0 0 26px 8px rgba(255,140,40,.65);animation:cvPulse 1s ease-in-out infinite}
#citVent.warm .cv-g{background:radial-gradient(circle at 38% 30%,#ffe8c0,#e0a060 70%,#8a4a20)}
@keyframes cvPulse{50%{opacity:.45}}`; document.head.appendChild(st); }
{ const _uu = updateUnit;
  updateUnit = function(u){
    const r = _uu.apply(this, arguments);
    try { if(!PREVIEW && u && !u.hero && u.el && S.affix === 'windUpKey' && u._wu){ const sp = u.el.querySelector('.sprite');
        if(sp){ let k = sp.querySelector(':scope > .cit-key'); if(!k){ k = document.createElement('div'); k.className = 'cit-key'; k.innerHTML = KEYSVG; sp.appendChild(k); }
          const n = u._wuTicks | 0, sv = k.firstElementChild; if(sv) sv.style.transform = `rotate(${n * 90}deg)`; } } } catch(x){}
    return r; }; }

/* ---------- Steam Vents ---------- */
const ventN = () => (S.round % 2 === 0 ? 2 : 1);                      // Runden bis zum naechsten Stoss (ab Rundenbeginn)
function ventGauge(){
  let el = document.getElementById('citVent');
  const on = S.affix === 'steamVents' && S.runActive && inCombat() && S.enemies && S.enemies.length;
  if(!on){ if(el) el.remove(); return; }
  if(!el){ el = document.createElement('div'); el.id = 'citVent'; el.innerHTML = '<div class="cv-r"></div><div class="cv-g"></div><div class="cv-n"></div>'; document.getElementById('stage').appendChild(el); }
  const fl = document.getElementById('floor'), st = document.getElementById('stage'), k = typeof stageScale === 'function' ? stageScale() : 1;
  if(fl && st){ const fr = fl.getBoundingClientRect(), sr = st.getBoundingClientRect(); el.style.left = '640px'; el.style.top = ((fr.top - sr.top) / k + 38) + 'px'; }
  const n = ventN(), a = citAfx(); el.classList.toggle('warm', n === 1); el.querySelector('.cv-n').textContent = n;
  el.dataset.tip = `Steam Vents: in ${n} round${n > 1 ? 's' : ''}`;
  el._tipHtml = `<b>Steam Vents</b>In ${n} round${n > 1 ? 's' : ''}, steam bursts between the front lines. The frontmost hero and the frontmost enemy take damage equal to ${a.vent}% of their max HP. Ignores Block.<div class="tpsub">Biome affix</div>`;
}
setInterval(() => { try { ventGauge(); } catch(e){} }, 300);
window.citVentBurst = async () => {
  const a = citAfx(), he = afxHist('steamVents'), hero = formationLiving()[0], en = alive()[0], tg = [hero, en].filter(Boolean);
  try { gxAffixFlash('Steam Vents!', '#e8e8e0'); citSfx('steam'); const g = document.getElementById('citVent');
    if(g) g.animate([{transform:'scale(1)'}, {transform:'scale(1.4)'}, {transform:'scale(1)'}], 500);
    tg.forEach(u => { AX.sparks(u, ['#ffffff', '#e8e4dc', '#cfc8bc'], 14, {at:'feet', dir:-Math.PI / 2, spread:1.1, dist:90, sz:13, shape:'dust', grow:true, delay:0, dur:900}); }); await sleep(420); } catch(e){}
  for(const u of tg){ const d = Math.max(1, Math.round(u.maxHp * a.vent / 100)); loseHP(u, d, 'dmg');
    if(!u.hero && u.elk === 'juggernaut' && u.passive && u.passive.pressure && window.citDreadVent) window.citDreadVent(u); }
  histEnd(he);
  for(const e of alive()) if(e.hp <= 0) killEnemy(e);
  checkHeroDeaths(); await sleep(350);
};
{ const _ar = affixRoundStart;
  affixRoundStart = async function(){
    await _ar.apply(this, arguments);
    if(S.affix === 'steamVents' && alive().length && S.round % citAfx().ventEvery === 0) await window.citVentBurst();
    else if(S.affix === 'steamVents' && S.round % 2 === 1){ try { citSfx('hiss'); } catch(e){} } };
}
})();
