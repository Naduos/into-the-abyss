/* ===== Klassen-Erfolge 3 bis 5 je Subklasse (22.12., neu geordnet 01.01.2027) =====
   3. nmc_<spec>  Sieg auf Hard (Nightmare zaehlt mit)      -> animiertes Profil-Icon (COSM_CLS in cosm_cls_art.js). ID bleibt wegen der Spielstaende.
   4. nmw_<spec>  Sieg auf Nightmare                        -> Skin
   5. nmh_<spec>  versteckt, nur auf Nightmare, breite Kachel -> Skin. Bedingung in CLS_HID (cls_hidden.js); ohne Eintrag bleibt der Erfolg gesperrt.
   Die Skins stehen nur in SKIN_LIST (skins_list.js): {key:'barbarian_s1', unlock:{ach:'nmw_barbarian'}}; der Belohnungstext liest sie von dort.
   Im Koop zaehlt jeder nur seine eigenen Helden. Fruehere Siege werden beim Start nachgetragen. Neue Subklasse: Eintrag in COSM_CLS, CLS_NMW und CLS_HID (tests/cosm_cls_t.py meldet fehlende). */
const clsAchId = k => 'nmc_' + k;
const CLS_NMW = {templar:'Thorns in the Dark', barbarian:'Rage Against the Night', gladiator:'Last One Standing', elemental:'Trial by Every Element', druid:'Where Wild Things Wake', celestial:'Halo in Hell', thief:'Stole the Night', assassin:'What the Dark Fears',
  deathbringer:'The Only Cure', deadeye:'Eyes Open in the Dark', stormweaver:'Thunder at Midnight', rift:'A Door Out of Nowhere', knockout:'Down Goes the Nightmare', drunkmaster:'Sleep It Off', nightfighter:'King of the Night Shift', chainweaver:'Ties That Hold',
  runebinder:'Written in Stone', soulforger:'Forged in the Dark', acolyte:'A Voice from the Deep', dreamweaver:'No Rest for the Dreamless', tidecaller:'High Tide at Midnight', melody:'Lullaby for a Nightmare', dissrapper:'Mic Drop at Midnight', popidol:'The Show Must Go On'};
