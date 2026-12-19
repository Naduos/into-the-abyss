// Findet alte Kartenbild-Literale (Zeichenketten), die durch ART_V2 ersetzt werden. stdin: JSON {src, keys, skip}; stdout: JSON [[start,end,key],...]
let acorn; for(const p of [process.env.ACORN, __dirname + '/../tools/node_modules/acorn', '/home/claude/dev/tools/node_modules/acorn', 'acorn', '/opt/npm-tools/node_modules/acorn'].filter(Boolean)){ try { acorn = require(p); break; } catch(e){} }
if(!acorn) throw new Error('acorn fehlt (cd tools && npm install)');
const inp = JSON.parse(require('fs').readFileSync(0, 'utf8'));
const keys = new Set(inp.keys), skip = new Set(inp.skip || []);
const MIN = 60;
const ast = acorn.parse(inp.src, {ecmaVersion: 'latest', sourceType: 'script'});
const out = [];
const okSrc = (a, b) => { const x = inp.src.slice(a, b); return /<|\$\{/.test(x) && !/<svg/.test(x); };  // komplette <svg>-Dokumente (Gegner, Helden) sind keine Kartenbilder
const isStr = n => n && ((n.type === 'Literal' && typeof n.value === 'string') || n.type === 'TemplateLiteral' || (n.type === 'BinaryExpression' && n.operator === '+' && (isStr(n.left) || isStr(n.right))));
const kname = n => n.type === 'Identifier' ? n.name : (n.type === 'Literal' ? String(n.value) : null);
function walk(n) {
  if (!n || typeof n.type !== 'string') return;
  if (n.type === 'Property' && !n.computed && !n.shorthand && !n.method) {
    const k = kname(n.key);
    if (k && keys.has(k) && !skip.has(k) && isStr(n.value) && n.value.end - n.value.start > MIN && okSrc(n.value.start, n.value.end)) out.push([n.value.start, n.value.end, k]);
  } else if (n.type === 'AssignmentExpression' && n.operator === '=' && n.left.type === 'MemberExpression' && isStr(n.right)) {
    const p = n.left.property; let k = null;
    if (!n.left.computed && p.type === 'Identifier') k = p.name; else if (p.type === 'Literal') k = String(p.value);
    const o = n.left.object;
    if (k && o.type === 'Identifier' && (o.name === 'CARD_ART')) { if (keys.has(k) && !skip.has(k) && n.right.end - n.right.start > MIN) out.push([n.right.start, n.right.end, k]); }
    else if (k && o.type === 'Identifier' && o.name === 'SVG' && k.startsWith('card_')) { const kk = k.slice(5); if (keys.has(kk) && !skip.has(kk) && n.right.end - n.right.start > MIN) out.push([n.right.start, n.right.end, kk]); }
  }
  for (const f in n) { if (f === 'type') continue; const v = n[f]; if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v.type === 'string') walk(v); }
}
walk(ast);
process.stdout.write(JSON.stringify(out));
