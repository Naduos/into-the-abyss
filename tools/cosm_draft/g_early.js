/* Galerie fuer die fruehen Belohnungen (Level 2-25), 22.12. Aufruf ueber gal.py/anim.py --src=/--pre= */
window.GE = {};
GE.T = (t, s) => `<div style="text-align:center;font:400 30px KLilita,sans-serif;color:#f0c868;padding-top:18px">${t}</div>` + (s ? `<div style="text-align:center;font:600 15px Inter,sans-serif;color:#b8a8d0;margin-top:2px">${s}</div>` : '');
GE.lab = (n, l, c = '#f0dca8') => `<div style="font:400 17px KLilita,sans-serif;color:${c};margin-top:6px">${n}</div>` + (l != null ? `<div style="font:600 12px Inter,sans-serif;color:#b8a8d0">${l}</div>` : '');
GE.rewards = () => { const R = [];
  for(const k in COSM_ICONS) if(COSM_ICONS[k].lvl > 1 && COSM_ICONS[k].lvl <= 25) R.push({lvl:COSM_ICONS[k].lvl, kind:'icon', id:k, name:COSM_ICONS[k].name});
  for(const k in COSM_FRAMES) if(COSM_FRAMES[k].lvl > 1 && COSM_FRAMES[k].lvl <= 25) R.push({lvl:COSM_FRAMES[k].lvl, kind:'frame', id:k, name:COSM_FRAMES[k].name + ' (' + COSM_FRAMES[k].tier + ')'});
  for(const k in CAMP_DECO) if(CAMP_DECO[k].lvl <= 25) R.push({lvl:CAMP_DECO[k].lvl, kind:'camp', id:k, name:CAMP_DECO[k].name});
  for(const k in CARD_BACKS) if(CARD_BACKS[k].lvl && CARD_BACKS[k].lvl <= 25) R.push({lvl:CARD_BACKS[k].lvl, kind:'back', id:k, name:CARD_BACKS[k].name});
  for(const t of COSM_EARLY_TITLES) R.push({lvl:t.lvl, kind:'title', id:'t' + t.lvl, name:t.name, desc:t.desc});
  return R.sort((a, b) => a.lvl - b.lvl); };
GE.KIND = {icon:'Profile icon', frame:'Frame', camp:'Campfire', back:'Card back', title:'Title'};
GE.prev = (r, S) => { if(r.kind === 'icon') return cosmIconSvg(r.id, S); if(r.kind === 'frame') return cosmIconInFrame('abyss_eye', r.id, 0, S * 1.25);
  if(r.kind === 'camp') return cosmCampDecoPreview(r.id, S * 2.1); if(r.kind === 'back') return `<div class="ge-cb" data-id="${r.id}" style="width:${S * .7}px;height:${S * 1.07}px;display:inline-block"></div>`;
  return `<div style="width:${S * 2}px;height:${S}px;display:flex;align-items:center;justify-content:center"><div style="padding:6px 14px;border-radius:999px;background:linear-gradient(#3a2a50,#221630);border:1.5px solid #8a6ab0;font:700 15px Inter,sans-serif;color:#f0e0ff;white-space:nowrap">${r.name}</div></div>`; };
GE.fillBacks = () => setTimeout(() => document.querySelectorAll('.ge-cb').forEach(d => { const w = parseFloat(d.style.width); d.appendChild(cardBackEl(w, {id:d.dataset.id})); }), 50);
GE.overview = () => { const R = GE.rewards(); GE.fillBacks();
  return GE.T('Level rewards 2 to 25', 'Every level: 1 talent point plus one cosmetic') + `<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:10px;padding:14px 22px">`
    + R.map(r => `<div style="background:#1e1430;border:1.5px solid #3a2c4e;border-radius:10px;padding:6px 4px 8px;text-align:center;height:176px;box-sizing:border-box;overflow:hidden">`
      + `<div style="display:flex;justify-content:space-between;padding:0 6px;font:800 13px Inter,sans-serif"><span style="color:#f0c868">Lv ${r.lvl}</span><span style="color:#9fd8a0">+1 talent</span></div>`
      + `<div style="height:104px;display:flex;align-items:center;justify-content:center;overflow:hidden">${GE.prev(r, 76)}</div>`
      + `<div style="font:400 15px KLilita,sans-serif;color:#f0dca8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${r.kind === 'title' ? '&nbsp;' : r.name}</div><div style="font:600 11px Inter,sans-serif;color:#b8a8d0">${GE.KIND[r.kind]}</div></div>`).join('') + `</div>`; };
GE.icons = () => { const K = Object.keys(COSM_ICONS).filter(k => COSM_ICONS[k].lvl > 1 && COSM_ICONS[k].lvl <= 25).sort((a, b) => COSM_ICONS[a].lvl - COSM_ICONS[b].lvl);
  return GE.T('Profile icons, levels 2 to 23', 'Large and at 40 px (main menu size)') + `<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:14px 22px;padding:16px 30px">`
    + K.map(k => `<div style="text-align:center;width:180px">${cosmIconSvg(k, 160)}<div style="margin-top:4px">${cosmIconSvg(k, 40)}</div>${GE.lab(COSM_ICONS[k].name, 'Level ' + COSM_ICONS[k].lvl)}</div>`).join('') + `</div>`; };
