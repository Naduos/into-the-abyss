/* ---------- Gem-Screen: Vorschau (Karte mit eingesetztem Gem) auch beim Ziehen eines Gems ---------- */
let gdWrap = null;
function gdRestore(){
  const w = gdWrap; gdWrap = null; if(!w || !w.isConnected) return;
  const old = w.querySelector('.card.gx-pv'); if(!old) return;
  const h = S.heroes[gsHero], c = h && h.deck.find(x => String(x.id) === w.dataset.cid);
  if(c) w.replaceChild(makeCard(c), old);
  hideKeywords();
}
function gdMove(e){
  if(!gxDrag){ if(gdWrap) gdRestore(); return; }
  const el = document.elementFromPoint(e.clientX, e.clientY), w = el && el.closest('#gsDeck .gs-wrap.ok');
  if(w === gdWrap) return;
  gdRestore();
  if(!w || gsMode !== 'socket') return;
  const h = S.heroes[gsHero], gem = h && h.gems.find(x => x.id === gsSel), c = h && h.deck.find(x => String(x.id) === w.dataset.cid);
  if(!gem || !c) return;
  const old = w.querySelector('.card'); if(!old) return;
  const pv = makeCard(gem.rune ? {...c, rune:gem} : {...c, gems:[...c.gems, gem]}); pv.classList.add('gx-pv');
  w.replaceChild(pv, old); gdWrap = w;
}
addEventListener('pointermove', gdMove);
addEventListener('pointerup', () => setTimeout(gdRestore, 0));
addEventListener('pointercancel', () => setTimeout(gdRestore, 0));
