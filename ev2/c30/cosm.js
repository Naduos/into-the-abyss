/* ===== Kosmetik-System (21.12.): Level-Belohnungen 26 bis 60 und danach, Cosmetics-Menue, Profilsymbol/Rahmen/Titel =====
   Grafiken: cosm_art.js (COSM_ICONS, COSM_FRAMES, cosmFrame, cosmIconInFrame, CAMP_DECO, cosmCampDeco), Kartenruecken mit Feld lvl in CARD_BACKS. Alles optional (typeof-Pruefung).
   Freischaltung nur aus dem Spielerlevel (metaLoad().lvl), nichts extra gespeichert; Auswahl: metaLoad().look = {icon, frame, title, camp}. Keine Spielwirkung.
   Rahmen nur ums Profilsymbol, nie an Heldenportraets. Fuer andere sichtbar (Bestenliste, Ergebnisbildschirm, Lobby): cosmnet.js; Lagerfeuer-Deko ist rein lokal. */
const COSM_TITLES = [
  [25, 'Abyss-Touched', 'Reached player level 25.'], [26, 'Deepwalker', 'Has gone further down than most.'], [29, 'Lanternbearer', 'Carries light where others stop.'],
  [30, 'Ember-Sworn', 'Bound to the embers of the deep.'], [32, 'Gravewarden', 'Keeps the dead where they belong.'], [35, 'Tidebreaker', 'Has stood against the drowned tide.'],
  [40, 'Moon-Sworn', 'Sworn to the cold moon.'], [41, 'Oathless', 'Bound to no crown and no god.'], [44, 'Hollow-Eyed', 'Has looked into the abyss too long.'],
  [48, 'Ashborn', 'Rose again from the embers.'], [50, 'Abyss-Sworn', 'Sworn to the abyss itself.'], [53, 'Bane of Crowns', 'Kings and queens of the deep fear this name.'],
  [59, 'Starless', 'Walks where no star shines.'], [60, 'Voidborn', 'Born of the void between worlds.'],
  [65, 'the Unending', 'The descent never stops.'], [75, 'Deathless', 'Death has stopped counting.'], [85, 'Keeper of the Deep', 'The deep answers to this name.'],
  [95, 'Pale Sovereign', 'Rules where nothing lives.'], [105, 'Eater of Stars', 'Even the stars go dark.']];
