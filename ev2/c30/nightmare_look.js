/* 15.12. Nightmare-Oberflaeche (vom Nutzer freigegeben, Prototyp Agent ui): Heldenwahl-Knopf, Modifier-Fenster mit Stufen e/f (ohne grosses Auge und Runenring), Kacheln. Braucht nm_icons.js, nightmare_ui.js. */
(() => {
const CFG = window.NM_CFG || {};
const ICO = window.NM_ICON_PICK || 1;
DIFF_ICON.nightmare = NM_ICONS[ICO];

/* Nightmare-only-Modifier */
const NMM = ['endlessNightmare', 'twinTerrors', 'lingeringDread'].map(id => ({id}));
window.NM_MOD_IDS = NMM.map(m => m.id);
const _O = 'stroke="#0a0614" stroke-width="1.8" stroke-linejoin="round"';
const _G = (id, a, b, c) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/>${c ? `<stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>` : `<stop offset="1" stop-color="${b}"/>`}</linearGradient>`;
const _S = d => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="1.3" stroke-linecap="round"/>`;
const _V = (defs, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="100%" height="100%"><defs>${defs}</defs>${body}</svg>`;
const sig = (x, y, s) => `<path d="M${x} ${y - s}L${x + s * .7} ${y}L${x} ${y + s}L${x - s * .7} ${y}Z" fill="#e07aff" stroke="#0a0614" stroke-width="1.2" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="${s * .28}" fill="#fff" opacity=".8"/>`;
const head = (x, y, s, g) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 10C-9 -2 -6 -8 0 -8C6 -8 9 -2 9 10Z" fill="url(#${g})" ${_O}/>
  <path d="M-5 -5L-8 -12L-2 -7.5M5 -5L8 -12L2 -7.5" fill="#4a2a6a" ${_O} stroke-width="1.3"/><path d="M-5.2 0L-1.6 1.4L-2 3.2Q-4.6 3.2 -5.2 0Z M5.2 0L1.6 1.4L2 3.2Q4.6 3.2 5.2 0Z" fill="#ff4ad8" stroke="#0a0614" stroke-width=".8"/></g>`;
const NM_MOD_ICON = {
  /* drei Gegner, jeder mit violettem Affix-Siegel */
  nmLegion: _V(_G('lgA', '#8a6aa8', '#3a1e58', '#1a0a2a') + _G('lgB', '#a888c8', '#4a2a6a', '#1e0e30'),
    `${head(10.5, 31, .95, 'lgA')}${head(37.5, 31, .95, 'lgA')}${head(24, 30, 1.15, 'lgB')}
     ${sig(10.5, 14, 3.6)}${sig(37.5, 14, 3.6)}${sig(24, 9.5, 4.4)}${_S('M18.5 37Q18.6 30 20.5 26')}`),
  /* Doppel-Siegel ueber einer Krone */
  nmTwin: _V(_G('twC', '#e0b0ff', '#8a3ac8', '#3a0e68'),
    `<path d="M8 40L6 22L14 29L20 17L24 24L28 17L34 29L42 22L40 40Z" fill="url(#twC)" ${_O}/><rect x="7.5" y="38" width="33" height="5.5" rx="1.5" fill="#5a1e8a" ${_O}/>
     <circle cx="17" cy="40.8" r="1.4" fill="#ff4a8a" stroke="#0a0614" stroke-width=".9"/><circle cx="31" cy="40.8" r="1.4" fill="#ff4a8a" stroke="#0a0614" stroke-width=".9"/>
     ${sig(17, 9, 5.4)}${sig(31, 9, 5.4)}${_S('M10 35L9 26')}`),
  /* Mond ueber erloschenem Lagerfeuer */
  nmSleepless: _V(_G('slM', '#f0d0ff', '#a06ad8') + _G('slW', '#a87a50', '#4a2a14'),
    `<path d="M30 4A11 11 0 1 0 42 19A8.5 8.5 0 1 1 30 4Z" fill="url(#slM)" ${_O} stroke-width="1.5"/>
     <circle cx="34" cy="13" r="2.4" fill="#ff3a6a" stroke="#0a0614" stroke-width="1"/><ellipse cx="34" cy="13" rx=".6" ry="1.7" fill="#0a0614"/>
     <path d="M6 42L36 34M10 34L40 42" stroke="#0a0614" stroke-width="6" stroke-linecap="round"/><path d="M6 42L36 34M10 34L40 42" stroke="url(#slW)" stroke-width="3.6" stroke-linecap="round"/>
     <path d="M15 33Q12 28 16 24Q16 28 20 30Q21 26 19 22Q25 26 24 33Z" fill="#5a5070" ${_O} stroke-width="1.3" opacity=".85"/>
     <path d="M20 20Q17 16 21 12M24 18Q27 14 24 10" fill="none" stroke="#9a92b4" stroke-opacity=".6" stroke-width="1.6" stroke-linecap="round"/>${_S('M27 8Q25 12 26.5 17')}`),
};
NM_MOD_ICON.endlessNightmare = NM_MOD_ICON.nmLegion; NM_MOD_ICON.twinTerrors = NM_MOD_ICON.nmTwin;
/* Affix-Ring zieht als Rauchfaden vom Schaedel zum Auge */
NM_MOD_ICON.lingeringDread = _V(_G('ldS', '#e8e0f0', '#9a8ab0', '#4a3e5a') + `<radialGradient id="ldI"><stop offset="0" stop-color="#ffd86a"/><stop offset=".55" stop-color="#ff3a5a"/><stop offset="1" stop-color="#6a0a3a"/></radialGradient>`,
  `<path d="M5 41C4 33 9 29 15 29C21 29 25 33 24 41L22 44H8Z" fill="url(#ldS)" ${_O}/><path d="M8.5 35L12.5 36.2L12 38.5Q9 38.6 8.5 35ZM20.5 35L16.5 36.2L17 38.5Q20 38.6 20.5 35Z" fill="#0a0614"/>
   <path d="M11 44V41.5M14.5 44V41.5M18 44V41.5" stroke="#0a0614" stroke-width="1.1"/>
   <path d="M15 28Q12 21 18 18Q25 15 22 10Q20 6 26 5" fill="none" stroke="#0a0614" stroke-width="5" stroke-linecap="round"/>
   <path d="M15 28Q12 21 18 18Q25 15 22 10Q20 6 26 5" fill="none" stroke="#c070ff" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="4 2.5"/>
   <circle cx="36" cy="17" r="10" fill="none" stroke="#0a0614" stroke-width="4.4"/><circle cx="36" cy="17" r="10" fill="none" stroke="#e07aff" stroke-width="2.2"/>
   <path d="M28.5 17Q36 10 43.5 17Q36 24 28.5 17Z" fill="#f6ecff" ${_O} stroke-width="1.4"/><circle cx="36" cy="17" r="3.6" fill="url(#ldI)" stroke="#0a0614" stroke-width="1"/><ellipse cx="36" cy="17" rx="1" ry="2.8" fill="#0a0614"/>
   ${_S('M7.5 37Q7.8 33 10.5 31')}`);
NMM.forEach(m => { DIFF_MOD_ICON[m.id] = NM_MOD_ICON[m.id]; });

const isNM = id => NM_MOD_IDS.includes(id);
const nmList = cur => DIFF_MOD_ORDER.concat(cur === 'nightmare' ? NM_MOD_IDS : []).filter(id => DIFF_MODS[id]);
const nmEff = (ctx, cur) => diffModsEff(ctx).filter(id => cur === 'nightmare' || !isNM(id));
const modded = k => k === 'hard' || k === 'nightmare';
/* Stufen: e ab x3.00, f ab x3.50 (bauen auf d auf) */
const TIERS = ['t-a', 't-b', 't-c', 't-d', 't-e', 't-f'];
const nmTierCls = (cur, on) => { const m = diffScoreMult(cur, on), n = on.length;
  if(!n) return ['t-a']; if(m >= 3.5) return ['t-c', 't-d', 't-e', 't-f']; if(m >= 3.0) return ['t-c', 't-d', 't-e']; if(m >= 2.5) return ['t-c', 't-d']; if(m >= 2.0) return ['t-c']; return ['t-b']; };

/* Sperre: Solo = eigener Stand, Lobby = alle Spieler (NM_LOBBY_LOCK = Namen ohne Freischaltung) */
const nmLock = ctx => { const s = typeof window.nmBlock === 'function' ? window.nmBlock(ctx) : ''; return s.replace(/Missing: (.*)$/, '<span class="nm-miss">Missing: $1</span>'); };
const LOCK_SVG = `<svg viewBox="0 0 24 24" width="100%" height="100%"><path d="M7.5 11V8A4.5 4.5 0 0 1 16.5 8V11" fill="none" stroke="#0a0614" stroke-width="3.4"/><path d="M7.5 11V8A4.5 4.5 0 0 1 16.5 8V11" fill="none" stroke="#b8a8d0" stroke-width="1.6"/><rect x="5" y="10.5" width="14" height="10.5" rx="2" fill="#8a7aa8" stroke="#0a0614" stroke-width="1.4"/><circle cx="12" cy="15" r="1.5" fill="#0a0614"/><path d="M12 15.5V18" stroke="#0a0614" stroke-width="1.4" stroke-linecap="round"/></svg>`;

drawDiff = function(){
  const el = heroSelectEl(), ctx = HSEL.ctx; if(!el || !ctx) return;
  const bar = el.querySelector('.hs-bar'); if(!bar) return;
  const cov = bar.querySelector('.hs-cov'); if(cov) cov.remove();
  let cur = diffCur(ctx); const lk = nmLock(ctx); if(cur === 'nightmare' && lk) cur = 'hard';
  const canSet = ctx.mode !== 'guest', mods = nmEff(ctx, cur);
  let box = bar.querySelector('.hs-diff');
  const sg = [cur, canSet, ctx.mode, mods.join(','), lk].join('|');
  if(!box){ box = document.createElement('div'); box.className = 'hs-diff'; bar.insertBefore(box, bar.firstChild); }
  if(box._sig !== sg){
    box._sig = sg;
    box.innerHTML = `<div class="dseg" role="group" aria-label="Difficulty">${DIFF_ORDER.filter(k => k !== 'nightmare' || (window.nmVisible && window.nmVisible())).map(k => {
      const L = k === 'nightmare' && lk, tip = L ? `<div class="dtip"><b><i class="dico dico-t">${diffIcon(k)}</i>Nightmare</b>${lk}</div>` : diffTipHtml(k);
      return `<button class="dbtn b-no d-${k} ${k === cur ? 'on' : ''}${L ? ' nm-lock' : ''}" data-dsel="${k}" data-tip="${DIFFS[k].name}" data-tiph="${encodeURIComponent(tip)}" ${canSet && !L ? '' : 'aria-disabled="true"'}><i class="dico">${diffIcon(k)}${L ? `<u class="nm-pad">${LOCK_SVG}</u>` : ''}</i>${k === 'nightmare' ? '<span class="nm-lbl">Nightmare</span>' : DIFFS[k].name}${k === 'nightmare' ? '<b class="nm-bglow"></b>' : ''}</button>`; }).join('')}</div>
      <button class="dmodbtn b-no${mods.length ? ' has' : ''}${cur === 'nightmare' ? ' nm' : ''}" data-dact="mods" ${modded(cur) ? '' : 'tabindex="-1" aria-hidden="true" style="visibility:hidden"'}><i class="dico dico-s">${diffIcon(cur === 'nightmare' ? 'nightmare' : 'hard')}</i>Modifiers (${mods.length})</button>
      <div class="dfac d-${cur}">×${diffFac(cur, mods)} score${canSet ? '' : ' (set by host)'}</div>`;
  }
  const o = el.querySelector('.dmod');
  if(o && !modded(cur)) o.remove();
  else if(o && o._sig !== sg){ o._sig = sg; diffModsPatch(o, ctx); }
};

/* Zusatz-Ebenen der Stufen e/f */
const NM_BACK = (() => {
  const runes = ['M0 -6V6M-4 -2L4 2', 'M-4 -5L4 5M4 -5L-4 5', 'M-4 5L0 -6L4 5M-2.5 1H2.5', 'M-4 -4H4L-4 4H4', 'M0 -6L4 0L0 6L-4 0Z', 'M-4 -6V6M-4 0L4 -6M-4 0L4 6'];
  let ring = ''; for(let i = 0; i < 12; i++){ const a = i * 30; ring += `<g transform="rotate(${a}) translate(0 -88) rotate(${-a})"><path d="${runes[i % 6]}"/></g>`; }
  window.NM_TOP = `<div class="nm-eye"><svg viewBox="-110 -50 220 100"><defs>
      <radialGradient id="nmEI"><stop offset="0" stop-color="#ffe6a0"/><stop offset=".35" stop-color="#ff4a2a"/><stop offset=".8" stop-color="#8a0a3a"/><stop offset="1" stop-color="#3a0420"/></radialGradient>
      <radialGradient id="nmES"><stop offset="0" stop-color="#4a0e2e"/><stop offset="1" stop-color="#14040e"/></radialGradient>
      <clipPath id="nmEC"><path d="M-100 0Q0 -72 100 0Q0 72 -100 0Z"/></clipPath></defs>
    <g class="nm-lid"><path d="M-100 0Q0 -72 100 0Q0 72 -100 0Z" fill="url(#nmES)" stroke="#ff3a8a" stroke-opacity=".55" stroke-width="2"/>
      <g clip-path="url(#nmEC)"><path d="M-80 -6Q-60 -10 -48 -4M-84 8Q-64 10 -50 4M80 -6Q60 -10 48 -4M84 8Q64 10 50 4" fill="none" stroke="#c0204a" stroke-opacity=".7" stroke-width="1.4"/>
        <g class="nm-iris"><circle r="30" fill="url(#nmEI)"/><circle r="30" fill="none" stroke="#0a0614" stroke-width="2"/><circle r="22" fill="none" stroke="#ffb060" stroke-opacity=".35" stroke-width="1"/>
          <path class="nm-pup" d="M0 -26Q7 0 0 26Q-7 0 0 -26Z" fill="#0a0614"/></g></g></g></svg></div>
  <svg class="nm-ring" viewBox="-100 -100 200 200"><g class="nm-rr"><circle r="99" class="c"/><circle r="76" class="c"/>${ring}</g></svg>`;
  return `<i class="nm-void"><b></b></i>`; })();
const NM_FRONT = (() => {
  const chain = side => { let l = ''; for(let i = 0; i < 13; i++) { const e = `cx="0" cy="${i * 11}" rx="${i % 2 ? 1.6 : 4.2}" ry="6.5"`; l += `<ellipse ${e} class="k"/><ellipse ${e} class="m"/>`; }
    return `<div class="nm-chain ${side}"><svg viewBox="-6 -6 12 150"><g class="sw">${l}</g></svg></div>`; };
  let w = ''; for(let i = 0; i < 16; i++){ const d = 6 + (i * 7) % 5; w += `<i style="left:${3 + (i * 53) % 94}%;animation-duration:${d}s;animation-delay:${-(i * 1.9) % d}s;--dx:${(i % 5 - 2) * 12}px;--s:${(.6 + (i % 4) * .25).toFixed(2)}"></i>`; }
  const rift = side => `<svg class="nm-rift ${side}" viewBox="0 0 60 140" preserveAspectRatio="none"><path d="M30 0L22 14L34 26L18 44L32 58L20 76L30 92L24 110L30 140L36 112L32 94L42 76L30 58L44 42L36 26L42 12Z" class="v"/>
    <path d="M30 6L26 16L33 27L24 44L32 58L25 76L31 92L28 110L30 132" class="g"/></svg>`;
  const tent = (side, k) => `<div class="nm-tent ${side} k${k}"><svg viewBox="0 0 60 200"><g class="sw"><path d="M18 200C14 160 4 140 10 104C16 70 40 62 38 34C37 20 28 12 34 2C46 14 50 30 48 46C46 74 28 86 26 112C24 140 34 166 40 200Z" class="b"/>
    ${[[30, 160, 3.6], [24, 132, 3.2], [24, 106, 2.8], [32, 80, 2.4], [40, 56, 2], [42, 36, 1.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" class="sk"/>`).join('')}</g></svg></div>`;
  return `<div class="nm-wisp">${w}</div>${chain('l')}${chain('r')}${rift('l')}${rift('r')}${tent('l', 1)}${tent('l', 2)}${tent('r', 1)}${tent('r', 2)}<i class="nm-beat"></i>`; })();

window.NM_TOP = '';   /* 15.12. Nutzer: grosses Auge oben samt Runenring entfernt (beide Stufen) */
const tile = (ctx, id, on, guest) => { let h = diffModTile(ctx, id, on, guest);
  if(isNM(id)) h = h.replace('<div class="dmt', '<div class="dmt dmt-nm').replace('<span class="dmt-ico">', `<span class="dmt-nmb">${diffIcon('nightmare')}</span><span class="dmt-ico">`);
  return h; };
diffModsHtml = function(ctx){
  const cur = diffCur(ctx), on = nmEff(ctx, cur), guest = ctx && ctx.mode === 'guest', nm = cur === 'nightmare';
  const tiles = nmList(cur).map(id => tile(ctx, id, on, guest)).join('');
  const fx = DMOD_FX.replace('<i class="fx-red"></i>', '<i class="fx-red"></i>' + NM_BACK).replace('<div class="fx-emb">', DMOD_PENT + '<div class="fx-emb">').replace(/<\/div>\s*$/, NM_FRONT + '</div>');
  return `<div class="dmod-box ${nm ? 'nm ' : ''}${nmTierCls(cur, on).join(' ')}"><i class="dmod-pil l"></i><i class="dmod-pil r"></i>${fx}${NM_TOP}
    <div class="dmod-head"><i class="dmod-torch"><b></b></i>
      <div><div class="dmod-title"><i class="dico dico-m">${diffIcon(nm ? 'nightmare' : 'hard')}<b class="dmod-eye l"></b><b class="dmod-eye r"></b></i>${nm ? 'Nightmare' : 'Hard'} Modifiers</div>
      <div class="dmod-fac">Total score <b>×${diffFac(cur, on)}</b><span>${on.length ? on.length + ' active' : 'none active'}${guest ? ', chosen by the host' : ''}</span></div></div>
      <i class="dmod-torch r"><b></b></i></div>
    <div class="dmod-runes"><i></i><b></b><i></i></div>
    <div class="dmod-grid">${tiles}</div>
    <button class="mbtn b-pri dmod-done" data-dact="done">Done</button></div>`; };
diffModsPatch = function(o, ctx){
  const cur = diffCur(ctx), box = o.querySelector('.dmod-box'), lay = cur + '|' + nmList(cur).map(id => id + (diffModOk(ctx, id) ? '' : '!')).join(',');
  if(!box || o._lay !== lay){ o._lay = lay; o.innerHTML = diffModsHtml(ctx); diffModsFit(o); return; }
  const on = nmEff(ctx, cur);
  o.querySelectorAll('.dmt').forEach(t => { const act = diffModOk(ctx, t.dataset.dmod) && on.includes(t.dataset.dmod); t.classList.toggle('on', act); t.setAttribute('aria-pressed', act); });
  const f = box.querySelector('.dmod-fac'); if(f){ const b = f.querySelector('b'), s = f.querySelector('span'); b.textContent = '×' + diffFac(cur, on); s.textContent = on.length ? on.length + ' active' : 'none active'; }
  const tr = nmTierCls(cur, on); TIERS.forEach(c => { if(!tr.includes(c)) box.classList.remove(c); }); tr.forEach(c => box.classList.add(c));
};
/* Fenster oeffnen: Lay-Signatur passend zu diffModsPatch */
document.addEventListener('click', ev => { const t = ev.target.closest && ev.target.closest('[data-dact=mods]'); if(!t) return;
  setTimeout(() => { const o = document.querySelector('#heroSelect .dmod'); if(o){ o._lay = ''; diffModsPatch(o, HSEL.ctx); } }, 0); }, true);

const css = document.createElement('style'); css.id = 'nmCss'; css.textContent = `
/* ---------- Heldenwahl-Knopf ---------- */
#heroSelect .hs-diff .dbtn{font-size:12px;padding:2px 7px 2px 4px;gap:3px}
#heroSelect .hs-diff .dbtn.d-nightmare{position:relative;overflow:visible}
#heroSelect .hs-diff .dbtn.d-nightmare .nm-lbl{position:relative;z-index:1}
#heroSelect .hs-diff .dbtn.d-nightmare:not(.nm-lock):not(.on){color:#b49ad0!important}
#heroSelect .hs-diff .dbtn.d-nightmare:hover:not(.nm-lock):not(.on){color:#f0d8ff!important;background:linear-gradient(#2a1438,#160a20)!important}
#heroSelect .hs-diff .dbtn.d-nightmare:hover:not(.nm-lock):not(.on) .dico{filter:drop-shadow(0 0 4px rgba(220,80,255,.8))}
#heroSelect .hs-diff .dbtn.d-nightmare.on{background:linear-gradient(#7a2a9a,#3a0a4e 60%,#24062e)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.14),inset 0 -2px 6px rgba(255,40,90,.35)!important;color:#fff!important;text-shadow:0 0 6px rgba(255,90,200,.7),0 1px 0 #0a0614!important}
.dbtn.d-nightmare .dico{position:relative}
.dbtn.d-nightmare.on .dico{animation:nmIco 2.6s ease-in-out infinite}
@keyframes nmIco{0%,100%{transform:scale(1);filter:drop-shadow(0 0 2px rgba(255,60,200,.6))}50%{transform:scale(1.08);filter:drop-shadow(0 0 5px rgba(255,40,120,.95))}}
.dseg:has(.d-nightmare.on){overflow:visible}
#heroSelect .hs-diff .dbtn.d-nightmare{border-radius:0 7px 7px 0!important}
.dbtn .nm-bglow{position:absolute;inset:-2px;border-radius:0 11px 11px 0;pointer-events:none;opacity:0;box-shadow:0 0 10px 2px rgba(200,40,255,.65),0 0 22px 4px rgba(255,30,90,.35);transition:opacity .5s}
.dbtn.d-nightmare.on .nm-bglow{animation:nmAura 2.6s ease-in-out infinite}
@keyframes nmAura{0%,100%{opacity:.35}50%{opacity:1}}
.dbtn.nm-lock{cursor:not-allowed!important;color:#5e5470!important}
.dbtn.nm-lock .dico>svg{filter:grayscale(1) brightness(.45)}
.nm-pad{position:absolute;right:-3px;bottom:-3px;width:11px;height:11px;display:block}
.nm-miss{color:#ff9ad8;font-weight:700}
.dfac.d-nightmare{color:#e08aff;text-shadow:0 0 6px rgba(200,60,255,.4)}
#heroSelect .hs-diff .dmodbtn.nm{color:#f4d8ff!important;border-color:#7a2a9a!important;background:linear-gradient(#4a1a5e,#22082e)!important;box-shadow:0 2px 0 #14041a!important}
#heroSelect .hs-diff .dmodbtn.nm.has{border-color:#d45adf!important;box-shadow:0 0 6px rgba(220,80,255,.55),0 2px 0 #14041a!important}
/* ---------- Nightmare-Kacheln ---------- */
.dmt.dmt-nm{border-color:#4a2a62;background:linear-gradient(#24143a,#140a20)}
.dmt.dmt-nm:after{opacity:1!important;background:linear-gradient(90deg,transparent,rgba(200,80,255,.06),transparent)!important}
.dmt.dmt-nm .dmt-name{color:#e8c8ff}
.dmt.dmt-nm .dmt-ico{box-shadow:0 0 0 2px #6a2a8a,0 0 10px rgba(200,60,255,.4)}
.dmt-nmb{position:absolute;left:4px;top:4px;width:16px;height:16px;z-index:2;filter:drop-shadow(0 0 3px rgba(255,60,200,.7))}
.dmt.dmt-nm.on{border-color:#d860ff;background:linear-gradient(#3e1a4e,#1a0a26);box-shadow:0 0 0 1px #f0b0ff inset,0 0 16px rgba(210,70,255,.6),0 0 34px rgba(255,40,110,.25),0 3px 0 #0a0614}
.dmt.dmt-nm.on .dmt-f{color:#ffd0ff;border-color:#8a3ab0;background:#22082e}
/* ---------- Nightmare-Fenster Grundton ---------- */
.dmod-box.nm .dmod-title{color:#e89aff}
.dmod-box.nm .dmod-eye{top:44%;height:26%;background:radial-gradient(ellipse at 50% 60%,#fff0ff,#ff7ae0 30%,#c020ff 60%,transparent 74%)}
.dmod-box.nm .dmod-eye.l{left:39%}.dmod-box.nm .dmod-eye.r{left:61%}
/* ---------- Stufe e (x3.00) und f (x3.50): Huellen blenden, innere Animationen laufen immer ---------- */
.dmod-fx>.nm-void,.dmod-box>.nm-eye,.dmod-box>.nm-ring,.dmod-fx>.nm-wisp,.dmod-fx>.nm-chain,.dmod-fx>.nm-rift,.dmod-fx>.nm-tent,.dmod-fx>.nm-beat{position:absolute;opacity:0;pointer-events:none;
  transition:opacity 1.3s ease,transform 1.5s cubic-bezier(.3,0,.2,1),clip-path 1.5s cubic-bezier(.5,0,.3,1)}
.nm-void{inset:0}
.nm-void b{position:absolute;inset:0;background:radial-gradient(ellipse 70% 60% at 50% 45%,transparent 40%,rgba(60,0,80,.6) 72%,rgba(14,0,22,.92)),linear-gradient(rgba(120,20,160,.16),rgba(120,20,160,.16)),radial-gradient(ellipse 50% 30% at 50% 108%,rgba(170,30,255,.35),transparent 70%);animation:nmBreath 6s ease-in-out infinite alternate}
@keyframes nmBreath{from{opacity:.75}to{opacity:1}}
.dmod-box.t-e .nm-void{opacity:1}
.nm-eye{left:50%;top:-58px;width:190px;height:86px;margin-left:-95px;transform:scale(.85);z-index:3}
.nm-eye svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 0 14px rgba(255,40,140,.55))}
.nm-lid{transform:scaleY(.04);transform-origin:0 0;transition:transform 1.8s cubic-bezier(.6,0,.2,1)}
.nm-iris{animation:nmLook 9s ease-in-out infinite}
@keyframes nmLook{0%,100%{transform:translate(0,0)}22%{transform:translate(-16px,2px)}48%{transform:translate(3px,-2px)}74%{transform:translate(17px,1px)}}
.nm-pup{transform-origin:0 0;transform:scaleX(.7);transition:transform 1.6s ease}
.dmod-box.t-e .nm-eye{opacity:1;transform:none}
.dmod-box.t-e .nm-lid{transform:scaleY(.62)}
.dmod-box.t-f .nm-eye{opacity:1;transform:scale(1.08)}
.dmod-box.t-f .nm-lid{transform:scaleY(1)}
.dmod-box.t-f .nm-pup{transform:scaleX(1.5)}
.nm-ring{left:50%;top:-92px;width:156px;height:156px;margin-left:-78px;transform:scale(.7) rotate(-30deg);z-index:2}
.nm-rr{animation:nmSpin 60s linear infinite;transform-origin:0 0}
@keyframes nmSpin{to{transform:rotate(360deg)}}
.nm-ring path,.nm-ring .c{fill:none;stroke:#e070ff;stroke-width:1.6;stroke-linecap:round;filter:drop-shadow(0 0 3px rgba(220,80,255,.95))}
.nm-ring .c{stroke-width:.8;stroke-dasharray:3 5;stroke-opacity:.7}
.dmod-box.t-f .nm-ring{opacity:.9;transform:none}
.nm-wisp{inset:0}
.nm-wisp i{position:absolute;bottom:-20px;width:7px;height:7px;border-radius:50%;background:radial-gradient(#ffd8ff,#c040ff 50%,transparent 72%);transform:scale(var(--s));animation:nmWisp 7s linear infinite}
@keyframes nmWisp{0%{transform:translate(0,0) scale(var(--s));opacity:0}15%{opacity:.9}85%{opacity:.6}100%{transform:translate(var(--dx),-460px) scale(calc(var(--s) * .4));opacity:0}}
.dmod-box.t-e .nm-wisp{opacity:1}
.nm-chain{top:0;width:16px;height:150px;clip-path:inset(0 0 100% 0)}
.nm-chain.l{left:58px;transform:rotate(-14deg);transform-origin:50% 0}.nm-chain.r{right:58px;transform:rotate(14deg);transform-origin:50% 0}
.nm-chain svg{width:100%;height:100%;overflow:visible}
.nm-chain .sw{animation:nmSway 5.5s ease-in-out infinite alternate;transform-origin:0 -6px}
.nm-chain.r .sw{animation-delay:-2.4s}
@keyframes nmSway{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
.nm-chain ellipse{fill:none}.nm-chain .k{stroke:#0a0614;stroke-width:3.6}.nm-chain .m{stroke:#7a6a92;stroke-width:1.6}
.dmod-box.t-e .nm-chain{opacity:.95;clip-path:inset(0 -20px 0 -20px)}
.nm-rift{top:0;width:60px;height:150px;clip-path:inset(0 0 100% 0);filter:drop-shadow(0 0 10px rgba(220,60,255,.75))}
.nm-rift.l{left:26%}.nm-rift.r{right:26%;transform:scaleX(-1)}
.nm-rift .v{fill:#0a0410;stroke:#0a0614;stroke-width:2}
.nm-rift .g{fill:none;stroke:#ff5ae0;stroke-width:2;stroke-linecap:round;animation:nmRiftG 2.4s ease-in-out infinite alternate}
@keyframes nmRiftG{from{stroke-opacity:.45}to{stroke-opacity:1}}
.dmod-box.t-f .nm-rift{opacity:.9;clip-path:inset(0 -30px -10px -30px)}
.nm-tent{bottom:-8px;width:60px;height:200px;transform:translateY(105%)}
.nm-tent{z-index:1}.nm-tent.l.k1{left:31%;height:170px}.nm-tent.l.k2{left:24%;height:130px;width:46px}
.nm-tent.r.k1{right:31%;height:170px}.nm-tent.r.k2{right:24%;height:130px;width:46px}
.nm-tent.r svg{transform:scaleX(-1)}
.nm-tent svg{width:100%;height:100%;overflow:visible}
.nm-tent .sw{transform-origin:30px 200px;animation:nmTent 6s ease-in-out infinite alternate}
.nm-tent.k2 .sw{animation-duration:4.6s;animation-delay:-1.7s}
@keyframes nmTent{from{transform:rotate(-5deg)}to{transform:rotate(6deg)}}
.nm-tent .b{fill:#2a0e3a;stroke:#0a0614;stroke-width:2.4}
.nm-tent .sk{fill:#8a3aa8;stroke:#0a0614;stroke-width:1.2}
.dmod-box.t-f .nm-tent{opacity:1;transform:none}
.dmod-box.t-f .nm-tent.k2{transition-delay:.25s}
.nm-beat{inset:0;border-radius:inherit;box-shadow:inset 0 0 60px rgba(255,30,120,.45),inset 0 0 18px rgba(200,60,255,.5)}
.dmod-box.t-f .nm-beat{opacity:1;animation:nmBeat 1.9s ease-in-out infinite}
@keyframes nmBeat{0%,100%{opacity:.25}12%{opacity:1}24%{opacity:.45}36%{opacity:.9}60%{opacity:.25}}
/* bestehende Ebenen kippen ab e ins Violette (Filter-Uebergang, kein Sprung) */
.dmod-box .fx-hell,.dmod-box .fx-spk,.dmod-box .fx-emb,.dmod-box .dmod-pent,.dmod-box .dmod-runes{transition:opacity 1s ease,transform 1.1s cubic-bezier(.4,0,.3,1),clip-path 1.1s ease-in-out,filter 1.4s ease}
.dmod-box.t-e .fx-hell,.dmod-box.t-e .fx-spk,.dmod-box.t-e .fx-emb{filter:hue-rotate(-62deg) saturate(1.3)}
.dmod-box.t-e .dmod-pent{filter:hue-rotate(-50deg) brightness(1.1)}
.dmod-box.t-f .fx-hell{filter:hue-rotate(-75deg) saturate(1.6) brightness(1.15)}
.dmod-box.t-e .dmod-torch:before,.dmod-box.t-e .dmod-torch b{filter:hue-rotate(-75deg) saturate(1.7) brightness(1) drop-shadow(0 0 12px rgba(220,40,255,.9))}
.dmod-box.t-f .dmod-torch:before,.dmod-box.t-f .dmod-torch b{filter:hue-rotate(-90deg) saturate(2) brightness(1.15) drop-shadow(0 0 16px rgba(255,60,220,1))}
.dmod-box .dmod-torch b{transition:opacity 1s,filter 1.4s}
.dmod-title{transition:text-shadow 1s,color 1.2s}
.dmod-box.t-e .dmod-title{color:#ff9ae8;text-shadow:0 0 18px rgba(230,40,255,.6),0 2px 0 #0a0614,0 0 2px #0a0614}
.dmod-box.t-f .dmod-title{color:#ffc8f4;text-shadow:0 0 22px rgba(255,40,200,.85),0 0 40px rgba(160,30,255,.5),0 2px 0 #0a0614,0 0 2px #0a0614}
.dmod-fac b{transition:color 1s,text-shadow 1s}
.dmod-box.t-e .dmod-fac b{color:#ffb0f0;text-shadow:0 0 10px rgba(255,80,220,.7)}
.dmod-box.t-f .dmod-fac b{color:#fff;text-shadow:0 0 10px rgba(255,80,220,1),0 0 22px rgba(170,40,255,.8)}
.dmod-box.t-c.t-d.t-e{border-color:#6a1a5a;box-shadow:0 0 0 2px #0a0614,0 0 0 6px #1e0820,0 0 0 8px #7a1a6e,0 14px 50px rgba(0,0,0,.75),0 0 56px rgba(200,30,200,.32),inset 0 2px 0 rgba(255,255,255,.04),inset 0 0 80px rgba(0,0,0,.65)}
.dmod-box.t-c.t-d.t-e.t-f{border-color:#9a2a8a;box-shadow:0 0 0 2px #0a0614,0 0 0 6px #26062a,0 0 0 8px #b02a9a,0 14px 50px rgba(0,0,0,.75),0 0 70px rgba(255,40,200,.45),0 0 120px rgba(140,30,255,.3),inset 0 2px 0 rgba(255,255,255,.05),inset 0 0 90px rgba(0,0,0,.6)}
.dmod-box.t-e .dmt:not(.on){border-color:#4a1e4a}
.dmod-box .dmt{transition:border-color 1s,box-shadow 1s,background 1s}
.dmod-box.t-e .dmt.on:not(.dmt-nm){border-color:#e05ad0;box-shadow:0 0 0 1px #ffb0f0 inset,0 0 16px rgba(230,60,200,.6),0 0 34px rgba(160,40,255,.3),0 3px 0 #0a0614}
.dmod-box.t-e .dmt.on .dmt-f{color:#ffd0ff;border-color:#9a3a9a;background:#26082a}
/* Rahmen-Auge: Lid-Hintergrund im Stein */
.nm-eye:before{content:"";position:absolute;left:12%;right:12%;top:18%;bottom:18%;border-radius:50%;background:radial-gradient(#2a0a30,#0a0410 70%,transparent 72%)}
#heroSelect .hs-bar .hs-go{min-width:184px!important}
#heroSelect .hs-diff .dbtn{font-size:11.5px;padding:2px 6px 2px 4px}
#heroSelect .hs-diff .dbtn .dico{width:17px;height:17px}
`; document.head.appendChild(css);
})();
