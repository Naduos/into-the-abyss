/* === Chainweaver Anzeige (15.12.), Plan kern.md Abschnitt 12 ===
   Kanten-Plaketten auf Handkarten (max. 2, Farbe je Kante, Gold fuer Perfect), Resonating-Glanz + "+x%", Partner-Vorschau beim Draufzeigen,
   Soul-Mend-Leiste neben der Hand (Kartenoptik, Heldenauswahl per Klick, Rechtsklick/Esc bricht ab), Soul-Network-Panel (links oben),
   Auswahlmenue fuer Pluck/Tighten/Needle/Perfect Union (Abbrechen kostet nichts), Animationen nur transform/opacity, dezenter Klang 'chain'.
   Alles Rein-Anzeige: der Spielzustand liegt in S.sb (chain_core.js), Soul Mend laeuft als Aktion {t:'cwmend'} ueber die Warteschlange. */
{
const sbOn = () => !!(S && S.sb);   // lokal: chain_core.js haelt sein sbOn nur im eigenen Block (window.sbOn), Fehler 'sbOn is not defined' vermeiden
const COL = ['#5ff0e0', '#ff8ad8', '#8ac0ff', '#9aff8a', '#ffa05a', '#c8a0ff'];
const eCol = e => e.src === 'manual' ? '#ffd24a' : COL[(parseInt(String(e.id).slice(1), 10) - 1 + COL.length) % COL.length];
const sfx = (n, o) => { try { if(!PREVIEW && !window.__SIM) AUDIO.sfx(n, o); } catch(e){} };
const findCard = id => { for(const h of heroList()) for(const p of ['hand', 'draw', 'discard']){ const c = (h[p] || []).find(x => x.id === id); if(c) return {h, c, p}; } return null; };
const cardEl = id => document.querySelector(`#hand .card[data-cwid="${id}"]`);
const pop = (el, cls) => { if(el) try { retrigger(el, cls); } catch(e){} };
/* ---------- CSS ---------- */
{ const st = document.createElement('style'); st.textContent = `
.cwbs{position:absolute;left:5px;top:50px;display:flex;flex-direction:column;gap:3px;z-index:4;pointer-events:auto}
.cwb{width:22px;height:22px;border-radius:50%;border:2px solid var(--c);background:#10242a;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 3px #000;opacity:.9}
.cwb svg{width:15px;height:15px}
.cwb.open{opacity:.65;border-style:dashed}
.cwb.primed{opacity:1;box-shadow:0 0 6px var(--c),0 1px 3px #000}
.cwb.perf{background:#2a2008}
.cwb.burst::after{content:'';position:absolute;right:-3px;top:-3px;width:0;height:0;border-left:4px solid transparent;border-right:4px solid transparent;border-bottom:8px solid #ff6a7a;filter:drop-shadow(0 0 1px #000)}
.cwb i{font:800 9px Inter,sans-serif;color:#fff;font-style:normal;position:absolute;right:-6px;bottom:-5px;background:var(--c);color:#10242a;border-radius:6px;padding:0 3px}
.cwglow{position:absolute;inset:-4px;border-radius:15px;border:3px solid #5ff0e0;pointer-events:none;z-index:3;animation:cwpulse 1.4s ease-in-out infinite}
@keyframes cwpulse{0%,100%{opacity:.35}50%{opacity:1}}
.card:has(>.cwglow){isolation:isolate}.card:has(>.cwglow)>.cost{z-index:6}
.cwpct{position:absolute;right:6px;top:52px;z-index:5;font:800 11px Inter,sans-serif;color:#10242a;background:#5ff0e0;border-radius:8px;padding:1px 6px;box-shadow:0 1px 3px #000;pointer-events:none}
.card.cwbrk{animation:cwbrk .5s ease-out}
@keyframes cwbrk{0%{opacity:.4}100%{opacity:1}}
.card.cwprime{animation:cwprime .6s ease-out}
@keyframes cwprime{0%{transform:translateY(var(--y)) rotate(var(--r)) scale(1.0)}40%{transform:translateY(calc(var(--y) - 14px)) rotate(var(--r)) scale(1.06)}100%{transform:translateY(var(--y)) rotate(var(--r)) scale(1)}}
#cwGhost{position:absolute;z-index:40;pointer-events:none;display:none;flex-direction:column;align-items:center;gap:4px}
#cwGhost .cwg-in{width:84px;height:128px;position:relative;opacity:.96}
#cwGhost .cwg-in .card{transform:scale(.6);transform-origin:0 0;margin:0!important;position:absolute;left:0;top:0;pointer-events:none}
#cwGhost .cwg-t{font:700 11px Inter,sans-serif;color:#d8fffa;background:#0c1c20ee;border:1px solid #5ff0e0;border-radius:8px;padding:2px 8px;white-space:nowrap}
#cwMend{position:absolute;left:934px;bottom:-72px;width:152px;height:230px;z-index:12;display:none;pointer-events:none}
#cwMend.on{display:block}
#cwMend .card.cwm{position:absolute;margin:0;--rc:#5ad07a;border-color:#5ad07a;background:linear-gradient(160deg,#2c3a36,#121a18);pointer-events:none}
#cwMend .card.cwm.top{pointer-events:auto}
#cwMend .card.cwm:not(.top){filter:brightness(.7)}
#cwMend .card.cwm:not(.top)>*{visibility:hidden}
#cwMend .card.cwm .cart{--cartbg:radial-gradient(circle,#2f6a48,#0f1e16);background:var(--cartbg)}
#cwMend .card.cwm.top:hover{transform:translateY(-104px) scale(1.08);z-index:5}
#cwMend .card.cwm.sel{transform:translateY(-118px) scale(1.1);z-index:6;box-shadow:0 0 0 3px #ffd35a,0 0 26px #ffcf4a}
#cwMend .cwx{position:absolute;right:-9px;top:-11px;z-index:8;font:800 13px Inter,sans-serif;color:#fff;text-shadow:0 1px 2px #000;background:#2a6a44;border-radius:10px;padding:1px 7px;border:2px solid #5ad07a;box-shadow:0 2px 4px rgba(0,0,0,.6)}
#cwMend .card.cwm.pop{animation:cwpop .5s ease-out}
@keyframes cwpop{0%{opacity:.2}100%{opacity:1}}
.cwTargeting .unit.player{cursor:crosshair}
#cwMend .card.cwm.top{touch-action:none}
.cwTargeting .unit.player .sprite{filter:drop-shadow(0 0 5px rgba(90,255,138,.7))}
.cwTargeting .unit.player:hover .sprite{filter:drop-shadow(0 0 16px #5aff8a) brightness(1.15)}
#cwNet{position:absolute;left:12px;top:62px;width:196px;z-index:11;font:600 11px Inter,sans-serif;color:#dffcf8;background:#0c1c20d8;border:1px solid #5ff0e0aa;border-radius:10px;padding:5px 8px;display:none;cursor:pointer}
#cwNet.on{display:block}
#cwNet h4{margin:0 0 3px;font:700 11px Cinzel,serif;letter-spacing:1px;color:#5ff0e0;display:flex;justify-content:space-between}
#cwNet .r{display:flex;align-items:center;gap:5px;padding:1px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#cwNet .r i{width:9px;height:9px;border-radius:50%;flex:none;border:2px solid var(--c)}
#cwNet .r.primed i{background:var(--c)} #cwNet .r.done{opacity:.55;text-decoration:line-through} #cwNet .r.broken{opacity:.45}
#cwNet .f{opacity:.8;margin-top:2px}
#cwPick{position:absolute;inset:0;z-index:60;background:rgba(6,10,14,.82);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px}
#cwPick h3{margin:0;font:700 18px Cinzel,serif;color:#5ff0e0;letter-spacing:1px}
#cwPick .cwp-s{font:600 12px Inter,sans-serif;color:#cfe}
#cwPick .cwp-cols{display:flex;gap:10px;align-items:flex-start;max-width:1240px}
#cwPick .cwp-col{width:296px;min-height:120px;background:#0e1c22;border:1px solid #2a4a50;border-radius:10px;padding:6px}
#cwPick .cwp-col h5{margin:0 0 5px;font:700 12px Cinzel,serif;color:#d8fffa}
#cwPick .cwp-g{display:flex;flex-wrap:wrap;gap:4px}
#cwPick .cwp-c{width:72px;height:111px;position:relative;cursor:pointer}
#cwPick .cwp-c .card{transform:scale(.515);transform-origin:0 0;margin:0!important;position:absolute;left:0;top:0;pointer-events:none}
#cwPick .cwp-c.off{opacity:.3;cursor:not-allowed}
#cwPick .cwp-c.sel::after{content:attr(data-n);position:absolute;inset:0;border:3px solid #ffd35a;border-radius:8px;box-shadow:0 0 12px #ffcf4a;color:#fff;font:800 22px Inter,sans-serif;display:flex;align-items:center;justify-content:center;text-shadow:0 1px 4px #000;z-index:4}
#cwPick .cwp-b{display:flex;gap:10px;margin-top:6px}`;
  document.head.appendChild(st); }
const stage = () => document.querySelector('#stage');
const mk = (id, cls) => { let e = document.getElementById(id); if(!e){ e = document.createElement('div'); e.id = id; if(cls) e.className = cls; const s = stage(); if(s) s.appendChild(e); } return e; };
/* ---------- Plaketten und Resonating auf Handkarten ---------- */
const partnerOf = (e, id) => findCard(e.a === id ? e.b : e.a);
const heroName = u => u ? u.name : 'a hero';
const edgeTip = (e, id) => {
  const p = partnerOf(e, id), pn = p ? `${heroName(p.h)}'s ${cardName(p.c)}${p.p === 'hand' ? '' : ' (not in hand)'}` : 'a card';
  const pct = sbEdgePct(e), perf = e.src === 'manual' ? 'Perfect ' : '';
  const bt = e.burst > 0 ? ` When it completes: ${e.burst} damage to the front enemy.` : '';
  if(e.state === 'open') return `${perf}Soulbind with ${pn}. Play either card to make the other one Resonate (+${pct}%).${bt}`;
  if(e.res.includes(id)) return `${perf}Soulbind with ${pn}. This card is Resonating: +${pct}% damage, Block, healing, buffs and debuffs. Playing it completes the Soulbind.${bt}`;
  return `${perf}Soulbind with ${pn}. That card is Resonating. Playing it completes the Soulbind.${bt}`;
};
{ const _mc = makeCard; makeCard = function(c){
    const el = _mc.apply(this, arguments);
    try {
      if(PREVIEW || !c || c.id == null || !sbOn() || !cwHandOf(c.id)) return el;
      el.dataset.cwid = c.id;
      const E = cwEdgesFor(c.id).slice(0, 2);
      if(E.length){
        const box = document.createElement('div'); box.className = 'cwbs';
        E.forEach((e, i) => { const b = document.createElement('div'); b.className = 'cwb ' + e.state + (e.src === 'manual' ? ' perf' : '') + (e.burst > 0 ? ' burst' : ''); b.style.setProperty('--c', eCol(e)); b.setAttribute('data-tip', edgeTip(e, c.id));
          b.innerHTML = (e.src === 'manual' ? SVG.cwKw_PerfectSoulbind : SVG.cwKw_Soulbind) + (e.state === 'primed' && e.res.includes(c.id) ? '' : ''); box.appendChild(b); });
        el.appendChild(box); }
      const r = sbResonanceRaw(c.id);
      if(r > 0){ const g = document.createElement('div'); g.className = 'cwglow'; el.appendChild(g);
        const chip = document.createElement('div'); chip.className = 'cwpct'; chip.textContent = '+' + Math.min(r, 999) + '%'; chip.setAttribute('data-tip', 'Resonating: this card deals more damage, grants more Block and healing and applies more buffs and debuffs on its next play.'); el.appendChild(chip); }
    } catch(e){ console.error('cwui makeCard', e); }
    return el; }; }
/* ---------- Partner-Vorschau beim Draufzeigen ---------- */
{ let cur = null;
  const hide = () => { const g = document.getElementById('cwGhost'); if(g) g.style.display = 'none'; cur = null; };
  document.addEventListener('mouseover', ev => {
    try {
      const el = ev.target.closest && ev.target.closest('#hand .card[data-cwid]'); if(!el){ if(cur) hide(); return; }
      const id = +el.dataset.cwid; if(cur === id) return; cur = id;
      const E = cwEdgesFor(id); if(!E.length){ hide(); return; }
      const g = mk('cwGhost'), st = stage();
      g.innerHTML = '';
      E.slice(0, 2).forEach(e => { const p = partnerOf(e, id); if(!p) return; const w = document.createElement('div'); w.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:3px';
        const inn = document.createElement('div'); inn.className = 'cwg-in'; inn.style.outline = `2px solid ${eCol(e)}`; inn.style.borderRadius = '8px'; inn.appendChild(makeCardGhost(p.c)); w.appendChild(inn);
        const t = document.createElement('div'); t.className = 'cwg-t'; t.textContent = `${heroName(p.h)}'s ${cardName(p.c)}${p.p === 'hand' ? '' : ' (not in hand)'}${e.state === 'primed' && e.res.includes(p.c.id) ? ' - Resonating' : ''}`; w.appendChild(t); g.appendChild(w); });
      g.style.display = 'flex'; g.style.flexDirection = 'row'; g.style.gap = '8px';
      /* 15.12.: Platz erst nach dem Anheben endgueltig - die Karte hebt sich per Transition; bis die Lage 6 Bilder lang ruht (max. ~1 s) jedes Bild neu setzen, Unterkante 8 px ueber der Oberkante der Karte */
      const place = () => { const c = document.querySelector(`#hand .card[data-cwid="${id}"]`) || el; if(!c.isConnected) return null; const r = c.getBoundingClientRect(), sr = st.getBoundingClientRect(), k = stageScale();
        const gx = Math.max(6, Math.min(1280 - g.offsetWidth - 6, (r.left - sr.left) / k + (r.width / k) / 2 - g.offsetWidth / 2)), gy = Math.max(4, (r.top - sr.top) / k - g.offsetHeight - 8);
        g.style.left = gx + 'px'; g.style.top = gy + 'px'; return Math.round(gx) + ',' + Math.round(gy); };
      let last = place(), still = 0, n = 0;
      const follow = () => { if(cur !== id || g.style.display === 'none' || ++n > 60) return; const q = place(); still = q === last ? still + 1 : 0; last = q; if(still < 6) requestAnimationFrame(follow); };
      requestAnimationFrame(follow);
    } catch(e){ console.error('cwghost', e); } });
  document.addEventListener('mouseout', ev => { if(ev.target.closest && ev.target.closest('#hand .card')) hide(); });
  window.cwGhostHide = hide; }
function makeCardGhost(c){ const keep = c.id; const el = makeCard({...c, id:null}); return el; }
/* ---------- Soul Mend: Leiste neben der Hand ---------- */
let mendSel = null;
const myWeaver = () => { const L = heroList().filter(x => !x.dead && x.spec === 'chainweaver' && (typeof mine !== 'function' || mine(x.id))); const a = (typeof activeHero === 'function') ? activeHero() : null;
  return (a && L.includes(a) ? a : null) || L.find(x => cwEssence(x) > 0) || L[0] || null; };
function mendCancel(){ mendSel = null; const s = document.querySelector('#arena'); if(s) s.classList.remove('cwTargeting'); const m = document.getElementById('cwMend'); if(m) m.querySelectorAll('.sel').forEach(x => x.classList.remove('sel')); }
/* Hover-Erklaerung wie die Begriffs-Kaesten der Handkarten (#kwPanel), links neben der angehobenen Karte */
function mendKw(d, blk, n){
  try { hideKeywords(); const st = stage(), sr = st.getBoundingClientRect(), k = stageScale(), r = d.getBoundingClientRect();
    const L = [[SVG.cwKw_SoulMend || '', 'Soul Mend', `A free action, not a card. Click it then choose a hero, or drag it onto a hero. Right-click or Esc cancels. ${n} left this round.`]];
    if(blk) L.push([SVG.cwGuardIcon || '', 'Guardian Network', `Each Soul Mend also grants ${blk} Block.`]);
    const box = document.createElement('div'); box.id = 'kwPanel';
    box.innerHTML = L.map(([i, a, b]) => `<div class="kw"><span class="kwi">${i}</span><div><b>${a}</b><span>${b}</span></div></div>`).join('');
    st.appendChild(box); const mb = document.getElementById('cwMend'); if(mb) mb._kw = true; kwFor = d;   /* kwFor: sonst raeumt der Begriffs-Waechter (250-ms-Takt) den Kasten sofort weg */
    box.style.left = Math.max(4, (r.left - sr.left) / k - 270) + 'px'; box.style.top = Math.max(50, Math.min(720 - box.offsetHeight - 4, (r.top - sr.top) / k - 110)) + 'px';
  } catch(e){} }
function mendRender(){
  if(PREVIEW) return; const box = mk('cwMend');
  const w = sbOn() && S.phase === 'hero' ? myWeaver() : null, n = w ? cwEssence(w) : 0;
  if(!w || n <= 0){ if(box._kw){ box._kw = false; try { hideKeywords(); } catch(e){} } const was = box.classList.contains('on'); box.classList.remove('on'); box.innerHTML = ''; box._sig = null; mendCancel(); if(was) handFit(); return; }
  const heal = cwMendHeal(w), blk = cwMendBlock(w), shown = Math.min(3, n);
  if(box._sig === `${w.id}|${n}|${heal}|${blk}`){ box.classList.add('on'); return; } box._sig = `${w.id}|${n}|${heal}|${blk}`;
  const was = box.classList.contains('on'); box.classList.add('on'); if(box._kw){ box._kw = false; try { hideKeywords(); } catch(e){} } box.innerHTML = ''; if(!was) handFit();
  /* normales Kartenformat (wie makeCard: Kostenkugel, Name, Bild, Typzeile, Text, Zielzeile), nur gruener Rand; Stapel nach hinten versetzt, Zaehler auf der obersten Karte */
  for(let i = 0; i < shown; i++){ const top = i === shown - 1, d = document.createElement('div'), o = shown - 1 - i;
    d.className = 'card cwm' + (top ? ' top' : '') + (top && box._pop ? ' pop' : ''); d.style.left = (12 - o * 6) + 'px'; d.style.bottom = (o * 7) + 'px'; d.style.zIndex = i;
    d.innerHTML = `<div class="cost">0</div><div class="cname">Soul Mend</div><div class="cart"><div class="cart-base"><svg width="54" height="54" viewBox="0 0 54 54">${CW_ART.mend}</svg></div></div><div class="ctype">Free Action</div><div class="cdesc">Heal <b>${heal}</b> HP.${blk ? `<br>Grant <b>${blk}</b> Block.` : ''}<span class="tgt">Any hero</span></div>`;
    if(top){ if(n > 1) d.insertAdjacentHTML('beforeend', `<div class="cwx">x${n}</div>`);
      d.onmouseenter = () => mendKw(d, blk, n); d.onmouseleave = () => { try { hideKeywords(); } catch(e){} };
      if(mendSel === w.id) d.classList.add('sel');
      d.onclick = ev => { ev.stopPropagation(); if(mendSel){ mendCancel(); return; } mendSel = w.id; d.classList.add('sel'); document.querySelector('#arena').classList.add('cwTargeting'); sfx('chain', {vol:.3}); }; }
    box.appendChild(d); }
  box._pop = false;
}
document.addEventListener('click', ev => {
  if(!mendSel) return;
  try {
    const u = ev.target.closest && ev.target.closest('#playerSide .unit.player'); if(ev.target.closest && ev.target.closest('#cwMend')) return;
    if(!u){ mendCancel(); return; }
    const t = heroList().find(x => x.el === u || (x.el && x.el.contains(u))); const w = S.heroes[mendSel];
    if(!t || !w || !cwMendOk(w, t)){ mendCancel(); return; }
    ev.stopPropagation(); ev.preventDefault(); mendCancel(); dispatch({t:'cwmend', h:w.id, target:t.id});
  } catch(e){ console.error('cwmend click', e); mendCancel(); } }, true);
/* Drag and Drop: Soul Mend aus der Leiste auf einen Helden ziehen (wie normale Handkarten: Geist folgt der Maus, Ziel leuchtet, Loslassen woanders = Abbruch) */
let mendDrag = null, mendSwallow = false;
function mendDragEnd(ev, cancel){
  const D = mendDrag; if(!D) return; mendDrag = null; if(!D.active) return;
  mendSwallow = true; setTimeout(() => { mendSwallow = false; }, 0);
  document.querySelectorAll('#playerSide .unit.dropHover').forEach(x => x.classList.remove('dropHover'));
  if(D.ghost) D.ghost.remove();
  const w = S.heroes[D.id]; let t = null;
  if(!cancel){ const el = document.elementFromPoint(ev.clientX, ev.clientY), u = el && el.closest && el.closest('#playerSide .unit.player');
    t = u ? heroList().find(x => x.el === u || (x.el && x.el.contains(u))) : null; }
  mendCancel();
  if(t && w && !PREVIEW && S.phase === 'hero' && cwMendOk(w, t)) dispatch({t:'cwmend', h:w.id, target:t.id}); }
document.addEventListener('pointerdown', ev => {
  try { const d = ev.target.closest && ev.target.closest('#cwMend .card.cwm.top'); if(!d || ev.button !== 0 || mendDrag) return;
    const w = sbOn() && S.phase === 'hero' ? myWeaver() : null; if(!w || cwEssence(w) <= 0) return;
    mendDrag = {id:w.id, x:ev.clientX, y:ev.clientY, active:false, ghost:null, src:d}; } catch(e){} }, true);
addEventListener('pointermove', ev => {
  const D = mendDrag; if(!D) return;
  if(!D.active){ if(Math.hypot(ev.clientX - D.x, ev.clientY - D.y) < 10) return;
    D.active = true; mendSel = D.id; document.querySelector('#arena').classList.add('cwTargeting'); D.src.classList.add('sel'); try { hideKeywords(); } catch(e){}
    const g = D.src.cloneNode(true); g.classList.remove('top', 'pop', 'sel', 'cwm'); g.classList.add('dragGhost'); g.removeAttribute('style'); g.querySelectorAll('.cwx').forEach(x => x.remove()); g.onclick = g.onmouseenter = g.onmouseleave = null;
    g.style.transform = `translate(-50%,-50%) scale(${stageScale() * 1.05}) rotate(-3deg)`; document.body.appendChild(g); D.ghost = g; sfx('chain', {vol:.3}); }
  D.ghost.style.left = ev.clientX + 'px'; D.ghost.style.top = ev.clientY + 'px';
  const el = document.elementFromPoint(ev.clientX, ev.clientY), u = el && el.closest && el.closest('#playerSide .unit.player'), w = S.heroes[D.id];
  const t = u ? heroList().find(x => x.el === u || (x.el && x.el.contains(u))) : null, ok = !!(t && w && cwMendOk(w, t));
  document.querySelectorAll('#playerSide .unit.dropHover').forEach(x => { if(!ok || x !== u) x.classList.remove('dropHover'); }); if(ok) u.classList.add('dropHover');
  D.ghost.classList.toggle('ready', ok); });
addEventListener('pointerup', ev => mendDragEnd(ev, false));
addEventListener('pointercancel', ev => mendDragEnd(ev, true));
addEventListener('click', ev => { if(mendSwallow){ ev.stopPropagation(); ev.preventDefault(); mendSwallow = false; } }, true);
document.addEventListener('contextmenu', ev => { if(mendSel){ ev.preventDefault(); mendCancel(); } });
document.addEventListener('keydown', ev => { if(ev.key === 'Escape' && mendSel){ mendCancel(); } });
/* Hinweis beim eigenen "End Turn" mit unbenutzten Soul Mends (kein Bestaetigungsdialog) */
{ const _dp = dispatch; dispatch = function(a){
    try { if(a && a.t === 'end' && !PREVIEW && sbOn()){ const h = S.heroes[a.h], n = h && h.spec === 'chainweaver' ? cwEssence(h) : 0;
        if(n > 0) toast(`${n} Soul Mend${n > 1 ? 's' : ''} unused. You can still use ${n > 1 ? 'them' : 'it'} until the round ends.`); } } catch(e){}
    return _dp.apply(this, arguments); }; }
/* ---------- Soul-Network-Panel ---------- */
function netRender(){
  if(PREVIEW) return; const box = mk('cwNet');
  const on = sbOn() && S.phase === 'hero' && heroList().some(x => !x.dead && x.spec === 'chainweaver' && (typeof mine !== 'function' || mine(x.id)));
  if(!on){ box.classList.remove('on'); return; }
  const E = Object.values(S.sb.edges).filter(e => e.state !== 'broken'), col = !!box._col;
  const rows = E.slice(0, 5).map(e => { const a = findCard(e.a), b = findCard(e.b);
    return `<div class="r ${e.state}" style="--c:${eCol(e)}" data-tip="${e.src === 'manual' ? 'Perfect ' : ''}Soulbind: ${a ? heroName(a.h) + "'s " + cardName(a.c) : 'a card'} and ${b ? heroName(b.h) + "'s " + cardName(b.c) : 'a card'} (${e.state === 'open' ? 'waiting' : e.state === 'primed' ? 'one is Resonating' : 'completed'})${e.burst > 0 ? '. When it completes: ' + e.burst + ' damage to the front enemy' : ''}"><i></i>${a ? cardName(a.c) : '?'} + ${b ? cardName(b.c) : '?'}</div>`; }).join('');
  const sig = JSON.stringify([E.map(e => e.id + e.state), S.sb.done, col]); if(box._sig === sig){ box.classList.add('on'); return; } box._sig = sig;
  box.classList.add('on');
  box.innerHTML = `<h4><span>Soul Network</span><span>${S.sb.done}</span></h4>` + (col ? '' : rows + (E.length > 5 ? `<div class="f">+${E.length - 5} more</div>` : '') + `<div class="f">Completed this round: ${S.sb.done}</div>`);
  box.onclick = () => { box._col = !box._col; box._sig = null; netRender(); };
}
/* ---------- Auffrischen ---------- */
let raf = 0;
window.cwUiRefresh = function(){
  if(PREVIEW || window.__SIM || raf) return;
  raf = requestAnimationFrame(() => { raf = 0; try { mendRender(); netRender(); renderHand(); } catch(e){ console.error('cwui', e); } });
};
{ const _rh = renderHand; renderHand = function(){ const r = _rh.apply(this, arguments); try { if(!PREVIEW){ mendRender(); netRender(); handFit(); } } catch(e){} return r; }; }
/* Solange Soul Mends neben der Hand liegen, endet der Kartenfaecher links davon (bei x 926 inkl. gekippter Ecke der aeussersten Karte): Abstand wie renderHand, nur schmaler; Box mittig auf dem sichtbaren Bereich */
function handFit(){
  const hand = document.getElementById('hand'), m = document.getElementById('cwMend'); if(!hand) return;
  const on = !!(m && m.classList.contains('on')); hand.classList.toggle('cwnarrow', on); if(!on){ hand.style.right = ''; return; }
  const C = [...hand.children].filter(x => x.classList && x.classList.contains('card')), n = C.length; if(!n) return;
  const th = (n - 1) / 2 * 4 * Math.PI / 180, slack = Math.max(0, 70 * Math.cos(th) + 107 * Math.sin(th) - 70), R = 926 - Math.ceil(slack);
  const z = (typeof aspZoom === 'function') ? aspZoom() : 1, V = (R - (n >= 7 ? 250 : 190)) / z, mg = n > 1 ? Math.min(-7, ((V - 140) / (n - 1) - 140) / 2) : -7;   /* V = sichtbare Breite: negative Raender lassen die aeusseren Karten um |mg| ueber die Box ragen */
  hand.style.right = (1280 - R) + 'px'; C.forEach(x => { x.style.margin = `0 ${mg}px`; }); }

/* ---------- Animationen (nur transform/opacity, dezenter Klang) ---------- */
const owner = id => { const f = findCard(id); return f ? f.h : null; };
window.cwFxPrime = function(e, h, cardId){ if(PREVIEW || window.__SIM) return; try { const pid = e.res[0], o = owner(pid); if(o && o !== h) soulBeam(h, o, eCol(e)); sfx('chain', {vol:.25}); setTimeout(() => pop(cardEl(pid), 'cwprime'), 60); } catch(x){} };
window.cwFxComplete = function(e, h, c){ if(PREVIEW || window.__SIM) return; try { const o = owner(e.a === c.id ? e.b : e.a); if(o && o !== h) soulBeam(h, o, eCol(e)); floatText(h, 'Soulbound!', 'crit-f'); sfx('chain', {vol:.4}); if(h.el) pop(h.el, 'shield'); } catch(x){} };
window.cwFxBreak = function(e){ if(PREVIEW || window.__SIM) return; try { pop(cardEl(e.a), 'cwbrk'); pop(cardEl(e.b), 'cwbrk'); } catch(x){} };
window.cwFxEssence = function(h, n){ if(PREVIEW || window.__SIM) return; try { const b = document.getElementById('cwMend'); if(b) b._pop = true; sfx('chain', {vol:.2}); } catch(x){} };
window.cwFxMend = function(h, t){ if(PREVIEW || window.__SIM) return; try { soulBeam(h, t, '#5ad07a'); sfx('chain', {vol:.3}); } catch(x){} };
window.cwFxBond = function(ha, hb, ca, cb, e){ if(PREVIEW || window.__SIM) return; try { const a = e ? owner(e.a) : ha, b = e ? owner(e.b) : hb; if(a && b && a !== b) soulBeam(a, b, '#ffd24a'); sfx('chain', {vol:.4}); } catch(x){} };
window.cwFxPick = function(h, id){ if(PREVIEW || window.__SIM) return; try { const o = id != null ? owner(id) : null; if(o && o !== h) soulBeam(h, o, '#5ff0e0'); sfx('chain', {vol:.2}); setTimeout(() => pop(cardEl(id), 'cwprime'), 60); } catch(x){} };
window.cwFxThorn = function(t, e){ if(PREVIEW || window.__SIM) return; try { soulBeam(t, e, '#ff6a7a'); } catch(x){} };
/* ---------- Auswahlmenue (Pluck, Tighten, Needle, Perfect Union) ---------- */
const PICK = {pluck:{n:1, t:'Choose a Soulbound card', s:'It starts Resonating.'}, tighten:{n:1, t:'Choose a Soulbound card', s:'Its Soulbinds become stronger.'},
  needle:{n:1, t:'Choose a Resonating card', s:'It costs 1 less this round.'}, union:{n:2, t:'Choose two cards', s:'They become a Perfect Soulbind.'}};
function cwOpenPick(a, h, c, mode){
  const cfg = PICK[mode], sel = [];
  const box = document.createElement('div'); box.id = 'cwPick';
  const render = () => {
    const info = cwPickInfo(mode, h, c);
    box.innerHTML = `<h3>${cardName(c)}</h3><div class="cwp-s">${cfg.t}${cfg.n > 1 ? ` (${sel.length}/2)` : ''}. ${cfg.s} Cancel costs no Energy.</div><div class="cwp-cols"></div><div class="cwp-b"><button class="mbtn" id="cwpNo">Cancel</button><button class="mbtn" id="cwpOk" ${sel.length === cfg.n ? '' : 'disabled'}>Confirm</button></div>`;
    const cols = box.querySelector('.cwp-cols');
    for(const u of living()){
      const col = document.createElement('div'); col.className = 'cwp-col'; col.innerHTML = `<h5>${u.name}${u === h ? ' (you)' : ''}</h5><div class="cwp-g"></div>`; const g = col.querySelector('.cwp-g');
      for(const o of info.filter(x => x.h === u)){
        const w = document.createElement('div'); const k = sel.indexOf(o.c.id), bad = !o.ok || (mode === 'union' && sel.length === 1 && k < 0 && cwUnionBad(sel[0], o.c.id));
        w.className = 'cwp-c' + (bad ? ' off' : '') + (k >= 0 ? ' sel' : ''); if(k >= 0) w.dataset.n = k + 1; if(!o.ok) w.setAttribute('data-tip', o.why); else if(bad) w.setAttribute('data-tip', 'Already Soulbound to each other');
        w.appendChild(makeCard(o.c));
        w.onclick = ev => { ev.stopPropagation(); if(k >= 0){ sel.splice(k, 1); return render(); } if(bad || sel.length >= cfg.n) return; sel.push(o.c.id); render(); };
        g.appendChild(w); }
      cols.appendChild(col); }
    box.querySelector('#cwpNo').onclick = ev => { ev.stopPropagation(); close(); };
    box.querySelector('#cwpOk').onclick = ev => { ev.stopPropagation(); if(sel.length !== cfg.n) return; box.remove(); dispatch({...a, cwp:sel.slice()}); };
  };
  const close = () => { box.remove(); try { deselect(); } catch(e){} };
  stage().appendChild(box);
  addEventListener('keydown', function kk(ev){ if(!box.isConnected){ removeEventListener('keydown', kk); return; } if(ev.key === 'Escape'){ close(); } });
  box.addEventListener('contextmenu', ev => { ev.preventDefault(); close(); });
  render();
}
const cwUnionBad = (x, y) => sbEdgeListPub().some(e => e.state !== 'broken' && ((e.a === x && e.b === y) || (e.a === y && e.b === x)));
const sbEdgeListPub = () => S.sb ? Object.values(S.sb.edges) : [];
{ const _pd = playDispatch; playDispatch = function(a){
    try { const h = S.heroes[a.h], c = h && h.hand.find(x => x.id === a.card), d = c && CARDS[c.key];
      if(d && d.cwPick && a.cwp === undefined && !window.__SIM && !PREVIEW){
        const need = PICK[d.cwPick].n, ok = cwPickEligible(d.cwPick, h, c).length;
        if(ok < need){ toast(d.cwPick === 'union' ? 'Perfect Union needs two cards that can be Soulbound' : 'No valid card to choose'); try { deselect(); } catch(e){} return; }
        if(d.cwPick === 'union' && sbReg().manual[h.id]){ toast('Perfect Union was already used this round'); try { deselect(); } catch(e){} return; }
        cwOpenPick(a, h, c, d.cwPick); return; } } catch(e){ console.error(e); }
    return _pd.apply(this, arguments); }; }
}
