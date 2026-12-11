import asyncio, sys, os, json, collections
sys.path.insert(0,'/home/claude/dev/tests'); import r40
from startrun import DEFSPEC
from playwright.async_api import async_playwright
URL=os.environ.get('GAME_URL')
R=json.load(open('/tmp/newgems/raw.json'))['res']
import analyze_cat as A
# choose cases: one card per catalog field (variant N), prefer cheap
want={}
for r in R:
    if r['v']!='N' or r.get('err'): continue
    s=r['s0']
    ax=s.get('ax') or {}; kx=s.get('kx') or {}
    fields=[('top',f,s.get(f)) for f in A.TOP]+[('ax',f,ax.get(f)) for f in A.AX]+[('kx',f,kx.get(f)) for f in A.KX]
    if s.get('buff') and s['buff']['key'] not in A.NO: fields.append(('buff',s['buff']['key'],s['buff']['n']))
    for o,f,v in fields:
        if isinstance(v,(int,float)) and v>0:
            key=o+'.'+f
            if key not in want: want[key]=r['k']
byc=collections.defaultdict(list)
for key,k in want.items(): byc[k].append(key)
cards=list(byc)   # one card covers several fields
print(len(want),'fields',len(cards),'cards')
CASE=r"""async ([key, gems]) => { const h=S.heroes[S.heroOrder?S.heroOrder[0]:Object.keys(S.heroes)[0]]; const es=alive(); const e=es[0];
 e.hp=e.maxHp=99999; h.hp=h.maxHp; h.energy=10; for(const x of es){ x.status={}; } 
 const hs0=JSON.stringify(h.status); const c={...newCard(key),gems:gems.map((g,i)=>({id:900+i,...g}))}; h.hand.push(c);
 const s=stats(c); const keep={weak:s.weak,vuln:s.vuln,poison:s.poison,burn:s.burn,hits:s.hits,dmg:s.dmg,mark:s.mark,ice:s.ice,ax:s.ax,buff:s.buff,guard:s.guard,power:s.power,thorns:s.thorns};
 const before=JSON.stringify(e.status), hb=JSON.stringify(h.status); const hp0=e.hp;
 dispatch({t:'play',h:h.id,card:c.id,target:e.id}); for(let i=0;i<60;i++){ await sleep(80); if(!busy()&&i>3) break; }
 const diff=(a,b)=>{ const o={}; a=JSON.parse(a); b=JSON.parse(b); for(const k of new Set([...Object.keys(a),...Object.keys(b)])) if(JSON.stringify(a[k])!==JSON.stringify(b[k])) o[k]=[a[k]??0,b[k]??0]; return o; };
 const ed={}; for(const x of alive().concat(es)){ } 
 const out={eStat:diff(before,JSON.stringify(e.status)), hStat:diff(hb,JSON.stringify(h.status)), dmg:hp0-e.hp, keep, txt:cardDesc(c).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,160)};
 // alle Gegner (AoE) zusammen
 out.allStat={}; for(const x of es){ for(const k in x.status) out.allStat[k]=(out.allStat[k]||0)+(typeof x.status[k]==='number'?x.status[k]:1); }
 h.status={}; for(const x of es) x.status={}; return out; }"""
async def main():
    res={}
    groups=collections.defaultdict(list)
    for k in cards:
        from analyze_cat import cls_of
        groups[cls_of(k)].append(k)
    async with async_playwright() as p:
        for (cls,spec),ks in groups.items():
            try:
                b,pg,errs=await r40.boot(p,party=[cls],seed=21,specs={cls:spec})
            except Exception as ex: print('bootfail',cls,spec,ex); continue
            for k in ks:
                for gname,gems in [('base',[]),('B5',[{'type':'bolstergem','tier':5}]),('M5',[{'type':'malicegem','tier':5}]),('F5',[{'type':'flurrygem','tier':5}])]:
                    try: r=await pg.evaluate(CASE,[k,gems]); await pg.evaluate("()=>{ if(S.phase!=='hero'){} }")
                    except Exception as ex: r={'err':str(ex)[:120]}
                    res[f'{k}|{gname}']=r
                # tell: reset energy each case done inside
            await b.close()
    json.dump(res,open('/tmp/newgems/combat.json','w'),ensure_ascii=False); print('done',len(res))
asyncio.run(main())
