import asyncio, json, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        errs=[]
        A = await b.new_page(viewport={'width':1280,'height':720}); A.on('pageerror', lambda e: errs.append('A '+str(e)[:200]))
        await A.route('**/unpkg.com/**', lambda r: r.abort()); await A.goto('file:///home/claude/src/game.html'); await A.wait_for_timeout(1200)
        await A.evaluate("{ const _r=rng; rng=function(){ const v=_r.apply(this,arguments); if(window.__ss2 && window.__ss2.length===26){ (window.__rl=window.__rl||[]).push((new Error().stack||'').split('\\n').slice(2,5).map(x=>x.trim().split(' (')[0]).join(' < ')); } return v; }; } { const _ex=execute; execute=async function(a){ const r=await _ex.apply(this,arguments); try{ (window.__ss2=window.__ss2||[]).push([JSON.stringify(a).slice(0,160), 'uid'+uid+'|'+stateStr()+'|'+heroList().map(h=>[...h.hand,...h.draw,...h.discard,...(h.vanished||[])].map(c=>c.id+c.key).sort().join(',')).join(';')+'|'+S.enemies.map(e=>e.id).join(',')]); }catch(e){} return r; }; } window.__dbgState=1; OPT.speed=3; heroList;  window.myRole=window.myRole||(()=>'host'); dispatch({t:'start', seed:SEED, roles:{mage:'host',knight:'host',brawler:'host',ranger:'host'}, party:['mage','knight','brawler','ranger'], specs:{mage:'elemental',knight:'templar',brawler:'knockout',ranger:'deadeye'}, mode:'solo'})".replace('SEED', sys.argv[1] if len(sys.argv)>1 else '5'))
        await A.wait_for_timeout(500)
        STEP = """(()=>{ const ph=S.phase; if(busy()) return 'busy'; const me=S.party.filter(mine); if(!me.length) return 'none';
          if(ph==='spec'){ me.filter(id=>!S.heroes[id].spec).forEach(id=>dispatch({t:'spec', h:id, spec:({mage:'druid',knight:'barbarian',brawler:'drunkmaster',ranger:'stormweaver'})[id]})); return ph; }
          if(ph==='formation'){ const o=S.formation.slice(), bench=S.party.filter(id=>!o.includes(id)); if(bench.length){ o[o.indexOf(null)]=bench[0]; dispatch({t:'formation', h:me[0], order:o}); } else if(!(S.formReady||{})[myRole()]) dispatch({t:'fready', h:me[0]}); return ph; }
          if(ph==='biome'){ if(!(S.biomeOk||{})[myRole()]) dispatch({t:'biomego', h:me[0]}); return ph; }
          if(ph==='map'){ if(myRole()==='host') dispatch({t:'room', type:S.mapOpts[(S.room||0)%S.mapOpts.length], h:me[0]}); return ph; }
          if(ph==='event'){ dispatch({t:'ev', op:'leave', h:me[0]}); return ph; }
          if(ph==='post'){ for(const id of me){ const p=S.post[id]; if(!p||p.ready) continue; if(p.kind==='reward'&&!p.picked){ dispatch({t:'pick', h:id, key:(p.cards||[])[0]||null}); return ph; } if(p.kind==='camp'&&!p.campDone&&!p.restDone){ dispatch({t:'rest', h:id}); return ph; } if(p.kind==='camp'&&!p.campDone){ dispatch({t:'campdone', h:id}); return ph; } dispatch({t:'ready', h:id}); return ph; } return ph; }
          if(ph==='hero'){ const h=heroList().find(x=>mine(x.id)&&!x.dead&&!x.turnDone); if(!h) return ph; const e=alive()[0];
            const c=h.hand.find(c=>{const s=stats(c); return s.cost<=h.energy && !CARDS[c.key].unplayable && !(s.dmg && !e);});
            if(c) dispatch({t:'play', h:h.id, card:c.id, target:stats(c).dmg?e.id:h.id}); else dispatch({t:'end', h:h.id}); return ph; }
          return ph; })()"""

        boosted=False
        for i in range(int(sys.argv[2]) if len(sys.argv)>2 else 900):
            ph = await A.evaluate(STEP)
            if False and await A.evaluate("!!(S.heroes.mage && S.heroes.mage.spec==='druid' && S.phase==='hero')"):
                await A.evaluate("(()=>{ const h=S.heroes.mage; for(const k of ['eternalcycle','eternalcycle','avatarwild']) if(CARDS[k]) h.deck.push(newCard(k)); })()"); boosted=True
            if await A.evaluate("S.phase==='lost'||S.phase==='defeat'||S.phase==='gameover'"): break
            await A.wait_for_timeout(40)
        info = await A.evaluate("({phase:S.phase, room:S.room, seq:NET.seq})"); print('A', info)
        log = await A.evaluate("JSON.stringify(NET.log)"); ssA = await A.evaluate("JSON.stringify(window.__ss2||[])")
        B = await b.new_page(viewport={'width':1280,'height':720}); B.on('pageerror', lambda e: errs.append('B '+str(e)[:200]))
        await B.route('**/unpkg.com/**', lambda r: r.abort()); await B.goto('file:///home/claude/src/game.html'); await B.wait_for_timeout(1200)
        await B.evaluate("""(L)=>{ { const _r=rng; rng=function(){ const v=_r.apply(this,arguments); if(window.__ss2 && window.__ss2.length===26){ (window.__rl=window.__rl||[]).push((new Error().stack||'').split('\\n').slice(2,5).map(x=>x.trim().split(' (')[0]).join(' < ')); } return v; }; } { const _ex=execute; execute=async function(a){ const r=await _ex.apply(this,arguments); try{ (window.__ss2=window.__ss2||[]).push([JSON.stringify(a).slice(0,160), 'uid'+uid+'|'+stateStr()+'|'+heroList().map(h=>[...h.hand,...h.draw,...h.discard,...(h.vanished||[])].map(c=>c.id+c.key).sort().join(',')).join(';')+'|'+S.enemies.map(e=>e.id).join(',')]); }catch(e){} return r; }; } window.__dbgState=1; const log=JSON.parse(L); const ks=Object.keys(log).map(Number).filter(x=>x>0).sort((a,b)=>a-b); NET.sync={from:ks[0], total:ks.length, got:log}; NET.expect=ks[0]; NET.lateJoin=true; NET.pend={}; S.party=S.party||[]; S.heroes=S.heroes||{}; S.enemies=S.enemies||[]; replaySync(); }""", log)
        await B.wait_for_timeout(1500); print('B dbg', await B.evaluate("({q:Q.length, run:qRunning, exp:NET.expect, late:NET.lateJoin, ff:FASTFWD, keys:Object.keys(NET.buf||{}).length, ph:S.phase, ss:(window.__ss2||[]).length})"))
        for k in range(600):
            await B.wait_for_timeout(500)
            if await B.evaluate("!NET.lateJoin && !qRunning && !Q.length"): break
        ssB = await B.evaluate("JSON.stringify(window.__ss2||[])")
        a=json.loads(ssA); bb=json.loads(ssB); L=json.loads(log)
        print('B', await B.evaluate("({phase:S.phase, room:S.room})"), len(a), len(bb))
        for q in range(min(len(a),len(bb))):
            if a[q][1]!=bb[q][1]:
                print('ERSTE ABWEICHUNG bei Aktion', q, a[q][0]); print(' A', a[q][1][:500]); print(' B', bb[q][1][:500]); print(' vorher', a[q-1][0] if q else ''); break
        else: print('keine Abweichung in', min(len(a),len(bb)), 'Aktionen')
        ra=await A.evaluate('window.__rl||[]'); rb=await B.evaluate('window.__rl||[]'); print('rng A', len(ra), 'B', len(rb))
        for i in range(max(len(ra),len(rb))):
            x=ra[i] if i<len(ra) else '-'; y=rb[i] if i<len(rb) else '-'
            if x!=y: print(i,'A:',x); print(i,'B:',y); break
        print(await A.evaluate("(()=>{ const L=NET.log; return Object.values(L).filter(a=>a.t==='play'&&a.card===49).length; })()"))
        q="(()=>{ for(const h of heroList()) for(const c of [...h.deck,...h.hand,...h.discard,...(h.draw||[]),...(h.vanished||[])]) if(c.id===49){ const s=stats(c); return c.key+' '+JSON.stringify({dmg:s.dmg,hits:s.hits,random:s.random,aoe:s.aoe,rep:s.repeats,cost:s.cost,carry:s.carry,ax:s.ax,kx:s.kx}).slice(0,400); } return 'nf'; })()"
        print('A', await A.evaluate(q)); print('B', await B.evaluate(q))
        print(errs[:5]); await b.close()
asyncio.run(main())