const COSM_ROMAN = n => { const R = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let s = ''; for(const [v, t] of R) while(n >= v){ s += t; n -= v; } return s; };
const COSM_KIND = {icon:'Profile icon', title:'Title', frame:'Frame', camp:'Campfire', back:'Card back', star:'Frame star'};
const COSM_KIND_ORDER = ['frame', 'title', 'icon', 'back', 'camp', 'star'];
/* Titel nach id: 't<lvl>' (Tabelle) oder 'e<lvl>' (endlos ab 115 alle 10 Level: the Eternal, the Eternal II, ...) */
const cosmTitleTab = () => COSM_TITLES.concat((typeof COSM_EARLY_TITLES !== 'undefined' ? COSM_EARLY_TITLES : []).map(e => [e.lvl, e.name, e.desc]));   // frueh (Grafik-Daten) + spaet
function cosmTitleDef(id){
  if(typeof id !== 'string') return null; const m = /^([te])(\d+)$/.exec(id); if(!m) return null; const l = +m[2];
  if(m[1] === 't'){ const t = cosmTitleTab().find(x => x[0] === l); return t ? {id, lvl:l, name:t[1], desc:t[2]} : null; }
  if(l >= 115 && (l - 115) % 10 === 0 && l <= 2000){ const k = (l - 115) / 10; return {id, lvl:l, name:k ? 'the Eternal ' + COSM_ROMAN(k + 1) : 'the Eternal', desc:'Past the end of the descent.'}; }
  return null;
}
const cosmLvl = () => { try { return metaLoad().lvl | 0; } catch(e){ return 0; } };
const cosmHas = o => typeof o !== 'undefined' && o;
const cosmStars = lv => lv >= 70 ? Math.min(5, Math.floor((lv - 60) / 10)) : 0;
/* Alle Belohnungen als Liste {lvl, kind, id, name, desc}, aufsteigend; Quellen werden bei jedem Aufruf gelesen (Grafik-Dateien duerfen spaeter dazukommen) */
function cosmRewards(maxLvl = 125){
  const L = [];
  for(const t of cosmTitleTab()) if(t[0] > 1 && t[0] <= maxLvl) L.push({lvl:t[0], kind:'title', id:'t' + t[0], name:t[1], desc:t[2]});
  for(let l = 115; l <= maxLvl; l += 10) L.push({lvl:l, kind:'title', id:'e' + l, name:cosmTitleDef('e' + l).name, desc:'Past the end of the descent.'});
  try { if(typeof COSM_ICONS !== 'undefined') for(const k in COSM_ICONS) if(COSM_ICONS[k].lvl > 0) L.push({lvl:COSM_ICONS[k].lvl, kind:'icon', id:k, name:COSM_ICONS[k].name, desc:'Profile icon'}); } catch(e){}
  try { if(typeof COSM_FRAMES !== 'undefined') for(const k in COSM_FRAMES) if(COSM_FRAMES[k].lvl > 0) L.push({lvl:COSM_FRAMES[k].lvl, kind:'frame', id:k, name:COSM_FRAMES[k].name, desc:(COSM_FRAMES[k].tier || '') + ' frame'}); } catch(e){}
  try { if(typeof CAMP_DECO !== 'undefined') for(const k in CAMP_DECO) if(CAMP_DECO[k].lvl > 0) L.push({lvl:CAMP_DECO[k].lvl, kind:'camp', id:k, name:CAMP_DECO[k].name, desc:CAMP_DECO[k].desc || 'Campfire decoration'}); } catch(e){}
  try { for(const k in CARD_BACKS) if(CARD_BACKS[k] && CARD_BACKS[k].lvl > 0) L.push({lvl:CARD_BACKS[k].lvl, kind:'back', id:k, name:CARD_BACKS[k].name, desc:'Card back'}); } catch(e){}
  for(let n = 1; n <= 5; n++) if(60 + n * 10 <= maxLvl) L.push({lvl:60 + n * 10, kind:'star', id:'s' + n, name:n + (n === 1 ? ' star' : ' stars'), desc:'Gold stars on your frame'});
  return L.sort((a, b) => a.lvl - b.lvl || COSM_KIND_ORDER.indexOf(a.kind) - COSM_KIND_ORDER.indexOf(b.kind));
}
const COSM_REWARDS = { get all(){ return cosmRewards(); } };   // Tabelle der Belohnungen (laufend aus den Grafik-Tabellen erzeugt)
function cosmNext(lv){ const L = cosmRewards(Math.max(125, lv + 60)).filter(r => r.lvl > lv); if(!L.length) return null; return L.filter(r => r.lvl === L[0].lvl); }
function cosmNextTxt(l){   // Run-Ende / Tooltip: "Level l gibt ..." (bis 25: Talentpunkt plus Kosmetik)
  const R = cosmRewards(Math.max(125, l)).filter(r => r.lvl === l), T = R.map(r => (COSM_KIND[r.kind] || '').toLowerCase() + ' ' + r.name).join(', ');
  if(l <= META_MAX_PTS) return '+1 talent point' + (T ? ', ' + T : '');
  return T || 'level only';
}
function cosmGained(l0, l1){   // Run-Ende: neu freigeschaltete Belohnungen (Level l0 exklusiv bis l1)
  if(!(l1 > l0)) return '';
  const R = cosmRewards(Math.max(125, l1)).filter(r => r.lvl > l0 && r.lvl <= l1); if(!R.length) return '';
  return '<br><span style="color:#9fd8a0">Unlocked:</span> ' + R.slice(0, 6).map(r => `L${r.lvl} ${muEsc(r.name)}`).join(', ') + (R.length > 6 ? ` and ${R.length - 6} more` : '');
}
/* ---------- Auswahl ---------- */
function cosmAvail(kind, id, lv = cosmLvl()){
  if(kind === 'icon') return id === 'abyss_eye' || (typeof COSM_ICONS !== 'undefined' && !!COSM_ICONS[id] && COSM_ICONS[id].lvl <= lv);
  if(kind === 'frame') return id === 'none' || (typeof COSM_FRAMES !== 'undefined' && !!COSM_FRAMES[id] && (COSM_FRAMES[id].ach ? !!achGot(COSM_FRAMES[id].ach) : COSM_FRAMES[id].lvl <= lv));
  if(kind === 'title'){ const t = cosmTitleDef(id); return !!t && t.lvl <= lv; }
  if(kind === 'camp'){ return typeof CAMP_DECO !== 'undefined' && !!CAMP_DECO[id] && CAMP_DECO[id].lvl <= lv; }
  return false;
}
const COSM_DEF = {icon:'abyss_eye', frame:'none', title:'', camp:''};
function cosmLook(){
  let L = {}; try { L = metaLoad().look || {}; } catch(e){} const lv = cosmLvl(), o = {};
  for(const k in COSM_DEF) o[k] = L[k] && cosmAvail(k, L[k], lv) ? L[k] : COSM_DEF[k];
  o.stars = o.frame !== 'none' ? cosmStars(lv) : 0; o.lvl = lv; return o;
}
function cosmSet(kind, id){
  if(!(kind in COSM_DEF) || !(id === COSM_DEF[kind] || cosmAvail(kind, id))) return false;
  const d = metaLoad(); d.look = d.look || {}; if(d.look[kind] === id) return true; d.look[kind] = id; metaSave(); cosmChanged(); return true;
}
/* ---------- Darstellung ---------- */
function cosmAvatar(look, size){
  try { if(typeof cosmIconInFrame === 'function') return cosmIconInFrame(look.icon, look.frame, look.stars, size); } catch(e){ console.warn('cosm avatar', e); }
  return `<svg viewBox="0 0 64 64" width="${size}" height="${size}"><circle cx="32" cy="32" r="30" fill="#2a1a3e" stroke="#140b1c" stroke-width="2.6"/><circle cx="32" cy="32" r="9" fill="#c08aff"/></svg>`;
}
const cosmTitleHtml = id => { const t = cosmTitleDef(id); return t ? `<em class="cz-ti">${muEsc(t.name)}</em>` : ''; };
function cosmPrev(kind, id, size){   // kleine Vorschau fuer Belohnungskacheln und Menue
  try {
    if(kind === 'icon') return cosmIconSvg(id, size);
    if(kind === 'frame') return cosmFrame(id, 0, size);
    if(kind === 'back' && typeof cardBackEl === 'function'){ const w = document.createElement('div'); w.appendChild(cardBackEl(Math.round(size * .6), {id, still:true})); return w.innerHTML; }
  } catch(e){}
  const S = size;
  if(kind === 'title') return `<svg viewBox="0 0 40 40" width="${S}" height="${S}"><path d="M5 12H35L31 20L35 28H5L9 20Z" fill="#7a5a1a" stroke="#140b1c" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 15H31M9 25H31" stroke="#f3cd78" stroke-width="1.2" opacity=".6"/></svg>`;
  if(kind === 'star') return `<svg viewBox="0 0 40 40" width="${S}" height="${S}"><path d="M20 4L24.4 14.6L35.6 15.4L27 22.6L29.8 33.6L20 27.6L10.2 33.6L13 22.6L4.4 15.4L15.6 14.6Z" fill="#ffd84a" stroke="#140b1c" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  if(kind === 'camp') return `<svg viewBox="0 0 40 40" width="${S}" height="${S}"><path d="M20 5Q27 14 26 22Q25 30 20 33Q15 30 14 22Q13 14 20 5Z" fill="#ff8a2a" stroke="#140b1c" stroke-width="1.6" stroke-linejoin="round"/><path d="M20 17Q23.5 22 22 28Q20 30 18 28Q16.5 22 20 17Z" fill="#ffe08a"/><path d="M8 35L32 35" stroke="#5a3a1a" stroke-width="3" stroke-linecap="round"/></svg>`;
  return '';
}
function cosmCampPrev(id, w){
  try { if(typeof cosmCampDecoPreview === 'function' && id) return cosmCampDecoPreview(id, w);
    if(typeof cosmCampDecoPreview === 'function' && typeof CAMP_DECO !== 'undefined'){   // ohne Deko: gleiche Szene mit leerer Deko-Ebene
      CAMP_DECO.__none = {name:'', lvl:0, svg: () => ''}; try { return cosmCampDecoPreview('__none', w); } finally { delete CAMP_DECO.__none; } } } catch(e){}
  return `<svg viewBox="0 0 520 300" width="${w}" height="${Math.round(w * 300 / 520)}"><rect width="520" height="300" fill="#16101f"/><path d="M260 190Q276 214 273 232Q270 248 260 252Q250 248 247 232Q244 214 260 190Z" fill="#ff8a2a" stroke="#140b1c" stroke-width="4"/></svg>`;
}
/* ---------- CSS ---------- */
(function(){ try { const st = document.createElement('style'); st.textContent = `
.cz-ti{font:italic 600 12px Georgia,serif;color:#e8b860;font-style:italic;letter-spacing:.2px}
.cz-tabs{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:0;margin:0 0 10px;padding:0;border-radius:11px;background:#150f20;border:1.5px solid #3a2c4e;box-shadow:inset 0 1px 0 rgba(255,255,255,.04)}
.cz-tabs .cz-tb{all:unset;position:relative;z-index:1;flex:1;text-align:center;padding:8px 0;font:700 13px Cinzel,serif;letter-spacing:.6px;color:#a898c0;cursor:pointer;transition:color .2s}
.cz-tabs .cz-tb:hover{color:#e6d8f4}.cz-tabs .cz-tb.on{color:#ffe7a8}
.cz-tabs .cz-tb small{margin-left:6px;font:600 11px Georgia,serif;color:#8a7ea0}
.cz-tabs i{position:absolute;left:2px;top:2px;bottom:2px;width:calc(50% - 2px);border-radius:9px;background:linear-gradient(#4a3866,#2c2040);box-shadow:0 0 0 1px #6a4a86,inset 0 -2px 0 #e2b23a;transition:transform .28s cubic-bezier(.3,.8,.3,1);pointer-events:none}
#achWin > .cz-tabs,#achWin .ach-box > .cz-tabs{position:relative;top:auto;margin:0 6px 8px 2px;flex:none}
#achWin .ach-body.cz-fx,#achWin .ach-body.cz-fxb{padding-top:0;-webkit-mask-image:linear-gradient(#0000,#000 7px);mask-image:linear-gradient(#0000,#000 7px)}
#achWin .ach-body.cz-fx{overflow:hidden;display:flex;flex-direction:column}
#achWin .ach-body.cz-fx .cz-wrap{flex:1;min-height:0;align-items:stretch;padding-top:2px}
#achWin .ach-body.cz-fx .cz-prev{position:static;align-self:stretch;min-height:0;overflow:hidden}
.cz-prev hr{all:unset;align-self:stretch;height:1px;margin:8px 20px 6px;background:linear-gradient(90deg,transparent,#5a4680,transparent)}.cz-prev p{margin:3px 0 0;font:500 12px/1.4 Nunito,Inter,sans-serif;color:#b8abc9;text-align:center;text-wrap:balance}
#achWin .ach-body.cz-fx .cz-main{display:flex;flex-direction:column;min-height:0}
#achWin .ach-body.cz-fx .cz-grid{flex:1;min-height:0;overflow-y:auto;align-content:start;padding:3px 4px 6px 0;-webkit-mask-image:linear-gradient(#0000,#000 8px);mask-image:linear-gradient(#0000,#000 8px)}
.cz-rt .cz-rl{position:relative}.cz-rt .cz-tpm{display:inline-block;width:5px;height:5px;margin-left:3px;vertical-align:middle;border-radius:50%;background:#7ad8ff;box-shadow:0 0 3px #7ad8ff;text-decoration:none}
.cz-pane{animation:czIn .26s cubic-bezier(.2,.8,.3,1)}
@keyframes czIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.cz-wrap{display:flex;gap:14px;align-items:flex-start}
.cz-prev{flex:none;width:230px;box-sizing:border-box;padding:14px 12px 14px;border-radius:14px;border:2px solid #4a3a62;background:radial-gradient(ellipse at 50% 18%,#3a2a54,#16101f 72%);display:flex;flex-direction:column;align-items:center;gap:6px;position:sticky;top:52px;box-shadow:0 3px 0 #0a0614}
.cz-prev .cz-pav{width:150px;height:150px;display:flex;align-items:center;justify-content:center}
.cz-prev .cz-pav svg{display:block}
.cz-prev b{font:700 15px Cinzel,serif;color:#f0e4d0;letter-spacing:.4px;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cz-prev .cz-pn{font:700 12px Inter,sans-serif;color:#cbbfdc;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cz-prev small{margin-top:auto;padding-top:8px;font:700 12px/1.35 Nunito,Inter,sans-serif;color:#cbbfdc;text-align:center;text-wrap:balance}.cz-prev small.on{color:#9fd8a0}.cz-prev small.no{color:#e0b080}
.cz-prev .cz-pcamp{width:100%;border-radius:8px;overflow:hidden;border:1.5px solid #3a2c4e;line-height:0}
.cz-prev .cz-pcamp svg{width:100%;height:auto;display:block}
.cz-main{flex:1;min-width:0}
.cz-areas{flex:none;display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:0 6px 10px 2px}
.cz-areas button{all:unset;box-sizing:border-box;position:relative;display:flex;align-items:center;gap:11px;height:60px;padding:0 14px 0 10px;border-radius:14px;border:2px solid #3a2c4e;background:linear-gradient(100deg,#241a34,#140e1e);box-shadow:0 3px 0 #0a0614;cursor:pointer;transition:border-color .16s,background .16s,transform .16s}
.cz-areas button:hover{border-color:#7a5aa0;transform:translateY(-1px)}.cz-areas button:focus-visible{outline:2px solid #e2b23a;outline-offset:2px}
.cz-areas button.on{border-color:#d09a3a;background:linear-gradient(100deg,#4a3320,#241628 60%);box-shadow:0 3px 0 #0a0614,0 0 14px rgba(255,190,80,.18)}
.cz-aa{flex:none;width:52px;height:52px;display:flex;align-items:center;justify-content:center}.cz-aa>svg{display:block;overflow:visible}
.cz-at{flex:1;min-width:0}.cz-at b{display:block;font:700 15px Cinzel,serif;letter-spacing:.3px;color:#cdbfe0;white-space:nowrap}.cz-areas .on .cz-at b{color:#ffe3a4}
.cz-at i{display:block;height:6px;margin-top:5px;border-radius:4px;background:#0c0714;overflow:hidden}.cz-at u{display:block;height:100%;border-radius:4px;background:linear-gradient(#a98aff,#6a3ad0)}.cz-areas .on .cz-at u{background:linear-gradient(#ffd66a,#c98a22)}
.cz-areas small{flex:none;font:800 15px Cinzel,serif;color:#f0e4d0}.cz-areas small s{text-decoration:none;font-size:12px;color:#9a8cb0}
.cz-sec{grid-column:1/-1;display:flex;align-items:center;gap:8px;margin:2px 2px 0;font:700 12.5px Cinzel,serif;letter-spacing:.5px;color:#d9b56c}.cz-sec::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,#4a3a62,transparent)}.cz-sec span{font:700 11.5px Nunito,Inter,sans-serif;color:#9a8cb0}.cz-it~.cz-sec{margin-top:8px;color:#9a8cb0}
.cz-pback{display:flex;align-items:center;justify-content:center;padding:4px 0 10px}.cz-pback.lock .cback{filter:grayscale(.7) brightness(.5)}
.cz-grid.g-back{grid-template-columns:repeat(5,minmax(0,1fr))}.cz-grid.g-back .cz-iv{height:82px}
#achWin.cz-solo .ach-sum{display:none!important}
.cz-sub{display:flex;gap:6px;margin:0 0 10px;flex-wrap:wrap}
.cz-sub button{all:unset;box-sizing:border-box;padding:5px 12px;border-radius:999px;border:1.5px solid #3a2c4e;background:#150f20;color:#b3a6c6;font:700 11.5px Inter,sans-serif;cursor:pointer;white-space:nowrap;transition:background .18s,border-color .18s,color .18s}
.cz-sub button:hover{border-color:#6a4a86;color:#fff}
.cz-sub button.on{border-color:#c89a46;background:#2c2234;color:#ffe7a8}
.cz-sub button span{margin-left:5px;font:600 10.5px Georgia,serif;color:#8a7ea0}
.cz-grid{display:grid;gap:8px;grid-template-columns:repeat(4,minmax(0,1fr))}
.cz-grid.rows{grid-template-columns:repeat(2,minmax(0,1fr))}
.cz-it{all:unset;box-sizing:border-box;position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 5px 7px;border-radius:12px;border:2px solid #3a2f4c;background:linear-gradient(#211a2c,#130e1b);cursor:pointer;min-width:0;transition:border-color .16s,background .16s,transform .16s;box-shadow:0 2px 0 #0a0614}
.cz-it:hover{border-color:#7a5aa0;transform:translateY(-1px)}
.cz-it.eq{border-color:#c8902e;background:linear-gradient(#46301a,#1c1210);box-shadow:0 2px 0 #0a0614,0 0 12px rgba(255,190,80,.2)}
.cz-it .cz-iv{height:64px;display:flex;align-items:center;justify-content:center}
.cz-it .cz-iv svg{display:block;max-width:100%}
.cz-it b{font:700 11.5px Cinzel,serif;color:#e2d6f2;letter-spacing:.2px;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cz-grid.g-back .cz-it b{font-size:10.4px;letter-spacing:0}
.cz-it small{font:600 10.5px Inter,sans-serif;color:#9a8cb0;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cz-it.eq small{color:#9fd8a0}
.cz-it.lock .cz-iv{filter:grayscale(.85) brightness(.5)}.cz-it.lock b{color:#8a7ea0}.cz-it.lock small{color:#b49a7a}
.cz-it.lock::after{content:"";position:absolute;right:7px;top:7px;width:13px;height:13px;border-radius:50%;background:#0b0612 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M7.5 11V8a4.5 4.5 0 0 1 9 0v3' fill='none' stroke='%23c8bcd8' stroke-width='3'/%3E%3Crect x='4.5' y='10.5' width='15' height='11' rx='2.4' fill='%238a7aa4'/%3E%3C/svg%3E") center/9px no-repeat}
.cz-it.row{flex-direction:row;align-items:center;text-align:left;gap:9px;padding:7px 10px;min-height:54px;height:auto}
.cz-it.row>div{min-width:0;flex:1;display:flex;flex-direction:column;gap:2px}
.cz-it.row b{font:italic 700 13px Georgia,serif;color:#e8b860;letter-spacing:0}
.cz-it.row.lock b{color:#8a7ea0}
.cz-it.row .cz-d{font:500 10.5px Inter,sans-serif;color:#a898c0;white-space:normal;line-height:1.25;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.cz-it.row .cz-lv{flex:none;font:700 10.5px Inter,sans-serif;color:#b49a7a}
.cz-it.row.eq .cz-lv{color:#9fd8a0}
.cz-it.camp .cz-iv{width:100%;height:auto}
/* Level-Fenster: Umschalter, Belohnungsansicht, Aussehen-Kasten */
#muLvl .cz-sw{display:inline-flex;position:relative;border-radius:999px;background:#150f20;border:1.5px solid #3a2c4e;padding:2px}
#muLvl .cz-sw button{all:unset;position:relative;z-index:1;padding:4px 14px;font:700 11.5px Inter,sans-serif;color:#a898c0;cursor:pointer;transition:color .2s;white-space:nowrap}
#muLvl .cz-sw button.on{color:#ffe7a8}
#muLvl .cz-sw i{position:absolute;top:2px;bottom:2px;left:2px;width:calc(50% - 2px);border-radius:999px;background:#3a2c52;box-shadow:0 0 0 1px #6a4a86;transition:transform .26s cubic-bezier(.3,.8,.3,1)}
#muLvl .mu-rh{align-items:center;margin-bottom:4px}
#muLvl .cz-rv{display:none;flex-direction:column;gap:8px;margin-top:6px;min-height:0;flex:1}
#muLvl.cz-rw .cz-rv{display:flex;animation:czIn .26s cubic-bezier(.2,.8,.3,1)}
#muLvl.cz-rw .mu-grid{display:none}
#muLvl:not(.cz-rw) .mu-grid{animation:czIn .26s cubic-bezier(.2,.8,.3,1)}
#muLvl .cz-nx{display:flex;align-items:center;gap:12px;padding:8px 12px;border-radius:12px;border:1.5px solid #6a4a30;background:linear-gradient(#2a2030,#171020)}
#muLvl .cz-nx .cz-nv{flex:none;width:44px;height:44px;display:flex;align-items:center;justify-content:center}
#muLvl .cz-nx>div{min-width:0;flex:1;font:600 12px Inter,sans-serif;color:#a898c0}
#muLvl .cz-nx b{display:block;font:400 15px Cinzel,serif;color:#ffd870;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#muLvl .cz-pp{display:flex;align-items:center;gap:8px;padding:5px 10px;border-radius:10px;background:rgba(0,0,0,.22);border:1px solid #2a2038;font:600 11.5px Inter,sans-serif;color:#a898c0}
#muLvl .cz-pp .cz-dots{display:flex;gap:2px;flex:1;min-width:0}
#muLvl .cz-pp .cz-dots i{flex:1;height:7px;border-radius:2px;background:#2a2038}
#muLvl .cz-pp .cz-dots i.on{background:linear-gradient(#a98aff,#6a3ad0)}
#muLvl .cz-rg{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;overflow-y:auto;min-height:0;padding:2px 4px 4px 0;scrollbar-width:thin;scrollbar-color:#4a3a66 transparent}
#muLvl .cz-rt{position:relative;box-sizing:border-box;height:78px;padding:4px 3px 4px;border-radius:10px;border:1.5px solid #2e2440;background:rgba(0,0,0,.2);display:flex;flex-direction:column;align-items:center;justify-content:space-between;min-width:0;overflow:hidden;cursor:default}
#muLvl .cz-rt .cz-rl{position:absolute;left:5px;top:3px;font:700 10px Inter,sans-serif;color:#8a7ea0}
#muLvl .cz-rt .cz-rv2{height:42px;display:flex;align-items:center;justify-content:center;margin-top:2px}
#muLvl .cz-rt .cz-rv2 svg{display:block;max-height:42px;max-width:100%}
#muLvl .cz-rt .cz-rn{max-width:100%;font:600 10px Inter,sans-serif;color:#b3a6c6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#muLvl .cz-rt.got{border-color:#3a6a46;background:rgba(40,90,50,.12)}
#muLvl .cz-rt.got .cz-rl{color:#8fd49a}
#muLvl .cz-rt.got::after{content:"\\2713";position:absolute;right:5px;top:2px;font:700 11px Inter,sans-serif;color:#8fd49a}
#muLvl .cz-rt:not(.got) .cz-rv2{filter:grayscale(.7) brightness(.62)}
#muLvl .cz-rt.nxt{border-color:#e0b04a;background:rgba(224,176,74,.1);animation:czPulse 2.4s ease-in-out infinite}
#muLvl .cz-rt.nxt .cz-rl{color:#ffd870}
@keyframes czPulse{0%,100%{box-shadow:0 0 0 rgba(255,200,100,0)}50%{box-shadow:0 0 12px rgba(255,200,100,.4)}}
/* Hauptmenue-Spielerkarte */
#mm2Badge .mm2-back.cz-av{width:52px;height:52px;border-radius:50%}
#mm2Badge .mm2-back.cz-av::after{display:none}
#mm2Badge .mm2-back.cz-av .cz-in{position:absolute;left:50%;top:50%;width:0;height:0;transition:transform .2s ease}
#mm2Badge .mm2-back.cz-av .cz-in svg{position:absolute;left:-36px;top:-36px;display:block}
#mm2Badge .mm2-back.cz-av:hover{transform:none}
#mm2Badge .mm2-back.cz-av:hover .cz-in{transform:scale(1.07)}
#mm2Badge .mm2-title{display:block;max-width:196px;margin-top:1px;font:italic 600 12px Georgia,serif;color:#e8b860;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 1px #000}
#mm2Badge .mm2-title:empty{display:none}
#mm2Badge .mm2-nrow{align-self:flex-start}
@media (prefers-reduced-motion:reduce){.cz-pane,#muLvl .cz-rt.nxt{animation:none!important}}
`; document.head.appendChild(st); } catch(e){} })();

/* ---------- Cosmetics-Menue im Kartenruecken-Fenster (Reiter Card backs | Cosmetics) ---------- */
const CZ = {sub:'icon', hov:null, lastTab:'prof'};
const CZ_SUBS = [['icon', 'Profile icon'], ['title', 'Title'], ['frame', 'Frame'], ['back', 'Card backs'], ['camp', 'Campfire'], ['skin', 'Character Skins']];
function czItems(kind){
  const lv = cosmLvl(), L = [];
  if(kind === 'icon'){ if(typeof COSM_ICONS !== 'undefined') for(const k in COSM_ICONS) L.push({id:k, name:COSM_ICONS[k].name, lvl:COSM_ICONS[k].lvl | 0, cls:COSM_ICONS[k].cls}); }
  else if(kind === 'frame'){ L.push({id:'none', name:'No frame', lvl:0}); if(typeof COSM_FRAMES !== 'undefined') for(const k in COSM_FRAMES) if(COSM_FRAMES[k].lvl > 0 || COSM_FRAMES[k].ach) L.push({id:k, name:COSM_FRAMES[k].name, lvl:COSM_FRAMES[k].lvl, sub:COSM_FRAMES[k].tier, ach:COSM_FRAMES[k].ach}); }
  else if(kind === 'title'){ L.push({id:'', name:'No title', lvl:0}); const mx = Math.max(125, lv + 20); for(const r of cosmRewards(mx)) if(r.kind === 'title') L.push({id:r.id, name:r.name, lvl:r.lvl, desc:r.desc}); }
  else if(kind === 'camp'){ L.push({id:'', name:'No decoration', lvl:0}); if(typeof CAMP_DECO !== 'undefined') for(const k in CAMP_DECO) L.push({id:k, name:CAMP_DECO[k].name, lvl:CAMP_DECO[k].lvl | 0, desc:CAMP_DECO[k].desc}); }
  else if(kind === 'back') return cbuIds().map(id => ({id, back:true, name:cbuName(id), lvl:CARD_BACKS[id].lvl | 0, pct:(CARD_BACK_UNLOCK[id] || {}).pct | 0}));
  return L.sort((a, b) => (a.cls || a.ach ? 1 : 0) - (b.cls || b.ach ? 1 : 0) || a.lvl - b.lvl);
}
const czOwn = (x, lv) => x.back ? !!cbOwned(x.id) : x.cls ? cosmClsOwn(x.id) : x.ach ? !!achGot(x.ach) : x.lvl <= lv;   // Klassen-Icons haengen am Nightmare-Achievement (cosm_cls.js), alles andere am Level
function czTabsEl(tab, nAll){   // Profile | Cosmetics
  const bar = document.createElement('div'); bar.className = 'cz-tabs';
  const i = document.createElement('i'); i.style.transform = `translateX(${(CZ.lastTab === 'prof' ? 0 : 1) * 100}%)`; bar.appendChild(i);
  bar.insertAdjacentHTML('beforeend', `<button type="button" class="cz-tb b-no${tab === 'prof' ? ' on' : ''}" data-t="prof">Profile</button><button type="button" class="cz-tb b-no${tab === 'cosm' ? ' on' : ''}" data-t="cosm">Cosmetics${nAll != null ? `<small>${nAll[0]}/${nAll[1]}</small>` : ''}</button>`);
  requestAnimationFrame(() => requestAnimationFrame(() => { i.style.transform = `translateX(${(tab === 'prof' ? 0 : 1) * 100}%)`; CZ.lastTab = tab; }));
  bar.addEventListener('click', e => { const b = e.target.closest('.cz-tb'); if(!b || b.dataset.t === tab) return; ACHW.cbTab = b.dataset.t; ACHW.detail = null; try { achSnd('open'); } catch(er){} achRender(); });
  return bar;
}
const czCounts = () => { const lv = cosmLvl(); let all = 0, own = 0; for(const k of ['icon', 'frame', 'title', 'camp']) czItems(k).forEach(x => { if(!x.id) return; all++; if(czOwn(x, lv)) own++; });
  { const k = skinCounts(); own += k[0]; all += k[1]; }
  const ids = typeof cbuIds === 'function' ? cbuIds() : []; return {cz:[own, all], cb:[ids.filter(cbOwned).length, ids.length]}; };
/* 02.01. Nutzer: uebersichtlicher. Drei Bereiche als grosse Kacheln (Profile Look, Card Backs, Character Skins), links immer die grosse Vorschau, rechts erst Freigeschaltetes, dann Gesperrtes mit Bedingung */
const czArea = () => CZ.sub === 'back' || CZ.sub === 'skin' ? CZ.sub : 'prof', CZ_PROF = CZ_SUBS.filter(x => x[0] !== 'back' && x[0] !== 'skin');
function czAreasEl(look, C){
  const sk = skinOrder().find(s => skinSel(s)) || skinOrder()[0], sc = skinCounts(), pr = [C.cz[0] - sc[0], C.cz[1] - sc[1]], bk = document.createElement('i'); bk.appendChild(cardBackEl(27, {id:cardBackId, still:true}));
  const bar = document.createElement('div'); bar.className = 'cz-areas'; bar.innerHTML = [['prof', 'Profile Look', pr, cosmAvatar(look, 52)], ['back', 'Card Backs', C.cb, bk.innerHTML], ['skin', 'Character Skins', sc, muHead(muSpecOf(sk), 42)]].map(([k, n, c, a]) =>
    `<button type="button" class="b-no${k === czArea() ? ' on' : ''}" data-a="${k}"><span class="cz-aa">${a}</span><span class="cz-at"><b>${n}</b><i><u style="width:${c[1] ? Math.round(c[0] / c[1] * 100) : 0}%"></u></i></span><small>${c[0]}<s>/${c[1]}</s></small></button>`).join('');
  bar.addEventListener('click', e => { const b = e.target.closest('button'), a = b && b.dataset.a; if(!b || (a === czArea() && !(a === 'skin' && CZ.skSpec))) return; CZ.sub = a === 'prof' ? CZ.psub || 'icon' : a; CZ.skSpec = ''; CZ.hov = null; try { achSnd('open'); } catch(x){} cbuRenderBodyKeep(true); });
  return bar;
}
cbuRenderBody = function(){
    const w = document.getElementById('achWin'); if(!w || ACHW.cat !== 'backs' || ACHW.detail) return;
    const body = w.querySelector('.ach-body'); if(!body) return; w.classList.toggle('pf-on', ACHW.cbTab === 'prof'); const C = czCounts(); body.innerHTML = '';
    body.appendChild(czTabsEl(ACHW.cbTab === 'prof' ? 'prof' : 'cosm', [C.cz[0] + C.cb[0], C.cz[1] + C.cb[1]])); if(ACHW.cbTab === 'prof') return pfPane(body);   // Spielerprofil: profil.js
    if(ACHW.cbTab === 'back'){ CZ.sub = 'back'; ACHW.cbTab = 'cosm'; }
    const look = cosmLook(), lv = look.lvl, sub = CZ.sub; look.back = cardBackId; body.appendChild(czAreasEl(look, C)); if(sub === 'skin') return skinPane(body, '');   // Character Skins: skins_ui.js
    if(sub !== 'back') CZ.psub = sub;
    const pane = document.createElement('div'); pane.className = 'cz-pane cz-wrap'; const items = czItems(sub), cnt = k => { const L = czItems(k).filter(x => x.id); return [L.filter(x => czOwn(x, lv)).length, L.length]; };
    pane.innerHTML = `<div class="cz-prev"></div><div class="cz-main">${sub === 'back' ? '' : `<div class="cz-sub">${CZ_PROF.map(([k, n]) => { const c = cnt(k); return `<button type="button" class="b-no${k === sub ? ' on' : ''}" data-k="${k}">${n}<span>${c[0]}/${c[1]}</span></button>`; }).join('')}</div>`}<div class="cz-grid${sub === 'title' ? ' rows' : ''} g-${sub}"></div></div>`;
    const grid = pane.querySelector('.cz-grid'), cur = look[sub], tiles = [];
    const tile = x => {
      const own = czOwn(x, lv), eq = (cur || '') === x.id, b = document.createElement('button'); b.type = 'button'; b.className = 'cz-it b-no' + (own ? '' : ' lock') + (eq ? ' eq' : '') + (sub === 'title' ? ' row' : '') + (sub === 'camp' ? ' camp' : ''); b.dataset.id = x.id;
      const sm0 = x.back ? (own ? 'Owned' : x.lvl ? 'Level ' + x.lvl : x.pct ? x.pct + '% of achievements' : 'Achievement') : x.cls ? achSpecName(x.cls) : x.ach ? x.sub : own ? (x.lvl ? 'Level ' + x.lvl : 'Default') : 'Level ' + x.lvl, sm = eq ? 'Equipped' : sm0; b.dataset.sm = sm0;
      if(sub === 'title') b.innerHTML = `<div><b>${muEsc(x.name)}</b>${x.desc ? `<span class="cz-d">${muEsc(x.desc)}</span>` : ''}</div><span class="cz-lv">${sm}</span>`;
      else { b.innerHTML = `<div class="cz-iv">${sub === 'icon' ? cosmPrev('icon', x.id, 58) : sub === 'frame' ? cosmFrame(x.id, 0, 58) : sub === 'camp' ? cosmCampPrev(x.id, 128) : ''}</div><b>${muEsc(x.name)}</b><small>${sm}</small>`; if(x.back) b.firstChild.appendChild(cardBackEl(52, {id:x.id, still:true})); }
      b.addEventListener('mouseenter', () => { CZ.hov = [sub, x.id]; czPrevPaint(pane, look); }); b.addEventListener('mouseleave', () => { CZ.hov = null; czPrevPaint(pane, look); });
      b.addEventListener('click', () => { if(!own && x.back && (x.pct || cbuReq(x.id).length)) return cbuJump(x.id); if(!own){ b.animate([{transform:'translateX(0)'}, {transform:'translateX(-3px)'}, {transform:'translateX(3px)'}, {transform:'none'}], {duration:220}); return; }
        if(x.back ? cbEquip(x.id) : cosmSet(sub, x.id)){ try { achSnd('open'); } catch(er){} CZ.hov = null; Object.assign(look, cosmLook(), {back:cardBackId});   // nur die Markierung wechselt, kein Neuaufbau (02.01. Nutzer: Menue sprang)
          for(const t of tiles){ const on = t === b; if(t.classList.contains('eq') === on) continue; t.classList.toggle('eq', on); t.querySelector(':scope>small,:scope>.cz-lv').textContent = on ? 'Equipped' : t.dataset.sm; }
          czPrevPaint(pane, look); const a = body.parentNode.querySelector('.cz-areas [data-a=' + czArea() + '] .cz-aa'); if(a){ if(x.back) a.replaceChildren(cardBackEl(27, {id:cardBackId, still:true})); else if(sub === 'icon' || sub === 'frame') a.innerHTML = cosmAvatar(look, 52); } } });
      tiles.push(b); return b; };
    for(const [own, h] of [[true, 'Unlocked'], [false, 'Locked']]){ const L = items.filter(x => czOwn(x, lv) === own); if(!L.length) continue; grid.insertAdjacentHTML('beforeend', `<h5 class="cz-sec">${h}<span>${L.filter(x => x.id).length}</span></h5>`); L.forEach(x => grid.appendChild(tile(x))); }
    if(sub !== 'back') pane.querySelector('.cz-sub').addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if(!b || b.dataset.k === sub) return; CZ.sub = b.dataset.k; CZ.hov = null; cbuRenderBodyKeep(true); });
    body.appendChild(pane); czPrevPaint(pane, look); };
function cbuRenderBodyKeep(anim){ const w = document.getElementById('achWin'), b = w && w.querySelector('.ach-body'), gq = e => e && (e.querySelector('.cz-grid') || e), st = b ? gq(b).scrollTop : 0; cbuRenderBody(); const b2 = w && w.querySelector('.ach-body'); if(b2){ gq(b2).scrollTop = st; if(!anim){ const p = b2.querySelector('.cz-pane'); if(p) p.style.animation = 'none'; } } try { cbuBtn(); } catch(e){} }
const czHow = x => x.back ? cbuHint(x.id) : x.cls ? `Win a run on Nightmare as ${achSpecName(x.cls)}.` : x.ach ? achDef(x.ach).desc : `Reach player level ${x.lvl}.`;
function czPrevPaint(pane, look){
  const p = pane.querySelector('.cz-prev'); if(!p) return; const L = Object.assign({}, look), k = CZ.hov ? CZ.hov[0] : CZ.sub, id = CZ.hov ? CZ.hov[1] : L[k] || ''; L[k] = id || COSM_DEF[k]; if(k === 'frame') L.stars = L.frame !== 'none' ? cosmStars(look.lvl) : 0;
  const x = czItems(k).find(q => q.id === (id || '')) || czItems(k).find(q => q.id === L[k]), own = x && czOwn(x, look.lvl), eq = x && (look[k] || '') === x.id, nm = lbMyName() || 'Player';
  const st = !x ? '' : eq ? '<small class="on">Equipped</small>' : own ? '<small>Click to equip</small>' : `<small class="no">${muEsc(czHow(x))}</small>`, ds = k === 'camp' ? 'Only you see your decoration, in your own campfire scene.' : own && x && x.desc ? x.desc : '';
  p.innerHTML = (k === 'camp' ? `<div class="cz-pcamp">${cosmCampPrev(L.camp, 206) || ''}</div>` : k === 'back' ? `<div class="cz-pback${own ? '' : ' lock'}"></div>` : `<div class="cz-pav">${cosmAvatar(L, 150)}</div><span class="cz-pn">${muEsc(nm)}</span>${L.title ? cosmTitleHtml(L.title) : '<em class="cz-ti" style="opacity:.45">No title</em>'}<hr>`)
    + `${x && k !== 'title' ? `<b>${muEsc(x.name)}</b>` : ''}${ds ? `<p>${muEsc(ds)}</p>` : ''}${st}`;
  if(k === 'back') p.firstChild.appendChild(cardBackEl(138, {id:L.back, still:!own}));
}
/* ---------- Spielerlevel-Fenster: Umschalter Talent trees | Level rewards, Aussehen-Kasten ---------- */
function czRewardTile(r, lv, nxtL){
  const got = r.lvl <= lv; return `<div class="cz-rt${got ? ' got' : ''}${r.lvl === nxtL ? ' nxt' : ''}" data-tip="${muEsc(`Level ${r.lvl}: ${r.lvl <= META_MAX_PTS ? '+1 talent point, ' : ''}${COSM_KIND[r.kind]}, ${r.name}`)}"><span class="cz-rl">${r.lvl}${r.lvl <= META_MAX_PTS ? '<u class="cz-tpm"></u>' : ''}</span><div class="cz-rv2">${cosmPrev(r.kind, r.id, 40)}</div><span class="cz-rn">${muEsc(r.name)}</span></div>`;
}
function czRewardView(lv){
  const R = cosmRewards(60).filter(r => r.lvl <= 60), nx = cosmNext(lv), nxL = nx ? nx[0].lvl : 0, pts = Math.min(META_MAX_PTS, lv), byL = {};
  R.forEach(r => (byL[r.lvl] = byL[r.lvl] || []).push(r));
  const tiles = []; for(const l of Object.keys(byL).map(Number).sort((a, b) => a - b)) byL[l].forEach(r => tiles.push(czRewardTile(r, lv, nxL)));
  const e1 = lv < 25 ? cosmRewards(125).filter(r => r.lvl === lv + 1) : [], nxHtml = lv < 25 ? `<div class="cz-nv">${e1.length ? cosmPrev(e1[0].kind, e1[0].id, 40) : muIco('tp', 30)}</div><div>Next reward at level ${lv + 1}<b>+1 talent point${e1.map(r => ', ' + muEsc(r.name) + ' (' + (COSM_KIND[r.kind] || '').toLowerCase() + ')').join('')}</b></div>`
    : nx ? `<div class="cz-nv">${cosmPrev(nx[0].kind, nx[0].id, 40)}</div><div>Next reward at level ${nxL}${nxL > lv + 1 ? ` (${nxL - lv} more)` : ''}<b>${nx.map(r => `${muEsc(r.name)} (${(COSM_KIND[r.kind] || '').toLowerCase()})`).join(', ')}</b></div>` : `<div>All rewards unlocked.</div>`;
  const big = cosmRewards(125).find(r => r.lvl > lv && (r.kind === 'frame' || r.kind === 'back') && r.lvl >= 30);
  return `<div class="cz-nx">${nxHtml}</div>
    <div class="cz-pp"><span>Levels 1 to 25: one talent point each, plus a cosmetic at most levels</span><div class="cz-dots">${Array.from({length:25}, (_, i) => `<i class="${i < pts ? 'on' : ''}"></i>`).join('')}</div><span>${pts} / 25</span></div>
    <div class="cz-rg">${tiles.join('')}</div>
    <div class="cz-pp"><span>After level 60: a gold star on your frame every 10 levels (max 5, from level 70), a new title every 10 levels (from level 65).</span></div>`;
}
{ const _ol = muOpenLevel; muOpenLevel = function(){
    const r = _ol.apply(this, arguments); try { czLevelExtras(); } catch(e){ console.warn('cosm level', e); } return r; }; }
function czLevelExtras(){
  const w = document.getElementById('muLvl'); if(!w) return; const lv = cosmLvl(), look = cosmLook();
  const rh = w.querySelector('.mu-rh'); if(rh && !rh.querySelector('.cz-sw')){
    const sw = document.createElement('div'); sw.className = 'cz-sw'; sw.innerHTML = '<i></i><button type="button" class="b-no on" data-v="t">Talent trees</button><button type="button" class="b-no" data-v="r">Level rewards</button>';
    const h3 = rh.querySelector('h3'); if(h3) h3.replaceWith(sw); else rh.insertBefore(sw, rh.firstChild); const hint = rh.querySelector('span'); const rv = document.createElement('div'); rv.className = 'cz-rv'; w.querySelector('.mu-r').appendChild(rv);
    const set = v => { if(hint) hint.textContent = v === 'r' ? 'Every level unlocks something new.' : 'Choose a subclass to set up its talents.'; w.classList.toggle('cz-rw', v === 'r'); sw.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); sw.querySelector('i').style.transform = `translateX(${v === 'r' ? 100 : 0}%)`; if(v === 'r'){ rv.innerHTML = czRewardView(cosmLvl()); const rg = rv.querySelector('.cz-rg'), n = rv.querySelector('.cz-rt.nxt'); if(rg && n) rg.scrollTop = Math.max(0, n.offsetTop - rg.offsetTop - rg.clientHeight / 2 + n.offsetHeight / 2); } };
    sw.addEventListener('click', e => { const b = e.target.closest('button'); if(b){ try { muSnd('open'); } catch(er){} set(b.dataset.v); } });
    if(lv >= 25) { /* ab 25 ist die Belohnungsansicht der Normalfall */ } }
  const lp = w.querySelector('.mu-lp em'); if(lp && lv >= META_MAX_PTS) lp.innerHTML = 'All talent points earned. Levels now unlock cosmetic rewards.';

  const close = w.querySelector('#muLvlClose'); if(close) close.style.marginTop = 'auto';
}
/* ---------- Cosmetics oeffnen ---------- */
function profOpen(){ cosmOpen('prof'); }   // eigenes Profil (Hauptmenue)
function cosmOpen(tab){ if(typeof muClose === 'function') try { muClose(); } catch(e){} achOpen(); ACHW.cat = 'backs'; ACHW.cbTab = tab || 'cosm'; CZ.lastTab = ACHW.cbTab; ACHW.detail = null; achRender(); }
{ const _ot = cbOpenTab; cbOpenTab = function(){ ACHW.cbTab = 'back'; return _ot.apply(this, arguments); }; }
/* ---------- Hauptmenue: Profilsymbol mit Rahmen statt kleinem Kartenruecken, Titel unter dem Namen ---------- */
function cosmBadge(){
  try { const bd = document.getElementById('mm2Badge'); if(!bd) return; const b = bd.querySelector('.mm2-back'); if(!b) return; const L = cosmLook(), key = [L.icon, L.frame, L.stars, L.title].join('|');
    b.classList.add('cz-av'); b.setAttribute('aria-label', 'Your profile'); b.dataset.tip = 'Your profile, statistics and cosmetics';
    if(b.dataset.cz !== key || !b.querySelector('.cz-in')){ b.dataset.cz = key; b.innerHTML = `<span class="cz-in">${cosmAvatar(L, 72)}</span>`; }
    let t = bd.querySelector('.mm2-title'); if(!t){ t = document.createElement('em'); t.className = 'mm2-title'; const nm = bd.querySelector('.mm2-nm'); if(nm) nm.appendChild(t); }
    const td = cosmTitleDef(L.title); t.textContent = td ? td.name : ''; cosmFitName(); } catch(e){ console.warn('cosm badge', e); }
}
/* Namensfeld an den Inhalt anpassen (Stift direkt hinter dem Namen, Karte nicht unnoetig breit); lange Namen: max 192 px, danach schrumpft die Schrift wie bisher */
function cosmFitName(){
  try { const i = document.getElementById('tiName'); if(!i || !i.closest('#mm2Badge')) return;
    if(!i._cz){ i._cz = 1; i.addEventListener('input', cosmFitName); try { document.fonts.ready.then(cosmFitName); } catch(e){} }
    const ph = !i.value, cs = getComputedStyle(i, ph ? '::placeholder' : null), m = document.createElement('span');
    m.style.cssText = 'position:absolute;left:-9999px;top:0;white-space:pre;visibility:hidden;font:' + (cs.fontStyle + ' ' + cs.fontWeight + " 16px " + getComputedStyle(i).fontFamily) + ';letter-spacing:' + cs.letterSpacing;
    m.textContent = i.value || i.placeholder || ''; document.body.appendChild(m); const tw = m.getBoundingClientRect().width / ((document.getElementById('titleScreen') || {}).offsetWidth ? 1 : 1); m.remove();
    const sc = i.offsetWidth ? i.getBoundingClientRect().width / i.offsetWidth : 1;
    const w = Math.max(60, Math.min(192, Math.ceil(tw / (sc || 1)) + 8));
    i.style.setProperty('width', w + 'px', 'important');
    const nm = i.closest('.mm2-nm'); if(nm && typeof mm2FitName === 'function') mm2FitName(i);
    const t = document.querySelector('#mm2Badge .mm2-title'); if(t) t.style.maxWidth = '192px';
  } catch(e){}
}
{ const _b = mm2BadgeBack; mm2BadgeBack = function(){ const r = _b.apply(this, arguments); cosmBadge(); return r; }; }
/* Reiterleiste steht fest ueber dem Scrollbereich (kein Durchscheinen); Cosmetics: nur das Raster scrollt, Unterreiter + Vorschau stehen fest */
{ const _fx = cbuRenderBody; cbuRenderBody = function(){ const r = _fx.apply(this, arguments); try {
    const w = document.getElementById('achWin'); if(!w) return r; w.querySelectorAll('.ach-box > .cz-tabs, .ach-box > .cz-areas').forEach(e => e.remove());
    const body = w.querySelector('.ach-body'); if(!body) return r; body.classList.remove('cz-fx', 'cz-fxb');
    const t = body.querySelector(':scope > .cz-tabs'); if(!t) return r; body.parentNode.insertBefore(t, body); const ar = body.querySelector(':scope > .cz-areas'); if(ar) body.parentNode.insertBefore(ar, body);
    body.classList.add(body.querySelector('.cz-wrap') ? 'cz-fx' : 'cz-fxb'); } catch(e){ console.warn('cosm fix', e); } return r; }; }
function cosmChanged(){ try { cosmBadge(); cosmCamp(); } catch(e){} }
addEventListener('load', () => setTimeout(() => { try { cosmBadge(); } catch(e){} }, 400));
/* ---------- Lagerfeuer-Deko: nur lokal, jeder Spieler sieht seine eigene ---------- */
function cosmCamp(){
  try { const svg = document.querySelector('.shx-bg[data-k="camp"] svg'); if(!svg || typeof cosmCampDeco !== 'function') return; const L = cosmLook(), g = svg.querySelector('g.czd-layer');
    if(g ? g.classList.contains('czd-' + L.camp) : !L.camp) return; cosmCampDeco(svg, L.camp);
  } catch(e){ console.warn('cosm camp', e); }
}
try { let _q = 0; new MutationObserver(() => { if(_q) return; _q = 1; requestAnimationFrame(() => { _q = 0; cosmCamp(); }); }).observe(document.getElementById('stage') || document.body, {childList:true, subtree:true}); } catch(e){}
/* ---------- Kartenruecken aus Level-Belohnungen: Freischaltung ueber CARDBACK.lvl ---------- */
function cosmBackSetup(){
  try { for(const k in CARD_BACKS) if(CARD_BACKS[k] && CARD_BACKS[k].lvl > 0 && !CARD_BACK_UNLOCK[k]) CARD_BACK_UNLOCK[k] = {lvl:CARD_BACKS[k].lvl, hint:`Reach player level ${CARD_BACKS[k].lvl}.`}; } catch(e){}
}
{ const _o = cbOwned; cbOwned = function(id){ try { const B = CARD_BACKS[id]; if(B && B.lvl > 0 && !cbuAll()) return cosmLvl() >= B.lvl; } catch(e){} return _o.apply(this, arguments); }; }
{ const _h = cbuHint; cbuHint = function(id){ try { const B = CARD_BACKS[id]; if(B && B.lvl > 0) return `Reach player level ${B.lvl}.`; } catch(e){} return _h.apply(this, arguments); }; }
cosmBackSetup(); addEventListener('load', () => setTimeout(cosmBackSetup, 60));
