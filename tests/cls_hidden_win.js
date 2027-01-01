// Versteckte Klassen-Erfolge im ECHTEN Windows-Programm (Kopie mit eigenem leeren Datenordner, der Spielstand des Nutzers wird nicht angefasst). Start ueber tests/cls_hidden_win.py
const {spawn, execSync} = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const PORT = process.argv[2], SP = (process.argv[3] || '').split(',').filter(Boolean), DP = 9400 + Math.floor(Math.random() * 80), W = m => new Promise(r => setTimeout(r, m)), BILD = process.argv[4] || '';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ita-erf-')), Q = path.join(os.homedir(), 'Downloads', 'IntoTheAbyss'), U = ['Godot', 'app_userdata', 'Into the Abyss'], Z = path.join(dir, 'app'), D = path.join(dir, 'data', ...U);
fs.mkdirSync(Z, {recursive:true}); fs.mkdirSync(D, {recursive:true});
for(const f of ['IntoTheAbyss.exe', 'IntoTheAbyss.pck', 'godot_wry.dll']) fs.copyFileSync(path.join(Q, f), path.join(Z, f));
for(const f of ['update.pck', 'update.json']) fs.copyFileSync(path.join(process.env.APPDATA, ...U, f), path.join(D, f));
const ed = spawn(path.join(Z, 'IntoTheAbyss.exe'), [], {cwd:Z, stdio:'ignore', env:{...process.env, APPDATA:path.join(dir, 'data'), LOCALAPPDATA:path.join(dir, 'local'), WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS:`--remote-debugging-port=${DP} --remote-allow-origins=* --mute-audio --host-resolver-rules="MAP * ~NOTFOUND, EXCLUDE localhost"`}});
async function cdp(url){ const ws = new WebSocket(url); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; }); let id = 0; const P = {}; ws.onmessage = m => { const d = JSON.parse(m.data); if(d.id){ const q = P[d.id]; delete P[d.id]; d.error ? q[1](new Error(d.error.message)) : q[0](d.result); } };
  return {send:(method, params = {}) => new Promise((r, j) => { P[++id] = [r, j]; ws.send(JSON.stringify({id, method, params})); })}; }
(async () => { try {
  let L; for(let i = 0; i < 150; i++){ await W(300); try { L = (await (await fetch(`http://localhost:${DP}/json/list`)).json()).find(t => t.type === 'page'); if(L) break; } catch(e){} }
  const P = await cdp(L.webSocketDebuggerUrl), ev = async e => { const r = await P.send('Runtime.evaluate', {expression:e, awaitPromise:true, returnByValue:true}); if(r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; };
  await P.send('Page.enable'); await P.send('Emulation.setFocusEmulationEnabled', {enabled:true}); await W(5000); console.log('PROGRAMM', L.url, await ev('navigator.userAgent.slice(-60)'));
  const js = await (await fetch(`http://localhost:${PORT}/t.js`)).text();
  const laden = async () => { await P.send('Page.navigate', {url:`http://localhost:${PORT}/s.html`}); for(let i = 0; i < 100; i++){ await W(300); try { if(await ev('document.readyState === "complete" && typeof CLS_HID !== "undefined" && typeof dispatch === "function"')) break; } catch(e){} } await W(1500); await ev('window.__f = []; addEventListener("error", e => __f.push(String(e.message).slice(0, 160)));' + js + '\n;0'); };
  let n = 0; for(const sp of SP){ await laden(); const r = await Promise.race([ev(`CH.run(${JSON.stringify(sp)})`), W(170000).then(() => ({ok:false, err:'Zeit'}))]), er = await ev('__f').catch(() => []); if(r.ok && !er.length) n++;
    console.log((r.ok && !er.length ? 'ok  ' : 'FAIL') + ' ' + sp + ' | ' + (r.info || '') + (r.ok ? '' : ' | ' + JSON.stringify(r)) + (er.length ? ' | ' + er.slice(0, 2).join(' / ') : ''));
    if(BILD){ const t = await ev('!!document.querySelector("#achToasts .ach-tst")').catch(() => false); const b = await P.send('Page.captureScreenshot', {format:'png'}); fs.writeFileSync(path.join(BILD, sp + '.png'), Buffer.from(b.data, 'base64')); } }
  console.log(`ENDE ${n}/${SP.length}`);
 } catch(e){ console.log('FEHLER', e && e.stack || e); } finally { try { execSync(`taskkill /PID ${ed.pid} /T /F`, {stdio:'ignore'}); } catch(e){} await W(1500); if(path.basename(dir).startsWith('ita-erf-')) try { fs.rmSync(dir, {recursive:true, force:true}); } catch(e){} process.exit(0); } })();
