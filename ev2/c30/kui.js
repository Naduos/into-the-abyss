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
.hudBtn:hover:not(:disabled){border-color:${K};box-shadow:inset 0 2px 0 rgba(255,220,170,.2),0 4px 0 ${K};filter:brightness(1.12);outline:2px solid #ffcf3a;outline-offset:1px}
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
/* 13.12. (2): derselbe Holz-Stil fuer alle Menue-Knoepfe ausserhalb des Kampfs (Titel, Heldenwahl, Shop, Lagerfeuer, Pause/Optionen,
   Bestaetigung, Inventar, Belohnung ...) und die Spielernamen unter den Helden. Bildkarten (Event-Optionen, Lagerfeuer-Kacheln,
   Spielstand-Plaetze, Karten) bleiben unveraendert. Hohe Spezifitaet, weil ui_temple.css/btn.py mit 'html body .tpl button...' arbeiten. */
const P = 'html:not(.k0):not(.k1) body:not(.k2):not(.k3)';
const SEC = ['button.b-sec', 'button.mbtn:not(.b-pri):not(.gold):not(.danger):not(.red):not(.copybtn)', 'button.ti-btn.ti-sec', 'button.tpl-btn:not(.gold):not(.red)', 'button.skip', 'button.inv-tab', 'button.hs-cbbtn', '.tpl-stone'];
const PRI = ['button.b-pri:not(#optLog)', 'button.ti-btn.ti-play', 'button.tpl-btn.gold', 'button.hs-go', '.tpl-gold'];
const DAN = ['button.mbtn.danger', 'button.tpl-btn.red'];
const ALL = SEC.concat(PRI, DAN), J = (L, suf = '') => L.map(x => `${P} ${x}${suf}`).join(',');
const REDW = 'repeating-linear-gradient(178deg,rgba(0,0,0,0) 0 6px,rgba(40,10,10,.2) 6px 7px),linear-gradient(180deg,#9a3a2a 0%,#64201a 100%)';
const WOOD2 = 'repeating-linear-gradient(178deg,rgba(0,0,0,0) 0 6px,rgba(60,30,10,.13) 6px 7px),linear-gradient(180deg,#a8723c 0%,#82502a 100%)';
st.textContent += `
${J(ALL)}{font-family:${F}!important;font-weight:400!important;letter-spacing:.4px!important;border:2.5px solid ${K}!important;border-radius:7px!important;transition:transform .1s,filter .12s!important}
${J(ALL, '::after')}{content:none!important;display:none!important}
${J(SEC)}{background:${WOOD2}!important;color:#fff3d8!important;text-shadow:${OL}!important;box-shadow:inset 0 2px 0 rgba(255,220,170,.2),0 4px 0 ${K}!important}
${J(DAN)}{background:${REDW}!important;color:#ffe6d8!important;text-shadow:${OL}!important;box-shadow:inset 0 2px 0 rgba(255,200,170,.18),0 4px 0 ${K}!important}
${J(PRI)}{background:linear-gradient(180deg,#ffd84a 0%,#f2a81c 100%)!important;color:#fff!important;text-shadow:-1.5px -1.5px 0 ${K},1.5px -1.5px 0 ${K},-1.5px 1.5px 0 ${K},1.5px 1.5px 0 ${K},0 2px 0 ${K}!important;box-shadow:inset 0 2px 0 rgba(255,255,255,.28),inset 0 -3px 0 rgba(160,80,0,.3),0 4px 0 ${K}!important}
${J(ALL, ':hover:not(:disabled)')}{filter:brightness(1.12)!important;transform:translateY(-1px)!important}
${J(SEC.concat(DAN), ':hover:not(:disabled)')}{outline:2px solid #ffcf3a!important;outline-offset:1px!important}
${J(PRI, ':hover:not(:disabled)')}{outline:2px solid #fff6d0!important;outline-offset:1px!important}
${J(ALL, ':active:not(:disabled)')}{transform:translateY(3px)!important;box-shadow:0 1px 0 ${K}!important}
${J(ALL, ':disabled')}{filter:grayscale(.85) brightness(.75)!important;opacity:.7!important;cursor:default!important;transform:none!important}
${J(SEC.concat(DAN), ' small')}{font-family:Inter,sans-serif!important;color:#f0dcc0!important;text-shadow:0 1px 0 ${K}!important;letter-spacing:0!important}
${J(PRI, ' small')}{font-family:Inter,sans-serif!important;color:#4a2a06!important;text-shadow:none!important;letter-spacing:0!important}
${P} button.tpl-btn .tpl-ico{border-color:${K}!important;background:radial-gradient(circle at 40% 35%,#c89058,#7a4a22 75%)!important;box-shadow:0 0 0 1px ${K}!important}
${P} button.tpl-btn.gold .tpl-ico{background:radial-gradient(circle at 40% 35%,#fff1c0,#e8b040 70%)!important}
${P} button.tpl-btn.red .tpl-ico{background:radial-gradient(circle at 40% 35%,#c85a40,#5a1a12 75%)!important}
${P} button.tpl-btn .tpl-k{font-family:Inter,sans-serif!important;color:#f0dcc0!important;background:rgba(28,16,8,.45)!important;border-color:${K}!important;text-shadow:none!important}
${P} button.tpl-btn.gold .tpl-k{color:#4a2a06!important;background:rgba(255,240,200,.5)!important}
${P} button.inv-tab.on{background:linear-gradient(180deg,#c89058,#9a6430)!important;color:#ffd860!important;box-shadow:inset 0 2px 0 rgba(255,220,170,.25),0 0 0 2px #ffcf3a,0 3px 0 ${K}!important}
${P} button.inv-tab:not(.on){background:linear-gradient(180deg,#6a4626,#4a2e16)!important}
${P} .dseg button.dbtn,${P} button.hs-gloss{font-family:${F}!important;font-weight:400!important;letter-spacing:.3px}
${P} .dseg button.dbtn.on{color:#fff!important;text-shadow:0 1px 0 ${K},0 0 1px ${K}!important}
.unit.player .uname .who{font:400 14px ${F}!important;letter-spacing:.4px;color:#fff3d8;text-shadow:${OL}!important}
.unit.player.active .uname .who{color:#ffd860}`;
document.head.appendChild(st);
if(document.fonts && document.fonts.load) document.fonts.load("14px KLilita").then(() => { try { (S.enemies || []).forEach(e => window.fitEnemyName && fitEnemyName(e, 1)); } catch(x){} });
})();
