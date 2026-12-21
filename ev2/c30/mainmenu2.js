/* 09.12.: Hauptmenue 2 – Continue-Knopf mit Run-Infos (Helden-Portraets, Biom, Raum x/40, Schwierigkeit, relative Zeit),
   einheitliche Steintafel-Knoepfe (CSS mainmenu2.css), Spieler-Abzeichen oben rechts (ausgeruesteter Kartenruecken + Name),
   Versionsanzeige bleibt unveraendert. Nur Anzeige: Continue/Name/Ruecken-Funktionen bleiben die alten (c3SlotMenu, #tiName, setCardBack). */
const MM2_ROOMS = 40;                                              // 4 Akte a 10 Raeume (lbscore.js)
const MM2_BIOME_ICON = {
  forest:`<svg viewBox="0 0 24 24"><defs><linearGradient id="mmbF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8f07a"/><stop offset="1" stop-color="#3a8a2a"/></linearGradient></defs>
    <path d="M12 2 L18.5 11 H15.5 L20.5 18 H3.5 L8.5 11 H5.5Z" fill="url(#mmbF)" stroke="#0e1a08" stroke-width="1.6" stroke-linejoin="round"/>
    <rect x="10.4" y="18" width="3.2" height="4" rx=".6" fill="#7a4a22" stroke="#0e1a08" stroke-width="1.3"/>
    <path d="M10.6 5.6 L8.6 9" stroke="#eaffc8" stroke-width="1.2" stroke-linecap="round" opacity=".35"/></svg>`,
  night:`<svg viewBox="0 0 24 24"><defs><linearGradient id="mmbN" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#efe4ff"/><stop offset="1" stop-color="#8a6ad8"/></linearGradient></defs>
    <path d="M15.5 2.8 A9.4 9.4 0 1 0 21.2 17 A7.6 7.6 0 0 1 15.5 2.8Z" fill="url(#mmbN)" stroke="#140a26" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M7.2 8.4 A6.6 6.6 0 0 1 10.4 5.2" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".35"/>
    <path d="M19 6.2 l.7 1.5 1.5.7 -1.5.7 -.7 1.5 -.7-1.5 -1.5-.7 1.5-.7Z" fill="#fff6c8" stroke="#140a26" stroke-width=".6"/></svg>`,
  mountain:`<svg viewBox="0 0 24 24"><defs><linearGradient id="mmbM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8eef8"/><stop offset="1" stop-color="#5a6a8a"/></linearGradient></defs>
    <path d="M1.8 20.5 L9 6.5 L12.6 12.4 L15.4 8.4 L22.2 20.5Z" fill="url(#mmbM)" stroke="#0e121c" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M9 6.5 L6.9 10.6 L8.4 10 L9.6 11.2 L11 9.8Z" fill="#fff" stroke="#0e121c" stroke-width=".9" stroke-linejoin="round"/>
    <path d="M5.6 15.6 L8.2 10.8" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".35"/></svg>`,
  desert:`<svg viewBox="0 0 24 24"><defs><radialGradient id="mmbD" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff2b0"/><stop offset="1" stop-color="#f0a030"/></radialGradient>
    <linearGradient id="mmbD2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd27a"/><stop offset="1" stop-color="#b8701e"/></linearGradient></defs>
    <circle cx="14.5" cy="8.6" r="5.2" fill="url(#mmbD)" stroke="#2a1404" stroke-width="1.5"/>
    <path d="M1.6 20.8 C5 14.6 9.4 13.8 13 17.2 C15.6 15 19.4 15.2 22.4 20.8Z" fill="url(#mmbD2)" stroke="#2a1404" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M12.4 6.6 A3 3 0 0 1 14.6 5.4" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".35"/></svg>`,
  citadel:`<svg viewBox="0 0 24 24"><defs><linearGradient id="mmbC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd890"/><stop offset="1" stop-color="#a8641a"/></linearGradient></defs>
    <path d="M12 1.8 l1.6 2.6 2.9-.9 .4 3 3 .5 -.9 2.9 2.6 1.6 -2.6 1.6 .9 2.9 -3 .5 -.4 3 -2.9-.9 -1.6 2.6 -1.6-2.6 -2.9.9 -.4-3 -3-.5 .9-2.9 -2.6-1.6 2.6-1.6 -.9-2.9 3-.5 .4-3 2.9.9Z" fill="url(#mmbC)" stroke="#2a1404" stroke-width="1.4" stroke-linejoin="round"/>
    <circle cx="12" cy="12" r="3.4" fill="#3a2008" stroke="#2a1404" stroke-width="1"/><path d="M8.6 7.6 A5.4 5.4 0 0 1 12 6.4" fill="none" stroke="#fff6d8" stroke-width="1.1" stroke-linecap="round" opacity=".35"/></svg>`
};
let mm2Uid = 0;
const mm2Svg = svg => { const n = ++mm2Uid; return svg.replace(/id="([^"]+)"/g, `id="$1_m${n}"`).replace(/url\(#([^)]+)\)/g, `url(#$1_m${n})`); };
const mm2Esc = t => String(t == null ? '' : t).replace(/[<>&"]/g, c => ({'<':'&lt;', '>':'&gt;', '&':'&amp;', '"':'&quot;'}[c]));

/* relative Zeit auf Englisch: just now, 5 minutes ago, 2 hours ago, yesterday, 3 days ago, Dec 3 */
function mm2Ago(t){
  if(!t) return '';
  const now = Date.now(), s = Math.max(0, (now - t) / 1000), d0 = new Date(now), d1 = new Date(t);
  const day = x => Math.floor(new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime() / 864e5);
  const dd = day(d0) - day(d1);
  if(s < 60) return 'just now';
  if(s < 3600){ const m = Math.floor(s / 60); return m === 1 ? '1 minute ago' : m + ' minutes ago'; }
  if(dd <= 0 || s < 6 * 3600){ const h = Math.floor(s / 3600); return h === 1 ? '1 hour ago' : h + ' hours ago'; }
  if(dd === 1) return 'yesterday';
  if(dd < 30) return dd + ' days ago';
  return d1.toLocaleDateString('en-US', {month:'short', day:'numeric'});
}
/* Helden-Mini: SPEC_ART auf Kopf und Schultern zugeschnitten (nach dem Einfuegen, braucht Layout) */
function mm2FaceHtml(h){
  try { const svg = (h.spec && SPEC_ART[h.spec]) || SVG[clsOf(h.id)] || ''; return svg ? svgUid(svg) : ''; } catch(e){ return ''; }
}
/* Gesicht-Ausschnitt: pro Spec (x-Verschiebung, y-Start, Kantenlaenge als Anteil der Figurbreite/-hoehe); Kronen/Geweihe werden uebersprungen */
const MM2_FACE = {elemental:{top:.19, w:.62, dx:0}, druid:{top:.13, w:.66, dx:0}};
/* Der Ausschnitt wird in einem unsichtbaren, voll deckenden Container berechnet (unabhaengig von Einblend-Animation/Layout des Titels) */
function mm2FaceBox(svg, spec){
  const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;left:-9999px;top:0;width:200px;height:200px;opacity:1;pointer-events:none';
  const c = svg.cloneNode(true); c.removeAttribute('width'); c.removeAttribute('height'); c.style.cssText = 'display:block;width:200px;height:200px;opacity:1';
  probe.appendChild(c); document.body.appendChild(probe);
  try { const b = (typeof avatarBox === 'function' && avatarBox(c)) || c.getBBox(); if(!b || !b.width) return null;
    const o = MM2_FACE[spec] || {top:.02, w:.8}, side = Math.min(b.width * o.w, b.height * .5) , cx = b.x + b.width / 2 + (o.dx || 0) * b.width, top = b.y + b.height * (o.top || 0) - side * .04;
    return [cx - side / 2, top, side, side]; } catch(e){ return null; } finally { probe.remove(); }
}
function mm2CropFaces(root){
  root.querySelectorAll('.mm2-face svg').forEach(svg => {
    try { const v = mm2FaceBox(svg, svg.closest('.mm2-face').dataset.spec); if(!v) return;
      svg.setAttribute('viewBox', v.join(' ')); svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
      svg.removeAttribute('width'); svg.removeAttribute('height'); svg.setAttribute('overflow', 'hidden'); } catch(e){}
  });
}
function mm2SpecName(h){
  try { if(h.spec && typeof SPECS !== 'undefined'){ for(const k in SPECS){ const L = SPECS[k]; const sp = Array.isArray(L) ? L.find(x => x && x.id === h.spec) : L && L[h.spec]; if(sp && sp.name) return sp.name; } } } catch(e){}
  return h.name || '';
}
function mm2DiffInfo(sv){
  const st = sv.start || (sv.acts && sv.acts[0]) || {};
  const k = typeof DIFFS !== 'undefined' && DIFFS[st.difficulty] ? st.difficulty : 'normal';
  const mods = (k === 'hard' || k === 'nightmare') && Array.isArray(st.diffMods) ? st.diffMods.filter(id => typeof DIFF_MODS === 'undefined' || DIFF_MODS[id]) : [];
  let f = 1; try { f = diffScoreMult(k, mods); } catch(e){ f = (DIFFS[k] && DIFFS[k].f) || 1; }
  const names = mods.map(id => (typeof DIFF_MOD_NAME !== 'undefined' && DIFF_MOD_NAME[id]) || (DIFF_MODS[id] && DIFF_MODS[id].name) || id);
  return {k, name:(DIFFS[k] && DIFFS[k].name) || 'Normal', mods, names, f};
}
/* Inhalt des Continue-Knopfs */
function mm2ContHtml(sv, more){
  const heroes = (sv.heroes || []).slice(0, 4), bi = sv.biome && typeof BIOMES !== 'undefined' && BIOMES[sv.biome], D = mm2DiffInfo(sv);
  const faces = heroes.map(h => `<i class="mm2-face" data-spec="${mm2Esc(h.spec || '')}" data-tip="${mm2Esc(mm2SpecName(h))}">${mm2FaceHtml(h)}</i>`).join('');
  const bIco = bi && MM2_BIOME_ICON[sv.biome] ? `<i class="mm2-bico">${mm2Svg(MM2_BIOME_ICON[sv.biome])}</i>` : '';
  const bCol = bi && bi.color ? ` style="--mm2bc:${bi.color}"` : '';
  const dTip = D.mods.length ? `${D.name} with ${D.mods.length} modifier${D.mods.length > 1 ? 's' : ''}: ${D.names.join(', ')}. Score ×${D.f.toFixed(2)}` : `${D.name}${D.f !== 1 ? `. Score ×${D.f.toFixed(2)}` : ''}`;
  const dIco = typeof diffIcon === 'function' ? `<i class="mm2-dico">${diffIcon(D.k)}</i>` : '';
  const dTxt = `${D.name}${D.mods.length ? `<em>+${D.mods.length}</em>` : ''}${D.f !== 1 ? `<u>×${D.f.toFixed(2)}</u>` : ''}`;
  return `<span class="mm2-ct">Continue</span>
    <span class="mm2-row1"><span class="mm2-party">${faces}</span>${bi ? `<span class="mm2-biome"${bCol}>${bIco}<b>${mm2Esc(bi.name)}</b></span>` : ''}</span>
    <span class="mm2-row2"><span class="mm2-chip mm2-room"><span>Room <b>${Math.max(1, sv.room || 1)}</b>/${MM2_ROOMS}</span></span>
      <span class="mm2-chip mm2-diff mm2-d-${D.k}" data-tip="${mm2Esc(dTip)}">${dIco}${dTxt}</span>
      <span class="mm2-chip mm2-when">${mm2Esc(mm2Ago(sv.at))}</span></span>${more ? `<em class="mm2-more" data-tip="${more} more saved run${more > 1 ? 's' : ''}. Pick one in the slot list">+${more} saved</em>` : ''}`;
}
function mm2Continue(){
  const b = document.getElementById('tiCont'); if(!b || b._mm2) return;
  let used = []; try { used = c3SlotList().filter(x => x.sv); } catch(e){}
  if(!used.length) return;
  const last = used.slice().sort((x, y) => (y.sv.at || 0) - (x.sv.at || 0))[0];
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
/* Name passt immer komplett ins Feld: Schrift verkleinert sich nur so weit wie noetig (16 -> 11px) */
function mm2FitName(nm){
  try { let fs = 16; nm.style.fontSize = fs + 'px';
    while(fs > 10 && nm.scrollWidth > nm.clientWidth - 3){ fs -= .5; nm.style.fontSize = fs + 'px'; } } catch(e){}
}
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

/* ===== 09.12. (2): lebendiges Hauptmenue – Parallaxe (Wolken, Mond, Burg), atmender Titel, Auge folgt der Maus und blinzelt,
   Helden zufaellig aus allen spielbaren Subklassen (ohne Soulbinder/gesperrte), Atmen + Ruhe-Momente, Blick zur Grube bei Hover auf Play/New Run.
   Nur transform/opacity, eine rAF-Schleife (~30 fps), stoppt wenn das Menue nicht sichtbar ist, prefers-reduced-motion = alles ruhig. ===== */
const MM2_RM = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)'); } catch(e){ return {matches:false}; } })();
const MM2L = {mx:0, my:0, tx:0, ty:0, lastMove:0, raf:0, last:0, layers:[], eye:null, prevHeroes:[]};
addEventListener('pointermove', ev => { MM2L.tx = (ev.clientX / innerWidth) * 2 - 1; MM2L.ty = (ev.clientY / innerHeight) * 2 - 1; MM2L.cx = ev.clientX; MM2L.cy = ev.clientY; MM2L.lastMove = performance.now(); }, {passive:true});
function mm2Wrap(nodes){
  nodes = nodes.filter(Boolean); if(!nodes.length) return null;
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'mm2-par');
  nodes[0].parentNode.insertBefore(g, nodes[0]); nodes.forEach(n => g.appendChild(n)); return g;
}
function mm2Layers(){
  const t = document.getElementById('titleScreen'); if(!t) return;
  const bg = t.querySelector('svg.tbg'), fg = t.querySelector('svg.tfg'); MM2L.layers = [];
  if(!bg || bg._mm2) { if(bg && bg._mm2) MM2L.layers = bg._mm2; return; }
  const kids = [...bg.children], fillOf = el => el.getAttribute('fill') || '';
  const L = [];
  const moon = kids.filter(el => /tiGlow|tiMoon/.test(fillOf(el)) || (el.tagName === 'g' && fillOf(el) === '#c8c0a8'));
  const m = mm2Wrap(moon); if(m) L.push({g:m, d:.22, ph:0});
  const clouds = kids.filter(el => el.tagName === 'g' && ['#2a2342', '#1a1530', '#0e0b1a'].includes(fillOf(el)));
  clouds.forEach((c, i) => { const w = mm2Wrap([c]); if(w) L.push({g:w, d:[.32, .5, .7][i] || .5, ph:i * 1.7}); });
  const castle = kids.filter(el => fillOf(el) === '#110d1e' || (el.tagName === 'g' && fillOf(el) === '#1b1530'));
  const c = mm2Wrap(castle); if(c) L.push({g:c, d:.4, ph:2.4, ny:true});
  if(fg) [...fg.children].filter(el => el.tagName === 'g' && ['#2a2044', '#1a1430'].includes(fillOf(el))).forEach((f, i) => { const w = mm2Wrap([f]); if(w) L.push({g:w, d:[.9, 1.1][i] || 1, ph:3 + i}); });
  bg._mm2 = L; MM2L.layers = L;
}
/* Auge: SMIL-Blinzeln/-Blick entfernen, eigene Lider + Pupille */
function mm2Eye(){
  const t = document.getElementById('titleScreen'), ab = t && t.querySelector('.ti-abyss'); MM2L.eye = null; if(!ab) return;
  const iris = [...ab.querySelectorAll('ellipse')].find(e => (e.getAttribute('fill') || '').toLowerCase() === '#ffcf5a' && +e.getAttribute('rx') === 32);
  if(!iris) return;
  const blinkG = iris.parentNode, pupil = [...blinkG.children].find(e => e.tagName === 'g'), outer = blinkG.parentNode;
  if(!pupil || !outer) return;
  if(!blinkG._mm2){
    blinkG._mm2 = true; const NS = 'http://www.w3.org/2000/svg';
    [...blinkG.children, ...pupil.children].forEach(e => { if(e.tagName === 'animateTransform') e.remove(); });
    blinkG.removeAttribute('transform'); pupil.removeAttribute('transform');
    const id = 'mm2EyeClip' + (++mm2Uid);
    const defs = document.createElementNS(NS, 'clipPath'); defs.setAttribute('id', id); defs.innerHTML = '<ellipse rx="32" ry="15"/>'; outer.insertBefore(defs, outer.firstChild);
    blinkG.setAttribute('clip-path', `url(#${id})`);
    const lids = document.createElementNS(NS, 'g'); lids.setAttribute('clip-path', `url(#${id})`);
    lids.innerHTML = `<g class="mm2-lidT"><path d="M-36 -40 H36 V-15 Q0 -9 -36 -15Z" fill="#2a1238"/><path d="M-34 -15.4 Q0 -9.4 34 -15.4" fill="none" stroke="#0e0414" stroke-width="2.4"/></g>
      <g class="mm2-lidB"><path d="M-36 40 H36 V15 Q0 11 -36 15Z" fill="#22102e"/><path d="M-34 15.2 Q0 11.2 34 15.2" fill="none" stroke="#0e0414" stroke-width="2"/></g>`;
    blinkG.parentNode.insertBefore(lids, blinkG.nextSibling);
  }
  MM2L.eye = {iris, pupil, lidT:outer.querySelector('.mm2-lidT'), lidB:outer.querySelector('.mm2-lidB'), px:0, py:0, gx:0, gy:0, nextGlance:0, blinkAt:performance.now() + 1500 + Math.random() * 3000, blink:-1, dbl:false};
}
function mm2EyeStep(now){
  const E = MM2L.eye; if(!E || !E.iris.isConnected) return;
  let tx, ty;
  if(now - MM2L.lastMove < 4000 && MM2L.cx != null){
    const r = E.iris.getBoundingClientRect(), ex = r.left + r.width / 2, ey = r.top + r.height / 2;
    tx = 15 * Math.tanh((MM2L.cx - ex) / 360); ty = 3.2 * Math.tanh((MM2L.cy - ey) / 260);
  } else {                                                          // ohne Maus: ruhiges Umherschauen
    if(now > E.nextGlance){ E.gx = (Math.random() * 2 - 1) * 13; E.gy = (Math.random() * 2 - 1) * 2; E.nextGlance = now + 1800 + Math.random() * 2600; }
    tx = E.gx; ty = E.gy;
  }
  E.px += (tx - E.px) * .14; E.py += (ty - E.py) * .14;
  E.pupil.setAttribute('transform', `translate(${E.px.toFixed(2)} ${E.py.toFixed(2)})`);
  /* Lidschlag: 85 ms zu, 45 ms halten, 140 ms auf */
  if(E.blink < 0 && now >= E.blinkAt){ E.blink = now; }
  let c = 0;
  if(E.blink >= 0){ const k = now - E.blink;
    if(k < 85) c = k / 85; else if(k < 130) c = 1; else if(k < 270) c = 1 - (k - 130) / 140; else { c = 0; E.blink = -1;
      if(!E.dbl && Math.random() < .22){ E.dbl = true; E.blinkAt = now + 160; } else { E.dbl = false; E.blinkAt = now + 2600 + Math.random() * 5200; } } }
  const ease = c * c * (3 - 2 * c);
  E.lidT.setAttribute('transform', `translate(0 ${(ease * 16.5).toFixed(2)})`); E.lidB.setAttribute('transform', `translate(0 ${(-ease * 13.5).toFixed(2)})`);
}
function mm2Loop(now){
  MM2L.raf = 0; const t = document.getElementById('titleScreen');
  if(!t || !t.classList.contains('show') || document.hidden || MM2_RM.matches) return;
  MM2L.raf = requestAnimationFrame(mm2Loop);
  if(now - MM2L.last < 32) return; MM2L.last = now;
  MM2L.mx += (MM2L.tx - MM2L.mx) * .06; MM2L.my += (MM2L.ty - MM2L.my) * .06;
  const s = now / 1000;
  for(const l of MM2L.layers){ if(!l.g.isConnected) continue;
    const x = -MM2L.mx * l.d * 12 + Math.sin(s * .45 + l.ph) * l.d * 2.4, y = l.ny ? 0 : -MM2L.my * l.d * 5 + Math.sin(s * .31 + l.ph) * l.d * 1.2;
    l.g.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`); }
  mm2EyeStep(now);
}
function mm2Live(){
  if(MM2_RM.matches) return;
  try { mm2Layers(); mm2Eye(); } catch(e){ console.warn('mm2 live', e); }
  if(!MM2L.raf) MM2L.raf = requestAnimationFrame(mm2Loop);
}
document.addEventListener('visibilitychange', () => { if(!document.hidden) mm2Live(); });
/* Helden: alle spielbaren Subklassen (ohne Soulbinder und gesperrte), moeglichst andere als beim letzten Oeffnen */
function mm2HeroPool(){
  const out = [];
  try { for(const cls in SPECS){ if(cls === 'soulbinder') continue; (SPECS[cls] || []).forEach(sp => { if(sp && sp.id && !sp.locked && SPEC_ART[sp.id]) out.push(sp.id); }); } } catch(e){}
  return out;
}
tiHeroes = function(){
  const st = $('#tiStage'); if(!st) return;
  /* 10.12.: die 4 Helden werden nur einmal pro Spielstart ausgelost und bleiben dann gleich */
  let pickd = MM2L.fixHeroes;
  if(!pickd || !pickd.length){ const all = mm2HeroPool(); pickd = [];
    while(pickd.length < 4 && pickd.length < all.length){ const k = all[Math.floor(Math.random() * all.length)]; if(!pickd.includes(k)) pickd.push(k); }
    MM2L.fixHeroes = pickd.slice(); }
  MM2L.prevHeroes = pickd.slice();
  st.innerHTML = ''; const T = [];
  pickd.forEach((k, i) => {
    const p = TI_SPOTS[i]; let art = SPEC_ART[k]; if(typeof art === 'function') art = art();
    const el = document.createElement('div'); el.className = 'ti-hero mm2-hero';
    el.style.cssText = `left:${p.x}px;top:${p.y}px;z-index:${p.z};transform:translate(-50%,-100%) scale(${p.flip ? -p.s : p.s},${p.s})`;
    el.style.setProperty('--mm2d', (-(i * 1.37) % 4).toFixed(2) + 's');
    el.innerHTML = `<div class="mm2-lean"><div class="sprite">${svgUid(art)}</div></div><i class="ti-shadow"></i>`;
    st.appendChild(el); T.push({spec:k, el, m2:{}, status:{}});
  });
  tiFit(); window.TI_H = T; tiMonPlan(true);
  clearInterval(tiHeroIv); const ist = {};
  tiHeroIv = setInterval(() => {
    const t = $('#titleScreen'); if(!t || !t.classList.contains('show')){ clearInterval(tiHeroIv); tiHeroIv = null; return; }
    if(document.hidden) return; try { IDLE; } catch(e){ return; }
    idleTick(ist, T);
  }, 500);
};
function mm2Look(){
  const t = document.getElementById('titleScreen'); if(!t || t._mm2look) return; t._mm2look = true;
  const on = ev => { const b = ev.target.closest && ev.target.closest('#tiPlay, #tiCont'); if(b) t.classList.add('mm2-look'); };
  const off = ev => { const b = ev.target.closest && ev.target.closest('#tiPlay, #tiCont'); if(b && !(ev.relatedTarget && b.contains(ev.relatedTarget))) t.classList.remove('mm2-look'); };
  t.addEventListener('pointerover', on); t.addEventListener('pointerout', off);
  t.addEventListener('click', () => t.classList.remove('mm2-look'), true);
}
{ const _ap = mm2Apply; mm2Apply = function(){ _ap.apply(this, arguments); mm2Live(); }; }   // 10.12.: kein Neigen zur Grube mehr beim Hover (mm2Look ausgehaengt)
mm2Live();
