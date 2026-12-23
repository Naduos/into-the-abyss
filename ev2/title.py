# Titelbildschirm: Geruest (Knoepfe, Name, Heldenebene). Bild, Knopfplatten, Wesen am Rand und Licht zeichnet ev2/c30/menurev.js, die Helden stellt ev2/c30/mainmenu2.js auf.
a = s.index('  t.innerHTML = `<svg class="tbg"'); b = s.index("  const sub = on => { $('#tiMain')", a)
s = s[:a] + r"""  t.innerHTML = `<div class="ti-stage" id="tiStage"></div>
  <div class="ti-front">
    <div class="ti-logo"></div>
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
  `;
""" + s[b:]

rep("  $('#tiPlay').onclick = () => sub(true);", "  tiHeroes();\n  $('#tiPlay').onclick = () => sub(true);")

rep("function cloudLayer(y, color, op, dur, sc, seed){", r"""var TI_SPOTS = [{x:112, y:582, s:.98, z:2, flip:false}, {x:262, y:686, s:1.18, z:4, flip:false}, {x:1018, y:686, s:1.18, z:4, flip:true}, {x:1168, y:582, s:.98, z:2, flip:true}];
var tiHeroIv = null;
function tiFit(){                                                     // Helden-Ebene wie die Szene (1280 x 960, unten verankert)
  const st = $('#tiStage'), t = $('#titleScreen'); if(!st || !t || !t.clientWidth) return;
  const k = Math.max(t.clientWidth / 1280, t.clientHeight / 960);
  st.style.transform = `translate(${(t.clientWidth - 1280 * k) / 2}px, ${t.clientHeight - 720 * k}px) scale(${k})`;
}
function tiHeroes(){ if(!tiHeroes._w){ tiHeroes._w = 1; document.addEventListener('DOMContentLoaded', () => tiHeroes()); } }   // beim Laden: erst nach allen Skripten, dann gilt die Fassung aus mainmenu2.js
function cloudLayer(y, color, op, dur, sc, seed){""")

# --- CSS: Grundgeruest (Aussehen in menurev.css) ---
a = s.index('#titleScreen .tbg{'); b = s.index('.ti-front{position', a); s = s[:a] + s[b:]
a = s.index('.ti-small{font'); b = s.index('#mPlayers .mpcode{', a); s = s[:a] + s[b:]
a = s.index('.ti-menu{display:flex'); b = s.index('.ti-note{font', a)
s = s[:a] + r""".ti-menu{display:flex;flex-direction:column;align-items:center;gap:13px}
#titleScreen .ti-stage{position:absolute;left:0;top:0;width:1280px;height:720px;transform-origin:0 0;pointer-events:none;z-index:1}
#titleScreen .ti-front{z-index:3}
.ti-hero{position:absolute;transform-origin:50% 100%}
.ti-hero .sprite{position:relative;display:block;line-height:0}
.ti-hero .sprite svg{display:block;overflow:visible}
.ti-hero .ti-shadow{position:absolute;left:50%;bottom:2px;width:110px;height:14px;margin-left:-55px;border-radius:50%;background:radial-gradient(rgba(0,0,0,.55),transparent 70%);z-index:-1}
.ti-btn{display:flex;flex-direction:column;align-items:center;cursor:pointer}
.ti-btn:disabled{cursor:default}
.ti-btn small{font:11px Inter,sans-serif;letter-spacing:1px;margin-top:2px}
.ti-prof{position:absolute;z-index:4}
.ti-prof i{font-style:normal}
""" + s[b:]
