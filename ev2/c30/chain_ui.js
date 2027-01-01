/* === Chainweaver Anzeige (15.12.), Plan kern.md Abschnitt 12 ===
   Kanten-Plaketten auf Handkarten (max. 2, Farbe je Kante, Gold fuer Perfect), Resonating-Glanz + "+x%", Partner-Vorschau beim Draufzeigen,
   Soul-Mend-Leiste neben der Hand (Kartenoptik, Heldenauswahl per Klick/Drag, Rechtsklick/Esc bricht ab), 16.12.: Link-Anzeige A+D+C (Rahmen+Faehnchen, Spotlight beim Hover, Marken unter den Helden); Soul-Network-Panel entfernt,
   Auswahlmenue fuer Pluck/Tighten/Needle/Perfect Union (Abbrechen kostet nichts), Animationen nur transform/opacity, dezenter Klang 'chain'.
   Alles Rein-Anzeige: der Spielzustand liegt in S.sb (chain_core.js), Soul Mend laeuft als Aktion {t:'cwmend'} ueber die Warteschlange. */
{
const sbOn = () => !!(S && S.sb);   // lokal: chain_core.js haelt sein sbOn nur im eigenen Block (window.sbOn), Fehler 'sbOn is not defined' vermeiden
const COL = ['#ff7ad0', '#ffa03a', '#6aa8ff', '#c08aff', '#ff5a6a', '#e8e8e8'];   // ohne Cyan/Gruen: die bleiben fuer Resonating und Soul Mend
const eCol = e => e.src === 'manual' ? '#ffd24a' : COL[(parseInt(String(e.id).slice(1), 10) - 1 + COL.length) % COL.length];
const sfx = (n, o) => { try { if(!PREVIEW && !window.__SIM) AUDIO.sfx(n, o); } catch(e){} };
const cwOpen = id => cwEdgesFor(id).filter(e => e.state === 'open');   // erfuellte Links (primed) zeigen keine Link-Anzeige mehr, nur noch das Resonating der Karte
const findCard = id => { for(const h of heroList()) for(const p of ['hand', 'draw', 'discard']){ const c = (h[p] || []).find(x => x.id === id); if(c) return {h, c, p}; } return null; };
const cardEl = id => document.querySelector(`#hand .card[data-cwid="${id}"]`);
const pop = (el, cls) => { if(el) try { retrigger(el, cls); } catch(e){} };
/* ---------- CSS ---------- */
{ const st = document.createElement('style'); st.textContent = `
.cwglow{position:absolute;inset:-4px;border-radius:15px;border:3px solid #5ff0e0;pointer-events:none;z-index:3;animation:cwpulse 1.4s ease-in-out infinite}
@keyframes cwpulse{0%,100%{opacity:.35}50%{opacity:1}}
.card:has(>.cwglow,>.cwring,>.cwhl,>.cwres){isolation:isolate}.card:has(>.cwglow,>.cwring,>.cwhl,>.cwres)>.cost{z-index:6}
.cwpct{position:absolute;right:6px;top:52px;z-index:5;font:800 11px Inter,sans-serif;color:#10242a;background:#5ff0e0;border-radius:8px;padding:1px 6px;box-shadow:0 1px 3px #000;pointer-events:none}
.card.cwbrk{animation:cwbrk .5s ease-out}
@keyframes cwbrk{0%{opacity:.4}100%{opacity:1}}
.card.cwprime{animation:cwprime .6s ease-out}
@keyframes cwprime{0%{transform:translateY(var(--y)) rotate(var(--r)) scale(1.0)}40%{transform:translateY(calc(var(--y) - 14px)) rotate(var(--r)) scale(1.06)}100%{transform:translateY(var(--y)) rotate(var(--r)) scale(1)}}
#cwGhost{position:absolute;z-index:40;pointer-events:none;display:none;flex-direction:column;align-items:center;gap:4px}
#cwGhost .cwg-in{width:84px;height:128px;position:relative;opacity:.96}
#cwGhost .cwg-in .card{transform:scale(.6);transform-origin:0 0;margin:0!important;position:absolute;left:0;top:0;pointer-events:none}
#cwGhost .cwg-t{font:700 11px Inter,sans-serif;color:#d8fffa;background:#0c1c20ee;border:1px solid #5ff0e0;border-radius:8px;padding:2px 8px;white-space:nowrap}
#cwMend{position:absolute;left:204px;bottom:-72px;width:152px;height:230px;z-index:12;display:none;pointer-events:none}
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
/* 16.12.: Link-Anzeige. Rahmen je Paar (Karte), Faehnchen in einer Ebene UEBER allen Handkarten (#cwFlags in #hand), Spotlight, Marken unter den Helden */
.cwring{position:absolute;inset:-4px;border-radius:14px;pointer-events:none;z-index:3;box-shadow:0 0 0 3px var(--c1),0 0 0 6px var(--c2),0 0 10px 4px color-mix(in srgb,var(--c1) 55%,transparent)}
#cwFlags{position:absolute;left:0;top:0;width:0;height:0;z-index:6;pointer-events:none}
#cwFlags .fw{position:absolute;pointer-events:none}
#cwFlags .tabs{position:absolute;left:-17px;top:24px;display:flex;flex-direction:column;gap:4px}
#cwFlags .tw{filter:drop-shadow(1.5px 0 0 #120a1c) drop-shadow(-1.5px 0 0 #120a1c) drop-shadow(0 1.5px 0 #120a1c) drop-shadow(0 -1.5px 0 #120a1c) drop-shadow(0 2px 2px #0008)}
#cwFlags .t{width:30px;height:34px;position:relative;background:linear-gradient(160deg,color-mix(in srgb,var(--c) 100%,#fff 25%),var(--c) 55%,color-mix(in srgb,var(--c) 70%,#000));clip-path:polygon(0 0,100% 0,100% 100%,50% 82%,0 100%);display:flex;align-items:flex-start;justify-content:center;padding-top:3px}
#cwFlags .t .pf{width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 50% 38%,#8a7aa8,#3a2e52 72%);border:1.5px solid #120a1c;overflow:hidden;display:flex;align-items:center;justify-content:center;box-sizing:border-box}
#cwFlags .t .pf svg{display:block;width:100%;height:100%}
#cwFlags .t .st{position:absolute;right:1px;top:-1px;font:900 10px Inter;color:#fff6c0;text-shadow:0 0 2px #000}
#cwFlags .t .bu{position:absolute;right:2px;bottom:9px;width:0;height:0;border-left:4px solid transparent;border-right:4px solid transparent;border-bottom:8px solid #ff6a7a}
#cwFlags .t::after{content:'';position:absolute;left:3px;top:2px;width:3px;height:18px;border-radius:2px;background:#fff7}
#cwFlags .tw.res .t{animation:cwfpulse 1.3s ease-in-out infinite}
@keyframes cwfpulse{0%,100%{filter:brightness(1)}50%{filter:brightness(1.35)}}
#cwFlags .fw.dim{filter:brightness(.38) saturate(.4)}
#heroSwitch .hsw{position:relative}
.cwhd{position:absolute;right:6px;top:50%;transform:translateY(-50%);display:flex;gap:3px}
.cwhd i{width:10px;height:10px;border-radius:50%;background:var(--c);border:1.5px solid #120a1c;box-shadow:0 0 4px var(--c)}
#hand.cwsp .card{transition:filter .18s}
#hand.cwsp .card.cwdim{filter:brightness(.38) saturate(.4)}
#hand .card .cwhl{position:absolute;inset:-5px;border-radius:15px;border:3px solid var(--c);box-shadow:0 0 16px var(--c),inset 0 0 12px color-mix(in srgb,var(--c) 60%,transparent);pointer-events:none;z-index:3;animation:cwhlin .9s ease-out 1,cwhlglow 1.4s ease-in-out .9s infinite}
#hand .card .cwhl.self{animation:none;opacity:.9}
@keyframes cwhlin{0%{opacity:0;transform:scale(1.12)}50%{opacity:1;transform:scale(.98)}100%{transform:scale(1)}}
@keyframes cwhlglow{0%,100%{opacity:.75}50%{opacity:1}}
#playerSide .unit.player{transition:filter .18s}
#playerSide.cwsp .unit.player.cwdim{filter:brightness(.4) saturate(.4)}
#playerSide .unit.player.cwlit .sprite{filter:drop-shadow(0 0 3px var(--lc)) drop-shadow(0 0 10px var(--lc)) brightness(1.12)}
#cwMarks{position:absolute;left:0;top:0;width:1280px;height:720px;pointer-events:none;z-index:0}
#cwMarks .base{position:absolute;pointer-events:none;border-radius:50%;border:3px solid var(--c);box-shadow:0 0 14px var(--c);animation:cwhlin .9s ease-out 1}
#cwMarks .ch{position:absolute;transform:translateX(-50%);display:flex;align-items:center;gap:3px;padding:2px 6px 2px 4px;border-radius:10px;background:linear-gradient(#2a2238,#141020);border:2px solid var(--c0);box-shadow:0 0 8px color-mix(in srgb,var(--c0) 70%,transparent),0 2px 4px #000a,inset 0 1px 0 #fff2;pointer-events:auto;cursor:default;transition:transform .15s}
#cwMarks .ch svg.lk{width:14px;height:14px}
#cwMarks .ch i{width:11px;height:11px;border-radius:50%;border:2.5px solid var(--c);box-sizing:border-box;box-shadow:0 0 4px var(--c)}
#cwMarks .ch i.on{background:var(--c);box-shadow:0 0 7px var(--c)}
#cwMarks .ch.hot{transform:translateX(-50%) scale(1.25);box-shadow:0 0 14px var(--hc),0 2px 4px #000a}
#hand .card.cwup{filter:drop-shadow(0 0 10px var(--hc)) brightness(1.1)}
.card.dragGhost.cwmg{--rc:#5ad07a;border-color:#5ad07a;background:linear-gradient(160deg,#2c3a36,#121a18)}
.card.dragGhost.cwmg .cart{--cartbg:radial-gradient(circle,#2f6a48,#0f1e16);background:var(--cartbg)}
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
#cwPick .cwp-b{display:flex;gap:10px;margin-top:6px}
/* Resonating: Grundrand ruhig, Einstieg einmalig (Zeit je Karten-ID gemerkt, negative Verzoegerung = nahtlos ueber renderHand hinweg) */
.cwres{position:absolute;inset:-4px;border-radius:15px;pointer-events:none;z-index:4}
.cwres .rb{position:absolute;inset:0;border-radius:15px;border:3px solid #5ff0e0;box-shadow:0 0 12px 2px #5ff0e0aa,inset 0 0 10px #5ff0e066}
.cwres .fl{position:absolute;inset:4px;border-radius:11px;background:radial-gradient(ellipse at 50% 22%,#d8fff8dd,#5ff0e077 40%,transparent 72%);opacity:0}
.cwres.in .fl{animation:cwrfl .9s ease-out var(--d0) 1 both}
@keyframes cwrfl{0%{opacity:0}18%{opacity:.85}100%{opacity:0}}
.cwres.in .rb{animation:cwrin .9s cubic-bezier(.2,.8,.3,1) var(--d0) 1 both}
@keyframes cwrin{0%{opacity:0;transform:scale(1.14)}55%{opacity:1;transform:scale(.985)}100%{opacity:1;transform:scale(1)}}
.card:has(>.cwres.in)>.cwpct{animation:cwrchip .7s cubic-bezier(.3,1.6,.5,1) calc(var(--d0c) + 300ms) 1 both}
@keyframes cwrchip{0%{transform:scale(0);opacity:0}100%{transform:scale(1);opacity:1}}
/* V2 Herzschlag + Seelenfunken: Rand schlaegt doppelt, kleine Rauten steigen an den Seiten auf */
.cwres .rb{animation:cwrhb 2.6s ease-out var(--dl) infinite}
.cwres.in .rb{animation:cwrin .9s cubic-bezier(.2,.8,.3,1) var(--d0) 1 both,cwrhb 2.6s ease-out calc(var(--d0) + 900ms) infinite}
@keyframes cwrhb{0%{transform:scale(1);opacity:.6}8%{transform:scale(1.028);opacity:1}16%{transform:scale(1);opacity:.7}24%{transform:scale(1.016);opacity:.95}40%,100%{transform:scale(1);opacity:.6}}
.cwres .sp{position:absolute;width:7px;height:7px;margin:-3.5px;opacity:0;animation:cwrsp 2.6s ease-out var(--ds) infinite}
.cwres .sp::before{content:'';position:absolute;inset:0;transform:rotate(45deg);background:linear-gradient(135deg,#f2fffc,#5ff0e0 60%,#1f8a80);border:1px solid #0b2a2a;box-shadow:0 0 5px #5ff0e0}
@keyframes cwrsp{0%{opacity:0;transform:translateY(0) scale(.5)}15%{opacity:1;transform:translateY(-6px) scale(1)}100%{opacity:0;transform:translateY(-40px) scale(.55)}}
`;
  document.head.appendChild(st); }
const stage = () => document.querySelector('#stage');
const mk = (id, cls) => { let e = document.getElementById(id); if(!e){ e = document.createElement('div'); e.id = id; if(cls) e.className = cls; const s = stage(); if(s){ const hd = id === 'cwMarks' && document.getElementById('hand'); if(hd && hd.parentElement === s) s.insertBefore(e, hd); else s.appendChild(e); } } return e; };
/* ---------- Plaketten und Resonating auf Handkarten ---------- */
const partnerOf = (e, id) => findCard(e.a === id ? e.b : e.a);
const heroName = u => u ? u.name : 'a hero';
const edgeTip = (e, id) => {
  const p = partnerOf(e, id), pn = p ? `${heroName(p.h)}'s ${cardName(p.c)}${p.p === 'hand' ? '' : ' (not in hand)'}` : 'a card';
  const pct = sbEdgePct(e), perf = e.src === 'manual' ? 'Perfect ' : '';
  const bt = e.burst > 0 ? ` When it completes: ${e.burst + (e.cr && e.cr.dmg || 0)} damage to the front enemy.` : '';
  if(e.state === 'open') return `${perf}Soulbind with ${pn}. Play either card to make the other one Resonate (+${pct}%).${bt}`;
  if(e.res.includes(id)) return `${perf}Soulbind with ${pn}. This card is Resonating: +${pct}% damage, Block, healing, buffs and debuffs. Playing it completes the Soulbind.${bt}`;
  return `${perf}Soulbind with ${pn}. That card is Resonating. Playing it completes the Soulbind.${bt}`;
};
{ const _mc = makeCard; makeCard = function(c){
    const el = _mc.apply(this, arguments);
    try {
      if(PREVIEW || !c || c.id == null || !sbOn() || !cwHandOf(c.id)) return el;
      el.dataset.cwid = c.id;
      const E = cwOpen(c.id).slice(0, 2);
      if(E.length){ const g = document.createElement('div'); g.className = 'cwring'; g.style.setProperty('--c1', eCol(E[0])); g.style.setProperty('--c2', E[1] ? eCol(E[1]) : 'transparent'); el.appendChild(g); }   // Faehnchen: Ebene #cwFlags (cwLinkSync)
      const r = sbResonanceRaw(c.id);
      if(r > 0){ el.appendChild(resFx(c.id));
        const chip = document.createElement('div'); chip.className = 'cwpct'; chip.textContent = '+' + Math.min(r, 999) + '%'; chip.setAttribute('data-tip', 'Resonating: this card deals more damage, grants more Block and healing and applies more buffs and debuffs on its next play.'); el.appendChild(chip); }
    } catch(e){ console.error('cwui makeCard', e); }
    return el; }; }

/* Resonating-Effekt je Karte (Herzschlag): Rand schlaegt doppelt, Rauten steigen ueber die Oberkante, Aufleuchten beim Uebergang (Zeit je Karten-ID gemerkt, damit renderHand nichts neu startet) */
const resSeen = new Map();
function resFx(id){
  const now = performance.now(); if(!resSeen.has(id)) resSeen.set(id, now);
  const age = now - resSeen.get(id), d = document.createElement('div'); d.className = 'cwres' + (age < 1600 ? ' in' : '');
  const P = 2600, ph = (now + id * 977) % P;
  d.style.setProperty('--d0', -age + 'ms'); d.style.setProperty('--d0c', -age + 'ms'); d.style.setProperty('--dl', -ph + 'ms');
  let h = '<div class="fl"></div><div class="rb"></div>';
  for(const [x, y, t] of [[0, 30, 0], [100, 22, 1300], [18, 0, 650], [50, 0, 1950], [82, 0, 400], [0, 12, 1700]]) h += `<i class="sp" style="left:${x}%;top:${y}%;--ds:${-((now + id * 977 + P - t) % P)}ms"></i>`;
  d.innerHTML = h; return d; }
window.cwResForget = () => resSeen.clear();
/* ---------- Partner-Vorschau beim Draufzeigen ---------- */
{ let cur = null;
  const hide = () => { const g = document.getElementById('cwGhost'); if(g) g.style.display = 'none'; cur = null; };
  document.addEventListener('mouseover', ev => {
    try {
      const el = ev.target.closest && ev.target.closest('#hand .card[data-cwid]'); if(!el){ if(cur) hide(); return; }
      const id = +el.dataset.cwid; if(cur === id) return; cur = id;
      const E = cwOpen(id); if(!E.length){ hide(); return; }
      const g = mk('cwGhost'), st = stage();
      g.innerHTML = '';
      E.slice(0, 2).forEach(e => { const p = partnerOf(e, id); if(!p) return; const w = document.createElement('div'); w.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:3px';
        const inn = document.createElement('div'); inn.className = 'cwg-in'; inn.style.outline = `2px solid ${eCol(e)}`; inn.style.borderRadius = '8px'; inn.appendChild(makeCardGhost(p.c)); w.appendChild(inn);
        const t = document.createElement('div'); t.className = 'cwg-t'; t.textContent = `${heroName(p.h)}'s ${cardName(p.c)}${p.p === 'hand' ? '' : ' (not in hand)'}${e.state === 'primed' && e.res.includes(p.c.id) ? ' - Resonating' : ''}`; w.appendChild(t); g.appendChild(w); });
      g.style.display = 'flex'; g.style.flexDirection = 'row'; g.style.gap = '8px';
      if(typeof ttFitCards === 'function') requestAnimationFrame(() => ttFitCards(g));   // Text nie ueber den Kartenrand (sforge_ui.js)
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
/* ---------- Link-Anzeige (16.12.): A Rahmen+Faehnchen, D Spotlight beim Hover, C Marken unter den Helden ---------- */
const lkMe = () => (typeof viewHero === 'function' ? viewHero() : activeHero());
const lkHand = () => document.getElementById('hand');
const lkRel = el => { const r = el.getBoundingClientRect(), s = stage().getBoundingClientRect(), k = stageScale(); return {x:(r.left - s.left) / k, y:(r.top - s.top) / k, w:r.width / k, h:r.height / k}; };
const lkUnit = h => h && h.el ? (h.el.querySelector('.sprite') || h.el) : null;
/* 20.12.: Partner-Symbol im Faehnchen = Kopf des Helden aus SPEC_ART (wie Hauptmenue-Mini, mm2FaceBox), unabhaengig von #heroSwitch (im Koop fehlen dort fremde Helden). Ausschnitt je Spec gemerkt */
const lkFaceVB = {};
const lkPortrait = (hid, w) => { try { const h = S.heroes && S.heroes[hid]; if(!h) return ''; const k = h.spec === 'acolyte' ? 'acolyte_' + corruptStage(h) : h.spec;
  let svg = (k && ((typeof SPEC_ART_BASE !== 'undefined' && SPEC_ART_BASE[k]) || SPEC_ART[k])) || SVG[clsOf(hid)] || ''; if(typeof svg === 'function') svg = svg(); if(!svg) return '';
  const tmp = document.createElement('div'); tmp.innerHTML = svgUid(svg); const el = tmp.querySelector('svg'); if(!el) return '';
  const ck = (k || clsOf(hid)) + skinTag(k); let vb = lkFaceVB[ck]; if(!vb && typeof mm2FaceBox === 'function'){ vb = mm2FaceBox(el, h.spec); if(vb) lkFaceVB[ck] = vb; }
  if(vb) el.setAttribute('viewBox', vb.join(' ')); el.setAttribute('preserveAspectRatio', 'xMidYMid slice'); el.setAttribute('width', w); el.setAttribute('height', w); el.setAttribute('overflow', 'hidden'); return el.outerHTML; } catch(e){ return ''; } };
const lkHandEdges = () => { const h = lkMe(); if(!h) return []; const ids = new Set(h.hand.map(c => c.id)); return Object.values(S.sb.edges).filter(e => e.state === 'open' && (ids.has(e.a) || ids.has(e.b))); };
const lkHovered = () => { const c = document.querySelector('#hand .card[data-cwid]:hover, #hand .card.keephov[data-cwid]'); return c ? +c.dataset.cwid : null; };
const LK_SVG = '<svg class="lk" viewBox="0 0 24 24"><path d="M9 15l6-6M7.5 11.5l-2 2a3.5 3.5 0 0 0 5 5l2-2M16.5 12.5l2-2a3.5 3.5 0 0 0-5-5l-2 2" fill="none" stroke="#120a1c" stroke-width="4.5" stroke-linecap="round"/><path d="M9 15l6-6M7.5 11.5l-2 2a3.5 3.5 0 0 0 5 5l2-2M16.5 12.5l2-2a3.5 3.5 0 0 0-5-5l-2 2" fill="none" stroke="#9feee6" stroke-width="2.2" stroke-linecap="round"/></svg>';
let lkFlags = [], lkLoop = 0, lkD = null, lkChip = null;
/* Faehnchen: eigene Ebene als LETZTES Kind von #hand (ueber allen Karten, auch ueber der Nachbarkarte), Lage und Neigung folgen der Karte */
function lkBuild(){
  const hand = lkHand(); if(!hand) return; const old = document.getElementById('cwFlags'); if(old) old.remove(); lkFlags = []; lkD = null;
  if(PREVIEW || !sbOn() || S.phase !== 'hero') return;
  const L = document.createElement('div'); L.id = 'cwFlags';
  hand.querySelectorAll('.card[data-cwid]').forEach(card => { const id = +card.dataset.cwid, E = cwOpen(id).slice(0, 2); if(!E.length) return;
    const fw = document.createElement('div'); fw.className = 'fw'; const box = document.createElement('div'); box.className = 'tabs';
    E.forEach(e => { const p = partnerOf(e, id), w = document.createElement('div'); w.className = 'tw' + (e.state === 'primed' && e.res.includes(id) ? ' res' : '');
      const t = document.createElement('div'); t.className = 't'; t.style.setProperty('--c', eCol(e));
      t.innerHTML = `<span class="pf">${p ? lkPortrait(p.h.id, 19) : ''}</span>`;   // 20.12. (Nutzer): immer das Symbol des Partner-Helden, auch bei eigenen Paaren
      if(e.src === 'manual') t.insertAdjacentHTML('beforeend', '<span class="st">&#9733;</span>');
      if(e.burst > 0) t.insertAdjacentHTML('beforeend', '<span class="bu"></span>');
      w.appendChild(t); box.appendChild(w); });
    fw.appendChild(box); L.appendChild(fw); lkFlags.push({id, fw, card, k:''}); });
  hand.appendChild(L); if(lkFlags.length) lkStart(); }
function lkSpot(){   // D: Spotlight
  const hand = lkHand(), ps = document.getElementById('playerSide'), me = lkMe(), hv = (sbOn() && S.phase === 'hero' && !(typeof DRAG !== 'undefined' && DRAG.active)) ? lkHovered() : null;
  const key = hv == null ? '' : hv + '|' + cwOpen(hv).map(e => e.id + e.state).join();
  if(key === lkD && (hv == null || hand.querySelector('.cwhl'))) return; lkD = key;
  hand.classList.remove('cwsp'); if(ps) ps.classList.remove('cwsp'); hand.querySelectorAll('.cwdim').forEach(x => x.classList.remove('cwdim')); hand.querySelectorAll('.cwhl').forEach(x => x.remove());
  lkFlags.forEach(f => f.fw.classList.remove('dim')); heroList().forEach(h => h.el && h.el.classList.remove('cwdim', 'cwlit'));
  const lay = document.getElementById('cwMarks'); if(lay) lay.querySelectorAll('.base').forEach(x => x.remove());
  if(hv == null) return; const E = cwOpen(hv); if(!E.length) return;
  const keep = new Set([hv]), heroes = {};
  for(const e of E){ const p = partnerOf(e, hv); if(!p) continue;
    if(p.h === me && p.p === 'hand'){ keep.add(p.c.id); const pe = cardEl(p.c.id); if(pe){ const d = document.createElement('div'); d.className = 'cwhl'; d.style.setProperty('--c', eCol(e)); pe.appendChild(d); } }
    else heroes[p.h.id] = eCol(e); }
  hand.classList.add('cwsp'); hand.querySelectorAll('.card[data-cwid]').forEach(x => { if(!keep.has(+x.dataset.cwid)) x.classList.add('cwdim'); }); lkFlags.forEach(f => { if(!keep.has(f.id)) f.fw.classList.add('dim'); });
  const hd = document.createElement('div'); hd.className = 'cwhl self'; hd.style.setProperty('--c', eCol(E[0])); const he = cardEl(hv); if(he) he.appendChild(hd);
  if(Object.keys(heroes).length && ps){ ps.classList.add('cwsp'); const lay2 = mk('cwMarks'); let html = '';
    for(const h of heroList()){ if(h === me) continue; if(!heroes[h.id]){ h.el && h.el.classList.add('cwdim'); continue; }
      const u = lkUnit(h); if(!u) continue; const r = lkRel(u), c = heroes[h.id];
      h.el.classList.add('cwlit'); h.el.style.setProperty('--lc', c); html += `<div class="base" style="--c:${c};left:${r.x}px;top:${r.y + r.h - 16}px;width:${r.w}px;height:24px"></div>`; }
    lay2.insertAdjacentHTML('beforeend', html); } }
function lkMarks(){   // C: Marken unter den Helden (Farbe = Rahmenfarbe des Paars)
  const l = mk('cwMarks'); if(!sbOn() || S.phase !== 'hero'){ l.innerHTML = ''; l._h = ''; return; }
  const me = lkMe(), E = lkHandEdges(); let html = '';
  for(const h of heroList()){ if(h === me || h.dead) continue; const u = lkUnit(h); if(!u) continue;
    const M = E.filter(e => { const x = findCard(e.a), y = findCard(e.b); return (x && x.h === h) || (y && y.h === h); }); if(!M.length) continue;
    const r = lkRel(u), cx = r.x + r.w / 2; let by = r.y + r.h + 4;
    { const nm = h.el.querySelector(':scope > .uname') || h.el.querySelector('.uname'); if(nm){ const n = lkRel(nm); if(n.h > 2 && n.w > 2) by = Math.max(by, n.y + n.h + 3); } }   // 20.12. (Nutzer): Marke UNTER dem Namensschild (Koop-Spielername)
    html += `<div class="ch${lkChip === h.id ? ' hot' : ''}" data-h="${h.id}" style="left:${cx}px;top:${by}px;--c0:${eCol(M[0])};--hc:${lkChip === h.id ? '#fff' : eCol(M[0])}" data-tip="Soulbound cards in your hand with ${heroName(h)}">${LK_SVG}${M.map(e => `<i class="${e.state === 'primed' ? 'on' : ''}" style="--c:${eCol(e)}"></i>`).join('')}</div>`; }
  const keepB = [...l.querySelectorAll('.base')].map(x => x.outerHTML).join(''); const sig = html + '|' + keepB;
  if(l._h !== sig){ l._h = sig; l.innerHTML = html + keepB;
    l.querySelectorAll('.ch').forEach(ch => { ch.onmouseenter = () => { lkChip = ch.dataset.h; lkMark(); }; ch.onmouseleave = () => { lkChip = null; lkMark(); }; }); } }
function lkMark(){ document.querySelectorAll('#hand .card.cwup').forEach(x => x.classList.remove('cwup')); if(!lkChip) return; const me = lkMe(); if(!me) return;
  for(const c of me.hand) for(const e of cwOpen(c.id)){ const p = partnerOf(e, c.id); if(p && p.h.id === lkChip){ const el = cardEl(c.id); if(el){ el.classList.add('cwup'); el.style.setProperty('--hc', eCol(e)); } } } }
function lkDock(){   // A: farbige Punkte in der Heldenleiste
  try { const me = lkMe(), on = sbOn() && S.phase === 'hero'; document.querySelectorAll('#heroSwitch .hsw').forEach(b => { const hid = b.dataset.id, old = b.querySelector('.cwhd');
    let E = []; if(on && me && hid !== me.id) E = lkHandEdges().filter(e => { const x = findCard(e.a), y = findCard(e.b); return (x && x.h.id === hid) || (y && y.h.id === hid); });
    const html = E.map(e => `<i style="--c:${eCol(e)}"></i>`).join(''); if(!E.length){ if(old) old.remove(); return; }
    if(old && old.innerHTML === html) return; if(old) old.remove(); const d = document.createElement('span'); d.className = 'cwhd'; d.innerHTML = html; b.appendChild(d); }); } catch(x){} }
function lkTick(){
  lkLoop = 0; if(PREVIEW || window.__SIM || !sbOn() || S.phase !== 'hero'){ const l = document.getElementById('cwMarks'); if(l){ l.innerHTML = ''; l._h = ''; } return; }
  try {
    /* 18.12.: ohne Seelenbande in der Hand nichts zu tun -> Schleife anhalten (lief sonst fuer alle Helden in jedem Frame und erzwang Layout; Neustart bei renderHand) */
    if(!lkFlags.length && !lkHandEdges().length){ const l = document.getElementById('cwMarks'); if(l && l._h){ l.innerHTML = ''; l._h = ''; } lkSpot(); lkDock(); return; }
    for(const f of lkFlags){ const c = f.card; if(!c.isConnected) continue; const cs = getComputedStyle(c);
      const k = c.offsetLeft + ',' + c.offsetTop + ',' + c.offsetWidth + ',' + c.offsetHeight + '|' + cs.transform + '|' + cs.transformOrigin;
      if(k !== f.k){ f.k = k; const s = f.fw.style; s.left = c.offsetLeft + 'px'; s.top = c.offsetTop + 'px'; s.width = c.offsetWidth + 'px'; s.height = c.offsetHeight + 'px'; s.transform = cs.transform === 'none' ? '' : cs.transform; s.transformOrigin = cs.transformOrigin; } }
    { const hv = lkHovered(), hc = hv != null ? cardEl(hv) : null, hr = hc ? hc.getBoundingClientRect() : null;   // Faehnchen anderer Karten nie ueber der angehobenen Karte (Text)
      for(const f of lkFlags){ let hide = false; if(hr && f.id !== hv){ const r = f.fw.firstChild.getBoundingClientRect(); hide = r.right > hr.left && r.left < hr.right && r.bottom > hr.top && r.top < hr.bottom; } if(f.hide !== hide){ f.hide = hide; f.fw.style.visibility = hide ? 'hidden' : ''; } } }
    lkSpot(); lkMarks(); lkDock();
  } catch(e){ console.error('cwlink', e); }
  lkLoop = requestAnimationFrame(lkTick); }
function lkStart(){ if(!lkLoop && !PREVIEW && !window.__SIM) lkLoop = requestAnimationFrame(lkTick); }
/* ---------- Soul Mend: Leiste neben der Hand ---------- */
let mendSel = null;
const myWeaver = () => { const L = heroList().filter(x => !x.dead && x.spec === 'chainweaver' && (typeof mine !== 'function' || mine(x.id))); const a = (typeof activeHero === 'function') ? activeHero() : null;
  return (a && L.includes(a) ? a : null) || L.find(x => cwEssence(x) > 0) || L[0] || null; };
function mendCancel(){ if(mendSel){ try { dmgPreviewClear(); } catch(e){} } mendSel = null; const s = document.querySelector('#arena'); if(s) s.classList.remove('cwTargeting'); const m = document.getElementById('cwMend'); if(m) m.querySelectorAll('.sel').forEach(x => x.classList.remove('sel')); }
/* Hover-Erklaerung wie die Begriffs-Kaesten der Handkarten (#kwPanel), rechts neben der angehobenen Karte */
function mendKw(d, blk, n){
  try { hideKeywords(); const st = stage(), sr = st.getBoundingClientRect(), k = stageScale(), r = d.getBoundingClientRect();
    const L = [[SVG.cwKw_SoulMend || '', 'Soul Mend', `A free action, not a card. Click it then choose a hero, or drag it onto a hero. Right-click or Esc cancels. ${n} left this round.`]];
    if(blk) L.push([SVG.cwGuardIcon || '', 'Guardian Network', `Each Soul Mend also grants ${blk} Block.`]);
    const box = document.createElement('div'); box.id = 'kwPanel';
    box.innerHTML = L.map(([i, a, b]) => `<div class="kw"><span class="kwi">${i}</span><div><b>${a}</b><span>${b}</span></div></div>`).join('');
    st.appendChild(box); const mb = document.getElementById('cwMend'); if(mb) mb._kw = true; kwFor = d;   /* kwFor: sonst raeumt der Begriffs-Waechter (250-ms-Takt) den Kasten sofort weg */
    box.style.left = ((r.right - sr.left) / k + 22) + 'px'; box.style.top = Math.max(50, Math.min(720 - box.offsetHeight - 4, (r.top - sr.top) / k - 110)) + 'px';
  } catch(e){} }
/* Heal-Vorschau wie bei normalen Heilkarten: gruener Chip +N in der HP-Leiste jedes Helden (auch des eigenen), solange Soul Mend angefasst ist */
function mendPreview(w){
  try { dmgPreviewClear(); const heal = cwMendHeal(w); if(!heal) return;
    for(const u of heroList()){ if(u.dead || !u.el || !cwMendOk(w, u)) continue; let v = heal; if(S.affix === 'verdantBloom' && typeof AFX === 'function') v = Math.round(v * (1 + AFX().heal / 100)); v = Math.min(v, u.maxHp - u.hp); if(v <= 0) continue;
      const el = document.createElement('div'); el.className = 'incoming dmgprev healprev'; el.innerHTML = `<b>+${v}</b>`; el.dataset.tip = `Heals ${v} HP`;
      const st = u.el.querySelector('.hudstack'); if(st) st.prepend(el); else u.el.appendChild(el); } } catch(e){ console.error('cwmend prev', e); } }
/* Beim Ziehen liegt die Karte nicht mehr im Stapel: Zaehler -1 (mendLift = Anzahl zu Beginn); Abbruch stellt sie wieder her, bei Erfolg bis der Essence-Wert gesunken ist */
let mendLift = null;
function mendLiftEnd(){ mendLift = null; const m = document.getElementById('cwMend'); if(m){ m._sig = null; } try { mendRender(); } catch(e){} }
function mendRender(){
  if(PREVIEW) return; const box = mk('cwMend');
  const w = sbOn() && S.phase === 'hero' ? myWeaver() : null; let n = w ? cwEssence(w) : 0;
  if(mendLift && w && n < mendLift.base) mendLift = null;
  if(mendLift && w) n = Math.min(n, mendLift.base - 1);
  const nLift = !!mendLift;
  if(!w || (n <= 0 && !nLift)){ if(box._kw){ box._kw = false; try { hideKeywords(); } catch(e){} } const was = box.classList.contains('on'); box.classList.remove('on'); box.innerHTML = ''; box._sig = null; mendCancel(); if(was) handFit(); return; }
  const heal = cwMendHeal(w), blk = cwMendBlock(w), shown = Math.min(3, n);
  if(box._sig === `${w.id}|${n}|${heal}|${blk}|${nLift}`){ box.classList.add('on'); return; } box._sig = `${w.id}|${n}|${heal}|${blk}|${nLift}`;
  const was = box.classList.contains('on'); box.classList.add('on'); if(box._kw){ box._kw = false; try { hideKeywords(); } catch(e){} } box.innerHTML = ''; if(!was) handFit();
  /* normales Kartenformat (wie makeCard: Kostenkugel, Name, Bild, Typzeile, Text, Zielzeile), nur gruener Rand; Stapel nach hinten versetzt, Zaehler auf der obersten Karte */
  for(let i = 0; i < shown; i++){ const top = i === shown - 1, d = document.createElement('div'), o = shown - 1 - i;
    d.className = 'card cwm' + (top ? ' top' : '') + (top && box._pop ? ' pop' : ''); d.style.left = (12 - o * 6) + 'px'; d.style.bottom = (o * 7) + 'px'; d.style.zIndex = i;
    d.innerHTML = `<div class="cost">0</div><div class="cname">Soul Mend</div><div class="cart"><div class="cart-base"><svg width="54" height="54" viewBox="0 0 54 54">${CW_ART.mend}</svg></div></div><div class="ctype">Free Action</div><div class="cdesc">Heal <b>${heal}</b> HP.${blk ? `<br>Grant <b>${blk}</b> Block.` : ''}<span class="tgt">Any hero</span></div>`;
    if(top){ if(n > 1) d.insertAdjacentHTML('beforeend', `<div class="cwx">x${n}</div>`);
      d.onmouseenter = () => mendKw(d, blk, n); d.onmouseleave = () => { try { hideKeywords(); } catch(e){} };
      if(mendSel === w.id && !mendLift) d.classList.add('sel');
      d.onclick = ev => { ev.stopPropagation(); if(mendSel){ mendCancel(); return; } mendSel = w.id; d.classList.add('sel'); document.querySelector('#arena').classList.add('cwTargeting'); mendPreview(w); sfx('chain', {vol:.3}); }; }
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
  const go = !!(t && w && !PREVIEW && S.phase === 'hero' && cwMendOk(w, t));
  if(go){ dispatch({t:'cwmend', h:w.id, target:t.id}); setTimeout(() => { if(mendLift) mendLiftEnd(); }, 2500); try { mendRender(); } catch(e){} }   // Karte bleibt weg, bis der Essence-Wert gesunken ist
  else mendLiftEnd(); }
document.addEventListener('pointerdown', ev => {
  try { const d = ev.target.closest && ev.target.closest('#cwMend .card.cwm.top'); if(!d || ev.button !== 0 || mendDrag) return;
    const w = sbOn() && S.phase === 'hero' ? myWeaver() : null; if(!w || cwEssence(w) <= 0) return;
    mendDrag = {id:w.id, x:ev.clientX, y:ev.clientY, active:false, ghost:null, src:d}; } catch(e){} }, true);
addEventListener('pointermove', ev => {
  const D = mendDrag; if(!D) return;
  if(!D.active){ if(Math.hypot(ev.clientX - D.x, ev.clientY - D.y) < 10) return;
    D.active = true; mendSel = D.id; document.querySelector('#arena').classList.add('cwTargeting'); try { hideKeywords(); } catch(e){}
    const w0 = S.heroes[D.id], g = D.src.cloneNode(true); g.classList.remove('top', 'pop', 'sel', 'cwm'); g.classList.add('dragGhost', 'cwmg'); g.removeAttribute('style'); g.querySelectorAll('.cwx').forEach(x => x.remove()); g.onclick = g.onmouseenter = g.onmouseleave = null;
    g.style.transform = `translate(-50%,-50%) scale(${stageScale() * 1.05}) rotate(-3deg)`; document.body.appendChild(g); D.ghost = g;
    if(w0){ mendLift = {base:cwEssence(w0), t:Date.now()}; mendPreview(w0); const m = document.getElementById('cwMend'); if(m){ m._sig = null; } mendRender(); }
    sfx('chain', {vol:.3}); }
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
/* ---------- Auffrischen ---------- */
let raf = 0;
window.cwUiRefresh = function(){
  if(PREVIEW || window.__SIM || raf) return;
  const n0 = window.PF_RH_N | 0;   /* 20.12.: lief seit der Anforderung schon ein renderHand (inkl. mendRender), entfaellt der zweite Aufbau */
  raf = requestAnimationFrame(() => { raf = 0; if((window.PF_RH_N | 0) !== n0) return; try { mendRender(); (window.handSpaet || renderHand)(); } catch(e){ console.error('cwui', e); } });
};
{ const _rh = renderHand; renderHand = function(){ const r = _rh.apply(this, arguments); try { if(!PREVIEW){ mendRender(); handFit(); lkBuild(); lkStart(); } } catch(e){} return r; }; }
/* Soul Mends liegen links neben der Hand (Nutzer 01.01.2027, vorher rechts), neben der Heldenliste (endet bei x 190). Der Kartenfaecher beginnt rechts davon (x 372) und darf dafuer bis x 1086 reichen (Stapel und End Turn stehen weiter rechts).
   Wenige Karten bleiben in der gewohnten Mitte (585) und ruecken nur so weit nach rechts, wie sie muessen. Abstand wie renderHand, nur schmaler. */
function handFit(){
  const hand = document.getElementById('hand'), m = document.getElementById('cwMend'); if(!hand) return;
  const on = !!(m && m.classList.contains('on')); hand.classList.toggle('cwnarrow', on); if(!on){ hand.style.left = hand.style.right = ''; return; }
  const C = [...hand.children].filter(x => x.classList && x.classList.contains('card')), n = C.length; if(!n) return;
  const z = (typeof aspZoom === 'function') ? aspZoom() : 1, th = (n - 1) / 2 * 4 * Math.PI / 180, slack = Math.ceil(Math.max(0, 70 * Math.cos(th) + 107 * Math.sin(th) - 70) * z);
  const L = 372 + Math.round(140 * (z - 1)) + slack, R = 1086 - slack, V = (R - L) / z, mg = n > 1 ? Math.min(-7, ((V - 140) / (n - 1) - 140) / 2) : -7, W = (140 + (n - 1) * (140 + 2 * mg)) * z, mid = Math.min(R - W / 2, Math.max(585, L + W / 2));
  hand.style.left = (mid - 395) + 'px'; hand.style.right = (885 - mid) + 'px'; C.forEach(x => { x.style.margin = `0 ${mg}px`; }); }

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
