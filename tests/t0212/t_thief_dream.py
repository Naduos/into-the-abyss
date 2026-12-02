import asyncio, sys, json; sys.path.insert(0,'/tmp/t0212/coop')
from harness import *
R=[]
def rec(f,e,a,ok): R.append((f,e,a,'OK' if ok else 'Fehler')); print('>>',f,'|',e,'|',a,'|','OK' if ok else 'FEHLER')
WRAP = """(()=>{ if(window.__rw) return; window.__rw=1; const _t=thRoll; thRoll=async function(h,o){ const l0=h.thLuck||0, rg0=h.thRigged||0, s0=h.thStreak||0; const r=await _t.apply(this,arguments); (window.__rolls=window.__rolls||[]).push({h:h.id,r:r.r,dice:r.dice,jp:r.jackpot,low:r.low,spent:r.spent,l0,l1:h.thLuck||0,rg0,rg1:h.thRigged||0,s0,s1:h.thStreak||0}); return r; }; })()"""
async def energies(pg): return await pg.evaluate("Object.fromEntries(heroList().map(h=>[h.id,h.energy]))")
async def main():
    c = Coop(); c.guestHeroes=['assassin2','eldritch']
    await c.start(['assassin','assassin2','eldritch','soulbinder'], {'assassin':'deathbringer','assassin2':'thief','eldritch':'dreamweaver','soulbinder':'soulforger'}, ['assassin','soulbinder'], ['assassin2','eldritch'], seed=11)
    await c.H.evaluate(WRAP); await c.G.evaluate(WRAP)
    await c.hashes('start')
    en = await en_state(c.H); E = max(en,key=lambda e:e['hp'])['id']
    # ---- Thief
    for k in ['th2_sharedfortune','th2_weighteddie','th2_knucklebones','th2_luckydodge']: await give(c,'assassin2',k)
    await c.hashes('thief gegeben')
    await play_key(c,'assassin2','th2_sharedfortune',None,'T1')
    sh = [await pg.evaluate("S.heroes.assassin2.status.thShared||0") for pg in (c.H,c.G)]
    rec('Shared Fortune spielen','Buff thShared=1 sichtbar bei Host und Gast',f'Host {sh[0]}, Gast {sh[1]}', sh==[1,1])
    await play_key(c,'assassin2','th2_weighteddie',None,'T2')
    rg = [await pg.evaluate("S.heroes.assassin2.thRigged||0") for pg in (c.H,c.G)]
    rec('Weighted Die (Rigged)','Rigged 1 bei beiden',f'Host {rg[0]}, Gast {rg[1]}', rg==[1,1])
    e0 = await energies(c.H)
    await play_key(c,'assassin2','th2_knucklebones',E,'T3')
    e1h = await energies(c.H); e1g = await energies(c.G)
    rolls = await c.H.evaluate("window.__rolls||[]"); rollsG = await c.G.evaluate("window.__rolls||[]")
    print(rolls, rollsG)
    ok = rolls and rolls[0]['r']==6 and rolls[0]['rg0']==1 and rolls[0]['rg1']==0 and rolls[0]['l0']==rolls[0]['l1']
    rec('Rigged-Wurf','Ergebnis 6 (Jackpot), kein Luck-Verbrauch, Rigged 1 -> 0, Hot Streak +1', f'{rolls[:1]}', bool(ok) and rolls[0]['s1']==rolls[0]['s0']+1)
    exp = {h:(v+1 if h!='assassin2' else v) for h,v in e0.items()}   # Thief zahlt 1 Energie, +1 Shared Fortune
    rec('Shared Fortune bei Jackpot','ALLE Helden +1 Energie (Thief: -1 Kartenkosten +1 = 0)', f'vorher {e0} -> nachher Host {e1h}, Gast {e1g}', e1h==exp and e1g==exp)
    rec('Wuerfe identisch Host/Gast','gleiche Wuerfel auf beiden Clients',f'Host {[ (x["r"],x["dice"]) for x in rolls]} Gast {[ (x["r"],x["dice"]) for x in rollsG]}', [ (x['r'],x['dice']) for x in rolls]==[ (x['r'],x['dice']) for x in rollsG])
    await play_key(c,'assassin2','th2_luckydodge',None,'T4')
    # ---- weitere Zuege: Wuerfe sammeln (Luck-Regeln pruefen)
    for turn in range(7):
        r0 = await c.H.evaluate("S.round")
        await end_turns(c, ['assassin','assassin2','eldritch','soulbinder']); await wait_turn(c, r0)
        if await c.H.evaluate("S.phase")!='hero': break
        await c.hashes(f'Thief Zug{turn+2} Start')
        for k in ['th2_knucklebones','th2_knucklebones','th2_luckydodge','th2_knucklebones']: await give(c,'assassin2',k)
        e = [x for x in await en_state(c.H)]
        if not e: break
        for k in range(4):
            if not await play_key(c,'assassin2','th2_knucklebones' if k!=2 else 'th2_luckydodge', e[0]['id'] if k!=2 else None,f'TZ{turn+2}'): break
    rolls = await c.H.evaluate("window.__rolls||[]"); rollsG = await c.G.evaluate("window.__rolls||[]")
    bad=[]
    for x in rolls:
        if x['rg0']>0: continue
        lowExp = x['r']<=2
        if x['l1'] != x['l0'] - (1 if x['spent'] else 0) + (1 if x['low'] and x['l0'] - (1 if x['spent'] else 0) < 5 else 0): bad.append(('luck',x))
        if x['spent'] != (x['l0']>0): bad.append(('spent',x))
        if x['spent'] and x['r']!=max(x['dice']): bad.append(('max',x))
    lows = sum(1 for x in rolls if x['low']); jps = sum(1 for x in rolls if x['jp']); spent = sum(1 for x in rolls if x['spent'])
    rec('Luck-Regeln ueber alle Wuerfe',f'{len(rolls)} Wuerfe: 1 oder 2 = +1 Luck, Luck verbraucht = 2 Wuerfel, hoeherer zaehlt; Gast = Host', f'{len(rolls)} Wuerfe, {lows}x niedrig, {spent}x Luck eingesetzt, {jps} Jackpots, Regelverstoesse {len(bad)}; Gast gleich: {[ (x["r"],x["dice"]) for x in rolls]==[ (x["r"],x["dice"]) for x in rollsG]}', not bad and spent>0 and [ (x['r'],x['dice']) for x in rolls]==[ (x['r'],x['dice']) for x in rollsG])
    print('bad',bad[:3])
    await c.hashes('nach Thief')
    print('ERR',[e for e in c.errs if 'ERR_FAILED' not in e])
    json.dump(R,open('/tmp/t0212/thief_R.json','w'))
    json.dump(rolls,open('/tmp/t0212/thief_rolls.json','w'))
    await c.b.close()
asyncio.run(main())
