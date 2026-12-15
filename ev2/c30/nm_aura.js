/* 15.12. */ // Nightmare: dezente Partikel-Aura fuer Gegner mit Affix (Entwurf Agent affixe, 15.12.). Nur transform/opacity animiert.
// Einbau: nmAuraOn(e) nach buildUnit/nmApply aufrufen, nmAuraOff(e) bei Tod/Entfernen des Affixes. Kategorie aus dem Affix (cat).
(function(){
const NM_AURA_COL = {offense:'255,106,74', status:'150,224,74', team:'255,170,60', defense:'90,200,255', position:'184,154,255'};
const css = document.createElement('style');
css.textContent = `
.unit.nmx .sprite{isolation:isolate}
/* leichter Schatten-Hauch auf dem Gegner (statisch, kein animierter Filter) */
.nm-aura .nm-halo{position:absolute;left:-6%;right:-6%;top:6%;bottom:-2%;border-radius:50%;background:radial-gradient(closest-side,rgba(110,30,170,.30),rgba(var(--nmc),.10) 62%,rgba(var(--nmc),0));opacity:.9;animation:nmFloor 4.4s ease-in-out infinite;z-index:-1}
.nm-aura{position:absolute;left:50%;bottom:0;width:86%;height:92%;transform:translateX(-50%);pointer-events:none;z-index:2}
.nm-aura .nm-floor{z-index:-1}
.unit.dead .nm-aura{display:none}
/* Bodenschimmer: Ellipse unter den Fuessen, atmet langsam */
.nm-aura .nm-floor{position:absolute;left:8%;right:8%;bottom:-4%;height:14%;border-radius:50%;
  background:radial-gradient(closest-side,rgba(50,0,80,.85),rgba(130,40,200,.5) 50%,rgba(var(--nmc),0));opacity:.75;animation:nmFloor 3.6s ease-in-out infinite}
/* Partikel: kleine Funken, steigen langsam auf und verblassen */
.nm-aura .nm-mote{position:absolute;bottom:var(--b,8%);width:11px;height:11px;margin-left:-5.5px;border-radius:50%;opacity:0;
  background:radial-gradient(circle,#fff4ff 0,#fff4ff 18%,rgba(190,110,255,1) 34%,rgba(var(--nmc),.75) 52%,rgba(var(--nmc),0) 74%);
  animation:nmMote var(--dur,4s) cubic-bezier(.3,.1,.6,1) infinite;animation-delay:var(--del,0s)}
.nm-aura .nm-mote.v{background:radial-gradient(circle,rgba(255,240,255,.95) 0,rgba(180,90,255,.9) 35%,rgba(180,90,255,0) 72%)}
.unit.boss .nm-aura .nm-mote{width:12px;height:12px;margin-left:-6px}
.unit.boss .nm-aura .nm-floor{opacity:.7;height:13%}
@keyframes nmMote{0%{opacity:0;transform:translate(0,0) scale(.6)}18%{opacity:.95}60%{opacity:.6}100%{opacity:0;transform:translate(var(--dx,0px),calc(var(--rise,60px) * -1)) scale(.35)}}
@keyframes nmFloor{0%,100%{opacity:.55;transform:scaleX(.94)}50%{opacity:.85;transform:scaleX(1.04)}}
`;
document.head.appendChild(css);
// Gegner bekommt Aura. n Partikel: normal 5, Elite 6, Boss 9 (bei vielen Gegnern bleibt es ruhig).
window.nmAuraOn = function(e){
  if(!e || !e.el || e.el.querySelector('.nm-aura')) return;
  const A = (typeof NM_AFX_D !== 'undefined' && e.nmAfx && NM_AFX_D[e.nmAfx[0]]) || {}, col = NM_AURA_COL[A.cat] || '184,154,255';
  const sp = e.el.querySelector('.sprite'); if(!sp) return;
  e.el.classList.add('nmx'); e.el.style.setProperty('--nmc', col);
  const n = e.boss ? 9 : e.elite ? 6 : 5, a = document.createElement('div'); a.className = 'nm-aura';
  let h = '<i class="nm-halo"></i><i class="nm-floor"></i>';
  for(let i = 0; i < n; i++){
    const x = 10 + (i + .5) * 80 / n + (Math.random() * 8 - 4), dur = 3.4 + Math.random() * 1.8;
    h += `<i class="nm-mote${i % 3 === 2 ? ' v' : ''}" style="left:${x.toFixed(1)}%;--dur:${dur.toFixed(2)}s;--del:${(-Math.random() * dur).toFixed(2)}s;--rise:${(e.boss ? 130 : 85) + Math.random() * 50 | 0}px;--dx:${(Math.random() * 24 - 12) | 0}px;--b:${(4 + Math.random() * 30) | 0}%"></i>`;
  }
  a.innerHTML = h; sp.insertBefore(a, sp.firstChild);
};
window.nmAuraOff = function(e){ if(!e || !e.el) return; e.el.classList.remove('nmx'); e.el.querySelectorAll('.nm-aura').forEach(x => x.remove()); };
})();
