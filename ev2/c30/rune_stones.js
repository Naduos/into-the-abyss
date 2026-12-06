/* ===== Rift Architect: Runensteine (Grafiker 03.12.) =====
   Jede Rune ist ein gekissener Rautenstein (gleiche Form wie der Runen-Sockel auf der Karte) mit eigenem eingeritzten Runenzeichen.
   runeStoneSVG(k, size, o): ab 28 px mit Seltenheits-Edelstein in der unteren Spitze, Glyphen-Leuchten nach Seltenheit (Common keins).
   Genutzt von runeSVG (runes_core.js) -> Sockel, Beutel, Lagerfeuer, Toasts, Tooltip des "+"-Abzeichens, Rune-Forge-Fenster. */
var RUNE_GLYPH = {
  rn_wide:   {c:'#d6b4ff', d:'M32 47 V17 M32 31 L23.5 20.5 M32 31 L40.5 20.5'},                               // Algiz: breitet sich aus
  rn_focus:  {c:'#ffcf4a', d:'M23.5 19 L32 33 L40.5 19 M32 17 V33 M27.5 40.5 a4.5 4.5 0 1 0 9 0 a4.5 4.5 0 1 0 -9 0'},   // Trichter in ein Auge
  rn_shelter:{c:'#78b6ff', d:'M32 17 L40.5 26 L25 45 M32 17 L23.5 26 L39 45'},                                 // Othala: Heim, Schutz
  rn_mend:   {c:'#6aeea2', d:'M27 17 V47 M27 17 L38 24.5 L27 32 L38 39.5 L27 47'},                             // Berkano: Heilung
  rn_relay:  {c:'#ff8ad6', d:'M24.5 46 V19 L32 28 L39.5 19 V46'},                                               // Ehwaz: Weitergabe
  rn_still:  {c:'#a8eeff', d:'M32 17 V47 M27 17 H37 M27 47 H37'},                                               // Isa: Stillstand
  rn_twin:   {c:'#ffe9a0', d:'M24.5 20 V44 L39.5 20 V44 L24.5 20'},                                            // Dagaz: gespiegelt, doppelt
  rn_impact: {c:'#ff6e4e', d:'M37 17 L26 29 L38 35 L27 47'},                                                    // Sowilo: Blitz
  rn_hinder: {c:'#c4e45a', d:'M32 17 V47 M24 27 L40 37'},                                                       // Naudiz: Hemmnis
  rn_valor:  {c:'#ff9c3e', d:'M32 18 V47 M22.5 28 L32 18 L41.5 28'},                                            // Tiwaz: Mut
};
var RS_GLOW = {common:0, uncommon:.5, rare:.75, epic:.95, legendary:1};
function rsCush(r, c){ return `M32 ${32 - r} Q${32 + c} ${32 - c} ${32 + r} 32 Q${32 + c} ${32 + c} 32 ${32 + r} Q${32 - c} ${32 + c} ${32 - r} 32 Q${32 - c} ${32 - c} 32 ${32 - r}Z`; }
function runeRarity(k){ const T = RUNE_TYPES[k] || {}; return T.rarity || 'common'; }
function runeStoneSVG(k, size = 16, o = {}){
  const G = RUNE_GLYPH[k] || RUNE_GLYPH.rn_still, rar = o.rar || runeRarity(k), small = size < 24, gem = o.gem != null ? o.gem : size >= 28;
  const u = 'rs' + (runeStoneSVG.n = (runeStoneSVG.n || 0) + 1), glow = small ? 0 : RS_GLOW[rar] || 0, rc = (RARITY[rar] || RARITY.common).color;
  const outer = rsCush(29, 22), inner = rsCush(19.5, 14.8);
  const speck = small ? '' : '<g fill="#000" opacity=".28"><circle cx="24" cy="38" r=".9"/><circle cx="41" cy="27" r=".7"/><circle cx="36" cy="44" r=".8"/><circle cx="22" cy="28" r=".6"/></g><g fill="#fff" opacity=".07"><circle cx="38" cy="21" r=".8"/><circle cx="27" cy="44" r=".7"/></g>';
  const facets = `<path d="M32 3 L32 12.5 M61 32 L51.5 32 M32 61 L32 51.5 M3 32 L12.5 32" stroke="#0a0616" stroke-width="${small ? 2 : 1.2}" opacity=".7"/>`
    + `<path d="${rsCush(29, 22).split(' Q')[0]} Q10 10 3 32 L12.5 32 Q17.2 17.2 32 12.5Z" fill="#fff" opacity=".09"/>`;   // linke obere Fase etwas heller
  const gl = glow ? `<filter id="${u}b" filterUnits="userSpaceOnUse" x="-8" y="-8" width="80" height="80"><feGaussianBlur stdDeviation="2.6"/></filter>` : '';
  const gT = small ? '' : ' transform="translate(32 31.5) scale(.8) translate(-32 -32)"';
  const glyph = `<g${gT}>` + (glow ? `<path class="rs-gl" d="${G.d}" stroke="${G.c}" stroke-width="7" fill="none" opacity="${glow}" filter="url(#${u}b)"/>` : '')
    + `<path d="${G.d}" stroke="#05020b" stroke-width="${small ? 11 : 8.4}" fill="none"/>`
    + `<path d="${G.d}" stroke="${G.c}" stroke-width="${small ? 6.2 : 4.4}" fill="none"/>`
    + (small ? '' : `<path d="${G.d}" stroke="#fff" stroke-width="1.3" fill="none" opacity=".45"/>`) + '</g>';
  const gemEl = gem ? `<g><path d="M24.5 53.5 L28.5 49 H35.5 L39.5 53.5 L32 63Z" fill="${rc}" stroke="#07040e" stroke-width="1.6"/>`
    + `<path d="M24.5 53.5 H39.5 M28.5 49 L30.4 53.5 L32 63 L33.6 53.5 L35.5 49" stroke="#fff" stroke-opacity=".45" stroke-width=".7" fill="none"/><path d="M28.5 49 L30.4 53.5 H24.5Z" fill="#fff" opacity=".32"/></g>` : '';
  return `<svg class="rstone" width="${size}" height="${size}" viewBox="0 0 64 64"><g stroke-linejoin="round" stroke-linecap="round">`
    + `<defs><linearGradient id="${u}e" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#77659c"/><stop offset=".5" stop-color="#3b2e5c"/><stop offset="1" stop-color="#170f2a"/></linearGradient>`
    + `<radialGradient id="${u}f" cx=".4" cy=".34" r=".78"><stop offset="0" stop-color="#4b3d70"/><stop offset=".6" stop-color="#2a2045"/><stop offset="1" stop-color="#140e24"/></radialGradient>${gl}</defs>`
    + `<path d="${outer}" fill="url(#${u}e)" stroke="#07040e" stroke-width="${small ? 4 : 2.6}"/>${facets}`
    + `<path d="${inner}" fill="url(#${u}f)" stroke="#0c0818" stroke-width="1.2"/>`
    + (small ? '' : `<path d="M12.5 32 Q17.2 17.2 32 12.5 Q46.8 17.2 51.5 32" stroke="#000" stroke-width="2.2" fill="none" opacity=".35" transform="translate(.8 1)"/><path d="M51.5 32 Q46.8 46.8 32 51.5 Q17.2 46.8 12.5 32" stroke="#a894d0" stroke-width="1" fill="none" opacity=".28"/>`)
    + `${speck}${glyph}`
    + (small ? '' : `<path d="M13 24 Q19 12 29 7.5" stroke="#fff" stroke-width="1.3" fill="none" opacity=".2"/>`)   // feine Glanzlinie, dezent (Regel 1b)
    + ((rar === 'epic' || rar === 'legendary') && !small ? `<path d="${rsCush(26.6, 20.2)}" stroke="#e8c070" stroke-width="1" fill="none" opacity=".75"/>` : '')   // Epic: feiner Goldrand
    + `${gemEl}</g></svg>`;
}
/* Rune-Symbole ueberall auf den Stein umstellen */
for(const k in RUNE_GLYPH){ SVG['rune_' + k] = runeStoneSVG(k, 18); if(RUNE_TYPES[k]) RUNE_TYPES[k].icon = SVG['rune_' + k]; }

