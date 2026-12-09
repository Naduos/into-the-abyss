import json
W = json.load(open('/tmp/wrathart/arts_wrath.json'))
data = ',\n'.join(f'  w_{k}: `{v}`' for k, v in W.items())   # Präfix w_: sonst streicht artprune (ART_V2-Schlüssel) die Literale
js = '''/* ---------- Celestial Mage: eigene Wrath-Kartenbilder (09.12., Grafiker) ----------
   Für jede Karte, deren Wirkung sich im Wrath ändert (Heilung -> Schaden, Schutz/Buff -> Debuff, neue Bedingung),
   eine verdorbene Fassung des Normalbilds: gleiches Motiv, Gold -> rote/schwarze Glut, Risse mit Glutkern,
   glühende Augen, Blutstropfen, Dornen. Erzeugt aus dem Normalbild (Farbumsetzung) plus Zusätze je Motiv
   (Generator: tools/wrathart_gen.py). Reine Schadenskarten (+50 % im Wrath) bekommen kein eigenes Bild.
   Anzeige: makeCard legt die Wrath-Fassung als Ebene über das Normalbild (.wart in .cart-base).
   Zustand am Kartenelement: data-wart = on (fest, z. B. Wrath-Vorschau wrathprev.js), in/out (Überblendung,
   gesetzt von wfxApply in wrathfx.js, Verzögerung --wad, gleicher Takt wie die Glut-Korona). */
const WRATH_ART = {
''' + data + '''
};
for(const k in WRATH_ART) SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${WRATH_ART[k]}</svg>`;   // SVG.card_w_<Karte>
const wrathArtOf = c => c && WRATH_ART['w_' + c.key] ? SVG['card_w_' + c.key] : null;
{ const st = document.createElement('style'); st.textContent = `
.card .cart-base > .wart{position:absolute;inset:0;display:grid;place-items:center;opacity:0;pointer-events:none;will-change:opacity}
.card[data-wart=on] .wart{opacity:1}
.card[data-wart=on] .cart-base > .wbase{opacity:0}
.card[data-wart=in] .wart{animation:wartIn ${WFX_FADE}ms ease-out both;animation-delay:var(--wad,0ms)}
.card[data-wart=in] .cart-base > .wbase{animation:wartOut ${WFX_FADE}ms ease-out both;animation-delay:var(--wad,0ms)}
.card[data-wart=out] .wart{animation:wartOut ${WFX_FADE}ms ease-in both;animation-delay:var(--wad,0ms)}
.card[data-wart=out] .cart-base > .wbase{animation:wartIn ${WFX_FADE}ms ease-in both;animation-delay:var(--wad,0ms)}
@keyframes wartIn{from{opacity:0}to{opacity:1}}
@keyframes wartOut{from{opacity:1}to{opacity:0}}`;
  document.head.appendChild(st); }
{ const _mc = makeCard; makeCard = function(c){
    const el = _mc.apply(this, arguments);
    try {
      if(c && wrathArtOf(c) && !PREVIEW && inCombat()){
        const h = heroOfCard(c);
        if(h && h.spec === 'celestial' && h.m2 && !h.dead){
          const base = el.querySelector('.cart-base');
          if(base && !base.querySelector(':scope > .wart')){
            const b0 = base.firstElementChild; if(b0) b0.classList.add('wbase');
            base.insertAdjacentHTML('beforeend', `<div class="wart">${wrathArtOf(c)}</div>`);
            if(h.m2.wrath && wfxEffect(h, c, (el.querySelector('.cdesc') || {}).innerHTML)) el.dataset.wart = 'on';
          }
        }
      }
    } catch(e){}
    return el; }; }
'''
open('/home/claude/dev/ev2/c30/wrathart.js', 'w').write(js)
print(len(js))
