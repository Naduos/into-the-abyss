/* ===== 30.12. (Meldungen aus der Koop-Runde): Gem-Slots, Gold im Edelstein-Bildschirm, Melodien nach Fortissimo, Auswahl minimieren ===== */
/* 1. Kein freier Slot gilt immer: einzelne Huellen hoben die Absage auf (Value-Gem auf 71 Soulbinder-Karten, z. B. Spirit Veil) */
{ const _cs = canSocket; canSocket = function(c, g){
    if(c && g && !g.rune && c.key && CARDS[c.key]){ const n = slotsOf(cardD(c).rarity); if((c.gems || []).filter(x => x && !x.rune && x !== g && x.id !== g.id).length >= n) return 'No free slot'; }
    return _cs.apply(this, arguments); }; }

/* 2. Gold vom Mitspieler: offener Edelstein-Bildschirm und Laden rechnen sofort neu (Remove card, Preise) */
{ const _ex = execute; execute = async function(a){ const r = await _ex.apply(this, arguments);
    if(a && a.t === 'sendgold' && !PREVIEW && !(typeof FASTFWD !== 'undefined' && FASTFWD)) try {
      if($('#gemScreen').classList.contains('show')){ if(gsHero === a.to || gsHero === a.h) renderGemScreen(); }
      if(S.phase === 'post' && roomScreen.classList.contains('show') && roomScreen.classList.contains('shop')){ const u = S.uiHero; if(u && S.heroes[u] && S.post[u]) showShop(S.heroes[u], S.post[u]); }
      hudGold(); if(S.phase === 'event' && roomScreen.classList.contains('show')) showEvent();
    } catch(e){ console.error('sendgold', e); }
    return r; }; }

/* 3. Melody: Fortissimo NACH der Wahl holt den fehlenden Teil der laufenden Melodie sofort nach. Vorher zeigte die Leiste schon den
      neuen Wert (z. B. 4 Debuff-Stapel), gewirkt hatte aber nur der alte. */
{ const _ba = buffApply; buffApply = function(u, key){
    const on = key === 'sgForte' && u && u.spec === 'melody' && !u.dead && !sgRun(u).head && (u.sgMel || []).length, vor = on ? sgMelMult(u) : 0;
    const r = _ba.apply(this, arguments);
    if(on){ const n = sgMelMult(u) - vor; if(n > 0) for(const m of [...u.sgMel]) sgMelFire(u, m, n); }
    return r; }; }

