"""Scrollleiste in allen Listen (ev2/c30/hsbar.js, SB_LISTS): Jede Liste, die nicht ganz passt, hat eine sichtbare Leiste; sie liegt in der Liste,
verdeckt keinen Inhalt, der Inhalt bricht nicht anders um, Ziehen/Pfeil/Taste gehen.
usage: GAME=/tmp/x/g.html python3 tests/scrollbar_t.py [k/n] [1280x720,844x390t] [nur,diese]   (SHOTS=/ordner speichert Bilder)"""
import asyncio, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import netlock
from playwright.async_api import async_playwright
STEP = open(os.path.join(HERE, 'coop_desync.py')).read().split('STEP = """')[1].split('"""')[0]
GAME = 'file://' + os.environ.get('GAME', '/home/claude/src/game.html'); SHOTS = os.environ.get('SHOTS'); fails = []; errs = []
NOTUT = "()=>{ OPT.tips=0; const s=document.createElement('style'); s.textContent='#tutLayer{display:none!important}'; document.head.appendChild(s); document.querySelectorAll('button').forEach(b=>{ if(b.textContent.trim()==='No thanks') b.click(); }); }"
BIG = "()=>{ const h=window.__H=S.heroes.knight; Object.keys(CARDS).filter(k=>CARDS[k].spec==='templar'&&CARDS[k].rarity).slice(0,22).forEach(k=>h.deck.push({id:uid++,key:k,gems:[],upgraded:false})); h.gold=200; }"
GEMS = "()=>{ const h=__H; h.gems=Array.from({length:19},(_,i)=>({id:uid++,type:['damage','ice','protection','lightning'][i%4],tier:1+i%4,fleeting:false})); S.post=S.post||{}; S.post[h.id]=Object.assign({gem:h.gems[0]},{cards:[],removed:false}); }"
room = lambda t: "()=>{ S.enemies=[]; S.event=null; enterRoom('%s'); }" % t
gem = lambda m: "()=>showGemScreen(__H,S.post[__H.id],'%s')" % m
W = {  # Name: (im Lauf?, Schritte)
 'deck': (1, [BIG, "showDeckViewer(__H)"]), 'inventar': (1, [BIG, GEMS, "showInventory()"]),
 'gem_einsetzen': (1, [BIG, GEMS, gem('socket')]), 'gem_verschmelzen': (1, [BIG, GEMS, gem('fuse')]), 'gem_entfernen': (1, [BIG, GEMS, gem('remove')]), 'gem_heraus': (1, [BIG, GEMS, gem('unsocket')]),
 'laden': (1, [BIG, GEMS, "()=>{ S.phase='map'; S.mapOpts=['shop']; S.enemies=[]; dispatch({t:'room', type:'shop', h:S.party.find(mine)}); }", 3500]), 'aufwerten': (1, [BIG, room('camp'), 2500, "()=>{hideOverlay();postFlow()}", 800, "()=>showCampUpgrade(__H,S.post[__H.id])"]),
 'verlauf': (1, ["()=>{ S.history=Array.from({length:60},(_,i)=>({round:1+(i/8|0),hero:1,who:'Thornwarden',key:heroList()[0].deck[0].key,kind:'card',card:'Holy Strike',fx:[{who:'Thornhide Bush',kind:'hp',n:7}],effects:[],out:[]})); showStats('history'); }"]),
 'stats': (1, ["showStats('fight')"]), 'rangliste': (1, ["()=>{lbTestMock(true,4);lbOpen()}", 900]),
 'glossar_klassen': (1, ["showGlossary('cards')"]), 'glossar_karten': (1, ["showGlossary('cards','knight:templar')"]), 'glossar_edelsteine': (1, ["showGlossary('gems')"]), 'glossar_status': (1, ["showGlossary('status')"]),
 'optionen': (1, ["openMenu()"]), 'anleitung': (1, ["showTutorial()"]),
 'erfolge': (0, ["achOpen()"]), 'kosmetik': (0, ["cosmOpen()"]), 'ruecken': (0, ["()=>{ achOpen(); ACHW.cat='backs'; achRender(); }"]), 'talente': (0, ["muOpenTree('knight','templar')"]), 'stufe': (0, ["muOpenLevel()"]),
}
CHK = r"""()=>{ const out=[], R=e=>e.getBoundingClientRect();
 for(const g of document.querySelectorAll('*:not(svg *)')){ const c=getComputedStyle(g); if(!/auto|scroll/.test(c.overflowY)||g.scrollHeight-g.clientHeight<=6||g.clientHeight<30||g.clientWidth<40||g.closest('#sbPanel')) continue;
  const r=R(g), t=document.elementFromPoint(r.left+r.width/2,Math.max(2,Math.min(innerHeight-2,r.top+r.height/2))); if(!t||!g.contains(t)) continue;
  const n=g.id?'#'+g.id:'.'+[...g.classList].slice(0,2).join('.'), b=g._hsBarEl; if(!b||b.hidden||!b.offsetWidth){ out.push({n, f:'keine Leiste'}); continue; }
  const q=R(b), f=[]; if(b.classList.contains('inn')&&(q.left<r.left||q.right>r.right+1||q.top<r.top-1||q.bottom>r.bottom+1||q.height<r.height*.8)) f.push('Leiste sitzt falsch '+[q.left,q.top,q.width,q.height,'Liste',r.left,r.top,r.width,r.height].map(x=>x.toFixed?Math.round(x):x));
  const hit=[...g.querySelectorAll('*:not(svg *)')].filter(e=>{ if(!e.offsetWidth) return false; const x=getComputedStyle(e), p=R(e); if(!e.matches('button,.card,input')&&!(e.children.length===0&&e.textContent.trim())) return false; return x.visibility!=='hidden'&&p.right>q.left+1&&p.left<q.right&&p.bottom>r.top&&p.top<r.bottom; });
  if(hit.length) f.push('verdeckt '+hit.length+'x '+String(hit[0].className).slice(0,40)); out.push({n, f:f.join('; '), g:1}); }
 return out; }"""
