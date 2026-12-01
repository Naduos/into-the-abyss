# 29.11.: Titelbildschirm neu – Helden an der Kante des Abgrunds, Monster im Schlund, aufgeräumtes Menü.
# Behalten: Wolken, Mond, Sterne, Raben, Meteore, Blitze, das Monster, das manchmal im Vordergrund auftaucht.

# --- Hintergrund: Berge/Boden durch Horizont mit den 4 Biomen, Boden und Schlund ersetzen ---
a = s.index('    <path d="M0 360 L120 300 L210 340 L330 270')
b = s.index('    <g>RAVENS</g>')
s = s[:a] + r"""    ${tiGround()}
""" + s[b:]

# --- Monster in eine eigene Vordergrund-Ebene (vor den Helden) verschieben ---
m0 = s.index('    <g transform="translate(250 0)"><g><animateTransform attributeName="transform" type="translate" values="0 380;')
m1 = s.index('    <path class="flashfx" d="M180 80')
MON = s[m0:m1]
NEW_MON = r'''    <g id="tiMonPos" opacity="0"><g id="tiMonRise"><g transform="translate(-150 -790)">
      <path d="M-40 1400 L-40 790 Q-70 560 -10 480 Q60 400 150 410 Q250 420 300 500 Q350 580 330 790 L330 1400Z" fill="#06040c" stroke="#1a1030" stroke-width="3"/>
      <path d="M-20 790 Q-60 640 -110 620 Q-90 700 -60 790 L-60 1400 L-20 1400Z M300 790 Q350 640 410 630 Q380 700 350 790 L350 1400 L300 1400Z" fill="#06040c"/>
      <path d="M60 600 Q40 680 70 790 V1400 M110 610 Q100 690 120 790 V1400 M180 610 Q200 690 180 790 V1400 M230 600 Q260 680 240 790 V1400" stroke="#0e0818" stroke-width="16" fill="none" stroke-linecap="round"/>
      <g id="tiMonEyes" style="transform-box:fill-box;transform-origin:50% 50%">
        <ellipse cx="90" cy="520" rx="26" ry="18" fill="#ffd84a"/><ellipse cx="90" cy="520" rx="5" ry="16" fill="#000"/>
        <ellipse cx="200" cy="515" rx="30" ry="20" fill="#ffd84a"/><ellipse cx="200" cy="515" rx="6" ry="18" fill="#000"/>
        <ellipse cx="148" cy="470" rx="12" ry="9" fill="#ffd84a" opacity=".8"/><ellipse cx="148" cy="470" rx="3" ry="8" fill="#000"/></g>
      <ellipse cx="90" cy="520" rx="44" ry="32" fill="#ffd84a" opacity=".12"/><ellipse cx="200" cy="515" rx="48" ry="34" fill="#ffd84a" opacity=".12"/>
    </g></g></g>
'''
s = s[:m0] + s[m1:]

# --- Vordergrund + Menü ---
f0 = s.index('  <div class="ti-front">')
f1 = s.index("  </div>`.replace('<g>RAVENS</g>'")
s = s[:f0] + r"""  <div class="ti-stage" id="tiStage"></div>
  <svg class="tfg" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice">
""" + NEW_MON + r"""    ${cloudLayer(640, '#2a2044', .22, 80, 1.6, 8)}${cloudLayer(700, '#1a1430', .35, 55, 2, 9)}
  </svg>
  <div class="ti-front">
    <div class="ti-logo"><span class="ti-small">Into the</span><span class="ti-big">Abyss</span></div>
    ${msg ? `<p class="err">${msg}</p>` : ''}
    <div class="ti-menu" id="tiMain">
      <button class="ti-btn ti-play" id="tiPlay">Play</button>
      <div class="ti-row"><button class="ti-btn ti-sec" id="tiGloss">Glossary</button><button class="ti-btn ti-sec" id="tiOpts">Options</button></div>
      <button class="ti-btn ti-sec ti-slim" id="tiTut">How to play</button>
    </div>
    <div class="ti-menu" id="tiPlayMenu" style="display:none">
      <button class="ti-btn ti-play ti-mode" id="tiSolo">Solo<small>Control 1–4 heroes yourself</small></button>
      <button class="ti-btn ti-sec ti-mode" id="tiHost" ${coop ? '' : 'disabled'}>Host Co-op<small>Get a code for 1–3 friends</small></button>
      <button class="ti-btn ti-sec ti-mode" id="tiJoin" ${coop ? '' : 'disabled'}>Join Co-op<small>Enter a friend's code</small></button>
      ${coop ? '' : '<p class="ti-note">Co-op is loading… (it needs an internet connection)</p>'}
      <button class="ti-btn ti-sec ti-slim" id="tiBack">Back</button>
    </div>
  </div>
  <label class="ti-prof" title="Profile name – shown to your friends in co-op"><span class="ti-av" id="tiAv">${(myName() || '?').slice(0, 1).toUpperCase()}</span><input id="tiName" maxlength="16" placeholder="Your name" autocomplete="off" spellcheck="false" value="${myName()}"><i>✎</i></label>
  <button class="ti-btn ti-sec ti-exit" id="tiExit">Exit</button>
""" + s[f1:]

