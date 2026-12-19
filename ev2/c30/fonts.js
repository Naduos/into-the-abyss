/* === 13.12. Schriften (Nutzerwahl V2): alles eingebettet, kein Abruf von Google Fonts mehr (Link wird in c30.py entfernt).
   Titel, Kartennamen, Labels, Kosten, Zahlen: Lilita One (aus kui.js). Fliesstext, Kartentext, Tooltips, Glossar, Menues, Recap: Nunito.
   Umsetzung ueber Schrift-Aliase, damit alle bestehenden Regeln (auch SVG/JS-Strings) greifen:
   'Cinzel' und 'Abyss Serif' -> Lilita, 'Inter' und 'Georgia' -> Nunito. Logo: Cinzel-Teilsatz ('Cinzel Logo').
   Biom-Schriften (Uncial Antiqua, Pirata One, Germania One, Aladin) unveraendert eingebettet (Reserved Font Names),
   IM Fell English SC als Latin-Teilsatz. Alle SIL OFL 1.1, Lizenzen in c30/fonts/OFL_*.txt und c30/kui_lilita_OFL.txt.
   Kartennamen: eine Zeile, Schrift passt sich an; zu lang -> zwei ausgewogene Zeilen, nie mehr als zwei, erste Zeile vom Kosten-Kreis eingerueckt (fitCardName). */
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
const MIN = [0, 10.5], MIN2 = 7.5, FCN_CACHE = new Map();
window.fitCardName = el => {
  const n = el && el.querySelector && el.querySelector('.cname'); if(!n || !n.isConnected || !n.clientWidth) return;
  // Zustand vor dem ersten Anpassen merken (Polster aus CSS/gemnames), bei jedem Aufruf zuruecksetzen
  if(n.dataset.cnPl === undefined){ n.dataset.cnPl = n.style.paddingLeft; n.dataset.cnPr = n.style.paddingRight; }
  if(n.dataset.cnTxt !== undefined){ if(n.textContent.replace(/\s+/g, ' ') === n.dataset.cnTxt.replace(/\s+/g, ' ')) n.textContent = n.dataset.cnTxt; delete n.dataset.cnTxt; }
  n.style.fontSize = ''; n.style.whiteSpace = ''; n.style.textWrap = ''; n.style.textIndent = ''; n.style.letterSpacing = ''; n.style.paddingLeft = n.dataset.cnPl; n.style.paddingRight = n.dataset.cnPr;
  const cs = getComputedStyle(n), base = parseFloat(cs.fontSize);
  const padL = Math.max(parseFloat(cs.paddingLeft), 32), padR = parseFloat(cs.paddingRight);   // Kosten-Kreis ragt ca. 28 px in die Namenszeile: erste Zeile beginnt immer mindestens 32 px vom Kartenrand
  if(padL > parseFloat(cs.paddingLeft)) n.style.paddingLeft = padL + 'px';
  const avail = n.clientWidth - padL - padR, H = n.clientHeight;
  if(!M.isConnected) document.body.appendChild(M);
  M.style.fontFamily = cs.fontFamily; M.style.fontWeight = cs.fontWeight; M.style.letterSpacing = cs.letterSpacing; M.style.lineHeight = String((parseFloat(cs.lineHeight) || base * 1.05) / base);   // als Faktor, damit er mit der Schriftgroesse mitwaechst
  M.style.display = 'inline-block'; M.style.width = 'auto'; M.style.whiteSpace = 'nowrap'; M.style.textWrap = '';
  const plain = !n.children.length, txt = n.textContent;
  /* 19.12. (Perf, 4 Helden): Ergebnis je Name+Schrift+Breite merken -> jede neu gebaute Handkarte misst nicht erneut (je Schritt ein erzwungenes Layout) */
  const ck = [n.innerHTML, base, avail, H, n.clientWidth, padL, padR, cs.fontFamily, cs.fontWeight, cs.letterSpacing, cs.lineHeight].join('|'), hit = FCN_CACHE.get(ck);
  const words0 = plain ? txt.trim().split(/\s+/) : [];
  const apply2 = (m, s, best, ls0) => { n.style.paddingLeft = m.PL + 'px'; n.style.paddingRight = m.PR + 'px'; if(m.IND) n.style.textIndent = m.IND + 'px'; n.style.fontSize = s + 'px'; n.style.whiteSpace = 'nowrap'; if(m.ls !== ls0) n.style.letterSpacing = m.ls;
    n.innerHTML = ''; n.append(words0.slice(0, best).join(' ') + ' ', document.createElement('br'), words0.slice(best).join(' ')); n.dataset.cnTxt = txt; };
  const put = v => { if(FCN_CACHE.size > 600) FCN_CACHE.clear(); FCN_CACHE.set(ck, v); };
  if(hit){ if(hit.k === 1){ if(hit.s !== base) n.style.fontSize = hit.s + 'px'; } else if(hit.k === 2) apply2(hit.m, hit.s, hit.best, cs.letterSpacing); else n.style.fontSize = '7px'; return; }
  M.innerHTML = n.innerHTML;
  const fit1 = s => { M.style.fontSize = s + 'px'; return M.offsetWidth <= avail + .5; };
  for(let s = base; s >= MIN[1]; s -= .5) if(fit1(s)){ if(s !== base) n.style.fontSize = s + 'px'; M.innerHTML = ''; put({k:1, s}); return; }
  // zwei Zeilen: Umbruch von Hand, damit die erste Zeile vom Kosten-Kreis eingerueckt ist (text-indent) und die zweite die volle Breite nutzt.
  // Mehr als zwei Zeilen gibt es nie: Schrift sinkt bis MIN2 (Namen mit Gem-Vorsatz).
  const words = plain ? txt.trim().split(/\s+/) : [];
  if(words.length > 1){
    const ind = Math.max(0, Math.max(padL, 30) - 22), ls0 = cs.letterSpacing;
    const modes = [{PL:padL, PR:padR, IND:0, min:9, ls:ls0}, {PL:22, PR:8, IND:ind, min:MIN2, ls:ls0}, {PL:22, PR:8, IND:ind, min:7, ls:'0px'}, {PL:22, PR:8, IND:ind, min:7, ls:'-.3px'}];   // 1: normales Polster, 2: Notfall (kleine Raender, erste Zeile eingerueckt), 3/4: Extremfall (Godforged/Mythic + langer Name): enge Buchstaben, Mindestgroesse 7
    for(const m of modes) for(let s = base; s >= m.min; s -= .25){
      const W = n.clientWidth - m.PL - m.PR;
      M.style.fontSize = s + 'px'; M.style.letterSpacing = m.ls; M.innerHTML = words.map(w => '<span style="display:inline-block;white-space:nowrap">' + w.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span>').join('<span style="display:inline-block;white-space:pre"> </span>');
      const k = M.children, ww = [], sp = k[1].offsetWidth; for(let i = 0; i < k.length; i += 2) ww.push(k[i].offsetWidth);
      let best = -1, bd = 1e9;
      for(let i = 1; i < words.length; i++){
        const w1 = ww.slice(0, i).reduce((a, x) => a + x, 0) + sp * (i - 1), w2 = ww.slice(i).reduce((a, x) => a + x, 0) + sp * (words.length - i - 1);
        if(w1 + m.IND <= W + .5 && w2 <= W + .5 && Math.abs(w1 + m.IND - w2) < bd){ bd = Math.abs(w1 + m.IND - w2); best = i; } }
      if(best > 0 && s * 1.08 * 2 + 2 <= H + 4){
        apply2(m, s, best, ls0); M.innerHTML = ''; put({k:2, m, s, best}); return; } }
  }
  n.style.fontSize = '7px'; M.innerHTML = ''; put({k:0});
};
const _fcd = fitCardDesc;
fitCardDesc = function(el, tries){ const r = _fcd.apply(this, arguments); if(!PREVIEW) requestAnimationFrame(() => { try { fitCardName(el); } catch(e){} }); return r; };
// nach dem Laden der Schriften alles einmal neu messen (Breiten aendern sich)
const refit = () => { FCN_CACHE.clear(); return document.querySelectorAll('.card').forEach(c => { try { fitCardName(c); fitCardDesc(c); } catch(e){} }); };
if(document.fonts){ document.fonts.ready.then(refit); document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', refit); }
})();
