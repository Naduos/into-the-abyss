/* ===== 15.12. Achievements-Reiter: Reihenfolge Nightmare, Abyssal, Eternal. Eternal (x3.5) als gesteigertes Abyssal: Gold-Violett, rotierendes Achtstern-Siegel,
   wandernder Glanz, funkelnde Sterne (nur transform/opacity). Schrift wie Abyssal (nicht kursiv). ===== */
(function(){
  /* 15.12. Nutzer: Reihenfolge am Ende Nightmare, Abyssal, Eternal */
  try { ['nightmare', 'abyssal', 'eternal'].forEach(id => { const i = ACH_CATS.findIndex(c => c.id === id); if(i >= 0) ACH_CATS.push(ACH_CATS.splice(i, 1)[0]); }); } catch(e){}
  const st = document.createElement('style'); st.textContent = `
#achWin .ach-tab.etn{color:#ffe08a;background:radial-gradient(circle at 50% 50%,rgba(255,196,60,.3),transparent 58%),radial-gradient(circle at 18% 20%,rgba(170,90,255,.38),transparent 55%),radial-gradient(circle at 85% 90%,rgba(120,50,230,.4),transparent 55%),linear-gradient(#2a1450,#120626);border-left:1px solid #6a3ab0;box-shadow:inset 0 0 14px rgba(190,120,255,.35),inset 0 1px 0 rgba(255,224,138,.35),inset 0 -1px 0 rgba(255,196,60,.4);text-shadow:0 0 6px rgba(255,200,80,.55),0 1px 1px #000}
#achWin .ach-tab.etn em{font-style:normal;font-size:11px;color:#fff0b0}
#achWin .ach-tab.etn span{color:#c8a8ec}
#achWin .ach-tab.etn::before{content:'';position:absolute;top:-10%;bottom:-10%;left:-40%;width:34%;background:linear-gradient(100deg,transparent,rgba(255,236,170,.5),transparent);transform:translateX(0) skewX(-18deg);animation:achEtSw 5.5s ease-in-out infinite;pointer-events:none}
@keyframes achEtSw{0%,55%{transform:translateX(0) skewX(-18deg);opacity:0}62%{opacity:1}100%{transform:translateX(480%) skewX(-18deg);opacity:0}}
#achWin .ach-etsig{position:absolute;left:50%;top:50%;width:34px;height:34px;margin:-17px 0 0 -17px;opacity:.45;pointer-events:none;animation:achPent 30s linear infinite reverse}
#achWin .ach-etsig *{fill:none;stroke:#ffc83c;stroke-width:2.2;stroke-linejoin:round}
#achWin .ach-etsig .th{stroke:#c08aff;stroke-width:1.2}
#achWin .ach-ets{position:absolute;width:4px;height:4px;border-radius:50%;background:#fff4c0;box-shadow:0 0 6px 2px rgba(255,210,90,.9);opacity:0;pointer-events:none;animation:achEtTw 3.2s ease-in-out infinite}
#achWin .ach-ets:nth-of-type(1){left:14%;top:26%}
#achWin .ach-ets:nth-of-type(2){left:80%;top:62%;animation-delay:-1.1s;background:#e8d0ff;box-shadow:0 0 6px 2px rgba(190,120,255,.9)}
#achWin .ach-ets:nth-of-type(3){left:48%;top:12%;animation-delay:-2.1s}
@keyframes achEtTw{0%,100%{opacity:0;transform:scale(.4)}50%{opacity:1;transform:scale(1.3)}}
#achWin .ach-tab.etn:hover{color:#fff2c0;background:radial-gradient(circle at 50% 50%,rgba(255,196,60,.4),transparent 58%),radial-gradient(circle at 18% 20%,rgba(170,90,255,.5),transparent 55%),linear-gradient(#3a1c70,#1a0a38)}
#achWin .ach-tab.etn:hover .ach-etsig{opacity:.7}
#achWin .ach-tab.etn.on{color:#fffbe8;background:radial-gradient(circle at 50% 50%,rgba(255,230,140,.55),transparent 60%),linear-gradient(#8a4ae0,#3c1a80);box-shadow:inset 0 0 16px rgba(255,220,120,.4),inset 0 1px 0 rgba(255,255,255,.25),inset 0 -2px 0 #ffd24a}
#achWin .ach-tab.etn.on span{color:#f0e0ff}
#achWin .ach-tab.etn.on .ach-etsig{opacity:.55}
`; document.head.appendChild(st);
  const SIG = '<svg class="ach-etsig" viewBox="-50 -50 100 100" aria-hidden="true"><circle r="45"/><circle r="38" class="th"/><path d="M-26 -26H26V26H-26Z"/><path d="M0 -37L37 0L0 37L-37 0Z"/></svg><i class="ach-ets"></i><i class="ach-ets"></i><i class="ach-ets"></i>';
  const _r = achRender;
  achRender = function(){ const r = _r.apply(this, arguments);
    try { const b = document.querySelector('#achWin .ach-tab[data-c="eternal"]'); if(b && !b.classList.contains('etn')){ b.classList.add('etn'); b.insertAdjacentHTML('afterbegin', SIG); } } catch(e){}
    return r; };
})();
