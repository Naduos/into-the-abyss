(() => { const out = []; for(const k in GEM_TYPES){ const g = GEM_TYPES[k]; let a='', b='';
  for(const t of [3,4,5]){ try { a = gemFx({type:k, tier:t}); b = gemFx({type:k, tier:t, fleeting:true}); } catch(e){ a = 'ERR'; } if(a) break; }
  const na = (a.match(/\d+/g)||[]).join(','), nb = (b.match(/\d+/g)||[]).join(',');
  if(/below|above|under|at \d|\d\+|threshold|or more|%\s*HP|Corruption|Marks?|Dream|Momentum/i.test(a + b)) out.push(k + ' :: ' + a.replace(/<[^>]+>/g,'') + ' || F: ' + b.replace(/<[^>]+>/g,'')); }
  return out.join('\n'); })()
