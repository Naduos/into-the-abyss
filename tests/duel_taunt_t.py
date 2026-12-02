# Duel geht vor Taunt: 4 Helden (Brawler Pos 1 = Taunter, Knight/Gladiator Pos 3), 3 Gegner. Private Kopie /tmp/priv/game.html
import asyncio, sys
sys.path.insert(0,'/tmp'); import r40
from playwright.async_api import async_playwright
GAME = [a for a in sys.argv[1:] if a!='shot'][0] if len([a for a in sys.argv[1:] if a!='shot']) else '/tmp/priv/game.html'
JS = r"""async (mode)=>{ const out=[], ok=[]; const chk=(n,c)=>{ ok.push((c?'OK  ':'FAIL ')+n); };
 S.formation=['brawler','assassin','knight','mage'].filter(k=>S.heroes[k]); const kn=S.heroes.knight; kn.spec='gladiator'; kn.name='Gladiator'; br=S.heroes.brawler;
 const play=async (u,key,tgt)=>{ const c=newCard(key); u.deck.push(c); u.hand.push(c); u.energy=10; dispatch({t:'play',h:u.id,card:c.id,target:tgt}); for(let i=0;i<100&&busy();i++) await sleep(40); };
 for(let k=0;k<12 && alive().filter(e=>!e.support).length<3;k++){ S.room=12; await startFight('normal'); for(let i=0;i<150&&(S.phase!=='hero'||busy());i++) await sleep(40); }
 const [A,B,C]=alive().slice(0,3);
 for(const e of [A,B,C]){ e.maxHp=e.hp=120; e.status={}; e.block=0; delete e.c3duel; e.intent={dmg:10,atk:'normal',name:'Hit'}; }
 for(const u of heroList()){ u.status={}; u.block=0; u.hp=u.maxHp=80; u.energy=10; }
 out.push('Knight spec='+kn.spec+' name='+kn.name); out.push('Formation: '+formationLiving().map(u=>u.id).join(' > ')+' | Gegner '+[A,B,C].map(e=>e.id).join(','));
 const tg=e=>atkTargets(e,e.intent).map(([u,f])=>u.id+'x'+f).join(',');
 const T=()=>{ for(const e of [A,B,C]) updateUnit(e); };
 await play(br,'dropguard',null); T();
 out.push('Taunt aktiv: '+br.status.taunt+' Pos1='+formationLiving()[0].id);
 chk('Taunt: alle greifen Taunter an', [A,B,C].every(e=>tg(e)==='brawler x1'.replace(' ','')||tg(e)==='brawlerx1'));
 await play(kn,'c3_gauntlet',B.id); T();
 chk('Duel B: A -> Taunter', tg(A)==='brawlerx1'); chk('Duel B: C -> Taunter', tg(C)==='brawlerx1'); chk('Duel B: B -> Gladiator', tg(B)==='knightx1');
 chk('Status: A/C Taunted, B nicht', !!A.status.taunted && !!C.status.taunted && !B.status.taunted);
 out.push('A/C taunted='+A.status.taunted+'/'+C.status.taunted+' B taunted='+B.status.taunted+' B duel='+B.status.c3duel);
 for(const t of ['front','back','splash','pierce','aoe']){ B.intent={dmg:10,atk:t,name:'x'}; out.push('  B '+t+' -> '+tg(B)); }
 B.intent={dmg:10,atk:'aoe',name:'x'}; chk('Duel B AoE trifft alle', atkTargets(B,B.intent).length===formationLiving().length);
 B.intent={dmg:10,atk:'normal',name:'Hit'};
 // Intent-Text
 const tip=(e)=>{ try{ return JSON.stringify(intentInfo ? 0 : 0); }catch(x){ return ''; } };
 // echter Angriff
 for(const u of heroList()){ u.block=0; } const dm=attackValue(A,10); out.push('attackValue(10)='+dm);
 const hp0=Object.fromEntries(heroList().map(u=>[u.id,u.hp]));
 for(const e of [A,B,C]){ e.intentDone=false; await enemyAct(e); }
 out.push('HP-Verlust nach Angriffen: '+heroList().map(u=>u.id+' '+(hp0[u.id]-u.hp)).join(', '));
 chk('echt: Taunter -20, Gladiator -10', hp0.brawler-br.hp>=2*dm-4 && hp0.brawler-br.hp<=2*dm && hp0.knight-kn.hp>=dm-2 && hp0.knight-kn.hp<=dm);
 // Nicht-Angriff (Block) mit Taunt: Zusatzschlag
 for(const u of heroList()){ u.hp=80; } B.intent={block:5,name:'Guard'}; A.intent={block:5,name:'Guard'};
 const hp1=Object.fromEntries(heroList().map(u=>[u.id,u.hp]));
 await enemyAct(B); await enemyAct(A);
 out.push('Nicht-Angreifer: Taunter -'+(hp1.brawler-br.hp)+', Gladiator -'+(hp1.knight-kn.hp));
 chk('Zusatzschlag: B -> Gladiator, A -> Taunter', (hp1.knight-kn.hp)>0 && (hp1.brawler-br.hp)>0);
 // Duel endet -> B wieder getauntet
 B.intent={dmg:10,atk:'normal',name:'Hit'}; delete B.c3duel; updateUnit(B); T();
 chk('Duel endet: B -> Taunter, Taunted-Status', tg(B)==='brawlerx1' && !!B.status.taunted);
 // Duel neu, Taunt endet -> Duel bleibt
 await play(kn,'c3_gauntlet',B.id); delete br.status.taunt; updateUnit(br); T();
 chk('Taunt endet: Duel bleibt (B -> Gladiator)', tg(B)==='knightx1' && !!B.c3duel);
 A.intent={dmg:10,atk:'normal',tgt:'mage',name:'Hit'}; chk('Taunt endet: A frei (-> mage)', tg(A)==='magex1'); A.intent={dmg:10,atk:'normal',name:'Hit'};
 // Gladiator tauntet selbst auf Pos 1 + Duel
 S.formation=['knight','mage','brawler','assassin'].filter(k=>S.heroes[k]); 
 out.push('Formation neu: '+formationLiving().map(u=>u.id).join(' > '));
 for(const e of [A,B,C]){ delete e.c3duel; } T();
 await play(kn,'gchallcrowd',null); await play(kn,'c3_gauntlet',B.id); T();
 chk('Gladiator Pos1 tauntet + Duel: alle -> Gladiator', [A,B,C].every(e=>tg(e)==='knightx1'));
 // Intent-HTML fuer Duellgegner (Tooltip)
 S.formation=['brawler','assassin','knight','mage']; for(const e of [A,B,C]){ delete e.c3duel; e.intent={dmg:10,atk:'normal',name:'Hit'}; } await play(br,'dropguard',null); await play(kn,'c3_gauntlet',B.id); T(); for(const e of [A,B,C]) e.intent=Object.assign({},e.intent); 
 const ih=e=>(intentHTML(e).tipHtml||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
 out.push('Intent A: '+ih(A)); out.push('Intent B: '+ih(B));
 chk('Intent-Tooltip B: Duel auf Knight', /Duel: .*on.*(Thornwarden|Gladiator|Knight)/i.test(intentHTML(B).tipHtml)); chk('Intent-Tooltip A: Taunted', /Taunted: .*(Knockout|Brawler)/i.test(intentHTML(A).tipHtml));
 if(mode==='shot'){ for(const e of [A,C]) e.intent.tgt=undefined; }
 return {out:out.join('\n'), ok:ok.join('\n'), hash:stateHash()}; }"""
