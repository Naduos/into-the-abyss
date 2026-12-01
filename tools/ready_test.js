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
const btn = (w, sel) => { const b = w.document.querySelector(sel); return b ? `${b.textContent.trim()}${b.disabled ? ' [disabled]' : ''}` : '(none)'; };
(async () => {
  const H = boot('HOST'), G = boot('GUEST'); await wait(1500);
  H.eval('OPT.speed=1000'); G.eval('OPT.speed=1000');
  H.eval('hostGame()'); await wait(300); G.eval(`joinGame('${H.eval('NET.code')}')`); await wait(3000);
  G.document.querySelector('.lobbypick .pp[data-id="brawler"]').click();
  H.document.querySelector('.lobbypick .pp[data-id="knight"]').click(); await wait(400);
  console.log('LOBBY host btn:', btn(H, '#ovBtn'), '| guest btn:', btn(G, '#lobbyReady'));
  G.document.querySelector('#lobbyReady').click(); await wait(400);
  H.document.querySelector('#ovBtn').click(); await wait(1500);
  H.eval("dispatch({t:'spec', h:'knight', spec:'templar'})"); G.eval("dispatch({t:'spec', h:'brawler', spec:'knockout'})"); await wait(1200);
  console.log('phase', H.eval('S.phase'), G.eval('S.phase'));
  H.eval("dispatch({t:'formation', h:'knight', order:['brawler','knight']})"); await wait(800);
  console.log('FORMATION host btn:', btn(H, '#formReady'), '| guest btn:', btn(G, '#formReady'));
  H.document.querySelector('#formReady').click(); await wait(800);
  console.log('after host ready -> host btn:', btn(H, '#formReady'), '| guest btn:', btn(G, '#formReady'), '| guest waiting/busy:', G.eval('S.waiting'), G.eval('busy()'));
  G.document.querySelector('#formReady').click(); await wait(1500);
  console.log('after guest click: phase', H.eval('S.phase'), G.eval('S.phase'), 'formReady', H.eval('JSON.stringify(S.formReady)'));
  process.exit(0);
})();
