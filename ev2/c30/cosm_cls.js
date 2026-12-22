/* ===== 22.12.: "Win a run on Nightmare" je Subklasse, Belohnung = animiertes Profil-Icon (COSM_CLS in cosm_cls_art.js) =====
   Im Koop zaehlt jeder nur seine eigenen Helden. Wer Nightmare mit einer Subklasse schon gewonnen hat (gesammelt in "Nightmare Legion"), bekommt sie beim Start nachtraeglich.
   Neue Subklasse: nur einen Eintrag in COSM_CLS ergaenzen (Test tests/cosm_cls_t.py meldet fehlende). */
const clsAchId = k => 'nmc_' + k;
for(const k in COSM_CLS){ const I = COSM_CLS[k], sp = achSpecName(k);
  achAdd('subclasses', clsAchId(k), I.name, `${sp}: win a run on Nightmare.`, {reward:`${I.name}, animated profile icon`, on:['runEnd'], check:(e, d) => !!d.won && achNm() && ownSpecs().includes(k)});
  META_ACH_IXP[clsAchId(k)] = META_ACH_CXP.nightmare;
  Object.defineProperty(ACH_ICONS, clsAchId(k), {enumerable:true, configurable:true, get:() => `<span class="nc-st">${cosmIconSvg('cls_' + k, 54)}</span>`}); }
const cosmClsOwn = id => { const I = COSM_ICONS[id]; return !!(I && I.cls) && !!achGot(clsAchId(I.cls)); };
{ const _av = cosmAvail; cosmAvail = function(kind, id){ return kind === 'icon' && COSM_ICONS[id] && COSM_ICONS[id].cls ? cosmClsOwn(id) : _av.apply(this, arguments); }; }
function clsAchRetro(){ try { if(achOff()) return; const s = achLoad(), L = achGot('nm_specs') ? Object.keys(COSM_CLS) : ((s.sets || {}).nm_specs || []); for(const k of L) if(COSM_CLS[k] && !achGot(clsAchId(k))) achUnlock(clsAchId(k)); } catch(e){ console.warn('cls ach retro', e); } }
/* Rahmen Hellforged / Eternal Throne (cosm_fr_art.js): Belohnung an den vorhandenen Achievements, gilt damit auch fuer fruehere Siege */
for(const k in COSM_FRAMES){ const d = COSM_FRAMES[k].ach && achDef(COSM_FRAMES[k].ach); if(d) d.reward = `${COSM_FRAMES[k].name}, animated profile frame`; }
addEventListener('load', () => setTimeout(clsAchRetro, 160));
{ const st = document.createElement('style'); st.textContent = `
.nc-st{display:inline-grid;line-height:0}.ach-tile:not(:hover) .nc-st *,.ach-sr:not(:hover) .nc-st *{animation:none!important}
.cz-it.lock:not(:hover) .cz-ico *,.cz-it.lock:not(:hover) .cz-frame *{animation:none!important}`; document.head.appendChild(st); }
