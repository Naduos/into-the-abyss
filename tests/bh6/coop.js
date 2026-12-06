// Koop-Sim (jsdom): Host + Gast, stateHash je Aktion vergleichen. node coopsim.js game.html seed maxSteps out.json [partyCsv] [specCsv]
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/claude/dev/tools/node_modules/jsdom');
const [,, file, seedS, maxS, out, partyS, specS] = process.argv;
const party = (partyS || 'knight,mage,mage2,singer').split(','), specs = (specS || 'templar,elemental,celestial,popidol').split(',');
let html = fs.readFileSync(file, 'utf8').replace(/<script src="https:\/\/unpkg[^>]*><\/script>/, '');
const errs = [];
const INIT = `
window.__h = {}; window.__peers=[];
window.__recv = (m) => { (window.__h[m.topic]||[]).forEach(f=>{ try{ f({topic:m.topic, data:m.data, peer:m.from, isMe:false, sameTab:false}); }catch(e){ console.error(e); } }); };
window.claude = { use: async () => ({ join: async name => ({ name,
   emit: async (t,d) => { window.relay(JSON.stringify({from:window.__me, topic:t, data:d})); },
   on: (t,f) => { (window.__h[t]=window.__h[t]||[]).push(f); return () => { window.__h[t]=window.__h[t].filter(x=>x!==f); }; },
   onPeers: f => { window.__peers.push(f); return ()=>{}; }, peers: () => [], connected: () => true, leave: async () => {}, kick: () => {} }) }) };`;
const W = {}, STORE = {};
process.on('uncaughtException', e => { if(!/getElementById|querySelector|of undefined|null/.test(String(e && e.message))) { console.log('UNCAUGHT', e && e.stack); } });
function mk(name){
  return new Promise(res => {
    const vc = new VirtualConsole();
    vc.on('error', (...a) => errs.push(name + ' ERR ' + a.map(x => x && x.stack ? x.stack.split('\n').slice(0,3).join(' | ') : String(x)).join(' ').slice(0, 400)));
    vc.on('jsdomError', e => { if(!/Not implemented/.test(e.message)) errs.push(name + ' JSDOM ' + e.message.slice(0, 300)); });
    const dom = new JSDOM(html, { url:'http://localhost/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, beforeParse(win){
      win.Element.prototype.animate = function(){ const a = {onfinish:null, oncancel:null, cancel(){}, finish(){}, play(){}, pause(){}, reverse(){}, playbackRate:1, currentTime:0, effect:null}; a.finished = Promise.resolve(a); return a; };
      win.Element.prototype.getAnimations = function(){ return []; }; win.document.getAnimations = () => [];
      win.__me = name; try { win.localStorage.setItem('abyssMe', 'id' + name + 'xx'); if(STORE[name]) for(const k in STORE[name]) win.localStorage.setItem(k, STORE[name][k]); } catch(e){}
      win.relay = (s) => { for(const n in W) if(n !== name){ const o = W[n]; setTimeout(() => { try { o.eval('window.__recv(' + s + ')'); } catch(e){ errs.push('recv ' + e.message); } }, 0); } };
      win.eval(INIT);
    }});
    W[name] = dom.window;
    setTimeout(() => { const w = dom.window;
      w.eval(fs.readFileSync('/home/claude/dev/tools/sim_bot.js', 'utf8'));
      w.eval("OPT.speed = 1e7; OPT.name='" + name + "'; hideTitle && hideTitle(); postFlow = function(){}; banner = async function(){}; floatText = function(){}; retrigger = function(){}; slashFx = function(){}; toast = function(m){ (window.__toasts=window.__toasts||[]).push(m); }; renderHand = function(){}; queueIncoming = function(){};");
      res(w); }, 1000);
  });
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ev = (n, s) => W[n].eval(s);
// Bot-Schritt nur für eigene Helden
const STEP = `(()=>{ const ph=S.phase; const me=S.party.filter(mine); if(!me.length) return null;
  if(ph==='formation'){ const o=S.formation.slice(), bench=S.party.filter(id=>!o.includes(id)); if(bench.length && o.includes(null)){ o[o.indexOf(null)]=bench[0]; return {t:'formation', h:me[0], order:o}; } if(!(S.formReady||{})[myRole()]) return {t:'fready', h:me[0]}; return null; }
  if(ph==='deeper'){ if(!(S.deeperVote||{})[myRole()]) return {t:'deeper', h:me[0], go:true}; return null; }
  if(ph==='biome'){ if(!(S.biomeOk||{})[myRole()]) return {t:'biomego', h:me[0]}; return null; }
  if(ph==='map'){ if(myRole()==='host') return botStep(0); return null; }
  if(ph==='event'){ const a=botEvent(); if(!a) return null; if(a.t==='ev'){ a.h=me[0]; } return a; }
  if(ph==='post'){ for(const id of me){ const p=S.post[id]; if(!p||p.ready||p.readySent) continue;
      if(p.kind==='reward'&&!p.picked){ const R=['common','uncommon','rare','epic','legendary']; const cs=(p.cards||[]).slice().sort((x,y)=>R.indexOf(CARDS[y].rarity)-R.indexOf(CARDS[x].rarity)); return {t:'pick', h:id, key:cs[0]||null}; }
      { const h=S.heroes[id]; for(const g of h.gems){ const cs=h.deck.filter(c=>!canSocket(c,g)).sort((x,y)=>slotsOf(CARDS[y.key].rarity)-slotsOf(CARDS[x.key].rarity)); if(cs.length) return {t:'socket', h:id, card:cs[0].id, gem:g.id}; } }
      if(p.kind==='camp'&&!p.restDone&&!p.campDone) return {t:'rest', h:id};
      if(p.kind==='camp'&&!p.campDone) return {t:'campdone', h:id};
      return {t:'ready', h:id}; } return null; }
  if(ph==='hero'){ const sv=heroList().filter(h=>!mine(h.id)&&!h.turnDone); sv.forEach(h=>h.turnDone=true); try { return botStep(0); } finally { sv.forEach(h=>h.turnDone=false); } }
  return null; })()`;
const HOOK = `(()=>{ if(window.__hooked) return; window.__hooked=1; const _ex=execute; execute=async function(a){
    try{ if(a && a.t==='room') for(const h of heroList()) if(!h.__inj){ h.__inj=1; h.maxHp=h.hp=500;
      if(h.spec==='elemental') for(let i=0;i<3;i++){ const c=newCard('arcaneoverload'); c.gems.push({id:uid++, type:'radius', tier:3, fleeting:false}); h.deck.push(c); }
      if(h.spec==='templar') for(let i=0;i<2;i++) h.deck.push(newCard('handdivine'));
      if(h.spec==='celestial'){ const c=newCard('arcaneoverload'); c.gems.push({id:uid++, type:'radius', tier:4, fleeting:false}); h.deck.push(c); } } }catch(e){ console.error('inj', e); }
    const r=await _ex.apply(this,arguments);
    try{ if(a && a.t==='room') for(const e of S.enemies||[]) e.hp=e.maxHp=Math.min(e.maxHp||e.hp, 30); }catch(e){}
    return r; }; })()`;
(async () => {
  const T0 = Date.now(), log = [];
  const L = m => { const s = ((Date.now() - T0) / 1000).toFixed(0) + 's ' + m; log.push(s); console.log(s); fs.writeFileSync(out, JSON.stringify({log, errs}, null, 1)); };
  const busyS = 'busy() || qRunning || Q.length > 0 || NET.lateJoin';
  const idleOne = async (n) => { for(let i = 0; i < 20000; i++){ if(!ev(n, busyS)) return true; await sleep(3); } return false; };
  const settle = async (ns, ms = 60000) => { const te = Date.now() + ms; while(Date.now() < te){ const hs = W.host.eval('NET.seq'); const b = ns.some(n => ev(n, busyS)); const ok = ns.every(n => n === 'host' || ev(n, 'NET.expect') > hs); if(!b && ok) return true; await sleep(20); } return false; };
  const hash = n => ev(n, 'stateHash()');
  const checks = []; const chk = (name, ok, extra) => { checks.push([name, ok]); L(`CHECK ${ok ? 'OK ' : 'FAIL'} ${name} ${extra || ''}`); };
  const H = await mk('host');
  H.eval(`dispatch({t:'start', seed:${seedS}, roles:{knight:'host',mage:'host'}, party:['knight','mage'], specs:{knight:'templar',mage:'elemental'}, mode:'solo'})`);
  await idleOne('host');
  for(let i = 0; i < 6; i++){ const a = ev('host', 'JSON.stringify(' + STEP + ')'); if(a && a !== 'null') ev('host', 'dispatch(' + a + ')'); await settle(['host']); }
  L('host phase ' + H.eval('S.phase') + ' room ' + H.eval('S.room'));
  // --- 1: Menue solo oeffnen (Pause), dann Invite friends, Menue bleibt offen ---
  H.eval('openMenu(); renderPlayersPage()'); await sleep(200); H.document.getElementById('mpOpen').click(); await sleep(800);
  const code = H.eval('NET.code');
  let G = await mk('guest'); G.eval(`joinGame('${code}')`);
  for(let i = 0; i < 1200; i++){ await sleep(50); if(G.eval('S.runActive && !NET.lateJoin')) break; }
  chk('join via snapshot, same hash', hash('host') === hash('guest'));
  H.eval(`hostCommit({t:'assign', roles:{mage:'g1'}})`); await sleep(300); await settle(['host','guest']);
  L('menu open: ' + H.eval("document.getElementById('menu').classList.contains('show')") + ', mode ' + H.eval('S.mode') + ', paused ' + H.eval('S.paused'));
  // bis zum Heldenzug spielen (nur Host), Menue bleibt offen
  for(let i = 0; i < 30 && !(H.eval('S.phase') === 'hero' && G.eval('S.party.filter(mine).some(id => !S.heroes[id].turnDone && S.heroes[id].hand.length)')); i++){
    for(const n of ['host', 'guest']){ const a = ev(n, 'JSON.stringify(' + STEP + ')'); if(a && a !== 'null') ev(n, 'dispatch(' + a + ')'); }
    await settle(['host','guest'], 20000); }
  L('phase ' + H.eval('S.phase') + ' menu open ' + H.eval("document.getElementById('menu').classList.contains('show')"));
  let diffs = 0;
  for(let i = 0; i < 4; i++){
    const a = ev('guest', 'JSON.stringify(' + STEP + ')'); if(!a || a === 'null') break;
    ev('guest', 'dispatch(' + a + ')'); await settle(['host','guest'], 20000); await sleep(300);
    const same = hash('host') === hash('guest'); if(!same) diffs++;
    L(`guest action ${a.slice(0, 80)} -> same=${same} host energy ${H.eval('S.heroes.mage.energy')} guest ${G.eval('S.heroes.mage.energy')}`);
  }
  chk('1) guest plays while host menu open (after solo pause + invite): no diff', diffs === 0, 'paused=' + H.eval('S.paused'));
  H.eval('closeMenu()'); await sleep(300); await settle(['host','guest']);
  chk('1) after closeMenu same hash', hash('host') === hash('guest'));
  // --- 2: Host ohne volles Protokoll, Schnappschuss-Uebernahme beim Gast scheitert einmal ---
  G.close(); delete W.guest; H.eval(`partnerLeft('guest')`); await sleep(300); await settle(['host']);
  H.eval('NET.log[NET.runStart || 1] = null');                 // wie nach Continue aus Raum-Schnappschuss
  G = await mk('guest'); G.eval("{ const _a = c3SnapApply; let n = 0; c3SnapApply = function(){ const r = _a.apply(this, arguments); return n++ === 0 ? false : r; }; }");
  G.eval(`joinGame('${code}')`);
  let t0 = Date.now(); for(let i = 0; i < 1200; i++){ await sleep(50); if(G.eval('S.runActive && !NET.lateJoin')) break; }
  await settle(['host','guest'], 20000);
  chk('2) snapshot apply fails once, host has no full log -> guest still joins', G.eval('!NET.lateJoin') && hash('host') === hash('guest'), ((Date.now() - t0) / 1000).toFixed(0) + 's host: ' + JSON.stringify(H.eval("ALOG.sess.l.filter(x=>/full action log|state again|syncfail|sending state/.test(x)).slice(-3)")) + ' guest: ' + JSON.stringify(G.eval("ALOG.sess.l.filter(x=>/took over|needfull|asking|joining failed/i.test(x)).slice(-3)")));
  // --- 3: Host antwortet gar nicht -> Gast wiederholt, dann klare Meldung; Retry klappt ---
  G.close(); delete W.guest; H.eval(`partnerLeft('guest')`); await sleep(300); await settle(['host']);
  H.eval("window.__drop = true; { const g = NET.g, _e = g.emit; g.emit = function(t, d){ if(window.__drop && (t === 'snapx' || t === 'sync')) return Promise.resolve(); return _e.apply(this, arguments); }; }");
  G = await mk('guest'); G.eval(`joinGame('${code}')`);
  t0 = Date.now(); let failAt = 0;
  for(let i = 0; i < 1500; i++){ await sleep(100); if(G.eval("!!document.getElementById('c3JoinRetry')")){ failAt = Date.now(); break; } }
  const gl = JSON.stringify(G.eval("ALOG.sess.l.filter(x=>/asking again|joining failed/.test(x))"));
  chk('3) no answer -> retries + "Could not join" message', !!failAt, ((failAt - t0) / 1000).toFixed(0) + 's ' + gl.slice(0, 400));
  H.eval('window.__drop = false'); if(failAt) G.eval("document.getElementById('c3JoinRetry').click()");
  for(let i = 0; i < 1200; i++){ await sleep(50); if(G.eval('S.runActive && !NET.lateJoin')) break; }
  await settle(['host','guest'], 20000);
  chk('3) Try again joins, same hash', G.eval('!NET.lateJoin') && hash('host') === hash('guest'));
  L('SUMMARY ' + checks.filter(c => !c[1]).length + ' failed of ' + checks.length + ', errs ' + errs.length + ' ' + JSON.stringify(errs.slice(0, 5)));
  process.exit(0);
})();
