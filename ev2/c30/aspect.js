/* ===== Seitenverhaeltnis (06.12.): bei schmaleren Fenstern als 16:9 (4:3, 5:4, 16:10 ...) waechst die Buehne in die Hoehe statt Balken zu zeigen =====
   Buehne bleibt 1280 breit, die Hoehe ist 720 + EX (EX = 0 ab 16:9 -> dort ist alles pixelgleich wie vorher). --ex haengt am #stage.
   Alles, was unten verankert ist (Hand, Piles, Knoepfe, Dock), rutscht von selbst mit; oben verankerte Teile (Arena, Boden, Hintergrund) bekommen
   unten einen Anteil von EX. Rein optisch. */
const ASP_MAXEX = 320, ASP_ARENA = .8;
function aspEx(){ const a = innerWidth / Math.max(1, innerHeight); return a >= 1280 / 720 ? 0 : Math.max(0, Math.min(ASP_MAXEX, Math.round(1280 / a - 720))); }
function stageH(){ return 720 + (window.__aspEx || 0); }
stageScale = function(){ return Math.min(innerWidth / 1280, innerHeight / stageH()); };
function aspFit(){
  const ex = aspEx(), st = document.getElementById('stage'); if(!st) return;
  window.__aspEx = ex;
  st.style.setProperty('--ex', ex + 'px'); st.style.setProperty('--exa', Math.round(ex * ASP_ARENA) + 'px'); st.style.setProperty('--bk', (1 + Math.round(ex * ASP_ARENA) / 425).toFixed(5));
  st.style.height = (720 + ex) + 'px'; document.body.classList.toggle('tall', ex > 0);
  st.style.transform = `translate(-50%,-50%) scale(${stageScale()})`;
}
function aspZoom(){ return 1 + Math.min(.3, (window.__aspEx || 0) / 240 * .25); }   // Handkarten bei hoeherer Buehne groesser (Text lesbar)
function aspHand(){
  const hand = document.getElementById('hand'); if(!hand) return; const z = aspZoom(), n = hand.children.length;
  const m = Math.min(-7, (790 / z - n * 140) / (2 * Math.max(n, 1)));
  for(const el of hand.children){ if(!el.classList || !el.classList.contains('card')) continue;
    if(z > 1){ el.style.zoom = z; el.style.margin = `0 ${m}px`; } else if(el.style.zoom){ el.style.zoom = ''; } }
}
{ const _rh = renderHand; renderHand = function(){ const r = _rh.apply(this, arguments); try { aspHand(); } catch(e){} return r; }; }
addEventListener('resize', () => { aspFit(); aspHand(); }); aspFit();
{ const css = document.createElement('style'); css.id = 'aspCss'; css.textContent = `
body.tall #arena{height:calc(430px + var(--exa))}
body.tall #floor{top:calc(425px + var(--exa)) !important}
body.tall #wall{bottom:260px}
body.tall #wall .abg{height:calc(470px*var(--bk,1))}   /* 23.12.: gleicher Massstab wie der Boden (bgvar_fnm.js: bvFloorCss), Szene y 425 liegt immer an der Bodenkante */
`; document.head.appendChild(css); }
