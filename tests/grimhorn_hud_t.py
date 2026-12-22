"""22.12.: Grimhorn + Brann: Anzeigen und Namensschilder ohne Ueberlappung, mit und ohne Debuffs, 1-4 Helden, zwei Fenstergroessen. GAME=/tmp/x/g.html python3 tests/grimhorn_hud_t.py"""
import asyncio,sys
from playwright.async_api import async_playwright
import os
G=os.environ.get('GAME','/tmp/x/g.html'); T='neu'; D=os.environ.get('OUT','/tmp/grimhorn/'); BAD=[]
import os; os.makedirs(D,exist_ok=True)
JS="""async ([n,deb,hard])=>{OPT.speed=20;const z=t=>new Promise(r=>setTimeout(r,t));localStorage.setItem('x','1');const P=['knight','mage','brawler','ranger'].slice(0,n),SP={knight:'templar',mage:'elemental',brawler:'knockout',ranger:'deadeye'};
 dispatch({t:'start',seed:7,roles:Object.fromEntries(P.map(k=>[k,'host'])),party:P,specs:Object.fromEntries(P.map(k=>[k,SP[k]])),mode:'solo',difficulty:hard?'nightmare':'normal'});await z(1500);
 S.biome=Object.keys(BIOMES).find(b=>(BIOMES[b].elites||[]).includes('grimhorn'));S.biomeIdx=0;S.room=5;S.eliteBag=['grimhorn'];await startFight('elite');for(let i=0;i<150&&(S.phase!=='hero'||busy());i++)await z(50);
 for(const e of alive()){ if(hard){for(const id of Object.keys(NM_AFX_D))nmTake(e,id);nmGive(e,'siphoning');nmGive(e,'rallying');}
  if(deb)for(const [k,v] of [['poison',12],['burn',8],['weak',2],['vulnerable',3],['bleed',6],['ice',3],['mark',1],['brittle',2]].slice(0,deb))e.status[k]=v; if(deb)e.block=14; updateUnit(e);} await z(1500);
 return alive().map(e=>{const R=x=>{const q=e.el.querySelector(x);if(!q)return null;const r=q.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(Math.round)};return [e.key,e.elk,e.el.className,e.el.getAttribute('style'),'hp',R('.hp,.hpbar,.bar'),'sprite',R('.sprite svg'),[...e.el.children].map(c=>c.className+':'+(r=>[r.left,r.top,r.right,r.bottom].map(Math.round))(c.getBoundingClientRect()))]})}"""
CHK="""()=>{const m=S.enemies.find(e=>e.elk==='grimhorn').el,r=S.enemies.find(e=>e.elk==='grimrider').el,B=x=>x.getBoundingClientRect(),k=stageScale(),out=[];
 const parts=u=>[...u.querySelectorAll(':scope>.intent,:scope>.bars,:scope>.citTag,:scope>.uname'),...u.querySelectorAll(':scope>.statuses>*')].filter(x=>B(x).width>2);
 const hit=(a,b)=>{a=B(a);b=B(b);return a.left<b.right-2*k&&b.left<a.right-2*k&&a.top<b.bottom-2*k&&b.top<a.bottom-2*k};
 const O=S.enemies.filter(e=>!e.dead&&e.el!==m&&e.el!==r).map(e=>e.el);for(const [a,b] of [[m,r],...O.flatMap(o=>[[m,o],[r,o]])])for(const x of parts(a))for(const y of parts(b))if(hit(x,y))out.push(x.className+' / '+y.className);
 if(Math.abs(B(m.querySelector('.uname')).bottom-B(r.querySelector('.uname')).bottom)>3*k)out.push('Namen nicht auf einer Hoehe');
 const sp=B(r.querySelector('.sprite')),low=Math.max(...parts(r).filter(x=>!x.matches('.uname')).map(x=>B(x).bottom));if(low>sp.top+36*sp.height/216+3*k)out.push('Anzeige liegt auf Brann');return out}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    async def one(n,deb,hard,vw=1280,vh=720):
      pg=await b.new_page(viewport={'width':vw,'height':vh}); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:200])); await pg.route('**/unpkg.com/**',lambda r:r.abort()); await pg.goto('file://'+G); await pg.wait_for_timeout(1500)
      r=await pg.evaluate(JS,[n,deb,hard]); await pg.wait_for_timeout(700)
      for _ in range(6):
        await pg.evaluate("[...document.querySelectorAll('button')].filter(b=>/^(Got it|Continue)$/.test(b.textContent.trim())&&b.offsetParent).forEach(b=>b.click())"); await pg.wait_for_timeout(350)
      await pg.mouse.move(640,120); await pg.wait_for_timeout(400)
      await pg.screenshot(path=f'{D}{T}_{n}h_{deb}d{"_nm" if hard else ""}{"" if vw==1280 else "_"+str(vw)}.png'); q=await pg.evaluate(CHK); BAD.extend(q+er); print(n,deb,hard,er,q); [print('  ',str(x)[:900]) for x in r] if T=='alt' or '-v' in sys.argv else 0
    await asyncio.gather(*[one(*a) for a in ([(2,0,1),(4,6,1)] if T=='alt' else [(2,0,1),(4,6,1),(1,8,1),(3,3,0),(2,8,1,1920,1080)])]); await b.close(); print('FEHLER',len(BAD)); sys.exit(1 if BAD else 0)
asyncio.run(main())