async def run(b, name, vw, vh, touch):
    tag = f'{name} {vw}x{vh}'; c = await b.new_context(viewport={'width': vw, 'height': vh}, has_touch=touch); await netlock.lock(c); pg = await c.new_page(); pg.on('pageerror', lambda e: errs.append(tag + ': ' + str(e)[:200]))
    try:
        await pg.goto(GAME); await pg.wait_for_timeout(700); await pg.evaluate(NOTUT); lauf, js = W[name]
        if lauf:
            await pg.evaluate("()=>{ const P={singer:'melody',ranger:'deadeye',mage:'elemental',knight:'templar'}; OPT.speed=2; dispatch({t:'start', seed:7, roles:Object.fromEntries(Object.keys(P).map(k=>[k,'host'])), party:Object.keys(P), mode:'solo', specs:P}); }")
            for _ in range(80):
                if await pg.evaluate("S.phase==='hero' && !busy()"): break
                await pg.evaluate(STEP); await pg.wait_for_timeout(120)
        for j in js: await (pg.wait_for_timeout(j) if isinstance(j, int) else pg.evaluate(j))
        await pg.wait_for_timeout(1300); r = await pg.evaluate(CHK); print(tag, [(x['n'], x['f'] or 'ok') for x in r], flush=True); fails.extend(f"{tag} {x['n']}: {x['f']}" for x in r if x['f'])
        if SHOTS: await pg.screenshot(path=f'{SHOTS}/{name}_{vw}x{vh}.png')
        n = await pg.evaluate("()=>{ const L=[...document.querySelectorAll('.hs-sbar.inn:not([hidden])')].filter(b=>b.offsetWidth&&b.offsetHeight>190); window.__B=L.sort((a,b)=>b.offsetHeight-a.offsetHeight)[0]; window.__G=__B&&[...document.querySelectorAll('.hs-barred')].find(g=>g._hsBarEl===__B); return !!__G; }")
        if n and not touch:
            P = lambda s: pg.evaluate("s=>{ const r=__B.querySelector(s).getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2, r.height]; }", s); top = lambda: pg.evaluate("[__G.scrollTop, __G.scrollHeight-__G.clientHeight]")
            t = await P('.hs-sb-thumb'); k = await P('.hs-sb-track'); await pg.mouse.move(t[0], t[1]); await pg.mouse.down(); await pg.mouse.move(t[0], t[1] + k[2], steps=4); await pg.mouse.up(); await pg.wait_for_timeout(250); v = await top()
            if v[1] - v[0] > 3: fails.append(f'{tag}: Ziehen {v}')
            await pg.evaluate("__G.scrollTo({top:0,behavior:'instant'})"); await pg.wait_for_timeout(200); d = await P('.hs-sb-btn.down'); await pg.mouse.click(d[0], d[1]); await pg.wait_for_timeout(700); v = await top()
            if v[0] < min(20, v[1] - 3): fails.append(f'{tag}: Pfeil {v}')
            await pg.evaluate("()=>{ document.activeElement&&document.activeElement.blur(); }"); await pg.keyboard.press('Home'); await pg.wait_for_timeout(900); v = await top()
            if v[0] > 2: fails.append(f"{tag}: Taste Home {v} {await pg.evaluate('()=>{ const r=__G.getBoundingClientRect(), x=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return [x&&x.outerHTML.slice(0,160), document.activeElement.className, document.activeElement.tagName]; }')}")
    except Exception as e: fails.append(f'{tag}: {str(e)[:160]}')
    await c.close()
async def main():
    k, m = map(int, (sys.argv[1] if len(sys.argv) > 1 else '0/1').split('/')); gr = (sys.argv[2] if len(sys.argv) > 2 else '1280x720').split(','); nur = sys.argv[3].split(',') if len(sys.argv) > 3 else list(W)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=netlock.ARGS)
        for g, n in [(g, n) for g in gr for n in nur][k::m]: await run(b, n, *map(int, g.rstrip('t').split('x')), g.endswith('t'))
        await b.close()
    print('\n'.join(['FAIL ' + f for f in fails] + ['ERR ' + e for e in errs]) or 'alles ok'); sys.exit(bool(fails or errs))
asyncio.run(main())
