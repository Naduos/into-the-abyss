/* 16.12.: Absichts-Platten (Grafiker, Entwurf /tmp/intentplate, vom Nutzer freigegeben).
   Jede Absicht sitzt auf einer farbigen Platte: Angriff rot, Debuff lila, Block blau, Heilung gruen, Buff orange, Sonstiges grau.
   Mehrere Absichten = EINE geteilte Platte (Variante a), feste Reihenfolge Angriff, Debuff, Block, Heilung, Buff, Sonstiges;
   gleiche Farbe teilt sich ein Feld ohne Trennstrich. Geschwaechter Angriff bleibt rot, Zahl blasser + Pfeil nach unten.
   Boss-Sondermechaniken, die bisher nur im Tooltip standen, bekommen eine eigene Platte (Farbe nach Aktion);
   Brann "War Horn" und The Bell "Swaying" bekommen ein eigenes Symbol (Stil intenticons.js) + Platte.
   Rein optisch: liest nur Zustand, kein rng. Die Huelle wird erst nach dem Laden aller Module gelegt (aeusserste Huelle),
   damit sie die fertige Ausgabe aller anderen intentHTML-Huellen sieht. Ommathra-Echo (omE-ip) bleibt unangetastet. */
(function(){
if(typeof document === 'undefined' || typeof intentHTML !== 'function') return;
const css = `
.intent{gap:4px}
.intent .ip:not(.omE-ip){position:relative;display:inline-flex;align-items:center;gap:3px;height:28px;box-sizing:border-box;padding:0 8px 0 4px;border-radius:10px;
  border:1.5px solid var(--pb);background:linear-gradient(180deg,var(--p1) 0%,var(--p2) 100%);color:var(--pt);text-shadow:0 1px 2px #000,0 0 1px #000;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 2px 3px rgba(0,0,0,.55);font-size:18px;outline-offset:1px}
.intent .ip:not(.omE-ip)::after{content:'';position:absolute;left:5px;right:5px;top:2px;height:1px;border-radius:1px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.2),transparent);pointer-events:none}
.intent .ip:not(.omE-ip):not(:has(svg)){padding:0 8px}
.intent .ip svg{flex:none;vertical-align:middle}
.intent .ip small{font-size:13px;margin-left:0}
.intent .ip small.ipx-pend{margin-left:1px;opacity:.78;font-style:italic}
.ip.ic-atk{--p1:rgba(92,14,20,.94);--p2:rgba(40,4,8,.94);--pb:#8a2c2c;--pt:#ff7066}
.ip.ic-blk{--p1:rgba(16,52,104,.94);--p2:rgba(6,22,52,.94);--pb:#3a6fb0;--pt:#a6d4ff}
.ip.ic-hel{--p1:rgba(14,78,38,.94);--p2:rgba(4,36,16,.94);--pb:#3a9a58;--pt:#8af5a4}
.ip.ic-deb{--p1:rgba(72,22,108,.94);--p2:rgba(30,6,50,.94);--pb:#8a4ac0;--pt:#e0b0ff}
.ip.ic-buf{--p1:rgba(112,58,8,.94);--p2:rgba(52,24,2,.94);--pb:#c07428;--pt:#ffc070}
.ip.ic-oth{--p1:rgba(70,72,82,.94);--p2:rgba(30,31,38,.94);--pb:#74767f;--pt:#dadce4}
.ip.frz.ic-oth{--pt:#bff2ff;font-size:15px}
/* geschwaecht: Platte bleibt rot, Zahl blasser + Pfeil nach unten */
.ip.ic-atk.weakened{--pt:#ffb4ae;--pb:#8a2c2c;border-color:#8a2c2c}
.ip.ic-atk.weakened::before{content:'';order:9;width:0;height:0;margin-left:2px;border:4px solid transparent;border-top:6px solid #ffb4ae;border-bottom:0;filter:drop-shadow(0 1px 0 #000)}
/* geteilte Platte */
.intent .ipg{display:inline-flex;gap:0;border-radius:10px;box-shadow:0 2px 3px rgba(0,0,0,.55);border:1.5px solid #120a0a;overflow:hidden;flex:none}
.intent .ipg .ip:not(.omE-ip){border-radius:0;border:0;box-shadow:inset 0 1px 0 rgba(255,255,255,.16),inset 0 1px 0 var(--pb),inset 0 -1px 0 var(--pb)}
.intent .ipg .ip:first-child{box-shadow:inset 0 1px 0 rgba(255,255,255,.16),inset 0 1px 0 var(--pb),inset 0 -1px 0 var(--pb),inset 1px 0 0 var(--pb)}
.intent .ipg .ip:last-child,.intent .ipg .ip:has(+ .ip:not(.ipj)){box-shadow:inset 0 1px 0 rgba(255,255,255,.16),inset 0 1px 0 var(--pb),inset 0 -1px 0 var(--pb),inset -1px 0 0 var(--pb)}
.intent .ipg .ip:first-child:last-child{box-shadow:inset 0 1px 0 rgba(255,255,255,.16),inset 0 0 0 1px var(--pb)}
.intent .ipg .ip + .ip:not(.ipj){border-left:1.5px solid #120a0a}
.intent .ipg .ip.ipj{padding-left:1px}
.intent .ipg .ip:has(+ .ipj){padding-right:4px}
.intent .ipg .ip.ipj::after{left:0}
.intent .ipg .ip:has(+ .ipj)::after{right:0}
/* schmale Felder bei sehr breiten Kombinationen (4+ Felder) */
.intent .ipg.ipw .ip:not(.omE-ip){padding:0 4px 0 3px;gap:1px;height:25px;font-size:16px}
.intent .ipg.ipw .ip svg{width:19px;height:19px}
.intent .ipg.ipw .ip small{font-size:11px}
.intent .ipg.ipw .ip.ipj{padding-left:1px}
`;
const st = document.createElement('style'); st.id = 'ipPlateCss'; st.textContent = css; document.head.appendChild(st);

/* ---------- neue Symbole (Stil intenticons.js: viewBox 40, dunkle Kontur, Schatten-Facette, Glanzlinie) ---------- */
const O = '#1c0405';
const F = (d, f, x = '') => `<path d="${d}" fill="${f}"${x}/>`;
const K = (d, w = 2.2) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const PS = (d, f, sd, sf, w = 2.2) => F(d, f) + F(sd, sf) + K(d, w);
const L = (d, w, c, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
const LL = (d, w, c) => L(d, w + 3, O) + L(d, w, c);
const G = (d, w = 1.2, o = .6) => L(d, w, '#fff', ` opacity="${o}"`);
const C = (x, y, r, f, w = 2.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${O}" stroke-width="${w}"/>`;
const IPX = {
  /* War Horn: gebogenes Elfenbein-Horn mit Goldringen, Schallwellen nach rechts oben */
  warhorn: PS('M3.5 35Q6 25 16.5 20Q23.5 16.6 25.4 6.6L38 15Q32.4 21.6 21.6 26.4Q12 30.6 7 37Z', '#f4e2b8',
      'M7 37Q12 30.6 21.6 26.4Q32.4 21.6 38 15L35.2 13Q30.6 19 20 23.6Q10.6 28 5 35.8Z', '#c9a46a', 2.2)
    + `<ellipse cx="31.7" cy="10.8" rx="7.4" ry="3" transform="rotate(34 31.7 10.8)" fill="#5a2e10" stroke="#ffb02a" stroke-width="1.8"/>`
    + `<ellipse cx="31.7" cy="10.8" rx="8.6" ry="4.1" transform="rotate(34 31.7 10.8)" fill="none" stroke="${O}" stroke-width="1.4"/>`
    + PS('M12.6 21.6L16.4 27.8L14 29L10.4 23.4Z', '#ffb02a', 'M16.4 27.8L14 29L12.4 26.4Z', '#c8740e', 1.5)
    + PS('M20.4 17.4L24.6 24.6L22.2 25.8L18.2 19.2Z', '#ffb02a', 'M24.6 24.6L22.2 25.8L20.4 22.6Z', '#c8740e', 1.5)
    + C(4.6, 36, 2.3, '#8a5428', 1.5)
    + LL('M33.5 1.8Q37.5 2.6 38.6 6.4', 1.4, '#ffd27a')
    + G('M7.4 30.6Q9.4 24.6 15.4 21.4', 1.2, .4),
  /* Swaying: Glocke schraeg gekippt, Kloeppel ausgeschwungen, graue Schwungboegen links und rechts */
  swaying: LL('M4.5 17Q3 24 6.5 30', 1.8, '#c8ccd6') + LL('M35.5 11Q38 18 35.8 24.5', 1.8, '#c8ccd6')
    + `<g transform="rotate(-16 20 6)">`
    + PS('M20 5Q30 7 31 21L34.5 30.5H5.5L9 21Q10 7 20 5Z', '#e8b840', 'M20 5Q30 7 31 21L34.5 30.5H20Z', '#b8861e', 2.4)
    + PS('M5.5 30.5H34.5V33.4H5.5Z', '#caa040', 'M20 30.5H34.5V33.4H20Z', '#9a7418', 1.8)
    + L('M20 1.4V5', 2.6, O) + C(20, 2, 1.9, '#8a5a2a', 1.4)
    + G('M13.4 12Q14.6 8.6 17.4 7.6', 1.2, .4) + G('M11.6 22.4L12.6 15.6', 1.1, .3)
    + `</g>` + C(24.6, 36.4, 3, '#caa040', 1.8),
};
const ipxSvg = (k, w) => `<svg width="${w}" height="${w}" viewBox="0 0 40 40">${IPX[k]}</svg>`;
window.IPX_ICONS = IPX;
try { SVG.ipxWarHorn = ipxSvg('warhorn', 16); SVG.ipxSwaying = ipxSvg('swaying', 16); } catch(x){}
/* vorhandenes Symbol auf Pillengroesse bringen (Breite/Hoehe des aeusseren svg) */
const sz = (svg, w) => !svg ? '' : svg.replace(/^<svg([^>]*?) width="[\d.]+"([^>]*?) height="[\d.]+"/, `<svg$1 width="${w}"$2 height="${w}"`);

/* ---------- Kategorie einer Pille ---------- */
const has = (h, k) => { try { return IN2[k] && h.includes(IN2[k][IN2_PICK[k]]); } catch(x){ return false; } };
const svgIn = (h, k) => { try { return SVG[k] && h.includes(SVG[k]); } catch(x){ return false; } };
window.ipCat = function(cls, inner){
  const m = /\bipc-([a-z]{3})\b/.exec(cls); if(m) return m[1];
  if(/\batk\b/.test(cls)) return 'atk';
  if(/\bdeb\b/.test(cls)) return 'deb';
  if(/\bfrz\b|\bsum\b/.test(cls)) return 'oth';
  if(/\bblk\b/.test(cls)) return has(inner, 'charge') ? 'oth' : 'blk';
  if(/\bbuf\b/.test(cls)){
    if(has(inner, 'heal') || has(inner, 'healAll') || has(inner, 'cleanse')) return 'hel';
    for(const k of ['el_chalice', 'el_undying', 'cit_rebuildrepair']) if(svgIn(inner, k)) return 'hel';
    if(svgIn(inner, 'el_shimmer')) return 'oth';
    if(/\d+ arms?\b/.test(inner) || inner.includes('Standby')) return 'oth';
    return 'buf';
  }
  return 'oth';
};
const ORD = {atk:0, deb:1, blk:2, hel:3, buf:4, oth:5};

/* ---------- Boss-Sonderabsichten: eigene Platten (bisher nur Tooltip) ---------- */
const pill = (cat, icon, txt) => `<span class="ip ipc-${cat} ipx-sp">${icon}${txt == null ? '' : txt}</span>`;
const condN = () => { try { return formationLiving().reduce((a, h) => a + ((h.status && h.status.condemned) | 0), 0); } catch(x){ return 0; } };
const tl = (icon, text) => `<div class="tl"><span class="ti">${icon}</span><span>${text}</span></div>`;
const condPend = e => { try {                                   // Helden, die Decree of Haste beim Zugende noch verurteilt (Regel wie enemyTurn-Huelle in bosses2)
  if(e.key !== 'boss' || typeof malActive !== 'function' || !malActive(e).includes('haste')) return 0;
  return heroList().filter(u => !u.dead && !(e.malViol || {})[u.id] && ((e.malCnt || {})[u.id] || 0) < 3).length; } catch(x){ return 0; } };
function specials(e, it, r){
  const P = [];
  const isBoss = e.boss || (typeof isB === 'function' && (() => { try { return isB(e); } catch(x){ return false; } })());
  if(isBoss && !e.mindStun && !e.frozen && !it.stagger && !(it.needsAegis && !(e.status && e.status.aegis))){
    if(it.exec || it.cata){                                                                                 // Royal Execution / Cataclysm: Zahl = Condemned-Stapel im Team
      const n = condN(), p = it.exec ? condPend(e) : 0; P.push(pill('atk', sz(SVG.condemnedIcon, 22), p ? `${n}<small class="ipx-pend">+${p}</small>` : n));
      const t = `Condemned stacks in your team: <b>${n}</b>`;
      r.tipHtml = (r.tipHtml || '') + tl(SVG.condemnedIcon, t); r.tip = (r.tip || '') + ', ' + t.replace(/<[^>]+>/g, '');
      if(p){ const t2 = `Decree of Haste: <b>+${p}</b> more if ${p === 1 ? 'a hero ends' : 'heroes end'} the turn with fewer than 3 cards played`;   // 20.12.: anstehende Haste-Verurteilung (wie Schadensvorschau)
        r.tipHtml += tl(SVG.condemnedIcon, t2); r.tip += ', ' + t2.replace(/<[^>]+>/g, ''); } }
    if(it.perLayer) P.push(pill('atk', sz(SVG.aegisIcon, 20), `<small>×${e.aegisL ? e.aegisL.length : 0}</small>`));   // Beam: stehende Aegis-Schichten
    if(it.st != null && SVG['sundial' + it.st]) P.push(pill('oth', sz(SVG['sundial' + it.st], 22)));           // Khepri Sonnenuhr
    if(it.night) P.push(pill('buf', sz(SVG.sunlessIcon, 22)));                                              // Night: Sunless (+30 % Schaden)
    if(it.corona) P.push(pill('oth', sz(SVG.coronaIcon, 22), it.corona));                                    // Corona-Countdown
    const OI = (() => { try { return OMMA.IC; } catch(x){ return null; } })();
    if(OI && it.omx){
      if(it.omx === 'stare') P.push(pill('atk', sz(OI.watched, 22)));
      if(it.omx === 'blink') P.push(pill('deb', sz(OI.watched, 22)));
      if(it.omx === 'abyssal') P.push(pill('atk', sz(OI.fixated, 22)));
      if(it.omx === 'storm') P.push(pill('atk', sz(OI.shard, 22), it.omN | 0));                           // lebende Memory Shards
      if(it.omx === 'sing') P.push(pill('buf', sz(OI.unraveling, 22), '+' + (hardOn() ? 2 : 1)));          // Singularity waechst je Einsatz
    }
  }
  if(!e.mindStun && !e.frozen && (e.elk === 'grimrider' || e.elk === 'grimhorn') && it.elx === 'horn'){
    P.push(pill('buf', ipxSvg('warhorn', 22), '+1'));
    // falsche Zwergen-Zeile (elites2 LINES 'horn' ohne elk-Pruefung) raus, eigenes Symbol in der War-Horn-Zeile
    r.tipHtml = (r.tipHtml || '').replace(/<div class="tl"><span class="ti">(?:(?!<div class="tl">)[\s\S])*?Calls a tank[\s\S]*?<\/div>/, '');
    r.tip = (r.tip || '').replace(/,? ?Calls a tank to stand right in front of him: the Shield Wall holds while it stands/, '');
    if(SVG.cit_mounted) r.tipHtml = r.tipHtml.replace(`<span class="ti">${SVG.cit_mounted}</span><span>War Horn`, `<span class="ti">${SVG.ipxWarHorn}</span><span>War Horn`);
  }
  if(!e.mindStun && !e.frozen && e.elk === 'thebell' && !it.elx && !it.dmg && it.name === 'Swaying'){
    P.push(pill('oth', ipxSvg('swaying', 22)));
    const t = 'Swaying: it never attacks. Every third round it tolls';
    r.tipHtml = (r.tipHtml || '') + tl(SVG.ipxSwaying, t); r.tip = (r.tip || '') + ((r.tip || '').endsWith(': ') || !r.tip ? '' : ', ') + t;
  }
  return P;
}
/* Vaelor: Aegis-Pille zeigt die Zahl der Schichten */
function aegisLayers(P, it){
  if(!it.layers) return;
  const p = P.find(p => p.cat === 'blk' && SVG.aegisIcon && p.inner.includes(SVG.aegisIcon) && !/<small>/.test(p.inner));
  if(p) p.inner += `<small>×${it.layers}</small>`;
}

function ipPlate(r, e){
  if(!r || typeof r.html !== 'string') return r;
  const it = e && e.intent;
  if(r.html.indexOf('omE-ip') >= 0 || r.html.indexOf('class="ipg') >= 0) return r;
  let add = [];
  try { if(it) add = specials(e, it, r); } catch(x){ add = []; }
  let html = r.html + add.join('');
  try { if(add.length && typeof dmOn === 'function' && dmOn('fogOfWar') && typeof dmFogHtml === 'function') html = r.html + dmFogHtml(add.join('')); } catch(x){}
  const P = [];
  const rest = html.replace(/<span class="ip([^"]*)">([\s\S]*?)<\/span>(?=<span class="ip|$)/g, (m, cls, inner) => { P.push({cls, inner, cat:ipCat(cls, inner)}); return ''; });
  if(!P.length){ if(add.length) r.html = html; return r; }
  if(it) aegisLayers(P, it);
  P.forEach((p, i) => p.i = i); P.sort((a, b) => ORD[a.cat] - ORD[b.cat] || a.i - b.i);
  const h = P.map((p, i) => `<span class="ip${p.cls.replace(/ ?ipc-[a-z]{3}/, '')} ic-${p.cat}${i && P[i - 1].cat === p.cat ? ' ipj' : ''}">${p.inner}</span>`).join('');
  r.html = (P.length > 1 ? `<span class="ipg${P.length >= 4 ? ' ipw' : ''}">${h}</span>` : h) + rest;
  return r;
}
window.ipPlate = ipPlate;
let done = false;
function install(){
  if(done) return; done = true;
  const _ih = intentHTML;
  intentHTML = function(e){ const r = _ih.apply(this, arguments); try { return ipPlate(r, e); } catch(x){ return r; } };
}
/* aeusserste Huelle: erst nachdem alle Skripte gelaufen sind */
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install); else setTimeout(install, 0);
})();