/* ---------- Stein mit Seltenheits-Wirkung (Forge-Fenster, groß) ---------- */
function runeStoneFX(k, size, rarIn){
  const rar = rarIn || runeRarity(k), G = RUNE_GLYPH[k] || {}, pc = rar === 'legendary' ? 14 : rar === 'epic' ? 10 : rar === 'rare' ? 5 : 0;
  let parts = '';
  for(let i = 0; i < pc; i++){ const x = 12 + ((i * 37) % 76), dl = -(i * 0.53 % 3.2).toFixed(2), du = (2.6 + (i * 0.41) % 1.4).toFixed(2), gold = (rar === 'epic' || rar === 'legendary') && i % 3 === 0;
    parts += `<i class="rs-p" style="left:${x}%;animation-delay:${dl}s;animation-duration:${du}s;--pc:${gold ? '#ffe2a0' : 'var(--gc)'}"></i>`; }
  return `<div class="rs-wrap r-${rar}" style="--gc:${G.c};--rc:${RARITY[rar].color};width:${size}px;height:${size}px">`
    + (rar === 'epic' || rar === 'legendary' ? '<div class="rs-aura"></div>' : '') + (rar === 'rare' || rar === 'epic' || rar === 'legendary' ? '<div class="rs-halo"></div>' : '')
    + `${runeStoneSVG(k, size, {gem:true, rar})}${parts}</div>`;
}

