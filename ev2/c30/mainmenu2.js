/* Hauptmenue 2: Continue-Knopf, Spieler-Abzeichen (Kartenruecken + Name), Helden. Bild und Knopfplatten: menurev.js; Geruest: ev2/title.py */
/* Gesichtsausschnitt der Figuren: HRH.face (c30/hero_rev/hook.js) */
function mm2FaceBox(svg, spec){ return HRH.face(spec) || null; }
function mm2Continue(){
  const b = document.getElementById('tiCont'); if(!b || b._mm2) return;
  try { if(!c3SlotList().some(x => x.sv)) return; } catch(e){ return; }
  b._mm2 = true;   // 10.12. (Nutzer): schlichter Continue-Knopf ohne Run-Infos, die Auswahl der Spielstaende oeffnet sich beim Klick
  b.textContent = 'Continue';
}
/* Spieler-Abzeichen: ausgeruesteter Kartenruecken + Name (Input #tiName bleibt dasselbe Element -> alte Speicher-Logik) */
const MM2_PEN = `<svg viewBox="0 0 16 16"><path d="M2.5 13.5 L3.3 10.4 L10.9 2.8 L13.2 5.1 L5.6 12.7Z" fill="#e6c884" stroke="#1a1006" stroke-width="1.2" stroke-linejoin="round"/><path d="M9.6 4.1 L11.9 6.4" stroke="#1a1006" stroke-width="1.1"/><path d="M4.4 10.6 L10.6 4.4" stroke="#fff6d8" stroke-width=".9" opacity=".35"/></svg>`;
function mm2BadgeBack(){
  const w = document.querySelector('#mm2Badge .mm2-back'); if(!w || typeof cardBackEl !== 'function') return;
  const id = typeof cardBackId !== 'undefined' ? cardBackId : ''; if(w.dataset.id === id && w.firstChild) return;
  w.dataset.id = id; w.innerHTML = ''; w.appendChild(cardBackEl(30));
  try { const B = CARD_BACKS[id]; w.dataset.tip = `Card back: ${B && B.name ? B.name : 'Abyss'}. Click to change`; } catch(e){}
}
/* Name im Schild: so gross wie moeglich (hoechstens 16 px, Feld hoechstens 134 px, sonst reicht das Schild bis ans Logo). Die alte Messung verglich scrollWidth mit clientWidth - 3 und schrumpfte dadurch jeden Namen auf 10 px */
function mm2FitName(i){ try { if(!i || !i.isConnected) return; const cs = getComputedStyle(i), c = mm2FitName.c || (mm2FitName.c = document.createElement('canvas').getContext('2d')); c.font = `${i.value ? cs.fontStyle : 'italic'} ${cs.fontWeight} 16px ${cs.fontFamily}`; const w = c.measureText(i.value || i.placeholder || '').width + 2, z = Math.max(9, Math.min(16, 16 * 128 / w)); i.style.fontSize = z.toFixed(1) + 'px'; i.style.setProperty('width', Math.max(60, Math.min(134, Math.ceil(w * z / 16) + 5)) + 'px', 'important'); } catch(e){} }
function mm2Badge(){
  const t = document.getElementById('titleScreen'), lab = t && t.querySelector('label.ti-prof'), nm = document.getElementById('tiName');
  if(!t || !nm) return;
  let bd = document.getElementById('mm2Badge');
  if(!bd){
    bd = document.createElement('div'); bd.id = 'mm2Badge'; bd.className = 'ti-prof mm2-badge';
    bd.innerHTML = `<button class="mm2-back b-no" type="button" aria-label="Card backs"></button><label class="mm2-nm"><small>Player</small><span class="mm2-nrow"></span></label>`;
    (lab || nm).parentNode.insertBefore(bd, lab || nm);
    const row = bd.querySelector('.mm2-nrow'); row.appendChild(nm);
    const pen = document.createElement('i'); pen.className = 'mm2-pen'; pen.innerHTML = MM2_PEN; row.appendChild(pen);
    nm.placeholder = 'Set your name'; nm.setAttribute('data-tip', 'Your name, shown to your friends in co-op');
    if(lab) lab.remove();
    bd.querySelector('.mm2-back').addEventListener('click', ev => { ev.stopPropagation(); try { if(typeof cosmOpen === 'function') cosmOpen(); else cbOpenTab(); } catch(e){ try { achOpen(); } catch(e2){} } });
    const upd = () => bd.classList.toggle('mm2-empty', !nm.value.trim());
    nm.addEventListener('input', () => { upd(); mm2FitName(nm); }); nm.addEventListener('keydown', ev => { if(ev.key === 'Enter') nm.blur(); }); upd();
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(() => mm2FitName(nm));
  }
  mm2BadgeBack(); mm2FitName(nm);
}
function mm2Apply(){
  try { if(!document.getElementById('titleScreen')) return;
    document.getElementById('titleScreen').classList.add('mm2');
    mm2Continue(); mm2Badge();
  } catch(e){ console.warn('mainmenu2', e); }
}
{ const _st = showTitle; showTitle = function(){ const r = _st.apply(this, arguments); mm2Apply(); return r; }; }
{ const _scb = setCardBack; setCardBack = function(){ const r = _scb.apply(this, arguments); try { mm2BadgeBack(); } catch(e){} return r; }; }
addEventListener('load', mm2Apply); mm2Apply();
try { let _q = 0; new MutationObserver(() => { if(_q) return; _q = 1; requestAnimationFrame(() => { _q = 0; const t = document.getElementById('titleScreen');
  if(t && ((document.getElementById('tiCont') && !document.getElementById('tiCont')._mm2) || (document.getElementById('tiName') && !document.getElementById('mm2Badge')) || !t.classList.contains('mm2'))) mm2Apply(); }); })
  .observe(document.getElementById('stage') || document.body, {childList:true, subtree:true}); } catch(e){}