const clsSkinOf = id => typeof SKIN_LIST === 'undefined' ? null : SKIN_LIST.find(s => s.unlock && s.unlock.ach === id) || null;
const clsSkinDef = e => { const sp = e.key.replace(/_s\d+$/, ''); return skinsOf(sp).find(s => s.key === e.key) || null; };
for(const k in COSM_CLS){ const I = COSM_CLS[k], sp = achSpecName(k), H = CLS_HID[k];
  achAdd('subclasses', clsAchId(k), I.name, `${sp}: win a run on Hard.`, {reward:`${I.name}, animated profile icon`, on:['runEnd'], check:(e, d) => !!d.won && achHard() && ownSpecs().includes(k)});
  achAdd('subclasses', 'nmw_' + k, CLS_NMW[k] || 'Nightmare: ' + sp, `${sp}: win a run on Nightmare.`, {on:['runEnd'], check:(e, d) => !!d.won && achNm() && ownSpecs().includes(k)});
  achAdd('subclasses', 'nmh_' + k, H ? H.name : 'Secret of the ' + sp.replace(/^Cthulhu's /, ''), 'Complete an unknown, difficult class feat on Nightmare to unlock this achievement.', {hidden:true, wide:1, clsHid:k, on:H ? H.on : [], check:(e, d, c) => !!H && achNm() && ownSpecs().includes(k) && !!H.check(e, d, c)});
  { const d = achDef('nmh_' + k), hint = d.desc; Object.defineProperty(d, 'desc', {enumerable:true, get(){ return CLS_HID_DONE[k] && achGot(d.id) ? `${sp}: ${CLS_HID_DONE[k]} Nightmare only.` : hint; }}); }   // 02.01. Nutzer: nach dem Freischalten steht da, was zu tun war
  META_ACH_IXP[clsAchId(k)] = 50; META_ACH_IXP['nmw_' + k] = 100; META_ACH_IXP['nmh_' + k] = 200;   // 02.01. Nutzer: animiertes Klassen-Profilbild blau, Nightmare lila, versteckt orange (Farbe folgt den XP)
  for(const id of ['nmw_' + k, 'nmh_' + k]) Object.defineProperty(achDef(id), 'reward', {enumerable:true, get(){ const e = clsSkinOf(id), s = e && clsSkinDef(e); return s ? `${s.name}, hero skin` : 'Hero skin'; }});
  Object.defineProperty(ACH_ICONS, clsAchId(k), {enumerable:true, configurable:true, get:() => `<span class="nc-st">${cosmIconSvg('cls_' + k, 54)}</span>`});
  Object.defineProperty(ACH_ICONS, 'nmw_' + k, {enumerable:true, configurable:true, get:() => clsNmIcon(k)}); }
/* Symbol des Nightmare-Siegs: Kopf des Helden auf seiner Farbe, der Rahmen kommt aus ach_ring.js (stehend, je Held einmal gezeichnet) */
const CLS_NMI = {};
function clsNmIcon(k){ const c = (muSpecOf(k) || {}).color || '#8a6ab8';
  if(!CLS_NMI[k]) try { CLS_NMI[k] = HR6.pose(SPEC_ART[k + (k === 'acolyte' ? '_0' : '')] || SPEC_ART[k]); } catch(e){ CLS_NMI[k] = SPEC_ART[k]; }
  return `<span class="nc-nm"><i style="--c:${c}">${svgUid(CLS_NMI[k])}</i></span>`; }
const cosmClsOwn = id => { const I = COSM_ICONS[id]; return !!(I && I.cls) && !!achGot(clsAchId(I.cls)); };
{ const _av = cosmAvail; cosmAvail = function(kind, id){ return kind === 'icon' && COSM_ICONS[id] && COSM_ICONS[id].cls ? cosmClsOwn(id) : _av.apply(this, arguments); }; }
function clsAchRetro(){ try { if(achOff()) return; const s = achLoad(), set = s.sets || {}, all = Object.keys(COSM_CLS), nm = achGot('nm_specs') ? all : set.nm_specs || [], hard = [...nm, ...(set.diff_5specs || [])];
  for(const [pre, L] of [['nmc_', hard], ['nmw_', nm]]) for(const k of new Set(L)) if(COSM_CLS[k] && !achGot(pre + k)) achUnlock(pre + k); } catch(e){ console.warn('cls ach retro', e); } }
/* Rahmen Hellforged / Eternal Throne (cosm_fr_art.js): Belohnung an den vorhandenen Achievements, gilt damit auch fuer fruehere Siege */
for(const k in COSM_FRAMES){ const d = COSM_FRAMES[k].ach && achDef(COSM_FRAMES[k].ach); if(d) d.reward = `${COSM_FRAMES[k].name}, animated profile frame`; }
addEventListener('load', () => setTimeout(clsAchRetro, 160));
{ const st = document.createElement('style'); st.textContent = `
.nc-nm{position:relative;display:block;width:100%;height:100%}.nc-nm>i{position:absolute;left:12%;top:12%;width:76%;height:76%;border-radius:50%;overflow:hidden;background:radial-gradient(circle at 50% 30%,var(--c),#140c1c 82%)}
.nc-nm>i>svg{position:absolute!important;left:-36%;top:-4%;width:172%!important;height:196%!important;filter:none!important}
.nc-st{display:inline-grid;line-height:0}.ach-tile:not(:hover) .nc-st *,.ach-sr:not(:hover) .nc-st *{animation:none!important}
.cz-it.lock:not(:hover) .cz-ico *,.cz-it.lock:not(:hover) .cz-frame *{animation:none!important}`; document.head.appendChild(st); }
