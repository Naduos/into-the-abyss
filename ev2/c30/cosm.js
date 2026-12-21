/* ===== Kosmetik-System (21.12.): Level-Belohnungen 26 bis 60 und danach, Cosmetics-Menue, Profilsymbol/Rahmen/Titel, Koop-Anzeige =====
   Grafiken: cosm_art.js (COSM_ICONS, COSM_FRAMES, cosmFrame, cosmIconInFrame, CAMP_DECO, cosmCampDeco), Kartenruecken mit Feld lvl in CARD_BACKS. Alles optional (typeof-Pruefung).
   Freischaltung nur aus dem Spielerlevel (metaLoad().lvl), nichts extra gespeichert; Auswahl: metaLoad().look = {icon, frame, title, camp}. Keine Spielwirkung.
   Koop: Titel/Symbol/Rahmen/Sterne jedes Spielers gehen als reine Anzeige an die anderen (Event 'cosm', Lobby-Feld looks); Lagerfeuer-Deko ist rein lokal. */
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
function cosmTitleDef(id){
  if(typeof id !== 'string') return null; const m = /^([te])(\d+)$/.exec(id); if(!m) return null; const l = +m[2];
  if(m[1] === 't'){ const t = COSM_TITLES.find(x => x[0] === l); return t ? {id, lvl:l, name:t[1], desc:t[2]} : null; }
  if(l >= 115 && (l - 115) % 10 === 0 && l <= 2000){ const k = (l - 115) / 10; return {id, lvl:l, name:k ? 'the Eternal ' + COSM_ROMAN(k + 1) : 'the Eternal', desc:'Past the end of the descent.'}; }
  return null;
}
const cosmLvl = () => { try { return metaLoad().lvl | 0; } catch(e){ return 0; } };
const cosmHas = o => typeof o !== 'undefined' && o;
const cosmStars = lv => lv >= 70 ? Math.min(5, Math.floor((lv - 60) / 10)) : 0;
/* Alle Belohnungen als Liste {lvl, kind, id, name, desc}, aufsteigend; Quellen werden bei jedem Aufruf gelesen (Grafik-Dateien duerfen spaeter dazukommen) */
function cosmRewards(maxLvl = 125){
  const L = [];
  for(const t of COSM_TITLES) if(t[0] > 25 && t[0] <= maxLvl) L.push({lvl:t[0], kind:'title', id:'t' + t[0], name:t[1], desc:t[2]});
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
function cosmNextTxt(l){   // Run-Ende / Tooltip: "Level l gibt ..."
  if(l <= META_MAX_PTS) return '+1 talent point';
  const R = cosmRewards(Math.max(125, l)).filter(r => r.lvl === l); if(!R.length) return 'level only';
  return R.map(r => (COSM_KIND[r.kind] || '').toLowerCase() + ' ' + r.name).join(', ');
}
function cosmGained(l0, l1){   // Run-Ende: neu freigeschaltete Belohnungen (Level l0 exklusiv bis l1)
  if(!(l1 > l0)) return '';
  const R = cosmRewards(Math.max(125, l1)).filter(r => r.lvl > l0 && r.lvl <= l1); if(!R.length) return '';
  return '<br><span style="color:#9fd8a0">Unlocked:</span> ' + R.slice(0, 6).map(r => `L${r.lvl} ${muEsc(r.name)}`).join(', ') + (R.length > 6 ? ` and ${R.length - 6} more` : '');
}
/* ---------- Auswahl ---------- */
function cosmAvail(kind, id, lv = cosmLvl()){
  if(kind === 'icon') return id === 'abyss_eye' || (typeof COSM_ICONS !== 'undefined' && !!COSM_ICONS[id] && COSM_ICONS[id].lvl <= lv);
  if(kind === 'frame') return id === 'none' || (typeof COSM_FRAMES !== 'undefined' && !!COSM_FRAMES[id] && COSM_FRAMES[id].lvl <= lv);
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
const cosmPub = () => { const l = cosmLook(); return {i:l.icon, f:l.frame, s:l.stars, t:l.title, l:l.lvl}; };
function cosmPubClean(o){
  o = o && typeof o === 'object' ? o : {}; const has = (T, k) => typeof T !== 'undefined' && Object.prototype.hasOwnProperty.call(T, k);
  return {icon:typeof o.i === 'string' && has(typeof COSM_ICONS !== 'undefined' ? COSM_ICONS : undefined, o.i) ? o.i : 'abyss_eye',
    frame:typeof o.f === 'string' && o.f !== 'none' && has(typeof COSM_FRAMES !== 'undefined' ? COSM_FRAMES : undefined, o.f) ? o.f : 'none',
    stars:Math.max(0, Math.min(5, o.s | 0)), title:cosmTitleDef(o.t) ? o.t : '', lvl:Math.max(0, Math.min(9999, o.l | 0))};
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
  try { if(typeof cosmCampDecoPreview === 'function' && id) return cosmCampDecoPreview(id, w); } catch(e){}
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
.cz-pane{animation:czIn .26s cubic-bezier(.2,.8,.3,1)}
@keyframes czIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.cz-wrap{display:flex;gap:14px;align-items:flex-start}
.cz-prev{flex:none;width:210px;box-sizing:border-box;padding:14px 12px 14px;border-radius:14px;border:2px solid #4a3a62;background:radial-gradient(ellipse at 50% 18%,#3a2a54,#16101f 72%);display:flex;flex-direction:column;align-items:center;gap:6px;position:sticky;top:52px;box-shadow:0 3px 0 #0a0614}
.cz-prev .cz-pav{width:132px;height:132px;display:flex;align-items:center;justify-content:center}
.cz-prev .cz-pav svg{display:block}
.cz-prev b{font:700 15px Cinzel,serif;color:#f0e4d0;letter-spacing:.4px;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cz-prev .cz-pn{font:700 12px Inter,sans-serif;color:#cbbfdc;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cz-prev small{font:600 11px Georgia,serif;color:#a898c0;text-align:center;min-height:15px}
.cz-prev .cz-pcamp{width:100%;border-radius:8px;overflow:hidden;border:1.5px solid #3a2c4e;line-height:0}
.cz-prev .cz-pcamp svg{width:100%;height:auto;display:block}
.cz-main{flex:1;min-width:0}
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
.cz-it small{font:600 10.5px Inter,sans-serif;color:#9a8cb0;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cz-it.eq small{color:#9fd8a0}
.cz-it.lock .cz-iv{filter:grayscale(.85) brightness(.5)}.cz-it.lock b{color:#8a7ea0}.cz-it.lock small{color:#b49a7a}
.cz-it.lock::after{content:"";position:absolute;right:7px;top:7px;width:13px;height:13px;border-radius:50%;background:#0b0612 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M7.5 11V8a4.5 4.5 0 0 1 9 0v3' fill='none' stroke='%23c8bcd8' stroke-width='3'/%3E%3Crect x='4.5' y='10.5' width='15' height='11' rx='2.4' fill='%238a7aa4'/%3E%3C/svg%3E") center/9px no-repeat}
.cz-it.row{flex-direction:row;align-items:center;text-align:left;gap:9px;padding:8px 10px;min-height:46px}
.cz-it.row>div{min-width:0;flex:1;display:flex;flex-direction:column;gap:2px}
.cz-it.row b{font:italic 700 13px Georgia,serif;color:#e8b860;letter-spacing:0}
.cz-it.row.lock b{color:#8a7ea0}
.cz-it.row .cz-d{font:500 10.5px Inter,sans-serif;color:#a898c0;white-space:normal;line-height:1.25;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.cz-it.row .cz-lv{flex:none;font:700 10.5px Inter,sans-serif;color:#b49a7a}
.cz-it.row.eq .cz-lv{color:#9fd8a0}
.cz-it.camp .cz-iv{width:100%;height:auto}
.cz-note{margin:10px 2px 0;font:500 11.5px Inter,sans-serif;color:#9a8cb0}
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
#muLvl .cz-nx div{min-width:0;flex:1;font:600 12px Inter,sans-serif;color:#a898c0}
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
#muLvl .cz-lk{display:flex;align-items:center;gap:10px;margin:14px 0 0;padding:8px 10px;border-radius:12px;background:rgba(0,0,0,.28);border:1px solid #3a2c4a}
#muLvl .cz-lk .cz-lav{flex:none;width:52px;height:52px;display:flex;align-items:center;justify-content:center}
#muLvl .cz-lk div{min-width:0;flex:1;display:flex;flex-direction:column;gap:2px}
#muLvl .cz-lk small{font:700 10px Inter,sans-serif;letter-spacing:1.4px;text-transform:uppercase;color:#b48ae0}
#muLvl .cz-lk strong{font:400 14px Cinzel,serif;color:#f0e4d0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#muLvl .cz-lk button{all:unset;flex:none;padding:5px 11px;border-radius:8px;border:1.5px solid #4a3a62;background:linear-gradient(#2a1f3e,#150f20);color:#d8cfe6;font:700 11.5px Inter,sans-serif;cursor:pointer}
#muLvl .cz-lk button:hover{border-color:#c8a860;color:#ffe7a8}
/* Hauptmenue-Spielerkarte */
#mm2Badge .mm2-back.cz-av{width:52px;height:52px;border-radius:50%}
#mm2Badge .mm2-back.cz-av::after{display:none}
#mm2Badge .mm2-back.cz-av .cz-in{position:absolute;left:50%;top:50%;width:0;height:0;transition:transform .2s ease}
#mm2Badge .mm2-back.cz-av .cz-in svg{position:absolute;left:-36px;top:-36px;display:block}
#mm2Badge .mm2-back.cz-av:hover{transform:none}
#mm2Badge .mm2-back.cz-av:hover .cz-in{transform:scale(1.07)}
#mm2Badge .mm2-title{display:block;max-width:196px;margin-top:1px;font:italic 600 12px Georgia,serif;color:#e8b860;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 1px #000}
#mm2Badge .mm2-title:empty{display:none}
/* Rahmen um Heldenbilder */
.cz-hf{position:absolute;inset:-6px -8px -4px;pointer-events:none;z-index:0}
.cz-hf svg{display:block;width:100%;height:100%;overflow:visible;opacity:.95}
.rc-av .cz-hf{inset:0}
/* Koop: Spielerzeile / Platz */
.cz-pl{display:inline-block;vertical-align:middle;width:26px;height:26px;margin-right:6px;position:relative;line-height:0}
.cz-pl .cz-in{position:absolute;left:50%;top:50%;width:0;height:0}.cz-pl .cz-in svg{position:absolute;left:-18px;top:-18px}
.hs-slot .cz-sl *{max-width:none!important}
.cz-tl{display:block;font:italic 600 10.5px Georgia,serif;color:#e8b860;margin-top:1px;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media (prefers-reduced-motion:reduce){.cz-pane,#muLvl .cz-rt.nxt{animation:none!important}}
`; document.head.appendChild(st); } catch(e){} })();

/* ---------- Cosmetics-Menue im Kartenruecken-Fenster (Reiter Card backs | Cosmetics) ---------- */
const CZ = {sub:'icon', hov:null, lastTab:'back'};
const CZ_SUBS = [['icon', 'Profile icon'], ['title', 'Title'], ['frame', 'Frame'], ['camp', 'Campfire']];
function czItems(kind){
  const lv = cosmLvl(), L = [];
  if(kind === 'icon'){ if(typeof COSM_ICONS !== 'undefined') for(const k in COSM_ICONS) L.push({id:k, name:COSM_ICONS[k].name, lvl:COSM_ICONS[k].lvl | 0}); }
  else if(kind === 'frame'){ L.push({id:'none', name:'No frame', lvl:0}); if(typeof COSM_FRAMES !== 'undefined') for(const k in COSM_FRAMES) if(COSM_FRAMES[k].lvl > 0) L.push({id:k, name:COSM_FRAMES[k].name, lvl:COSM_FRAMES[k].lvl, sub:COSM_FRAMES[k].tier}); }
  else if(kind === 'title'){ L.push({id:'', name:'No title', lvl:0}); const mx = Math.max(125, lv + 20); for(const r of cosmRewards(mx)) if(r.kind === 'title') L.push({id:r.id, name:r.name, lvl:r.lvl, desc:r.desc}); L.splice(1, 0, {id:'t25', name:'Abyss-Touched', lvl:25, desc:COSM_TITLES[0][2]}); }
  else if(kind === 'camp'){ L.push({id:'', name:'No decoration', lvl:0}); if(typeof CAMP_DECO !== 'undefined') for(const k in CAMP_DECO) L.push({id:k, name:CAMP_DECO[k].name, lvl:CAMP_DECO[k].lvl | 0, desc:CAMP_DECO[k].desc}); }
  return L.sort((a, b) => a.lvl - b.lvl);
}
function czTabsEl(tab, nOwn, nAll){
  const bar = document.createElement('div'); bar.className = 'cz-tabs';
  const i = document.createElement('i'); i.style.transform = `translateX(${(CZ.lastTab === 'cosm' ? 1 : 0) * 100}%)`; bar.appendChild(i);
  bar.insertAdjacentHTML('beforeend', `<button type="button" class="cz-tb b-no${tab === 'back' ? ' on' : ''}" data-t="back">Card backs${nOwn != null ? `<small>${nOwn[0]}/${nOwn[1]}</small>` : ''}</button><button type="button" class="cz-tb b-no${tab === 'cosm' ? ' on' : ''}" data-t="cosm">Cosmetics${nAll != null ? `<small>${nAll[0]}/${nAll[1]}</small>` : ''}</button>`);
  requestAnimationFrame(() => requestAnimationFrame(() => { i.style.transform = `translateX(${(tab === 'cosm' ? 1 : 0) * 100}%)`; CZ.lastTab = tab; }));
  bar.addEventListener('click', e => { const b = e.target.closest('.cz-tb'); if(!b || b.dataset.t === tab) return; ACHW.cbTab = b.dataset.t; ACHW.detail = null; try { achSnd('open'); } catch(er){} achRender(); });
  return bar;
}
const czCounts = () => { const lv = cosmLvl(); let all = 0, own = 0; for(const k of ['icon', 'frame', 'title', 'camp']) czItems(k).forEach(x => { if(!x.id) return; all++; if(x.lvl <= lv) own++; });
  const ids = typeof cbuIds === 'function' ? cbuIds() : []; return {cz:[own, all], cb:[ids.filter(cbOwned).length, ids.length]}; };
{ const _r = cbuRenderBody; cbuRenderBody = function(){
    const w = document.getElementById('achWin'); if(!w || ACHW.cat !== 'backs' || ACHW.detail) return;
    const tab = ACHW.cbTab === 'cosm' ? 'cosm' : 'back', C = czCounts(), body = w.querySelector('.ach-body'); if(!body) return;
    if(tab === 'back'){ _r.apply(this, arguments); const g = body.querySelector('.cbu-grid'); if(g){ g.classList.add('cz-pane'); body.insertBefore(czTabsEl('back', C.cb, C.cz), body.firstChild); } return; }
    const st = body.scrollTop, look = cosmLook(), lv = look.lvl;
    w.querySelector('.ach-sum').innerHTML = `<div class="ach-sum-t"><b>${C.cz[0]} / ${C.cz[1]}</b> cosmetics unlocked</div><div class="ach-bar"><i style="width:${C.cz[1] ? Math.round(C.cz[0] / C.cz[1] * 100) : 0}%"></i></div><div class="ach-pct">${C.cz[1] ? Math.round(C.cz[0] / C.cz[1] * 100) : 0}%</div>`;
    body.innerHTML = ''; body.appendChild(czTabsEl('cosm', C.cb, C.cz));
    const pane = document.createElement('div'); pane.className = 'cz-pane cz-wrap';
    const sub = CZ.sub, items = czItems(sub), kinds = {icon:'icon', title:'title', frame:'frame', camp:'camp'};
    pane.innerHTML = `<div class="cz-prev"></div><div class="cz-main"><div class="cz-sub">${CZ_SUBS.map(([k, n]) => `<button type="button" class="b-no${k === sub ? ' on' : ''}" data-k="${k}">${n}<span>${czItems(k).filter(x => x.id && x.lvl <= lv).length}/${czItems(k).filter(x => x.id).length}</span></button>`).join('')}</div><div class="cz-grid${sub === 'title' ? ' rows' : ''}"></div>${sub === 'camp' ? '<p class="cz-note">Only you see your decoration, in your own campfire scene.</p>' : ''}</div>`;
    const grid = pane.querySelector('.cz-grid'), cur = look[sub === 'camp' ? 'camp' : sub];
    items.forEach(x => { const own = x.lvl <= lv, eq = (cur || '') === x.id, b = document.createElement('button'); b.type = 'button'; b.className = 'cz-it b-no' + (own ? '' : ' lock') + (eq ? ' eq' : '') + (sub === 'title' ? ' row' : '') + (sub === 'camp' ? ' camp' : ''); b.dataset.id = x.id;
      const sm = eq ? 'Equipped' : own ? (x.lvl ? 'Level ' + x.lvl : 'Default') : 'Level ' + x.lvl;
      if(sub === 'title') b.innerHTML = `<div><b>${muEsc(x.name)}</b>${x.desc ? `<span class="cz-d">${muEsc(x.desc)}</span>` : ''}</div><span class="cz-lv">${sm}</span>`;
      else { const pv = sub === 'icon' ? cosmPrev('icon', x.id, 58) : sub === 'frame' ? (x.id === 'none' ? cosmFrame('none', 0, 58) : cosmFrame(x.id, 0, 58)) : (x.id ? cosmCampPrev(x.id, 128) : cosmPrev('camp', x.id, 52));
        b.innerHTML = `<div class="cz-iv">${pv}</div><b>${muEsc(x.name)}</b><small>${sm}</small>`; }
      b.dataset.tip = own ? (x.desc || x.name) : `${x.name}: reach player level ${x.lvl}`;
      b.addEventListener('mouseenter', () => { CZ.hov = [sub, x.id]; czPrevPaint(pane, look); }); b.addEventListener('mouseleave', () => { CZ.hov = null; czPrevPaint(pane, look); });
      b.addEventListener('click', () => { if(!own){ b.animate([{transform:'translateX(0)'}, {transform:'translateX(-3px)'}, {transform:'translateX(3px)'}, {transform:'none'}], {duration:220}); return; }
        if(cosmSet(sub, x.id)){ try { achSnd('open'); } catch(er){} const sc = body.scrollTop; ACHW._czKeep = sc; CZ.hov = null; cbuRenderBodyKeep(); } });
      grid.appendChild(b); });
    pane.querySelector('.cz-sub').addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if(!b || b.dataset.k === CZ.sub) return; CZ.sub = b.dataset.k; CZ.hov = null; cbuRenderBodyKeep(true); });
    body.appendChild(pane); czPrevPaint(pane, look); body.scrollTop = st; } }
function cbuRenderBodyKeep(anim){ const w = document.getElementById('achWin'), b = w && w.querySelector('.ach-body'), st = b ? b.scrollTop : 0; cbuRenderBody(); const b2 = w && w.querySelector('.ach-body'); if(b2){ b2.scrollTop = st; if(!anim){ const p = b2.querySelector('.cz-pane'); if(p) p.style.animation = 'none'; } } try { cbuBtn(); } catch(e){} }
function czPrevPaint(pane, look){
  const p = pane.querySelector('.cz-prev'); if(!p) return; const L = Object.assign({}, look);
  if(CZ.hov){ const [k, id] = CZ.hov; if(k === 'icon') L.icon = id || 'abyss_eye'; else if(k === 'frame'){ L.frame = id || 'none'; L.stars = id !== 'none' ? cosmStars(look.lvl) : 0; } else if(k === 'title') L.title = id; else if(k === 'camp') L.camp = id; }
  const nm = (() => { try { return (document.getElementById('tiName') || {}).value || 'Player'; } catch(e){ return 'Player'; } })(), ic = typeof COSM_ICONS !== 'undefined' && COSM_ICONS[L.icon];
  const nmk = CZ.hov ? CZ.hov[0] : CZ.sub, item = nmk === 'icon' ? (ic && ic.name) : nmk === 'frame' ? (COSM_FRAMES[L.frame] || {}).name : nmk === 'title' ? (cosmTitleDef(L.title) || {}).name : nmk === 'camp' ? (L.camp && typeof CAMP_DECO !== 'undefined' && CAMP_DECO[L.camp] ? CAMP_DECO[L.camp].name : 'No decoration') : '';
  p.innerHTML = nmk === 'camp' ? `<div class="cz-pcamp">${cosmCampPrev(L.camp, 186)||''}</div><b>${muEsc(item || '')}</b><small>Your campfire</small>`
    : `<div class="cz-pav">${cosmAvatar(L, 132)}</div><span class="cz-pn">${muEsc(nm)}</span>${L.title ? cosmTitleHtml(L.title) : '<em class="cz-ti" style="opacity:.45">No title</em>'}<small>${muEsc(item || '')}</small>`;
}
/* ---------- Spielerlevel-Fenster: Umschalter Talent trees | Level rewards, Aussehen-Kasten ---------- */
function czRewardTile(r, lv, nxtL){
  const got = r.lvl <= lv; return `<div class="cz-rt${got ? ' got' : ''}${r.lvl === nxtL ? ' nxt' : ''}" data-tip="${muEsc(`Level ${r.lvl}: ${COSM_KIND[r.kind]}, ${r.name}`)}"><span class="cz-rl">${r.lvl}</span><div class="cz-rv2">${cosmPrev(r.kind, r.id, 40)}</div><span class="cz-rn">${muEsc(r.name)}</span></div>`;
}
function czRewardView(lv){
  const R = cosmRewards(60).filter(r => r.lvl <= 60), nx = cosmNext(lv), nxL = nx ? nx[0].lvl : 0, pts = Math.min(META_MAX_PTS, lv), byL = {};
  R.forEach(r => (byL[r.lvl] = byL[r.lvl] || []).push(r));
  const tiles = []; for(const l of Object.keys(byL).map(Number).sort((a, b) => a - b)) byL[l].forEach(r => tiles.push(czRewardTile(r, lv, nxL)));
  const nxHtml = lv < 25 ? `<div class="cz-nv">${muIco('tp', 30)}</div><div>Next reward at level ${lv + 1}<b>+1 talent point</b></div>`
    : nx ? `<div class="cz-nv">${cosmPrev(nx[0].kind, nx[0].id, 40)}</div><div>Next reward at level ${nxL}${nxL > lv + 1 ? ` (${nxL - lv} more)` : ''}<b>${nx.map(r => `${muEsc(r.name)} (${(COSM_KIND[r.kind] || '').toLowerCase()})`).join(', ')}</b></div>` : `<div>All rewards unlocked.</div>`;
  const big = cosmRewards(125).find(r => r.lvl > lv && (r.kind === 'frame' || r.kind === 'back') && r.lvl >= 30);
  return `<div class="cz-nx">${nxHtml}</div>
    <div class="cz-pp"><span>Levels 1 to 25: one talent point each</span><div class="cz-dots">${Array.from({length:25}, (_, i) => `<i class="${i < pts ? 'on' : ''}"></i>`).join('')}</div><span>${pts} / 25</span></div>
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

  if(!w.querySelector('.cz-lk')){ const close = w.querySelector('#muLvlClose'), box = document.createElement('div'); box.className = 'cz-lk'; close.parentNode.insertBefore(box, close);
    const paint = () => { const L = cosmLook(), t = cosmTitleDef(L.title); box.innerHTML = `<div class="cz-lav">${cosmAvatar(L, 52)}</div><div><small>Appearance</small><strong>${muEsc((document.getElementById('tiName') || {}).value || 'Player')}</strong>${t ? cosmTitleHtml(L.title) : '<em class="cz-ti" style="opacity:.5">No title</em>'}</div><button type="button" class="b-no">Change</button>`;
      box.querySelector('button').onclick = () => { try { cosmOpen(); } catch(e){} }; }; paint(); close.style.marginTop = 'auto'; box.style.marginTop = '14px'; }
}
/* ---------- Cosmetics oeffnen ---------- */
function cosmOpen(){ if(typeof muClose === 'function') try { muClose(); } catch(e){} achOpen(); ACHW.cat = 'backs'; ACHW.cbTab = 'cosm'; ACHW.detail = null; achRender(); }
{ const _ot = cbOpenTab; cbOpenTab = function(){ ACHW.cbTab = 'back'; return _ot.apply(this, arguments); }; }
/* ---------- Hauptmenue: Profilsymbol mit Rahmen statt kleinem Kartenruecken, Titel unter dem Namen ---------- */
function cosmBadge(){
  try { const bd = document.getElementById('mm2Badge'); if(!bd) return; const b = bd.querySelector('.mm2-back'); if(!b) return; const L = cosmLook(), key = [L.icon, L.frame, L.stars, L.title].join('|');
    b.classList.add('cz-av'); b.setAttribute('aria-label', 'Cosmetics'); b.dataset.tip = 'Your profile: click to change icon, frame, title and card back';
    if(b.dataset.cz !== key || !b.firstChild){ b.dataset.cz = key; b.innerHTML = `<span class="cz-in">${cosmAvatar(L, 72)}</span>`; }
    let t = bd.querySelector('.mm2-title'); if(!t){ t = document.createElement('em'); t.className = 'mm2-title'; const nm = bd.querySelector('.mm2-nm'); if(nm) nm.appendChild(t); }
    const td = cosmTitleDef(L.title); t.textContent = td ? td.name : ''; } catch(e){ console.warn('cosm badge', e); }
}
{ const _b = mm2BadgeBack; mm2BadgeBack = function(){ const r = _b.apply(this, arguments); cosmBadge(); return r; }; }
function cosmChanged(){ try { cosmBadge(); cosmFrameAll(); cosmPortraitFrames(); cosmNetSend(); cosmCamp(); } catch(e){} }
addEventListener('load', () => setTimeout(() => { try { cosmBadge(); } catch(e){} }, 400));
/* ---------- Rahmen um Heldenbilder (Kampf, Run-Ende) ---------- */
const CZ_NET = {looks:{}, looksIn:{}, g:null, sent:0};
function cosmSlotLook(slot){
  let me = 'host'; try { me = typeof cbuMe === 'function' ? cbuMe() : myRole(); } catch(e){}
  if(!slot || slot === me) return cosmLook();
  const o = (CZ_NET.looks || {})[slot]; return o ? Object.assign(cosmPubClean(o), {camp:''}) : null;
}
function cosmHeroOwner(id){ try { return S.roles && S.roles[id]; } catch(e){ return null; } }
/* Rahmen nur noch an Portraets (Heldenleiste, Formation, Inventar, Run-Ende, Heldenwahl), nicht mehr um die Kampffigur */
function cosmFrameEl(el, id){ try { const host = el.querySelector(':scope > .sprite'), f = host && host.querySelector(':scope > .cz-hf'); if(f) f.remove(); } catch(e){} }
const CZ_PF = [
  ['#heroSwitch .hsw[data-id]', e => cosmSlotLook(cosmHeroOwner(e.dataset.id))],
  ['#overlay .formation .fhero[data-id]', e => cosmSlotLook(cosmHeroOwner(e.dataset.id))],
  ['.inv-tab[data-id]', e => cosmSlotLook(cosmHeroOwner(e.dataset.id))],
  ['#rsScreen .rs-hero .rs-pic', e => { let H = []; try { H = heroList(); } catch(x){} const i = [...document.querySelectorAll('#rsScreen .rs-hero')].indexOf(e.closest('.rs-hero')); return H[i] ? cosmSlotLook(cosmHeroOwner(H[i].id)) : null; }]
];
function cosmPortraitFrames(){
  try { if(typeof cosmFrame !== 'function') return;
    CZ_PF.forEach(([sel, look]) => document.querySelectorAll(sel).forEach(host => {
      const sv = host.querySelector('svg'); let f = host.querySelector(':scope > .cz-pf');
      const L = look(host), key = L && L.frame && L.frame !== 'none' ? L.frame + (L.stars || 0) : '';
      if(!key || !sv){ if(f) f.remove(); return; }
      const w = sv.getBoundingClientRect().width, h = sv.getBoundingClientRect().height; if(w < 4 || h < 4) return;
      if(getComputedStyle(host).position === 'static') host.style.position = 'relative';
      const clip = getComputedStyle(host).overflow !== 'visible';
      const hr = host.getBoundingClientRect(), sr = sv.getBoundingClientRect(), sc = (host.offsetWidth ? hr.width / host.offsetWidth : 1) || 1, pad = Math.max(2, Math.round(h / sc * .07)), k2 = key + '|' + Math.round(w) + 'x' + Math.round(h) + '@' + Math.round(sr.left - hr.left) + ',' + Math.round(sr.top - hr.top);
      if(f && f.dataset.k === k2) return; if(f) f.remove();
      let fl = Math.round((sr.left - hr.left) / sc - pad), ft = Math.round((sr.top - hr.top) / sc - pad), fw = Math.round(w / sc + 2 * pad), fh = Math.round(h / sc + 2 * pad);
      if(clip){ const bw = host.clientWidth, bh = host.clientHeight; fl = Math.max(0, fl); ft = Math.max(0, ft); fw = Math.min(fw, bw - fl); fh = Math.min(fh, bh - ft); }
      f = document.createElement('div'); f.className = 'cz-hf cz-pf'; f.dataset.k = k2;
      f.style.cssText = `position:absolute;inset:auto;left:${fl}px;top:${ft}px;width:${fw}px;height:${fh}px;z-index:2`;
      f.innerHTML = cosmFrame(L.frame, h >= 40 ? (L.stars || 0) : 0, 100, {shape:'portrait', ratio:fh / fw}); host.appendChild(f);
    }));
  } catch(e){ console.warn('cosm portrait frames', e); }
}
function cosmRunFrames(){
  try { const P = document.querySelectorAll('#rcp .rc-hero:not([data-cz])'); if(!P.length) return; let H = []; try { H = heroList(); } catch(e){}
    P.forEach((el, i) => { el.dataset.cz = '1'; const h = H[i], av = el.querySelector('.rc-av'); if(!h || !av || typeof cosmFrame !== 'function') return; const L = cosmSlotLook(cosmHeroOwner(h.id)); if(!L || L.frame === 'none') return;
      const f = document.createElement('div'); f.className = 'cz-hf cz-tiny'; f.style.zIndex = 1; f.innerHTML = cosmFrame(L.frame, 0, 100, {shape:'portrait', ratio:1.1}); av.style.position = 'relative'; av.appendChild(f); }); } catch(e){ console.warn('cosm run frames', e); }
}
function cosmFrameAll(){ try { document.querySelectorAll('.unit.player').forEach(el => { const m = /hero-(\S+)/.exec(el.className); if(m) cosmFrameEl(el, el._cid || m[1]); }); } catch(e){} }
{ const _bu = buildUnit; buildUnit = function(u, isHero){ const el = _bu.apply(this, arguments); try { if(isHero && el && el.querySelector) cosmFrameEl(el, u.id); } catch(e){} return el; }; }
/* ---------- Koop: Anzeige-Daten der Mitspieler ---------- */
{ const _ld = lobbyData; lobbyData = function(){ const r = _ld.apply(this, arguments); try { r.looks = Object.assign({}, CZ_NET.looksIn, {host:cosmPub()}); } catch(e){} return r; }; }
function cosmNetSend(){
  try { if(!NET || !NET.g || !(NET.room || NET.code)) return; const me = typeof cbuMe === 'function' ? cbuMe() : 'host';
    if(me === 'host'){ if(typeof sendLobby === 'function') sendLobby(); } else NET.g.emit('cosm', {me:NET.me, look:cosmPub()}).catch(() => {}); } catch(e){}
}
{ const _li = listen; listen = function(topic, fn){ const r = _li.apply(this, arguments);
  try { if(NET.g && NET.g !== CZ_NET.g){ CZ_NET.g = NET.g;
    NET.g.on('cosm', msg => { if(msg.sameTab || !msg.data) return;
      const g = Object.values(NET.guests || {}).find(x => x.me && x.me === msg.data.me); if(!g || !g.slot) return;
      const c = cosmPubClean(msg.data.look), pub = {i:c.icon, f:c.frame, s:c.stars, t:c.title, l:c.lvl};
      if(JSON.stringify(CZ_NET.looksIn[g.slot]) !== JSON.stringify(pub)){ CZ_NET.looksIn[g.slot] = pub; CZ_NET.looks = Object.assign({}, CZ_NET.looks, {[g.slot]:pub}); try { sendLobby(); cosmFrameAll(); cosmCoopUi(); } catch(e){} } });
    NET.g.on('lobby', msg => { if(msg.sameTab || !msg.data) return;
      if(msg.data.looks && typeof msg.data.looks === 'object'){ CZ_NET.looks = Object.assign({}, msg.data.looks); try { cosmFrameAll(); cosmCoopUi(); } catch(e){} }
      const sl = msg.data.tokens && msg.data.tokens[NET.me], now = performance.now(), mine = JSON.stringify(cosmPub());
      if(sl && JSON.stringify((CZ_NET.looks || {})[sl]) !== mine && now - CZ_NET.sent > 2000){ CZ_NET.sent = now; NET.g.emit('cosm', {me:NET.me, look:cosmPub()}).catch(() => {}); } });
  } } catch(e){ console.warn('cosm net', e); }
  return r; }; }
/* Lobby / Heldenwahl: Symbol im Rahmen vor dem Namen, Titel unter dem Heldennamen */
function cosmCoopUi(){
  try { const el = document.getElementById('heroSelect'); if(!el || !(HSEL && HSEL.ctx) || HSEL.ctx.mode === 'solo' || !HSEL.ctx.players) return; const ctx = HSEL.ctx;
    el.querySelectorAll('.lobbyroster > span').forEach((sp, i) => { const sl = ctx.players[i]; if(!sl) return; const L = cosmSlotLook(sl); if(!L) return; const key = [L.icon, L.frame, L.stars, L.title].join('|');
      let m = sp.querySelector(':scope > .cz-pl'); if(m && m.dataset.k === key) return; if(m) m.remove(); m = document.createElement('i'); m.className = 'cz-pl'; m.dataset.k = key; m.title = L.title ? (cosmTitleDef(L.title) || {}).name : '';
      m.innerHTML = `<span class="cz-in">${cosmAvatar(L, 40)}</span>`; sp.insertBefore(m, sp.firstChild); });
    el.querySelectorAll('.hs-slot[data-cls]').forEach(s => { const t = ctx.team && ctx.team[s.dataset.cls]; if(!t) return; const L = cosmSlotLook(t.owner); if(!L) return; const key = [L.icon, L.frame, L.stars, L.title].join('|');
      let m = s.querySelector(':scope > .cz-sl'); if(m && m.dataset.k === key) return; if(m) m.remove(); m = document.createElement('i'); m.className = 'cz-pl cz-sl'; m.dataset.k = key; m.style.cssText = 'position:absolute;left:5px;top:5px;margin:0;z-index:3;pointer-events:none;width:30px;height:30px'; m.title = pName(t.owner) + (L.title ? ', ' + (cosmTitleDef(L.title) || {}).name : '');
      m.innerHTML = `<span class="cz-in">${cosmAvatar(L, 40)}</span>`; s.appendChild(m);
      const tx = s.querySelector('.hs-txt'), td = L.title ? cosmTitleDef(L.title) : null; let tl = tx && tx.querySelector(':scope > .cz-tl');
      if(tx && td){ if(!tl){ tl = document.createElement('span'); tl.className = 'cz-tl'; tx.appendChild(tl); } tl.textContent = td.name; } else if(tl) tl.remove(); }); } catch(e){}
}
{ const _d = drawHeroSelect; drawHeroSelect = function(){ const r = _d.apply(this, arguments); try { cosmCoopUi(); } catch(e){} return r; }; }
setInterval(() => { try { cosmPortraitFrames(); } catch(e){} }, 700);
setInterval(() => { try { const h = document.getElementById('heroSelect'); if(h && h.classList.contains('show')) cosmCoopUi(); } catch(e){} }, 800);
/* ---------- Lagerfeuer-Deko: nur lokal, jeder Spieler sieht seine eigene ---------- */
function cosmCamp(){
  try { const svg = document.querySelector('.shx-bg[data-k="camp"] svg'); if(!svg || typeof cosmCampDeco !== 'function') return; const L = cosmLook(), g = svg.querySelector('g.czd-layer');
    if(g ? g.classList.contains('czd-' + L.camp) : !L.camp) return; cosmCampDeco(svg, L.camp);
  } catch(e){ console.warn('cosm camp', e); }
}
try { let _q = 0; new MutationObserver(() => { if(_q) return; _q = 1; requestAnimationFrame(() => { _q = 0; cosmCamp(); cosmFrameAll(); cosmRunFrames(); cosmPortraitFrames(); }); }).observe(document.getElementById('stage') || document.body, {childList:true, subtree:true}); } catch(e){}
/* ---------- Kartenruecken aus Level-Belohnungen: Freischaltung ueber CARDBACK.lvl ---------- */
function cosmBackSetup(){
  try { for(const k in CARD_BACKS) if(CARD_BACKS[k] && CARD_BACKS[k].lvl > 0 && !CARD_BACK_UNLOCK[k]) CARD_BACK_UNLOCK[k] = {lvl:CARD_BACKS[k].lvl, hint:`Reach player level ${CARD_BACKS[k].lvl}.`}; } catch(e){}
}
{ const _o = cbOwned; cbOwned = function(id){ try { const B = CARD_BACKS[id]; if(B && B.lvl > 0 && !cbuAll()) return cosmLvl() >= B.lvl; } catch(e){} return _o.apply(this, arguments); }; }
{ const _h = cbuHint; cbuHint = function(id){ try { const B = CARD_BACKS[id]; if(B && B.lvl > 0) return `Reach player level ${B.lvl}.`; } catch(e){} return _h.apply(this, arguments); }; }
cosmBackSetup(); addEventListener('load', () => setTimeout(cosmBackSetup, 60));
