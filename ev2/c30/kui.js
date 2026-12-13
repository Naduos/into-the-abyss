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
.unit.player.active .uname .who{color:#ffd860;box-shadow:inset 0 2px 0 rgba(255,220,170,.2),0 3px 0 ${K},0 0 0 2px #ffcf3a}
.unit.player.dead .uname .who{filter:grayscale(1) brightness(.6);opacity:.75}`;
document.head.appendChild(st);
if(document.fonts && document.fonts.load) document.fonts.load("14px KLilita").then(() => { try { (S.enemies || []).forEach(e => window.fitEnemyName && fitEnemyName(e, 1)); } catch(x){} });
})();
