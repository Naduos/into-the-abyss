/* === 13.12. Kampf-UI "bemaltes Holz" (Nutzerwahl Entwurf C): Gegner-Namensschilder als Holzschild mit dicker Kontur,
   Elite/Boss als schraeger Reiter auf der Schildecke (kostet keine Namensbreite), Bossname zweizeilig ausgewogen,
   HUD-Knoepfe (Menu/Stats/Achievements/Inventory), Helden-Umschalter und End Turn im selben Stil. Schrift Lilita One
   (SIL OFL 1.1, unveraendert eingebettet, Lizenz in c30/kui_lilita_OFL.txt), kein externer Abruf. Schildbreite: enamefit.js. */
(() => {
const K = '#1c1008', OL = `-1px -1px 0 ${K},1px -1px 0 ${K},-1px 1px 0 ${K},1px 1px 0 ${K},0 2px 0 ${K}`;
const WOOD = 'repeating-linear-gradient(178deg,rgba(0,0,0,0) 0 5px,rgba(60,30,10,.18) 5px 6px),linear-gradient(180deg,#b07a42 0%,#8a5628 100%)';
const F = "'Lilita One','KLilita','Arial Black',sans-serif";
const st = document.createElement('style'); st.id = 'kuiStyle';
st.textContent = `@font-face{font-family:'KLilita';font-weight:400;font-display:block;src:url(data:font/ttf;base64,__KLILITA__) format('truetype')}
.unit:not(.player) .uname{font-family:${F};font-weight:400;font-size:14px;letter-spacing:.3px;color:#fff3d8;display:inline-block;position:relative;
  background:${WOOD}!important;border:2.5px solid ${K};border-radius:5px!important;padding:0 9px 1px!important;
  box-shadow:inset 0 2px 0 rgba(255,220,170,.2),0 3px 0 ${K};text-shadow:${OL}!important;text-decoration:none!important}
.unit.enemy.elite .uname{color:#ffd860}
.unit.ally .uname{color:#9ae8ff}
.unit.enemy:not(.dead):hover .uname{color:#ffb08a}
.unit.enemy.boss .uname{color:#ffe08a;font-size:17px;width:max-content;max-width:220px;white-space:normal;text-wrap:balance;line-height:1.05;padding:3px 13px 4px!important;
  background:repeating-linear-gradient(178deg,rgba(0,0,0,0) 0 6px,rgba(40,10,10,.2) 6px 7px),linear-gradient(180deg,#8e3a2a 0%,#5e2018 100%)!important}
.unit:not(.player) .uname .etag{font:400 11px/1 ${F};letter-spacing:.4px;text-transform:uppercase;color:${K};background:#ffcf3a;
  border:2px solid ${K};border-radius:4px;padding:2px 4px 1px;margin:0;position:absolute;left:3px;top:-19px;z-index:2;
  transform:rotate(-6deg);box-shadow:0 2px 0 ${K};text-shadow:none!important;vertical-align:baseline;pointer-events:none}
.unit:not(.player) .uname .etag.boss{color:#fff;background:#e0402a;text-shadow:0 1px 0 ${K}!important}
.unit:not(.player) .uname .erole{margin-left:4px}.unit:not(.player) .uname .erole svg{filter:drop-shadow(0 1px 0 ${K})}
#menuBtn,#statsBtn,#invBtn,#achHud,.hudBtn{font-family:${F};font-weight:400;font-size:17px;letter-spacing:.4px;color:#fff3d8;
  background:repeating-linear-gradient(178deg,rgba(0,0,0,0) 0 6px,rgba(60,30,10,.16) 6px 7px),linear-gradient(180deg,#a8723c 0%,#82502a 100%);
  border:2.5px solid ${K};border-radius:6px;box-shadow:inset 0 2px 0 rgba(255,220,170,.2),0 4px 0 ${K};padding:3px 14px;text-shadow:${OL}}
#menuBtn svg path{stroke:#fff3d8;filter:drop-shadow(0 1px 0 ${K})}
.hudBtn span,#achHud *{color:#fff3d8}
.hudBtn span{background:rgba(28,16,8,.35)}
.hudBtn::after{display:none!important}
.hudBtn:hover:not(:disabled){border-color:${K};box-shadow:inset 0 2px 0 rgba(255,220,170,.2),0 4px 0 ${K};filter:brightness(1.12)}
.hudBtn:active:not(:disabled){transform:translateY(3px);box-shadow:inset 0 2px 0 rgba(255,220,170,.2),0 1px 0 ${K}}
.hsw,.hsw span,.hsw b{font-family:${F};font-weight:400}
.hsw{font-size:14px;letter-spacing:.3px;border-radius:5px;background:linear-gradient(180deg,#6a4626,#4a2e16);border:2.5px solid ${K};color:#e8d6b8;box-shadow:inset 0 1px 0 rgba(255,220,170,.25)}
.hsw span{font-size:13px}
.hsw.on{background:linear-gradient(180deg,#b07a42,#8a5628);border-color:${K};color:#ffd860;box-shadow:inset 0 2px 0 rgba(255,220,170,.2),0 0 0 2px #ffcf3a;text-shadow:0 1px 0 ${K}}
#endTurn{font-family:${F};font-weight:400;font-size:24px;letter-spacing:.5px;color:#fff;border-radius:8px;
  background:linear-gradient(180deg,#ffd84a 0%,#f2a81c 100%);border:3px solid ${K};
  box-shadow:inset 0 2px 0 rgba(255,255,255,.28),inset 0 -4px 0 rgba(160,80,0,.35),0 5px 0 ${K},0 8px 14px rgba(0,0,0,.45);
  text-shadow:-1.5px -1.5px 0 ${K},1.5px -1.5px 0 ${K},-1.5px 1.5px 0 ${K},1.5px 1.5px 0 ${K},0 3px 0 ${K}}
#endTurn:active:not(:disabled){transform:translateY(4px);box-shadow:inset 0 2px 0 rgba(255,255,255,.28),0 1px 0 ${K}}
#endTurn small{font-family:Inter,sans-serif;text-shadow:0 1px 0 ${K}}`;
document.head.appendChild(st);
if(document.fonts && document.fonts.load) document.fonts.load("14px KLilita").then(() => { try { (S.enemies || []).forEach(e => window.fitEnemyName && fitEnemyName(e, 1)); } catch(x){} });
})();
