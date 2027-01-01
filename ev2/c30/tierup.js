/* Verwandlung in die naechste Stufe (01.01.2027): Gem Sense, Prospector (Gem) und Keen Eye (Karte in der Belohnung).
   Nur Anzeige: Die Wirkung steht in meta_fx.js. Gems aus dem Sieg zeigen sich im Gem-Bildschirm an ihrer Kachel, alle anderen als kleine Tafel oben in der Mitte. */
const TIERUP = (() => {
  const Q = [], seen = new Set(); let run = null, tm = 0;
  const TAL = {FNL:['Prospector', 'gemup'], FCR:['Gem Sense', 'gem'], FM3:['Keen Eye', 'eye']};
  const ico = k => { try { return `<svg viewBox="0 0 20 20">${MU_ICON[k]()}</svg>`; } catch(e){ return ''; } };
  const rarOf = t => RARITY_ORDER[t - 1] || 'prismatic';
  const colOf = t => gemColor({type:'damage', tier:t}) || '#fff';
  const pic = (g, t, s) => t >= 6 ? prismGemShape(s) : gemSVG({...g, tier:t, id:'tu' + t}, s);
  const own = h => { try { return mine(h.id); } catch(e){ return true; } };
  const tone = (n, o) => { try { fxtTone(n, o); } catch(e){} };
  const NOTE = [60, 64, 67, 69, 72, 76];
  const tileOf = g => document.querySelector(`#gemScreen.show #gsBag .gxt[data-id="${g.id}"]`);
  const label = t => t >= 6 ? 'Prismatic' : RARITY[rarOf(t)].name;

  /* ---- Gem ---- */
  function kick(ms = 60){ clearTimeout(tm); tm = setTimeout(next, ms); }
  function next(){
    if(run || !Q.length) return;
    const q = Q[0], h = S.heroes[q.h];
    if(!h || q.fight !== S.fight || q.run !== S.runId || FASTFWD){ const t = tileOf(q.g); if(t) t.style.opacity = ''; alt(null); Q.shift(); return kick(0); }
    const t = tileOf(q.g), p = S.post && S.post[q.h];
    if(!t && S.phase === 'post' && p && p.kind === 'reward' && !p.gemsDone) return;            // Gem-Bildschirm kommt noch: renderGemScreen stoesst an
    const wait = typeof gxEvUntil !== 'undefined' ? gxEvUntil - performance.now() : 0;
    if(!t && wait > 0) return kick(wait + 60);
    Q.shift(); play(q.g, q.by, q.to, t);
  }
  function play(g, by, to, tile){
    const f = to - 1, c0 = colOf(f), c1 = to >= 6 ? '#ffffff' : colOf(to), sc = Math.max(.8, Math.min(1.5, Math.min(innerWidth / 1280, innerHeight / 720)));
    const r = tile && tile.getBoundingClientRect(), W = 216 * sc, x = r ? Math.min(innerWidth - W / 2 - 10, Math.max(W / 2 + 10, r.right + W / 2 + 14)) : innerWidth / 2, y = r ? Math.max(120 * sc, r.top + r.height / 2) : innerHeight * .3;
    const el = document.createElement('div'); el.className = 'tup'; el.style.cssText = `left:${x}px;top:${y}px;--a:${c0};--b:${c1};--z:${sc}`;
    el.innerHTML = `<div class="tup-p"><div class="tup-e"></div><div class="tup-g"><i class="tup-h"></i><i class="tup-h n"></i><b class="o">${pic(g, f, 74)}</b><b class="n">${pic(g, to, 74)}</b></div>
      <div class="tup-r"><span class="o">${label(f)}</span><span class="n${to >= 6 ? ' pz-txt' : ''}">${label(to)}</span></div><div class="tup-n">${g.fleeting ? 'Fleeting ' : ''}${GEM_TYPES[g.type].name} Gem</div><div class="tup-t">${ico(TAL[by][1])}${TAL[by][0]}</div></div>`;
    document.body.appendChild(el); run = {id:g.id, el}; hide();
    const $1 = s => el.querySelector(s), A = (s, k, o) => $1(s).animate(k, {fill:'both', ...o}), M = 760, END = 2050;
    const out = r ? `translate(-50%,-50%) translate(${r.left + 24 - x}px,${r.top + r.height / 2 - y}px) scale(.16)` : 'translate(-50%,-50%) translateY(-26px) scale(.9)';
    A('.tup-p', [{transform:'translate(-50%,-50%) scale(.5)', opacity:0, easing:'cubic-bezier(.2,.9,.3,1)'}, {transform:'translate(-50%,-50%) scale(1.04)', opacity:1, offset:.08}, {transform:'translate(-50%,-50%) scale(1)', opacity:1, offset:.13}, {transform:'translate(-50%,-50%) scale(1)', opacity:1, offset:.86, easing:'cubic-bezier(.5,0,.8,.4)'}, {transform:out, opacity:0}], {duration:END});
    A('.tup-g b.o', [{transform:'scale(1)', opacity:1}, {transform:'scale(1)', offset:.3}, {transform:'scale(.95) rotate(-5deg)', offset:.42}, {transform:'scale(1.03) rotate(6deg)', offset:.54}, {transform:'scale(.95) rotate(-8deg)', offset:.66}, {transform:'scale(1.06) rotate(9deg)', offset:.78}, {transform:'scale(.84) rotate(0deg)', opacity:1, offset:.92}, {transform:'scale(1.25)', opacity:0}], {duration:M + 50});
    A('.tup-g b.n', [{transform:'scale(.5) rotate(-24deg)', opacity:0}, {transform:'scale(1.34) rotate(5deg)', opacity:1, offset:.3, easing:'ease-in-out'}, {transform:'scale(.94) rotate(-2deg)', offset:.62}, {transform:'scale(1) rotate(0deg)', opacity:1}], {duration:430, delay:M, easing:'cubic-bezier(.15,.8,.3,1)'});
    A('.tup-h:not(.n)', [{opacity:0, transform:'scale(.5)'}, {opacity:.35, transform:'scale(.8)', offset:.35}, {opacity:.85, transform:'scale(1.02)', offset:.95}, {opacity:0, transform:'scale(1.15)'}], {duration:M + 60});
    A('.tup-h.n', [{opacity:0, transform:'scale(.5)'}, {opacity:.95, transform:'scale(1.35)', offset:.16}, {opacity:.5, transform:'scale(1)', offset:.5}, {opacity:.42, transform:'scale(1)'}], {duration:900, delay:M});
    A('.tup-e', [{opacity:0}, {opacity:1, offset:.3}, {opacity:1}], {duration:420, delay:M});
    A('.tup-r .o', [{opacity:1, transform:'none'}, {opacity:0, transform:'translateY(-7px)'}], {duration:130, delay:M - 20});
    A('.tup-r .n', [{opacity:0, transform:'translateY(9px) scale(.8)'}, {opacity:1, transform:'translateY(0) scale(1.18)', offset:.5}, {opacity:1, transform:'none'}], {duration:320, delay:M + 30});
    const G = $1('.tup-g');
    for(let i = 0; i < 5; i++){ const a = i / 5 * 6.283 + .5, a2 = i / 5 * 6.283 - .6, s = document.createElement('i'); s.className = 'tup-s'; G.appendChild(s);   // Funken laufen zum Gem, danach nach aussen
      s.animate([{transform:`translate(${Math.cos(a) * 66}px,${Math.sin(a) * 52}px) scale(.2)`, opacity:0}, {transform:`translate(${Math.cos(a + .5) * 50}px,${Math.sin(a + .5) * 40}px) scale(.8)`, opacity:1, offset:.45}, {transform:'translate(0,0) scale(.35)', opacity:.2}], {duration:430, delay:250 + i * 26, easing:'ease-in', fill:'both'});
      const e = document.createElement('i'); e.className = 'tup-s n'; G.appendChild(e);
      e.animate([{transform:'translate(0,0) scale(.3)', opacity:0}, {transform:`translate(${Math.cos(a2) * 44}px,${Math.sin(a2) * 38}px) scale(1) rotate(40deg)`, opacity:1, offset:.35}, {transform:`translate(${Math.cos(a2) * 74}px,${Math.sin(a2) * 56}px) scale(.2) rotate(110deg)`, opacity:0}], {duration:620, delay:M + 10, easing:'cubic-bezier(.15,.7,.35,1)', fill:'both'}); }
    setTimeout(() => tone(NOTE[f - 1], {v:.032, dur:.22}), 90);
    setTimeout(() => { tone(NOTE[to - 1], {v:.055, dur:.5}); tone(NOTE[to - 1] + 7, {v:.022, dur:.6, click:false}); }, M);
    setTimeout(() => { el.remove(); run = null; const gs = document.getElementById('gemScreen'), big = gs && gs.classList.contains('tup-w') && gs.querySelector('.gv-gem.one'); alt(null); if(big) big.animate([{opacity:0, transform:'translateY(10px) scale(.84)'}, {opacity:1, transform:'scale(1.05)', offset:.6}, {opacity:1, transform:'none'}], {duration:340, easing:'ease-out'}); const t = tileOf(g); if(t){ t.style.opacity = ''; t.animate([{transform:'scale(1.07)'}, {transform:'scale(.985)', offset:.5}, {transform:'none'}], {duration:300, easing:'ease-out'}); } kick(120); }, END);
  }
  const hide = () => { const t = run && tileOf(run); if(t) t.style.opacity = '0'; alt(run && run.id); };
  const alt = id => { const s = document.getElementById('gemScreen'); if(s) s.classList.toggle('tup-w', id != null && gsSel === id); };   // grosser Gem ueber dem Sockel: erst nach der Verwandlung zeigen
  function gem(h, g){ if(FASTFWD || PREVIEW || !own(h) || !g.mup) return; Q.push({h:h.id, g, by:g.mup[0], to:g.mup[1], fight:S.fight, run:S.runId}); kick(140); }
  { const _rg = renderGemScreen; renderGemScreen = function(){ const r = _rg.apply(this, arguments); alt(null); if(run) hide(); else if(Q.length){ const t = tileOf(Q[0].g); if(t){ t.style.opacity = '0'; alt(Q[0].g.id); } kick(220); } return r; }; }

  /* ---- Karte in der Belohnung ---- */
  const key = (h, p) => `${S.runId}:${S.fight}:${h.id}:${(p.seen || []).length}:${p.cards.join()}`;
  const from = (h, p, i) => { const k = h && h.mfxKE; return k && p && p.cards && k.i === i && p.cards[i] === k.to && CARDS[k.from] && !FASTFWD && !seen.has(key(h, p)) ? k.from : null; };
  function card(h, p){
    const box = document.getElementById('reward'), k = h.mfxKE, w = box && k && box.children[k.i], f = w && from(h, p, k.i), cd = f && w.querySelector('.card'); if(!cd) return;
    const r0 = RARITY[CARDS[f].rarity], r1 = RARITY[CARDS[k.to].rarity], old = makeCard({key:f, gems:[], foil:!!(p.foils && p.foils[k.i])});
    old.classList.add('tuc-o'); old.querySelectorAll('.gx-wipe').forEach(x => x.remove()); cd.appendChild(old);
    cd.classList.add('tuc'); w.style.setProperty('--tb', r1.color);
    const lab = () => w.querySelector('.tpl-rar .tpl-rn'), name = R => { const l = lab(); if(l){ l.textContent = R.name; w.style.setProperty('--rc', R.color); } };
    const go = () => { if(!cd.isConnected || w._tuc) return; w._tuc = 1; seen.add(key(h, p)); if(seen.size > 40) seen.delete(seen.values().next().value);
      const M = 620, W = cd.offsetWidth, H = cd.offsetHeight, fx = document.createElement('div'); fx.className = 'tuc-f'; fx.innerHTML = '<i class="l"></i><i class="h"></i><i class="b"></i><i class="w"></i><i class="w"></i>'; cd.appendChild(fx);
      const ry = document.createElement('div'); ry.className = 'tuc-y'; ry.style.cssText = `position:absolute!important;margin:0;left:${cd.offsetLeft + W / 2}px;top:${cd.offsetTop + H / 2}px`; w.style.isolation = 'isolate'; w.prepend(ry);   // Strahlen hinter der Karte
      const tg = document.createElement('div'); tg.className = 'tuc-t'; tg.innerHTML = ico('eye') + 'Keen Eye'; w.style.position = 'relative'; w.appendChild(tg);
      tg.animate([{transform:'translate(-50%,8px) scale(.7)', opacity:0}, {transform:'translate(-50%,0) scale(1.06)', opacity:1, offset:.09}, {transform:'translate(-50%,0) scale(1)', opacity:1, offset:.14}, {transform:'translate(-50%,0) scale(1)', opacity:1, offset:.88}, {transform:'translate(-50%,-6px) scale(1)', opacity:0}], {duration:2600, fill:'both'}).finished.then(() => tg.remove(), () => tg.remove());
      const D = 420, t0 = M - 200, HIT = t0 + D, T = HIT + 430;                                                       // Lichtkante zieht von unten nach oben, darueber die alte, darunter die neue Karte
      const q = ms => ms / T;                                                            // zittert und hebt sich an, beim Umschlag ein Schlag nach vorn, dann federt sie zurueck
      cd.animate([{transform:'none'}, {transform:'translateY(-3px) rotate(-1.4deg) scale(1.02)', offset:q(90)}, {transform:'translateY(-5px) rotate(1.7deg) scale(1.03)', offset:q(180)}, {transform:'translateY(-7px) rotate(-2deg) scale(1.04)', offset:q(270)}, {transform:'translateY(-9px) rotate(2.1deg) scale(1.05)', offset:q(360)}, {transform:'translateY(-10px) rotate(-1.6deg) scale(1.05)', offset:q(450)}, {transform:'translateY(-10px) rotate(.8deg) scale(1.04)', offset:q(HIT - 120)}, {transform:'translateY(-9px) rotate(0) scale(1.02)', offset:q(HIT - 40)}, {transform:'translateY(-12px) rotate(0) scale(1.15)', offset:q(HIT + 60), easing:'cubic-bezier(.4,0,.5,1)'}, {transform:'translateY(1px) scale(.975)', offset:q(HIT + 230)}, {transform:'translateY(-1px) scale(1.012)', offset:q(HIT + 330)}, {transform:'none'}], {duration:T});
      fx.querySelector('.b').animate([{opacity:0}, {opacity:.5, offset:.14}, {opacity:0}], {duration:420, delay:HIT - 30, fill:'both'});
      fx.querySelectorAll('.w').forEach((x, i) => x.animate([{transform:'scale(.98)', opacity:0}, {opacity:[.95, .55][i], offset:.1}, {transform:`scale(${[1.3, 1.16][i]},${[1.22, 1.12][i]})`, opacity:0}], {duration:[520, 620][i], delay:HIT + i * 90, easing:'cubic-bezier(.1,.7,.3,1)', fill:'both'}));
      ry.animate([{transform:'translate(-50%,-50%) scale(.5) rotate(-10deg)', opacity:0}, {transform:'translate(-50%,-50%) scale(1.04) rotate(2deg)', opacity:.5, offset:.16}, {transform:'translate(-50%,-50%) scale(1.06) rotate(12deg)', opacity:.34, offset:.55}, {transform:'translate(-50%,-50%) scale(1) rotate(20deg)', opacity:0}], {duration:1250, delay:HIT - 30, easing:'ease-out', fill:'both'});
      const sp = (k, d, at) => { const e = document.createElement('i'); e.className = 'tup-s n'; e.style.cssText = `left:${W / 2}px;top:${H / 2}px`; fx.appendChild(e); e.animate(k, {duration:d, delay:at, fill:'both'}); };
      for(let i = 0; i < 8; i++){ const g = i / 8 * 6.283 + .4, x = Math.cos(g) * (W * .5 + 44), y = Math.sin(g) * (H * .5 + 34);                                        // Funken sammeln sich an der Karte
        sp([{transform:`translate(${x}px,${y}px) scale(.2)`, opacity:0}, {opacity:.95, offset:.4}, {transform:`translate(${x * .62}px,${y * .66}px) scale(.9) rotate(60deg)`, opacity:0}], 380, i * 34); }
      for(let i = 0; i < 12; i++){ const g = i / 12 * 6.283 + .2, x = Math.cos(g) * W * .5, y = Math.sin(g) * H * .5, k = i % 3 ? 1.42 : 1.7;                                // und schiessen beim Einschlag nach aussen
        sp([{transform:`translate(${x * .9}px,${y * .9}px) scale(.3)`, opacity:0}, {opacity:1, offset:.12}, {transform:`translate(${x * k}px,${y * k}px) scale(${i % 3 ? .35 : .2}) rotate(150deg)`, opacity:0, easing:'linear'}], 560 + i % 3 * 90, HIT - 10); }
      setTimeout(() => { tone(NOTE[Math.max(0, RARITY_ORDER.indexOf(CARDS[k.to].rarity))] - 24, {v:.075, dur:.34}); tg.animate([{transform:'translate(-50%,0) scale(1)'}, {transform:'translate(-50%,-4px) scale(1.16)', offset:.3}, {transform:'translate(-50%,0) scale(1)'}], {duration:340, easing:'ease-out'}); }, HIT);
      old.animate([{clipPath:'inset(-8px -8px -8px -8px)'}, {clipPath:`inset(-8px -8px ${H + 8}px -8px)`}], {duration:D, delay:t0, easing:'cubic-bezier(.45,0,.4,1)', fill:'both'});
      fx.querySelector('.l').animate([{transform:'translateY(0)', opacity:0}, {opacity:1, offset:.08}, {opacity:1, offset:.9}, {transform:`translateY(${-H}px)`, opacity:0}], {duration:D, delay:t0, easing:'cubic-bezier(.45,0,.4,1)', fill:'both'});
      fx.querySelector('.h').animate([{opacity:0}, {opacity:1, offset:.3}, {opacity:0}], {duration:900, delay:t0 + D - 160, fill:'both'});
      for(let i = 0; i < 9; i++){ const x = (i * 37 % 100) / 100 * W, s = document.createElement('i'); s.className = 'tup-s n'; s.style.cssText = `left:${x}px;top:${H}px`; fx.appendChild(s); const at = t0 + D * (.1 + .8 * i / 9), y = -H * (.1 + .8 * i / 9);
        s.animate([{transform:`translate(0,${y}px) scale(.2)`, opacity:0}, {transform:`translate(${(i % 2 ? 9 : -9)}px,${y - 14}px) scale(1) rotate(40deg)`, opacity:1, offset:.3}, {transform:`translate(${(i % 2 ? 16 : -16)}px,${y - 42}px) scale(.2) rotate(120deg)`, opacity:0}], {duration:620, delay:at, easing:'ease-out', fill:'both'}); }
      const a = RARITY_ORDER.indexOf(CARDS[f].rarity); tone(NOTE[a], {v:.03, dur:.2}); setTimeout(() => { name(r1); const l = lab(); if(l) l.animate([{transform:'scale(1)'}, {transform:'scale(1.35)', offset:.35}, {transform:'scale(1)'}], {duration:380, easing:'ease-out'}); tone(NOTE[a + 1], {v:.055, dur:.5}); tone(NOTE[a + 1] + 7, {v:.022, dur:.6, click:false}); }, t0 + D - 90);
      setTimeout(() => { old.remove(); cd.classList.remove('tuc'); }, t0 + D + 40); setTimeout(() => { fx.remove(); ry.remove(); }, 2200); };
    if(w.classList.contains('cb-covered')) new MutationObserver((m, ob) => { if(w.classList.contains('cb-covered')) return; ob.disconnect(); name(r0); setTimeout(go, 760); }).observe(w, {attributes:true, attributeFilter:['class']});
    else { name(r0); setTimeout(go, 950); }
  }
  { const _sr = showReward; showReward = function(h, p){ const r = _sr.apply(this, arguments); try { if(h && h.mfxKE && p && !p.fell && !p.picked) card(h, p); } catch(e){ console.warn('tierup', e); } return r; }; }

  const st = document.createElement('style'); st.textContent = `
.tup{position:fixed;z-index:9999;pointer-events:none;width:0;height:0}
#gemScreen.tup-w .gv-gem.one{visibility:hidden}
.tup-p{position:absolute;left:0;top:0;width:calc(200px*var(--z));padding:calc(10px*var(--z)) calc(8px*var(--z)) calc(9px*var(--z));border-radius:calc(14px*var(--z));background:linear-gradient(#2c2040,#1a1228);border:3px solid #120a1c;box-shadow:inset 0 0 0 1.5px var(--a),0 8px 18px rgba(0,0,0,.5);text-align:center;box-sizing:border-box;will-change:transform,opacity}
.tup-e{position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 2px var(--b);opacity:0}
.tup-g{position:relative;width:calc(84px*var(--z));height:calc(80px*var(--z));margin:0 auto}
.tup-g b{position:absolute;inset:0;display:grid;place-items:center}.tup-g b svg{width:calc(74px*var(--z));height:calc(74px*var(--z));overflow:visible}
.tup-g b.n{opacity:0}.tup-h{position:absolute;inset:calc(-14px*var(--z));border-radius:50%;background:radial-gradient(circle,var(--a),transparent 66%);opacity:0}.tup-h.n{background:radial-gradient(circle,var(--b),transparent 68%)}
.tup-s{position:absolute;left:50%;top:50%;width:12px;height:12px;margin:-6px;background:color-mix(in srgb,var(--a,#fff) 60%,#fff);clip-path:polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%);opacity:0}.tup-s.n{background:color-mix(in srgb,var(--b,var(--tb,#fff)) 55%,#fff)}
.tup-r{position:relative;height:calc(18px*var(--z));margin-top:calc(3px*var(--z));font:800 calc(13px*var(--z))/calc(18px*var(--z)) Inter,sans-serif;letter-spacing:.09em;text-transform:uppercase}
.tup-r span{position:absolute;left:0;right:0;top:0}.tup-r .o{color:var(--a)}.tup-r .n{color:var(--b);opacity:0}
.tup-n{font:700 calc(15px*var(--z))/1.25 Inter,sans-serif;color:#fff}
.tup-t,.tuc-t{display:inline-flex;align-items:center;gap:5px;color:#ffe2a0;font:700 13px/1 Inter,sans-serif}
.tup-t{margin-top:calc(6px*var(--z));font-size:calc(13px*var(--z))}.tup-t svg{width:calc(18px*var(--z));height:calc(18px*var(--z))}
.tuc-o{position:absolute!important;inset:auto;left:0!important;top:0!important;margin:0!important;transform:none!important;pointer-events:none!important;z-index:30;animation:none!important}
.card.tuc{overflow:visible}.card.cbhid>.tuc-o{visibility:hidden}
.tuc-f{position:absolute;inset:0;z-index:31;pointer-events:none}.tuc-f .l{position:absolute;left:-7px;right:-7px;bottom:-9px;height:26px;background:radial-gradient(50% 50% at 50% 50%,color-mix(in srgb,var(--tb) 35%,#fff),var(--tb) 45%,transparent);opacity:0}
.tuc-f .h{position:absolute;inset:-3px;border-radius:14px;box-shadow:0 0 0 3px var(--tb),0 0 20px var(--tb);opacity:0}
.tuc-f .b{position:absolute;inset:0;border-radius:12px;background:color-mix(in srgb,var(--tb) 45%,#fff);opacity:0}.tuc-f .w{position:absolute;inset:-4px;border-radius:16px;border:4px solid var(--tb);opacity:0}
.tuc-y{position:absolute;z-index:-1;width:380px;height:380px;pointer-events:none;opacity:0;background:repeating-conic-gradient(from 0deg,var(--tb) 0 9deg,transparent 15deg 30deg);-webkit-mask:radial-gradient(circle,#000 34%,transparent 70%);mask:radial-gradient(circle,#000 34%,transparent 70%)}
.tuc-t{position:absolute;left:50%;top:-38px;z-index:40;padding:5px 11px 5px 7px;border-radius:10px;background:#1d1428;border:2px solid #120a1c;box-shadow:inset 0 0 0 1.5px var(--tb);white-space:nowrap;pointer-events:none}.tuc-t svg{width:18px;height:18px}`;
  document.head.appendChild(st);
  return {gem, from, play, card, Q};
})();