async def run(p, seed, shot=False):
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await b.new_page(viewport={'width':1280,'height':720}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)[:200]))
    await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto('file://'+GAME); await pg.wait_for_timeout(1200)
    await pg.evaluate("OPT.speed=3; dispatch({t:'start', seed:%d, roles:{knight:'host',mage:'host',brawler:'host',rogue:'host'}, party:['brawler','mage','knight','assassin'], specs:{knight:'gladiator',brawler:'knockout'}, formation:['brawler','mage','knight','assassin'], mode:'solo'})"%seed)
    for k in range(200):
        if await pg.evaluate("S.phase==='hero' && !busy()"): break
        await pg.evaluate(r40.STEP); await pg.wait_for_timeout(60)
    await pg.evaluate("dispatch({t:'spec', h:'knight', spec:'gladiator'}); dispatch({t:'spec', h:'brawler', spec:'knockout'})"); await pg.wait_for_timeout(300)
    return b, pg, errs
async def main():
  async with async_playwright() as p:
    b,pg,errs=await run(p,21)
    r=await pg.evaluate(JS,'x'); print(r['out']); print(r['ok']); print('errs',errs[:4])
    await b.close()
    b2,pg2,e2=await run(p,21); r2=await pg2.evaluate(JS,'x'); print('hash gleich (2 Laeufe):', r['hash']==r2['hash'], r['hash']); await b2.close()
async def shot():
  async with async_playwright() as p:
    b,pg,errs=await run(p,21)
    r=await pg.evaluate(JS,'shot')
    await pg.evaluate("(()=>{ const B=alive()[1]; for(const u of alive()) updateUnit(u); for(const u of heroList()) updateUnit(u); })()")
    await pg.wait_for_timeout(500)
    # Hover ueber Intent von Gegner B (Duel) fuer Zielpfeil + Tooltip
    ids=await pg.evaluate("alive().map(e=>e.id)")
    ie=pg.locator('.unit.enemy .intent, .enemy .intent')
    n=await ie.count(); print('intents',n)
    await pg.evaluate("(()=>{ const B=alive()[1]; showAtkArrows(B); })()")
    await pg.screenshot(path='/tmp/duel_taunt.png'); print('shot ok', errs[:3]); await b.close()
asyncio.run(shot() if 'shot' in sys.argv else main())
