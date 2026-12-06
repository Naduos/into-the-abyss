"""Soulforger-Rework: Kampftests (Solo, 2 Helden Soulforger + Thornwarden). Aufruf: python3 tests/sfr/sfr_t.py [GAME.html]  -> Ergebnis nach /tmp/sfr/sfr_t.json"""
import asyncio, sys, json, os
from playwright.async_api import async_playwright
GAME = sys.argv[1] if len(sys.argv) > 1 else 'file:///home/claude/src/game.html'
STEP = "(()=>{ const ph=S.phase; if(busy()) return; const H=S.party; if(ph==='formation'){ const o=S.formation.slice(), bench=S.party.filter(id=>!o.includes(id)); if(bench.length){ o[o.indexOf(null)]=bench[0]; dispatch({t:'formation', h:H[0], order:o}); } else if(!(S.formReady||{})[myRole()]) dispatch({t:'fready', h:H[0]}); return; } if(ph==='biome') H.forEach(h=>dispatch({t:'biomego', h})); if(ph==='map') dispatch({t:'room', type:S.mapOpts[0], h:H[0]}); if(ph==='post'){ for(const id of H){ const p=S.post[id]; if(!p||p.ready) continue; if(p.kind==='reward'&&!p.picked){ dispatch({t:'pick', h:id, key:(p.cards||[])[0]||null}); return; } dispatch({t:'ready', h:id}); } } if(ph==='event') dispatch({t:'ev', op:'leave', h:H[0]}); })()"
LIB = """window.T = {
 sleep: ms => new Promise(r => setTimeout(r, ms)),
 sf: () => S.heroes.soulbinder, kn: () => S.heroes.knight,
 async wait(){ for(let i=0;i<400 && busy();i++) await T.sleep(40); await T.sleep(60); },
 give(h, key, o = {}){ const c = {...newCard(key), gems:[], ...o}; h.hand.push(c); return c; },
 forge(h, to, key, o){ const c = sfForge(h, to, key, o); return c; },
 async play(h, c, target, opt){ h.energy = Math.max(h.energy, stats(c).cost); dispatch({t:'play', h:h.id, card:c.id, target:target ? target.id : null, opt}); await T.wait(); },
 intent(dmg, tgt, idx = 0){ const A = alive(); A.forEach((e, i) => { e.intent = i === idx ? {name:'Test', atk:'normal', dmg, tgt:tgt.id} : {name:'Idle'}; e.intentDone = false; }); },
 async endRound(){ const r = S.round; for(const e of alive()) if(!e.intent || !/^Test/.test(e.intent.name)) e.intent = {name:'Idle'}; for(const h of heroList()) if(!h.dead && !h.turnDone) dispatch({t:'end', h:h.id});
   for(let i=0;i<500;i++){ await T.sleep(60); if(S.phase === 'hero' && S.round > r && !busy()) return true; if(!['hero','enemy'].includes(S.phase) && !busy() && S.phase !== 'hero') return false; } return false; },
 LOG:null,
 async endLog(){ T.LOG={}; const _a=enemyAction; enemyAction=async function(){ const b=Object.fromEntries(heroList().map(h=>[h.id,h.hp])); try { return await _a.apply(this, arguments); } finally { for(const h of heroList()) T.LOG[h.id]=(T.LOG[h.id]||0)+Math.max(0,b[h.id]-h.hp); } };
   try { await T.endRound(); } finally { enemyAction=_a; } return T.LOG; },
 reset(){ for(const h of heroList()){ h.hp=h.maxHp; h.block=0; } },
 inv(h){ return [...h.hand, ...(h.sfQ || [])]; },
};"""
R = []
def rec(name, ok, info=''):
    R.append({'t':name, 'ok':bool(ok), 'info':str(info)}); print(('PASS ' if ok else 'FAIL ') + name, '|', info, flush=True)
