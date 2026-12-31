/* Speicher eines laufenden Programms aufschluesseln (alle Bereiche des Seitenprozesses): node.exe aufschluss.js <debug-port> [datei.json zum Vergleichen spaeter]
   reserviert = belegt der Prozess wirklich, belegt = davon in Benutzung. Differenz = Luecken */
const P = process.argv[2];
(async () => { const v = await (await fetch(`http://127.0.0.1:${P}/json/version`)).json(); const w = new WebSocket(v.webSocketDebuggerUrl); await new Promise(r => w.onopen = r); let id = 0; const H = {}, D = []; let fin; const q = new Promise(r => fin = r);
  w.onmessage = m => { const d = JSON.parse(m.data); if(d.id && H[d.id]) H[d.id](d); if(d.method === 'Tracing.dataCollected') D.push(...d.params.value); if(d.method === 'Tracing.tracingComplete') fin(); };
  const s = (method, params = {}) => new Promise(r => { H[++id] = r; w.send(JSON.stringify({id, method, params})); });
  await s('Tracing.start', {transferMode:'ReportEvents', traceConfig:{includedCategories:['disabled-by-default-memory-infra'], excludedCategories:['*'], memoryDumpConfig:{triggers:[]}}}); await s('Tracing.requestMemoryDump', {levelOfDetail:'detailed'}); await s('Tracing.end'); await q;
  const X = {}; for(const e of D){ const a = e.args?.dumps; if(!a) continue; const x = X[e.pid] ??= {A:{}, t:{}}; if(a.allocators) Object.assign(x.A, a.allocators); if(a.process_totals) x.t = a.process_totals; }
  const mb = (a, n) => { const y = a?.attrs?.[n]; return y ? parseInt(y.value, 16) / 1e6 : 0; }, R = Object.values(X).sort((a, b) => mb(b.A['blink_gc/main/heap'], 'committed_size') - mb(a.A['blink_gc/main/heap'], 'committed_size'))[0], A = R.A, o = {};
  o.privat = parseInt(R.t.private_footprint_bytes || '0', 16) / 1e6; for(const k in A) if(k.split('/').length <= 4 && !/0x|^global/.test(k)) { const z = mb(A[k], 'size'), b = mb(A[k], 'allocated_objects_size') || mb(A[k], 'effective_size'), c = mb(A[k], 'committed_size') || mb(A[k], 'virtual_committed_size'); if(Math.max(z, b, c) > 4) o[k] = [z, c, b].map(x => +x.toFixed(1)); }
  console.log(JSON.stringify(o)); process.exit(0); })();
