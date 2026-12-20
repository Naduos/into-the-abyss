// Alte Gegner (Nicht-Biom-Pfad) entfernen, 20.12.: findet per acorn die Bereiche, die gestrichen werden. stdin: JSON {src}; stdout: JSON [[start,end,was],...]
let acorn; for(const p of [process.env.ACORN, __dirname + '/../tools/node_modules/acorn', '/home/claude/dev/tools/node_modules/acorn', 'acorn', '/opt/npm-tools/node_modules/acorn'].filter(Boolean)){ try { acorn = require(p); break; } catch(e){} }
if(!acorn) throw new Error('acorn fehlt (cd tools && npm install)');
const src = JSON.parse(require('fs').readFileSync(0, 'utf8')).src;
const ast = acorn.parse(src, {ecmaVersion: 'latest', sourceType: 'script'});
const SVG_DEL = new Set('slime goblin skeleton bat orc rat spider cultist archer fireimp ghoul shellbeast wisp darkknight gargoyle grunt slimeling hydraHeadL hydraBody hydraHeadR wraith warchief colossus witch berserker slimeking twinfire twinice leech shaman drummer acolyte sporeling shieldbearer splitIcon'.split(' '));
const DECL_DEL = new Set(['NORMALS', 'ELITES', 'BOSSES', 'SUPPORTS', 'SUPPORT_THEME', 'SUPPORT_CHANCE', 'eliteUnits']);
const FN_DEL = new Set(['pickElites']);
const PUSH_DEL = new Set(['NORMALS', 'ELITES']);
const out = [];
const kname = n => n.type === 'Identifier' ? n.name : (n.type === 'Literal' ? String(n.value) : null);
const isId = (n, name) => n && n.type === 'Identifier' && n.name === name;
function delProp(obj, prop, why){                          // Eigenschaft samt Komma entfernen
  const props = obj.properties, i = props.indexOf(prop);
  let a = prop.start, b = prop.end, k = b;
  while(/\s/.test(src[k])) k++;
  if(src[k] === ','){ b = k + 1; while(src[b] === ' ' || src[b] === '\t') b++; if(src[b] === '\r') b++; if(src[b] === '\n') b++; }
  else if(i > 0){ a = props[i - 1].end; }                  // letzte Eigenschaft: Komma davor mit entfernen
  out.push([a, b, why]);
}
function delStmt(n, why){ let b = n.end; while(src[b] === ' ' || src[b] === '\t') b++; if(src[b] === '\n') b++; out.push([n.start, b, why]); }
function walk(n, top){
  if(!n || typeof n.type !== 'string') return;
  if(n.type === 'VariableDeclaration' && top && n.declarations.length === 1 && n.declarations[0].id.type === 'Identifier' && DECL_DEL.has(n.declarations[0].id.name)){ delStmt(n, 'const ' + n.declarations[0].id.name); return; }
  if(n.type === 'FunctionDeclaration' && top && FN_DEL.has(n.id.name)){ delStmt(n, 'function ' + n.id.name); return; }
  if(n.type === 'ExpressionStatement' && top){
    const e = n.expression;
    if(e.type === 'CallExpression' && e.callee.type === 'MemberExpression' && e.callee.object.type === 'Identifier' && PUSH_DEL.has(e.callee.object.name) && kname(e.callee.property) === 'push'){ delStmt(n, e.callee.object.name + '.push'); return; }
    if(e.type === 'CallExpression' && e.callee.type === 'MemberExpression' && isId(e.callee.object, 'Object') && kname(e.callee.property) === 'assign' && e.arguments.length >= 1){
      const t = e.arguments[0];
      if(t.type === 'MemberExpression' && isId(t.object, 'MINIONS') && ['grunt', 'slimeling'].includes(kname(t.property))){ delStmt(n, 'Object.assign(MINIONS.' + kname(t.property) + ')'); return; }
      if(isId(t, 'SVG') && e.arguments[1] && e.arguments[1].type === 'ObjectExpression') for(const p of e.arguments[1].properties) if(p.type === 'Property' && !p.computed && SVG_DEL.has(kname(p.key))) delProp(e.arguments[1], p, 'SVG.' + kname(p.key));
      if(isId(t, 'MINIONS') && e.arguments[1] && e.arguments[1].type === 'ObjectExpression') for(const p of e.arguments[1].properties) if(p.type === 'Property' && ['grunt', 'slimeling'].includes(kname(p.key))) delProp(e.arguments[1], p, 'MINIONS.' + kname(p.key));
    }
  }
  if(n.type === 'VariableDeclarator' && top === 'decl' && 0){}
  if(n.type === 'VariableDeclaration' && top) for(const d of n.declarations){
    if(d.id.type === 'Identifier' && d.init && d.init.type === 'ObjectExpression'){
      if(d.id.name === 'SVG') for(const p of d.init.properties) if(p.type === 'Property' && !p.computed && SVG_DEL.has(kname(p.key))) delProp(d.init, p, 'SVG.' + kname(p.key));
      if(d.id.name === 'MINIONS') for(const p of d.init.properties) if(p.type === 'Property' && ['grunt', 'slimeling'].includes(kname(p.key))) delProp(d.init, p, 'MINIONS.' + kname(p.key));
    }
  }
}
for(const st of ast.body) walk(st, true);
process.stdout.write(JSON.stringify(out));
