import asyncio, sys, json; sys.path.insert(0,'/tmp/t0212/coop')
from harness import *
R=[]  # (Fall, erwartet, tatsaechlich, ok)
def rec(f,e,a,ok): R.append((f,e,a,'OK' if ok else 'Fehler')); print('>>',f,'|',e,'|',a,'|','OK' if ok else 'FEHLER')
async def main():
    c = Coop(); c.guestHeroes=['assassin2','eldritch']
    await c.start(['assassin','assassin2','eldritch','soulbinder'], {'assassin':'deathbringer','assassin2':'thief','eldritch':'dreamweaver','soulbinder':'soulforger'}, ['assassin','soulbinder'], ['assassin2','eldritch'])
    await c.hashes('start')
    en = await en_state(c.H); print(en)
    small = min(en, key=lambda e:e['hp']); big = max(en, key=lambda e:e['hp'])
    S_, B_ = small['id'], big['id']
    for k in ['db2_plaguebite','db2_incubate','db2_herald','db2_lancet','db2_feverspike']: await give(c,'assassin',k)
    for k in ['th2_knucklebones']: await give(c,'assassin2',k)
    await c.hashes('gegeben')
    # a) Karten spielen
    await play_key(c,'assassin','db2_plaguebite',S_,'P1')
    e = [x for x in await en_state(c.H) if x['id']==S_][0]; e2=[x for x in await en_state(c.G) if x['id']==S_][0]
    rec('Plague Bite auf '+small['k'],'Infection 3 Zuege, Virulence 4 (Karte 5 Schaden)',f'inf={e["inf"]} vir={e["vir"]} (Gast gleich: {e==e2})', e['inf']==3 and e['vir']==4 and e==e2)
    await play_key(c,'assassin','db2_incubate',S_,'P2')
    e = [x for x in await en_state(c.H) if x['id']==S_][0]
    rec('Incubate +9 Virulence','vir 13, Countdown nicht zurueckgesetzt (3)',f'inf={e["inf"]} vir={e["vir"]}', e['inf']==3 and e['vir']==13)
    await play_key(c,'assassin','db2_herald',None,'P3')
    hs = await c.G.evaluate("S.heroes.assassin.status.dbHerald||0")
    rec('Herald of Pestilence','Buff dbHerald=2 auf beiden Clients',f'Gast sieht {hs}', hs==2)
    # Verbuendeter (Thief, Gast) trifft infizierten Gegner
    v0 = e['vir']
    await play_key(c,'assassin2','th2_knucklebones',S_,'P4')
    e = [x for x in await en_state(c.H) if x['id']==S_][0]
    rec('Verbuendeter (Thief/Gast) trifft Infizierten mit Herald','+1 +2 = +3 Virulence (13 -> 16)',f'vir {v0} -> {e["vir"]}', e['vir']==v0+3)
    n=await play_att(c,'soulbinder',S_,2,'P5'); n2=await play_att(c,'eldritch',S_,2,'P6')
    e = [x for x in await en_state(c.H) if x['id']==S_]
    print('after allies', e, await en_state(c.G))
    # Lancet auf den Gegner
    await play_key(c,'assassin','db2_lancet',S_,'P7')
    print(await en_state(c.H))
    await c.hashes('nach Angriffen')

    # Zug beenden, Countdown pruefen
    r0 = await c.H.evaluate("S.round")
    await end_turns(c, ['assassin','assassin2','eldritch','soulbinder']); await wait_turn(c, r0)
    await c.hashes('Zug2 Start')
    st = await en_state(c.H); sg = await en_state(c.G); print('Zug2', st, st==sg)
    e = [x for x in st if x['id']==S_]
    rec('Gegnerzug-Tick','Countdown 3 -> 2, Virulence bleibt',f'{e}', bool(e) and e[0]['inf']==2 and e[0]['vir']>=28 and st==sg)
    # Springen: sunpetal toeten
    vir_before = e[0]['vir']
    for hid in ['assassin','assassin2','eldritch','soulbinder']:
        for t in range(3):
            if S_ not in [x['id'] for x in await en_state(c.H)]: break
            await play_att(c,hid,S_,3,'Z2')
    st = await en_state(c.H); sg = await en_state(c.G); print('nach Kill', st, st==sg)
    th = [x for x in st if x['id']==B_]
    dead = S_ not in [x['id'] for x in st]
    rec('Springen bei Tod des infizierten Gegners','sunpetal tot, Infection (Virulence + Restzuege) auf '+big['k'],f'sunpetal tot={dead}, ziel={th}', dead and bool(th) and th[0]['inf']>=1 and th[0]['vir']>=vir_before and st==sg)
    await c.hashes('nach Sprung')
    # Ausbruch
    hp0 = th[0]['hp'] if th else None; vir0 = th[0]['vir'] if th else None
    for k in range(4):
        r0 = await c.H.evaluate("S.round")
        await end_turns(c, ['assassin','assassin2','eldritch','soulbinder']); await wait_turn(c, r0)
        await c.hashes(f'Zug{3+k} Start')
        st = await en_state(c.H); print('  ', st)
        th2 = [x for x in st if x['id']==B_]
        if th2 and th2[0]['inf']==0: break
    th2 = th2[0] if th2 else None
    rec('Ausbruch (Outbreak)','Infection endet, Gegner nimmt Virulence-Schaden (ignoriert Block)',f'vor: hp {hp0} vir {vir0}; nach: {th2}', th2 is not None and th2['inf']==0 and th2['vir']==0 and th2['hp']<=hp0-vir0+1)
    print('ERR', c.errs)
    json.dump(R,open('/tmp/t0212/plague_R.json','w'))
    await c.b.close()
asyncio.run(main())
