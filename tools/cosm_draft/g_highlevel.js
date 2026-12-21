const L = (t, s) => '<div style="font:800 14px KLilita,sans-serif;color:#f0dca8;margin-top:4px">'+t+'</div>'+(s?'<div style="font:600 11px Inter,sans-serif;color:#b8a8d0">'+s+'</div>':'');
const C = (inner, t, s) => '<div style="text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:flex-end">'+inner+L(t,s)+'</div>';
window.HL = () => {
  let h = '<div style="text-align:center;font:800 22px KLilita,sans-serif;color:#f0c868;padding-top:12px">High-level rewards</div>';
  h += '<div style="display:flex;justify-content:center;gap:28px;padding:8px 10px;align-items:flex-end">'
    + C(cosmIconInFrame('crowned','gold',0,150),'Gold frame','Abyss-Sworn, level 50')
    + C(cosmIconInFrame('voidstar','prism',0,150),'Prismatic frame','Voidborn, level 60')
    + C(cosmIconInFrame('wolf','prism',1,124),'1 star','level 70')
    + C(cosmIconInFrame('watcher','prism',3,124),'3 stars','level 90')
    + C(cosmIconInFrame('hourglass','prism',5,124),'5 stars','level 110')
    + C(cardBackEl(128,{id:'gate'}).outerHTML,'Voidborn Gate','card back, level 60') + '</div>';
  h += '<div style="display:flex;justify-content:center;gap:30px;padding:10px;align-items:flex-end">'
    + ['crowned','watcher','kraken','wolf','hourglass','voidstar'].map(id => C(cosmIconSvg(id,104), COSM_ICONS[id].name, 'level '+COSM_ICONS[id].lvl)).join('') + '</div>';
  return h;
};
window.ST = () => {
  const col = (t, ic, fr, cb, sub) => '<div style="display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 26px;border-radius:14px;background:#1c1428"><div style="font:800 18px KLilita,sans-serif;color:#f0c868">'+t+'</div><div style="font:600 12px Inter,sans-serif;color:#b8a8d0;margin-bottom:6px">'+sub+'</div><div style="display:flex;gap:14px;align-items:center">'+ic.map(i=>cosmIconSvg(i,70)).join('')+'</div><div style="display:flex;gap:14px;align-items:flex-end;margin-top:8px">'+fr.map(([i,t,n])=>cosmIconInFrame(i,t,n,118)).join('')+'</div><div style="display:flex;gap:12px;margin-top:8px">'+cb.map(i=>cardBackEl(104,{id:i}).outerHTML).join('')+'</div></div>';
  return '<div style="display:flex;justify-content:center;gap:24px;padding:18px">'
    + col('Early rewards (26-46)', ['ember','moonfang','key','raven'], [['ember','bronze',0],['moonfang','silver',0]], ['sunken','moth','tome'], 'calm, static frames')
    + col('Late rewards (47-60+)', ['crowned','watcher','kraken','voidstar'], [['crowned','gold',0],['voidstar','prism',2]], ['wisp','gate'], 'small living accents, animated frames')
    + '</div>';
};
