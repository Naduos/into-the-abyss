/* === 13.12. Schriften (Nutzerwahl V2): alles eingebettet, kein Abruf von Google Fonts mehr (Link wird in c30.py entfernt).
   Titel, Kartennamen, Labels, Kosten, Zahlen: Lilita One (aus kui.js). Fliesstext, Kartentext, Tooltips, Glossar, Menues, Recap: Nunito.
   Umsetzung ueber Schrift-Aliase, damit alle bestehenden Regeln (auch SVG/JS-Strings) greifen:
   'Cinzel' und 'Abyss Serif' -> Lilita, 'Inter' und 'Georgia' -> Nunito. Logo: Cinzel-Teilsatz ('Cinzel Logo').
   Biom-Schriften (Uncial Antiqua, Pirata One, Germania One, Aladin) unveraendert eingebettet (Reserved Font Names),
   IM Fell English SC als Latin-Teilsatz. Alle SIL OFL 1.1, Lizenzen in c30/fonts/OFL_*.txt und c30/kui_lilita_OFL.txt.
   Kartennamen: eine Zeile, Schrift passt sich an; zu lang -> zwei ausgewogene Zeilen, notfalls drei (fitCardName). */
(() => {
const LIL = ((document.getElementById('kuiStyle') || {}).textContent || '').match(/url\((data:font\/ttf;base64,[^)]+)\)/);
const ff = (fam, url, fmt, w) => `@font-face{font-family:'${fam}';font-style:normal;font-weight:${w};font-display:block;src:url(${url}) format('${fmt}')}`;
const NUN = 'data:font/woff2;base64,__F_NUNITO__';
let css = ff('Inter', NUN, 'woff2', '100 1000') + ff('Georgia', NUN, 'woff2', '100 1000')
  + ff('Cinzel Logo', 'data:font/woff2;base64,__F_CINZEL__', 'woff2', '400 900')
  + ff('IM Fell English SC', 'data:font/woff2;base64,__F_IMFELL__', 'woff2', '400')
  + ff('Pirata One', 'data:font/ttf;base64,__F_PIRATA__', 'truetype', '400')
  + ff('Germania One', 'data:font/ttf;base64,__F_GERMANIA__', 'truetype', '400')
  + ff('Aladin', 'data:font/ttf;base64,__F_ALADIN__', 'truetype', '400')
  + ff('Uncial Antiqua', 'data:font/ttf;base64,__F_UNCIAL__', 'truetype', '400');
if(LIL) css += ff('Lilita One', LIL[1], 'truetype', '1 1000') + ff('Cinzel', LIL[1], 'truetype', '1 1000') + ff('Abyss Serif', LIL[1], 'truetype', '1 1000');
const OL = '#0d0a1c', LF = "'KLilita','Lilita One',sans-serif";
css += `
html body .ti-logo,html body .ti-logo *{font-family:'Cinzel Logo',serif!important}
.card .cname{font-family:${LF}!important;font-weight:400!important;letter-spacing:.3px;white-space:nowrap;overflow:visible;
  text-shadow:-1px -1px 0 ${OL},1px -1px 0 ${OL},-1px 1px 0 ${OL},1px 1px 0 ${OL},0 1.5px 0 ${OL}!important}
.card .cost,.card .ctype,.rlabel,.rlabel *,.float{font-family:${LF}!important;font-weight:400!important}
.card .ctype{letter-spacing:.6px}.rlabel,.rlabel *{letter-spacing:.5px}
.herohead,.tpl-chip,.tpl-rn,.tpl-rar,.tpl-sep b{font-family:${LF}!important;font-weight:400!important}
#overlay h1{font-weight:400!important}`;
const st = document.createElement('style'); st.id = 'fontsStyle'; st.textContent = css; document.head.appendChild(st);

// Kartennamen anpassen: gemessen in einem unsichtbaren Messfeld (ohne Drehung/Skalierung der Handkarten)
const M = document.createElement('div');
M.style.cssText = 'position:fixed;left:-9999px;top:0;visibility:hidden;pointer-events:none;contain:layout';
const MIN = [0, 10.5, 9, 7];
window.fitCardName = el => {
  const n = el && el.querySelector && el.querySelector('.cname'); if(!n || !n.isConnected || !n.clientWidth) return;
  n.style.fontSize = ''; n.style.whiteSpace = ''; n.style.textWrap = '';
  const cs = getComputedStyle(n), base = parseFloat(cs.fontSize);
  const avail = n.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), H = n.clientHeight;
  if(!M.isConnected) document.body.appendChild(M);
  M.style.fontFamily = cs.fontFamily; M.style.fontWeight = cs.fontWeight; M.style.letterSpacing = cs.letterSpacing; M.style.lineHeight = String((parseFloat(cs.lineHeight) || base * 1.05) / base);   // als Faktor, damit er mit der Schriftgroesse mitwaechst
  M.innerHTML = n.innerHTML;
  const fits = (s, lines) => {
    M.style.fontSize = s + 'px';
    if(lines === 1){ M.style.display = 'inline-block'; M.style.width = 'auto'; M.style.whiteSpace = 'nowrap'; M.style.textWrap = ''; return M.offsetWidth <= avail + .5; }
    M.style.display = 'block'; M.style.width = avail + 'px'; M.style.whiteSpace = 'normal'; M.style.textWrap = 'balance';
    const h = M.offsetHeight; return M.scrollWidth <= avail + .5 && h <= H + .5 && h <= s * 1.08 * lines + 2;
  };
  let res = null;
  for(let lines = 1; lines <= 3 && !res; lines++) for(let s = base; s >= MIN[lines]; s -= .5) if(fits(s, lines)){ res = [s, lines]; break; }
  if(!res) res = [MIN[3], 3];
  if(res[0] !== base) n.style.fontSize = res[0] + 'px';
  if(res[1] > 1){ n.style.whiteSpace = 'normal'; n.style.textWrap = 'balance'; }
  M.innerHTML = '';
};
const _fcd = fitCardDesc;
fitCardDesc = function(el, tries){ const r = _fcd.apply(this, arguments); if(!PREVIEW) requestAnimationFrame(() => { try { fitCardName(el); } catch(e){} }); return r; };
// nach dem Laden der Schriften alles einmal neu messen (Breiten aendern sich)
const refit = () => document.querySelectorAll('.card').forEach(c => { try { fitCardName(c); fitCardDesc(c); } catch(e){} });
if(document.fonts){ document.fonts.ready.then(refit); document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', refit); }
})();
