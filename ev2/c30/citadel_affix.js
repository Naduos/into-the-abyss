/* ===== CITADEL (06.12.) Affixe: Rust, Steam Vents, Wind-Up Key (Entwurf tools/biome_citadel.md Abschnitt 1) =====
   Werte je Biom-POSITION t = S.biomeIdx (0-3), nie nach Biom-Typ.
   Rust (Rev. 4, 06.12.): jede Stufe hebt EINE ganze Block-Gabe auf (ein gainBlock-Aufruf), Affix legt zu Rundenbeginn Rust auf zufaellige Helden. Zustand: e._wu, e._windR, e._wuTicks) und in e.status.windUp/rust -> Save/Load-sicher. */
const citAfx = () => { const t = S.biomeIdx || 0; return {rustMax:2 + (t >> 1), rustPer:t >= 2 ? 2 : 1, rustBurn:2, ventEvery:2, vent:5 + t, windTurns:4, windStr:1, windStart:t >= 2 ? 1 : 0}; };
(() => {
const ico = b => `<svg width="16" height="18" viewBox="0 0 40 46">${b}</svg>`, O = '#2a1408';
/* ---------- Symbole ---------- */
SVG.citRustIcon = ico(`<path d="M20 4L35 12.5V30L20 38.5L5 30V12.5Z" fill="#a0702e" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><circle cx="20" cy="21" r="6" fill="${O}"/><circle cx="12" cy="15" r="4.2" fill="#d0702a"/><circle cx="29" cy="27" r="4.6" fill="#c8601e"/><circle cx="25" cy="12" r="3" fill="#d88a3a"/><path d="M8 33l5 6M31 34l-3 7M20 42v3" stroke="#d0702a" stroke-width="2.6" stroke-linecap="round"/>`);
SVG.citVentIcon = ico(`<path d="M5 41H35M8 45V37M20 45V37M32 45V37" stroke="${O}" stroke-width="3.6" stroke-linecap="round"/><path d="M5 41H35M8 45V37M20 45V37M32 45V37" stroke="#9aa2b2" stroke-width="1.6" stroke-linecap="round"/><circle cx="20" cy="30" r="7" fill="#f4f0e8" stroke="#6a6a70" stroke-width="2.4"/><circle cx="14" cy="21" r="6.5" fill="#fff" stroke="#6a6a70" stroke-width="2.4"/><circle cx="26" cy="18" r="7.5" fill="#fff" stroke="#6a6a70" stroke-width="2.4"/><circle cx="20" cy="9" r="6" fill="#f4f0e8" stroke="#6a6a70" stroke-width="2.4"/>`);
SVG.citKeyIcon = ico(`<path d="M20 25V43M20 36h7M20 42h5" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M20 25V43M20 36h7M20 42h5" stroke="#e0a845" stroke-width="2.6" stroke-linecap="round"/><circle cx="11" cy="14" r="8" fill="#e0a845" stroke="${O}" stroke-width="3"/><circle cx="29" cy="14" r="8" fill="#e0a845" stroke="${O}" stroke-width="3"/><rect x="10" y="9" width="20" height="12" fill="#f0c060" stroke="${O}" stroke-width="3"/><rect x="11.5" y="10.5" width="17" height="9" fill="#f0c060"/><circle cx="11" cy="14" r="3" fill="#6a4418"/><circle cx="29" cy="14" r="3" fill="#6a4418"/>`);
/* ---------- Status ---------- */
STATUS.rust = {icon:'citRustIcon', tip:n => `Rust ${n}: the next ${n} time${n > 1 ? 's' : ''} you would gain Block, you gain none instead. Cleanse removes Rust, and every Burn tick removes ${citAfx().rustBurn}.`};
STATUS.windUp = {icon:'citKeyIcon', locked:true, tip:(n) => { const a = citAfx(); return `Wind-Up ${n}: gains ${a.windStr} Strength at the start of each of its next ${n} turns${a.windStart ? ` (the first tick gives ${a.windStr + 1})` : ''}. A skipped turn still winds down, but gives no Strength.`; }};
DEBUFF_SET.add('rust'); HERO_DEBUFF_KEYS.push('rust'); ENEMY_DEBUFFS.push('rust'); try { STATUS_LABEL.rust = 'Rust'; STATUS_LABEL.windUp = 'Wind-Up'; } catch(e){}
Object.assign(DBF_COL, {rust:'#c0602a'});
const FXI = (u, body, d, o = {}) => { try { AX.icon(u, `<svg viewBox="-20 -24 40 48" width="40" height="48">${body}</svg>`, [{transform:'translate(0,-14px) scale(.7)', opacity:0}, {transform:'translate(0,0) scale(1)', opacity:1, offset:.4}, {transform:'translate(0,10px) scale(1)', opacity:0}], 640, Object.assign({delay:d, z:27}, o)); } catch(x){} };
DBF_FX.rust = (u, c, d) => { FXI(u, `<path d="M0 -18L15 -9.5V8L0 16.5L-15 8V-9.5Z" fill="#a0702e" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/><circle r="5.5" fill="${O}"/><circle cx="-8" cy="-6" r="3.6" fill="#d0702a"/><circle cx="8" cy="5" r="4" fill="#c8601e"/>`, d);
  AX.sparks(u, [c, '#8a4a1a', '#e08a3a'], 9, {dir:Math.PI / 2, spread:1.6, dist:46, sz:5, shape:'shard', grav:70, spin:3, delay:d + 260, dur:700}); };
/* ---------- Affixe ---------- */
AFFIXES.rust = {name:'Rust', icon:'citRustIcon', get desc(){ return `At the start of each round, ${citAfx().rustPer > 1 ? citAfx().rustPer + ' random heroes get' : 'a random hero gets'} 1 Rust (max ${citAfx().rustMax}). Each Rust cancels one whole Block gain.`; }};
AFFIXES.steamVents = {name:'Steam Vents', icon:'citVentIcon', get desc(){ const a = citAfx(); return `Every ${a.ventEvery === 2 ? '2nd' : a.ventEvery + 'th'} round, a burst of steam hits the frontmost hero and the frontmost enemy for ${a.vent}% of their max HP. Ignores Block.`; }};
AFFIXES.windUpKey = {name:'Wind-Up Key', icon:'citKeyIcon', get desc(){ const a = citAfx(); return `Enemies start wound up: +${a.windStr} Strength at the start of each of their first ${a.windTurns} turns${a.windStart ? ' (the first tick gives +' + (a.windStr + 1) + ')' : ''}. Skipped turns give nothing.`; }};
Object.assign(AFX_COL, {rust:'#d0783a', steamVents:'#e8e8e0', windUpKey:'#f0c070'});
GLOSS_STATUS.push(['citRustIcon', 'Rust', 'Debuff from the Clockwork Citadel: each Rust cancels one whole Block gain (all Block of that card or effect). Cleanse removes it, and every Burn tick removes 2.'],
  ['citKeyIcon', 'Wind-Up', 'Enemy buff from the Clockwork Citadel: gains Strength at the start of each of its next turns. A skipped turn (Frozen, Stun) still winds down but gives nothing. Unremovable.'],
  ['citVentIcon', 'Steam Vents', 'Biome affix of the Clockwork Citadel: every 2nd round steam hits the frontmost hero and the frontmost enemy. Ignores Block.']);

/* ---------- Rust ---------- */
const rustOn = () => S.affix === 'rust' && !PREVIEW;
{ const _hb = histBegin; histBegin = function(){ try { S.citAid = (S.citAid || 0) + 1; } catch(e){} return _hb.apply(this, arguments); }; }
{ const _as = applyStatus;
  applyStatus = function(u, key, n){
    if(key === 'rust' && n > 0){ const mx = citAfx().rustMax, cur = (u.status && u.status.rust) || 0; n = Math.min(n, mx - cur); if(n <= 0) return; }
    return _as.call(this, u, key, n); }; }
{ const _gb = gainBlock;                                            // Jede Rust-Stufe hebt EINE ganze Block-Gabe auf (ein gainBlock-Aufruf = eine Gabe, mit Gems/Buffs)
  gainBlock = function(u, amount, fromCard){
    try { if(amount > 0 && u && u.status && u.status.rust > 0 && !(u.hero && u.spec === 'templar' && !fromCard && amount === 1 && S.actor === u)){   // (Holy Retribution des Thornwarden: +1 Block nach jeder Nicht-Angriffskarte ist keine eigene Gabe fuer Rust)
        if(PREVIEW) return;
        u.status.rust--; if(u.status.rust <= 0) delete u.status.rust;
        try { floatText(u, 'Rusted!', 'status-f'); AX.sparks(u, ['#c0602a', '#8a4a1a', '#e08a3a'], 8, {dir:Math.PI / 2, spread:1.4, dist:34, sz:4, shape:'shard', grav:70, spin:3, dur:640}); citSfx('rust');
          const ic = u.el && u.el.querySelector('.st-rust, [data-st="rust"]'); if(ic) ic.animate([{transform:'scale(1)'}, {transform:'scale(1.45) rotate(-12deg)'}, {transform:'scale(1)'}], 360);
          const bl = u.el && u.el.querySelector('.block, .blk, .bar-block'); if(bl) AX.sparks(u, ['#c0602a', '#d88a3a'], 4, {dir:Math.PI / 2, spread:1, dist:20, sz:3, shape:'shard', grav:60, delay:120, dur:500}); } catch(e){}
        updateUnit(u); return; } } catch(e){}
    return _gb.call(this, u, amount, fromCard); }; }
{ const _lh = loseHP;
  loseHP = function(t, amount, cls){
    const r = _lh.apply(this, arguments);
    try { if(cls === 'burn-f' && t && t.status && t.status.rust){ t.status.rust -= citAfx().rustBurn; if(t.status.rust <= 0) delete t.status.rust; if(!PREVIEW) updateUnit(t); } } catch(e){}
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
.bl-affix{position:relative}.bl-affix .cv-badge{position:absolute;right:-5px;bottom:-5px;min-width:15px;height:15px;padding:0 3px;box-sizing:border-box;border-radius:8px;background:#f4f0e8;color:#2a1a10;border:1.5px solid #1c1014;font:800 11px/12px Inter,sans-serif;text-align:center;pointer-events:none;box-shadow:0 1px 3px #000}
.bl-affix.cv-warm{animation:cvPulse 1.1s ease-in-out infinite}.bl-affix.cv-warm .cv-badge{background:#ffd8a0;border-color:#8a4a20}
@keyframes cvPulse{0%,100%{filter:none;box-shadow:0 0 0 0 rgba(255,150,50,0)}50%{filter:brightness(1.25);box-shadow:0 0 12px 3px rgba(255,150,50,.5);border-radius:8px}}`; document.head.appendChild(st); }
{ const _uu = updateUnit;
  updateUnit = function(u){
    const r = _uu.apply(this, arguments);
    try { if(!PREVIEW && u && !u.hero && u.el && S.affix === 'windUpKey' && u._wu){ const sp = u.el.querySelector('.sprite');
        if(sp){ let k = sp.querySelector(':scope > .cit-key'); if(!k){ k = document.createElement('div'); k.className = 'cit-key'; k.innerHTML = KEYSVG; sp.appendChild(k); }
          const n = u._wuTicks | 0, sv = k.firstElementChild; if(sv) sv.style.transform = `rotate(${n * 90}deg)`; } } } catch(x){}
    return r; }; }

/* ---------- Steam Vents ---------- */
const ventN = () => (S.round % 2 === 0 ? 2 : 1);                      // Runden bis zum naechsten Stoss (ab Rundenbeginn)
function ventGauge(){                                                // Zaehler am Affix-Symbol der oberen Leiste (kein Objekt mehr im Kampffeld)
  const old = document.getElementById('citVent'); if(old) old.remove();
  const ax = document.querySelector('#biomeLbl .bl-affix'); if(!ax) return;
  const on = S.affix === 'steamVents' && S.runActive && inCombat() && S.enemies && S.enemies.length;
  let bd = ax.querySelector('.cv-badge');
  if(!on){ if(bd) bd.remove(); ax.classList.remove('cv-warm'); return; }
  const n = ventN(), a = citAfx();
  if(!bd){ bd = document.createElement('span'); bd.className = 'cv-badge'; ax.appendChild(bd); }
  if(bd.textContent !== String(n)) bd.textContent = n;
  ax.classList.toggle('cv-warm', n === 1);
  const tip = `<div class="tpsub">Next steam burst in ${n} round${n > 1 ? 's' : ''}${n === 1 ? ' (the vents glow)' : ''}.</div>`;
  if(ax._tipHtml && !ax._tipHtml.includes('Next steam burst')) ax._tipHtml += tip; else if(ax._tipHtml) ax._tipHtml = ax._tipHtml.replace(/<div class="tpsub">Next steam burst[\s\S]*?<\/div>/, tip);
}
setInterval(() => { try { ventGauge(); } catch(e){} }, 300);
window.citVentBurst = async () => {
  const a = citAfx(), he = afxHist('steamVents'), hero = formationLiving()[0], en = alive()[0], tg = [hero, en].filter(Boolean);
  try { gxAffixFlash('Steam Vents!', '#e8e8e0'); citSfx('steam'); const g = document.querySelector('#biomeLbl .bl-affix');
    if(g) g.animate([{transform:'scale(1)'}, {transform:'scale(1.4)'}, {transform:'scale(1)'}], 500);
    tg.forEach(u => { AX.sparks(u, ['#ffffff', '#e8e4dc', '#cfc8bc'], 14, {at:'feet', dir:-Math.PI / 2, spread:1.1, dist:90, sz:13, shape:'dust', grow:true, delay:0, dur:900}); }); await sleep(420); } catch(e){}
  for(const u of tg){ const d = Math.max(1, Math.round(u.maxHp * a.vent / 100)); loseHP(u, d, 'dmg'); }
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
/* Rust-Affix: zu Rundenbeginn bekommen zufaellige Helden 1 Rust (rng, Koop-deterministisch) */
{ const _ar2 = affixRoundStart;
  affixRoundStart = async function(){
    await _ar2.apply(this, arguments);
    try { if(S.affix === 'rust' && !PREVIEW){ const a = citAfx(), L = shuffle(living().filter(h => (h.status.rust | 0) < a.rustMax)).slice(0, a.rustPer);
        if(L.length){ try { gxAffixFlash('Rust', '#d0783a'); } catch(e){} for(const h of L) applyStatus(h, 'rust', 1); await sleep(300); } } } catch(e){ console.error('rust affix', e); } }; }

/* Cleanse entfernt ALLE Rust-Stufen auf einmal (zaehlt als ein Debuff, wie im Entwurf) */
{ const _kc2 = krCleanse;
  krCleanse = function(h, n){ if(h && h.status && h.status.rust > 0 && n > 0){ delete h.status.rust; n--; if(!PREVIEW){ try { AX.sparks(h, ['#c0602a', '#e08a3a'], 6, {dir:Math.PI / 2, spread:1.4, dist:30, sz:4, shape:'shard', grav:60, dur:520}); } catch(x){} updateUnit(h); }
      if(n <= 0){ if(!PREVIEW){ try { floatText(h, 'Cleansed', 'heal-f'); } catch(x){} } return; } }
    return _kc2.call(this, h, n); }; }
