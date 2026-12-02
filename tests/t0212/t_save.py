import asyncio, sys, json; sys.path.insert(0,'/tmp/t0212/coop')
from harness import *
R=[]
def rec(f,e,a,ok): R.append((f,e,a,'OK' if ok else 'Fehler')); print('>>',f,'|',e,'|',a,'|','OK' if ok else 'FEHLER')
async def main():
    c = Coop(); c.guestHeroes=['assassin2','eldritch']
    await c.start(['assassin','assassin2','eldritch','soulbinder'], {'assassin':'deathbringer','assassin2':'thief','eldritch':'dreamweaver','soulbinder':'soulforger'}, ['assassin','soulbinder'], ['assassin2','eldritch'], seed=21)
    print('started',flush=True)
    for i in range(120):
        await c.H.evaluate(STEP); await c.G.evaluate(STEP); await c.H.wait_for_timeout(120)
        r = await c.H.evaluate("[S.room,S.phase,busy()]")
        if i%10==0: print('loop',i,r,flush=True)
        if i>=25 and r[1]=='hero' and not r[2]: break
    await c.settle(1500); await c.hashes('vor Speichern')
    snap = await c.H.evaluate("({s:stateStr(), room:S.room, ph:S.phase, n:NET.seq, decks:heroList().map(h=>h.id+':'+h.deck.map(c=>c.key+(c.upgraded?'+':'')).join(',')).join('|'), gold:heroList().map(h=>h.gold).join(',')})")
    sv = await c.H.evaluate("(()=>{const s=c3SaveRead(); return s?{n:s.n,room:s.room,coop:s.coop}:null})()")
    print('save', sv, 'room', snap['room'], snap['ph'])
    rec('Speicherstand (Koop-Host) vorhanden','Spielstand mit coop=true, Raum '+str(snap['room']),str(sv), bool(sv) and sv['coop'] is True)
    await c.H.reload(); await c.H.wait_for_timeout(2000)
    await c.H.evaluate(PATCH)
    cont = await c.H.evaluate("document.querySelector('#tiCont')?.innerText")
    await c.H.click('#tiCont')
    for i in range(400):
        if await c.H.evaluate("!document.getElementById('c3Load') && !C3SV.resuming"): break
        await c.H.wait_for_timeout(100)
    await c.H.wait_for_timeout(1500)
    aft = await c.H.evaluate("({s:stateStr(), room:S.room, ph:S.phase, n:NET.seq, mode:S.mode, decks:heroList().map(h=>h.id+':'+h.deck.map(c=>c.key+(c.upgraded?'+':'')).join(',')).join('|'), gold:heroList().map(h=>h.gold).join(',')})")
    rec('Fortsetzen (Koop-Spielstand, Host)','Gleicher Zustand wie vor dem Neuladen (stateStr, Decks, Gold, Raum, Phase)',f'Button "{cont}", Raum {aft["room"]}/{aft["ph"]}, Zustand gleich {snap["s"]==aft["s"]}, Decks gleich {snap["decks"]==aft["decks"]}, Gold gleich {snap["gold"]==aft["gold"]}', snap['s']==aft['s'] and snap['decks']==aft['decks'] and snap['room']==aft['room'])
    # weiterspielen allein, dann Gast neu einladen
    for i in range(40):
        await c.H.evaluate(STEP); await c.H.wait_for_timeout(100)
    print('weitergespielt Raum', await c.H.evaluate("S.room"))
    await c.H.evaluate("openMenu(); renderPlayersPage()"); await c.H.click('#mpOpen'); await c.H.wait_for_timeout(800)
    del c.pages['guest']
    G2 = await c.mk('guest'); await G2.evaluate("OPT.name='Ben'; OPT.speed=3"); c.G = G2
    await G2.evaluate(f"joinGame('{await c.H.evaluate('NET.code')}')"); await G2.wait_for_timeout(6000)
    for hid in ['assassin2','eldritch']:
        await c.H.click(f'.mphero button[data-h="{hid}"][data-s="g1"]'); await c.H.wait_for_timeout(800)
    await c.H.evaluate("closeMenu()"); await c.settle(3000)
    ok = await c.hashes('nach Wiedereinladen')
    for i in range(30):
        await c.H.evaluate(STEP); await c.G.evaluate(STEP); await c.H.wait_for_timeout(150)
    await c.settle(2000); ok2 = await c.hashes('nach Weiterspielen')
    rec('Gast nach Fortsetzen wieder einladen, weiterspielen','stateHash Host = Gast',f'direkt {ok}, nach Weiterspielen {ok2}, Raum {await c.H.evaluate("S.room")}', ok and ok2)
    print('ERR',[e for e in c.errs if 'ERR_FAILED' not in e])
    json.dump(R,open('/tmp/t0212/save_R.json','w'))
    await c.b.close()
asyncio.run(main())