/* 4. Pflicht-Auswahl im Kampf (Spirit, Fractured Halo) minimieren: Hand, Absichten und Schaden ansehen, spielen erst nach der Wahl */
(() => {
  const st = document.createElement('style'); st.id = 'mpkCss'; st.textContent = `
#m2Pick .mpk-min{position:absolute;right:12px;top:12px;height:32px;padding:0 12px 0 10px;display:flex;align-items:center;gap:7px;border-radius:9px;border:1.5px solid #5ad8c8;background:#14262a;color:#dffaf5;font:700 13px Nunito,Inter,sans-serif;cursor:pointer}
#m2Pick .mpk-min:hover{background:#1c363b;border-color:#9ff2e6}
#m2Pick .bmbox{position:relative}#m2Pick.mpk-has .bmbox{padding-top:56px}
#m2Pick.mpk-zu{inset:auto;left:50%;top:var(--mpy,64px);translate:-50% 0;background:none;display:block}
#m2Pick.mpk-zu .bmbox{display:none}
#mpkBar{display:none}
#m2Pick.mpk-zu #mpkBar{display:flex;align-items:center;gap:10px;padding:7px 8px 7px 14px;border-radius:13px;border:2px solid #5ad8c8;background:#1b1522;color:#fff;box-shadow:0 6px 18px rgba(0,0,0,.5);cursor:pointer;font:800 15px Nunito,Inter,sans-serif;white-space:nowrap}
#mpkBar .mpk-ic{display:flex;gap:4px}#mpkBar .mpk-ic svg{width:26px;height:26px;display:block}
#mpkBar .mpk-op{padding:6px 12px;border-radius:9px;background:#5ad8c8;color:#0c1d1c;font-weight:800}
#mpkBar:hover .mpk-op{background:#8ff0e2}
#mpkBar.nein{animation:mpkNein .32s ease}
@keyframes mpkNein{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}`; document.head.append(st);
  let zu = null;                                                             // Schluessel der gerade minimierten Auswahl
  const offen = () => { try { return inCombat() && heroList().find(x => x.m2pick && mine(x.id) && !x.dead); } catch(e){ return null; } };
  const stand = () => { const el = document.getElementById('m2Pick'); if(!el) return; const z = zu === el.dataset.k; el.classList.toggle('mpk-zu', z);
    if(z){ const hud = document.querySelector('.hud, #hud'), b = hud && hud.getBoundingClientRect(); el.style.setProperty('--mpy', (b && b.height && b.bottom < innerHeight * .3 ? b.bottom + 8 : 64) + 'px'); } };
  const klapp = z => { const el = document.getElementById('m2Pick'), h = offen(); if(!el || !h) return; zu = z ? el.dataset.k : null;
    if(z){ S.peek = null; S.peekPin = null; S.viewOverride = null; if(S.phase === 'hero' && S.active !== h.id && !h.turnDone) switchHero(h.id); else refreshUI(); }   // die Hand des Helden zeigen, der waehlt
    stand(); };
  const _sp = m2ShowPick; m2ShowPick = function(){ const r = _sp.apply(this, arguments); try {
    const el = document.getElementById('m2Pick'), h = offen(); if(!el || !h){ zu = null; return r; }
    if(el.dataset.mpk !== el.dataset.k){ el.dataset.mpk = el.dataset.k; el.classList.add('mpk-has'); const box = el.querySelector('.bmbox'), t = box.querySelector('h2').textContent;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'mpk-min b-sec'; b.textContent = 'View battlefield'; b.onclick = e => { e.stopPropagation(); klapp(true); }; box.append(b);
      let bar = el.querySelector('#mpkBar'); if(bar) bar.remove(); bar = document.createElement('div'); bar.id = 'mpkBar'; bar.setAttribute('role', 'button');
      bar.innerHTML = `<span>${t}</span><span class="mpk-ic">${[...box.querySelectorAll('.m2opt:not(.cur)>svg')].map(x => x.outerHTML).join('')}</span><span class="mpk-op">Choose</span>`; bar.onclick = e => { e.stopPropagation(); klapp(false); }; el.append(bar); }
    stand(); } catch(e){ console.error('mpk', e); } return r; };
  /* bis zur Wahl keine Karte spielen und keinen Zug beenden (alle eigenen Helden, wie beim offenen Fenster) */
  const _dp = dispatch; dispatch = function(a){
    if(a && zu && !PREVIEW && a.t !== 'm2pick' && a.h && mine(a.h) && S.phase === 'hero' && offen()){
      const b = document.getElementById('mpkBar'); if(b){ b.classList.remove('nein'); void b.offsetWidth; b.classList.add('nein'); }
      toast('Make your choice first.'); try { deselect(); } catch(e){} return; }
    return _dp.apply(this, arguments); };
})();

/* 7. Mirage Djinn (31.12.): nur der echte greift an, Trugbilder zaehlen beim eingehenden Schaden nicht mit (Anzeige war je Trugbild einmal zu hoch) */
{ const _if = incomingFor; incomingFor = function(h){ const L = S.enemies && S.enemies.some(o => o.mirage && !o.dead) ? S.enemies.filter(o => o.mirage && !o.dead && !o.intentDone) : null; if(!L || !L.length) return _if.apply(this, arguments);
    L.forEach(e => { e.intentDone = true; }); try { return _if.apply(this, arguments); } finally { L.forEach(e => { e.intentDone = false; }); } }; }
