/* 18.12.: Nightmare-Aura: eigener, dezenter Effekt je Affix (24 Affixe; vom Nutzer freigegeben). Ersetzt die einheitlichen lila Funken (15.12.). */
// Einbau wie bisher: nmAuraOn(e) (aus nmDecorate), nmAuraOff(e). Zwei Affixe -> beide Effekte, je etwas weniger Partikel.
// Zustand: .nm-hot (Frenzied unter 50 % HP, schneller), .nm-spent-<id> (Undying verbraucht, Warded diese Runde verbraucht -> gedimmt).
(function(){
const R = (a, b) => a + Math.random() * (b - a);
/* Farbe je Affix (Bodenschimmer + Halo) */
const COL = {ascending:'255,90,68', venomous:'106,216,58', searing:'255,150,40', brutal:'255,120,50', lacerating:'255,58,74',
  shattering:'120,190,255', fortified:'150,190,230', regenerating:'70,220,140', thorned:'170,210,60', undying:'90,220,190',
  warded:'170,120,255', hexing:'200,80,230', vampiric:'230,30,60', rallying:'255,120,60', shielding:'80,160,255',
  elusive:'170,160,255', volatile:'255,180,40', frenzied:'255,58,42', disruptive:'255,74,208', plated:'216,162,74',
  splitting:'138,224,74', hunting:'255,207,58', withering:'176,154,106', siphoning:'58,214,230'};
const st = (o) => Object.entries(o).map(([k, v]) => `--${k}:${typeof v === 'number' ? (Math.abs(v) < 20 && k !== 'x' && k !== 'y' && k !== 'r' && k !== 'rot' ? v.toFixed(2) : v.toFixed(1)) : v}`).join(';');
const P = (cls, o, inner = '') => `<i class="nmp ${cls}" style="${st(o)}">${inner}</i>`;
/* Partikel-Bauer je Affix: (n, k) -> HTML. k = Groessenfaktor (Spritehoehe / 110). Zeiten in s, Wege in px. */
const FX = {
  ascending:(n, k) => { let h = ''; for(let i = 0; i < n; i++){ const d = R(3.2, 4.2); h += P('nmp-asc', {x:R(18, 82) + '%', y:R(6, 40) + '%', d:d + 's', del:-R(0, d) + 's', rise:(48 + R(0, 20)) * k + 'px'}); } return h; },
  venomous:(n, k) => { let h = ''; for(let i = 0; i < n; i++){ const d = R(2.8, 3.8), y = R(28, 62); h += P('nmp-drop', {x:R(22, 78) + '%', y:y + '%', d:d + 's', del:-R(0, d) + 's', fall:(y / 100 * 100 - 2) * k + 'px'}); } return h; },
  searing:(n, k) => { let h = ''; for(let i = 0; i < n + 1; i++){ const d = R(2.2, 3.2); h += P('nmp-ember', {x:R(14, 86) + '%', y:R(0, 22) + '%', d:d + 's', del:-R(0, d) + 's', rise:(60 + R(0, 30)) * k + 'px', dx:R(-10, 10) + 'px'}); } return h; },
  brutal:(n, k) => P('nmp-quake', {d:'3.2s', del:'0s'}) + P('nmp-quake', {d:'3.2s', del:'.28s'}) + P('nmp-peb', {x:'38%', d:'3.2s', del:'0s', dx:-22 * k + 'px'}) + P('nmp-peb', {x:'62%', d:'3.2s', del:'.05s', dx:22 * k + 'px'}),
  lacerating:(n, k) => { let h = ''; for(let i = 0; i < n; i++){ const d = R(2.6, 3.8); h += P('nmp-slash', {x:R(14, 72) + '%', y:R(25, 80) + '%', d:d + 's', del:-R(0, d) + 's', r:R(-40, -20) + 'deg'}); }
    return h + P('nmp-drop nmp-blood', {x:'46%', y:'44%', d:'3.4s', del:'-1.2s', fall:42 * k + 'px'}); },
  shattering:(n, k) => { let h = ''; for(let i = 0; i < n; i++){ const d = R(2.6, 3.6), s = i % 2 ? 1 : -1; h += P('nmp-shard', {x:(s < 0 ? R(16, 34) : R(66, 84)) + '%', y:R(30, 70) + '%', d:d + 's', del:-R(0, d) + 's', dx:s * R(12, 24) * k + 'px', dy:R(18, 34) * k + 'px', rot:s * R(160, 320) + 'deg'}); } return h; },
  fortified:(n, k) => { let h = ''; const pos = [[8, 58], [4, 34], [14, 12], [90, 50], [94, 26], [84, 76]]; for(let i = 0; i < Math.min(n + 1, 6); i++){ const d = R(3.4, 4.4); h += P('nmp-hex', {x:pos[i][0] + '%', y:pos[i][1] + '%', d:d + 's', del:-R(0, d) + 's'}); } return h; },
  regenerating:(n, k) => { let h = ''; for(let i = 0; i < n; i++){ const d = R(3.2, 4.4); h += P('nmp-plus', {x:R(16, 84) + '%', y:R(4, 30) + '%', d:d + 's', del:-R(0, d) + 's', rise:(50 + R(0, 24)) * k + 'px', dx:R(-8, 8) + 'px'}); } return h; },
  thorned:(n, k) => { let h = ''; const sp = [[24, 34, 175], [20, 56, 195], [28, 76, 215], [76, 36, 5], [80, 58, -15], [72, 78, -35], [50, 88, -90]]; for(let i = 0; i < Math.min(n + 2, 7); i++){ const d = R(2.6, 3.6); h += P('nmp-thorn', {x:sp[i][0] + '%', y:sp[i][1] + '%', r:sp[i][2] + 'deg', d:d + 's', del:-R(0, d) + 's'}); } return h; },
  undying:(n, k) => { let h = P('nmp-wisp', {x:'50%', y:'86%', d:'2.6s', del:'0s'}); for(let i = 0; i < 3; i++) h += P('nmp-orbit', {d:'5.4s', del:-i * 1.8 + 's'}, '<b></b>'); return h; },
  warded:(n, k) => P('nmp-ward', {d:'16s', del:'0s'}, '<b></b><u></u><u></u><u></u><u></u>'),
  hexing:(n, k) => { let h = ''; for(let i = 0; i < Math.max(2, n - 1); i++){ const d = R(4.2, 5.4); h += P('nmp-hexcard', {x:(i % 2 ? R(70, 86) : R(14, 30)) + '%', y:R(14, 46) + '%', d:d + 's', del:-R(0, d) + 's', rise:(40 + R(0, 18)) * k + 'px', rot:R(-30, 30) + 'deg'}); } return h; },
  vampiric:(n, k) => { let h = ''; for(let i = 0; i < n; i++){ const d = R(2.6, 3.4), a = R(0, Math.PI * 2), r = R(34, 48) * k; h += P('nmp-suck', {d:d + 's', del:-R(0, d) + 's', sx:Math.cos(a) * r + 'px', sy:Math.sin(a) * r * .8 + 'px'}); } return h; },
  rallying:(n, k) => { let h = ''; for(let i = 0; i < 4; i++){ const s = i % 2 ? 1 : -1; h += P('nmp-rally' + (s < 0 ? ' l' : ''), {y:(44 + (i >> 1) * 10) + '%', d:'2.6s', del:-(i >> 1) * 1.5 + 's', dx:s * 44 * k + 'px'}); } return h; },
  shielding:(n, k) => { let h = ''; for(let i = 0; i < 4; i++){ const s = i % 2 ? 1 : -1; h += P('nmp-arc' + (s < 0 ? ' l' : ''), {y:'34%', d:'3.6s', del:-(i >> 1) * 1.8 + 's', dx:s * 30 * k + 'px'}); } return h; },
  elusive:(n, k) => { let h = ''; const hs = [70, 50, 30]; for(let i = 0; i < 3; i++) h += P('nmp-swish' + (i % 2 ? ' r' : ''), {y:hs[i] + '%', d:'3s', del:-i + 's'});
    for(let i = 0; i < 3; i++){ const d = R(2.4, 3.2); h += P('nmp-blink', {x:R(32, 68) + '%', y:R(20, 80) + '%', d:d + 's', del:-R(0, d) + 's'}); } return h; },
  volatile:(n, k) => { let h = ''; for(let i = 0; i < n + 1; i++){ const d = R(1.8, 3); h += P('nmp-spark', {x:R(18, 82) + '%', y:R(18, 78) + '%', d:d + 's', del:-R(0, d) + 's', rot:R(0, 90) + 'deg'}); } return h + P('nmp-core', {d:'1.7s', del:'0s'}); },
  frenzied:(n, k) => { let h = P('nmp-beat', {d:'1.8s', del:'0s'}); const sp = [[24, 34], [30, 54], [76, 38], [70, 58], [50, 76]];
    for(let i = 0; i < 5; i++) h += P('nmp-rage', {x:sp[i][0] + '%', y:sp[i][1] + '%', d:'1.8s', del:-(i * .37).toFixed(2) + 's', s:(i === 4 ? .8 : 1)});
    return h; },
  disruptive:(n, k) => { let h = ''; for(let i = 0; i < Math.max(3, n - 1); i++){ const d = R(2.6, 3.4); h += P('nmp-orbx', {x:(i % 2 ? R(64, 78) : R(22, 36)) + '%', y:R(30, 76) + '%', d:d + 's', del:-R(0, d) + 's', dx:(i % 2 ? 1 : -1) * 6 + 'px', fall:16 * k + 'px'}, '<b></b><b></b>'); } return h; },
  plated:(n, k) => { let h = ''; const pos = [[12, 58, 1], [16, 38, 1], [88, 56, -1], [84, 36, -1]]; for(let i = 0; i < 4; i++){ h += P('nmp-plate', {x:pos[i][0] + '%', y:pos[i][1] + '%', d:'4.2s', del:-i * 1.05 + 's', dx:pos[i][2] * -10 * k + 'px'}, '<b></b>'); } return h; },
  splitting:(n, k) => { let h = ''; for(let i = 0; i < Math.max(2, n - 2); i++){ const d = R(2.8, 3.6), x = [48, 56, 52][i % 3] + R(-2, 2), del = -R(0, d); for(const s of [-1, 1]) h += P('nmp-blob', {x:x + '%', y:R(0, 3) + '%', d:d + 's', del:del + 's', dx:s * 9 * k + 'px', rise:7 * k + 'px'}); } return h; },
  hunting:(n, k) => P('nmp-laser', {y:'60%', d:'3s', del:'0s'}) + P('nmp-reticle', {y:'60%', d:'3s', del:'0s'}, '<b></b><u></u>'),
  withering:(n, k) => { let h = ''; for(let i = 0; i < n + 3; i++){ const d = R(4, 5.4); h += P('nmp-ash', {x:R(14, 86) + '%', y:R(66, 96) + '%', d:d + 's', del:-R(0, d) + 's', fall:R(60, 90) * k + 'px', dx:R(-14, 14) + 'px', rot:R(120, 300) + 'deg'}); } return h; },
  siphoning:(n, k) => { let h = ''; for(let i = 0; i < n; i++){ const d = R(2.8, 3.6); h += P('nmp-sip' + (i % 2 ? ' g' : ''), {d:d + 's', del:-R(0, d) + 's', a0:R(0, 360) + 'deg', rr:R(30, 42) * k + 'px'}, '<b></b>'); } return h; },
};
const css = document.createElement('style');
css.textContent = `
.unit.nmx .sprite{isolation:isolate}
.nm-aura{position:absolute;left:50%;bottom:0;width:86%;height:92%;transform:translateX(-50%);pointer-events:none;z-index:2}
.unit.dead .nm-aura{display:none}
.nm-aura .nm-halo{position:absolute;left:-6%;right:-6%;top:6%;bottom:-2%;border-radius:50%;background:radial-gradient(closest-side,rgba(110,30,170,.26),rgba(var(--nmc),.10) 62%,rgba(var(--nmc),0));opacity:.9;animation:nmFloor 4.4s ease-in-out infinite;z-index:-1}
.nm-aura .nm-floor{position:absolute;left:8%;right:8%;bottom:-4%;height:14%;border-radius:50%;z-index:-1;
  background:radial-gradient(closest-side,rgba(40,0,60,.8),rgba(var(--nmc),.45) 55%,rgba(var(--nmc),0));opacity:.75;animation:nmFloor 3.6s ease-in-out infinite}
@keyframes nmFloor{0%,100%{opacity:.55;transform:scaleX(.94)}50%{opacity:.85;transform:scaleX(1.04)}}
:where(.nm-aura .nmp){position:absolute;left:var(--x,50%);bottom:var(--y,0);opacity:0;animation-duration:var(--d);animation-delay:var(--del);animation-iteration-count:infinite;will-change:transform,opacity}
:where(.nm-aura .nmp)>b,:where(.nm-aura .nmp)>u{position:absolute;display:block}
.nm-aura .nmp{filter:drop-shadow(0 0 .7px rgba(20,10,28,.95)) drop-shadow(0 0 .7px rgba(20,10,28,.6))}
.nm-aura .nmp-ward,.nm-aura .nmp-orbit,.nm-aura .nmp-sip,.nm-aura .nmp-reticle{filter:none}
.nm-aura.nm-two .nmp{--sc:.85}
/* Ascending: rote Winkel steigen stufenweise */
.nmp-asc{width:14px;height:10px;margin-left:-7px;background:linear-gradient(#ffc0b0,#ff4a34 60%,#b81c16);clip-path:polygon(50% 0,100% 72%,80% 100%,50% 50%,20% 100%,0 72%);animation-name:nmAsc;animation-timing-function:ease-out}
@keyframes nmAsc{0%{opacity:0;transform:translateY(0) scale(.7)}10%{opacity:.9;transform:translateY(0) scale(1)}28%,38%{transform:translateY(calc(var(--rise) * -.34))}56%,66%{opacity:.85;transform:translateY(calc(var(--rise) * -.68))}100%{opacity:0;transform:translateY(calc(var(--rise) * -1)) scale(.8)}}
/* Venomous: Gifttropfen bilden sich und fallen */
.nmp-drop{width:8px;height:11px;margin-left:-4px;border-radius:50% 50% 50% 50%/62% 62% 38% 38%;background:radial-gradient(circle at 38% 62%,#e4ffb0 0 14%,#7ae04a 40%,#2e8a1e 90%);box-shadow:0 0 0 .8px rgba(20,10,28,.55);animation-name:nmDrop;animation-timing-function:cubic-bezier(.5,0,.9,.5)}
.nmp-drop.nmp-blood{background:radial-gradient(circle at 38% 62%,#ffc0c0 0 14%,#ff3a4a 42%,#8a0a1a 90%)}
@keyframes nmDrop{0%{opacity:0;transform:translateY(0) scale(.2)}18%{opacity:.95;transform:translateY(0) scale(1,.9)}30%{transform:translateY(2px) scale(.9,1.15)}82%{opacity:.9;transform:translateY(var(--fall)) scale(.85,1.2)}88%,100%{opacity:0;transform:translateY(var(--fall)) scale(1.6,.3)}}
/* Searing: Glut steigt flackernd */
.nmp-ember{width:6px;height:6px;margin-left:-3px;border-radius:50%;background:radial-gradient(circle,#fff2b0 0 25%,#ffa030 55%,rgba(255,80,20,0) 100%);box-shadow:0 0 4px 1px rgba(255,120,30,.55);animation-name:nmEmber;animation-timing-function:linear}
@keyframes nmEmber{0%{opacity:0;transform:translate(0,0)}12%{opacity:.95}30%{opacity:.5;transform:translate(calc(var(--dx) * .5),calc(var(--rise) * -.3))}42%{opacity:.95}62%{opacity:.6;transform:translate(calc(var(--dx) * -.3),calc(var(--rise) * -.62))}100%{opacity:0;transform:translate(var(--dx),calc(var(--rise) * -1)) scale(.5)}}
/* Brutal: schwerer Doppel-Stampfer am Boden, Steinchen */
.nmp-quake{left:50%;bottom:-3%;width:76%;height:14%;margin-left:-38%;border-radius:50%;border:3px solid rgba(255,130,60,.9);box-shadow:inset 0 0 6px rgba(255,90,40,.5),0 0 0 1px rgba(20,10,28,.5);animation-name:nmQuake;animation-timing-function:cubic-bezier(.2,.7,.4,1)}
@keyframes nmQuake{0%{opacity:0;transform:scale(.35)}6%{opacity:.85}34%,100%{opacity:0;transform:scale(1.18)}}
.nmp-peb{bottom:1%;width:6px;height:5px;margin-left:-3px;border-radius:1px;background:#8a6248;box-shadow:0 0 0 .8px #140a1c;animation-name:nmPeb;animation-timing-function:ease-out}
@keyframes nmPeb{0%{opacity:0;transform:translate(0,0)}5%{opacity:.9}14%{transform:translate(calc(var(--dx) * .55),-10px) rotate(90deg)}24%{opacity:.8;transform:translate(var(--dx),0) rotate(180deg)}34%,100%{opacity:0;transform:translate(var(--dx),0) rotate(180deg)}}
/* Lacerating: kurze Schnitt-Linien, ein Blutstropfen */
.nmp-slash{width:34px;height:3.5px;margin-left:-17px;border-radius:2px;background:linear-gradient(90deg,rgba(255,40,60,0),#ffe0e0 45%,#ff2a3a 70%,rgba(255,40,60,0));transform-origin:0 50%;animation-name:nmSlash;animation-timing-function:ease-out}
@keyframes nmSlash{0%{opacity:0;transform:rotate(var(--r)) scaleX(0)}5%{opacity:1;transform:rotate(var(--r)) scaleX(1)}16%{opacity:0;transform:rotate(var(--r)) scaleX(1.15) translateY(2px)}100%{opacity:0;transform:rotate(var(--r)) scaleX(1.15)}}
/* Shattering: Eissplitter brechen ab und fallen */
.nmp-shard{width:9px;height:12px;margin-left:-4.5px;background:linear-gradient(135deg,#f4fbff,#9ad0ff 55%,#4a86d8);clip-path:polygon(50% 0,100% 80%,10% 100%);animation-name:nmShard;animation-timing-function:cubic-bezier(.3,.2,.7,1)}
@keyframes nmShard{0%{opacity:0;transform:translate(0,0) rotate(0) scale(.6)}10%{opacity:1;transform:translate(0,0) scale(1)}70%{opacity:.85}100%{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(var(--rot)) scale(.7)}}
/* Fortified: blasse Sechseck-Platten blenden ein und aus */
.nmp-hex{width:17px;height:19px;margin-left:-8.5px;background:linear-gradient(160deg,#e8f6ff,#7ab4ea);clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);animation-name:nmHex;animation-timing-function:ease-in-out}
.nmp-hex::after{content:'';position:absolute;inset:3px;background:rgba(30,60,110,.75);clip-path:inherit}
@keyframes nmHex{0%,100%{opacity:0;transform:scale(.8)}25%,60%{opacity:.8;transform:scale(1)}}
/* Regenerating: gruene Kreuze steigen sanft */
.nmp-plus{width:11px;height:11px;margin-left:-5.5px;background:linear-gradient(#9effc4,#2ac880) center/3.6px 100% no-repeat,linear-gradient(#9effc4,#2ac880) center/100% 3.6px no-repeat;animation-name:nmPlus;animation-timing-function:ease-in-out}
@keyframes nmPlus{0%{opacity:0;transform:translate(0,0) scale(.5)}20%{opacity:.9;transform:translate(calc(var(--dx) * .3),calc(var(--rise) * -.2)) scale(1)}55%{transform:translate(calc(var(--dx) * -.4),calc(var(--rise) * -.6))}100%{opacity:0;transform:translate(var(--dx),calc(var(--rise) * -1)) scale(.7)}}
/* Thorned: Dornen stechen kurz aus der Silhouette */
.nmp-thorn{width:15px;height:8px;margin:-3px 0 0 0;background:linear-gradient(#d8f070,#5a8a1c);clip-path:polygon(0 0,100% 50%,0 100%);transform-origin:0 50%;animation-name:nmThorn;animation-timing-function:cubic-bezier(.3,1.6,.5,1)}
@keyframes nmThorn{0%{opacity:0;transform:rotate(var(--r)) scaleX(0)}8%{opacity:.95;transform:rotate(var(--r)) scaleX(1)}46%{opacity:.9;transform:rotate(var(--r)) scaleX(1)}56%,100%{opacity:0;transform:rotate(var(--r)) scaleX(0)}}
/* Undying: Seelenflamme ueber dem Kopf, blasse Seelen kreisen */
.nmp-wisp{width:13px;height:19px;margin-left:-6.5px;border-radius:50% 50% 50% 50%/65% 65% 35% 35%;background:radial-gradient(circle at 50% 70%,#f0fff8 0 18%,#7af0d0 45%,rgba(60,200,170,0) 75%);animation-name:nmWisp;animation-timing-function:ease-in-out}
@keyframes nmWisp{0%,100%{opacity:.75;transform:translateY(0) scale(1,1)}25%{opacity:.95;transform:translateY(-3px) scale(.9,1.12)}50%{opacity:.7;transform:translateY(-1px) scale(1.05,.95)}75%{opacity:.9;transform:translateY(-4px) scale(.92,1.08)}}
.nmp-orbit{left:50%;bottom:38%;width:0;height:0;opacity:1;animation:none}
.nmp-orbit>b{box-shadow:0 0 0 .8px rgba(20,10,28,.5);left:-3.5px;top:-3.5px;width:7px;height:7px;border-radius:50%;background:radial-gradient(circle,#effff9 0 30%,rgba(120,240,210,.6) 60%,rgba(120,240,210,0) 100%);animation:nmOrb var(--d) linear var(--del) infinite}
@keyframes nmOrb{0%{opacity:0;transform:translate(-34px,4px) scale(.7)}10%{opacity:.8}25%{transform:translate(0,12px) scale(1.1)}50%{opacity:.7;transform:translate(34px,4px) scale(.8)}75%{opacity:.25;transform:translate(0,-8px) scale(.6)}100%{opacity:0;transform:translate(-34px,4px) scale(.7)}}
.nm-aura.nm-spent-undying .nmp-wisp,.nm-aura.nm-spent-undying .nmp-orbit{display:none}
/* Warded: Runenkreis am Boden dreht sich langsam */
.nmp-ward{left:50%;bottom:-6%;width:88%;height:0;padding-bottom:88%;margin-left:-44%;opacity:1;animation:none;transform:scaleY(.24);transform-origin:50% 100%}
.nmp-ward>b{inset:0;border-radius:50%;border:3px dashed rgba(200,170,255,.9);animation:nmWard 16s linear infinite}
.nmp-ward>u{left:50%;top:50%;width:10px;height:10px;margin:-5px;background:#d8c0ff;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);animation:nmWardR 16s linear infinite}
.nmp-ward>u:nth-of-type(2){animation-delay:-4s}.nmp-ward>u:nth-of-type(3){animation-delay:-8s}.nmp-ward>u:nth-of-type(4){animation-delay:-12s}
@keyframes nmWard{to{transform:rotate(360deg)}}
@keyframes nmWardR{from{transform:rotate(0) translateY(-44%) translateY(-26px)}to{transform:rotate(360deg) translateY(-44%) translateY(-26px)}}
.nm-aura.nm-spent-warded .nmp-ward{opacity:.3}
/* Hexing: kleine verfluchte Karten schweben und drehen sich */
.nmp-hexcard{width:10px;height:14px;margin-left:-5px;border-radius:1.5px;background:radial-gradient(circle at 50% 50%,#b8ff5a 0 14%,#1a0a24 16% 24%,rgba(0,0,0,0) 26%),linear-gradient(#c878f0,#7a2aa8);box-shadow:0 0 0 .9px #140a1c;animation-name:nmHexC;animation-timing-function:ease-in-out}
@keyframes nmHexC{0%{opacity:0;transform:translateY(0) rotate(0) scale(.6)}18%{opacity:.85;transform:translateY(calc(var(--rise) * -.18)) rotate(calc(var(--rot) * .3)) scale(1)}60%{opacity:.75;transform:translateY(calc(var(--rise) * -.6)) rotate(calc(var(--rot) * -.4))}100%{opacity:0;transform:translateY(calc(var(--rise) * -1)) rotate(var(--rot)) scale(.8)}}
/* Vampiric: Blutfunken werden zur Brust gezogen */
.nmp-suck{left:50%;bottom:48%;width:7px;height:7px;margin-left:-3.5px;border-radius:50%;background:radial-gradient(circle,#ffb0b8 0 22%,#e8203c 55%,rgba(140,0,20,0) 100%);animation-name:nmSuck;animation-timing-function:cubic-bezier(.5,0,.8,.6)}
@keyframes nmSuck{0%{opacity:0;transform:translate(var(--sx),var(--sy)) scale(1.2)}20%{opacity:.9}85%{opacity:.8;transform:translate(0,0) scale(.5)}100%{opacity:0;transform:translate(0,0) scale(.2)}}
/* Rallying: goldene Funken laufen seitlich zu den Verbuendeten */
.nmp-rally{left:50%;width:17px;height:11px;margin-left:-8.5px;background:linear-gradient(90deg,rgba(255,170,60,.2),#ffc23a 55%,#fff2c0);clip-path:polygon(0 30%,60% 30%,60% 0,100% 50%,60% 100%,60% 70%,0 70%);animation-name:nmRally;animation-timing-function:ease-out}
.nmp-rally.l{transform:scaleX(-1)}
@keyframes nmRally{0%{opacity:0;transform:translateX(0) scaleX(var(--fl,1))}8%{opacity:1}30%{opacity:.9}45%{opacity:0;transform:translateX(var(--dx)) scaleX(var(--fl,1))}100%{opacity:0;transform:translateX(var(--dx)) scaleX(var(--fl,1))}}
.nmp-rally.l{--fl:-1}
/* Shielding: blaue Schildboegen wandern zu den Nachbarn */
.nmp-arc{left:50%;width:14px;height:32px;margin:0 0 0 -7px;border-radius:50%;border-right:3.5px solid rgba(150,210,255,.95);box-shadow:3px 0 4px -2px rgba(80,160,255,.8);animation-name:nmArc;animation-timing-function:ease-out}
.nmp-arc.l{border-right:0;border-left:3.5px solid rgba(150,210,255,.95);box-shadow:-3px 0 4px -2px rgba(80,160,255,.8)}
@keyframes nmArc{0%{opacity:0;transform:translateX(0) scale(.6)}12%{opacity:.85}55%{opacity:0;transform:translateX(var(--dx)) scale(1.1)}100%{opacity:0;transform:translateX(var(--dx)) scale(1.1)}}
/* Elusive: Ausweich-Schwuenge wischen eng um den Koerper, kurzes Aufblitzen (bleibt auf der Figur) */
.nmp-swish{left:50%;width:46%;height:16%;margin-left:-23%;border-radius:50%;border-top:3.5px solid #d4caff;border-left:1px solid transparent;border-right:1px solid transparent;
  box-shadow:0 -2px 3px -1px rgba(150,130,255,.7);animation-name:nmSwish;animation-timing-function:cubic-bezier(.3,.6,.4,1)}
.nmp-swish.r{--fl:-1}
@keyframes nmSwish{0%{opacity:0;transform:scaleX(var(--fl,1)) rotate(-28deg) scale(.7)}8%{opacity:.9}26%{opacity:0;transform:scaleX(var(--fl,1)) rotate(26deg) scale(1.02)}100%{opacity:0;transform:scaleX(var(--fl,1)) rotate(26deg)}}
.nmp-blink{width:8px;height:8px;margin-left:-4px;background:radial-gradient(circle,#fff 0 18%,#bfb2ff 40%,rgba(150,130,255,0) 70%);clip-path:polygon(50% 0,58% 42%,100% 50%,58% 58%,50% 100%,42% 58%,0 50%,42% 42%);filter:none!important;animation-name:nmBlink;animation-timing-function:ease-out}
@keyframes nmBlink{0%{opacity:0;transform:scale(0)}6%{opacity:1;transform:scale(1.2)}16%,100%{opacity:0;transform:scale(.3)}}
/* Volatile: Funken knistern, Glutkern pulsiert */
.nmp-spark{width:17px;height:17px;margin-left:-8.5px;background:radial-gradient(circle,#fffbe0 0 20%,#ffc23a 45%,rgba(255,140,20,0) 70%);clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);animation-name:nmSpark;animation-timing-function:ease-out}
@keyframes nmSpark{0%{opacity:0;transform:rotate(var(--rot)) scale(0)}4%{opacity:1;transform:rotate(var(--rot)) scale(1.25)}12%{opacity:0;transform:rotate(calc(var(--rot) + 45deg)) scale(.4)}100%{opacity:0}}
.nmp-core{left:50%;bottom:42%;width:26px;height:26px;margin-left:-13px;border-radius:50%;filter:none!important;background:radial-gradient(circle,rgba(255,230,140,.7),rgba(255,140,30,.35) 50%,rgba(255,140,30,0) 72%);animation-name:nmCore;animation-timing-function:ease-in-out}
@keyframes nmCore{0%,100%{opacity:.25;transform:scale(.8)}45%{opacity:.7;transform:scale(1.15)}55%{opacity:.4;transform:scale(1)}}
/* Frenzied: dunkelrote Raserei-Flammen zuengeln aus der Silhouette, Herzschlag-Ring (ba-bum); unter 50 % HP groesser und schneller */
.nmp-rage{width:7px;height:15px;margin-left:-3.5px;border-radius:50% 50% 45% 45%/70% 70% 30% 30%;transform-origin:50% 100%;
  background:radial-gradient(ellipse at 50% 78%,#ffd8c8 0 12%,#ff3a2a 38%,#a8081a 70%,rgba(80,0,10,0) 100%);animation-name:nmRage;animation-timing-function:ease-in-out}
@keyframes nmRage{0%{opacity:0;transform:scale(calc(var(--s) * .6),calc(var(--s) * .2))}12%{opacity:.9;transform:scale(var(--s),calc(var(--s) * 1.1))}22%{opacity:.55;transform:scale(calc(var(--s) * .8),calc(var(--s) * .6))}34%{opacity:.9;transform:scale(var(--s),calc(var(--s) * 1.25))}60%{opacity:.45;transform:translateY(-3px) scale(calc(var(--s) * .7),calc(var(--s) * .9))}80%,100%{opacity:0;transform:translateY(-6px) scale(calc(var(--s) * .4),calc(var(--s) * .5))}}
.nmp-beat{left:50%;bottom:22%;width:74%;height:52%;margin-left:-37%;border-radius:50%;filter:none!important;
  box-shadow:inset 0 0 10px 2px rgba(230,20,30,.5),0 0 8px rgba(230,20,30,.3);animation-name:nmBeat;animation-timing-function:ease-out}
@keyframes nmBeat{0%{opacity:0;transform:scale(.96)}8%{opacity:.7;transform:scale(1.03)}18%{opacity:.15;transform:scale(1)}26%{opacity:.55;transform:scale(1.05)}44%,100%{opacity:0;transform:scale(1.08)}}
.unit.nm-hot .nm-aura .nmp-rage,.unit.nm-hot .nm-aura .nmp-beat{animation-duration:1.15s}
.unit.nm-hot .nm-aura .nmp-rage{width:9px;height:19px;margin-left:-4.5px}
/* Disruptive: kleine Energiekugeln erscheinen, zittern, springen in zwei Haelften und fallen */
.nmp-orbx{width:10px;height:10px;margin-left:-5px;opacity:1;animation:none}
.nmp-orbx>b{top:0;width:10px;height:10px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#dff0ff 0 16%,#3a8eff 48%,#1e52b8 100%);
  animation:nmOrbL var(--d) ease-in var(--del) infinite}
.nmp-orbx>b:first-child{left:0;clip-path:polygon(0 0,60% 0,40% 45%,55% 60%,38% 100%,0 100%)}
.nmp-orbx>b:last-child{left:0;clip-path:polygon(60% 0,100% 0,100% 100%,38% 100%,55% 60%,40% 45%);animation-name:nmOrbR}
@keyframes nmOrbL{0%{opacity:0;transform:scale(0)}8%{opacity:1;transform:scale(1.1)}12%{transform:scale(1)}20%{transform:translateX(-1px)}23%{transform:translateX(1px)}26%{transform:translateX(-1px)}29%{opacity:1;transform:translateX(0)}52%{opacity:.85;transform:translate(calc(var(--dx) * -1),var(--fall)) rotate(-50deg)}60%,100%{opacity:0;transform:translate(calc(var(--dx) * -1.2),var(--fall)) rotate(-60deg)}}
@keyframes nmOrbR{0%{opacity:0;transform:scale(0)}8%{opacity:1;transform:scale(1.1)}12%{transform:scale(1)}20%{transform:translateX(-1px)}23%{transform:translateX(1px)}26%{transform:translateX(-1px)}29%{opacity:1;transform:translateX(0)}52%{opacity:.85;transform:translate(var(--dx),var(--fall)) rotate(50deg)}60%,100%{opacity:0;transform:translate(calc(var(--dx) * 1.2),var(--fall)) rotate(60deg)}}
/* Plated: Stahlplatten schieben sich an die Seiten, kurzer Glanz */
.nmp-plate{width:12px;height:15px;margin-left:-6px;border-radius:2px 2px 5px 5px;background:linear-gradient(90deg,#e4eef6,#a8b8c8 55%,#6c7c8e);box-shadow:0 0 0 .9px #140a1c;animation-name:nmPlate;animation-timing-function:cubic-bezier(.3,1.4,.6,1)}
.nmp-plate>b{left:50%;top:2px;width:7px;height:7px;margin-left:-3.5px;background:#fffbe8;clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);opacity:0;animation:nmGlint var(--d) ease-out var(--del) infinite}
@keyframes nmPlate{0%{opacity:0;transform:translateX(var(--dx))}12%{opacity:.8;transform:translateX(0)}60%{opacity:.75;transform:translateX(0)}75%,100%{opacity:0;transform:translateX(0) scale(.9)}}
@keyframes nmGlint{0%,16%{opacity:0;transform:scale(0)}21%{opacity:1;transform:scale(1)}30%,100%{opacity:0;transform:scale(.2)}}
/* Splitting: Schleimblasen steigen auf und teilen sich */
.nmp-blob{width:10px;height:10px;margin-left:-5px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#e0ffb8 0 18%,#8ae04a 45%,#3e9a24 95%);box-shadow:0 0 0 .8px rgba(20,10,28,.6);animation-name:nmBlob;animation-timing-function:ease-in-out}
@keyframes nmBlob{0%{opacity:0;transform:translate(0,0) scale(.4)}15%{opacity:.9;transform:translate(0,calc(var(--rise) * -.4)) scale(1.15)}35%{transform:translate(0,calc(var(--rise) * -.7)) scale(1.2,.9)}60%{opacity:.85;transform:translate(var(--dx),calc(var(--rise) * -1)) scale(.75)}100%{opacity:0;transform:translate(calc(var(--dx) * 1.4),calc(var(--rise) * -1.3)) scale(.5)}}
/* Hunting: kurzer roter Ziellaser nach vorne, Fadenkreuz am Ende */
.nmp-laser{left:-6%;width:34%;height:2px;background:linear-gradient(90deg,rgba(255,50,40,.9),rgba(255,60,50,0));transform-origin:0 50%;transform-origin:100% 50%;animation-name:nmLaser;animation-timing-function:ease-in-out}
@keyframes nmLaser{0%,100%{opacity:.15;transform:scaleX(.85)}40%,60%{opacity:.75;transform:scaleX(1)}}
.nmp-reticle{left:-6%;width:0;height:0;opacity:1;animation:none}
.nmp-reticle>b{left:-8px;top:-8px;width:16px;height:16px;box-sizing:border-box;border-radius:50%;border:2.5px solid #ff4636;box-shadow:0 0 0 1px rgba(20,10,28,.8),inset 0 0 0 1px rgba(20,10,28,.6);background:radial-gradient(circle,#ff4a3a 0 16%,rgba(255,74,58,0) 22%);animation:nmRet var(--d) ease-in-out var(--del) infinite}
/* Kreuz-Striche */
.nmp-reticle>u{left:-11px;top:-1px;width:22px;height:2px;background:linear-gradient(90deg,#ff4636 0 6px,transparent 6px 16px,#ff4636 16px);animation:nmRet var(--d) ease-in-out var(--del) infinite}
@keyframes nmRet{0%,100%{opacity:.25;transform:scale(1.3) rotate(0)}40%,60%{opacity:.95;transform:scale(1) rotate(90deg)}}
/* Withering: Asche und welke Flocken rieseln */
.nmp-ash{width:8px;height:7px;margin-left:-4px;border-radius:1px 5px 1px 5px;background:linear-gradient(135deg,#a89068,#4e3e26);animation-name:nmAsh;animation-timing-function:linear}
@keyframes nmAsh{0%{opacity:0;transform:translate(0,0) rotate(0)}12%{opacity:.9}35%{transform:translate(var(--dx),calc(var(--fall) * .35)) rotate(calc(var(--rot) * .35))}65%{opacity:.6;transform:translate(calc(var(--dx) * -.5),calc(var(--fall) * .65)) rotate(calc(var(--rot) * .65))}100%{opacity:0;transform:translate(var(--dx),var(--fall)) rotate(var(--rot))}}
/* Siphoning: Funken (cyan/gold) werden spiralfoermig eingesogen */
.nmp-sip{left:50%;bottom:48%;width:0;height:0;opacity:1;animation-name:nmSipR;animation-timing-function:linear}
.nmp-sip>b{left:-3.5px;top:-3.5px;width:7px;height:7px;box-shadow:0 0 0 .8px rgba(20,10,28,.7);border-radius:50%;background:radial-gradient(circle,#e8ffff 0 25%,#3ad6e6 55%,rgba(58,214,230,0) 100%);animation:nmSip var(--d) cubic-bezier(.4,0,.8,.7) var(--del) infinite}
.nmp-sip.g>b{background:radial-gradient(circle,#fffbe0 0 25%,#ffd23a 55%,rgba(255,210,58,0) 100%)}
@keyframes nmSipR{from{transform:rotate(var(--a0)) scaleY(.75)}to{transform:rotate(calc(var(--a0) - 540deg)) scaleY(.75)}}
@keyframes nmSip{0%{opacity:0;transform:translateX(var(--rr)) scale(1.1)}15%{opacity:.9}85%{opacity:.75;transform:translateX(0) scale(.4)}100%{opacity:0;transform:translateX(0) scale(.2)}}
`;
document.head.appendChild(css);
const nmCount = e => e.boss ? 7 : e.elite ? 5 : 4;
window.NM_AURA_FX = FX; window.NM_AURA_COL2 = COL;
window.nmAuraOn = function(e){
  if(!e || !e.el) return;
  const sp = e.el.querySelector('.sprite'); if(!sp) return;
  const ids = (e.nmAfx || []).filter(id => FX[id]).slice(0, 2), sig = ids.join(',');
  let a = e.el.querySelector('.nm-aura');
  if(a && a.dataset.sig !== sig){ a.remove(); a = null; }
  if(!a && ids.length){
    const H = sp.getBoundingClientRect().height || 110, k = Math.max(.7, Math.min(2, H / 110)), n = ids.length > 1 ? Math.max(2, nmCount(e) - 2) : nmCount(e);
    e.el.classList.add('nmx'); e.el.style.setProperty('--nmc', COL[ids[0]] || '184,154,255');
    a = document.createElement('div'); a.className = 'nm-aura' + (ids.length > 1 ? ' nm-two' : ''); a.dataset.sig = sig;
    a.innerHTML = '<i class="nm-halo"></i><i class="nm-floor"></i>' + ids.map(id => FX[id](n, k)).join('');
    sp.insertBefore(a, sp.firstChild);
  }
  if(!a) return;
  try { e.el.classList.toggle('nm-hot', ids.includes('frenzied') && e.hp > 0 && e.hp < e.maxHp * .5); } catch(x){}
  try { a.classList.toggle('nm-spent-undying', !!(e.nmSt && e.nmSt.undyingUsed)); a.classList.toggle('nm-spent-warded', !!(e.nmSt && e.nmSt.wardR === S.round && e.nmSt.wardN >= ((e.nmV && e.nmV.warded) || 1))); } catch(x){}
};
window.nmAuraOff = function(e){ if(!e || !e.el) return; e.el.classList.remove('nmx', 'nm-hot'); e.el.querySelectorAll('.nm-aura').forEach(x => x.remove()); };
})();
