/* 08.12.: Titel bleibt einzeilig, auch waehrend der Buchstabenabstand-Animation (biName 30px -> 2px). Vorher brach z. B.
   "The Clockwork Citadel" anfangs in zwei Zeilen um, die Affix-Box stand ~110px tiefer und sprang dann hoch. Flex + center
   haelt die ueberbreite Zeile mittig. Zahnrad der Citadel: eigenes Einblenden bis zur Enddeckkraft + Drehen (biFade hatte citTick ersetzt).
   07.12.: Biom-Intro blitzte den Kampfbildschirm kurz auf (Overlay blendete von opacity 0 ein und gab das Spielfeld dahinter frei).
   Jetzt ist das Overlay sofort deckend schwarz, nur der Inhalt blendet ein. Gilt fuer alle Biome, solo und Koop (nur CSS, kein Sync-Einfluss). */
{ const st = document.createElement('style'); st.id = 'biFadeCss'; st.textContent = `
#biomeIntro.show{animation:none}
#biomeIntro.show > *{animation:biFade .8s ease-out}
#biomeIntro .bi-name{white-space:nowrap;display:flex;justify-content:center}
#biomeIntro.show > .cit-gearw{animation:citGearIn .8s ease-out both}   /* 09.12.: nur Deckkraft auf dem Wrapper, Drehung bleibt ungestoert auf dem SVG */
/* 26.12. (Nutzer: Buchstaben springen am Ende kurz): vorher lief letter-spacing 30px -> 2px, in Ruhe galt aber 0, dazu springt letter-spacing in ganzen
   Pixeln. Jetzt gleitet jeder Buchstabe per transform genau in seine Ruhelage. Zwei Lagen, damit keine Kontur ueber dem Nachbarbuchstaben liegt. */
#biomeIntro .bi-name{animation:none}
#biomeIntro .bi-w{display:grid}#biomeIntro .bi-w>span{grid-area:1/1;white-space:pre}#biomeIntro .bi-w>.f{text-shadow:none}
#biomeIntro .bi-w i{display:inline-block;font-style:normal;white-space:pre}
#biomeIntro.show .bi-w i{animation:biLt 1.4s cubic-bezier(.16,.72,.24,1) backwards}
@keyframes biLt{from{transform:translateX(var(--lx));opacity:0}60%{opacity:1}to{transform:translateX(0);opacity:1}}
@keyframes citGearIn{from{opacity:0}to{opacity:.94}}
`; document.head.appendChild(st); }
{ const _bh = biomeIntroHTML; biomeIntroHTML = function(){ return _bh.apply(this, arguments).replace(/(<h1 class="bi-name"[^>]*)>([^<]+)(?=<\/h1>)/, (q, a, t) => { const m = (t.length - 1) / 2, L = [...t].map((c, i) => `<i style="--lx:${((i - m) * 28).toFixed(0)}px">${c}</i>`).join('');
  return `${a} aria-label="${t}"><span class="bi-w" aria-hidden="true"><span>${L}</span><span class="f">${L}</span></span>`; }); }; }
/* 26.12. (Nutzer: Bildschirm hakt am Anfang): solange er einblendet, warten Licht (lightfx.js) und Umrisse (dbffx.js) der Figuren dahinter */
window.biAuftritt = () => { const e = document.getElementById('biomeIntro'); return !!(e && e.classList.contains('show') && performance.now() - (e._auf || 0) < 1700); };
{ const _sb = showBiomeIntro; showBiomeIntro = function(){ const e0 = document.getElementById('biomeIntro'), neu = !(e0 && e0.classList.contains('show')), r = _sb.apply(this, arguments); if(neu){ const e = document.getElementById('biomeIntro'); if(e) e._auf = performance.now(); } return r; }; }
