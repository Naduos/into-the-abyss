"""26.12. (Nutzer): alle Menues in vielen Fenstergroessen als Host und als Koop-Partner: Ueberlappungen, Abgeschnittenes, Herausragendes. Echter Koop mit zwei Seiten, Pruefregeln aus ansicht_t.py plus Knopf auf Knopf und Text auf Knopf.
  GAME=/tmp/x/g.html OUT=/tmp/x/m/ python3 tests/menues_t.py [titel fenster raum event kampf ende]     GR=1280x720,1024x768,...   NUR=teilname"""
import asyncio, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
A = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ansicht_t.py')).read(); ns = {}; exec(A[A.index('PRUEF = r"""'):A.index('SPECS4 = ')], ns); exec(A[A.index('RAUM = '):A.index('async def menue')], ns); PRUEF, RAUM, EV = ns['PRUEF'], ns['RAUM'], ns['EV']
C = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'coop_desync.py')).read(); INIT, STEP = C.split('INIT = """')[1].split('"""')[0], C.split('STEP = """')[1].split('"""')[0]
GAME = os.environ.get('GAME', '/tmp/x/g.html'); OUT = os.environ.get('OUT', '/tmp/bt/menues/'); NUR = os.environ.get('NUR', ''); os.makedirs(OUT, exist_ok=True)
GR = [tuple(map(int, g.split('x'))) for g in os.environ.get('GR', '1280x720,1896x941,1920x1080,1366x768,1280x800,1024x768,1280x1024,2560x1080,960x540').split(',')]
KNOPF = r"""()=>{ const V=e=>e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}), nm=e=>(e.id?'#'+e.id:e.tagName.toLowerCase()+(typeof e.className==='string'&&e.className?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):'')), wo=e=>{ const p=e.parentElement; return (p?nm(p)+'>':'')+nm(e); }, o=new Set();
 const klar=e=>{ let x=1; for(let q=e;q;q=q.parentElement) x*=+getComputedStyle(q).opacity; return x>.35; }, eng=e=>{ let r=e.getBoundingClientRect(),L=r.left,T=r.top,R=r.right,B=r.bottom; for(let q=e.parentElement;q&&q!==document.documentElement;q=q.parentElement){ const c=getComputedStyle(q); if(c.overflowX!=='visible'||c.overflowY!=='visible'){ const b=q.getBoundingClientRect(); L=Math.max(L,b.left);T=Math.max(T,b.top);R=Math.min(R,b.right);B=Math.min(B,b.bottom); } } return {L,T,R,B}; };
 const voll=q=>{ const c=getComputedStyle(q), m=c.backgroundColor.match(/[\d.]+/g)||[]; return m.length===3||+m[3]>.85||/gradient|url/.test(c.backgroundImage)&&+c.opacity>.9; };
 const beide=(a,b,x,y)=>{ const S=document.elementsFromPoint(x,y), i=S.findIndex(q=>a===q||a.contains(q)), j=S.findIndex(q=>b===q||b.contains(q)); if(i<0||j<0) return 0; const u=i>j?a:b, d=i>j?b:a; for(let k=0;k<Math.max(i,j);k++){ const q=S[k]; if(q===u||u.contains(q)||q.contains(u)||q===d||d.contains(q)) continue; if(voll(q)) return 0; } return 1; };
 const K=[...document.querySelectorAll('button,.btn,input,select,[role=button]')].filter(e=>V(e)&&klar(e)&&!e.closest('#hand,.card')).map(e=>[e,eng(e)]).filter(([e,r])=>r.R-r.L>4&&r.B-r.T>4), T=[]; const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 while(w.nextNode()){ const n=w.currentNode,e=n.parentElement; if(!n.textContent.trim()||!e||e.closest('script,style,defs,#hand,.card,.banner,.dmgnum,.float')||!V(e)||!klar(e)) continue; const g=document.createRange(); g.selectNodeContents(n); const r=g.getBoundingClientRect(), z=eng(e); const q={L:Math.max(r.left,z.L-20),T:Math.max(r.top,z.T-20),R:Math.min(r.right,z.R+20),B:Math.min(r.bottom,z.B+20)}; if(q.R-q.L>3&&q.B-q.T>3) T.push([e,q,n.textContent.trim().slice(0,30)]); }
 const X=(a,b)=>[Math.min(a.R,b.R)-Math.max(a.L,b.L),Math.min(a.B,b.B)-Math.max(a.T,b.T)], M=(a,b)=>[(Math.max(a.L,b.L)+Math.min(a.R,b.R))/2,(Math.max(a.T,b.T)+Math.min(a.B,b.B))/2];
 for(let i=0;i<K.length;i++) for(let j=i+1;j<K.length;j++){ const [a,ra]=K[i],[b,rb]=K[j]; if(a.contains(b)||b.contains(a)) continue; const [x,y]=X(ra,rb); if(x>3&&y>3&&beide(a,b,...M(ra,rb))) o.add('KNOPF AUF KNOPF '+wo(a)+' «'+(a.innerText||'').trim().slice(0,20)+'» / '+wo(b)+' «'+(b.innerText||'').trim().slice(0,20)+'» '+Math.round(x)+'x'+Math.round(y)); }
 for(const [a,ra] of K) for(const [e,rt,t] of T){ if(a.contains(e)||e.contains(a)) continue; const [x,y]=X(ra,rt); if(x>3&&y>4&&beide(a,e,...M(ra,rt))) o.add('TEXT AUF KNOPF '+wo(e)+' «'+t+'» / '+wo(a)+' «'+(a.innerText||'').trim().slice(0,20)+'» '+Math.round(x)+'x'+Math.round(y)); }
 for(const [e,r,t] of T){ const b=e.closest('button,.btn'); if(!b) continue; const k=b.getBoundingClientRect(); if(r.L<k.left-1||r.R>k.right+1||r.T<k.top-3||r.B>k.bottom+3) o.add('TEXT RAGT AUS KNOPF '+wo(e)+' «'+t+'»'); }
 return [...o].slice(0,40); }"""
FUND = {}; ZAHL = [0]
async def mess(S, name, warte=900):
    """S = {rolle: seite}. In jeder Groesse beide Seiten pruefen; Funde je Text gebuendelt"""
    if NUR and not any(x in name for x in NUR.split(',')): return
    await asyncio.sleep(warte / 1000)
    for w, h in GR:
        await asyncio.gather(*[p.set_viewport_size({'width': w, 'height': h}) for p in S.values()]); await asyncio.sleep(.45)
        for rolle, pg in S.items():
            try:
                await pg.evaluate("()=>{ const s=document.createElement('style'); s.id='pzA'; document.querySelectorAll('#biomeIntro').forEach(e=>e.remove()); s.textContent='*{pointer-events:auto!important}'; document.head.append(s); }"); r = await pg.evaluate(PRUEF) + await pg.evaluate(KNOPF)
            except Exception as e: r = ['PRUEFER ' + str(e)[:120]]
            finally: await pg.evaluate("()=>document.querySelectorAll('#pzA').forEach(e=>e.remove())")
            ZAHL[0] += 1; r += ['JS ' + e for e in pg.err]; pg.err.clear(); neu = False
            for x in r:
                k = re.sub(r' \d+(px|x\d+)$', '', x); D = FUND.setdefault((name, k), []); D.append(f'{w}x{h}/{rolle}'); neu |= len(D) == 1
            if neu: await pg.screenshot(path=f'{OUT}{name}_{rolle}_{w}x{h}.png')
    await asyncio.gather(*[p.set_viewport_size({'width': 1280, 'height': 720}) for p in S.values()])
async def tu(S, name, code, arg=None, warte=900, wer=None):
    if NUR and not any(x in name for x in NUR.split(',')): return
    for r, pg in S.items():
        if wer and r != wer: continue
        try: await (pg.evaluate(code, arg) if arg is not None else pg.evaluate(code))
        except Exception as e: print('AUFRUF', name, r, str(e)[:140])
    await mess(S, name, warte)
async def zustand(S, name, code, arg, warte):
    """Zustand auf beiden Seiten gleich setzen, die Aktion schickt nur der Host"""
    if NUR and not any(x in name for x in NUR.split(',')): return
    i = code.rindex('dispatch('); vor, akt = code[:i] + '}', code[:code.index('=>')] + '=>{ ' + code[i:]
    for pg in S.values(): await pg.evaluate(vor, arg)
    try: await S['host'].evaluate(akt, arg)
    except Exception as e: print('AUFRUF', name, str(e)[:140])
    await mess(S, name, warte)
async def leise(c):
    try: await c
    except Exception: pass
async def seite(b, S, name, extra=''):
    cx = await b.new_context(viewport={'width': 1280, 'height': 720}); pg = await cx.new_page(); pg.err = []; pg.set_default_timeout(40000); pg.on('pageerror', lambda e: pg.err.append(str(e)[:200]))
    async def relay(m):
        for n, o in list(S.items()):
            if n != name: asyncio.ensure_future(leise(o.evaluate('m=>window.__recv(m)', json.loads(m))))
    await pg.expose_function('relay', relay); await pg.add_init_script(INIT + f"window.__me='{name}';try{{ if(!localStorage.getItem('dc-tips')) localStorage.setItem('dc-tips', JSON.stringify({{v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}})); }}catch(e){{}}" + extra)
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_timeout(2300); S[name] = pg; return pg
async def koop(b, lobby=False):
    S = {}; H = await seite(b, S, 'host'); G = await seite(b, S, 'g1')
    for pg, n in ((H, 'Maximilian Storm'), (G, 'Wanda Wackelwald')): await pg.evaluate("n=>{ const d=metaLoad(); d.xp=metaXpForLevel(65); d.lvl=65; metaFlush(); OPT.name=n; OPT.speed=4; OPT.tips=0; window.muFreeOwn=()=>[]; }", n)
    await H.evaluate('hostGame()'); await H.wait_for_timeout(900); c = await H.evaluate('NET.code'); await G.evaluate(f"joinGame('{c}')"); await G.wait_for_timeout(1500)
    if lobby: return S
    for pg, L in ((H, (('knight', 'templar'), ('mage', 'elemental'))), (G, (('ranger', 'deadeye'), ('brawler', 'knockout')))):
        for h, sp in L: await pg.evaluate('([h,s])=>HSEL.ctx.onPick(h,s)', [h, sp]); await pg.wait_for_timeout(450)
    S['_'] = 0; del S['_']; await G.evaluate('HSEL.ctx.onGo()'); await H.wait_for_timeout(700); await H.evaluate("()=>{ try{ HSEL.seed=7; }catch(e){} HSEL.ctx.onGo(); }")
    for _ in range(40):
        if all([await p.evaluate('!!S.runActive') for p in S.values()]): break
        await H.wait_for_timeout(250)
    if os.environ.get('DIAG'): [await p.screenshot(path=f'{OUT}diag_{n}.png') for n, p in S.items()]
    for _ in range(80):
        if all([await p.evaluate(STEP) == 'hero' for p in S.values()]): break
        await H.wait_for_timeout(200)
    await H.wait_for_timeout(1500); print('Koop', [await p.evaluate('[S.mode,myRole(),S.phase,(S.party||[]).join("+")].join()') for p in S.values()], flush=True); return S
async def titel(b):
    S = {}; pg = await seite(b, S, 'host'); await mess(S, 'titel')
    ids = await pg.evaluate("[...document.querySelectorAll('#titleScreen button')].filter(b=>b.offsetParent).map(b=>b.id||b.innerText.trim())"); print('Titel', ids)
    for i, t in enumerate(ids):
        if t in ('tiPlay', 'Play', 'Exit', 'tiExit'): continue
        await tu(S, f'titel_{"".join(c for c in t if c.isalnum())[:16]}', "t=>{ const b=[...document.querySelectorAll('#titleScreen button')].find(b=>(b.id||b.innerText.trim())===t); b.click(); }", t, 1200)
        for tab in await pg.evaluate("()=>[...document.querySelectorAll('.ach-tab,.lb-tab,.cz-tb,.nw-tab,[role=tab]')].filter(b=>b.offsetParent&&b.innerText.trim()).map(b=>b.innerText.trim())"): await tu(S, f'titel_{"".join(c for c in t if c.isalnum())[:12]}_{"".join(c for c in tab if c.isalnum())[:14]}', "t=>{ const b=[...document.querySelectorAll('.ach-tab,.lb-tab,.cz-tb,.nw-tab,[role=tab]')].find(b=>b.offsetParent&&b.innerText.trim()===t); if(b) b.click(); }", tab, 700)
        await pg.reload(); await pg.wait_for_timeout(2200)
    await tu(S, 'bestenliste', "()=>{ lbSet(LB_KEY.name,'Maximilian Storm'); lbTestMock(true,1); lbOpen(); }", None, 1300)
    for n in (2, 3, 4): await tu(S, f'bestenliste_{n}', "n=>{ LB.tab=n; lbLoad(); }", n, 900)
    await tu(S, 'bestenliste_details', "()=>document.querySelector('.lb-row').click()", None, 1200); await tu(S, 'bestenliste_deck', "()=>{ const b=document.querySelector('.lb-dk'); if(b) b.click(); }", None, 900)
    await pg.reload(); await pg.wait_for_timeout(2200); await tu(S, 'spielen', "()=>document.querySelector('#tiPlay').click()"); await tu(S, 'heldenwahl', "()=>document.querySelector('#tiSolo').click()", None, 1800); await pg.context.close()
    S = await koop(b, True); await mess(S, 'lobby', 1200)
    for i in (0, 3, 6, 9): await tu(S, f'lobby_held{i}', "i=>{ const L=[...document.querySelectorAll('#heroSelect .hs-row,#heroSelect .hs-mini')].filter(e=>e.offsetParent); if(L[i]) L[i].click(); }", i, 900)
    [await p.context.close() for p in S.values()]
async def fenster(b):
    S = await koop(b); D = "()=>{ heroList().forEach((h,i)=>{ const ks=Object.keys(CARDS).filter(k=>CARDS[k].spec===h.spec&&!CARDS[k].noPool&&!CARDS[k].token).slice(0,22); ks.forEach((k,j)=>h.deck.push({key:k,id:'x'+i+'_'+j,gems:[],upgraded:j%3===0,foil:j%4===0})); for(let g=0;g<9;g++) h.gems.push(evGem(1+g%4)); h.gold=1234; }); }"
    for pg in S.values(): await pg.evaluate(D)
    ZU = "()=>{ try{ closeOverlay&&closeOverlay(); }catch(e){} document.querySelectorAll('.overlay').forEach(e=>e.classList.contains('show')&&e.id!=='roomScreen'&&e.classList.remove('show')); document.querySelectorAll('#viewer,#panel,#menu').forEach(e=>e.classList.remove('show')); for(const b of document.querySelectorAll('[id^=tut] button,.tut button')) if(/skip|close|got it/i.test(b.innerText)) b.click(); for(const f of ['muClose','achClose','lbClose','closeMenu']) try{ eval(f+'()'); }catch(e){} }"
    for t in ['cards', 'gems', 'status', 'buffs', 'debuffs', 'enemies', 'keywords', 'relics']: await tu(S, 'glossar_' + t, 't=>showGlossary(t)', t)
    for n, c in [('statistik', "()=>showStats('fight')"), ('statistik_run', "()=>showStats('run')"), ('inventar', '()=>showInventory()'), ('beutel', '()=>showBag()'), ('verlauf', '()=>showHistory()'), ('formation', '()=>showFormation()'), ('menue', '()=>openMenu()'), ('menue_optionen', "()=>{ openMenu(); const b=[...document.querySelectorAll('#menu button')].find(b=>/options|settings/i.test(b.innerText)); if(b) b.click(); }"), ('menue_spieler', "()=>{ openMenu(); const b=[...document.querySelectorAll('#menu button')].find(b=>/players/i.test(b.innerText)); if(b) b.click(); }"), ('deck', '()=>showDeckViewer(heroList()[0])'), ('karte_gross', '()=>showCardDetail(heroList()[0].deck[12])'), ('aufwertvorschau', '()=>showUpgradePreview(heroList()[0].deck[11],()=>{})'), ('tutorial', '()=>showTutorial()'), ('achievements', '()=>achOpen()'), ('cosmetics', '()=>cosmOpen()'), ('talente', "()=>muOpenTree(heroList()[0].spec)"), ('bestenliste', '()=>{ lbTestMock(true,4); lbOpen(); }')]:
        if NUR and not any(x in n for x in NUR.split(',')): continue
        for pg in S.values(): await pg.evaluate(ZU)
        await tu(S, n, c)
    [await p.context.close() for p in S.values()]
async def raum(b):
    S = await koop(b)
    for bi in ['forest', 'night', 'mountain', 'desert', 'citadel']:
        for r in ['shop', 'camp']: await zustand(S, f'{r}_{bi}', RAUM, [bi, r], 2500)
        await tu(S, f'karte_{bi}', "bi=>{ hideAllScreens(); S.phase='map'; S.biome=bi; S.mapOpts=['normal','elite','event']; showMap(); }", bi, 1500)
    [await p.context.close() for p in S.values()]
async def event(b):
    S = await koop(b); L = await S['host'].evaluate('[...EVENT_TYPES.map(t=>[t,"forest"]), ...Object.entries(BIOME_EVENTS).flatMap(([b,l])=>l.map(t=>[t,b]))]'); T = os.environ.get('TEIL')
    if T: a, z = map(int, T.split('/')); L = L[a::z]
    for t, bi in L:
        await zustand(S, f'ev_{bi}_{t}', EV, [t, bi], 2200)
        await tu(S, f'ev_{bi}_{t}_2', "()=>{ const b=[...document.querySelectorAll('#roomScreen button')].filter(b=>b.offsetParent&&!b.disabled); const q=b.find(b=>/continue|begin|next|enter|approach/i.test(b.innerText)); if(q) q.click(); }", None, 1800)
    [await p.context.close() for p in S.values()]
async def kampf(b):
    S = await koop(b)
    for bi, art in [('forest', 'normal'), ('night', 'elite'), ('mountain', 'boss'), ('desert', 'normal'), ('citadel', 'boss')]:
        await tu(S, f'kampf_{bi}_{art}', "([bi,a])=>{ hideAllScreens(); (S.enemies||[]).forEach(e=>e.el&&e.el.remove()); S.enemies=[]; S.busy=false; S.biome=bi; S.biomeIdx=1; S.room=a==='boss'?8:3; heroList().forEach(h=>{h.dead=false;h.hp=h.maxHp;}); (async()=>{ await startFight(a); })(); }", [bi, art], 6500 if art == 'boss' else 4500)
    await tu(S, 'kampf_status', "()=>{ for(const u of [...heroList(),...S.enemies]){ const K=Object.keys(STATUS).slice(0,14); K.forEach((k,i)=>u.status[k]=i*7+3); updateUnit(u); } }", None, 1200)
    await tu(S, 'belohnung', "()=>{ S.phase='post'; S.post={}; for(const h of heroList()) S.post[h.id]={kind:'reward',cards:rewardChoices(h.id,3,null,'card',[]),cardKind:'card',gold:55}; const h=heroList().find(h=>mine(h.id)); showReward(h,S.post[h.id]); }", None, 1500)
    [await p.context.close() for p in S.values()]
async def ende(b):
    S = await koop(b)
    for n, w in (('sieg', 'true'), ('niederlage', 'false')): await tu(S, 'ende_' + n, "()=>{ document.querySelectorAll('#rcp').forEach(e=>e.remove()); S.phase='over'; recapShow(true," + w + "); }", None, 1500)
    await tu(S, 'ende_statistik', "()=>{ const b=[...document.querySelectorAll('#rcp button')].find(b=>/stats/i.test(b.innerText)); if(b) b.click(); }", None, 1200); [await p.context.close() for p in S.values()]
async def main():
    G = {'titel': titel, 'fenster': fenster, 'raum': raum, 'event': event, 'kampf': kampf, 'ende': ende}; W = sys.argv[1:] or list(G)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND'])
        for g in W:
            try: await G[g](b)
            except Exception as e: print('ABBRUCH', g, str(e)[:300], flush=True)
        await b.close()
    B = {}
    for (n, k), L in FUND.items(): B.setdefault(k, []).append((n, L))
    for k, L in sorted([(k,L) for k,L in B.items() if 'kampf' in W or '#hand' not in k and 'div.cdesc' not in k], key=lambda x: -sum(len(l) for _, l in x[1])): print(k); print('      ', '; '.join(f'{n} {len(l)}x ({", ".join(l[:3])}{"..." if len(l) > 3 else ""})' for n, l in L[:4]), f'+{len(L) - 4} weitere' if len(L) > 4 else '')
    print('ERGEBNIS', ZAHL[0], 'Ansichten geprueft,', len(B), 'verschiedene Funde')
asyncio.run(main())
