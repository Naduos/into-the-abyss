/* POST /crash: Absturz-/Haenger-Bericht annehmen (Quelle; wird per tools/crashreport/sync_worker.py in cloudflare/leaderboard-worker.template.js eingebettet).
   Nutzt json, CORS, SALT aus dem Worker. Nimmt text/plain mit JSON (kein CORS-Preflight noetig). */
const CR_MAX_BODY = 600000, CR_PER_HOUR = 30, CR_KINDS = ['error', 'hang', 'stutter', 'unclean'];
const crStr = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').slice(0, n);
const crArr = (a, n, m) => Array.isArray(a) ? a.slice(-n).map(x => crStr(typeof x === 'string' ? x : JSON.stringify(x), m)) : [];
async function crashSubmit(req, env){
  const txt = await req.text();
  if(txt.length > CR_MAX_BODY) return json({ok: false, error: 'too large'}, 413);
  let b; try { b = JSON.parse(txt); } catch(e){ return json({ok: false, error: 'json'}, 400); }
  if(!b || typeof b !== 'object' || !/^[a-z0-9]{6,40}$/.test(String(b.id || '')) || !CR_KINDS.includes(b.kind)) return json({ok: false, error: 'fields'}, 400);
  const stall = Math.max(0, Math.min(86400000, Math.round(Number(b.stall_ms) || 0)));
  if(b.update){   // Haenger hat sich erholt: Bericht von hang auf stutter mit echter Dauer
    await env.DB.prepare("UPDATE crash_reports SET kind = ?, stall_ms = ? WHERE report_id = ? AND kind = 'hang'").bind(b.kind, stall, b.id).run();
    return json({ok: true});
  }
  /* Mengenbegrenzung je Absender: nur ein Tages-Hash der IP (nicht rueckrechenbar), keine IP gespeichert */
  const day = new Date().toISOString().slice(0, 10), buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(SALT + 'crash' + day + (req.headers.get('CF-Connecting-IP') || 'x')));
  const ip = [...new Uint8Array(buf)].slice(0, 10).map(x => x.toString(16).padStart(2, '0')).join('');
  const rate = await env.DB.prepare("SELECT COUNT(*) AS n FROM crash_reports WHERE ip_hash = ? AND created_at > datetime('now', '-1 hour')").bind(ip).first();
  if(rate && rate.n >= CR_PER_HOUR) return json({ok: false, error: 'rate'}, 429);
  const c = b.ctx && typeof b.ctx === 'object' ? b.ctx : {};
  const snap = typeof b.snap === 'string' && /^[A-Za-z0-9+/=]*$/.test(b.snap) && b.snap.length <= 460000 ? b.snap : '';
  await env.DB.prepare('INSERT OR IGNORE INTO crash_reports (report_id, kind, stall_ms, version, build, phase, room, biome, role, exe, player, msg, stack, file, line, ctx, crumbs, cur, log, snap, ip_hash) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
    .bind(b.id, b.kind, stall, crStr(c.ver, 20), Math.round(Number(c.build) || 0), crStr(c.phase, 20), Math.round(Number(c.room) || 0), crStr(c.biome, 20), crStr(c.role, 10), c.exe ? 1 : 0,
      /^[0-9a-f]{0,8}$/.test(String(c.pn || '')) ? String(c.pn || '') : '', crStr(b.msg, 300), crStr(b.stack, 3000), crStr(b.file, 60), Math.round(Number(b.line) || 0),
      crStr(JSON.stringify(c), 1500), JSON.stringify(crArr(b.crumbs, 40, 140)), crStr(JSON.stringify(b.cur || null), 300), JSON.stringify(crArr(b.log, 50, 320)), snap, ip).run();
  if(Math.random() < 0.02) await env.DB.prepare("DELETE FROM crash_reports WHERE created_at < datetime('now', '-30 days')").run();   // Aufbewahrung 30 Tage
  return json({ok: true});
}