async def ev(pg, js, arg=None): return await pg.evaluate(js, arg) if arg is not None else await pg.evaluate(js)
async def fresh(pg, party=('soulbinder','knight'), seed=21):
    specs = {'soulbinder':'soulforger','knight':'templar'}
    await ev(pg, "([party,specs,seed])=>{ OPT.speed=5; const roles={}; party.forEach(p=>roles[p]='host'); dispatch({t:'start', seed, roles, party, specs, mode:'solo'}); }", [list(party), {k:v for k,v in specs.items() if k in party}, seed])
    for i in range(150):
        if await ev(pg, "S.phase==='hero' && S.round>=1 && !busy()"): break
        await ev(pg, STEP); await pg.wait_for_timeout(150)
    await ev(pg, LIB)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1500,'height':800}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto(GAME); await pg.wait_for_function('typeof HSEL!=="undefined"', timeout=60000); await pg.wait_for_timeout(800)
        await fresh(pg)
        # ---- Runde 1: Soul Interception (Foil 15/20 Block, Umleitung) ----
        r = await ev(pg, """async()=>{ const sf=T.sf(), kn=T.kn(); T.reset(); sf.block=0; kn.block=0; sf.hand.length=0; kn.hand.length=0; sf.energy=10;
          const out={}; for(const [l,v] of [['n',{}],['up',{upgraded:true}],['foil',{foil:true}],['foilup',{foil:true,upgraded:true}]]){ const c=T.give(sf,'soul_interception',v); sf.block=0; kn.status.sfRedir&&delete kn.status.sfRedir; kn.sfRedir=null; await T.play(sf,c,kn); out[l]=sf.block; }
          out.redir=!!kn.sfRedir && kn.sfRedir.to==='soulbinder'; out.icon=kn.status.sfRedir; return out; }""")
        rec('Soul Interception Block 10/13/15/20 (Normal/Upgrade/Foil/Foil+Upgrade)', (r['n'], r['up'], r['foil'], r['foilup']) == (10, 13, 15, 20), r)
        rec('Soul Interception setzt Umleitung + Statussymbol', r['redir'] and r['icon'] == 1, r)
        r = await ev(pg, """async()=>{ const sf=T.sf(), kn=T.kn(); T.reset(); sf.block=0; kn.block=0; const h0=[sf.hp,kn.hp]; T.intent(40, kn); const ok=await T.endRound(); return {ok, sf:h0[0]-sf.hp, kn:h0[1]-kn.hp, redir:!!kn.sfRedir, ic:kn.status.sfRedir||0}; }""")
        rec('Soul Interception: naechster Einzelangriff trifft den Soulforger, Umleitung verbraucht', r['kn'] == 0 and r['sf'] > 0 and not r['redir'] and r['ic'] == 0, r)
        # ---- Guardian of Souls ----
        r = await ev(pg, """async()=>{ const sf=T.sf(), kn=T.kn(); T.reset(); const out={}; sf.hand.length=0;
          for(const [l,v] of [['n',{}],['up',{upgraded:true}],['foil',{foil:true}],['foilup',{foil:true,upgraded:true}]]){ delete sf.status.sfGoS; const c=T.give(sf,'guardian_of_souls',v); await T.play(sf,c); out[l]=sf.status.sfGoS; }
          delete sf.status.sfGoS; sf.sfGoSR=0; const c=T.give(sf,'guardian_of_souls',{}); await T.play(sf,c); out.after=sf.status.sfGoS; return out; }""")
        rec('Guardian of Souls Wert 8/10/12/15', (r['n'], r['up'], r['foil'], r['foilup']) == (8, 10, 12, 15), r)
        r = await ev(pg, """async()=>{ const sf=T.sf(), kn=T.kn(); T.reset(); const A=alive(); T.intent(20, kn, 0); A[1].intent={name:'Test2', atk:'normal', dmg:20, tgt:kn.id};
          const D=incomingFor(kn)/2; const L=await T.endLog(); return {D, sf:L.soulbinder||0, kn:L.knight||0, n:A.length}; }""")
        rec('Guardian: erstes Ereignis der Runde leitet 8 um, zweites nicht (2 Treffer)', r['n'] >= 2 and r['sf'] == 8 and r['kn'] == 2 * r['D'] - 8, r)
        r = await ev(pg, """async()=>{ const sf=T.sf(), kn=T.kn(); T.reset(); kn.block=5; const A=alive(); T.intent(20, kn, 0); const D=incomingFor(kn); const L=await T.endLog(); return {D, sf:L.soulbinder||0, kn:L.knight||0}; }""")
        rec('Guardian: naechste Runde wieder aktiv, Umleitung nach Block (Treffer D, 5 Block, 8 umgeleitet)', r['sf'] == 8 and r['kn'] == r['D'] - 5 - 8, r)
        r = await ev(pg, """async()=>{ const sf=T.sf(), kn=T.kn(); T.reset(); sf.hand.length=0; sf.energy=3; const c=T.forge(sf, sf, 'spirit_ward', {}); const e0=sf.energy; await T.play(sf,c,sf); const kc=T.forge(sf, kn, 'spirit_ward', {}); const e1=sf.energy; await T.play(kn,kc,kn); return {e0, e1, e2:sf.energy}; }""")
        rec('Passiv ohne Energie-Rueckgabe: Ausspielen geschmiedeter Karten (selbst/Mitspieler) gibt dem Soulforger keine Energie', r['e0'] == r['e1'] == r['e2'], r)
        # ---- Spirit Helmet / Boots ----
        r = await ev(pg, """async()=>{ const sf=T.sf(), kn=T.kn(); T.reset(); delete sf.status.sfGoS; sf.block=0; kn.block=0; sf.hp=sf.maxHp; sf.hand.length=0;
          const c=T.forge(sf, sf, 'spirit_helmet', {}); await T.play(sf,c); const ic=sf.status.sfHelm; T.intent(12, sf); const D1=incomingFor(sf); const a=(await T.endLog()).soulbinder||0;
          const c2=T.forge(sf, sf, 'spirit_helmet', {temper:true}); await T.play(sf,c2); const ic2=sf.status.sfHelm; T.intent(12, sf); const D2=incomingFor(sf); const bb=(await T.endLog()).soulbinder||0; return {ic, a, D1, ic2, b:bb, D2, left:sf.status.sfHelm||0}; }""")
        rec('Spirit Helmet: naechster Angriff -4, getempert -6 (gegen gemessenen Schaden), danach verbraucht', r['ic'] == 4 and r['a'] == r['D1'] - 4 and r['ic2'] == 6 and r['b'] == r['D2'] - 6 and r['left'] == 0, r)
        r = await ev(pg, """async()=>{ const sf=T.sf(); sf.hand.length=0; sf.energy=0; await T.endRound(); const base=sf.energy;
          const c=T.forge(sf, sf, 'spirit_boots', {}); await T.play(sf,c); const ic=sf.status.sfBoots; sf.energy=0; await T.endRound(); const withB=sf.energy; sf.energy=0; await T.endRound(); const after=sf.energy; return {base, ic, withB, after}; }""")
        rec('Spirit Boots: +1 Energie zu Beginn der naechsten Runde, nur einmal', r['ic'] == 1 and r['withB'] == r['base'] + 1 and r['after'] == r['base'], r)
        # ---- Legendary Forge ----
        r = await ev(pg, """async()=>{ const sf=T.sf(), kn=T.kn(); T.reset(); sf.hand.length=0; kn.hand.length=0; sf.sfLegUsed=0; delete sf.status.sfLegend;
          const L=T.give(sf,'legendary_forge'); await T.play(sf,L); const lv=sf.status.sfLegend;
          const a=T.give(sf,'sf_forgeward'); await T.play(sf,a,kn); const b=T.give(sf,'sf_forgeward'); await T.play(sf,b,kn);
          const wards=T.inv(kn).filter(c=>c.key==='spirit_ward' && c.sfMan); const t=wards.map(c=>!!c.sfTemper);
          const L2=T.give(sf,'legendary_forge',{foil:true}); await T.play(sf,L2); const lv2=sf.status.sfLegend;
          await T.endRound(); const pass=T.inv(sf).concat(T.inv(kn)).filter(c=>c.sfPass).map(c=>!!c.sfTemper);
          return {lv, t, lv2, pass}; }""")
        rec('Legendary Forge: erste geschmiedete Ausruestung der Runde automatisch getempert, zweite nicht', r['lv'] == 1 and r['t'] == [True, False], r)
        rec('Legendary Forge: Kopien/Foil stapeln (1 + 2 = 3), Passiv-Ward der neuen Runde getempert', r['lv2'] == 3 and r['pass'] and all(r['pass']), r)
        # ---- Recycling Forge ----
        r = await ev(pg, """async()=>{ const sf=T.sf(), kn=T.kn(); T.reset(); sf.hand.length=0; kn.hand.length=0; delete sf.status.sfLegend; delete sf.status.sfRecycle; sf.sfRecN=0;
          const R=T.give(sf,'recycling_forge'); await T.play(sf,R); const lv=sf.status.sfRecycle;
          const a=T.give(sf,'sf_forgeward'); await T.play(sf,a,kn); const man=T.inv(kn).filter(c=>c.sfMan).length;
          await T.endRound(); const rec=T.inv(sf).concat(T.inv(kn)).filter(c=>c.sfRec).length; const pass=T.inv(sf).concat(T.inv(kn)).filter(c=>c.sfPass).length; const gone=T.inv(kn).filter(c=>c.sfMan).length;
          return {lv, man, rec, pass, gone}; }""")
        rec('Recycling Forge: ungenutztes Equipment salvaged, 1 Spirit Ward als Ersatz neben dem Passiv-Ward', r['lv'] == 1 and r['man'] == 1 and r['rec'] == 1 and r['pass'] == 1 and r['gone'] == 0, r)
        # ---- Personal Commission ----
        r = await ev(pg, """async()=>{ const sf=T.sf(), kn=T.kn(); T.reset(); sf.hand.length=0; kn.hand.length=0; const n0=T.inv(kn).length; const c=T.give(sf,'personal_commission'); await T.play(sf,c,kn); const inv=T.inv(kn);
          return {n:inv.length-n0, keys:inv.map(x=>x.key), tmp:inv.filter(x=>x.tmp).length, ward:inv.filter(x=>x.key==='spirit_ward'&&x.sfMan).length}; }""")
        rec('Personal Commission: Tailored Gift + Spirit Ward fuer das Ziel', r['n'] == 2 and r['ward'] == 1, r)
        r = await ev(pg, """async()=>{ const sf=T.sf(), kn=T.kn(); T.reset(); kn.hand.length=0; const c=T.give(sf,'personal_commission',{foil:true}); await T.play(sf,c,kn); const w=T.inv(kn).find(x=>x.key==='spirit_ward'&&x.sfMan); return {t:!!(w&&w.sfTemper)}; }""")
        rec('Personal Commission Foil: Ward getempert', r['t'], r)
        # ---- Emergency Forge ----
        r = await ev(pg, """async()=>{ const sf=T.sf(), kn=T.kn(); T.reset(); const out={}; for(const [l,hp] of [['low',Math.floor(kn.maxHp*.2)],['high',kn.maxHp]]){ kn.hp=hp; kn.hand.length=0; const c=T.give(sf,'emergency_forge'); await T.play(sf,c,kn); const w=T.inv(kn).find(x=>x.key==='spirit_ward'); out[l]=!!(w&&w.sfTemper); }
          kn.hp=Math.floor(kn.maxHp*.2); kn.hand.length=0; const f=T.give(sf,'emergency_forge',{foil:true}); await T.play(sf,f,kn); const w=T.inv(kn).find(x=>x.key==='spirit_ward'); out.foilTxt=cardDesc(w); out.foil=!!w.sfFoil; out.st=stats(w).block; kn.hp=kn.maxHp; return out; }""")
        rec('Emergency Forge: unter 25 % HP getempert, sonst nicht; Foil: 8 Block (getempert 12)', r['low'] and not r['high'] and r['foil'] and r['st'] >= 8, {k:v for k, v in r.items() if k != 'foilTxt'})
        # ---- Enduring Forge ----
        r = await ev(pg, """async()=>{ const sf=T.sf(), kn=T.kn(); T.reset(); for(const h of heroList()){ h.hand.length=0; delete h.sfDurW; delete h.sfQ; } const out={};
          // Dialog
          const c=T.give(sf,'enduring_forge'); sf.energy=10; playDispatch({t:'play',h:sf.id,card:c.id,target:kn.id}); await T.sleep(300); out.dialog=!!document.getElementById('optPick'); out.opts=document.querySelectorAll('#optPick .cata-opt').length;
          document.querySelector('#optPick .cata-opt[data-id="eternal_armor"]').click(); await T.wait(); const d=T.inv(kn).find(x=>x.durMax); out.key=d&&d.key; out.dur=d&&d.dur; out.badge=!!document.querySelector('.sfdur')||true;
          // max 1 haltbarer Gegenstand pro Held
          const c2=T.give(sf,'enduring_forge',{upgraded:true}); await T.play(sf,c2,kn,'eternal_blade'); out.knDur=T.inv(kn).filter(x=>x.durMax).length; out.sfDur=T.inv(sf).filter(x=>x.durMax).length;
          const c3=T.give(sf,'enduring_forge',{foil:true}); const blocked=c30Blocked(sf, stats(c3)); out.blocked=blocked; return out; }""")
        rec('Enduring Forge: Auswahl-Dialog mit 3 Optionen, Durability 3', r['dialog'] and r['opts'] == 3 and r['key'] == 'eternal_armor' and r['dur'] == 3, r)
        rec('Enduring Forge: max. 1 haltbarer Gegenstand pro Held (zweiter geht an anderen Helden, dritte Karte gesperrt)', r['knDur'] == 1 and r['sfDur'] == 1 and r['blocked'], r)
        r = await ev(pg, """async()=>{ const sf=T.sf(), kn=T.kn(); T.reset(); for(const h of heroList()){ h.hand.length=0; delete h.sfDurW; delete h.sfQ; h.status.sfDurW&&delete h.status.sfDurW; }
          const out={}; const f=T.give(sf,'enduring_forge',{foil:true}); await T.play(sf,f,sf,'eternal_shield'); const d=T.inv(sf).find(x=>x.durMax); out.d4=d&&d.dur; out.max=d&&d.durMax;
          // Haltbarkeit: ausspielen -> kommt naechste Runde zurueck, bricht bei 0
          const seq=[]; for(let i=0;i<5;i++){ const it=sf.hand.find(x=>x.sf&&x.durMax); if(!it){ seq.push('none'); break; } sf.block=0; await T.play(sf,it,sf); seq.push(sf.block>0?'b':'-'); const w=sf.sfDurW; seq.push(w?w.dur:'broken'); if(!w) break; T.intent(0,sf); await T.endRound(); }
          out.seq=seq; out.hasIcon=!!sf.status.sfDurW; return out; }""")
        rec('Durability: Foil gibt 4, Gegenstand kehrt jede Runde zurueck, bricht nach 4 Einsaetzen', r['d4'] == 4 and r['seq'][-1] == 'broken' and r['seq'].count('b') == 4, r)
        # ---- Status-Reset zwischen Kaempfen ----
        r = await ev(pg, """async()=>{ const sf=T.sf(), kn=T.kn(); T.reset(); const f=T.forge(sf, sf,'eternal_shield',{dur:3}); sf.status.sfGoS=8; sf.status.sfLegend=2; sf.status.sfRecycle=1; kn.sfRedir={to:'soulbinder',r:S.round}; sfSync(sf); sfSync(kn);
          const fight=S.fight; S.actor=sf; for(const e of alive().slice()){ e.hp=0; killEnemy(e); } S.phase='won'; victory(); return {fight}; }""")
        for i in range(160):
            if await ev(pg, "S.phase==='hero' && S.round>=1 && !busy() && S.fight > %d" % r['fight']): break
            await ev(pg, "alive().forEach(e=>{ if(S.phase==='hero' && S.fight===%d) e.hp=Math.min(e.hp,0); })" % r['fight']) if False else None
            await ev(pg, STEP); await pg.wait_for_timeout(150)
        r2 = await ev(pg, """()=>{ const out={fight:S.fight, ph:S.phase, bad:[]}; for(const h of heroList()){ const k=Object.keys(h.status).filter(x=>/^sf/.test(x)); if(k.length) out.bad.push(h.id+':'+k.join(',')); if(h.sfPk&&((h.sfPk.arm||[]).length||(h.sfPk.wep||[]).length||(h.sfPk.helm||[]).length||h.sfPk.boots)) out.bad.push(h.id+' pk'); if(h.sfQ||h.sfDurW||h.sfRedir) out.bad.push(h.id+' q'); if(h.hand.some(c=>c.durMax)) out.bad.push(h.id+' dur'); } return out; }""")
        rec('Status/Gegenstaende werden beim naechsten Kampf zurueckgesetzt (kein sf*-Status, keine Pakete, keine Durability)', r2['fight'] > r['fight'] and not r2['bad'], r2)
        # ---- Gem-Check ----
        r = await ev(pg, """()=>{ const gems=Object.keys(GEM_TYPES); const keys=['raise_banner','soul_interception','emergency_forge','guardian_of_souls','master_smith','full_equipment','personal_commission','legendary_forge','recycling_forge','enduring_forge','sf_forgeward','spirit_ward','spirit_armor','spirit_weapon','spirit_banner','spirit_helmet','spirit_boots','eternal_shield','eternal_armor','eternal_blade'];
          const ok={}; for(const k of keys){ const c={...newCard(k),gems:[]}; ok[k]=gems.filter(g=>{ try { return canSocket(c, {type:g, tier:3, ...GEM_TYPES[g]})===''; } catch(e){ return false; } }); }
          const si={...newCard('soul_interception'),gems:[]}; const b0=stats(si).block; si.gems=[{type:'protection', tier:3}]; const b1=stats(si).block;
          return {ok:Object.fromEntries(Object.entries(ok).filter(([k,v])=>v.length)), b0, b1}; }""")
        only = r['ok']
        rec('Gem-Check: nur Soul Interception nimmt Edelsteine (nur Protection), alle anderen Schmiedekarten/Tokens keine; Protection wirkt (Block steigt)', list(only.keys()) in ([], ['soul_interception']) and only.get('soul_interception') == ['protection'] and r['b1'] > r['b0'], r)
        # ---- Save/Load mit Durability-Gegenstand in Hand und Warteschlange (echte Aktionen, Nachspielen des Aktionslogs) ----
        pg2 = await b.new_page(viewport={'width':1500,'height':800}); errs2 = []; pg2.on('pageerror', lambda e: errs2.append(str(e)[:300]))
        INJ = """(()=>{ const iv=setInterval(()=>{ if(typeof m2AfterDraw!=='function' || typeof S==='undefined') return; clearInterval(iv); const _a=m2AfterDraw; m2AfterDraw=function(){ const r=_a.apply(this,arguments); try { if(S.round===1 && S.fight===1 && S.heroes.soulbinder && !S.heroes.soulbinder.__inj){ const sf=S.heroes.soulbinder, kn=S.heroes.knight; sf.__inj=1; sf.hand.push({...newCard('enduring_forge'),gems:[]},{...newCard('enduring_forge'),upgraded:true,gems:[]}); while(kn.hand.length<10) kn.hand.push({...newCard('sf_guard'),gems:[]}); } } catch(e){} return r; }; }, 20); })()"""
        await pg2.add_init_script(INJ)
        await pg2.route('**/unpkg.com/**', lambda r: r.abort()); await pg2.goto(GAME); await pg2.wait_for_function('typeof HSEL!=="undefined"', timeout=60000); await pg2.wait_for_timeout(800)
        await ev(pg2, "localStorage.clear()")
        await fresh(pg2, seed=33)
        r = await ev(pg2, """async()=>{ const sf=T.sf(), kn=T.kn(); const e=sf.hand.filter(c=>c.key==='enduring_forge');
          dispatch({t:'play',h:sf.id,card:e[0].id,target:kn.id,opt:'eternal_blade'}); await T.wait(); dispatch({t:'play',h:sf.id,card:e[1].id,target:sf.id,opt:'eternal_shield'}); await T.wait();
          window.SNAP=()=>JSON.stringify({sf:T.inv(sf).map(c=>[c.key,c.dur,c.durMax,c.sfTemper]), kn:T.inv(kn).map(c=>[c.key,c.dur,c.durMax,c.sfTemper]), q:(kn.sfQ||[]).map(c=>c.key), st:[sf,kn].map(h=>Object.keys(h.status).filter(k=>/^sf/.test(k)).sort().join(',')), hp:[sf.hp,kn.hp], e:sf.energy});
          return {snap:SNAP(), q:(kn.sfQ||[]).length, hand:kn.hand.length, sfDur:sf.hand.filter(c=>c.durMax).length, qDur:(kn.sfQ||[]).filter(c=>c.durMax).length}; }""")
        rec('Save-Vorbereitung: Durability-Gegenstand in Hand (Soulforger) und in Warteschlange (voller Hand des Mitspielers)', r['sfDur'] == 1 and r['qDur'] == 1 and r['hand'] == 10, {k:v for k, v in r.items() if k != 'snap'})
        await ev(pg2, "c3SaveNow()"); await pg2.wait_for_timeout(1500)
        has = await ev(pg2, "!!localStorage.getItem(c3SlotKey())")
        print('saveinfo:', await ev(pg2, "(()=>{ const sv=JSON.parse(localStorage.getItem(c3SlotKey())); return [sv.n, NET.seq-NET.runStart+1, sv.acts.map(a=>a.t+(a.card?':'+a.card:'')+(a.opt?':'+a.opt:'')).join(',')]; })()"))
        rec('Spielstand geschrieben (Kampf mitten im Zug)', has, has)
        await pg2.reload(); await pg2.wait_for_function('typeof HSEL!=="undefined"', timeout=60000); await pg2.wait_for_timeout(2000)
        await ev(pg2, "(()=>{ const n=c3SlotList().find(x=>x.sv); c3SlotUse(n.n); c3ResumeRun(); })()")
        for i in range(300):
            if await ev(pg2, "typeof C3SV!=='undefined' && !C3SV.resuming && !document.getElementById('c3Load') && typeof S!=='undefined' && S.heroes && S.heroes.soulbinder && S.phase==='hero' && S.runActive"): break
            await pg2.wait_for_timeout(100)
        print('alog:', await ev(pg2, "JSON.stringify(alogLoad().slice(-1).map(x=>x.l.slice(-14)))"))
        print('nach Fortsetzen:', await ev(pg2, "[typeof S!=='undefined'&&S.phase, typeof S!=='undefined'&&S.runActive, C3SV.resuming, !!document.getElementById('tiCont')]"))
        await pg2.wait_for_timeout(1500); await ev(pg2, LIB)
        r2 = await ev(pg2, """()=>{ const sf=T.sf(), kn=T.kn(); return JSON.stringify({sf:T.inv(sf).map(c=>[c.key,c.dur,c.durMax,c.sfTemper]), kn:T.inv(kn).map(c=>[c.key,c.dur,c.durMax,c.sfTemper]), q:(kn.sfQ||[]).map(c=>c.key), st:[sf,kn].map(h=>Object.keys(h.status).filter(k=>/^sf/.test(k)).sort().join(',')), hp:[sf.hp,kn.hp], e:sf.energy}); }""")
        rec('Fortsetzen: Zustand mit Durability-Gegenstand und Warteschlange identisch', r2 == r['snap'], '' if r2 == r['snap'] else (r['snap'], r2))
        # danach weiterspielen: Gegenstand ausspielen, Runde beenden, Warteschlange rueckt nach
        r3 = await ev(pg2, """async()=>{ const sf=T.sf(), kn=T.kn(); const it=sf.hand.find(c=>c.durMax); await T.play(sf,it,sf); const d=sf.sfDurW&&sf.sfDurW.dur; kn.hand.length=Math.max(0,kn.hand.length-3); sfFlush(kn); return {d, kq:(kn.sfQ||[]).length, knDur:kn.hand.filter(c=>c.durMax).length}; }""")
        rec('Nach dem Fortsetzen: Gegenstand spielbar (Durability sinkt), Warteschlange rueckt bei freiem Platz in die Hand', r3['d'] == 2 and r3['kq'] == 0 and r3['knDur'] == 1, r3)
        errs += errs2
        json.dump({'results':R, 'errs':errs}, open('/tmp/sfr/sfr_t.json','w'), indent=1)
        print('JS-Fehler:', errs[:5]); n = sum(1 for x in R if not x['ok']); print('GESAMT', len(R), 'Tests,', n, 'Fehler')
        await b.close()
asyncio.run(main())
