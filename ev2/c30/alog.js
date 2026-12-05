/* ===== Protokoll (01.12.): nur wichtige Ereignisse, rotierend, ohne persönliche Daten =====
   Ringpuffer (max. 1000 Zeilen je Sitzung) in localStorage 'abyssLog', höchstens 5 Sitzungen.
   In der exe zusätzlich Spiegelung nach user://logs/session-<n>.log (Godot, max. 1 MB, letzte 5 Dateien).
   Export: Menü → Options → Save log (exe: Downloads-Ordner, Browser: Datei-Download). */
const ALOG_KEY = 'abyssLog', ALOG_MAX = 1000, ALOG_SESSIONS = 5;
const ALOG = {sess:null, all:[], timer:0, errN:0, lastErr:''};
function alogLoad(){
  try { const o = JSON.parse(localStorage.getItem(ALOG_KEY) || 'null'); if(o && Array.isArray(o.s)) return o.s.filter(x => x && Array.isArray(x.l)); } catch(e){}
  return [];
}
function alogStart(){
  const all = alogLoad(), last = all.length ? all[all.length - 1] : null;
  ALOG.sess = {id:(last ? last.id : 0) + 1, at:Date.now(), l:[]};
  all.push(ALOG.sess); while(all.length > ALOG_SESSIONS) all.shift();
  ALOG.all = all;
}
function alogSave(){
  clearTimeout(ALOG.timer); ALOG.timer = 0;
  try { localStorage.setItem(ALOG_KEY, JSON.stringify({s:ALOG.all})); }
  catch(e){ try { while(ALOG.all.length > 1){ ALOG.all.shift(); localStorage.setItem(ALOG_KEY, JSON.stringify({s:ALOG.all})); break; } } catch(x){} }   // Speicher voll: älteste Sitzung weg
}
function alog(text){
  try {
    if(!ALOG.sess) alogStart();
    const line = new Date().toISOString().slice(11, 23) + ' ' + String(text).replace(/[\r\n]+/g, ' ').slice(0, 300);
    const l = ALOG.sess.l; l.push(line); if(l.length > ALOG_MAX) l.splice(0, l.length - ALOG_MAX);
    if(!ALOG.timer) ALOG.timer = setTimeout(alogSave, 400);
    if(typeof GODOT !== 'undefined' && GODOT) GD.send('alog', {text:line});
  } catch(e){}
}
/* Gesamttext aller behaltenen Sitzungen (alt → neu) */
function alogText(){
  alogSave();
  return alogLoad().map(s => `===== Session ${s.id}, started ${new Date(s.at).toISOString().slice(0, 19)}Z, ${s.l.length} lines =====\n${s.l.join('\n')}`).join('\n\n') + '\n';
}
function alogDownload(){
  const blob = new Blob([alogText()], {type:'text/plain'}), a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'IntoTheAbyss-log-' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') + '.txt';
  document.body.appendChild(a); a.click(); setTimeout(() => { a.remove(); URL.revokeObjectURL(a.href); }, 500);
}
function alogExport(){
  alog('log export requested');
  /* 05.12.: Die exe-Hülle kennt 'alog_export' (noch) nicht – bisher kam der Download erst nach 2,5 s Warten (ausserhalb des Klicks;
     beim Gast während des Nachspielens gar nicht, weil die Seite blockiert war). Jetzt sofort herunterladen, ausser die exe meldet den Export. */
  if(typeof GODOT !== 'undefined' && GODOT && typeof GD !== 'undefined' && GD.info && GD.info.alog_export){
    let done = false;
    const off = GD.on('log_saved', m => { done = true; off(); toast(m.ok ? 'Log saved to your Downloads folder.' : 'Could not save the log.'); });
    GD.send('alog_export');
    setTimeout(() => { if(!done){ off(); alogDownload(); toast('Log saved.'); } }, 2500);   // ältere exe ohne Export: Browser-Download
  } else { alogDownload(); toast('Log saved.'); }
}
const aGameVer = () => (window.GAME_VER && window.GAME_VER.label) || 'dev';
const aBuild = () => (window.GAME_VER && +window.GAME_VER.build) || 0;
alogStart();
alog(`game start, version ${aGameVer()}, ${typeof GODOT !== 'undefined' && GODOT ? 'exe' : 'browser'}`);
addEventListener('error', ev => {
  if(++ALOG.errN > 50) return;
  const k = (ev.message || '') + (ev.lineno || ''); if(k === ALOG.lastErr) return; ALOG.lastErr = k;
  alog(`JS error: ${String(ev.message || 'error').slice(0, 160)} (${String(ev.filename || '').split('/').pop().slice(0, 40)}:${ev.lineno || 0})`);
});
addEventListener('unhandledrejection', ev => {
  if(++ALOG.errN > 50) return;
  const r = ev.reason; const m = String(r && r.message || r || 'rejection').slice(0, 160); if(m === ALOG.lastErr) return; ALOG.lastErr = m;
  alog('JS unhandled rejection: ' + m);
});
addEventListener('pagehide', alogSave);
addEventListener('beforeunload', alogSave);
/* Update-Meldung der exe (Godot schickt sie in info) */
if(typeof GODOT !== 'undefined' && GODOT) GD.on('info', m => {
  if(ALOG.updSeen) return; ALOG.updSeen = true;
  alog('update check: ' + (m.update_failed ? 'failed or timed out' : 'ok'));
  if(m.update_failed) try { c3UpdNote(); } catch(e){}
});
/* Update-Hinweis auf dem Startbildschirm: klein, verschwindet von selbst */
function c3UpdNote(){
  if(!(typeof GD !== 'undefined' && GD.info && GD.info.update_failed) || ALOG.updShown) return;
  const front = document.querySelector('#tiMain'); if(!front) return;
  ALOG.updShown = true;
  const n = document.createElement('div'); n.id = 'tiUpdNote';
  n.style.cssText = 'position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:30;max-width:70vw;padding:6px 14px;border-radius:8px;background:rgba(20,14,30,.82);border:1px solid #6b5a40;color:#e8d9b0;font-size:13px;pointer-events:none;transition:opacity 1.2s;text-align:center';
  n.textContent = "Couldn't check for updates – you may be on an old version.";
  document.body.appendChild(n);
  setTimeout(() => { n.style.opacity = '0'; }, 14000); setTimeout(() => n.remove(), 16000);
}
{ const _stt = showTitle; showTitle = function(){ const r = _stt.apply(this, arguments); setTimeout(() => { try { c3UpdNote(); } catch(e){} }, 400); return r; }; }