# Name: Avatar-Buchstabe mitziehen; Helden aufstellen
rep("  nm.addEventListener('input', () => { OPT.name = cleanName(nm.value);",
    "  nm.addEventListener('input', () => { const av = $('#tiAv'); if(av) av.textContent = (nm.value.trim() || '?').slice(0, 1).toUpperCase(); OPT.name = cleanName(nm.value);")
rep("  $('#tiPlay').onclick = () => sub(true);", "  tiHeroes();\n  $('#tiPlay').onclick = () => sub(true);")

rep("function cloudLayer(y, color, op, dur, sc, seed){", r"""function tiGround(){                                                  // Horizont mit den 4 Biomen, Boden, Schlund mit Monster
  const pines = (x0, n, y, k) => { let o = ''; for(let i = 0; i < n; i++){ const x = x0 + i * 19 * k + (i % 3) * 5, h = (34 + (i * 37 % 22)) * k; o += `<path d="M${x} ${y} l${9 * k} ${-h} l${9 * k} ${h}Z"/>`; } return o; };
  return `
    <path d="M0 410 L90 380 L210 400 L330 372 L470 398 L600 380 L740 400 L880 368 L1010 392 L1150 376 L1280 396 V720 H0Z" fill="#110d1e"/>
    <g fill="#1b1530">
      <g>${pines(0, 13, 412, 1.15)}</g>
      <path d="M330 412 L372 372 L372 338 L379 320 L386 338 L386 372 L414 350 L446 372 L446 412Z"/><path d="M398 360 l3 -14 l3 14Z"/>
      <path d="M380 346 h4 v6 h-4Z" fill="#ffcf6a" opacity=".55"><animate attributeName="opacity" values=".55;.15;.55;.55" dur="7s" repeatCount="indefinite"/></path>
      <path d="M800 412 L860 320 L892 360 L944 268 L1000 360 L1032 330 L1090 412Z"/><path d="M944 268 l15 27 l-10 -5 l-8 10 l-7 -10 l-7 7Z" fill="#3a3354"/>
      <path d="M1090 412 Q1140 382 1190 398 Q1232 370 1280 392 V412Z"/><path d="M1180 400 l32 -40 l32 40Z" fill="#221b36"/>
    </g>
    <path d="M0 412 H1280 V720 H0Z" fill="url(#tiGround)"/>
    <path d="M0 455 Q200 445 330 470 M950 470 Q1100 446 1280 452 M60 520 Q160 512 240 530 M1040 530 Q1140 514 1230 522" stroke="#2a2238" stroke-width="2" fill="none" opacity=".7"/>
    <g fill="#14101e"><ellipse cx="70" cy="600" rx="40" ry="12"/><ellipse cx="1210" cy="600" rx="44" ry="12"/><path d="M320 690 l20 -26 l26 8 l12 24Z"/><path d="M930 690 l16 -22 l30 6 l8 20Z"/></g>
    <ellipse cx="640" cy="598" rx="430" ry="170" fill="url(#tiPitGlow)"><animate attributeName="opacity" values=".75;1;.75" dur="5s" repeatCount="indefinite"/></ellipse>
    <path d="M352 600 Q380 520 500 506 Q640 490 780 506 Q900 520 928 600 Q900 676 780 694 Q640 712 500 694 Q380 676 352 600Z" fill="#05030a" stroke="#2c2040" stroke-width="3"/>
    <path d="M380 600 Q404 536 510 526 Q640 512 770 526 Q876 536 900 600 Q876 664 770 678 Q640 692 510 678 Q404 664 380 600Z" fill="url(#tiPitIn)"/>
    <g transform="translate(640 606) scale(1 .3)">
      ${[0, 1, 2, 3, 4].map(i => `<circle r="${236 - i * 44}" fill="none" stroke="#14081f" stroke-width="${16 - i * 2}" stroke-dasharray="${40 - i * 5} ${14 + i * 3}" opacity="${.9 - i * .1}"><animateTransform attributeName="transform" type="rotate" values="0;${i % 2 ? -360 : 360}" dur="${70 - i * 9}s" repeatCount="indefinite"/></circle>`).join('')}
    </g>
    <g fill="#b47cff">${Array.from({length:16}, (_, i) => `<circle cx="${430 + (i * 41) % 420}" cy="640" r="${1.3 + (i % 3) * .7}" opacity="0"><animate attributeName="cy" values="${630 + (i % 3) * 14};${470 - (i % 4) * 34}" dur="${5 + (i % 5)}s" begin="${i * .6}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.85;0" dur="${5 + (i % 5)}s" begin="${i * .6}s" repeatCount="indefinite"/></circle>`).join('')}</g>
    <g class="ti-abyss">
      <ellipse cx="640" cy="606" rx="58" ry="22" fill="#ffcf5a" opacity=".18"><animate attributeName="opacity" values=".1;.3;.1" dur="4s" repeatCount="indefinite"/></ellipse>
      <g transform="translate(640 606) scale(.8)">
        <ellipse rx="48" ry="21" fill="#1a0a24"/>
        <g><animateTransform attributeName="transform" type="scale" values="1 1;1 1;1 .06;1 1;1 1;1 .06;1 1;1 1" keyTimes="0;.42;.45;.48;.84;.865;.89;1" dur="9s" repeatCount="indefinite"/>
          <ellipse rx="32" ry="15" fill="#ffcf5a"/>
          <g><animateTransform attributeName="transform" type="translate" values="0 0;0 0;-14 1;-14 1;12 0;12 0;0 0" keyTimes="0;.15;.22;.4;.5;.7;.8" dur="13s" repeatCount="indefinite"/>
            <ellipse rx="6" ry="13.5" fill="#160612"/><circle cx="2" cy="-5" r="2" fill="#fff" opacity=".7"/></g>
        </g>
      </g>
    </g>`;
}
var TI_SPOTS = [{x:112, y:582, s:.98, z:2, flip:false}, {x:262, y:686, s:1.18, z:4, flip:false}, {x:1018, y:686, s:1.18, z:4, flip:true}, {x:1168, y:582, s:.98, z:2, flip:true}];
var tiHeroIv = null;
function tiFit(){                                                     // Helden-Ebene wie das SVG skalieren (slice, mittig)
  const st = $('#tiStage'), t = $('#titleScreen'); if(!st || !t) return;
  const k = Math.max(t.clientWidth / 1280, t.clientHeight / 720);
  st.style.transform = `translate(${(t.clientWidth - 1280 * k) / 2}px, ${(t.clientHeight - 720 * k) / 2}px) scale(${k})`;
}
function tiHeroes(){                                                  // 4 zufällige Subklassen, mit ihren Ruhe-Momenten
  const st = $('#tiStage'); if(!st) return;
  const all = [].concat(...Object.values(SPECS).map(L => L.map(x => x.id))).filter(k => SPEC_ART[k]);
  const pickd = []; while(pickd.length < 4 && pickd.length < all.length){ const k = all[Math.floor(Math.random() * all.length)]; if(!pickd.includes(k)) pickd.push(k); }
  st.innerHTML = '';
  const T = [];
  pickd.forEach((k, i) => {
    const p = TI_SPOTS[i]; let art = SPEC_ART[k]; if(typeof art === 'function') art = art();
    const el = document.createElement('div'); el.className = 'ti-hero';
    el.style.cssText = `left:${p.x}px;top:${p.y}px;z-index:${p.z};transform:translate(-50%,-100%) scale(${p.flip ? -p.s : p.s},${p.s})`;
    el.innerHTML = `<div class="sprite">${svgUid(art)}</div><i class="ti-shadow"></i>`;
    st.appendChild(el);
    T.push({spec:k, el, m2:{}, status:{}});
  });
  tiFit(); window.TI_H = T; tiMonPlan(true);
  clearInterval(tiHeroIv); const ist = {};
  tiHeroIv = setInterval(() => {
    const t = $('#titleScreen'); if(!t || !t.classList.contains('show')){ clearInterval(tiHeroIv); tiHeroIv = null; return; }
    if(document.hidden) return; try { IDLE; } catch(e){ return; }
    idleTick(ist, T);
  }, 500);
}
addEventListener('resize', tiFit);
var tiMonT = null, tiMonT2 = null;
function tiMonShow(){                                                 // Monster taucht aus einer zufälligen Richtung auf, Körper reicht immer bis über den Bildrand
  const pos = document.getElementById('tiMonPos'), rise = document.getElementById('tiMonRise'), t = $('#titleScreen');
  if(!pos || !rise || !t || !t.classList.contains('show')) return;
  const k = Math.max(t.clientWidth / 1280, t.clientHeight / 720), vw = t.clientWidth / k, vh = t.clientHeight / k, x0 = (1280 - vw) / 2, y0 = (720 - vh) / 2;
  const dir = ['bottom', 'bottom', 'left', 'right', 'bl', 'br'][Math.floor(Math.random() * 6)];
  let px, py, rot;
  if(dir === 'bottom'){ px = x0 + 220 + Math.random() * (vw - 440); py = y0 + vh; rot = 0; }
  else if(dir === 'bl' || dir === 'br'){ px = dir === 'bl' ? x0 : x0 + vw; py = y0 + vh; rot = dir === 'bl' ? 45 : -45; }   // schräg aus der Ecke, Körper reicht diagonal aus dem Bild
  else { py = y0 + 230 + Math.random() * Math.max(10, vh - 380); px = dir === 'left' ? x0 : x0 + vw; rot = dir === 'left' ? 90 : -90; }
  pos.setAttribute('transform', `translate(${px.toFixed(0)} ${py.toFixed(0)}) rotate(${rot})`); pos.setAttribute('opacity', '1');
  const dur = 7400;
  rise.animate([{transform:'translate(0px,440px)'}, {transform:'translate(0px,96px)', offset:.2, easing:'ease-in-out'}, {transform:'translate(-7px,80px)', offset:.42}, {transform:'translate(7px,80px)', offset:.66}, {transform:'translate(0px,96px)', offset:.8, easing:'ease-in'}, {transform:'translate(0px,440px)'}], {duration:dur, easing:'ease-out', fill:'both'});
  const eyes = document.getElementById('tiMonEyes');
  if(eyes) eyes.animate([{transform:'scaleY(1)'}, {transform:'scaleY(1)', offset:.5}, {transform:'scaleY(.08)', offset:.52}, {transform:'scaleY(1)', offset:.55}, {transform:'scaleY(1)', offset:.6}, {transform:'scaleY(.08)', offset:.62}, {transform:'scaleY(1)', offset:.65}, {transform:'scaleY(1)'}], {duration:dur});
  clearTimeout(tiMonT2); tiMonT2 = setTimeout(() => pos.setAttribute('opacity', '0'), dur + 50);
}
function tiMonPlan(first){ clearTimeout(tiMonT); tiMonT = setTimeout(() => { const t = $('#titleScreen'); if(!t || !t.classList.contains('show')) return; if(!document.hidden) tiMonShow(); tiMonPlan(false); }, first ? 9000 + Math.random() * 12000 : 52000 + Math.random() * 16000); }
function cloudLayer(y, color, op, dur, sc, seed){""")

