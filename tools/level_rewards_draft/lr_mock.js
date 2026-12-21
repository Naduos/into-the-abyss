/* ENTWURF Level-Belohnungen: Mockup-Bildschirme. Laeuft nur in einer privaten Kopie der gebauten HTML (shoot.py), aendert keine Spielstaende dauerhaft. */
(() => {
const L = window.LR, O = L.O;
for(const k in L.BACKS) CARD_BACKS[k] = L.BACKS[k];
const css = document.createElement('style'); css.textContent = `
.lr-prism-spin{transform-origin:50px 50px;animation:lrSpin 14s linear infinite}.lr-prism-glow{animation:lrGlow 3.6s ease-in-out infinite}
@keyframes lrSpin{to{transform:rotate(360deg)}}@keyframes lrGlow{50%{opacity:.4}}
#lrOv{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 40%,#231a34,#0c0814 75%);font-family:Inter,sans-serif;color:#e9dcc0}
.lr-pan{position:relative;padding:26px 34px 30px;border-radius:18px;border:3px solid #4a3458;background:linear-gradient(#211a2c,#120d1a 60%,#0c0812);box-shadow:0 0 0 2px #0a0614,0 0 0 6px #1a1222,0 0 0 8px #3a2a46,0 14px 50px rgba(0,0,0,.75)}
.lr-h{margin:0 0 4px;font:400 26px/1.1 Cinzel,serif;letter-spacing:2px;color:#f3cd78;text-align:center;text-shadow:0 2px 0 #0a0614}
.lr-sub{margin:0 0 18px;text-align:center;font:600 12.5px Inter,sans-serif;color:#a898c0}
.lr-cap{font:700 10.5px Inter,sans-serif;letter-spacing:1.8px;text-transform:uppercase;color:#b48ae0}
.lr-row{display:flex;gap:22px;justify-content:center;align-items:flex-end}
.lr-it{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center}
.lr-it b{font:400 15px Cinzel,serif;color:#f0e0c0}.lr-it small{font:700 11px Inter,sans-serif;color:#a898c0}.lr-it small i{font-style:normal;color:#ffd870}
.lr-tile{border-radius:12px;background:rgba(0,0,0,.25);border:1px solid #2e2440;padding:12px 10px 10px}
.lr-lock{filter:grayscale(.85) brightness(.55)}
.lr-lv{display:inline-block;padding:1px 7px;border-radius:8px;background:#2a1e3a;border:1px solid #5a4478;font:800 10.5px Inter,sans-serif;color:#e0c8ff}
/* Spielerkarte (Entwurf) */
.lr-card{display:flex;align-items:center;gap:10px;padding:5px 12px 5px 4px;border-radius:12px;border:2px solid #8a6a2a;background:linear-gradient(#2a1e36,#1a1222);box-shadow:0 0 0 2px #0a0614,inset 0 1px 0 rgba(255,255,255,.06)}
.lr-card .nm{display:flex;flex-direction:column;min-width:0}
.lr-card .nm strong{font:400 17px/1.1 Cinzel,serif;color:#f4e6c8;white-space:nowrap}
.lr-card .nm em{font:italic 700 11.5px Inter,sans-serif;color:#e8b860;white-space:nowrap;letter-spacing:.3px}
.lr-card .lvb{margin-left:auto;display:flex;flex-direction:column;gap:4px;padding:5px 10px;border-radius:10px;border:1px solid #4a3a66;background:rgba(0,0,0,.3)}
.lr-card .lvb span{font:800 12px Inter,sans-serif;color:#e0d0ff}.lr-card .lvb span b{color:#ffd870;font-size:14px;margin-left:3px}
.lr-card .bar{height:4px;width:110px;border-radius:3px;background:#140c1e;overflow:hidden}.lr-card .bar i{display:block;height:100%;background:linear-gradient(90deg,#8a5ae0,#c89aff)}
/* Auswahlfenster */
.lr-tabs{display:flex;gap:6px;justify-content:center;margin:0 0 14px}
.lr-tab{padding:6px 16px;border-radius:10px;border:1.5px solid #3a2c4a;background:#150f1e;font:400 14px Cinzel,serif;color:#a898c0}
.lr-tab.on{border-color:#c89a46;color:#ffd870;background:#241a30}
.lr-grid{display:grid;gap:10px}
.lr-sel{outline:2.5px solid #ffd870;outline-offset:2px}
.lr-tl{display:flex;align-items:center;gap:10px;padding:6px 10px;border-radius:10px;background:rgba(0,0,0,.22);border:1px solid #2e2440}
.lr-tl b{font:400 15px Cinzel,serif;color:#f0e0c0}.lr-tl span{font:500 11px/1.3 Inter,sans-serif;color:#a898c0}.lr-tl .r{margin-left:auto;white-space:nowrap;flex:none}
.lr-tl.lk b{color:#6a5c7a}.lr-tl.lk span{color:#5a4e68}
.lr-pv{display:flex;align-items:center;gap:14px;padding:12px 16px;border-radius:14px;background:rgba(0,0,0,.3);border:1px solid #3a2c4a}
/* Belohnungsleiste im Spielerlevel-Fenster */
#muLvl .lr-tabs2{display:flex;gap:4px}#muLvl .lr-tabs2 span{padding:3px 12px;border-radius:8px;border:1px solid #3a2c4a;font:700 11px Inter,sans-serif!important;letter-spacing:1px;text-transform:uppercase;color:#8a7aa0!important}
#muLvl .lr-tabs2 span.on{color:#ffd870!important;border-color:#8a6a3a;background:#241a30}
.lr-next{display:flex;align-items:center;gap:14px;margin:8px 0 10px;padding:9px 14px;border-radius:12px;background:linear-gradient(90deg,rgba(255,200,90,.12),rgba(0,0,0,.25));border:1.5px solid #8a6a3a}
.lr-next b{font:400 18px Cinzel,serif;color:#ffd870}.lr-next small{display:block;font:600 12px Inter,sans-serif;color:#c8b8d8}
.lr-trk{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}
.lr-n{position:relative;height:74px;border-radius:10px;background:rgba(0,0,0,.24);border:1.5px solid #2a2038;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:0 3px 5px;box-sizing:border-box}
.lr-n .ic{flex:1;display:flex;align-items:center;justify-content:center}
.lr-n .nn{font:700 10px/1.1 Inter,sans-serif;color:#d8cce4;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.lr-n .lv{position:absolute;left:5px;top:4px;font:800 10px Inter,sans-serif;color:#9a88b8}
.lr-n.got{border-color:#3a5a3a}.lr-n.got .lv{color:#7ad08a}.lr-n.got:after{content:'';position:absolute;right:5px;top:5px;width:9px;height:5px;border-left:2px solid #7ad08a;border-bottom:2px solid #7ad08a;transform:rotate(-45deg)}
.lr-n.big{border-color:#a8822e;background:linear-gradient(rgba(255,200,90,.1),rgba(0,0,0,.25))}
.lr-n.nx{border-color:#ffd870;box-shadow:0 0 0 2px rgba(255,216,112,.25),0 0 14px rgba(255,200,90,.3)}.lr-n.nx .lv{color:#ffd870}
.lr-n.lk .ic,.lr-n.lk .nn{opacity:.45;filter:grayscale(.7)}
.lr-foot{margin-top:8px;font:600 11.5px Inter,sans-serif;color:#a898c0;display:flex;align-items:center;gap:8px}
.lr-look{display:flex;align-items:center;gap:12px;padding:8px 12px;margin-top:12px;border-radius:12px;background:rgba(0,0,0,.3);border:1px solid #3a2c4a}
.lr-look strong{display:block;font:400 16px Cinzel,serif;color:#f4e6c8}.lr-look em{display:block;font:italic 700 11.5px Inter,sans-serif;color:#e8b860}
.lr-btn{margin-left:auto;padding:5px 12px;border-radius:9px;border:1.5px solid #6a4a8a;background:#241a30;font:400 13px Cinzel,serif;color:#e0c8ff}
/* Animationen Deko */
.lr-sway{animation:lrSway 3.6s ease-in-out infinite}@keyframes lrSway{50%{transform:rotate(4deg)}}
.lr-float{animation:lrFl 4s ease-in-out infinite}@keyframes lrFl{50%{transform:translateY(-4px)}}
`; document.head.appendChild(css);

const ov = (inner, cls = '') => { document.getElementById('lrOv')?.remove(); const d = document.createElement('div'); d.id = 'lrOv'; d.className = cls; d.innerHTML = inner; document.body.appendChild(d); return d; };
const SYM = L.SYM, me = {name:'Morrow', sym:'raven', frame:'gold', title:'Abyss-Sworn', lvl:52};
const scroll = (z = 34) => `<svg viewBox="0 0 40 40" width="${z}" height="${z}">${L.s('M8 10H30V30H8Z', '#efe0bc', 2)}${L.s('M6 8A3 3 0 0 1 12 8V12H6ZM6 28A3 3 0 0 0 12 28V32H6Z', '#d8c498', 1.6)}${L.s('M28 8H34V12H28ZM28 28H34V32H28Z', '#d8c498', 1.6)}<path d="M13 16H25M13 20H25M13 24H21" stroke="#8a6a3a" stroke-width="1.5" stroke-linecap="round"/>${L.s('M24 26L28 36L30 31L34 33L30 24Z', '#c8302a', 1.4)}</svg>`;

const icon = (r, z = 34) => {
  if(r.kind === 'title') return scroll(z);
  if(r.kind === 'symbol') return L.symbolSvg(SYM(r.ref), z, true);
  if(r.kind === 'frame') return L.frameSvg(r.ref, `<circle cx="50" cy="50" r="34" fill="#1a1222"/>`, 0, z + 6);
  if(r.kind === 'back'){ const e = cardBackEl(Math.round(z * .66), {id:r.ref, still:true}); return e.outerHTML; }
  if(r.kind === 'camp') return L.campIcon(r.ref, z);
  if(r.kind === 'marker') return L.markerSvg(L.MARKERS.find(m => m.id === r.ref), '#d84a6a', z);
  return '';
};
const card = (p, scale = 1, nolv) => `<div class="lr-card" style="zoom:${scale}">${L.symInFrame(SYM(p.sym), p.frame, p.stars || 0, 70)}<div class="nm"><strong>${p.name}</strong><em>${p.title}</em></div>
  ${nolv ? '' : `<div class="lvb"><span>Lv<b>${p.lvl}</b></span><div class="bar"><i style="width:${p.f || 40}%"></i></div></div>`}</div>`;

const SCREENS = {
  /* 1. echtes Hauptmenue, Spielerkarte umgebaut */
  menu(){
    const bd = document.getElementById('mm2Badge'); if(!bd) return 'no badge';
    const back = bd.querySelector('.mm2-back'); back.innerHTML = L.symInFrame(SYM(me.sym), me.frame, 0, 54); back.style.cssText = 'width:50px;height:50px;margin:-2px 0 -2px 0;display:flex;align-items:center;justify-content:center';
    const nm = bd.querySelector('.mm2-nm'), sm = nm.querySelector('small'); const inp = document.getElementById('tiName'); inp.value = me.name; inp.style.fontSize = '17px';
    sm.textContent = 'Player'; let t = nm.querySelector('.lr-ttl'); if(!t){ t = document.createElement('em'); t.className = 'lr-ttl'; nm.appendChild(t); }
    t.textContent = me.title; t.style.cssText = 'font:italic 700 11px Inter,sans-serif;color:#e8b860;letter-spacing:.3px;margin-top:1px';
    return 'ok';
  },
  /* 2. Rahmen einzeln */
  frames(){
    const sym = SYM('raven'), F = ['none', 'bronze', 'silver', 'gold', 'prism'];
    ov(`<div class="lr-pan" style="width:1180px"><h2 class="lr-h">Avatar frames</h2><p class="lr-sub">Frame around your profile symbol on the player card, in the co-op lobby and on the run summary.</p>
      <div class="lr-row">${F.map(k => { const f = L.FRAMES[k]; return `<div class="lr-it lr-tile" style="width:190px">${L.symInFrame(sym, k, 0, 170)}<b>${k === 'none' ? 'No frame' : f.tier}</b><small>${k === 'none' ? 'Start' : `${f.name}, <i>level ${f.lvl}</i>`}</small></div>`; }).join('')}</div>
      <h3 class="lr-cap" style="margin:22px 0 10px;text-align:center">From level 60: one star every 10 levels (max 5)</h3>
      <div class="lr-row">${[1, 2, 3, 4, 5].map(n => `<div class="lr-it">${L.symInFrame(sym, 'prism', n, 130)}<small><i>Level ${60 + n * 10}</i></small></div>`).join('')}</div></div>`);
  },
  /* 3. Spielerkarten-Varianten */
  cards(){
    const P = [{name:'Morrow', sym:'ember', frame:'none', title:'Abyss-Touched', lvl:27, f:20}, {name:'Ilse', sym:'moonfang', frame:'bronze', title:'Ember-Sworn', lvl:33, f:55},
      {name:'Cedric', sym:'candle', frame:'silver', title:'Moon-Sworn', lvl:44, f:70}, {name:'Morrow', sym:'raven', frame:'gold', title:'Abyss-Sworn', lvl:52, f:35},
      {name:'Vael', sym:'voidstar', frame:'prism', title:'Voidborn', lvl:61, f:15}, {name:'Vael', sym:'kraken', frame:'prism', title:'Deathless', stars:3, lvl:94, f:80}];
    ov(`<div class="lr-pan" style="width:1120px"><h2 class="lr-h">Player card</h2><p class="lr-sub">Profile symbol in its frame replaces the card back mini (card backs move into the Appearance window). Title sits under the name.</p>
      <div class="lr-grid" style="grid-template-columns:repeat(2,1fr);gap:22px 30px">${P.map(p => `<div><div class="lr-cap" style="margin:0 0 6px 4px">${p.stars ? 'Prismatic + 3 stars' : (L.FRAMES[p.frame].tier || 'No frame') + (p.frame === 'none' ? ' (level 26 to 29)' : '')}</div>${card(p, 1.45)}</div>`).join('')}</div></div>`);
  },
  /* 4. Profilsymbole */
  symbols(){
    ov(`<div class="lr-pan" style="width:1180px"><h2 class="lr-h">Profile symbols</h2><p class="lr-sub">12 symbols from level 27 to 58. Shown on the player card, in the co-op lobby and in the leaderboard.</p>
      <div class="lr-grid" style="grid-template-columns:repeat(6,1fr);gap:14px">${L.SYMBOLS.map(x => `<div class="lr-it lr-tile">${L.symbolSvg(x, 120, true)}<b>${x.name}</b><small><i>Level ${x.lvl}</i></small></div>`).join('')}</div></div>`);
  },
  /* 5. Auswahl Profilsymbol */
  pick_symbol(){
    const lv = me.lvl;
    ov(`<div class="lr-pan" style="width:1160px"><h2 class="lr-h">Appearance</h2><p class="lr-sub">Click your profile symbol on the player card to open this window.</p>
      <div class="lr-tabs"><span class="lr-tab on">Symbol</span><span class="lr-tab">Frame</span><span class="lr-tab">Title</span><span class="lr-tab">Card back</span></div>
      <div style="display:flex;gap:22px"><div class="lr-grid" style="grid-template-columns:repeat(7,1fr);flex:1">${[{id:'abyss0', name:'Abyss Eye', lvl:0, c:['#4a1c7e', '#12061f'], art:() => L.s('M12 32Q32 14 52 32Q32 50 12 32Z', '#e6c860') + L.ci(32, 32, 7, '#140820', 1.8)}].concat(L.SYMBOLS).map(x => {
        const lk = x.lvl > lv, on = x.id === me.sym; return `<div class="lr-it lr-tile${on ? ' lr-sel' : ''}" style="padding:10px 4px 8px">${`<div class="${lk ? 'lr-lock' : ''}">${L.symbolSvg(x, 70, true)}</div>`}<small style="color:${lk ? '#6a5c7a' : '#e0d4ee'}">${x.name}</small>${lk ? `<span class="lr-lv">Lv ${x.lvl}</span>` : ''}</div>`; }).join('')}</div>
      <div style="width:260px;display:flex;flex-direction:column;gap:12px"><div class="lr-cap">Preview</div>${card({...me, f:35}, 1.15, 1)}<div class="lr-pv" style="flex-direction:column;align-items:flex-start;gap:4px"><b style="font:400 17px Cinzel,serif;color:#ffd870">Raven Skull</b><span style="font:500 12px/1.4 Inter,sans-serif;color:#c8b8d8">Unlocked at level 36.<br>Shown to your friends in co-op.</span></div></div></div></div>`);
  },
  /* 6. Auswahl Titel */
  pick_title(){
    const lv = me.lvl, T = [[0, 'Abyss-Touched', 'From the level 25 achievement.']].concat(L.TITLES.filter(t => t[0] <= 65));
    ov(`<div class="lr-pan" style="width:1200px"><h2 class="lr-h">Appearance</h2><p class="lr-sub">Titles show under your name. One title at a time.</p>
      <div class="lr-tabs"><span class="lr-tab">Symbol</span><span class="lr-tab">Frame</span><span class="lr-tab on">Title</span><span class="lr-tab">Card back</span></div>
      <div style="display:flex;gap:22px"><div class="lr-grid" style="grid-template-columns:1fr 1fr 1fr;flex:1;gap:7px">${T.map(([l, n, d]) => { const lk = l > lv, on = n === me.title;
        return `<div class="lr-tl${lk ? ' lk' : ''}${on ? ' lr-sel' : ''}">${lk ? '<svg width="16" height="18" viewBox="0 0 16 18"><path d="M4 8V5.6A4 4 0 0 1 12 5.6V8" fill="none" stroke="#6a5c7a" stroke-width="2"/><rect x="2" y="8" width="12" height="9" rx="2" fill="#4a3e5a" stroke="#1a0f22" stroke-width="1.4"/></svg>' : scroll(18)}<div><b>${n}</b><br><span>${d.replace('Endless title.', 'After level 60.')}</span></div><span class="r lr-lv">${l ? 'Lv ' + l : 'Ach.'}</span></div>`; }).join('')}</div>
      <div style="width:260px;display:flex;flex-direction:column;gap:12px"><div class="lr-cap">Preview</div>${card({...me, f:35}, 1.15, 1)}</div></div></div>`);
  },
  /* 7. echtes Spielerlevel-Fenster mit Belohnungsleiste */
  level(){
    muOpenLevel(); const w = document.getElementById('muLvl'), lv = me.lvl;
    const lp = w.querySelector('.mu-lp em'); if(lp) lp.innerHTML = 'All talent points earned. Levels now unlock cosmetic rewards.';
    const src = w.querySelector('.mu-src'); src.insertAdjacentHTML('afterend', `<div class="lr-look">${L.symInFrame(SYM(me.sym), me.frame, 0, 58)}<div><strong>${me.name}</strong><em>${me.title}</em></div><span class="lr-btn">Change</span></div>`);
    const flat = []; L.TABLE.forEach(g => flat.push(g)); const next = flat.find(g => g[0].lvl > lv);
    const tile = g => { const r = g[0], st = r.lvl <= lv ? 'got' : r.lvl === next[0].lvl ? 'nx' : 'lk';
      return `<div class="lr-n ${st}${r.big ? ' big' : ''}" title="${g.map(x => L.KIND_NAME[x.kind] + ': ' + x.name).join(', ')}"><span class="lv">${r.lvl}</span><div class="ic">${g.length > 1 ? `<div style="display:flex;align-items:center;gap:1px">${g.map(x => icon(x, x.kind === 'frame' ? 30 : 20)).join('')}</div>` : icon(r, 32)}</div><div class="nn">${r.big ? r.name.replace(' frame', '') : r.name}</div></div>`; };
    const nx = next[0], pr = muProg(metaXp(), lv);
    w.querySelector('.mu-r').innerHTML = `<div class="mu-rh"><div class="lr-tabs2"><span>Talent trees</span><span class="on">Level rewards</span></div><span>Cosmetic only. Every level from 26 to 60 unlocks something.</span></div>
      <div class="lr-next"><div style="width:44px;display:flex;justify-content:center">${icon(nx, 40)}</div><div style="flex:1"><span class="lr-cap" style="color:#ffd870">Next reward at level ${nx.lvl}</span><b style="display:block">${L.KIND_NAME[nx.kind]}: ${nx.name}</b><small>${muFmt(pr.need - pr.cur)} XP to go, about ${Math.max(1, Math.round((pr.need - pr.cur) / 150))} runs</small></div>
        <div style="text-align:right"><span class="lr-cap">Next big reward</span><b style="display:block;font-size:15px">Level 60: Prismatic frame</b><small>+ title Voidborn, card back Voidborn Gate</small></div></div>
      <div class="lr-trk">${L.TABLE.map(tile).join('')}</div>
      <div class="lr-foot">${L.frameSvg('prism', '<circle cx="50" cy="50" r="34" fill="#1a1222"/>', 3, 30)}<span>After level 60: a star on your frame every 10 levels (up to 5) and a new title every 10 levels, without end.</span></div>`;
    return 'ok';
  },
  /* 8. Kartenruecken */
  backs(){
    const K = Object.keys(L.BACKS);
    const d = ov(`<div class="lr-pan" style="width:1180px"><h2 class="lr-h">New card backs</h2><p class="lr-sub">Entries in CARD_BACKS with a level unlock. Right: the standard back for comparison.</p><div class="lr-row" id="lrB"></div></div>`);
    const row = d.querySelector('#lrB');
    K.concat(['abyss']).forEach(k => { const it = document.createElement('div'); it.className = 'lr-it lr-tile'; it.style.width = '196px'; if(k === 'abyss') it.style.opacity = '.75';
      it.appendChild(cardBackEl(170, {id:k})); it.insertAdjacentHTML('beforeend', `<b>${CARD_BACKS[k].name}</b><small>${L.BACKS[k] ? `<i>Level ${L.BACKS[k].lvl}</i>` : 'Standard (for comparison)'}</small>`); row.appendChild(it); });
  },
  /* 9. Lagerfeuer-Deko */
  camp(){
    ov(`<div class="lr-pan" style="width:1200px"><h2 class="lr-h">Campfire decor</h2><p class="lr-sub">Sketches. Decor stands in the back of the campfire scene, behind heroes and animals, never over buttons. One piece active at a time.</p>
      <div class="lr-grid" style="grid-template-columns:1fr 1fr;gap:14px">${L.CAMP.map(c => `<div class="lr-tile" style="display:flex;gap:16px;align-items:center;padding:8px"><div style="flex:none;line-height:0">${L.campSvg(c, 370)}</div><div><b style="font:400 18px Cinzel,serif;color:#f0e0c0">${c.name}</b><br><span class="lr-lv" style="margin:6px 0">Level ${c.lvl}</span><p style="margin:6px 0 0;font:500 12.5px/1.45 Inter,sans-serif;color:#c8b8d8">${c.desc}</p></div></div>`).join('')}</div></div>`);
  },
  /* 10. Wegwahl-Marker */
  markers(){
    const node = (x, y, c) => `<circle cx="${x}" cy="${y}" r="15" fill="${c}" stroke="${O}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="10" fill="none" stroke="#fff" stroke-width="1" opacity=".2"/>`;
    const path = `<path d="M40 150C90 150 100 90 160 90S230 40 300 40M160 90C210 90 230 140 300 140" fill="none" stroke="#5a4a3a" stroke-width="5" stroke-dasharray="2 9" stroke-linecap="round"/>`;
    const map = (m, i) => `<svg viewBox="0 0 340 190" width="340" height="190"><rect width="340" height="190" rx="12" fill="#2a2036"/><rect width="340" height="190" rx="12" fill="none" stroke="#3a2c4a" stroke-width="2"/>${path}${node(40, 150, '#6a5a7a')}${node(160, 90, '#c8a040')}${node(300, 40, '#4a6ac8')}${node(300, 140, '#c84a4a')}
      <g transform="translate(${160 - 30} ${90 - 76})">${L.markerSvg(m, ['#d84a6a', '#4ab0e0', '#7ad08a'][i], 60)}</g></svg>`;
    ov(`<div class="lr-pan" style="width:1180px"><h2 class="lr-h">Map markers</h2><p class="lr-sub">Token above your party on the path choice map (it never covers room icons: it sits above the node, like today's party marker). The banner uses your player color.</p>
      <div class="lr-row" style="align-items:stretch">${L.MARKERS.map((m, i) => `<div class="lr-it lr-tile" style="width:356px">${map(m, i)}<div style="display:flex;gap:10px;align-items:center">${L.markerSvg(m, ['#d84a6a', '#4ab0e0'][i] || '#d84a6a', 54)}<div style="text-align:left"><b>${m.name}</b> <span class="lr-lv">Level ${m.lvl}</span><p style="margin:4px 0 0;font:500 12px/1.4 Inter,sans-serif;color:#c8b8d8">${m.desc}</p></div></div></div>`).join('')}</div></div>`);
  },
  /* 11. Koop-Lobby */
  lobby(){
    const P = [{name:'Morrow', you:1, sym:'raven', frame:'gold', title:'Abyss-Sworn', lvl:52, spec:'templar', cls:'warrior', ready:1, col:'#ffd870'},
      {name:'Ilse', sym:'moonfang', frame:'silver', title:'Moon-Sworn', lvl:41, spec:'celestial', cls:'mage', ready:0, col:'#6ab0ff'},
      {name:'Cedric', sym:'key', frame:'bronze', title:'Gravewarden', lvl:33, spec:'deadeye', cls:'archer', ready:1, col:'#7ad08a'},
      {name:'Vael', sym:'voidstar', frame:'prism', title:'Deathless', stars:2, lvl:83, spec:'knockout', cls:'brawler', ready:0, col:'#ff7ac0'}];
    const sp = id => { for(const c in SPECS) for(const s of SPECS[c]) if(s.id === id) return {cls:c, id, name:s.name, color:s.color}; return null; };
    const slot = (p, i) => { const s = sp(p.spec) || {name:p.spec}; return `<div style="position:relative;width:190px;height:150px;border-radius:12px;border:2px solid ${p.col};background:linear-gradient(#2a1e36,#160f1e);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:8px;box-sizing:border-box">
      <span style="position:absolute;top:-11px;padding:1px 10px;border-radius:9px;background:#2a2036;border:1px solid #5a4a6a;font:700 11px Inter,sans-serif;color:#e0d4ee">${['Front', '2.', '3.', 'Rear'][i]}</span>
      <div style="position:absolute;top:10px;display:flex">${s.cls ? muHead(s, 62) : ''}</div>
      <b style="font:400 14px Cinzel,serif;color:${p.col}">${s.name}</b>
      <div style="display:flex;align-items:center;gap:6px;margin-top:4px">${L.symInFrame(SYM(p.sym), p.frame, p.stars || 0, 30)}<div style="text-align:left;line-height:1.15"><span style="font:700 12px Inter,sans-serif;color:#e8dcc0">${p.name}${p.you ? ' (you)' : ''}</span><br><em style="font:italic 700 10.5px Inter,sans-serif;color:#e8b860">${p.title}</em></div></div></div>`; };
    const row = p => { const s = sp(p.spec) || {name:p.spec}; return `<div style="display:flex;align-items:center;gap:8px;padding:5px 10px;border-radius:10px;background:rgba(0,0,0,.22)">${L.symInFrame(SYM(p.sym), p.frame, p.stars || 0, 38)}<div style="line-height:1.2"><b style="font:700 13px Inter,sans-serif;color:#f0e4d0">${p.name}</b> <span class="lr-lv">Lv ${p.lvl}</span><br><em style="font:italic 700 11px Inter,sans-serif;color:#e8b860">${p.title}</em></div>
      <span style="margin-left:auto;font:600 12px Inter,sans-serif;color:${p.ready ? '#7ad08a' : '#a898c0'}">${s.name}, ${p.ready ? 'ready' : 'not ready'}</span></div>`; };
    ov(`<div class="lr-pan" style="width:1100px"><h2 class="lr-h">Co-op lobby</h2><p class="lr-sub">Mockup of the lower part of the hero selection. Level, title and framed symbol come with the player name over the network (display only).</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px 12px;margin-bottom:22px">${P.map(row).join('')}</div>
      <div style="display:flex;gap:16px;justify-content:center">${[3, 2, 1, 0].map(i => slot(P[i], 3 - i)).join('')}</div></div>`);
  },
  /* 12. Uebersicht */
  overview(){
    const sym = SYM('raven');
    const strip = L.TABLE.map(g => { const r = g[0]; return `<div style="display:flex;flex-direction:column;align-items:center;gap:3px;width:${r.big ? 46 : 30}px"><span style="font:800 9.5px Inter,sans-serif;color:${r.big ? '#ffd870' : '#9a88b8'}">${r.lvl}</span><div style="height:34px;display:flex;align-items:center">${icon(r, r.big ? 34 : 24)}</div></div>`; }).join('');
    ov(`<div class="lr-pan" style="width:1220px;padding-bottom:22px"><h2 class="lr-h">Level rewards 26 to 60 and beyond</h2><p class="lr-sub">Cosmetic only. Every level unlocks something, round levels bring a new frame.</p>
      <div class="lr-tile" style="display:flex;justify-content:space-between;align-items:flex-end;padding:10px 12px">${strip}</div>
      <div style="display:flex;gap:18px;margin-top:16px;align-items:stretch">
        <div class="lr-tile" style="flex:0 0 470px"><div class="lr-cap" style="margin-bottom:8px">Frames (30, 40, 50, 60) and stars after 60</div><div class="lr-row" style="gap:4px">${['bronze', 'silver', 'gold', 'prism'].map(k => L.symInFrame(sym, k, 0, 96)).join('')}${L.symInFrame(sym, 'prism', 5, 96)}</div>
          <div class="lr-cap" style="margin:14px 0 8px">Player card</div>${card({...me, f:35}, 1.25)}</div>
        <div class="lr-tile" style="flex:1"><div class="lr-cap" style="margin-bottom:8px">12 profile symbols</div><div style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px">${L.SYMBOLS.map(x => L.symbolSvg(x, 56, true)).join('')}</div>
          <div class="lr-cap" style="margin:14px 0 6px">Titles (13 up to level 60, then endless)</div><div style="font:400 14px/1.7 Cinzel,serif;color:#e8b860">${L.TITLES.map(t => t[1]).join(', ')}</div></div>
        <div class="lr-tile" style="flex:0 0 200px;display:flex;flex-direction:column;align-items:center"><div class="lr-cap" style="margin-bottom:8px">4 card backs</div><div id="lrOB" style="display:grid;grid-template-columns:1fr 1fr;gap:8px"></div></div></div>
      <div style="display:flex;gap:18px;margin-top:16px">${L.CAMP.map(c => `<div class="lr-it">${L.campSvg(c, 200)}<small>${c.name}, <i>${c.lvl}</i></small></div>`).join('')}<div class="lr-it" style="justify-content:center;gap:10px"><div style="display:flex;gap:8px">${L.MARKERS.map(m => L.markerSvg(m, '#d84a6a', 50)).join('')}</div><small>3 map markers, <i>37, 47, 55</i></small></div></div></div>`);
    const ob = document.getElementById('lrOB'); Object.keys(L.BACKS).forEach(k => ob.appendChild(cardBackEl(80, {id:k})));
  },
};
window.LRSHOW = k => { try { return SCREENS[k]() || 'ok'; } catch(e){ return 'ERR ' + e.message + ' ' + (e.stack || '').split('\n')[1]; } };
window.LRKEYS = Object.keys(SCREENS);
})();
