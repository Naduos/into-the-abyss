"""27.12.: Forge mit echten Klicks (Swing the hammer, Karte, Upgrade): die Aufwertung laeuft ganz durch, erst danach startet der Kampf gegen den Schmied.
Lagen: normal | tausch (Spielstand waehrend der Kartenwahl neu geladen: neue Heldenobjekte) | ohne (Anzeige startet beim ersten Mal nicht) | ruhig (reduzierte Bewegung)
GAME=/tmp/x/g.html python3 tests/smithklick_t.py lage [tempo] [bildprefix]"""
import asyncio,sys,json
import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import ach_lib as A
REC="""()=>{ window.__z=[]; const t0=performance.now(); let l=''; const f=()=>{ const s=[S.phase,document.querySelector('.anf')?'forge':'-',document.querySelector('body > .evofx')?'fx':'-',document.querySelector('.gxup-card')?'gxup':'-',document.getElementById('upPreview')?'prev':'-',performance.now()<gxEvUntil?'until':'-',S.event&&S.event.smith?'smith':'-',(document.querySelector('#banner.show')||{}).textContent||''].join(' '); if(s!==l){ l=s; __z.push([Math.round(performance.now()-t0),s]); } requestAnimationFrame(f); }; f(); }"""
async def main():
    M=sys.argv[1]; sp=sys.argv[2] if len(sys.argv)>2 else '1'; opt='{}'; out=sys.argv[3] if len(sys.argv)>3 else '/tmp/smithklick_'+M
    p,b,pg,errs=await A.launch();
    if M=='ruhig': await pg.emulate_media(reduced_motion='reduce')
    await pg.goto('file://'+A.GAME); await pg.wait_for_timeout(1500); await pg.add_script_tag(path='/home/claude/dev/tools/sim_bot.js'); await pg.evaluate(A.JS)
    await pg.evaluate("async()=>{ await TT.boot(['knight','mage'],{specs:['templar','elemental'],seed:7}); }"); await pg.wait_for_timeout(1500)
    await pg.evaluate("([s,o])=>{ OPT.speed=+s; OPT.tips=0; document.querySelectorAll('.tipbox,#tip,.tuto').forEach(e=>e.remove()); try{ Object.assign(OPT, JSON.parse(o)); }catch(e){} document.querySelectorAll('#biomeIntro').forEach(e=>e.remove()); hideOverlay(); hideAllScreens&&hideAllScreens(); S.phase='event'; S.event={type:'forge',upgrades:5,tries:0,stage:'roll',mods:[]}; showEvent(); }",[sp,opt]); await pg.wait_for_timeout(2500)
    print('sim?',await pg.evaluate("[!!window.__SIM,typeof PREVIEW!=='undefined'&&!!PREVIEW,gxOff(),FASTFWD,JSON.stringify(OPT).slice(0,300)]"))
    await pg.screenshot(path=out+'_0.png'); await pg.evaluate("()=>{ const c=[...document.querySelectorAll('#roomScreen button,#roomScreen [class*=opt],#roomScreen [class*=card]')].slice(0,12).map(e=>e.className+':'+e.textContent.slice(0,40)); window.__c=c; }"); print(await pg.evaluate('__c'))
    g=pg.get_by_text('Got it',exact=True)
    if await g.count(): await g.first.click(); await pg.wait_for_timeout(400)
    await pg.locator('#roomScreen .ev2-obj').first.click(timeout=5000)
    await pg.wait_for_timeout(3500); await pg.screenshot(path=out+'_1.png'); print('forge offen',await pg.evaluate("!!document.querySelector('.anf')"))
    await pg.locator('.anf .anf-cw.can .card').first.click(timeout=6000); await pg.wait_for_timeout(900); await pg.screenshot(path=out+'_2.png'); print('Knoepfe',await pg.evaluate("[...document.querySelectorAll('#upPreview button')].map(b=>b.id+'|'+b.textContent)"))
    if M=='tausch': await pg.evaluate("()=>{ S.heroes=JSON.parse(JSON.stringify(S.heroes,(k,v)=>k==='el'||k[0]==='_'?undefined:v)); }")
    if M=='ohne': await pg.evaluate("()=>{ const o=gxUpgradeFx; let n=0; gxUpgradeFx=function(){ return n++?o.apply(this,arguments):undefined; }; }")
    await pg.evaluate(REC); bt=pg.locator('#upPreview button').filter(has_text='pgrade'); await bt.first.click()
    for i,t in enumerate((300,900,1500,2500)): await pg.wait_for_timeout(t if i==0 else 700); await pg.screenshot(path=f'{out}_{3+i}.png')
    await pg.wait_for_timeout(9000); z=await pg.evaluate('__z'); print('\n'.join(map(str,z)))
    fx=[(t,z[k+1][0] if k+1<len(z) else t) for k,(t,q) in enumerate(z) if ' fx ' in q]; dauer=sum(b-a for a,b in fx); k0=next((t for t,q in z if q.startswith('hero')),None); smith=await pg.evaluate("S.enemies.some(e=>/smith/.test(e.key||''))")
    ok=dauer>4500 and k0 is not None and k0>=fx[-1][1]-50 and smith and not errs; print('ERGEBNIS','ok' if ok else 'FAIL',M,'Anzeige',dauer,'ms, Kampf nach',k0,'ms, Schmied',smith,errs[:3]); await b.close()
asyncio.run(main())