/* ---------- Forge-Auswahlfenster ---------- */
{ const st = document.createElement('style'); st.textContent = `
#rfPick.rf2{background:radial-gradient(ellipse at 50% 45%,rgba(40,18,70,.55),rgba(6,3,12,.88) 70%)}
#rfPick.rf2 .rp-inner{position:relative;background:linear-gradient(180deg,#1b1332,#0f0a1c);border:1.5px solid #5b3d9e;border-radius:16px;padding:16px 26px 22px;box-shadow:0 0 0 1px #000,0 18px 50px #000c,0 0 40px #6a3ad033;animation:rfIn .22s ease-out}
#rfPick.rf2 h3{margin:0;font:700 23px/1.15 Cinzel,serif;color:#eadcff;letter-spacing:.04em;display:flex;align-items:center;justify-content:center;gap:12px;text-shadow:0 2px 0 #000}
#rfPick.rf2 h3::before,#rfPick.rf2 h3::after{content:'';width:54px;height:1px;background:linear-gradient(90deg,transparent,#9a70e0)}
#rfPick.rf2 h3::after{transform:scaleX(-1)}
#rfPick.rf2 .rp-sub{margin:5px 0 14px;font:500 13px/1.3 Inter,sans-serif;color:#b6a8cc}
#rfPick.rf2 .rp-sub b{color:#e8dcff}
#rfPick.rf2 .rp-step{display:inline-block;margin-left:8px;padding:1px 8px;border-radius:9px;background:#2a1d48;border:1px solid #5b3d9e;color:#d6c4f4;font-size:11.5px;font-weight:700}
#rfPick.rf2 .rp-row{gap:16px;flex-wrap:nowrap}
.rp-opt{width:178px;padding-top:6px;cursor:pointer;animation:rfOpt .32s ease-out backwards}
.rp-opt:nth-child(2){animation-delay:.06s}.rp-opt:nth-child(3){animation-delay:.12s}
.rp-card{position:relative;height:100%;box-sizing:border-box;padding:8px 12px 14px;border-radius:13px;border:2px solid transparent;
  background:linear-gradient(180deg,#221839,#140e25) padding-box,linear-gradient(180deg,var(--bc1),var(--bc2)) border-box;
  box-shadow:0 6px 16px #0009,inset 0 1px 0 #ffffff0d;transition:transform .16s ease-out,box-shadow .16s ease-out;text-align:center}
.rp-opt:hover .rp-card{transform:translateY(-6px);box-shadow:0 12px 24px #000b,0 0 18px color-mix(in srgb,var(--rc) 45%,transparent),inset 0 1px 0 #ffffff14}
.rp-card.r-common{--bc1:#6a6672;--bc2:#3a3742}
.rp-card.r-uncommon{--bc1:#3fbf78;--bc2:#1d5a3a}
.rp-card.r-rare{--bc1:#5b9dff;--bc2:#1f3f86}
.rp-card.r-epic{--bc1:#f0cc78;--bc2:#8a4ad8;background:radial-gradient(ellipse at 50% 22%,#3a1f63,#1a1030 62%,#120b22) padding-box,linear-gradient(160deg,#f6d88a,#b06bff 35%,#5a2aa8 65%,#e8c070) border-box}
.rp-card.r-legendary{--bc1:#ffb04a;--bc2:#c4560a;background:radial-gradient(ellipse at 50% 22%,#5a2a0e,#2a1408 62%,#1a0d06) padding-box,linear-gradient(160deg,#ffd98a,#ff8a1e 35%,#a8400a 65%,#ffc060) border-box}
.rs-wrap.r-legendary .rs-halo{inset:-24%;background:radial-gradient(circle,color-mix(in srgb,var(--gc) 34%,transparent) 0,color-mix(in srgb,#ff8a1e 26%,transparent) 40%,transparent 68%)}
.rs-wrap.r-legendary .rs-p{width:3.5px;height:3.5px}
.rp-card .rs-wrap{margin:2px auto 8px;transition:transform .2s ease-out;transform-origin:50% 35%}
.rp-opt:hover .rs-wrap{transform:scale(1.06)}
.rp-rar{font:800 10px/1 Inter,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--rc);opacity:.95;margin-top:2px}
.rp-name{font:700 15.5px/1.2 Cinzel,serif;color:var(--rc);margin:5px 0 7px;text-shadow:0 1px 0 #000,0 0 10px color-mix(in srgb,var(--rc) 25%,transparent)}
.rp-card.r-common .rp-name{color:#cfccd6}
.rp-div{height:1px;margin:0 8px 9px;background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--rc) 70%,transparent),transparent);position:relative}
.rp-div::after{content:'';position:absolute;left:50%;top:-3px;width:6px;height:6px;margin-left:-3px;transform:rotate(45deg);background:#140e25;border:1px solid color-mix(in srgb,var(--rc) 80%,transparent)}
.rp-fx{font:500 12.5px/1.38 Inter,sans-serif;color:#e4def0;text-align:center}
.rp-fx .kwy{color:#ffe08a;font-weight:700;cursor:help}
.rp-orn{position:absolute;width:20px;height:20px;pointer-events:none}
.rp-orn.tl{left:3px;top:3px}.rp-orn.tr{right:3px;top:3px;transform:scaleX(-1)}.rp-orn.bl{left:3px;bottom:3px;transform:scaleY(-1)}.rp-orn.br{right:3px;bottom:3px;transform:scale(-1,-1)}
/* Stein + Seltenheit */
.rs-wrap{position:relative;display:block}
.rs-wrap .rstone{position:relative;z-index:2;display:block;filter:drop-shadow(0 4px 3px #000b)}
.rs-wrap .rs-gl{animation:rsPulse 2.8s ease-in-out infinite}
.rs-wrap.r-uncommon .rstone{filter:drop-shadow(0 4px 3px #000b) drop-shadow(0 0 5px color-mix(in srgb,var(--gc) 30%,transparent))}
.rs-halo{position:absolute;inset:-16%;border-radius:50%;z-index:1;background:radial-gradient(circle,color-mix(in srgb,var(--gc) 30%,transparent) 0,color-mix(in srgb,var(--rc) 14%,transparent) 42%,transparent 66%);animation:rsBreath 3.2s ease-in-out infinite}
.rs-wrap.r-epic .rs-halo{inset:-24%;background:radial-gradient(circle,color-mix(in srgb,var(--gc) 34%,transparent) 0,color-mix(in srgb,#b06bff 22%,transparent) 40%,transparent 68%)}
.rs-aura{position:absolute;inset:-26%;z-index:1;border-radius:50%;opacity:.3;background:repeating-conic-gradient(from 0deg,color-mix(in srgb,#ffe2a0 40%,transparent) 0 3deg,transparent 3deg 22deg);
  -webkit-mask:radial-gradient(circle,transparent 30%,#000 44%,transparent 70%);mask:radial-gradient(circle,transparent 30%,#000 44%,transparent 70%);animation:rsSpin 18s linear infinite}
.rs-p{position:absolute;bottom:18%;z-index:3;width:3px;height:3px;border-radius:50%;background:var(--pc);box-shadow:0 0 4px var(--pc);opacity:0;animation:rsRise 3s linear infinite;pointer-events:none}
.rs-wrap.r-epic .rs-p{width:3.5px;height:3.5px}
@keyframes rsPulse{0%,100%{opacity:.55}50%{opacity:1}}
@keyframes rsBreath{0%,100%{opacity:.75;transform:scale(.97)}50%{opacity:1;transform:scale(1.03)}}
@keyframes rsSpin{to{transform:rotate(360deg)}}
@keyframes rsRise{0%{opacity:0;transform:translate(0,0)}15%{opacity:.9}70%{opacity:.6}100%{opacity:0;transform:translate(4px,-62px)}}
@keyframes rfIn{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}
@keyframes rfOpt{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
/* Sockel auf der Karte: der Stein fuellt die Raute */
.socket.rune.full{background:none;border-color:transparent !important;box-shadow:none;overflow:visible}
.socket.rune.full svg{width:19px;height:19px;flex:none;filter:drop-shadow(0 1px 1px #000)}
/* Beutel/Lagerfeuer: Rand in Seltenheitsfarbe */
.gemtile.rune{border-color:var(--sr) !important}
.gemtile.rune .rstone{flex:none;filter:drop-shadow(0 2px 2px #000a)}
.tl .ti .rstone{vertical-align:middle}
`; document.head.appendChild(st); }
const RP_ORN = '<svg viewBox="0 0 20 20" width="20" height="20"><path d="M2 14 V5 Q2 2 5 2 H14" stroke="#07040e" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M2 14 V5 Q2 2 5 2 H14" stroke="#f0cc78" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M6.5 6.5 L9 4 L11.5 6.5 L9 9Z" fill="#f0cc78" stroke="#07040e" stroke-width="1"/><circle cx="16.5" cy="2" r="1.3" fill="#f0cc78"/><circle cx="2" cy="16.5" r="1.3" fill="#f0cc78"/></svg>';
function rfFxHTML(txt){ let h = txt; try { h = hsPassiveColor(txt); } catch(e){} return h; }
function rfKwTips(root){ try { root.querySelectorAll('.kwy').forEach(el => { const t = el.textContent, e = GLOSS_STATUS.find(g => (KW_TERMS[g[1]] || [g[1].replace(/ \(.*\)$/, '')]).includes(t));
    if(e){ el.dataset.tip = e[1] + ': ' + e[2].replace(/<[^>]+>/g, ''); el._tipHtml = `<b>${e[1].replace(/ \(.*\)$/, '')}</b><div style="margin-top:3px">${e[2]}</div>`; } }); } catch(e){} }
