"""26.12.: Laden zeichnet nur Geaendertes neu. Vergleicht nach jeder Aktion (verkaufen, kaufen, neu wuerfeln, Mitspieler kauft/verkauft, Reiter wechseln) den Bildschirm mit einem komplett neu aufgebauten und prueft Bestand der Karten.
Aufruf: GAME=/tmp/x/g.html OUT=ordner/ python3 tests/shop_sparsam_t.py"""
import asyncio, os, sys
from playwright.async_api import async_playwright
GAME=os.environ.get('GAME','/tmp/x/g.html'); OUT=os.environ.get('OUT'); D=os.path.dirname(os.path.abspath(__file__))
src=open(D+'/../tools/ruckler/shop.py').read().split('JS="""',1)[1]; VOR=src.split(" out.da=",1)[0].replace("(async()=>{","async()=>{",1).rstrip()+"}catch(e){return String(e.stack)} return 'ok'}"
JS="""async()=>{ const W=m=>new Promise(r=>setTimeout(r,m)), out=[]; const ui=()=>roomScreen.querySelector('.shx-ui');
 const text=()=>{ const c=ui().cloneNode(true); c.querySelectorAll('.hs-bar,[class*=hsbar],.hsb').forEach(e=>e.remove()); return [...c.querySelectorAll('.shx-kick,h1,h3,.shs-tab,.shop-item,.shs-why,.shs-bag,button')].filter(e=>!/(up|down) b-no/.test(e.className)).map(e=>e.className.replace(/\\s*(fadein|just|hs-\\S+|jp\\S*)/g,'')+'~'+e.textContent.replace(/\\s+/g,' ').trim()+'~'+(e.disabled?'x':'')+(e.onclick?'k':'')+e.querySelectorAll('.shs-lk,.mfx-lay').length).join('\\n'); };
 const pr=async(n)=>{ await W(350); const a=text(), karten=[...document.querySelectorAll('#shopCards .shop-item')]; const u=ui(); u._sk=null; const b=BAS(); await W(250); const c=text(); let d=''; if(a!==c){ const A=a.split('\\n'),C=c.split('\\n'); d=A.map((x,i)=>x===C[i]?'':x+'  <>  '+C[i]).filter(Boolean).slice(0,3).join(' || ')+' '+A.length+'/'+C.length; } out.push([n,a===c,d]); };
 const BAS=()=>{ enqueue({t:'nix'}); };
 const kart=()=>[...document.querySelectorAll('#shopCards .card')];
 await pr('start'); let k=kart(); document.querySelector('#shopSell .gmini').click(); await W(400); out.push(['Karten bleiben stehen',kart().length>0&&kart().every((e,i)=>e===k[i]),'']); await pr('verkauft');
 k=kart(); k[0].onclick(); await W(500); out.push(['gekauft: nur eine Karte neu',kart().filter((e,i)=>e!==k[i]).length<=1&&S.post.knight.shop.cards[0].sold,'']); await pr('gekauft'); const g0=S.heroes.knight.gems.length; document.querySelector('#shopGems .gemtile').onclick(); await pr('Gem gekauft'); out.push(['Gem im Beutel',S.heroes.knight.gems.length===g0+1,'']);
 S.heroes.knight.gold=5; enqueue({t:'nix'}); await pr('arm'); out.push(['zu teuer markiert',document.querySelectorAll('#shopCards .poor').length>0,'']); S.heroes.knight.gold=9999; enqueue({t:'nix'}); await pr('wieder reich');
 dispatch({t:'shopreroll',h:'knight'}); await pr('neu gewuerfelt'); document.querySelectorAll('.shs-tab')[1].click(); await pr('Reiter Magier'); document.querySelector('#shopSell .gmini').click(); await pr('Magier verkauft'); out.push(['richtiger Held',S.heroes.mage.gems.length===23,'']); document.querySelectorAll('.shs-tab')[0].click(); await pr('zurueck');
 S.roles.singer='g2'; enqueue({t:'nix'}); await pr('Mitspieler'); const id='singer'; k=kart(); enqueue({t:'sellgem',h:id,gem:S.heroes[id].gems[0].id}); await W(400); out.push(['Mitspieler verkauft: Karten bleiben',kart().every((e,i)=>e===k[i]),'']); out.push(['Gold im Reiter',[...document.querySelectorAll('.shs-tab em')].some(e=>e.textContent==String(S.heroes[id].gold)),'']); await pr('Mitspieler verkauft');
 document.querySelectorAll('.shs-tab')[S.party.filter(x=>S.post[x]).indexOf(id)].click(); await pr('Laden vom Mitspieler'); enqueue({t:'buy',h:id,kind:'card',idx:1}); await pr('Mitspieler kauft, ich sehe zu'); out.push(['nur ansehen',!kart().some(e=>e.onclick),'']); return out; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND']); pg=await b.new_page(viewport={'width':1280,'height':720}); er=[]; pg.on('pageerror',lambda e: er.append(str(e)[:200]))
        await pg.add_init_script("try{localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))}catch(e){}")
        await pg.goto('file://'+GAME); await pg.wait_for_timeout(800); print(await pg.evaluate(VOR)); R=await pg.evaluate(JS); F=0
        for n,ok,x in R: print('ok  ' if ok else 'FAIL',n,x[:500]); F+=not ok
        if OUT: await pg.screenshot(path=OUT+'laden.png')
        print('ERGEBNIS','alles ok' if not F and not er else f'{F} Fehler {er[:3]}'); await b.close(); sys.exit(1 if F or er else 0)
asyncio.run(main())
