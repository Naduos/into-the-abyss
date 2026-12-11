"""Paket 12 Punkt 3a: Watched sofort (Phase 1), 4 Helden, Raum-40-Werte (HP 110)."""
import sys; sys.path.insert(0,'/home/claude/dev/tests/omt')
src=open('/home/claude/dev/tests/omt/t_resume2.py').read()
exec(src[:src.index('async def main')])
HK = HK.replace("c.bonusDmg=22; }); }); h.maxHp=500; h.hp=500;","c.bonusDmg=0; }); }); h.maxHp=110; h.hp=110;").replace("h.maxHp=500; h.hp=500","h.maxHp=110; h.hp=110")
async def main():
  async with async_playwright() as p:
    br = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); errs=[]
    ctx, pg = await newpage(br, errs); ev = lambda js: pg.evaluate(js)
    await ev("OPT.speed=6; c3SlotUse(1)"); await ev(HK)
    r = await arrive2(pg, 'p4', False); chk('Ablauf 4 Helden bis Kampf', r['boss'], r); await clr(pg)
    print(await ev(INFO))
    W = "heroList().filter(h=>h.status.omWatched).map(h=>h.id).join(',')"
    T = "(()=>{const e=S.enemies.find(x=>x.key==='b_ommathra'); return e.intent&&e.intent.tgt})()"
    w0 = await ev(W); print('Watched Start', w0, 'tgt', await ev(T))
    await play(pg,'mage','pholystrike','boss',{'bonusDmg':20}); a=(await ev(W), await ev(T))
    await play(pg,'knight','pholystrike','boss',{'bonusDmg':60}); b=(await ev(W), await ev(T))
    await shot(pg,'p12_watched_knight') if False else await pg.screenshot(path='/tmp/p12_watched_1.png')
    await play(pg,'ranger','pholystrike','boss',{'bonusDmg':120}); c=(await ev(W), await ev(T))
    await play(pg,'knight','pholystrike','boss',{'bonusDmg':60}); d=(await ev(W), await ev(T))   # knight 120+ vs ranger 120+: Gleichstand?
    print('dmg', await ev("JSON.stringify(S.enemies.find(x=>x.key==='b_ommathra').omDmg)"))
    chk('Watched wechselt sofort auf Mage (erster Schaden)', a[0]=='mage', a)
    chk('Watched wechselt sofort auf Knight (mehr Schaden)', b[0]=='knight', b)
    chk('Absicht-Ziel zieht sofort mit (Knight)', b[1]=='knight', b)
    chk('Watched wechselt sofort auf Ranger', c[0]=='ranger' and c[1]=='ranger', c)
    chk('Gleichstand/Mehr: Knight vs Ranger konsistent', d[0] in ('knight','ranger') and d[0]==d[1], d)
    await pg.screenshot(path='/tmp/p12_watched_2.png')
    # Nach dem Boss-Zug: Stare trifft Watched
    hp0 = await hps(pg); ph = await end_round(pg); hp1 = await hps(pg)
    print('Stare nach Zug: Watched', d[0], {k:hp0[k]-hp1[k] for k in hp0})
    chk('Keine JS-Fehler', not errs, errs[:3]); await br.close()
asyncio.run(main())
