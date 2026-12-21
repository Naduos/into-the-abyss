const GH1 = t => '<div style="text-align:center;font:400 28px KLilita;color:#f0c868;padding-top:18px">'+t+'</div>';
const GLB = (a,b) => '<div style="font:400 15px KLilita;color:#f0dca8;margin-top:4px">'+a+'</div>'+(b?'<div style="font:700 11px Inter;color:#b8a8d0">'+b+'</div>':'');
window.GAL_VN = () => { const ids=['ember','moonfang','key','raven','candle','blade','rose','crowned','watcher','kraken','hourglass','voidstar'];
  const old = id => { const o = LR.SYMBOLS.find(x=>x.id===(id==='crowned'?'crownskull':id) || (id==='watcher' && /Watcher/.test(x.name))); return o ? LR.symbolSvg(o, 96, true) : '<div></div>'; };
  return GH1('Profile symbols: before / after') + '<div style="display:grid;grid-template-columns:90px repeat(12,96px);gap:8px 6px;justify-content:center;align-items:center;margin-top:18px">'
   + '<div style="font:800 13px Inter;color:#9a8ab0;text-align:right">BEFORE</div>' + ids.map(old).join('')
   + '<div style="font:800 13px Inter;color:#f0c868;text-align:right">AFTER</div>' + ids.map(i=>cosmIconSvg(i,96)).join('')
   + '<div></div>' + ids.map(i=>'<div style="text-align:center;font:700 11px Inter;color:#d8cce8">'+COSM_ICONS[i].name+'<br><span style="color:#f0c868">Lv '+COSM_ICONS[i].lvl+'</span></div>').join('') + '</div>'
   + '<div style="display:flex;justify-content:center;gap:40px;margin-top:26px">' + ['abyss_eye','wolf'].map(i=>'<div style="text-align:center">'+cosmIconSvg(i,110)+GLB(COSM_ICONS[i].name, i==='wolf'?'New, level 55 (replaces map marker)':'Start symbol')+'</div>').join('') + '</div>';
};
window.GAL_SMALL = () => { const ids=Object.keys(COSM_ICONS);
  const row = (bg, fn) => '<div style="display:flex;gap:14px;justify-content:center;padding:16px;background:'+bg+';border-radius:12px;margin:12px 40px">'+ids.map(fn).join('')+'</div>';
  return GH1('Profile symbols at 40 px (player card / lobby size)') + row('#1a1226', i=>cosmIconSvg(i,40)) + row('#2e2440', i=>cosmIconSvg(i,40))
   + '<div style="text-align:center;font:800 12px Inter;color:#b88aff;letter-spacing:2px;margin-top:14px">IN FRAME, 56 PX</div>'
   + row('#1a1226', (i,k)=>cosmIconInFrame(i, ['bronze','silver','gold','prism','none'][k%5], k%5===3? (k%3):0, 56));
};
window.GAL_CAMP = (bio) => '';
window.GAL_ERSATZ = () => { setTimeout(()=>{ const c=document.getElementById('ersBack'); if(c) c.appendChild(cardBackEl(150,{id:'wisp'})); },300);
  const card = (inner, kind, name, lvl, txt) => '<div style="background:#1e1530;border:2px solid #3a2c52;border-radius:16px;padding:18px;width:340px;text-align:center">'+inner+'<div style="font:800 11px Inter;letter-spacing:2px;color:#b88aff;margin-top:10px">'+kind+'</div>'+GLB(name,'Level '+lvl)+'<div style="font:600 13px Inter;color:#cfc4e0;margin-top:8px">'+txt+'</div></div>';
  return GH1('Replacements for the map markers (levels 37, 47, 55)')
   + '<div style="display:flex;gap:26px;justify-content:center;margin-top:22px;align-items:stretch">'
   + card(cosmCampDecoPreview('standard',300),'CAMPFIRE DECOR','Company Standard',37,'A war banner beside the fire, the cloth stirs in the wind. Fifth campfire decor.')
   + card('<div id="ersBack" style="display:flex;justify-content:center;height:236px"></div>','CARD BACK',"Will-o'-Wisp",47,'A wisp over a misty swamp. It bobs, blinks and leaves small sparks. Fifth new card back.')
   + card('<div style="height:236px;display:flex;align-items:center;justify-content:center">'+cosmIconInFrame('wolf','gold',0,160)+'</div>','PROFILE SYMBOL','Shadow Wolf',55,'Wolf head with glowing eyes under a pale moon. Thirteenth profile symbol.')
   + '</div>';
};
window.GAL_DECO = () => GH1('Campfire decor (scene excerpt)') + '<div style="display:flex;flex-wrap:wrap;gap:16px;justify-content:center;margin-top:14px">' + ['lanterns','standard','totems','ravens','wisps'].map(id=>'<div style="text-align:center">'+cosmCampDecoPreview(id,380)+GLB(CAMP_DECO[id].name,'Level '+CAMP_DECO[id].lvl)+'</div>').join('') + '</div>';
