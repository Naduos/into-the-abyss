/* ==== Into the Abyss: Bildschirm-Uebergaenge (Version 3: kaum merklich, eingebaut 20.12.) ====
 API (unveraendert zu Entwurf 2)
   scrTrans(kind, fn, opt)  Abblenden -> fn() -> warten bis neuer Bildschirm steht -> Aufblenden. Promise.
       kind: fight | elite | event | shop | camp | map | vote | menu | boss | biome
       opt.until: () => bool   Aufblenden erst, wenn der neue Bildschirm steht (max. opt.maxWait ms, Std. 700)
   scrPop(el, opt)          Overlay oeffnen: Opacity + winzige Skalierung, 150 ms
   scrClose(el, fn, opt)    Overlay schliessen: 150 ms ausblenden, dann fn()
   scrBusy()                true, solange die Eingabe gesperrt ist (nur in der Abblend-Phase)
 Ablauf: eine einfarbige dunkle Ebene, keine Farben/Raender/Formen, keine Toene.
   Raeume/Karte/Abstimmung: 170 ms ab auf 92 %, ~30 ms halten, 230 ms auf  (~430 ms)
   Menue:                   150 ms ab auf 85 %, 200 ms auf                  (~370 ms)
   Boss/Biom:               220 ms ab auf 100 %, ~70 ms halten, 260 ms auf (~550 ms)
 Bei FASTFWD/PREVIEW (gxOff) oder OPT.noFx: fn() sofort, keine Ebene.
*/
(function(){
const ST = window.ST_TRANS = {active:null};
const K = () => { try { return Math.max(.6, Math.min(1, 1 / (OPT.speed || 1))); } catch(e){ return 1; } };
const off = () => { try { return (typeof gxOff === 'function' && gxOff()) || OPT.noFx; } catch(e){ return false; } };
// Stufen: [ab ms, Deckkraft, halten ms, auf ms]
const PRESET = {room:[170, .92, 30, 230], menu:[150, .85, 0, 200], big:[220, 1, 70, 260]};
const presetOf = k => (k === 'boss' || k === 'biome') ? PRESET.big : k === 'menu' ? PRESET.menu : PRESET.room;
function layer(){
  let L = document.getElementById('scrTrans');
  if(!L){ L = document.createElement('div'); L.id = 'scrTrans'; document.body.appendChild(L); }
  return L;
}
const wait = ms => new Promise(r => setTimeout(r, ms));
const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
async function until(fn, max){ if(!fn) return; const t0 = Date.now(); while(Date.now() - t0 < max){ try { if(fn()) return; } catch(e){} await wait(16); } }

// Kommt waehrend des Abblendens ein weiterer Wechsel, wird nur fn angehaengt (kein Doppel-Flackern).
window.scrTrans = function(kind, fn, opt = {}){
  fn = fn || (() => {});
  if(off()){ try { fn(); } catch(e){ console.error(e); } return Promise.resolve(); }
  const cur = ST.active;
  if(cur && !cur.ran){ cur.fns.push(fn); if(opt.until) cur.until = opt.until; return cur.done; }
  if(cur && cur.ran){ try { fn(); } catch(e){ console.error(e); } return cur.done; }
  const job = {kind, fns:[fn], ran:false, until:opt.until, maxWait:opt.maxWait || 700};
  job.done = run(job).catch(e => console.error('scrTrans', e))
    .finally(() => { if(ST.active === job) ST.active = null; const L = layer(); L.className = ''; L.innerHTML = ''; });
  ST.active = job;
  return job.done;
};
window.scrBusy = () => !!(ST.active && !ST.active.unlocked);

async function run(job){
  const k = job.kind === 'boss' || job.kind === 'biome' ? Math.max(.8, K()) : K();
  const [tOut, peak, tHold, tIn] = presetOf(job.kind).map((v, i) => i === 1 ? v : v * k);
  const L = layer(); L.innerHTML = '<div class="st-veil"></div>'; L.className = 'on lock';
  const v = L.firstChild;
  // weiche Ease-in beim Abblenden, weiche Ease-out beim Aufblenden
  v.animate([{opacity:0}, {opacity:peak}], {duration:tOut, easing:'cubic-bezier(.4,0,.6,1)', fill:'forwards'});
  await wait(tOut);
  for(const f of job.fns){ try { f(); } catch(e){ console.error(e); } }
  job.ran = true;
  await frame();
  await until(job.until, job.maxWait);   // erst aufdecken, wenn der neue Bildschirm steht
  await frame();
  if(tHold) await wait(tHold);
  job.unlocked = true; L.classList.remove('lock');
  v.animate([{opacity:peak}, {opacity:0}], {duration:tIn, easing:'cubic-bezier(.25,.1,.25,1)', fill:'forwards'});
  await wait(tIn);
}


/* Einblenden ohne Verzoegerung der Spiellogik: dunkle Ebene startet sofort und blendet auf. Sperrt keine Eingabe. */
let lastIn = 0;
window.scrIn = function(kind){
  if(off() || ST.active || Date.now() - lastIn < 350) return;
  lastIn = Date.now();
  const k = (kind === 'boss' || kind === 'biome') ? Math.max(.8, K()) : K();
  const [, peak, , tIn] = presetOf(kind);
  const L = layer(); L.innerHTML = '<div class="st-veil"></div>'; L.className = 'on';
  const v = L.firstChild;
  const a = v.animate([{opacity:peak * .9}, {opacity:0}], {duration:tIn * 1.2 * k, easing:'cubic-bezier(.25,.1,.25,1)', fill:'forwards'});
  const tok = lastIn;
  const fin = () => { if(!ST.active && lastIn === tok){ L.className = ''; L.innerHTML = ''; } };
  a.onfinish = fin; setTimeout(fin, tIn * 1.2 * k + 300);
};

/* Overlays: nur Opacity + winzige Skalierung */
window.scrPop = function(el, opt = {}){
  if(!el || off()) return;
  const panel = opt.panel ? el.querySelector(opt.panel) : null;
  el.classList.remove('st-pop-bgout'); void el.offsetWidth;
  el.classList.add('st-pop-bg');
  if(panel){ panel.classList.remove('st-pop-in'); void panel.offsetWidth; panel.classList.add('st-pop-in'); }
  setTimeout(() => { el.classList.remove('st-pop-bg'); if(panel) panel.classList.remove('st-pop-in'); }, 180);
};
window.scrClose = function(el, fn, opt = {}){
  if(!el || off() || !el.classList.contains('show')){ fn && fn(); return; }
  el.classList.add('st-pop-bgout');
  setTimeout(() => { el.classList.remove('st-pop-bgout'); fn && fn(); }, 150);
};

/* ---- Einhaengen in die Bildschirmwechsel (rein lokal, kein dispatch) ---- */
const shown = id => { const e = document.getElementById(id); return !!(e && e.classList.contains('show')); };
function hookIn(fn, pre){
  return function(...a){ try { pre.apply(this, a); } catch(e){} return fn.apply(this, a); };
}
try {
  if(typeof showHeroSelect === 'function') showHeroSelect = hookIn(showHeroSelect, () => { const e = document.getElementById('heroSelect') || document.querySelector('.herosel'); if(!(e && e.classList.contains('show'))) scrIn('menu'); });
  if(typeof showOverlay === 'function') showOverlay = hookIn(showOverlay, () => { if(!shown('overlay')) scrIn('menu'); });
  if(typeof showGemScreen === 'function') showGemScreen = hookIn(showGemScreen, () => { if(!shown('gemScreen')) scrIn('menu'); });
  if(typeof showBiomeIntro === 'function') showBiomeIntro = hookIn(showBiomeIntro, () => { if(!shown('biomeIntro')) scrIn('biome'); });
  if(typeof startFight === 'function') startFight = hookIn(startFight, k => scrIn(k === 'boss' ? 'boss' : 'room'));
  if(typeof bvShow === 'function') bvShow = hookIn(bvShow, () => { if(typeof roomScreen !== 'undefined' && !roomScreen.classList.contains('evx-bossvote')) scrIn('room'); });
  if(typeof showDeeperChoice === 'function') showDeeperChoice = hookIn(showDeeperChoice, () => { if(!(S.phase === 'deeper' && (shown('overlay') || roomScreen.classList.contains('show') && roomScreen.classList.contains('evx-bossvote')))) scrIn('room'); });   // nicht nach jeder Stimme
  if(typeof showCamp === 'function') showCamp = hookIn(showCamp, () => { if(!roomScreen.classList.contains('cpx')) scrIn('room'); });   // schon am Feuer: kein erneutes Abdunkeln
  if(typeof showShop === 'function') showShop = hookIn(showShop, () => { if(!(typeof roomScreen !== 'undefined' && roomScreen.classList.contains('show') && roomScreen.classList.contains('sms'))) scrIn('room'); });   // 24.12.: nur beim Betreten, nicht nach jedem Kauf
  if(typeof showEvent === 'function') { let auf = ''; const key = () => S.event ? [S.runId, S.biomeIdx, S.room, S.event.type].join('|') : ''; showEvent = hookIn(showEvent, () => { const k = key(), da = k === auf && NET.lateJoin || k === auf && roomScreen.classList.contains('show') && /\bevent\b/.test(roomScreen.className); auf = k; if(!da && !shown('evScreen') && !/evx/.test(roomScreen.className)) scrIn('room'); }); }   // 26.12.: steht dieses Event schon da (Anomaly, Forge …), kein Abdunkeln bei Aktionen, auch nicht von Mitspielern
  if(typeof enterRoom === 'function') enterRoom = hookIn(enterRoom, t => { if(t === 'event' || t === 'camp' || t === 'shop') scrIn('room'); });
  if(typeof showMap === 'function'){
    const _sm = showMap;
    showMap = function(){
      const first = !(typeof roomScreen !== 'undefined' && roomScreen.classList.contains('map'));
      const r = _sm.apply(this, arguments);
      try {
        if(first) scrIn('room');
        if(typeof roomScreen !== 'undefined') roomScreen.querySelectorAll('.door').forEach(b => {
          const o = b.onclick; if(!o) return;
          b.onclick = function(ev){
            if(typeof decider === 'function' && !decider()) return o.call(this, ev);
            return scrTrans('room', () => o.call(this, ev), {until: () => !roomScreen.classList.contains('map'), maxWait:500});
          };
        });
      } catch(e){}
      return r;
    };
  }
  // Titel -> Heldenwahl, Deck-Overlay: Klassenwechsel beobachten
  const vw = document.getElementById('viewer');
  if(vw) new MutationObserver(() => { if(vw.classList.contains('show') && !vw._stShown){ vw._stShown = 1; scrPop(vw, {panel:'.vpanel'}); } else if(!vw.classList.contains('show')) vw._stShown = 0; }).observe(vw, {attributes:true, attributeFilter:['class']});
} catch(e){ console.error('scrTrans hooks', e); }
})();
