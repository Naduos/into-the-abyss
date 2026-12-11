// Koop-Test Citadel (jsdom, Host+Gast): ganzer Kampf, stateHash je Aktion, Save/Load P1-P3, Rejoin P2, erzwungene Abweichung + Resync. SCALE=0.35 node tests/cit_coop.js game.html seed maxSteps out.json party specs boss|elite|cond key none citadel
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/claude/dev/tools/node_modules/jsdom');
const [,, file, seedS, maxS, out, partyS, specS, KIND, KEY, AFF, BIO] = process.argv;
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
const W = {};
function mk(name){
  return new Promise(res => {
    const vc = new VirtualConsole();
    vc.on('error', (...a) => errs.push(name + ' ERR ' + a.map(x => x && x.stack ? x.stack.split('\n').slice(0,3).join(' | ') : String(x)).join(' ').slice(0, 400)));
    vc.on('jsdomError', e => { if(!/Not implemented/.test(e.message)) errs.push(name + ' JSDOM ' + e.message.slice(0, 300)); });
    const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, beforeParse(win){
      win.Element.prototype.animate = function(){ const a = {onfinish:null, oncancel:null, cancel(){}, finish(){}, play(){}, pause(){}, reverse(){}, playbackRate:1, currentTime:0, effect:null}; a.finished = Promise.resolve(a); return a; };
      win.Element.prototype.getAnimations = function(){ return []; }; win.document.getAnimations = () => [];
      win.__me = name;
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
  const H = await mk('host'); 
  H.eval(`dispatch({t:'start', seed:${seedS}, roles:Object.fromEntries(${JSON.stringify(party)}.map(id=>[id,'host'])), party:${JSON.stringify(party)}, specs:Object.fromEntries(${JSON.stringify(party)}.map((id,i)=>[id,${JSON.stringify(specs)}[i]])), mode:'solo'})`);
  const idleOne = async (n) => { for(let i = 0; i < 6000; i++){ if(!ev(n, 'busy() || qRunning || Q.length > 0 || NET.lateJoin')) return true; await sleep(2); } return false; };
  await idleOne('host');
  // einige Schritte solo, dann einladen
  for(let i = 0; i < 25; i++){ const a = H.eval('JSON.stringify(' + STEP + ')'); if(a && a !== 'null') H.eval('dispatch(' + a + ')'); await idleOne('host'); }
  H.eval('openMenu(); renderPlayersPage()'); await sleep(200);
  H.document.getElementById('mpOpen').click(); await sleep(800);
  const code = H.eval('NET.code'); L('host code ' + code + ' phase ' + H.eval('S.phase') + ' room ' + H.eval('S.room'));
  const G = await mk('guest');
  G.eval(`joinGame('${code}')`);
  for(let i = 0; i < 400; i++){ await sleep(50); if(G.eval('S.runActive && !NET.lateJoin')) break; }
  L('guest joined: runActive ' + G.eval('S.runActive') + ' room ' + G.eval('S.room') + ' hh ' + H.eval('stateHash()') + ' gh ' + G.eval('stateHash()'));
  H.eval(`hostCommit({t:'assign', roles:Object.fromEntries(S.party.filter((id,i)=>i%2===1).map(id=>[id,'g1']))}); closeMenu()`); await sleep(300);
  for(const W2 of [H, G]) W2.eval("(()=>{ if(window.__hk) return; window.__hk=1; const _ex=execute; execute=async function(a){ try{ if(a && a.t==='room') for(const h of heroList()) if(!h.__inj){ h.__inj=1; h.maxHp=h.hp=400; } }catch(e){} return _ex.apply(this, arguments); }; })()");
  // 08.12.: Raum-1-Kampf (Gast tritt mitten im Kampf bei) nicht ausspielen - dauerte unter Last viele Minuten ohne Log und sah wie ein Haenger aus.
  //   Nach Ruhe auf beiden Seiten die Gegner auf beiden Fenstern gleich auf 1 HP setzen, dann endet der Kampf in wenigen Aktionen.
  for(let i = 0; i < 3000; i++){ if(!['host','guest'].some(n => ev(n, 'busy() || qRunning || Q.length > 0 || NET.lateJoin')) && G.eval('NET.expect - 1') >= H.eval('NET.seq')) break; await sleep(5); }
  if(H.eval('S.phase') === 'hero'){ for(const W2 of [H, G]) W2.eval('for(const e of S.enemies||[]) if(!e.dead) e.hp = Math.min(e.hp, 1)'); L('room1 enemies -> 1 HP, same=' + (H.eval('stateHash()') === G.eval('stateHash()'))); }
  for(let i = 0; i < 4000 && H.eval('S.phase') !== 'map'; i++){ if(i % 300 === 299) L('pre-map ' + i + ' phase ' + H.eval('S.phase') + '/' + G.eval('S.phase') + ' round ' + H.eval('S.round') + ' seq ' + H.eval('NET.seq')); for(const n of ['host','guest']){ const a = ev(n, 'JSON.stringify(' + STEP + ')'); if(a && a !== 'null'){ try { ev(n, 'dispatch(' + a + ')'); } catch(e){} } } await sleep(10); }
  for(let i = 0; i < 3000; i++){ if(G.eval('S.phase') === 'map' && !G.eval('busy() || qRunning || Q.length > 0') && G.eval('NET.expect - 1') >= H.eval('NET.seq')) break; await sleep(10); }
  L('pre-force same=' + (H.eval('stateHash()') === G.eval('stateHash()')) + ' gphase ' + G.eval('S.phase'));
  for(const W2 of [H, G]) W2.eval(`S.biome='${BIO||'citadel'}'; S.biomeIdx=0; S.biomesSeen=['${BIO||'citadel'}']; S.affix=${AFF==='none'?'null':"'"+AFF+"'"}; ${KIND==='elite'?"S.eliteBag=['"+KEY+"'];":"BIOMES.citadel.boss='gearheart';"} S.room=${KIND==='boss'?8:7}; S.mapOpts=['${KIND}'];`);
  for(const W2 of [H, G]) W2.eval("(()=>{ window.__fp=()=>{ const st=o=>Object.keys(o||{}).sort().map(k=>k+'='+JSON.stringify(o[k])).join(','); return 'seed'+_seed+' uid'+uid+' r'+S.round+' '+S.phase+' F['+(S.formation||[]).join(',')+'] E['+(S.enemies||[]).map(e=>e.id+'/'+(e.elk||e.key)+'/'+e.hp+'/'+e.maxHp+'/b'+(e.block||0)+'/'+(e.dead?'D':'')+'/p'+(e.phase||'')+'/i'+(e.intent?e.intent.elx||e.intent.name:'-')+(e.intentDone?'!':'')+'/{'+st(e.status)+'}/'+JSON.stringify(e.elv||{})).join(' ; ')+'] H['+heroList().map(h=>h.id+'/'+h.hp+'/b'+h.block+'/e'+h.energy+'/{'+st(h.status)+'}/'+(h.hand||[]).map(c=>c.id).join('.')+'/d'+(h.deck||[]).length+'/x'+(h.discard||[]).length).join(' ; ')+']'; }; const _ex=execute; window.__ss=[]; execute=async function(a){ const r=await _ex.apply(this,arguments); try{ window.__ss.push(JSON.stringify(a).slice(0,90)+' || '+window.__fp()); }catch(e){ window.__ss.push('fperr '+e.message); } return r; }; })()");
  if(KIND === 'cond'){ for(const W2 of [H, G]) W2.eval("S.phase='event'; S.event={type:'tram', votes:{}, leaveOk:{}}; ev2Fight({ev:'tram', list:[{be:'conductor'}], special:{name:'The Conductor', desc:BE.conductor.desc}, elite:true})"); } else
  H.eval(`hostCommit({t:'room', type:'${KIND}'})`); await sleep(500); for(let i = 0; i < 1500; i++){ if(!['host','guest'].some(n => ev(n, 'busy() || qRunning || Q.length > 0')) && G.eval('NET.expect - 1') >= H.eval('NET.seq')) break; await sleep(4); } { const SC = +(process.env.SCALE || 1); if(SC !== 1) for(const W2 of [H, G]) W2.eval(`for(const e of S.enemies){ e.maxHp = Math.max(1, Math.round(e.maxHp * ${SC})); e.hp = e.maxHp; }`); }
  L('forced room ' + KIND + ' ' + KEY + ' phase ' + H.eval('S.phase'));
  const same = () => H.eval('stateHash()') === G.eval('stateHash()');
  const settle = async () => { for(let i = 0; i < 1500; i++){ const hs = H.eval('NET.seq'), ge = G.eval('NET.expect - 1'); const busy = ['host','guest'].some(n => ev(n, 'busy() || qRunning || Q.length > 0 || NET.lateJoin')); if(!busy && ge >= hs) return true; await sleep(4); } return false; };
  let desyncs = 0, steps = 0, stuck = 0, lastRoom = -1, induced = 0, phMax = 0, unhealed = 0, slFail = 0;
  const maxS2 = +maxS;
  for(; steps < maxS2; steps++){
    if(process.env.THORNS && H.eval("S.phase") === 'hero') for(const W2 of [H, G]) W2.eval("(()=>{ const g = S.enemies.find(e=>e.elk==='armgrabber' && !e.dead && e.intent && e.intent.elx==='haul'); heroList().forEach(h=>{ if(!h.dead && !h.ally){ if(g) h.status.thorns = g.hp + (g.block||0); else delete h.status.thorns; } }); })()");   // 11.12.: Greifer stirbt am Konter (Haul trotzdem)
    { const f = H.eval("(S.formation||[]).filter(x=>x).join()"); if(f !== global.__lastF){ global.__lastF = f; const ids = f.split(','); L('formation ' + f + (new Set(ids).size !== ids.length ? ' DUPLICATE' : '') + ' guest ' + G.eval("(S.formation||[]).filter(x=>x).join()")); } }
    for(const n of ['host', 'guest']){
      const a = ev(n, 'JSON.stringify(' + STEP + ')');
      if(a && a !== 'null'){ try { ev(n, 'dispatch(' + a + ')'); } catch(e){ errs.push(n + ' dispatch ' + e.message); } }
    }
    if(!(await settle())){ stuck++; L(`step ${steps}: settle timeout host phase ${H.eval('S.phase')} guest phase ${G.eval('S.phase')} hseq ${H.eval('NET.seq')} gexp ${G.eval('NET.expect')}`); if(stuck > 5) break; }
    { const bph = H.eval("((S.enemies||[]).find(e=>e.boss)||{}).phase|0");
      if(!global.__ind1 && steps === 8){ global.__ind1 = 1; G.eval("heroList()[0].gold += 1"); L('INDUCE guest drift (P' + bph + ')'); induced++; global.__indAt = steps; }
      const SL = async tag => { await settle(); const hh0 = H.eval('stateHash()'); const r = H.eval("(()=>{ const sn = c3SnapTake(); return JSON.stringify({ok:c3SnapApply(JSON.parse(JSON.stringify(sn))), ai:S.enemies.filter(e=>typeof e.ai!=='function').length, core:S.enemies.some(e=>e.elk==='gearcore')}); })()");
        const ok = hh0 === H.eval('stateHash()') && JSON.parse(r).ai === 0; if(!ok) slFail++; L(tag + ' SAVE/LOAD host ' + r + ' hashSame ' + (hh0 === H.eval('stateHash()'))); };
      if(!global.__sl1 && steps === 4){ global.__sl1 = 1; await SL('P' + bph); }
      if(!global.__rj2 && bph === 2){ global.__rj2 = 1; await SL('P2'); await settle(); const nTook = G.eval("ALOG.sess.l.filter(x=>/took over the host/.test(x)).length"); G.eval(`joinGame('${code}')`);
        for(let i = 0; i < 1500; i++){ await sleep(20); if(G.eval("ALOG.sess.l.filter(x=>/took over the host/.test(x)).length") > nTook && G.eval('S.runActive && !NET.lateJoin') && G.eval('NET.expect - 1') >= H.eval('NET.seq') && !G.eval('busy() || qRunning || Q.length > 0')) break; }
        const ok = same() && G.eval("S.enemies.every(e=>typeof e.ai==='function')"); if(!ok) slFail++; L('P2 REJOIN guest same=' + same() + ' aiOk=' + G.eval("S.enemies.every(e=>typeof e.ai==='function')"));  if(!same()){ L('  G alog ' + JSON.stringify(G.eval("ALOG.sess.l.slice(-6)"))); L('  H alog ' + JSON.stringify(H.eval("ALOG.sess.l.slice(-4)"))); const a = H.eval('window.__fp()'), b = G.eval('window.__fp()'); const A = a.split(/ ; |\] /), B = b.split(/ ; |\] /); for(let i = 0; i < Math.max(A.length, B.length); i++) if(A[i] !== B[i]){ L('  H ' + (A[i]||'').slice(0, 300)); L('  G ' + (B[i]||'').slice(0, 300)); }
          L('  Gstate lateJoin ' + G.eval('NET.lateJoin') + ' exp ' + G.eval('NET.expect') + ' hseq ' + H.eval('NET.seq') + ' busy ' + G.eval('busy()||qRunning||Q.length>0')); } }
      if(!global.__ind3 && bph >= 3){ global.__ind3 = 1; await SL('P3');
        G.eval("heroList()[0].gold += 1"); L('INDUCE guest drift (P3)'); induced++; global.__indAt = steps; }
      phMax = Math.max(phMax, bph); }
    if(global.__indAt != null && !same() && steps - global.__indAt < 25){ /* induzierte Abweichung: Spiel erkennt sie am Rundenende */ }
    else if(!same()){
      await sleep(300); await settle();
      if(!same()){ desyncs++; const q = H.eval('NET.seq');
        L(`DESYNC step ${steps} seq ${q} room ${H.eval('S.room')} phase ${H.eval('S.phase')} lastAct ${JSON.stringify(H.eval('JSON.stringify(NET.log[NET.seq])'))}`);
        const gl = G.eval("ALOG.sess.l.filter(x=>/sync|desync|took over|resync/i.test(x)).slice(-3)"); L('  guest alog ' + JSON.stringify(gl));
        await sleep(1500); await settle(); L('  after wait same=' + same());
        if(!same()){ unhealed++; L('  STILL DIFFERENT -> stop'); break; } if(process.env.STOP1) break; }
    }
    if(global.__indAt != null && same() && !global.__healLog){ global.__healLog = 1; L('HEALED after induce at step ' + steps); } if(global.__indAt != null && !same()) global.__healLog = 0;
    if(steps % 10 === 0) L(`step ${steps} seq ${H.eval('NET.seq')} gexp ${G.eval('NET.expect')} phase ${H.eval('S.phase')}/${G.eval('S.phase')} round ${H.eval('S.round')} same ${same()}`);
    const rm = H.eval('S.room'); if(rm !== lastRoom){ lastRoom = rm; L(`room ${rm} phase ${H.eval('S.phase')} step ${steps} seq ${H.eval('NET.seq')} biome ${H.eval('S.biome')}`); }
    if(['post','won','lost'].includes(H.eval('S.phase')) && H.eval('S.enemies.every(e=>e.dead)') || H.eval('S.phase')==='lost'){ L('fight over phase ' + H.eval('S.phase')); break; }
    if(!H.eval('S.runActive')){ L('run ended on host, phase ' + H.eval('S.phase')); break; }
  }
  // STATE_HASH-Vergleich über alle Aktionen
  const hh = JSON.parse(H.eval('JSON.stringify(STATE_HASH)')), gh = JSON.parse(G.eval('JSON.stringify(STATE_HASH)'));
  let firstDiff = null, cmp = 0; for(const q of Object.keys(hh)){ if(gh[q] === undefined) continue; cmp++; if(hh[q] !== gh[q] && firstDiff === null) firstDiff = +q; }
  { const A1 = H.eval('JSON.stringify(window.__ss)'), A2 = G.eval('JSON.stringify(window.__ss)'); const a1 = JSON.parse(A1), a2 = JSON.parse(A2); let k = -1; for(let i = 0; i < Math.min(a1.length, a2.length); i++) if(a1[i] !== a2[i]){ k = i; break; }
    L('rounds max ' + Math.max(0, ...a1.map(x => +((x.match(/ r(\d+) /) || [])[1] || 0))) + ' bridgeSeen ' + a1.some(x => /\\?"bridge\\?":true/.test(x)));
    L('first state-string diff idx ' + k + ' of ' + a1.length + '/' + a2.length); if(k >= 0){ L('  H ' + a1[k]); L('  G ' + a2[k]); fs.writeFileSync(out+'.diff', 'H '+a1[k]+'\nG '+a2[k]+'\nP '+(a1[k-1]||'')); if(k > 0) L('  prev ' + a1[k-1]); } }
  L(`END steps ${steps} desyncs ${desyncs} induced ${induced} unhealed ${unhealed} slFail ${slFail} phMax ${phMax} hphase ${H.eval('S.phase')} aiErrs ${errs.filter(x=>/ai is not/.test(x)).length} stuck ${stuck} compared ${cmp} firstHashDiff ${firstDiff} room ${H.eval('S.room')} errs ${errs.length}`);
  if(firstDiff !== null) L('  action at firstDiff ' + H.eval(`JSON.stringify(NET.log[${firstDiff}])`));
  L('host alog ' + JSON.stringify(H.eval("ALOG.sess.l.filter(x=>/sync|coop/i.test(x)).slice(-8)")));
  L('guest alog ' + JSON.stringify(G.eval("ALOG.sess.l.filter(x=>/sync|coop/i.test(x)).slice(-8)")));
  fs.writeFileSync(out, JSON.stringify({log, errs: errs.slice(0, 40)}, null, 1));
  process.exit(0);
})();
