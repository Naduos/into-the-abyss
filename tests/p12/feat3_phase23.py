"""Paket 12: Uebergang Phase 2 -> 3 (Lock 50 %): Echoes sterben, Kristalle; Video-Frames. usage: feat3.py [hard] [novid]"""
import sys, os, subprocess, shutil, asyncio; sys.path.insert(0,'/home/claude/dev/tests/omt')
src=open('/home/claude/dev/tests/omt/t_resume2.py').read()
exec(src[:src.index('async def main')])
HARD='hard' in sys.argv; VID='novid' not in sys.argv; TAG='p12_p23'+('h' if HARD else '')
HK = HK.replace("h.deck.forEach(c=>{ c.bonusDmg=22; }); h.maxHp=500;","h.deck.forEach((c,i)=>{ c.bonusDmg=0; if(i%3===0 && !(c.gems&&c.gems.length)){ const T=Object.keys(GEM_TYPES); c.gems=[{id:800000+i*7+h.deck.length, type:T[i%T.length], tier:1+(i%3), fleeting:false}]; } }); h.maxHp=110;").replace("h.hp=500","h.hp=110")
FR='/tmp/p12/frames'; shutil.rmtree(FR, ignore_errors=True); os.makedirs(FR)
async def main():
  async with async_playwright() as p:
    br = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); errs=[]
    ctx, pg = await newpage(br, errs); ev = lambda js: pg.evaluate(js)
    await ev("OPT.speed=1; c3SlotUse(1)"); await ev(HK)
    r = await arrive2(pg, 'p4', HARD); chk('Ablauf bis Kampf', r['boss'], r); await clr(pg)
    await play(pg,'knight','pholystrike','boss',{'bonusDmg':800}); await play(pg,'mage','pholystrike','boss',{'bonusDmg':200}); await settle(pg,1500)
    for i in range(60):
        if await ev("S.phase==='hero' && !busy() && S.enemies.some(e=>/^b_echo/.test(e.key))"): break
        await pg.wait_for_timeout(300)
    await clr(pg); await pg.wait_for_timeout(1000)
    n0 = await ev("OMECHO.echoes().filter(e=>!e.dead).length"); print('Echoes vor Lock', n0, await ev(INFO))
    # eine Runde Echoes spielen lassen
    ph = await end_round(pg, 1500); await clr(pg); print('Runde Echoes ->', ph)
    cap = await ev("Math.floor(S.enemies.find(x=>x.key==='b_ommathra').maxHp*.5)")
    hp = await ev("S.enemies.find(x=>x.key==='b_ommathra').hp")
    stop = asyncio.Event(); cnt=[0]
    async def grab():
        while not stop.is_set():
            try: await pg.screenshot(path='%s/f%04d.png' % (FR, cnt[0]), type='png'); cnt[0]+=1
            except Exception: pass
            await asyncio.sleep(0.12)
    if VID: gt = asyncio.ensure_future(grab())
    # Lock 50 %: grosser Treffer
    await ev("S.enemies.find(x=>x.key==='b_ommathra').block=0")
    await play(pg,'knight','pholystrike','boss',{'bonusDmg': int((hp-cap)*10+400)})
    for i in range(60):
        await pg.wait_for_timeout(250)
        if await ev("S.enemies.find(x=>x.key==='b_ommathra').phase")==3 and not await ev("busy()"): break
    await pg.wait_for_timeout(2500)
    if VID: stop.set(); await gt
    R = await ev("""({ph:S.enemies.find(x=>x.key==='b_ommathra').phase, echoes:S.enemies.filter(x=>/^b_echo/.test(x.key)&&!x.dead).length, echoAll:S.enemies.filter(x=>/^b_echo/.test(x.key)).length,
       eunits:document.querySelectorAll('.om-echo-unit').length, ehov:document.querySelectorAll('#omEHover').length, eip:document.querySelectorAll('.omE-ip').length,
       cry:S.enemies.filter(x=>x.key==='b_omshard'&&!x.dead).length, cryHeroes:S.enemies.filter(x=>x.key==='b_omshard'&&!x.dead).map(x=>x.omHero), heroes:heroList().map(h=>h.id+':'+h.hp), omHp:S.enemies.find(x=>x.key==='b_ommathra').hp, sphase:S.phase})""")
    print(R)
    await pg.wait_for_timeout(6000); R2 = await ev("({echoes:S.enemies.filter(x=>/^b_echo/.test(x.key)&&!x.dead).length, eunits:document.querySelectorAll('.om-echo-unit').length, eip:document.querySelectorAll('.omE-ip').length, cry:S.enemies.filter(x=>x.key==='b_omshard'&&!x.dead).length, busy:busy(), units:document.querySelectorAll('.unit').length})"); print('R2 (+6s)', R2)
    await pg.screenshot(path='/tmp/%s_end6.png' % TAG)
    chk('Lock 50: Phase 3', R['ph']==3 and R['sphase'] in ('hero','fight'), R)
    chk('Echoes tot, keine Echo-Einheiten/Boxen/Hover im DOM', R['echoes']==0 and R['eunits']==0 and R['ehov']==0 and R['eip']==0, R)
    chk('Kristalle: einer je lebendem Held (4)', R['cry']==4 and sorted(R['cryHeroes'])==sorted(['knight','assassin','ranger','mage']), R)
    await pg.screenshot(path='/tmp/%s_end.png' % TAG)
    chk('Keine JS-Fehler', not errs, errs[:3])
    if VID:
        out='/tmp/p12_phase23.mp4' if not HARD else '/tmp/p12_phase23_hard.mp4'
        rc=subprocess.run(['ffmpeg','-y','-framerate','8','-i',FR+'/f%04d.png','-c:v','libx264','-preset','veryfast','-pix_fmt','yuv420p','-vf','scale=trunc(iw/2)*2:trunc(ih/2)*2',out],capture_output=True,text=True)
        print('video', out, cnt[0], 'Frames', rc.returncode, rc.stderr[-200:] if rc.returncode else '')
    await br.close()
asyncio.run(main())
