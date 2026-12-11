(async () => {
  const h = S.heroes.mage; h.spec = 'celestial'; h.m2 = {els:{}, lq:[], bond:{}, conduit:0, heals:0, haloHeals:0, wrath:0, haloThr:3, lcount:0, spirit:null};
  const keys = ['thousandyears','hymndawn','starblessing','eternalradiance','celoverg','constellation','astralbened','c3_slowsunrise'];
  const V = [['n',{}],['+',{upgraded:true}],['F',{foil:true}],['F+',{foil:true,upgraded:true}]];
  const rows = []; const box = document.createElement('div'); box.id = 'ovb'; box.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#14121c;padding:10px;display:flex;flex-wrap:wrap;gap:10px;width:1500px';
  document.body.append(box);
  for(const w of [0,1]){ h.m2.wrath = w; for(const key of keys) for(const gt of ['poison','burn','ice']) for(const [vn, v] of V){
    const c = {...newCard(key), ...v}; c.gems = [{type:gt, tier:3}]; h.hand.push(c); h.deck.push(c);
    const el = makeCard(c); box.append(el); try { fitCardDesc(el); } catch(e){}
    rows.push({key, gt, vn, w, el}); } }
  await new Promise(r => setTimeout(r, 1500));
  const out = rows.map(r => { const d = r.el.querySelector('.cdesc'), inner = d.querySelector('.tinydesc'); const fs = parseFloat(getComputedStyle(inner || d).fontSize);
    return {k:r.key, gt:r.gt, vn:r.vn, w:r.w, ovf:Math.max(d.scrollHeight - d.clientHeight, r.el.dataset.cpfull ? 99 : 0), fs, min:typeof CP_MIN !== 'undefined' ? CP_MIN : null}; });
  return {bad: out.filter(o => o.ovf > 1), n: out.length, minfs: Math.min(...out.map(o => o.fs)), CP_MIN: typeof CP_MIN !== 'undefined' ? CP_MIN : null, samples: out.filter(o => o.ovf > 1).length};
})()
