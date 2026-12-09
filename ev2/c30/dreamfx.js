/* ===== Dreamcopy-Optik (02.12.): dunkel-lila Rauch, der auf der Karte liegt =====
   Nur Karten mit c.dwCopy (Klasse .dwcopy aus reverie.js). Zwei Ebenen:
   - .dwfx-b liegt HINTER dem Kartentext (z-index -1 im eigenen Stapelkontext): dichter Rauch auf dem Kartengrund.
   - .dwfx-f liegt ÜBER der Karte, aber per Maske nur am Rand: Rauchfahnen + dunkler Saum, Mitte bleibt frei.
   Bewegung nur über transform (GPU, keine Filter, keine Unschärfe); Rauchbild einmal per Canvas erzeugt. */
const DWFX_TEX = (() => {
  try {
    const N = 128, P = 8, cv = document.createElement('canvas'); cv.width = cv.height = N;
    const g = cv.getContext('2d'), im = g.createImageData(N, N);
    let sd = 7331; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const lat = []; for(let i = 0; i < 64 * 64; i++) lat.push(rnd());
    const sm = t => t * t * (3 - 2 * t);
    const vn = (x, y, per) => { const xi = Math.floor(x), yi = Math.floor(y), fx = sm(x - xi), fy = sm(y - yi);
      const L = (a, b) => lat[((b % per + per) % per) * 64 + ((a % per + per) % per)];
      const a = L(xi, yi), b = L(xi + 1, yi), c = L(xi, yi + 1), d = L(xi + 1, yi + 1);
      return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; };
    for(let y = 0; y < N; y++) for(let x = 0; x < N; x++){
      let v = 0, amp = .55, f = P / N, per = P;
      for(let o = 0; o < 4; o++){ v += amp * vn(x * f, y * f, per); amp *= .5; f *= 2; per *= 2; }
      const a = Math.max(0, Math.min(1, (v - .38) / .42)), k = (y * N + x) * 4;
      const hi = a * a; im.data[k] = 46 + 110 * hi; im.data[k + 1] = 12 + 70 * hi; im.data[k + 2] = 84 + 150 * hi; im.data[k + 3] = Math.round(255 * Math.min(1, a * 1.15) * .92);
    }
    g.putImageData(im, 0, 0); return cv.toDataURL('image/png');
  } catch(e){ return ''; }
})();
{ const st = document.createElement('style');
  st.textContent = `
.card.dwcopy{isolation:isolate}
.card.dwcopy>.cname,.card.dwcopy>.ctype,.card.dwcopy>.cdesc{position:relative;z-index:6}
.card.dwcopy>.cost{z-index:7}
.card.dwcopy .dwfx-b,.card.dwcopy .dwfx-f{position:absolute;inset:0;border-radius:9px;overflow:hidden;pointer-events:none;contain:strict}
.card.dwcopy .dwfx-b{z-index:-1;background:radial-gradient(ellipse 90% 70% at 50% 110%,rgba(60,14,104,.55),transparent 70%),radial-gradient(ellipse 80% 50% at 50% -10%,rgba(40,10,74,.45),transparent 70%)}
.card.dwcopy .dwfx-f{z-index:5;-webkit-mask-image:radial-gradient(ellipse 58% 54% at 50% 54%,rgba(0,0,0,.22) 40%,#000 100%);mask-image:radial-gradient(ellipse 58% 54% at 50% 54%,rgba(0,0,0,.22) 40%,#000 100%);
  box-shadow:inset 0 0 18px 5px rgba(24,4,46,.9),inset 0 0 3px 1px rgba(180,130,255,.35)}
.card.dwcopy .dwfx-b i,.card.dwcopy .dwfx-f i{--s:150px;position:absolute;left:0;top:0;width:calc(100% + var(--s));height:calc(100% + var(--s));background-image:var(--dwtex);background-size:var(--s) var(--s);will-change:transform;backface-visibility:hidden}
.card.dwcopy .dwfx-b i.a{opacity:.6;animation:dwfxA 15s linear infinite}
.card.dwcopy .dwfx-b i.b{--s:210px;opacity:.42;animation:dwfxB 21s linear infinite}
.card.dwcopy .dwfx-f i.a{--s:200px;opacity:.95;animation:dwfxB 17s linear infinite reverse}
.card.dwcopy .dwfx-f i.b{--s:110px;opacity:.7;animation:dwfxA 12s linear infinite reverse}
.card.dwcopy .dwfx-f i.w{left:0;top:-30%;width:100%;height:30%;background-image:none;background:linear-gradient(180deg,transparent,rgba(170,110,255,.16) 45%,rgba(120,60,220,.10) 55%,transparent);animation:dwfxW 6.5s ease-in-out infinite}
@keyframes dwfxA{from{transform:translate3d(0,0,0)}to{transform:translate3d(calc(-1 * var(--s)),calc(-1 * var(--s)),0)}}
@keyframes dwfxB{from{transform:translate3d(calc(-1 * var(--s)),0,0)}to{transform:translate3d(0,calc(-1 * var(--s)),0)}}
@keyframes dwfxW{0%{transform:translate3d(0,0,0);opacity:0}15%{opacity:1}70%{opacity:1}100%{transform:translate3d(0,460%,0);opacity:0}}
@media (prefers-reduced-motion:reduce){.card.dwcopy .dwfx-b i,.card.dwcopy .dwfx-f i{animation:none}}`;
  document.head.appendChild(st);
  if(DWFX_TEX) document.documentElement.style.setProperty('--dwtex', `url(${DWFX_TEX})`); }
{ const _mc = makeCard; makeCard = function(c){ const el = _mc.apply(this, arguments);
    try { if(c && c.dwCopy && el && !el.querySelector('.dwfx-b')){
      el.classList.add('dwcopy');
      const d = -((c.id || 0) % 7) * 1.7;                                   // jede Kopie startet an anderer Stelle (kein Gleichtakt)
      el.insertAdjacentHTML('afterbegin', `<div class="dwfx-b"><i class="a" style="animation-delay:${d}s"></i><i class="b" style="animation-delay:${d * 1.3}s"></i></div>`);
      el.insertAdjacentHTML('beforeend', `<div class="dwfx-f"><i class="a" style="animation-delay:${d}s"></i><i class="b" style="animation-delay:${d * .7}s"></i><i class="w" style="animation-delay:${d * .5}s"></i></div>`);
    } } catch(e){}
    return el; }; }
