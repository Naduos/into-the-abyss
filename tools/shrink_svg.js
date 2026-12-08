// Build-Nachbearbeitung: SVG-Bilder in der gebauten HTML verdichten (nur Text in SVG-Literalen, JS-Logik bleibt).
// Aufruf: node tools/shrink_svg.js game.html   (ueberschreibt die Datei; bei Fehler bleibt sie unveraendert)
// Voraussetzung: acorn (z. B. /opt/node-tools/node_modules/acorn); fehlt es, wird nur gewarnt und nichts veraendert.
const fs = require('fs');
let acorn;
for(const p of ['acorn', '/opt/node-tools/node_modules/acorn', '/opt/npm-tools/node_modules/acorn', __dirname + '/node_modules/acorn']){ try { acorn = require(p); break; } catch(e){} }
const file = process.argv[2];
if(!acorn){ console.log('shrink_svg: acorn fehlt, uebersprungen'); process.exit(0); }
const src = fs.readFileSync(file, 'utf8');
const PREC = +process.env.SVG_PREC || 2;           // Nachkommastellen in Pfaden/Koordinaten
const SV = /<(svg|path|circle|ellipse|rect|line|polygon|polyline|g|stop|linearGradient|radialGradient|defs|use|filter)[\s>\/]/;
const STRIP = process.env.JS_STRIP !== '0';          // Kommentare + Einrueckung ausserhalb von Literalen entfernen (Zeilenzahl bleibt gleich)
const st = {strip: 0, tok: 0, before: 0, after: 0, quote: 0, hoist: 0};

