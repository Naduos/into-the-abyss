/* ===== Einheitlicher Kartentext (18.12.): letzter cardDesc-Wrapper, gleicht Wortwahl und Hervorhebung klassenuebergreifend an =====
   Regeln (Katalog /tmp/textstil/stil.md): ALL nur fuer Gruppen (heroes/enemies/allies/other/Spotlights), Mengen immer "all"; "for each X" -> "per X";
   Bonus in Bedingungszeilen immer "+N damage/Block" statt "N more damage/Block"; "Until the end of the fight:" gefolgt von Grossbuchstaben;
   Zahlen in "Remove N debuffs" / "for N turns" fett; "2 times" -> "twice"; Edelstein-Zeilen "+N Deserves a Beating" -> "Apply N ...", "Adds 0-N damage" -> "+0-N damage";
   Schluesselwoerter (gelb) auch dort, wo die Klassen-Textgeneratoren kwHighlight umgehen (Runebinder: Edge, Fortify, Quicken ...).
   Nur Text/Markup, keine Wirkung. Ausserster cardDesc-Wrapper nach gemgreen. */
const TS_NUM = '(<b[^>]*>[\\d–+\\-]+</b>)';
const TS_BLK = '((?:<span class="kwy">)?Block(?:</span>)?|damage)';
const TS_GROUP = 'heroes|enemies|allies|other\\b|Spotlights?\\b|your Servants|your Drowned|Infections|for\\b';
const tsFix = h => {
  if(typeof h !== 'string' || !h) return h;
  /* Until the end of the fight: Grossbuchstabe danach */
  h = h.replace(/(Until the end of the fight:(?:<\/b>)?(?:\s|<br>)*)((?:<[^>]+>)*)([a-z])/g, (m, a, t, ch) => a + t + ch.toUpperCase());
  /* ALL nur fuer Gruppen */
  h = h.replace(/\b[Aa]ll (?=(?:heroes|enemies|allies)\b)/g, 'ALL ').replace(/\ball other (?=heroes|enemies)/g, 'ALL other ');
  h = h.replace(new RegExp('\\bALL (?!(?:<[^>]+>)*(?:' + TS_GROUP + '))', 'g'), 'all ');
  /* for each -> per */
  h = h.replace(/\bfor each (?!of\b)/g, 'per ');
  /* "N more damage/Block" nach Satzgrenze oder Bedingungsdoppelpunkt -> "+N damage/Block" */
  h = h.replace(new RegExp('([:.]\\s?|<br>|^)' + TS_NUM + ' more ' + TS_BLK, 'g'), (m, a, n, w) => a + '+' + n + ' ' + w);
  h = h.replace(new RegExp('(<span class="cnd[^"]*">)' + TS_NUM + ' more ' + TS_BLK, 'g'), (m, a, n, w) => a + '+' + n + ' ' + w);
  /* Zahlen fett */
  h = h.replace(/\bRemove (\d+)( of your debuffs?| debuffs?| buffs?)/g, 'Remove <b>$1</b>$2').replace(/\bfor (\d+) (turns?)\b/g, 'for <b>$1</b> $2');
  h = h.replace(/\bshoots <b>2<\/b> times\b/, 'shoots twice');
  /* Edelstein-Zeilen */
  h = h.replace(/Adds (<b[^>]*>0–\d+<\/b>) damage/g, '+$1 damage');
  h = h.replace(/(^|<br>|\. |\.)\+(<b[^>]*>\d+<\/b>) (<span class="kwy">Deserves a Beating<\/span>)(?! per)/g, '$1Apply $2 $3');
  h = h.replace(/(^|<br>|\. |\.)\+(<b[^>]*>\d+<\/b>) (<span class="kwy">Deserves a Beating<\/span> per hit)/g, '$1Apply $2 $3');
  h = h.replace(/If it kills: <b class="gmy">\+(\d+)<\/b> Gold/g, 'If it kills: gain <b class="gmy">$1</b> Gold');
  h = h.replace(/\bPlus (<b[^>]*>\d+<\/b>%)/g, '+$1').replace(/(as damage) to each enemy\b/g, '$1 to ALL enemies');
  return h; };
/* Schluesselwoerter gelb, wo cardKeywords sie kennt, der Text sie aber nicht hervorhebt (nicht in Tags, <b>, kwy, tgt) */
const tsKw = (h, c) => { try {
  const plain = h.replace(/<[^>]+>/g, ' '), names = cardKeywords(c, plain).map(x => x && x[1]).filter(Boolean);
  const terms = [...new Set(names.flatMap(n => (KW_TERMS[n] && KW_TERMS[n].length) ? KW_TERMS[n] : [n.replace(/ \(.*\)$/, '')]).filter(t => t && t.length > 2 && !/^(Vanish|Block|Crit)$/.test(t)))].sort((a, b) => b.length - a.length);
  if(!terms.length) return h;
  const re = new RegExp('\\b(' + terms.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\\b', 'g');
  const st = []; let depth = 0;
  return h.split(/(<[^>]+>)/).map(p => {
    if(p[0] === '<'){
      if(/^<\/(b|span|i|em)>/.test(p)){ if(st.pop()) depth--; }
      else if(/^<(b|span|i|em)\b/.test(p)){ const skip = /^<(b|i|em)\b/.test(p) || /class="(kwy|tgt|hpt|sgk)/.test(p); st.push(skip); if(skip) depth++; }
      return p; }
    return depth ? p : p.replace(re, '<span class="kwy">$1</span>'); }).join('');
} catch(e){ return h; } };
{ const _cd = cardDesc; cardDesc = function(c){
    const t = _cd.apply(this, arguments);
    try { let o = tsFix(t); if(c && c.key) o = tsKw(o, c); return o; } catch(e){ return t; } }; }
