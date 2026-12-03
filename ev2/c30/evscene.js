/* Event-Fenster ohne eigene Szenen-Ebene (z. B. Anomalie innen: Karten verwandeln) bekommen die Szene ihres Events
   als abgedunkelten, weichgezeichneten Hintergrund (CSS: #roomScreen.evs-on in ev2/style.css). Gilt fuer jedes Event mit EVBG/EVBG2-Szene. */
function evSceneBack(t){
  if(!t || roomScreen.querySelector(':scope > .evx-bg')) return;
  const f = (typeof EVBG2 !== 'undefined' && EVBG2[t]) || (typeof EVBG !== 'undefined' && EVBG[t]); if(!f) return;
  let svg = ''; try { svg = f(); } catch(e){ return; }
  roomScreen.insertAdjacentHTML('afterbegin', `<div class="evx-bg evs-back" data-t="${t}">${svg}</div><div class="evs-shade"></div>`);
  roomScreen.classList.add('evs-on');
}
if(typeof showEventWork === 'function'){ const _evsWork = showEventWork; showEventWork = function(ev){ const r = _evsWork.apply(this, arguments); try { evSceneBack(ev && ev.type); } catch(e){} return r; }; }
