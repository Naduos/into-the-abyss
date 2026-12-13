# Master of the House (phantomduel) Riposte: Ziel im Tooltip vs. echte Ausfuehrung. Aufruf: python3 t.py GAME [shot PNG]
import asyncio, sys
sys.path.insert(0, '/tmp'); import r40
from playwright.async_api import async_playwright
GAME = sys.argv[1]; SHOT = sys.argv[3] if len(sys.argv) > 3 and sys.argv[2] == 'shot' else None
JS = r"""async (mode)=>{ const out=[], ok=[]; const chk=(n,c)=>ok.push((c?'OK   ':'FAIL ')+n);
 const wait=async()=>{ for(let i=0;i<200&&(S.phase!=='hero'||busy());i++) await sleep(40); };
 await ev2Fight({ev:'attic', list:[{be:'phantomduel', hpMul:1.3}, {mn:'imp'}, {mn:'imp'}], special:{name:'The Master of the House', desc:'x'}, elite:true}); await wait();
 const P=S.enemies.find(e=>e.elk==='phantomduel'); const kn=S.heroes.knight, pd=S.heroes.assassin, br=S.heroes.brawler, mg=S.heroes.mage;
 out.push('specs '+heroList().map(h=>h.id+'='+h.spec+'/'+heroLabel(h.id)).join(', '));
 const reset=()=>{ S.formation=['brawler','assassin','knight','mage']; for(const u of heroList()){ u.dead=false; u.status={}; u.block=0; u.hp=u.maxHp=80; u.energy=10; } for(const e of S.enemies){ if(e!==P){ e.dead=true; } }
   P.dead=false; P.hp=P.maxHp=400; P.block=0; delete P.status.intangible; delete P.c3duel; c3DuelSync(P); (P.elv||(P.elv={})).dmgBy={}; P.intent={block:12, atk:'back', dmg:7, name:'Riposte'}; P.intentDone=false; updateUnit(P); for(const u of heroList()) updateUnit(u); };
 const play=async (u,key,tgt)=>{ const c=newCard(key); u.deck.push(c); u.hand.push(c); u.energy=10; dispatch({t:'play',h:u.id,card:c.id,target:tgt}); for(let i=0;i<100&&busy();i++) await sleep(40); };
 const hit=(u,n)=>{ const pa=S.actor; S.actor=u; try{ dealDamage(P,n); } finally{ S.actor=pa; } };
 const tg=()=>atkTargets(P,P.intent).map(([u,f])=>u.id).join(',');
 const tip=()=>(intentHTML(P).tipHtml||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
 const exec=async()=>{ const hp0=Object.fromEntries(heroList().map(u=>[u.id,u.hp])); P.intentDone=false; await enemyAct(P); await sleep(300); return heroList().filter(u=>u.hp<hp0[u.id]).map(u=>u.id).join(','); };
 const kill=async u=>{ u.hp=0; dealDamage(u,1); checkHeroDeaths(); await sleep(400); };
 // A: Gladiator duelliert, macht meisten Schaden, stirbt; Plaguedoctor zweitbester
 reset(); await play(kn,'c3_gauntlet',P.id); hit(kn,30); hit(pd,10); await kill(kn);
 out.push('A Formation '+formationLiving().map(u=>u.id).join('>')+' dmgBy '+JSON.stringify((P.elv||(P.elv={})).dmgBy)+' duelTaunter '+(c3DuelTaunter(P)&&c3DuelTaunter(P).id));
 out.push('A Tooltip: '+tip()); const tA=tg(); out.push('A Ziel '+tA);
 if(mode==='shotA') return {out:out.join('\n'), ok:''};
 const eA=await exec(); out.push('A getroffen '+eA); chk('A Tooltip = Ausfuehrung', tA===eA); chk('A toter Duel-Held lenkt nicht um', tA!=='knight');
 chk('A Challenge: Plaguedoctor (bester lebender Angreifer)', tA==='assassin');
 // B: Gladiator lebt + Duel, Plaguedoctor bester Angreifer -> Duel geht vor
 reset(); await play(kn,'c3_gauntlet',P.id); hit(pd,30); hit(kn,5); const tB=tg(); out.push('B Ziel '+tB+' | '+tip()); const eB=await exec(); out.push('B getroffen '+eB);
 chk('B Duel geht vor Challenge (knight)', tB==='knight'); chk('B Tooltip = Ausfuehrung', tB===eB);
 // C: Taunt vorne (Brawler) + Plaguedoctor bester Angreifer -> Taunt
 reset(); br.status.taunt=1; hit(pd,30); const tC=tg(); const eC=await exec(); out.push('C Ziel '+tC+' getroffen '+eC);
 chk('C Taunt -> brawler', tC==='brawler'); chk('C Tooltip = Ausfuehrung', tC===eC);
 // D: niemand hat Schaden gemacht -> hinterster
 reset(); const tD=tg(); const eD=await exec(); out.push('D Ziel '+tD+' getroffen '+eD+' | '+tip());
 chk('D ohne Challenge -> hinterster (mage)', tD==='mage'); chk('D Tooltip = Ausfuehrung', tD===eD);
 // E: Gladiator tot, niemand sonst Schaden -> hinterster
 reset(); await play(kn,'c3_gauntlet',P.id); hit(kn,30); await kill(kn); const tE=tg(); const eE=await exec(); out.push('E Ziel '+tE+' getroffen '+eE);
 chk('E Duel-Held tot, keine anderen Treffer -> hinterster (mage)', tE==='mage'); chk('E Tooltip = Ausfuehrung', tE===eE);
 return {out:out.join('\n'), ok:ok.join('\n'), hash:stateHash()}; }"""
