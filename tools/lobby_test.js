// Zwei Instanzen (Host + Gast) über einen simulierten Raum verbinden und die neue Lobby prüfen.
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
let html = fs.readFileSync(process.argv[2], 'utf8');
html = html.replace(/<script src="https:\/\/unpkg[^>]*><\/script>/, '');

const bus = [];   // alle verbundenen Teilnehmer
function makeRoom(peerId){
  return { join: async name => {
    const handlers = {};
    const me = {peerId, name, handlers};
    bus.push(me);
    return {
      name,
      emit: async (topic, data) => { for(const o of bus) if(o !== me && o.name === name) setTimeout(() => (o.handlers[topic] || []).forEach(f => f({topic, data: JSON.parse(JSON.stringify(data)), peer: peerId, sameTab:false})), 5); },
      on: (t, f) => { (handlers[t] = handlers[t] || []).push(f); return () => {}; },
      onPeers: f => () => {}, leave: async () => {}, peers: () => [], connected: () => true,
    };
  }};
}
function boot(peerId){
  const vc = new VirtualConsole(); vc.on('jsdomError', e => console.error(peerId, 'JSDOM', e.message.slice(0, 300)));
  vc.on('error', e => console.error(peerId, 'ERR', e));
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w){ w.claude = {use: async () => makeRoom(peerId)}; } });
  return dom.window;
}
const wait = ms => new Promise(r => setTimeout(r, ms));
const txt = (w, sel) => [...w.document.querySelectorAll(sel)].map(b => `${b.dataset.id}[${b.className.replace('pp','').trim()}${b.disabled ? ',disabled' : ''}]${(b.querySelector('.ppown')||{}).textContent||''}`).join(' ');
(async () => {
  const H = boot('HOST'), G = boot('GUEST');
  await wait(1500);
  H.eval('hostGame()'); await wait(300);
  const code = H.eval('NET.code'); console.log('code', code);
  G.eval(`joinGame('${code}')`); await wait(3500);
  console.log('host after join:', txt(H, '.lobbypick .pp'));
  console.log('guest after join:', txt(G, '.lobbypick .pp'));
  console.log('auto-assigned?', H.eval('JSON.stringify(NET.assign)'));
  // Gast wählt Magier, Host wählt Ritter
  G.document.querySelector('.lobbypick .pp[data-id="mage"]').click();
  H.document.querySelector('.lobbypick .pp[data-id="knight"]').click();
  await wait(400);
  console.log('host sees:', txt(H, '.lobbypick .pp'));
  console.log('guest sees:', txt(G, '.lobbypick .pp'));
  // Host versucht, den Magier zu nehmen (gesperrt), Gast versucht den Ritter
  H.document.querySelector('.lobbypick .pp[data-id="mage"]').click();
  G.eval(`NET.g.emit('claim', {hero:'knight'})`);
  await wait(400);
  console.log('after steal attempts:', H.eval('JSON.stringify(NET.assign)'));
  console.log('host roster:', H.document.querySelector('.lobbyroster').textContent.replace(/\s+/g, ' '));
  console.log('guest roster:', G.document.querySelector('.lobbyroster').textContent.replace(/\s+/g, ' '));
  // Gast wählt Magier wieder ab und nimmt Ranger + Brawler
  for(const id of ['mage','ranger','brawler']){ G.document.querySelector(`.lobbypick .pp[data-id="${id}"]`).click(); await wait(300); }
  console.log('assign now:', H.eval('JSON.stringify(NET.assign)'));
  console.log('start button:', H.document.querySelector('#ovBtn').textContent, 'disabled=', H.document.querySelector('#ovBtn').disabled);
  H.document.querySelector('#ovBtn').click(); await wait(1500);
  console.log('host party/roles:', H.eval('JSON.stringify([S.party, S.roles, S.phase])'));
  console.log('guest party/roles:', G.eval('JSON.stringify([S.party, S.roles, S.phase, NET.mySlot])'));
  process.exit(0);
})();
