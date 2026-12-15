/* Freischalt-Moment "Nightmare Unlocked" (Vorschau). nmUnlockShow() */
window.nmUnlockShow = function(){
  const old = document.getElementById('nmUnl'); if(old) old.remove();
  if(!document.getElementById('nmUnlCss')){ const st = document.createElement('style'); st.id = 'nmUnlCss'; st.textContent = `
#nmUnl{position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center;font-family:Inter,sans-serif;pointer-events:auto}
#nmUnl .u-dark{position:absolute;inset:-10%;background:radial-gradient(ellipse 60% 55% at 50% 46%,rgba(24,4,34,.9),rgba(8,2,12,.97) 60%,#040108 100%);opacity:0;transform:scale(1.25);animation:uDark 1.1s cubic-bezier(.3,0,.2,1) forwards}
@keyframes uDark{to{opacity:1;transform:scale(1)}}
#nmUnl .u-fog{position:absolute;inset:0;background:radial-gradient(ellipse 40% 30% at 50% 40%,rgba(170,40,230,.22),transparent 70%),radial-gradient(ellipse 30% 20% at 50% 100%,rgba(255,40,140,.16),transparent 70%);opacity:0;animation:uFade 1.6s ease .5s forwards,uBreath 5s ease-in-out 2.1s infinite alternate}
@keyframes uFade{to{opacity:1}}@keyframes uBreath{from{opacity:1}to{opacity:.65}}
#nmUnl .u-stage{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;margin-top:-20px}
#nmUnl .u-orb{position:relative;width:240px;height:240px}
#nmUnl .u-ring{position:absolute;inset:0;overflow:visible}
#nmUnl .u-ring .r{fill:none;stroke:#d870ff;stroke-width:1.4;stroke-dasharray:1 1;stroke-dashoffset:1;filter:drop-shadow(0 0 4px rgba(220,80,255,.9));animation:uDraw 1.3s cubic-bezier(.6,0,.3,1) forwards}
#nmUnl .u-ring .r2{stroke-width:.8;stroke-opacity:.7;animation-delay:1.25s}
#nmUnl .u-ring .r1{animation-delay:1s}
@keyframes uDraw{to{stroke-dashoffset:0}}
#nmUnl .u-rot{transform-origin:0 0;animation:uSpin 50s linear infinite}
@keyframes uSpin{to{transform:rotate(360deg)}}
#nmUnl .u-runes path{fill:none;stroke:#f0a0ff;stroke-width:1.5;stroke-linecap:round;filter:drop-shadow(0 0 3px rgba(240,100,255,.9))}
#nmUnl .u-runes{opacity:0;animation:uFade 1.2s ease 1.7s forwards}
#nmUnl .u-mote{position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px;border-radius:50%;background:radial-gradient(#fff0ff,#d050ff 45%,transparent 72%);opacity:0;
  animation:uMote 1.3s cubic-bezier(.55,0,.75,.4) forwards}
@keyframes uMote{0%{transform:translate(var(--x),var(--y)) scale(1.4);opacity:0}25%{opacity:1}92%{opacity:1}100%{transform:translate(0,0) scale(.3);opacity:0}}
#nmUnl .u-flash{position:absolute;left:50%;top:50%;width:120px;height:120px;margin:-60px;border-radius:50%;border:3px solid #f6c8ff;box-shadow:0 0 24px #d050ff,inset 0 0 18px #d050ff;opacity:0;animation:uWave 1.1s cubic-bezier(.2,.6,.3,1) 2.05s forwards}
#nmUnl .u-flash.b{animation-delay:2.25s;border-width:2px}
@keyframes uWave{0%{transform:scale(.4);opacity:0}15%{opacity:.9}100%{transform:scale(2.4);opacity:0}}
#nmUnl .u-glow{position:absolute;left:50%;top:50%;width:300px;height:300px;margin:-150px;border-radius:50%;background:radial-gradient(circle,rgba(230,70,255,.5),rgba(255,40,140,.18) 40%,transparent 66%);opacity:0;animation:uFade 1s ease 1.9s forwards}
#nmUnl .u-glow b{position:absolute;inset:0;border-radius:50%;background:inherit;animation:uPulse 2.8s ease-in-out 2.9s infinite}
@keyframes uPulse{0%,100%{opacity:0}50%{opacity:.8}}
#nmUnl .u-ico{position:absolute;left:50%;top:50%;width:132px;height:132px;margin:-66px;opacity:0;transform:scale(.45);filter:blur(10px) brightness(2);animation:uIco 1.1s cubic-bezier(.2,.8,.3,1.15) 1.95s forwards}
@keyframes uIco{60%{filter:blur(0) brightness(1.3)}to{opacity:1;transform:scale(1);filter:blur(0) brightness(1) drop-shadow(0 0 18px rgba(230,70,255,.8))}}
#nmUnl .u-ico i{display:block;width:100%;height:100%;animation:uFloat 4s ease-in-out 3.1s infinite}
@keyframes uFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
#nmUnl .u-k{margin-top:6px;font:800 13px Inter,sans-serif;letter-spacing:6px;text-transform:uppercase;color:#d890ff;text-shadow:0 0 10px rgba(210,80,255,.7),0 2px 3px #000;opacity:0;animation:uUp .8s ease 2.5s forwards}
#nmUnl h1{margin:6px 0 0;font:800 50px Cinzel,serif;color:#ffd8f6;text-shadow:0 0 22px rgba(255,60,200,.7),0 0 46px rgba(160,30,255,.45),0 3px 0 #0a0614;display:flex;gap:.02em}
#nmUnl h1 span{display:inline-block;opacity:0;transform:translateY(14px);filter:blur(6px);animation:uLet .7s cubic-bezier(.2,.7,.3,1) forwards}
@keyframes uLet{to{opacity:1;transform:none;filter:blur(0)}}
@keyframes uUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
#nmUnl .u-runel{display:flex;align-items:center;gap:10px;margin:12px 0 10px;opacity:0;animation:uUp .8s ease 3.3s forwards}
#nmUnl .u-runel i{width:150px;height:1px;background:linear-gradient(90deg,transparent,#a050d0,transparent)}#nmUnl .u-runel b{width:8px;height:8px;transform:rotate(45deg);background:#e070ff;box-shadow:0 0 8px #e070ff}
#nmUnl p{margin:3px 0;font-size:17px;line-height:1.45;color:#e2d4ee;text-shadow:0 2px 4px #000;opacity:0;animation:uUp .9s ease forwards}
#nmUnl p.l1{animation-delay:3.45s;font-style:italic;color:#e8c8ff}#nmUnl p.l2{animation-delay:3.85s}
#nmUnl p b{color:#f0a8ff}
#nmUnl .u-btn{margin-top:22px;font:800 17px Cinzel,serif;color:#fff;padding:10px 30px;border-radius:10px;border:2px solid #0a0614;cursor:pointer;
  background:linear-gradient(#9a3ac0,#5a1478 60%,#3a0a50);box-shadow:0 0 0 2px #c060f0 inset,0 4px 0 #1e0628,0 0 22px rgba(210,70,255,.45);text-shadow:0 2px 0 #0a0614;opacity:0;animation:uUp .8s ease 4.4s forwards}
#nmUnl .u-btn:hover{filter:brightness(1.15)}
#nmUnl .u-emb{position:absolute;inset:0;overflow:hidden;pointer-events:none;opacity:0;animation:uFade 2s ease 2.2s forwards}
#nmUnl .u-emb i{position:absolute;bottom:-12px;width:5px;height:5px;border-radius:50%;background:radial-gradient(#ffd0ff,#b040ff 55%,transparent 72%);animation:uRise linear infinite}
@keyframes uRise{0%{transform:translate(0,0);opacity:0}15%{opacity:.9}100%{transform:translate(var(--dx),-760px);opacity:0}}
#nmUnl.out{animation:uOut .6s ease forwards}@keyframes uOut{to{opacity:0}}
`; document.head.appendChild(st); }
  const runes = ['M0 -6V6M-4 -2L4 2', 'M-4 -5L4 5M4 -5L-4 5', 'M-4 5L0 -6L4 5M-2.5 1H2.5', 'M-4 -4H4L-4 4H4', 'M0 -6L4 0L0 6L-4 0Z', 'M-4 -6V6M-4 0L4 -6M-4 0L4 6'];
  let rr = ''; for(let i = 0; i < 10; i++){ const a = i * 36; rr += `<g transform="rotate(${a}) translate(0 -104) rotate(${-a})"><path d="${runes[i % 6]}"/></g>`; }
  let mo = ''; for(let i = 0; i < 22; i++){ const a = i * 2.39996, d = 170 + (i * 37) % 120; mo += `<i class="u-mote" style="--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d).toFixed(0)}px;animation-delay:${(.55 + (i % 7) * .09).toFixed(2)}s"></i>`; }
  let em = ''; for(let i = 0; i < 26; i++){ const d = 6 + (i * 7) % 6; em += `<i style="left:${2 + (i * 37) % 96}%;animation-duration:${d}s;animation-delay:${-(i * 1.3) % d}s;--dx:${(i % 5 - 2) * 18}px"></i>`; }
  const T = 'Nightmare Unlocked'; let h = ''; [...T].forEach((c, i) => { h += `<span style="animation-delay:${(2.55 + i * .035).toFixed(3)}s">${c === ' ' ? '&nbsp;' : c}</span>`; });
  const el = document.createElement('div'); el.id = 'nmUnl';
  el.innerHTML = `<i class="u-dark"></i><i class="u-fog"></i><div class="u-emb">${em}</div>
    <div class="u-stage"><div class="u-orb"><i class="u-glow"><b></b></i>
      <svg class="u-ring" viewBox="-120 -120 240 240"><g class="u-rot"><circle r="112" class="r r1" pathLength="1"/><circle r="96" class="r r2" pathLength="1"/><g class="u-runes">${rr}</g></g></svg>
      ${mo}<i class="u-flash"></i><i class="u-flash b"></i><div class="u-ico"><i>${typeof diffIcon === 'function' ? diffIcon('nightmare') : ''}</i></div></div>
      <div class="u-k">New difficulty</div><h1>${h}</h1>
      <div class="u-runel"><i></i><b></b><i></i></div>
      <p class="l1">Ommathra has fallen, but the Abyss still dreams of you.</p>
      <p class="l2">A new difficulty awaits in hero selection: <b>Nightmare</b>.</p>
      <button class="u-btn b-no">Enter the Nightmare</button></div>`;
  document.body.appendChild(el);
  el.querySelector('.u-btn').onclick = () => { el.classList.add('out'); setTimeout(() => el.remove(), 650); };
  return el;
};