function rfRuneChoice2(h, opts, title, done){
  const [box, row] = rfPickBox(''); box.classList.add('rf2');
  const m = /^(.*?) – choose a Rune(?: \((\d+)\/(\d+)\))?$/.exec(title || ''), main = m ? m[1] : 'Choose a Rune';
  const nm = h && h.name ? `<b>${h.name}</b>` : '', who = opts.length === 1 ? (nm ? `${nm} gets this Rune` : 'You get this Rune') : (nm ? `${nm} chooses 1 of ${opts.length}` : `Choose 1 of ${opts.length}`);
  const h3 = box.querySelector('h3'); h3.textContent = main;
  h3.insertAdjacentHTML('afterend', `<div class="rp-sub">${who}${m && m[2] ? `<span class="rp-step">Forge ${m[2]} of ${m[3]}</span>` : ''}</div>`);
  opts.forEach(opt => { const {k, lv} = rfOptSplit(opt), t = RUNE_TYPES[k], rar = lv == null ? runeRarity(k) : RUNE_RAR[lv], rc = RARITY[rar].color, b = document.createElement('div');
    b.className = 'rp-opt'; b.dataset.rune = opt;
    b.innerHTML = `<div class="rp-card r-${rar}" style="--rc:${rc}">${rar === 'epic' || rar === 'legendary' ? ['tl', 'tr', 'bl', 'br'].map(p => `<span class="rp-orn ${p}">${RP_ORN}</span>`).join('') : ''}`
      + `${runeStoneFX(k, 100, rar)}<div class="rp-rar">${RARITY[rar].name}</div><div class="rp-name">${t.name}</div><div class="rp-div"></div><div class="rp-fx">${rfFxHTML(runeFx(k, lv))}</div></div>`;
    b.onclick = ev => { ev.stopPropagation(); box.remove(); done(opt); }; row.appendChild(b); });
  rfKwTips(row);
}

/* ---------- Beutel / Lagerfeuer: Rune-Kachel mit Seltenheit ---------- */
{ const _gt = gemTileHTML; gemTileHTML = function(g, extra = ''){
    if(!g || !g.rune) return _gt.apply(this, arguments);
    const k = rfRuneKey(g) || g.type, T = RUNE_TYPES[k] || {}, rar = runeRarOf(g), rc = RARITY[rar].color;
    return `<div class="gemtile rune ${extra}" data-id="${g.id}" style="--sr:${rc}">${runeSVG(g, extra.includes('big') ? 58 : 40)}
    <div><div class="gt-r" style="color:${rc}">${RARITY[rar].name} Rune</div><div class="gt-name">${T.name}</div><div class="gt-fx">${runeFxOf(g)}</div><div class="gt-only">Rift Architect rune slot</div></div></div>`; }; }