# Verläufe für Boden und Schlund
rep("""      <linearGradient id="tiFog" x1="0" x2="0" y1="0" y2="1">""",
    """      <linearGradient id="tiGround" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#1c1528"/><stop offset=".5" stop-color="#140f1e"/><stop offset="1" stop-color="#08060d"/></linearGradient>
      <radialGradient id="tiPitGlow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#a45cff" stop-opacity=".5"/><stop offset=".6" stop-color="#6a2ab0" stop-opacity=".16"/><stop offset="1" stop-color="#6a2ab0" stop-opacity="0"/></radialGradient>
      <radialGradient id="tiPitIn" cx="50%" cy="38%" r="62%"><stop offset="0" stop-color="#e0b0ff"/><stop offset=".16" stop-color="#9a4ae0"/><stop offset=".5" stop-color="#3a1466"/><stop offset="1" stop-color="#0a0614"/></radialGradient>
      <linearGradient id="tiFog" x1="0" x2="0" y1="0" y2="1">""")

# --- CSS ---
rep(".ti-menu{display:flex;flex-direction:column;align-items:center;gap:12px}", r""".ti-menu{display:flex;flex-direction:column;align-items:center;gap:12px}
#titleScreen .ti-stage{position:absolute;left:0;top:0;width:1280px;height:720px;transform-origin:0 0;pointer-events:none;z-index:1}
#titleScreen .tfg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}
#titleScreen .ti-front{z-index:3}
.ti-hero{position:absolute;transform-origin:50% 100%}
.ti-hero .sprite{position:relative;display:block;line-height:0}
.ti-hero .sprite svg{display:block;overflow:visible}
.ti-hero .ti-shadow{position:absolute;left:50%;bottom:2px;width:110px;height:14px;margin-left:-55px;border-radius:50%;background:radial-gradient(rgba(0,0,0,.55),transparent 70%);z-index:-1}
.ti-row{display:flex;gap:12px}
#titleScreen .ti-btn{font-family:Cinzel,serif;letter-spacing:2px;transition:transform .15s,filter .15s,box-shadow .15s}
#titleScreen .ti-play{width:340px;padding:12px 10px;font-size:30px;font-weight:800;color:#2a1804;background:linear-gradient(#ffe08a,#e6a93a 55%,#b8771a);border:2px solid #6a4208;text-shadow:0 1px 0 rgba(255,240,200,.6);box-shadow:0 6px 18px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.55)}
#titleScreen .ti-play small{color:#5a3a10}
#titleScreen .ti-sec{width:164px;padding:9px 8px;font-size:18px;font-weight:800;color:#f0e4d0;background:linear-gradient(rgba(44,32,22,.95),rgba(24,16,10,.95));border:2px solid #7a5a3a;text-shadow:0 2px 3px #000;box-shadow:0 4px 12px rgba(0,0,0,.5)}
#titleScreen .ti-slim{width:340px;padding:7px 8px;font-size:15px}
#titleScreen .ti-mode{width:340px;font-size:20px}
#titleScreen .ti-sec small{color:#c8b498}
#titleScreen .ti-btn:hover:not(:disabled){transform:scale(1.04);filter:brightness(1.12);border-color:#e6b86a;box-shadow:0 0 22px rgba(255,200,110,.35),0 6px 16px rgba(0,0,0,.6)}
#titleScreen .ti-exit{position:absolute;left:24px;bottom:22px;width:110px;padding:6px;font-size:15px;z-index:4}
.ti-prof{position:absolute;right:24px;top:20px;z-index:4;display:flex;align-items:center;gap:8px;padding:5px 12px 5px 5px;border-radius:24px;background:rgba(18,12,30,.78);border:1px solid #5a4478;cursor:text}
.ti-prof:focus-within{border-color:#b48cff;box-shadow:0 0 12px #8a5cff66}
.ti-av{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(#b48aff,#6a3ab0);color:#fff;font:800 15px Cinzel,serif}
.ti-prof input{width:120px;border:0;background:transparent;color:#efe6ff;font:700 15px system-ui,sans-serif;outline:none}
.ti-prof input::placeholder{color:#8a7aa8}
.ti-prof i{font-style:normal;color:#8a7aa8;font-size:13px}""")