/* Helden im Menue: zufaellig aus allen spielbaren Subklassen, mit Ruhe-Momenten. Mausposition (MM2L) nutzt die Szene in menurev.js */
const MM2_RM = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)'); } catch(e){ return {matches:false}; } })();
const MM2L = {tx:0, ty:0, lastMove:0, fixHeroes:null};
addEventListener('pointermove', ev => { MM2L.tx = (ev.clientX / innerWidth) * 2 - 1; MM2L.ty = (ev.clientY / innerHeight) * 2 - 1; MM2L.cx = ev.clientX; MM2L.cy = ev.clientY; MM2L.lastMove = performance.now(); }, {passive:true});
/* Helden: alle spielbaren Subklassen (ohne gesperrte), moeglichst andere als beim letzten Oeffnen */
function mm2HeroPool(){
  const out = [];
  try { for(const cls in SPECS){ (SPECS[cls] || []).forEach(sp => { if(sp && sp.id && !sp.locked && SPEC_ART[sp.id]) out.push(sp.id); }); } } catch(e){}
  return out;
}
tiHeroes = function(){
  const st = $('#tiStage'); if(!st) return;
  /* 10.12.: die 4 Helden werden nur einmal pro Spielstart ausgelost und bleiben dann gleich */
  let pickd = MM2L.fixHeroes;
  if(!pickd || !pickd.length){ const all = mm2HeroPool(); pickd = [];
    while(pickd.length < 4 && pickd.length < all.length){ const k = all[Math.floor(Math.random() * all.length)]; if(!pickd.includes(k)) pickd.push(k); }
    MM2L.fixHeroes = pickd.slice(); }
  st.innerHTML = ''; const T = [];
  pickd.forEach((k, i) => {
    const p = TI_SPOTS[i]; let art = SPEC_ART[k]; if(typeof art === 'function') art = art();
    const el = document.createElement('div'); el.className = 'ti-hero mm2-hero';
    el.style.cssText = `left:${p.x}px;top:${p.y}px;z-index:${p.z};transform:translate(-50%,-100%) scale(${p.flip ? -p.s : p.s},${p.s})`;
    el.innerHTML = `<div class="sprite">${svgUid(art)}</div><i class="ti-shadow"></i>`;
    st.appendChild(el); T.push({spec:k, el, m2:{}, status:{}});
  });
  tiFit(); window.TI_H = T;
  clearInterval(tiHeroIv); const ist = {};
  tiHeroIv = setInterval(() => {
    const t = $('#titleScreen'); if(!t || !t.classList.contains('show')){ clearInterval(tiHeroIv); tiHeroIv = null; return; }
    if(document.hidden) return; try { IDLE; } catch(e){ return; }
    idleTick(ist, T);
  }, 500);
};
