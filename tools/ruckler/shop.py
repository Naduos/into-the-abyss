# shop.py <html> [<html2> ...] : Ruckler im Laden auf Windows-Edge. Ich verkaufe Gems, danach verkaufen/kaufen Mitspieler (Aktion eines fremden Helden). RUNDEN=2
import sys,json,os,time; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from edge import *
FS=sys.argv[1:]; PORT=int(os.environ.get('PORT','8815')); RU=int(os.environ.get('RUNDEN','2'))
JS="""(async()=>{ const W=m=>new Promise(r=>setTimeout(r,m)), out={}; try{ await W(2500);
 const roles={knight:'host',mage:'host',singer:'host',eldritch:'host'}; dispatch({t:'start',seed:7,roles,party:Object.keys(roles),specs:{knight:'templar',mage:'elemental',singer:'dissrapper',eldritch:'dreamweaver'},mode:'solo'}); await W(1500); document.querySelectorAll('#biomeIntro').forEach(e=>e.remove()); S.biome='forest'; S.room=3;
 S.phase='post'; S.post=S.post||{}; for(const id of S.party){ const h=S.heroes[id]; h.gold=9999; h.gems=[]; for(let i=0;i<24;i++) h.gems.push(rollGem('gem',h)); S.post[id]={kind:'shop',shop:makeShop(h),picked:true,gemsDone:true,ready:false}; } S.uiHero='knight'; postFlow(); await W(2500);
 out.da=!!document.querySelector('#shopSell .shop-item'); const mess=async(n,f)=>{ const F=[]; let on=true,L=performance.now(); const g=t=>{ F.push(t-L); L=t; if(on) requestAnimationFrame(g); }; requestAnimationFrame(g); const T=[]; for(let i=0;i<10;i++){ const t=performance.now(); f(i); T.push(performance.now()-t); await W(450); } on=false; const s=F.slice(1).sort((a,b)=>b-a); out[n]={max5:s.slice(0,5).map(x=>+x.toFixed(0)), ue20:s.filter(x=>x>20).length, ue30:s.filter(x=>x>30).length, js:+(T.reduce((a,b)=>a+b)/T.length).toFixed(1)}; };
 await mess('leer',()=>{}); await mess('verkauf',()=>{ document.querySelector('#shopSell .gmini').click(); }); out.gems=S.heroes.knight.gems.length;
 S.roles.mage='g1'; S.roles.singer='g2'; S.roles.eldritch='g3'; NET.mode==='x'; await W(500); await mess('mate',i=>{ const id=['mage','singer','eldritch'][i%3]; dispatch0({t:'sellgem',h:id,gem:S.heroes[id].gems[0].id}); }); out.gemsMate=S.heroes.mage.gems.length;
 }catch(e){ out.err=String(e.stack||e); } await fetch('/fertig',{method:'POST',body:JSON.stringify(out)}); })();"""
JS=JS.replace("dispatch0(","enqueue(")
for r in range(RU):
    for f in (FS if r%2==0 else FS[::-1]):
        R,ev,sv=server(f,JS,PORT); pid,d=start(PORT)
        try: ev.wait(35)
        finally: ende(pid,d); sv.shutdown(); sv.server_close()
        print(os.path.basename(f),json.dumps(R),flush=True)
