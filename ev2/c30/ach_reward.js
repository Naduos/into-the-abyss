/* ===== Belohnungskasten in der Detailansicht eines Erfolgs (01.01.2027) =====
   Rechts neben dem Text, dort wo die Zeile endet: zeigt, was der Erfolg freischaltet, in Bewegung und in voller Farbe (auch gesperrt), darunter Name, Art und Ausruesten.
   Liest alles aus den vorhandenen Tabellen: SKIN_LIST (unlock.ach), COSM_CLS, COSM_FRAMES (ach), CARD_BACK_UNLOCK (ach), CBU_RW_ICON. Neue Belohnungen dort eintragen genuegt. */
const ARW_KIND = {skin:'Hero skin', icon:'Animated profile icon', frame:'Animated profile frame', back:'Card back', other:'Main menu'};
function achRwList(d){
  const L = [], k = (/^nmc_(.+)/.exec(d.id) || [])[1];
  for(const e of SKIN_LIST) if(e.unlock && e.unlock.ach === d.id){ const s = clsSkinDef(e); if(s) L.push({kind:'skin', id:s.id, spec:e.key.replace(/_s\d+$/, ''), name:s.name}); }
  if(!L.length && /^nm[wh]_/.test(d.id)) L.push({kind:'skin', spec:achClsOf(d), name:'To be revealed', soon:1});
  if(k && COSM_CLS[k]) L.push({kind:'icon', id:'cls_' + k, name:COSM_CLS[k].name});
  for(const f in COSM_FRAMES) if(COSM_FRAMES[f].ach === d.id) L.push({kind:'frame', id:f, name:COSM_FRAMES[f].name});
  for(const b of cbBackOf(d.id)) L.push({kind:'back', id:b, name:CARD_BACKS[b].name});
  if(!L.length && CBU_RW_ICON[d.id]) L.push({kind:'other', name:d.reward});
  return L;
}
const ARW_LOCK = '<svg class="arw-lk" viewBox="0 0 20 22" width="13" height="14" aria-hidden="true"><path d="M5.4 10V7A4.6 4.6 0 0 1 14.6 7V10" fill="none" stroke="#16101f" stroke-width="4.6"/><path d="M5.4 10V7A4.6 4.6 0 0 1 14.6 7V10" fill="none" stroke="#b9aecb" stroke-width="2"/><rect x="2.6" y="9.4" width="14.8" height="10.6" rx="2.4" fill="#8f80a8" stroke="#16101f" stroke-width="1.6"/><circle cx="10" cy="13.8" r="1.5" fill="#16101f"/><path d="M10 14V16.6" stroke="#16101f" stroke-width="1.5" stroke-linecap="round"/></svg>';
const ARW_EDGE = ['l', 'r', 'l b', 'r b'].map(c => `<svg class="arw-e ${c}" viewBox="0 0 22 22" width="22" height="22" aria-hidden="true"><path d="M2 21V8Q2 2 8 2H21" fill="none" stroke="#16101f" stroke-width="4.4" stroke-linecap="round"/><path d="M2 21V8Q2 2 8 2H21" fill="none" stroke="#d8a648" stroke-width="2" stroke-linecap="round"/><path d="M7.4 3.2L11 7L7.4 10.8L3.8 7Z" fill="#e8bc5e" stroke="#16101f" stroke-width="1.3" stroke-linejoin="round"/></svg>`).join('');
const arwOwn = r => !r.soon && (r.kind === 'skin' ? skinOwned(skinDef(r.spec, r.id)) : r.kind === 'back' ? cbOwned(r.id) : r.kind !== 'other' && cosmAvail(r.kind, r.id));
const arwOn = r => r.kind === 'skin' ? skinSel(r.spec) === r.id : r.kind === 'back' ? cardBackId === r.id : cosmLook()[r.kind] === r.id;
function arwPic(r, d){
  if(r.soon) return `<span class="arw-fig soon">${HR6.pose(skinSvg(r.spec, ''))}</span><em class="arw-q">?</em>`;
  if(r.kind === 'skin') return `<span class="arw-fig" data-sp="${r.spec}" data-sk="${r.id}"></span>`;   // Figur samt Formen: skinShow nach dem Einfuegen
  if(r.kind === 'icon') return cosmIconSvg(r.id, 112);
  if(r.kind === 'frame') return cosmIconInFrame(cosmLook().icon, r.id, 0, 132);
  if(r.kind === 'back'){ const w = document.createElement('div'); w.appendChild(cardBackEl(88, {id:r.id})); return w.innerHTML; }
  return CBU_RW_ICON[d.id] || '';
}
function achRwBox(d, sec){
  if(!achRwShown(d, sec)) return ''; const L = achRwList(d); if(!L.length) return `<div class="ach-rw big">Reward: ${achEsc(d.reward)}</div>`; const got = achGot(d.id);
  return `<div class="arw">${L.map((r, i) => { const own = arwOwn(r), on = own && arwOn(r), sp = r.spec && muSpecOf(r.spec), col = sp && sp.color || (r.kind === 'back' ? CARD_BACKS[r.id].glow : '#c89a46');
    return `<section class="arw-b ${r.kind}${got ? ' got' : ''}" style="--c:${col}"><h4>${got || r.soon ? '' : ARW_LOCK}Reward</h4><div class="arw-s"><div class="arw-in"><i class="arw-fl"></i>${arwPic(r, d)}</div>${ARW_EDGE}</div><b>${achEsc(r.name)}</b><small>${ARW_KIND[r.kind]}${r.kind === 'skin' && sp ? ', ' + achEsc(sp.name) : ''}</small>${own ? `<button type="button" class="cbu-eqb sm b-no${on ? ' on' : ''}" data-i="${i}"${on ? ' disabled' : ''}>${on ? 'Equipped' : 'Equip'}</button>` : ''}</section>`; }).join('')}</div>`;
}
{ const _r = achRender; achRender = function(){ const r = _r.apply(this, arguments); document.querySelectorAll('#achWin .arw-fig[data-sp]:not(.sk-show)').forEach(e => skinShow(e, e.dataset.sp, e.dataset.sk)); return r; }; }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#achWin .arw-b .cbu-eqb'); if(!b || b.disabled) return; const d = achDef(ACHW.detail), r = d && achRwList(d)[+b.dataset.i]; if(!r) return;
  if(r.kind === 'skin' ? skinSet(r.spec, r.id) : r.kind === 'back' ? cbEquip(r.id) : cosmSet(r.kind, r.id)){ try { achSnd('open'); } catch(x){} achRender(); } });
{ const st = document.createElement('style'); st.textContent = `
.arw{flex:none;display:flex;gap:12px;margin:-4px -6px -4px 0}
.arw-b{width:204px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;text-align:center}
.arw-b h4{margin:0 0 7px;font:700 11.5px Cinzel,serif;letter-spacing:2px;text-transform:uppercase;color:#d8b468}
.arw-s{position:relative;width:100%;height:200px;display:flex;align-items:center;justify-content:center;border-radius:9px;border:2px solid #5c4526;background:radial-gradient(ellipse 62% 56% at 50% 46%,color-mix(in srgb,var(--c) 34%,transparent),transparent 78%),linear-gradient(#191223,#0e0915);box-shadow:inset 0 0 0 2px #0a0610,inset 0 8px 22px rgba(0,0,0,.5),0 2px 0 #0a0614}
.arw-b.got .arw-s{border-color:#a87a30}
.arw-in{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;overflow:hidden;border-radius:7px}   /* Figurengroesse: groesster Ausschlag aller Skins und Formen passt mit Abstand hinein (gemessen 02.01.2027), Verwandlungseffekte enden am Rahmen */
.arw-e{position:absolute;left:-5px;top:-5px;z-index:3}.arw-e.r{left:auto;right:-5px;transform:scaleX(-1)}.arw-e.b{top:auto;bottom:-5px;transform:scaleY(-1)}.arw-e.r.b{transform:scale(-1)}
.arw-lk{margin-right:7px;vertical-align:-3px}
.arw-fl{display:none;position:absolute;left:20%;right:20%;bottom:13px;height:15px;border-radius:50%;background:rgba(0,0,0,.5)}.arw-b.skin .arw-fl{display:block}
.arw-fig{position:relative;z-index:1;align-self:flex-end;display:grid;justify-items:center;height:150px;margin-bottom:16px}.arw-fig>svg{display:block;height:150px;width:auto}
.arw-fig.soon>svg{filter:brightness(0) opacity(.62)}.arw-q{position:absolute;z-index:2;left:0;right:0;top:66px;font:800 46px/1 Cinzel,serif;font-style:normal;color:#e6c27a;text-shadow:0 2px 0 #0a0614,0 0 12px rgba(0,0,0,.8)}
.arw-b.other .arw-s svg.cbu-rwi{width:104px;height:104px}
.arw-b>b{margin-top:10px;font:700 15px/1.2 Cinzel,serif;letter-spacing:.3px;color:#f0dcae;text-wrap:balance}
.arw-b>small{margin-top:3px;font:12px/1.3 Georgia,serif;color:#a99bbd;text-wrap:balance}
.arw-b>.cbu-eqb.sm{margin:8px 0 0;padding:4px 16px;font-size:11.5px}
`; document.head.appendChild(st); }
