"""Kopien einer Karte behalten ihre Rune (24.12. Nutzer): Encore, One More Time, Crowd Goes Wild, Refrain, Traumkopien.
Je Weg wird dieselbe Karte mit Sheltering (Schaden -> Block), mit Mending (Block -> Heilung) und ohne Rune nachgespielt;
geprueft: Rune der Kopie, eigene Rune-Kopie (kein geteiltes Objekt), Original unveraendert, Wirkung (Gegner verliert keine HP bei Sheltering).
usage: GAME=/tmp/x/g.html python3 tests/kopie_rune_t.py"""
import asyncio, os, sys
T = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(T, '..', 'tools'))
import hero_atk_view as V
from playwright.async_api import async_playwright
FAIL = []; OK = [0]
def chk(n, ok, i=''):
    if ok: OK[0] += 1
    else: FAIL.append(n); print('FAIL', n, '|', str(i)[:500], flush=True)
FERTIG = "async ()=>{ for(let i=0;i<1500&&window.PEND;i++){ await CLK.step(1000/60); if(i%8===7) await new Promise(r=>{ const c=new MessageChannel(); c.port1.onmessage=r; c.port2.postMessage(0); }); } for(let i=0;i<90;i++) await CLK.step(1000/60); return !window.PEND; }"
SETUP = """()=>{ window.LOG=[]; const P0=playCard; playCard=function(h,i,t){ const c=h.hand[i]; if(c) LOG.push({key:c.key,id:c.id,rune:c.rune?c.rune.type:null,obj:c.rune||null,typ:cardD(c).type,kopie:!!(c.sgEcho||c.dwCopy)}); return P0.apply(this,arguments); };
  const Q0=Array.prototype.push; Array.prototype.push=function(x){ if(x&&typeof x==='object'&&x.sgEcho&&x.key&&x.gems&&!LOG.busy){ LOG.busy=1; try{ if(!LOG.some(l=>l.id===x.id)) LOG[LOG.length]={key:x.key,id:x.id,rune:x.rune?x.rune.type:null,obj:x.rune||null,typ:cardD(x).type,kopie:true}; } finally{ LOG.busy=0; } } return Q0.apply(this,arguments); }; }"""
# Aufbau je Weg: x = Karte, liefert Promise
WEGE = {
 'encore': ('popidol', "sgS(h).cheer=9; sgOfferEncore(h,x,S.enemies[0].id); return sgDoEncore(h);"),
 'onemore': ('popidol', "sgS(h).cheer=9; h.sgPlayedTurn=[{c:x,tid:S.enemies[0].id}]; return sgOneMoreTime(h,{});"),
 'crowd': ('popidol', "sgS(h).cheer=20; h.status.sgCrowd=1; h.sgCWr=-1; h.hand.push(x); return playCard(h,0,S.enemies[0]);"),
 'refrain': ('melody', "h.status.sgRefrainOn=1; h.hand.push(x); return playCard(h,0,CARDS[x.key].type==='attack'&&!x.rune?S.enemies[0]:h);"),
 'traum': ('dreamweaver', "const k=dwMakeCopy(dwEntry(x)); h.hand.push(k); return playCard(h,0,CARDS[x.key].type==='attack'&&!x.rune?S.enemies[0]:h);"),
}
async def main():
    async with async_playwright() as p:
        for spec, cls in (('popidol', 'singer'), ('melody', 'singer'), ('dreamweaver', 'eldritch')):
            V.GAME = os.environ['GAME']; b, pg = await V.open_game(p, {'party': [cls, 'ranger'], 'specs': [spec, 'rift'], 'biome': 'forest', 'foes': ['oakshield', 'dewlily', 'oakshield']})
            err = []; pg.on('pageerror', lambda e: err.append(str(e)[:200])); pg.on('console', lambda m: m.type == 'error' and 'ERR_' not in m.text and err.append(m.text[:200])); await pg.evaluate(SETUP)
            for weg, (sp, js) in WEGE.items():
                if sp != spec: continue
                for key, rune in (('ra_riftshot', None), ('ra_riftshot', 'rn_shelter'), ('ra_crystalbastion', 'rn_mend')):
                    if weg == 'crowd' and rune: continue     # wirkt nur auf Angriffe; Rune, die ein Angriff bleibt, unten
                    n = f'{weg} {key} {rune}'
                    await lauf(pg, spec, js, key, rune, n)
                if weg == 'crowd': await lauf(pg, spec, js, 'ra_riftshot', 'rn_radius', f'{weg} ra_riftshot Rune die Angriff laesst', angriff=True)
            chk(f'{spec} ohne Fehler', not err, err[:3]); await b.close()
    print(('kopie_rune ok' if not FAIL else 'kopie_rune FEHLER'), OK[0], 'bestanden,', len(FAIL), 'nicht'); sys.exit(bool(FAIL))
async def lauf(pg, spec, js, key, rune, n, angriff=False):
    v = await pg.evaluate("""([spec,js,key,rune,angriff])=>{ S.busy=false; LOG.length=0; heroList().forEach(x=>{ x.energy=9; x.block=0; x.hp=Math.round(x.maxHp*.4); x.hand.length=0; x.turnPlayed={}; for(const s in x.status) delete x.status[s]; }); S.enemies.forEach(e=>{ e.hp=e.maxHp=5000; e.block=0; e.status={}; });
      const h=heroList().find(x=>x.spec===spec), x={...newCard(key), id:'orig'+Math.random()};
      if(angriff){ const t=Object.keys(RUNE_TYPES).find(t=>{ try { const s={...x,rune:rfNewRune(t)}; return !rfFits(x,t)&&cardD(s).type==='attack'; } catch(e){ return false; } }); rune=t; }
      if(rune) x.rune=rfNewRune(rune); window.X=x; window.H=h; window.HP0=S.enemies.reduce((a,e)=>a+e.hp,0); window.PEND=1; Promise.resolve(new Function('h','x',js)(h,x)).catch(e=>console.error(String(e&&e.stack||e))).finally(()=>{ window.PEND=0; }); return rune; }""", [spec, js, key, rune, angriff])
    zu = await pg.evaluate(FERTIG)
    r = await pg.evaluate("()=>({L:LOG.map(l=>({...l,obj:undefined,eigen:!l.rune||l.obj!==X.rune})), x:X.rune?X.rune.type:null, schaden:HP0-S.enemies.reduce((a,e)=>a+e.hp,0), block:Math.max(...heroList().map(h=>h.block)), sieg:S.phase})"); k = [l for l in r['L'] if l['kopie'] and l['key'] == key]
    print(n, v, [(l['rune'], l['typ']) for l in k], 'Schaden', r['schaden'], 'Block', r['block'])
    chk(f'{n}: fertig', zu, r); chk(f'{n}: Kopie gespielt', len(k) >= 1, r); chk(f'{n}: Rune der Kopie', k and all(l['rune'] == v for l in k), r); chk(f'{n}: eigenes Objekt', all(l['eigen'] for l in k), r); chk(f'{n}: Original behaelt sie', r['x'] == v, r)
    if rune == 'rn_shelter': chk(f'{n}: Block statt Schaden', r['schaden'] == 0 and r['block'] > 0, r)
    if key == 'ra_riftshot' and not rune and not angriff: chk(f'{n}: macht Schaden', r['schaden'] > 0, r)
asyncio.run(main())
