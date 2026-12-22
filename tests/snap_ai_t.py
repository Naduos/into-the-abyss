"""Behaelt jeder Gegner seine Kampflogik (e.ai) im Schnappschuss (Koop-Wiedereinstieg, Resync, Laden)? Elites, Bosse, normale Kaempfe aller Biome, Event-Gegner.
Aufruf: GAME=/tmp/x/g.html python3 tests/snap_ai_t.py"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    async def one(g):
      pg=await b.new_page(); await pg.route('**/unpkg.com/**',lambda r:r.abort()); await pg.goto('file://'+g); await pg.wait_for_timeout(1000)
      r=await pg.evaluate("""async()=>{OPT.speed=20;const W=async()=>{await new Promise(r=>setTimeout(r,150));for(let i=0;i<300&&busy();i++)await new Promise(r=>setTimeout(r,20))};
       dispatch({t:'start',seed:5,roles:{knight:'host'},party:['knight'],specs:{knight:'templar'},mode:'solo'});await W();const out={ok:0,bad:{}};
       const test=async(tag)=>{for(let i=0;i<60&&!(S.phase==='hero'&&!busy()&&S.enemies.length);i++)await new Promise(r=>setTimeout(r,100));const sn=c3SnapTake();const miss=c3SnapEnc(S).miss.filter(x=>x.startsWith("fn "));const names=S.enemies.map(e=>[e.name,typeof e.ai]);const js=JSON.stringify(sn);const n=miss.length;
         if(n||!names.length||names.some(x=>x[1]!=="function"))out.bad[tag]=[n,names.map(x=>x.join(':')).join(', '),(Array.isArray(miss)?miss:[...miss]).slice(0,4)];else out.ok++};
       for(const B of Object.keys(BIOMES)){S.biome=B;S.biomeIdx=0;S.room=5;for(const el of BIOMES[B].elites){S.enemies=[];S.eliteBag=[el];await startFight('elite');await W();await test(B+'/elite/'+el)}
         S.enemies=[];S.room=9;await startFight('boss');await W();await test(B+'/boss')}
       for(const B of Object.keys(BIOMES)){S.biome=B;S.room=5;for(let q=0;q<8;q++){S.enemies=[];await startFight('normal');await W();await test(B+'/normal/'+q)}}
       for(const k of ['smith','demon','wolf','bear','serpent','falcon','giant']){S.enemies=[];S.biome='forest';try{await startFight(k);await W();await test('event/'+k)}catch(e){out.bad['event/'+k]=String(e).slice(0,80)}}
       return out}"""); print(json.dumps(r)); print('OK' if r['ok'] and not r['bad'] else 'FAIL')
    await asyncio.gather(*[one(g) for g in [os.environ['GAME']]]); await b.close()
asyncio.run(main())
