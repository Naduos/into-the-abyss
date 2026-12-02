import asyncio, sys, json; sys.path.insert(0,'/tmp/t0212/coop')
from harness import *
R=[]
def rec(f,e,a,ok): R.append((f,e,a,'OK' if ok else 'Fehler')); print('>>',f,'|',e,'|',a,'|','OK' if ok else 'FEHLER')
async def hand(pg,hid): return await pg.evaluate(f"S.heroes['{hid}'].hand.map(c=>c.key+(c.dwCopy?'*':'')+(c.tmp?'~':'')+'#'+stats(c).cost)")
async def main():
    c = Coop(); c.guestHeroes=['assassin2','eldritch']
    await c.start(['assassin','assassin2','eldritch','soulbinder'], {'assassin':'deathbringer','assassin2':'thief','eldritch':'dreamweaver','soulbinder':'soulforger'}, ['assassin','soulbinder'], ['assassin2','eldritch'], seed=13)
    await c.hashes('start')
    E = (await en_state(c.H))[0]['id']
    # Dreamweaver: Afterimage (Reverie) und Dreamers' Pact; Soulforger: temper (Gift auf Ziel)
    await give(c,'eldritch','dw2_afterimage'); await give(c,'eldritch','dw2_dreamerspact'); await give(c,'soulbinder','temper')
    print('temper', await c.H.evaluate("JSON.stringify(CARDS.temper.craft)+' cost '+CARDS.temper.cost"))
    # 1) normale Karte mit Reverie
    await play_key(c,'eldritch','dw2_afterimage',E,'D1')
    rv = [await pg.evaluate("S.heroes.eldritch.dwRev.map(e=>e.key)") for pg in (c.H,c.G)]
    rec('Afterimage (Reverie) gespielt','Warteschlange dwRev = [afterimage] bei Host und Gast',f'{rv}', rv[0]==['dw2_afterimage']==rv[1])
    # 2) Soul-Card: Soulforger craftet Gift of Dreams in die Hand des Dreamweavers
    await play_key(c,'soulbinder','temper','eldritch','D2')
    h_h = await hand(c.H,'eldritch'); h_g = await hand(c.G,'eldritch'); print(' hand', h_h, h_g)
    has_gift = any(x.startswith('giftdreams') for x in h_h)
    rec('Soulforger Temper -> Gift of Dreams in Hand des Dreamweavers','Soul-Card (tmp) liegt auf beiden Clients in der Hand',f'{[x for x in h_h if x.startswith("gift")]} / Gast {[x for x in h_g if x.startswith("gift")]}', has_gift and h_h==h_g)
    # 3) Pakt + Soul-Card spielen
    await play_key(c,'eldritch','dw2_dreamerspact',None,'D3')
    pact = await c.G.evaluate("S.heroes.eldritch.dwPact||0")
    await play_key(c,'eldritch','giftdreams',E,'D4')
    rv2 = [await pg.evaluate("S.heroes.eldritch.dwRev.map(e=>e.key)") for pg in (c.H,c.G)]
    pact2 = await c.G.evaluate("S.heroes.eldritch.dwPact||0")
    rec('Soul-Card (Gift of Dreams) mit Dreamers Pact gespielt','Reverie-Warteschlange um Gift of Dreams erweitert (Erwartung des Nutzers)',f'Pakt {pact}->{pact2}, dwRev Host {rv2[0]}, Gast {rv2[1]}', 'giftdreams' in rv2[0] and rv2[0]==rv2[1])
    lu0 = await c.G.evaluate("S.heroes.eldritch.dwLucid||0")
    # Zug beenden, naechster Zug
    r0 = await c.H.evaluate("S.round"); await end_turns(c, ['assassin','assassin2','eldritch','soulbinder']); await wait_turn(c, r0)
    await c.hashes('D Zug2 Start')
    h_h = await hand(c.H,'eldritch'); h_g = await hand(c.G,'eldritch'); print(' hand Zug2', h_h, h_g)
    cp = [x for x in h_h if x.endswith('#0') and '*' in x]
    rec('Dreamcopy im naechsten Zug (Afterimage)','Dreamcopy von Afterimage auf der Hand, Kosten 0, beide Clients gleich',f'Host {[x for x in h_h if "*" in x]}, Gast {[x for x in h_g if "*" in x]}', any(x.startswith('dw2_afterimage*') and x.endswith('#0') for x in h_h) and h_h==h_g)
    gcp = [x for x in h_h if x.startswith('giftdreams*')]
    rec('Dreamcopy der Soul-Card (Gift of Dreams)','Dreamcopy von Gift of Dreams auf der Hand (wenn Soul-Card Reverie bekam)',f'{gcp or "keine"}', bool(gcp))
    # Dreamcopy spielen -> Lucidity fuer jeden Dreamweaver
    await play_key(c,'eldritch','dw2_afterimage',E,'D5') if False else None
    cid = await c.G.evaluate("(S.heroes.eldritch.hand.find(c=>c.dwCopy)||{}).id")
    if cid:
        await c.act('eldritch',{'t':'play','card':cid,'target':E},800); await c.hashes('D6 dreamcopy gespielt')
        lu = [await pg.evaluate("S.heroes.eldritch.dwLucid||0") for pg in (c.H,c.G)]
        rec('Dreamcopy spielen','Lucidity +1 (Host = Gast)',f'{lu0} -> {lu}', lu==[lu0+1,lu0+1])
    print('ERR',[e for e in c.errs if 'ERR_FAILED' not in e])
    json.dump(R,open('/tmp/t0212/dream_R.json','w'))
    await c.b.close()
asyncio.run(main())
