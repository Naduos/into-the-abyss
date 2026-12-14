import asyncio, json
from cwlib import *
async def main():
    async with async_playwright() as p:
        b, pg, errs = await boot(p)
        r = await pg.evaluate("""() => ({phase:S.phase, round:S.round, sb:S.sb && {edges:Object.values(S.sb.edges).map(e=>[e.id,e.a,e.b,e.state,e.by]), ess:S.sb.essence},
          hand:heroList().map(h=>[h.id,h.spec,h.hand.map(c=>c.key+'#'+c.id)])})""")
        print(json.dumps(r)[:1500]); print(errs[:8]); await b.close()
asyncio.run(main())
