// Host + Gast: Ready in der Lobby, dann Formation per Drag & Drop, dann Aufstellung prüfen
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
let html = fs.readFileSync(process.argv[2], 'utf8').replace(/<script src="https:\/\/unpkg[^>]*><\/script>/, '');
const bus = [];
function makeRoom(peerId){ return { join: async name => { const handlers = {}; const me = {peerId, name, handlers}; bus.push(me);
  return { name, emit: async (topic, data) => { for(const o of bus) if(o !== me && o.name === name) setTimeout(() => (o.handlers[topic] || []).forEach(f => f({topic, data: JSON.parse(JSON.stringify(data)), peer: peerId, sameTab:false})), 5); },
    on: (t, f) => { (handlers[t] = handlers[t] || []).push(f); return () => {}; }, onPeers: () => () => {}, leave: async () => {}, peers: () => [], connected: () => true }; } }; }
function boot(id){ const vc = new VirtualConsole(); vc.on('jsdomError', e => { if(!/Not implemented/.test(e.message)) console.error(id, e.message.slice(0, 300)); });
  return new JSDOM(html, { runScripts:'dangerously', pretendToBeVisual:true, virtualConsole:vc, beforeParse(w){ w.claude = {use: async () => makeRoom(id)}; } }).window; }
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const H = boot('HOST'), G = boot('GUEST'); await wait(1500);
  H.eval('OPT.speed=1000'); G.eval('OPT.speed=1000');
  H.eval('hostGame()'); await wait(300); G.eval(`joinGame('${H.eval('NET.code')}')`); await wait(3000);
  G.document.querySelector('.lobbypick .pp[data-id="brawler"]').click();
  H.document.querySelector('.lobbypick .pp[data-id="knight"]').click();
  H.document.querySelector('.lobbypick .pp[data-id="mage"]').click(); await wait(400);
  console.log('start before ready:', H.document.querySelector('#ovBtn').textContent, 'disabled=', H.document.querySelector('#ovBtn').disabled);
  console.log('guest ready btn:', G.document.querySelector('#lobbyReady').textContent);
  G.document.querySelector('#lobbyReady').click(); await wait(400);
  console.log('start after ready:', H.document.querySelector('#ovBtn').textContent, 'disabled=', H.document.querySelector('#ovBtn').disabled);
  console.log('guest sees:', G.document.querySelector('.lobbyroster').textContent.replace(/\s+/g,' '));
  // Gast wechselt Helden -> nicht mehr bereit
  G.document.querySelector('.lobbypick .pp[data-id="ranger"]').click(); await wait(400);
  console.log('after guest change:', H.document.querySelector('#ovBtn').textContent);
  G.document.querySelector('#lobbyReady').click(); await wait(400);
  H.document.querySelector('#ovBtn').click(); await wait(1500);
  console.log('phase host/guest after start:', H.eval('S.phase'), G.eval('S.phase'));
  H.eval("dispatch({t:'spec', h:'knight', spec:'templar'}); dispatch({t:'spec', h:'mage', spec:'elemental'})");
  G.eval("dispatch({t:'spec', h:'brawler', spec:'knockout'})"); await wait(600);
  G.eval("dispatch({t:'spec', h:'ranger', spec:'deadeye'})"); await wait(1000);
  console.log('after specs:', H.eval('S.phase'), G.eval('S.phase'), H.eval('JSON.stringify(S.formation)'));
  console.log('guest bench:', [...G.document.querySelectorAll('.formation .fbench .fhero')].map(x => x.dataset.id).join(','), '| ready btn:', G.document.querySelector('#formReady').textContent);
  G.eval("dispatch({t:'formation', h:'brawler', order:['brawler',null,null,null]})"); await wait(600);
  H.eval("dispatch({t:'formation', h:'knight', order:['brawler','knight','mage','ranger']})"); await wait(600);
  console.log('both see:', H.eval('JSON.stringify(S.formation)'), G.eval('JSON.stringify(S.formation)'));
  H.eval("dispatch({t:'fready', h:'knight'})"); await wait(400);
  G.eval("dispatch({t:'fready', h:'brawler'})"); await wait(2000);
  console.log('phase:', H.eval('S.phase'), G.eval('S.phase'), 'room', H.eval('S.room'));
  console.log('battle order host:', [...H.document.querySelectorAll('#playerSide .unit')].map(u => u.className.match(/hero-(\w+)/)[1] + (u.classList.contains('back') ? '' : '[FRONT]')).join(' '));
  console.log('battle order guest:', [...G.document.querySelectorAll('#playerSide .unit')].map(u => u.className.match(/hero-(\w+)/)[1] + (u.classList.contains('back') ? '' : '[FRONT]')).join(' '));
  process.exit(0);
})();