GE.frames = () => { const T = [['iron', 'owl'], ['copper', 'compass'], ['bronze', 'ember'], ['silver', 'moonfang']];
  return GE.T('Frames: Iron and Copper (new) next to Bronze and Silver', 'Early frames: narrow ring, calm, no light sweep') + `<div style="display:flex;justify-content:center;gap:46px;padding:18px">`
    + T.map(([t, ic], i) => `<div style="text-align:center;width:200px${i === 2 ? ';margin-left:40px' : ''}">${cosmIconInFrame(ic, t, 0, 190)}${GE.lab(COSM_FRAMES[t].tier + ': ' + COSM_FRAMES[t].name, 'Level ' + COSM_FRAMES[t].lvl, i < 2 ? '#9fd8a0' : '#f0dca8')}`
      + `<div style="margin-top:10px;display:flex;justify-content:center;gap:10px;align-items:center">${cosmIconInFrame('abyss_eye', t, 0, 56)}${cosmIconInFrame(ic, t, 0, 40)}</div></div>`).join('') + `</div>`
    + `<div style="text-align:center;font:600 13px Inter,sans-serif;color:#8a7aa0">small sizes: 56 px and 40 px</div>`; };
GE.backs = () => { setTimeout(() => { const d = document.getElementById('geCB'); ['knot', 'fox'].forEach(id => { const c = document.createElement('div'); c.style.cssText = 'text-align:center';
    c.appendChild(cardBackEl(250, {id})); c.insertAdjacentHTML('beforeend', GE.lab(CARD_BACKS[id].name, 'Level ' + CARD_BACKS[id].lvl)); d.appendChild(c); });
    const s = document.createElement('div'); s.style.cssText = 'display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;margin-left:20px';
    ['knot', 'fox'].forEach(id => { const r = document.createElement('div'); r.style.cssText = 'display:flex;gap:8px;align-items:end'; [90, 56, 36].forEach(w => r.appendChild(cardBackEl(w, {id}))); s.appendChild(r); }); d.appendChild(s); }, 60);
  return GE.T('Card backs: levels 15 and 25', 'Calm animation: soft glimmer, breathing, fireflies') + `<div id="geCB" style="display:flex;gap:34px;justify-content:center;padding:18px"></div>`; };
GE.steig = () => { GE.fillBacks(); const row = (t, a, b) => `<div style="display:grid;grid-template-columns:150px 1fr 40px 1fr;align-items:center;gap:10px;margin:8px 30px;padding:8px;background:#1a1228;border-radius:12px">`
    + `<div style="font:400 19px KLilita,sans-serif;color:#f0c868">${t}</div><div style="display:flex;gap:16px;justify-content:center;align-items:center">${a}</div><div style="font:800 26px Inter;color:#6a5a80;text-align:center">&#8594;</div><div style="display:flex;gap:16px;justify-content:center;align-items:center">${b}</div></div>`;
  const ic = k => `<div style="text-align:center">${cosmIconSvg(k, 74)}<div style="font:600 11px Inter;color:#b8a8d0">Lv ${COSM_ICONS[k].lvl}</div></div>`;
  const fr = (t, k) => `<div style="text-align:center">${cosmIconInFrame(k, t, 0, 96)}<div style="font:600 11px Inter;color:#b8a8d0">Lv ${COSM_FRAMES[t].lvl}</div></div>`;
  const cb = k => `<div style="text-align:center"><div class="ge-cb" data-id="${k}" style="width:70px;height:107px"></div><div style="font:600 11px Inter;color:#b8a8d0">Lv ${CARD_BACKS[k].lvl}</div></div>`;
  const cp = k => `<div style="text-align:center">${cosmCampDecoPreview(k, 190)}<div style="font:600 11px Inter;color:#b8a8d0">Lv ${CAMP_DECO[k].lvl}</div></div>`;
  return `<div style="display:grid;grid-template-columns:150px 1fr 40px 1fr;margin:14px 30px 0;padding:0 8px"><div></div><div style="text-align:center;font:400 24px KLilita;color:#9fd8a0">Levels 2 to 25</div><div></div><div style="text-align:center;font:400 24px KLilita;color:#f0c868">Levels 26 to 60</div></div>`
    + row('Profile icons', ['leaf', 'compass', 'owl', 'scarab'].map(ic).join(''), ['ember', 'raven', 'crowned', 'voidstar'].map(ic).join(''))
    + row('Frames', fr('iron', 'helm') + fr('copper', 'coin'), fr('bronze', 'ember') + fr('gold', 'crowned') + fr('prism', 'voidstar'))
    + row('Card backs', cb('knot') + cb('fox'), cb('moth') + cb('tome') + cb('gate'))
    + row('Campfire', cp('woodpile') + cp('cairns'), cp('totems') + cp('ravens')); };