async def boot(p, seed=21):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width':1280,'height':720}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto('file://'+GAME); await pg.wait_for_timeout(1200)
    await pg.evaluate("OPT.speed=3; dispatch({t:'start', seed:%d, roles:{knight:'host',mage:'host',brawler:'host',assassin:'host'}, party:['brawler','assassin','knight','mage'], specs:{knight:'gladiator',brawler:'knockout',assassin:'deathbringer'}, formation:['brawler','assassin','knight','mage'], mode:'solo'})" % seed)
    for k in range(200):
        if await pg.evaluate("S.phase==='hero' && !busy()"): break
        await pg.evaluate(r40.STEP); await pg.wait_for_timeout(60)
    await pg.evaluate("dispatch({t:'spec', h:'knight', spec:'gladiator'}); dispatch({t:'spec', h:'brawler', spec:'knockout'}); dispatch({t:'spec', h:'assassin', spec:'deathbringer'})"); await pg.wait_for_timeout(300)
    return b, pg, errs
async def main():
    async with async_playwright() as p:
        if SHOT:
            b, pg, errs = await boot(p); r = await pg.evaluate(JS, 'shotA'); print(r['out'])
            await pg.wait_for_timeout(600)
            await pg.evaluate("(()=>{ const P=S.enemies.find(e=>e.elk==='phantomduel'); updateUnit(P); for(const u of heroList()) updateUnit(u); })()")
            await pg.wait_for_timeout(400)
            loc = pg.locator('.unit.enemy:not(.dead) .intent').first
            await loc.hover(force=True, timeout=5000); await pg.wait_for_timeout(700)
            await pg.screenshot(path=SHOT); print('shot', SHOT, errs[:3]); await b.close(); return
        hs = []
        for run in range(2):
            b, pg, errs = await boot(p); r = await pg.evaluate(JS, 'x')
            if run == 0: print(r['out']); print(r['ok'])
            hs.append(r['hash']); print('errs', errs[:4]); await b.close()
        print('stateHash gleich (2 Laeufe):', hs[0] == hs[1])
asyncio.run(main())
