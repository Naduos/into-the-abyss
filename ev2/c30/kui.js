/* === 13.12. Kampf-UI (auch Spielernamen unter den Helden im selben Holzschild, aktiver Held gelb mit Rand wie die Heldenwahl-Markierung) "bemaltes Holz" (Nutzerwahl Entwurf C): Gegner-Namensschilder als Holzschild mit dicker Kontur,
   Elite/Boss als schraeger Reiter auf der Schildecke (kostet keine Namensbreite), Bossname zweizeilig ausgewogen,
   (HUD-Knoepfe, Helden-Umschalter, End Turn und Menue-Knoepfe in Holz am 13.12. auf Nutzerwunsch zurueckgenommen.) Schrift Lilita One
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
.unit.player .uname .who{display:inline-block;font:400 14px ${F}!important;letter-spacing:.3px;color:#fff3d8;white-space:nowrap;margin-top:3px!important;
  background:${WOOD};border:2.5px solid ${K};border-radius:5px;padding:0 9px 1px;box-shadow:inset 0 2px 0 rgba(255,220,170,.2),0 3px 0 ${K};text-shadow:${OL}!important}
.unit.player .uname .who:empty{display:none}
.unit.player.active .uname .who{color:#ffd860;box-shadow:inset 0 2px 0 rgba(255,220,170,.2),0 0 0 2px #ffcf3a,0 0 7px 2px rgba(255,207,58,.45),0 5px 0 ${K}}   /* 20.12.: Goldrand vor dem Schlagschatten, damit er auch unten leuchtet */
.unit.player.dead .uname .who{filter:grayscale(1) brightness(.6);opacity:.75}`;
/* 13.12. (3) Knoepfe "flach im Comic-Stil" (Nutzerwahl Entwurf B): Indigo-Flaeche, dicke Kontur, harter versetzter Schatten, leicht
   ungleiche Ecken, Lilita mit Kontur; Hauptknopf sattgelb, Gefahr rot. Gilt fuer Menues ausserhalb des Kampfs, Kampf-HUD oben,
   Heldenumschalter und End Turn. Unveraendert: Bildkarten (Events, Lagerfeuer-Kacheln, Spielstaende), Spielkarten, An/Aus-Schalter.
   Hohe Spezifitaet, weil ui_temple.css/btn.py mit 'html body .tpl button...' und !important arbeiten. */
const P = 'html:not(.k0):not(.k1) body:not(.k2):not(.k3)', I = '#0d0a1c';
const SEC = ['button.b-sec', 'button.mbtn:not(.b-pri):not(.gold):not(.danger):not(.red):not(.copybtn)', 'button.ti-btn.ti-sec', 'button.tpl-btn:not(.gold):not(.red)',
  'button.skip', 'button.inv-tab', 'button.hs-cbbtn', '.tpl-stone', 'button.hudBtn', 'button#menuBtn', 'button#statsBtn', 'button#invBtn', 'button#achHud', 'button.hsw'];
const PRI = ['button.b-pri:not(#optLog)', 'button.ti-btn.ti-play', 'button.tpl-btn.gold', 'button.hs-go', '.tpl-gold', 'button#endTurn'];
const DAN = ['button.mbtn.danger', 'button.tpl-btn.red'];
const ALL = SEC.concat(PRI, DAN), J = (L, suf = '') => L.map(x => `${P} ${x}${suf}`).join(',');
const OLI = `-1px -1px 0 ${I},1px -1px 0 ${I},-1px 1px 0 ${I},1px 1px 0 ${I}`;
st.textContent += `
${J(ALL)}{font-family:${F}!important;font-weight:400!important;letter-spacing:.4px!important;border:2.5px solid ${I}!important;border-radius:9px 4px 9px 4px!important;transition:transform .1s,background .12s!important}
${J(ALL, '::after')}{content:none!important;display:none!important}
${J(SEC)}{background:#3d3270!important;color:#f4efff!important;text-shadow:${OLI},0 2px 0 ${I}!important;box-shadow:inset 0 -4px 0 #2c2356,inset 0 2px 0 #5a4c98,4px 4px 0 ${I}!important}
${J(PRI)}{background:#ffc93c!important;color:#fff!important;text-shadow:-1.5px -1.5px 0 ${I},1.5px -1.5px 0 ${I},-1.5px 1.5px 0 ${I},1.5px 1.5px 0 ${I},0 2px 0 ${I}!important;box-shadow:inset 0 -4px 0 #e89a1a,inset 0 2px 0 #ffe48a,4px 4px 0 ${I}!important}
${J(DAN)}{background:#a8323a!important;color:#fff!important;text-shadow:${OLI},0 2px 0 ${I}!important;box-shadow:inset 0 -4px 0 #7e2028,inset 0 2px 0 #d05a5a,4px 4px 0 ${I}!important}
${J(ALL, ' small')},${J(ALL, ' .tpl-l small')}{font-family:Inter,sans-serif!important;letter-spacing:0!important;text-shadow:none!important}
${J(SEC, ' small')}{color:#cfc6f0!important}${J(PRI, ' small')}{color:#5a3008!important}${J(DAN, ' small')}{color:#ffd8d4!important}
${J(SEC, ':hover:not(:disabled)')}{background:#4c3f8a!important}
${J(PRI, ':hover:not(:disabled)')}{background:#ffd65c!important}
${J(DAN, ':hover:not(:disabled)')}{background:#bc3c44!important}
${J(ALL, ':hover:not(:disabled)')}{transform:translate(-1px,-1px)!important}
${J(SEC, ':active:not(:disabled)')}{transform:translate(3px,3px)!important;box-shadow:inset 0 2px 0 #2c2356,1px 1px 0 ${I}!important}
${J(PRI, ':active:not(:disabled)')}{transform:translate(3px,3px)!important;box-shadow:inset 0 2px 0 #e89a1a,1px 1px 0 ${I}!important}
${J(DAN, ':active:not(:disabled)')}{transform:translate(3px,3px)!important;box-shadow:inset 0 2px 0 #7e2028,1px 1px 0 ${I}!important}
${J(ALL, ':disabled')}{filter:grayscale(.9) brightness(.7)!important;opacity:.65!important;cursor:default!important;transform:none!important}
${P} button.tpl-btn .tpl-ico{background:#2c2356!important;border-color:${I}!important;box-shadow:none!important}
${P} button.tpl-btn.gold .tpl-ico{background:#fff1c0!important}
${P} button.tpl-btn.red .tpl-ico{background:#7e2028!important}
${P} button.tpl-btn .tpl-k{font-family:Inter,sans-serif!important;color:#e8e0ff!important;background:#2c2356!important;border-color:${I}!important;text-shadow:none!important}
${P} button.tpl-btn.gold .tpl-k{color:#5a3008!important;background:#ffe48a!important}
${P} button.hsw.on,${P} button.inv-tab.on{background:#5a4ca8!important;color:#ffd860!important;box-shadow:inset 0 -3px 0 #3d3270,3px 3px 0 ${I},0 0 0 2px #ffc93c!important}
${P} button.hsw{box-shadow:inset 0 -3px 0 #2c2356,inset 0 2px 0 #5a4c98,3px 3px 0 ${I}!important}
${P} button.hsw span,${P} button.hsw b{font-family:${F}!important;font-weight:400!important}
${P} button.hudBtn span{background:rgba(13,10,28,.45)!important;color:#fff!important}
${P} button#endTurn{font-size:24px!important}
${P} button#endTurn small{font-family:Inter,sans-serif!important;color:#5a3008!important}`;
document.head.appendChild(st);
if(document.fonts && document.fonts.load) document.fonts.load("14px KLilita").then(() => { try { (S.enemies || []).forEach(e => window.fitEnemyName && fitEnemyName(e, 1)); } catch(x){} });
})();