function num(x, prec){                               // Zahl kuerzen: 0.50 -> .5, -0 -> 0
  let n = +x; if(!isFinite(n)) return x;
  let t = prec >= 0 ? (+n.toFixed(prec)).toString() : String(x);
  if(t === '-0') t = '0';
  if(/e/i.test(t)) return x;
  return t.replace(/^(-?)0\./, '$1.');
}
const NUM = /[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g;
function pathData(v){                                 // d="..." / points="..."
  if(!/^[MmLlHhVvCcSsQqTtAaZz0-9eE.,\s+-]*$/.test(v)) return v;
  if(/[eE]/.test(v.replace(/[A-Za-z]/g, m => /[eE]/.test(m) ? '' : ''))) { /* Exponenten: unveraendert lassen */ if(/\d[eE][-+]?\d/.test(v)) return v; }
  const toks = v.match(/[A-Za-z]|[-+]?(?:\d*\.\d+|\d+\.?)/g); if(!toks) return v;
  let out = '', prev = '';                            // prev: 'c' Befehl, 'n' Zahl
  for(const t of toks){
    if(/[A-Za-z]/.test(t)){ out += t; prev = 'c'; continue; }
    let s = num(t, PREC); if(s[0] === '+') s = s.slice(1);
    if(prev === 'n' && s[0] !== '-' && !(s[0] === '.' && /\.\d*$/.test(out))) out += ' ';
    out += s; prev = 'n';
  }
  return out;
}
const NUMATTR = {x:2, y:2, cx:2, cy:2, r:2, rx:2, ry:2, x1:2, y1:2, x2:2, y2:2, width:2, height:2, 'stroke-width':2, opacity:3, 'fill-opacity':3, 'stroke-opacity':3, 'stop-opacity':3, offset:3};
const REMOVE1 = new Set(['opacity', 'fill-opacity', 'stroke-opacity', 'stop-opacity']);
function hex(v){ const m = /^#([0-9a-fA-F])\1([0-9a-fA-F])\2([0-9a-fA-F])\3$/.exec(v); return m ? '#' + m[1] + m[2] + m[3] : v; }
function attrs(raw, protectFirstSvg){
  let prot = -1;
  if(protectFirstSvg){ const m = /<svg[^>]*>/.exec(raw); if(m) prot = m.index + m[0].length; }
  return raw.replace(/(\s)([a-zA-Z][\w:-]*)=(\\"|"|')([^"'\\${}<>]*)\3/g, (all, sp, name, q, v, off) => {
    if(off < prot) return all;
    if(name === 'd' || name === 'points') return sp + name + '=' + q + pathData(v) + q;
    if(name in NUMATTR){ if(/^[-+]?(?:\d*\.\d+|\d+\.?)$/.test(v)){ const s = num(v, NUMATTR[name]); if(REMOVE1.has(name) && +s === 1) return ''; return sp + name + '=' + q + s + q; } return all; }
    if(name === 'transform'){ return sp + name + '=' + q + v.replace(NUM, m => num(m, 3)) + q; }
    if(name === 'fill' || name === 'stroke' || name === 'stop-color'){ return sp + name + '=' + q + hex(v) + q; }
    return all;
  });
}
// Wiederholte stroke-linecap/-linejoin nach oben ziehen (in den <svg>-Kopf, in eine Huelle <g> oder in die vorhandene Wurzel-<g>),
// wenn das fuer alle Elemente gleichwertig ist (nur Wert "round", keine class/style, keine Kontur ueber <g>).
function hoist(raw, dq){
  const body0 = dq ? raw.slice(1, -1) : raw;
  if(body0.includes('${')) return raw;
  const plain = body0.replace(/\\"/g, '"');
  const tagRe = /<(\/?)([a-zA-Z][\w:-]*)((?:\s[^<>]*?)?)(\/?)>/g;
  const tags = []; let depth = 0, rootEnd = -1, rootCount = 0, bad0 = false, pos = 0;
  for(const t of body0.matchAll(tagRe)){
    if(/\S/.test(body0.slice(pos, t.index))) bad0 = true;        // Text zwischen Tags: nicht anfassen
    pos = t.index + t[0].length;
    if(t[1]){ depth--; if(depth < 0) bad0 = true; if(depth === 0) rootCount++; continue; }
    if(depth === 0 && !t[4]) { /* neue Wurzel */ }
    tags.push({name: t[2], attrs: t[3], i: t.index, len: t[0].length, depth, self: !!t[4]});
    if(t[4]){ if(depth === 0) rootCount++; } else depth++;
  }
  if(bad0 || depth !== 0 || /\S/.test(body0.slice(pos)) || !tags.length) return raw;
  const isSvg = tags[0].name === 'svg' && tags.filter(t => t.name === 'svg').length === 1 && rootCount === 1;
  const oneG = !isSvg && tags[0].name === 'g' && rootCount === 1;
  let out = body0, add = '';
  for(const A of ['stroke-linecap', 'stroke-linejoin']){
    const re = new RegExp('\\s' + A + '=(\\\\"|"|\')([\\w-]+)\\1');
    const rootHas = (isSvg || oneG) ? re.exec(tags[0].attrs) : null;
    const vals = new Set(); let n = 0, bad = false;
    for(let k = (isSvg || oneG) ? 1 : 0; k < tags.length; k++){
      const t = tags[k], m = re.exec(t.attrs);
      if(m){ vals.add(m[2]); n++; continue; }
      if(rootHas) continue;
      if(/\sclass=|\sstyle=/.test(t.attrs) || /^(g|svg|use|text|marker|pattern|symbol)$/.test(t.name) && /\sstroke=/.test(t.attrs)) bad = true;
      if(/\sstroke=(\\"|"|')(?!none)/.test(t.attrs)) bad = true;
    }
    if(isSvg && re.test(tags[0].attrs)) bad = true;
    if(bad || vals.size !== 1 || n < (rootHas ? 1 : 3)) continue;
    const V = [...vals][0];
    if(V !== 'round' || (rootHas && rootHas[2] !== V)) continue;
    // Vorkommen in den Elementen ausser der Wurzel entfernen (von hinten, damit Positionen stimmen)
    const skip0 = (isSvg || oneG) ? 1 : 0;
    for(let k = tags.length - 1; k >= skip0; k--){
      const t = tags[k]; const seg = out.slice(t.i, t.i + t.len);
      const ns = seg.replace(re, ''); if(ns !== seg){ out = out.slice(0, t.i) + ns + out.slice(t.i + t.len); const d = seg.length - ns.length; for(let j = k + 1; j < tags.length; j++) tags[j].i -= d; t.len -= d; }
    }
    if(!rootHas) add += ' ' + A + '="' + V + '"';
    st.hoist++;
  }
  if(!add) return out === body0 ? raw : (dq ? '"' + out + '"' : out);
  if(dq) add = add.replace(/"/g, '\\"');
  if(isSvg) out = out.replace(/<svg([^>]*?)(\/?)>/, (m, a, sl) => '<svg' + a + add + sl + '>');
  else if(oneG) out = out.replace(/<g([^>]*?)(\/?)>/, (m, a, sl) => '<g' + a + add + sl + '>');
  else out = '<g' + add + '>' + out + '</g>';
  return dq ? '"' + out + '"' : out;
}
function quotes(raw){                                  // "..."-Literal: \" -> ' (ausser im <svg>-Kopf), nur ganze SVG-Dokumente
  const inner = raw.slice(1, -1);
  if(/'/.test(inner)) return raw;
  if(!/^\s*<svg[\s>]/.test(inner) && !/^(?:<\/?[a-zA-Z][^<>]*>)+$/.test(inner.replace(/\\"/g, '"'))) return raw;
  const head = /^\s*<svg[^>]*>/.exec(inner.replace(/\\"/g, '"'));  // Laenge des Kopfs im Original bestimmen
  let hl = 0; if(head){ let cnt = 0, i = 0; const hlen = head[0].length; for(; i < inner.length && cnt < hlen; ){ if(inner[i] === '\\' && inner[i + 1] === '"'){ i += 2; } else i++; cnt++; } hl = i; }
  let n = 0;
  // id/href-Attribute bleiben mit " (Code ersetzt sie per Regex /id="..."/, z. B. svgUid, diffIcon)
  const keep = [];
  let b0 = inner.slice(hl).replace(/(\s(?:id|href|xlink:href)=)\\"([^"\\]*)\\"/g, (m, a, v) => '\u0001' + (keep.push(a + '\\"' + v + '\\"') - 1) + '\u0002');
  let body = b0.replace(/\\(.)/gs, (m, c) => c === '"' ? (n++, "'") : m);
  body = body.replace(/\u0001(\d+)\u0002/g, (m, i) => keep[+i]);
  st.quote += n;
  return '"' + inner.slice(0, hl) + body + '"';
}
function gaps(raw){                                    // Leerraum zwischen Tags (ohne <text>)
  if(/<text|<style|<pre/.test(raw)) return raw;
  return raw.replace(/>((?:\s|\\n|\\t)+)</g, (m, w) => '>' + '\n'.repeat((w.match(/\n/g) || []).length) + '<');
}
function shrink(raw, lab){
  if(!SV.test(raw)) return raw;
  let r = raw;
  const dq = lab === 'string' && r[0] === '"';
  r = attrs(r, true);
  r = hoist(r, dq);
  if(dq) r = quotes(r);
  r = gaps(r);
  return r;
}

const re = /(<script[^>]*>)([\s\S]*?)(<\/script>)/g;
let out = '', last = 0, m;
while((m = re.exec(src))){
  const code = m[2], toks = [], coms = [];
  if(/\bsrc=/.test(m[1])) continue;
  try { acorn.parse(code, {ecmaVersion: 'latest', onToken: toks, onComment: coms}); } catch(e){ console.log('shrink_svg: Parse-Fehler, uebersprungen', e.message); process.exit(0); }
  let res = '', p = 0, ci = 0;
  const gap = (a, b) => {                                // Text zwischen zwei Tokens (nur Leerraum und Kommentare)
    let g = code.slice(a, b); if(!STRIP || !g) return g;
    let nl = 0, hasC = false;
    for(let ci2 = ci; ci2 < coms.length && coms[ci2].start < b; ci2++){ const c = coms[ci2]; if(c.start >= a){ hasC = true; } }
    for(const ch of g) if(ch === '\n') nl++;
    if(!/\S/.test(g) || hasC){
      // Kommentare mitzaehlen: Zeilenumbrueche aus Block-Kommentaren bleiben erhalten
      return nl ? '\n'.repeat(nl) : (g ? ' ' : '');
    }
    return g;
  };
  let prevEnd = 0;
  const parts = [];
  for(const t of toks){
    const lab = t.type.label;
    parts.push(gap(prevEnd, t.start));
    let raw = code.slice(t.start, t.end);
    if(lab === 'string' || lab === 'template'){
      const nr = shrink(raw, lab);
      if(nr !== raw){ st.tok++; st.before += raw.length; st.after += nr.length; raw = nr; }
    }
    parts.push(raw); prevEnd = t.end;
  }
  parts.push(gap(prevEnd, code.length));
  res = parts.join('');
  try { acorn.parse(res, {ecmaVersion: 'latest'}); } catch(e){ console.log('shrink_svg: Ergebnis nicht parsebar, nichts geaendert', e.message); process.exit(0); }
  if(res.split('\n').length !== code.split('\n').length){ console.log('shrink_svg: Zeilenzahl veraendert, nichts geaendert'); process.exit(0); }
  out += src.slice(last, m.index) + m[1] + res + m[3]; last = m.index + m[0].length;
}
out += src.slice(last);
fs.writeFileSync(file, out);
console.log('shrink_svg ok: ' + st.tok + ' Literale, ' + ((src.length - out.length) / 1024).toFixed(0) + ' KB weniger, \\"->\' ' + st.quote + ', hoisted ' + st.hoist);
